/* 娃娃轉得動（2026-11-26）
   薯餅、蛋黃哥、皮蛋、貓咪老師、龍龍、火腿、鴨比是 3D 掃描的，各有一張 24 格的旋轉圖（img/spin/<id>.webp，6×4 格、每格 384 像素、一格 15 度，
   白色貼紙邊那一版，第 0 格跟 img/<id>.png 是同一個角度）。蛋蛋島的 assets/sprites/<id>_spin.webp 每格只有 192 像素，
   手機上會糊，所以用蛋蛋島的模型（assets/models/<id>.glb）和同一套渲染、後製、調色設定重算成兩倍大；
   蛋蛋島那邊的檔案沒有動。重算用的腳本在 ~/Desktop/GitHub收藏/薯餅小窩/工具/旋轉圖/。
   龍龍（2026-11-28）：蛋蛋島沒有牠的旋轉圖，用蛋蛋島 5bd1e12 的 assets/models/dino.glb 照同一套流程算，取景、光線、調色是小窩自己選的。
   火腿（2026-12-08）：使用者自己掃描的 piggy.usdz，在本機轉成 glb（切掉底下的地板殘片）再照同一套流程算，取景、光線、調色也是小窩自己選的。
   鴨比（2026-12-08 新成員）：使用者自己掃描的 yabi.usdz，同一套流程。
   格數越大，娃娃越往畫面右邊轉：第 6 格臉朝右、第 12 格背對、第 18 格臉朝左。
   - 房間裡：跳去別的地方時臉朝移動的方向；講話、互動時轉向對方；「look」是轉 30 度看一下再轉回來；「spin」用真的 24 格轉一圈。
     轉的時候一格一格過去。停下來一陣子，慢慢轉回正面或 3/4 側面。點牠、抓起牠：轉回正面。
   - 相簿那一隻的頁面：手指左右滑可以轉 360 度。
   - 帽子跟著轉：戴頭頂的照頭的位置挪；戴臉上的（墨鏡、腮紅）照兩隻眼睛的位置走（SPIN_EYE），轉到側面淡出；
     繫在脖子上的蝴蝶結（薯餅、蛋黃哥、貓咪老師）照衣服的領結位置走。
   - 衣服每個角度各畫一張（js/outfit.js：正面、左右各 15 度和 30 度，1203-164），轉到哪一格就換哪一張。再過去沒有畫，
     所以穿著衣服的娃娃在房間裡最多轉 30 度，不做轉圈；相簿裡轉超過 30 度衣服先淡出，轉回來再出現。
   - 彈跳豬、史努比沒有 3D 掃描：移動時左右翻面朝移動的方向。
   角度只記在記憶體，不存檔。拍照、明信片照按下快門那一刻的角度畫（側身就畫旋轉圖的那一格，js/photo.js），不先轉回正面。
   這個檔要放在 roam.js、roam2.js、skit.js 後面載入（包它們的函式）。 */
