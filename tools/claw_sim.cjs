/* 娃娃機收集天數模擬（CL-09 重跑用，2026-11-29）
   直接在瀏覽器裡載入小窩，呼叫遊戲自己的 newCap／capOpen／furnPick／gradeLeft，不是另外寫的模型。
   不開伺服器：Playwright 攔截 http://nest.test/ 的請求，直接回 repo 裡的檔案；雲端 SDK 擋掉。不碰任何真的存檔。

   玩家：每天 10 枚＋1 次免費，幣全部花在家具扭蛋機台，不在小店買；夾中 40%、連續沒中第 10 次必中（照 js/claw.js）。
   「隨便夾」：從機台裡的扭蛋隨便挑一顆（不夾娃娃）；「先夾金色」：機台裡有金色扭蛋就先夾它。
   這樣設定跟 11-28／11-29 原本的模擬對得上：沒碎片 50.4 天（原本 48.6）、特別 2 稀有 3 是 80.8 天（原本 79.1）。

   用法（repo 根目錄）：
     node tools/claw_sim.cjs . '[{"name":"現在","s":2,"r":3,"w":[70,25,5]}]'
   s、r：特別、稀有幾片拼一件；w：普通、特別、稀有的權重。N_RAND、N_GOLD 環境變數改人數（預設 80、40）。
   需要 Playwright（雲端環境已裝好；本機沒有的話先問過再裝）。 */
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const MIME = {'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml','.woff2':'font/woff2','.m4a':'audio/mp4'};

async function openNest(root){
  const b = await chromium.launch();
  const page = await (await b.newContext({ viewport: { width: 390, height: 844 } })).newPage();
  await page.route('https://www.gstatic.com/**', r => r.abort());
  await page.route('http://nest.test/**', r => {
    let p = decodeURIComponent(new URL(r.request().url()).pathname); if (p.endsWith('/')) p += 'index.html';
    const f = path.join(root, p);
    if (!f.startsWith(root) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: 'nf' });
    r.fulfill({ status: 200, body: fs.readFileSync(f), headers: { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' } });
  });
  const errs = [];
  page.on('pageerror', e => errs.push(e.message));
  await page.goto('http://nest.test/index.html', { waitUntil: 'load' });
  await page.waitForTimeout(2500);
  return { b, page, errs };
}

(async () => {
  const root = path.resolve(process.argv[2] || '.');
  const plans = JSON.parse(process.argv[3] || '[{"name":"現在","s":2,"r":3,"w":[70,25,5]}]');
  const N_RAND = +(process.env.N_RAND || 80), N_GOLD = +(process.env.N_GOLD || 40);
  const { b, page, errs } = await openNest(root);
  const out = await page.evaluate(({ plans, N_RAND, N_GOLD }) => {
    const R0 = Math.random;
    const mul = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    const F0 = { ...FURN_OWN }, W0 = { ...WALL_OWN }, C0 = [...S.closet], D0 = { ...DOLL_N }, WI0 = { ...S.wish };
    const G0 = JSON.parse(JSON.stringify(GRADE));
    const reset = () => {
      for (const k of Object.keys(FURN_OWN)) delete FURN_OWN[k]; Object.assign(FURN_OWN, F0);
      for (const k of Object.keys(WALL_OWN)) delete WALL_OWN[k]; Object.assign(WALL_OWN, W0);
      S.closet.length = 0; S.closet.push(...C0);
      for (const k of Object.keys(DOLL_N)) delete DOLL_N[k]; Object.assign(DOLL_N, D0);
      for (const k of Object.keys(S.wish)) delete S.wish[k]; Object.assign(S.wish, WI0);
      delete S.earn.claw;
    };
    const ALL = Object.keys(FURN).filter(id => furnGrade(id)), RARE = ALL.filter(id => furnGrade(id) === 'r');
    const avg = a => a.length ? +(a.reduce((x, y) => x + y, 0) / a.length).toFixed(1) : null;
    const med = a => { const s = [...a].sort((x, y) => x - y); return s[Math.floor(s.length / 2)]; };
    const res = [];
    for (const P of plans){
      GRADE.n.w = P.w[0]; GRADE.s.w = P.w[1]; GRADE.r.w = P.w[2]; GRADE.s.pc = P.s; GRADE.r.pc = P.r;
      for (const style of ['隨便夾', '先夾金色']){
        const n = style === '隨便夾' ? N_RAND : N_GOLD, days = [], rdays = [], spent = [], own14 = [], own30 = [];
        let dup = 0, neg = 0;
        for (let pl = 0; pl < n; pl++){
          Math.random = mul(1000 * (style === '先夾金色' ? 2 : 1) + pl + 1);   // 固定種子
          reset();
          const c = clawData(); c.mode = 'furn'; fillMachine(c, 'furn');
          let coins = 0, misses = 0, day = 0, spend = 0, rday = 0; const gotIds = new Set();
          const left = () => ALL.filter(id => !FURN_OWN[id]).length;
          while (left() && day < 400){
            day++; coins += 10; let free = 1;
            while (free || coins >= 2){
              if (free) free = 0; else { coins -= 2; spend += 2; }
              if (coins < 0) neg++;
              const caps = c.m.furn.filter(e => e.t === 'cap');
              let t = caps[Math.floor(Math.random() * caps.length)];
              if (style === '先夾金色'){ const gd = caps.find(e => e.k === 'furn' && e.g === 'r'); if (gd) t = gd; }
              misses++;
              if (!(misses >= 10 || Math.random() < 0.4)) continue;
              misses = 0;
              if (gotIds.has(t.id)) dup++; gotIds.add(t.id);
              c.m.furn = c.m.furn.filter(x => x.id !== t.id);
              const r = capOpen(c, t);
              if (r.kind === 'furn'){ if (FURN_OWN[r.id]) dup++; FURN_OWN[r.id] = 1; }
              else if (r.kind === 'coin') coins += r.n;
              else if (r.kind === 'look'){ if (!S.closet.includes(r.id)) S.closet.push(r.id); }
              else if (r.kind === 'wall') WALL_OWN[r.id] = 1;
              else if (r.kind === 'wish') S.wish[r.id] = (S.wish[r.id] || 0) + 1;
              fillMachine(c, 'furn');
              if (!rday && RARE.every(id => FURN_OWN[id])) rday = day;
            }
            if (day === 14) own14.push(ALL.length - left());
            if (day === 30) own30.push(ALL.length - left());
          }
          days.push(day); rdays.push(rday || day); spent.push(spend);
        }
        res.push({ 方案: P.name, 玩法: style, 人數: n, 全拿天數平均: avg(days), 最少: Math.min(...days), 最多: Math.max(...days),
          稀有全拿天數平均: avg(rdays), 中位數: med(rdays), 花幣平均: avg(spent), 第14天件數: avg(own14), 第30天件數: avg(own30), 重複發獎: dup, 幣變負數: neg });
      }
    }
    Object.assign(GRADE.n, G0.n); Object.assign(GRADE.s, G0.s); Object.assign(GRADE.r, G0.r);
    Math.random = R0; reset();
    return { 可夾家具: ALL.length, 普通特別稀有: ['n', 's', 'r'].map(g => ALL.filter(id => furnGrade(id) === g).length), res };
  }, { plans, N_RAND, N_GOLD });
  console.log(JSON.stringify(out, null, 0).replace(/\{"方案"/g, '\n{"方案"'));
  if (errs.length) console.log('頁面錯誤', errs);
  await b.close();
})();
