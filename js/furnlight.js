/* 晚上的家具光（2026-12-18，接 FUR-02 會動的家具 js/furnmove.js；FUR-02 當時留著「要畫新的光，等使用者決定」，12/18 使用者說直接做）
   - 星球燈：晚上或關燈時，在燈上方的牆上投一圈淡淡的星星，整圈慢慢轉（2 分鐘一圈），星星分兩組輪流亮暗。
   - 小帳篷：晚上或關燈時，門裡面透出暖光，門口地上一小片暖色。光是靜的，不閃。關燈時門口多一小團暖光壓在變暗那一層上面。
   條件跟吊燈串一樣（.screen.night 或 .room.off），白天開著燈看不到。
   - 只在房間裡（.it、房間的圖層）；收納架、家具收藏、小店的小圖看不到（帳篷的光預設 opacity 0，只有房間裡晚上才打開）。拍照、明信片照舊是靜的，不畫這兩種光。
   - 減少動態效果、地圖下面「家具的小動畫」關掉：星星不轉、不閃，固定一圈；帳篷的光本來就不動。
   - 效能：一盞星球燈只多一個圖層（裡面兩張小 SVG），只動 transform 和 opacity，交給瀏覽器的合成層，不用計時器；白天 display:none，動畫跟著停。
     房間重畫（render）時沿用同一個圖層，只改位置，轉到一半不會跳回去。
   - 不改存檔、不改規則。 */
(() => {
  const STAR = (x, y, r) => `<path d="M${x} ${y - r}L${(x + r * .28).toFixed(2)} ${(y - r * .28).toFixed(2)}L${x + r} ${y}L${(x + r * .28).toFixed(2)} ${(y + r * .28).toFixed(2)}L${x} ${y + r}L${(x - r * .28).toFixed(2)} ${(y + r * .28).toFixed(2)}L${x - r} ${y}L${(x - r * .28).toFixed(2)} ${(y - r * .28).toFixed(2)}z"/>`;
  // 兩圈星星：外圈 12 顆、內圈 7 顆，大小交錯；分成 A、B 兩組輪流亮
  const ring = (n, R, r0, off) => Array.from({length: n}, (_, i) => { const a = (i / n) * Math.PI * 2 + off; return [50 + R * Math.cos(a), 50 + R * Math.sin(a), r0 * (i % 3 === 0 ? 1.35 : i % 3 === 1 ? .8 : 1)]; });
  const PTS = [...ring(12, 40, 2.6, 0), ...ring(7, 25, 2, .45)].map(([x, y, r]) => [+x.toFixed(1), +y.toFixed(1), +r.toFixed(2)]);
  const layer = k => `<svg viewBox="0 0 100 100" aria-hidden="true"><g fill="#ffe7a0">${PTS.filter((p, i) => i % 2 === k).map(([x, y, r]) => STAR(x, y, r)).join('')}</g></svg>`;
  const SKY = `<div class="fxl-a">${layer(0)}</div><div class="fxl-b">${layer(1)}</div>`;

  // 星星那一圈放在牆上：圓心在燈的正上方，高度限制在牆的 25%～62%（燈擺在地板前面也一樣照在牆上）
  function paintStars(){
    if (typeof room === 'undefined' || !room) return;
    const lamps = items.filter(i => i.kind === 'furn' && i.id === 'planetlamp' && FURN.planetlamp);
    let wall = room.querySelector(':scope > .fxl-wall');
    if (!lamps.length){ if (wall) wall.remove(); return; }
    if (!wall){ wall = document.createElement('div'); wall.className = 'fxl-wall'; wall.setAttribute('aria-hidden', 'true'); room.appendChild(wall); }
    const keep = new Set();
    lamps.forEach(l => {
      const u = String(l.uid); keep.add(u);
      let el = wall.querySelector(`.fxl-sky[data-u="${u}"]`);
      if (!el){ el = document.createElement('div'); el.className = 'fxl-sky'; el.dataset.u = u; el.innerHTML = SKY; wall.appendChild(el); }
      const [w, h] = sizeOf(l), [gx, gy] = FURN.planetlamp.glow || [.5, .26];
      const wy = WALL * 100, y = Math.max(wy * .25, Math.min(wy * .62, roomY(l.y) - (1 - gy) * h));
      el.style.left = (l.x + (gx - .5) * w) + '%'; el.style.top = y + '%'; el.style.width = (w * 3.4) + '%';
    });
    wall.querySelectorAll('.fxl-sky').forEach(el => { if (!keep.has(el.dataset.u)) el.remove(); });
  }
  // 關燈時房間會蓋一層暗色（z-index 400），帳篷圖裡的光會跟著變暗：門口另外放一小團暖光壓在暗層上面，只在關燈時出現（跟燈的 .glow 一樣）
  function paintTentGlow(){
    const tents = items.filter(i => i.kind === 'furn' && i.id === 'minitent' && FURN.minitent), keep = new Set();
    tents.forEach(t => {
      const u = String(t.uid); keep.add(u);
      let el = room.querySelector(`:scope > .fxl-tglow[data-u="${u}"]`);
      if (!el){ el = document.createElement('div'); el.className = 'fxl-tglow'; el.dataset.u = u; el.setAttribute('aria-hidden', 'true'); room.appendChild(el); }
      const [w, h] = sizeOf(t);
      el.style.left = t.x + '%'; el.style.top = (roomY(t.y) - .3 * h) + '%'; el.style.width = (w * .95) + '%';
    });
    room.querySelectorAll(':scope > .fxl-tglow').forEach(el => { if (!keep.has(el.dataset.u)) el.remove(); });
  }
  if (typeof renderGlow === 'function'){ const prev = renderGlow; renderGlow = function(){ prev(); try { paintStars(); paintTentGlow(); } catch (e) { console.info('[furnlight]', e); } }; }

  // 小帳篷門裡的暖光：加在原本的圖後面（紙雕版、舊版、之後加的配色都加），門口地上一小片
  const TENT = `<g class="fxl-tent" opacity="0"><path d="M48 15L35.200 66h25.600z" fill="#ffd98a"/><path d="M48 34L41.500 66h13z" fill="#fff1bf"/><ellipse cx="48" cy="68.500" rx="21" ry="3.400" fill="#ffd98a" opacity=".55"/></g>`;
  const f = typeof FURN !== 'undefined' && FURN.minitent;
  if (f){
    const wrap = fn => (typeof fn === 'function' ? (...a) => fn(...a) + TENT : fn);
    f.svg = wrap(f.svg);
    if (f.cvs) Object.keys(f.cvs).forEach(k => { f.cvs[k] = wrap(f.cvs[k]); });
  }
})();