const SPIN = {
  sloth: {src: 'img/spin/sloth.webp'},
  egg: {src: 'img/spin/egg.webp'},
  // 皮蛋的旋轉圖取景比 img/dog.png 遠（趴著的狗轉起來比較佔位置），放大、挪一點對回原本的大小；頭不在轉軸上（hz＝頭在轉軸前面多少）
  dog: {src: 'img/spin/dog.webp', fit: 'translate(1.8%,.1%) scale(1.33)', hz: .16},
  nyanko: {src: 'img/spin/nyanko.webp'},
  dino: {src: 'img/spin/dino.webp?v=1128-08'},
  // 火腿的身體長，轉到側面很佔位置，旋轉圖取景比 img/piggy.png 遠（跟皮蛋一樣放大、挪回來）；頭在身體前面（hz）
  piggy: {src: 'img/spin/piggy.webp?v=1203-59', fit: 'translate(3.3%,-1.3%) scale(1.25)', hz: .3, tz: 12},
  // 鴨比（2026-12-08 加入，同一天照使用者的照片改成正面）：第 0 格嘴巴正對前面，正面比側面窄很多，取景放大 1.5 倍、挪回來；
  // 身體很長，頭在身體最前面，離轉軸遠（hz 照第 1～6、18～23 格量的）；鏡頭低（俯角 10 度），頭頂轉到側面不太會往上移（tz）
  platy: {src: 'img/spin/platy.webp?v=1203-61', fit: 'translate(4%,-1.5%) scale(1.5)', hz: .32, tz: 12},
};
// 兩隻眼睛的位置（圖的 %，畫面左邊那隻的 x、y，右邊那隻的 x、y），轉 -3～3 格各量一次（1203-164）。墨鏡、愛心眼鏡、腮紅照這個走。
// 皮蛋只看得到一隻眼睛，另一隻是照轉第 2 格（兩隻都看得到）推的；鴨比轉 3 格也只剩一隻
const SPIN_EYE = {
  sloth: [[33.3, 36, 42.7, 35.7], [34.2, 37.3, 47.3, 36.2], [36, 37.8, 52.4, 36.4], [39, 38, 56.5, 35.5], [43.3, 38.8, 60.9, 35.3], [48, 38.7, 64.2, 34.7], [53.1, 38.8, 66.7, 34.3]],
  egg: [[31.1, 25.4, 44.4, 27], [32.9, 25.9, 50, 27.1], [35.9, 26.3, 55.6, 27], [40, 27, 60.5, 27], [45, 27, 65, 26.3], [50.2, 27, 68, 25.9], [55.6, 26.9, 69.6, 25.3]],
  dog: [[9.5, 39, 20.2, 50.8], [10.3, 42.5, 28.9, 53.8], [13, 46.4, 39.3, 55.8], [18.6, 50, 51, 56.5], [26.7, 53, 63.4, 55.7], [36.8, 54.3, 74.2, 54.2], [48.1, 55.2, 84.2, 53]],
  nyanko: [[20.7, 42.4, 33.9, 50.8], [24.1, 46, 42, 52.3], [29.8, 49.6, 50.9, 52.7], [37.5, 52, 59, 51.5], [46.2, 53.6, 67.7, 49.4], [55.2, 53.4, 73.8, 46.2], [63.9, 52.3, 77.9, 42.7]],
  dino: [[6.1, 45.8, 16.8, 52.7], [9.1, 50.1, 26.4, 55.7], [15.3, 53.9, 38.4, 57.6], [24.7, 57, 51.7, 58], [36.8, 59.1, 64.8, 57.2], [50, 59.9, 76.2, 55.1], [63.3, 59.1, 85.1, 51.9]],
  piggy: [[17, 30.8, 22.4, 30.8], [19.1, 33.4, 26, 33], [23.7, 36.2, 31.6, 35], [30.5, 38.3, 39.5, 36.3], [40, 40, 48.7, 37.3], [50.4, 40.8, 58.2, 37.2], [61.1, 40.8, 67.2, 36.6]],
  platy: [[9, 50, 22.2, 55.7], [17.3, 52.6, 35.6, 57.2], [29.6, 53.8, 50.7, 57.6], [43.5, 54.5, 65.5, 57.2], [59.1, 54.8, 80.1, 56.6], [74.1, 54.3, 91.9, 54.3], [86.8, 52.7, 99, 50.5]],
};
const SPIN_N = 24, SPIN_STEP = 42;                       // 一格 42 毫秒：轉 90 度大約四分之一秒
const SPIN_FLAT = {snoopy: 'l', moodeng: 'r'};   // 沒有 3D 的兩隻：照片本來臉朝哪邊
const SPS = new WeakMap();                               // 元素 → {d, f 現在第幾格, t 要轉到第幾格, …}
const spinLive = new Set();
const spinImg = {};                                      // 娃娃 → 0 還沒載、1 載入中、2 好了
let spinTimer = 0, spinTouch = 0;
const spinMod = f => ((Math.round(f) % SPIN_N) + SPIN_N) % SPIN_N;
const spinSigned = f => f > 12 ? f - 24 : f;             // 0～23 → -11～12

