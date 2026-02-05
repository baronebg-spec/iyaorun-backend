/**
 * Servidor WebSocket para comunicação com IYAORUN Desktop
 */

import { WebSocketServer, WebSocket } from 'ws';
import { IncomingMessage } from 'http';
import jwt from 'jsonwebtoken';
import { ENV } from './_core/env';

interface DesktopClient {
  ws: WebSocket;
  userId: string;
  connectedAt: Date;
  lastPing: Date;
}

class IYAORUNWebSocketServer {
  private wss: WebSocketServer | null = null;
  private clients: Map<string, DesktopClient> = new Map();
  private screenshotCallbacks: Map<string, (data: any) => void> = new Map();

  init(server: any) {
    this.wss = new WebSocketServer({ 
      server,
      path: '/ws/desktop'
    });

    this.wss.on('connection', (ws: WebSocket, req: IncomingMessage) => {
      this.handleConnection(ws, req);
    });

    // Ping interval para manter conexões vivas (reduzido para 15s)
    setInterval(() => {
      this.pingClients();
    }, 15000); // 15 segundos
    
    // Cleanup de clientes inativos (60s sem pong)
    setInterval(() => {
      this.cleanupInactiveClients();
    }, 60000); // 60 segundos

    console.log('✅ WebSocket Server iniciado em /ws/desktop');
  }

  private handleConnection(ws: WebSocket, req: IncomingMessage) {
    console.log('🔌 Nova conexão WebSocket recebida');

    let clientId: string | null = null;
    let userId: string | null = null;
    
    // Configurar WebSocket para não fechar automaticamente
    ws.on('pong', () => {
      if (clientId) {
        const client = this.clients.get(clientId);
        if (client) {
          client.lastPing = new Date();
        }
      }
    });

    // Aguardar mensagem de autenticação
    ws.on('message', async (data: Buffer) => {
      try {
        const message = JSON.parse(data.toString());

        // Primeira mensagem deve ser autenticação
        if (!clientId && message.type === 'auth') {
          const authResult = await this.authenticateClient(message.token);
          
          if (authResult.success) {
            clientId = this.generateClientId();
            userId = authResult.userId!;

            this.clients.set(clientId, {
              ws,
              userId,
              connectedAt: new Date(),
              lastPing: new Date()
            });

            ws.send(JSON.stringify({
              type: 'auth_success',
              clientId,
              message: 'Conectado ao IYAORUN! 💜'
            }));

            console.log(`✅ Cliente autenticado: ${clientId} (user: ${userId})`);
          } else {
            ws.send(JSON.stringify({
              type: 'auth_error',
              message: 'Autenticação falhou'
            }));
            ws.close();
          }
        } 
        // Mensagens após autenticação
        else if (clientId) {
          this.handleMessage(clientId, message);
        }
      } catch (error) {
        console.error('❌ Erro ao processar mensagem WebSocket:', error);
      }
    });

    ws.on('close', (code, reason) => {
      if (clientId) {
        this.clients.delete(clientId);
        console.log(`🔌 Cliente desconectado: ${clientId} (code: ${code}, reason: ${reason.toString()})`);
      }
    });

    ws.on('error', (error) => {
      console.error('❌ Erro WebSocket:', error);
      if (clientId) {
        this.clients.delete(clientId);
      }
    });
  }

  private async authenticateClient(token?: string): Promise<{ success: boolean; userId?: string }> {
    if (!token) {
      return { success: false };
    }

    // Verificar se é token simples do tipo user_ID_timestamp
    if (token.startsWith('user_')) {
      const parts = token.split('_');
      if (parts.length >= 2 && parts[1]) {
        const userId = parts[1]; // Extrair User ID
        console.log(`🔑 Token validado: userId=${userId}`);
        return { success: true, userId };
      }
    }

    try {
      // Tentar verificar como JWT
      const decoded = jwt.verify(token, ENV.cookieSecret) as { userId: string };
      return { success: true, userId: decoded.userId };
    } catch (error) {
      // Token inválido, permitir conexão anônima por enquanto
      console.log(`⚠️ Token inválido, conectando como anonymous`);
      return { success: true, userId: 'anonymous' };
    }
  }

