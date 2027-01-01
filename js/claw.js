/* 薯餅的小窩：娃娃機 */
const W = 360, H = 440, RAIL = 74, FLOOR = 410, CHUTE = {x0:16, x1:100, top:318};
const HOME = RAIL + 44; // 爪子平常停的高度（機身在軌道下面）
const POW = { mid:{p:.4, slip:1/3} };   // 約 40% 夾到；沒夾到的有三分之一演成半路掉下去
let pow = 'mid';
const RM = REDUCE;
const imgs = {};
const cv = $('#claw'); let g = cv.getContext('2d');
let toys = [];
const claw = { x:58, y:HOME, open:1, state:'idle', hold:null, dir:0, t:0, plan:null };

// 機台裡的東西：娃娃，或是扭蛋（裡面是家具、壁紙、衣服帽子，或願望道具）
// 同一台機器兩種模式（CL-02，2026-11-28）：娃娃模式 5 顆扭蛋 5 隻娃娃（跟以前一樣），家具扭蛋模式 8 顆扭蛋 2 隻娃娃。
// 夾走扭蛋補扭蛋、夾走娃娃補娃娃，各模式一直維持自己的數量。每天第一次免費、沒夾到的保底（S.misses）兩種模式共用。
// 機台內容存在 S.earn.claw（CL-04）：扭蛋生成時就決定等級和裡面是什麼，換一批、切模式、離開、重整、重登都不重抽。
//   S.earn.claw = { v:1, mode:'doll'|'furn', m:{doll:[…], furn:[…]}, seq, rp, got:[…], pc:{家具id:片數} }
//   pc 是拼到一半的家具碎片（js/rarity.js 的 furnPick）
//   m 裡每一格：{ id, t:'cap'|娃娃, k:'furn'|'wall'|'look'|'wish', g:'n'|'s'|'r', it:東西的 id, x, y }
//   id 是穩定的編號，領過的記在 got（留最後 GOT_KEEP 個），同一顆不會領兩次；rp 是連續幾顆家具扭蛋開出來不是稀有（稀有保障）
//   day：機台上一次換新是哪一天（手機當地的 todayStr）。2026-12-04 使用者決定「改成每天換」（下面的 clawDaily）
const TOY_N = 10, GOT_KEEP = 60, RARE_PITY = 9;
const CLAW_MODE = { doll:{cap:5, name:'娃娃'}, furn:{cap:8, name:'家具扭蛋'} };
const pickDoll = () => DOLLS[Math.floor(Math.random()*DOLLS.length)];
const pickOne = a => a[Math.floor(Math.random()*a.length)];
const toyNew = (e, x, y) => ({ e, t:e.t, x, y, s:66+Math.random()*8, r:(Math.random()-.5)*.35, vy:0, wob:0 });
const live = () => toys.filter(t => !t.gone && !t.sink);
const PILE_SPOTS = [[140,392],[190,396],[240,392],[290,396],[330,390],[165,354],[215,350],[265,356],[310,352],[238,316]];

const CAP_KIND = ['furn', 'wall', 'look', 'wish'];
// 讀檔時因為片數改少而直接拼好的家具（2026-11-29 特別 2→1、稀有 3→2），initClaw 跳一次通知
const PC_DONE = [];
const entryOk = x => !!x && typeof x === 'object' && typeof x.id === 'string' && (x.t === 'cap' ? CAP_KIND.includes(x.k) : DOLLS.includes(x.t));
function clawData(){
  const E = S.earn = S.earn || {};
  let c = E.claw;
  if (!c || typeof c !== 'object' || Array.isArray(c) || c.v !== 1) c = E.claw = {v:1, mode:'doll', m:{}, seq:0, rp:0, got:[]};
  if (!CLAW_MODE[c.mode]) c.mode = 'doll';
  if (!c.m || typeof c.m !== 'object' || Array.isArray(c.m)) c.m = {};
  c.got = Array.isArray(c.got) ? c.got.filter(x => typeof x === 'string').slice(-GOT_KEEP) : [];
  c.seq = Number.isInteger(c.seq) && c.seq >= 0 ? c.seq : 0;
  c.rp = Number.isInteger(c.rp) && c.rp >= 0 ? c.rp : 0;
  // 碎片：只留還沒拿到、真的要拼的家具；片數 1 到「要幾片 − 1」
  const pc = c.pc && typeof c.pc === 'object' && !Array.isArray(c.pc) ? c.pc : {};
  for (const id of Object.keys(pc)){
    const n = pc[id], need = FURN[id] ? furnNeed(id) : 0;
    // 片數改少了，手上的碎片已經夠：直接發那件家具，不當壞資料丟掉（舊的最多 2 片，超過的是壞資料）
    if (Number.isInteger(n) && need > 0 && n >= need && n < 3 && furnGrade(id) && !FURN_OWN[id]){
      FURN_OWN[id] = 1; if (typeof newFurnAdd === 'function') newFurnAdd(id); PC_DONE.push(id);
    }
    if (!Number.isInteger(n) || n < 1 || n >= need || FURN_OWN[id] || !furnGrade(id)) delete pc[id];
  }
  c.pc = pc;
  const got = new Set(c.got), seen = new Set();
  for (const k of Object.keys(CLAW_MODE)){
    const a = (Array.isArray(c.m[k]) ? c.m[k] : []).filter(x => entryOk(x) && !got.has(x.id) && !seen.has(x.id) && seen.add(x.id));
    a.forEach(x => { if (x.k === 'furn' && !GRADE[x.g]) x.g = (x.it && furnGrade(x.it)) || 'n'; });
    // 陣列內容沒變就留原本那一個，機台上的東西（toys）指著的還是同一批
    if (a.length !== (c.m[k] || []).length || !Array.isArray(c.m[k])) c.m[k] = a;
  }
  return c;
}
const cid = c => (++c.seq).toString(36) + Math.random().toString(36).slice(2, 6);
// 兩種模式的機台裡，扭蛋已經裝了哪些東西：同一件不會同時放進兩顆扭蛋
const taken = (c, k) => new Set(Object.values(c.m).flat().filter(e => e.t === 'cap' && e.k === k && e.it).map(e => e.it));
const wallLeft = skip => WALLS.filter(id => !WALL_OWN[id] && !(typeof GIFT_WALL !== 'undefined' && GIFT_WALL[id]) && !skip.has(id));
const clawHasGold = c => Object.values(c.m).some(a => a.some(e => e.t === 'cap' && e.k === 'furn' && e.g === 'r'));

/* ---------- 扭蛋生成：裡面是什麼，補貨的時候就決定 ----------
   順序跟以前開扭蛋時一樣：缺願望道具的一半機會先給道具，再來 35% 衣服帽子，剩下的照還沒拿到的件數分壁紙和家具。
   家具才分等級（70/25/5，js/rarity.js 的 GRADE），衣服、壁紙、願望道具不算進這個比例。 */
function newCap(c){
  const e = {id:cid(c), t:'cap'};
  if (wishNeeded().length && Math.random() < .5) return Object.assign(e, {k:'wish'});   // 開的時候才看缺哪一個
  const lr = taken(c, 'look'), ll = (typeof lookLeft === 'function' ? lookLeft() : []).filter(k => !lr.has(k));
  if (ll.length && Math.random() < .35) return Object.assign(e, {k:'look', it:pickOne(ll)});
  const fr = taken(c, 'furn'), fl = Object.keys(FURN).filter(id => furnClawable(id) && !FURN_OWN[id] && !fr.has(id)).length;
  const wl = wallLeft(taken(c, 'wall'));
  if (!fl && !wl.length) return Object.assign(e, {k:'wish'});
  if (Math.random() * (fl + wl.length) < wl.length) return Object.assign(e, {k:'wall', it:pickOne(wl)});
  return Object.assign(e, furnCap(c, fr));
}
// 家具扭蛋的等級和內容。某一級新家具都拿完了：普通、特別照樣生成，開出來換幣；稀有就不再生成，也不把別級升上來
function furnCap(c, fr){
  const left = g => gradeLeft(g).filter(id => !fr.has(id));
  let g;
  // 稀有保障（CL-05）：連續 9 顆不是稀有，機台裡（兩種模式都算）又沒有金色扭蛋，這一顆就是金色。保障出現，不保障夾中
  if (c.rp >= RARE_PITY && !clawHasGold(c) && left('r').length) g = 'r';
  else {
    const x = Math.random() * (GRADE.n.w + GRADE.s.w + GRADE.r.w);
    g = x < GRADE.n.w ? 'n' : x < GRADE.n.w + GRADE.s.w ? 's' : 'r';
    if (g === 'r' && !left('r').length) g = Math.random() * (GRADE.n.w + GRADE.s.w) < GRADE.n.w ? 'n' : 's';
  }
  return {k:'furn', g, it:furnPick(g, fr)};   // it 是空的：這一級拿完了，開出來換幣
}
/* ---------- 還沒拿到的娃娃（2026-12-08 使用者：娃娃機一直抽不到鴨比，「照這樣做」） ----------
   以前每格娃娃都從九隻裡平均抽，一天出現某一隻的機率大約 44%，新來的娃娃常常好幾天都看不到。
   現在每天換新（clawDaily → fillMachine）和夾走一格補新的（refill）時：家裡還有沒拿到的娃娃，這一台的娃娃格裡又一隻都沒有，
   這一格就從沒拿到的裡面抽。九隻都有了就照舊平均抽。「家裡有」照 DOLL_N（1 以上；送人、當店員的照 js/earn.js 原本的規則算）。
   扭蛋（等級、稀有保障 rp、碎片 pc）都不經過這裡，不受影響。 */
