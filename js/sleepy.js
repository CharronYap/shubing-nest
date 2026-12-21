/* ================= 睡覺可愛一點（2026-12-22 使用者：「兩隻睡在同一張床上，會說夢話或搶棉被」「早上7點起床時，每隻照個性有不同的反應」「你按關燈時，還沒睡的說一聲晚安」） =================
   一、同床：兩隻睡在同一張床、沙發上，身上蓋一條紙棉被。偶爾說夢話，另一隻閉著眼睛回一句；有時候一隻把被子整條拉走，另一隻出聲，再拉回中間。
      自己睡一張的也會說夢話，比較少。不會吵醒誰，點一下照舊看夢。
   二、起床：早上 7～10 點第一次看到這一間，大家還在床上，一隻一隻起來（SLP_UP 的順序）。蛋黃哥賴床，先說再五分鐘，過一下才起來。
      一間一天一次（這台記 MORN_KEY）；點一下可以叫醒那一隻。正在看的時候過 7 點也一樣。
   三、關燈：天黑以後按關燈，這一間還沒睡的輪流說晚安；中途又開燈就停。
   都只是畫面，不進存檔。去朋友家、關掉「讓娃娃自己玩」時沒有一和二。 */
const SLP_DREAM = {
  sloth: ['再烤一片吐司給我。', '這片葉子好好吃。'], egg: ['我的盤子飛走了。', '今天不營業，請回。'], dog: ['汪！球在那邊！', '這包罐罐是我的。'],
  moodeng: ['整個游泳池都是我的！！', '誰都不准咬我！！'], nyanko: ['這些饅頭，本大爺全包了。', '不准翻我的點心櫃。'], dino: ['吼，我變得好大喔。', '這次一定嚇得到你。'],
  snoopy: ['飛機準備降落。', '故事快要寫完了。'], piggy: ['這個打八折我就買。', '存摺裡多了一個零。'], platy: ['水裡好舒服。', '我的荷葉漂走了。'],
};
const SLP_RE = {
  sloth: '好喔，我也要一片。', egg: '你睡覺好吵。', dog: '汪，我也聽到了。', moodeng: '不要吵我睡覺！！', nyanko: '哼，吵死了。',
  dino: '嘿嘿，我也夢到了。', snoopy: '這句可以寫進書裡。', piggy: '小聲一點，我在睡。', platy: '嗯，我也這樣覺得。',
};
const SLP_TUG = {
  sloth: '被子分我一點嘛。', egg: '好冷，可是懶得拉。', dog: '汪！被子不見了！', moodeng: '被子還我！！', nyanko: '喂，那是本大爺的被子。',
  dino: '嗚，我的肚子涼涼的。', snoopy: '報告，被子被搶走了。', piggy: '被子一人一半，講好的。', platy: '咦，我的被子呢？',
};
const SLP_UP = [
  ['moodeng', '起床了！！太陽出來了！！', 'jump', 'spark'], ['dog', '汪！早安！今天要玩什麼？', 'jump', 'heart'], ['piggy', '早安，先看看今天有什麼特價。', 'look', 'idea'],
  ['snoopy', '早安，今天要寫新的一章。', 'look', 'idea'], ['dino', '吼！早安！有沒有嚇到你？', 'jump', 'shock'], ['platy', '咦，已經早上了嗎？', 'look', 'q'],
  ['nyanko', '早餐有沒有饅頭？', 'yawn', ''], ['sloth', '早安，今天也慢慢來吧。', 'yawn', ''], ['egg', '好啦，我起來了，換個地方躺。', 'yawn', 'sweat'],
];
const SLP_NIGHT = {
  sloth: '晚安，明天見喔。', egg: '終於關燈了，晚安。', dog: '汪！晚安！我會看家的！', moodeng: '我還不想睡！！晚安！！', nyanko: '晚安，記得把門關好。',
  dino: '晚安，晚上我會保護你。', snoopy: '晚安，夢裡見。', piggy: '關燈省電，很好。晚安。', platy: '晚安，要睡飽喔。',
};
const slpSee = () => !VISIT && !roamPaused() && !(typeof skitOn !== 'undefined' && skitOn);

