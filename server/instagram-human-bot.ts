/**
 * IYAORUN - Instagram Human Bot
 * Sistema de automação que age como um ser humano real
 */

import puppeteer, { Browser, Page } from "puppeteer";
import fs from "fs/promises";
import path from "path";

const COOKIES_FILE = path.join(process.cwd(), "instagram-cookies.json");
const INSTAGRAM_URL = "https://www.instagram.com";

let browser: Browser | null = null;
let page: Page | null = null;

/**
 * Delay natural (simula comportamento humano)
 */
async function humanDelay(min: number = 2000, max: number = 5000) {
  const delay = Math.floor(Math.random() * (max - min + 1)) + min;
  await new Promise((resolve) => setTimeout(resolve, delay));
}

/**
 * Inicializar navegador com cookies salvos
 */
async function initBrowser() {
  if (browser && page) {
    return { browser, page };
  }

  console.log("[Instagram Bot] Inicializando navegador...");

  browser = await puppeteer.launch({
    headless: true,
    args: [
      "--no-sandbox",
      "--disable-setuid-sandbox",
      "--disable-dev-shm-usage",
      "--disable-accelerated-2d-canvas",
      "--disable-gpu",
    ],
  });

  page = await browser.newPage();

  // Configurar user agent realista
  await page.setUserAgent(
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
  );

  // Carregar cookies
  try {
    const cookiesData = await fs.readFile(COOKIES_FILE, "utf-8");
    const cookies = JSON.parse(cookiesData);
    await page.setCookie(...cookies);
    console.log("[Instagram Bot] Cookies carregados!");
  } catch (error) {
    console.error("[Instagram Bot] Erro ao carregar cookies:", error);
    throw new Error("Cookies não encontrados. Faça login primeiro.");
  }

  // Navegar para Instagram
  await page.goto(INSTAGRAM_URL, { waitUntil: "networkidle2" });
  await humanDelay(3000, 5000);

  console.log("[Instagram Bot] Navegador pronto!");
  return { browser, page };
}

/**
 * Fechar navegador
 */
export async function closeBrowser() {
  if (browser) {
    await browser.close();
    browser = null;
    page = null;
    console.log("[Instagram Bot] Navegador fechado");
  }
}

/**
 * CURTIR POST
 */
export async function likePost(postUrl: string) {
  try {
    const { page } = await initBrowser();

    console.log(`[Instagram Bot] Curtindo post: ${postUrl}`);
    await page.goto(postUrl, { waitUntil: "networkidle2" });
    await humanDelay();

    // Clicar no botão de curtir
    const likeButton = await page.$('svg[aria-label="Curtir"]');
    if (likeButton) {
      await likeButton.click();
      await humanDelay();
      console.log("[Instagram Bot] ✅ Post curtido!");
      return { success: true, message: "Post curtido com sucesso!" };
    } else {
      console.log("[Instagram Bot] Post já estava curtido");
      return { success: true, message: "Post já estava curtido" };
    }
  } catch (error: any) {
    console.error("[Instagram Bot] Erro ao curtir:", error);
    return { success: false, message: error.message };
  }
}

/**
 * COMENTAR EM POST
 */
export async function commentOnPost(postUrl: string, comment: string) {
  try {
    const { page } = await initBrowser();

    console.log(`[Instagram Bot] Comentando em: ${postUrl}`);
    await page.goto(postUrl, { waitUntil: "networkidle2" });
    await humanDelay();

    // Clicar na área de comentário
    const commentArea = await page.$('textarea[aria-label="Adicione um comentário..."]');
    if (commentArea) {
      await commentArea.click();
      await humanDelay(1000, 2000);

      // Digitar comentário letra por letra (mais humano)
      for (const char of comment) {
        await page.keyboard.type(char);
        await new Promise((resolve) => setTimeout(resolve, Math.random() * 100 + 50));
      }

      await humanDelay(1000, 2000);

      // Clicar em publicar
      const postButton = await page.$('button[type="submit"]');
      if (postButton) {
        await postButton.click();
        await humanDelay();
        console.log("[Instagram Bot] ✅ Comentário publicado!");
        return { success: true, message: "Comentário publicado com sucesso!" };
      }
    }

    return { success: false, message: "Não foi possível comentar" };
  } catch (error: any) {
    console.error("[Instagram Bot] Erro ao comentar:", error);
    return { success: false, message: error.message };
  }
}

/**
 * SEGUIR USUÁRIO
 */
export async function followUser(username: string) {
  try {
    const { page } = await initBrowser();

    const profileUrl = `${INSTAGRAM_URL}/${username}/`;
    console.log(`[Instagram Bot] Seguindo: ${username}`);
    await page.goto(profileUrl, { waitUntil: "networkidle2" });
    await humanDelay();

    // Clicar no botão seguir
    const followButton = await page.$('button:has-text("Seguir")');
    if (followButton) {
      await followButton.click();
      await humanDelay();
      console.log(`[Instagram Bot] ✅ Seguindo ${username}!`);
      return { success: true, message: `Seguindo ${username}!` };
    } else {
      console.log(`[Instagram Bot] Já segue ${username}`);
      return { success: true, message: `Já segue ${username}` };
    }
  } catch (error: any) {
    console.error("[Instagram Bot] Erro ao seguir:", error);
    return { success: false, message: error.message };
  }
}

/**
 * DEIXAR DE SEGUIR USUÁRIO
 */
