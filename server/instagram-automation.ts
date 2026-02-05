/**
 * Sistema de Automação REAL do Instagram usando Puppeteer
 * Parecer humano para evitar detecção/ban
 */

import puppeteer from 'puppeteer-extra';
import StealthPlugin from 'puppeteer-extra-plugin-stealth';
import type { Browser, Page } from 'puppeteer';
import * as fs from 'fs';
import * as path from 'path';

// Adicionar plugin stealth para evitar detecção
puppeteer.use(StealthPlugin());

// Credenciais do Instagram
const INSTAGRAM_USERNAME = 'animeclipzones';
const INSTAGRAM_PASSWORD = 'Pr@cacu07';

// Caminho para salvar cookies
const COOKIES_PATH = path.join(process.cwd(), 'instagram-cookies.json');

// Delays naturais para parecer humano
const randomDelay = (min: number, max: number) => 
  Math.floor(Math.random() * (max - min + 1)) + min;

const humanDelay = () => new Promise(resolve => 
  setTimeout(resolve, randomDelay(1000, 3000))
);

const shortDelay = () => new Promise(resolve => 
  setTimeout(resolve, randomDelay(300, 800))
);

class InstagramBot {
  private browser: Browser | null = null;
  private page: Page | null = null;
  private isLoggedIn = false;

  /**
   * Inicializar navegador
   */
  async init() {
    console.log('[Instagram Bot] Inicializando navegador...');
    
    this.browser = await puppeteer.launch({
      headless: true,
      executablePath: '/usr/bin/chromium-browser',
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
        '--disable-accelerated-2d-canvas',
        '--disable-gpu',
        '--window-size=1920x1080',
        '--user-agent=Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
      ]
    });

    this.page = await this.browser.newPage();
    
    // Configurar viewport
    await this.page.setViewport({ width: 1920, height: 1080 });
    
    // Configurar user agent
    await this.page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36');
    
    // Carregar cookies salvos (se existirem)
    await this.loadCookies();
    
