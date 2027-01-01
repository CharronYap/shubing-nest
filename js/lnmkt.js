/* ================= 年貨大街第一批（2026-12-25 做，2027/1/23 開市；規格：~/Desktop/GitHub收藏/薯餅小窩/年貨大街第一批_規格_1222.md） =================
   照聖誕市集（js/xmas.js）那一套：
   - 時間：初一往前 14 天開市，初一往後 14 天（元宵）是最後一天，隔天早上 7 點收攤。日子從 js/season.js 的 LNY_DAY 算，每年自動再開；
     那張表只到 2031，沒有的年份不開、不出錯。跟聖誕市集不會重疊；真的兩個都說「開」就以聖誕為準。
   - 車站後面多一段：入口牌樓、小吃攤、燈籠攤、燈籠架、賀年卡攤（js/lncard.js）。攤位照店的規矩：多的娃娃可以來顧攤，晚上 23～7 點是無人攤位。
   - 第一段四間店變裝：屋簷一排小燈籠、門兩邊春聯、門口一盆金桔。第二段街聖誕沒有變裝，這裡也不做。
   - 燈籠架 24 格，每年重新掛；娃娃自己來逛時幫忙掛（不扣幣，數字跟大聖誕樹一樣）。掛滿了屋簷多兩個大燈籠。
   - 咖啡店「桂圓紅棗茶」、麵包店「發糕」（放花園的點心盤，js/yard.js）。
   不懲罰、不催人：沒掛滿不提醒、不會少什麼；錯過不補。
   存檔：只加在 S.album.street 下面，不用改 album 的雲端規則
     lny = {y: 初一那一年, o: {格子: 燈籠}, b: {格子: 哪隻娃娃幫忙掛的}, p: [手上還沒掛的], full: 1 掛滿過, dd: 日子, dn: 那天娃娃掛了幾個, g: {娃娃: 收到牠手繪卡的日子}}
     fg = 手上的發糕
   文字用文案檔定案的字；規格沒列到的字集中在 LN_TMP（使用者 12/25 定案）。 */

const LN_W = 190;   // 大街那一段多長（x 430～620）。第二批右邊加新衣攤（cx 632）和拍照區（cx 672）時改成 280，山和地磚會自己跟著長
const LN_SLOTS = 24;
const LN_DOLL_DAY = 4, LN_DOLL_P = .85, LN_DOLL_GO = .35;   // 娃娃一天最多幫忙掛幾個、走到架子時掛的機率、自己出門直接去燈籠架的機率（跟 js/xmas.js 的 XM_DOLL_* 一樣）
const LN_BEFORE = 14, LN_AFTER = 14;
// 規格沒列到的字，使用者 12/25 定案（大多照聖誕市集現有的句子改）。要換就換這一張表
const LN_TMP = {
  menuSnack: '小吃', menuLamp: '燈籠', menuCard: '賀年卡',
  toRack: '去燈籠架', toLamp: '去燈籠攤', tapSlot: '點架上空空的位置掛上去',
  bought: n => `買了${n}，到燈籠架點空的位置掛上去`, hung: n => `${n}掛好了`,
  eatHere: '在這裡吃。帶娃娃來，就是牠吃。', fagaoSay: '發得好高喔',
  mapNote: d => `車站後面是年貨大街，開到 ${d}。`,
};
const LN_LAMP = [
  {id: 'red', name: '小紅燈', c: '#e8443a'}, {id: 'orange', name: '小橘燈', c: '#ff9a3c'}, {id: 'pink', name: '小粉燈', c: '#f47fa8'},
  {id: 'yellow', name: '小黃燈', c: '#f0d04a'}, {id: 'fish', name: '金魚燈', c: '#ff7a3c'}, {id: 'rabbit', name: '兔子燈', c: '#fff3e6'},
];
const LN_LAMP_N = Object.fromEntries(LN_LAMP.map(o => [o.id, o.name])), LN_LAMP_C = Object.fromEntries(LN_LAMP.map(o => [o.id, o.c]));
const LN_LAMP_P = 1;   // 燈籠一個幾枚幣
// 娃娃在年貨大街說的話（T1，12/22 定案）
const LN_LINE = {
  sloth: '大家都走好快呀，我想每一攤都慢慢看 (´▽`)', egg: '年糕看起來軟軟的，有點羨慕它。', dog: '汪！好多好香的味道，不知道要先聞哪一個 (≧▽≦)',
  moodeng: '擠死了！！可是不准現在回家，我還沒逛完。', nyanko: '哼，過年就是吵。……那攤的年糕是不是快賣完了？', dino: '吼～春聯我可以幫忙貼！貼歪的比較可愛啦 (≧∇≦)',
  snoopy: '這條街熱鬧得像小說的最後一章，我捨不得走。', piggy: '這個我知道，年糕要趁熱買。錢我先算好了，你放心逛。', platy: '燈籠亮亮的，好像在水裡看月亮耶。我想再看一下。',
};
// 小吃攤（T3）。one：按鈕怎麼說；days：只在初一後第幾天到第幾天賣（[0, 14] = 初一到元宵），沒有這一欄就是大街開著都賣——第三批的湯圓用
const LN_FOOD = [
  {id: 'niangao', name: '年糕', p: 1, one: '買一塊', say: ['年糕拉得好長，捨不得咬斷', '咬了一口，黏得說不出話'], me: '你吃了一塊年糕，甜甜黏黏的', did: '吃了一塊年糕'},
  {id: 'luobo', name: '蘿蔔糕', p: 1, one: '買一份', say: ['邊邊煎得脆脆的，先把邊邊吃掉', '醬油沾太多，瞇了一下眼睛'], me: '你吃了一份蘿蔔糕，外面脆脆的、裡面軟軟的', did: '吃了一份蘿蔔糕'},
  {id: 'tanghulu', name: '糖葫蘆', p: 1, one: '買一串', say: ['糖衣咬下去喀一聲，嚇了自己一跳', '剩最後一顆，看了好久才吃掉'], me: '你吃了一串糖葫蘆，酸酸甜甜的', did: '吃了一串糖葫蘆'},
];
const LN_TEA = {id: 'jujube', name: '桂圓紅棗茶', p: 2, c: '#a5452c'};   // 咖啡店：大街期間的今日推薦
const LN_FG_P = 1, LN_FG_MAX = 9;   // 發糕：1 枚，手上最多 9 個（跟小餐包、聖誕麵包一樣）

/* ---------- 日子 ---------- */
const lnAdd = (d, n) => new Date(Date.UTC(+d.slice(0, 4), +d.slice(5, 7) - 1, +d.slice(8, 10) + n)).toISOString().slice(0, 10);
const lnOpenDay = y => (LNY_DAY[y] ? lnAdd(LNY_DAY[y], -LN_BEFORE) : ''), lnLastDay = y => (LNY_DAY[y] ? lnAdd(LNY_DAY[y], LN_AFTER) : '');
const lnMD = d => (d ? `${+d.slice(5, 7)} 月 ${+d.slice(8, 10)} 日` : '');
// 現在是哪一年的大街（初一那一年）；沒開回 null。最後一天的隔天早上 7 點前還算開著
function lnYear(t = todayStr(), h = new Date().getHours()){
  const y = +t.slice(0, 4); if (!LNY_DAY[y]) return null;
  const a = lnOpenDay(y), b = lnLastDay(y);
  return (t >= a && t <= b) || (t === lnAdd(b, 1) && h < WAKE_AT) ? y : null;
}
let lnClash = false;
function lnOn(){
  if (lnYear() === null) return false;
  if (typeof xmOn === 'function' && xmOn()){ if (!lnClash){ lnClash = true; console.info('[lny] 聖誕市集還開著，年貨大街這次先不接上街'); } return false; }
  return true;
}
// 燈籠亮不亮：天黑才亮，23 點關店以後熄，早上 7 點前不亮。要留到半夜的日子（除夕、元宵，第二、三批）放進 LN_LATE：(日期) => 是不是
const LN_LATE = [];
function lnLit(c){
  if (!c || !c.dark) return false;
  const h = new Date().getHours();
  if (h >= 23) return LN_LATE.some(f => f(todayStr()));
  return h >= WAKE_AT;
}

