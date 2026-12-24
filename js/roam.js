/* 娃娃自己動（第一步，2026-11-26）
   娃娃是玩偶的照片，沒有走路的分解圖，所以移動是「一跳一跳」。每隻每隔一陣子自己決定做一件事：
   跳到別的位置、找空座位坐、去自己的專屬家具、原地小動作、自言自語；晚上自己找地方睡。個性在 js/roamdata.js。
   跟玩家的擺設怎麼並存：
   - 玩家擺的位置（存檔裡的 x、y、坐哪裡）是那隻娃娃的「家」，這裡完全不改它。娃娃晃到哪裡只記在記憶體（RS），
     畫的時候蓋過去而已；不存檔，也不會因為娃娃在動就觸發存檔或雲端寫入。重新打開從家開始。
   - 換房間再回來（2026-11-28 E）：從剛剛晃到的地方接著走（RSK 只記在記憶體）。坐的家具被移走、收起來的那隻從家開始；
     進出朋友家全部清掉，回自己家從家開始。正在塞進別隻裡的那隻（js/duo.js）照 duo 的規定從家開始。
   - 晃出去四到六次之後會自己回家（每次回家後重新抽）。
   - 玩家抓起一隻正在外面晃的娃娃：從牠現在的位置開始拖，放下去的地方變成新的家；只是點一下的話，家不變。
   - 剛被玩家拖過的娃娃先待一分鐘。
   - 玩家正在拖東西、剛動過收納架、開著面板時，全部停下來。拍照不停（2026-11-28）：照片照按下快門那一刻的畫面畫（js/photo.js）。
   - 同時在移動的上限：這一間有四隻以上是四隻，不然全部都可以（2026-11-28 F）。裝置開了「減少動態效果」的話不移動，只冒字。
   - 白天多跳一點（2026-11-28 F，使用者選「多一倍」）：間隔 ROAM_EVERY 縮短、比重 ROAM_W 讓 move 最大、talk 降低、
     發呆時照 ROAM_JUMP 的機會原地跳（坐著也可以跳）、坐上專屬家具待 20～40 秒、點家具或收納架只停 5 秒。
     ROAM_W 蓋過 js/roamdata.js 的 ROAM_P[].w，那個檔不改。
   - 小屋地圖最下面有開關「讓娃娃自己玩」，預設開，只記在這台裝置。
   去朋友家時朋友的娃娃也會動，只是畫面效果，不寫任何資料。
   來過夜的客人（2026-11-27）：不在 items 裡，js/stay.js 另外畫。用一隻「假娃娃」{kind:'doll', id, x, y, uid:'g…', guest:1} 進這一套，
   x、y 是雲端上的位置（牠的家）。在牠現在那一間（js/stay.js 的 stayRoomOf，換房間在 stay.js 做）、不去坐別隻的專屬家具、不去躲、不串門子；其他跟家裡的娃娃一樣。 */
const ROAM_KEY = 'shubingNest.roam';
let roamOn = true;
try { roamOn = localStorage.getItem(ROAM_KEY) !== '0'; } catch (e) {}
const RS = {};                 // uid → {x, y, sit, seat, busy, next, trips, rest, …}；x 是 null = 在家
let roamHold = 0, roamTimer = 0;
let roamFree = false;        // 故意靠著家具的移動（去坐、龍龍去躲）：js/seen.js 不要把落點換掉
const rnd = (a, b) => a + Math.random() * (b - a);
let roamGuests = () => (typeof stayRoamList === 'function' ? stayRoamList() : []);   // 來過夜的客人（js/stay.js）
const roamEvery = () => [...items.filter(i => i.kind === 'doll'), ...roamGuests()];   // 這一間看得到的每一隻（含客人）
const roamHas = it => items.includes(it) || roamGuests().includes(it);
let roamDolls = () => [...items.filter(i => i.kind === 'doll' && ROAM_P[i.id]), ...roamGuests().filter(i => ROAM_P[i.id])];   // 第二步（js/roam2.js）會再包一層：出門去隔壁的不算
const roamTripMax = () => 4 + Math.floor(Math.random() * 3);   // 晃幾次就回家：4～6，每次回家後重抽
const roamSt = it => (RS[it.uid] = RS[it.uid] || {x: null, y: null, sit: null, seat: 0, busy: false, next: Date.now() + rnd(4, 12) * 1000, trips: 0, tripMax: roamTripMax(), rest: 0});
const roamAway = st => !!st && (st.x !== null || st.sit !== null);
// 這隻現在畫在哪裡（在外面晃就是晃到的位置，不然就是家）
function roamPos(it){
  const st = RS[it.uid];
  if (st && st.sit !== null){ const f = items.find(o => o.uid === st.sit && o.kind === 'furn'); if (f){ const [x, y] = seatPos(f, st.seat); return [x, y + .5, f]; } st.sit = null; }
  if (st && st.x !== null) return [st.x, st.y, null];
  return [it.x, it.y, it.sit ? items.find(o => o.uid === it.sit) : null];
}
// 把一隻娃娃畫到牠現在該在的地方（只動畫面上的元素，不動存檔）
function roamApply(it, el){
  const st = RS[it.uid];
  if (!el || !roamAway(st)) return false;
  const [x, y, f] = roamPos(it);
  if (!roamAway(st)) return false;   // 坐的家具被收走了：回到家
  const v = {kind: 'doll', id: it.id, x, y, sit: f ? f.uid : null, seat: st.seat, uid: it.uid};
  el.style.left = x + '%'; el.style.top = roomY(y) + '%'; el.style.width = sizeOf(v)[0] + '%';
  el.style.zIndex = f ? zOf(f) + 1 + st.seat : 20 + Math.round(y * 3) + 1;
  el.classList.toggle('sit', !!f); el.classList.toggle('breathe', !f);
  [...el.classList].forEach(c => { if (c.startsWith('sp-')) el.classList.remove(c); });
  if (f && FURN[f.id].own === it.id && !it.guest) el.classList.add('sp-' + f.id);
  return true;
}
/* 同一個位置不能有兩隻：自己晃去坐的那隻，碰到存檔裡坐在那裡的（玩家剛拖上去、旅行或過夜回來坐回原位）
   或另一隻也晃去坐同一格的，就讓晃去的那隻起來回家。不然兩隻畫在同一個點、層級一樣，後面那隻整個被蓋住 */