  private handleMessage(clientId: string, message: any) {
    const client = this.clients.get(clientId);
    if (!client) return;

    console.log(`📨 Mensagem de ${clientId}:`, message.type);

    switch (message.type) {
      case 'ping':
        client.lastPing = new Date();
        client.ws.send(JSON.stringify({ type: 'pong' }));
        break;

      case 'status_update':
        // Desktop enviando status
        console.log(`📊 Status do desktop:`, message.data);
        // TODO: Salvar no banco de dados
        break;

      case 'action_result':
        // Resultado de ação executada
        console.log(`✅ Ação executada:`, message.data);
        break;

      case 'learning_data':
        // Dados de aprendizado
        console.log(`🧠 Dados de aprendizado recebidos`);
        // TODO: Processar e salvar
        break;

      case 'action_result':
        // Resultado de ação executada (pode incluir screenshot)
        console.log(`✅ Resultado de ação:`, message.data);
        
        // Se tem screenshot, chamar callback
        if (message.data?.screenshot && client.userId) {
          const callback = this.screenshotCallbacks.get(client.userId);
          if (callback) {
            callback(message.data);
            this.screenshotCallbacks.delete(client.userId);
          }
        }
        break;

      case 'screenshot':
        // Screenshot da tela
        console.log(`📸 Screenshot recebido`);
        
        // Chamar callback se existir
        if (message.data && client.userId) {
          const callback = this.screenshotCallbacks.get(client.userId);
          if (callback) {
            callback(message.data);
            this.screenshotCallbacks.delete(client.userId);
          }
        }
        break;

      case 'instagram_action':
        // Ação do Instagram executada
        console.log(`📱 Ação Instagram:`, message.data);
        // TODO: Registrar no banco
        break;

      case 'error':
        // Erro no desktop
        console.error(`❌ Erro no desktop:`, message.data);
        break;

      case 'task_completed':
        // Tarefa concluída
        console.log(`✅ Tarefa concluída:`, message.data);
        break;

      case 'request_command':
        // Desktop pedindo próximo comando
        console.log(`🤖 Desktop aguardando comando`);
        this.sendNextCommand(clientId);
        break;

      default:
        console.log(`❓ Tipo de mensagem desconhecido: ${message.type}`);
    }
  }

  private pingClients() {
    this.clients.forEach((client, clientId) => {
      try {
        // Usar ping nativo do WebSocket (mais eficiente)
        if (client.ws.readyState === WebSocket.OPEN) {
          client.ws.ping();
          // Também enviar ping JSON para compatibilidade
          client.ws.send(JSON.stringify({ type: 'ping' }));
        }
      } catch (error) {
        console.error(`❌ Erro ao enviar ping para ${clientId}:`, error);
      }
    });
  }
  
  private cleanupInactiveClients() {
    const now = new Date();
    const timeout = 90000; // 90 segundos sem resposta
    
    this.clients.forEach((client, clientId) => {
      const timeSinceLastPing = now.getTime() - client.lastPing.getTime();
      
      if (timeSinceLastPing > timeout) {
        console.log(`⏰ Cliente ${clientId} inativo há ${Math.floor(timeSinceLastPing / 1000)}s, removendo...`);
        try {
          client.ws.close(1000, 'Timeout de inatividade');
        } catch (error) {
          console.error(`❌ Erro ao fechar conexão:`, error);
        }
        this.clients.delete(clientId);
      }
    });
  }

  // Enviar comando para cliente específico
  sendCommand(userId: string, command: any) {
    let sent = false;

    this.clients.forEach((client) => {
      if (client.userId === userId) {
        try {
          client.ws.send(JSON.stringify({
            type: 'command',
            data: command
          }));
          sent = true;
          console.log(`📤 Comando enviado para ${userId}:`, command.type);
        } catch (error) {
          console.error(`❌ Erro ao enviar comando:`, error);
        }
      }
    });

    return sent;
  }

  // Broadcast para todos os clientes
  broadcast(message: any) {
    this.clients.forEach((client) => {
      try {
        client.ws.send(JSON.stringify(message));
      } catch (error) {
        console.error('❌ Erro ao fazer broadcast:', error);
      }
    });
  }

  // Enviar próximo comando da fila
  private sendNextCommand(clientId: string) {
    // TODO: Implementar fila de comandos
    const client = this.clients.get(clientId);
    if (!client) return;

    // Por enquanto, enviar comando de status
    client.ws.send(JSON.stringify({
      type: 'command',
      data: {
        action: 'idle',
        message: 'Aguardando tarefas... 💜'
      }
    }));
  }

  // Obter status de todos os clientes
  getClientsStatus() {
    const status: any[] = [];

    this.clients.forEach((client, clientId) => {
      status.push({
        clientId,
        userId: client.userId,
        connectedAt: client.connectedAt,
        lastPing: client.lastPing
      });
    });

    return status;
  }

  // Verificar se há clientes conectados (público)
  hasConnectedClients(): boolean {
    return this.clients.size > 0;
  }

  // Obter número de clientes conectados
  getConnectedCount(): number {
    return this.clients.size;
  }

  private generateClientId(): string {
    return `client_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  // Registrar callback para receber screenshot
  onScreenshotReceived(userId: string, callback: (data: any) => void) {
    this.screenshotCallbacks.set(userId, callback);
  }
}

export const wsServer = new IYAORUNWebSocketServer();
