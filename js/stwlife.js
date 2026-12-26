/* ================= 街上的生活：路人顧店、店裡的客人、抓到的夢獸（1203-130，2026-12-21；1203-167 小怪換成夢獸） =================
   使用者看過樣張（樣張/街上店員_1220、樣張/店裡的客人_1220）說「全部做進去」。
   1. 路人顧店：沒有娃娃店員的店，換成街上的路人顧。可可→咖啡店、麻糬→麵包店、栗子→車站、楓→花店、雪球→冰淇淋店；書店先空著。
      輪班：每隻上 2 小時、休 1 小時（5 隻錯開），休息的時候在街上走，店裡櫃台放紙條，照樣自己買。
      有娃娃店員的店（夾到重複的那一隻，js/street.js 的 stwClerkAt）照舊是娃娃顧，路人那天就在街上走。晚上 23～7 點跟娃娃店員一樣下班。
   2. 店裡的客人：店開著的時候每間店 0～2 位，坐在桌邊吃喝，每小時換一批（日期＋小時當種子，同一個小時重開不會變）。
      客人是出門冒險抓到的夢獸（S.album.mon 的隊伍和收納箱，同一種只算一隻，傳說的不來逛街；還沒抓到的一律不出現，免得先看到還沒遇過的），加上沒在上班的路人最多一位（留路人在街上走）。
      頭上一個小泡泡畫牠點的東西；點路人說一句話，點夢獸看牠在做什麼（夢獸不會講話；取過名字的用名字）。
   3. 夢獸在街上：沒在店裡的，最多 3 隻站在店門口輕輕彈。家裡（房間、花園）只有娃娃，夢獸不會進去。
   夢獸的圖在冒險的檔案裡（MON.imgTag），有抓到才去載（js/advdoor.js 的 advPics，只載圖那幾個檔），載好再畫一次。去朋友家（VISIT）不出現夢獸。
   index.html 的 NEST_JS 排在 foodlog 後面（要用 js/stw2.js 的冰淇淋、書、夜市的小圖）。CSS 在 css/street2.css 最後面。 */

/* ---------- 1. 路人顧店 ---------- */
const PPK_SHOP = {cafe: 'cocoa', bakery: 'mochi', station: 'chestnut', flower: 'maple', ice: 'snowball'};
const PPK_I = {cocoa: 0, mochi: 1, chestnut: 2, maple: 3, snowball: 4};
const PPK_DY = {ice: -9};   // 冰櫃比較高：雪球站高一點
const ppkOnShift = id => (new Date().getHours() + PPK_I[id]) % 3 !== 0;
// 這間店現在誰顧：路人的 id；'' 是休息中；null 是這間店不歸路人顧（娃娃店員、晚上下班、沒有路人負責）
function ppkAt(s){
  const id = PPK_SHOP[s];
  if (!id || stwShut() || stwClerkAt(s)) return null;
  return ppkOnShift(id) ? id : '';
}
// 現在在店裡上班的路人
const ppkWorking = () => Object.keys(PPK_SHOP).map(ppkAt).filter(Boolean);

