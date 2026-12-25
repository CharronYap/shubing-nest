/* ================= 吃的喝的有效果：「吃飽飽」一天（2026-12-09，企劃 吃喝的效果企劃_1209.md） =================
   小窩的規矩：只加不扣。沒有肚子餓、沒有體力條、不吃也不會變差；效果過了當天就安靜消失，不提醒。
   - 一隻娃娃吃了菜、喝了飲料，就「吃飽飽」到當天結束：身邊一個冒熱氣的小碗，相簿名字旁邊寫「吃飽飽：布丁」。
     吃完一小時內走路比較輕快、偶爾講一句吃飽的話（FED_LINE，每隻 2 句，使用者 12/09 確認，照字放）。
   - 出門冒險（js/adv.js）：吃飽飽的娃娃上場時，吃什麼升什麼（FED_FX）一階；最喜歡的菜、咖啡店今日推薦升兩階。
     一天以最後吃的那一樣為準，不疊加。開場跳一句「火腿吃了布丁，心思升高了！」。
   - 旅行（js/travel.js）：吃飽飽的比較想出門，回家日記多一句「出門前吃了火腿煮的蛋炒飯。」。蛋黃哥照舊要便當。
   - 你自己吃（js/kitchen.js）：煮那道菜的娃娃也吃飽飽（被誇獎），在這一間的話跳一下問「好吃嗎？」。
   - 咖啡店（js/street.js）：熱可可、檸檬氣泡水可以外帶 2 枚，放進出門冒險的背包（熱可可＝冒險的熱可可，檸檬氣泡水＝薄荷糖）。
   - 聖誕市集（js/xmas.js）：熱飲攤的熱可可、烤棉花糖，帶娃娃去薑餅攤就是牠當場吃薑餅人，都接這一套。
   - 鴨比貪吃：偶爾偷吃冰箱（一天最多一次、冰箱至少 2 份、最後一份不吃），冰箱留一張當天的紙條。偷吃也算吃飽飽。
   存檔：S.album.fed = {d: 今天, w: {娃娃: '來源.東西|誰煮的|升幾階|幾點吃的'}}，換日就當作沒有。都是字串，不用改雲端規則。
   鴨比偷吃記在 S.album.kitchen 的 pt（哪一天偷吃過）、pn（紙條寫的菜）。 */
const FED_FX = {
  'k.bun': 'atk', 'k.dumpling': 'atk', 'k.friedrice': 'atk', 'k.omelet': 'atk',
  'k.potato': 'def', 'k.soup': 'def', 'c.cocoa': 'def', 'x.xcocoa': 'def',
  'k.pancake': 'spa', 'k.pudding': 'spa', 'c.milktea': 'spa', 'x.xmallow': 'spa',
  'c.latte': 'spd', 'c.ginger': 'spd',
  'k.toast': 'spe', 'k.jelly': 'spe', 'c.lemon': 'spe', 'x.gman': 'spe',
  'c.berry': 'hp',
  'x.xapple': 'spd', 'x.xgtea': 'def', 'x.gstar': 'spa', 'x.ghouse': 'atk',   // 1203-130 聖誕市集多的四樣（js/xmas.js 的 XM_HOT）
  'n.niangao': 'def', 'n.luobo': 'def', 'n.tanghulu': 'def', 'c.jujube': 'spd',   // 年貨大街（js/lnmkt.js）：小吃攤三樣跟熱可可一樣，桂圓紅棗茶跟薑餅拿鐵一樣
};
const FED_HP = 10;          // 草莓牛奶：開場多 10 體力
const FED_HOUR = 36e5;      // 吃完一小時內走路輕快、偶爾講吃飽的話
const FED_LINE = {
  sloth: ['吃飽了，好想睡喔。', '肚子圓圓的，好舒服。'],
  egg: ['吃飽了。更不想動了。', '吃飽了，躺一下。'],
  dog: ['汪！吃飽了！來玩！', '肚子好飽！汪汪！'],
  moodeng: ['吃飽了！！跳更高了！！', '還可以再吃一個！！'],
  nyanko: ['哼，還算可以。', '本大爺吃飽了，別吵。'],
  dino: ['嘿嘿，吃飽有力氣了。', '吼～我現在超強的！'],
  snoopy: ['吃飽了，靈感來了。', '這一餐要寫進小說。'],
  piggy: ['吃飽了，效率會變好。', '營養均衡，很好。'],
  platy: ['吃飽了，冰箱還有嗎？', '肚子圓圓的，像水球。'],
};
const FED_STEAL = ['只吃一口，一口就好。', '冰箱的燈亮了，不是我喔。', '這個沒有寫名字，對吧？', '我先幫大家試吃。'];
const FED_TO = {cocoa: 'cocoa', lemon: 'mint'};   // 咖啡店外帶 → 出門冒險背包裡的道具
const FED_TO_P = 2;

