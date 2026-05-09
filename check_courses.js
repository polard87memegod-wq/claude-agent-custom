const { chromium } = require('playwright');

const ALL_COURSES = [
  { id: '131264', name: '哲學概論(類別一)' },
  { id: '128735', name: '程式設計（二）' },
  { id: '132290', name: '生成式人工智慧' },
  { id: '124073', name: '英語會話（二）(Ｂ組)' },
  { id: '124088', name: '英美小說選讀' },
  { id: '124076', name: '飲食文學批判研究' },
  { id: '132248', name: '狄瑾蓀的詩：主題與詩學' },
  { id: '124046', name: '英美兒童文學中的當代趨向(Ｂ組)' },
  { id: '124085', name: '英語語言學概論' },
  { id: '124055', name: '英文寫作（二）(Ｂ組)' },
];

(async () => {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
  });
  const page = await context.newPage();

  await page.goto('https://tronclass.scu.edu.tw/login?next=/user/index', { waitUntil: 'networkidle' });
  await page.fill('#username', '13121120');
  await page.fill('#password', '4722');
  await page.click('input[type="submit"]');
  await page.waitForURL(url => !url.toString().includes('/cas/login'), { timeout: 20000 });

  for (const course of ALL_COURSES) {
    await page.goto(`https://tronclass.scu.edu.tw/course/${course.id}/content`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(1500);

    // 點課程大綱 tab
    await page.evaluate(() => {
      const tabs = [...document.querySelectorAll('a, button, [role="tab"]')];
      const t = tabs.find(el => el.innerText && el.innerText.trim() === '課程大綱');
      if (t) t.click();
    });
    await page.waitForTimeout(1500);

    // 找課綱連結
    const url = await page.evaluate(() => {
      const a = [...document.querySelectorAll('a')].find(el =>
        el.innerText.includes('本課程綱要') || el.href.includes('doc.sys.scu.edu.tw')
      );
      return a ? a.href : null;
    });

    console.log(`{ id: '${course.id}', name: '${course.name}', syllabusUrl: '${url || ''}' },`);
  }

  await browser.close();
})();