/* ---------- 大街那一段的店 ---------- */
Object.assign(STW_SHOPS, {
  lnsnack: {name: '小吃攤', cx: 474, w: 32, ln: 1},
  lnlamp: {name: '燈籠攤', cx: 510, w: 32, ln: 1},
  lnrack: {name: '年貨大街', lab: '燈籠架', cx: 553, w: 42, ln: 1},   // 娃娃自己來逛的地方，沒有店員
  lncard: {name: '賀年卡攤', cx: 596, w: 32, ln: 1},
});
const LN_KEYS = ['lnsnack', 'lnlamp', 'lnrack', 'lncard'], LN_STALLS = ['lnsnack', 'lnlamp', 'lncard'];
const LN_ROOF = {lnsnack: '#e8564a', lnlamp: '#f0a53a', lncard: '#c9413c'};
const LN_POTS = [456.5, 492, 528, 614];   // 攤位之間的金桔盆
Object.assign(STW_JOB_NM, {lnsnack: '小吃攤', lnlamp: '燈籠攤', lncard: '賀年卡攤'});
Object.assign(STW_MENU_T, {lnsnack: LN_TMP.menuSnack, lnlamp: LN_TMP.menuLamp, lncard: LN_TMP.menuCard});
Object.assign(STW_HI, {lnsnack: ['蘿蔔糕剛煎好，香不香？', '歡迎光臨～年糕還是熱的'], lnlamp: ['歡迎光臨，燈籠一個一枚', '挑一個喜歡的，掛到架上去吧'], lncard: ['歡迎光臨，想寄給誰呢？', '家裡的娃娃收到卡片也會很開心喔']});
STW_STOP_NM.lnrack = '年貨大街';
const lnIs = s => !!(STW_SHOPS[s] && STW_SHOPS[s].ln);

// 開市、收攤：把大街接上街、收回來。火腿和貓咪老師最常去燈籠架：原本的值先記下來，收攤放回去（貓咪老師原本是麵包店，不能直接刪）
const LN_FAV = ['piggy', 'nyanko'];
let lnState = null, lnFavWas = null;
function lnSync(){
  const on = lnOn();
  if (on === lnState) return false;
  const first = lnState === null;
  lnState = on;
  const put = (arr, keys) => keys.forEach(k => { const i = arr.indexOf(k); if (on && i < 0) arr.push(k); if (!on && i >= 0) arr.splice(i, 1); });
  put(STW_ORDER, LN_KEYS); put(STW_AUTO, ['lnrack']); put(STW_JOBS, LN_STALLS);
  if (!(typeof xmState !== 'undefined' && xmState)) STW_W = on ? 430 + LN_W : 430;
  const ti = STW_DRINKS.findIndex(x => x.id === LN_TEA.id);
  if (on){
    if (!lnFavWas) lnFavWas = LN_FAV.map(d => [d, STW_FAV[d]]);
    LN_FAV.forEach(d => { STW_FAV[d] = 'lnrack'; });
    if (ti < 0) STW_DRINKS.push(LN_TEA);
  } else {
    if (lnFavWas) lnFavWas.forEach(([d, v]) => { if (v === undefined) delete STW_FAV[d]; else STW_FAV[d] = v; });
    lnFavWas = null;
    if (ti >= 0) STW_DRINKS.splice(ti, 1);
    // 收攤：還在大街的娃娃回家；人在攤位裡就回到街上
    if (!VISIT) Object.keys(stwOut()).forEach(d => { const o = stwOut()[d]; if (o && lnIs(o.s)) stwBack(d); });
    if (lnIs(stwIn)) stwLeave();
  }
  if (!first && stwOpenNow()) stwPaint();
  return true;
}

/* ---------- 存檔 ---------- */
const lnObj = v => !!v && typeof v === 'object' && !Array.isArray(v);
const lnSlotOk = k => +k >= 0 && +k < LN_SLOTS && String(+k) === k;
function lnData(){
  const st = stwData(); let x = st.lny;
  if (!lnObj(x)) x = st.lny = {};
  const y = lnYear();
  if (!Number.isInteger(x.y)) x.y = y || 0;
  if (y && x.y !== y){ x.y = y; x.o = {}; x.b = {}; x.full = 0; x.dd = ''; x.dn = 0; }   // 每年重新掛（手上的燈籠留著）
  if (!lnObj(x.o)) x.o = {};
  if (!lnObj(x.b)) x.b = {};
  Object.keys(x.o).forEach(k => { if (!lnSlotOk(k) || typeof x.o[k] !== 'string' || !LN_LAMP_N[x.o[k]]) delete x.o[k]; });
  Object.keys(x.b).forEach(k => { if (!x.o[k] || typeof x.b[k] !== 'string' || !DOLL_NAME[x.b[k]]) delete x.b[k]; });
  if (!Array.isArray(x.p)) x.p = [];
  x.p = x.p.filter(k => typeof k === 'string' && LN_LAMP_N[k]).slice(0, LN_SLOTS);
  if (!Number.isInteger(x.dn) || x.dn < 0) x.dn = 0;
  if (typeof x.dd !== 'string') x.dd = '';
  x.full = x.full ? 1 : 0;
  return x;
}
const lnFg = () => { const st = stwData(); if (!Number.isInteger(st.fg) || st.fg < 0) st.fg = 0; if (st.fg > LN_FG_MAX) st.fg = LN_FG_MAX; return st.fg; };
const lnHungN = x => Object.keys(x.o).length;
const lnFree = x => Array.from({length: LN_SLOTS}, (_, i) => i).filter(i => !x.o[i]);
// 兩台裝置合在一起（js/account.js 叫 xmMerge(雲端的 street, 這台的 street)，這裡再包一層）：同一年兩邊掛的都留、同一格留雲端的；
// 手上的留比較多的那一份；娃娃那天掛了幾個取比較晚、比較大的；不同年留比較新的。發糕取大的
function lnMerge(st, g){
  if (Number.isInteger(g.fg) && g.fg > 0 && !(st.fg >= g.fg)) st.fg = Math.min(LN_FG_MAX, g.fg);
  const gx = g.lny; if (!lnObj(gx) || !Number.isInteger(gx.y)) return;
  const mx = lnObj(st.lny) && Number.isInteger(st.lny.y) ? st.lny : null;
  if (!mx){ st.lny = JSON.parse(JSON.stringify(gx)); return; }
  // 收到哪幾隻的手繪卡：每一年各自記日子，哪一年都留（同一隻留比較晚的）
  if (lnObj(gx.g)){ const mg = lnObj(mx.g) ? mx.g : (mx.g = {}); Object.entries(gx.g).forEach(([d, v]) => { if (DOLL_NAME[d] && typeof v === 'string' && !(typeof mg[d] === 'string' && mg[d] >= v)) mg[d] = v; }); }
  const pMore = Array.isArray(gx.p) && !(Array.isArray(mx.p) && mx.p.length >= gx.p.length);
  if (pMore) mx.p = gx.p.slice();
  if (mx.y > gx.y) return;
  if (mx.y < gx.y){ ['y', 'o', 'b', 'full', 'dd', 'dn'].forEach(k => { if (gx[k] === undefined) delete mx[k]; else mx[k] = JSON.parse(JSON.stringify(gx[k])); }); return; }
  if (!lnObj(mx.o)) mx.o = {};
  if (!lnObj(mx.b)) mx.b = {};
  if (lnObj(gx.o)) Object.entries(gx.o).forEach(([k, v]) => { if (!mx.o[k]){ mx.o[k] = v; if (lnObj(gx.b) && gx.b[k]) mx.b[k] = gx.b[k]; } });
  if (gx.full || !lnFree(mx).length) mx.full = 1;   // 兩邊各掛一部分、合起來剛好滿了也算
  const dd = typeof gx.dd === 'string' ? gx.dd : '', md = typeof mx.dd === 'string' ? mx.dd : '';
  if (dd && (dd > md || (dd === md && (gx.dn || 0) > (mx.dn || 0)))){ mx.dd = dd; mx.dn = gx.dn || 0; }
}
{ const prev = typeof xmMerge === 'function' ? xmMerge : null; xmMerge = function(st, g){
    if (prev) prev.apply(this, arguments);
    if (st && g && typeof g === 'object') lnMerge(st, g);
  }; }
