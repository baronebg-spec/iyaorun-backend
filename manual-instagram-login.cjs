/**
 * Script para fazer login manual no Instagram e salvar cookies
 * Execute: node manual-instagram-login.js
 */

const puppeteer = require('puppeteer');
const fs = require('fs');
const path = require('path');

const INSTAGRAM_USERNAME = 'animeclipzones';
const INSTAGRAM_PASSWORD = 'Pr@cacu07';
const COOKIES_PATH = path.join(__dirname, 'server', 'instagram-cookies.json');

async function manualLogin() {
  console.log('🚀 Iniciando login manual no Instagram...');
  
  const browser = await puppeteer.launch({
    headless: false, // Mostra navegador para você ver
    args: [
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--disable-dev-shm-usage',
      '--disable-blink-features=AutomationControlled'
    ]
  });

  try {
    const page = await browser.newPage();
    
    // Configurar user agent
    await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36');
    
    console.log('📱 Abrindo Instagram...');
    await page.goto('https://www.instagram.com/', { waitUntil: 'networkidle2', timeout: 60000 });
    
    // Esperar um pouco
    await page.waitForTimeout(3000);
    
    console.log('✍️ Preenchendo credenciais...');
    
    // Tentar encontrar campo de username
    try {
      await page.waitForSelector('input[name="username"]', { timeout: 10000 });
      await page.type('input[name="username"]', INSTAGRAM_USERNAME, { delay: 100 });
      await page.type('input[name="password"]', INSTAGRAM_PASSWORD, { delay: 100 });
      
      console.log('🔐 Clicando em Login...');
      await page.click('button[type="submit"]');
      
    } catch (error) {
      console.log('⚠️ Layout diferente detectado. Aguardando login manual...');
      console.log('👉 Por favor, faça login MANUALMENTE no navegador que abriu!');
      console.log('👉 Depois pressione ENTER aqui para continuar...');
      
      // Esperar usuário fazer login manual
      await new Promise(resolve => {
        process.stdin.once('data', () => resolve());
      });
    }
    
    // Esperar estar logado
    console.log('⏳ Aguardando confirmação de login...');
    await page.waitForTimeout(10000);
    
    // Verificar se está logado (procurar por elementos que só aparecem logado)
    try {
      await page.waitForSelector('svg[aria-label="Home"]', { timeout: 5000 });
      console.log('✅ Login bem-sucedido!');
    } catch {
      console.log('⚠️ Ainda não detectei login. Aguardando mais 10 segundos...');
      await page.waitForTimeout(10000);
    }
    
    // Salvar cookies
    console.log('💾 Salvando cookies...');
    const cookies = await page.cookies();
    fs.writeFileSync(COOKIES_PATH, JSON.stringify(cookies, null, 2));
    
    console.log(`✅ Cookies salvos em: ${COOKIES_PATH}`);
    console.log(`📊 Total de cookies: ${cookies.length}`);
    
    console.log('\n🎉 SUCESSO! IYAORUN agora está logada permanentemente!');
    console.log('🤖 O bot vai usar esses cookies automaticamente.');
    
  } catch (error) {
    console.error('❌ Erro durante login:', error.message);
  } finally {
    await browser.close();
  }
}

manualLogin();