/* ---------- 2. 店裡的客人 ---------- */
// 每間店客人可以待的地方 [x%, 地板深度 0～1（跟 stwScene 的 spot 一樣算）, 往上抬多少]，照桌子、沙發擺；前面的先坐，家裡或朋友的娃娃在旁邊就換下一個
const GS_SEAT = {
  cafe: [[31, .74], [69, .74], [14, .5], [86, .52]], bakery: [[18, .6], [56, .6], [30, .92], [72, .94]], book: [[81, .36, 4], [20, .83], [58, .56], [48, .95]],
  ice: [[62, .73], [22, .81], [84, .7], [44, .96]], flower: [[30, .86], [58, .86], [84, .5], [14, .62]], station: [[24, .8], [76, .8], [50, .92], [14, .5]],
  night: [[22, .8], [78, .8], [50, .9], [50, .45]],
};
const GS_ITEM = {
  cafe: () => stwCupIc('#8a5a45'), bakery: () => TV_GOODS.bun.ic.replace(/<svg[^>]*>/, '<svg viewBox="0 0 32 32">'),
  ice: () => s2IceIc('#f6a6c1'), book: () => s2BookIc(S2_BOOKS[3]),
  flower: () => '<svg viewBox="0 0 24 24"><circle cx="12" cy="10" r="4" fill="#f6a6c1"/><circle cx="12" cy="10" r="1.6" fill="#ffd36e"/><path d="M12 14v8" stroke="#6aa86a" stroke-width="1.6"/></svg>',
  station: () => '<svg viewBox="0 0 24 24"><rect x="3" y="7" width="18" height="10" rx="2" fill="#ff8fb8"/><path d="M8 12h8" stroke="#fff" stroke-width="1.6"/></svg>',
  night: () => s2NmIc('corn'),
};
const GS_SAY = {
  cafe: ['這杯好香', '再坐一下就走'], bakery: ['剛出爐的最好吃', '買兩個，一個留著明天吃'], ice: ['好冰！', '要趕快吃完'],
  book: ['這本看到一半了', '噓，在看書'], flower: ['這盆要送朋友', '香香的'], station: ['在等下一班車', '要去海邊'], night: ['好香喔', '再來一串'],
};
// 夢獸在做什麼（接在名字後面）
const GS_MON = {
  cafe: ['抱著杯子，捨不得喝完。', '鼻子上沾了一圈奶泡。'], bakery: ['盯著烤箱，一動也不動。', '嘴巴旁邊都是麵包屑。'], ice: ['舔了一口，整隻抖了一下。', '吃得比冰融化還快。'],
  book: ['書拿反了，可是看得很認真。', '看著看著，睡著了。'], flower: ['打了一個好大的噴嚏。', '頭上多了一朵花。'], station: ['看著時刻表，好像看得懂。', '聽到火車的聲音，開始轉圈圈。'], night: ['眼睛跟著烤玉米一起轉。', '排隊排得很乖。'],
  street: ['抬頭看了一下天空。', '聞到麵包的味道，口水快滴下來了。', '看到你，轉了一圈。', '跑過來，靠在你的腳邊。'],
};
const gsHash = t => { let k = 2166136261; for (const ch of t){ k = Math.imul(k ^ ch.charCodeAt(0), 16777619) >>> 0; } return k; };
// 夢獸的圖還沒載：載好再畫一次街和店裡
let gsLoading = false;
function gsNeedAdv(){
  if (gsLoading || typeof advPics !== 'function') return;
  gsLoading = true;
  advPics().then(() => { if (!$('#stw')) return; try { stwPaint(); if (stwIn) stwInPaint(); } catch (e) { console.info('[stwlife]', e); } })
    .catch(e => { gsLoading = false; console.info('[stwlife] 冒險的檔案', e); });
}
// 抓到的夢獸（同一種只算一隻，回傳圖鑑編號）。存檔是 js/mon/core.js M.pack 的短字串：第 2 格編號、第 3 格名字、第 15 格閃亮
const GS_LEG = [59, 60, 61];   // 傳說的不來逛街
let gsMon = {};
function gsFriends(){
  if (typeof VISIT !== 'undefined' && VISIT) return [];
  const a = S.album && S.album.mon; if (!a) return [];
  const by = {};
  [...(a.party || []), ...(a.box || [])].forEach(t => { const f = String(t).split('|'), no = +f[1]; if (no > 0 && !GS_LEG.includes(no) && !by[no]) by[no] = {nick: f[2] || '', sh: f[14] === '1'}; });
  const ids = Object.keys(by).map(Number);
  if (!ids.length) return [];
  if (typeof MON === 'undefined' || !MON.imgTag){ gsNeedAdv(); return []; }
  gsMon = by;
  return ids.filter(n => MON.DEX[n]);
}
// 這個小時誰在哪間店：{店: [客人…], street: [夢獸…]}；客人 {k:'pp'|'adv', id}
function gsPlan(){
  const h = new Date().getHours(), t = todayStr() + '|' + h, key = t + '|' + gsFriends().join();
  if (gsPlan.k === key) return gsPlan.v;
  const by = (a, b) => gsHash(t + a.id) - gsHash(t + b.id);
  const free = PP.map(o => o.id).filter(id => !ppkWorking().includes(id));
  // 路人最多一位去當客人，而且至少要有兩位沒上班（留一位在街上走）
  const pool = [...(free.length >= 2 ? free.map(id => ({k: 'pp', id})).sort(by).slice(0, 1) : []), ...gsFriends().map(id => ({k: 'adv', id}))].sort(by);
  // 每間店想要幾位：15% 沒人、45% 一位、40% 兩位；先每間各分一位，再分第二位。夢獸有 3 隻以上，至少留一隻在街上
  const plan = {}, want = {}, keep = pool.filter(g => g.k === 'adv').length >= 3 ? 1 : 0;
  const open = Object.keys(GS_SEAT).filter(s => { plan[s] = []; return gsOpen(s); }).sort((a, b) => gsHash(t + a) - gsHash(t + b));
  open.forEach(s => { const r = (gsHash(t + s) >>> 8) % 20; want[s] = r < 3 ? 0 : r < 12 ? 1 : 2; });
  for (const round of [1, 2]) for (const s of open) if (want[s] >= round && pool.length > keep) plan[s].push(pool.shift());
  plan.street = pool.filter(g => g.k === 'adv').slice(0, 3);
  gsPlan.k = key; gsPlan.v = plan;
  return plan;
}
const gsOpen = s => !stwShut() && (s !== 'night' || (typeof s2NightOpen === 'function' && s2NightOpen()));
// 在店裡吃東西的路人（不要同時在街上走）
const gsPpIn = () => { const p = gsPlan(); return Object.keys(GS_SEAT).flatMap(s => p[s]).filter(g => g.k === 'pp').map(g => g.id); };
const gsPic = g => g.k === 'pp' ? ppHTML(g.id, ppXm(), stwC()) : MON.imgTag(g.id, {sh: (gsMon[g.id] || {}).sh});
const gsName = g => g.k === 'pp' ? PP.find(o => o.id === g.id).nm : (gsMon[g.id] || {}).nick || MON.DEX[g.id].n;
const gsZ = g => g.k === 'pp' ? 1 : MON.DEX[g.id].z || 1;   // 夢獸有大有小
const gsPickSay = l => l[Math.floor(Math.random() * l.length)];

