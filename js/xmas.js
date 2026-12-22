/* ================= 聖誕市集第一批（2026-12-09 做，12/11 開市（1203-94 起，原本 12/12）；企劃：~/Desktop/GitHub收藏/薯餅小窩/聖誕市集企劃_1209.md） =================
   使用者 12/09 決定：三種形式都做、分兩批，開到 1/1。這是第一批：
   - 時間：每年 12/11 開市（12/11 使用者：「那可以提早上市」，企劃第十八節；原本 12/12），1/1 是最後一天，1/2 早上 7 點（娃娃起床的時間）收攤。明年照日期自動再開，不用改程式
   - 整條街變裝：四間店掛燈串、門上掛花圈、路燈綁紅緞帶。燈串白天是彩色小燈泡，天黑才亮；晚上 23 點關店就熄，
     只有 12/24（跟家裡的小松樹一起閃）和 12/31（跟跨年倒數接起來）留到半夜
   - 咖啡店多「薑餅拿鐵」2 枚，市集期間今日推薦固定是它；麵包店多「聖誕麵包」1 枚，放花園的點心盤（跟小餐包同一套，js/yard.js）
   - 車站後面多一段市集：吊飾攤、大聖誕樹、薑餅攤、熱飲攤。攤位照店的規矩：多的娃娃可以來顧攤（店員輪流），晚上 23～7 點是無人攤位
     只賣用掉的東西，不賣家具：吊飾掛到樹上；薑餅人放背包當旅行點心（跟菠蘿麵包一樣去近的地方）；熱可可、烤棉花糖是帶來的娃娃當場吃
   - 大聖誕樹 24 個位置：買吊飾、點空的位置掛上去；娃娃自己來逛時，一天最多幫忙掛四顆（不扣幣；12/22 使用者說頻率高一點，兩顆 → 四顆）；掛滿了樹頂的星星亮；
     12/24 晚上樹上的燈跟家裡的小松樹一起閃。每年重新掛
   - 娃娃：自己出門多一個「聖誕市集」（龍龍、彈跳豬最常去），帶娃娃出門也可以選；在市集各說一句（XM_LINE，使用者還沒看過）
   - 月曆 12/11 畫一個小攤位「聖誕市集開市」；開市那天薯餅寄一封信（js/mail.js 的 xmas1，只在 12/11～1/1 寄）
   不懲罰、不催人：沒掛滿也沒關係，不提醒、不會少什麼；錯過不補。
   存檔：只加 S.album.street.xmas（album 的雲端規則本來就收，不用改規則）和 S.album.street.xb（手上的聖誕麵包）
     xmas = {y: 哪一年的市集, o: {位置: 吊飾}, b: {位置: 哪一隻娃娃掛的}, p: [手上還沒掛的吊飾], full: 1 掛滿過, dd: 日子, dn: 那天娃娃掛了幾顆}
   第二批：冬天小怪（1203-87，js/adv.js）、卡片攤（1203-88，js/xcard.js）做好了；平安夜小劇場還沒做。吃喝的效果見吃喝的效果企劃_1209.md。
   1203-77（12/10）：熱飲攤右邊多一間冬衣攤，賣聖誕限定的 3 件衣服帽子（js/xwear.js），市集那一段 170 → 210。
   1203-88（12/11）：冬衣攤右邊多一間卡片攤，賣聖誕卡寄給朋友或送給家裡的娃娃（js/xcard.js），市集那一段 210 → 250。 */

const XM_W = 290;   // 市集那一段多長（街原本 430）。1203-77 多一間冬衣攤，170 → 210；1203-88 多一間卡片攤，210 → 250；1203-101 最後面多一個拍照區（js/xphoto.js），250 → 290
const XM_SLOTS = 24;
const XM_DOLL_DAY = 4;   // 娃娃一天最多幫忙掛幾顆（12/22：2 → 4）
const XM_DOLL_P = .85;    // 娃娃走到大樹時，幫忙掛一顆的機率（12/22：.65 → .85）
const XM_DOLL_GO = .35;   // 市集開著時，娃娃自己出門直接去大樹的機率（12/22 加的）
const XM_ORN = [
  {id: 'star', name: '星星'}, {id: 'bell', name: '鈴鐺'}, {id: 'ball', name: '彩球'},
  {id: 'cane', name: '拐杖糖'}, {id: 'sock', name: '小襪子'}, {id: 'flake', name: '雪花'},
];
const XM_ORN_N = Object.fromEntries(XM_ORN.map(o => [o.id, o.name]));
const XM_ORN_P = 1;   // 吊飾一顆幾枚幣
// 娃娃在市集說的話（企劃第五節的初稿，使用者還沒看過；要改直接換這裡）
const XM_LINE = {
  sloth: '燈好多好漂亮喔，我要慢慢看。', egg: '站著逛好累。樹下可以躺嗎。', dog: '汪！薑餅人在看我！',
  moodeng: '全部都想吃！！全部！！', nyanko: '哼，這顆星星掛歪了。', dino: '嘿嘿，襪子我先掛好了。',
  snoopy: '這棵樹可以寫一整章。', piggy: '吊飾一枚，很划算。', platy: '熱可可，我可以喝兩杯嗎？',
};
const XM_DOLL_ORN = {dino: 'sock'};   // 龍龍自己來掛，一定掛襪子
const XM_HOT = [
  {id: 'xcocoa', name: '熱可可', p: 1, say: ['捧著熱可可，呼呼吹了好久', '喝了一口，嘴邊一圈咖啡色'], me: '你喝了一杯熱可可，手暖暖的', did: '喝了一杯熱可可'},
  {id: 'xmallow', name: '烤棉花糖', p: 1, say: ['棉花糖烤得焦焦的，一口吃掉', '棉花糖黏在嘴邊，拉得好長'], me: '你吃了一串烤棉花糖，甜甜的', did: '吃了一串烤棉花糖'},
  // 1203-130：熱飲攤多兩杯、薑餅攤多兩樣當場吃的（at：哪一攤；dr：是喝的）。吃飽飽的效果在 js/food.js 的 FED_FX
  {id: 'xapple', name: '熱蘋果汁', p: 1, dr: 1, c: '#d9893f', say: ['蘋果的香味飄得好遠', '喝完還捧著杯子取暖'], me: '你喝了一杯熱蘋果汁，肚子暖暖的', did: '喝了一杯熱蘋果汁'},
  {id: 'xgtea', name: '黑糖薑茶', p: 1, dr: 1, c: '#7a4a2a', say: ['辣辣的，吐了一下舌頭', '喝完臉紅紅的'], me: '你喝了一杯黑糖薑茶，手腳都熱起來了', did: '喝了一杯黑糖薑茶'},
  {id: 'gstar', at: 'xgin', name: '糖霜星星餅乾', p: 1, say: ['先把上面的糖霜舔掉', '捨不得咬星星的角'], me: '你吃了一片星星餅乾，糖霜沾到手指', did: '吃了一片星星餅乾'},
  {id: 'ghouse', at: 'xgin', name: '薑餅屋的屋頂', p: 2, say: ['一口咬掉煙囪', '先把屋頂上的糖果拔下來吃'], me: '你吃了一塊薑餅屋的屋頂，硬硬脆脆的', did: '吃了一塊薑餅屋的屋頂'},
];
const xmAt = o => o.at || 'xhot';
// 熱飲攤、薑餅攤上當場吃喝的東西的圖
const XM_GSTAR_IC = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.6l2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 16.4l-5.4 2.9 1.1-6.1L3.2 9l6.1-.8z" fill="#d9944a" stroke="#a86a32" stroke-width="1.1" stroke-linejoin="round"/><path d="M12 5.6l1.8 3.7 4 .5-3 2.8.7 4L12 14.7l-3.5 1.9.7-4-3-2.8 4-.5z" fill="none" stroke="#fff" stroke-width="1" stroke-linejoin="round"/></svg>';
const XM_GHOUSE_IC = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12L12 4.5 20 12v8.5H4z" fill="#d9944a" stroke="#a86a32" stroke-width="1.1" stroke-linejoin="round"/><path d="M2.6 12.6L12 4l9.4 8.6" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><rect x="10" y="14.5" width="4" height="6" rx="1.6" fill="#7a4a2a"/><circle cx="7.4" cy="15" r="1.2" fill="#f0505a"/><circle cx="16.6" cy="15" r="1.2" fill="#7fc28a"/><rect x="15.4" y="5" width="2.4" height="4" fill="#a86a32"/></svg>';
const xmHotIc = o => o.id === 'xmallow' ? XM_MALLOW_IC : o.id === 'gstar' ? XM_GSTAR_IC : o.id === 'ghouse' ? XM_GHOUSE_IC : stwCupIc(o.c || '#8a5a45');
const xmHotLi = (o, buy) => `<li>${xmHotIc(o)}<b>${o.name}</b>${buy(o.id, o.p, (o.dr || o.id === 'xcocoa' ? '點一杯' : o.id === 'xmallow' ? '點一串' : '買一份') + o.name)}</li>`;
const XM_LATTE = {id: 'ginger', name: '薑餅拿鐵', p: 2, c: '#b9773f'};
const XM_XB_P = 1, XM_XB_MAX = 9;   // 聖誕麵包：1 枚，手上最多 9 個（跟小餐包一樣）
const XM_GIN_P = 1;
const XW_ROOF = '#c95f86';   // 冬衣攤的屋頂（1203-77）