// 掛一個：回 2 = 這一個掛滿了
function lnHang(i, k, by){
  const x = lnData(); if (x.o[i] || !LN_LAMP_N[k] || !(i >= 0 && i < LN_SLOTS)) return 0;
  x.o[i] = k; if (by) x.b[i] = by;
  let r = 1;
  if (lnHungN(x) >= LN_SLOTS && !x.full){ x.full = 1; r = 2; }
  save();
  return r;
}
// 娃娃自己來逛：常常幫忙掛一個（不扣幣），全部的娃娃加起來一天最多 LN_DOLL_DAY 個
function lnDollHang(d){
  const x = lnData(), t = todayStr();
  if (x.dd !== t){ x.dd = t; x.dn = 0; }
  const free = lnFree(x);
  if (x.dn >= LN_DOLL_DAY || !free.length || Math.random() > LN_DOLL_P) return false;
  x.dn++;
  lnHang(free[Math.floor(Math.random() * free.length)], LN_LAMP[Math.floor(Math.random() * LN_LAMP.length)].id, d);
  const o = stwOut()[d]; if (o) o.lh = 1;   // 房間右下角的紙條寫「去年貨大街掛燈籠了」（js/street.js 的 nsList）
  save();
  if (typeof nsPaint === 'function') nsPaint();
  return true;
}
{ const prev = stwTake; stwTake = function(d, s, w){
    if (lnIs(s) && !lnState) return false;
    const r = prev.apply(this, arguments);
    if (r && s === 'lnrack' && !w) try { lnDollHang(d); } catch (e) { console.info('[lny] 娃娃掛燈籠這次跳過', e); }
    return r;
  }; }
{ const prev = stwGoOut; stwGoOut = function(d, s){ if (!s && lnState && Math.random() < LN_DOLL_GO) s = 'lnrack'; return prev.call(this, d, s); }; }

/* ---------- 顏色、燈籠、春聯、金桔（畫法照街景樣張 年貨大街樣張.mjs） ---------- */
const lnF = v => +(+v).toFixed(2);
const LN_FLAT = {dark: false, dk: v => v, paper: '#fbf6ea', ink: '#23264a', sun: '#ffd75e', glass: '#d3dde8', sky: '#a9c6ea'};   // 小圖示用的平面顏色（不跟著白天晚上變）
function lnC(c, lit){
  if (lit === undefined) lit = lnLit(c);
  return Object.assign({}, c, {lit, red: c.dk('#e8443a'), redd: c.dk('#b8282a'), gold: lit ? '#ffd86b' : c.dk('#ffcf4a'), goldd: c.dk('#d99a1c'), leafy: c.dk('#4fa35a'),
    wd: c.dk('#c98f56'), wdd: c.dk('#9a6431'), counter: c.dk('#e0a85a'), pap: c.dk(c.paper), base: c.dk('#b9b2c4')});
}
// 圓燈籠：x、y 是掛點，k 大小（高約 7k、寬約 4.2k）；亮的時候外面多一圈光
function lnRound(x, y, k, c, col, glow = true){
  const f = lnF, body = c.lit ? ydMix(col, '#ffe9a0', .25) : c.dk(col);
  return (c.lit && glow ? `<circle cx="${f(x)}" cy="${f(y + 3.1 * k)}" r="${f(4.6 * k)}" fill="#ffd86b" opacity=".2"/>` : '')
    + `<path d="M${f(x)} ${f(y)}v${f(1.1 * k)}" stroke="${c.wdd}" stroke-width="${f(.3 * k)}"/>`
    + `<rect x="${f(x - .9 * k)}" y="${f(y + k)}" width="${f(1.8 * k)}" height="${f(.7 * k)}" rx="${f(.25 * k)}" fill="${c.gold}"/>`
    + `<ellipse cx="${f(x)}" cy="${f(y + 3.1 * k)}" rx="${f(2.1 * k)}" ry="${f(1.9 * k)}" fill="${body}"/>`
    + `<path d="M${f(x)} ${f(y + 1.3 * k)}c${f(-1.2 * k)} ${f(.9 * k)} ${f(-1.2 * k)} ${f(2.7 * k)} 0 ${f(3.6 * k)}M${f(x)} ${f(y + 1.3 * k)}c${f(1.2 * k)} ${f(.9 * k)} ${f(1.2 * k)} ${f(2.7 * k)} 0 ${f(3.6 * k)}" stroke="${ydMix(body, c.ink, .25)}" stroke-width="${f(.22 * k)}" fill="none"/>`
    + lnTassel(x, y + 4.5 * k, k, c);
}
const lnTassel = (x, y, k, c) => { const f = lnF; return `<rect x="${f(x - .9 * k)}" y="${f(y)}" width="${f(1.8 * k)}" height="${f(.7 * k)}" rx="${f(.25 * k)}" fill="${c.gold}"/>`
  + `<path d="M${f(x - .45 * k)} ${f(y + .7 * k)}v${f(1.3 * k)}M${f(x)} ${f(y + .7 * k)}v${f(1.7 * k)}M${f(x + .45 * k)} ${f(y + .7 * k)}v${f(1.3 * k)}" stroke="${c.gold}" stroke-width="${f(.3 * k)}" stroke-linecap="round"/>`; };
