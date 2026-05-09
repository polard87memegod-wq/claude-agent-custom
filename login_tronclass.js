const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ headless: false });
  const context = await browser.newContext({
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
    viewport: { width: 1280, height: 800 },
  });
  await context.addInitScript(() => {
    Object.defineProperty(navigator, 'webdriver', { get: () => undefined });
  });

  const page = await context.newPage();
  await page.goto('https://tronclass.scu.edu.tw/login?next=/user/index', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1500);

  await page.fill('#username', '13121120');
  await page.waitForTimeout(400);
  await page.fill('#password', '4722');
  await page.waitForTimeout(400);

  await page.click('input[type="submit"]');
  console.log('已送出登入...');

  await page.waitForURL(url => !url.toString().includes('/cas/login'), { timeout: 30000 });
  console.log('登入成功！URL:', page.url());

  await page.screenshot({ path: 'tronclass_dashboard.png', fullPage: false });
  console.log('截圖已存為 tronclass_dashboard.png');

  console.log('瀏覽器保持開啟，按 Ctrl+C 關閉。');
  await new Promise(() => {});
})();