{
  const prev = stwInPaint;
  stwInPaint = function(){
    prev.apply(this, arguments);
    const s = stwIn, sc0 = $('#stw .stw-scene'); if (!sc0) return;
    try { ppkPaint(s, sc0); } catch (e) { console.info('[stwlife] 店員', e); }
    try { gsPaint(s, sc0); } catch (e) { console.info('[stwlife] 客人', e); }
  };
}
// 店裡的高度 H、牆腳 wy（跟 js/street.js 的 stwInPaint 同一套算法）
function lifeSize(){
  const v = $('#stw .stw-view'), vw = v.clientWidth || 360, vh = v.clientHeight || 480;
  const H = Math.max(100, Math.min(220, 100 * vh / vw));
  const rm = $('#room'), wh = (rm && parseFloat(rm.style.getPropertyValue('--wh'))) || 52;
  return {H, wy: Math.max(56, Math.min(76, H * wh / 100))};
}
function ppkPaint(s, sc0){
  const id = ppkAt(s); if (id === null) return;
  const {H, wy} = lifeSize(), sc = stwScene(s, stwC(), H, wy); if (!sc.clerk) return;
  const o = PP.find(x => x.id === PPK_SHOP[s]);
  if (id){
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'stw-clerk stw-ppk'; b.dataset.stwmenu = '1';
    b.setAttribute('aria-label', `店員${o.nm}，點一下看${STW_MENU_T[s] || '賣什麼'}`);
    b.style.cssText = `left:${sc.clerk[0]}%;top:${((sc.clerk[1] + (PPK_DY[s] || 0)) / H * 100).toFixed(2)}%`;
    b.innerHTML = ppHTML(id, ppXm(), stwC()) + `<span class="stw-tag">店員・${o.nm}</span>`;
    sc0.insertBefore(b, sc0.querySelector('.stw-fg') || sc0.querySelector('.stw-hot'));
  } else {
    const n = document.createElement('span'); n.className = 'stw-note';
    n.style.cssText = `left:${sc.clerk[0]}%;top:${((sc.clerk[1] - 14) / H * 100).toFixed(2)}%;z-index:3`;
    n.textContent = `${o.nm}去休息一下，馬上回來`;
    sc0.appendChild(n);
  }
  const ck = $('#stw .stw-panel');
  if (ck && id && !ck.querySelector('.stw-ck')) ck.insertAdjacentHTML('afterbegin', `<p class="stw-ck">店員是${o.kind}${o.nm}，休息的時候在街上散步</p>`);
}
function gsPaint(s, sc0){
  if (!GS_SEAT[s] || !gsOpen(s)) return;
  const {H, wy} = lifeSize();
  // 已經有人的地方：自己的娃娃、朋友的娃娃
  const used = [...sc0.querySelectorAll('.stw-idoll:not(.tr)')].map(e => [parseFloat(e.style.left), parseFloat(e.style.top)]);
  const seats = GS_SEAT[s].map(([x, f, up = 0]) => [x, (wy + (H - wy) * f - up) / H * 100]).filter(([x, y]) => !used.some(([a, b]) => Math.abs(a - x) < 17 && Math.abs(b - y) < 12));
  (gsPlan()[s] || []).slice(0, seats.length).forEach((g, i) => {
    const [x, y] = seats[i], b = document.createElement('button');
    b.type = 'button'; b.className = 'gs-guest gs-' + g.k; b.setAttribute('aria-label', `客人${gsName(g)}`);
    b.style.cssText = `left:${x}%;top:${y.toFixed(2)}%` + (g.k === 'adv' ? `;width:${(20 * gsZ(g)).toFixed(1)}%` : '');
    b.innerHTML = `<span class="gs-pic">${gsPic(g)}</span><span class="gs-it">${GS_ITEM[s]()}</span>`;
    b.onclick = e => { e.stopPropagation(); stwSayEl(b, g.k === 'pp' ? `${gsName(g)}：${gsPickSay(GS_SAY[s])}` : gsName(g) + gsPickSay(GS_MON[s])); };
    sc0.insertBefore(b, sc0.querySelector('.stw-hot'));
  });
}