// 金魚燈：橘紅的胖身體、大尾巴往右上飄、金色鱗片（使用者 12/25 定案）
function lnFish(x, y, k, c, glow = true){
  const f = lnF, body = c.lit ? '#ff9a5c' : c.dk('#ff7a3c'), dp = c.lit ? '#e8542a' : c.dk('#e2502a'), line = ydMix(dp, c.ink, .2), cx = x - .35 * k, cy = y + 3 * k;
  const p = (a, b) => `${f(cx + a * k)} ${f(cy + b * k)}`;
  return (c.lit && glow ? `<circle cx="${f(x)}" cy="${f(cy)}" r="${f(4.6 * k)}" fill="#ffd86b" opacity=".2"/>` : '')
    + `<path d="M${f(x - .35 * k)} ${f(y)}v${f(1.5 * k)}" stroke="${c.wdd}" stroke-width="${f(.3 * k)}"/>`
    + `<path d="M${p(1.2, 0)}Q${p(2.1, -2)} ${p(3.2, -1.8)}Q${p(2.7, -.9)} ${p(2.7, 0)}Q${p(2.7, 1)} ${p(3.3, 2)}Q${p(2, 2)} ${p(1.2, .1)}z" fill="${dp}"/><path d="M${p(1.7, -.3)}L${p(2.7, -1.2)}M${p(1.8, 0)}L${p(2.5, 0)}M${p(1.7, .3)}L${p(2.7, 1.4)}" stroke="${c.gold}" stroke-width="${f(.2 * k)}" stroke-linecap="round"/>`
    + `<path d="M${p(-.8, -1.3)}Q${p(.1, -2.4)} ${p(1, -1)}z" fill="${dp}"/><path d="M${p(-.4, 1.3)}Q${p(.1, 2.3)} ${p(.9, 1.9)}Q${p(.7, 1.3)} ${p(.5, 1.1)}z" fill="${dp}"/>`
    + `<ellipse cx="${f(cx - .25 * k)}" cy="${f(cy)}" rx="${f(2 * k)}" ry="${f(1.55 * k)}" fill="${body}"/>`
    + `<path d="M${p(-.6, -1.25)}Q${p(-.05, 0)} ${p(-.6, 1.25)}M${p(-.1, -.55)}q${f(.5 * k)} ${f(.3 * k)} 0 ${f(.62 * k)}M${p(-.1, .1)}q${f(.5 * k)} ${f(.3 * k)} 0 ${f(.62 * k)}M${p(.65, -.45)}q${f(.45 * k)} ${f(.28 * k)} 0 ${f(.58 * k)}M${p(.65, .15)}q${f(.45 * k)} ${f(.28 * k)} 0 ${f(.58 * k)}" stroke="${c.gold}" stroke-width="${f(.24 * k)}" fill="none" stroke-linecap="round"/>`
    + `<circle cx="${f(cx - 1.3 * k)}" cy="${f(cy - .35 * k)}" r="${f(.5 * k)}" fill="#fff"/><circle cx="${f(cx - 1.38 * k)}" cy="${f(cy - .32 * k)}" r="${f(.26 * k)}" fill="#2a1a2e"/><path d="M${p(-2.1, .5)}q${f(.35 * k)} ${f(.3 * k)} ${f(.75 * k)} ${f(.05 * k)}" stroke="${line}" stroke-width="${f(.2 * k)}" fill="none" stroke-linecap="round"/>`
    + `<path d="M${p(-.7, 1.5)}v${f(1.5 * k)}M${p(-.25, 1.55)}v${f(1.9 * k)}M${p(.2, 1.5)}v${f(1.5 * k)}" stroke="${c.gold}" stroke-width="${f(.3 * k)}" stroke-linecap="round"/>`;
}
// 兔子燈：米白色的圓身體、長耳朵、紅臉頰、紅圍巾（使用者 12/25 定案）
function lnRabbit(x, y, k, c, glow = true){
  const f = lnF, body = c.lit ? '#fff0c4' : c.dk('#fff6ea'), edge = ydMix(body, c.dk('#c98a7a'), .45), pk = c.dk('#f79ab0'), cy = y + 3.35 * k;
  const ear = s => `<ellipse cx="${f(x + s * .85 * k)}" cy="${f(y + 1.35 * k)}" rx="${f(.52 * k)}" ry="${f(1.35 * k)}" transform="rotate(${s * 14} ${f(x + s * .85 * k)} ${f(y + 1.35 * k)})" fill="${body}" stroke="${edge}" stroke-width="${f(.16 * k)}"/><ellipse cx="${f(x + s * .87 * k)}" cy="${f(y + 1.4 * k)}" rx="${f(.24 * k)}" ry="${f(.85 * k)}" transform="rotate(${s * 14} ${f(x + s * .87 * k)} ${f(y + 1.4 * k)})" fill="${pk}"/>`;
  return (c.lit && glow ? `<circle cx="${f(x)}" cy="${f(cy)}" r="${f(4.6 * k)}" fill="#ffd86b" opacity=".2"/>` : '')
    + `<path d="M${f(x)} ${f(y)}v${f(1.9 * k)}" stroke="${c.wdd}" stroke-width="${f(.3 * k)}"/>` + ear(-1) + ear(1)
    + `<ellipse cx="${f(x)}" cy="${f(cy)}" rx="${f(2 * k)}" ry="${f(1.65 * k)}" fill="${body}" stroke="${edge}" stroke-width="${f(.16 * k)}"/>`
    + `<circle cx="${f(x - .72 * k)}" cy="${f(cy - .15 * k)}" r="${f(.24 * k)}" fill="#3a2530"/><circle cx="${f(x + .72 * k)}" cy="${f(cy - .15 * k)}" r="${f(.24 * k)}" fill="#3a2530"/><circle cx="${f(x - 1.22 * k)}" cy="${f(cy + .4 * k)}" r="${f(.36 * k)}" fill="${pk}" opacity=".85"/><circle cx="${f(x + 1.22 * k)}" cy="${f(cy + .4 * k)}" r="${f(.36 * k)}" fill="${pk}" opacity=".85"/>`
    + `<path d="M${f(x - .4 * k)} ${f(cy + .32 * k)}q${f(.2 * k)} ${f(.28 * k)} ${f(.4 * k)} 0q${f(.2 * k)} ${f(.28 * k)} ${f(.4 * k)} 0" stroke="${c.dk('#b8607a')}" stroke-width="${f(.18 * k)}" fill="none" stroke-linecap="round"/>`
    + `<path d="M${f(x - 1.3 * k)} ${f(cy + 1.2 * k)}q${f(1.3 * k)} ${f(.75 * k)} ${f(2.6 * k)} 0l${f(-.2 * k)} ${f(.55 * k)}q${f(-1.1 * k)} ${f(.55 * k)} ${f(-2.2 * k)} 0z" fill="${c.red}"/>`
    + lnTassel(x, y + 5.1 * k, k * .82, c);
}
const lnLamp = (id, x, y, k, c, glow = true) => (id === 'fish' ? lnFish(x, y, k * .96, c, glow) : id === 'rabbit' ? lnRabbit(x, y, k, c, glow) : lnRound(x, y, k, c, LN_LAMP_C[id] || LN_LAMP_C.red, glow));
const lnLampIc = id => `<svg viewBox="0 0 24 24" aria-hidden="true">${lnLamp(id, id === 'fish' ? 11.4 : 12, 1.2, 3.1, lnC(LN_FLAT, false), false)}</svg>`;
// 一串小燈籠：掛在屋簷下，中間垂一點
function lnString(x1, x2, y, n, c, k = .55, sag = 1.2){
  const pts = Array.from({length: n}, (_, i) => { const t = (i + .5) / n; return [x1 + (x2 - x1) * t, y + sag * 4 * t * (1 - t)]; });
  return `<path d="M${lnF(x1)} ${lnF(y)}Q${lnF((x1 + x2) / 2)} ${lnF(y + sag * 2)} ${lnF(x2)} ${lnF(y)}" stroke="${c.wdd}" stroke-width="${lnF(.64 * k)}" fill="none"/>` + pts.map(([x, yy], i) => lnRound(x, yy, k, c, i % 2 ? '#ffb13c' : '#e8443a')).join('');
}
// 春聯：直的紅紙，上面三個金色菱形
const lnCouplet = (x, y, c, k = 1) => stwR(lnF(x), lnF(y), 2 * k, 11 * k, .3 * k, c.red, .5 * k) + [2.2, 5.5, 8.8].map(d => `<rect x="${lnF(x + .55 * k)}" y="${lnF(y + (d - .45) * k)}" width="${lnF(.9 * k)}" height="${lnF(.9 * k)}" rx="${lnF(.15 * k)}" fill="${c.gold}" transform="rotate(45 ${lnF(x + k)} ${lnF(y + d * k)})"/>`).join('');
// 金桔盆：x 中間、b 盆底
const lnKumquat = (x, c, b = 82, k = 1) => { const f = lnF, Y = v => f(b + (v - 82) * k), X = d => f(x + d * k);
  return stwP(`M${X(-2.2)} ${Y(78.4)}h${f(4.4 * k)}l${f(-.7 * k)} ${f(3.6 * k)}h${f(-3 * k)}z`, c.dk('#c9703a'), .6 * k) + stwO(x, Y(75.4), f(3.3 * k), c.leafy, .6 * k) + stwO(X(-1.6), Y(73.2), f(2 * k), c.leafy, .4 * k) + stwO(X(1.7), Y(73.6), f(2.1 * k), c.leafy, .4 * k)
    + [[-1.6, 74.6], [.4, 73], [1.8, 75.4], [-.3, 76.6], [-2.2, 76.2], [2.2, 73.2], [.2, 75]].map(([dx, dy]) => `<circle cx="${X(dx)}" cy="${Y(dy)}" r="${f(.62 * k)}" fill="${c.dark ? '#ffb347' : '#ff9a2e'}"/>`).join(''); };