function spinLoad(d){
  if (spinImg[d]) return;
  spinImg[d] = 1;
  const im = new Image();
  im.onload = () => { spinImg[d] = 2; spinMountAll(); };
  im.onerror = () => { spinImg[d] = 0; };                // 載不到：照舊用平面的圖
  im.src = SPIN[d].src;
}
// 把旋轉圖疊在原本那張圖的位置上。可以重複叫，換衣服重畫之後再叫一次就會補回來
function spinMount(host, d){
  if (!SPIN[d]) return null;
  let st = SPS.get(host);
  if (!st){ st = {d, f: 0, t: 0}; SPS.set(host, st); }
  if (spinImg[d] !== 2){ spinLoad(d); return st; }
  const box = host.querySelector('.body') || host;
  if (!spinSp(host)){
    const base = [...box.querySelectorAll('img')].find(i => !i.classList.contains('dz-hat') && !i.classList.contains('dz-out'));
    if (!base) return st;
    const sp = document.createElement('i');
    sp.className = 'sp3'; sp.style.backgroundImage = `url(${SPIN[d].src})`;
    if (SPIN[d].fit) sp.style.transform = SPIN[d].fit;
    base.classList.add('sp-base'); base.after(sp);
  }
  spinDraw(host, st);
  return st;
}
function spinMountAll(){
  room.querySelectorAll('.doll[data-d]').forEach(el => spinMount(el, el.dataset.d));
  document.querySelectorAll('.al-ph[data-spin]').forEach(spinAlbum);
}
// 只算這一隻自己的：別隻坐在牠背上的時候（js/xskit.js 的 xskRide 把騎的那隻放進牠的 .body 裡），裡面那隻的圖、帽子不歸牠轉（1203-96）
const spinOwn = (host, el) => { const d = el.parentElement && el.parentElement.closest('.doll'); return !d || d === host || !host.contains(d); };
const spinSp = host => [...host.querySelectorAll('.sp3')].find(e => spinOwn(host, e)) || null;
function spinDraw(host, st){
  const sp = spinSp(host); if (!sp) return;
  const f = spinMod(st.f);
  sp.style.backgroundPosition = `${(f % 6) * 20}% ${Math.floor(f / 6) * 100 / 3}%`;
  spinWear(host, st.d, f);
}
// 衣服只畫到左右各 30 度（-2～2 格）
const spinOutF = f => Math.max(-2, Math.min(2, spinSigned(f)));
// 頭頂轉到第幾格時在哪（跟正面差多少，都是佔圖的 %；r 是歪幾度）。30 度以內照量好的（js/outfit.js 的 FORM，每一格都量過）；
// 再過去用算的：頭在轉軸前面 hz 那麼遠，繞著轉軸走（tz：往前轉時頭頂往下移多少，照取景的俯角），跟 30 度那一格接起來，越往背面差越少
function spinHead(d, f){
  const P = SPIN[d], g = spinSigned(f), B = OUTFIT.FORM[d].hat, u = B.x / 100 - .5, w = P.hz || 0;
  const calc = n => { const a = n * 15 * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); return [(u * c + w * s - u) * 100, (-u * s + w * c - w) * (P.tz || 30), (B.r || 0) * (c - 1)]; };   // 從背面看，頭歪的方向相反
  const G = spinOutF(f), H = G ? OUTFIT.FORM[OUTFIT.turned(d, G)].hat : B, m = {x: H.x - B.x, y: H.y - B.y, r: (H.r || 0) - (B.r || 0)};
  if (G === g) return m;
  const k = Math.max(0, 1 - (Math.abs(g) - 2) / 6), [x, y, r] = calc(g), [x2, y2, r2] = calc(G);
  return {x: x + (m.x - x2) * k, y: y + (m.y - y2) * k, r: r + (m.r - r2) * k};
}
// 臉轉到第幾格時在哪：m 兩眼中間、r 歪幾度、k 兩眼的距離剩正面的幾成。3 格以內照量的，第 4 格照著再走一點（那時候已經快淡掉了）
function spinEyes(d, f){
  const g = spinSigned(f), n = Math.max(-3, Math.min(3, g)), at = i => { const [a, b, c, e] = SPIN_EYE[d][i + 3]; return [(a + c) / 2, (b + e) / 2, Math.atan2(e - b, c - a) * 180 / Math.PI, Math.hypot(c - a, e - b)]; };
  const O = at(0), A = at(n), B = Math.abs(g) > 3 ? at(n - Math.sign(n)) : A, v = A.map((x, i) => x + (x - B[i]) * .7);
  return {o: O, m: v, r: v[2] - O[2], k: Math.max(.1, v[3] / O[3])};
}
// 脖子上的蝴蝶結：照衣服的領結（FORM.knot）走
const spinNeck = (d, f) => { const G = spinOutF(f), A = OUTFIT.FORM[d].knot, B = G ? OUTFIT.FORM[OUTFIT.turned(d, G)].knot : A; return {x: B[0] - A[0], y: B[1] - A[1], r: (B[2] || 0) - (A[2] || 0)}; };
// 衣服換成這個角度的那一張。有的衣服轉到某個角度才有「身體後面」那一層（皮蛋轉正以後，披風跑到後面）：沒有的補一個，用不到的拿掉
function spinClothes(host, d, f){
  const all = [...host.querySelectorAll('.dz-out')].filter(e => spinOwn(host, e)); if (!all.length) return;
  const box = all[0].parentElement, G = spinOutF(f); if ((+box.dataset.g || 0) === G) return;
  box.dataset.g = G;
  [...new Set(all.map(e => e.dataset.o))].forEach(o => {   // 一套衣服，可能再加一條紅圍巾
    const src = outfitSrc(o, d, G), mine = all.filter(e => e.dataset.o === o);
    ['back', 'front'].forEach(y => {
      let e = mine.find(x => x.dataset.y === y);
      if (!src[y]){ if (e) e.remove(); return; }
      if (!e){ e = mine[0].cloneNode(); e.dataset.y = y; if (y === 'back') box.prepend(e); else box.insertBefore(e, box.querySelector(':scope > .dz-hat')); }
      e.src = src[y];
    });
  });
}
// 帽子、衣服跟著角度調整。位置原本是照正面算的（left、top 是百分比），第一次先記下來
function spinWear(host, d, f){
  spinClothes(host, d, f);
  const list = [...host.querySelectorAll('.dz-hat,.dz-out')].filter(e => spinOwn(host, e)); if (!list.length) return;
  const a = f * 15 * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), P = SPIN[d], H = spinHead(d, f);
  list.forEach(e => {
    if (e.dataset.l === undefined){ e.dataset.l = parseFloat(e.style.left) || 0; e.dataset.t = parseFloat(e.style.top) || 0; }
    const L = +e.dataset.l, T = +e.dataset.t;
    if (e.classList.contains('dz-out')){
      // 衣服：30 度以內就是那個角度畫的，位置不用動；再過去跟著頭走、淡出（60 度全部不見）
      const E = spinHead(d, spinMod(spinOutF(f)));
      e.style.opacity = Math.max(0, Math.min(1, (c - .5) / .36)).toFixed(2);
      e.style.left = (L + H.x - E.x).toFixed(2) + '%';
      e.style.top = (T + H.y - E.y).toFixed(2) + '%';
      return;
    }
    const u = +e.dataset.u || 0, w = parseFloat(e.style.width) || 0, h = parseFloat(e.style.height) || 0;
    if (e.dataset.a === 'neck'){
      const K = spinNeck(d, f);
      e.style.opacity = Math.max(0, Math.min(1, (c - .3) / .3)).toFixed(2);
      e.style.left = (L + K.x).toFixed(2) + '%'; e.style.top = (T + K.y).toFixed(2) + '%';
      e.style.rotate = K.r ? K.r.toFixed(1) + 'deg' : '';
    } else if (e.dataset.a === 'top'){
      // 頭頂的帽子：跟著頭頂走，頭歪它也歪；偏一邊的（髮夾、星星）再繞著頭轉
      const o = u - (OUTFIT.FORM[d].hat.x / 100 - .5);
      e.style.left = (L + H.x + o * (c - 1) * 100 + Math.sin(H.r * Math.PI / 180) * h / 2).toFixed(2) + '%';   // 歪的時候以帽子底部為中心
      e.style.top = (T + H.y - o * s * (P.tz || 30)).toFixed(2) + '%';
      e.style.rotate = H.r ? H.r.toFixed(1) + 'deg' : '';
    } else {
      // 臉上的（墨鏡、腮紅）：跟著兩隻眼睛走、歪、變窄，轉到側面淡出（53 度開始淡，73 度全不見）。
      // 腮紅在臉的兩邊，比眼睛早轉到看不見的那一面：挪少一點、再窄一點，才不會跑到臉的外面
      const F = spinEyes(d, f), q = F.r * Math.PI / 180, n = e.dataset.a === 'cheeks' ? 1 - .07 * Math.min(2, Math.abs(spinSigned(f))) / 2 : 1, k = F.k * n, ox = (L + w / 2 - F.o[0]) * k;
      e.style.left = (F.o[0] + (F.m[0] - F.o[0]) * n + ox * Math.cos(q) - w / 2).toFixed(2) + '%';
      e.style.top = (T + F.m[1] - F.o[1] + ox * Math.sin(q)).toFixed(2) + '%';
      e.style.rotate = F.r ? F.r.toFixed(1) + 'deg' : '';
      e.style.scale = k.toFixed(3) + ' 1';
      e.style.opacity = Math.max(0, Math.min(1, (c - .3) / .3)).toFixed(2);
    }
  });
}