/* ---------- 一、同床 ---------- */
// 這一間睡在家具上的：自己的、別間來睡的（js/bunk.js）
function slpBeds(){
  const out = {}, add = (f, k, id, el, sayIt) => { if (f && el) (out[f.uid] = out[f.uid] || {f, L: []}).L.push({k, id, el, sayIt}); };
  if (VISIT) return [];
  roamDolls().forEach(it => {
    const st = RS[it.uid]; if (!((asleep(it.id) && st && st.slept && !st.woke) || (st && st.morn)) || st.busy) return;
    const [, , f] = roamPos(it); add(f, st.sit !== null ? st.seat : it.seat || 0, it.id, elFor(it), t => roamSay(it, t));
  });
  bunkIn(roomId).forEach(v => { const u = Object.keys(RV).find(x => RV[x] === v), f = items.find(o => String(o.uid) === String(v.nap.f)), el = room.querySelector(`.rv[data-rv="${u}"]`); if (el && el.classList.contains('sleep')) add(f, v.nap.k, v.id, el, t => say({kind: 'doll', id: v.id, x: v.x, y: v.y, sit: f && f.uid}, t)); });
  return Object.values(out).map(b => { b.L.sort((x, y) => x.k - y.k); return b; });
}
const slpQuiltSvg = () => {
  const C = window.PAPER ? PAPER.tone() : {}, n = isNight(), a = n ? '#3f8f94' : '#5fb7ba', b = n ? '#d9a441' : '#ffd36e', p = C.paper || '#fff4e6';   // 跟床、沙發不同色才看得出來
  const sq = [];
  for (let r = 0; r < 2; r++) for (let i = 0; i < 8; i++) if ((r + i) % 2) sq.push(`<rect x="${4 + i * 14}" y="${13 + r * 12}" width="14" height="12" fill="${b}" opacity=".55"/>`);
  return `<svg viewBox="0 0 120 42" preserveAspectRatio="none" aria-hidden="true"><path d="M4 12q0-7 7-7h98q7 0 7 7v22q-7 6-14 0t-14 0-14 0-14 0-14 0-14 0-14 0-14 0z" fill="#23264a" opacity=".22" transform="translate(0 2.5)"/>
    <path d="M4 12q0-7 7-7h98q7 0 7 7v22q-7 6-14 0t-14 0-14 0-14 0-14 0-14 0-14 0-14 0z" fill="${a}"/>${sq.join('')}<path d="M3 10q0-7 8-7h98q8 0 8 7t-8 6H11q-8 0-8-6z" fill="${p}"/></svg>`;
};
function slpQuilts(){
  const pairs = slpBeds().filter(b => b.L.length > 1 && FURN[b.f.id].seats.length > 1);
  room.querySelectorAll('.slp-quilt').forEach(q => { if (!pairs.some(b => String(b.f.uid) === q.dataset.f)) q.remove(); });
  pairs.forEach(b => {
    let q = room.querySelector(`.slp-quilt[data-f="${b.f.uid}"]`);
    const l = b.L[0], r = b.L[b.L.length - 1], lx = parseFloat(l.el.style.left), rx = parseFloat(r.el.style.left), lw = parseFloat(l.el.style.width), rw = parseFloat(r.el.style.width);
    const x0 = lx - lw * .4, x1 = rx + rw * .4, y = Math.max(parseFloat(l.el.style.top), parseFloat(r.el.style.top));
    if (!(x1 > x0)) return;
    if (!q){ q = document.createElement('i'); q.className = 'slp-quilt'; q.dataset.f = b.f.uid; q.setAttribute('aria-hidden', 'true'); q.innerHTML = slpQuiltSvg(); room.appendChild(q); }
    // 高度照比較小隻的那一隻，蓋到肚子就好，臉要露出來
    const small = Math.min(l.el.offsetHeight, r.el.offsetHeight), h = Math.max(9, Math.min(small * .42, room.clientWidth * (x1 - x0) / 100 * .32));
    q.style.left = (x0 + x1) / 2 + '%'; q.style.width = (x1 - x0) + '%'; q.style.height = h + 'px'; q.style.top = y + 1 + '%'; q.style.zIndex = zOf(b.f) + 9;
    b.q = q;
  });
  return pairs;
}
let slpNext = 0, slpLast = '', slpRoom = '';
const slpPick = (L, key) => { const c = L.filter(s => s !== slpLast); return slpLast = c[Math.floor(Math.random() * c.length)] || L[0]; };
function slpTalk(pairs){
  const beds = slpBeds(), alone = beds.filter(b => b.L.length === 1), P = pairs.length && Math.random() < (alone.length ? .7 : 1) ? pairs[Math.floor(Math.random() * pairs.length)] : null;
  const ok = x => x.el.isConnected && x.el.classList.contains('sleep') && slpSee();
  if (!P){ if (!alone.length) return; const x = alone[Math.floor(Math.random() * alone.length)].L[0]; if (ok(x) && SLP_DREAM[x.id]) x.sayIt(slpPick(SLP_DREAM[x.id])); return; }
  const [a, b] = Math.random() < .5 ? [P.L[0], P.L[P.L.length - 1]] : [P.L[P.L.length - 1], P.L[0]];
  if (P.q && !REDUCE && Math.random() < .5) slpTug(P, a, b, ok);
  else { if (ok(a) && SLP_DREAM[a.id]) a.sayIt(slpPick(SLP_DREAM[a.id])); setTimeout(() => { if (ok(b) && SLP_RE[b.id]) b.sayIt(SLP_RE[b.id]); }, 2600); }
}
// 搶棉被：a 把整條拉過去、翻個身，b 出聲，再拉回中間
function slpTug(P, a, b, ok){
  const c = a === P.L[0] ? 'l' : 'r', q = P.q; if (!ok(a) || !q) return;
  q.classList.remove('back'); q.classList.add('tug-' + c); a.el.classList.add('slp-roll-' + c);
  setTimeout(() => { if (ok(b)) b.sayIt(SLP_TUG[b.id] || '被子還我。'); b.el.classList.add('slp-cold'); }, 1500);
  setTimeout(() => { q.classList.remove('tug-l', 'tug-r'); q.classList.add('back'); a.el.classList.remove('slp-roll-l', 'slp-roll-r'); b.el.classList.remove('slp-cold'); }, 4600);
}

