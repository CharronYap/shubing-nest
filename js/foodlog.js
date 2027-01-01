/* ================= 買的東西不會一吃就沒了（2026-12-20，使用者：「目前買東西吃進去之後就沒了」） =================
   接在 js/food.js（吃飽飽）、js/kitchen.js（冰箱）、js/street.js／js/stw2.js／js/xmas.js（咖啡店、冰淇淋店、夜市、熱飲攤）後面。
   一、可以帶回家：店裡上面多一排「內用／外帶」（12/20 使用者改名，原本叫在這裡吃／帶回家）。選外帶，買的東西放進冰箱「買回來的」那一格（最多 FL_BAG_MAX 份，不會壞），
      之後點冰箱拿給想給的娃娃吃，效果跟在店裡吃一樣（今日推薦、今天的口味外帶也是升兩階）。家裡還沒有冰箱就不出現，只寫一句怎麼才能帶回家。
   二、吃過留下紀錄：相簿多一頁「吃過的東西」，每一樣第一次是誰、哪天吃的，吃過幾次；還沒吃過的灰灰的，寫在哪裡買得到、吃了有什麼用。
   三、效果看得出來：吃完娃娃頭上冒一下「特攻↑」；身邊的小碗可以點，打開「今天吃飽飽」：誰吃了什麼、當冒險主角時夢獸哪一項升高、到今天結束。
   存檔（都在相簿裡，雲端規則不用改；不用清單包清單）：
   - S.album.kitchen.b = ['c.latte|2', …]：買回來的，「東西|升幾階」。
   - S.album.ate = {'c.latte': '誰|第一次的日期|吃過幾次'}：誰是娃娃的 key，你自己吃是 me。 */
const FL_BAG_MAX = 6;
const FL_STAT = {atk: '攻擊', def: '防禦', spa: '特攻', spd: '特防', spe: '速度', hp: '體力'};   // 跟夢獸的六項能力同名（js/mon/data.js 的 M.STAT_N）
const FL_WHERE = {k: '廚房', c: '咖啡店', i: '冰淇淋店', nm: '夜市', x: '聖誕市集', n: '年貨大街'};
const FL_SHOP_KEY = {cafe: 'c', ice: 'i', night: 'nm', xhot: 'x', lnsnack: 'n'};   // 店 → 東西的開頭
let flMode = 'eat', flPick = -1, flMe = false, flAteNow = false, flQuiet = false;

