/* 蛋蛋島「過關送小窩家具」提示測試（Claude B）：蛋蛋島 repo 根目錄開 python3 -m http.server 8766，再 node 這個檔 <輸出資料夾>
   先在 localStorage 放一份開到第 211 關的存檔，點地圖上第 175、210、174 關，看開始卡有沒有「過關送薯餅小窩」那一行。
   一般網址一律沒有；?collab=1 只有 175、210 有。 */
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const OUT = path.resolve(process.argv[2] || 'shots'); fs.mkdirSync(OUT, { recursive: true });
const errors = [];
(async () => {
  const b = await chromium.launch();
  const out = {};
  for (const q of ['', '?collab=1']){
    const ctx = await b.newContext({ viewport: { width: 400, height: 860 }, deviceScaleFactor: 2 });
    await ctx.addInitScript(() => {
      const stars = {}, best = {}; for (let i = 1; i <= 210; i++) if (i !== 145 && i !== 170 && i !== 175 && i !== 185 && i !== 190 && i !== 195 && i !== 210) { stars[i] = 3; best[i] = 50000; }
      const seen = []; for (const f of [1, 16, 21, 26, 31, 36, 41, 46, 51, 56, 61, 66, 71, 76, 81, 86, 91, 96, 101, 106, 111, 116, 121, 126, 131, 136, 141, 146, 151, 156, 161, 166, 171, 176, 181, 186, 191, 196, 201, 206]) seen.push('story:' + f);
      try { if (!localStorage.getItem('plushcrush.v1')) localStorage.setItem('plushcrush.v1', JSON.stringify({ v: 1, unlocked: 211, stars, best, boosters: {}, seen, t: Date.now() })); } catch (e) {}
    });
    const p = await ctx.newPage();
    p.on('pageerror', e => errors.push(q + ' pageerror: ' + e.message));
    await p.route(/^https?:\/\/(?!127\.0\.0\.1)/, r => r.abort());
    await p.goto('http://127.0.0.1:8766/index.html' + q, { waitUntil: 'load' });
    await p.waitForTimeout(5000);
    for (let k = 0; k < 20; k++) {   // 開場動畫跑完、封面出來再點開始，等到地圖畫面
      const scr = await p.evaluate(() => document.documentElement.dataset.screen);
      if (scr === 'map') break;
      await p.evaluate(() => { const b = document.getElementById('btn-start'); if (b) b.click(); const sk = [...document.querySelectorAll('button')].find(x => /略過/.test(x.textContent)); if (sk) sk.click(); });
      await p.waitForTimeout(1000);
    }
    await p.waitForTimeout(1500);

    for (const n of [145, 170, 175, 185, 190, 195, 210, 174]){
      const node = p.locator(`button.node[aria-label^="第 ${n} 關"]`).first();
      if (!await node.count()) { out[q + n] = 'no node'; continue; }
      await node.evaluate(e => e.click());
      await p.waitForTimeout(900);
      out[(q || 'plain') + ':' + n] = await p.evaluate(() => { const g = document.getElementById('ms-collab'); return g && !g.hidden ? g.textContent : null; });
      if (q && n === 210) await p.screenshot({ path: path.join(OUT, 'egg-startcard-gift-210.png') });
      await p.evaluate(() => { const x = document.querySelector('#m-start .close, #m-start [data-close], #ms-close'); if (x) x.click(); });
      await p.keyboard.press('Escape'); await p.waitForTimeout(500);
    }
    await ctx.close();
  }
  await b.close();
  console.log(JSON.stringify(out));
  console.log(errors.length ? 'ERRORS:\n' + errors.join('\n') : 'no page errors');
})();