/* ---------- 二、起床 ---------- */
const MORN_KEY = 'shubingNest.morn';
const mornGet = () => { try { const o = JSON.parse(localStorage.getItem(MORN_KEY) || '{}'); return o && o.d === todayStr() && o.r && typeof o.r === 'object' ? o : {d: todayStr(), r: {}}; } catch (e) { return {d: todayStr(), r: {}}; } };
const mornDone = r => !!mornGet().r[r];
const mornMark = r => { const o = mornGet(); if (o.r[r]) return; o.r[r] = 1; try { localStorage.setItem(MORN_KEY, JSON.stringify(o)); } catch (e) {} };
let mornNext = 0;
const mornList = () => roamDolls().filter(it => RS[it.uid] && RS[it.uid].morn);
// 正在看的時候過了 7 點（js/roam.js 的 roamTick 會問）
function mornCatch(it, st){
  const n = new Date(); if (VISIT || it.guest || !roamOn || n.getHours() !== WAKE_AT || n.getMinutes() > 4 || (mornDone(roomId) && !mornNext) || !SLP_UP.some(u => u[0] === it.id)) return false;
  st.morn = 1; if (!mornNext) mornNext = Date.now() + 1500; paintSleep(); return true;
}
// 早上第一次看到這一間：大家先放回床上
function mornLoad(){
  mornNext = 0;
  const h = new Date().getHours(); if (VISIT || window.PIC_LOCK || !roamOn || h < WAKE_AT || h >= 10 || mornDone(roomId)) return;
  roamDolls().forEach(it => { if (it.guest || !SLP_UP.some(u => u[0] === it.id)) return; const st = roamSt(it); if (st.awake) return; roamSleepFirst(it, st); st.morn = 1; });
  paintSleep();
}
function mornWake(it){
  const st = RS[it.uid], U = SLP_UP.find(u => u[0] === it.id); if (!st || !st.morn || !U) return;
  st.morn = 0; st.slept = false; st.sleepTo = null; st.awake = true; st.trips = st.tripMax || 3; st.next = Date.now() + 6000; paintSleep(); mornMark(roomId);
  roamSay(it, U[1]); if (U[2]) roamIdle(it, U[2]); if (U[3] && typeof skfxMark === 'function') skfxMark(it.id, U[3]);
}
function mornTick(){
  const L = mornList(); if (!L.length){ mornNext = 0; return; }
  if (typeof skitOn !== 'undefined' && skitOn){ L.forEach(it => { RS[it.uid].morn = 0; }); paintSleep(); return; }
  if (drag && drag.moved && RS[drag.it.uid] && RS[drag.it.uid].morn){ RS[drag.it.uid].morn = 0; paintSleep(); return; }
  if (!slpSee() || room.closest('[hidden]') || document.querySelector('.anote')) return;
  const now = Date.now(); if (!mornNext) mornNext = now + 1600;
  if (now < mornNext) return;
  const it = SLP_UP.map(u => L.find(i => i.id === u[0])).find(Boolean), st = RS[it.uid];
  if (it.id === 'egg' && st.morn === 1){ st.morn = 2; mornMark(roomId); roamSay(it, '再五分鐘就好。'); mornNext = now + 6500; return; }   // 蛋黃哥賴床
  mornWake(it); mornNext = now + 2700;
}
{ const prev = load; load = function(){ prev(); try { mornLoad(); } catch (e) { console.info('[sleepy]', e); } }; }
{ const prev = awayWake; awayWake = function(it){ const st = RS[it.uid]; if (st && st.morn && !VISIT){ mornWake(it); return true; } return prev(it); }; }
try { mornLoad(); } catch (e) { console.info('[sleepy]', e); }