function roamUnstack(){
  const all = roamEvery();
  all.forEach((o, i) => {
    const st = RS[o.uid]; if (!st || st.sit === null) return;
    const k = st.seat || 0;
    // 兩隻都是晃去的：排前面的留著，後面的起來
    const clash = all.some((p, j) => p !== o && ((p.sit === st.sit && (p.seat || 0) === k) || (j < i && RS[p.uid] && RS[p.uid].sit === st.sit && (RS[p.uid].seat || 0) === k)));
    if (clash) roamHome(o);
  });
}
function roamPaint(){
  roamUnstack();
  room.querySelectorAll('.it.doll').forEach(el => { const it = items.find(i => String(i.uid) === el.dataset.u); if (it) roamApply(it, el); });
  roamGuests().forEach(it => roamApply(it, elFor(it)));
}
// 回到家：把蓋過去的位置拿掉，照存檔的樣子畫回去
function roamHome(it){
  const st = RS[it.uid]; if (!st) return;
  clearTimeout(st.timer); st.busy = false; st.x = null; st.y = null; st.sit = null; st.trips = 0; st.tripMax = roamTripMax();
  const el = it.guest ? elFor(it) : room.querySelector(`.it[data-u="${it.uid}"]`);
  if (!el) return;
  el.style.transition = ''; const b = el.querySelector('.body'); if (b) b.classList.remove('roam-hop');
  // 照存檔的樣子畫回去。不叫 render()：它會順便存檔，娃娃自己回家不應該觸發存檔
  el.style.left = it.x + '%'; el.style.top = roomY(it.y) + '%'; el.style.width = sizeOf(it)[0] + '%'; el.style.zIndex = zOf(it);
  el.classList.toggle('sit', !!it.sit); el.classList.toggle('breathe', !it.sit);
  if (typeof furnSpecial === 'function') furnSpecial();
  roamPaint();
}
function roamReset(){ Object.keys(RS).forEach(k => { clearTimeout(RS[k].timer); clearTimeout(RS[k].lifeT); delete RS[k]; }); }

/* ---------- 一跳一跳 ---------- */
function roamHopTo(it, tx, ty, done){
  if (it.guest && !elFor(it)) return;   // 客人還沒畫出來
  const st = roamSt(it), P = ROAM_P[it.id], el = elFor(it), [sx, sy] = roamPos(it);
  st.sit = null; st.x = sx; st.y = sy; st.busy = true;
  const n = Math.max(1, Math.ceil(Math.hypot(tx - sx, (ty - sy) * .8) / 10));
  let i = 0;
  const end = ok => { const b = el.querySelector('.body'); if (b) b.classList.remove('roam-hop'); el.style.transition = ''; st.busy = false; if (ok && done) done(); };
  const step = () => {
    if (!el.isConnected || RS[it.uid] !== st || st.x === null){ end(false); return; }
    i++;
    st.x = sx + (tx - sx) * i / n; st.y = sy + (ty - sy) * i / n;
    el.style.transition = `left ${P.hop}ms linear, top ${P.hop}ms linear`;
    roamApply(it, el);
    const b = el.querySelector('.body');
    b.style.setProperty('--hop', P.high ? '-52%' : '-26%'); b.style.setProperty('--hopt', P.hop + 'ms');
    b.classList.remove('roam-hop'); void b.offsetWidth; b.classList.add('roam-hop');
    if (typeof amb !== 'undefined' && amb.step) amb.step(P.hop * .92);   // 落地的腳步聲（js/ambient.js）
    st.timer = setTimeout(i < n ? step : () => end(true), P.hop + 40);
  };
  step();
}
const roamSeatTaken = (f, k, me) => roamEvery().some(o => o.uid !== me && ((o.sit === f.uid && o.seat === k) || (RS[o.uid] && RS[o.uid].sit === f.uid && RS[o.uid].seat === k)))
  || (typeof bunkTaken === 'function' && bunkTaken(f, k));   // 別間來睡的（js/bunk.js）
