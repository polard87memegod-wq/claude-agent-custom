const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ headless: false });
  const context = await browser.newContext({
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
  });
  await context.addInitScript(() => {
    Object.defineProperty(navigator, 'webdriver', { get: () => undefined });
  });

  const page = await context.newPage();
  await page.goto('https://accounts.marketwatch.com/login', { waitUntil: 'domcontentloaded' });

  console.log('請在瀏覽器中手動完成滑動驗證...');

  // 等待 email 欄位出現（驗證通過後才會顯示）
  const emailInput = page.locator('input[type="email"], input[name="username"], #username, #email').first();
  await emailInput.waitFor({ state: 'visible', timeout: 300000 });

  console.log('驗證通過！自動填入帳號密碼...');
  await emailInput.fill('polard87memegod@gmail.com');
  await page.waitForTimeout(600);

  // 嘗試填密碼，可能需要先按 Next
  const passwordInput = page.locator('input[type="password"]').first();
  const passwordVisible = await passwordInput.isVisible().catch(() => false);

  if (!passwordVisible) {
    const nextBtn = page.locator('button[type="submit"]').first();
    await nextBtn.click();
    await passwordInput.waitFor({ state: 'visible', timeout: 15000 });
  }

  await passwordInput.fill('Polard878');
  await page.waitForTimeout(400);

  console.log('帳密填好了。若有第二道驗證請手動完成，再按 Sign In。');
  console.log('等待登入完成（最多 3 分鐘）...');

  await page.waitForURL(
    url => !url.includes('login') && !url.includes('signin') && !url.includes('authorize'),
    { timeout: 180000 }
  );

  console.log('登入成功！URL:', page.url());
  console.log('按 Ctrl+C 關閉。');
  await new Promise(() => {});
})();