/* ---------- 日子 ---------- */
// 現在是哪一年的市集（12 月那一年）；沒開市回 null。1/2 早上 7 點前還算前一年的（收攤前）
function xmYear(t = todayStr(), h = new Date().getHours()){
  const md = t.slice(5), y = +t.slice(0, 4);
  if (md >= '12-11') return y;
  if (md === '01-01' || (md === '01-02' && h < WAKE_AT)) return y - 1;
  return null;
}
const xmOn = () => xmYear() !== null;
// 燈串亮不亮：天黑才亮。23 點關店以後熄，平安夜、跨年那晚留到半夜；早上還沒開店（7 點前）也不亮
function xmLit(c){
  if (!c || !c.dark) return false;
  const h = new Date().getHours(), md = todayStr().slice(5);
  if (nyeLate()) return true;   // 跨年：倒數完再亮半小時，娃娃也還沒睡
  if (h >= 23) return md === '12-24' || md === '12-31';
  return h >= WAKE_AT;
}
// 平安夜晚上：跟家裡的小松樹同一個條件（js/cal.js 的 calEveSync）
const xmBlink = () => typeof calIs === 'function' && calIs('eve') && typeof isNight === 'function' && isNight() && !REDUCE;
// 看過平安夜小劇場（js/xskit.js 的 xm-eve）以後：12/24、12/25 晚上大聖誕樹的燈一直亮著（23 點以後也亮）
const xmEveLit = c => !!(c && c.dark) && ['12-24', '12-25'].includes(todayStr().slice(5)) && typeof skitData === 'function' && skitData().done.includes('xm-eve');

/* ---------- 市集那一段的店 ---------- */
Object.assign(STW_SHOPS, {
  xorn: {name: '吊飾攤', cx: 455, w: 32, xm: 1},
  xtree: {name: '聖誕市集', lab: '大聖誕樹', cx: 498, w: 40, xm: 1},
  xgin: {name: '薑餅攤', cx: 541, w: 32, xm: 1},
  xhot: {name: '熱飲攤', cx: 580, w: 32, xm: 1},
  xwear: {name: '冬衣攤', cx: 620, w: 32, xm: 1},   // 1203-77：聖誕限定的衣服帽子（js/xwear.js）
  xcard: {name: '卡片攤', cx: 660, w: 32, xm: 1},   // 1203-88：聖誕卡（js/xcard.js）
  xphoto: {name: '拍照區', cx: 698, w: 34, xm: 1},   // 1203-101：聖誕拍照區（js/xphoto.js），不是攤位、沒有店員
});
const XM_KEYS = ['xorn', 'xtree', 'xgin', 'xhot', 'xwear', 'xcard', 'xphoto'], XM_STALLS = ['xorn', 'xgin', 'xhot', 'xwear', 'xcard'];
Object.assign(STW_JOB_NM, {xorn: '吊飾攤', xgin: '薑餅攤', xhot: '熱飲攤', xwear: '冬衣攤', xcard: '卡片攤'});
Object.assign(STW_MENU_T, {xorn: '吊飾', xgin: '薑餅人', xhot: '熱飲', xwear: '冬天的衣服', xcard: '聖誕卡片'});
const XC_ROOF = '#d9a23a';   // 卡片攤的屋頂（1203-88）
Object.assign(STW_HI, {xorn: ['歡迎光臨，吊飾一枚一個', '挑一個，掛到大樹上吧'], xgin: ['薑餅人剛烤好的', '歡迎光臨，帶一個出門吧'], xhot: ['外面冷，喝一杯熱的吧', '歡迎光臨，棉花糖現烤的'], xwear: ['歡迎光臨，冬天的衣服在這裡', '試試看，穿起來暖暖的']});
const xmIs = s => !!(STW_SHOPS[s] && STW_SHOPS[s].xm);

// 開市、收攤：把市集的店接上街（店的順序、自己出門會去的、店員的位置、咖啡店的菜單、龍龍和彈跳豬最喜歡的地方）
let xmState = null;
function xmSync(){
  const on = xmOn();
  if (on === xmState) return false;
  const first = xmState === null;
  xmState = on;
  const put = (arr, keys) => keys.forEach(k => { const i = arr.indexOf(k); if (on && i < 0) arr.push(k); if (!on && i >= 0) arr.splice(i, 1); });
  put(STW_ORDER, XM_KEYS); put(STW_AUTO, ['xtree']); put(STW_JOBS, XM_STALLS);
  STW_W = on ? 430 + XM_W : 430;
  const li = STW_DRINKS.findIndex(x => x.id === XM_LATTE.id);
  if (on){ STW_FAV.dino = 'xtree'; STW_FAV.moodeng = 'xtree'; if (li < 0) STW_DRINKS.push(XM_LATTE); }
  else {
    delete STW_FAV.dino; delete STW_FAV.moodeng; if (li >= 0) STW_DRINKS.splice(li, 1);
    // 收攤：還在市集的娃娃回家；人在攤位裡就回到街上
    if (!VISIT) Object.keys(stwOut()).forEach(d => { const o = stwOut()[d]; if (o && xmIs(o.s)) stwBack(d); });
    if (xmIs(stwIn)) stwLeave();
  }
  if (!first && stwOpenNow()) stwPaint();
  return true;
}

/* ---------- 存檔 ---------- */
function xmData(){
  const st = stwData(); let x = st.xmas;
  if (!x || typeof x !== 'object' || Array.isArray(x)) x = st.xmas = {};
  const y = xmYear();
  if (!Number.isInteger(x.y)) x.y = y || 0;
  if (y && x.y !== y){ x.y = y; x.o = {}; x.b = {}; x.full = 0; x.dd = ''; x.dn = 0; }   // 每年重新掛（手上的吊飾留著）
  const obj = v => v && typeof v === 'object' && !Array.isArray(v);
  if (!obj(x.o)) x.o = {};
  if (!obj(x.b)) x.b = {};
  Object.keys(x.o).forEach(k => { if (!(+k >= 0 && +k < XM_SLOTS && String(+k) === k) || !XM_ORN_N[x.o[k]]) delete x.o[k]; });
  Object.keys(x.b).forEach(k => { if (!x.o[k] || !DOLL_NAME[x.b[k]]) delete x.b[k]; });
  if (!Array.isArray(x.p)) x.p = [];
  x.p = x.p.filter(k => XM_ORN_N[k]).slice(0, XM_SLOTS);
  if (!Number.isInteger(x.dn) || x.dn < 0) x.dn = 0;
  if (typeof x.dd !== 'string') x.dd = '';
  x.full = x.full ? 1 : 0;
  return x;
}
const xmHung = x => Object.keys(x.o).length;
const xmFree = x => Array.from({length: XM_SLOTS}, (_, i) => i).filter(i => !x.o[i]);
// 兩台裝置合在一起（js/account.js 的 mergeSave 會叫；st 是雲端那份的 street，g 是這台的）：同一年的樹，兩邊掛的都留（同一格衝突留雲端的）；
// 手上的吊飾留比較多的那一份；娃娃那天掛了幾顆取大的。不同年的留比較新的那一年
function xmMerge(st, g){
  const gx = g && g.xmas; if (!gx || typeof gx !== 'object' || Array.isArray(gx)) return;
  const mx = st.xmas && typeof st.xmas === 'object' && !Array.isArray(st.xmas) ? st.xmas : null;
  if (!mx || !(mx.y >= gx.y)){ st.xmas = JSON.parse(JSON.stringify(gx)); return; }
  if (mx.y !== gx.y) return;
  mx.o = mx.o && typeof mx.o === 'object' ? mx.o : {}; mx.b = mx.b && typeof mx.b === 'object' ? mx.b : {};
  Object.entries(gx.o || {}).forEach(([k, v]) => { if (!mx.o[k]){ mx.o[k] = v; if (gx.b && gx.b[k]) mx.b[k] = gx.b[k]; } });
  if (Array.isArray(gx.p) && !(Array.isArray(mx.p) && mx.p.length >= gx.p.length)) mx.p = gx.p.slice();
  if (gx.full) mx.full = 1;
  if (gx.dd && (gx.dd > (mx.dd || '') || (gx.dd === mx.dd && (gx.dn || 0) > (mx.dn || 0)))){ mx.dd = gx.dd; mx.dn = gx.dn || 0; }
}
// 掛一顆：回 2 = 這一顆掛滿了
function xmHang(i, k, by){
  const x = xmData(); if (x.o[i] || !XM_ORN_N[k] || !(i >= 0 && i < XM_SLOTS)) return 0;
  x.o[i] = k; if (by) x.b[i] = by;
  let r = 1;
  if (xmHung(x) >= XM_SLOTS && !x.full){ x.full = 1; r = 2; }
  save();
  return r;
}
// 娃娃自己來逛：常常幫忙掛一顆（不扣幣），全部的娃娃加起來一天最多 XM_DOLL_DAY 顆
function xmDollHang(d){
  const x = xmData(), t = todayStr();
  if (x.dd !== t){ x.dd = t; x.dn = 0; }
  const free = xmFree(x);
  if (x.dn >= XM_DOLL_DAY || !free.length || Math.random() > XM_DOLL_P) return false;
  const k = XM_DOLL_ORN[d] || XM_ORN[Math.floor(Math.random() * XM_ORN.length)].id;
  x.dn++;
  xmHang(free[Math.floor(Math.random() * free.length)], k, d);
  const o = stwOut()[d]; if (o) o.xh = 1;
  save();
  if (typeof nsPaint === 'function') nsPaint();
  return true;
}
{ const prev = stwTake; stwTake = function(d, s, w){
    if (xmIs(s) && !xmState) return false;
    const r = prev.apply(this, arguments);
    if (r && s === 'xtree' && !w) try { xmDollHang(d); } catch (e) { console.info('[xmas] 娃娃掛吊飾這次跳過', e); }
    return r;
  }; }
