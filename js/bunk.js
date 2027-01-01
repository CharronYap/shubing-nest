/* ================= 這一間的床睡滿了，去別的房間睡（2026-12-22 使用者：「床不夠時，讓娃娃去別的房間睡」） =================
   晚上這一間的床、沙發都有人了，多出來的娃娃走去別間有空位的地方睡，早上起來自己走回來。
   - 接在串門子上面（js/roam2.js 的 RV，多一格 nap = 睡在那一間的哪件家具、第幾個位子）：不改存檔、不動擺設。
     小屋地圖、門口的小腳印、拍照、明信片都跟串門子一樣會看到牠。
   - 每一間先把位子留給自己那一間的娃娃（bunkSim），剩下的才給別間來的。花園不算，不讓牠睡外面。
   - 在看的時候才睡滿：說一聲、走到門口再過去。一打開就已經是半夜、沒在看的房間：直接在那邊睡著。
   - 睡在哪裡只記在這台（localStorage BUNK_KEY，只記這一晚），重新整理還在同一張床。
   - 全部的房間都滿了：照舊睡地上。關掉「讓娃娃自己玩」、去朋友家時都不做。 */
const BUNK_KEY = 'shubingNest.bunk';
const BUNK_SAY = {
  sloth: r => `這裡睡滿了，我去${r}睡喔。`, egg: r => `還要走去${r}才能躺，好遠。`, dog: r => `汪！我去${r}睡，明天早上見！`,
  moodeng: r => `${r}的位子是我的！！`, nyanko: r => `太擠了，本大爺去${r}睡。`, dino: r => `我去${r}睡，明天再回來嚇你。`,
  snoopy: r => `今晚改到${r}過夜。`, piggy: r => `這裡太擠了，我去${r}睡。`, platy: r => `我去${r}睡，晚安。`,
};
const bunkKey = (u, k) => u + ':' + (k || 0);
const bunkName = r => ROOM_SHORT[r] || ROOM_LABEL[r] || '別間';
const bunkIn = r => Object.values(RV).filter(v => v.nap && v.to === r);
// 這一間的這個位子有別間來的娃娃在睡（js/roam.js 的 roamSeatTaken 會問）
const bunkTaken = (f, k) => !VISIT && bunkIn(roomId).some(v => bunkKey(v.nap.f, v.nap.k) === bunkKey(f.uid, k));
const bunkMine = (r, i) => i.kind === 'doll' && ROAM_P[i.id] && !(RV[i.uid] && RV[i.uid].from === r)
  && !(S.album && S.album.out && S.album.out.d === i.id) && !(S.yard && S.yard.stay && S.yard.stay[i.id]);
/* 排一間晚上誰睡哪裡（只是算，不搬任何東西）：今晚記的 → 玩家放牠坐的 → 分數高的。
   回傳 {over: 沒有位子的娃娃, free: 剩下的位子} */