/* ---------- 全部吃得到的東西（相簿那一頁照這個排） ---------- */
function flAll(){
  const L = [];
  const add = (key, ic, where, season) => { if (FED_FX[key]) L.push({key, ic, where, season, name: fedName(key)}); };
  for (const id of Object.keys(KC_DISH)) add('k.' + id, KC_DISH[id].svg, '廚房的爐台');
  // 聖誕期間 xmas.js 會把薑餅拿鐵推進 STW_DRINKS，這裡跳過，下一行單獨列（標聖誕節期間），不然會出現兩格（12/20 除錯）
  for (const x of STW_DRINKS) if ((typeof XM_LATTE === 'undefined' || x.id !== XM_LATTE.id) && (typeof LN_TEA === 'undefined' || x.id !== LN_TEA.id)) add('c.' + x.id, stwCupIc(x.c), '咖啡店');
  if (typeof XM_LATTE !== 'undefined') add('c.' + XM_LATTE.id, stwCupIc(XM_LATTE.c), '咖啡店（聖誕節期間）', 1);
  if (typeof LN_TEA !== 'undefined') add('c.' + LN_TEA.id, stwCupIc(LN_TEA.c), '咖啡店（年貨大街期間）', 'ln');
  if (typeof S2_ICE !== 'undefined') for (const x of S2_ICE) add('i.' + x.id, s2IceIc(x.c), x.sz ? `冰淇淋店（${x.sz}才有）` : '冰淇淋店');
  if (typeof S2_NM !== 'undefined') for (const x of S2_NM) add('nm.' + x.id, s2NmIc(x.id), x.sp ? '夜市（今晚限定，每天換一種）' : '夜市（晚上 6～11 點）');
  if (typeof XM_HOT !== 'undefined'){
    add('x.xcocoa', stwCupIc('#8a5a45'), '熱飲攤', 1);
    add('x.xmallow', FL_MALLOW, '熱飲攤', 1);
    for (const o of XM_HOT) if (!['xcocoa', 'xmallow'].includes(o.id) && typeof xmHotIc === 'function') add('x.' + o.id, xmHotIc(o), o.at === 'xgin' ? '薑餅攤' : '熱飲攤', 1);   // 1203-130 多的四樣
  }
  if (typeof TV_GOODS !== 'undefined' && TV_GOODS.ginger) add('x.gman', TV_GOODS.ginger.ic, '薑餅攤（帶娃娃去）', 1);
  if (typeof LN_FOOD !== 'undefined') for (const o of LN_FOOD) add('n.' + o.id, lnFoodIc(o.id), '小吃攤', 'ln');   // 年貨大街（js/lnmkt.js）
  return L;
}
const FL_MALLOW = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 21L15 8" stroke="#c9a36a" stroke-width="1.6" stroke-linecap="round"/><rect x="11" y="3" width="7" height="6" rx="2" fill="#fff8ef" stroke="#d9a878" stroke-width="1.1" transform="rotate(40 14.5 6)"/><rect x="7.6" y="7" width="7" height="6" rx="2" fill="#f4c58f" stroke="#c98f56" stroke-width="1.1" transform="rotate(40 11 10)"/></svg>';
// 節日的東西只在那段時間、或吃過了才列（season：1 聖誕市集、'ln' 年貨大街）
const flShow = m => { const xm = typeof xmOn === 'function' && xmOn(), ln = typeof lnOn === 'function' && lnOn(); return x => !x.season || (x.season === 'ln' ? ln : xm) || !!m[x.key]; };
const flFxText = (key, n) => { const s = FED_FX[key]; return s === 'hp' ? `當冒險主角時，第一隻夢獸多 ${FED_HP} 體力` : `當冒險主角時，第一隻夢獸${FL_STAT[s]}${n > 1 ? '升兩階' : '升一階'}`; };
const flUp = (key, n) => { const s = FED_FX[key]; return s === 'hp' ? `體力+${FED_HP}` : FL_STAT[s] + (n > 1 ? '↑↑' : '↑'); };

/* ---------- 二、吃過的紀錄 ---------- */
function flAte(){
  const a = S.album;
  if (!a.ate || typeof a.ate !== 'object' || Array.isArray(a.ate)) a.ate = {};
  return a.ate;
}
function flMark(key, who){
  if (VISIT || !FED_FX[key]) return;
  const m = flAte(), old = typeof m[key] === 'string' ? m[key].split('|') : null;
  m[key] = old ? `${old[0]}|${old[1]}|${(+old[2] || 1) + 1}` : `${who}|${todayStr()}|1`;
  flAteNow = true;
}
const flWho = w => w === 'me' ? '你' : DOLL_NAME[w] || '';

// 吃飽飽都會經過 fedSet：記下來、頭上冒一下升了什麼
{
  const prev = fedSet;
  fedSet = function(d, key, by, n){
    const r = prev.apply(this, arguments);
    if (!VISIT && DOLL_NAME[d] && FED_FX[key]){
      flMark(key, flMe ? 'me' : d);
      if (!flMe && !flQuiet) flPop(d, key, n);
    }
    return r;
  };
}
// 鴨比趁你不在偷吃（fedSteal(false)）：照 food.js 的意思不出聲，回來打開冰箱才看到紙條（12/20 除錯：以前會冒「鴨比吃飽飽了」）
if (typeof fedSteal === 'function'){
  const prev = fedSteal;
  fedSteal = function(show){ flQuiet = !show; try { return prev.apply(this, arguments); } finally { flQuiet = false; } };
}
function flPop(d, key, n){
  const it = typeof items !== 'undefined' && items.find(i => i.kind === 'doll' && i.id === d && !i.guest);
  const el = it && typeof elFor === 'function' && elFor(it);
  const onRoom = el && el.isConnected && !document.querySelector('#stw:not([hidden]), #adv:not([hidden])');
  if (onRoom){
    const p = document.createElement('i'); p.className = 'fl-up'; p.textContent = flUp(key, n);
    el.appendChild(p); setTimeout(() => p.remove(), 2600);
  } else setTimeout(() => toast(`${DOLL_NAME[d]}吃飽飽了：${flFxText(key, n)}`), 1700);
}
// 你自己吃（冰箱「我自己吃」）：煮的那隻被誇獎也吃飽飽，但吃的人是你
{
  const prev = kcEat;
  kcEat = function(who){ flMe = who === 'me'; try { return prev.apply(this, arguments); } finally { flMe = false; } };
}
// 店裡沒帶娃娃、自己吃掉的（「坐在窗邊慢慢喝完了」）：有付錢、沒有娃娃吃，就是你吃的
const flKeyOf = (s, id) => { const k = FL_SHOP_KEY[s]; return k && FED_FX[k + '.' + id] ? k + '.' + id : ''; };
{
  const prev = stwBuy;
  stwBuy = function(id){
    const key = flKeyOf(stwIn, id);
    if (key && flMode === 'home' && flCanHome()) return flTakeHome(key);
    const c0 = S.coins; flAteNow = false;
    const r = prev.apply(this, arguments);
    if (key && S.coins < c0 && !flAteNow){ flMark(key, 'me'); save(); }
    return r;
  };
}

