/* 蛋蛋島品牌標語（LINK-06）預覽測試（Claude B）：蛋蛋島 repo 根目錄開 python3 -m http.server 8766，再 node 這個檔 <輸出資料夾>
   2026-11-29 上線後：一般網址就看得到封面、載入畫面、好友排行榜各一句（上線前只有 ?collab=1 才有）。 */
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const OUT = path.resolve(process.argv[2] || 'shots'); fs.mkdirSync(OUT, { recursive: true });
const errors = [], out = {};
(async () => {
  const b = await chromium.launch();
  for (const q of ['', '?collab=1']){
    const ctx = await b.newContext({ viewport: { width: 400, height: 860 }, deviceScaleFactor: 2 });
    const p = await ctx.newPage();
    p.on('pageerror', e => errors.push(q + ' pageerror: ' + e.message));
    await p.route(/^https?:\/\/(?!127\.0\.0\.1)/, r => r.abort());
    await p.goto('http://127.0.0.1:8766/index.html' + q + (q ? '&' : '?') + 'intro=0', { waitUntil: 'domcontentloaded' });
    const vis = () => p.evaluate(() => [...document.querySelectorAll('.cb-only')].filter(e => e.offsetParent !== null || getComputedStyle(e).display !== 'none').map(e => e.textContent.trim()).filter(t => getComputedStyle(document.querySelector('.cb-only')).display !== 'none'));
    await p.waitForTimeout(300);
    out[(q || 'plain') + ':loading'] = await p.evaluate(() => [...document.querySelectorAll('.cv-load .load-text small')].map(e => getComputedStyle(e).display !== 'none' ? e.textContent.trim() : null));
    if (q) await p.screenshot({ path: path.join(OUT, 'egg-brand-loading.png') });
    await p.waitForTimeout(6000);
    out[(q || 'plain') + ':cover'] = await p.evaluate(() => { const e = document.querySelector('.cv-brand'); return e && getComputedStyle(e).display !== 'none' && getComputedStyle(e).visibility !== 'hidden' ? e.textContent.trim() : null; });
    out[(q || 'plain') + ':friends'] = await p.evaluate(() => { const e = document.querySelector('.fr-slogan'); return e && getComputedStyle(e).display !== 'none' ? e.textContent.trim() : null; });
    out[(q || 'plain') + ':link'] = await p.evaluate(() => { const a = document.querySelector('.cv-brand a'); return a ? a.href : null; });
    if (q) await p.screenshot({ path: path.join(OUT, 'egg-brand-cover.png') });
    await ctx.close();
  }
  await b.close();
  console.log(JSON.stringify(out));
  console.log(errors.length ? 'ERRORS:\n' + errors.join('\n') : 'no page errors');
})();