function bunkSim(r){
  const L = home[r].items, furn = L.filter(i => i.kind === 'furn' && FURN[i.id] && FURN[i.id].seats), mem = roamSleepMem()[r] || {};
  const at = u => furn.find(f => String(f.uid) === String(u)), taken = new Set(bunkIn(r).map(v => bunkKey(v.nap.f, v.nap.k)));
  let rest = L.filter(i => bunkMine(r, i));
  const pass = want => { rest = rest.filter(it => { const w = want(it); if (!w) return true; const key = bunkKey(w[0].uid, w[1]); if (!FURN[w[0].id].seats[w[1]] || taken.has(key)) return true; taken.add(key); return false; }); };
  pass(it => { const m = mem[it.uid]; if (typeof m !== 'string') return null; const [u, k] = m.split(':'), f = at(u); return f ? [f, +k || 0] : null; });
  pass(it => { const f = it.sit && at(it.sit); return f ? [f, it.seat || 0] : null; });
  const open = it => furn.filter(f => roamSleepOk(it, f)).flatMap(f => FURN[f.id].seats.map((_, k) => [f, k])).filter(([f, k]) => !taken.has(bunkKey(f.uid, k)));
  pass(it => open(it).sort((a, b) => roamSleepScore(it, b[0]) - roamSleepScore(it, a[0]))[0] || null);
  return {over: rest, free: furn.flatMap(f => FURN[f.id].seats.map((_, k) => [f, k])).filter(([f, k]) => !taken.has(bunkKey(f.uid, k)))};
}
// 去哪一間的哪個位子：分數高的，差不多就挑近的房間
function bunkFind(it, from){
  const R = RIDS, best = [];
  rvOpen().filter(r => r !== from && r !== 'yard').forEach(r => bunkSim(r).free.forEach(([f, k]) => {
    if (!roamSleepOk(it, f) || (r === roomId && roamSeatTaken(f, k, it.uid))) return;
    best.push([roamSleepScore(it, f) - Math.abs(R.indexOf(r) - R.indexOf(from)) * .5, r, f, k]);
  }));
  return best.sort((a, b) => b[0] - a[0])[0] || null;
}
function bunkSave(){
  try { const m = {}; Object.entries(RV).forEach(([u, v]) => { if (v.nap) m[u] = [v.from, v.to, v.nap.f, v.nap.k]; }); localStorage.setItem(BUNK_KEY, JSON.stringify({n: roamNight(), m})); } catch (e) {}
}
// 過去睡。still：直接在那邊睡著，不從門口走進來
function bunkGo(it, from, to, f, k, still){
  const v = rvGo(it, from, to);
  v.back = Infinity; v.nap = {f: f.uid, k}; v.still = !!still; v.t0 = Date.now();
  const st = from === roomId ? RS[it.uid] : null;
  if (st){ clearTimeout(st.timer); st.busy = false; st.x = null; st.y = null; st.sit = null; st.trips = 0; st.sleepTo = null; st.nap = null; st.woke = false; }
  return v;
}
// 這一間現在真的沒有位子睡的（走去床上的路上、被抱起來的不算）
const bunkLost = () => roamDolls().filter(it => !it.guest && asleep(it.id) && (st => st && st.slept && !st.busy && !st.woke && !st.nap && Date.now() >= st.rest && !roamInBed(it, st) && !roamBed(it, st))(RS[it.uid]));
let bunkWalk = 0;
function bunkTick(first){
  if (VISIT || window.PIC_LOCK) return;
  let ch = false;
  Object.entries(RV).forEach(([u, v]) => {
    if (!v.nap) return;
    const H = home[v.to], f = H && H.items.find(o => o.kind === 'furn' && String(o.uid) === String(v.nap.f));
    if (!roamOn || !f || !FURN[f.id].seats || !FURN[f.id].seats[v.nap.k]
      || H.items.some(o => o.kind === 'doll' && o.sit === f.uid && (o.seat || 0) === v.nap.k && !(RV[o.uid] && RV[o.uid].from === v.to))
      || (v.to === roomId && roamDolls().some(o => RS[o.uid] && RS[o.uid].sit === f.uid && (RS[o.uid].seat || 0) === v.nap.k))){ delete RV[u]; ch = true; return; }   // 位子不見了、被坐走了：回自己那一間，再重新找
    if (!asleep(v.id)){   // 早上：起來，過一下自己走回去（js/roam2.js 的 rvTick）
      const el = v.to === roomId && room.querySelector(`.rv[data-rv="${u}"]`); if (el){ el.classList.remove('sleep', 'sit'); el.classList.add('breathe'); }
      v.nap = null; v.back = Date.now() + rnd(3, 12) * 1000; ch = true;
    }
  });
  if (roamOn && !(typeof skitOn !== 'undefined' && skitOn) && DOLLS.some(d => DOLL_N[d] && asleep(d))){
    rvOpen().forEach(r => {   // 沒在看的房間：直接在別間睡著
      if (r === roomId) return;
      bunkSim(r).over.filter(i => asleep(i.id)).forEach(it => { const b = bunkFind(it, r); if (b){ bunkGo(it, r, b[1], b[2], b[3], true); ch = true; } });
    });
    for (const it of bunkLost()){
      const b = bunkFind(it, roomId), st = RS[it.uid]; if (!b) continue;
      if (first || !st.awake || REDUCE){ bunkGo(it, roomId, b[1], b[2], b[3], true); ch = true; continue; }
      if (roamPaused() || Date.now() < bunkWalk) break;   // 一次走一隻
      bunkWalk = Date.now() + 9000;
      const from = roomId, to = b[1], [dx, dy] = rvDoor(rvSides(from, to)[0]), say = BUNK_SAY[it.id];
      if (say) roamSay(it, say(bunkName(to)));
      st.rest = Date.now() + 1500;
      setTimeout(() => {
        if (roomId !== from || VISIT || RS[it.uid] !== st || st.busy || st.woke || !asleep(it.id) || roamPaused()) return;
        roamFree = true;
        try { roamHopTo(it, dx, dy, () => {
          const n = roomId === from && items.includes(it) && asleep(it.id) && !st.woke && bunkFind(it, from); if (!n) return;
          bunkGo(it, from, n[1], n[2], n[3]); bunkSave(); roamPaint();
        }); } finally { roamFree = false; }
      }, 1400);
      break;
    }
  }
  if (ch){ bunkSave(); roamPaint(); }
}
// 重新整理：今晚記的還在同一張床
function bunkBack(){
  try {
    const o = JSON.parse(localStorage.getItem(BUNK_KEY) || 'null'); if (!o || o.n !== roamNight() || !o.m || VISIT) return;
    Object.entries(o.m).forEach(([u, m]) => {
      if (!Array.isArray(m) || RV[u]) return; const [from, to, f, k] = m;
      if (!home[from] || !home[to] || from === to) return;
      const it = home[from].items.find(i => i.kind === 'doll' && String(i.uid) === u); if (!it || !asleep(it.id) || !bunkMine(from, it)) return;
      const F = home[to].items.find(i => i.kind === 'furn' && String(i.uid) === String(f)); if (F) bunkGo(it, from, to, F, +k || 0, true);
    });
  } catch (e) { console.info('[bunk] 今晚睡哪裡沒讀到', e); }
}
{ const prev = load; load = function(){ prev(); try { bunkTick(true); } catch (e) { console.info('[bunk]', e); } }; }
bunkBack();
try { bunkTick(true); roamPaint(); } catch (e) { console.info('[bunk]', e); }
setInterval(() => { if (!document.hidden) try { bunkTick(); } catch (e) { console.info('[bunk] 這一輪跳過', e); } }, 1500);