/* ---------- 一、帶回家 ---------- */
const flCanHome = () => !VISIT && !!(home.kitchen && typeof FURN_OWN !== 'undefined' && FURN_OWN.fridge);
function flBag(){
  const k = kcData();
  k.b = (Array.isArray(k.b) ? k.b : []).filter(s => typeof s === 'string' && FED_FX[s.split('|')[0]]);
  return k.b;
}
const flSpecial = key => { const [s, id] = key.split('.');
  return (s === 'c' && typeof stwToday === 'function' && stwToday().id === id) || (s === 'i' && typeof s2IceToday === 'function' && s2IceToday().id === id); };
function flPrice(key){
  const [s, id] = key.split('.');
  const x = s === 'c' ? STW_DRINKS.find(z => z.id === id) || (typeof XM_LATTE !== 'undefined' && XM_LATTE.id === id ? XM_LATTE : null) || (typeof LN_TEA !== 'undefined' && LN_TEA.id === id ? LN_TEA : null)
    : s === 'i' ? S2_ICE_N[id] : s === 'nm' ? S2_NM_N[id] : s === 'x' && typeof XM_HOT !== 'undefined' ? XM_HOT.find(z => z.id === id) : s === 'n' && typeof LN_FOOD !== 'undefined' ? LN_FOOD.find(z => z.id === id && lnSold(z)) : null;
  return x ? x.p : 0;
}
function flTakeHome(key){
  const b = flBag(), p = flPrice(key); if (!p) return;
  if (key.startsWith('nm.') && typeof s2NightOpen === 'function' && !s2NightOpen()){ toast('夜市還沒開'); return; }
  if (key.startsWith('n.') && !(typeof lnState !== 'undefined' && lnState)) return;   // 收攤了
  if (b.length >= FL_BAG_MAX){ toast(`冰箱裡買回來的放不下了（最多 ${FL_BAG_MAX} 份），先拿一些出來吃吧`); return; }
  if (S.coins < p){ toast(`還差 ${p - S.coins} 枚幣`); return; }
  S.coins -= p;
  const st = stwData(), s = key.split('.')[0];
  if (s === 'c' || s === 'x' || s === 'n') st.dk++;
  else if (s === 'i') st.ic = (Number.isInteger(st.ic) ? st.ic : 0) + 1;
  else if (s === 'nm') st.nm = (Number.isInteger(st.nm) ? st.nm : 0) + 1;
  b.push(`${key}|${flSpecial(key) ? 2 : 1}`);
  save(); stwAfterBuy();
  // 外帶也是在店裡買東西，常客卡照樣蓋章（12/20 除錯：外帶會直接 return，原本 stw2.js 那一層蓋章沒跑到）
  if (typeof S2_CC !== 'undefined' && S2_CC[stwIn] && typeof s2CcStamp === 'function') try { s2CcStamp(stwIn); } catch (e) { console.info('[foodlog] 常客卡', e); }
  toast(`外帶${fedName(key)}，放進家裡的冰箱了（${b.length}／${FL_BAG_MAX}）`);
}
// 店裡上面那一排：內用／外帶
function flModeBar(){
  if (!flCanHome()) return `<p class="fl-note">家裡的廚房有冰箱的話，可以外帶回家，晚一點再給娃娃吃。</p>`;
  const n = flBag().length;
  return `<div class="fl-mode" role="group" aria-label="內用還是外帶">
    <button type="button" data-flmode="eat" aria-pressed="${flMode === 'eat'}" class="${flMode === 'eat' ? 'on' : ''}">內用</button>
    <button type="button" data-flmode="home" aria-pressed="${flMode === 'home'}" class="${flMode === 'home' ? 'on' : ''}">外帶<small>放冰箱 ${n}／${FL_BAG_MAX}</small></button></div>`;
}
{
  const prev = stwPanel;
  stwPanel = function(s){
    const h = prev.apply(this, arguments);
    return FL_SHOP_KEY[s] && typeof h === 'string' ? flModeBar() + h : h;
  };
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-flmode]'); if (!b) return;
  flMode = b.dataset.flmode === 'home' ? 'home' : 'eat';
  if (typeof stwInPaint === 'function') stwInPaint();
});
// 出門再回來，從「內用」開始
if (typeof stwClose === 'function'){ const prev = stwClose; stwClose = function(){ flMode = 'eat'; return prev.apply(this, arguments); }; }