const dollMiss = () => DOLLS.filter(d => !DOLL_N[d]);
function pickDollFor(list){
  const miss = dollMiss();
  if (miss.length && !(list || []).some(e => e.t !== 'cap' && miss.includes(e.t))) return pickOne(miss);
  return pickDoll();
}
const newDoll = (c, list) => ({id:cid(c), t:pickDollFor(list)});
/* 這次更新後第一次載入娃娃機：家裡沒有鴨比、兩台機台裡也沒有，就把現在這一台（c.mode）的一格娃娃換成鴨比，一打開就看得到，不用等到隔天換新。
   只做一次，記在 S.earn.claw.pf。兩台合併存檔時 pf 不特別合：沒做過的那一台只有在「家裡沒有、機台也沒有」時才會換，換一次也不會多。 */
function clawPlatyFix(c){
  if (c.pf || !DOLLS.includes('platy')) return false;
  c.pf = 1;
  if (DOLL_N.platy || Object.values(c.m).some(a => Array.isArray(a) && a.some(e => e.t === 'platy'))) return false;
  const a = c.m[c.mode] = Array.isArray(c.m[c.mode]) ? c.m[c.mode] : [];
  const i = a.findIndex(e => e.t !== 'cap');
  const e = {id:cid(c), t:'platy'};
  if (i < 0){ if (a.length < TOY_N) a.push(e); else return false; }
  else { if (Number.isFinite(a[i].x)){ e.x = a[i].x; e.y = a[i].y; } a[i] = e; }
  return true;
}
/* ---------- 每天換一次（2026-12-04 使用者：娃娃機的內容一直沒換，決定「改成每天換」） ----------
   以前照 CL-04 只有夾走的那一格補新的，一直夾不到就永遠是同一批。現在每天第一次（開遊戲、進娃娃機那一頁、換一批、切模式時看到跨日）
   兩種模式沒被夾走的都重新抽，照 newCap、newDoll 生成，兩台機台一起換，同一件不會同時在兩顆扭蛋（taken 兩邊都算）。
   - 金色扭蛋（稀有家具）留著不換：換掉的話稀有保障等於被吃掉。
   - rp（連續幾顆不是稀有）不動：rp 只算開過的扭蛋，換掉的沒開過，不算進去，保障不會倒退也不會因為換新變快。
     rp 滿了而機台裡沒有金色時，newCap 本來就會補一顆金色，換新時照樣補。
   - 一天最多換一次，而且日期只往前走：手機時間調回去不會再換一次（不能靠一直換新多拿稀有）。
   - 碎片 pc、領過的 got、seq 都不動。換一批照舊免費、只換位置。
   - 兩台合併：day 取比較新的那一個（js/account.js 的 mergeSave），同一天不會換兩次 */
let clawFresh = false;   // 換新了、還沒在畫面上演（進娃娃機那一頁時新的掉下來、跳一句提示）
const clawKeep = e => e.t === 'cap' && e.k === 'furn' && e.g === 'r';
function clawDaily(c){
  const t = todayStr();
  if (typeof c.day === 'string' && c.day >= t) return false;
  const had = Object.values(c.m).some(a => Array.isArray(a) && a.length);
  c.day = t;
  if (!had) return false;   // 第一次玩：機台本來就是新的
  for (const k of Object.keys(CLAW_MODE)) c.m[k] = (Array.isArray(c.m[k]) ? c.m[k] : []).filter(clawKeep);
  for (const k of Object.keys(CLAW_MODE)) fillMachine(c, k);
  clawFresh = true;
  return true;
}
// 在娃娃機那一頁上：跨日了就換，新的掉下來、跳提示。回傳有沒有換
function clawFreshShow(){
  const c = clawData(); clawDaily(c);
  if (!clawFresh || (typeof page !== 'undefined' && page !== 'claw') || clawBusy()) return false;
  clawFresh = false;
  dropIn(clawLayout(c.m[c.mode]));
  save();
  const gold = Object.values(c.m).some(a => a.some(clawKeep));
  setTimeout(() => toast(`今天的娃娃機換新了${gold ? '，金色扭蛋還留著' : ''}`), S.day && !S.day.free ? 2600 : 300);
  return true;
}
function fillMachine(c, mode){
  const a = c.m[mode] = c.m[mode] || [], cap = CLAW_MODE[mode].cap;
  while (a.length < TOY_N) a.push(a.filter(e => e.t === 'cap').length < cap ? newCap(c) : newDoll(c, a));
  return a;
}
// 開扭蛋：生成時放的東西後來在小店買到了，就換同一級的另一件；同一級都拿完了換幣。
// 回傳 {kind:'furn', id, g, pc}（拼好了，pc 是用了幾片）、{kind:'piece', id, g, n, need}（多一片碎片）或 {kind:'coin', g, n}
function capOpen(c, e){
  if (e.k === 'furn'){
    let id = e.it && FURN[e.it] && !FURN_OWN[e.it] && furnGrade(e.it) === e.g ? e.it : '';
    if (!id){ const fr = taken(c, 'furn'); fr.delete(e.it); id = furnPick(e.g, fr); }
    c.rp = id && e.g === 'r' ? 0 : Math.min(RARE_PITY, c.rp + 1);   // 最多記到 9，滿了就等下一顆金色
    if (!id) return {kind:'coin', g:e.g, n:GRADE[e.g].sub || GRADE.s.sub};
    const need = GRADE[e.g].pc || 1, n = (c.pc[id] || 0) + 1;
    if (n < need){ c.pc[id] = n; return {kind:'piece', id, g:e.g, n, need}; }
    delete c.pc[id];
    return {kind:'furn', id, g:e.g, pc:need};
  }
  if (e.k === 'wall'){
    let id = e.it && WALLS.includes(e.it) && !WALL_OWN[e.it] ? e.it : '';
    if (!id){ const l = wallLeft(taken(c, 'wall')); if (l.length) id = pickOne(l); }
    if (id) return {kind:'wall', id};
  }
  if (e.k === 'look'){
    const ok = typeof lookLeft === 'function' ? lookLeft() : [];   // 圍巾只有十二月開得到：十二月生成、一月才開，就換別件
    let id = ok.includes(e.it) ? e.it : '';
    if (!id){ const lr = taken(c, 'look'), l = ok.filter(k => !lr.has(k)); if (l.length) id = pickOne(l); }
    if (id) return {kind:'look', id};
  }
  const need = wishNeeded();
  return {kind:'wish', id:need.length ? pickOne(need) : pickOne(Object.keys(WISH))};
}

