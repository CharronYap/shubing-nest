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
   這個檔要放在 room.js、spin.js、xphono.js（MB_FIG）後面載入：包 room.js 的 react。 */
const MAG_DOLLS = ['piggy', 'nyanko'];
const MAG_W = 30;            // 放大鏡多寬（房間寬的百分比）；css 另外限制最大 200px
const MAG_STEP = 125;        // 一格 125 毫秒，一圈 3 秒
const MAG_HOLD = 1600;       // 轉回正面以後停多久
const MAG_STILL = 3200;      // 不轉的時候（減少動態、穿衣服）停多久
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
// 放大鏡放在娃娃旁邊（右邊放得下就右邊，不然左邊），中間大概在娃娃身體的高度；超出房間就往裡面挪
function magPlace(m){
  const el = m.el, de = typeof elFor === 'function' ? elFor(m.it) : null;
  let x = m.it.x, y = roomY(m.it.y);
  if (de && de.style.left){ x = parseFloat(de.style.left); y = parseFloat(de.style.top); }   // 自己在走的時候，元素的位置比存檔新
  const [dw, dh] = sizeOf(m.it), mh = MAG_W * RATIO;
  const side = x + dw / 2 + 1.5 + MAG_W <= 99 ? 1 : -1;
  const cx = Math.max(MAG_W / 2 + 1, Math.min(99 - MAG_W / 2, x + side * (dw / 2 + 1.5 + MAG_W / 2)));
  const cy = Math.max(mh / 2 + 1, Math.min(99 - mh / 2, y - dh * .45));
  el.style.left = cx + '%'; el.style.top = cy + '%';
  el.classList.toggle('l', side < 0);
}
function magShow(it){
  if (!it || VISIT || !MAG_DOLLS.includes(it.id) || typeof room === 'undefined') return;
  magHide(true);
  const d = it.id, C = magTone(), look = typeof lookOf === 'function' ? lookOf(d) : {};
  const dressed = !!((look.outfit && look.outfit !== 'none') || (look.hat && look.hat !== 'none'));
  const spin = !dressed && typeof SPIN !== 'undefined' && SPIN[d];
  const el = document.createElement('div'); el.className = 'mag'; el.setAttribute('aria-hidden', 'true');
  el.style.setProperty('--mg-rim', C.wood || '#8a5a45'); el.style.setProperty('--mg-rim2', C.sun || '#ffd36e'); el.style.setProperty('--mg-bg', C.paper || '#fbf6ea');
  el.style.width = MAG_W + '%';
  let inner;
  if (spin){
    const b = magFigBox(d);
    inner = `<i class="mg-f" style="left:${(b.x * 100).toFixed(2)}%;top:${(b.y * 100).toFixed(2)}%;width:${(b.s * 100).toFixed(2)}%;height:${(b.s * 100).toFixed(2)}%;background-image:url('${SPIN[d].src}');background-position:${magPos(0)}"></i>`;
  } else inner = `<span class="mg-png">${typeof dollPic === 'function' ? dollPic(d) : `<img src="${SPR[d]}" alt="">`}</span>`;
  el.innerHTML = `<span class="mg-hd"></span><span class="mg-gl">${inner}<span class="mg-shine"></span></span>`;
  el.addEventListener('pointerdown', e => { e.stopPropagation(); magHide(); });
  room.appendChild(el);
  const m = magCur = {el, it, room: roomId, f: 0, still: !spin || REDUCE, t: 0};
  magPlace(m);
  const alive = () => magCur === m && document.contains(el) && roomId === m.room && !document.hidden
    && (typeof page === 'undefined' || page === 'room') && items.includes(m.it);
  const tick = () => {
    if (!alive()){ if (magCur === m) magHide(true); return; }
    magPlace(m);
    if (m.still){   // 不轉：一直看還在不在（換房間、換頁馬上收），時間到收起來
      m.f += 250; m.t = setTimeout(m.f >= MAG_STILL ? () => { if (alive()) magHide(); else if (magCur === m) magHide(true); } : tick, 250); return;
    }
    m.f++;
    const f = m.f % 24, fig = el.querySelector('.mg-f');
    if (fig) fig.style.backgroundPosition = magPos(f);
    if (m.f >= 24){ m.t = setTimeout(() => { if (alive()) magHide(); else if (magCur === m) magHide(true); }, MAG_HOLD); return; }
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