// 晚上睡哪裡：這件家具對這隻有多適合睡（js/roamdata.js），越大越好；0 是不睡那裡
function roamSleepScore(it, f){
  const base = typeof ROAM_SLEEP_SPOT !== 'undefined' && f.id in ROAM_SLEEP_SPOT ? ROAM_SLEEP_SPOT[f.id] : (f.id === 'bed' ? 10 : 1);
  const fav = typeof ROAM_SLEEP_FAV !== 'undefined' && ROAM_SLEEP_FAV[it.id] ? ROAM_SLEEP_FAV[it.id][f.id] || 0 : 0;
  return base + fav;
}
const roamSleepFar = (it, f) => { const [x, y] = roamPos(it); return Math.hypot(f.x - x, f.y - y); };
function roamSeats(it, want){
  const out = [];
  items.forEach(f => { if (f.kind !== 'furn' || !FURN[f.id].seats) return; if (want && !want(f)) return; FURN[f.id].seats.forEach((_, k) => { if (!roamSeatTaken(f, k, it.uid)) out.push([f, k]); }); });
  return out;
}
function roamSitOn(it, f, k){
  const [x, y] = seatPos(f, k), st = roamSt(it);
  roamFree = true;
  try { roamHopTo(it, x, Math.max(56, Math.min(95, y)), () => { if (roamSeatTaken(f, k, it.uid) || !items.includes(f)) return; st.x = null; st.y = null; st.sit = f.uid; st.seat = k; roamApply(it, elFor(it)); }); }
  finally { roamFree = false; }
}
function roamSay(it, text){
  const [x, y] = roamPos(it), st = RS[it.uid], o = {kind: 'doll', id: it.id, x, y, sit: (st && st.sit) || it.sit};
  // 客人頭上有名牌（js/stay.js）：泡泡要放在名牌上面，不然看不出是哪一隻在講（js/main.js 的 sayFit 會用 tagH）
  if (it.guest){ const el = elFor(it), t = el && el.querySelector('.st-tag'); if (t) o.tagH = t.offsetHeight; }
  say(o, text);
}
/* 不要每次都一樣（2026-11-28）：
   - 台詞：每隻最近講過的 4 句記在這台裝置（localStorage），抽的時候避開。只是畫面效果，不進存檔、不上雲端。
   - 小動作：蛋黃哥多一種歪頭看、火腿多一種轉一圈（個性資料在 js/roamdata.js，這裡只補，不改那個檔）。 */
const ROAM_RECENT_KEY = 'shubingNest.roamRecent', ROAM_RECENT_N = 4;
const ROAM_IDLE_ADD = {egg: ['look'], piggy: ['spin']};
let roamRecent = {};
try { const o = JSON.parse(localStorage.getItem(ROAM_RECENT_KEY) || '{}'); if (o && typeof o === 'object' && !Array.isArray(o)) roamRecent = o; } catch (e) {}
function roamLine(id, avoid){
  const L = ROAM_LINES[id]; if (!L || !L.length) return '';
  const r = Array.isArray(roamRecent[id]) ? roamRecent[id] : [];
  let c = L.filter(s => !r.includes(s) && s !== avoid);
  if (!c.length) c = L.filter(s => s !== avoid);
  if (!c.length) c = L;
  const s = c[Math.floor(Math.random() * c.length)];
  roamRecent[id] = [...r.filter(x => x !== s), s].slice(-ROAM_RECENT_N);
  try { localStorage.setItem(ROAM_RECENT_KEY, JSON.stringify(roamRecent)); } catch (e) {}
  return s;
}
const roamIdles = id => [...(ROAM_P[id] ? ROAM_P[id].idle : []), ...(ROAM_IDLE_ADD[id] || [])];
function roamIdle(it, kind){
  const el = elFor(it); if (!el) return;
  const b = el.querySelector('.body'), c = 'roam-' + kind;
  b.classList.remove(c); void b.offsetWidth; b.classList.add(c);
  setTimeout(() => b.classList.remove(c), 1500);
}

/* ---------- 每隻自己決定做什麼 ---------- */
/* 白天多跳一點（2026-11-28 F）：比重蓋過 js/roamdata.js 的 ROAM_P[].w（那個檔不改）。
   每隻 move 都是最大的，talk 降低；個性照舊：皮蛋、彈跳豬最常跳，薯餅、蛋黃哥最少。沒列在這裡的娃娃用 ROAM_P 原本的。
   ROAM_JUMP：抽到發呆時，有多少機會是原地跳（坐著也可以跳）。 */
const ROAM_W = {
  sloth:   {move: 3, sit: 1.5, own: 1.5, idle: 2.5, talk: 1.5},
  egg:     {move: 3, sit: 1.5, own: 2, idle: 2.5, talk: 1.5},
  dog:     {move: 5, follow: 2, sit: 1, own: 1, idle: 4.5, talk: 1},
  moodeng: {move: 5, sit: 1, own: 1.5, idle: 4.5, talk: 1},
  nyanko:  {move: 4, sit: 2, own: 2, idle: 3.5, talk: 1},
  dino:    {move: 4, hide: 2, follow: 1.5, sit: 1, own: 1.5, idle: 3.5, talk: 1},
  snoopy:  {move: 4, sit: 2, own: 2, idle: 3.5, talk: 1},
  piggy:   {move: 4, sit: 1, own: 1.5, idle: 3.5, talk: 1.5},
  platy:   {move: 3, follow: 2, sit: 1.5, idle: 3, talk: .8}
};
const ROAM_JUMP = {sloth: .25, egg: .2, dog: .5, moodeng: .6, nyanko: .3, dino: .45, snoopy: .3, piggy: .3, platy: .2};
function roamPaused(){
  return !roamOn || document.hidden || (typeof page !== 'undefined' && page !== 'room') || (typeof yardOn !== 'undefined' && yardOn) || !!drag
    || !$('#sheet').hidden || !$('#cover').hidden || !!screen.querySelector('.over:not(.phov)') || Date.now() < roamHold;   // 拍照、拍完的預覽（.phov）不停
}
/* 專屬家具（2026-11-28 修）：
   - 坐在自己的專屬家具上時不再抽 own（以前 roamSeatTaken 把自己坐的位子算成空位，會在原地一直重跳）。
   - 晃過去坐上之後待 20～40 秒才離開（2026-11-28 F，原本 60～120 秒），這段時間可以原地跳；離開後 3～5 分鐘內不再去。玩家本來就擺在專屬家具上的（在家）不限制。
   - own 跟其他出門的動作一樣 trips++，晃夠了真的會回家。 */