/* ---------- 一格一格轉 ---------- */
function spinGo(host){ spinLive.add(host); if (!spinTimer) spinTimer = setInterval(spinStep, SPIN_STEP); }
function spinStep(){
  spinLive.forEach(host => {
    const st = SPS.get(host);
    if (!st || !host.isConnected){ spinLive.delete(host); return; }
    if (st.slow && (st.tick = (st.tick || 0) + 1) % 3) return;      // 慢慢轉：三拍走一格
    if (st.turn){ st.f = spinMod(st.f + st.turn.dir); if (--st.turn.n <= 0) st.turn = null; }
    else if (st.f !== st.t){ const diff = ((st.t - st.f + 36) % 24) - 12; st.f = spinMod(st.f + (diff >= 0 ? 1 : -1)); }
    spinDraw(host, st);
    if (!st.turn && st.f === st.t){ spinLive.delete(host); const fn = st.then; st.then = null; if (fn) fn(); }
  });
  if (!spinLive.size){ clearInterval(spinTimer); spinTimer = 0; }
}
// 穿著衣服的娃娃在房間裡最多轉 30 度（衣服只畫到那裡）
const spinDressed = host => [...host.querySelectorAll('.dz-out:not([data-o="scarf"])')].some(e => spinOwn(host, e));   // 只圍紅圍巾的照樣轉，轉到側面圍巾淡出
function spinLimit(host, f){
  f = spinMod(f);
  if (!spinDressed(host) || host.classList.contains('al-ph')) return f;
  const g = spinSigned(f);
  return spinMod(Math.max(-2, Math.min(2, g)));
}
// 轉到第幾格。o.slow 慢慢轉、o.then 轉到之後做什麼、o.rest === false 之後不自動轉回正面
function spinTo(host, frame, o){
  o = o || {};
  const st = host && SPS.get(host);
  if (!st){ if (o.then) o.then(); return; }
  clearTimeout(st.restT);
  st.t = spinLimit(host, frame); st.slow = !!o.slow; st.then = o.then || null; st.turn = null;
  if (REDUCE || !spinSp(host)){ st.f = st.t; spinDraw(host, st); const fn = st.then; st.then = null; if (fn) fn(); }
  else if (st.f !== st.t) spinGo(host);
  else { const fn = st.then; st.then = null; if (fn) fn(); }
  if (o.rest !== false) spinRestLater(host, st);
}
// 停下來一陣子之後，慢慢轉回面向玩家附近：正面或 3/4 側面（坐著、睡著的轉回正面）
function spinRestLater(host, st, ms){
  clearTimeout(st.restT);
  st.restT = setTimeout(() => {
    if (!host.isConnected) return;
    const rs = host.dataset.u !== undefined ? RS[host.dataset.u] : null;
    if ((rs && rs.busy) || spinLive.has(host) || st.hold){ spinRestLater(host, st, 1500); return; }
    const g = spinSigned(st.f), side = g > 0 ? 1 : g < 0 ? -1 : 0;
    let to = 0;
    if (!host.classList.contains('sit') && !host.classList.contains('sleep')){
      if (Math.abs(g) <= 3 && g !== 0) return;                         // 已經是 3/4 側面以內：不用動
      const opts = side ? [0, 2 * side, 3 * side] : [0];
      to = opts[Math.floor(Math.random() * opts.length)];
    }
    if (spinMod(to) !== st.f) spinTo(host, to, {slow: true, rest: false});
  }, ms || 2400 + Math.random() * 1800);
}
// 真的轉一圈
function spinFull(host){
  const st = SPS.get(host); if (!st || REDUCE || !spinSp(host)) return false;
  clearTimeout(st.restT);
  st.t = st.f; st.slow = false; st.then = null; st.turn = {dir: Math.random() < .5 ? 1 : -1, n: SPIN_N};
  spinGo(host); spinRestLater(host, st, 3200);
  return true;
}
// 轉 30 度看一下，再看另一邊，轉回來
function spinLook(host){
  const st = SPS.get(host); if (!st || REDUCE || !spinSp(host)) return false;
  const base = st.f, dir = Math.random() < .5 ? 1 : -1;
  const wait = (ms, fn) => setTimeout(() => { if (host.isConnected && !spinLive.has(host)) fn(); }, ms);
  st.hold = true;
  spinTo(host, base + 2 * dir, {rest: false, then: () => wait(520, () =>
    spinTo(host, base - 2 * dir, {rest: false, then: () => wait(520, () => { st.hold = false; spinTo(host, base); })})) });
  setTimeout(() => { st.hold = false; }, 4000);
  return true;
}
// 往 (dx, dy) 的方向看是第幾格。dy 正的是往畫面下方（靠近玩家）＝正面；房間是從前面往下看的，前後的距離看起來比較短，所以乘大一點
function spinDirFrame(dx, dy){
  if (Math.hypot(dx, dy) < 1.5) return null;
  return spinMod(Math.atan2(dx, dy * 1.8) * 180 / Math.PI / 15);
}
const spinHost = it => (it.guest ? elFor(it) : room.querySelector(`.it[data-u="${it.uid}"]`));   // 來過夜的客人（js/stay.js）是另外畫的元素
// 這隻朝 (dx, dy) 看：3D 的轉過去，沒有 3D 的左右翻面
function spinFace(host, d, dx, dy, o){
  if (!host) return;
  if (SPIN[d]){
    let f = spinDirFrame(dx, dy); if (f === null) return;
    if (o && o.soft) f = spinMod(Math.max(-5, Math.min(5, spinSigned(f))));   // 跟別隻講話：最多轉 75 度，看得到臉，不會背對玩家
    spinTo(host, f, o);
  } else if (SPIN_FLAT[d] && Math.abs(dx) > 3){
    host.classList.toggle('flipx', (dx > 0) !== (SPIN_FLAT[d] === 'r'));
  }
}

