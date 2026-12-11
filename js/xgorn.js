/* 聖誕小遊戲：幫大樹掛吊飾（1203-79，12/11 解鎖；關卡、蓋章、給幣的規矩在 js/xgame.js）
   吊飾在樹上面左右滑，點一下（或按空白鍵）掉下去；掉的時候碰到樹上空的位置就掛上去，沒碰到就掉在雪地上，再來一顆。不扣東西、不限時間。
   全部的位置都掛滿就過關，樹頂的星星亮起來。給幣（3～5）看用了幾顆就掛滿。
   - 第一關：小樹 6 個位置，吊飾滑得慢
   - 第二關：10 個位置，滑快一點
   - 第三關：一次兩個吊飾在滑（下面那顆是下一個要掉的；掉了以後上面那顆降下來，上面再出一顆新的）
   - 第四關：大樹 16 個位置，樹被風吹得左右晃（掛上去的吊飾跟著晃）
   畫面是一張 SVG（寬 100、高 130），樹用大聖誕樹同一個畫法（js/xmas.js 的 xmTree），吊飾也是吊飾攤那六種。樣式在 css/style.css 的 xgo- 開頭。 */
const XGO_W = 100, XGO_H = 130, XGO_R = 3.3;
// 每一關：位置（[上下 0～1, [左右（樹最下面半寬的幾成）]]）、樹的大小、滑多快（每秒幾格）、幾顆一起滑、晃多大（度）
const XGO_LV = [
  {rows: [[.34, [0]], [.58, [-.3, .3]], [.86, [-.52, 0, .52]]], top: 44, base: 118, hw: 30, v: [26], sway: 0},
  {rows: [[.26, [0]], [.46, [-.28, .28]], [.66, [-.46, 0, .46]], [.88, [-.62, -.21, .21, .62]]], top: 38, base: 120, hw: 35, v: [40], sway: 0},
  {rows: [[.26, [0]], [.46, [-.28, .28]], [.66, [-.46, 0, .46]], [.88, [-.62, -.21, .21, .62]]], top: 40, base: 120, hw: 35, v: [30, 44], sway: 0},
  {rows: [[.2, [0]], [.36, [-.24, .24]], [.52, [-.42, 0, .42]], [.7, [-.56, -.19, .19, .56]], [.9, [-.66, -.4, -.13, .13, .4, .66]]], top: 32, base: 122, hw: 41, v: [36], sway: 3.2},
];
const XGO_KIND = ['star', 'ball', 'bell', 'cane', 'sock', 'flake'];
const XGO_LANE = [17, 8];   // 滑的那一排（下面那排先掉）
function xgoPlay(k, done){
  const L = XGO_LV[k], c = typeof stwC === 'function' ? stwC() : {dk: v => v};
  const h = L.base - L.top, cx = 50;
  const slots = L.rows.flatMap(([v, us]) => us.map(u => ({x: cx + u * L.hw, y: L.top + h * v, k: ''})));
  const N = slots.length;
  const tree = xmTree(c, cx, L.top, L.base, L.hw, null, {r: L.hw * .075}).svg;
  const o = gameShell(`幫大樹掛吊飾・第 ${k + 1} 關`, `<div class="gm-body"><div class="xgo-field" tabindex="0" role="button" aria-label="點一下讓吊飾掉下去，也可以按空白鍵">
      <svg class="xgo-svg" viewBox="0 0 ${XGO_W} ${XGO_H}" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
        <rect y="${L.base - 3}" width="100" height="${XGO_H - L.base + 3}" fill="#f4f7fb"/><path d="M0 ${L.base - 2}q25-4 50 0t50 0" fill="#fff"/>
        <g class="xgo-tree">${tree}<g class="xgo-hooks"></g><g class="xgo-hung"></g><g class="xgo-top"></g></g>
        <g class="xgo-mov"></g>
      </svg><p class="xgo-msg" aria-live="polite"></p></div>
    <p class="gm-tip">吊飾滑到空的位置上面時點一下。沒掛到不扣東西，再來一顆就好。</p></div>`);
  const field = o.querySelector('.xgo-field'), tg = o.querySelector('.xgo-tree'), hooks = o.querySelector('.xgo-hooks'), hung = o.querySelector('.xgo-hung');
  const topG = o.querySelector('.xgo-top'), mov = o.querySelector('.xgo-mov'), msgEl = o.querySelector('.xgo-msg'), st = o.querySelector('.gm-st');
  let n = 0, drops = 0, over = false, ang = 0, kind = 0, msgT = 0;
  const t0 = performance.now(); let prev = t0;
  const paintHooks = () => { hooks.innerHTML = slots.map(s => s.k ? '' : `<circle cx="${s.x.toFixed(2)}" cy="${s.y.toFixed(2)}" r="${(XGO_R * .95).toFixed(2)}" fill="#fff" fill-opacity=".28" stroke="#fff" stroke-width=".45" stroke-dasharray="1.2 1"/>`).join(''); };
  const msg = t => { msgEl.textContent = t; msgEl.classList.remove('on'); void msgEl.offsetWidth; msgEl.classList.add('on'); clearTimeout(msgT); msgT = setTimeout(() => msgEl.classList.remove('on'), 1100); };
  // 滑的吊飾：每一排一顆
  const lanes = L.v.map((v, i) => ({y: XGO_LANE[i], v: v * (i % 2 ? -1 : 1), x: 20 + i * 45, k: XGO_KIND[(kind++) % XGO_KIND.length], el: null, dy: 0}));
  const mk = (cls, it) => { const g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.setAttribute('class', cls); g.innerHTML = xmOrn(it.k, 0, 0, XGO_R) + (cls.includes('next') && lanes.length > 1 ? `<path d="M0 ${XGO_R + 1.6}l-1.4 2h2.8z" fill="#fff"/>` : ''); mov.appendChild(g); return g; };
  lanes.forEach((ln, i) => { ln.el = mk('xgo-o' + (i ? ' back' : ' next'), ln); });
  let fall = null;   // 正在掉的那一顆：{x, y, v, k, el}
  // 樹晃的時候，位置跟著轉（繞著樹腳）
  const at = s => { if (!ang) return [s.x, s.y]; const a = ang * Math.PI / 180, dx = s.x - cx, dy = s.y - L.base; return [cx + dx * Math.cos(a) - dy * Math.sin(a), L.base + dx * Math.sin(a) + dy * Math.cos(a)]; };
  const drop = () => {
    if (over || fall || !o.isConnected) return;
    const ln = lanes[0]; drops++;
    fall = {x: ln.x, y: ln.y, v: 0, k: ln.k, el: ln.el};
    fall.el.setAttribute('class', 'xgo-o fall');
    if (lanes.length > 1){   // 上面那顆降下來，上面再出一顆
      const up = lanes[1];
      lanes[0] = Object.assign({}, up, {y: XGO_LANE[0], v: up.v, dy: XGO_LANE[1] - XGO_LANE[0]}); lanes[0].el.setAttribute('class', 'xgo-o next');
      lanes[0].el.innerHTML = xmOrn(lanes[0].k, 0, 0, XGO_R) + `<path d="M0 ${XGO_R + 1.6}l-1.4 2h2.8z" fill="#fff"/>`;
      lanes[1] = {y: XGO_LANE[1], v: L.v[1] * (Math.random() < .5 ? 1 : -1), x: Math.random() < .5 ? 12 : 88, k: XGO_KIND[(kind++) % XGO_KIND.length], dy: 0};
      lanes[1].el = mk('xgo-o back', lanes[1]);
    } else lanes[0] = {y: XGO_LANE[0], v: ln.v, x: ln.x, k: XGO_KIND[(kind++) % XGO_KIND.length], el: null, dy: 0, wait: .35};
  };
  const hang = (s, f) => {
    s.k = f.k; n++; f.el.remove();
    const g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.setAttribute('class', 'xgo-h');
    g.setAttribute('transform', `translate(${s.x.toFixed(2)} ${s.y.toFixed(2)})`); g.innerHTML = `<g class="pop">${xmOrn(s.k, 0, 0, XGO_R)}</g>`; hung.appendChild(g);
    paintHooks();
    if (n >= N) win(); else msg(n === N - 1 ? '還差一顆！' : ['掛好了', '漂亮', '剛剛好'][n % 3]);
  };
  const miss = f => {
    f.el.setAttribute('class', 'xgo-o miss'); const e = f.el; setTimeout(() => e.remove(), 700);
    msg('掉到雪地上了，再來一顆');
  };
  const win = () => {
    over = true;
    topG.innerHTML = `<circle cx="${cx}" cy="${L.top}" r="${L.hw * .3}" fill="#ffd75e" opacity=".35" class="xgo-glow"/><path d="${xmStarD(cx, L.top, L.hw * .13)}" fill="#ffd75e" stroke="#d99a00" stroke-width="${L.hw * .018}" stroke-linejoin="round"/>`;
    lanes.forEach(l => l.el && l.el.remove()); msg('掛滿了！樹頂的星星亮了');
    st.textContent = '';
    setTimeout(() => { if (o.isConnected) done(drops <= N + 2 ? 5 : drops <= N * 1.6 ? 4 : 3, `${N} 個位置都掛滿了，用了 ${drops} 顆吊飾`); }, REDUCE ? 600 : 1500);
  };
  field.addEventListener('pointerdown', e => { e.preventDefault(); drop(); });
  field.addEventListener('keydown', e => { if (e.key === ' ' || e.key === 'Enter'){ e.preventDefault(); drop(); } });
  field.focus({preventScroll: true});
  paintHooks();
  const tick = now => {
    if (!o.isConnected) return;
    const dt = Math.min(50, now - prev) / 1000, el = (now - t0) / 1000; prev = now;
    if (L.sway && !REDUCE){ ang = L.sway * Math.sin(el * Math.PI * 2 / 3.4) + L.sway * .35 * Math.sin(el * 5.1); tg.setAttribute('transform', `rotate(${ang.toFixed(2)} ${cx} ${L.base})`); }
    if (!over) lanes.forEach(ln => {
      if (ln.wait > 0){ ln.wait -= dt; if (ln.wait <= 0) ln.el = mk('xgo-o next', ln); return; }
      if (!ln.el) return;
      ln.x += ln.v * dt; if (ln.x > 92){ ln.x = 92; ln.v = -Math.abs(ln.v); } if (ln.x < 8){ ln.x = 8; ln.v = Math.abs(ln.v); }
      if (ln.dy > 0) ln.dy = Math.max(0, ln.dy - dt * 40);
      ln.el.setAttribute('transform', `translate(${ln.x.toFixed(2)} ${(ln.y - ln.dy).toFixed(2)})`);
    });
    if (fall){
      const y0 = fall.y; fall.v += 160 * dt; fall.y += fall.v * dt;
      fall.el.setAttribute('transform', `translate(${fall.x.toFixed(2)} ${fall.y.toFixed(2)})`);
      // 掉的時候經過的空位置（從上面數第一個）就掛上去
      let got = null;
      for (const s of slots){ if (s.k) continue; const [sx, sy] = at(s); if (sy >= y0 - 1 && sy <= fall.y + 1 && Math.abs(sx - fall.x) <= XGO_R * 1.25){ got = s; break; } }
      if (got){ const f = fall; fall = null; hang(got, f); }
      else if (fall.y > L.base + 4){ const f = fall; fall = null; miss(f); }
    }
    if (!over) st.textContent = `掛了 ${n}／${N} 顆`;
    gmRaf = requestAnimationFrame(tick);
  };
  gmRaf = requestAnimationFrame(tick);
}
XG_PLAY.orn = xgoPlay;