function fedData(){
  const a = S.album = S.album || {}, t = todayStr();
  let f = a.fed;
  if (!f || typeof f !== 'object' || Array.isArray(f) || f.d !== t) f = a.fed = {d: t, w: {}};
  if (!f.w || typeof f.w !== 'object' || Array.isArray(f.w)) f.w = {};
  return f;
}
// 東西的名字：k 廚房的菜、c 咖啡店、x 聖誕市集、n 年貨大街
function fedName(key){
  const [src, id] = key.split('.');
  if (src === 'k') return (KC_DISH[id] || {}).n || '';
  if (src === 'c') return (STW_DRINKS.find(x => x.id === id) || (typeof XM_LATTE !== 'undefined' && XM_LATTE.id === id ? XM_LATTE : typeof LN_TEA !== 'undefined' && LN_TEA.id === id ? LN_TEA : {})).name || '';
  if (src === 'n') return ((typeof LN_FOOD !== 'undefined' ? LN_FOOD : []).find(x => x.id === id) || {}).name || '';
  if (src === 'x') return id === 'gman' ? '薑餅人' : ((typeof XM_HOT !== 'undefined' ? XM_HOT : []).find(x => x.id === id) || {}).name || '';
  return '';
}
const fedDrink = key => /^c\.|^x\.xcocoa$/.test(key) || (/^x\./.test(key) && typeof XM_HOT !== 'undefined' && !!(XM_HOT.find(x => 'x.' + x.id === key) || {}).dr);
function fedSet(d, key, by, n){
  if (VISIT || !DOLL_NAME[d] || !FED_FX[key]) return;
  fedData().w[d] = `${key}|${DOLL_NAME[by] ? by : ''}|${n > 1 ? 2 : 1}|${Date.now()}`;
  fedPaint();
  if (typeof hopeHit === 'function') hopeHit('eat', d, key);   // 娃娃的小心願（js/hope.js）：牠吃到想吃的那一樣
}
function fedOf(d){
  if (VISIT) return null;
  const s = fedData().w[d]; if (typeof s !== 'string') return null;
  const [key, by, n, t] = s.split('|');
  if (!FED_FX[key]) return null;
  return {key, by, n: +n > 1 ? 2 : 1, t: +t || 0, stat: FED_FX[key], name: fedName(key), drink: fedDrink(key)};
}
const fedNow = d => { const f = fedOf(d); return !!f && Date.now() - f.t < FED_HOUR; };
const fedAny = ds => (ds || Object.keys(fedData().w)).some(d => fedOf(d));
// 相簿名字旁邊、身邊小碗的說明
const fedLabel = d => { const f = fedOf(d); return f ? `吃飽飽：${f.name}` : ''; };
const fedChip = d => { const t = fedLabel(d); return t ? `<small class="fed-chip">${t}</small>` : ''; };
// 點吃飽飽的娃娃：提示一下名字和吃了什麼（企劃：點娃娃時名字旁邊寫「吃飽飽：布丁」）。房間裡點娃娃不會出現名字，所以用提示；同一隻十分鐘內只提示一次，不要每點一下都跳
const FED_TAG = {};
function fedTapTag(it){
  if (!it || it.guest || VISIT) return;
  const t = fedLabel(it.id); if (!t || Date.now() - (FED_TAG[it.id] || 0) < 6e5) return;
  FED_TAG[it.id] = Date.now(); toast(`${DOLL_NAME[it.id]}　${t}`);
}
// 旅行回家日記多的那一句
function fedTrip(d){
  const f = fedOf(d); if (!f) return '';
  if (f.key.startsWith('k.')) return `出門前吃了${f.by && f.by !== d ? DOLL_NAME[f.by] + '煮的' : f.by === d ? '自己煮的' : ''}${f.name}。`;
  if (f.key.startsWith('n.')){ const o = (typeof LN_FOOD !== 'undefined' ? LN_FOOD : []).find(x => 'n.' + x.id === f.key); return o ? `出門前${o.did}。` : ''; }
  if (f.key === 'x.gman') return '出門前吃了一個薑餅人。';
  if (f.key === 'x.xmallow') return '出門前吃了一串烤棉花糖。';
  return `出門前喝了一杯${f.name}。`;
}