/* ---------- 3. 抓到的夢獸在街上：站在店門口 ---------- */
function gsStreet(){
  const st = $('#stw .stw-strip'); if (!st) return;
  st.querySelectorAll('.gs-st').forEach(e => e.remove());
  const shops = ['cafe', 'bakery', 'station'];
  (gsPlan().street || []).forEach((g, i) => {
    const sh = STW_SHOPS[shops[i]]; if (!sh) return;
    const x = sh.cx + (i % 2 ? .22 : -.18) * sh.w, w = 14 * gsZ(g), el = document.createElement('button');
    el.type = 'button'; el.className = 'gs-st'; el.setAttribute('aria-label', gsName(g));
    el.style.cssText = `left:${((x - w / 2) / STW_W * 100).toFixed(2)}%;width:${(w / STW_W * 100).toFixed(2)}%;top:${(88.5 - w * .97).toFixed(2)}%;animation-delay:${i * .4}s`;
    el.innerHTML = gsPic(g);
    el.onclick = e => { e.stopPropagation(); stwSayEl(el, gsName(g) + gsPickSay(GS_MON.street)); };
    st.appendChild(el);
  });
}
{ const prev = stwPaint; stwPaint = function(){ const r = prev.apply(this, arguments); try { gsStreet(); } catch (e) { console.info('[stwlife] 街上的夢獸', e); } return r; }; }

/* ---------- 路人：上班的、在店裡吃東西的，不在街上走 ---------- */
const ppLifeBusy = () => { try { return [...ppkWorking(), ...gsPpIn()]; } catch (e) { return []; } };
{
  ppPick = function(){
    const busy = [...pp.list.map(w => w.id), ...ppLifeBusy()], ok = PP.filter(o => !busy.includes(o.id) && o.id !== pp.last);
    const o = ok[Math.floor(Math.random() * ok.length)] || PP.find(x => !busy.includes(x.id));
    if (o) pp.last = o.id;
    return o;
  };
  const still0 = ppStillSet;
  ppStillSet = function(){
    still0.apply(this, arguments);
    const busy = ppLifeBusy();
    pp.list = pp.list.filter(w => { if (!busy.includes(w.id)) return true; if (w.el) w.el.remove(); return false; });
  };
}
