const { chromium } = require('playwright');
const nodemailer = require('nodemailer');

const GMAIL_USER = 'polard87memegod@gmail.com';
const GMAIL_APP_PASS = process.env.GMAIL_APP_PASS || 'ncnp uehd zbsw jamg';
const TO_EMAIL = 'polard87memegod@gmail.com';

// weekday: 1=一, 2=二, 3=三, 5=五
const SCHEDULE = {
  1: [
    { name: '哲學概論(類別一)',       url: 'http://doc.sys.scu.edu.tw/teachplanHtml/1142/1142BDC11021.html' },
    { name: '狄瑾蓀的詩：主題與詩學', url: 'http://doc.sys.scu.edu.tw/teachplanHtml/1142/1142BEN25902.html' },
  ],
  2: [
    { name: '英語會話（二）(Ｂ組)',              url: 'http://doc.sys.scu.edu.tw/teachplanHtml/1142/1142BEN20402.html' },
    { name: '英文寫作（二）(Ｂ組)',              url: 'http://doc.sys.scu.edu.tw/teachplanHtml/1142/1142BEN56202.html' },
    { name: '英美兒童文學中的當代趨向(Ｂ組)',    url: 'http://doc.sys.scu.edu.tw/teachplanHtml/1142/1142BEN52702.html' },
  ],
  3: [
    { name: '英美小說選讀', url: 'http://doc.sys.scu.edu.tw/teachplanHtml/1142/1142BEN21301.html' },
  ],
  4: [
    { name: '飲食文學批判研究', url: 'http://doc.sys.scu.edu.tw/teachplanHtml/1142/1142BEN25801.html' },
    { name: '程式設計（二）',   url: 'http://doc.sys.scu.edu.tw/teachplanHtml/1142/1142BDD10301.html' },
  ],
  5: [
    { name: '生成式人工智慧',  url: 'http://doc.sys.scu.edu.tw/teachplanHtml/1142/1142BDD22201.html' },
    { name: '英語語言學概論',  url: 'http://doc.sys.scu.edu.tw/teachplanHtml/1142/1142BEN54601.html' },
  ],
};

async function getSyllabusContent(page, url, todayMD) {
  await page.goto(url, { waitUntil: 'networkidle' });
  await page.waitForTimeout(800);

  // 找週次表（含「週次」或「Wk」標頭的表格）
  const result = await page.evaluate((targetDate) => {
    const tables = [...document.querySelectorAll('table')];
    for (const table of tables) {
      const headers = [...table.querySelectorAll('tr')][0];
      if (!headers) continue;
      const headerText = headers.innerText;
      if (!headerText.includes('週次') && !headerText.includes('Wk')) continue;

      // 找各欄索引
      const ths = [...headers.querySelectorAll('td, th')].map(c => c.innerText.trim());
      const dateCol   = ths.findIndex(h => h.includes('日期') || h.includes('Date'));
      const contentCol = ths.findIndex(h => h.includes('課程內容') || h.includes('Content'));
      const noteCol   = ths.findIndex(h => h.includes('備註') || h.includes('Note'));
      if (dateCol < 0 || contentCol < 0) continue;

      // 找今天那列
      const rows = [...table.querySelectorAll('tr')].slice(1);
      for (const row of rows) {
        const cells = [...row.querySelectorAll('td, th')].map(c => c.innerText.trim());
        const dateCell = cells[dateCol] || '';
        // 比對 M/D 或 MM/DD
        const normalized = dateCell.replace(/\s/g, '');
        if (normalized === targetDate || normalized === targetDate.replace(/^0/, '')) {
          const content = cells[contentCol] || '';
          const note    = noteCol >= 0 ? (cells[noteCol] || '') : '';
          return { content, note };
        }
      }
      return null; // 表格找到但今天沒有對應列
    }
    return null;
  }, todayMD);

  return result;
}

async function sendEmail(subject, html) {
  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: { user: GMAIL_USER, pass: GMAIL_APP_PASS },
  });
  await transporter.sendMail({ from: GMAIL_USER, to: TO_EMAIL, subject, html });
}

async function run() {
  const today = new Date();
  const wd = today.getDay();
  const todayCourses = SCHEDULE[wd] || [];
  if (todayCourses.length === 0) { console.log('今天沒有課。'); return; }

  const m = today.getMonth() + 1;
  const d = today.getDate();
  const todayMD = `${m}/${d}`;
  const dateStr = `${today.getFullYear()}/${m}/${d}`;
  const weekdays = ['日','一','二','三','四','五','六'];
  const todayWd = weekdays[wd];

  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
  });
  const page = await context.newPage();

  const parts = [];
  for (const course of todayCourses) {
    if (!course.url) {
      console.log(`${course.name}: 無課綱連結`);
      parts.push(`<b>${course.name}</b>：（無課綱連結）`);
      continue;
    }
    const data = await getSyllabusContent(page, course.url, todayMD);
    console.log(`${course.name}:`, data ? data.content : '找不到今日資料');

    let text = '';
    if (data && data.content) {
      text = data.content;
      if (data.note) text += `\n備註：${data.note}`;
    } else {
      text = '（課綱無今日資料）';
    }
    parts.push(`<b>${course.name}</b><br>${text.replace(/\n/g, '<br>')}`);
  }

  await browser.close();

  const html = `<div style="font-family:sans-serif;font-size:14px;line-height:1.7">
<p><strong>${dateStr} 星期${todayWd} 今日上課內容</strong></p>
<hr>
${parts.join('<hr>')}
</div>`;

  await sendEmail(`【TronClass】${dateStr} 星期${todayWd}`, html);
  console.log('Email 送出');
}

run().catch(e => { console.error(e.message); process.exit(1); });
