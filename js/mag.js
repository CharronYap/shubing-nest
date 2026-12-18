/* ================= 放大鏡（1203-108） =================
   2026-12-13 使用者：「貓咪老師和火腿太小了有什麼辦法在維持原本大小的情況 加放大鏡嗎還是什麼功能可以讓我想看清楚的時候看」，
   選了「點一下就放大」：房間裡點火腿或貓咪老師（照真的玩偶比例只有小公仔那麼大，js/data.js 的 DOLL_FIT），
   牠旁邊跳出一個圓形放大鏡，裡面是牠放大的樣子，慢慢轉一圈（用 js/spin.js 同一張 24 格旋轉圖，一格 384 像素，放大了也清楚），
   轉回正面停一下就自己收起來。原本點牠會冒愛心、說一句話照舊（話在頭上，放大鏡放旁邊，不疊在一起）。
   - 哪幾隻會跳：MAG_DOLLS。之後別隻也要，加進去就好（要有旋轉圖；沒有的用平常那張圖放大）。
   - 穿衣服、戴帽子的時候：旋轉圖上沒有衣服帽子，改用平常那張圖（連衣服帽子）放大，不轉。
   - 「減少動態效果」：不轉，只放正面那一格。
   - 放大鏡跟著那隻走（牠自己走動的時候）；點放大鏡、換房間、離開房間那一頁、切到別的分頁就收起來。同時只有一個。
   - 去朋友家（VISIT）不跳。只在記憶體，不存檔。
   1203-119（2026-12-19）使用者覺得怪：晚上點睡著的貓咪老師，夢的視窗打開了，放大鏡也一起跳出來，被壓在暗色底下。看過樣張選了 B「放大泡泡」：
   - 打開視窗時不跳：點這一下打開了夢、信、今天的小事或其他蓋住房間的視窗（magBlocked），就不跳；放大鏡已經在的時候，有視窗打開馬上收起來。
   - 小一點：房間寬的兩成二（css 最大 150px）。
   - 拿掉手柄，改成像說話泡泡一樣，邊上一個小三角尾巴指著那一隻（泡泡在右邊尾巴在左側，反過來也一樣），顏色同外框（紙雕的木頭色）；泡泡和娃娃中間多留尾巴的空間。
   - 穿衣服、戴帽子：也轉一圈（使用者 12/19 改需求，原本的左右晃作廢）。畫法照房間裡娃娃轉身（js/spin.js）：
     泡泡裡放平常那張連衣服帽子的圖，用 spinMount 把旋轉圖疊在身體上，每一格叫 spinDraw，衣服、帽子照 spinWear 的規則跟著走
     （頭離轉軸遠的衣服跟帽子一樣繞轉軸走、衣服轉過 30 度淡出、60 度不見，轉回來再出現；墨鏡、腮紅跟著臉、轉到側面淡出）。
     衣服、帽子跟身體是同一個框（.dz）裡的位置，放大後跟房間裡一樣對準身體。轉回正面停 1.6 秒再收，跟沒穿衣服一樣。
     旋轉圖還沒載好（很少見：房間裡那隻通常已經載了）：先放正面不轉，3.2 秒後收。
   - 「減少動態效果」：不轉也不晃，只放正面。
   這個檔要放在 room.js、spin.js、xphono.js（MB_FIG）後面載入：包 room.js 的 react。 */