/* ---------- 三、關燈說晚安 ---------- */
let slpBye = 0;
$('#lsw').addEventListener('click', () => {   // 排在 js/room.js 後面：這時候燈已經切好了
  const run = ++slpBye; if (VISIT || lightOn() || !isNight()) return;
  const L = roamDolls().filter(it => !it.guest && SLP_NIGHT[it.id] && !asleep(it.id) && !(RS[it.uid] && RS[it.uid].morn)).sort(() => Math.random() - .5).slice(0, 5), r = roomId;
  L.forEach((it, i) => setTimeout(() => { if (run === slpBye && r === roomId && roamHas(it) && !drag && !(typeof skitOn !== 'undefined' && skitOn) && !screen.querySelector('.over')) roamSay(it, SLP_NIGHT[it.id]); }, 500 + i * 2200));
});

setInterval(() => {
  if (document.hidden) return;
  try {
    mornTick();
    const P = slpQuilts(), now = Date.now();
    if (!slpNext || slpRoom !== roomId){ slpRoom = roomId; slpNext = now + rnd(30, 60) * 1000; }   // 剛進房間、剛打開：先安靜一陣子，不一進來就說夢話
    if (now >= slpNext && slpSee() && !mornList().length){ slpNext = now + rnd(22, 45) * 1000; slpTalk(P); }
  } catch (e) { console.info('[sleepy] 這一輪跳過', e); }
}, 700);
