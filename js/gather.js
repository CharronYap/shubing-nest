/* 雨天的熱飲、旅行回來的分享（2026-12-25，P2 第三項：隱藏事件）。
   使用者的改善計畫：「雨天熱飲聚會、旅行回來的分享」；小發現的規矩照 js/secret.js：畫面上看得到、有一句線索，沒有獎勵、沒有期限。
   一、雨天的熱飲 gaCocoa：下雨、這一間有桌子、有三隻以上在：一隻煮熱可可，兩三隻圍過來，桌上放一個冒煙的壺。
       點那個壺：起頭的那隻說你也有一杯，記進小發現。喝完桌上留一兩個杯子（js/trace.js）。
   二、旅行的照片 gaTell：旅行回來兩天內，牠找一兩隻朋友過來，說去了哪裡。地點、同行、土產、照片都從旅行紀錄拿（S.album.tv），沒有的不說。
       地上那張照片就是那一趟的合照，點了記進小發現，並打開旅行相簿的大圖。一趟只說一次。
       說過哪一趟記在 localStorage（跟帳號分開）shubingNest.tripTold，不進存檔、不上雲端；說完才記，半路被打斷之後再說。
   幾隻一起做事用 js/pallife.js 的 plStart；被點、被拖、開演、換房間都從 plEnd 收掉，壺和照片也在那裡拿走。不給幣。 */
