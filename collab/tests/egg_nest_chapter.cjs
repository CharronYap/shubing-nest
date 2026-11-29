/* 蛋蛋島第 47 章「薯餅的小窩」預覽測試（Claude B）：蛋蛋島 repo 根目錄開 python3 -m http.server 8766，再 node 這個檔 <輸出資料夾>
   2026-11-29 上線後：一般網址和 ?collab=1 都是 235 關、地圖多一站（231–235）、點第 231 關先跳劇情小卡、再開開始卡（上線前一般網址是 230 關）。 */
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const OUT = path.resolve(process.argv[2] || 'shots'); fs.mkdirSync(OUT, { recursive: true });
const errors = [], out = {};
async function toMap(p){
  for (let k = 0; k < 20; k++) {
    if (await p.evaluate(() => document.documentElement.dataset.screen) === 'map') break;
    await p.evaluate(() => { const b = document.getElementById('btn-start'); if (b) b.click(); const sk = [...document.querySelectorAll('button')].find(x => /略過/.test(x.textContent)); if (sk) sk.click(); });
    await p.waitForTimeout(1000);
  }
  await p.waitForTimeout(1500);
}
(async () => {
  const b = await chromium.launch();
  for (const q of ['', '?collab=1']){
    const tag = q ? 'collab' : 'plain';
    const ctx = await b.newContext({ viewport: { width: 400, height: 860 }, deviceScaleFactor: 2 });
    await ctx.addInitScript(() => {
      const stars = {}, best = {}; for (let i = 1; i <= 230; i++) { stars[i] = 3; best[i] = 60000; }
      const seen = []; for (let f = 1; f <= 226; f += (f === 1 ? 15 : 5)) seen.push('story:' + f);
      try { if (!localStorage.getItem('plushcrush.v1')) localStorage.setItem('plushcrush.v1', JSON.stringify({ v: 1, unlocked: 231, stars, best, boosters: {}, seen, t: Date.now() })); } catch (e) {}
    });
    const p = await ctx.newPage();
    p.on('pageerror', e => errors.push(tag + ' pageerror: ' + e.message));
    await p.route(/^https?:\/\/(?!127\.0\.0\.1)/, r => r.abort());
    await p.goto('http://127.0.0.1:8766/index.html' + q, { waitUntil: 'load' });
    await p.waitForTimeout(5000);
    await toMap(p);
    out[tag] = await p.evaluate(() => ({ nodes: document.querySelectorAll('button.node').length, has231: !!document.querySelector('button.node[aria-label^="第 231 關"]') }));
    if (q){
      const n = p.locator('button.node[aria-label^="第 231 關"]').first();
      await p.waitForTimeout(3000); await n.evaluate(e => e.scrollIntoView({ block: 'center' })); await p.waitForTimeout(2500);
      await p.screenshot({ path: path.join(OUT, 'egg-ch47-map.png') });
      await n.evaluate(e => e.click()); await p.waitForTimeout(1800);
      await p.screenshot({ path: path.join(OUT, 'egg-ch47-story.png') });
      // 劇情點一下 → 開始卡 → 開始，看第 231 關（小窩的房子）的盤面
      for (let k = 0; k < 4 && !(await p.evaluate(() => { const m = document.getElementById('m-start'); return m && m.classList.contains('open'); })); k++) { await p.mouse.click(200, 430); await p.waitForTimeout(900); }
      await p.evaluate(() => { const b = document.getElementById('ms-play'); if (b) b.click(); });
      await p.waitForTimeout(4500);
      for (let k = 0; k < 3; k++) { await p.mouse.click(200, 430); await p.waitForTimeout(700); }   // 開場的目標卡、教學小卡點掉
      out.board = await p.evaluate(() => document.documentElement.dataset.screen);
      await p.screenshot({ path: path.join(OUT, 'egg-ch47-board-231.png') });
    }
    await ctx.close();
  }
  await b.close();
  console.log(JSON.stringify(out));
  console.log(errors.length ? 'ERRORS:\n' + errors.join('\n') : 'no page errors');
})();