const roamOwnOf = (it, uid) => uid !== null && uid !== undefined && items.some(f => f.uid === uid && f.kind === 'furn' && FURN[f.id].own === it.id);
const roamOwnStay = (it, st) => !!st && st.sit !== null && !!st.ownAt && Date.now() < st.ownAt + st.ownStay && roamOwnOf(it, st.sit);   // js/roam2.js 也會看
function roamAct(it, st, canMove){
  const P = ROAM_P[it.id];
  const w = Object.assign({}, ROAM_W[it.id] || P.w);
  if (!canMove || REDUCE) ['move', 'sit', 'own', 'follow', 'hide'].forEach(k => delete w[k]);
  if (REDUCE) delete w.idle;
  const now = Date.now();
  const onOwn = roamOwnOf(it, st.sit) || (!roamAway(st) && roamOwnOf(it, it.sit));   // 現在坐在自己的專屬家具上（晃過去的或本來就在家）
  const stay = roamOwnStay(it, st);
  if (st.ownOn && !roamOwnOf(it, st.sit)){ st.ownOn = false; st.ownOff = now; st.ownCool = rnd(180, 300) * 1000; }   // 剛離開（或沒坐成）：開始冷卻
  const own = it.guest || onOwn || st.ownOn || now < (st.ownOff || 0) + (st.ownCool || 0) ? [] : roamSeats(it, f => FURN[f.id].own === it.id);   // 客人不去坐專屬家具
  if (!own.length) delete w.own;
  const seats = w.sit ? roamSeats(it, f => !FURN[f.id].own) : [];   // 自己的專屬家具只從 own 去（才有待多久、冷卻）
  if (!seats.length) delete w.sit;
  const others = roamDolls().filter(o => o !== it);
  if (!others.length) delete w.follow;
  const cover = items.filter(f => f.kind === 'furn' && !FURN[f.id].wall && !FURN[f.id].floor);
  if (!cover.length || it.guest) delete w.hide;
  if (stay){ delete w.move; delete w.follow; delete w.hide; delete w.sit; }   // 剛坐上自己的專屬家具：多待一下
  if (!st.acted && w.own) w.own /= 2;                 // 重新打開、換房間後的第一個動作：少一點直接跳去專屬家具
  if (st.lastAct && w[st.lastAct]) w[st.lastAct] /= 2;   // 同一個動作不要連著來
  st.acted = true;
  // 晃出去夠久了：回家
  if (st.trips >= (st.tripMax || 3) && canMove && !REDUCE && !stay){
    const hf = it.sit ? items.find(o => o.uid === it.sit && o.kind === 'furn') : null, [hx, hy] = hf ? seatPos(hf, it.seat) : [it.x, it.y];
    // 家（玩家擺的位置）如果會被家具擋住，就不回去了，繼續在看得到的地方晃（js/seen.js）
    if (!hf && typeof seenHidden === 'function' && seenHidden(it.id, hx, hy)){ st.trips = 0; st.tripMax = roamTripMax(); }
    else { roamFree = !!hf; try { roamHopTo(it, hx, Math.max(40, hy), () => roamHome(it)); } finally { roamFree = false; } st.trips = 0; st.tripMax = roamTripMax(); return; }
  }
  const keys = Object.keys(w); if (!keys.length) return;
  let r = Math.random() * keys.reduce((a, k) => a + w[k], 0), act = keys[0];
  for (const k of keys){ r -= w[k]; if (r <= 0){ act = k; break; } }
  st.lastAct = act;
  const [x, y] = roamPos(it);
  if (act === 'move'){ st.trips++; if (Math.random() < .5) roamWalk(it, st, x, y); else roamHopTo(it, Math.max(10, Math.min(90, x + rnd(-28, 28))), Math.max(60, Math.min(94, y + rnd(-14, 14)))); }
  else if (act === 'sit'){ st.trips++; const [f, k] = seats[Math.floor(Math.random() * seats.length)]; roamSitOn(it, f, k); }
  else if (act === 'own'){ st.trips++; st.ownOn = true; st.ownAt = Date.now(); st.ownStay = rnd(20, 40) * 1000; const [f, k] = own[0]; roamSitOn(it, f, k); }
  else if (act === 'follow'){ st.trips++; const o = typeof palPick === 'function' ? palPick(it, others) : others[Math.floor(Math.random() * others.length)], [ox, oy] = roamPos(o); roamHopTo(it, Math.max(10, Math.min(90, ox + (ox > 50 ? -9 : 9))), Math.max(60, Math.min(94, oy + 1))); }
  else if (act === 'hide'){
    // 躲在家具後面：故意被擋住，躲一下就出來（js/seen.js 過 7 秒會讓牠跳到看得到的地方）
    st.trips++; const f = cover[Math.floor(Math.random() * cover.length)];
    roamFree = true;
    try { roamHopTo(it, Math.max(10, Math.min(90, f.x + rnd(-3, 3))), Math.max(58, Math.min(92, f.y - 2)), () => { st.hid = Date.now(); }); } finally { roamFree = false; }
    st.hid = Date.now();
  }
  else if (act === 'idle'){
    // 照 ROAM_JUMP 的機會原地跳，坐著也可以（2026-11-28 F）；不然從原本的小動作裡挑
    const list = roamIdles(it.id).filter(k => k !== 'jump');
    if (Math.random() < (ROAM_JUMP[it.id] || 0) || !list.length) roamIdle(it, 'jump');
    else roamIdle(it, list[Math.floor(Math.random() * list.length)]);
  }
  else if (act === 'talk'){ const s = roamLine(it.id, st.last, it); st.last = s; if (s) roamSay(it, s); }
}
/* 走遠一點（2026-11-28）：move 有一半是在整個地板上挑一個點。離得遠的話，先跳到半路停一下再走完，像在散步。
   落點一樣會經過 js/seen.js（被家具擋住就換位置）。半路停的時候有別的事插進來（被拖、回家、去坐、睡覺、停下來），就留在半路。 */