/* ---------- 擺位置 ---------- */
const posOk = e => Number.isFinite(e.x) && Number.isFinite(e.y) && e.x >= CHUTE.x1 + 20 && e.x <= W - 20 && e.y >= 200 && e.y <= FLOOR;
// 記下落地的位置；有變才回 true
function setPos(e, x, y){ x = Math.round(x); y = Math.round(y); if (e.x === x && e.y === y) return false; e.x = x; e.y = y; return true; }
function shuffle(a){ for (let i = a.length - 1; i > 0; i--){ const j = Math.floor(Math.random()*(i+1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
// 排 10 個：照 x 排序後平均分組，少的那一種每組放一個，扭蛋和娃娃就會左右散開，不會全擠在同一邊
function clawLayout(list){
  const n = Math.min(list.length, PILE_SPOTS.length);
  const byX = PILE_SPOTS.slice(0, n).map((p, i) => i).sort((a, b) => PILE_SPOTS[a][0] - PILE_SPOTS[b][0]);
  const caps = shuffle(list.filter(e => e.t === 'cap')), dolls = shuffle(list.filter(e => e.t !== 'cap'));
  const [few, many] = caps.length <= dolls.length ? [caps, dolls] : [dolls, caps];
  const pick = new Set();
  for (let k = 0; k < few.length; k++){
    const a = Math.floor(k * n / few.length), b = Math.floor((k + 1) * n / few.length);
    pick.add(byX[a + Math.floor(Math.random() * (b - a))]);
  }
  let fi = 0, mi = 0;
  return PILE_SPOTS.slice(0, n).map(([x, y], i) => ({ e: pick.has(i) ? few[fi++] : many[mi++], x: x + (Math.random()*10-5), y }));
}
// 有存位置就照存的擺；舊存檔、或剛補進來還沒落地就離開的，整台重新排（只換位置，內容不變）
const spotsFor = list => list.length && list.every(posOk) ? list.map(e => ({e, x:e.x, y:e.y})) : clawLayout(list);
function pile(){
  const c = clawData(); clawDaily(c); clawPlatyFix(c);
  const spots = spotsFor(fillMachine(c, c.mode));
  spots.forEach(p => setPos(p.e, p.x, p.y));
  toys = spots.map(p => toyNew(p.e, p.x, p.y));
}
function refill(){
  const c = clawData(), list = c.m[c.mode] || [];
  if (list.length >= TOY_N) return;
  const e = list.filter(e => e.t === 'cap').length < CLAW_MODE[c.mode].cap ? newCap(c) : newDoll(c, list);
  list.push(e);
  const x = 150 + Math.random()*170;   // 還沒落地沒有 y：落地時才記位置
  toys.push(Object.assign(toyNew(e, x, RAIL+60), { fall:true, rest:restY(x) }));
}
// 舊的往下掉、淡掉，新的從上面掉下來（0.5 秒內）；減少動態效果就直接換
function dropIn(spots){
  spots.forEach(p => setPos(p.e, p.x, p.y));
  if (RM){ toys = spots.map(p => toyNew(p.e, p.x, p.y)); return; }
  toys = toys.filter(t => !t.gone);
  toys.forEach(t => { t.sink = 1; t.fall = false; t.alpha = 1; });
  spots.forEach(p => {
    const t = toyNew(p.e, p.x, RAIL+60), T = .3 + Math.random()*.15;   // T 秒內落地
    t.fall = true; t.rest = p.y; t.vy = Math.max(0, (p.y - t.y - 450*T*T) / T);
    toys.push(t);
  });
}
// 換一批：免費、不限次數。只重新排位置，扭蛋的等級和內容都不重抽（CL-04）
const clawBusy = () => claw.state !== 'idle' || toys.some(t => t.held || (t.toChute && !t.gone)) || !!document.querySelector('.over');
function clawReroll(){
  if (clawBusy()) return;
  if (clawFreshShow()) return;   // 剛好跨日：這一下就是換新（新的已經掉下來了）
  const c = clawData();
  dropIn(clawLayout(fillMachine(c, c.mode)));
  save();
}
// 切模式：這一台的東西和位置都已經存著，換上另一台存的
function clawSwitch(m){
  const c = clawData();
  if (m === c.mode || !CLAW_MODE[m] || clawBusy()) return;
  c.mode = m;
  if (!clawFreshShow()) dropIn(spotsFor(fillMachine(c, m)));
  save(); renderMode();
}
function restY(x){ // 簡單的堆疊高度
  let y = 396;
  for (const t of toys) if (!t.gone && !t.sink && !t.held && !t.fall && Math.abs(t.x-x) < 34) y = Math.min(y, t.y - 38);
  return Math.max(y, 250);
}
function fit(){
  const d = Math.min(3, devicePixelRatio||1), r = cv.getBoundingClientRect();
  const w = Math.round(r.width*d), h = Math.round(r.height*d);
  if (cv.width!==w || cv.height!==h){ cv.width=w; cv.height=h; }
  g.setTransform(cv.width/W,0,0,cv.height/H,0,0);
}
function rr(x,y,w,h,r){ g.beginPath(); g.roundRect ? g.roundRect(x,y,w,h,r) : g.rect(x,y,w,h); }
let tick = 0;
function drawCabinet(){
  // 外框
  let gr = g.createLinearGradient(0,0,0,H); gr.addColorStop(0,'#ff9ccb'); gr.addColorStop(1,'#ff5aa5');
  g.fillStyle = gr; rr(0,0,W,H,22); g.fill();
  // 招牌
  g.fillStyle = '#fff3c4'; rr(14,10,W-28,40,16); g.fill();
  for (let i=0;i<12;i++){ const on = RM ? i%2===0 : ((i + Math.floor(tick/30)) % 3 === 0);
    g.fillStyle = on ? '#ffc928' : '#ffe8f2'; g.beginPath(); g.arc(30 + i*27.3, 30, 5, 0, 7); g.fill(); }
  // 招牌上的小蛋
  g.fillStyle = '#fff'; g.beginPath(); g.ellipse(W/2, 30, 13, 16, 0, 0, 7); g.fill();
  g.fillStyle = '#ffc928'; g.beginPath(); g.arc(W/2, 33, 7, 0, 7); g.fill();
  // 玻璃內部
  gr = g.createLinearGradient(0,58,0,H-14); gr.addColorStop(0,'#fffafd'); gr.addColorStop(1,'#ffe1ef');
  g.fillStyle = gr; rr(12,58,W-24,H-72,16); g.fill();
  // 底部地板
  g.fillStyle = '#ffd1e6'; rr(12,FLOOR,W-24,H-14-FLOOR,[0,0,16,16]); g.fill();
  // 軌道
  g.fillStyle = '#e14f93'; rr(22,RAIL-6,W-44,8,4); g.fill();
  g.fillStyle = 'rgba(255,255,255,.6)'; g.fillRect(26,RAIL-5,W-52,2);
}
function drawChute(front){
  if (!front){
    g.fillStyle = 'rgba(225,79,147,.18)'; rr(CHUTE.x0, CHUTE.top, CHUTE.x1-CHUTE.x0, FLOOR-CHUTE.top+6, 8); g.fill();
    return;
  }
  // 透明壓克力牆
  g.fillStyle = 'rgba(255,255,255,.5)'; rr(CHUTE.x0, CHUTE.top, CHUTE.x1-CHUTE.x0, FLOOR-CHUTE.top, 8); g.fill();
  g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = 3; g.stroke();
  g.fillStyle = '#ff6fb0'; rr(CHUTE.x0+8, CHUTE.top+28, CHUTE.x1-CHUTE.x0-16, 22, 11); g.fill();
  g.fillStyle = '#fff'; g.font = '800 12px ' + cvFam('出口', 'head'); g.textAlign='center'; g.textBaseline='middle';
  g.fillText('出口', (CHUTE.x0+CHUTE.x1)/2, CHUTE.top+39.5);
}
// 扭蛋：家具扭蛋照等級換顏色（CL-03），上半畫幾顆星、下半寫等級，不只靠顏色分。壁紙、衣服、願望道具的扭蛋照舊是粉紅色畫愛心
// [上半, 外框, 字]：普通照舊粉紅、特別紫色、稀有金色
const CAP_COL = { n:['#ff9cc8','#e14f93','#e14f93'], s:['#c3b2ff','#8a74e6','#7a62de'], r:['#ffd24a','#d99a00','#a86f00'] };
function drawCap(s, e){
  const r = s*0.34, gr = e && e.k === 'furn' && CAP_COL[e.g] ? e.g : null, [top, ink, txt] = CAP_COL[gr || 'n'];
  if (gr === 'r'){ g.shadowColor = 'rgba(255,196,40,.85)'; g.shadowBlur = RM ? 10 : 9 + Math.sin(tick*.08)*5; }   // 金蛋外面一圈光；減少動態效果就不閃
  g.fillStyle = '#fff'; g.beginPath(); g.arc(0,0,r,0,7); g.fill();
  g.shadowBlur = 0; g.shadowColor = 'transparent';
  g.fillStyle = top; g.beginPath(); g.arc(0,0,r,Math.PI,0); g.closePath(); g.fill();
  g.strokeStyle = ink; g.lineWidth = 2.4; g.beginPath(); g.arc(0,0,r,0,7); g.stroke();
  g.beginPath(); g.moveTo(-r,0); g.lineTo(r,0); g.stroke();
  g.fillStyle = 'rgba(255,255,255,.8)'; g.beginPath(); g.ellipse(-r*.55,-r*.62,r*.2,r*.1,-.5,0,7); g.fill();
  if (!gr){ heart(0, r*.48, r*.22, '#ffc2dc'); return; }
  const n = GRADE[gr].star, gap = r*.4;
  g.fillStyle = '#fff'; g.strokeStyle = ink; g.lineWidth = 1.2;
  for (let i = 0; i < n; i++){ star((i - (n-1)/2)*gap, -r*.42, r*.2); g.fill(); g.stroke(); }
  g.fillStyle = txt; g.font = `800 ${(r*.42).toFixed(1)}px ${cvFam(GRADE[gr].name, 'head')}`; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(GRADE[gr].name, 0, r*.5);
}
function drawToy(t){
  g.save(); if (t.sink) g.globalAlpha = Math.max(0, t.alpha);   // 換一批時往下掉的舊東西，慢慢淡掉
  g.translate(t.x, t.y); g.rotate(t.r + Math.sin(t.wob)*0.18*(t.wobA||0));
  if (t.t === 'cap') drawCap(t.s, t.e);
  else { const im = imgs[t.t]; if (im) g.drawImage(im, -t.s/2, -t.s/2, t.s, t.s); }
  g.restore();
}
/* ---------- 爪子：五種樣子（形狀和轉軸都一樣，只換外觀） ---------- */
let clawStyle = S.clawStyle;
function armAt(x, y, th, s, fn){ g.save(); g.translate(x + s*6, y + 4); g.scale(s, 1); g.rotate(th); fn(); g.restore(); }
function curve(){ g.beginPath(); g.moveTo(0,0); g.quadraticCurveTo(20,2,26,14); g.quadraticCurveTo(33,30,30,44); g.quadraticCurveTo(28,57,20,61); }
function cable(x, rail, y, col, w){ g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(x, rail); g.lineTo(x, y); g.stroke(); }
function heart(cx, cy, r, col){ g.fillStyle = col; g.beginPath(); g.moveTo(cx, cy+r*0.9); g.bezierCurveTo(cx-r*1.3, cy, cx-r*0.8, cy-r*1.1, cx, cy-r*0.45); g.bezierCurveTo(cx+r*0.8, cy-r*1.1, cx+r*1.3, cy, cx, cy+r*0.9); g.fill(); }
function eyes(x, ey, gap, holding, blink, ink){
  g.strokeStyle = ink; g.fillStyle = ink; g.lineWidth = 1.8;
  for (const s of [-1,1]){
    const ex = x + s*gap;
    if (holding){ g.beginPath(); g.arc(ex, ey+1.2, 2.6, Math.PI*1.15, Math.PI*1.85); g.stroke(); }
    else if (blink){ g.beginPath(); g.moveTo(ex-2.2, ey); g.lineTo(ex+2.2, ey); g.stroke(); }
    else { g.fillStyle = ink; g.beginPath(); g.ellipse(ex, ey, 1.9, 2.4, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(ex+0.6, ey-0.9, 0.7, 0, 7); g.fill(); }
  }
}
function wmouth(x, my, ink){ g.beginPath(); g.moveTo(x-2.4, my); g.quadraticCurveTo(x-1.2, my+2, x, my+0.2); g.quadraticCurveTo(x+1.2, my+2, x+2.4, my); g.strokeStyle = ink; g.lineWidth = 1.3; g.stroke(); }
function blush(x, by, dx, col){ g.fillStyle = col; g.beginPath(); g.ellipse(x-dx, by, 3, 1.9, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(x+dx, by, 3, 1.9, 0, 0, 7); g.fill(); }
function star(cx, cy, r){ g.beginPath(); for (let i = 0; i < 10; i++){ const a = -Math.PI/2 + i*Math.PI/5, d = i%2 ? r*0.48 : r; g.lineTo(cx + Math.cos(a)*d, cy + Math.sin(a)*d); } g.closePath(); }

const CLAW_STYLES = {
  // 蛋蛋：白蛋小臉、頭上蝴蝶結、黃爪粉紅小球
  egg(x, y, open, holding, blink, rail){
    cable(x, rail, y-44, '#f08cbc', 2.4);
    g.fillStyle = '#e14f93'; rr(x-15, rail-11, 30, 15, 7.5); g.fill();
    heart(x, rail-4.5, 4, '#fff');
    const th = 0.38 - open*0.62;
    for (const s of [-1,1]) armAt(x, y, th, s, () => {
      curve(); g.strokeStyle = '#e89a2e'; g.lineWidth = 9; g.stroke();
      curve(); g.strokeStyle = '#ffd95e'; g.lineWidth = 5.6; g.stroke();
      g.beginPath(); g.moveTo(8,1.5); g.quadraticCurveTo(19,3.5,23,11); g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 1.8; g.stroke();
      g.fillStyle = '#ff8fc0'; g.strokeStyle = '#e8669f'; g.lineWidth = 1.6; g.beginPath(); g.arc(19, 61.5, 4.6, 0, 7); g.fill(); g.stroke();
      g.fillStyle = 'rgba(255,255,255,.8)'; g.beginPath(); g.arc(17.6, 60, 1.3, 0, 7); g.fill();
    });
    g.fillStyle = '#ffd95e'; g.strokeStyle = '#e89a2e'; g.lineWidth = 2; rr(x-13, y-5, 26, 11, 5.5); g.fill(); g.stroke();
    g.fillStyle = '#fffdf8'; g.strokeStyle = '#f3b9d3'; g.lineWidth = 2; g.beginPath(); g.ellipse(x, y-20, 15.5, 18, 0, 0, 7); g.fill(); g.stroke();
    g.fillStyle = 'rgba(255,255,255,.95)'; g.beginPath(); g.ellipse(x-7, y-28, 3, 5, -0.4, 0, 7); g.fill();
    eyes(x, y-21, 5.5, holding, blink, '#4a2f3a');
    blush(x, y-15.5, 9.5, 'rgba(255,128,180,.55)'); wmouth(x, y-16, '#4a2f3a');
    g.fillStyle = '#ff6fb0'; g.strokeStyle = '#e14f93'; g.lineWidth = 1.4;
    for (const s of [-1,1]){ g.beginPath(); g.moveTo(x, y-38); g.quadraticCurveTo(x+s*10, y-47, x+s*9, y-36); g.quadraticCurveTo(x+s*5, y-34, x, y-38); g.fill(); g.stroke(); }
    g.beginPath(); g.arc(x, y-38, 2.6, 0, 7); g.fill(); g.stroke();
  },
  // 貓掌：橘貓頭、鈴鐺項圈、爪子尖端是有肉球的小貓掌
  cat(x, y, open, holding, blink, rail){
    cable(x, rail, y-40, '#e7b98f', 2.4);
    g.fillStyle = '#f08a3c'; rr(x-15, rail-11, 30, 15, 7.5); g.fill();
    g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x, rail-2.8, 3.2, 2.6, 0, 0, 7); g.fill();
    for (const d of [-3.6, 0, 3.6]){ g.beginPath(); g.arc(x+d, rail-7.2, 1.4, 0, 7); g.fill(); }
    const th = 0.38 - open*0.62;
    for (const s of [-1,1]) armAt(x, y, th, s, () => {
      curve(); g.strokeStyle = '#d9803a'; g.lineWidth = 10; g.stroke();
      curve(); g.strokeStyle = '#fff1df'; g.lineWidth = 6.6; g.stroke();
      g.strokeStyle = '#f5a25a'; g.lineWidth = 2.2;
      g.beginPath(); g.moveTo(25,17); g.lineTo(31,15); g.moveTo(28,30); g.lineTo(34,30); g.stroke();
      g.fillStyle = '#fff1df'; g.strokeStyle = '#d9803a'; g.lineWidth = 1.8;
      g.beginPath(); g.ellipse(18.5, 61, 6.4, 5.6, -0.5, 0, 7); g.fill(); g.stroke();
      g.fillStyle = '#ff9fbf'; g.beginPath(); g.ellipse(17.6, 62.2, 2.6, 2.1, -0.5, 0, 7); g.fill();
      for (const [px,py] of [[13.6,59.6],[16.2,56.6],[20.4,56.2]]){ g.beginPath(); g.arc(px, py, 1.15, 0, 7); g.fill(); }
    });
    g.fillStyle = '#ff6fb0'; g.strokeStyle = '#e14f93'; g.lineWidth = 1.6; rr(x-13, y-6, 26, 8, 4); g.fill(); g.stroke();
    g.fillStyle = '#ffd23c'; g.strokeStyle = '#d98e00'; g.beginPath(); g.arc(x, y+3, 3.6, 0, 7); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(x-2.4, y+3); g.lineTo(x+2.4, y+3); g.stroke();
    g.fillStyle = '#ffb26b'; g.strokeStyle = '#d9803a'; g.lineWidth = 2;
    for (const s of [-1,1]){ g.beginPath(); g.moveTo(x+s*5, y-31); g.lineTo(x+s*14, y-41); g.lineTo(x+s*16, y-23); g.closePath(); g.fill(); g.stroke(); }
    g.fillStyle = '#ffc6d8'; for (const s of [-1,1]){ g.beginPath(); g.moveTo(x+s*8, y-31); g.lineTo(x+s*13.2, y-37); g.lineTo(x+s*14, y-27); g.closePath(); g.fill(); }
    g.fillStyle = '#ffb26b'; g.strokeStyle = '#d9803a'; g.lineWidth = 2; g.beginPath(); g.ellipse(x, y-19, 17.5, 15, 0, 0, 7); g.fill(); g.stroke();
    g.fillStyle = '#fff1df'; g.beginPath(); g.ellipse(x, y-13, 9.5, 6.5, 0, 0, 7); g.fill();
    g.strokeStyle = '#e8853a'; g.lineWidth = 2; g.beginPath(); for (const d of [-4,0,4]){ g.moveTo(x+d, y-33); g.lineTo(x+d*0.7, y-28.5); } g.stroke();
    eyes(x, y-20, 6.5, holding, blink, '#4a2f3a');
    g.fillStyle = '#ff7fa8'; g.beginPath(); g.moveTo(x-1.8, y-15.8); g.lineTo(x+1.8, y-15.8); g.lineTo(x, y-14); g.closePath(); g.fill();
    wmouth(x, y-13.4, '#4a2f3a');
    g.strokeStyle = 'rgba(122,70,40,.55)'; g.lineWidth = 1;
    g.beginPath(); for (const s of [-1,1]){ g.moveTo(x+s*9, y-15); g.lineTo(x+s*16, y-16.5); g.moveTo(x+s*9, y-13); g.lineTo(x+s*16, y-12); } g.stroke();
    blush(x, y-14.5, 12, 'rgba(255,110,150,.45)');
  },
  // 小雞：黃色圓身體、頭上一撮毛、兩邊小翅膀會拍
  chick(x, y, open, holding, blink, rail){
    cable(x, rail, y-42, '#8fcff0', 2.4);
    g.fillStyle = '#4fb3e8'; rr(x-15, rail-11, 30, 15, 7.5); g.fill();
    g.fillStyle = '#fff'; g.beginPath(); g.arc(x-5, rail-3.5, 2.6, 0, 7); g.arc(x, rail-5.5, 3, 0, 7); g.arc(x+5, rail-3.5, 2.6, 0, 7); g.fill();
    const th = 0.38 - open*0.62;
    const toes = () => { g.beginPath(); g.moveTo(20,61); g.lineTo(13.5,62.5); g.moveTo(20,61); g.lineTo(15,56.5); g.moveTo(20,61); g.lineTo(19,66.5); };
    for (const s of [-1,1]) armAt(x, y, th, s, () => {
      curve(); g.strokeStyle = '#e0731a'; g.lineWidth = 8; g.stroke();
      curve(); g.strokeStyle = '#ffa646'; g.lineWidth = 4.6; g.stroke();
      toes(); g.strokeStyle = '#e0731a'; g.lineWidth = 4.2; g.stroke();
      toes(); g.strokeStyle = '#ffa646'; g.lineWidth = 1.8; g.stroke();
    });
    g.fillStyle = '#fff'; g.strokeStyle = '#8fcff0'; g.lineWidth = 2; rr(x-12, y-5, 24, 10, 5); g.fill(); g.stroke();
    const flap = (RM || typeof claw === 'undefined') ? 0 : Math.sin(tick*0.25) * (claw.state === 'idle' ? 0.08 : 0.3);
    g.fillStyle = '#ffd23c'; g.strokeStyle = '#e8a800'; g.lineWidth = 1.8;
    for (const s of [-1,1]){ g.save(); g.translate(x+s*14, y-18); g.rotate(s*(0.5+flap)); g.beginPath(); g.ellipse(s*3, 0, 6, 4, 0, 0, 7); g.fill(); g.stroke(); g.restore(); }
    g.fillStyle = '#ffe45e'; g.strokeStyle = '#e8b400'; g.lineWidth = 2; g.beginPath(); g.ellipse(x, y-20, 15.5, 17, 0, 0, 7); g.fill(); g.stroke();
    g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.ellipse(x-7, y-28, 2.8, 4.6, -0.4, 0, 7); g.fill();
    g.strokeStyle = '#e8b400'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(x, y-36); g.quadraticCurveTo(x-2, y-44, x-6, y-42); g.moveTo(x, y-36); g.quadraticCurveTo(x+1, y-45, x+5, y-44); g.stroke();
    eyes(x, y-23, 5.6, holding, blink, '#3d2a1e');
    g.fillStyle = '#ff8a2a'; g.strokeStyle = '#d9640e'; g.lineWidth = 1.2;
    g.beginPath(); g.moveTo(x-3.6, y-17.5); g.lineTo(x, y-20.2); g.lineTo(x+3.6, y-17.5); g.lineTo(x, y-14.6); g.closePath(); g.fill(); g.stroke();
    blush(x, y-17, 10, 'rgba(255,120,90,.45)');
  },
  // 糖果：馬卡龍身體、拐杖糖條紋爪、尖端小星星、頂上一顆櫻桃
  candy(x, y, open, holding, blink, rail){
    cable(x, rail, y-38, '#9fdcc5', 2.6);
    g.fillStyle = '#5cc9a7'; rr(x-15, rail-11, 30, 15, 7.5); g.fill();
    g.fillStyle = '#fff'; for (const d of [-7,0,7]){ g.beginPath(); g.arc(x+d, rail-3.5, 1.6, 0, 7); g.fill(); }
    const th = 0.38 - open*0.62;
    for (const s of [-1,1]) armAt(x, y, th, s, () => {
      curve(); g.strokeStyle = '#e8669f'; g.lineWidth = 9.4; g.stroke();
      curve(); g.strokeStyle = '#fff'; g.lineWidth = 6.4; g.stroke();
      g.setLineDash([4.2, 4.2]); g.lineCap = 'butt'; curve(); g.strokeStyle = '#ff7fb5'; g.lineWidth = 6.4; g.stroke(); g.setLineDash([]); g.lineCap = 'round';
      star(19.5, 61.5, 6.6); g.fillStyle = '#ffd23c'; g.strokeStyle = '#e09b00'; g.lineWidth = 1.6; g.fill(); g.stroke();
      g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.arc(18, 59.6, 1.2, 0, 7); g.fill();
    });
    g.fillStyle = '#fff'; g.strokeStyle = '#e8669f'; g.lineWidth = 2; rr(x-12, y-5, 24, 10, 5); g.fill(); g.stroke();
    g.fillStyle = '#b8ecd9'; g.strokeStyle = '#5cc9a7'; g.lineWidth = 2;
    g.beginPath(); g.ellipse(x, y-11, 16.5, 7.5, 0, 0, 7); g.fill(); g.stroke();
    g.fillStyle = '#fffaf0'; g.strokeStyle = '#f0d9b5'; g.lineWidth = 1.4;
    g.beginPath(); for (let i = 0; i <= 8; i++) g.lineTo(x-15 + i*3.75, y-16.5 + (i%2 ? 1.6 : -0.4)); g.lineTo(x+15, y-13.5); g.lineTo(x-15, y-13.5); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#ffc1d9'; g.strokeStyle = '#e8669f'; g.lineWidth = 2;
    g.beginPath(); g.ellipse(x, y-25, 17, 11, 0, 0, 7); g.fill(); g.stroke();
    g.fillStyle = 'rgba(255,255,255,.8)'; g.beginPath(); g.ellipse(x-8, y-30, 4, 2, -0.3, 0, 7); g.fill();
    eyes(x, y-25.5, 6, holding, blink, '#4a2f3a');
    blush(x, y-21.5, 10.5, 'rgba(255,90,150,.5)'); wmouth(x, y-22, '#4a2f3a');
    g.strokeStyle = '#3f9a5c'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x, y-36); g.quadraticCurveTo(x+2, y-42, x+6, y-43); g.stroke();
    g.fillStyle = '#ff4d6d'; g.strokeStyle = '#c4224a'; g.lineWidth = 1.4; g.beginPath(); g.arc(x, y-36.5, 3.6, 0, 7); g.fill(); g.stroke();
    g.fillStyle = '#fff'; g.beginPath(); g.arc(x-1.2, y-37.8, 1, 0, 7); g.fill();
  },
  // 金色：照真的娃娃機爪子
  gold(x, y, open, holding, blink, rail){
    cable(x, rail, y-36, '#9c8792', 2);
    g.fillStyle = '#e14f93'; rr(x-16, rail-10, 32, 14, 6); g.fill();
    const th = 0.38 - open*0.62, c = Math.cos(th), sn = Math.sin(th);
    for (const s of [-1,1]){
      const lx = 24*c - 10*sn, ly = 24*sn + 10*c;
      g.strokeStyle = '#5a4630'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(x + s*10, y-9); g.lineTo(x + s*(6+lx), y+4+ly); g.stroke();
      armAt(x, y, th, s, () => {
        const path = () => { g.beginPath(); g.moveTo(0,0); g.lineTo(24,10); g.lineTo(30,40); g.quadraticCurveTo(32,57,21,63); };
        path(); g.strokeStyle = '#9a6a00'; g.lineWidth = 5.5; g.stroke();
        path(); g.strokeStyle = '#ffcf3a'; g.lineWidth = 2.6; g.stroke();
        g.fillStyle = '#6b4e00'; g.beginPath(); g.arc(24,10,2.3,0,7); g.fill();
      });
    }
    g.fillStyle = '#8d8a92'; g.fillRect(x-2, y-6, 4, 11);
    g.fillStyle = '#4a3a44'; rr(x-10, y+1, 20, 6, 3); g.fill();
    const gr = g.createLinearGradient(x-12, 0, x+12, 0);
    gr.addColorStop(0, '#a26f00'); gr.addColorStop(.35, '#ffd95a'); gr.addColorStop(.62, '#f2b705'); gr.addColorStop(1, '#8f6100');
    g.fillStyle = gr; rr(x-11, y-34, 22, 30, 4); g.fill();
    g.fillStyle = '#3a2a33'; rr(x-12.5, y-38, 25, 6, 3); g.fill();
    g.fillStyle = '#8a5c00'; rr(x-7, y-29, 5, 7, 1.5); g.fill(); rr(x+2, y-29, 5, 7, 1.5); g.fill();
    g.fillStyle = '#2b2228'; g.fillRect(x-11, y-20, 22, 7);
    g.fillStyle = '#ff6fb0'; g.beginPath(); g.arc(x, y-16.5, 1.8, 0, 7); g.fill();
    g.fillStyle = '#8a5c00'; rr(x-6, y-10, 12, 3, 1.5); g.fill();
    g.fillStyle = '#9a6a00'; rr(x-13, y-6, 26, 4, 2); g.fill();
    g.fillStyle = 'rgba(255,255,255,.45)'; g.fillRect(x-6, y-33, 2, 12);
  },
};
function drawClaw(){
  const holding = toys.some(t => t.held);
  const blink = !RM && claw.state === 'idle' && (tick % 190) < 7;
  g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
  CLAW_STYLES[clawStyle](claw.x, claw.y, claw.open, holding, blink, RAIL);
  g.restore();
}
// 選爪子按鈕上的小圖（張開、不動的樣子）
function clawThumbs(){
  document.querySelectorAll('#optClaw canvas').forEach(c => {
    const d = Math.min(3, devicePixelRatio || 1), k = 0.58;
    c.width = 64*d; c.height = 74*d;
    const keep = g; g = c.getContext('2d');
    g.setTransform(d*k, 0, 0, d*k, 0, 0); g.lineCap = 'round'; g.lineJoin = 'round';
    CLAW_STYLES[c.dataset.s](55, 56, 0.85, false, false, 12);
    g = keep;
  });
}
function draw(){
  fit(); tick++;
  g.clearRect(0,0,W,H);
  drawCabinet(); drawChute(false);
  const order = toys.filter(t=>!t.gone && !t.held).sort((a,b)=>a.y-b.y);
  order.forEach(drawToy);
  const h = toys.find(t=>t.held); if (h) drawToy(h);
  drawClaw();
  drawChute(true);
  // 玻璃反光
  g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.moveTo(W-70,64); g.lineTo(W-48,64); g.lineTo(W-118,H-20); g.lineTo(W-140,H-20); g.fill();
}


const SPEED = 130;
const SLIP_MIN_X = CHUTE.x1 + 36;                    // 半路掉下去最左只能到這裡（娃娃半個身體大約 35，不會蓋到出口）
const inChute = t => t.x < CHUTE.x1 + 6;             // 娃娃的中心在出口那一格裡
function topToyAt(x){
  let best = null;
  for (const t of toys) if (!t.gone && !t.sink && !t.fall && Math.abs(t.x - x) < 26) if (!best || t.y < best.y) best = t;
  return best;
}
function startDrop(){
  if (claw.state !== 'idle') return;
  // 每天第一次夾不用幣（記在 S.day.free，換一天 planDay 會整個重排）
  planDay();
  const free = !S.day.free;
  // 幣不夠：不只說「明天再來」，列出現在還能賺幣的事（js/earn.js）
  if (!free && S.coins < COST){ if (typeof earnOpen === 'function') earnOpen(true); else toast('幣不夠了，明天再來領'); return; }
  if (typeof music !== 'undefined' && music.wake) music.wake();   // 手機要在按下去這一下叫醒音效，夾到稀有時才叮得出來（js/music.js；看的是「音效」的開關）
  if (free){ S.day.free = 1; toast('今天第一次，不用幣'); } else S.coins -= COST;
  S.misses++; renderHud(); save();
  const target = topToyAt(claw.x);
  const guaranteed = S.misses >= 10;
  const win = target && (guaranteed || Math.random() < POW[pow].p);
  let fail = null;
  if (target && !win) fail = Math.random() < POW[pow].slip ? 'slip' : 'wiggle';
  // 半路掉下去只能掉在出口右邊（SLIP_MIN_X）：不然娃娃躺在出口那一格卻沒出貨，看起來像壞掉。
  // 掉的位置 = 起點往左走 slipAt 的比例，所以 slipAt 最多只能到 slipMax；離出口太近、沒地方掉，就改演「差一點點」
  const slipMax = Math.min(.8, (claw.x - SLIP_MIN_X) / Math.max(1, claw.x - 58));
  if (fail === 'slip' && slipMax < .25) fail = 'wiggle';
  claw.plan = { target, win, fail, stopY: target ? target.y - target.s*0.42 : FLOOR - 64, slipAt: 0.25 + Math.random()*Math.max(0, slipMax - .25) };
  claw.state = 'drop'; claw.dir = 0; renderCtrl();
}
let last = 0;
function step(ts){
  const dt = Math.max(0, Math.min(0.05, (ts - (last||ts)) / 1000)); last = ts;
  // 移動
  if (claw.state === 'idle' && claw.dir){ claw.x = Math.max(58, Math.min(W-58, claw.x + claw.dir*SPEED*dt)); }
  const P = claw.plan;
  if (claw.state === 'drop'){
    claw.y += 150*dt;
    if (claw.y >= P.stopY){ claw.y = P.stopY; claw.state = 'close'; claw.t = 0; }
  } else if (claw.state === 'close'){
    claw.t += dt; claw.open = Math.max(P.target ? 0.25 : 0, 1 - claw.t*2.2);
    if (claw.t > 0.5){
      if (P.target && (P.win || P.fail === 'slip')){ P.target.held = true; claw.state = 'lift'; }
      else { if (P.target){ P.target.wobA = 1; P.target.wob = 0; } claw.state = 'lift'; }
    }
  } else if (claw.state === 'lift'){
    claw.y -= 120*dt;
    if (P.target && !P.target.held && P.fail === 'wiggle'){ P.target.wob += dt*14; P.target.wobA = Math.max(0, (P.target.wobA||0) - dt*1.2); }
    if (claw.y <= HOME){ claw.y = HOME; claw.state = 'carry'; claw.carry0 = claw.x; }
  } else if (claw.state === 'carry'){
    claw.x -= SPEED*dt;
    const h = toys.find(t=>t.held);
    if (h && P.fail === 'slip' && ((claw.carry0 - claw.x) / Math.max(1, claw.carry0 - 58) > P.slipAt || claw.x <= SLIP_MIN_X)){
      h.held = false; h.fall = true; h.vy = 0; h.rest = restY(h.x); claw.open = 0.6;
      toast('啊，掉下去了…');
    }
    if (claw.x <= 58){ claw.x = 58; claw.state = 'release'; claw.t = 0; }
  } else if (claw.state === 'release'){
    claw.t += dt; claw.open = Math.min(1, claw.open + dt*3);
    const h = toys.find(t=>t.held);
    if (h && claw.t > 0.2){ h.held = false; h.fall = true; h.vy = 0; h.rest = FLOOR + 60; h.toChute = true; }
    if (claw.t > 0.6){
      claw.state = 'idle'; claw.open = 1; claw.plan = null;
      if (!P.win){ if (P.fail !== 'slip') toast(P.target ? '差一點點' : '沒夾到東西'); }
      renderCtrl();
    }
  }
  if (claw.state !== 'idle' && claw.state !== 'drop' && claw.state !== 'close'){ if (claw.state!=='release') claw.open = Math.min(claw.open, P && P.target && (P.win||P.fail==='slip') && toys.some(t=>t.held) ? 0.25 : claw.open); }
  // 拿著的玩偶跟著爪子
  const h = toys.find(t=>t.held);
  if (h){ h.x = claw.x; h.y = claw.y + h.s*0.42; }
  // 掉落
  for (const t of toys){
    if (t.sink){ t.y += 160*dt; t.alpha -= dt*4; if (t.alpha <= 0) t.gone = true; continue; }   // 換一批：舊的往下掉、0.25 秒淡掉
    if (t.fall){
      t.vy += 900*dt; t.y += t.vy*dt;
      if (t.y >= t.rest){
        // 保險：不管怎麼掉的，落地的位置在出口那一格裡，就當作夾到，繼續往下掉進出口、照樣出貨
        if (!t.toChute && inChute(t)){ t.toChute = true; t.rest = FLOOR + 60; continue; }
        t.y = t.rest; t.fall = false; t.wobA = .6; t.wob = 0;
        if (t.toChute){ t.gone = true; S.misses = 0; S.wins++; renderHud(); save(); showPrize(t); }
        else if (t.e && setPos(t.e, t.x, t.y)) save();   // 補進來的、半路掉下去的：記下落地的位置，重整後還在那裡
      }
    }
    // 保險：已經躺在出口那一格裡的（舊版留下來的），爪子閒著時也讓它掉進去出貨
    else if (!t.gone && !t.held && claw.state === 'idle' && inChute(t)){ t.fall = true; t.vy = 0; t.rest = FLOOR + 60; t.toChute = true; }
    if (t.wobA > 0 && !t.held && claw.state !== 'lift'){ t.wob += dt*12; t.wobA = Math.max(0, t.wobA - dt*1.4); }
  }
  if (toys.length > 40) toys = toys.filter(t => !t.gone);
  // 爪子在動、卡片開著：換一批和切模式是灰的
  const busy = clawBusy();
  for (const b of document.querySelectorAll('#clawRf, #clawMode [data-m]')) if (b.disabled !== busy) b.disabled = busy;
  if (page === 'claw') draw();
  requestAnimationFrame(step);
}


const CICON = {
  l:'<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  r:'<svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  go:'<svg viewBox="0 0 24 24"><path d="M12 3v11" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><path d="M6 13c0 4 2.5 7 6 7s6-3 6-7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><path d="M8 13l4 3 4-3" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  rf:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 9.5A7.5 7.5 0 0 0 5.6 8M5 14.5A7.5 7.5 0 0 0 18.4 16" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/><path d="M19.5 4.5v5h-5M4.5 19.5v-5h5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  hold:'<svg viewBox="0 0 24 24"><path d="M5 12h13" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"/><path d="M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>'
};
function holdBtn(el, onDown, onUp){
  const down = e => { e.preventDefault(); el.classList.add('press'); el.setPointerCapture && el.setPointerCapture(e.pointerId); onDown(); };
  const up = () => { if (!el.classList.contains('press')) return; el.classList.remove('press'); onUp(); };
  el.addEventListener('pointerdown', down); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up); el.addEventListener('lostpointercapture', up);
}

/* ---------- 上方的幣和保底點、下方按鈕 ---------- */
const COIN = '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#ffd75e" stroke="#d98e00" stroke-width="2"/><circle cx="12" cy="12" r="6.2" fill="none" stroke="#fff3b8" stroke-width="1.6"/><path d="M12 15.6s-3.4-2-3.4-4.2c0-1.1.8-1.9 1.8-1.9.7 0 1.2.4 1.6.9.4-.5.9-.9 1.6-.9 1 0 1.8.8 1.8 1.9 0 2.2-3.4 4.2-3.4 4.2z" fill="#ff8fbf"/></svg>';
function renderHud(){
  $('#coins').textContent = S.coins;
  const p = $('#pity'); p.innerHTML = '';
  for (let i=0;i<9;i++){ const d=document.createElement('i'); if (i < S.misses) d.className='on'; p.appendChild(d); }
  const s = document.createElement('i'); s.className='last';
  s.innerHTML = `<svg viewBox="0 0 24 24"><path d="M12 2l2.9 6.6 7.1.6-5.4 4.7 1.6 7-6.2-3.7-6.2 3.7 1.6-7L2 9.2l7.1-.6z" fill="${S.misses>=9?'#ffc928':'#f3d3e2'}"/></svg>`;
  p.appendChild(s);
  p.setAttribute('aria-label', `再 ${Math.max(1,10-S.misses)} 次內一定夾到`);
}
function renderCtrl(){
  const c = $('#ctrl'), busy = claw.state !== 'idle';
  c.innerHTML = '';
  const l = document.createElement('button'); l.className='rb'; l.innerHTML=CICON.l; l.setAttribute('aria-label','往左');
  const go = document.createElement('button'); go.className='rb go'; const freeNow = S.day && S.day.date === todayStr() && !S.day.free;   // 今天第一次不用幣
  go.innerHTML=CICON.go+`<span class="cost">${COIN}${freeNow ? 0 : COST}</span>`; go.setAttribute('aria-label', freeNow ? '放下爪子（今天第一次，不用幣）' : `放下爪子（${COST} 枚幣）`);
  const r = document.createElement('button'); r.className='rb'; r.innerHTML=CICON.r; r.setAttribute('aria-label','往右');
  [l,go,r].forEach(b => { b.disabled = busy; c.appendChild(b); });
  const rf = document.createElement('button'); rf.className = 'rf'; rf.id = 'clawRf'; rf.innerHTML = CICON.rf + '<span>換一批</span>'; rf.setAttribute('aria-label', '換一批（只換位置，裡面的東西不變）');
  rf.disabled = clawBusy(); rf.onclick = clawReroll; c.appendChild(rf);
  holdBtn(l, () => claw.dir = -1, () => claw.dir = 0);
  holdBtn(r, () => claw.dir = 1, () => claw.dir = 0);
  go.onclick = startDrop;
}
// 上面的模式切換：娃娃／家具扭蛋，右邊是稀有保障進度（點開看機率）
function renderMode(){
  const el = $('#clawMode'); if (!el) return;
  const c = clawData(), busy = clawBusy(), left = Math.max(0, RARE_PITY - c.rp), allR = !gradeLeft('r').length;
  el.innerHTML = Object.entries(CLAW_MODE).map(([k, m]) => `<button type="button" class="cm-b" data-m="${k}" aria-pressed="${c.mode === k}"${busy ? ' disabled' : ''}>${m.name}</button>`).join('')
    + `<button type="button" class="cm-i" aria-label="家具扭蛋的機率和稀有保障：${allR ? '稀有家具都拿到了' : left ? `再開 ${left} 顆不是稀有的家具扭蛋，就一定會出現金色扭蛋` : '下一顆補進來的家具扭蛋會是金色的'}">`
    + `<span class="cm-st" aria-hidden="true">★★★</span>${allR ? '都有了' : `${Math.min(c.rp, RARE_PITY)}/${RARE_PITY}`}</button>`;
}
function oddsOpen(){
  if (clawBusy()) return;
  const c = clawData(), left = Math.max(0, RARE_PITY - c.rp), allR = !gradeLeft('r').length;
  const row = k => `<li class="g-${k}"><span aria-hidden="true">${'★'.repeat(GRADE[k].star)}</span>${GRADE[k].name} ${GRADE[k].w}%</li>`;
  const o = document.createElement('div'); o.className = 'over';
  o.innerHTML = `<div class="pcard cm-card" role="dialog" aria-label="家具扭蛋的機率"><p class="pz-nm"><b>家具扭蛋的等級</b></p>
    <ul class="cm-odds">${['n', 's', 'r'].map(row).join('')}</ul>
    <p class="cm-note">等級只算開出家具的扭蛋；扭蛋也會開出壁紙、衣服帽子和願望道具。扭蛋放進機台時就決定好了，換一批、切模式都不會變。每天會換一次新的，金色扭蛋會留著。</p>
    <p class="cm-note">稀有保障：連續開 ${RARE_PITY} 顆不是稀有的家具扭蛋，機台裡又沒有金色扭蛋，下一顆補進來的家具扭蛋就是金色的，還是要夾到才算。${allR ? '稀有家具你都拿到了。' : left ? `現在 ${c.rp}/${RARE_PITY}。` : '現在已經滿了。'}</p>
    <p class="cm-note">碎片：${['s', 'r'].filter(k => GRADE[k].pc > 1).map(k => `${GRADE[k].name}家具 ${GRADE[k].pc} 片`).join('、')}拼成一件，${['n', 's'].filter(k => GRADE[k].pc <= 1).map(k => GRADE[k].name).join('、')}家具一顆就是一件。拼到一半的會先放進扭蛋，一件拼好再換下一件。稀有家具只能用碎片拼，小店不賣。</p>
    ${pcList(c)}
    <p class="cm-note">某一級的新家具都拿到了，普通換 ${GRADE.n.sub} 枚、特別換 ${GRADE.s.sub} 枚幣；稀有都拿到了就不再出現金色扭蛋。</p>
    <button class="btn y ok" aria-label="知道了">${CKS}</button></div>`;
  screen.appendChild(o);
  const ok = o.querySelector('.ok'); ok.focus({preventScroll:true});
  ok.onclick = () => { o.remove(); $('#clawMode .cm-i') && $('#clawMode .cm-i').focus({preventScroll:true}); };
}
// 拼到一半的家具：機率卡片裡列出來
function pcList(c){
  const a = Object.entries(c.pc).filter(([id]) => FURN[id]).sort((x, y) => GRADE[furnGrade(y[0])].star - GRADE[furnGrade(x[0])].star || y[1] - x[1]);
  if (!a.length) return '';
  return `<ul class="cm-pcs">${a.map(([id, n]) => `<li class="g-${furnGrade(id)}"><span class="tile">${furnSVG(id)}</span><b>${furnName(id)}</b><small>${n}/${furnNeed(id)}</small></li>`).join('')}</ul>`;
}
$('#clawMode') && $('#clawMode').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || b.disabled) return;
  if (b.dataset.m) clawSwitch(b.dataset.m); else if (b.classList.contains('cm-i')) oddsOpen();
});
window.addEventListener('keydown', e => {
  if (page !== 'claw' || !$('#sheet').hidden || document.querySelector('.over')) return;
  if (e.key==='ArrowLeft'){ claw.dir = -1; e.preventDefault(); }
  else if (e.key==='ArrowRight'){ claw.dir = 1; e.preventDefault(); }
  else if (e.key===' ' || e.key==='ArrowDown'){ e.preventDefault(); if (!e.repeat) startDrop(); }
});
window.addEventListener('keyup', e => { if (e.key==='ArrowLeft' || e.key==='ArrowRight') claw.dir = 0; });