// 市集開著的時候，娃娃自己出門有 XM_DOLL_GO 的機率直接去大樹（12/22 使用者：娃娃掛的頻率高一點）。
// 跟夜市的「三成去夜市」同一個寫法（js/stw2.js），出門的排程不動；剩下的照原本的抽法
{ const prev = stwGoOut; stwGoOut = function(d, s){ if (!s && xmState && Math.random() < XM_DOLL_GO) s = 'xtree'; return prev.call(this, d, s); }; }

/* ---------- 吊飾、大聖誕樹的畫法 ---------- */
const xmStarD = (x, y, R) => { let d = ''; for (let i = 0; i < 10; i++){ const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? R * .45 : R; d += (i ? 'L' : 'M') + (x + Math.cos(a) * r).toFixed(2) + ' ' + (y + Math.sin(a) * r).toFixed(2); } return d + 'z'; };
function xmOrn(k, x, y, r){
  const f = v => +v.toFixed(2), w = f(r * .2);
  if (k === 'star') return `<path d="${xmStarD(x, y, r * 1.25)}" fill="#ffd75e" stroke="#d99a00" stroke-width="${w}" stroke-linejoin="round"/>`;
  if (k === 'bell') return `<path d="M${f(x - r * .9)} ${f(y + r * .7)}Q${f(x - r * .8)} ${f(y - r * 1.1)} ${f(x)} ${f(y - r * 1.1)}Q${f(x + r * .8)} ${f(y - r * 1.1)} ${f(x + r * .9)} ${f(y + r * .7)}z" fill="#ffd75e" stroke="#d99a00" stroke-width="${w}" stroke-linejoin="round"/><circle cx="${f(x)}" cy="${f(y + r * .85)}" r="${f(r * .3)}" fill="#d99a00"/><path d="M${f(x - r * .35)} ${f(y - r * 1.3)}h${f(r * .7)}" stroke="#e8564a" stroke-width="${f(r * .35)}" stroke-linecap="round"/>`;
  if (k === 'cane'){ const d = `M${f(x + r * .35)} ${f(y + r * 1.2)}V${f(y - r * .45)}a${f(r * .5)} ${f(r * .5)} 0 0 0 ${f(-r)} 0`; return `<path d="${d}" fill="none" stroke="#fff" stroke-width="${f(r * .55)}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#e8564a" stroke-width="${f(r * .55)}" stroke-dasharray="${f(r * .35)} ${f(r * .35)}"/>`; }
  if (k === 'sock') return `<path d="M${f(x - r * .55)} ${f(y - r * 1)}h${f(r * .8)}v${f(r * 1.1)}q0 ${f(r * .2)} ${f(r * .25)} ${f(r * .25)}h${f(r * .3)}q${f(r * .35)} 0 ${f(r * .35)} ${f(r * .4)}t${f(-r * .35)} ${f(r * .4)}h${f(-r * .8)}q${f(-r * .5)} 0 ${f(-r * .5)} ${f(-r * .5)}z" fill="#e8564a" stroke="#b83a33" stroke-width="${w}" stroke-linejoin="round"/><rect x="${f(x - r * .65)}" y="${f(y - r * 1.2)}" width="${f(r)}" height="${f(r * .5)}" rx="${f(r * .2)}" fill="#fff" stroke="#d8c3a8" stroke-width="${f(r * .12)}"/>`;
  if (k === 'flake') return `<g stroke="#8fc6e6" stroke-width="${f(r * .3)}" stroke-linecap="round"><path d="M${f(x)} ${f(y - r * 1.1)}v${f(r * 2.2)}M${f(x - r * .95)} ${f(y - r * .55)}l${f(r * 1.9)} ${f(r * 1.1)}M${f(x - r * .95)} ${f(y + r * .55)}l${f(r * 1.9)} ${f(-r * 1.1)}"/></g><circle cx="${f(x)}" cy="${f(y)}" r="${f(r * .3)}" fill="#fff"/>`;
  // ball：彩球
  return `<path d="M${f(x)} ${f(y - r * 1.25)}v${f(r * .35)}" stroke="#c9a227" stroke-width="${f(r * .3)}"/><circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="#ff6b7a" stroke="#c9302c" stroke-width="${w}"/><path d="M${f(x - r)} ${f(y)}q${f(r)} ${f(r * .5)} ${f(r * 2)} 0" fill="none" stroke="#ffd75e" stroke-width="${f(r * .25)}"/><circle cx="${f(x - r * .35)}" cy="${f(y - r * .4)}" r="${f(r * .25)}" fill="#fff" opacity=".75"/>`;
}
const xmOrnIc = k => `<svg viewBox="0 0 24 24" aria-hidden="true">${xmOrn(k, 12, 12.5, 6.6)}</svg>`;
// 樹上 24 個位置：u 是左右（樹在那個高度的半寬的幾成）、v 是上下（0 樹頂、1 樹腳），一排一排由上往下
const XM_SLOT_UV = [[.21, [-.1, .1]], [.33, [-.26, 0, .26]], [.5, [-.36, -.12, .12, .36]], [.63, [-.33, -.11, .11, .33]], [.77, [-.56, -.28, 0, .28, .56]], [.94, [-.65, -.39, -.13, .13, .39, .65]]]
  .flatMap(([v, us]) => us.map((u, j) => [u, v + (j % 2 ? .012 : -.012)]));