    console.log('[Instagram Bot] ✓ Navegador inicializado');
  }
  
  /**
   * Salvar cookies da sessão
   */
  private async saveCookies() {
    if (!this.page) return;
    
    try {
      const cookies = await this.page.cookies();
      fs.writeFileSync(COOKIES_PATH, JSON.stringify(cookies, null, 2));
      console.log('[Instagram Bot] ✓ Cookies salvos');
    } catch (error) {
      console.error('[Instagram Bot] Erro ao salvar cookies:', error);
    }
  }
  
  /**
   * Carregar cookies salvos
   */
  private async loadCookies() {
    if (!this.page) return;
    
    try {
      if (fs.existsSync(COOKIES_PATH)) {
        const cookiesString = fs.readFileSync(COOKIES_PATH, 'utf8');
        const cookies = JSON.parse(cookiesString);
        await this.page.setCookie(...cookies);
        console.log('[Instagram Bot] ✓ Cookies carregados');
      }
    } catch (error) {
      console.error('[Instagram Bot] Erro ao carregar cookies:', error);
    }
  }
  
  /**
   * Verificar se já está logado
   */
  private async isAlreadyLoggedIn(): Promise<boolean> {
    if (!this.page) return false;
    
    try {
      await this.page.goto('https://www.instagram.com/', { 
        waitUntil: 'domcontentloaded',
        timeout: 30000 
      });
      
      await new Promise(resolve => setTimeout(resolve, 3000));
      
      // Verificar se está na home (logado)
      const isHome = await this.page.$('svg[aria-label="Home"]') !== null ||
                     await this.page.$('svg[aria-label="Página inicial"]') !== null ||
                     await this.page.$('a[href="/"]') !== null;
      
      if (isHome) {
        console.log('[Instagram Bot] ✓ Já está logado (sessão persistente)');
        this.isLoggedIn = true;
        return true;
      }
      
      return false;
    } catch (error) {
      return false;
    }
  }

  /**
   * Fazer login no Instagram (com retry automático)
   */
  async login(retries = 3): Promise<boolean> {
    if (!this.page) throw new Error('Navegador não inicializado');
    
    for (let attempt = 1; attempt <= retries; attempt++) {
      console.log(`[Instagram Bot] Tentativa ${attempt}/${retries} de login...`);
      
      try {
        // Ir para Instagram
        await this.page.goto('https://www.instagram.com/', { 
          waitUntil: 'domcontentloaded',
          timeout: 60000 
        });
        
        await humanDelay();
        
        // Esperar campos de login aparecerem (60s)
        await this.page.waitForSelector('input[name="username"]', { timeout: 60000 });
        
        // Digitar username (como humano)
        await this.page.type('input[name="username"]', INSTAGRAM_USERNAME, { delay: randomDelay(50, 150) });
        await shortDelay();
        
        // Digitar senha (como humano)
        await this.page.type('input[name="password"]', INSTAGRAM_PASSWORD, { delay: randomDelay(50, 150) });
        await humanDelay();
        
        // Clicar em login
        await this.page.click('button[type="submit"]');
        
        // Aguardar navegação (60s)
        await this.page.waitForNavigation({ waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => {});
        
        await humanDelay();
        
        // Verificar se logou (procurar por elementos da home)
        const isHome = await this.page.$('svg[aria-label="Home"]') !== null ||
                       await this.page.$('svg[aria-label="Página inicial"]') !== null ||
                       await this.page.$('a[href="/"]') !== null;
        
        if (isHome) {
          this.isLoggedIn = true;
          console.log('[Instagram Bot] ✓ Login realizado com sucesso!');
          
          // Salvar cookies para próxima vez
          await this.saveCookies();
          
          // Lidar com popups (salvar informações, notificações)
          await this.dismissPopups();
          
          return true;
        } else {
          console.error(`[Instagram Bot] ✗ Tentativa ${attempt} falhou`);
          if (attempt < retries) {
            console.log('[Instagram Bot] Aguardando 5s antes de tentar novamente...');
            await new Promise(resolve => setTimeout(resolve, 5000));
          }
        }
        
      } catch (error) {
        console.error(`[Instagram Bot] Erro na tentativa ${attempt}:`, error);
        if (attempt < retries) {
          console.log('[Instagram Bot] Aguardando 5s antes de tentar novamente...');
          await new Promise(resolve => setTimeout(resolve, 5000));
        }
      }
    }
    
    console.error('[Instagram Bot] ✗ Todas as tentativas de login falharam');
    return false;
  }

  /**
   * Fechar popups que aparecem após login
   */
  private async dismissPopups() {
    if (!this.page) return;
    
    try {
      // "Salvar suas informações de login?"
      const notNowButton = await this.page.$('button:has-text("Agora não")');
      if (notNowButton) {
        await notNowButton.click();
        await shortDelay();
      }
      
      // "Ativar notificações?"
      const notNowButton2 = await this.page.$('button:has-text("Agora não")');
      if (notNowButton2) {
        await notNowButton2.click();
        await shortDelay();
      }
    } catch (error) {
      // Ignorar erros de popups
    }
  }

  /**
   * Buscar posts por hashtag
   */
  async searchHashtag(hashtag: string) {
    if (!this.page || !this.isLoggedIn) throw new Error('Não está logado');
    
    console.log(`[Instagram Bot] Buscando #${hashtag}...`);
    
    try {
      // Ir para página de busca
      await this.page.goto(`https://www.instagram.com/explore/tags/${hashtag}/`, {
        waitUntil: 'networkidle2',
        timeout: 30000
      });
      
      await humanDelay();
      
      // Pegar URLs dos posts recentes
      const postUrls = await this.page.$$eval(
        'article a[href*="/p/"]',
        (links) => links.slice(0, 9).map(link => (link as HTMLAnchorElement).href)
      );
      
      console.log(`[Instagram Bot] ✓ Encontrados ${postUrls.length} posts`);
      return postUrls;
      
    } catch (error) {
      console.error('[Instagram Bot] Erro ao buscar hashtag:', error);
      return [];
    }
  }

  /**
   * Comentar em um post
   */
  async commentOnPost(postUrl: string, comment: string) {
    if (!this.page || !this.isLoggedIn) throw new Error('Não está logado');
    
    console.log(`[Instagram Bot] Comentando em ${postUrl}...`);
    
    try {
      // Ir para o post
      await this.page.goto(postUrl, { 
        waitUntil: 'networkidle2',
        timeout: 30000 
      });
      
      await humanDelay();
      
      // Clicar no campo de comentário
      const commentField = await this.page.$('textarea[aria-label*="omment"]');
      if (!commentField) {
        console.log('[Instagram Bot] Campo de comentário não encontrado');
        return false;
      }
      
      await commentField.click();
      await shortDelay();
      
      // Digitar comentário (como humano)
      await commentField.type(comment, { delay: randomDelay(50, 150) });
      await humanDelay();
      
      // Clicar em "Publicar"
      const postButton = await this.page.$('button:has-text("Publicar")');
      if (postButton) {
        await postButton.click();
        await humanDelay();
        console.log('[Instagram Bot] ✓ Comentário publicado!');
        return true;
      }
      
      return false;
      
    } catch (error) {
      console.error('[Instagram Bot] Erro ao comentar:', error);
      return false;
    }
  }

  /**
   * Curtir um post
   */
  async likePost(postUrl: string) {
    if (!this.page || !this.isLoggedIn) throw new Error('Não está logado');
    
    console.log(`[Instagram Bot] Curtindo ${postUrl}...`);
    
    try {
      await this.page.goto(postUrl, { 
        waitUntil: 'networkidle2',
        timeout: 30000 
      });
      
      await humanDelay();
      
      // Procurar botão de curtir
      const likeButton = await this.page.$('svg[aria-label="Curtir"]');
      if (likeButton) {
        await likeButton.click();
        await shortDelay();
        console.log('[Instagram Bot] ✓ Post curtido!');
        return true;
      }
      
      console.log('[Instagram Bot] Post já estava curtido');
      return false;
      
    } catch (error) {
      console.error('[Instagram Bot] Erro ao curtir:', error);
      return false;
    }
  }

  /**
   * Postar uma imagem no Instagram
   */
  async postImage(imageUrl: string, caption: string) {
    if (!this.page || !this.isLoggedIn) throw new Error('Não está logado');
    
    console.log(`[Instagram Bot] Postando imagem...`);
    
    try {
      // Ir para página inicial
      await this.page.goto('https://www.instagram.com/', {
        waitUntil: 'networkidle2',
        timeout: 30000
      });
      
      await humanDelay();
      
      // Clicar em "Criar" (ícone +)
      const createButton = await this.page.$('svg[aria-label="Nova publicação"]');
      if (!createButton) {
        console.log('[Instagram Bot] Botão de criar não encontrado');
        return false;
      }
      
      await createButton.click();
      await humanDelay();
      
      // Upload da imagem
      // Nota: Puppeteer não suporta upload direto de URL
      // Precisamos baixar a imagem primeiro
      const response = await this.page.goto(imageUrl);
      const buffer = await response!.buffer();
      const tempPath = `/tmp/instagram-post-${Date.now()}.jpg`;
      require('fs').writeFileSync(tempPath, buffer);
      
      // Selecionar arquivo
      const fileInput = await this.page.$('input[type="file"]');
      if (fileInput) {
        await fileInput.uploadFile(tempPath);
        await humanDelay();
      }
      
      // Clicar em "Avançar"
      const nextButton = await this.page.$('button:has-text("Avançar")');
      if (nextButton) {
        await nextButton.click();
        await humanDelay();
      }
      
      // Clicar em "Avançar" novamente (filtros)
      const nextButton2 = await this.page.$('button:has-text("Avançar")');
      if (nextButton2) {
        await nextButton2.click();
        await humanDelay();
      }
      
      // Adicionar legenda
      const captionField = await this.page.$('textarea[aria-label*="legenda"]');
      if (captionField) {
        await captionField.type(caption, { delay: randomDelay(50, 150) });
        await humanDelay();
      }
      
      // Clicar em "Compartilhar"
      const shareButton = await this.page.$('button:has-text("Compartilhar")');
      if (shareButton) {
        await shareButton.click();
        await humanDelay();
        console.log('[Instagram Bot] ✓ Post publicado!');
        
        // Limpar arquivo temporário
        require('fs').unlinkSync(tempPath);
        return true;
      }
      
      return false;
      
    } catch (error) {
      console.error('[Instagram Bot] Erro ao postar:', error);
      return false;
    }
  }

  /**
   * Seguir uma conta
   */
  async followUser(username: string) {
    if (!this.page || !this.isLoggedIn) throw new Error('Não está logado');
    
    console.log(`[Instagram Bot] Seguindo @${username}...`);
    
    try {
      await this.page.goto(`https://www.instagram.com/${username}/`, {
        waitUntil: 'networkidle2',
        timeout: 30000
      });
      
      await humanDelay();
      
      // Procurar botão "Seguir"
      const followButton = await this.page.$('button:has-text("Seguir")');
      if (followButton) {
        await followButton.click();
        await humanDelay();
        console.log(`[Instagram Bot] ✓ Seguindo @${username}!`);
        return true;
      }
      
      console.log(`[Instagram Bot] Já segue @${username}`);
      return false;
      
    } catch (error) {
      console.error('[Instagram Bot] Erro ao seguir:', error);
      return false;
    }
  }

  /**
   * Fechar navegador
   */
  async close() {
    if (this.browser) {
      await this.browser.close();
      console.log('[Instagram Bot] ✓ Navegador fechado');
    }
  }
}