const MAG_DOLLS = ['piggy', 'nyanko'];
const MAG_W = 22;            // 放大泡泡多寬（房間寬的百分比）；css 另外限制最大 150px（MAG_MAX）
const MAG_MAX = 150;
const MAG_GAP = 4;           // 尾巴尖端和娃娃之間留幾像素
const MAG_STEP = 125;        // 一格 125 毫秒，一圈 3 秒
const MAG_HOLD = 1600;       // 轉回正面以後停多久
const MAG_STILL = 3200;      // 不轉的時候（減少動態）停多久
// 蓋住房間的視窗：夢、信、拿到東西的卡（.over）、出門、明信片放大、音樂盒（role=dialog）、今天的小事（#sheet）。
// 不一隻一隻特判：之後多了新的視窗，只要是 .over 或 role=dialog 就算
const MAG_COVER = '.over, [role="dialog"], [aria-modal="true"]';
function magBlocked(){
  const sh = document.getElementById('sheet'); if (sh && !sh.hidden) return true;
  for (const e of document.querySelectorAll(MAG_COVER)){
    if (e.hidden || e.closest('.mag')) continue;
    if (e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden') return true;
  }
  return false;
}
let magCur = null;           // {el, it, room, t, f, still}

function magTone(){
  const P = window.PAPER && typeof PAPER.tone === 'function' ? PAPER.tone() : null;
  return P && P.paper ? P : {paper: '#fbf6ea', ink: '#23264a', wood: '#8a5a45', wood2: '#623f30', sun: '#ffd36e'};
}
function magHide(fast){
  const m = magCur; if (!m) return;
  magCur = null; clearTimeout(m.t);
  const el = m.el;
  if (fast || REDUCE){ el.remove(); return; }
  el.classList.add('out'); setTimeout(() => el.remove(), 320);
}
// 旋轉圖第 f 格在 6×4 的哪裡（跟 js/xphono.js 的 mbPos 一樣）
const magPos = f => `${(f % 6) * 20}% ${Math.floor(f / 6) * 100 / 3}%`;
// 小娃娃在放大鏡裡的位置：照 MB_FIG（每一隻旋轉圖的轉軸踩在哪、量大小的數字）放到鏡子中間，佔鏡子大約七成五
function magFigBox(d){
  const g = (typeof MB_FIG !== 'undefined' && MB_FIG[d]) || {ay: 300, m: 280};
  const s = .74 / g.m, cs = 384 * s;             // 鏡子寬當 1
  const cy = .5 + g.m * s / 2;                   // 腳踩的地方：讓整隻的中間在鏡子中間
  return {x: .5 - 192 * s, y: cy - g.ay * s, s: cs};
}
// 放大泡泡放在娃娃旁邊（右邊放得下就右邊，不然左邊），中間大概在娃娃身體的高度；超出房間就往裡面挪。
// 泡泡和娃娃中間留尾巴的長度（泡泡寬的 14%）再多幾像素；尾巴上下的位置對著娃娃身體（泡泡被擠到房間邊上時也指得到）
function magPlace(m){
  const el = m.el, de = typeof elFor === 'function' ? elFor(m.it) : null;
  let x = m.it.x, y = roomY(m.it.y);
  if (de && de.style.left){ x = parseFloat(de.style.left); y = parseFloat(de.style.top); }   // 自己在走的時候，元素的位置比存檔新
  const rw = (m.room && room.clientWidth) || 400;
  const w = Math.min(MAG_W, MAG_MAX / rw * 100), mh = w * RATIO;   // 真正的寬（css 最大 150px）
  const [dw, dh] = sizeOf(m.it), gap = w * .14 + MAG_GAP / rw * 100;
  const side = x + dw / 2 + gap + w <= 99 ? 1 : -1;
  const cx = Math.max(w / 2 + 1, Math.min(99 - w / 2, x + side * (dw / 2 + gap + w / 2)));
  const by = y - dh * .45;                       // 娃娃身體的高度
  const cy = Math.max(mh / 2 + 1, Math.min(99 - mh / 2, by));
  const ty = Math.max(28, Math.min(72, 50 + (by - cy) / mh * 100));
  el.style.left = cx + '%'; el.style.top = cy + '%';
  el.style.setProperty('--mg-ty', ty.toFixed(1) + '%');
  el.classList.toggle('l', side < 0);
}
function magShow(it){
  if (!it || VISIT || !MAG_DOLLS.includes(it.id) || typeof room === 'undefined') return;
  magHide(true);
  if (magBlocked()) return;                      // 點這一下打開了夢、信……：不跳
  const d = it.id, C = magTone(), look = typeof lookOf === 'function' ? lookOf(d) : {};
  const dressed = !!((look.outfit && look.outfit !== 'none') || (look.hat && look.hat !== 'none'));
  const has3d = typeof SPIN !== 'undefined' && !!SPIN[d];
  const wearSpin = dressed && has3d && !REDUCE && typeof spinMount === 'function' && typeof spinImg !== 'undefined';
  if (wearSpin && spinImg[d] !== 2) spinLoad(d);   // 還沒載：這次不轉，下次就有
  const el = document.createElement('div'); el.className = 'mag'; el.setAttribute('aria-hidden', 'true');
  el.style.setProperty('--mg-rim', C.wood || '#8a5a45'); el.style.setProperty('--mg-rim2', C.sun || '#ffd36e'); el.style.setProperty('--mg-bg', C.paper || '#fbf6ea');
  el.style.width = MAG_W + '%';
  let inner;
  if (!dressed && has3d){
    const b = magFigBox(d);
    inner = `<i class="mg-f" style="left:${(b.x * 100).toFixed(2)}%;top:${(b.y * 100).toFixed(2)}%;width:${(b.s * 100).toFixed(2)}%;height:${(b.s * 100).toFixed(2)}%;background-image:url('${SPIN[d].src}');background-position:${magPos(0)}"></i>`;
  } else inner = `<span class="mg-png">${typeof dollPic === 'function' ? dollPic(d) : `<img src="${SPR[d]}" alt="">`}</span>`;
  el.innerHTML = `<span class="mg-tl"><i></i></span><span class="mg-gl">${inner}<span class="mg-shine"></span></span>`;
  el.addEventListener('pointerdown', e => { e.stopPropagation(); magHide(); });
  room.appendChild(el);
  // 穿衣服：旋轉圖疊在那張圖的身體上（跟房間、相簿同一個 spinMount），衣服帽子由 spinDraw 跟著角度擺
  let wear = null;
  if (wearSpin && spinImg[d] === 2){
    const host = el.querySelector('.mg-png'), st = host && spinMount(host, d);
    if (st && spinSp(host)){ wear = {host, st}; st.f = st.t = 0; spinDraw(host, st); }
  }
  const spin = (!dressed && has3d) || !!wear;
  const m = magCur = {el, it, room: roomId, f: 0, still: !spin || REDUCE, t: 0, t0: Date.now(), wear};
  magPlace(m);
  const alive = () => magCur === m && document.contains(el) && roomId === m.room && !document.hidden
    && (typeof page === 'undefined' || page === 'room') && items.includes(m.it);
  const tick = () => {
    if (!alive() || magBlocked()){ if (magCur === m) magHide(true); return; }
    magPlace(m);
    if (m.still){   // 不轉（減少動態、轉完停在正面）：一直看還在不在（換房間、換頁、開視窗馬上收），時間到收起來。照實際經過的時間算，頁面忙的時候不會拖長
      const left = MAG_STILL - (Date.now() - m.t0);
      m.t = setTimeout(left <= 250 ? () => { if (alive() && !magBlocked()) magHide(); else if (magCur === m) magHide(true); } : tick, Math.max(0, Math.min(250, left))); return;
    }
    m.f++;
    const f = m.f % 24, fig = el.querySelector('.mg-f');
    if (fig) fig.style.backgroundPosition = magPos(f);
    if (m.wear){ m.wear.st.f = m.wear.st.t = f; spinDraw(m.wear.host, m.wear.st); }
    if (m.f >= 24){   // 轉回正面：停 MAG_HOLD 再收；停的時候照樣每 0.25 秒看一次（開視窗、換房間馬上收）
      m.still = true; m.t0 = Date.now() - (MAG_STILL - MAG_HOLD); m.t = setTimeout(tick, 250); return; }
    m.t = setTimeout(tick, MAG_STEP);
  };
  if (m.still) tick();
  else m.t = setTimeout(tick, 420);   // 先跳出來，再開始轉
}
// 點了那隻：照 room.js 原本的（愛心、說話），再跳放大鏡
{ const prev = react;
  react = function(it){ const r = prev.apply(this, arguments); try { magShow(it); } catch (e) { console.info('[mag]', e); } return r; }; }
// 換房間馬上收起來（不用等下一格）
if (typeof goRoom === 'function'){ const g = goRoom; goRoom = function(){ magHide(true); return g.apply(this, arguments); }; }
// 切分頁：收起來
document.addEventListener('visibilitychange', () => { if (document.hidden) magHide(true); });
