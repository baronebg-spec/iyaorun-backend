import puppeteer, { Browser, Page } from "puppeteer";
import fs from "fs/promises";
import path from "path";

const COOKIES_FILE = path.join(process.cwd(), "instagram-cookies.json");
let browser: Browser | null = null;
let page: Page | null = null;

/**
 * Inicia navegador remoto para login manual do usuário
 */
export async function startRemoteBrowser() {
  try {
    console.log("[Instagram Login] Iniciando navegador remoto...");

    // Fechar navegador anterior se existir
    if (browser) {
      await browser.close();
      browser = null;
      page = null;
    }

    // Iniciar novo navegador
    browser = await puppeteer.launch({
      headless: false, // Modo visual para usuário ver
      args: [
        "--no-sandbox",
        "--disable-setuid-sandbox",
        "--disable-blink-features=AutomationControlled",
        "--disable-dev-shm-usage",
      ],
      executablePath: "/usr/bin/chromium-browser",
    });

    page = await browser.newPage();

    // Configurar viewport
    await page.setViewport({ width: 1280, height: 720 });

    // Navegar para Instagram
    await page.goto("https://www.instagram.com/accounts/login/", {
      waitUntil: "networkidle2",
      timeout: 30000,
    });

    console.log("[Instagram Login] Navegador aberto. Aguardando login manual...");

    return {
      success: true,
      message: "Navegador aberto! Faça login manualmente no Instagram.",
      browserOpen: true,
    };
  } catch (error: any) {
    console.error("[Instagram Login] Erro ao abrir navegador:", error);
    return {
      success: false,
      message: `Erro ao abrir navegador: ${error.message}`,
      browserOpen: false,
    };
  }
}

/**
 * Verifica se usuário já fez login
 */
export async function checkIfLoggedIn() {
  try {
    if (!page) {
      return {
        loggedIn: false,
        message: "Navegador não está aberto",
      };
    }

    // Verificar se está na página inicial do Instagram (logado)
    const currentUrl = page.url();
    const isLoggedIn = !currentUrl.includes("/accounts/login/");

    if (isLoggedIn) {
      console.log("[Instagram Login] Usuário está logado!");
      return {
        loggedIn: true,
        message: "Login detectado! Pronto para capturar sessão.",
      };
    } else {
      return {
        loggedIn: false,
        message: "Ainda aguardando login...",
      };
    }
  } catch (error: any) {
    console.error("[Instagram Login] Erro ao verificar login:", error);
    return {
      loggedIn: false,
      message: `Erro: ${error.message}`,
    };
  }
}

/**
 * Captura cookies após login manual e salva
 */
export async function captureAndSaveSession() {
  try {
    if (!page) {
      return {
        success: false,
        message: "Navegador não está aberto",
      };
    }

    console.log("[Instagram Login] Capturando cookies...");

    // Obter cookies
    const cookies = await page.cookies();

    // Salvar cookies
    await fs.writeFile(COOKIES_FILE, JSON.stringify(cookies, null, 2));

    console.log("[Instagram Login] Sessão capturada e salva com sucesso!");

    return {
      success: true,
      message: "Sessão capturada! IYAORUN agora está conectada ao Instagram.",
      cookiesCount: cookies.length,
    };
  } catch (error: any) {
    console.error("[Instagram Login] Erro ao capturar sessão:", error);
    return {
      success: false,
      message: `Erro ao capturar sessão: ${error.message}`,
    };
  }
}

/**
 * Fecha navegador remoto
 */
export async function closeBrowser() {
  try {
    if (browser) {
      await browser.close();
      browser = null;
      page = null;
      console.log("[Instagram Login] Navegador fechado.");
      return {
        success: true,
        message: "Navegador fechado.",
      };
    }
    return {
      success: true,
      message: "Navegador já estava fechado.",
    };
  } catch (error: any) {
    console.error("[Instagram Login] Erro ao fechar navegador:", error);
    return {
      success: false,
      message: `Erro ao fechar navegador: ${error.message}`,
    };
  }
}

/**
 * Verifica se já existe sessão salva
 */
export async function hasExistingSession() {
  try {
    await fs.access(COOKIES_FILE);
    return true;
  } catch {
    return false;
  }
}

/**
 * Salva cookies manualmente (colados pelo usuário)
 */
export async function saveCookiesManually(cookiesString: string) {
  try {
    console.log("[Instagram Login] Salvando cookies manualmente...");

    // Parse cookies JSON
    let cookies;
    try {
      cookies = JSON.parse(cookiesString);
    } catch (parseError) {
      return {
        success: false,
        message: "Formato de cookies inválido. Certifique-se de colar o JSON completo.",
      };
    }

    // Validar que é um array
    if (!Array.isArray(cookies)) {
      return {
        success: false,
        message: "Cookies devem ser um array JSON.",
      };
    }

    // Salvar cookies
    await fs.writeFile(COOKIES_FILE, JSON.stringify(cookies, null, 2));

    console.log("[Instagram Login] Cookies salvos com sucesso!");

    return {
      success: true,
      message: "✅ Cookies salvos! IYAORUN agora está conectada ao Instagram.",
      cookiesCount: cookies.length,
    };
  } catch (error: any) {
    console.error("[Instagram Login] Erro ao salvar cookies:", error);
    return {
      success: false,
      message: `Erro ao salvar cookies: ${error.message}`,
    };
  }
}