// 樹的四層：[從哪裡開始, 到哪裡, 下緣半寬]
const XM_TIER = [[0, .34, .42], [.2, .56, .62], [.42, .78, .82], [.64, 1, 1]];
// 一棵樹（cx 中間、top 樹頂、base 樹腳、hw 最下面的半寬）：回傳 svg 和每個位置的座標
// 樹的一層（1203-73）：尖頂、兩側內凹往外撇、底下一排往下垂的圓瓣（兩端微微翹起）。pts 是圓瓣之間的點
function xmTierD(cx, ty, by, hw, n, lr){
  const f = v => +v.toFixed(2), pts = [];
  for (let j = 0; j <= n; j++){ const t = j / n, e = Math.abs(t - .5) * 2; pts.push([cx + hw - 2 * hw * t, by - lr * .4 - e * e * lr * 1.3 + (j % 2 ? lr * .2 : 0)]); }
  let d = `M${f(cx)} ${f(ty)}Q${f(cx + hw * .3)} ${f(ty + (by - ty) * .72)} ${f(pts[0][0])} ${f(pts[0][1])}`;
  for (let j = 1; j <= n; j++){ const [x0] = pts[j - 1], [x1, y1] = pts[j], r = Math.abs(x1 - x0) / 2 * 1.02; d += `A${f(r)} ${f(r * 1.05)} 0 0 1 ${f(x1)} ${f(y1)}`; }
  return {d: d + `Q${f(cx - hw * .3)} ${f(ty + (by - ty) * .72)} ${f(cx)} ${f(ty)}z`, pts};
}
// 一層畫出來：底下錯開一點的深綠、本體、圓瓣上淡淡的白色亮光（隔一瓣一條）
function xmTierSVG(cx, ty, by, hw, n, lr, col, dark, snow){
  const f = v => +v.toFixed(2), t = xmTierD(cx, ty, by, hw, n, lr);
  let s = `<path d="${t.d}" fill="${dark}" transform="translate(0 ${f(lr * .35)})"/><path d="${t.d}" fill="${col}"/>`;
  if (snow){   // 1203-96 市集下雪：每一層兩邊斜斜的上緣積一條雪（上面那一層蓋住的地方自然看不到），燈和吊飾畫在後面，不會被蓋到
    const q = (u, sg) => { const ex = sg > 0 ? t.pts[0] : t.pts[n], k = cx + sg * hw * .3, ky = ty + (by - ty) * .72; return [(1 - u) ** 2 * cx + 2 * (1 - u) * u * k + u * u * ex[0], (1 - u) ** 2 * ty + 2 * (1 - u) * u * ky + u * u * ex[1]]; };
    const th = lr * .62, N = 9, us = Array.from({length: N + 1}, (_, i) => i / N * .8);
    const side = sg => { const top = us.map(u => q(u, sg)), bot = us.map((u, i) => { const [x, y] = q(u, sg); return [x, y + th * (1 - u * .5) * (1 + (i % 2 ? .45 : -.1))]; }).reverse();
      return 'M' + [[cx, ty - lr * .15], ...top, ...bot].map(([x, y]) => f(x) + ' ' + f(y)).join('L') + 'z'; };
    s += ydSh(`<path d="${side(1)}${side(-1)}"/>`, snow, lr * .22, .14);
  }
  for (let j = 1; j <= n; j += 2){ const [x0, y0] = t.pts[j - 1], [x1, y1] = t.pts[j], w = Math.abs(x1 - x0) * .22, mx = (x0 + x1) / 2, my = (y0 + y1) / 2 + Math.abs(x1 - x0) * .42;
    s += `<path d="M${f(mx - w)} ${f(my - w * .35)}q${f(w)} ${f(w * .55)} ${f(w * 2)} 0" fill="none" stroke="#fff" stroke-width="${f(lr * .28)}" stroke-linecap="round" opacity=".3"/>`; }
  return s;
}
function xmTree(c, cx, top, base, hw, x, opt = {}){
  const h = base - top, lit = opt.lit, r = opt.r || hw * .075;
    // 1203-73 重畫（使用者 12/10）：四層往下垂的波浪層、每層底下一條深綠，由下往上畫（上面那層蓋在下面那層前面）；花盆拿掉，換成咖啡色樹幹
  const lr = h * .035, dark = c.dk('#2c6e1e');
  const trunk = `<rect x="${(cx - hw * .1).toFixed(2)}" y="${(base - h * .06).toFixed(2)}" width="${(hw * .2).toFixed(2)}" height="${(h * .13).toFixed(2)}" rx="${(hw * .02).toFixed(2)}" fill="${c.dk('#7a5038')}"/>`;
  const tiers = XM_TIER.map(([a, b, bw], i) => xmTierSVG(cx, top + h * a, top + h * b, hw * bw, 4 + i, lr, c.dk(i % 2 ? '#46a833' : '#3d9a2a'), dark, opt.snow ? xmSnowC(c) : '')).reverse().join('');
  // 燈串：三條斜斜的，每條上面一排小燈泡
  const cols = ['#ff5a5a', '#ffd75e', '#8fc6ff', '#ff8fbf', '#9be07a'];
  let lights = '';
  [[.3, .4], [.52, .62], [.74, .86]].forEach(([v0, v1], li) => {
    const y0 = top + h * v0, y1 = top + h * v1, w0 = hw * xmHalf(v0) * .9, w1 = hw * xmHalf(v1) * .9;
    lights += `<path d="M${cx - w0} ${y0}Q${cx} ${(y0 + y1) / 2 + h * .06} ${cx + w1} ${y1}" fill="none" stroke="${c.dk('#3f6b45')}" stroke-width="${hw * .012}"/>`;
    for (let j = 1; j < 8; j++){
      const t = j / 8, px = (1 - t) ** 2 * (cx - w0) + 2 * (1 - t) * t * cx + t * t * (cx + w1), py = (1 - t) ** 2 * y0 + 2 * (1 - t) * t * ((y0 + y1) / 2 + h * .06) + t * t * y1, col = cols[(j + li) % cols.length];
      lights += (lit ? `<circle cx="${px.toFixed(2)}" cy="${py.toFixed(2)}" r="${(r * .85).toFixed(2)}" fill="${col}" opacity=".35"/>` : '') + `<circle cx="${px.toFixed(2)}" cy="${py.toFixed(2)}" r="${(r * .38).toFixed(2)}" fill="${lit ? col : c.dk(ydMix(col, '#ffffff', .25))}"/>`;
    }
  });
  const pos = XM_SLOT_UV.map(([u, v]) => [cx + u * hw, top + h * v]);
  const orn = Object.entries(x ? x.o : {}).map(([i, k]) => pos[i] ? xmOrn(k, pos[i][0], pos[i][1], r) : '').join('');
  const full = x && x.full && xmHung(x) >= XM_SLOTS, sr = hw * .13;
  const star = (full ? `<circle cx="${cx}" cy="${top}" r="${sr * 2.4}" fill="#ffd75e" opacity=".3"/><circle cx="${cx}" cy="${top}" r="${sr * 1.5}" fill="#fff3b0" opacity=".45"/>` : '')
    + `<path d="${xmStarD(cx, top, sr)}" fill="${full ? '#ffd75e' : c.dk('#f3ead2')}" stroke="${full ? '#d99a00' : c.dk('#c9b48a')}" stroke-width="${sr * .14}" stroke-linejoin="round"/>`;
  return {svg: `<g class="xm-tree">${trunk}${tiers}<g class="xm-lights${opt.blink ? ' blink' : ''}">${lights}</g>${orn}${star}</g>`, pos, r};
}
// 樹在某個高度（0～1）的半寬（樹最下面是 1）
function xmHalf(v){ return XM_TIER.reduce((m, [a, b, bw]) => (v >= a && v <= b ? Math.max(m, bw * (v - a) / (b - a)) : m), 0); }

