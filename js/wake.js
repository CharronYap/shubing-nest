/* 晚上把睡著的娃娃抱起來：會被吵醒，照個性反應一下，再走回原本睡的地方（2026-12-22 使用者：
   「拖動它時候如果它在睡覺的話，它就會被吵醒，然後就根據它們性格想一下，它會有什麼樣的反應，然後再回去睡」）
   - 抱起來：頭上的 Z 收掉。放下：講一句、做一個小動作，過幾秒自己走回去，坐好了又睡著（走回去在 js/roam.js 的 roamTick，看 st.nap）。
   - 放到另一張床、沙發這類能睡的位子上：講一句，就在那裡睡。原本的位子不見了、被坐走了：找別的床或沙發。
   - 點一下（沒有拖）照舊看牠的夢，不會吵醒。關掉「讓娃娃自己玩」的：講一句，留在你放的地方睡。
   - 玩家放的地方照舊是牠的家（存檔的規則沒變），早上起來會回那裡。
   say 都可以講；back 只有要走回去時才講。mark 是頭上的表情（js/skitfx.js），act 是小動作（js/roam.js 的 roamIdle），ms 是過多久才走。 */
const WAKE = {
  sloth: {say: ['嗯？天亮了嗎？', '我剛剛夢到吐司耶。', '你睡不著喔？那我陪你一下。'], back: ['好喔，那我慢慢走回去囉。'], mark: 'q', act: 'yawn', ms: 4600},
  egg: {say: ['蛤，天亮了喔。', '搬輕一點，我還在睡。', '眼睛打不開。'], back: ['還要自己走回去喔。好累。'], mark: 'sweat', act: 'yawn', ms: 4600},
  dog: {say: ['汪！要玩了嗎！', '我沒有睡著！我在看家！', '汪！是你！'], back: ['汪！我自己會跑回去！'], mark: 'heart', act: 'jump', ms: 2800},
  moodeng: {say: ['誰！！誰搬我！！', '我才沒有睡著！！', '哼！！我夢到一半耶！！'], back: ['我自己回去！！不用你搬！！'], mark: 'angry', act: '', ms: 2800},
  nyanko: {say: ['喂，本大爺在睡覺。', '哼，這次就不跟你計較。', '有饅頭才可以叫醒我。'], back: ['真是的，還要本大爺自己走回去。'], mark: 'huff', act: 'look', ms: 3400},
  dino: {say: ['吼……好睏，嚇不動你了。', '是誰！我的計畫才夢到一半！', '嗚，我還沒睡飽啦。'], back: ['我要回去睡了，明天再嚇你。'], mark: 'shock', act: 'yawn', ms: 3600},
  snoopy: {say: ['夢正演到最精彩的地方。', '這一段，明天寫進書裡。', '報告，現在是半夜。'], back: ['王牌飛行員，準備返航。'], mark: 'idea', act: 'look', ms: 3400},
  piggy: {say: ['要搬之前先講一聲吧。', '嘖，現在是睡覺時間耶。', '你也早點睡，我認真的。'], back: ['好啦好啦，我自己走回去。'], mark: 'sweat', act: 'look', ms: 3400},
  platy: {say: ['咦，我怎麼在這裡？', '我夢到在水裡漂耶。', '你也還沒睡呀？'], back: ['沒關係，我自己走回去。'], mark: 'q', act: 'look', ms: 3800},
};
const wakeLast = {};
const wakeOk = it => !VISIT && !!WAKE[it.id] && asleep(it.id);
// 抱起來的那一刻。cur 是牠剛剛在哪裡 {x, y, sit, seat}（家裡的娃娃 js/roam.js 已經先記在 roamGrab；客人從這裡看）
function wakeLift(it, cur){
  const st = RS[it.uid]; if (!st || !wakeOk(it) || !(st.slept || st.nap)) return;
  if (!st.nap){   // 走回去的路上又被抱起來：還是記原本那個地方
    if (!cur){ const p = roamPos(it); cur = {x: p[0], y: p[1], sit: st.sit !== null ? st.sit : st.x !== null ? null : it.sit, seat: st.sit !== null ? st.seat : it.seat}; }
    if (cur.sit) st.nap = {sit: cur.sit, seat: cur.seat || 0, x: cur.x, y: cur.y};
    else if (st.sleepTo){ const [u, k] = st.sleepTo.split(':'); st.nap = {sit: u, seat: +k, x: cur.x, y: cur.y}; }
    else st.nap = {sit: null, x: cur.x, y: cur.y};
  }
  st.woke = true; st.slept = true; st.sleepTo = null;
  const el = elFor(it); if (el) el.classList.remove('sleep');
}
function wakeDrop(it){
  const st = RS[it.uid]; if (!st || !st.woke || !roamHas(it)) return;
  const W = WAKE[it.id], bed = roamInBed(it, st), back = !bed && roamOn, n = st.nap;
  st.rest = Date.now() + W.ms;
  if (bed){ st.nap = null; roamSleepSave(it, roamKey(st.sit !== null ? st.sit : it.sit, st.sit !== null ? st.seat : it.seat)); }
  else if (back && n && n.sit != null) roamSleepSave(it, roamKey(n.sit, n.seat));   // 還沒走到就換房間、重新整理：一樣回那裡
  const L = [...W.say, ...(back ? W.back : [])].filter(s => s !== wakeLast[it.id]), t = L[Math.floor(Math.random() * L.length)];
  wakeLast[it.id] = t;
  roamSay(it, t);
  if (W.act) roamIdle(it, W.act);
  if (!it.guest && typeof skfxMark === 'function') try { skfxMark(it.id, W.mark); } catch (e) {}
  setTimeout(() => { if (RS[it.uid] === st && st.woke && !drag && (!roamOn || bed)){ st.woke = false; if (!roamOn) st.nap = null; paintSleep(); } }, W.ms);
}
{
  let up = null;
  // 這兩個接在 js/roam.js 的後面：按下去時 roamGrab 已經記好牠剛剛在哪裡，放開時牠已經放好了
  room.addEventListener('pointerdown', () => { const g = roamGrab; up = g && wakeOk(g.it) ? {it: g.it, cur: {...(g.away ? g.vis : g.home)}, on: false} : null; }, true);
  addEventListener('pointermove', () => { if (up && !up.on && drag && drag.moved && drag.it === up.it){ up.on = true; wakeLift(up.it, up.cur); } });
  const end = () => { const u = up; up = null; if (u && u.on) wakeDrop(u.it); };
  addEventListener('pointerup', end); addEventListener('pointercancel', end);
}
