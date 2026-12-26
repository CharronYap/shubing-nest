/* ================= 跨年短片的外景一：鎮上的街、山坡頂（1203-167，2026-12-26） =================
   NY26Town.street(G)：除夕晚上的街。相館、熱湯攤、書店、住家，路燈和跨街的掛旗。街沿著 x，娃娃在 z -0.6～2.8 走，鏡頭在 +z。
   NY26Town.lookout(G)：街尾的山坡頂。欄杆、兩支路燈、掛著七顆紙星星的掛旗，外面是整個山谷：小鎮、結冰的湖、一層一層的紙山。最後放煙火的地方。
   全部用 js/x25gl.js 的 X3.Geo 剪出來，沒有模型檔。窗戶裡面、招牌的字畫在同一張貼圖（atlas），整組場景只多兩個節點。
   每一組回傳 {nodes, env, lamps, marks, snow, tick(f, dt), …}，用法寫在各自的函式上面。單位跟其他場景一樣：薯餅從正面看寬 1.87。 */
const NY26Town = (() => {
  'use strict';
  if (typeof X3 === 'undefined' || typeof X3Set === 'undefined') return null;
  const {Geo, M4, V, mixHex, hex, lin} = X3, {node, rng, FT, rrp} = X3Set, PI = Math.PI, Y = .07;
  const GOLD = '#f0bd4a', CREAM = '#fbf6ea', TEAL = '#3f9aa5', CORAL = '#ff8a66', INK = '#33293f', SNOW = '#eef3fd', SN2 = '#d3dff4', LIT = '#ffdba0';
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), sst = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t;
  const hs = n => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
  const wv = (x, s) => Math.sin(x * 1.7 + s) * .5 + Math.sin(x * 3.9 + s * 2.3) * .3 + Math.sin(x * 7.3 + s * 5.1) * .2;      // 不規則的波浪（-1～1）

  /* ---------- 做成網格 ----------
     E＝鏡頭會在的範圍 [x0, x1, y0, y1, z0, z1]。從這個範圍的八個角都只看得到背面的三角形（房子後面、遠方屋頂的另一邊）直接丟掉，縮成一點的也丟掉：畫面一模一樣，少三分之一 */
  function make(G, f, E){
    const g = new Geo(); f(g); const {P, N, C, I} = g, K = []; for (const x of [E[0], E[1]]) for (const y of [E[2], E[3]]) for (const z of [E[4], E[5]]) K.push(x, y, z); const J = [], id = new Int32Array(P.length / 3).fill(-1), p = [], n = [], c = [], put = i => { if (id[i] < 0){ id[i] = p.length / 3; p.push(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]); n.push(N[i * 3], N[i * 3 + 1], N[i * 3 + 2]); c.push(C[i * 4], C[i * 4 + 1], C[i * 4 + 2], C[i * 4 + 3]); } return id[i]; };
    for (let t = 0; t < I.length; t += 3){
      const a = I[t] * 3, b = I[t + 1] * 3, d = I[t + 2] * 3, ax = P[a], ay = P[a + 1], az = P[a + 2], ux = P[b] - ax, uy = P[b + 1] - ay, uz = P[b + 2] - az, vx = P[d] - ax, vy = P[d + 1] - ay, vz = P[d + 2] - az, wx = ux - vx, wy = uy - vy, wz = uz - vz;
      if (Math.min(ux * ux + uy * uy + uz * uz, vx * vx + vy * vy + vz * vz, wx * wx + wy * wy + wz * wz) < 1e-5) continue;
      let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; if (nx * (N[a] + N[b] + N[d]) + ny * (N[a + 1] + N[b + 1] + N[d + 1]) + nz * (N[a + 2] + N[b + 2] + N[d + 2]) < 0){ nx = -nx; ny = -ny; nz = -nz; }
      let see = false; for (let k = 0; k < 24 && !see; k += 3) see = nx * (K[k] - ax) + ny * (K[k + 1] - ay) + nz * (K[k + 2] - az) > 0; if (see) J.push(put(I[t]), put(I[t + 1]), put(I[t + 2]));
    }
    return G.mesh({P: p, N: n, C: c, I: J});
  }

  /* ---------- 小零件 ---------- */
  // 一塊板子：x、y 是中心，z 是正面在哪。背面看不到，不做
  const bx = (g, x, y, z, w, h, d, b = .015) => { g.push().tr(x, y, z - d / 2).box(w, h, d, {b, nob: 1}); g.pop(); };
  // 一條紙：上緣 hi、下緣 lo 各一串點，切出厚度。山、屋簷的積雪、花邊都是這個，比一圈點切三角形快很多
  function band(g, xs, lo, hi, d = .1, o = {}){   // o.top、o.nl、o.ends：上面、下面、兩頭被蓋住，不用做
    const n = xs.length, h = d / 2, b = o.b === undefined ? .02 : o.b, i0 = g.P.length / 3;
    for (let i = 0; i < n; i++){ const t = (hi[i] - lo[i]) > b * 3 ? b : 0; if (o.c1) g.col(o.c1, o.e || 0); g.v(xs[i], lo[i] + t, h, 0, 0, 1); if (o.c2) g.col(o.c2, o.e || 0); g.v(xs[i], hi[i] - t, h, 0, 0, 1); }
    for (let i = 0; i < n - 1; i++){ const a = i0 + i * 2; g.I.push(a, a + 2, a + 3, a, a + 3, a + 1); }
    if (o.edge) g.col(o.edge);
    for (let i = 0; i < n - 1; i++){ const j = i + 1, t = (hi[i] - lo[i]) > b * 3 ? b : 0, u = (hi[j] - lo[j]) > b * 3 ? b : 0;
      if (b > 0 && !o.top) g.quad([xs[i], hi[i] - t, h], [xs[j], hi[j] - u, h], [xs[j], hi[j], h - b], [xs[i], hi[i], h - b]); if (b > 0 && !o.nl) g.quad([xs[i], lo[i], h - b], [xs[j], lo[j], h - b], [xs[j], lo[j] + u, h], [xs[i], lo[i] + t, h]);
      if (!o.top) g.quad([xs[i], hi[i], h - b], [xs[j], hi[j], h - b], [xs[j], hi[j], -h], [xs[i], hi[i], -h]); if (!o.nl) g.quad([xs[i], lo[i], -h], [xs[j], lo[j], -h], [xs[j], lo[j], h - b], [xs[i], lo[i], h - b]); }
    if (!o.ends) [[0, -1], [n - 1, 1]].forEach(([i, s]) => { const a = [xs[i], lo[i], h - b], c = [xs[i], hi[i], h - b], e = [xs[i], hi[i], -h], f = [xs[i], lo[i], -h]; s > 0 ? g.quad(a, f, e, c) : g.quad(a, c, e, f); });
    return g;
  }
  const xsOf = (a, b, n) => Array.from({length: n + 1}, (_, i) => a + (b - a) * i / n);
  // 一長條鬆鬆的雪（窗台、欄杆、招牌上面）：高低不平，兩頭圓圓的
  function drift(g, x0, x1, y, z, h, d, s = 0, n = 0){
    n = n || Math.max(4, Math.round((x1 - x0) / .32)); const K = 3, i0 = g.P.length / 3; g.col(SNOW);
    for (let i = 0; i <= n; i++){ const t = i / n, e = Math.pow(Math.max(0, 1 - Math.pow(Math.abs(t * 2 - 1), 5)), .5), k = e * (.82 + .3 * wv(x0 + t * (x1 - x0) + s, s)), x = x0 + t * (x1 - x0); for (let j = 0; j <= K; j++){ const a = j / K * PI, c = Math.cos(a), q = Math.sin(a); g.v(x, y + q * h * k - (1 - q) * .012, z + c * d / 2 * (.3 + .7 * e), (t * 2 - 1) * (1 - e) * 1.4, q + .1, c); } }
    for (let i = 0; i < n; i++) for (let j = 0; j < K; j++){ const a = i0 + i * (K + 1) + j; g.I.push(a, a + K + 1, a + K + 2, a, a + K + 2, a + 1); }
  }
  // 雪堆
  const mound = (g, x, z, rx, rz, h, s = 0, y = Y - .03, c = SNOW) => { g.col(c); g.push().tr(x, y, z).sc(rx, h, rz).lathe([[1.12, -.06], [.99, .14], [.76, .6], [.38, .93], [.001, 1]], 12, {w: (a, j, p) => [p[0] * (1 + .10 * Math.sin(a * 3 + s) + .06 * Math.sin(a * 5 + s * 2)), p[1] * (1 + .10 * Math.sin(a * 2 + s * 3) * (1 - p[0]))]}); g.pop(); };
  // 松樹：一層一層波浪邊的紙圓錐，上面蓋雪
  function pine(g, x, y, z, h, s = 0, q = 18, c0 = '#33706a', c1 = '#3f8076'){
    g.push().tr(x, y, z).ry(s * 2.1).rz((hs(s) - .5) * .05); g.col('#5c4038').cyl(h * .05, h * .04, h * .2, 6, false); const nw = Math.round(q / 2), W = (a, b) => ({w: (t, j, p) => [p[0] * (1 + (j === 0 ? a * Math.cos(t * nw) : 0)), p[1] - (j === 0 ? b * Math.cos(t * nw) : 0)]});
    const near = q > 15; [[1, 0, .44], [.8, .2, .4], [.6, .4, .38], [.4, .59, .42]].forEach(([r, u, hh], i) => { const R = h * .33 * r, y0 = h * (.13 + u), S = {w: (t, j, p) => [p[0] * (1 + (j === 0 ? .13 * Math.cos(t * nw + 1 + i) : 0)), p[1] - (j === 0 ? h * .024 * Math.cos(t * nw + 1 + i) : 0)]};
      g.col(i % 2 ? c1 : c0); g.lathe(near ? [[R, y0], [R * .52, y0 + h * hh * .34], [.001, y0 + h * hh * .92]] : [[R, y0], [.001, y0 + h * hh * .86]], q, W(.07, h * .016)); g.col('#1f3a48'); g.lathe([[.001, y0 + h * .07], [R * .97, y0 - h * .002]], q, {w: (t, j, p) => [p[0] * (1 + (j ? .07 * Math.cos(t * nw) : 0)), p[1] - (j ? h * .016 * Math.cos(t * nw) : 0)]});
      g.col(SNOW); g.lathe(near ? [[R * .74, y0 + h * hh * .22], [R * .50, y0 + h * hh * .43], [.001, y0 + h * hh * .99]] : [[R * .76, y0 + h * hh * .24], [.001, y0 + h * hh * .97]], q, S); }); g.pop();
  }
  const bush = (g, x, y, z, h, s) => { [[1, 0, .62], [.66, .42, .6]].forEach(([r, u, hh], i) => { g.col(i ? '#3b7672' : '#2f6468'); g.push().tr(x, y, z).ry(s); g.lathe([[h * .3 * r, h * u], [.001, h * (u + hh)]], 5, {flat: 1}); g.col(SN2); g.lathe([[h * .19 * r, h * (u + hh * .40)], [.001, h * (u + hh * 1.04)]], 5, {flat: 1}); g.pop(); }); };   // 遠遠的小樹

  /* ---------- 一張貼圖：窗戶裡面、招牌 ---------- */
  const AW = 2048, AH = 1024, CELL = {};
  ['cur', 'plant', 'cat', 'lamp', 'book', 'half', 'star', 'cake'].forEach((k, i) => { CELL[k] = [i * 256, 0, 256, 320]; });
  Object.assign(CELL, {shop: [0, 320, 640, 448], books: [640, 320, 640, 448], stall: [1280, 320, 480, 256], round: [1280, 576, 192, 192], glass: [1472, 576, 128, 192], dark: [1600, 576, 160, 192], dark2: [1760, 576, 160, 192], clock: [1760, 320, 256, 256],
    sPhoto: [0, 768, 512, 176], sSoup: [512, 768, 384, 176], sBook: [896, 768, 448, 176], iCam: [1344, 768, 176, 176], menu: [1520, 768, 160, 224], post: [1680, 768, 160, 224], open: [1840, 768, 192, 96], iBook: [1840, 864, 160, 160], blank: [0, 960, 64, 48]});
  function paint(){
    const c = document.createElement('canvas'); c.width = AW; c.height = AH; const x = c.getContext('2d'); x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = x.lineCap = 'round';
    const cell = (k, f) => { const [a, b, w, h] = CELL[k]; x.save(); x.beginPath(); x.rect(a, b, w, h); x.clip(); x.translate(a, b); f(w, h); x.restore(); };
    const R = (a, b, w, h, col, r = 0) => { x.fillStyle = col; if (r){ rrp(x, a, b, w, h, r); x.fill(); } else x.fillRect(a, b, w, h); }, C = (a, b, r, col, ry = r, t = 0) => { x.fillStyle = col; x.beginPath(); x.ellipse(a, b, r, ry, t, 0, 7); x.fill(); }, P = (pts, col) => { x.fillStyle = col; x.beginPath(); pts.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.closePath(); x.fill(); };
    const glow = (w, h, a = '#ffd98c', b = '#ee8f3e') => { const g = x.createRadialGradient(w * .5, h * .34, h * .05, w * .5, h * .5, h * .8); g.addColorStop(0, a); g.addColorStop(1, b); R(0, 0, w, h, g); };
    const star = (cx, cy, r, col, a0 = -PI / 2) => { x.fillStyle = col; x.beginPath(); for (let i = 0; i < 10; i++){ const a = a0 + i * PI / 5, q = i % 2 ? r * .45 : r; x.lineTo(cx + Math.cos(a) * q, cy + Math.sin(a) * q); } x.closePath(); x.fill(); };
    const curt = (w, h, col, dk, k = 1) => [0, 1].forEach(s => { x.save(); if (s){ x.translate(w, 0); x.scale(-1, 1); } x.fillStyle = col; x.beginPath(); x.moveTo(0, 0); x.lineTo(w * .5 * k, 0); x.quadraticCurveTo(w * .42 * k, h * .5, w * .16 * k, h * .68); x.quadraticCurveTo(w * .22 * k, h * .85, w * .2 * k, h); x.lineTo(0, h); x.closePath(); x.fill(); x.strokeStyle = dk; x.lineWidth = 5; [.12, .24, .36].forEach(q => { x.beginPath(); x.moveTo(w * q * k, 0); x.quadraticCurveTo(w * q * .9 * k, h * .4, w * q * .5 * k, h * .66); x.stroke(); }); x.restore(); });
    // 窗戶裡面
    cell('cur', (w, h) => { glow(w, h); curt(w, h, '#f39a63', '#d97b48'); });
    cell('plant', (w, h) => { glow(w, h); R(0, h * .86, w, h * .14, '#c9783f'); R(w * .36, h * .66, w * .28, h * .2, '#b4552f', 8); [-1, -.5, 0, .5, 1].forEach((q, i) => { x.save(); x.translate(w * .5, h * .67); x.rotate(q * .8); C(0, -h * .17, w * .055, '#8a7a2c', h * .17); x.restore(); }); curt(w, h, '#e9b26a', '#cf9048', .62); });
    cell('cat', (w, h) => { glow(w, h); curt(w, h, '#d98a5b', '#b96d42', .7); R(0, h * .88, w, h * .12, '#b8683a'); const q = '#7b4430'; C(w * .52, h * .74, w * .17, q, h * .15); C(w * .52, h * .54, w * .125, q); P([[w * .41, h * .52], [w * .42, h * .40], [w * .50, h * .46]], q); P([[w * .63, h * .52], [w * .62, h * .40], [w * .54, h * .46]], q); x.strokeStyle = q; x.lineWidth = 15; x.beginPath(); x.moveTo(w * .66, h * .84); x.quadraticCurveTo(w * .88, h * .84, w * .8, h * .64); x.stroke(); });
    cell('lamp', (w, h) => { glow(w, h, '#ffe0a0', '#ee8a3a'); R(0, h * .82, w, h * .18, '#a95f36'); R(w * .47, h * .5, w * .06, h * .32, '#8a4c30'); C(w * .5, h * .82, w * .14, '#8a4c30', h * .025); P([[w * .37, h * .28], [w * .63, h * .28], [w * .74, h * .52], [w * .26, h * .52]], '#fff7dc'); R(w * .06, h * .58, w * .1, h * .24, '#c25f3c'); R(w * .17, h * .62, w * .08, h * .2, '#7d8f4b'); });
    cell('book', (w, h) => { glow(w, h); [.3, .58, .86].forEach((q, j) => { R(0, h * q, w, 12, '#9a5a34'); let a = 10; for (let i = 0; a < w - 20; i++){ const bw = 14 + hs(i + j * 9) * 16, bh = h * (.13 + hs(i * 3 + j) * .08); if (hs(i * 7 + j) > .16) R(a, h * q - bh, bw, bh, ['#c4583a', '#8b8a4a', '#d98f42', '#7a5a76', '#e9c27a'][Math.floor(hs(i + j * 5) * 5)], 2); a += bw + 3; } }); });
    cell('half', (w, h) => { glow(w, h, '#ffd488', '#ef9242'); R(0, h * .5, w, h * .5, '#eeb878'); x.strokeStyle = '#d99c62'; x.lineWidth = 5; for (let i = 1; i < 9; i++){ x.beginPath(); x.moveTo(w * i / 9, h * .5); x.lineTo(w * i / 9, h); x.stroke(); } R(0, h * .48, w, 12, '#9a5a34'); });
    cell('star', (w, h) => { glow(w, h, '#ffdc98', '#ee9042'); x.strokeStyle = '#b8683a'; x.lineWidth = 3; [[.24, .34, 26], [.5, .5, 36], [.76, .3, 24]].forEach(([a, b, r]) => { x.beginPath(); x.moveTo(w * a, 0); x.lineTo(w * a, h * b); x.stroke(); star(w * a, h * b + r * .6, r, '#e0852f'); }); R(0, h * .86, w, h * .14, '#b8683a'); R(w * .2, h * .74, w * .2, h * .12, '#8d5a72', 5); R(w * .5, h * .78, w * .3, h * .08, '#c4583a', 5); });
    cell('cake', (w, h) => { glow(w, h); curt(w, h, '#e6c07a', '#cc9a52', .5); R(0, h * .8, w, h * .2, '#b8683a'); R(w * .3, h * .62, w * .4, h * .18, '#fff3d8', 10); R(w * .3, h * .7, w * .4, h * .03, '#d9713f'); [.38, .5, .62].forEach(q => { R(w * q - 4, h * .53, 8, h * .09, '#c4583a'); C(w * q, h * .50, 7, '#fffbe8', 12); }); });
    // 相館的櫥窗裡面：一層一層掛著洗好的照片，後面是拍照用的布幕
    cell('shop', (w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#ffdd9a'); g.addColorStop(1, '#f39a4a'); R(0, 0, w, h, g); for (let i = 0; i < 16; i++) R(i * 40, 0, 20, h, 'rgba(255,255,255,.13)'); P([[w * .30, h * .16], [w * .70, h * .16], [w * .76, h * .80], [w * .24, h * .80]], '#7fa9a0'); C(w * .5, h * .5, w * .16, 'rgba(255,240,200,.35)', h * .28); R(w * .27, h * .13, w * .46, 12, '#7b4430', 5);
      const pic = (a, b, s, r, i) => { x.save(); x.translate(a, b); x.rotate(r); R(-s, -s * 1.1, s * 2, s * 2.4, '#fffaf0', 3); R(-s * .82, -s * .92, s * 1.64, s * 1.6, ['#7aa6b8', '#e39a63', '#6d6a94', '#c9b06a'][i % 4]); [[-.36, .3, .3], [.3, .34, .34], [0, .12, .26]].forEach(([p, q, k], j) => C(p * s, q * s, k * s, ['#8a5234', '#f0d9a0', '#3f7a68', '#e8e4dc'][(i + j) % 4], k * s * 1.1)); R(-s * .82, s * .55, s * 1.64, s * .16, '#f4f1e8'); x.restore(); };
      [[.05, .30, .22, .05], [.79, .97, .24, .06]].forEach(([a, b, y, d], k) => { x.strokeStyle = '#8a5234'; x.lineWidth = 3; x.beginPath(); x.moveTo(w * (a - .06), h * y); x.quadraticCurveTo(w * (a + b) / 2, h * (y + d), w * (b + .06), h * y); x.stroke(); }); pic(w * .06, h * .37, 28, .06, 0); pic(w * .17, h * .39, 27, -.05, 1); pic(w * .83, h * .39, 27, .04, 2); pic(w * .94, h * .37, 28, -.07, 3); pic(w * .1, h * .68, 34, -.03, 2); pic(w * .9, h * .68, 34, .04, 1); R(0, h * .86, w, h * .14, '#b9693c'); R(0, h * .86, w, 7, '#e09a5c'); });
    cell('books', (w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#ffdd98'); g.addColorStop(1, '#f0964a'); R(0, 0, w, h, g); [.30, .56, .82].forEach((q, j) => { let a = 14; for (let i = 0; a < w - 24; i++){ const k = i + j * 31, bw = 13 + hs(k) * 20, bh = h * (.12 + hs(k * 3) * .08); if (hs(k * 7) > .13){ x.save(); x.translate(a + bw / 2, h * q); if (hs(k * 11) > .9) x.rotate(-.16); R(-bw / 2, -bh, bw, bh, ['#c4583a', '#5f8f88', '#d98f42', '#7a5a86', '#e9c98a', '#a8b06a', '#fff3d8'][Math.floor(hs(k * 5) * 7)], 2); R(-bw / 2 + 2, -bh * .8, bw - 4, 4, 'rgba(255,240,200,.6)'); x.restore(); } a += bw + 2; } R(0, h * q, w, 13, '#8f5030'); R(0, h * q, w, 4, '#c98350'); }); [.02, .34, .66, .98].forEach(q => R(w * q - 7, 0, 14, h, '#8f5030')); R(0, h * .85, w, h * .15, '#a05c34'); });
    cell('stall', (w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#ffd48a'); g.addColorStop(1, '#e88842'); R(0, 0, w, h, g); for (let i = 0; i < 12; i++) R(i * 40, 0, 3, h, 'rgba(150,80,40,.35)'); R(0, h * .46, w, 10, '#8f5030'); [.08, .17, .26, .35].forEach((q, i) => { x.fillStyle = ['#fffaf0', '#7fb0b0', '#fffaf0', '#e8895c'][i]; x.beginPath(); x.arc(w * q, h * .36, 21, 0, PI); x.fill(); R(w * q - 21, h * .35, 42, 5, '#fffaf0'); x.beginPath(); x.fillStyle = '#fffaf0'; x.arc(w * q, h * .26, 19, 0, PI); x.fill(); }); [[.62, '#c4583a'], [.72, '#8b8a4a'], [.82, '#e9c27a'], [.92, '#7a5a76']].forEach(([q, k]) => { R(w * q - 15, h * .24, 30, h * .2, k, 7); R(w * q - 17, h * .20, 34, 11, '#fff3d8', 4); }); x.strokeStyle = '#8f5030'; x.lineWidth = 4; [.2, .32, .44].forEach((q, i) => { x.beginPath(); x.moveTo(w * q, h * .5); x.lineTo(w * q, h * .72); x.stroke(); C(w * q, h * .76, 13, '#a96a3c', 9); }); });
    cell('round', (w, h) => { glow(w, h); R(w * .46, 0, w * .08, h, '#a0603a'); R(0, h * .46, w, h * .08, '#a0603a'); });
    cell('glass', (w, h) => { glow(w, h, '#ffdc98', '#f0a050'); x.strokeStyle = 'rgba(255,255,255,.5)'; x.lineWidth = 9; x.beginPath(); x.moveTo(w * .2, h * .5); x.lineTo(w * .6, h * .16); x.stroke(); });
    ['dark', 'dark2'].forEach((k, i) => cell(k, (w, h) => { const g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#5a6ba6'); g.addColorStop(1, '#2b3364'); R(0, 0, w, h, g); if (i) curt(w, h, '#7280b4', '#54639a', .8); x.fillStyle = 'rgba(200,220,255,.22)'; P([[w * .1, h * .6], [w * .6, 0], [w * .85, 0], [w * .1, h * .9]], 'rgba(200,220,255,.16)'); }));
    // 十一點半的鐘
    cell('clock', (w, h) => { R(0, 0, w, h, '#ffe9b4'); C(w / 2, h / 2, w * .49, '#fff6dc'); x.fillStyle = '#4a3550'; for (let i = 0; i < 12; i++){ x.save(); x.translate(w / 2, h / 2); x.rotate(i * PI / 6); R(-(i % 3 ? 4 : 7), -h * .44, i % 3 ? 8 : 14, i % 3 ? 20 : 32, '#4a3550', 3); x.restore(); } x.save(); x.translate(w / 2, h / 2); x.rotate(-PI / 12); R(-9, -h * .25, 18, h * .28, '#4a3550', 8); x.restore(); x.save(); x.translate(w / 2, h / 2); x.rotate(PI); R(-6, -h * .38, 12, h * .42, '#4a3550', 6); x.restore(); C(w / 2, h / 2, 15, '#e0852f'); });
    // 招牌
    const sign = (k, bg, ed, tx, t, sz, sp = 0) => cell(k, (w, h) => { R(0, 0, w, h, bg); x.strokeStyle = ed; x.lineWidth = 7; rrp(x, 14, 14, w - 28, h - 28, 18); x.stroke(); x.font = FT(t, sz); [...t].forEach((q, i, L) => { const a = w / 2 + (i - (L.length - 1) / 2) * (sz + sp); x.fillStyle = 'rgba(40,20,30,.35)'; x.fillText(q, a + 3, h / 2 + 9); x.fillStyle = tx; x.fillText(q, a, h / 2 + 4); }); star(w * .085, h / 2, 17, ed); star(w * .915, h / 2, 17, ed); });
    sign('sPhoto', '#fbf3df', '#e0a63c', '#2f6f7c', '相館', 116, 40); sign('sSoup', '#b8483a', '#f3c765', '#fff6dc', '熱湯', 108, 12); sign('sBook', '#2f5f6c', '#f0c566', '#fff6dc', '書店', 108, 26);
    cell('iCam', (w, h) => { R(0, 0, w, h, '#fbf3df'); R(w * .14, h * .32, w * .72, h * .46, '#3f9aa5', 14); R(w * .34, h * .2, w * .3, h * .16, '#3f9aa5', 8); C(w * .5, h * .55, w * .19, '#fffaf0'); C(w * .5, h * .55, w * .14, '#33293f'); C(w * .46, h * .51, w * .04, '#a9c6ea'); C(w * .76, h * .4, w * .045, '#f0bd4a'); });
    cell('menu', (w, h) => { R(0, 0, w, h, '#4a3a48'); x.strokeStyle = '#f0c566'; x.lineWidth = 5; rrp(x, 8, 8, w - 16, h - 16, 10); x.stroke(); x.fillStyle = '#fff3d8'; x.beginPath(); x.arc(w / 2, h * .54, 44, 0, PI); x.fill(); R(w / 2 - 50, h * .52, 100, 8, '#fff3d8', 4); x.strokeStyle = '#fff3d8'; x.lineWidth = 6; [-22, 0, 22].forEach(q => { x.beginPath(); x.moveTo(w / 2 + q, h * .46); x.quadraticCurveTo(w / 2 + q + 12, h * .38, w / 2 + q, h * .31); x.quadraticCurveTo(w / 2 + q - 12, h * .24, w / 2 + q, h * .17); x.stroke(); }); [[.3], [.5], [.7]].forEach(([q]) => C(w * q, h * .86, 8, '#f0c566')); });
    cell('post', (w, h) => { R(0, 0, w, h, '#2b3468'); [[.32, .3, 34, '#f0c566'], [.7, .42, 26, '#ff9c7e'], [.45, .6, 22, '#a9dbf5']].forEach(([a, b, r, k]) => { x.strokeStyle = k; x.lineWidth = 5; for (let i = 0; i < 10; i++){ const q = i * PI / 5; x.beginPath(); x.moveTo(w * a + Math.cos(q) * r * .3, h * b + Math.sin(q) * r * .3); x.lineTo(w * a + Math.cos(q) * r, h * b + Math.sin(q) * r); x.stroke(); } }); P([[0, h], [0, h * .8], [w * .3, h * .7], [w * .6, h * .82], [w, h * .72], [w, h]], '#eef3fd'); });
    cell('open', (w, h) => { R(0, 0, w, h, '#fbf3df'); star(w * .5, h * .54, 34, '#e0a63c'); star(w * .2, h * .52, 18, '#e8895c'); star(w * .8, h * .52, 18, '#e8895c'); });
    cell('iBook', (w, h) => { R(0, 0, w, h, '#fbf3df'); P([[w * .5, h * .3], [w * .14, h * .22], [w * .14, h * .7], [w * .5, h * .78]], '#e8895c'); P([[w * .5, h * .3], [w * .86, h * .22], [w * .86, h * .7], [w * .5, h * .78]], '#c4583a'); [.4, .5, .6].forEach(q => { R(w * .2, h * q, w * .24, 5, '#fff3d8'); R(w * .56, h * q, w * .24, 5, '#fff3d8'); }); });
    cell('blank', (w, h) => R(0, 0, w, h, '#fff3d8'));
    return c;
  }
  let AT = null; const atlas = G => { if (!AT || AT.G !== G) AT = {G, t: G.tex(paint())}; return AT.t; };   // 兩組場景共用同一張；換一個 G（重開短片）就重畫
  // 一批貼圖的方塊：跟著 g 現在的位置放
  class Cards {
    constructor(){ this.P = []; this.N = []; this.U = []; this.I = []; }
    q(g, x, y, z, w, h, k){ const [a, b, cw, ch] = CELL[k], m = g.m, i = this.P.length / 3, n = V.nrm([m[8], m[9], m[10]]), e = 3; [[-1, -1, a + e, b + ch - e], [1, -1, a + cw - e, b + ch - e], [1, 1, a + cw - e, b + e], [-1, 1, a + e, b + e]].forEach(([s, t, u, v]) => { this.P.push(...M4.pt(m, [x + s * w / 2, y + t * h / 2, z]).slice(0, 3)); this.N.push(...n); this.U.push(u / AW, v / AH); }); this.I.push(i, i + 1, i + 2, i, i + 2, i + 3); return this; }
    node(G, e){ return node(G.mesh(this), {tex: atlas(G), mode: 2, tint: [1, 1, 1, e], cast: false}); }
  }
  // T：{w 亮著的（窗戶）, s 沒亮的（招牌）}
  const cards = () => ({w: new Cards(), s: new Cards()});

  /* ---------- 房子 ---------- */
  // 窗戶。o：{sh 百葉窗顏色, bx 窗台花箱顏色, hd 窗楣顏色, n 直的窗格數, m 橫的窗格數}
  function win(g, T, x, y, w, h, k, tr = '#f3e8d2', o = {}){
    const dk = k.startsWith('dark'), f = .1; T[dk ? 's' : 'w'].q(g, x, y, .05, w, h, k);
    g.col(tr); bx(g, x - w / 2 - f / 2 + .01, y, .12, f, h + f * 2, .12); bx(g, x + w / 2 + f / 2 - .01, y, .12, f, h + f * 2, .12); bx(g, x, y + h / 2 + f / 2 - .01, .125, w, f, .12); bx(g, x, y - h / 2 - f / 2 + .01, .125, w, f, .12);
    const n = o.n === undefined ? 1 : o.n, m = o.m === undefined ? 1 : o.m; for (let i = 1; i <= n; i++) bx(g, x - w / 2 + w * i / (n + 1), y, .09, .05, h, .045, 0); for (let i = 1; i <= m; i++) bx(g, x, y - h / 2 + h * i / (m + 1), .095, w, .05, .045, 0);
    if (o.hd){ g.col(o.hd); const xs = xsOf(x - w / 2 - .2, x + w / 2 + .2, 8), y0 = y + h / 2 + f; g.push().tr(0, 0, .11); band(g, xs, xs.map(() => y0), xs.map((_, i) => y0 + .1 + .12 * Math.sin(i / 8 * PI)), .16); g.pop(); drift(g, x - w / 2 - .16, x + w / 2 + .16, y0 + .15, .12, .09, .17, x + y); }
    if (o.sh) [-1, 1].forEach(s => { const a = x + s * (w / 2 + f + .19); g.col(o.sh); bx(g, a, y, .08, .34, h + .1, .06); g.col(mixHex(o.sh, '#1c1830', .22)); for (let i = 0; i < 5; i++) bx(g, a, y - h * .38 + i * h * .19, .1, .22, .045, .03, 0); });
    g.col(tr); bx(g, x, y - h / 2 - f - .04, .26, w + .42, .09, .26, .02);
    if (o.bx){ g.col(o.bx); g.push().tr(x, y - h / 2 - f - .24, .20).box(w + .1, .3, .26, {b: .035, nob: 1}); g.pop(); drift(g, x - w / 2 - .02, x + w / 2 + .02, y - h / 2 - f - .11, .21, .17, .27, x * 3 + y); g.col('#3f7a68'); for (let i = 0; i < 5; i++){ const a = x - w * .38 + i * w * .19; g.push().tr(a, y - h / 2 - f - .02, .24).rz((i - 2) * -.16).ext([[-.05, -.12], [.05, -.12], [.06, .04], [0, .17], [-.06, .04]], .04, {b: 0, nob: 1}); g.pop(); } }
    else drift(g, x - w / 2 - .19, x + w / 2 + .19, y - h / 2 - f + .0, .14, .11, .22, x * 3 + y);
  }
  // 門：上緣圓的
  function door(g, T, x, w, h, c, tr = '#f3e8d2', o = {}){
    const arch = (a, b, s = 0) => { const p = [[-a / 2, s], [a / 2, s]]; for (let i = 0; i <= 8; i++){ const q = i / 8 * PI; p.push([Math.cos(q) * a / 2, b - a * .28 + Math.sin(q) * a * .28]); } return p; };
    g.col(tr); g.push().tr(x, 0, .05).ext(arch(w + .3, h + .15), .12, {b: .03, nob: 1}); g.pop(); g.col(c); g.push().tr(x, .06, .09).ext(arch(w, h - .06), .12, {b: .02, nob: 1}); g.pop();
    g.col(mixHex(c, '#ffffff', .16)); [-1, 1].forEach(s => bx(g, x + s * w * .22, h * .22, .18, w * .32, h * .26, .04)); T.w.q(g, x, h * .63, .165, w * .56, h * .36, 'glass'); g.col(mixHex(c, '#ffffff', .16)); [[-1, 0], [1, 0]].forEach(([s]) => bx(g, x + s * w * .3, h * .63, .19, .06, h * .4, .05, 0)); [[-1], [1]].forEach(([s]) => bx(g, x, h * .63 + s * h * .19, .19, w * .66, .06, .05, 0)); bx(g, x, h * .63, .185, .04, h * .36, .03, 0);
    g.col(GOLD); g.push().tr(x + w * .36, h * .44, .2).sph(.06, 6, 4); g.pop(); g.push().tr(x, h * .63, .22).star(.17, .075, .05); g.pop();
    g.col('#8b86a0'); bx(g, x, .07, .55, w + .5, .14, .55, .03); g.col(SNOW); drift(g, x - w / 2 - .26, x - w * .3, .13, .3, .12, .4, 2, 3); drift(g, x + w * .3, x + w / 2 + .26, .13, .3, .1, .4, 5, 3); if (o.step === 0) return;
  }
  // 一個一個圓角的花邊（屋簷、雨棚）
  const scal = (x0, x1, y, r, n) => { const xs = [], lo = []; for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++){ xs.push(x0 + (x1 - x0) * (i + j / 3) / n); lo.push(y - r * Math.sin((j / 3) * PI)); } xs.push(x1); lo.push(y); return [xs, lo]; };
  // 雨棚：一條一條的，前面垂下來一排圓角，上面有雪
  function awning(g, x, y, w, c1, c2, dp = .95, n = 0, s = 0){
    n = n || Math.round(w / .36); const u = w / n, a = .5; for (let i = 0; i < n; i++){ const q = x - w / 2 + (i + .5) * u; g.col(i % 2 ? c2 : c1); g.push().tr(q, y, .02).rx(a); g.push().tr(0, 0, dp / 2).box(u, .05, dp, {b: 0}); g.pop(); g.pop(); const zz = .02 + Math.cos(a) * dp, yy = y - Math.sin(a) * dp; g.push().tr(q, yy + .02, zz); const xs = xsOf(-u / 2, u / 2, 4); band(g, xs, xs.map((_, j) => -.12 - .11 * Math.sin(j / 4 * PI)), xs.map(() => .03), .05, {b: 0, top: 1}); g.pop(); }
    g.push().tr(x, y + .05, .02).rx(a - PI / 2 + PI / 2); g.push().tr(0, 0, dp * .36).rx(-PI / 2); g.col(SNOW); const xs = xsOf(-w / 2 + .03, w / 2 - .03, Math.round(w / .17)); band(g, xs, xs.map(v => -dp * .30 + .13 * wv(v * 1.4 + s, s)), xs.map(() => dp * .36), .13, {b: .04}); g.pop(); g.pop();
  }
  // 山牆在正面的屋頂（屋脊往後）：屋頂、前面的花邊、積雪往下滴
  function roofG(g, w, h, rise, d, c, s = 0, ov = .38, tr = '#f3e8d2'){
    const W = w / 2 + ov, sl = rise / (w / 2), n = Math.round(W * 2 / .7) * 2, top = v => h + rise - Math.abs(v) * sl + .26, D = d + .75; g.push().tr(0, 0, -d / 2 + .06);
    g.col(c); { const X = [-W, 0, W]; band(g, X, X.map(v => top(v) - .3), X.map(v => top(v)), D, {top: 1}); } g.pop();
    { const [X, L] = scal(-W, W, 0, .12, Math.round(W * 2 / .4)); g.col(tr); g.push().tr(0, 0, .46); band(g, X, X.map((v, i) => top(v) - .40 + L[i]), X.map(v => top(v) - .1), .07, {top: 1, ends: 1}); g.pop(); }
    g.push().tr(0, 0, -d / 2 + .12); g.col(SNOW); const X = xsOf(-W - .06, W + .06, n + 4); band(g, X, X.map((v, i) => top(v) - .10 - .13 * (1 + wv(v * 1.6 + s, s)) * (i % 2 ? 1 : .5)), X.map(v => top(v) + .24 + .05 * wv(v * 1.2, s + 3) - (Math.abs(v) < .2 ? .06 : 0)), D + .14, {b: .06}); g.pop();
    g.col(SNOW); [-1, 1].forEach(k => drift(g, k * W - .22, k * W + .22, top(W) - .02, .1, .24, 1, s + k, 4));
  }
  // 屋脊跟街平行的屋頂：看得到一大片斜面，下面露出兩排瓦片
  function roofS(g, w, h, rise, d, c, s = 0, ov = .4){
    const L = Math.hypot(d / 2 + ov, rise * (1 + ov / (d / 2))), a = -Math.atan((d / 2) / rise), W = w / 2 + .15; g.push().tr(0, h + rise + .1, -d / 2).rx(a);
    g.col(mixHex(c, '#1c1830', .25)); bx(g, 0, -L / 2, 0, W * 2, L, .14, .02); for (let j = 0; j < 3; j++){ const [X, q] = scal(-W - .02, W + .02, -L + .05 + j * .34, .13, Math.round(W * 2 / .44)); g.col(j % 2 ? c : mixHex(c, '#ffffff', .10)); g.push().tr(0, 0, .05 + j * .035); band(g, X, q, X.map(() => -L + .55 + j * .34), .06, {b: 0, top: 1, ends: 1}); g.pop(); }
    g.col(SNOW); const X = xsOf(-W - .05, W + .05, Math.round(W * 2 / .3)); g.push().tr(0, 0, .17); band(g, X, X.map((v, i) => -L * .70 + .26 * wv(v * 1.1 + s, s) - (i % 3 === 0 ? .1 : 0)), X.map(() => .06), .24, {b: .07}); g.pop(); g.pop();
    g.push().tr(0, h + rise + .1, -d / 2).ry(PI).rx(a); g.col(SN2); bx(g, 0, -L / 2, .04, W * 2, L, .16, .02); g.pop(); drift(g, -W - .06, W + .06, h + rise + .12, -d / 2, .26, .6, s, Math.round(w * 2));
  }
  // 老虎窗：斜屋頂上凸出來的一扇小窗
  function dormer(g, T, x, h, k, c, rc, tr, s){ g.push().tr(x, h + .22, -.42); g.col(c); g.push().tr(0, 0, -.9).ext([[-.68, 0], [.68, 0], [.68, 1.12], [0, 1.72], [-.68, 1.12]], 1.8, {b: .02, nob: 1}); g.pop(); roofG(g, 1.36, 1.02, .62, 1.7, rc, s, .2, tr); win(g, T, 0, .68, .66, .74, k, tr, {n: 1, m: 1}); g.pop(); }
  // 牆面的花樣
  function siding(g, k, w, h, c, s = 0, y0 = .5){
    const dk = mixHex(c, '#241c3c', .16), lt = mixHex(c, '#ffffff', .12), r = rng(31 + s * 7);
    if (k === 'board'){ for (let y = y0 + .3, i = 0; y < h - .1; y += .36, i++){ g.col(i % 2 ? lt : c); bx(g, 0, y, .035, w - .06, .33, .05, .012); } }
    else if (k === 'brick'){ for (let i = 0; i < w * h * 1.5; i++){ const y = y0 + .15 + Math.floor(r() * (h - y0) / .22) * .22, q = (r() - .5) * (w - .7); g.col(r() > .5 ? dk : lt); bx(g, q, y, .03, .36, .15, .04, 0); } }
    else if (k === 'dots'){ g.col(lt); for (let j = 0, y = y0 + .4; y < h - .1; y += .5, j++) for (let q = -w / 2 + .35 + (j % 2) * .27; q < w / 2 - .2; q += .54){ g.push().tr(q, y, .015).ext(Geo.ell(.07, .07, 8), .03, {b: 0, nob: 1}); g.pop(); } }
  }
  // 牆角石、地基、門廊的線板
  function trims(g, w, h, tr, st = '#8b86a0'){ g.col(st); const r = rng(Math.round(w * 97)); for (let q = -w / 2; q < w / 2 - .05;){ const l = Math.min(w / 2 - q, .5 + r() * .4); g.col(r() > .5 ? st : mixHex(st, '#d9dcf0', .25)); bx(g, q + l / 2, .24, .07, l - .03, .46, .1, .025); q += l; } g.col(tr); [-1, 1].forEach(k => bx(g, k * (w / 2 - .07), h / 2 + .2, .075, .2, h - .4, .1)); }
  function chimney(g, x, y, z, h, s = 0){ g.col('#a4605a'); g.push().tr(x, y + h / 2, z).box(.62, h, .62, {b: .03}); g.pop(); g.col('#c07c70'); for (let i = 0; i < h / .3; i++) bx(g, x + (i % 2 ? .12 : -.14), y + .2 + i * .3, z + .335, .26, .13, .04, 0); g.col('#7d4a50'); g.push().tr(x, y + h + .05, z).box(.78, .16, .78, {b: .03}); g.pop(); drift(g, x - .42, x + .42, y + h + .11, z, .24, .82, s, 5); g.col('#5b3a48'); g.push().tr(x, y + h + .12, z).cyl(.15, .15, .34, 8); g.pop(); return [x, y + h + .55, z]; }
  /* 一間房子。o：w 寬、h 牆高、rise 屋頂高、d 深、c 牆、tr 線板、rc 屋頂、k 'gable' 山牆在正面｜'side' 屋脊平行街｜'step' 階梯山牆、sd 牆面花樣、ws 窗戶 [[x, y, w, h, 貼圖, o]…]、dr 門 [x, w, h, 顏色]、ch 煙囪 [x, 往後多少, 高] */
  function house(g, T, o, smoke){
    const {w, h, rise = 2.4, d = 4.6, c, tr = '#f3e8d2', rc = '#7a4a5c', k = 'gable', s = 0} = o; g.push(); if (o.at) g.tr(...o.at); if (o.ry) g.ry(o.ry); g.col(c, 0);
    if (k === 'gable'){ g.push().tr(0, 0, -d / 2).ext([[-w / 2, 0], [w / 2, 0], [w / 2, h], [0, h + rise], [-w / 2, h]], d, {b: .03}); g.pop(); roofG(g, w, h, rise, d, rc, s, o.ov, tr); }
    else if (k === 'side'){ g.push().tr(0, 0, -d / 2).ry(PI / 2).ext([[-d / 2, 0], [d / 2, 0], [d / 2, h], [0, h + rise], [-d / 2, h]], w, {b: .03}); g.pop(); roofS(g, w, h, rise, d, rc, s); { const [X, L] = scal(-w / 2, w / 2, h - .16, .1, Math.round(w / .36)); g.col(tr); g.push().tr(0, 0, .08); band(g, X, L, X.map(() => h + .06), .1, {b: 0, top: 1, ends: 1}); g.pop(); } }
    else { const n = 4, p = [[-w / 2 - .1, 0], [w / 2 + .1, 0]], sw = (w / 2 + .1 - .5) / n, sh = rise / n, st = []; for (let i = 0; i < n; i++){ const X = w / 2 + .1 - i * sw, q = h + i * sh; p.push([X, q + sh], [X - sw, q + sh]); st.push([X - sw / 2, q + sh, sw]); } p.push([.5, h + rise + .5], [-.5, h + rise + .5]); for (let i = n - 1; i >= 0; i--){ const X = w / 2 + .1 - i * sw, q = h + i * sh; p.push([-(X - sw), q + sh], [-X, q + sh]); }
      g.push().tr(0, 0, -.18).ext(p, .36, {b: .035, side: mixHex(c, '#ffffff', .2)}); g.pop(); g.col(mixHex(c, '#241c3c', .1)); g.push().tr(0, h / 2, -d / 2 - .1).box(w, h, d - .2, {b: 0}); g.pop(); [-1, 1].forEach(m => { g.push().tr(m * w * .25, h + rise * .42, -d / 2 - .2).rz(-m * Math.atan2(rise, w / 2)); g.col(SNOW); g.box(Math.hypot(w / 2, rise), .3, d - .4, {b: 0}); g.pop(); }); g.col(tr); bx(g, 0, h - .22, .1, w + .1, .12, .12, .02); { const n = 6, q = xsOf(-w * .32, w * .32, n * 2); g.push().tr(0, 0, .04); band(g, q, q.map((v, i) => h + rise * .86 - Math.abs(v) * 1.15), q.map((v, i) => h + rise * .86 + .13 - Math.abs(v) * 1.15), .12, {b: .02}); g.pop(); } g.col(GOLD); g.push().tr(0, h + rise + .12, .04).star(.2, .09, .06); g.pop(); g.col(tr); st.concat([[0, h + rise + .5, 1]]).forEach(([X, q, l], i) => (i === n ? [1] : [-1, 1]).forEach(m => { g.col(tr); g.push().tr(m * X, q + .04, -.16).box(l + .1, .1, .5, {b: .02}); g.pop(); drift(g, m * X - l / 2 - .06, m * X + l / 2 + .06, q + .08, -.14, .2, .54, i + m, 4); })); }
    siding(g, o.sd, w - .3, k === 'step' ? h + .2 : h, c, s, o.y0); trims(g, w, h, tr, o.st); (o.ws || []).forEach(q => win(g, T, q[0], q[1], q[2], q[3], q[4], tr, q[5])); (o.dm || []).forEach(([x, q], i) => dormer(g, T, x, h, q, c, rc, tr, s + i)); if (o.dr) door(g, T, o.dr[0], o.dr[1], o.dr[2], o.dr[3], tr); if (o.ch){ const p = chimney(g, ...o.ch, s); if (smoke) smoke.push(M4.pt(g.m, p).slice(0, 3)); } if (o.f) o.f(g); g.pop();
  }

  /* ---------- 路燈、掛旗 ---------- */
  // 路燈的柱子和燈籠架。h：燈泡多高。燈罩裡面亮的部分是另一個節點（lampGlass），才能一盞一盞開
  function lampPost(g, x, z, h, o = {}){
    const c = '#2f2a48', c2 = '#4a4470'; g.push().tr(x, Y - .02, z); g.col(c); g.cyl(.27, .22, .16, 8); g.push().tr(0, .16, 0).cyl(.17, .10, .5, 8, false); g.pop(); g.cyl(.068, .056, h - .3, 8, false); g.col(c2); [[.66, .1], [h * .55, .085], [h - .52, .1]].forEach(([y, r]) => { g.push().tr(0, y, 0).lathe([[r * .6, -.05], [r, 0], [r * .6, .05]], 8); g.pop(); });
    g.push().tr(0, h - .3, 0); g.col(c); g.cyl(.12, .2, .07, 8); for (let i = 0; i < 6; i++){ const a = i * PI / 3; g.tube([[Math.sin(a) * .19, .06, Math.cos(a) * .19], [Math.sin(a) * .26, .62, Math.cos(a) * .26]], .02, 3); } g.push().tr(0, .61, 0).lathe([[.001, .0], [.38, 0], [.34, .06], [.13, .27], [.05, .32], [.001, .33]], 6, {flat: 1}); g.pop(); g.col(SNOW); g.push().tr(0, .67, 0).lathe([[.37, -.01], [.35, .08], [.2, .22], [.09, .31], [.001, .33]], 10, {w: (a, j, p) => [p[0] * (1 + (j ? 0 : .07 * Math.sin(a * 5))), p[1] - (j ? 0 : .05 * Math.sin(a * 4))]}); g.pop();
    if (o.top){ g.col(c); g.push().tr(0, .9, 0).cyl(.03, .025, o.top, 6, false); g.pop(); g.col(GOLD); g.push().tr(0, .94 + o.top, 0).sph(.075, 10, 7); g.pop(); } else { g.col(GOLD); g.push().tr(0, 1.02, 0).sph(.055, 6, 4); g.pop(); } g.pop();
    // 柱子上掛一條米白色的長旗，上面一顆金色星星
    if (o.flag){ const k = o.flag; g.col(c); g.tube([[0, h * .8, 0], [k * .72, h * .8, 0]], .024, 5); g.col(o.fc || CREAM); g.push().tr(k * .42, h * .8 - .02, .0).ext([[-.24, 0], [.24, 0], [.24, -1.0], [0, -1.26], [-.24, -1.0]], .035, {b: .01}); g.pop(); g.col(o.fc ? CREAM : GOLD); g.push().tr(k * .42, h * .8 - .5, .02).star(.17, .075, .04); g.pop(); drift(g, Math.min(0, k * .74), Math.max(0, k * .74), h * .8 + .015, 0, .06, .1, x, 4); }
    g.pop(); mound(g, x - .16, z + .08, .52, .42, .26, x); return [x, Y - .02 + h, z];
  }
  const lampGlass = G => G.build(g => { g.col('#ffe3a6'); g.push().tr(0, -.23, 0).cyl(.165, .235, .53, 6, true); g.pop(); });
  // 一條掛旗：繩子、三角旗、中間夾紙星星。o.st：每幾面旗換一顆星星；o.at：自己指定星星在哪（0～1）
  const rope = (a, b, sag) => t => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - sag * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t];
  function flags(g, a, b, sag, n, o = {}){
    const p = rope(a, b, sag), ya = Math.atan2(-(b[2] - a[2]), b[0] - a[0]), C = [CREAM, '#f7e6bd', '#fffaf0', '#efdcb8'], E = o.e || 0; g.col('#efe4cc', E); g.tube(Array.from({length: 21}, (_, i) => p(i / 20)), .02, 4);
    for (let i = 0; i < n; i++){ const t = (i + .5) / n, q = p(t), e = p(t + .01), l = Math.hypot(e[0] - q[0], e[2] - q[2]), s = o.s || 1; if (o.skip && o.skip(t)) continue; g.push().tr(...q).ry(ya).rz(Math.atan2(e[1] - q[1], l)); if (o.st && i % o.st === (o.o || 2)){ g.col('#efe4cc'); g.push().tr(0, -.09, 0).box(.014, .2, .014, {b: 0}); g.pop(); g.col(GOLD, .10); g.push().tr(0, -.44 * s, 0).ry((hs(i) - .5) * .7).star(.33 * s, .145 * s, .09); g.pop(); } else { g.col(C[i % 4], E); g.push().rx((hs(i * 3) - .5) * .3).ext([[-.25 * s, .01], [.25 * s, .01], [0, -.58 * s]], .03, {b: o.b === undefined ? .008 : o.b, nob: o.b === 0}); g.pop(); } g.pop(); }
  }

  /* ---------- 遠景 ---------- */
  // 一層紙山：圍成一段弧，正面朝中間。ht(角度) 山多高；sn：山頂蓋雪
  function ridge(g, R, a0, a1, n, y0, ht, c1, c2, sn, th = 1){
    const p = a => [Math.sin(a) * R, -Math.cos(a) * R], A = xsOf(a0, a1, n), H = A.map(ht), at = (a, r) => [Math.sin(a) * (R + r), -Math.cos(a) * (R + r)];
    for (let i = 0; i < n; i++){ const a = A[i], b = A[i + 1], P = p(a), Q = p(b), m = V.nrm([-(P[0] + Q[0]), 0, -(P[1] + Q[1])]); const k = g.P.length / 3; g.col(c1); g.v(P[0], y0, P[1], ...m); g.v(Q[0], y0, Q[1], ...m); g.col(c2); g.v(Q[0], H[i + 1], Q[1], ...m); g.v(P[0], H[i], P[1], ...m); g.I.push(k, k + 1, k + 2, k, k + 2, k + 3); const P2 = at(a, th), Q2 = at(b, th); g.col(mixHex(c2, '#dfe8ff', .4)); g.quad([P[0], H[i], P[1]], [Q[0], H[i + 1], Q[1]], [Q2[0], H[i + 1], Q2[1]], [P2[0], H[i], P2[1]]); }
    if (sn){ g.col(sn.c || '#c9d6f2'); for (let i = 0; i < n; i++){ const f = j => { const v = H[j] - sn.y; return v <= 0 ? 0 : v * (.55 + .4 * hs(j * 3.7 + R) * (j % 2 ? 1 : .35)); }, u = f(i), v = f(i + 1); if (u <= .01 && v <= .01) continue; const P = at(A[i], -th * .8), Q = at(A[i + 1], -th * .8), e = th * .15; g.quad([P[0], H[i] - u, P[1]], [Q[0], H[i + 1] - v, Q[1]], [Q[0], H[i + 1] + e, Q[1]], [P[0], H[i] + e, P[1]]); } }
  }
  const peaks = (s, lo, hi, f = 1) => a => lo + (hi - lo) * (.5 + .5 * (Math.sin(a * 5.3 * f + s) * .5 + Math.sin(a * 11.7 * f + s * 2.1) * .32 + Math.sin(a * 23 * f + s * 3.7) * .18));
  // 月亮：一張圓的紙，邊邊一圈比較亮，幾個淺淺的坑
  function moon(G, p, r){ const m = node(G.build(g => { g.col('#ffeec4'); g.ext(Geo.ell(r, r, 32), r * .16, {b: r * .05, nob: 1}); g.push().tr(0, 0, r * .1); [[-.34, .28, .2], [.3, .42, .11], [.22, -.2, .25], [-.3, -.42, .12], [.58, .06, .08]].forEach(([x, y, q]) => { g.col('#f1d59c'); g.push().tr(x * r, y * r, 0).ext(Geo.ell(q * r, q * r, 12), .01 * r, {b: 0, nob: 1}); g.pop(); }); g.pop(); }), {cast: false, tint: [.35, .35, .35, 2]}); m.M = M4.trs(p, Math.atan2(-p[0], -p[2])); return m; }
  const CLOUD = Geo.curve([[-1.6, -.3], [1.5, -.3], [1.85, 0], [1.4, .3], [.85, .26], [.5, .7], [-.2, .78], [-.6, .44], [-1.1, .5], [-1.65, .2]], 2, true);
  const cloud = (g, x, y, z, s, c = '#46528e', c2 = '#5b69a8') => { g.push().tr(x, y, z).ry(Math.atan2(-x, 12 - z)).sc(s, s, 1); g.col(c); g.ext(CLOUD, .5, {b: .12, side: c2, nob: 1}); g.col(c2); g.push().tr(s > 4 ? .5 : -.4, -.12, .55).sc(.6, .6, 1).ext(CLOUD, .4, {b: .1, side: '#7986c0', nob: 1}); g.pop(); g.pop(); };
  // 遠遠的小房子：一個五邊形、兩片雪、幾扇亮著的窗
  function mini(g, x, y, z, w, h, ry, s, o = {}){
    const c = ['#b9857f', '#8a8fc0', '#c9a878', '#6f98a6', '#a884ae', '#d2bfa4'][Math.floor(hs(s) * 6)], rise = w * (.42 + hs(s + 3) * .2), d = w * 1.1, S = Math.hypot(w / 2, rise), a = Math.atan2(rise, w / 2); g.push().tr(x, y, z).ry(ry); g.col(mixHex(c, '#3a3f74', .35)); g.ext([[-w / 2, -h * .5], [w / 2, -h * .5], [w / 2, h], [0, h + rise], [-w / 2, h]], d, {b: 0, nob: 1});
    [-1, 1].forEach(k => { g.push().tr(k * w * .29, h + rise * .5 + w * .06, 0).rz(-k * a); g.col(o.sn || SNOW); g.box(S * 1.22, w * .12, d * 1.16, {b: 0, nob: 1}); g.pop(); }); if (hs(s + 5) > .5){ g.col('#6b4a62'); g.push().tr(w * .26, h + rise * .86, -d * .2).box(w * .14, rise * .8, w * .14, {b: 0}); g.pop(); g.col(SNOW); g.push().tr(w * .26, h + rise * 1.3, -d * .2).box(w * .18, w * .07, w * .18, {b: 0}); g.pop(); }
    const q = w * .17, n = h > w * .8 ? 2 : 1; for (let j = 0; j < n; j++) [-1, 1].forEach((k, i) => { if (hs(s + i + j * 3 + 7) < .16) return; g.col(hs(s + i + j) > .3 ? '#ffc765' : '#ffdc98', .75); const X = k * w * .22, Q = h * (n > 1 ? .28 + j * .42 : .5), Z = d / 2 + .02; g.quad([X - q / 2, Q - q * .6, Z], [X + q / 2, Q - q * .6, Z], [X + q / 2, Q + q * .6, Z], [X - q / 2, Q + q * .6, Z]); }); if (hs(s + 11) > .4){ g.col('#ffd58a', .7); g.push().tr(0, h + rise * .42, d / 2 + .02); g.ext(Geo.ell(q * .42, q * .42, 7), .01, {b: 0, nob: 1}); g.pop(); } g.pop();
  }
  // 地面：一格一格的雪地。H(x, z) 高度、C(x, z, g) 上色
  function ground(g, xs, zs, H, C){ const nx = xs.length, i0 = g.P.length / 3, e = .12; zs.forEach(z => xs.forEach(x => { const y = H(x, z), n = V.nrm([(H(x - e, z) - H(x + e, z)) / (2 * e), 1, (H(x, z - e) - H(x, z + e)) / (2 * e)]); C(x, z, y); g.v(x, y, z, ...n); })); for (let j = 0; j < zs.length - 1; j++) for (let i = 0; i < nx - 1; i++){ const a = i0 + j * nx + i; g.I.push(a, a + nx, a + nx + 1, a, a + nx + 1, a + 1); } }
  // 兩段不一樣密的格子：中間密、外面疏
  const steps = L => { const o = [L[0][0]]; for (let i = 0; i < L.length; i++){ const [a, b, n] = L[i]; for (let k = 1; k <= n; k++) o.push(a + (b - a) * k / n); } return o; };
  // 一枚腳印：邊邊推起來的雪比較亮，中間暗一點
  function print(g, x, z, r, a, y = Y, c = '#93a7d8'){ [[1.16, 1.12, '#dde6fa', .003, -.012], [1, 1, c, .006, 0]].forEach(([k, l, q, u, o]) => { g.col(q); g.push().tr(x + o, y + u, z + o).ry(a); const i = g.P.length / 3; g.v(0, 0, 0, 0, 1, 0); for (let q = 0; q <= 11; q++){ const b = q / 11 * PI * 2, w = Math.cos(b) < 0 ? .56 : .74; g.v(Math.sin(b) * r * w * k, 0, Math.cos(b) * r * l, 0, 1, 0); } for (let q = 0; q < 11; q++) g.I.push(i, i + 1 + q, i + 2 + q); g.pop(); }); }
  // 一串腳印：沿著一條線走，左右輪流
  function trail(g, pts, r, gap, w, c){ const L = Geo.curve(pts, 14); let d = 0, k = 0; for (let i = 1; i < L.length; i++){ const a = L[i - 1], b = L[i]; d += Math.hypot(b[0] - a[0], b[1] - a[1]); if (d < gap) continue; d = 0; const t = Math.atan2(b[0] - a[0], b[1] - a[1]), q = k++ % 2 ? w : -w; print(g, b[0] + Math.cos(t) * q, b[1] - Math.sin(t) * q, r, t, Y, c); } }
  // 紙燈籠：一個折起來的紙袋，每一面剪一顆星星，裡面亮著，放在雪地上（高不到半個單位）
  function lantern(g, x, z, s = 1, a = 0, y = Y - .01){ g.push().tr(x, y, z).ry(a).sc(s); g.col('#ffc873', .34); [0, 1, 2, 3].forEach(i => { g.push().ry(i * PI / 2); g.quad([-.15, 0, .15], [.15, 0, .15], [.18, .40, .18], [-.18, .40, .18]); g.pop(); }); g.col('#fff2cf', .9); [0, 1, 2, 3].forEach(i => { g.push().ry(i * PI / 2).tr(0, .22, .171).rx(.075); g.star(.095, .042, .004); g.pop(); }); g.col('#fff0c8', .7); g.push().tr(0, .3, 0).disc(.16, 6, 0, 1); g.pop(); g.col('#e7b25c', .1); [0, 1, 2, 3].forEach(i => { g.push().ry(i * PI / 2); bx(g, 0, .40, .19, .38, .035, .02, 0); g.pop(); }); g.pop(); }
  // 前景的雪：一張一張平放的紙，邊邊剪成波浪，愈靠近鏡頭愈低。貼著地面拍也不會擋到娃娃
  const sheet = (g, x0, x1, za, zb, y, s, c1, c2) => { const xs = xsOf(x0, x1, Math.round((x1 - x0) / .8)); g.push().tr(0, y - .065, 0).rx(-PI / 2); band(g, xs, xs.map(x => -(zb + .36 * wv(x * .5, s))), xs.map(() => -za), .13, {c1: c2, c2: c1, edge: '#f0f4ff', top: 1, ends: 1, b: .03}); g.pop(); };
  // 燈籠照在雪上的一圈暖光。c：旁邊雪的顏色
  const pool = (g, x, z, R, c, y = Y) => { const i = g.P.length / 3; g.push().tr(x, y + .004, z); g.col(LIT, .13); g.v(0, 0, 0, 0, 1, 0); [[.45, mixHex(c, LIT, .55), .06], [1, c, 0]].forEach(([k, q, e]) => { g.col(q, e); for (let a = 0; a < 14; a++) g.v(Math.sin(a / 14 * PI * 2) * R * k, 0, Math.cos(a / 14 * PI * 2) * R * k * .7, 0, 1, 0); }); for (let a = 0; a < 14; a++){ const b = (a + 1) % 14; g.I.push(i, i + 1 + a, i + 1 + b, i + 1 + a, i + 15 + a, i + 15 + b, i + 1 + a, i + 15 + b, i + 1 + b); } g.pop(); };

  /* ---------- 每一格：燈、光暈、雪 ---------- */
  const WARM = [1, .74, .38];
  // 燈（X.lamps）和固定的光（ex：櫥窗、湯攤）裡面挑離鏡頭看的地方最近的 6 個。第 7 近的那個當界線，快到界線就先暗下來，換燈的時候才不會跳一下
  function pick(X, at, ex){
    const L = X.lamps.map(l => ({p: l.p, v: l.v, r: X.LR, c: X.LC, o: X.LO})).concat(ex || []).filter(l => l.v > .01), d = l => Math.hypot(l.p[0] - at[0], (l.p[1] - at[1]) * .5, l.p[2] - at[2]); L.forEach(l => { l.d = d(l); }); L.sort((a, b) => a.d - b.d); const D = L[6] ? L[6].d : 1e9;
    return L.slice(0, 6).map(l => { const k = l.v * clamp((D - l.d) / 2.5); return [l.p[0], l.p[1] - (l.o ? .35 : 0), l.p[2] + (l.o || 0), l.r, l.c.map(v => v * k)]; });
  }
  function lampTick(X, f){ const S = f.G.sprites, t = f.t; X.lamps.forEach((l, i) => { const v = l.v, n = l.n; if (n) n.tint = [mix(.34, 1, v), mix(.38, 1, v), mix(.62, 1, v), v * 1.5]; if (v < .01) return; const k = v * (.96 + .04 * Math.sin(t * 3.1 + i * 2)), [x, y, z] = l.p; S.add(x, y + .03, z + .02, 1.9, WARM, .20 * k, 0, 1); S.add(x, y + .03, z + .02, .62, [1, .86, .58], .55 * k, 0, 1); }); }
  // 雪：鏡頭四周一個盒子裡，超出去就從另一邊進來。大片的有六角形，其他是小圓點
  function snowTick(f, k, L = 24, n = 260, vx = .25){ if (k <= .01) return; const S = f.G.sprites, e = f.S.cam && f.cam.eye || [0, 2, 10], a = f.cam.at, dl = Math.hypot(a[0] - e[0], a[1] - e[1], a[2] - e[2]) || 1, u = [0, 1, 2].map(i => e[i] + (a[i] - e[i]) / dl * L * .42), t = f.t, w = (v, c) => ((v - c) % L + L * 1.5) % L - L / 2 + c, N = Math.round(n * Math.min(1.6, k));
    for (let i = 0; i < N; i++){ const s = .8 + hs(i + 11) * .7, x = w(hs(i) * L + Math.sin(t * .6 + i) * .7 + t * vx, u[0]), y = w(hs(i + 77) * L - t * s, u[1]), z = w(hs(i + 154) * L, u[2]), d = Math.hypot(x - e[0], y - e[1], z - e[2]); if (d < 2 || y < Y) continue; const q = i % 7 === 0; S.add(x, y, z, q ? .085 + hs(i + 5) * .05 : .035 + hs(i + 5) * .045, [.93, .96, 1], .9 * Math.min(1, k) * clamp((L * .75 - d) / 4) * clamp((d - 2) / 2.5), q ? 3 : 0, 0, t * .5 + i); } }
  // 星星：很遠的小光點，慢慢閃
  function starTick(f, n = 130, a = 1){ const S = f.G.sprites, t = f.t; for (let i = 0; i < n; i++){ const A = (hs(i) * 2 - 1) * PI, e = .10 + hs(i + 50) ** 1.3 * 1.15, R = 420, k = .45 + .55 * Math.sin(t * (.5 + hs(i + 9)) + i) ** 2, big = i % 13 === 0; S.add(Math.sin(A) * Math.cos(e) * R, Math.sin(e) * R, -Math.cos(A) * Math.cos(e) * R, big ? 4.6 : .9 + hs(i + 20) * 1.1, i % 4 ? [.86, .91, 1] : [1, .9, .7], k * a * (big ? .8 : .85), big ? 2 : 0, 1); } }
  // 白煙：煙囪、湯鍋
  function smokeTick(f, p, i, o = {}){ const S = f.G.sprites, t = f.t, n = o.n || 6, h = o.h || 3.4, c = o.c || [.62, .68, .88]; for (let j = 0; j < n; j++){ const u = ((t * (o.v || .16) + j / n + hs(i + j) * .05) % 1), a = (o.a || .26) * (o.st ? Math.min(1, u * 14) * (1 - u) ** 1.4 : Math.sin(u * PI) ** .8); S.add(p[0] + Math.sin(u * 5 + i + j) * .2 * (1 + u) + u * (o.dx === undefined ? .9 : o.dx), p[1] + u * h, p[2] + Math.cos(u * 4 + j) * .1 + (o.dz || 0) * Math.sqrt(u), (o.s || .34) * (1 + u * 2.2), c, a, 0, o.ad || 0); } }

  /* ================= 鎮上的街 =================
     X.shopCam：櫥窗裡的紙相機（單獨節點，買走之後 vis＝false）。X.steam：湯攤的煙多濃（0～1.5）。X.sway：掛旗晃多大 */
  function street(G){
    const T = cards(), far = [], lamps = [], N = [], smoke = [], F0 = -3.6, soup = [-1.15, 1.68, -2.35];
    const warm = [[-8.9, -2.5, 2.6, 1], [-6.0, -2.7, 1.3, .7], [-1.5, -1.9, 2.4, 1], [3.6, -2.7, 2.6, .9], [12.6, -2.8, 1.5, .6], [7.0, -2.8, 1.2, .5], [-13, -2.8, 1.3, .5]];   // 窗戶照到雪地上的光
    const HS = (x, z) => { const a = sst(4.35, 4.75, z) * -.42 + sst(11, 21, z) * (.6 + .3 * wv(x * .3 + z * .2, 1)), b = sst(-3.0, -3.9, z) * .04, c = sst(17, 26, Math.abs(x)) * (.5 + .5 * wv(z * .4, x > 0 ? 2 : 5)) * .8; return Y - .004 + a + b + Math.max(0, c) * sst(3, 6, Math.abs(z - 1)); };
    const LN = [[-11.6, 4.5], [-10.0, 4.4], [-4.5, 4.4], [-2.9, 4.5], [3.1, 4.5], [4.7, 4.4], [10.2, 4.4], [11.9, 4.5], [-15.4, 4.5], [15.8, 4.4]];   // 雪地上的紙燈籠
    const EYE = [-15, 19, .2, 9, -1.6, 21], S1 = '#c3d1f1', main = make(G, g => {
      // 雪地：走道上踩得比較實，靠窗戶的地方被照得暖暖的
      const track = z => Math.exp(-(((z - 1.0) / 1.5) ** 2));
      ground(g, steps([[-60, -24, 4], [-24, 24, 44], [24, 60, 4]]), steps([[-16, -5, 1], [-5, 6, 22], [6, 16, 7], [16, 52, 5]]), HS, (x, z) => { let q = 0; warm.forEach(([a, b, r, k]) => { q = Math.max(q, k * Math.exp(-(((x - a) / r) ** 2) - ((z - b) / (r * .75)) ** 2)); }); const c = z > 4.1 ? mixHex(S1, '#8ea3dc', sst(4.1, 10, z)) : mixHex(mixHex('#e6edfc', '#b6c6ea', track(z) * (.6 + .3 * wv(x * 1.3, z))), S1, Math.max(sst(1.8, 4.1, z), .3 + .3 * wv(x * .8 + z * .6, 1))); g.col(mixHex(c, LIT, q * .75), q * .13); });
      // 房子前面的石板
      { const r = rng(5); for (let j = 0; j < 3; j++) for (let x = -19 + r() * .3; x < 19;){ const w = .5 + r() * .55, z = -2.72 - j * .42; if (r() > .22){ g.col(mixHex('#8f8fb4', '#b3b2cc', r())); g.push().tr(x + w / 2, Y - .035, z + (r() - .5) * .05).rx(-PI / 2).box(w - .06, .36, .10, {b: .03, nob: 1}); g.pop(); } x += w; } }
      // 腳印：一大一小兩隻走過去，還有一隻很小的；雪橇拖過的兩條線
      for (let i = 0; i < 40; i++){ const x = -13 + i * .68; print(g, x, .55 + Math.sin(i * .4) * .22 + (i % 2 ? .17 : -.17), .15, PI / 2 + .1 * Math.sin(i)); if (i < 34) print(g, -12.6 + i * .78, 2.0 + Math.sin(i * .3 + 1) * .3 + (i % 2 ? .10 : -.10), .085, PI / 2); } for (let i = 0; i < 9; i++) print(g, -8.0 + i * .1 + (i % 2 ? .13 : -.13), .2 - i * .32, .13, PI + .1);
      [3.02, 3.34].forEach((z, j) => { const n = 50; for (let i = 0; i < n; i++){ const a = -18 + i * .72, b = a + .72, w = .045, q = v => z + .22 * Math.sin(v * .32); g.col('#b2c3e6'); g.quad([a, Y + .006, q(a) + w], [b, Y + .006, q(b) + w], [b, Y + .006, q(b) - w], [a, Y + .006, q(a) - w]); } });

      /* 相館：一樓整面藍綠色的店面，凸出來的櫥窗 */
      house(g, T, {at: [-8, 0, F0], w: 6.2, h: 6.3, rise: 2.5, d: 5, c: '#c98f86', rc: '#5d5a94', k: 'side', sd: 'brick', y0: 3.3, s: 1, tr: '#f6ead2', ch: [2.35, 7.4, -1.7, 2.3], dm: [[-1.35, 'star'], [.95, 'half']],
        ws: [[-1.95, 4.75, 1.0, 1.45, 'cur', {sh: '#3b8791', hd: '#f0bd4a'}], [0, 4.75, 1.0, 1.45, 'cat', {sh: '#3b8791', hd: '#f0bd4a'}], [1.95, 4.75, 1.0, 1.45, 'lamp', {sh: '#3b8791', hd: '#f0bd4a'}]], f: g => {
          const c = '#2f7f8c', c2 = '#49a3ad'; g.col(c); bx(g, 0, 1.62, .1, 6.1, 3.2, .16, .02); g.col(c2); [-2.96, .86, 2.96].forEach(x => { bx(g, x, 1.6, .26, .24, 3.1, .2, .03); bx(g, x, .3, .3, .34, .5, .2, .03); }); g.col(c); bx(g, 0, 3.18, .36, 6.35, .16, .36, .03);
          // 招牌
          g.col(GOLD); bx(g, -.0, 3.62, .30, 3.28, .98, .16, .03); T.s.q(g, 0, 3.62, .312, 3.08, .84, 'sPhoto'); drift(g, -1.68, 1.68, 4.1, .22, .16, .28, 3); drift(g, -3.16, -1.7, 3.25, .2, .12, .36, 5); drift(g, 1.7, 3.16, 3.25, .2, .12, .36, 7);
          // 櫥窗：後面一張亮著的布景，前面一個台子
          T.w.q(g, -1.05, 1.86, .20, 3.4, 2.1, 'shop'); g.col(c2); bx(g, -1.05, .46, .72, 3.7, .74, .6, .03); g.col(c); [-1.35, -.02, 1.3].forEach(q => bx(g, -1.05 + q - .0, .46, .75, 1.08, .46, .05, .02)); g.col('#e9b778'); bx(g, -1.05, .86, .74, 3.62, .1, .6, .02); g.col('#f6ead2'); [-2.82, .72].forEach(x => bx(g, x, 1.9, .76, .12, 2.1, .12, .02)); bx(g, -1.05, 2.96, .77, 3.7, .16, .62, .03); g.col(c2); bx(g, -1.05, 3.06, .8, 3.8, .08, .66, .02); drift(g, -2.94, .84, 3.1, .5, .15, .6, 9);
          // 台子上：小階梯、一疊底片盒、立著的照片
          g.col('#fff3d8'); g.push().tr(-1.05, .98, .44).rbox(1.5, .18, .42, .05, {b: .02}); g.pop(); g.col(CORAL); g.push().tr(.22, 1.04, .44).box(.3, .28, .28, {b: .02}); g.pop(); g.col(GOLD); g.push().tr(.28, 1.28, .44).ry(.3).box(.26, .2, .26, {b: .02}); g.pop(); g.col('#7d6fae'); g.push().tr(-2.3, 1.06, .42).ry(-.3).box(.34, .32, .28, {b: .02}); g.pop(); g.col(CREAM); [[-1.86, .2], [.52, -.24]].forEach(([x, a]) => { g.push().tr(x, 1.16, .5).ry(a).rx(-.12).rbox(.34, .44, .03, .02, {b: .006}); g.pop(); }); g.col('#e39a63'); [[-1.86, .2], [.52, -.24]].forEach(([x, a]) => { g.push().tr(x, 1.19, .52).ry(a).rx(-.12).box(.27, .28, .02, {b: 0}); g.pop(); });
          // 門、旁邊突出來的小招牌
          g.push().tr(0, 0, .1); door(g, T, 1.92, 1.42, 2.72, '#e07a56', '#f6ead2'); g.pop(); T.s.q(g, 1.92, 1.02, .34, .52, .26, 'open'); g.col(INK); g.tube([[2.96, 3.62, .2], [2.96, 3.62, 1.2]], .03, 5); g.push().tr(2.96, 3.08, .78).ry(PI / 2); g.col(GOLD); g.box(.92, .92, .1, {b: .02}); T.s.q(g, 0, 0, .056, .8, .8, 'iCam'); g.push().ry(PI); T.s.q(g, 0, 0, .056, .8, .8, 'iCam'); g.pop(); g.pop(); g.push().tr(2.96, 0, .78).ry(PI / 2); drift(g, -.48, .48, 3.54, 0, .12, .2, 4); g.pop();
        }}, smoke);
      /* 相館左邊：窄窄高高、階梯山牆 */
      house(g, T, {at: [-13.3, 0, F0 + .15], w: 3.7, h: 5.7, rise: 2.0, c: '#d8b77c', rc: '#6b4f7c', k: 'step', s: 2, sd: 'dots', dr: [-.86, 1.24, 2.6, '#6b4f8c'], ws: [[.86, 1.75, .98, 1.3, 'plant', {bx: '#6b4f8c'}], [-.8, 4.4, .92, 1.35, 'star', {hd: '#6b4f8c'}], [.8, 4.4, .92, 1.35, 'cur', {hd: '#6b4f8c'}], [0, 6.6, .8, .9, 'round', {n: 0, m: 0}]]}, smoke);
      house(g, T, {at: [-17.9, 0, F0 - .2], w: 5, h: 3.9, rise: 2.9, c: '#8b86b8', rc: '#8c4f56', k: 'gable', s: 3, sd: 'board', dr: [1.2, 1.3, 2.6, '#3b8791'], ws: [[-1.0, 1.8, 1.3, 1.35, 'half', {bx: '#8c4f56'}], [0, 4.7, 1.0, 1.1, 'lamp', {hd: '#f0bd4a'}]], ch: [-1.5, 4.9, -2.2, 1.7]}, smoke);
      /* 湯攤後面那一間 */
      house(g, T, {at: [-2.35, 0, F0], w: 4.9, h: 4.6, rise: 3.5, c: '#7fa3a8', rc: '#a3524c', k: 'gable', s: 4, ov: .2, sd: 'board', dr: [-1.45, 1.2, 2.55, '#b8483a'], ws: [[1.2, 4.1, 1.0, 1.3, 'cake', {sh: '#a3524c', bx: '#f0e2c4'}], [-1.2, 4.1, 1.0, 1.3, 'half', {sh: '#a3524c', bx: '#f0e2c4'}], [0, 6.25, .9, .95, 'star', {hd: '#a3524c'}]], ch: [1.5, 6.0, -2.4, 1.8]}, smoke);
      /* 書店 */
      house(g, T, {at: [2.95, 0, F0 + .1], w: 5.5, h: 5.6, rise: 2.5, d: 5, c: '#d9c3a0', rc: '#8a5a6e', k: 'side', s: 5, sd: 'dots', y0: 3.3, tr: '#fbf3df', ch: [-1.9, 6.5, -1.7, 2.2], dm: [[.7, 'lamp']], ws: [[-1.6, 4.62, .95, 1.15, 'plant', {hd: '#a3524c', bx: '#c0604a'}], [0, 4.62, .95, 1.15, 'dark2', {hd: '#a3524c'}], [1.6, 4.62, .95, 1.15, 'cur', {hd: '#a3524c'}]], f: g => {
        const c = '#a8483e', c2 = '#c7665a'; g.col(c); bx(g, 0, 1.55, .1, 5.4, 3.0, .16, .02); g.col(c2); [-2.62, 1.0, 2.62].forEach(x => bx(g, x, 1.5, .24, .22, 2.95, .2, .03)); T.w.q(g, -.8, 1.72, .13, 3.2, 1.9, 'books'); g.col('#fbf3df'); [-2.42, -.8, .8].forEach(x => bx(g, x, 1.72, .22, .1, 1.95, .12)); bx(g, -.8, 2.7, .22, 3.3, .1, .12); bx(g, -.8, .74, .4, 3.4, .12, .36, .02); g.col(c2); bx(g, -.8, .4, .2, 3.2, .56, .12, .03);
        [[-1.7, '#3b8791', .5, .1], [-1.62, GOLD, .44, -.1], [-.2, '#7d6fae', .5, .05], [-.24, '#fff3d8', .42, .2]].forEach(([x, k, w, a], i) => { g.col(k); g.push().tr(x, .86 + (i % 2) * .13, .28).ry(a).box(w, .12, .3, {b: .015}); g.pop(); }); drift(g, -2.5, .9, .79, .36, .07, .12, 4);
        g.push().tr(0, 0, .08); door(g, T, 1.82, 1.24, 2.6, '#2f5f6c', '#fbf3df'); g.pop(); awning(g, -.8, 3.0, 3.7, '#fbf3df', '#e0a63c', 1.0, 0, 2); g.col(GOLD); bx(g, 1.28, 3.38, .3, 2.5, .76, .24, .03); T.s.q(g, 1.28, 3.38, .312, 2.34, .64, 'sBook'); drift(g, 0, 2.56, 3.75, .12, .12, .24, 6);
        g.col(INK); g.tube([[2.6, 3.3, .2], [2.6, 3.3, 1.0]], .028, 5); g.push().tr(2.6, 2.86, .66).ry(PI / 2); g.col('#c7665a'); g.box(.72, .72, .09, {b: .02}); T.s.q(g, 0, 0, .05, .62, .62, 'iBook'); g.push().ry(PI); T.s.q(g, 0, 0, .05, .62, .62, 'iBook'); g.pop(); drift(g, -.38, .38, .36, 0, .1, .17, 2); g.pop();
      }}, smoke);
      house(g, T, {at: [7.75, 0, F0 + .15], w: 3.5, h: 6.1, rise: 2.1, c: '#6d87b8', rc: '#5a4a78', k: 'step', s: 6, sd: 'brick', dr: [.8, 1.2, 2.6, '#e0a63c'], ws: [[-.85, 1.75, .98, 1.3, 'cat', {bx: '#e0a63c'}], [-.78, 4.6, .9, 1.35, 'book', {hd: '#f0bd4a'}], [.78, 4.6, .9, 1.35, 'dark', {hd: '#f0bd4a'}], [0, 6.95, .8, .9, 'round', {n: 0, m: 0}]]}, smoke);
      house(g, T, {at: [12.6, 0, F0], ov: .24, w: 5.4, h: 3.7, rise: 3.3, c: '#c9857a', rc: '#4f6a86', k: 'gable', s: 7, sd: 'board', dr: [-1.35, 1.3, 2.6, '#2f7f8c'], ws: [[1.1, 1.8, 1.4, 1.35, 'plant', {sh: '#4f6a86', bx: '#f0e2c4'}], [0, 4.7, 1.1, 1.2, 'cake', {hd: '#4f6a86'}]], ch: [1.6, 5.0, -2.2, 1.9]}, smoke);
      house(g, T, {at: [17.9, 0, F0 - .2], w: 4.8, h: 4.6, rise: 2.4, c: '#88a58c', rc: '#8c4f56', k: 'side', s: 8, sd: 'dots', dr: [1.1, 1.3, 2.6, '#8c4f56'], ws: [[-1, 1.8, 1.4, 1.35, 'cur', {bx: '#8c4f56'}], [-1.1, 3.75, .8, .8, 'dark'], [1.1, 3.75, .8, .8, 'lamp']]}, smoke);
      // 街的兩頭各一間，從街上看過去才有盡頭
      house(g, T, {at: [-27, .1, 1.5], ry: PI / 2, w: 6, h: 4.4, rise: 3.6, c: '#c7a27c', rc: '#6b4f7c', k: 'gable', s: 9, dr: [0, 1.4, 2.7, '#3b8791'], ws: [[-1.9, 1.9, 1.1, 1.3, 'cur'], [1.9, 1.9, 1.1, 1.3, 'lamp'], [-1.2, 4.3, 1, 1.2, 'cat'], [1.2, 4.3, 1, 1.2, 'cur'], [0, 6.4, .9, .9, 'round', {n: 0, m: 0}]]}, smoke);
      house(g, T, {at: [28, .1, -.5], ry: -PI / 2, w: 6, h: 4.2, rise: 3.2, c: '#8b86b8', rc: '#a3524c', k: 'gable', s: 10, dr: [0, 1.4, 2.7, '#b8483a'], ws: [[-1.9, 1.9, 1.1, 1.3, 'plant'], [1.9, 1.9, 1.1, 1.3, 'cur'], [0, 5, 1, 1.2, 'lamp']]}, smoke);

      /* 熱湯攤 */
      g.push().tr(-1.5, Y - .02, -2.45); { const w = 2.9, d = 1.2; g.col('#a9683f'); bx(g, 0, .52, d / 2, w, 1.0, d, .03); g.col('#c98a55'); for (let i = 0; i < 7; i++) bx(g, -w / 2 + .22 + i * .41, .52, d / 2 + .04, .36, .9, .06, .02); g.col('#e3b27a'); bx(g, 0, 1.07, d / 2 + .16, w + .24, .12, d + .2, .03); T.w.q(g, 0, 1.85, -d / 2 + .1, w - .1, 1.5, 'stall'); g.col('#8a5236'); [-1, 1].forEach(k => { g.push().tr(k * (w / 2 - .02), 0, d / 2 - .04).cyl(.075, .065, 2.33, 8); g.pop(); g.push().tr(k * (w / 2 - .02), 0, -d / 2 + .06).cyl(.075, .065, 2.9, 8); g.pop(); });
        // 棚子
        g.push().tr(0, 3.02, -d / 2 - .02); awning(g, 0, 0, w + .5, '#d2553f', '#fbf3df', 1.72, 9, 7); g.pop(); g.col('#8a5236'); bx(g, 0, 2.95, -d / 2 + .1, w + .3, .12, .12);
        // 招牌掛在棚子上面
        g.push().tr(0, 3.42, -.42).rx(-.06); g.col('#8a5236'); [-.8, .8].forEach(x => bx(g, x, -.5, -.02, .09, .4, .09)); g.col(GOLD); g.box(2.05, 1.0, .13, {b: .03}); T.s.q(g, 0, 0, .072, 1.88, .86, 'sSoup'); drift(g, -1.04, 1.04, .5, 0, .17, .26, 2); g.pop();
        // 湯鍋、勺子、碗
        g.col('#4a4566'); g.push().tr(.35, 1.13, .1).lathe([[.001, .0], [.36, 0], [.42, .08], [.44, .5], [.47, .53], [.47, .58], [.40, .58], [.39, .5]], 22); g.pop(); g.col('#f2a04c', .3); g.push().tr(.35, 1.6, .1).disc(.4, 20, 0, 1); g.pop(); g.col('#fff3d8', .15); [[-.12, .1], [.14, -.06], [.05, .2]].forEach(([a, b]) => { g.push().tr(.35 + a, 1.61, .1 + b).disc(.06, 8, 0, 1); g.pop(); }); g.col(GOLD); [-1, 1].forEach(k => { g.push().tr(.35 + k * .48, 1.5, .1).sph(.07, 8, 6); g.pop(); }); g.col('#c98a55'); g.tube([[.5, 1.62, .1], [.72, 2.0, .16], [.8, 2.14, .18]], .028, 6);
        [[-.95, .3, '#fff6e2'], [-.95, .3, '#7fb0b0', .12], [-.95, .3, '#fff6e2', .24], [-.42, .42, '#e8895c'], [1.12, .36, '#fff6e2'], [1.12, .36, '#e8895c', .12]].forEach(([x, z, c, y = 0]) => { g.col(c); g.push().tr(x, 1.13 + y, z).lathe([[.08, 0], [.1, .03], [.2, .16], [.21, .18], [.17, .17], [.001, .1]], 16); g.pop(); }); g.col('#f2a04c', .2); g.push().tr(-.42, 1.28, .42).disc(.17, 14, 0, 1); g.pop();
        // 掛著的小燈、菜單板
        [-1.12, 1.12].forEach(x => { g.col(INK); bx(g, x, 2.22, .40, .02, .3, .02, 0); g.col('#ffd98a', .8); g.push().tr(x, 2.0, .39).sc(1, 1.15, 1).sph(.13, 10, 8); g.pop(); }); g.col('#8a5236'); g.push().tr(-1.95, 0, .85).ry(.3); g.push().rx(-.14); bx(g, 0, .5, .04, .72, 1.0, .07, .02); T.s.q(g, 0, .52, .05, .6, .84, 'menu'); g.pop(); g.push().rx(.2).tr(0, 0, -.2); bx(g, 0, .48, 0, .6, .95, .05, 0); g.pop(); drift(g, -.36, .36, .98, -.06, .08, .14, 1); g.pop(); g.col('#9a5e3c'); [[1.95, .3, .3], [2.05, .3, -.2]].forEach(([x, , z], i) => { if (i) return; g.push().tr(x, 0, z).cyl(.3, .27, .62, 12); g.pop(); g.col(GOLD); [.12, .48].forEach(y => { g.push().tr(x, y, z).cyl(.31, .31, .06, 12, false); g.pop(); }); mound(g, x, z, .28, .28, .18, 1, .6); }); drift(g, -1.55, -.6, 1.13, .72, .05, .14, 3); }
      g.pop();

      /* 路燈的柱子 */
      [-10, -4, 2, 8, 13].forEach((x, i) => { lamps.push({p: lampPost(g, x, -2.2, 3.95, {flag: i % 2 ? 1 : -1, fc: i % 2 ? '' : '#d99a35'}), v: 1}); });
      // 長椅、郵筒、布告板、松樹盆栽
      g.push().tr(5.0, Y - .02, -2.35); g.col('#a8703f'); [.0, .2, .4].forEach(z => { g.push().tr(0, .5, z - .2).box(1.8, .07, .17, {b: .015}); g.pop(); }); [.74, .96].forEach(y => { g.push().tr(0, y, -.32).rx(-.14).box(1.8, .17, .06, {b: .015}); g.pop(); }); g.col(INK); [-.7, .7].forEach(x => { g.push().tr(x, .25, -.04).box(.09, .5, .5, {b: .015}); g.pop(); g.push().tr(x, .72, -.36).box(.07, .6, .06, {b: 0}); g.pop(); }); drift(g, -.92, .92, .53, 0, .15, .5, 4); drift(g, -.92, .92, 1.03, -.33, .09, .13, 6); g.pop();
      g.push().tr(-5.05, Y - .02, -2.75).ry(.12); g.col('#c04a3c'); g.cyl(.3, .29, 1.12, 14, false); g.push().tr(0, 1.12, 0).lathe([[.34, 0], [.34, .08], [.26, .24], [.001, .32]], 14); g.pop(); g.col('#7d2f33'); bx(g, 0, .86, .315, .34, .06, .04, 0); g.col(CREAM); bx(g, 0, .6, .31, .3, .24, .04, .01); g.col(INK); g.cyl(.33, .33, .12, 14); g.col(SNOW); g.push().tr(0, 1.26, 0).sc(1, .55, 1).sph(.31, 14, 8); g.pop(); g.pop();
      g.push().tr(10.3, Y - .02, -2.7).ry(-.1); g.col('#8a5236'); [-.62, .62].forEach(x => bx(g, x, .9, .04, .1, 1.8, .1, .02)); g.col('#c98a55'); bx(g, 0, 1.3, .07, 1.36, 1.0, .08, .02); T.s.q(g, -.3, 1.3, .085, .54, .76, 'post'); T.s.q(g, .34, 1.36, .085, .5, .26, 'open'); g.col('#8a5236'); g.push().tr(0, 1.88, .04).rx(.0).box(1.56, .1, .3, {b: .02}); g.pop(); drift(g, -.8, .8, 1.92, .04, .18, .36, 8); g.pop();
      [[-11.05, -2.95, .9], [-4.72, -3.05, .8], [.45, -3.0, .85], [5.65, -3.05, .9], [9.55, -3.05, .8], [15.1, -3.0, 1.5], [-15.2, -3.0, 1.6]].forEach(([x, z, h], i) => { if (h < 1){ g.col(i % 2 ? '#7d6fae' : '#c0604a'); g.push().tr(x, Y - .02, z).cyl(.2, .27, .38, 10); g.pop(); } pine(g, x, h < 1 ? .32 : 0, z, h < 1 ? h * 1.35 : h * 1.7, i, 10); });
      // 牆腳、路邊的雪堆
      [[-11.4, -2.95, .6, .4, .32], [-6.6, -3.1, .5, .3, .22], [.2, -2.6, .55, .4, .3], [5.9, -3.05, .7, .4, .36], [9.5, -3.0, .6, .4, .3], [14.9, -2.9, 1.1, .7, .55], [-15.4, -2.9, 1.2, .7, .6], [20.5, -3.4, 1.8, 1.4, 1.3], [-20.8, -3.4, 1.9, 1.5, 1.4]].forEach(([x, z, a, b, h], i) => mound(g, x, z, a, b, h, i));
      // 前景：一層一層的矮雪、紙燈籠、矮籬笆，都在 0.8 以下；x -2.6～2.8 空著，讓鏡頭可以貼著地面拍
sheet(g, -26, 26, 4.1, 5.32, Y - .001, 1, S1, S1); sheet(g, -26, 26, 4.8, 6.75, Y - .14, 4, '#b7c7ee', '#c0cff2'); sheet(g, -26, 26, 6.2, 8.5, Y - .28, 7, '#a5b8e8', '#b0c1ed'); LN.forEach(([x, z], i) => { pool(g, x, z, .7, S1); lantern(g, x, z, 1 + .15 * hs(i), hs(i) * 1.5); mound(g, x + .3, z - .1, .3, .24, .13, i); });
      [[-13.6, .34], [-7.6, .36], [-5.7, .26], [6.6, .34], [9.0, .3], [14.4, .36]].forEach(([x, h], i) => mound(g, x, 5.75 + hs(i) * .3, 1.0 + hs(i + 3) * .5, .45, h, i, Y - .2, '#c9d7f5')); [[-12.9, 4.6], [-6.4, 4.95], [8.3, 4.95]].forEach(([x, z], i) => { for (let k = 0; k < 5; k++){ g.col(k % 2 ? '#8a6a5c' : '#a98468'); const a = (k - 2) * .24; g.push().tr(x + k * .06, Y - .02, z).rz(-a).cyl(.014, .008, .42 + .1 * hs(k + i), 4, false); g.pop(); g.col(k % 2 ? GOLD : '#f3e2bc'); g.push().tr(x + k * .06 + Math.sin(a) * .44, Y + Math.cos(a) * .44, z).sph(.045, 5, 3); g.pop(); } });
      const post = (x, z, h = .62) => { g.col('#a77450'); g.push().tr(x, Y - .06, z).rz((hs(x) - .5) * .12).ext([[-.09, 0], [.09, 0], [.09, h - .1], [0, h], [-.09, h - .1]], .09, {b: .015}); g.pop(); drift(g, x - .1, x + .1, Y + h - .1, z, .08, .13, x, 3); };
      [[-20.5, -16.2], [-9.2, -5.4], [5.6, 9.4], [16.4, 20.6]].forEach(([a, b], k) => { const n = Math.round((b - a) / .5); for (let i = 0; i <= n; i++) post(a + i * .5, 4.72 + .04 * Math.sin(i), .56 + .08 * hs(i + k)); g.col('#8f6044'); [.2, .4].forEach(y => bx(g, (a + b) / 2, y, 4.70, b - a + .2, .07, .05, .01)); });
      // 街頭街尾的樹
      [[-21.5, -3.4, 4.6], [-23.6, -5.6, 6.2], [-24.6, 7.0, 5.4], [-22.6, 9.8, 4.2], [-27.5, 9.4, 6.6], [-31, -6, 7], [21.6, -3.6, 4.8], [23.8, -6, 6.4], [25.2, 6.4, 5.2], [22.8, 9.6, 4.2], [28, 9.2, 6.6], [32, -7, 7.4]].forEach(([x, z, h], i) => pine(g, x, -.02, z, h, i + 20, 8));
    }, EYE);
    N.push(node(main));
    // 後面：第二排屋頂、對面那一排、遠山。跨街的三條掛旗也在這裡（都不用影子）
    N.push(node(make(G, g => {
      [[[-10.6, 6.5, F0 + .1], [5.5, 8.2, 21.4], 1.9, 42], [[.4, 6.2, F0 + .2], [-15.5, 8.0, 21.4], 1.8, 42], [[9.4, 6.3, F0 + .3], [24, 8.2, 21.4], 1.9, 40]].forEach(([a, b, s, n], i) => flags(g, a, b, s, n, {st: 5, o: 2 + i % 2, e: .07, b: 0}));
      [[-19, -13, 5, 4.6], [-12.4, -14, 4.6, 5.6], [-5.2, -13.4, 4.8, 5.0], [.6, -14.4, 5.2, 6.0], [6.6, -13.6, 4.4, 5.4], [10.4, -13, 4.2, 5.0], [15.6, -13.4, 5.2, 4.8], [21.5, -14, 5, 5], [-25, -15, 5, 5]].forEach(([x, z, w, h], i) => mini(g, x, 0, z, w, h, (hs(i) - .5) * .2, i + 40)); [[-15.6, -10.6, 5.4], [-10.9, -11, 6.4], [5.8, -10.8, 6.2], [15.3, -10.4, 5.4], [20.6, -9.6, 6], [-20.5, -9.8, 6]].forEach(([x, z, h], i) => pine(g, x, 0, z, h, i + 3, 8, '#2f5f68', '#376c72'));
      for (let i = 0; i < 9; i++){ const x = -30 + i * 7.4; mini(g, x, .2, 22.5 + hs(i) * 2, 5 + hs(i + 2), 3.6 + hs(i + 4) * 1.6, PI, i + 60); pine(g, x + 3.7, .2, 21.2 + hs(i + 8) * 2, 3.6 + hs(i + 1) * 2, i + 5, 8); }
      ridge(g, 46, -PI, PI, 64, -2, peaks(1, 5.4, 9.6), '#44539a', '#5566b0', null, .7); ridge(g, 62, -PI, PI, 80, -2, peaks(4, 9, 17, 1.2), '#3f4c92', '#4e5da6', {y: 12, c: '#b4c4ee'}, .9); ridge(g, 84, -PI, PI, 80, -2, peaks(2, 13, 27, .9), '#38458a', '#46549c', {y: 18, c: '#a4b5e6'}, 1);
      for (let i = 0; i < 30; i++){ const a = hs(i) * PI * 2, R = 38 + hs(i + 4) * 6; bush(g, Math.sin(a) * R, .2, -Math.cos(a) * R, 3.4 + hs(i + 7) * 2.6, i); }
      cloud(g, -26, 25, -58, 5.2); cloud(g, 22, 31, -66, 4.4); cloud(g, -52, 27, -10, 5);
    }, EYE), {cast: false}));
    const wn = T.w.node(G, .55), sg = T.s.node(G, .10); N.push(wn, sg);
    N.push(moon(G, [17, 57, -88], 4.6));
    const lg = lampGlass(G); lamps.forEach(l => { l.n = node(lg, {cast: false}); l.n.M = M4.trs(l.p); N.push(l.n); });
    // 順著房子的兩條掛旗，輕輕晃
    const along = node(G.build(g => { flags(g, [-5.1, 5.9, F0 + .5], [2.5, 5.7, F0 + .75], .62, 14, {st: 4}); flags(g, [5.6, 5.6, F0 + .75], [14.8, 4.6, F0 + .6], .7, 17, {st: 4, o: 1}); })); N.push(along);
    // 櫥窗裡的紙相機：跟片子裡用的那一台同一個樣子
    const cam = node(G.build(g => { const W = 1.0, H = .62, D = .36; g.col(CREAM); g.push().tr(0, .05, 0).ext(Geo.rr(W, .1, .04, 2), D + .02, {b: .015, nob: 1}); g.pop(); g.col(TEAL); g.push().tr(0, H * .46, 0).ext(Geo.rr(W + .02, H * .62, .07, 3), D + .02, {b: .02, nob: 1}); g.pop(); g.col(CREAM); g.push().tr(0, H * .89, 0).ext(Geo.rr(W, H * .24, .05, 2), D, {b: .02, nob: 1}); g.pop(); g.push().tr(-.02, H * 1.1, 0).ext([[-.19, -.07], [.19, -.07], [.12, .1], [-.12, .1]], D * .86, {b: .02}); g.pop(); g.push().tr(0, H * .5, D / 2).rx(PI / 2); g.col('#efe6d2'); g.cyl(.26, .26, .07, 20); g.col(INK); g.cyl(.225, .225, .16, 20); g.col(GOLD); g.push().tr(0, .145, 0).cyl(.23, .23, .034, 20); g.pop(); g.col('#4a3f52'); g.cyl(.18, .18, .25, 18); g.col('#26304f'); g.push().tr(0, .254, 0).disc(.145, 20, 0, 1); g.pop(); g.col('#8fa9e0', .2); g.push().tr(-.045, .258, -.04).disc(.05, 12, 0, 1); g.pop(); g.pop(); g.col('#fff3cf', .3); g.push().tr(-.34, H * .87, D / 2 + .01).rbox(.19, .11, .03, .02, {b: .006}); g.pop(); g.col('#e2574a'); g.push().tr(.33, H * 1.0, 0).cyl(.085, .08, .09, 18); g.pop(); g.col('#efe0bd'); g.push().tr(-.33, H * 1.0, 0).cyl(.13, .13, .07, 18); g.pop(); g.col(GOLD); g.push().tr(.36, H * .5, D / 2 + .03).star(.1, .045, .03); g.pop(); })); cam.M = M4.trs([-9.05, 1.07, F0 + .46], .16, 0, 0, 1.12); N.push(cam);
    const X = {nodes: N, lamps, snow: 1, steam: 1, sway: 1, shopCam: cam, LR: 9.5, LC: [1.2, .75, .37], LO: 1.3, windows: wn,
      env: {key: [-.42, .78, .62], keyC: [.36, .43, .74], a0: [.14, .165, .34], a1: [.10, .095, .17], shC: [0, 2, 0], shR: 19, em: 2.4, fogC: lin(hex('#4b529c')), fogP: [22, .011, .012, .7], sky: {c0: lin(hex('#0f1236')), c1: lin(hex('#363a7e')), c2: lin(hex('#4a4684')), aur: 0}},
      marks: {shopDoor: [-6.08, Y, -1.9], stall: [-1.5, Y, -.55], end: [13, Y, 1], shopWin: [-9.05, 1.5, F0 + .5], pot: soup, stage: {x: [-13, 13], z: [-.6, 2.8]}},
      tick(f){ const S = f.G.sprites, at = f.cam.at, t = f.t; f.S.env.pl = pick(X, at, EX); lampTick(X, f); starTick(f, 120);
        const pv = Math.sin(t * .9) * .035 * X.sway; along.M = M4.trs([0, 0, 0]); { const m = M4.trs([0, 5.8, F0 + .6], 0, pv); along.M = M4.mul(m, M4.trs([0, -5.8, -F0 - .6])); }
        const q = [soup[0], soup[1] + .05, soup[2]]; if (X.steam > .01) smokeTick(f, q, 3, {n: 20, h: 2.0, v: .17, s: .15, a: .62 * X.steam, c: [1, .98, .95], dx: .3, dz: 1.35, st: 1}); smoke.forEach((p, i) => smokeTick(f, p, i * 7, {n: 6, h: 3.2, a: .22, s: .3}));
        S.add(17 * .98, 57 * .98, -88 * .98, 15, [.95, .85, .62], .22, 0, 1); LN.forEach(([x, z], i) => { const k = .9 + .1 * Math.sin(t * 5 + i * 2) * Math.sin(t * 3.3 + i); S.add(x, .32, z + .1, .85, WARM, .30 * k, 0, 1); }); GL.forEach(([x, y, z, s, a]) => S.add(x, y, z, s, WARM, a, 0, 1)); snowTick(f, X.snow); }};
    const EX = [{p: [-9.05, 1.7, -1.3], r: 5, c: [1.0, .60, .27], v: 1}, {p: [-1.5, 1.7, -.9], r: 4.6, c: [1.0, .57, .25], v: 1}, {p: [2.2, 1.6, -1.6], r: 4.6, c: [.8, .48, .22], v: 1}], GL = [[-9.05, 1.9, -2.7, 2.6, .16], [-1.5, 2.2, -1.9, 2.2, .18], [-2.62, 2.06, -2.0, .5, .45], [-.38, 2.06, -2.0, .5, .45], [2.15, 1.8, -3.1, 2.4, .13]];
    return X;
  }

  /* ================= 街尾的山坡頂 =================
     X.loose：第 4 顆星星（中心在自己的原點），一開始掛在 marks.hook，之後 M 由導演給。
     X.fw：導演每一格放進來的煙火 [{p: [x, y, z], c: [r, g, b], k: 亮度 0～1.5}…]，tick 會把倒影畫在湖上、把雪地和娃娃的背照亮，畫完就清空。 */
  function lookout(G){
    const T = cards(), lamps = [], N = [], LK = {y: -6, x0: -31, x1: 35, z0: -132, z1: -43, cx: 2, cz: -87.5}, dr = 6.4;
    const inLake = (x, z, k = 1) => Math.hypot((x - LK.cx) / 33, (z - LK.cz) / 44.5) / (1 + .05 * Math.sin(Math.atan2(x - LK.cx, z - LK.cz) * 5 + 1) + .03 * Math.sin(Math.atan2(x - LK.cx, z - LK.cz) * 9)) < k;
    const edge = x => -3.62 - .03 * Math.max(0, Math.abs(x) - 5) ** 2;
    const HL = (x, z) => { const ax = Math.abs(x), q = edge(x) - z; if (q <= 0){ const m = Math.max(sst(7.6, 12, ax), sst(6.6, 11, z) * sst(1.6, 4.5, Math.abs(x - 1))), rim = sst(1.75, 2.6, ax) * sst(-1.1, -.35, -q) * 0; return Y - .004 + m * (.35 + .35 * wv(x * .35 + z * .3, 2)) + sst(12, 40, ax) * 3 + rim; } const v = Y - .004 - dr * sst(0, 19, q) - .5 * sst(16, 40, q) * 0; let y = v + sst(14, 26, q) * (.5 + .5 * wv(x * .16 + z * .1, 3)) * .9 + sst(40, 110, ax) * 9 + sst(-136, -178, z) * 7; if (q < 14) y += sst(9, 30, ax) * 1.2 * sst(14, 0, q); if (inLake(x, z, 1.12)) y = Math.min(y, mix(LK.y - .5, LK.y + .35, sst(1.0, 1.12, Math.hypot((x - LK.cx) / 33, (z - LK.cz) / 44.5)))); return y; };
    const LN = [[-1.22, 4.55], [1.3, 4.35], [-2.05, -2.95], [2.1, -2.95], [-5.6, -2.8], [6.0, -2.8], [-6.6, 3.2], [6.8, 3.6]];   // 紙燈籠；前兩個在畫面下面兩角（X.lantern，可以收掉）
    const A = [-3.6, -2.7], B = [3.8, -2.7], LH = 3.95, TOP = 5.0;
    const EYE = [-13, 13, -5.5, 11, -28, 15]; N.push(node(make(G, g => {
      ground(g, steps([[-170, -46, 6], [-46, -14, 8], [-14, 14, 32], [14, 46, 8], [46, 170, 6]]), steps([[-182, -40, 17], [-40, -20, 6], [-20, -4, 14], [-4, 8, 18], [8, 20, 5], [20, 70, 4]]), HL, (x, z, y) => { const p = Math.exp(-(((x - .05) / 1.7) ** 2)) * sst(9, 4, z) * (z > -3.6 ? .5 : .25), dn = sst(-6, -26, z), q = Math.min(1, LN.reduce((a, [u, v]) => a + .8 * Math.exp(-((x - u) ** 2 + (z - v) ** 2) / .9), 0) + .5 * Math.exp(-(((x + 3.4) / 2.2) ** 2) - ((z + 1.6) / 2.2) ** 2) + .5 * Math.exp(-(((x - 3.6) / 2.2) ** 2) - ((z + 1.6) / 2.2) ** 2)) * (z > -4 ? 1 : 0); const c = mixHex(mixHex('#e6edfc', '#bccbee', .35 + .35 * wv(x * .5 + z * .4, 1)), '#8fa4da', Math.max(p, .92 * sst(.5, 6.5, z))); g.col(mixHex(mixHex(c, '#7388c8', dn * .85), LIT, q * .7), q * .10); });
      // 雪橇滑下去的兩道溝、腳印
      [-.62, .62].forEach(k => { for (let i = 0; i < 36; i++){ const z0 = -1.2 - i * .6, z1 = z0 - .6, w = .055, u = .02, q = z => k + .12 * Math.sin(z * .3); g.col('#93a9da'); g.quad([q(z0) - w, HL(q(z0), z0) + u, z0], [q(z0) + w, HL(q(z0), z0) + u, z0], [q(z1) + w, HL(q(z1), z1) + u, z1], [q(z1) - w, HL(q(z1), z1) + u, z1]); } });
      // 大家走過來的腳印：大的、小的，最後都到欄杆前面。蛋黃哥是用滾的，滾出一條淺淺的溝
      trail(g, [[.5, 11], [-.2, 7.5], [-1.1, 4], [-.9, -.9]], .15, .56, .22); trail(g, [[1.9, 11], [1.5, 7], [1.95, 3.6], [1.3, -.6]], .19, .7, .32); trail(g, [[-.9, 11], [-1.5, 7], [-2.7, 3.4], [-2.9, -.2]], .13, .44, .18); trail(g, [[-.2, 9.4], [-.3, 6], [-.75, 3.2], [-.8, .7]], .045, .22, .06); trail(g, [[.3, 9], [.6, 6], [.5, 3], [.75, .7]], .055, .26, .06);
      trail(g, [[1.0, 11], [1.35, 7.2], [1.2, 4], [1.6, .6]], .17, .3, 0, '#a5b8e6');
      // 欄杆：矮矮的，中間缺一段
      const fence = (a, b, s) => { const n = Math.round((b - a) / .95); for (let i = 0; i <= n; i++){ const x = a + (b - a) * i / n, y = HL(x, -3.3), h = .84 + .06 * hs(i + s); g.col(i % 2 ? '#a3714e' : '#94643f'); g.push().tr(x, y - .1, -3.3).rz((hs(i + s) - .5) * .09).box(.17, h * 2, .17, {b: .02}); g.pop(); g.col(SNOW); g.push().tr(x, y - .1 + h, -3.3).sc(1, .62, 1).sph(.155, 10, 6); g.pop(); } [.34, .64].forEach((y, j) => { g.col(j ? '#b07d57' : '#9b6b48'); g.push().tr((a + b) / 2, Y + y, -3.24 + j * .012).rz((hs(s + j) - .5) * .012).box(b - a + .24, .11, .07, {b: .015}); g.pop(); drift(g, a - .1, b + .1, Y + y + .05, -3.24, j ? .10 : .055, .13, s + j, Math.round((b - a) / .24)); }); };
      fence(-8, -1.6, 1); fence(1.6, 8, 5); [[-1.6, .3], [1.62, .26], [-5, .2], [6, .24]].forEach(([x, h], i) => mound(g, x, -3.35, .5, .34, h, i));
      LN.slice(2).forEach(([x, z], i) => lantern(g, x, z, 1, i * .7));
      // 兩支路燈、掛旗
      [A, B].forEach(([x, z], i) => { lamps.push({p: lampPost(g, x, z, LH, {top: TOP - LH - .72}), v: 1}); });
      const a = [A[0], TOP - .02, A[1]], b = [B[0], TOP + .06, B[1]], sag = .66, p = rope(a, b, sag); flags(g, a, b, sag, 22, {s: .62, skip: t => Array.from({length: 7}, (_, i) => (i + .5) / 7).some(q => Math.abs(q - t) < .028)});
      for (let i = 0; i < 7; i++){ const q = p((i + .5) / 7), x = q[0]; g.col('#efe4cc'); g.push().tr(x, q[1] - .1, q[2] + .03).box(.016, .2, .016, {b: 0}); g.pop(); if (i === 3){ g.push().tr(x, q[1] - .235, q[2] + .03).rx(PI / 2); g.tube(Array.from({length: 11}, (_, j) => [Math.sin(j / 10 * PI * 2) * .045, 0, Math.cos(j / 10 * PI * 2) * .045]), .01, 4); g.pop(); continue; } g.col(GOLD, .12); g.push().tr(x, q[1] - .2 - .42 * .9, q[2] + .03).rz((i % 2 ? 1 : -1) * .09).star(.40, .175, .11); g.pop(); }
      // 外側兩條短的，拉到旁邊的樹上：橫的畫面左右才不會空空的
      [[a, [-10.4, 5.6, -1.6]], [b, [10.6, 5.7, -1.4]]].forEach(([q, e], i) => flags(g, q, e, .7, 13, {s: .62, st: 4, o: 1 + i}));
      // 平台旁邊、後面的樹和雪堆
      [[-10.6, -1.8, 7.4], [-12.4, 1.6, 4.6], [-14.2, -1, 8.6], [-15.0, 5.2, 6.4], [-14.8, -4.2, 6.2], [-13.2, 8.6, 5.4], [-18.6, 1, 8.4], [10.8, -1.6, 7.6], [12.6, 1.4, 4.2], [14.4, -1, 8.2], [15.2, 5.4, 6.8], [15, -4.4, 6], [13.4, 9, 5.6], [19, 1.4, 8.8], [-13.4, 11.5, 7.6], [13.6, 12, 7.4], [-8.4, 15.6, 6.6], [-3.6, 17.4, 5.2], [8.2, 16.4, 6.8], [4.2, 17.6, 5.6], [-17, 17, 9], [18, 18, 9]].forEach(([x, z, h], i) => pine(g, x, HL(x, z) - .1, z, h, i, i < 13 ? 18 : 14));
      [[-8.7, -.6, 1.2, .9, .6], [-8.6, 4, 1.4, 1.1, .7], [8.9, .2, 1.3, .9, .62], [8.8, 5, 1.4, 1.2, .72], [-7.4, 9.2, 1.6, 1.1, .7], [7.2, 9.8, 1.6, 1.1, .8], [-5.2, 14.4, 2.0, 1.2, .9], [5.8, 14.2, 2.0, 1.2, .9]].forEach(([x, z, w, d, h], i) => mound(g, x, z, w, d, h, i, HL(x, z) - .1));
      // 街尾的房子，正面朝山谷
      house(g, T, {at: [-6.6, .2, 21], ry: PI, w: 5.6, h: 4.4, rise: 3.2, c: '#c9857a', rc: '#5d5a94', k: 'gable', s: 3, sd: 'board', dr: [-1.4, 1.3, 2.6, '#2f7f8c'], ws: [[1.1, 1.8, 1.4, 1.35, 'cur', {sh: '#5d5a94'}], [-1.2, 4.2, 1, 1.2, 'lamp', {}], [1.2, 4.2, 1, 1.2, 'cat', {}], [0, 6.1, .8, .8, 'round', {n: 0, m: 0}]], ch: [1.6, 5.6, -2.2, 1.9]});
      house(g, T, {at: [.4, .2, 22.4], ry: PI, w: 5.8, h: 5.2, rise: 2.5, c: '#d8b77c', rc: '#8c4f56', k: 'side', s: 4, sd: 'dots', dr: [1.6, 1.3, 2.6, '#b8483a'], ws: [[-1.1, 1.8, 1.7, 1.4, 'plant', {n: 2}], [-1.7, 4.1, 1, 1.2, 'cake', {}], [0, 4.1, 1, 1.2, 'cur', {}], [1.7, 4.1, 1, 1.2, 'book', {}]], ch: [-1.6, 6.6, -1.8, 1.8]});
      house(g, T, {at: [7.6, .2, 21], ry: PI, w: 5.2, h: 3.9, rise: 3.3, c: '#7fa3a8', rc: '#a3524c', k: 'gable', s: 5, sd: 'board', dr: [1.3, 1.3, 2.6, '#e0a63c'], ws: [[-1.1, 1.8, 1.4, 1.35, 'star', {sh: '#a3524c'}], [0, 4.7, 1.1, 1.2, 'cur', {}]], ch: [-1.5, 5, -2.2, 1.9]});
      house(g, T, {at: [-15, .4, 20], ry: PI - .3, w: 5, h: 5, rise: 2.4, c: '#8b86b8', rc: '#8c4f56', k: 'side', s: 6, sd: 'board', dr: [1.3, 1.3, 2.6, '#3b8791'], ws: [[-1, 1.8, 1.4, 1.35, 'lamp', {}], [-1.1, 4, 1, 1.2, 'cur', {}], [1.1, 4, 1, 1.2, 'dark', {}]]}); house(g, T, {at: [15.6, .4, 20], ry: PI + .3, w: 5, h: 4.4, rise: 3, c: '#c7a27c', rc: '#6b4f7c', k: 'gable', s: 7, sd: 'board', dr: [1.3, 1.3, 2.6, '#6b4f8c'], ws: [[-1, 1.8, 1.4, 1.35, 'cur', {}], [0, 4.6, 1, 1.2, 'plant', {}]]});
    }, EYE)));
    // 山谷：小鎮、樹、一層一層的山
    const town = [], pt = (x, z) => HL(x, z);
    N.push(node(make(G, g => {
      let s = 100; const put = (x, z, w, h, a) => { if (inLake(x, z, 1.1)) return; const y = pt(x, z) - .1; mini(g, x, y, z, w, h, a, ++s, {sn: '#a9bbea'}); if (s % 2) town.push([x, y + h * .55, z + w * .6, w]); };
      for (let i = 0; i < 26; i++) put(-47 + i * 3.9 + (hs(i) - .5) * 1.4, -137 - hs(i + 5) * 4, 4.0 + hs(i + 2) * 1.6, 3.4 + hs(i + 8) * 2.2, (hs(i + 1) - .5) * .4); for (let i = 0; i < 24; i++) put(-50 + i * 4.4, -147 - hs(i + 25) * 4, 4.4 + hs(i + 22) * 1.6, 4.4 + hs(i + 28) * 2.4, (hs(i + 21) - .5) * .4); for (let i = 0; i < 20; i++) put(-46 + i * 5, -158, 4.8, 5.4 + hs(i + 35) * 2, 0);
      for (let i = 0; i < 34; i++){ const k = i % 2 ? 1 : -1, z = -40 - hs(i + 41) * 92; put(LK.cx + k * (33 * Math.sqrt(Math.max(0, 1 - ((z - LK.cz) / 44.5) ** 2)) * 1.16 + 3 + hs(i + 44) * 13), z, 3.2 + hs(i + 47), 2.6 + hs(i + 48) * 1.6, -k * (.3 + hs(i + 49) * .5)); } for (let i = 0; i < 16; i++) put((i % 2 ? 1 : -1) * (7 + hs(i + 61) * 26), -27 - hs(i + 62) * 11, 2.8 + hs(i + 63) * .8, 2.2 + hs(i + 64) * 1.2, (hs(i + 65) - .5) * .8);
      // 鐘樓：山谷裡最高的一棟，鐘面亮著
      { const x = -15, z = -138, y = pt(x, z) - .2; g.push().tr(x, y, z).ry(.1); g.col('#8f86ad'); g.push().tr(0, 5.5, 0).box(3.6, 11, 3.6, {b: .1}); g.pop(); g.col('#b9aecb'); [3.4, 7.2, 11].forEach(q => { g.push().tr(0, q, 0).box(4.1, .5, 4.1, {b: .08}); g.pop(); }); g.col('#5d5a94'); g.push().tr(0, 11.2, 0).ry(PI / 4).lathe([[3.2, 0], [1.2, 3.2], [.001, 6.4]], 4, {flat: 1}); g.pop(); g.col(SNOW); g.push().tr(0, 13.2, 0).ry(PI / 4).lathe([[2.1, 0], [.95, 1.7], [.001, 4.7]], 4, {flat: 1}); g.pop(); g.col(GOLD, .5); g.push().tr(0, 18.4, 0).star(.9, .4, .3); g.pop(); T.w.q(g, 0, 9.1, 1.95, 2.9, 2.9, 'clock'); g.col('#ffc765', .8); [2, 5.2].forEach(q => g.quad([-.5, q, 1.86], [.5, q, 1.86], [.5, q + 1.3, 1.86], [-.5, q + 1.3, 1.86])); g.pop(); town.push([x, y + 9, z + 3, 6]); }
      for (let i = 0; i < 150; i++){ const x = (hs(i + 71) - .5) * 190, z = -24 - hs(i + 72) * 140; if (inLake(x, z, 1.16) || Math.abs(x) < 6 && z > -40) continue; bush(g, x, pt(x, z) - .1, z, 2.2 + hs(i + 73) * 2.4 + (z < -120 ? 1.6 : 0), i); }
      ridge(g, 188, -1.75, 1.75, 90, -12, a => 5 + 7 * (.5 + .5 * Math.sin(a * 9 + 1)) * (.7 + .3 * Math.sin(a * 23)) + 9 * sst(.12, .5, Math.abs(a)), '#3d4c94', '#5668b2', {y: 9, c: '#bccbf0'}, 2.4); ridge(g, 222, -1.75, 1.75, 120, -12, a => peaks(3, 11, 31, 1.7)(a) + 10 * sst(.15, .6, Math.abs(a)), '#42519a', '#5b6cb8', {y: 19, c: '#c0cff4'}, 2.8); ridge(g, 268, -1.75, 1.75, 120, -12, a => peaks(6.2, 20, 47, 1.35)(a) + 12 * sst(.2, .7, Math.abs(a)), '#3e4b94', '#5463ae', {y: 30, c: '#b2c2ee'}, 3);
      ridge(g, 74, 1.9, PI * 2 - 1.9, 60, -2, peaks(2, 9, 17), '#333f7c', '#3e4c8c', {y: 12, c: '#a9b9e4'}, 1); for (let i = 0; i < 40; i++){ const a = 1.9 + hs(i + 81) * (PI * 2 - 3.8), R = 42 + hs(i + 82) * 20; bush(g, Math.sin(a) * R, HL(Math.sin(a) * R, -Math.cos(a) * R) - .2, -Math.cos(a) * R, 5 + hs(i + 83) * 4, i); }
    }, EYE), {cast: false}));
    const lnt = node(G.build(g => LN.slice(0, 2).forEach(([x, z], i) => lantern(g, x, z, .82, .5 + i * .5)))); N.push(lnt);
    // 湖：一片冰，上面一條一條橫的紙片當反光（月光的、對岸窗戶的）
    const lake = node(G.build(g => {
      const n = 64, out = k => Array.from({length: n}, (_, i) => { const a = i / n * PI * 2, w = 1 + .05 * Math.sin(a * 5 + 1) + .03 * Math.sin(a * 9); return [LK.cx + Math.sin(a) * 33 * w * k, LK.cz + Math.cos(a) * 44.5 * w * k]; }), fan = (k, y, c, c2) => { const o = out(k), i0 = g.P.length / 3; g.col(c2 || c); g.v(LK.cx, y, LK.cz, 0, 1, 0); o.forEach(([x, z]) => { g.col(mixHex(c, c2 || c, .5 + .5 * Math.sin(z * .05))); g.v(x, y, z, 0, 1, 0); }); for (let i = 0; i < n; i++) g.I.push(i0, i0 + 1 + i, i0 + 1 + (i + 1) % n); };
      fan(1.05, LK.y - .12, '#dfe9fb'); fan(1, LK.y, '#6f8fce', '#7fa3da'); fan(.93, LK.y + .05, '#5f80c4', '#6b90d2'); fan(.80, LK.y + .10, '#5273ba', '#5f86cc');
      const lens = (x, z, w, d, c, e, y = .16) => { const i0 = g.P.length / 3; g.col(c, e); g.v(x - w, LK.y + y, z, 0, 1, 0); for (let i = 1; i < 6; i++){ const t = i / 6, q = Math.sin(t * PI) * d; g.v(x - w + t * w * 2, LK.y + y, z + q, 0, 1, 0); g.v(x - w + t * w * 2, LK.y + y, z - q, 0, 1, 0); } g.v(x + w, LK.y + y, z, 0, 1, 0); g.I.push(i0, i0 + 1, i0 + 2); for (let i = 0; i < 4; i++){ const a = i0 + 1 + i * 2; g.I.push(a, a + 2, a + 3, a, a + 3, a + 1); } g.I.push(i0 + 9, i0 + 11, i0 + 10); };
      for (let i = 0; i < 46; i++){ const x = LK.cx + (hs(i + 91) - .5) * 58, z = LK.cz + (hs(i + 92) - .5) * 82; if (inLake(x, z, .8)) lens(x, z, 2 + hs(i + 93) * 4, .22 + hs(i + 94) * .3, i % 3 ? '#8fb2ea' : '#c4d8f8', 0, .15); }
      for (let i = 0; i < 22; i++){ const z = -128 + i * 3.7, x = -26 * (z - 9) / -141 * .98 + 0; if (inLake(x, z, .93)) lens(x + (hs(i) - .5) * 1.6, z, (1.2 + hs(i + 3) * 1.6) * (.7 + .5 * Math.sin(i / 21 * PI)), .42, '#ffe9b8', .22, .19); }
      for (let i = 0; i < 26; i++){ const x = -26 + i * 2.2 + hs(i + 96); for (let k = 0; k < 4; k++){ const z = -129 + k * 3.4 + hs(i * 3 + k) * 1.4; if (inLake(x, z, .97)) lens(x + (hs(i + k * 7) - .5) * .7, z, .95 - k * .16, .34, k % 2 ? '#ffb45e' : '#ffca7a', .34 - k * .07, .2); } }
    }), {cast: false}); N.push(lake);
    const wn = T.w.node(G, .55); N.push(wn); const MP = [-47, 73, -222], MN = moon(G, MP, 9.4), MT = MN.tint.slice(); N.push(MN);
    const lg = lampGlass(G); lamps.forEach(l => { l.n = node(lg, {cast: false}); l.n.M = M4.trs(l.p); N.push(l.n); });
    const pp = rope([A[0], TOP - .02, A[1]], [B[0], TOP + .06, B[1]], .66)(.5), hook = [pp[0], pp[1] - .2 - .42 * .9, pp[2] + .03], loose = node(G.build(g => { g.col(GOLD, .16); g.star(.42, .185, .12); })); loose.M = M4.trs(hook); N.push(loose);
    const X = {nodes: N, lamps, snow: .7, fw: [], loose, lake, lantern: lnt, windows: wn, LR: 9, LC: [1.5, .93, .45], LO: .9,
      env: {key: [-.46, .74, .34], keyC: [.36, .43, .76], a0: [.15, .175, .36], a1: [.11, .11, .21], shC: [0, 1, 1], shR: 15, em: 2.4, fogC: lin(hex('#36407c')), fogP: [70, .0040, .010, .62], sky: {c0: lin(hex('#0a0c2a')), c1: lin(hex('#3c4189')), c2: lin(hex('#4c4a8c')), aur: 0}},
      marks: {hook, gapEdge: [0, Y, -3.3], lake: {y: LK.y + .22, x0: -29, x1: 33, z0: -130, z1: -45}, sky: {x: [-17, 17], y: [17, 43], z: -78}, stage: {x: [-7.4, 7.4], z: [-2.7, 6]}, slope: HL},
      tick(f){ const S = f.G.sprites, t = f.t, L = X.fw, e = f.cam.eye; lampTick(X, f); const pl = pick(X, f.cam.at); starTick(f, 150, .95);
        { const k = X.moon === undefined ? 1 : X.moon; MN.vis = k > .02; MN.tint = [MT[0] * k, MT[1] * k, MT[2] * k, MT[3]]; S.add(MP[0] * .97, MP[1] * .97, MP[2] * .97, 32, [.95, .85, .62], .22 * k, 0, 1); } LN.forEach(([x, z], i) => { if (i < 2 && lnt.vis === false) return; S.add(x, .32, z, .85, WARM, .28 + .03 * Math.sin(t * 5 + i * 2), 0, 1); }); town.forEach(([x, y, z, w], i) => { S.add(x, y, z, w * .95, WARM, .26 + .07 * Math.sin(t * .8 + i * 2.3), 0, 1); S.add(x, y, z + .2, w * .24, [1, .86, .56], .75, 0, 1); });
        // 煙火的倒影：從那一朵的正下方往鏡頭拉一串橫的光片，愈近愈散
        let R = 0, C = [0, 0, 0]; L.forEach(q => { const k = q.k === undefined ? 1 : q.k; if (k <= .01) return; const m = [q.p[0], 2 * LK.y - q.p[1], q.p[2]]; R += k; C = C.map((v, i) => v + q.c[i] * k); for (let i = 0; i < 13; i++){ const z = -126 + i * 6.4, u = (e[2] - z) / (e[2] - m[2]), x = e[0] + (m[0] - e[0]) * u; if (!inLake(x, z, .93)) continue; S.add(x + Math.sin(t * 2.2 + i * 1.9) * .8, LK.y + .5, z, 4.2 + 1.8 * hs(i) + i * .1, q.c, 1.0 * k * (.55 + .45 * Math.sin(t * 3 + i * 2.7) ** 2), 0, 1, 0, .34 + .05 * i); } });
        lake.tint = [1 + C[0] * .25, 1 + C[1] * .25, 1 + C[2] * .25, Math.min(.35, R * .07)];
        if (R > .01){ const n = Math.max(1, Math.hypot(...C) / 1.7); pl.push([L[0].p[0] * .25, 8.5, -8, 21, C.map(v => v / n * 1.15)], [0, 5.5, 8.5, 13, C.map(v => v / n * .22)]); } f.S.env.pl = pl.slice(0, 6); X.fw = []; snowTick(f, X.snow, 26, 220); }};
    return X;
  }
  return {street, lookout};
})();