// 冰箱：多一格「買回來的」
const flFood = s => { const [key, n] = s.split('|'); return {key, n: +n > 1 ? 2 : 1}; };
function flIc(key){ const x = flAll().find(z => z.key === key); return x ? x.ic : ''; }
{
  const prev = kcFridge;
  kcFridge = function(){
    const r = prev.apply(this, arguments);
    const box = document.querySelector('#sheet .er-box'), b = flBag();
    if (!box || VISIT || (!b.length && flPick < 0)) return r;
    if (flPick >= b.length) flPick = -1;
    if (!kcData().f.length && b.length){ const p = box.querySelector('.kc-none'); if (p && /空的/.test(p.textContent)) p.textContent = '煮的菜都吃完了。點爐台，請娃娃再煮一點。'; }
    let h = `<p class="kc-lab">買回來的（${b.length}／${FL_BAG_MAX}）</p><div class="kc-grid">${b.map((s, i) => { const f = flFood(s), nm = fedName(f.key);
      return `<button class="kc-f ${i === flPick ? 'on' : ''}" data-flbag="${i}" aria-pressed="${i === flPick}" aria-label="${nm}，${FL_WHERE[f.key.split('.')[0]]}買的">${flIc(f.key)}<b>${nm.replace(/冰淇淋$/, '')}</b><small>${FL_WHERE[f.key.split('.')[0]]}</small></button>`; }).join('')}</div>`;
    if (flPick >= 0){
      const f = flFood(b[flPick]), who = kcDolls(), nm = fedName(f.key);
      h += `<p class="kc-lab">${nm}給誰吃</p><p class="fl-fx">${flFxText(f.key, f.n)}</p><div class="kc-who">${who.map(i => `<button class="kc-d" data-flfeed="${i.id}" aria-label="${DOLL_NAME[i.id]}"><img src="${SPR[i.id]}" alt=""><b>${DOLL_NAME[i.id]}</b></button>`).join('')}<button class="btn sm" data-flfeed="me">我自己吃</button></div>
        ${who.length ? '' : `<p class="kc-none">${kcSleepy() ? '這一間的娃娃都睡著了。' : '這一間沒有娃娃。'}可以自己吃，或帶一隻娃娃到冰箱這一間。</p>`}`;
    }
    box.insertAdjacentHTML('beforeend', h);
    return r;
  };
}
const FL_SAY = {
  c: ['捧著杯子，慢慢吹涼', '喝了一口，眼睛瞇起來', '喝到嘴邊沾了一圈'],
  i: ['一口咬下去，冰到眼睛瞇起來', '舔得好認真，滴到手上了', '慢慢吃，捨不得吃完'],
  nm: ['回家再吃也好好吃', '還溫溫的耶'],
  x: ['捧著熱熱的，好舒服', '甜甜的，好好吃'],
  n: ['回家再吃也好好吃', '還溫溫的耶'],
};
function flFeed(who){
  const b = flBag(), i = flPick;
  if (i < 0 || i >= b.length){ flPick = -1; kcFridge(); return; }
  const f = flFood(b[i]), nm = fedName(f.key), s = f.key.split('.')[0];
  if (who === 'me'){
    b.splice(i, 1); flPick = -1; flMark(f.key, 'me'); save(); $('#sheet').hidden = true;
    toast(`你${fedDrink(f.key) ? '喝' : '吃'}了${nm}`);
    return;
  }
  const it = kcIt(who); if (!it){ toast(`${DOLL_NAME[who] || '牠'}剛剛走開了，換一隻吧`); kcFridge(); return; }
  b.splice(i, 1); flPick = -1;
  fedSet(who, f.key, '', f.n);
  save(); $('#sheet').hidden = true;
  if (!REDUCE) roamIdle(it, 'jump');
  const L = FL_SAY[s] || ['好吃。'];
  roamSay(it, L[Math.floor(Math.random() * L.length)]);
  toast(`${DOLL_NAME[who]}${fedDrink(f.key) ? '喝' : '吃'}了${nm}`);
}
// 選了買回來的，就取消煮的那一份；反過來也一樣（kitchen.js 的點擊在後面，所以這裡用 capture 先處理）
$('#sheet').addEventListener('click', e => {
  if (e.target.closest('[data-kfood]')) flPick = -1;
  const t = e.target.closest('[data-flbag],[data-flfeed]'); if (!t) return;
  if (t.dataset.flbag !== undefined){ const i = +t.dataset.flbag; flPick = flPick === i ? -1 : i; kcPick = -1; kcFridge(); }
  else flFeed(t.dataset.flfeed);
}, true);