const lnTang = (x, y, k, c) => `<path d="M${lnF(x)} ${lnF(y - 4.4 * k)}v${lnF(8.6 * k)}" stroke="${c.dk('#c9a36a')}" stroke-width="${lnF(.4 * k)}" stroke-linecap="round"/>` + [-3.2, -1.3, .6, 2.5].map(d => `<circle cx="${lnF(x)}" cy="${lnF(y + d * k)}" r="${lnF(1.05 * k)}" fill="${c.dk('#e2362e')}"/><circle cx="${lnF(x - .35 * k)}" cy="${lnF(y + (d - .35) * k)}" r="${lnF(.28 * k)}" fill="#fff" opacity=".8"/>`).join('');
const lnEnv = (x, y, k, c) => `<rect x="${lnF(x - 2.4 * k)}" y="${lnF(y - 1.7 * k)}" width="${lnF(4.8 * k)}" height="${lnF(3.4 * k)}" rx="${lnF(.4 * k)}" fill="${c.red}"/><rect x="${lnF(x - .9 * k)}" y="${lnF(y - .9 * k)}" width="${lnF(1.8 * k)}" height="${lnF(1.8 * k)}" fill="${c.gold}" transform="rotate(45 ${lnF(x)} ${lnF(y)})"/>`;
const lnMiniCard = (x, y, c, col, k = 1) => `<rect x="${lnF(x - 1.7 * k)}" y="${lnF(y - 2.4 * k)}" width="${lnF(3.4 * k)}" height="${lnF(4.8 * k)}" rx="${lnF(.4 * k)}" fill="${c.dk(col)}"/><rect x="${lnF(x - .7 * k)}" y="${lnF(y - .7 * k)}" width="${lnF(1.4 * k)}" height="${lnF(1.4 * k)}" fill="${col === '#ffcf4a' ? c.red : c.gold}" transform="rotate(45 ${lnF(x)} ${lnF(y)})"/>`;
// 年糕（咖啡色圓的一塊，切開一角）、蘿蔔糕（白白的、邊邊煎黃）
const lnNiangao = (x, y, k, c) => { const f = lnF; return ydSh(`<path d="M${f(x - 3.2 * k)} ${f(y - .4 * k)}v${f(1.5 * k)}a${f(3.2 * k)} ${f(1.5 * k)} 0 0 0 ${f(6.4 * k)} 0v${f(-1.5 * k)}z"/>`, c.dk('#a8642e'), .4 * k) + `<ellipse cx="${f(x)}" cy="${f(y - .4 * k)}" rx="${f(3.2 * k)}" ry="${f(1.5 * k)}" fill="${c.dk('#c9823e')}"/><path d="M${f(x)} ${f(y - .4 * k)}l${f(2.6 * k)} ${f(-.85 * k)}M${f(x)} ${f(y - .4 * k)}l${f(1.5 * k)} ${f(1.3 * k)}" stroke="${c.dk('#8a4f22')}" stroke-width="${f(.3 * k)}"/><circle cx="${f(x - .9 * k)}" cy="${f(y - .6 * k)}" r="${f(.55 * k)}" fill="${c.red}"/><path d="M${f(x - 2.4 * k)} ${f(y - .9 * k)}q${f(.8 * k)} ${f(-.6 * k)} ${f(1.8 * k)} ${f(-.6 * k)}" stroke="#fff" stroke-width="${f(.28 * k)}" opacity=".5" fill="none" stroke-linecap="round"/>`; };
const lnLuobo = (x, y, k, c) => { const f = lnF, one = (a, b) => ydSh(`<rect x="${f(x + a * k)}" y="${f(y + b * k)}" width="${f(3.6 * k)}" height="${f(2.3 * k)}" rx="${f(.5 * k)}"/>`, c.dk('#d99a4e'), .35 * k) + `<rect x="${f(x + (a + .4) * k)}" y="${f(y + (b + .35) * k)}" width="${f(2.8 * k)}" height="${f(1.5 * k)}" rx="${f(.35 * k)}" fill="${c.dk('#fff3dc')}"/><circle cx="${f(x + (a + 1.2) * k)}" cy="${f(y + (b + .95) * k)}" r="${f(.24 * k)}" fill="${c.dk('#e2762e')}"/><circle cx="${f(x + (a + 2.3) * k)}" cy="${f(y + (b + 1.25) * k)}" r="${f(.22 * k)}" fill="${c.leafy}"/>`; return one(-3.6, -.4) + one(-.1, -.1) + one(-1.9, -2.2); };
const lnFoodIc = id => { const c = lnC(LN_FLAT, false); return `<svg viewBox="0 0 24 24" aria-hidden="true">${id === 'niangao' ? '<ellipse cx="12" cy="17.6" rx="10.4" ry="3.6" fill="#f3ead8"/>' + lnNiangao(12, 13, 2.6, c) : id === 'luobo' ? '<ellipse cx="12" cy="18" rx="10.4" ry="3.4" fill="#f3ead8"/>' + lnLuobo(12, 12.6, 2.5, c) : lnTang(12, 11.6, 2.25, c)}</svg>`; };
const LN_FG_IC = '<svg viewBox="8 0 24 18" aria-hidden="true">' + ydSnackSVG('fagao', {}) + '</svg>';

/* ---------- 街上：變裝和大街那一段 ---------- */
// 第一段四間店的變裝：屋簷一排小燈籠、門兩邊春聯、門口一盆金桔（位置照 js/street.js 的店、js/xmas.js 的 xmDeco）
function lnDeco(c0){
  const c = lnC(c0), S0 = STW_SHOPS, cf = S0.cafe.cx, bk = S0.bakery.cx, hm = S0.ham.cx, sn = S0.station.cx, K = .62;
  return '<g class="ln-deco">'
    + lnString(cf - 30, cf + 30, 36.4, 9, c, K) + lnString(bk - 31, bk + 31, 38.4, 9, c, K) + lnString(hm - 30, hm + 30, 37.2, 9, c, K) + lnString(sn + 10, sn + 50, 38.4, 6, c, K) + lnString(sn - 50, sn + 9, 42.2, 9, c, K)
    + lnCouplet(cf + 3.2, 57, c) + lnCouplet(cf + 22.6, 57, c) + lnCouplet(bk + 4.5, 59.4, c) + lnCouplet(bk + 22.8, 59.4, c) + lnCouplet(hm + 3.4, 58, c) + lnCouplet(hm + 22.6, 58, c) + lnCouplet(sn + 28.3, 58, c) + lnCouplet(sn + 44.7, 58, c)
    + lnKumquat(cf + 2, c) + lnKumquat(bk + 3, c) + lnKumquat(hm + 2.4, c) + lnKumquat(sn + 25, c) + '</g>';
}
// 出門地圖上的店也掛一排小燈籠、貼春聯（js/outmap.js）
function lnDecoOf(k, c){
  const x = STW_SHOPS[k].cx, S = {cafe: [-30, 30, 36.4, 3.2, 22.6, 57], bakery: [-31, 31, 38.4, 4.5, 22.8, 59.4], ham: [-30, 30, 37.2, 3.4, 22.6, 58], station: [-50, 9, 42.2, 28.3, 44.7, 58]}[k];
  return S ? lnString(x + S[0], x + S[1], S[2], 7, c, .8) + lnCouplet(x + S[3], S[5], c) + lnCouplet(x + S[4], S[5], c) : '';
}
// 攤位：照聖誕市集的小木屋（寬 28、屋頂尖端 y 39.5、櫃台 y 69），燈串換成小燈籠，窗戶兩邊貼春聯
function lnHut(s, c){
  const cx = STW_SHOPS[s].cx, L = cx - 14;
  const sign = s === 'lnsnack' ? lnTang(cx, 45.6, .66, c) : s === 'lnlamp' ? lnRound(cx, 42.5, .82, c, '#e8443a', false) : lnEnv(cx, 45.4, .9, c);
  const goods = s === 'lnsnack' ? [8, 12, 16].map(d => lnTang(L + d, 63.6, .78, c)).join('') + lnLuobo(L + 21, 67, .62, c)
    : s === 'lnlamp' ? [['red', 7.5], ['orange', 11.9], ['pink', 16.3], ['yellow', 20.7]].map(([k, d]) => lnLamp(k, L + d, 57.6, .92, c)).join('')
    : lnMiniCard(L + 8.5, 64.6, c, '#e8443a') + lnMiniCard(L + 14, 64.6, c, '#fbf6ea') + lnMiniCard(L + 19.5, 64.6, c, '#ffcf4a');
  return stwR(L, 52, 28, 30, 1.5, c.wd)
    + [56, 61, 66, 71, 76].map(y => `<path d="M${L + .6} ${y}h26.8" stroke="${c.wdd}" stroke-width=".35" opacity=".55"/>`).join('')
    + `<rect x="${L + 4}" y="57" width="20" height="12.4" rx="1" fill="${c.glass}"/>` + (c.lit ? `<rect x="${L + 4}" y="57" width="20" height="12.4" rx="1" fill="${c.sun}" opacity=".22"/>` : '') + goods
    + lnCouplet(L + 1.1, 57.4, c) + lnCouplet(L + 24.9, 57.4, c)
    + stwR(L - 1, 69, 30, 2.6, 1, c.counter)
    + stwP(`M${L - 3} 54L${cx} 39.5L${L + 31} 54z`, c.dk(LN_ROOF[s]))
    + `<path d="M${L - 3} 54h34" stroke="${c.gold}" stroke-width=".8"/>`
    + stwO(cx, 45.4, 3.7, c.pap, .6) + sign
    + lnString(L - 2, L + 30, 54.8, 7, c);
}
// 入口的牌樓（裝飾，不能進去）
function lnGate(c){
  const a = 433, b = 450, w = b - a;
  return stwR(a - 1.3, 46, 2.6, 36, .6, c.red) + stwR(b - 1.3, 46, 2.6, 36, .6, c.red) + stwR(a - 2, 79.6, 4, 2.4, .5, c.base, .5) + stwR(b - 2, 79.6, 4, 2.4, .5, c.base, .5)
    + stwR(a - 4, 48.4, w + 8, 6.8, .8, c.dk('#f6e7c8'))
    + `<text class="ln-gt" x="${(a + b) / 2}" y="53.4" text-anchor="middle" font-size="4.3" fill="${c.redd}" textLength="18" lengthAdjust="spacingAndGlyphs">年貨大街</text>`
    + stwP(`M${a - 7} 48.6q${w / 2 + 7} -9 ${w + 14} 0l-2.4 -5.2q${-w / 2 - 4.6} -5.4 ${-w - 9.2} 0z`, c.dk('#c9413c'))
    + `<path d="M${a - 7} 48.6q${w / 2 + 7} -9 ${w + 14} 0" stroke="${c.gold}" stroke-width=".7" fill="none"/>`
    + lnRound(a - 3.4, 55.2, 1.15, c, '#e8443a') + lnRound(b + 3.4, 55.2, 1.15, c, '#e8443a');
}
// 燈籠架：24 格，三排、一排八個。g = {cx 中間, L 左邊, W 寬, rows 三排的 y, x0 第一格離左邊多遠, dx 兩格的距離, k 燈籠大小, base 腳底, u 線條粗細}
const LN_RACK_ST = {cx: 553, L: 534, W: 38, rows: [47.5, 57, 66.5], x0: 4.6, dx: 4.12, k: .95, base: 82, u: 1};
const lnRackPos = g => g.rows.flatMap(y => Array.from({length: 8}, (_, i) => [g.L + g.x0 + i * g.dx, y + .5 * g.u]));
function lnRack(g, c, x){
  const {cx, L, W, rows, base, u, k} = g, f = lnF, top = rows[0] - 4.5 * u, R = L + W, full = x && x.full && lnHungN(x) >= LN_SLOTS, pos = lnRackPos(g);
  let s = stwR(f(L), f(top), f(2.2 * u), f(base - top), .5 * u, c.wdd) + stwR(f(R - 2.2 * u), f(top), f(2.2 * u), f(base - top), .5 * u, c.wdd)
    + stwR(f(L - 2 * u), f(base - 2.2 * u), f(6.2 * u), f(2.2 * u), .5 * u, c.base, .5) + stwR(f(R - 4.2 * u), f(base - 2.2 * u), f(6.2 * u), f(2.2 * u), .5 * u, c.base, .5);
  rows.forEach((y, r) => {
    s += stwR(f(L - .6 * u), f(y - .7 * u), f(W + 1.2 * u), f(1.4 * u), .5 * u, c.wd, .5);
    for (let i = 0; i < 8; i++){ const n = r * 8 + i, [px, py] = pos[n], id = x && x.o[n];
      s += id ? lnLamp(id, px, py, k, c) : `<circle cx="${f(px)}" cy="${f(y + 1.5 * u)}" r="${f(.5 * u)}" fill="none" stroke="${c.wdd}" stroke-width="${f(.3 * u)}"/>`; }
  });
  const rb = top + 1.4 * u, w = W / 2;
  s += stwP(`M${f(L - 5 * u)} ${f(rb)}q${f(w + 5 * u)} ${f(-8.6 * u)} ${f(W + 10 * u)} 0l${f(-3 * u)} ${f(-5 * u)}q${f(-w - 2 * u)} ${f(-5.2 * u)} ${f(-W - 4 * u)} 0z`, c.dk('#c9413c'))
    + `<path d="M${f(L - 5 * u)} ${f(rb)}q${f(w + 5 * u)} ${f(-8.6 * u)} ${f(W + 10 * u)} 0" stroke="${c.gold}" stroke-width="${f(.7 * u)}" fill="none"/>` + stwO(cx, f(rb - 7.2 * u), f(2 * u), c.gold, .5);
  if (full) s += `<g class="ln-big">${lnRound(L - 3.4 * u, rb - .4 * u, 1.5 * u, c, '#e8443a')}${lnRound(R + 3.4 * u, rb - .4 * u, 1.5 * u, c, '#e8443a')}</g>`;   // 掛滿了：屋簷兩端各多一個大燈籠
  return `<g class="ln-rack">${s}</g>`;
}
function lnBack(c){
  const r = LN_W + 2 - 174, e = `c${lnF(r / 3)}-3 ${lnF(r * 2 / 3)}-3 ${r} 0`;
  return ydSh(`<path d="M428 64c24-10 50-12 76-5 28-9 58-9 98-2${e}v42H428z"/>`, ydMix(c.hill2, c.sky, .45), 1, .12)
    + ydSh(`<path d="M428 72c30-8 64-8 92-1 28-6 56-6 82 0${e}v29H428z"/>`, ydMix(c.hill, c.sky, .4), 1, .12);
}
function lnFront(c0){
  const c = lnC(c0), x = lnData();
  const ticks = Array.from({length: Math.ceil(LN_W / 10)}, (_, i) => `<path d="M${435 + i * 10} 82v4.4" stroke="${ydMix(c.walk, c.ink, .15)}" stroke-width=".5"/>`).join('')
    + Array.from({length: Math.ceil(LN_W / 20)}, (_, i) => `<rect x="${444 + i * 20}" y="93.4" width="9" height="1.2" rx=".6" fill="${c.paper}" opacity="${c.dark ? .3 : .55}"/>`).join('');
  return `<g class="ln-mkt">${ticks}${lnGate(c)}${LN_STALLS.map(s => lnHut(s, c)).join('')}${lnRack(LN_RACK_ST, c, x)}${LN_POTS.map(p => lnKumquat(p, c)).join('')}</g>`;
}
{ const prev = stwArt; stwArt = function(c){
    const s = prev.apply(this, arguments);
    if (!lnState) return s;
    const i = s.indexOf('>') + 1, j = s.lastIndexOf('</svg>');
    return s.slice(0, i) + lnBack(c) + s.slice(i, j) + lnDeco(c) + lnFront(c) + s.slice(j);
  }; }