/* ---------- 接到房間 ---------- */
// 畫娃娃的時候順便掛上旋轉圖
{ const prev = elFor; elFor = function(it){
    const el = prev(it);
    if (it.kind === 'doll'){ if (!el.dataset.d) el.dataset.d = it.id; if (SPIN[it.id] && !spinSp(el)) spinMount(el, it.id); }
    return el;
  }; }
// 換衣服會把娃娃的圖整個重畫：補掛一次
{ const prev = redressRoom; redressRoom = function(d){ prev(d); spinMountAll(); }; }
// 跳去別的地方：臉朝移動的方向
{ const prev = roamHopTo; roamHopTo = function(it, tx, ty, done){
    try { const [sx, sy] = roamPos(it); spinFace(elFor(it), it.id, tx - sx, ty - sy); } catch (e) {}
    return prev(it, tx, ty, done);
  }; }
// 回到家：轉回正面
{ const prev = roamHome; roamHome = function(it){ prev(it); const el = spinHost(it); if (el){ el.classList.remove('flipx'); spinTo(el, 0, {slow: true, rest: false}); } }; }
// 小動作：3D 的四隻用真的轉；穿著衣服的不轉圈，改成跳兩下
{ const prev = roamIdle; roamIdle = function(it, kind){
    const el = SPIN[it.id] ? spinHost(it) : null;
    if (el && spinSp(el)){
      if (kind === 'spin'){ if (spinDressed(el)) return prev(it, 'jump'); if (spinFull(el)) return; }
      if (kind === 'look' && Date.now() - spinTouch > 1200 && spinLook(el)) return;
    }
    return prev(it, kind);
  }; }