const roamCap = () => { const n = roamDolls().length; return n >= 4 ? 4 : Math.max(1, n); };   // 同時在跳的上限（2026-11-28 F：4 隻以上 4 隻，不然全部）
const roamMoving = () => roamDolls().filter(d => RS[d.uid] && RS[d.uid].busy).length;
function roamWalk(it, st, x, y){
  const tx = rnd(10, 90), ty = rnd(60, 94);
  if (Math.hypot(tx - x, (ty - y) * .8) < 30){ roamHopTo(it, tx, ty); return; }
  const mx = Math.max(10, Math.min(90, (x + tx) / 2 + rnd(-8, 8))), my = Math.max(60, Math.min(94, (y + ty) / 2 + rnd(-6, 6)));
  roamHopTo(it, mx, my, () => {
    if (RS[it.uid] !== st) return;
    const px = st.x, py = st.y, wait = rnd(1, 2.5) * 1000;
    st.next = Math.max(st.next, Date.now() + wait + 1000);
    st.timer = setTimeout(() => {
      if (RS[it.uid] !== st || st.x !== px || st.y !== py || st.sit !== null || st.busy || !roamHas(it)) return;
      if (roamPaused() || REDUCE || roamMoving() >= roamCap() || (typeof asleep === 'function' && asleep(it.id))) return;
      roamHopTo(it, tx, ty);
    }, wait);
  });
}
/* 已經睡著的，一出現就在睡的地方（2026-12-04 使用者回報：每次重新整理房間，已經睡著的娃娃又把之前的動作做一次）
   原因：RS 只在記憶體，重新整理、換房間、去朋友家回來都從家開始（在原地睡的那隻換房間也不會記進 RSK），
   晚上 roamTick 看到「還沒睡」就從家再走一次去床上。
   現在分兩種：
   - 這一次畫這一間時已經是睡覺時間（重新整理、換房間回來、去朋友家回來、半夜打開）：直接放到睡的地方、直接睡著，不走、不跳。
   - 在看的時候天黑了（這一隻在這一間醒著被看過，st.awake）：照舊自己走過去，走到了就睡。
   睡哪裡：先看這台記的（localStorage ROAM_SLEEP_KEY，只記這一晚哪一間哪一隻睡哪個位子；只是畫面，不進存檔、不上雲端，讀不到就算了），
   那件家具還在、位子空著就睡那裡；沒記的照 roamTick 的挑法（分數高的、近的）挑一個，都沒有就在原地睡。去朋友家不讀也不記。
   關掉「讓娃娃自己玩」的在原地睡。減少動態效果的直接出現在床上（2026-12-22，以前是在原地睡）。 */
const ROAM_SLEEP_KEY = 'shubingNest.sleepAt';
const roamNight = () => { const d = new Date(); if (d.getHours() < WAKE_AT) d.setDate(d.getDate() - 1); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); };
function roamSleepMem(){
  try { const o = JSON.parse(localStorage.getItem(ROAM_SLEEP_KEY) || 'null'); return o && o.n === roamNight() && o.s && typeof o.s === 'object' ? o.s : {}; } catch (e) { return {}; }
}
function roamSleepSave(it, v){
  if (VISIT || window.PIC_LOCK || it.guest) return;
  try { const s = roamSleepMem(), r = s[roomId] = s[roomId] && typeof s[roomId] === 'object' ? s[roomId] : {}; r[it.uid] = v; localStorage.setItem(ROAM_SLEEP_KEY, JSON.stringify({n: roamNight(), s})); } catch (e) {}
}
const roamSleepOk = (it, f) => (!FURN[f.id].own || (FURN[f.id].own === it.id && !it.guest)) && roamSleepScore(it, f) > 0;
/* 在不在床上（2026-12-22 使用者：「娃娃睡覺的時候不會找床還是沙發睡覺，他們會在原地睡」）
   原因：以前「睡了」只記一次，而且只看存檔裡有沒有座位。這幾種情況會睡在原地，之後也不再找：
   平常坐沙發、天黑時剛好晃到地上；走去床的半路被打斷（房間重畫）；天黑時剛好坐在凳子上；睡著後床被收走；晚上被抱到地上。
   現在每一輪都看牠是不是真的在能睡的位子上，沒有就再去一次。玩家自己放在凳子上的不動牠。 */