// 街上：來逛大街的娃娃站在燈籠架前面（最多兩隻）
function lnStreetHTML(){
  if (!lnState) return '';
  return stwHere('lnrack').slice(0, 2).map((d, i) => `<span class="xm-vis dfit" style="${stwPx(STW_SHOPS.lnrack.cx + (i ? 9 : -9), 85)};width:${(13 / STW_W * 100).toFixed(2)}%;${dollKCss(d)}">${dollPic(d)}</span>`).join('');
}

/* ---------- 攤位裡、燈籠架前面 ---------- */
function lnPlaza(c, H, wy){
  const F = H - wy;
  return `<rect width="100" height="${H}" fill="${c.sky}"/>` + (c.dark && !c.wet ? Array.from({length: 14}, (_, i) => `<circle cx="${(i * 37 + 9) % 100}" cy="${(i * 19 + 3) % Math.max(10, wy - 30)}" r=".45" fill="${c.sun}"/>`).join('') : '')
    + ydSh(`<path d="M0 ${wy - 16}c16-8 34-9 50-3 18-7 34-7 50 0V${wy}H0z"/>`, ydMix(c.dk(c.hill2), c.sky, .3), .8, .12)
    + `<rect y="${wy}" width="100" height="${F + 1}" fill="${c.dk('#e6d9c6')}"/>`
    + Array.from({length: Math.max(2, Math.floor(F / 12))}, (_, i) => `<path d="M0 ${wy + 6 + i * 12}h100" stroke="${c.dk('#cdbca4')}" stroke-width=".5"/>`).join('')
    + Array.from({length: 9}, (_, i) => `<path d="M${i * 12 + 4} ${wy}v${F + 1}" stroke="${c.dk('#cdbca4')}" stroke-width=".4" opacity=".7"/>`).join('');
}
// 大的燈籠架（燈籠架前面、朋友的街上都用）：base 是腳底的高度
function lnBigRack(base){
  const gap = Math.min(21, (base - 27) / 3), r0 = base - gap * 3 - 1.5, k = Math.min(2.15, (gap - 1.2) / 6.9);
  return {cx: 50, L: 9, W: 82, rows: [r0, r0 + gap, r0 + gap * 2], x0: 7.2, dx: 9.66, k, base, u: 1.7};
}
let lnPick = '';
const lnPickK = x => (x.p.includes(lnPick) ? lnPick : x.p[0] || '');
function lnSlotHTML(g, H, x, hand, pick){
  const f = lnF, sz = f(Math.min(g.dx, g.k * 4.6));
  return lnRackPos(g).map(([px, py], i) => {
    const k = x.o[i], st = `left:${f(px)}%;top:${f((py + 3.1 * g.k) / H * 100)}%;width:${sz}%`;
    if (k) return `<button type="button" class="xm-slot ln-slot on" data-ln="slot" data-i="${i}" style="${st}" aria-label="${LN_LAMP_N[k]}${x.b[i] ? '，' + DOLL_NAME[x.b[i]] + '幫忙掛的' : ''}"></button>`;
    return `<button type="button" class="xm-slot ln-slot${hand ? ' empty' : ''}" data-ln="slot" data-i="${i}" style="${st}" aria-label="${hand ? `把${LN_LAMP_N[pick]}掛在這裡` : '空的位置'}"></button>`;
  }).join('');
}
function lnScene(s, c0, H, wy){
  const c = lnC(c0), shut = stwShut(), F = H - wy, fy = f => wy + F * f, spot = l => l.map(([x, f]) => [x, fy(f)]);
  const top = lnString(-2, 102, 2, 13, c, .95, 2.2);
  if (s === 'lnrack'){
    const x = lnData(), g = lnBigRack(fy(.4)), hand = x.p, pick = lnPickK(x), n = lnHungN(x), full = x.full && n >= LN_SLOTS;
    const bar = `<div class="xm-bar ln-bar" role="group" aria-label="燈籠架"><span class="xm-n">掛了 ${n}／${LN_SLOTS} 個</span>`
      + (full ? '<span class="xm-tip">掛滿了，屋簷多了兩個大燈籠</span>'
        : hand.length ? `<span class="xm-hand">${[...new Set(hand)].map(k => `<button type="button" class="xm-hk${k === pick ? ' on' : ''}" data-ln="pick" data-k="${k}" aria-pressed="${k === pick}" aria-label="拿${LN_LAMP_N[k]}，手上有 ${hand.filter(z => z === k).length} 個">${lnLampIc(k)}<small>${hand.filter(z => z === k).length}</small></button>`).join('')}</span><span class="xm-tip">${LN_TMP.tapSlot}</span>`
        : `<button type="button" class="btn sm" data-ln="go" data-s="lnlamp">${LN_TMP.toLamp}</button>`) + (typeof lgBtn === 'function' ? lgBtn() : '') + '</div>';
    return {bg: lnPlaza(c, H, wy) + top + lnRack(g, c, x) + lnKumquat(5, c, g.base + 4, 1.5) + lnKumquat(95, c, g.base + 4, 1.5), hot: [], html: lnSlotHTML(g, H, x, hand.length > 0, pick), bar, spot: spot([[14, .62], [86, .62], [24, .9], [76, .9]]), light: [50, g.rows[1]]};
  }
  // 三個攤位：同一個小木屋，裡面擺的不一樣
  const ry = wy - 66, cT = wy + 6;
  let bg = lnPlaza(c, H, wy) + top + lnRack({cx: 8, L: -1, W: 18, rows: [wy - 26, wy - 21.4, wy - 16.8], x0: 2.2, dx: 1.95, k: .46, base: wy + 1, u: .5}, c, lnData())   // 後面遠遠的燈籠架
    + stwR(16, ry + 14, 68, wy - ry - 8, 1.5, c.dk('#a8714a'))
    + Array.from({length: 6}, (_, i) => `<path d="M17 ${ry + 22 + i * 9}h66" stroke="${c.wdd}" stroke-width=".5" opacity=".5"/>`).join('')
    + stwR(12, ry + 10, 4.4, wy - ry + 2, 1, c.wd) + stwR(83.6, ry + 10, 4.4, wy - ry + 2, 1, c.wd)
    + stwP(`M6 ${ry + 16}L50 ${ry - 2}L94 ${ry + 16}z`, c.dk(LN_ROOF[s])) + `<path d="M6 ${ry + 16}h88" stroke="${c.gold}" stroke-width="1.6"/>`
    + lnString(8, 92, ry + 17, 11, c, .95, 1.6)
    + stwO(50, ry + 7, 5.4, c.pap, .6) + (s === 'lnsnack' ? lnTang(50, ry + 7.2, .95, c) : s === 'lnlamp' ? lnRound(50, ry + 3, 1.15, c, '#e8443a', false) : lnEnv(50, ry + 7, 1.35, c))
    + lnCouplet(12.4, ry + 28, c, 1.8) + lnCouplet(84, ry + 28, c, 1.8);
  let goods = '';
  if (s === 'lnsnack') goods = [0, 1].map(r => stwR(20, ry + 42 + r * 14, 60, 2.2, 1, c.counter)).join('')
    + Array.from({length: 7}, (_, i) => lnTang(25 + i * 8.4, ry + 36.4, 1.1, c)).join('') + [0, 1, 2].map(i => lnNiangao(28 + i * 9, ry + 53.4, 1.15, c)).join('') + [0, 1, 2].map(i => lnLuobo(56 + i * 9.4, ry + 53.4, 1.05, c)).join('');
  else if (s === 'lnlamp') goods = `<path d="M20 ${ry + 29}h60" stroke="${c.wdd}" stroke-width=".7"/>` + LN_LAMP.map((o, i) => lnLamp(o.id, 25 + i * 10, ry + 29, 1.85, c)).join('')
    + stwR(20, wy - 9, 60, 2.2, 1, c.counter) + LN_LAMP.map((o, i) => lnLamp(LN_LAMP[(i + 3) % 6].id, 25 + i * 10, wy - 23, 1.5, c)).join('');
  else goods = typeof lcGoods === 'function' ? lcGoods(ry, wy, c) : '';
  bg += stwWig(goods);
  const fg = stwR(10, cT, 80, 18, 2, c.wd) + [26, 50, 74].map(x => `<path d="M${x} ${cT + 2}v14" stroke="${c.wdd}" stroke-width=".6" opacity=".6"/>`).join('') + stwR(8, cT - 2.4, 84, 3.6, 1.4, c.dk('#fbf6ea'))
    + (s === 'lnsnack' ? `<ellipse cx="22" cy="${cT - 3}" rx="7" ry="1.6" fill="${c.dk('#5a6a8a')}"/>` + lnLuobo(22, cT - 5.4, 1, c) + `<path d="M19 ${cT - 9}c-.9-2 .9-3 0-5M24 ${cT - 9}c-.9-2 .9-3 0-5" stroke="${c.pap}" stroke-width=".7" fill="none" opacity=".8"/>` + lnNiangao(78, cT - 4.4, 1.1, c)
      : s === 'lnlamp' ? lnKumquat(17, c, cT - 1.6, 1.1) + stwR(74, cT - 6.4, 11, 4.4, .8, c.red) + `<path d="M79.5 ${cT - 6.4}v4.4" stroke="${c.gold}" stroke-width=".9"/>`
      : lnKumquat(17, c, cT - 1.6, 1.1) + lnEnv(77, cT - 5, 1.6, c) + lnEnv(81, cT - 4.4, 1.6, c))
    + (shut ? stwPut('coinbox', 60, cT - 7.6, 8) : '');
  const hot = [{x: 18, y: ry + 16, w: 64, h: wy - ry - 18, label: {lnsnack: '看今天的小吃', lnlamp: '看燈籠', lncard: '看賀年卡'}[s]}];
  return {bg, fg, hot, spot: spot([[12, .66], [88, .66], [24, .94], [76, .94]]), clerk: [50, cT + 8], box: shut ? [64, cT - 9] : null, light: [50, ry + 20]};
}
{ const prev = stwScene; stwScene = function(s, c, H, wy){ return lnIs(s) ? lnScene(s, c, H, wy) : prev.apply(this, arguments); }; }