/* ---------- 看得到：身邊的小碗、愛心、講吃飽的話 ---------- */
const FED_BOWL = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.500 11.500h17v1.400a6.600 6.600 0 0 1-6.600 6.600h-3.800a6.600 6.600 0 0 1-6.600-6.600z" fill="#fff3d6" stroke="#c98f56" stroke-width="1.600" stroke-linejoin="round"/><path d="M6 11.500c1.500-1.800 3.400-2.400 6-2.400s4.500.6 6 2.400" fill="#ffd66b" stroke="#c98f56" stroke-width="1.400"/><path d="M9 7c-.8-1.200.8-1.800 0-3.200M14.500 7c-.8-1.200.8-1.800 0-3.200" fill="none" stroke="#c98f56" stroke-width="1.500" stroke-linecap="round" opacity=".8"/></svg>';
function fedPaint(){
  if (typeof room === 'undefined' || !room) return;
  room.querySelectorAll('.it.doll').forEach(el => {
    const it = items.find(i => String(i.uid) === el.dataset.u), t = it && !it.guest && !VISIT ? fedLabel(it.id) : '';
    let b = el.querySelector('.fed-ic');
    if (t && !b){ b = document.createElement('i'); b.className = 'fed-ic'; b.innerHTML = FED_BOWL; el.appendChild(b); }
    if (b && !t) b.remove();
    if (b && t) b.setAttribute('aria-label', t);
  });
}
{
  const prev = typeof afterRoomRender === 'function' ? afterRoomRender : null;
  afterRoomRender = function(){ if (prev) prev(); fedPaint(); };
}
// 交情加了：頭上冒一顆小愛心
function fedHeart(it){
  if (!it || REDUCE) return;
  const el = elFor(it); if (!el) return;
  const h = document.createElement('i'); h.className = 'fed-heart'; h.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.500S3 15 3 8.800A4.600 4.600 0 0 1 12 6.600a4.600 4.600 0 0 1 9 2.200C21 15 12 20.500 12 20.500z" fill="#ff6f8a" stroke="#fff" stroke-width="1.600" stroke-linejoin="round"/></svg>'; el.appendChild(h);
  setTimeout(() => h.remove(), 1600);
}
// 吃完一小時內：自言自語偶爾換成吃飽的話（走路快一點在 js/roam.js 的 roamEveryOf）
if (typeof roamLine === 'function'){
  const prev = roamLine;
  roamLine = function(id, avoid){
    const L = FED_LINE[id];
    if (L && fedNow(id) && Math.random() < .35){ const c = L.filter(s => s !== avoid); return (c.length ? c : L)[Math.floor(Math.random() * (c.length || L.length))]; }
    return prev.apply(this, arguments);
  };
}
/* ---------- 出門冒險：上場時升一階（js/adv.js 在「去吧」之後叫） ---------- */
async function fedAdv(side){
  if (!side || !side.m || typeof ADV_SP === 'undefined' || !ADV_SP[side.m.s] || !ADV_SP[side.m.s].doll) return;
  const m = side.m, f = fedOf(m.s); if (!f) return;
  const verb = f.drink ? '喝了' : '吃了';
  if (f.stat === 'hp'){
    const B = advBt; B.fedHp = B.fedHp || {};
    if (B.fedHp[m.u]) return;      // 換下來再上場不會再加一次
    B.fedHp[m.u] = 1;
    const n = Math.min(FED_HP, advMax(m) - m.h);
    if (n <= 0) return;
    m.h += n; advPaint(false);
    await advSay(`${advName(m)}${verb}${f.name}，多了 ${n} 體力！`);
    return;
  }
  const o = side.stg[f.stat], v = Math.min(6, o + f.n); if (v === o) return;
  side.stg[f.stat] = v;
  await advSay(`${advName(m)}${verb}${f.name}，${ADV_STAT[f.stat]}${f.n > 1 ? '升高了很多' : '升高了'}！`);
}

/* ---------- 咖啡店「冒險包」（原本叫外帶，12/20 外帶改成帶回家放冰箱，這顆改名）：放進出門冒險的背包 ---------- */
function fedTakeaway(id){
  const k = FED_TO[id], x = STW_DRINKS.find(z => z.id === id); if (!k || !x) return;
  if (S.coins < FED_TO_P){ toast(`還差 ${FED_TO_P - S.coins} 枚幣`); return; }
  S.coins -= FED_TO_P;
  const a = S.album.adv = S.album.adv && typeof S.album.adv === 'object' && !Array.isArray(S.album.adv) ? S.album.adv : {};
  const bag = a.bag = a.bag && typeof a.bag === 'object' && !Array.isArray(a.bag) ? a.bag : {};
  bag[k] = (bag[k] >= 0 ? bag[k] : 0) + 1;
  stwData().dk++;
  save(); stwAfterBuy();
  toast(`一杯${x.name}放進出門冒險的背包了`);
}
const fedToBtn = (id, label) => FED_TO[id] ? `<button type="button" class="btn sm stw-to" data-stwto="${id}" aria-label="買一杯${label}放進出門冒險的背包，${FED_TO_P} 枚幣">冒險包${COIN}${FED_TO_P}</button>` : '';