export async function unfollowUser(username: string) {
  try {
    const { page } = await initBrowser();

    const profileUrl = `${INSTAGRAM_URL}/${username}/`;
    console.log(`[Instagram Bot] Deixando de seguir: ${username}`);
    await page.goto(profileUrl, { waitUntil: "networkidle2" });
    await humanDelay();

    // Clicar no botão seguindo
    const followingButton = await page.$('button:has-text("Seguindo")');
    if (followingButton) {
      await followingButton.click();
      await humanDelay(1000, 2000);

      // Confirmar deixar de seguir
      const unfollowButton = await page.$('button:has-text("Deixar de seguir")');
      if (unfollowButton) {
        await unfollowButton.click();
        await humanDelay();
        console.log(`[Instagram Bot] ✅ Deixou de seguir ${username}!`);
        return { success: true, message: `Deixou de seguir ${username}!` };
      }
    }

    return { success: false, message: "Não foi possível deixar de seguir" };
  } catch (error: any) {
    console.error("[Instagram Bot] Erro ao deixar de seguir:", error);
    return { success: false, message: error.message };
  }
}

/**
 * EXCLUIR POST
 */
export async function deletePost(postUrl: string) {
  try {
    const { page } = await initBrowser();

    console.log(`[Instagram Bot] Excluindo post: ${postUrl}`);
    await page.goto(postUrl, { waitUntil: "networkidle2" });
    await humanDelay();

    // Clicar no menu (três pontos)
    const menuButton = await page.$('button[aria-label="Mais opções"]');
    if (menuButton) {
      await menuButton.click();
      await humanDelay(1000, 2000);

      // Clicar em excluir
      const deleteButton = await page.$('button:has-text("Excluir")');
      if (deleteButton) {
        await deleteButton.click();
        await humanDelay(1000, 2000);

        // Confirmar exclusão
        const confirmButton = await page.$('button:has-text("Excluir")');
        if (confirmButton) {
          await confirmButton.click();
          await humanDelay();
          console.log("[Instagram Bot] ✅ Post excluído!");
          return { success: true, message: "Post excluído com sucesso!" };
        }
      }
    }

    return { success: false, message: "Não foi possível excluir o post" };
  } catch (error: any) {
    console.error("[Instagram Bot] Erro ao excluir:", error);
    return { success: false, message: error.message };
  }
}

/**
 * POSTAR FOTO/VÍDEO
 */
export async function createPost(mediaPath: string, caption: string) {
  try {
    const { page } = await initBrowser();

    console.log("[Instagram Bot] Criando novo post...");
    await page.goto(INSTAGRAM_URL, { waitUntil: "networkidle2" });
    await humanDelay();

    // Clicar no botão de criar
    const createButton = await page.$('svg[aria-label="Nova publicação"]');
    if (createButton) {
      await createButton.click();
      await humanDelay();

      // Upload do arquivo
      const fileInput = await page.$('input[type="file"]');
      if (fileInput) {
        await fileInput.uploadFile(mediaPath);
        await humanDelay(3000, 5000);

        // Clicar em avançar
        const nextButton = await page.$('button:has-text("Avançar")');
        if (nextButton) {
          await nextButton.click();
          await humanDelay();

          // Clicar em avançar novamente (filtros)
          const nextButton2 = await page.$('button:has-text("Avançar")');
          if (nextButton2) {
            await nextButton2.click();
            await humanDelay();

            // Adicionar legenda
            const captionArea = await page.$('textarea[aria-label="Escreva uma legenda..."]');
            if (captionArea) {
              await captionArea.click();
              await humanDelay(500, 1000);

              // Digitar legenda
              for (const char of caption) {
                await page.keyboard.type(char);
                await new Promise((resolve) => setTimeout(resolve, Math.random() * 100 + 50));
              }

              await humanDelay();

              // Clicar em compartilhar
              const shareButton = await page.$('button:has-text("Compartilhar")');
              if (shareButton) {
                await shareButton.click();
                await humanDelay(5000, 8000);
                console.log("[Instagram Bot] ✅ Post publicado!");
                return { success: true, message: "Post publicado com sucesso!" };
              }
            }
          }
        }
      }
    }

    return { success: false, message: "Não foi possível criar o post" };
  } catch (error: any) {
    console.error("[Instagram Bot] Erro ao postar:", error);
    return { success: false, message: error.message };
  }
}

/**
 * BUSCAR POSTS POR HASHTAG E INTERAGIR
 */
export async function interactWithHashtag(hashtag: string, maxPosts: number = 5) {
  try {
    const { page } = await initBrowser();

    const hashtagUrl = `${INSTAGRAM_URL}/explore/tags/${hashtag}/`;
    console.log(`[Instagram Bot] Explorando #${hashtag}...`);
    await page.goto(hashtagUrl, { waitUntil: "networkidle2" });
    await humanDelay();

    // Clicar nos primeiros posts
    const posts = await page.$$('article a');
    const interacted = [];

    for (let i = 0; i < Math.min(maxPosts, posts.length); i++) {
      await posts[i].click();
      await humanDelay(3000, 5000);

      // Curtir
      const likeButton = await page.$('svg[aria-label="Curtir"]');
      if (likeButton) {
        await likeButton.click();
        await humanDelay();
      }

      // Fechar modal
      const closeButton = await page.$('svg[aria-label="Fechar"]');
      if (closeButton) {
        await closeButton.click();
        await humanDelay();
      }

      interacted.push(i + 1);
    }

    console.log(`[Instagram Bot] ✅ Interagiu com ${interacted.length} posts!`);
    return {
      success: true,
      message: `Interagiu com ${interacted.length} posts de #${hashtag}`,
      count: interacted.length,
    };
  } catch (error: any) {
    console.error("[Instagram Bot] Erro ao interagir com hashtag:", error);
    return { success: false, message: error.message };
  }
}