// 講話：旁邊有別隻就轉向牠（牠沒在忙的話也轉過來），旁邊沒有就對著玩家講
function spinNear(it){
  const [x, y] = roamPos(it);
  let best = null, bd = 1e9;
  items.forEach(o => {
    if (o === it || o.kind !== 'doll' || !spinHost(o)) return;
    const [ox, oy] = roamPos(o), dd = Math.hypot(ox - x, (oy - y) * 1.5);
    if (dd < 36 && dd < bd){ bd = dd; best = [o, ox - x, oy - y]; }
  });
  return best;
}
function spinFacePal(a, b){
  const [ax, ay] = roamPos(a), [bx, by] = roamPos(b);
  if (!(RS[a.uid] && RS[a.uid].busy)) spinFace(spinHost(a), a.id, bx - ax, by - ay, {soft: true});
  if (!(RS[b.uid] && RS[b.uid].busy)) spinFace(spinHost(b), b.id, ax - bx, ay - by, {soft: true});
}
{ const prev = roamSay; roamSay = function(it, text){
    try {
      const st = RS[it.uid];
      if (!(st && st.busy)){ const n = spinNear(it); if (n) spinFacePal(it, n[0]); else { const el = spinHost(it); if (el && SPIN[it.id]) spinTo(el, 0); } }
    } catch (e) {}
    return prev(it, text);
  }; }