Object.assign(SC_EGGS, {
  cocoa: ['雨天的熱飲', '下雨天，三隻以上待在有桌子的房間。桌上有東西冒煙的時候點一下。', '大家圍著桌子喝熱可可，也幫你留了一杯。'],
  trip: ['旅行的照片', '娃娃旅行回來的這兩天，會找朋友說去了哪裡。看到地上的照片就點一下。', '牠把旅行的合照拿出來，和朋友一起看。'],
});
const GA_POT = '<svg viewBox="0 0 48 50"><g class="ga-st" fill="none" stroke="#fffaf0" stroke-width="3" stroke-linecap="round"><path d="M17 13q-4-4 0-7t0-6"/><path d="M27 13q-4-4 0-7t0-6"/></g><path d="M36 27q9-1 9 6t-10 7" fill="none" stroke="#d96f50" stroke-width="4"/><path d="M8 26L2 21l4-3 6 5z" fill="#d96f50"/><path d="M8 22h29q3 25-6 25H14Q5 47 8 22z" fill="#ff8a66"/><path d="M8.500 31q14 5 28.500 0" fill="none" stroke="#fffaf0" stroke-width="3"/><path d="M7 22q0-6 15.500-6T38 22z" fill="#d96f50"/><circle cx="22.500" cy="15" r="3" fill="#fffaf0"/></svg>';
/* lead 起頭的說什麼｜join 圍過來的說什麼｜you 玩家點了壺，起頭的那隻說什麼 */
const GA_COCOA = {
  sloth:   {lead: '下雨了，我煮了熱可可喔。', join: '暖暖的，我慢慢喝喔。', you: '你也有一杯喔。'},
  egg:     {lead: '有熱的可以喝。不用出門。', join: '捧著就不想動了。', you: '你的在那邊。自己拿。'},
  dog:     {lead: '汪！熱可可！大家來喝！', join: '好喝好喝！還有嗎！', you: '汪！你也來喝！'},
  moodeng: {lead: '熱可可！！我先倒！！', join: '我的要滿滿的！！', you: '這杯給你！！快喝！！'},
  nyanko:  {lead: '哼，熱可可，本大爺分你們。', join: '太燙了。本大爺等一下。', you: '哼，這杯是你的。'},
  dino:    {lead: '嘿嘿，今天我請大家喝。', join: '我喝到長鬍子了，你看。', you: '嘿嘿，你的我沒有偷喝。'},
  snoopy:  {lead: '雨天配熱可可，好題材。', join: '這一杯，敬窗外的雨。', you: '讀者也有一杯。'},
  piggy:   {lead: '熱飲一人一杯，不收錢。', join: '免費的，那我要續杯。', you: '你這杯，記我帳上。'},
  platy:   {lead: '下雨天，要不要喝點熱的？', join: '大家一起喝，比較暖耶。', you: '我幫你留了一杯耶。'},
};
/* open 第一句 {p} 地點｜pic 拿照片出來｜sv 有帶土產 {s}｜ask 聽的說什麼｜mate 聽的那隻剛好是一起去的 */
const GA_TELL = {
  sloth:   {open: '我從{p}回來了喔。', pic: '你們看，這是在{p}拍的。', sv: '{s}也帶回來了，大家一起看。', ask: '聽起來好遠喔，會累嗎？', mate: '那天我也在喔，慢慢走的。'},
  egg:     {open: '去了{p}。用走的。', pic: '照片在這裡。我有睜眼睛。', sv: '帶了{s}回來。好重。', ask: '有地方可以躺嗎。', mate: '我也去了。不要再問了。'},
  dog:     {open: '汪！我去了{p}！', pic: '這張這張！這是在{p}！', sv: '還有{s}！我自己帶回來的！', ask: '下次帶我去！帶我去！', mate: '我也有去！汪！好好玩！'},
  moodeng: {open: '我去{p}了！！聽我說！！', pic: '看照片！！看我！！', sv: '{s}！！我帶回來的！！', ask: '為什麼沒有叫我！！', mate: '我也在！！我站在旁邊！！'},
  nyanko:  {open: '{p}，本大爺去過了。', pic: '照片准你們看一眼。', sv: '{s}，本大爺親自挑的。', ask: '那邊有什麼好吃的？', mate: '哼，那趟是本大爺帶路。'},
  dino:    {open: '嘿嘿，猜我去了哪裡。{p}！', pic: '這張照片，不要弄丟喔。', sv: '{s}是買的，不是偷的。', ask: '那裡可以躲起來嚇人嗎？', mate: '嘿嘿，我也在場。'},
  snoopy:  {open: '各位，{p}遊記，第一章。', pic: '請看插圖，就在{p}。', sv: '附上證物，{s}一個。', ask: '這個題材，借我寫一下。', mate: '這一段，我是目擊者。'},
  piggy:   {open: '我去了{p}，來報帳。', pic: '這張照片，要好好收著。', sv: '{s}，我有講價。', ask: '門票多少錢？', mate: '那趟的帳，我也有份。'},
  platy:   {open: '我去{p}了耶，要聽嗎？', pic: '這張是在{p}拍的，你們看。', sv: '{s}，我帶回來給大家看。', ask: '那邊有水可以游嗎？', mate: '我也去了，對不對？'},
};
const GA_DAYS = 2, GA_GAP = [480, 840];   // 回來幾天內會說；熱飲隔幾秒才會再有
let gaNext = Date.now() + 60000;
const gaKey = () => 'shubingNest.tripTold' + (typeof acctUid === 'function' && acctUid() ? '.u.' + acctUid() : '');
function gaTold(){ try { return ctxObj(JSON.parse(localStorage.getItem(gaKey()) || '{}')); } catch (e) { return {}; } }
function gaTellMark(d, k){ try { localStorage.setItem(gaKey(), JSON.stringify({...gaTold(), [d]: k})); } catch (e) {} }
// 最近那一趟，還沒說過、兩天內的：{k 哪一趟, p 地點, o 同行的（id）, s 土產名字, pic 合照}
function gaTrip(d){
  const l = ctxArr(ctxObj(ctxObj(S.album.tv).log)[d]).filter(x => typeof x === 'string' && ctxAgo(x) >= 0).sort();
  if (!l.length || typeof TV_PLACES === 'undefined') return null;
  const k = l[l.length - 1], [day, p, o, , , , s, id] = k.split('|'), P = TV_PLACES[p]; if (!P || ctxAgo(day) > GA_DAYS || gaTold()[d] === k) return null;
  const pic = id && ctxArr(S.album.tv.pics).find(x => x && x.id === id && TV_CARDS[x.p] && TV_CARDS[x.p][x.c]);
  return {k, p: P.short || P.name, o: DOLL_NAME[o] ? o : '', fam: o === 'fam', s: s && TV_SOUV[s] ? TV_SOUV[s].name : '', pic: pic || null};
}
/* ---------- 桌上的壺、地上的照片 ---------- */
let gaOn = null;   // {T 哪一組, el, f 壺在哪張桌子, x, y}
function gaPut(T, cls, html, label, at, fn){
  gaOff(); const el = document.createElement('button'); el.type = 'button'; el.className = 'fx ga ' + cls; el.innerHTML = html; el.setAttribute('aria-label', label);
  el.onclick = e => { e.stopPropagation(); fn(); }; gaOn = {T, el, r: roomId, ...at}; room.appendChild(el); gaPaint();
}
function gaOff(){ if (gaOn) gaOn.el.remove(); gaOn = null; }
function gaPaint(){
  const g = gaOn; if (!g) return; if (g.T.over || g.r !== roomId || VISIT || (g.f && !items.includes(g.f))){ gaOff(); return; }
  if (!g.el.isConnected) room.appendChild(g.el);
  const s = g.el.style, f = g.f; let x = g.x, y = g.y, w = g.w;
  if (f){ const h = sizeOf(f)[1]; x = f.x; s.top = roomY(f.y) - TR_DESK[f.id] * h + '%'; s.zIndex = zOf(f) + 2; w *= depth(f.y); }
  else { s.top = roomY(y) + '%'; s.zIndex = 21 + Math.round(y * 3); w *= depth(y); }
  s.left = x + '%'; s.width = w + '%';
}
/* ---------- 雨天的熱飲 ---------- */
function gaTable(){ const now = Date.now(), l = items.filter(o => o.kind === 'furn' && LIFE_TABLE.includes(o.id) && !(lifeUse[o.uid] > now)); return l.length ? plOne(l) : null; }
function gaCocoa(it, sure){
  if (!GA_COCOA[it.id] || ['yard', 'balcony'].includes(roomId) || skyWeather() !== 'rain') return false;
  if (!sure && (Date.now() < gaNext || Math.random() > (scHas('cocoa') ? .12 : .35))) return false;
  const f = gaTable(), l = trioLen(it).filter(o => GA_COCOA[o.id]); if (!f || l.length < 2) return false;
  const two = []; while (two.length < 3 && l.length){ const o = palPick(it, l); l.splice(l.indexOf(o), 1); if (two.every(q => !palMad(q, o))) two.push(o); }
  if (two.length < 2) return false;
  const who = [it, ...two], y = Math.min(94, f.y + 11), cx = Math.max(24, Math.min(76, f.x)), four = two.length > 2;
  gaNext = Date.now() + rnd(GA_GAP[0], GA_GAP[1]) * 1000; plNext = Math.max(plNext, gaNext);
  let T = null, got = false;
  const drink = o => { skfxProp(o.id, 'cocoa'); atSfx('cup'); roamSay(o, GA_COCOA[o.id].join); };
  const ok = plStart(who, [cbSpot(it, f, -1), cbSpot(two[0], f, 1), [four ? cx - 13 : cx, y], [cx + 13, y]], f, [
    [300, () => { T = plOn; roamSay(it, GA_COCOA[it.id].lead); atSfx('boil');
      gaPut(T, 'ga-pot', GA_POT, '桌上冒煙的壺', {f, w: 9}, () => { if (got) return; got = true; scFound('cocoa'); skfxMark(it.id, 'heart'); roamSay(it, GA_COCOA[it.id].you); }); }],
    ...two.map(o => [2800, () => drink(o)]),
    [2800, () => { skfxProp(it.id, 'cocoa'); who.forEach(o => skfxMark(o.id, 'heart')); }],
    [9000, () => { for (let i = 0; i < who.length; i++) for (let j = i + 1; j < who.length; j++) palBump(who[i].id, who[j].id, 1);
      [[it, -.18], [two[0], .16]].forEach(([o, dx]) => trAdd({k: 'cup', d: o.id, u: f.uid, f: f.id, dx})); }],
  ]);
  return ok;
}
/* ---------- 旅行回來的分享 ---------- */
function gaTell(it, sure){
  const L = GA_TELL[it.id]; if (!L || (!sure && (Date.now() < plNext || Math.random() > .4))) return false;
  const t = gaTrip(it.id); if (!t) return false;
  const l = trioLen(it).filter(o => GA_TELL[o.id]); if (!l.length) return false;
  const a = l.find(o => o.id === t.o) || palPick(it, l), rest = l.filter(o => o !== a && !palMad(a, o)), two = rest.length ? [a, palPick(it, rest)] : [a], who = [it, ...two];
  const spots = trioSpots(it, {}, null, two.length > 1 ? two : [a, a]).slice(0, who.length), say = s => roamSay(it, s.replace('{p}', t.p).replace('{s}', t.s));
  plNext = Date.now() + rnd(TRIO_GAP[0], TRIO_GAP[1]) * 1000;
  const reply = o => { skfxMark(o.id, 'spark'); roamSay(o, o.id === t.o || t.fam ? GA_TELL[o.id].mate : GA_TELL[o.id].ask); };
  return plStart(who, spots, null, [
    [300, () => { two.forEach(o => plLook(o, it)); say(L.open); }],
    ...(t.pic ? [[3000, () => { const x = t.pic, [cx, cy] = spots[0], y = Math.min(94, (cy + spots[1][1]) / 2 + 3); atSfx('paper'); say(L.pic);
      gaPut(plOn, 'ga-pic', tvCardHTML(x.p, x.c, String(x.ds).split('+'), true, typeof tvPicZ === 'function' ? tvPicZ(x) : 0, x.lk), '旅行的合照', {x: cx, y, w: 17},
        () => { scFound('trip'); tvTab = 'pic'; tvBig = ['pic', x.id]; tvPicN = 30; tvAlbumOpen(); const bx = $('#sheet .tv-album'); if (bx) bx.scrollTop = 0; }); }]] : []),
    ...two.map(o => [3000, () => reply(o)]),
    ...(t.s ? [[3000, () => { skfxMark(it.id, 'heart'); say(L.sv); }]] : []),
    [3000, () => { gaTellMark(it.id, t.k); who.forEach(o => skfxMark(o.id, 'heart')); two.forEach(o => palBump(it.id, o.id, 1)); }],
    [t.pic ? 7000 : 2000, () => {}],
  ]);
}
{
  const prevE = plEnd; plEnd = function(T){ const r = prevE.apply(this, arguments); if (gaOn && gaOn.T.over) gaOff(); return r; };
  const prevR = render; render = function(){ const r = prevR.apply(this, arguments); try { gaPaint(); } catch (e) { console.info('[gather]', e); } return r; };
  const prevA = roamAct;
  roamAct = function(it, st, canMove){
    try { if (canMove && !plOn && !VISIT && !window.PIC_LOCK && plFree(it) && (gaTell(it) || gaCocoa(it))) return; } catch (e) { console.info('[gather]', e); if (plOn) plEnd(plOn); }
    return prevA(it, st, canMove);
  };
}