/* ---------- 菜單和買東西 ---------- */
const lnCanBuy = p => { if (S.coins < p){ toast(`還差 ${p - S.coins} 枚幣`); return false; } return true; };
// 今天有沒有賣（days：初一後第幾天到第幾天）
const lnSold = (o, t = todayStr()) => { if (!o.days) return true; const d = LNY_DAY[lnYear(t, 12)]; if (!d) return false; const n = Math.round(dnum(t) - dnum(d)); return n >= o.days[0] && n <= o.days[1]; };
function lnPanel(s, ds){
  if (s === 'lncard') return typeof lcPanel === 'function' ? lcPanel(ds) : '';
  const who = ds.length ? `<p class="stw-who">${andJoin(ds.map(d => DOLL_NAME[d]))}在這裡</p>` : '';
  const buy = (id, p, label) => `<button type="button" class="btn y sm" data-stwbuy="${id}" aria-label="${label}，${p} 枚幣">${COIN}${p}</button>`;
  if (s === 'lnlamp'){
    const x = lnData(), room = lnFree(x).length - x.p.length;
    return `${who}<ul class="stw-menu g2">${LN_LAMP.map(o => `<li>${lnLampIc(o.id)}<b>${o.name}</b>${room > 0 ? buy(o.id, LN_LAMP_P, '買一個' + o.name) : ''}</li>`).join('')}</ul>
      <p class="bk-note">${room > 0 ? '買了拿在手上，到燈籠架點空空的位置掛上去。' : '燈籠架上沒有空的位置了。'}${x.p.length ? `手上有 ${x.p.length} 個。` : ''}</p>
      <div class="ml-ft"><button type="button" class="btn" data-ln="go" data-s="lnrack">${LN_TMP.toRack}</button></div>`;
  }
  return `${who}<ul class="stw-menu">${LN_FOOD.filter(o => lnSold(o)).map(o => `<li>${lnFoodIc(o.id)}<b>${o.name}</b>${buy(o.id, o.p, o.one + o.name)}</li>`).join('')}</ul>
    <p class="bk-note">${LN_TMP.eatHere}</p>`;
}
{ const prev = stwPanel; stwPanel = function(s, ds, trip){
    if (lnIs(s)) return lnPanel(s, ds);
    let h = prev.apply(this, arguments);
    if (s === 'bakery' && lnState){
      const n = lnFg();
      h = h.replace('</ul>', `<li>${LN_FG_IC}<span class="stw-bt"><b>發糕</b><small>放在花園的點心盤，跟小餐包一樣・有 ${n} 個</small></span>${n >= LN_FG_MAX ? '<small class="stw-full">放不下了</small>' : `<button type="button" class="btn y sm" data-stwbuy="fagao" aria-label="買發糕，${LN_FG_P} 枚幣">${COIN}${LN_FG_P}</button>`}</li></ul>`);
    }
    return h;
  }; }