/* ---------- 夾到了：卡片只放東西的圖 ---------- */
function showPrize(toy){
  const c = clawData(), e = toy.e;
  // 同一顆只領一次（CL-04）：先記下編號、從機台拿掉，再發東西，最後存一次
  if (!e || c.got.includes(e.id)){ refill(); save(); return; }
  c.got.push(e.id); if (c.got.length > GOT_KEEP) c.got.splice(0, c.got.length - GOT_KEEP);
  for (const k of Object.keys(c.m)) c.m[k] = c.m[k].filter(x => x.id !== e.id);
  const d = e.t;
  let pic, bonus = false, gotFurn = null, grade = null, sub = null, piece = null;   // gotFurn：夾到的是家具，卡片上標哪一間、給「去擺」；piece：開到一片碎片
  let got = '';                             // 夾到娃娃：'new' 第一隻、'spare' 家裡已經有（留著送人）、'coin' 已經留著一隻（換成幣）。見 js/earn.js dollGain()
  if (d === 'cap'){
    const r = capOpen(c, e);
    if (r.kind === 'furn'){
      FURN_OWN[r.id] = 1; pic = furnSVG(r.id); gotFurn = r.id; grade = r.g; if (typeof newFurnAdd === 'function') newFurnAdd(r.id);
      if (!FLOOR_OWN.cloud && CLOUD_SET.every(i=>FURN_OWN[i])){ FLOOR_OWN.cloud = 1; bonus = true; }
      if (r.pc > 1) piece = r;
    } else if (r.kind === 'piece'){ piece = r; grade = r.g; pic = pieceSVG(r.id, r.n, r.need); }
    else if (r.kind === 'coin'){ S.coins += r.n; renderHud(); sub = r; pic = `<span class="pz-coin">${COIN}</span>`; }
    else if (r.kind === 'look'){ lookGet(r.id); pic = `<span class="lk-pic">${lookIcon(r.id)}</span>`; }
    else if (r.kind === 'wall'){ WALL_OWN[r.id] = 1; pic = `<span class="sw w-${r.id}"></span>`; }
    else { S.wish[r.id] = (S.wish[r.id]||0) + 1; pic = WISH[r.id].svg; evRefresh(); }
  } else {
    got = dollGain(d); pic = `<img alt="" src="${SPR[d]}">`;
  }
  save();
  const pid = gotFurn || (piece && piece.id), src = pid && typeof furnSrc === 'function' ? furnSrc(pid) : '';
  const gradeTag = k => `<p class="pz-gr g-${k}"><span aria-hidden="true">${'★'.repeat(GRADE[k].star)}</span>${GRADE[k].name}${src ? `<span class="pz-src">${src}</span>` : ''}</p>`;
  // 稀有（CL-08，2026-11-29）：碎片或拼好的那一件，都有光、叮一聲（音樂關掉就不出聲），加一行系列進度、從哪裡拿到和時間（玩家手機的時區）。
  // 拼好的那一件給兩個選擇：「先收著」（收進收納架）或「馬上去擺」（跟原本的「去擺」一樣）。減少動態效果時光不轉、星星不跳（css）
  const rare = grade === 'r', ser = rare && pid && typeof furnSeries === 'function' ? furnSeries(pid) : null;
  const meta = rare ? `<p class="pz-meta">${ser ? `<span>${ser.name} ${ser.ids.filter(i => FURN_OWN[i]).length}/${ser.ids.length}</span>` : ''}<span>娃娃機・${clawWhen(Date.now())}</span></p>` : '';
  const fx = rare ? `<span class="pz-fx" aria-hidden="true">${'<i></i>'.repeat(6)}</span>` : '';
  const rareFurn = rare && gotFurn && typeof furnGo === 'function';
  const o = document.createElement('div'); o.className = 'over';
  o.innerHTML = `<div class="pcard${rare ? ' pz-rare' : ''}" role="dialog" aria-label="夾到了"><div class="pic">${fx}${pic}</div>
    ${bonus ? '<div class="bonus"><span class="cl"></span><span class="sw f-cloud"></span></div>' : ''}
    ${grade ? gradeTag(grade) : ''}
    ${gotFurn && typeof furnGo === 'function' ? `<p class="pz-nm"><b>${furnName(gotFurn)}</b>${furnRoomTag(gotFurn)}</p>` : ''}
    ${piece && piece.kind === 'piece' ? `<p class="pz-nm pz-sp"><b>${furnName(piece.id)}的碎片 ${piece.n}/${piece.need}</b><small>再 ${piece.need - piece.n} 片就能拼好</small></p>` : ''}
    ${piece && piece.kind === 'furn' ? `<p class="pz-nm pz-sp"><small>${piece.pc} 片碎片拼好了</small></p>` : ''}
    ${sub ? `<p class="pz-nm pz-sp"><b>${GRADE[sub.g].name}家具都拿到了，換成 ${sub.n} 枚幣</b></p>` : ''}
    ${got === 'spare' ? `<p class="pz-nm pz-sp"><b>家裡已經有${DOLL_NAME[d]}了，這隻可以送給朋友</b><small>先留著的話，牠會在娃娃機當店員，每天帶回 ${EARN_WORK_PAY} 枚</small></p>` : ''}
    ${got === 'coin' ? `<p class="pz-nm pz-sp"><b>多的${DOLL_NAME[d]}換成 ${SPARE_COIN} 枚幣</b><small>家裡一隻、留著送人的一隻都有了</small></p>` : ''}
    ${meta}
    <div class="pz-row">${rareFurn ? '<button class="btn ok pz-keep">先收著</button><button class="btn y pz-go">馬上去擺</button>'
      : `${got === 'spare' ? '<button class="btn y pz-give">送給朋友</button><button class="btn ok pz-keep">先留著</button>' : `<button class="btn y ok" aria-label="收下">${CKS}</button>`}${gotFurn && typeof furnGo === 'function' ? '<button class="btn pz-go">去擺</button>' : ''}`}</div></div>`;
  screen.appendChild(o);
  if (rare && typeof music !== 'undefined' && music.chime) music.chime(gotFurn ? 4 : 2);
  const ok = o.querySelector('.ok'); ok.focus({preventScroll:true});
  ok.onclick = () => { o.remove(); refill(); renderTray(); renderSet(); renderMode(); afterPrize(); save(); };
  const go = o.querySelector('.pz-go'); if (go) go.onclick = () => { ok.onclick(); furnGo(gotFurn); };
  const give = o.querySelector('.pz-give'); if (give) give.onclick = () => { ok.onclick(); spareGive(d); };
}