/* ---------- 街上：變裝和市集那一段 ---------- */
// 一串小燈泡（x0,y0 到 x1,y1，中間垂下 sag）
function xmGarland(x0, y0, x1, y1, sag, n, c, lit){
  const cols = ['#ff5a5a', '#ffd75e', '#6cc36a', '#8fc6ff', '#ff8fbf'], my = (y0 + y1) / 2 + sag, mx = (x0 + x1) / 2;
  let s = `<path d="M${x0} ${y0}Q${mx} ${my + sag} ${x1} ${y1}" fill="none" stroke="${c.dk('#3f6b45')}" stroke-width=".4"/>`;
  for (let i = 1; i < n; i++){
    const t = i / n, x = (1 - t) ** 2 * x0 + 2 * (1 - t) * t * mx + t * t * x1, y = (1 - t) ** 2 * y0 + 2 * (1 - t) * t * (my + sag) + t * t * y1, col = cols[i % cols.length];
    s += (lit ? `<circle cx="${x.toFixed(2)}" cy="${(y + .9).toFixed(2)}" r="1.9" fill="${col}" opacity=".32"/>` : '') + `<ellipse class="xm-b" cx="${x.toFixed(2)}" cy="${(y + .9).toFixed(2)}" rx=".75" ry=".95" fill="${lit ? col : c.dk(col)}"/>`;
  }
  return s;
}
const xmWreath = (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${c.dk('#3f8f3c')}" stroke-width="${r * .55}"/>`
  + [[-.6, -.6], [.7, -.4], [.2, .8], [-.8, .3]].map(([a, b]) => `<circle cx="${(x + a * r).toFixed(2)}" cy="${(y + b * r).toFixed(2)}" r="${(r * .17).toFixed(2)}" fill="${c.dk('#e8564a')}"/>`).join('')
  + `<path d="M${x} ${y + r * .9}l${-r * .7} ${-r * .45}v${r * .9}zM${x} ${y + r * .9}l${r * .7} ${-r * .45}v${r * .9}z" fill="${c.dk('#e8564a')}"/><path d="M${x} ${y + r * .9}l${-r * .35} ${r * .9}M${x} ${y + r * .9}l${r * .35} ${r * .9}" stroke="${c.dk('#e8564a')}" stroke-width="${r * .22}" stroke-linecap="round"/>`;
const xmBow = (x, y, c) => `<path d="M${x} ${y}l-2.2-1.4v2.8zM${x} ${y}l2.2-1.4v2.8z" fill="${c.dk('#e8564a')}"/><path d="M${x} ${y}l-1 3.2M${x} ${y}l1 3.2" stroke="${c.dk('#e8564a')}" stroke-width=".7" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r=".6" fill="${c.dk('#b83a33')}"/>`;
// 四間店的變裝：屋簷的燈串、門上的花圈、路燈的緞帶（位置照 js/street.js 的店的畫法）
function xmDeco(c){
  const lit = xmLit(c), S0 = STW_SHOPS;
  const cf = S0.cafe.cx, bk = S0.bakery.cx, hm = S0.ham.cx, sn = S0.station.cx;
  return `<g class="xm-deco${xmBlink() ? ' blink' : ''}">`
    + xmGarland(cf - 30, 36.6, cf + 30, 36.6, 1.6, 12, c, lit) + xmGarland(bk - 31, 38.6, bk + 31, 38.6, 1.4, 12, c, lit)
    + xmGarland(hm - 30, 37.6, hm + 30, 37.6, 1.6, 12, c, lit) + xmGarland(sn + 10, 38.6, sn + 50, 38.6, 1.2, 8, c, lit) + xmGarland(sn - 50, 42.6, sn + 18, 42.6, 1.8, 13, c, lit)
    + xmWreath(cf + 14, 61, 3, c) + xmWreath(bk + 14.5, 63, 2.9, c) + xmWreath(hm + 14, 62, 3, c) + xmWreath(sn + 37.5, 62.6, 2.6, c)
    + [104, 196, 290, 420].map(x => xmBow(x, 64, c)).join('') + '</g>';
}
// 小木屋攤位：roof 屋頂顏色、kind 招牌上畫什麼
function xmHut(cx, roof, kind, c, lit){
  const L = cx - 14, wood = c.dk('#c98f56'), dk = c.dk('#9a6431');
  const xw = kind === 'xwear' && typeof xwHut === 'function' ? xwHut(cx, L, c) : kind === 'xcard' && typeof xcHut === 'function' ? xcHut(cx, L, c) : null;
  const sign = xw ? xw.sign : kind === 'xorn' ? xmOrn('ball', cx, 44.6, 2) : kind === 'xgin' ? xmGinger(cx, 44.6, .55, c) : stwCup(cx, 45.6, .9, c.dk('#8a5a45'), c);
  const goods = xw ? xw.goods : kind === 'xorn' ? ['star', 'ball', 'sock', 'bell'].map((k, i) => `<path d="M${L + 7 + i * 5} 58.6v2" stroke="${dk}" stroke-width=".3"/>` + xmOrn(k, L + 7 + i * 5, 62.4, 1.2)).join('')
    : kind === 'xgin' ? [0, 1, 2].map(i => xmGinger(L + 9 + i * 5.4, 65.4, .5, c)).join('')
    : `<rect x="${L + 6}" y="63" width="6" height="5" rx="1.6" fill="${c.dk('#5a6a8a')}"/><path d="M${L + 7.5} 62c-.6-1.4.6-2 0-3.4M${L + 10} 62c-.6-1.4.6-2 0-3.4" stroke="${c.dk(c.paper)}" stroke-width=".5" fill="none" opacity=".8"/>` + stwCup(L + 17, 66.6, .55, c.dk('#f6a6c1'), c) + stwCup(L + 21.5, 66.6, .55, c.dk('#8fc6ff'), c);
  return stwR(L, 52, 28, 30, 1.5, wood)
    + [56, 61, 66, 71, 76].map(y => `<path d="M${L + .6} ${y}h26.8" stroke="${dk}" stroke-width=".35" opacity=".55"/>`).join('')
    + `<rect x="${L + 3}" y="57" width="22" height="12.4" rx="1" fill="${c.glass}"/>` + (lit ? `<rect x="${L + 3}" y="57" width="22" height="12.4" rx="1" fill="${c.sun}" opacity=".22"/>` : '') + goods
    + stwR(L - 1, 69, 30, 2.6, 1, c.dk('#e0a85a'))
    + stwP(`M${L - 3} 54L${cx} 39.5L${L + 31} 54z`, c.dk(roof)) + Array.from({length: 8}, (_, i) => `<circle cx="${(L - 1.5 + i * 4.3).toFixed(2)}" cy="54.2" r="1.1" fill="${c.dk(c.paper)}"/>`).join('')
    + stwO(cx, 45, 3.6, c.dk(c.paper), .6) + sign
    + xmGarland(L - 2, 54.6, L + 30, 54.6, 1.2, 7, c, lit);
}
// 薑餅人（小的，給招牌和攤位用）
const xmGinger = (x, y, k, c) => `<g transform="translate(${x} ${y}) scale(${k})"><circle cy="-5.6" r="2.500" fill="${c.dk('#c9853f')}"/><path d="M-1.8-3.4h3.6l3.2 1.1a.9.9 0 0 1-.4 1.8L2-.9v2.300l2 3.400a.9.9 0 0 1-1.500 1L0 2.700l-2.500 4.100a.9.9 0 0 1-1.500-1l2-3.400V-.9l-2.400.400a.9.9 0 0 1-.4-1.800z" fill="${c.dk('#c9853f')}"/><circle cx="-.8" cy="-5.9" r=".35" fill="#fff"/><circle cx=".8" cy="-5.9" r=".35" fill="#fff"/><path d="M-1-4.8q1 .7 2 0" stroke="#fff" stroke-width=".35" fill="none"/><circle cx="0" cy="-1.8" r=".4" fill="#e8564a"/><circle cx="0" cy="-.2" r=".4" fill="#6cc36a"/></g>`;
// 市集那一段（x 430～600）：後面的山、地上的格子、三個攤位、大聖誕樹
function xmBack(c){
  return ydSh(`<path d="M428 64c24-10 50-12 76-5 28-9 58-9 98-2 16-3 28-3 40 0 16-3 28-3 40 0v39H428z"/>`, ydMix(c.hill2, c.sky, .45), 1, .12)
    + ydSh(`<path d="M428 72c30-8 64-8 92-1 28-6 56-6 82 0 14-3 26-3 40 0 14-3 26-3 40 0v28H428z"/>`, ydMix(c.hill, c.sky, .4), 1, .12)
    + stwBldg(560, 20, 42, '#6a5aa0', c, 19);
}
function xmFront(c){
  const lit = xmLit(c), x = xmData();
  const ticks = Array.from({length: Math.ceil(XM_W / 10)}, (_, i) => `<path d="M${430 + i * 10 + 5} 82v4.4" stroke="${ydMix(c.walk, c.ink, .15)}" stroke-width=".5"/>`).join('')
    + Array.from({length: Math.ceil(XM_W / 20)}, (_, i) => `<rect x="${444 + i * 20}" y="93.4" width="9" height="1.2" rx=".6" fill="${c.paper}" opacity="${c.dark ? .3 : .55}"/>`).join('');
  const T = STW_SHOPS.xtree.cx, tree = xmTree(c, T, 22.5, 77, 21, x, {lit: lit || xmEveLit(c), blink: xmBlink(), r: 1.35});
  return `<g class="xm-mkt">${ticks}`
    + xmHut(STW_SHOPS.xorn.cx, '#e8564a', 'xorn', c, lit) + xmHut(STW_SHOPS.xgin.cx, '#4fa35a', 'xgin', c, lit) + xmHut(STW_SHOPS.xhot.cx, '#5b7fc4', 'xhot', c, lit) + xmHut(STW_SHOPS.xwear.cx, XW_ROOF, 'xwear', c, lit) + xmHut(STW_SHOPS.xcard.cx, XC_ROOF, 'xcard', c, lit)
    + tree.svg + '</g>';
}
{ const prev = stwArt; stwArt = function(c){
    const s = prev.apply(this, arguments);
    if (!xmState) return s;
    const i = s.indexOf('>') + 1, j = s.lastIndexOf('</svg>');
    return s.slice(0, i) + xmBack(c) + s.slice(i, j) + xmDeco(c) + xmFront(c) + s.slice(j);
  }; }
// 街上：來逛市集的娃娃站在大樹前面（最多兩隻）
function xmStreetHTML(){
  if (!xmState) return '';
  return stwHere('xtree').slice(0, 2).map((d, i) => `<span class="xm-vis dfit" style="${stwPx(STW_SHOPS.xtree.cx + (i ? 11 : -11), 84.5)};width:${(13 / STW_W * 100).toFixed(2)}%;${dollKCss(d)}">${dollPic(d)}</span>`).join('');
}

/* ---------- 攤位裡、大聖誕樹前面 ---------- */
// 市集的地上、天空、遠處的燈串
function xmPlaza(c, H, wy){
  const F = H - wy;
  return `<rect width="100" height="${H}" fill="${c.sky}"/>` + (c.dark && !c.wet ? Array.from({length: 14}, (_, i) => `<circle cx="${(i * 37 + 9) % 100}" cy="${(i * 19 + 3) % Math.max(10, wy - 30)}" r=".45" fill="${c.sun}"/>`).join('') : '')
    + ydSh(`<path d="M0 ${wy - 16}c16-8 34-9 50-3 18-7 34-7 50 0V${wy}H0z"/>`, ydMix(c.dk(c.hill2), c.sky, .3), .8, .12)
    + xmSnowHill(c, wy)
    + `<rect y="${wy}" width="100" height="${F + 1}" fill="${c.dk('#e6d9c6')}"/>`
    + Array.from({length: Math.max(2, Math.floor(F / 12))}, (_, i) => `<path d="M0 ${wy + 6 + i * 12}h100" stroke="${c.dk('#cdbca4')}" stroke-width=".5"/>`).join('')
    + Array.from({length: 9}, (_, i) => `<path d="M${i * 12 + 4} ${wy}v${F + 1}" stroke="${c.dk('#cdbca4')}" stroke-width=".4" opacity=".7"/>`).join('')
    + xmSnowGround(c, wy, F);
}
/* ---------- 1203-96 市集下雪（使用者 12/11：「聖誕市集的場景可以飄一些雪花跟雪」） ----------
   只在市集的每一站（大聖誕樹、小木屋攤位）和小劇場裡的市集；街上、一般的店裡不加。
   積雪：遠處山坡上緣、石板路靠牆那一條和角落的雪堆、小木屋屋頂、大聖誕樹每一層的上緣。照紙雕：色塊＋錯開的影子，不描邊。
   飄雪：xmSnowFall 一片一個 CSS 動畫（只動 transform），後面一層在娃娃後面、前面一層少少幾片比較大；減少動態就只畫幾片不動的 */
const xmSnowC = c => (c.dark ? ydMix('#f4f8ff', c.ink, .16) : '#fbfdff');
const xmSnowB = (c, pts, th, seed) => {   // 沿著一條線（pts）往下長 th 厚、下緣一起一伏的雪
  const f = v => +v.toFixed(2), bot = pts.map(([x, y], i) => [x, y + th * (.7 + .55 * ((i * 7 + seed) % 5) / 4)]).reverse();
  return 'M' + [...pts, ...bot].map(([x, y]) => f(x) + ' ' + f(y)).join('L') + 'z';
};
function xmSnowHill(c, wy){
  const cub = (p0, p1, p2, p3, u) => (1 - u) ** 3 * p0 + 3 * (1 - u) ** 2 * u * p1 + 3 * (1 - u) * u * u * p2 + u ** 3 * p3, pts = [];
  [[0, 16, 34, 50, wy - 16, wy - 24, wy - 25, wy - 19], [50, 68, 84, 100, wy - 19, wy - 26, wy - 26, wy - 19]].forEach(([a, b, d, e, ya, yb, yd, ye], k) => {
    for (let i = k ? 1 : 0; i <= 10; i++){ const u = i / 10; pts.push([cub(a, b, d, e, u), cub(ya, yb, yd, ye, u) - .4]); } });
  return ydSh(`<path d="${xmSnowB(c, pts, 2.6, 1)}"/>`, xmSnowC(c), .6, .1);
}
function xmSnowGround(c, wy, F){
  const sn = xmSnowC(c), top = Array.from({length: 21}, (_, i) => [i * 5, wy - .3]);
  top[0][0] = -1; top[20][0] = 101;
  const mound = (x, y, w, h) => `<path d="M${x - w} ${y}q${w * .3} ${-h * 1.2} ${w} ${-h}q${w * .7} ${h * .15} ${w} ${h}z"/>`;
  const yb = wy + F - 1;
  return ydSh(`<path d="${xmSnowB(c, top, 2.2, 3)}"/>`, sn, .8, .12)
    + ydSh(mound(4, yb, 9, 4.2), sn, .9, .12) + ydSh(mound(97, yb - 2, 10, 5), sn, .9, .12)
    + [[22, .38, 4], [71, .52, 5], [43, .74, 3.4], [88, .3, 3]].map(([x, v, w]) => `<ellipse cx="${x}" cy="${(wy + F * v).toFixed(2)}" rx="${w}" ry="${(w * .28).toFixed(2)}" fill="${sn}" opacity=".85"/>`).join('');
}
// 小木屋屋頂：沿著兩邊斜的上緣一層雪，屋簷兩頭垂下一點
function xmSnowRoof(c, ry){
  const sn = xmSnowC(c), N = 12, L = [], R = [];
  for (let i = 0; i <= N; i++){ const u = i / N; L.push([50 - 45 * u, ry - 3.2 + 19 * u]); R.push([50 + 45 * u, ry - 3.2 + 19 * u]); }
  const drip = (x, y, w, h) => `<path d="M${x - w} ${y}h${w * 2}v${h - w}a${w} ${w} 0 0 1 ${-w * 2} 0z"/>`;
  return ydSh(`<path d="${xmSnowB(c, L.slice().reverse().concat(R.slice(1)), 2.3, 2)}"/>`, sn, .7, .14)
    + [[8.6, ry + 16.6, .9, 2.6], [13, ry + 14.4, .7, 1.8], [91.4, ry + 16.6, .9, 2.4], [86.6, ry + 14.2, .7, 2]].map(([x, y, w, h]) => ydSh(drip(x, y, w, h), sn, .5, .12)).join('');
}
// 飄下來的雪花。front：前景那一層（少、比較大）。dark：晚上
const XM_FLAKE = 'url("data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">${snFlake(10, 10, 8, '#ffffff')}</svg>`) + '")';
function xmSnowFall(front, dark){
  const n = REDUCE ? (front ? 2 : 9) : front ? 6 : 34, now = Date.now() / 1000, rn = (i, k) => { const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); };
  let h = '';
  for (let i = 0; i < n; i++){
    const z = front ? .75 + rn(i, 1) * .25 : rn(i, 1) * .7, px = (front ? 7 : 2.4) + z * (front ? 5 : 5), hx = front ? i % 3 === 1 : i % 6 === 2;
    const dur = (16 - z * 8 + rn(i, 2) * 3).toFixed(1), sw = (6 + rn(i, 3) * 14).toFixed(0), op = (dark ? .55 + z * .4 : .7 + z * .3).toFixed(2);
    const x = (rn(i, 4) * 100).toFixed(1), sz = (hx ? px * 1.7 : px).toFixed(1);
    if (REDUCE){ h += `<i class="xsf still${hx ? ' hx' : ''}" style="left:${x}%;top:${(8 + rn(i, 5) * 80).toFixed(1)}%;width:${sz}px;height:${sz}px;opacity:${op}"><b></b></i>`; continue; }
    const dl = -((now + rn(i, 6) * 60) % +dur);
    h += `<i class="xsf${hx ? ' hx' : ''}" style="left:${x}%;width:${sz}px;--d:${dur}s;--w:${sw}px;opacity:${op};animation-delay:${dl.toFixed(2)}s"><b style="animation-delay:${(-rn(i, 7) * 4).toFixed(2)}s;height:${sz}px"></b></i>`;
  }
  return `<div class="xm-snow${front ? ' f' : ''}${dark ? ' dk' : ' day'}" aria-hidden="true" style="--fl:${XM_FLAKE}">${h}</div>`;
}
// 攤位、大聖誕樹裡面：畫好之後把兩層雪花放進去（後面那層在背景圖後面、娃娃前面那層放最後）
{ const prev = stwInPaint; stwInPaint = function(){
    const r = prev.apply(this, arguments);
    try {
      const sc = $('#stw .stw-in .stw-scene');
      if (sc && xmState && xmIs(stwIn)){ const dk = !!stwC().dark, bg = sc.querySelector('.stw-bg');
        if (bg) bg.insertAdjacentHTML('afterend', xmSnowFall(false, dk)); sc.insertAdjacentHTML('beforeend', xmSnowFall(true, dk)); }
    } catch (e) { console.info('[xmas] snow', e); }
    return r;
  }; }
