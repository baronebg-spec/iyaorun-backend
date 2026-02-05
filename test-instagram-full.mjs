/**
 * Teste completo das ações do Instagram
 */

import puppeteer from "puppeteer";
import fs from "fs/promises";
import path from "path";

const COOKIES_FILE = path.join(process.cwd(), "instagram-cookies.json");
const INSTAGRAM_URL = "https://www.instagram.com";

async function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function testInstagram() {
  let browser;
  
  try {
    console.log("\n🚀 Iniciando teste do Instagram...\n");
    
    // 1. Carregar cookies
    console.log("📂 Carregando cookies...");
    const cookiesData = await fs.readFile(COOKIES_FILE, "utf-8");
    const cookies = JSON.parse(cookiesData);
    console.log(`✅ ${cookies.length} cookies carregados\n`);
    
    // 2. Iniciar navegador
    console.log("🌐 Abrindo navegador...");
    browser = await puppeteer.launch({
      headless: true,
      executablePath: "/usr/bin/chromium-browser",
      args: [
        "--no-sandbox",
        "--disable-setuid-sandbox",
        "--disable-dev-shm-usage",
      ],
    });
    
    const page = await browser.newPage();
    
    // 3. Configurar user agent
    await page.setUserAgent(
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
    );
    
    // 4. Definir cookies
    console.log("🍪 Aplicando cookies...");
    await page.setCookie(...cookies);
    console.log("✅ Cookies aplicados\n");
    
    // 5. Navegar para Instagram
    console.log("📱 Abrindo Instagram...");
    await page.goto(INSTAGRAM_URL, { waitUntil: "networkidle2", timeout: 30000 });
    await delay(3000);
    console.log("✅ Instagram aberto\n");
    
    // 6. Tirar screenshot
    await page.screenshot({ path: "/home/ubuntu/instagram-test-1-home.png" });
    console.log("📸 Screenshot salvo: instagram-test-1-home.png\n");
    
    // 7. Verificar se está logado
    console.log("🔍 Verificando login...");
    const isLoggedIn = await page.evaluate(() => {
      // Verificar se tem botão de perfil
      const profileButton = document.querySelector('a[href*="/accounts/edit/"]');
      const newPostButton = document.querySelector('svg[aria-label="Nova publicação"]');
      const loginButton = document.querySelector('a[href*="/accounts/login/"]');
      
      return {
        hasProfileButton: !!profileButton,
        hasNewPostButton: !!newPostButton,
        hasLoginButton: !!loginButton,
        url: window.location.href
      };
    });
    
    console.log("📊 Status do login:");
    console.log(`  - URL atual: ${isLoggedIn.url}`);
    console.log(`  - Botão de perfil: ${isLoggedIn.hasProfileButton ? '✅' : '❌'}`);
    console.log(`  - Botão de novo post: ${isLoggedIn.hasNewPostButton ? '✅' : '❌'}`);
    console.log(`  - Botão de login: ${isLoggedIn.hasLoginButton ? '❌ (não deveria ter!)' : '✅'}`);
    
    if (isLoggedIn.hasLoginButton) {
      console.log("\n❌ NÃO ESTÁ LOGADO! Cookies podem estar expirados.\n");
      await browser.close();
      return;
    }
    
    console.log("\n✅ ESTÁ LOGADO!\n");
    
    // 8. Ir para perfil @animeclipzones
    console.log("👤 Abrindo perfil @animeclipzones...");
    await page.goto(`${INSTAGRAM_URL}/animeclipzones/`, { waitUntil: "networkidle2" });
    await delay(3000);
    await page.screenshot({ path: "/home/ubuntu/instagram-test-2-profile.png" });
    console.log("📸 Screenshot salvo: instagram-test-2-profile.png\n");
    
    // 9. Pegar informações do perfil
    const profileInfo = await page.evaluate(() => {
      const username = document.querySelector('h2')?.textContent || 'Não encontrado';
      const postsCount = document.querySelector('ul li span')?.textContent || '0';
      
      return { username, postsCount };
    });
    
    console.log("📊 Informações do perfil:");
    console.log(`  - Username: ${profileInfo.username}`);
    console.log(`  - Posts: ${profileInfo.postsCount}\n`);
    
    // 10. Tentar clicar no primeiro post
    console.log("🖼️ Tentando abrir primeiro post...");
    const firstPost = await page.$('article a');
    
    if (firstPost) {
      await firstPost.click();
      await delay(3000);
      await page.screenshot({ path: "/home/ubuntu/instagram-test-3-post.png" });
      console.log("📸 Screenshot salvo: instagram-test-3-post.png\n");
      
      // 11. Tentar curtir
      console.log("❤️ Tentando curtir post...");
      const likeButton = await page.$('svg[aria-label="Curtir"]');
      
      if (likeButton) {
        await likeButton.click();
        await delay(2000);
        console.log("✅ Post curtido!\n");
      } else {
        console.log("ℹ️ Post já estava curtido ou botão não encontrado\n");
      }
      
      await page.screenshot({ path: "/home/ubuntu/instagram-test-4-liked.png" });
      console.log("📸 Screenshot salvo: instagram-test-4-liked.png\n");
    } else {
      console.log("❌ Nenhum post encontrado no perfil\n");
    }
    
    console.log("✅ TESTE COMPLETO!\n");
    console.log("📁 Screenshots salvos em /home/ubuntu/\n");
    
    // Manter navegador aberto por 10 segundos
    console.log("⏳ Mantendo navegador aberto por 10 segundos...");
    await delay(10000);
    
    await browser.close();
    console.log("👋 Navegador fechado\n");
    
  } catch (error) {
    console.error("\n❌ ERRO:", error.message);
    console.error(error.stack);
    
    if (browser) {
      await browser.close();
    }
  }
}

testInstagram();