function lnBuy(id){
  const s = stwIn, st = stwData(), ds = stwInDolls(s);
  if (s === 'lncard'){ if (typeof lcBuy === 'function') lcBuy(id); return; }
  if (s === 'bakery'){
    const n = lnFg(); if (n >= LN_FG_MAX){ toast('花園的發糕放不下了'); return; }
    if (!lnCanBuy(LN_FG_P)) return;
    S.coins -= LN_FG_P; st.fg = n + 1; st.bk++;
    save(); stwAfterBuy(); toast('買了發糕，可以放在花園的點心盤');
    if (ds.length) stwSays(ds[0], LN_TMP.fagaoSay);
    return;
  }
  if (s === 'lnlamp'){
    const x = lnData(); if (!LN_LAMP_N[id]) return;
    if (lnFree(x).length - x.p.length <= 0){ toast('燈籠架上沒有空的位置了。'); return; }
    if (!lnCanBuy(LN_LAMP_P)) return;
    S.coins -= LN_LAMP_P; x.p.push(id); lnPick = id;
    save(); stwAfterBuy(); toast(LN_TMP.bought(LN_LAMP_N[id]));
    return;
  }
  if (s !== 'lnsnack') return;
  const o = LN_FOOD.find(z => z.id === id && lnSold(z)); if (!o || !lnCanBuy(o.p)) return;
  S.coins -= o.p; st.dk++;
  save(); stwAfterBuy();
  const d = stwWith()[0] || ds[Math.floor(Math.random() * ds.length)];
  if (d && typeof fedSet === 'function'){ fedSet(d, 'n.' + o.id, '', 1); save(); }   // 吃飽飽（js/food.js）
  if (d){ stwSays(d, o.say[Math.floor(Math.random() * o.say.length)]); toast(`${DOLL_NAME[d]}${o.did}`); }
  else toast(o.me);
}
{ const prev = stwBuy; stwBuy = function(id){
    if (lnIs(stwIn)) return lnState ? lnBuy(id) : undefined;
    if (stwIn === 'bakery' && id === 'fagao') return lnState ? lnBuy(id) : undefined;
    return prev.apply(this, arguments);
  }; }
// 咖啡店：大街期間今日推薦固定是桂圓紅棗茶（js/street.js 的 stwToday）
const lnToday = () => (lnState ? STW_DRINKS.find(x => x.id === LN_TEA.id) || null : null);

/* ---------- 點架子、拿燈籠、去哪一攤 ---------- */
function lnClick(el){
  const a = el.dataset.ln;
  if (a === 'go'){ const s = el.dataset.s; if (lnIs(s) && lnState){ stwMenuClose(); stwEnter(s); } return; }
  if (a === 'pick'){ lnPick = el.dataset.k; stwInPaint(); return; }
  if (a === 'games'){ if (typeof lgOpen === 'function') lgOpen(); return; }
  if (a !== 'slot') return;
  const x = lnData(), i = +el.dataset.i;
  if (x.o[i]){ toast(x.b[i] ? `${DOLL_NAME[x.b[i]]}幫忙掛的` : LN_LAMP_N[x.o[i]]); return; }
  const k = lnPickK(x);
  if (!k){ toast('手上沒有燈籠，旁邊的燈籠攤有賣'); return; }
  x.p.splice(x.p.indexOf(k), 1);
  const r = lnHang(i, k);
  if (!x.p.includes(lnPick)) lnPick = '';
  stwInPaint();
  if (r === 2){ toast('掛滿了，屋簷多了兩個大燈籠'); const d = stwInDolls('lnrack')[0]; if (d) setTimeout(() => lnSays(d, '好漂亮喔'), 400); }
  else toast(LN_TMP.hung(LN_LAMP_N[k]));
}
// 店裡的娃娃說一句，句尾的顏文字整個一起換行（js/hope.js 的 hopeKao）
function lnSays(d, text){ stwSays(d, text); if (typeof hopeKao === 'function') hopeKao($('#stw .stw-in .stw-say')); }

/* ---------- 娃娃在大街說一句 ---------- */
{ const prev = stwEnter; stwEnter = function(s){
    if (lnIs(s) && !lnState) return;
    const r = prev.apply(this, arguments);
    if (lnIs(s)){
      const ds = stwInDolls(s), d = stwWith().find(z => ds.includes(z)) || ds[Math.floor(Math.random() * ds.length)];
      if (d && LN_LINE[d]) setTimeout(() => { if (stwIn === s) lnSays(d, LN_LINE[d]); }, $('#stw .stw-clerk') ? 1500 : 450);
    }
    return r;
  }; }

/* ---------- 月曆：開市那天畫一個小攤位 ---------- */
CAL_IC.lnstall = '<path d="M3 9.5L5 4h14l2 5.5z" fill="#c9413c"/><path d="M3 9.5h18" stroke="#ffcf4a" stroke-width="1.3"/><rect x="4.5" y="10" width="15" height="10" rx="1" fill="#c98f56"/><rect x="7" y="11.5" width="10" height="5.5" rx=".8" fill="#fff3c4"/><ellipse cx="9.6" cy="13.9" rx="1.5" ry="1.4" fill="#e8443a"/><ellipse cx="14.4" cy="13.9" rx="1.5" ry="1.4" fill="#ffb13c"/><path d="M9.6 15.3v1.3M14.4 15.3v1.3" stroke="#d99a1c" stroke-width=".6"/><path d="M5.3 11h1v5.5h-1zM17.7 11h1v5.5h-1z" fill="#e8443a"/>';
CAL_NEW.lnmkt = {name: '年貨大街開市', ic: 'lnstall', does: '車站後面的年貨大街開到元宵，有小吃、燈籠和賀年卡。'};
CAL_NEW_DAY.lnmkt = y => lnOpenDay(y) || null;
Object.keys(CAL_YEAR).forEach(k => delete CAL_YEAR[k]);

/* ---------- 火腿的兩封信（內容、哪幾天寄都在 js/mail.js 的 MAIL_NEWS：ln0 預告、ln1 開市） ----------
   一封信一個人一輩子只寄一次（m.s['news-…']，跟聖誕那兩封一樣），明年不會再寄。信裡的日子照信寄到那一年的初一算 */
function lnNewsFill(b, o){
  let y = +((o && /^\d{4}/.exec(o.t || '')) || [todayStr().slice(0, 4)])[0];
  if (!LNY_DAY[y]) y = +Object.keys(LNY_DAY)[0];
  return b.replace('{open}', lnMD(lnOpenDay(y))).replace('{last}', lnMD(lnLastDay(y)));
}

/* ---------- 開市、收攤、燈籠亮熄：跟著時間對一次 ---------- */
let lnLook = '';
function lnTick(){
  try {
    lnSync();
    const k = [lnState, lnLit(stwC())].join();
    if (k !== lnLook){ const was = lnLook; lnLook = k; if (was && stwOpenNow()) stwPaint(); }
  } catch (e) { console.info('[lny] 這一輪跳過', e); }
}
setInterval(lnTick, 20000);
lnTick();