function xmScene(s, c, H, wy){
  const shut = stwShut(), lit = xmLit(c), F = H - wy, fy = f => wy + F * f, spot = l => l.map(([x, f]) => [x, fy(f)]);
  const top = xmGarland(-2, 4, 102, 4, 4, 18, c, lit);
  if (s === 'xtree'){
    const x = xmData(), base = fy(.42), ttop = 9, hw = Math.min(42, (base - ttop) * .4);
    const t = xmTree(c, 50, ttop, base, hw, x, {lit: lit || xmBlink() || xmEveLit(c), blink: xmBlink(), snow: 1});
    const hand = x.p, pick = xmPickK(x);
    const P = (px, py) => `left:${px.toFixed(2)}%;top:${(py / H * 100).toFixed(2)}%`, sz = (t.r * 3.4).toFixed(2);
    const html = t.pos.map(([px, py], i) => {
      const k = x.o[i];
      if (k) return `<button type="button" class="xm-slot on" data-xm="slot" data-i="${i}" style="${P(px, py)};width:${sz}%" aria-label="${x.b[i] ? DOLL_NAME[x.b[i]] + '掛的' : ''}${XM_ORN_N[k]}"></button>`;
      return `<button type="button" class="xm-slot${hand.length ? ' empty' : ''}" data-xm="slot" data-i="${i}" style="${P(px, py)};width:${sz}%" aria-label="${hand.length ? `把${XM_ORN_N[pick]}掛在這裡` : '空的位置'}"></button>`;
    }).join('');
    const n = xmHung(x);
    const bar = `<div class="xm-bar" role="group" aria-label="大聖誕樹"><span class="xm-n">掛了 ${n}／${XM_SLOTS} 顆</span>`
      + (x.full && n >= XM_SLOTS ? '<span class="xm-tip">都掛滿了，樹頂的星星亮了</span>'
        : hand.length ? `<span class="xm-hand">${[...new Set(hand)].map(k => `<button type="button" class="xm-hk${k === pick ? ' on' : ''}" data-xm="pick" data-k="${k}" aria-pressed="${k === pick}" aria-label="拿${XM_ORN_N[k]}，手上有 ${hand.filter(z => z === k).length} 個">${xmOrnIc(k)}<small>${hand.filter(z => z === k).length}</small></button>`).join('')}</span><span class="xm-tip">點樹上空空的位置掛上去</span>`
        : '<span class="xm-tip">吊飾攤買得到吊飾</span><button type="button" class="btn sm" data-xm="go" data-s="xorn">去吊飾攤</button>') + '</div>';
    return {bg: xmPlaza(c, H, wy) + top + t.svg, hot: [], html, bar, spot: spot([[14, .62], [86, .62], [24, .9], [76, .9]]), light: [50, ttop]};
  }
  // 三個攤位：同一個小木屋，裡面擺的不一樣
  const roof = {xorn: '#e8564a', xgin: '#4fa35a', xhot: '#5b7fc4', xwear: XW_ROOF, xcard: XC_ROOF}[s], wood = c.dk('#c98f56'), dk = c.dk('#9a6431');
  const ry = wy - 66, cT = wy + 6;
  let bg = xmPlaza(c, H, wy) + top
    // 後面遠遠的大聖誕樹
    + xmTree(c, s === 'xhot' ? 8 : 92, wy - 44, wy + 2, 11, xmData(), {lit, r: .8, snow: 1}).svg
    + stwR(16, ry + 14, 68, wy - ry - 8, 1.5, c.dk('#a8714a'))
    + Array.from({length: 6}, (_, i) => `<path d="M17 ${ry + 22 + i * 9}h66" stroke="${dk}" stroke-width=".5" opacity=".5"/>`).join('')
    + stwR(12, ry + 10, 4.4, wy - ry + 2, 1, wood) + stwR(83.6, ry + 10, 4.4, wy - ry + 2, 1, wood)
    + stwP(`M6 ${ry + 16}L50 ${ry - 2}L94 ${ry + 16}z`, c.dk(roof)) + Array.from({length: 12}, (_, i) => `<circle cx="${(8 + i * 7.6).toFixed(2)}" cy="${ry + 16.4}" r="2.2" fill="${c.dk(c.paper)}"/>`).join('') + xmSnowRoof(c, ry)
    + xmGarland(8, ry + 17, 92, ry + 17, 2, 14, c, lit)
    + stwO(50, ry + 7, 5.4, c.dk(c.paper), .6) + (s === 'xwear' ? xwCape(50, ry + 7.4, 1.6, c) : s === 'xcard' ? xcEnv(50, ry + 7.4, 1.5, c) : s === 'xorn' ? xmOrn('ball', 50, ry + 7.6, 3) : s === 'xgin' ? xmGinger(50, ry + 8.6, .8, c) : stwCup(50, ry + 9, 1.3, c.dk('#8a5a45'), c));
  let goods = '';
  if (s === 'xorn') goods = XM_ORN.map((o, i) => `<path d="M${22 + i * 11.2} ${ry + 19}v${8 + (i % 2) * 6}" stroke="${dk}" stroke-width=".4"/>` + xmOrn(o.id, 22 + i * 11.2, ry + 30 + (i % 2) * 6, 3.4)).join('')
    + stwR(20, wy - 22, 60, 2.4, 1, c.dk('#e0a85a')) + XM_ORN.map((o, i) => xmOrn(o.id, 25 + i * 10, wy - 26, 2.4)).join('');
  else if (s === 'xgin') goods = [0, 1].map(r => stwR(20, ry + 34 + r * 17, 60, 2.4, 1, c.dk('#e0a85a')) + Array.from({length: 5}, (_, i) => xmGinger(26 + i * 12, ry + 30.4 + r * 17, 1.1, c)).join('')).join('');
  else if (s === 'xwear') goods = xwRack(ry, wy, c);
  else if (s === 'xcard') goods = xcRack(ry, wy, c);
  else goods = stwR(26, ry + 22, 48, 22, 2, c.dk('#3a3d42')) + `<path d="M31 ${ry + 29}h18M31 ${ry + 34}h14M31 ${ry + 39}h16" stroke="#fff" stroke-width=".8" stroke-linecap="round"/>`
    + stwCup(62, ry + 33, 1.4, c.dk('#f3dcc0'), c) + `<path d="M60 ${ry + 27}c-.8-2 .8-3 0-5M64 ${ry + 27}c-.8-2 .8-3 0-5" stroke="#fff" stroke-width=".6" fill="none"/>`;
  bg += stwWig(goods);
  const fg = stwR(10, cT, 80, 18, 2, wood) + [26, 50, 74].map(x => `<path d="M${x} ${cT + 2}v14" stroke="${dk}" stroke-width=".6" opacity=".6"/>`).join('')
    + stwR(8, cT - 2.4, 84, 3.6, 1.4, c.dk('#fbf6ea'))
    + (s === 'xorn' ? `<path d="M18 ${cT - 2.4}l3-8 3 8z" fill="${c.dk('#4fa35a')}"/>` + xmOrn('star', 21, cT - 11, 1.4) + xmOrn('ball', 20, cT - 5, 1) : '')
    + (s === 'xgin' ? stwR(14, cT - 4.4, 16, 2, 1, c.dk('#e0a85a')) + xmGinger(18, cT - 5, .7, c) + xmGinger(25, cT - 5, .7, c) : '')
    + (s === 'xhot' ? stwR(13, cT - 11, 13, 9, 3, c.dk('#5a6a8a')) + `<path d="M16 ${cT - 12}c-1-2.4 1-3.4 0-5.8M20 ${cT - 12}c-1-2.4 1-3.4 0-5.8M24 ${cT - 12}c-1-2.4 1-3.4 0-5.8" stroke="${c.dk(c.paper)}" stroke-width=".7" fill="none" opacity=".8"/>`
      + `<path d="M76 ${cT - 2.4}l1.6-9M80 ${cT - 2.4}l-.4-10" stroke="${c.dk('#c98f56')}" stroke-width=".6"/><circle cx="77.8" cy="${cT - 12}" r="1.6" fill="#fff"/><circle cx="79.5" cy="${cT - 13.5}" r="1.6" fill="${c.dk('#f3dcc0')}"/>` : '')
    + (shut ? stwPut('coinbox', 60, cT - 7.6, 8) : '');
  const hot = [{x: 18, y: ry + 16, w: 64, h: wy - ry - 18, label: {xorn: '看今天的吊飾', xgin: '看薑餅人', xhot: '看熱飲的菜單', xwear: '看冬天的衣服', xcard: '看聖誕卡片'}[s]}];
  return {bg, fg, hot, spot: spot([[12, .66], [88, .66], [24, .94], [76, .94]]), clerk: [50, cT + 8], box: shut ? [64, cT - 9] : null, light: [50, ry + 20]};
}
// 手上現在拿哪一個
let xmPick = '';
const xmPickK = x => (x.p.includes(xmPick) ? xmPick : x.p[0] || '');
{ const prev = stwScene; stwScene = function(s, c, H, wy){ return xmIs(s) ? xmScene(s, c, H, wy) : prev.apply(this, arguments); }; }

