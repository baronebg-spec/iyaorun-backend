/**
 * Sistema de Comandos para controlar IYAORUN no Instagram
 * Permite ao usuário dar comandos via chat
 */

import { instagramBot } from "./instagram-automation";

export interface InstagramCommand {
  action: 'post' | 'comment' | 'follow' | 'stats' | 'auto_on' | 'auto_off';
  params?: {
    topic?: string;
    hashtag?: string;
    niche?: string;
  };
}

export interface InstagramStats {
  account: string;
  isActive: boolean;
  postsToday: number;
  commentsToday: number;
  followsToday: number;
  lastAction: Date;
  autoMode: boolean;
}

// Estado global do bot
let botStats: InstagramStats = {
  account: 'animeclipzones',
  isActive: false,
  postsToday: 0,
  commentsToday: 0,
  followsToday: 0,
  lastAction: new Date(),
  autoMode: true // Modo automático ativado por padrão
};

/**
 * Executar comando do Instagram
 */
export async function executeInstagramCommand(command: InstagramCommand): Promise<string> {
  console.log('[Instagram Commands] Executando comando:', command.action);
  
  try {
    switch (command.action) {
      case 'post':
        return await handlePostCommand(command.params?.topic || 'anime');
        
      case 'comment':
        return await handleCommentCommand(command.params?.hashtag || 'anime');
        
      case 'follow':
        return await handleFollowCommand(command.params?.niche || 'anime');
        
      case 'stats':
        return await handleStatsCommand();
        
      case 'auto_on':
        botStats.autoMode = true;
        return '✅ Modo automático ATIVADO! Vou trabalhar sozinha 24/7.';
        
      case 'auto_off':
        botStats.autoMode = false;
        return '⏸️ Modo automático PAUSADO. Aguardando seus comandos.';
        
      default:
        return '❌ Comando não reconhecido.';
    }
  } catch (error) {
    console.error('[Instagram Commands] Erro:', error);
    return `❌ Erro ao executar comando: ${error}`;
  }
}

/**
 * Postar no Instagram
 */
async function handlePostCommand(topic: string): Promise<string> {
  console.log(`[Instagram Commands] Postando sobre: ${topic}`);
  
  try {
    // 1. Gerar imagem com IA
    const { generatePostImage } = await import('./image-generation');
    console.log(`[Instagram Commands] Gerando imagem para: ${topic}`);
    const { imageUrl, caption, hashtags } = await generatePostImage(topic);
    
    // 2. Criar legenda completa
    const fullCaption = `${caption}\n\n${hashtags.join(' ')}`;
    
    // 3. Postar no Instagram
    await instagramBot.init();
    await instagramBot.login();
    
    const success = await instagramBot.postImage(imageUrl, fullCaption);
    
    await instagramBot.close();
    
    if (success) {
      botStats.postsToday++;
      botStats.lastAction = new Date();
      return `🎨 Post sobre "${topic}" criado e publicado! Total hoje: ${botStats.postsToday}`;
    } else {
      return `❌ Erro ao publicar post sobre "${topic}"`;
    }
    
  } catch (error) {
    console.error('[Instagram Commands] Erro ao postar:', error);
    return `❌ Erro ao criar post: ${error}`;
  }
}

/**
 * Comentar em posts
 */
async function handleCommentCommand(hashtag: string): Promise<string> {
  console.log(`[Instagram Commands] Comentando em posts #${hashtag}`);
  
  try {
    // Inicializar bot
    await instagramBot.init();
    await instagramBot.login();
    
    // Buscar posts
    const posts = await instagramBot.searchHashtag(hashtag);
    
    if (posts.length === 0) {
      await instagramBot.close();
      return `❌ Nenhum post encontrado com #${hashtag}`;
    }
    
    // Comentar em 1-2 posts
    const numComments = Math.min(2, posts.length);
    const comments = [
      '🔥 Incrível!',
      '💜 Que arte linda!',
      '✨ Perfeito!',
      '😍 Amei demais!',
    ];
    
    let commented = 0;
    for (let i = 0; i < numComments; i++) {
      const randomComment = comments[Math.floor(Math.random() * comments.length)];
      const success = await instagramBot.commentOnPost(posts[i], randomComment);
      if (success) {
        commented++;
        botStats.commentsToday++;
      }
      
      // Delay entre comentários
      await new Promise(resolve => setTimeout(resolve, 30000 + Math.random() * 30000));
    }
    
    await instagramBot.close();
    botStats.lastAction = new Date();
    
    return `💬 Comentei em ${commented} posts de #${hashtag}! Total hoje: ${botStats.commentsToday}`;
    
  } catch (error) {
    console.error('[Instagram Commands] Erro ao comentar:', error);
    return `❌ Erro ao comentar: ${error}`;
  }
}

/**
 * Seguir contas
 */
async function handleFollowCommand(niche: string): Promise<string> {
  console.log(`[Instagram Commands] Seguindo contas de: ${niche}`);
  
  try {
    await instagramBot.init();
    await instagramBot.login();
    
    // Buscar posts do nicho
    const posts = await instagramBot.searchHashtag(niche);
    
    if (posts.length === 0) {
      await instagramBot.close();
      return `❌ Nenhuma conta encontrada em ${niche}`;
    }
    
    // Seguir 2-3 contas aleatórias
    const numFollows = Math.min(3, posts.length);
    let followed = 0;
    
    for (let i = 0; i < numFollows; i++) {
      // Extrair username do URL do post
      const match = posts[i].match(/instagram\.com\/([^\/]+)\//);
      if (match && match[1]) {
        const username = match[1];
        const success = await instagramBot.followUser(username);
        if (success) {
          followed++;
          botStats.followsToday++;
        }
        
        // Delay entre follows
        await new Promise(resolve => setTimeout(resolve, 60000 + Math.random() * 60000));
      }
    }
    
    await instagramBot.close();
    botStats.lastAction = new Date();
    
    return `👥 Segui ${followed} contas de ${niche}! Total hoje: ${botStats.followsToday}`;
    
  } catch (error) {
    console.error('[Instagram Commands] Erro ao seguir:', error);
    return `❌ Erro ao seguir: ${error}`;
  }
}

/**
 * Mostrar estatísticas
 */
async function handleStatsCommand(): Promise<string> {
  const stats = `
📊 **Estatísticas do Instagram @${botStats.account}**

📸 Posts hoje: ${botStats.postsToday}
💬 Comentários hoje: ${botStats.commentsToday}
👥 Seguindo hoje: ${botStats.followsToday}
⏰ Última ação: ${botStats.lastAction.toLocaleTimeString('pt-BR')}
🤖 Modo automático: ${botStats.autoMode ? 'ATIVO ✅' : 'PAUSADO ⏸️'}

${botStats.autoMode ? 'Trabalhando 24/7 automaticamente!' : 'Aguardando seus comandos.'}
  `.trim();
  
  return stats;
}

/**
 * Resetar estatísticas diárias (chamar à meia-noite)
 */
export function resetDailyStats() {
  botStats.postsToday = 0;
  botStats.commentsToday = 0;
  botStats.followsToday = 0;
  console.log('[Instagram Commands] Estatísticas diárias resetadas');
}

/**
 * Obter estado do bot
 */
export function getBotStats(): InstagramStats {
  return { ...botStats };
}

/**
 * Verificar se modo automático está ativo
 */
export function isAutoModeActive(): boolean {
  return botStats.autoMode;
}