/* ---------- 鴨比貪吃：偷吃冰箱 ---------- */
const fedFridgeAt = () => (typeof RIDS !== 'undefined' ? RIDS : []).find(r => home[r] && home[r].items.some(i => i.kind === 'furn' && i.id === 'fridge')) || '';
function fedStealOk(){
  if (VISIT || !DOLL_N.platy || typeof kcData !== 'function') return false;
  const k = kcData();
  if (k.pt === todayStr() || k.f.length < 2) return false;
  if (typeof asleep === 'function' && asleep('platy')) return false;
  if (typeof stwRoomOf === 'function' && !stwRoomOf('platy')) return false;   // 出門、旅行中不在家
  if (typeof skitOn !== 'undefined' && skitOn) return false;
  return !!fedFridgeAt();
}
// show：人在的時候（冒一句、跳提示）；不在的時候偷偷吃，回來打開冰箱才看到紙條
function fedSteal(show){
  if (!fedStealOk()) return false;
  const k = kcData(), soup = k.f.findIndex(s => s.split('.')[0] === 'soup');
  const i = soup >= 0 ? soup : Math.floor(Math.random() * k.f.length);
  const f = kcFood(k.f[i]), name = KC_DISH[f.dish].n;
  k.f.splice(i, 1); k.pt = todayStr(); k.pn = f.dish;
  if (typeof kcPick !== 'undefined') kcPick = -1;
  fedSet('platy', 'k.' + f.dish, f.by, kcFav('platy', f.dish) ? 2 : 1);
  save();
  if (!show) return true;
  const line = FED_STEAL[Math.floor(Math.random() * FED_STEAL.length)];
  const it = items.find(x => x.kind === 'doll' && x.id === 'platy' && !x.guest);
  const fr = items.some(x => x.kind === 'furn' && x.id === 'fridge');
  if (it && fr && typeof skitPlay === 'function'){
    Promise.resolve(skitPlay({id: 'fed-steal', title: '鴨比在冰箱前面', cast: ['platy'], need: {}, steps: ['m platy fridge', `s platy ${line}`, 'a platy look'], end: ''}, true)).catch(e => console.info('[food]', e));
  } else if (it) roamSay(it, line);
  toast(`鴨比偷吃了冰箱裡的${name}`);
  return true;
}
const fedNote = () => { const k = typeof kcData === 'function' ? kcData() : null; return k && k.pt === todayStr() && KC_DISH[k.pn] ? `對不起，${KC_DISH[k.pn].n}被我吃掉了。——鴨比` : ''; };
// 打開小窩時：你不在的時候可能已經偷吃了；開著的時候偶爾看一次
setTimeout(() => { if (!document.hidden && Math.random() < .35) fedSteal(false); }, 6000);
// 開著的時候：你正在看別的東西（面板、街上、冒險、拍照）就先不演，等下一次
const fedBusy = () => (typeof roamPaused === 'function' && roamPaused()) || !!document.querySelector('#stw:not([hidden]), #adv:not([hidden])') || (typeof skitOn !== 'undefined' && !!skitOn);
setInterval(() => { if (!document.hidden && !fedBusy() && Math.random() < .1) fedSteal(true); }, 180000);

/* ---------- 兩台裝置合在一起（js/account.js 的 mergeSave 會叫；m 是雲端那份的 album，g 是這台的） ----------
   比較新的那一天為準；同一天兩邊的都留，同一隻兩邊都有的留比較晚吃的（一天以最後吃的為準） */
function fedMerge(m, g){
  const ok = f => f && typeof f === 'object' && !Array.isArray(f) && typeof f.d === 'string' && f.w && typeof f.w === 'object' && !Array.isArray(f.w);
  if (!ok(g.fed)) return;
  if (!ok(m.fed) || g.fed.d > m.fed.d){ m.fed = JSON.parse(JSON.stringify(g.fed)); return; }
  if (g.fed.d < m.fed.d) return;
  const at = s => +(String(s).split('|')[3]) || 0;
  for (const [d, s] of Object.entries(g.fed.w)) if (typeof s === 'string' && (!(d in m.fed.w) || at(s) > at(m.fed.w[d]))) m.fed.w[d] = s;
}
