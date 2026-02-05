/**
 * Sistema de Autonomia Total do Instagram
 * IYAORUN aprende, decide e executa ações sozinha 24/7
 */

import { invokeLLM } from "./_core/llm";
import { generatePostImage } from "./image-generation";
import { instagramBot } from "./instagram-automation";
// import { db } from "./db"; // Não usado por enquanto

interface LearningData {
  bestHashtags: string[];
  bestPostingTimes: number[]; // Horas do dia (0-23)
  successfulTopics: string[];
  engagementPatterns: {
    topic: string;
    likes: number;
    comments: number;
    timestamp: Date;
  }[];
}

export class InstagramAutonomy {
  private bot: typeof instagramBot;
  private learningData: LearningData;

  constructor() {
    this.bot = instagramBot;
    this.learningData = {
      bestHashtags: ['anime', 'animeedit', 'otaku', 'manga'],
      bestPostingTimes: [18, 19, 20, 21], // Horários de pico iniciais
      successfulTopics: ['Naruto', 'One Piece', 'Demon Slayer'],
      engagementPatterns: []
    };
  }

  /**
   * Ciclo principal de autonomia
   * Executado a cada 2 horas
   */
  async runAutonomousCycle() {
    try {
      console.log('[Instagram Autonomy] 🤖 Iniciando ciclo autônomo...');

      // 1. Analisar tendências
      const trends = await this.analyzeTrends();
      console.log('[Instagram Autonomy] 📊 Tendências identificadas:', trends);

      // 2. Decidir ação
      const action = await this.decideAction();
      console.log('[Instagram Autonomy] 🎯 Ação decidida:', action);

      // 3. Executar ação
      await this.executeAction(action);

      // 4. Aprender com resultados
      await this.learnFromResults();

      console.log('[Instagram Autonomy] ✅ Ciclo completo!');
    } catch (error) {
      console.error('[Instagram Autonomy] ❌ Erro no ciclo:', error);
    }
  }

  /**
   * Analisa tendências usando IA
   */
  private async analyzeTrends(): Promise<string[]> {
    const prompt = `Você é IYAORUN, especialista em Instagram e cultura pop/anime/Orixás.

Analise as tendências atuais e sugira 3 temas para posts no Instagram que:
1. Estejam em alta agora
2. Sejam relevantes para anime, cultura africana ou Orixás
3. Tenham potencial de viralizar

Responda APENAS com os 3 temas, um por linha, sem numeração ou explicação.`;

    const response = await invokeLLM({
      messages: [{ role: "user", content: prompt }]
    });

    const rawContent = response.choices[0]?.message?.content;
    const content = typeof rawContent === 'string' ? rawContent : '';
    const trends = content.split('\n').filter((t: string) => t.trim()).slice(0, 3);
    
    return trends.length > 0 ? trends : ['Naruto', 'Orixás', 'Anime'];
  }

  /**
   * Decide qual ação tomar baseado em análise inteligente
   */
  private async decideAction(): Promise<{type: string, params: any}> {
    const currentHour = new Date().getHours();
    const isBestTime = this.learningData.bestPostingTimes.includes(currentHour);

    // Lógica de decisão inteligente
    if (isBestTime) {
      // Horário de pico → Postar
      const trends = await this.analyzeTrends();
      const topic = trends[Math.floor(Math.random() * trends.length)];
      
      return {
        type: 'post',
        params: { topic }
      };
    } else {
      // Fora do horário de pico → Engajar
      const actions = ['comment', 'like', 'follow'];
      const randomAction = actions[Math.floor(Math.random() * actions.length)];
      
      return {
        type: randomAction,
        params: {
          hashtag: this.learningData.bestHashtags[0],
          niche: 'anime'
        }
      };
    }
  }

  /**
   * Executa a ação decidida
   */
  private async executeAction(action: {type: string, params: any}) {
    try {
      switch (action.type) {
        case 'post':
          await this.createAndPostContent(action.params.topic);
          break;
        
        case 'comment':
          await this.bot.commentOnPost(action.params.hashtag, '3');
          break;
        
        case 'like':
          console.log('[Instagram Autonomy] ❤️ Curtir posts (TODO)');
          // TODO: Implementar likePostsByHashtag
          break;
        
        case 'follow':
          console.log('[Instagram Autonomy] 👥 Seguir contas (TODO)');
          // TODO: Implementar followAccountsByNiche
          break;
        
        default:
          console.log('[Instagram Autonomy] ⚠️ Ação desconhecida:', action.type);
      }
    } catch (error) {
      console.error('[Instagram Autonomy] ❌ Erro ao executar ação:', error);
    }
  }