const roamKey = (u, k) => u + ':' + (k || 0);
const roamFurn = u => items.find(o => o.kind === 'furn' && String(o.uid) === String(u) && FURN[o.id] && FURN[o.id].seats);
const roamMemOf = it => { const m = !VISIT && !it.guest ? (roamSleepMem()[roomId] || {})[it.uid] : ''; return typeof m === 'string' && m.includes(':') ? m : ''; };
function roamInBed(it, st){
  if (st.sit !== null){ const f = roamFurn(st.sit); return !!f && (st.sleepTo === roamKey(st.sit, st.seat) || roamSleepScore(it, f) > 0); }
  if (st.x !== null || !it.sit) return false;
  const f = roamFurn(it.sit); if (!f) return false;
  if (roamSleepOk(it, f)) return true;
  const m = roamMemOf(it); return !st.nap && (!m || m === roamKey(it.sit, it.seat));   // 今晚睡在別的地方，被抱到凳子上的：不算
}
/* 去哪裡睡：被吵醒的回原本睡的位子（st.nap，js/wake.js）→ 今晚記的位子 → 玩家放牠坐的位子（回傳 'home'）→ 分數高的、近的。都沒有回 null。
   going：別隻正在走過去的位子，先跳過 */
function roamBed(it, st, going){
  const open = (u, k) => { const f = roamFurn(u); return f && FURN[f.id].seats[+k || 0] && !roamSeatTaken(f, +k || 0, it.uid) && !(going && going.has(roamKey(u, k))) ? [f, +k || 0] : null; };
  if (st.nap && st.nap.sit != null){ const n = open(st.nap.sit, st.nap.seat); if (n) return n; }
  const m = roamMemOf(it);
  if (m){ const [u, k] = m.split(':'), n = open(u, k); if (n && roamSleepOk(it, n[0])) return n; }
  if (it.sit && !st.nap && roamAway(st) && roamFurn(it.sit)) return 'home';
  return roamSeats(it, f => roamSleepOk(it, f)).filter(([f, k]) => !(going && going.has(roamKey(f.uid, k))))
    .sort((a, b) => roamSleepScore(it, b[0]) - roamSleepScore(it, a[0]) || roamSleepFar(it, a[0]) - roamSleepFar(it, b[0]))[0] || null;
}
// 直接出現在睡的地方，不走、不跳（關掉「讓娃娃自己玩」的在原地睡）
function roamSleepFirst(it, st){
  st.slept = true; clearTimeout(st.timer); st.busy = false;
  if (!roamOn || roamInBed(it, st)) return;
  const b = roamBed(it, st), n = st.nap; st.nap = null;
  if (b === 'home'){ roamHome(it); return; }
  if (b){ st.x = null; st.y = null; st.sit = b[0].uid; st.seat = b[1]; st.sleepTo = roamKey(b[0].uid, b[1]); roamSleepSave(it, st.sleepTo); }
  else if (n && n.sit == null){ st.sit = null; st.x = n.x; st.y = n.y; }
  else return;
  roamApply(it, elFor(it));
}
// 畫一間的時候（load 之後）：這一間已經睡著的先放好，不等下一輪 roamTick（不然會先在家出現一下再跳過去）
function roamSleepAll(){
  if (typeof asleep !== 'function') return;
  // 記得睡哪裡的先放，才不會被沒記的搶走位子
  const L = roamDolls().filter(it => asleep(it.id) && !(RS[it.uid] && RS[it.uid].slept && roamInBed(it, RS[it.uid])));
  const has = it => !!roamMemOf(it);
  [...L.filter(has), ...L.filter(it => !has(it))].forEach(it => { try { roamSleepFirst(it, roamSt(it)); } catch (e) { console.info('[roam] 睡覺的位子', e); } });
}
// 兩個動作之間隔幾秒（2026-11-28 F；js/roamdata.js 的 every 不改，這裡蓋過去）
// 規格原本寫皮蛋 2～4、彈跳豬 3～5、龍龍 3～6、貓咪老師／史努比／火腿 4～7、薯餅 8～14、蛋黃哥 10～16 秒，
// 照那個值實測客廳薯餅＋火腿白天 83 秒跳 16～17 次，超過研究對話的驗收範圍 8～14 次（move 一半是兩段跳、還有 meet 和回家），
// 所以全部拉長 1.5 倍，快慢的順序不變。以驗收次數為準。
const ROAM_EVERY = {sloth: [12, 21], egg: [15, 24], dog: [3, 6], moodeng: [4.5, 7.5], nyanko: [6, 10.5], dino: [4.5, 9], snoopy: [6, 10.5], piggy: [6, 10.5], platy: [7, 12]};
// 吃飽飽（js/food.js）：吃完一小時內走路比較輕快，多久動一次乘 0.75
const roamEveryOf = id => { const v = ROAM_EVERY[id] || ROAM_P[id].every.map(v => v / 3); return typeof fedNow === 'function' && fedNow(id) ? v.map(x => x * .75) : v; };
function roamTick(){
  if (roamPaused()) return;
  const now = Date.now(), dolls = roamDolls();
  let moving = dolls.filter(d => RS[d.uid] && RS[d.uid].busy).length;
  const cap = roamCap();
  for (const it of dolls){
    const st = roamSt(it);
    if (st.busy || now < st.rest) continue;
    if (typeof asleep === 'function' && asleep(it.id)){
      if (!st.slept && !st.awake && !st.nap){ roamSleepFirst(it, st); continue; }   // 一出現就已經是睡覺時間：直接在睡的地方（上面）
      // 晚上：還沒坐著的，自己找一個適合睡的空位（js/roamdata.js 的 ROAM_SLEEP_SPOT、ROAM_SLEEP_FAV：床、懶骨頭分數高，
      // 凳子、木箱是 0 不睡；每隻有自己最喜歡睡的地方），一樣分數挑近的，之後就不動了。都沒有就在原地睡
      // 同時在走的已經滿了：有好位子的先別睡，下一輪再走過去（以前這時候就直接在原地睡了，娃娃一多就大多睡在原地）。
      // 別隻正在走過去的位子先跳過，不然兩隻會搶同一個
      if (!roamInBed(it, st)){
        if (REDUCE) roamSleepFirst(it, st);
        else {
          const going = new Set(dolls.filter(o => o !== it && RS[o.uid] && RS[o.uid].busy && RS[o.uid].sleepTo).map(o => RS[o.uid].sleepTo));
          const b = roamBed(it, st, going), n = st.nap;
          if (b || (n && n.sit == null)){
            if (moving >= cap) continue;
            moving++; st.slept = true;
            if (b === 'home'){ const [hx, hy] = seatPos(roamFurn(it.sit), it.seat || 0); st.sleepTo = null; roamFree = true; try { roamHopTo(it, hx, Math.max(40, hy), () => roamHome(it)); } finally { roamFree = false; } }
            else if (b){ st.sleepTo = roamKey(b[0].uid, b[1]); roamSitOn(it, b[0], b[1]); roamSleepSave(it, st.sleepTo); }
            else { st.nap = null; roamHopTo(it, n.x, n.y); }   // 本來就睡在地上的：走回原本那個地方
            continue;
          }
        }
      }
      st.nap = null;
      if (st.woke){ st.woke = false; if (typeof paintSleep === 'function') paintSleep(); }   // 被吵醒的回到位子上了：又睡著
      st.slept = true; continue;
    }
    if (st.morn || (st.slept && typeof mornCatch === 'function' && mornCatch(it, st))) continue;   // 早上還在床上，等 js/sleepy.js 一隻一隻叫起來
    st.awake = true;   // 在這一間醒著被看過：之後天黑了照舊自己走去睡
    st.nap = null; st.woke = false;
    if (st.slept){ st.slept = false; st.sleepTo = null; st.trips = st.tripMax || 3; }   // 睡醒：下一個動作是回家
    if (now < st.next) continue;
    const before = st.busy;
    roamAct(it, st, moving < cap);
    if (st.busy && !before) moving++;
    const [a, b] = roamEveryOf(it.id); st.next = Math.max(st.next, now + rnd(a, b) * 1000);
  }
}
function roamStart(){ clearInterval(roamTimer); if (roamOn && !document.hidden) roamTimer = setInterval(roamTick, 1000); }
document.addEventListener('visibilitychange', roamStart);   // 頁面在背景時停掉計時器