/* ---------- 三、今天吃飽飽（點娃娃身邊的小碗） ---------- */
function flFedSheet(){
  if (VISIT) return;
  const ds = DOLLS.filter(d => DOLL_N[d] && fedOf(d));
  const hm = t => { const x = new Date(t); return `${x.getHours()}:${String(x.getMinutes()).padStart(2, '0')}`; };
  const rows = ds.map(d => { const f = fedOf(d);
    return `<li><img src="${SPR[d]}" alt=""><span><b>${DOLL_NAME[d]}</b><small>${f.t ? hm(f.t) + ' ' : ''}${f.drink ? '喝' : '吃'}了${f.by && f.by !== d ? DOLL_NAME[f.by] + '煮的' : ''}${f.name}</small><em>${flFxText(f.key, f.n)}${f.n > 1 ? '（' + (f.key.startsWith('k.') ? '最喜歡的' : '今天的推薦') + '）' : ''}</em></span></li>`; }).join('');
  openSheet(`<div class="hd">${FED_BOWL}<span>今天吃飽飽</span></div>
    <div class="er-box">${rows ? `<ul class="fl-fed">${rows}</ul>` : '<p class="kc-none">今天還沒有娃娃吃東西。</p>'}
    <p class="fl-note">吃飽飽到今天結束，一天以最後吃的那一樣為準。冒險時跟人對戰才有用，遇到野生的夢獸不算。吃飽飽的娃娃也比較想出門旅行。</p>
    <button type="button" class="btn sm" data-flalbum>吃過的東西</button></div>`);
  evOpen = false; alOpen = false;
}
// 小碗本來不能點（pointer-events:none），這裡打開；按下去不算拖娃娃
document.addEventListener('pointerdown', e => { if (e.target.closest && e.target.closest('.it.doll .fed-ic')) e.stopPropagation(); }, true);
document.addEventListener('click', e => {
  if (e.target.closest && e.target.closest('.it.doll .fed-ic')){ e.stopPropagation(); e.preventDefault(); flFedSheet(); return; }
  if (e.target.closest && e.target.closest('[data-flalbum]')) openAlbum('food');
}, true);
// 點娃娃時的提示也寫升了什麼
fedTapTag = function(it){
  if (!it || it.guest || VISIT) return;
  const f = fedOf(it.id); if (!f || Date.now() - (FED_TAG[it.id] || 0) < 6e5) return;
  FED_TAG[it.id] = Date.now(); toast(`${DOLL_NAME[it.id]}吃飽飽：${f.name}・冒險${flUp(f.key, f.n)}`);
};

