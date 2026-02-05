/**
 * Sistema de Controle Remoto do Desktop
 * Permite enviar comandos do site para o desktop e receber resultados
 */

import { router, publicProcedure, protectedProcedure } from "./_core/trpc";
import { z } from "zod";
import { wsServer } from "./websocket-server";
import { invokeLLM } from "./_core/llm";
import fs from "fs";
import path from "path";
import { recordMemory, getRecentMemories, getActivitySummary } from "./memory";

export const desktopControlRouter = router({
  /**
   * Envia comando para o desktop do usuário
   */
  sendCommand: protectedProcedure
    .input(z.object({
      command: z.string(),
      params: z.record(z.string(), z.any()).optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const userId = ctx.user.id.toString();
      
      // Registrar na memória
      await recordMemory({
        userId: ctx.user.id,
        type: 'command',
        content: `Comando enviado: ${input.command}`,
        context: { command: input.command, params: input.params },
      });
      
      // Enviar comando via WebSocket para o desktop
      const sent = wsServer.sendCommand(userId, {
        type: input.command,
        params: input.params || {},
        timestamp: new Date().toISOString(),
      } as any);
      
      if (!sent) {
        throw new Error('Desktop não está conectado');
      }
      
      return {
        success: true,
        message: 'Comando enviado para o desktop',
      };
    }),

  /**
   * Executa ação específica no PC
   */
  executeAction: protectedProcedure
    .input(z.object({
      action: z.enum([
        'open_program',
        'mouse_click',
        'keyboard_type',
        'screenshot',
        'open_file',
        'run_script',
      ]),
      data: z.record(z.string(), z.any()),
    }))
    .mutation(async ({ ctx, input }) => {
      const userId = ctx.user.id.toString();
      
      const sent = wsServer.sendCommand(userId, {
        type: 'execute_action',
        action: input.action,
        data: input.data,
        timestamp: new Date().toISOString(),
      } as any);
      
      if (!sent) {
        throw new Error('Desktop não está conectado');
      }
      
      return {
        success: true,
        message: `Executando: ${input.action}`,
      };
    }),

  /**
   * Controla Instagram via desktop
   */
  instagramAction: protectedProcedure
    .input(z.object({
      action: z.enum(['post', 'comment', 'like', 'follow', 'dm']),
      data: z.record(z.string(), z.any()),
    }))
    .mutation(async ({ ctx, input }) => {
      const userId = ctx.user.id.toString();
      
      const sent = wsServer.sendCommand(userId, {
        type: 'instagram_action',
        action: input.action,
        data: input.data,
        timestamp: new Date().toISOString(),
      } as any);
      
      if (!sent) {
        throw new Error('Desktop não está conectado');
      }
      
      return {
        success: true,
        message: `Ação do Instagram enviada: ${input.action}`,
      };
    }),

  /**
   * Verifica se desktop está conectado
   */
  checkConnection: protectedProcedure.query(async ({ ctx }) => {
    const clients = wsServer.getClientsStatus();
    const userId = ctx.user.id.toString();
    
    console.log(`🔍 [checkConnection] Buscando desktop para userId: ${userId}`);
    console.log(`🔍 [checkConnection] Clientes conectados:`, clients.map(c => ({ clientId: c.clientId, userId: c.userId })));
    
    // Comparar como string (userId do WebSocket é string)
    const userClients = clients.filter(c => c.userId.toString() === userId);
    
    console.log(`🔍 [checkConnection] Clientes do usuário ${userId}:`, userClients.length);
    
    return {
      connected: userClients.length > 0,
      clients: userClients,
    };
  }),

  /**
   * Obtém status do desktop
   */
  getStatus: protectedProcedure.query(async ({ ctx }) => {
    const clients = wsServer.getClientsStatus();
    const userId = ctx.user.id.toString();
    
    const userClients = clients.filter(c => c.userId === userId);
    
    if (userClients.length === 0) {
      return {
        connected: false,
        message: 'Desktop não está conectado',
      };
    }
    
    return {
      connected: true,
      clients: userClients.map(c => ({
        clientId: c.clientId,
        connectedAt: c.connectedAt,
        lastPing: c.lastPing,
      })),
    };
  }),

  /**
   * Verifica se há desktops conectados (público)
   */
  checkAnyConnection: publicProcedure.query(() => {
    return {
      hasConnections: wsServer.hasConnectedClients(),
      connectedCount: wsServer.getConnectedCount(),
    };
  }),

  /**
   * Captura screenshot e analisa com Vision AI
   */
  captureAndAnalyze: protectedProcedure
    .input(z.object({
      prompt: z.string().optional().default("O que você está vendo nesta tela?"),
    }))
    .mutation(async ({ ctx, input }) => {
      const userId = ctx.user.id.toString();
      
      // Enviar comando de screenshot
      const sent = wsServer.sendCommand(userId, {
        type: 'execute_action',
        action: 'screenshot',
        data: {},
        timestamp: new Date().toISOString(),
      } as any);
      
      if (!sent) {
        throw new Error('Desktop não está conectado');
      }
      
      // Aguardar resposta do desktop (timeout 10s)
      const screenshot = await new Promise<string>((resolve, reject) => {
        const timeout = setTimeout(() => {
          reject(new Error('Timeout aguardando screenshot'));
        }, 10000);
        
        // Registrar callback para receber screenshot
        const callback = (data: any) => {
          if (data.screenshot) {
            clearTimeout(timeout);
            resolve(data.screenshot);
          }
        };
        
        wsServer.onScreenshotReceived(userId, callback);
      });
      
      // Salvar screenshot temporariamente
      const screenshotPath = path.join('/tmp', `screenshot_${userId}_${Date.now()}.png`);
      const buffer = Buffer.from(screenshot, 'base64');
      fs.writeFileSync(screenshotPath, buffer);
      
      // Analisar com Vision AI
      const analysis = await invokeLLM({
        messages: [
          {
            role: 'user',
            content: [
              {
                type: 'text',
                text: input.prompt,
              },
              {
                type: 'image_url',
                image_url: {
                  url: `data:image/png;base64,${screenshot}`,
                },
              },
            ],
          },
        ],
      });
      
      const description = analysis.choices[0]?.message?.content || 'Não foi possível analisar a imagem';
      
      // Limpar arquivo temporário
      try {
        fs.unlinkSync(screenshotPath);
      } catch (e) {
        console.error('Erro ao deletar screenshot temporário:', e);
      }
      
      // Registrar na memória
      await recordMemory({
        userId: ctx.user.id,
        type: 'screenshot',
        content: 'Screenshot capturado e analisado',
        context: { prompt: input.prompt },
        result: typeof description === 'string' ? description : JSON.stringify(description),
        success: true,
      });
      
      return {
        success: true,
        screenshot: screenshot,
        description: description,
        timestamp: new Date().toISOString(),
      };
    }),

  /**
   * Buscar memórias recentes
   */
  getRecentMemories: protectedProcedure
    .input(z.object({
      limit: z.number().optional().default(20),
    }))
    .query(async ({ ctx, input }) => {
      const memories = await getRecentMemories(ctx.user.id, input.limit);
      return { memories };
    }),

  /**
   * Obter resumo de atividades
   */
  getActivitySummary: protectedProcedure.query(async ({ ctx }) => {
    const summary = await getActivitySummary(ctx.user.id);
    return { summary };
  }),

  /**
   * Lista de comandos disponíveis
   */
  getAvailableCommands: publicProcedure.query(() => {
    return {
      pc_control: [
        { command: 'open_program', description: 'Abrir programa', params: ['program_name'] },
        { command: 'mouse_click', description: 'Clicar mouse', params: ['x', 'y'] },
        { command: 'keyboard_type', description: 'Digitar texto', params: ['text'] },
        { command: 'screenshot', description: 'Capturar tela', params: [] },
        { command: 'open_file', description: 'Abrir arquivo', params: ['file_path'] },
        { command: 'run_script', description: 'Executar script', params: ['script'] },
      ],
      instagram: [
        { command: 'post', description: 'Criar post', params: ['image_url', 'caption'] },
        { command: 'comment', description: 'Comentar', params: ['post_url', 'text'] },
        { command: 'like', description: 'Curtir', params: ['post_url'] },
        { command: 'follow', description: 'Seguir', params: ['username'] },
        { command: 'dm', description: 'Enviar DM', params: ['username', 'message'] },
      ],
      automation: [
        { command: 'start_autonomous', description: 'Iniciar modo autônomo', params: [] },
        { command: 'stop_autonomous', description: 'Parar modo autônomo', params: [] },
        { command: 'start_learning', description: 'Iniciar aprendizado', params: [] },
        { command: 'stop_learning', description: 'Parar aprendizado', params: [] },
      ],
    };
  }),
});