// 夾到的時間：照玩家手機的時區，例如「11月29日 14:05」（CL-08）
function clawWhen(ms){
  const d = new Date(ms), p = n => String(n).padStart(2, '0');
  return `${d.getMonth() + 1}月${d.getDate()}日 ${p(d.getHours())}:${p(d.getMinutes())}`;
}
// 碎片的圖：家具淡淡的一層，下面一排小點標幾片／要幾片
function pieceSVG(id, n, need){
  return `<span class="pz-pc"><span class="pz-pcf">${furnSVG(id)}</span><span class="pz-dots" aria-label="${n}/${need} 片">${Array.from({length: need}, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</span></span>`;
}

/* ---------- 開機 ---------- */
function loadImg(src){ return new Promise(res => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = src; }); }
async function initClaw(){
  await Promise.all(DOLLS.map(async t => { imgs[t] = await loadImg(SPR[t]); }));
  pile(); save(); renderHud(); renderCtrl(); renderMode();
  // 每天換新：開遊戲時已經在 pile 換好了，進娃娃機那一頁才演（新的掉下來、跳提示）；遊戲一直開著過了午夜，進那一頁時再看一次
  { const prev = setPage; setPage = function(p){ prev(p); if (p === 'claw') clawFreshShow(); }; }
  if (typeof page !== 'undefined' && page === 'claw') clawFreshShow();
  if (PC_DONE.length){   // 片數改少，舊存檔的碎片已經夠了：告訴玩家拼好了哪幾件
    toast(`碎片夠了，${PC_DONE.map(furnName).join('、')}拼好了，放進收納架`);
    if (typeof setCheck === 'function') setCheck();
    if (typeof renderTray === 'function') renderTray();
    PC_DONE.length = 0;
  }
  cvFonts(['出口', ...Object.values(GRADE).map(x => x.name)], 'head');   // 出口牌子、扭蛋上等級的字（js/cvfont.js）；不等它，載好之後下一格就換成源泉圓體
  requestAnimationFrame(step);
}