// 兩隻湊在一起：先面對面
if (typeof roamTogether === 'function'){ const prev = roamTogether; roamTogether = function(a, b){ try { spinFacePal(a, b); } catch (e) {} return prev(a, b); }; }
// 來串門子的娃娃：從門口進來時臉朝裡面
if (typeof rvEl === 'function'){ const prev = rvEl; rvEl = function(uid, v){
    const had = !!room.querySelector(`.rv[data-rv="${uid}"]`), el = prev(uid, v);
    if (!had && el){
      el.dataset.d = v.id;
      const dx = v.side === 'l' ? 30 : -30;
      if (SPIN[v.id]){ const st = spinMount(el, v.id); if (st){ st.f = st.t = spinLimit(el, dx > 0 ? 5 : 19); spinDraw(el, st); spinRestLater(el, st, 2600); } }
      else spinFace(el, v.id, dx, 0);
    }
    return el;
  }; }
// 點牠、抓起牠：轉回正面看你（在自己家、在朋友家都一樣）
room.addEventListener('pointerdown', e => {
  // room.js 的 itemUnder（FIX-08）：點在娃娃透明的地方、下面是家具，就不是點這隻娃娃
  const u = typeof itemUnder === 'function' ? itemUnder(e) : null; if (u && !u.classList.contains('doll')) return;
  const el = u || (e.target.closest && e.target.closest('.doll')); if (!el) return;
  spinTouch = Date.now();
  el.classList.remove('flipx');
  if (SPS.get(el)) spinTo(el, 0, {rest: false});
}, true);

/* ---------- 相簿：手指左右滑，轉 360 度 ---------- */
function spinAlbum(ph){
  const d = ph.dataset.spin;
  if (!SPIN[d]) return;
  const st = spinMount(ph, d);
  if (ph.dataset.on || !ph.querySelector('.sp3')) return;
  ph.dataset.on = '1'; ph.classList.add('spin-on');
  ph.tabIndex = 0; ph.setAttribute('role', 'slider'); ph.setAttribute('aria-label', `${DOLL_NAME[d]}，左右滑可以轉一圈`);
  const set = f => { st.f = st.t = spinMod(f); st.turn = null; spinLive.delete(ph); spinDraw(ph, st); ph.setAttribute('aria-valuenow', st.f * 15); ph.classList.add('spun'); };
  ph.setAttribute('aria-valuemin', 0); ph.setAttribute('aria-valuemax', 345); ph.setAttribute('aria-valuenow', 0);
  const tip = document.createElement('small'); tip.className = 'spin-tip'; tip.textContent = '左右滑，轉一圈'; ph.appendChild(tip);
  let down = false, sx = 0, sf = 0;
  // 相簿本來有「左右滑換一頁」（js/album.js，掛在 #sheet 上）：在照片上滑是轉娃娃，不要讓它換頁
  ph.addEventListener('pointerdown', e => { e.stopPropagation(); down = true; sx = e.clientX; sf = st.f; try { ph.setPointerCapture(e.pointerId); } catch (err) {} });
  ph.addEventListener('pointermove', e => { if (!down) return; const f = spinMod(sf + (e.clientX - sx) / 9); if (f !== st.f) set(f); });
  const up = () => { down = false; };
  ph.addEventListener('pointerup', up); ph.addEventListener('pointercancel', up);
  ph.addEventListener('keydown', e => { if (e.key === 'ArrowRight'){ set(st.f + 1); e.preventDefault(); } else if (e.key === 'ArrowLeft'){ set(st.f - 1); e.preventDefault(); } });
}
new MutationObserver(() => { document.querySelectorAll('.al-ph[data-spin]:not([data-on])').forEach(spinAlbum); })
  .observe(document.querySelector('#sheet'), {childList: true, subtree: true});

// 一開始就在畫面上的娃娃
spinMountAll();
room.querySelectorAll('.it.doll').forEach(el => { const it = items.find(i => String(i.uid) === el.dataset.u); if (it){ el.dataset.d = it.id; spinMount(el, it.id); } });