/* ---------- 菜單和買東西 ---------- */
const xmCanBuy = p => { if (S.coins < p){ toast(`還差 ${p - S.coins} 枚幣`); return false; } return true; };
function xmPanel(s, ds){
  if (s === 'xwear') return xwPanel(ds);
  if (s === 'xcard') return xcPanel(ds);
  const who = ds.length ? `<p class="stw-who">${andJoin(ds.map(d => DOLL_NAME[d]))}在這裡</p>` : '';
  const buy = (id, p, label) => `<button type="button" class="btn y sm" data-stwbuy="${id}" aria-label="${label}，${p} 枚幣">${COIN}${p}</button>`;
  if (s === 'xorn'){
    const x = xmData(), room = xmFree(x).length - x.p.length;
    return `${who}<ul class="stw-menu g2">${XM_ORN.map(o => `<li>${xmOrnIc(o.id)}<b>${o.name}</b>${room > 0 ? buy(o.id, XM_ORN_P, '買一個' + o.name) : ''}</li>`).join('')}</ul>
      <p class="bk-note">${room > 0 ? '買了拿在手上，到大聖誕樹點空空的位置掛上去。' : '大聖誕樹上沒有空的位置了。'}${x.p.length ? `手上有 ${x.p.length} 個。` : ''}</p>
      <div class="ml-ft"><button type="button" class="btn" data-xm="go" data-s="xtree">去大聖誕樹</button></div>`;
  }
  if (s === 'xgin'){
    const nb = typeof tvHaveN === 'function' ? tvHaveN('ginger') : 0, w = typeof fedSet === 'function' ? stwWith()[0] : '';   // 帶娃娃來：可以讓牠在這裡吃（吃飽飽，js/food.js）
    return `${who}<ul class="stw-menu"><li>${TV_GOODS.ginger.ic}<span class="stw-bt"><b>薑餅人</b><small>放進背包，出門帶著吃（去近的地方）・有 ${nb} 個</small></span>${nb >= TV_INV_MAX ? '<small class="stw-full">放不下了</small>' : buy('ginger', XM_GIN_P, '買薑餅人')}</li>${w ? `<li>${TV_GOODS.ginger.ic}<span class="stw-bt"><b>在這裡吃</b><small>${DOLL_NAME[w]}當場吃一個</small></span>${buy('gman', XM_GIN_P, DOLL_NAME[w] + '在這裡吃一個薑餅人')}</li>` : ''}</ul>
      <div class="al-sec">在這裡吃</div><ul class="stw-menu">${XM_HOT.filter(o => xmAt(o) === 'xgin').map(o => xmHotLi(o, buy)).join('')}</ul>
      <p class="bk-note">剛烤好的，還有一點溫溫的。在這裡吃的，帶娃娃來就是牠吃。</p>`;
  }
  return `${who}<ul class="stw-menu g2">${XM_HOT.filter(o => xmAt(o) === 'xhot').map(o => xmHotLi(o, buy)).join('')}</ul>
    <p class="bk-note">在這裡吃。帶娃娃來，就是牠吃。</p>`;
}
const XM_MALLOW_IC = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 21L15 8" stroke="#c98f56" stroke-width="1.6" stroke-linecap="round"/><rect x="11" y="3" width="7" height="6" rx="2.4" transform="rotate(40 14.5 6)" fill="#fff" stroke="#e0a85a" stroke-width="1.2"/><rect x="7.5" y="8" width="7" height="6" rx="2.4" transform="rotate(40 11 11)" fill="#f3dcc0" stroke="#c9853f" stroke-width="1.2"/></svg>';
const XM_XB_IC = '<svg viewBox="8 0 24 18" aria-hidden="true">' + ydSnackSVG('xbread', {}) + '</svg>';
{ const prev = stwPanel; stwPanel = function(s, ds, trip){
    if (xmIs(s)) return xmPanel(s, ds);
    let h = prev.apply(this, arguments);
    if (s === 'bakery' && xmState){
      const n = stwData().xb || 0;
      h = h.replace('</ul>', `<li>${XM_XB_IC}<span class="stw-bt"><b>聖誕麵包</b><small>放在花園的點心盤，跟小餐包一樣・有 ${n} 個</small></span>${n >= XM_XB_MAX ? '<small class="stw-full">放不下了</small>' : `<button type="button" class="btn y sm" data-stwbuy="xbread" aria-label="買聖誕麵包，${XM_XB_P} 枚幣">${COIN}${XM_XB_P}</button>`}</li></ul>`);
    }
    return h;
  }; }
