/* 蛋蛋島衣櫃小窩聯名 3 件的解鎖測試（Claude B，2026-11-29 使用者同意的解鎖方式）：
   蛋蛋島 repo 根目錄開 python3 -m http.server 8766，再 node 這個檔 <輸出資料夾>
   新存檔：主題「走到第 231 關」、特效「4 枚兌換」、外圈「第 235 關過關」，三件都鎖著；
   打到第 235 關的存檔：主題、外圈解鎖（可以穿），特效照舊要兌換。2026-11-29 上線後一般網址也有這三件（上線前沒有）。 */
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const OUT = path.resolve(process.argv[2] || 'shots'); fs.mkdirSync(OUT, { recursive: true });
const errors = [], out = {};
async function closetStates(b, q, upto){
  const ctx = await b.newContext({ viewport: { width: 400, height: 860 }, deviceScaleFactor: 2 });
  if (upto) await ctx.addInitScript(n => {
    const stars = {}, best = {}; for (let i = 1; i <= n; i++) { stars[i] = 3; best[i] = 60000; }
    try { if (!localStorage.getItem('plushcrush.v1')) localStorage.setItem('plushcrush.v1', JSON.stringify({ v: 1, unlocked: n + 1, stars, best, boosters: {}, seen: [], t: Date.now() })); } catch (e) {}
  }, upto);
  const p = await ctx.newPage();
  p.on('pageerror', e => errors.push(`${q}/${upto} pageerror: ${e.message}`));
  await p.route(/^https?:\/\/(?!127\.0\.0\.1)/, r => r.abort());
  await p.goto('http://127.0.0.1:8766/index.html' + q, { waitUntil: 'load' });
  await p.waitForTimeout(5000);
  await p.evaluate(() => document.getElementById('btn-closet').click());
  await p.waitForTimeout(1500);
  const res = {};
  for (const [short, name] of [['主題', '薯餅的小窩'], ['特效', '小屋愛心'], ['外圈', '小窩']]){
    await p.evaluate(t => { const b = [...document.querySelectorAll('#cl-tabs .cl-tab')].find(x => x.querySelector('.ct-s') && x.querySelector('.ct-s').textContent === t); if (b) b.click(); }, short);
    await p.waitForTimeout(400);
    const cell = p.locator('#cl-grid .cl-item', { has: p.locator('.ci-name', { hasText: new RegExp('^' + name + '$') }) });
    res[name] = (await cell.count()) ? { state: await cell.locator('.ci-state').textContent(), locked: (await cell.getAttribute('class')).includes('locked') } : null;
    if (upto === 235 && short === '外圈' && await cell.count()) { await cell.click(); await p.waitForTimeout(700); res.ringAfterClick = await cell.locator('.ci-state').textContent(); await p.screenshot({ path: path.join(OUT, 'egg-closet-ring-unlocked.png') }); }
  }
  await ctx.close();
  return res;
}
(async () => {
  const b = await chromium.launch();
  out.plain = await closetStates(b, '', 0);
  out.collabNew = await closetStates(b, '?collab=1', 0);
  out.collab235 = await closetStates(b, '?collab=1', 235);
  await b.close();
  console.log(JSON.stringify(out, null, 1));
  console.log(errors.length ? 'ERRORS:\n' + errors.join('\n') : 'no page errors');
})();