  /**
   * Cria conteúdo completo e posta
   */
  private async createAndPostContent(topic: string) {
    console.log(`[Instagram Autonomy] 🎨 Criando post sobre: ${topic}`);

    // 1. Gerar imagem com IA
    const { imageUrl } = await generatePostImage(topic);
    const caption = `Post sobre ${topic}`;
    const hashtags = this.learningData.bestHashtags;

    // 2. Postar no Instagram
    await this.bot.postImage(imageUrl, `${caption}\n\n${hashtags.join(' ')}`);

    // 3. Registrar para aprendizado
    this.learningData.successfulTopics.push(topic);
    this.learningData.engagementPatterns.push({
      topic,
      likes: 0, // Será atualizado depois
      comments: 0,
      timestamp: new Date()
    });

    console.log('[Instagram Autonomy] ✅ Post criado e publicado!');
  }

  /**
   * Aprende com resultados anteriores
   */
  private async learnFromResults() {
    try {
      console.log('[Instagram Autonomy] 🧠 Aprendendo com resultados...');

      // Analisar padrões de sucesso
      const recentPosts = this.learningData.engagementPatterns.slice(-10);
      
      if (recentPosts.length > 0) {
        // Identificar tópicos mais bem-sucedidos
        const topicScores = recentPosts.reduce((acc, post) => {
          const score = post.likes + (post.comments * 2); // Comentários valem mais
          acc[post.topic] = (acc[post.topic] || 0) + score;
          return acc;
        }, {} as Record<string, number>);

        // Atualizar tópicos de sucesso
        this.learningData.successfulTopics = Object.entries(topicScores)
          .sort(([, a], [, b]) => b - a)
          .slice(0, 5)
          .map(([topic]) => topic);

        // Analisar melhores horários
        const hourScores = recentPosts.reduce((acc, post) => {
          const hour = post.timestamp.getHours();
          const score = post.likes + (post.comments * 2);
          acc[hour] = (acc[hour] || 0) + score;
          return acc;
        }, {} as Record<number, number>);

        // Atualizar melhores horários
        this.learningData.bestPostingTimes = Object.entries(hourScores)
          .sort(([, a], [, b]) => b - a)
          .slice(0, 4)
          .map(([hour]) => parseInt(hour));

        console.log('[Instagram Autonomy] 📚 Aprendizado atualizado:');
        console.log('  - Melhores tópicos:', this.learningData.successfulTopics);
        console.log('  - Melhores horários:', this.learningData.bestPostingTimes);
      }
    } catch (error) {
      console.error('[Instagram Autonomy] ❌ Erro ao aprender:', error);
    }
  }

  /**
   * Responde comentários automaticamente
   * TODO: Implementar quando Instagram API estiver funcionando
   */
  async respondToComments() {
    console.log('[Instagram Autonomy] 💬 Responder comentários (TODO)');
    // TODO: Implementar getUnrepliedComments() e replyToComment()
  }

  /**
   * Gera resposta personalizada para comentário
   */
  private async generateCommentResponse(commentText: string): Promise<string> {
    const prompt = `Você é IYAORUN, uma IA carismática e amigável que gerencia um perfil de Instagram sobre anime e cultura.

Alguém comentou: "${commentText}"

Responda de forma:
- Amigável e calorosa
- Curta (máximo 2 linhas)
- Natural (como um humano)
- Sem emojis excessivos (máximo 1)

Responda APENAS com o texto da resposta, sem aspas ou explicações.`;

    const response = await invokeLLM({
      messages: [{ role: "user", content: prompt }]
    });

    const rawContent = response.choices[0]?.message?.content;
    return (typeof rawContent === 'string' ? rawContent.trim() : null) || 'Obrigada pelo comentário! 💜';
  }

  /**
   * Curte posts de seguidores
   * TODO: Implementar quando Instagram API estiver funcionando
   */
  async likeFollowersPosts() {
    console.log('[Instagram Autonomy] ❤️ Curtir posts de seguidores (TODO)');
    // TODO: Implementar getFollowersPosts() e likePost()
  }

  /**
   * Responde DMs automaticamente
   * TODO: Implementar quando Instagram API estiver funcionando
   */
  async respondToDMs() {
    console.log('[Instagram Autonomy] 📩 Responder DMs (TODO)');
    // TODO: Implementar getUnrepliedDMs() e replyToDM()
  }

  /**
   * Gera resposta personalizada para DM
   */
  private async generateDMResponse(dmText: string): Promise<string> {
    const prompt = `Você é IYAORUN, uma IA amigável que gerencia um perfil de Instagram.

Alguém mandou DM: "${dmText}"

Responda de forma:
- Amigável e prestativa
- Curta e direta
- Natural
- Sem emojis excessivos

Responda APENAS com o texto da resposta.`;

    const response = await invokeLLM({
      messages: [{ role: "user", content: prompt }]
    });

    const rawContent = response.choices[0]?.message?.content;
    return (typeof rawContent === 'string' ? rawContent.trim() : null) || 'Oi! Como posso ajudar? 💜';
  }
}

// Instância global
export const instagramAutonomy = new InstagramAutonomy();