/* ---------- 相簿「吃過的東西」 ---------- */
function flAlbumTab(on){
  // 分母跟那一頁一樣：聖誕的東西只在聖誕期間或吃過才算（12/20 除錯：以前分頁鈕和頁面裡的數字對不上）
  const m = flAte(), L = flAll().filter(flShow(m)), n = L.filter(x => m[x.key]).length;
  return `<button type="button" class="al-ydb fl-tab ${on ? 'on' : ''}" data-al="food" aria-pressed="${!!on}"><span class="yd-phg">${FED_BOWL}</span><span>吃過的東西</span><small>${n} / ${L.length}</small></button>`;
}
function flAlbum(){
  const L = flAll(), m = flAte();
  const show = L.filter(flShow(m));
  const n = show.filter(x => m[x.key]).length;
  const groups = ['k', 'c', 'i', 'nm', 'x', 'n'].map(g => [g, show.filter(x => x.key.split('.')[0] === g)]).filter(([, a]) => a.length);
  return `<p class="fl-hi">吃過 ${n} / ${show.length} 樣。每一樣記下第一次是誰吃的。</p>` + groups.map(([g, a]) => `<div class="al-sec">${FL_WHERE[g]}</div><ul class="fl-grid">${a.map(x => {
    const r = typeof m[x.key] === 'string' ? m[x.key].split('|') : null;
    return `<li class="${r ? '' : 'no'}"><span class="fl-ic">${x.ic}</span><b>${x.name}</b>${r ? `<small>第一次：${flWho(r[0])}・${md(r[1])}</small>${+r[2] > 1 ? `<small>吃過 ${r[2]} 次</small>` : ''}` : `<small>${x.where}</small>`}<i class="fl-chip">冒險${flUp(x.key, 1)}</i></li>`;
  }).join('')}</ul>`).join('');
}
{
  const prev = albumPage;
  albumPage = function(d){ return d === 'food' ? flAlbum() : prev.apply(this, arguments); };
}
{
  const prev = openAlbum;
  openAlbum = function(d){
    const r = prev.apply(this, arguments);
    const after = document.querySelector('#sheet .al-ydb') || document.querySelector('#sheet .al-tabs');
    if (after && !document.querySelector('#sheet .fl-tab')) after.insertAdjacentHTML('afterend', flAlbumTab(alCur === 'food'));
    return r;
  };
}
// 「吃過的東西」那一頁左右滑不換娃娃（album.js 的滑動只認得 yd）
$('#sheet').addEventListener('pointerup', e => { if (alOpen && alCur === 'food') alX = null; }, true);

/* ---------- 兩台合在一起：吃過的取聯集，第一次取比較早的，次數取大的 ---------- */
{
  const prev = fedMerge;
  fedMerge = function(m, g){
    prev.apply(this, arguments);
    const ok = x => x && typeof x === 'object' && !Array.isArray(x);
    // 冰箱「買回來的」（kitchen.b）：付過錢的不能因為兩台合併不見（12/20 除錯：以前直接用雲端那份）。
    // 同一樣東西（含升幾階）取兩邊份數多的那一邊，最多 FL_BAG_MAX 份
    if (ok(g.kitchen) && Array.isArray(g.kitchen.b) && g.kitchen.b.length){
      if (!ok(m.kitchen)) m.kitchen = {};
      const mb = (Array.isArray(m.kitchen.b) ? m.kitchen.b : []).filter(s => typeof s === 'string'), cnt = {};
      mb.forEach(s => cnt[s] = (cnt[s] || 0) + 1);
      g.kitchen.b.forEach(s => { if (typeof s !== 'string') return; if (cnt[s] > 0) cnt[s]--; else mb.push(s); });
      m.kitchen.b = mb.slice(0, FL_BAG_MAX);
    }
    if (!ok(g.ate)) return;
    if (!ok(m.ate)) m.ate = {};
    for (const [k, s] of Object.entries(g.ate)){
      if (typeof s !== 'string') continue;
      const o = typeof m.ate[k] === 'string' ? m.ate[k].split('|') : null, x = s.split('|');
      if (!o){ m.ate[k] = s; continue; }
      const first = x[1] < o[1] ? x : o;
      m.ate[k] = `${first[0]}|${first[1]}|${Math.max(+o[2] || 1, +x[2] || 1)}`;
    }
  };
}