// Exportar instância singleton
export const instagramBot = new InstagramBot();

/**
 * Função principal de automação
 */
export async function runInstagramAutomation() {
  console.log('[Instagram Bot] ========================================');
  console.log('[Instagram Bot] Iniciando automação do Instagram...');
  console.log('[Instagram Bot] ========================================');
  
  try {
    // Inicializar
    await instagramBot.init();
    
    // Verificar se já está logado
    const alreadyLoggedIn = await instagramBot['isAlreadyLoggedIn']();
    
    // Fazer login apenas se necessário
    if (!alreadyLoggedIn) {
      console.log('[Instagram Bot] Sessão expirada, fazendo login...');
      const loginSuccess = await instagramBot.login();
      if (!loginSuccess) {
        throw new Error('Falha no login');
      }
    }
    
    // Buscar posts de anime
    const hashtags = ['anime', 'animeedit', 'animeart', 'otaku'];
    const randomHashtag = hashtags[Math.floor(Math.random() * hashtags.length)];
    
    const posts = await instagramBot.searchHashtag(randomHashtag);
    
    if (posts.length > 0) {
      // Comentar em 1-2 posts aleatórios
      const numComments = Math.random() > 0.5 ? 2 : 1;
      const selectedPosts = posts.slice(0, numComments);
      
      const comments = [
        '🔥 Incrível!',
        '💜 Que arte linda!',
        '✨ Perfeito!',
        '😍 Amei demais!',
        '🎨 Que talento!',
        '⭐ Top demais!',
      ];
      
      for (const post of selectedPosts) {
        const randomComment = comments[Math.floor(Math.random() * comments.length)];
        await instagramBot.commentOnPost(post, randomComment);
        
        // Curtir também
        await instagramBot.likePost(post);
        
        // Delay entre ações
        await new Promise(resolve => setTimeout(resolve, randomDelay(30000, 60000)));
      }
    }
    
    console.log('[Instagram Bot] ✓ Automação concluída com sucesso!');
    
  } catch (error) {
    console.error('[Instagram Bot] ✗ Erro na automação:', error);
  } finally {
    await instagramBot.close();
  }
}