function xmBuy(id){
  const s = stwIn, st = stwData(), ds = stwInDolls(s);
  if (s === 'xwear') return xwBuy(id);
  if (s === 'xcard') return xcBuy(id);
  if (s === 'bakery' && id === 'xbread'){
    const n = st.xb || 0; if (n >= XM_XB_MAX){ toast('花園的聖誕麵包放不下了'); return; }
    if (!xmCanBuy(XM_XB_P)) return;
    S.coins -= XM_XB_P; st.xb = n + 1; st.bk++;
    save(); stwAfterBuy(); toast('買了聖誕麵包，可以放在花園的點心盤');
    if (ds.length) stwSays(ds[0], '上面有白白的糖粉');
    return;
  }
  if (s === 'xorn'){
    const x = xmData(); if (!XM_ORN_N[id]) return;
    if (xmFree(x).length - x.p.length <= 0){ toast('大聖誕樹上沒有空的位置了'); return; }
    if (!xmCanBuy(XM_ORN_P)) return;
    S.coins -= XM_ORN_P; x.p.push(id); xmPick = id;
    save(); stwAfterBuy(); toast(`買了${XM_ORN_N[id]}，到大聖誕樹點空的位置掛上去`);
    return;
  }
  const eat = XM_HOT.find(z => z.id === id && xmAt(z) === s);   // 熱飲攤、薑餅攤當場吃喝的（1203-130 起薑餅攤也有）
  if (s === 'xgin' && !eat){
    if (id === 'gman'){   // 帶來的娃娃當場吃一個：吃飽飽，速度升一階（js/food.js）
      const w = stwWith()[0]; if (!w || typeof fedSet !== 'function' || !xmCanBuy(XM_GIN_P)) return;
      S.coins -= XM_GIN_P; st.dk++; fedSet(w, 'x.gman', '', 1);
      save(); stwAfterBuy(); stwSays(w, '薑餅人在對我笑'); toast(`${DOLL_NAME[w]}吃了一個薑餅人`);
      return;
    }
    if (id !== 'ginger') return;
    const t = tvData(); if (tvHaveN('ginger') >= TV_INV_MAX){ toast('背包放不下了'); return; }
    if (!xmCanBuy(XM_GIN_P)) return;
    S.coins -= XM_GIN_P; t.inv.ginger = (t.inv.ginger || 0) + 1;
    save(); stwAfterBuy(); toast('買了薑餅人，點客廳門邊的背包放進去');
    if (ds.length) stwSays(ds[0], '薑餅人在對我笑');
    return;
  }
  if (eat){
    const o = eat; if (!xmCanBuy(o.p)) return;
    S.coins -= o.p; st.dk++;
    save(); stwAfterBuy();
    const d = stwWith()[0] || ds[Math.floor(Math.random() * ds.length)];
    if (d && typeof fedSet === 'function'){ fedSet(d, 'x.' + o.id, '', 1); save(); }   // 吃飽飽（js/food.js）
    if (d){ stwSays(d, o.say[Math.floor(Math.random() * o.say.length)]); toast(`${DOLL_NAME[d]}${o.did}`); }
    else toast(o.me);
  }
}
{ const prev = stwBuy; stwBuy = function(id){ return xmIs(stwIn) || (stwIn === 'bakery' && id === 'xbread') ? xmBuy(id) : prev.apply(this, arguments); }; }
// 咖啡店：市集期間今日推薦固定是薑餅拿鐵
const xmToday = () => (xmState ? STW_DRINKS.find(x => x.id === XM_LATTE.id) || null : null);
// 薑餅人：背包的點心（跟菠蘿麵包一樣去近的地方）。只在薑餅攤賣，小店不賣（bake）
TV_GOODS.ginger = {slot: 'food', bake: 1, name: '薑餅人', price: XM_GIN_P, tip: '去近的地方', ic: tvIc('<circle cx="16" cy="18.500" r="11" fill="#1b2140" opacity=".2"/><g transform="translate(16 18) scale(1.5)"><circle cy="-5.600" r="2.500" fill="#c9853f"/><path d="M-1.8-3.4h3.6l3.2 1.1a.9.9 0 0 1-.4 1.8L2-.9v2.300l2 3.400a.9.9 0 0 1-1.500 1L0 2.700l-2.500 4.100a.9.9 0 0 1-1.500-1l2-3.400V-.9l-2.400.400a.9.9 0 0 1-.4-1.800z" fill="#c9853f"/><circle cx="-.800" cy="-5.800" r=".400" fill="#fff"/><circle cx=".800" cy="-5.800" r=".400" fill="#fff"/><circle cx="0" cy="-1.800" r=".500" fill="#e8564a"/><circle cx="0" cy="0" r=".500" fill="#6cc36a"/></g>')};

/* ---------- 點樹、拿吊飾、去哪一攤 ---------- */
function xmClick(el){
  const a = el.dataset.xm;
  if (a === 'go'){ const s = el.dataset.s; if (STW_SHOPS[s] && xmState){ stwMenuClose(); stwEnter(s); } return; }
  if (a === 'pick'){ xmPick = el.dataset.k; stwInPaint(); return; }
  if (a !== 'slot') return;
  const x = xmData(), i = +el.dataset.i;
  if (x.o[i]){ toast(`${x.b[i] && DOLL_NAME[x.b[i]] ? DOLL_NAME[x.b[i]] + '掛的' : ''}${XM_ORN_N[x.o[i]]}`); return; }
  const k = xmPickK(x);
  if (!k){ toast('吊飾攤買得到吊飾，買了拿來掛在這裡'); return; }
  x.p.splice(x.p.indexOf(k), 1);
  const r = xmHang(i, k);
  if (!x.p.includes(xmPick)) xmPick = '';
  stwInPaint();
  if (r === 2){ toast('掛滿了，樹頂的星星亮了'); const d = stwInDolls('xtree')[0]; if (d) setTimeout(() => stwSays(d, '好亮喔'), 400); }
  else toast(`${XM_ORN_N[k]}掛好了`);
}

/* ---------- 娃娃在市集說一句 ---------- */
{ const prev = stwEnter; stwEnter = function(s){
    const r = prev.apply(this, arguments);
    if (xmIs(s)){
      const ds = stwInDolls(s), d = stwWith().find(z => ds.includes(z)) || ds[Math.floor(Math.random() * ds.length)];
      if (d && XM_LINE[d]) setTimeout(() => { if (stwIn === s) stwSays(d, XM_LINE[d]); }, $('#stw .stw-clerk') ? 1500 : 450);
    }
    return r;
  }; }

/* ---------- 月曆：12/11 畫一個小攤位 ---------- */
CAL_IC.stall = '<path d="M3 9.5L5 4h14l2 5.5z" fill="#e8564a"/><path d="M3 9.5h18" stroke="#fff" stroke-width="1.2" stroke-dasharray="2 1.6"/><rect x="4.5" y="9.5" width="15" height="10.5" rx="1" fill="#c98f56"/><rect x="7" y="11.5" width="10" height="5" rx=".8" fill="#fff3c4"/><circle cx="9.5" cy="14" r="1.3" fill="#ff6b7a"/><circle cx="12.6" cy="14" r="1.3" fill="#ffd75e"/><path d="M15 12.6l.8 2.4h-1.6z" fill="#4fa35a"/>';
CAL_NEW.xmkt = {name: '聖誕市集開市', ic: 'stall', does: '車站後面多一段聖誕市集：吊飾攤、薑餅攤、熱飲攤，中間一棵大聖誕樹。開到 1 月 1 日，1 月 2 日早上收攤。12 月 24 日晚上，大聖誕樹跟家裡的小松樹一起閃。'};
CAL_NEW_DAY.xmkt = y => calYmd(y, 12, 11);
Object.keys(CAL_YEAR).forEach(k => delete CAL_YEAR[k]);

/* ---------- 跨年：街開著、人在市集的話，店裡的娃娃也一起倒數（房間裡的照 js/cal.js） ---------- */
let xmNyeSaid = -1;
setInterval(() => {
  const n = new Date();
  if (n.getMonth() !== 11 || n.getDate() !== 31 || n.getHours() !== 23 || n.getMinutes() !== 59 || n.getSeconds() < 50 || !stwOpenNow() || !xmIs(stwIn)) return;
  const left = 60 - n.getSeconds(); if (left === xmNyeSaid) return; xmNyeSaid = left;
  const d = stwInDolls(stwIn)[0]; if (d) stwSays(d, left === 1 ? '一！新年快樂' : String(left));
}, 1000);

/* ---------- 開市、收攤、燈串亮熄：跟著時間對一次 ---------- */
let xmLook = '';
function xmTick(){
  try {
    xmSync();
    const k = [xmState, xmLit(stwC()), xmBlink()].join();
    if (k !== xmLook){ const was = xmLook; xmLook = k; if (was && stwOpenNow()) stwPaint(); }
  } catch (e) { console.info('[xmas] 這一輪跳過', e); }
}
setInterval(xmTick, 20000);
xmTick();