/* ---------- 樣式 ---------- */
{
  const s = document.createElement('style');
  s.textContent = `
.fl-mode{display:flex;gap:6px;margin:0 0 10px}
.fl-mode button{flex:1;border:0;border-radius:12px;padding:7px 6px;font:inherit;font-size:13px;font-weight:800;background:var(--p-card,#fff);color:var(--p-ink,#5a4650);box-shadow:0 2px 0 var(--p-edge,#ead9e2);cursor:pointer;display:flex;align-items:center;justify-content:center;gap:6px}
.fl-mode button small{font-size:10.5px;font-weight:700;opacity:.7}
.fl-mode button.on{background:var(--p-a1,#ff8a66);color:#fff;box-shadow:0 2px 0 var(--p-a1d,#d9735a)}
.fl-mode button:focus-visible{outline:3px solid var(--p-sun,#ffd66b);outline-offset:1px}
.fl-note{margin:6px 2px 8px;font-size:12px;line-height:1.6;opacity:.8}
.fl-fx{margin:-2px 2px 4px;font-size:12px;font-weight:800;color:#a8622a}
.it.doll .fed-ic{pointer-events:auto;cursor:pointer;width:26px;height:26px}
.it.doll .fed-ic::after{content:'';position:absolute;inset:-8px}
.it.doll .fl-up{position:absolute;left:50%;top:-4%;transform:translate(-50%,0);z-index:4;pointer-events:none;white-space:nowrap;font-style:normal;font-size:13px;font-weight:900;color:#a8622a;background:#fff3d6;border-radius:999px;padding:2px 9px;box-shadow:0 2px 0 #e7c79c;animation:flUp 2.5s ease-out forwards}
@keyframes flUp{0%{opacity:0;transform:translate(-50%,6px)}15%{opacity:1;transform:translate(-50%,0)}80%{opacity:1;transform:translate(-50%,-10px)}100%{opacity:0;transform:translate(-50%,-14px)}}
@media (prefers-reduced-motion:reduce){.it.doll .fl-up{animation:none;opacity:1}}
.fl-fed{list-style:none;margin:0 0 6px;padding:0;display:flex;flex-direction:column;gap:8px}
.fl-fed li{display:flex;align-items:center;gap:10px;background:var(--p-card,#fff);border-radius:12px;padding:6px 10px;box-shadow:0 2px 0 var(--p-edge,#ead9e2)}
.fl-fed img{width:42px;height:42px;object-fit:contain;flex:none}
.fl-fed span{display:flex;flex-direction:column;gap:1px;min-width:0}
.fl-fed b{font-size:14px}.fl-fed small{font-size:12px;opacity:.8}
.fl-fed em{font-style:normal;font-size:12px;font-weight:800;color:#a8622a}
.fl-hi{margin:0 2px 6px;font-size:12.5px;opacity:.8}
.fl-grid{list-style:none;margin:0 0 8px;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(96px,1fr));gap:6px}
.fl-grid li{background:var(--p-card,#fff);border-radius:12px;padding:6px 6px 7px;display:flex;flex-direction:column;align-items:center;gap:2px;text-align:center;box-shadow:0 2px 0 var(--p-edge,#ead9e2)}
.fl-grid .fl-ic svg{width:36px;height:36px;display:block}
.fl-grid b{font-size:12.5px}
.fl-grid small{font-size:10.5px;line-height:1.35;opacity:.75}
.fl-grid li.no .fl-ic{filter:grayscale(1);opacity:.35}
.fl-grid li.no b{opacity:.55}
.fl-chip{font-style:normal;margin-top:2px;padding:0 7px;border-radius:999px;background:#fff3d6;color:#a8622a;font-size:10.5px;font-weight:800}`;
  document.head.appendChild(s);
}