/* ---------- 跟原本的畫房間、拖娃娃接起來 ---------- */
// 房間每次重畫完，把在外面晃的娃娃蓋回牠晃到的位置
{ const prev = render; render = function(){ prev(); roamPaint(); }; }
/* 換房間再回來，從剛剛晃到的地方接著走（2026-11-28 E）：
   - 離開自己家的一間時，把在外面晃的那幾隻（位置、坐哪裡、那張家具當時在哪）記進 RSK[房間]，只在記憶體。
   - 回到那一間時照記的畫回去；坐的家具被移走、收起來，或娃娃被收起來的，就從家開始。
   - 進朋友家（VISIT）時整個 RSK 清掉，回自己家從家開始（照舊）。
   - 看明信片（js/card.js）和拍照重畫（js/pic.js 的 photoScene，PIC_LOCK）只是借用畫面：進去前記下、拍完照記的畫回來，不清。 */
const RSK = {};
let roamAt = null;   // 上一次 load 的是哪裡：{r:房間, mine:是不是自己家}
const RS_KEEP = ['x', 'y', 'sit', 'seat', 'trips', 'tripMax', 'ownOn', 'ownAt', 'ownStay', 'ownOff', 'ownCool', 'lastAct', 'acted', 'last', 'hid', 'rest', 'slept', 'sleepTo', 'nap'];
function roamKeep(){
  const out = {}, tuck = typeof duoT !== 'undefined' && duoT ? duoT.a : null;   // js/duo.js：正在塞（或正要去塞）的那隻照 duo 的規定從家開始，不記
  items.forEach(it => {
    const st = RS[it.uid]; if (it.kind !== 'doll' || it === tuck || !roamAway(st)) return;
    const k = {}; RS_KEEP.forEach(n => { if (st[n] !== undefined) k[n] = st[n]; });
    if (st.sit !== null){ const f = items.find(o => o.uid === st.sit && o.kind === 'furn'); if (!f) return; k.fx = f.x; k.fy = f.y; }
    out[it.uid] = k;
  });
  return out;
}
function roamBack(r){
  const K = RSK[r]; delete RSK[r]; if (!K) return;
  const now = Date.now();
  Object.entries(K).forEach(([u, k]) => {
    const it = items.find(i => i.kind === 'doll' && String(i.uid) === u); if (!it) return;
    if (k.sit !== null){ const f = items.find(o => o.uid === k.sit && o.kind === 'furn'); if (!f || f.x !== k.fx || f.y !== k.fy) return; }
    const st = roamSt(it);
    RS_KEEP.forEach(n => { if (k[n] !== undefined) st[n] = k[n]; });
    st.busy = false; st.next = now + rnd(1, 4) * 1000;
  });
  roamPaint();
}
{
  const prev = load;
  load = function(){
    const lock = !!window.PIC_LOCK, mine = !VISIT && !lock;
    if (roamAt && roamAt.mine) RSK[roamAt.r] = roamKeep();
    if (VISIT && !VISIT.card && !lock) Object.keys(RSK).forEach(k => delete RSK[k]);   // 看明信片（js/card.js，VISIT.card）不算出門，不清
    roamReset(); prev();
    if (mine) roamBack(roomId);
    if (!lock) roamSleepAll();   // 已經睡著的直接在睡的地方（上面 roamSleepFirst）
    roamAt = {r: roomId, mine};
  };
}
// 打開網頁時第一次畫房間是 js/main.js 做的，那時候這個檔還沒載入、上面那一層還沒包上：這裡補放一次
try { if (typeof items !== 'undefined' && !VISIT) roamSleepAll(); } catch (e) { console.info('[roam] 睡覺的位子', e); }
// 玩家抓起一隻在外面晃的娃娃：從牠現在的位置開始拖（先把那個位置暫時當成家）
let roamGrab = null;
const roamDropped = [];   // 玩家把娃娃放到新的地方之後要做的事（js/duo.js：放到龍龍旁邊，蛋黃哥就去塞）。每個收到放下的那一隻
room.addEventListener('pointerdown', e => {
  const el = (typeof itemUnder === 'function' && itemUnder(e)) || (e.target.closest && e.target.closest('.it')); if (!el) return;   // 被家具、背包蓋住的娃娃也算；點在娃娃透明的地方算下面那一個（room.js 的 itemUnder，FIX-08）
  const it = items.find(i => String(i.uid) === el.dataset.u); if (!it) return;
  if (it.kind !== 'doll'){ roamHold = Date.now() + 5000; return; }
  if (VISIT) return;
  const st = RS[it.uid];
  roamGrab = {it, home: {x: it.x, y: it.y, sit: it.sit, seat: it.seat}, away: false};
  if (st && roamAway(st)){
    const [x, y, f] = roamPos(it);
    clearTimeout(st.timer); st.busy = false; el.style.transition = ''; const b = el.querySelector('.body'); if (b) b.classList.remove('roam-hop');
    roamGrab.away = true; roamGrab.vis = {x, y, sit: f ? f.uid : null, seat: f ? st.seat : 0};
    it.x = x; it.y = y; it.sit = roamGrab.vis.sit; it.seat = roamGrab.vis.seat;
    st.x = null; st.y = null; st.sit = null;
  }
}, true);
// 放開：手指離開，或觸控被系統取消（pointercancel：來電、手勢被系統拿走）都要放開，不然抓著的狀態一直留著（FIX-08）
const roamRelease = () => {
  const g = roamGrab; if (!g) return; roamGrab = null;
  const it = g.it, st = roamSt(it);
  const ref = g.away ? g.vis : g.home;
  const moved = !items.includes(it) || Math.abs(it.x - ref.x) > .01 || Math.abs(it.y - ref.y) > .01 || it.sit !== ref.sit;
  if (moved){ st.rest = Date.now() + 60000; st.trips = 0; }   // 放到新的地方：那裡就是新的家，先乖乖待一分鐘
  else if (g.away){
    // 只是點一下：家不變，牠留在原本晃到的地方
    Object.assign(it, g.home);
    if (g.vis.sit !== null){ st.sit = g.vis.sit; st.seat = g.vis.seat; } else { st.x = g.vis.x; st.y = g.vis.y; }
    quiet = true; render(); quiet = false;
  }
  // 點了一下正在做一連串事情的那隻：手上的先放下，不接著做（js/lifeact.js）
  if (!moved && (g.away || st.chain || st.trio) && typeof lifeStop === 'function') try { lifeStop(it); } catch (e) { console.info('[roam]', e); }
  // 玩家把別隻放到某個座位上：原本晃過去坐在那裡的讓開，回自己家
  roamDolls().forEach(o => { const s = RS[o.uid]; if (s && s.sit !== null && items.some(q => q !== o && q.kind === 'doll' && q.sit === s.sit && q.seat === s.seat)) roamHome(o); });

  if (moved) roamDropped.forEach(f => { try { f(it); } catch (e) { console.info('[roam]', e); } });
};
addEventListener('pointerup', roamRelease);
addEventListener('pointercancel', roamRelease);
// 動收納架（放東西、換分頁）時先停一下
['#items', '.tabs'].forEach(sel => { const e = document.querySelector(sel); if (e) e.addEventListener('pointerdown', () => { roamHold = Date.now() + 5000; }); });

/* ---------- 開關：小屋地圖最下面 ---------- */
function roamToggleHTML(){
  return `<div class="roam-sw"><span>讓娃娃自己玩</span><button class="roam-tg ${roamOn ? 'on' : ''}" data-roam="${roamOn ? 0 : 1}" role="switch" aria-checked="${roamOn}" aria-label="讓娃娃自己玩">${roamOn ? '開' : '關'}</button></div>`;
}
$('#sheet').addEventListener('click', e => {
  const b = e.target.closest('[data-roam]'); if (!b) return;
  roamOn = b.dataset.roam === '1';
  try { localStorage.setItem(ROAM_KEY, roamOn ? '1' : '0'); } catch (err) {}
  if (!roamOn){ roamDolls().forEach(roamHome); roamReset(); }
  roamStart();
  toast(roamOn ? '娃娃會自己到處玩了' : '娃娃會乖乖待在你擺的位置');
  if (typeof mapOpen === 'function') mapOpen();
});
roamStart();
