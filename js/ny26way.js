/* ================= 跨年短片的外景：路上（1203-167，2026-12-26） =================
   滑雪橇的山坡（ride）、木雪橇（sled）、小窩門口和回山坡的小路（home）。全部用 js/x25gl.js 的 X3.Geo 剪出來，沒有模型檔；劇情和鏡頭在 js/ny26.js。
   - 單位跟客廳一樣：薯餅從正面看寬 1.87。能走的地方一律 y＝.07。
   - ride 是跑步機：雪橇停在原點，一段一段的山坡往 -z 退，退過山脊就從前面的坡下再出來。每一段用「斜推」的矩陣貼著彎的地面，樹和路燈還是直的。
   - 每一組回傳 {nodes, env, lamps, marks, tick, snow, far}。far：鏡頭要看到多遠（遠山、月亮、星星），S.cam.far 至少要這麼大。 */
const NY26Way = (() => {
  'use strict';
  if (typeof X3 === 'undefined' || typeof X3Set === 'undefined') return null;
  const {Geo, M4, V, lin, hex, mixHex} = X3, {node, rng} = X3Set, PI = Math.PI, Y = .07;
  const SNOW = '#f1f5fe', SHADE = '#cfdbf3', DEEP = '#b4c4e6', GOLD = '#f0bd4a', CREAM = '#fbf6ea', INK = '#2f2a44', WOOD = '#b77f52', WARM = [1, .74, .38];
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t, sm = t => (t = clamp(t), t * t * (3 - 2 * t)), hs = n => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };

  /* ---------- 小零件 ---------- */
  // 一片平的紙（只有正面，沒有厚度）：遠的、貼在地上的用這個，三角形少
  const leaf = (g, p, z = 0) => { const c = g.v(p.reduce((s, q) => s + q[0], 0) / p.length, p.reduce((s, q) => s + q[1], 0) / p.length, z, 0, 0, 1), i0 = g.P.length / 3, n = p.length; p.forEach(q => g.v(q[0], q[1], z, 0, 0, 1)); for (let i = 0; i < n; i++) g.I.push(c, i0 + i, i0 + (i + 1) % n); };
  // 松樹：一層一層的紙裙子，邊邊剪成波浪，雪蓋在上面。lo：遠的用，三角形少一半
  function pine(g, h, k = 0, lo = 0){
    const T = lo ? [[1, .12, .5], [.72, .4, .44], [.44, .66, .36]] : [[1, .11, .42], [.8, .3, .38], [.59, .49, .35], [.38, .68, .34]], n = lo ? 9 : 14, c0 = ['#3b7a72', '#467f86', '#35706a'][k % 3], w = lo ? 0 : .07;
    g.col('#6b4a40'); g.cyl(h * .045, h * .035, h * .2, lo ? 5 : 7, false);
    T.forEach(([r, y, hh], i) => { const R = h * .3 * r, y0 = h * y, H = h * hh, q = {w: (a, j, p) => { const s = j === 0 ? Math.cos(a * n / 2) : 0; return [p[0] * (1 + w * s), p[1] - s * h * .012 * (lo ? 0 : 1)]; }}; g.push().ry(i * .7 + k);
      g.col(i % 2 ? c0 : mixHex(c0, '#8fc4b8', .16)); g.lathe(lo ? [[R, y0], [.001, y0 + H * .96]] : [[R, y0], [R * .52, y0 + H * .42], [.001, y0 + H * .96]], n, q); if (!i){ g.col(mixHex(c0, '#141a3a', .5)); g.lathe([[.001, y0 + H * .12], [R * .97, y0 - h * .003]], n); }
      g.col(SNOW); g.lathe(lo ? [[R * .60, y0 + H * .39], [.001, y0 + H * 1.03]] : [[R * .66, y0 + H * .27], [R * .66, y0 + H * .37], [.001, y0 + H * 1.05]], n, {w: (a, j, p) => { const s = j < 2 ? Math.cos(a * n / 2 + 2) * .10 + Math.sin(a * 3 + i + k) * .10 : 0; return [p[0] * (1 + s), p[1] - s * H * .3]; }}); g.pop(); });
  }
  // 雪堆：壓扁的一球，底邊埋進地裡
  const mound = (g, x, y, z, rx, h, rz = rx, a = 0, c = SNOW, n = 10) => { g.col(c); g.push().tr(x, y, z).ry(a).sc(rx, h, rz); g.lathe([[1.02, -.12], [.93, .22], [.62, .72], [.001, 1]], n, {w: (t, j, p) => [p[0] * (1 + .07 * Math.sin(t * 3 + x + j * .6)), p[1]]}); g.pop(); };
  // 矮樹叢：三團，頭上頂著雪
  const bush = (g, x, y, z, s, k = 0) => { g.push().tr(x, y, z).ry(k).sc(s); [[0, 0, .5], [.52, .1, .4], [-.46, .12, .38]].forEach(([a, b, q], i) => { g.col(i % 2 ? '#4a7f86' : '#3f7678'); g.push().tr(a, q * .55, b).sc(1, .92, .95).sph(q, 9, 5); g.pop(); g.col(SNOW); g.push().tr(a, q * .84, b).ry(i); g.lathe([[q * .84, 0], [q * .74, q * .28], [.001, q * .7]], 12, {w: (t, j, p) => [p[0] * (1 + .08 * Math.sin(t * 3 + i)), p[1] - (j ? 0 : q * .16 * (1 + Math.sin(t * 5 + i)))]}); g.pop(); }); g.pop(); };
  // 枯草：幾根細細彎彎的紙條，越上面越細，頭往旁邊垂
  const grass = (g, x, y, z, s, r) => { for (let q = 0; q < 6; q++){ const d = (q - 2.5) * .11 + (r() - .5) * .1, h = s * (.3 + r() * .34), b = (r() - .5) * .16, x0 = x + d * .35; g.col(q % 2 ? '#d8bd8e' : '#b99c78'); g.tube([0, .4, .75, 1].map(t => [x0 + d * s * (t * .35 + t * t * t * .55), y - .05 + (h + .05) * (t - .08 * t * t * t), z + b * t * t]), t => s * .012 * (1 - t * .75), 3); } mound(g, x + .02, y - .05, z, .24 * s, .13 * s, .2 * s, 0, SNOW, 7); };
  // 掛旗：一條往下垂的線，米白三角旗，每隔幾面換成金色；star：線的中間掛紙星星
  function bunting(g, a, b, sag, n, o = {}){
    const P = t => { const p = V.mix(a, b, t); p[1] -= sag * 4 * t * (1 - t); return p; }, s = o.s || 1, ry = -Math.atan2(b[2] - a[2], b[0] - a[0]);
    g.col('#e9ddc4'); g.tube(Array.from({length: 13}, (_, i) => P(i / 12)), .02 * s, 3);
    for (let i = 0; i < n; i++){ const t = (i + .5) / n, p = P(t), q = P(t + .01), dx = Math.hypot(q[0] - p[0], q[2] - p[2]), sl = Math.atan2(q[1] - p[1], dx); g.push().tr(...p).ry(ry).rz(sl);
      if (o.star && i % o.star === (o.star >> 1)){ g.col(GOLD, .22); g.push().tr(0, -.3 * s, 0).star(.3 * s, .13 * s, .08 * s); g.pop(); } else { g.col(i % 3 === 1 ? '#eec466' : i % 3 ? CREAM : '#efe3cb'); g.ext([[-.23 * s, .01], [.23 * s, .01], [.02 * s, -.5 * s]], .025, {b: .006}); } g.pop(); }
  }
  // 路燈的桿子和燈罩的框（燈泡另外一塊）。燈泡中心離地 h
  function post(g, h, o = {}){
    const c = '#39365a', c2 = '#4d4a74'; g.col(c); g.lathe([[.3, 0], [.3, .14], [.2, .2], [.17, .5], [.1, .6]], 8, {flat: 1}); g.cyl(.075, .06, h - .42, 7, false); g.col(c2); g.push().tr(0, h * .52, 0).lathe([[.07, -.09], [.12, -.04], [.12, .04], [.07, .09]], 10); g.pop();
    g.push().tr(0, h - .42, 0); g.col(c); g.lathe([[.06, -.1], [.2, 0], [.23, .06], [.001, .061]], 6, {flat: 1}); for (let i = 0; i < 6; i++){ const a = i / 6 * PI * 2; g.tube([[Math.sin(a) * .2, .05, Math.cos(a) * .2], [Math.sin(a) * .29, .74, Math.cos(a) * .29]], .02, 4); }
    g.lathe([[.001, .73], [.38, .735], [.36, .8], [.12, 1.02], [.05, 1.06]], 6, {flat: 1}); g.col(SNOW); g.lathe([[.4, .78], [.37, .88], [.2, 1.03], [.001, 1.14]], 12, {w: (a, j, p) => [p[0] * (1 + .06 * Math.sin(a * 3)), p[1] - (j ? 0 : .05 * Math.sin(a * 4 + 1))]}); g.pop();
    if (o.foot !== 0) mound(g, .05, 0, .02, .55, .22, .5, 0, SNOW, 10);
  }
  // 燈泡：一塊會亮的紙燈罩
  const bulb = (g, e) => { g.col(e ? '#ffdf9c' : '#ffd98f', e || 0); g.lathe([[.17, -.35], [.25, .30]], 6, {flat: 1}); g.col(e ? '#fff3cf' : '#ffe9b8', e || 0); g.push().tr(0, .02, 0).sph(.13, 8, 6); g.pop(); };
  // 矮籬笆：一片一片尖頭的木片，上面有雪。沿著 +x 走
  function picket(g, len, h = .62, o = {}){
    const n = Math.round(len / .42), c = o.c || '#c7a27c'; g.col(mixHex(c, '#4a3a4a', .25)); [.3, .72].forEach(k => { g.push().tr(len / 2, h * k, -.045).box(len, .07, .04, {b: 0}); g.pop(); });
    for (let i = 0; i < n; i++){ const x = (i + .5) * len / n, q = h * (1 + .07 * Math.sin(i * 2.7 + len)), t = .04 * Math.sin(i * 1.9); g.push().tr(x, 0, 0).rz(t); g.col(i % 3 ? c : mixHex(c, '#fff1da', .2)); g.ext([[-.12, -.1], [.12, -.1], [.12, q - .11], [0, q], [-.12, q - .11]], .05, {b: 0}); g.col(SNOW); g.push().tr(0, q - .03, 0).ext([[-.15, -.12], [.15, -.12], [0, .07]], .1, {b: 0, nob: 1}); g.pop(); g.pop(); }
  }
  // 波浪邊的雪條：蓋在屋簷、窗台上，下緣一垂一垂的（面朝 +z）
  const drip = (g, w, h, d, n, s = 1) => { const p = [[-w / 2, h], [w / 2, h]], m = n * 4; for (let i = 0; i <= m; i++){ const t = i / m, a = t * n * PI * 2; p.push([w / 2 - w * t, -h * .28 - h * (.42 + .3 * Math.sin(Math.floor(t * n - 1e-6) * 2.3 + s)) * (.5 - .5 * Math.cos(a))]); } g.col(SNOW); g.ext(p, d, {b: Math.min(.04, d * .3)}); };
  // 窗戶：lit 亮的（有窗簾），不亮的是深藍玻璃，一道斜斜的月光
  function win(g, x, y, z, w, h, o = {}){
    g.push().tr(x, y, z); const fr = o.fr || '#7a4e3c'; if (o.lo){ g.col(fr); g.push().tr(0, 0, .04).box(w + .3, h + .3, .08, {b: 0}); g.pop(); g.col('#28345f'); g.push().tr(0, 0, .085); leaf(g, [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]]); g.pop(); g.col('#425490'); g.push().tr(0, 0, .095); leaf(g, [[-w * .5, h * .02], [-w * .5, -h * .24], [w * .22, h * .5], [-w * .04, h * .5]]); g.pop(); g.col(fr); g.push().tr(0, 0, .11).box(.08, h, .05, {b: 0}).box(w, .08, .05, {b: 0}); g.pop(); g.col(SNOW); g.push().tr(0, -h / 2 - .03, .18).box(w + .46, .16, .32, {b: 0}); g.pop(); g.pop(); return; }
    g.col(fr); g.push().tr(0, 0, .03).box(w + .26, h + .26, .06, {b: .015}); g.pop();
    if (o.lit){ g.col('#ffc468', .42); g.push().tr(0, 0, .065).box(w, h, .03, {b: 0}); g.pop(); g.col('#ffdf9a', .52); g.push().tr(0, -h * .1, .085).ext(Geo.ell(w * .3, h * .34, 22), .012, {b: 0, nob: 1}); g.pop();
      [-1, 1].forEach(k => { g.col('#e58a55', .22); g.push().tr(0, 0, .105); const p = Geo.curve([[k * w * .5, h * .5], [k * w * .06, h * .5], [k * w * .16, h * .1], [k * w * .33, -h * .16], [k * w * .36, -h * .5], [k * w * .5, -h * .5]], 4); g.ext(p, .03, {b: .008}); g.pop(); }); if (o.pot){ g.col('#8f4634', .04); g.push().tr(w * .02, -h * .5 + .02, .15).cyl(.13, .17, .24, 10); g.pop(); g.col('#2f7358', .04); [-.5, 0, .5].forEach(a => { g.push().tr(w * .02, -h * .5 + .24, .15).rz(a).tr(0, .19, 0).sc(.45, 1, .3).sph(.2, 8, 6); g.pop(); }); } }
    else { g.col('#28345f'); g.push().tr(0, 0, .065).box(w, h, .03, {b: 0}); g.pop(); g.col('#425490'); g.push().tr(0, 0, .083).ext([[-w * .5, h * .02], [-w * .5, -h * .24], [w * .22, h * .5], [-w * .04, h * .5]], .008, {b: 0, nob: 1}); g.pop(); }
    g.col(fr); g.push().tr(0, 0, .16); [[0, h / 2, w + .2, .1], [-w / 2, 0, .1, h + .2], [w / 2, 0, .1, h + .2], [0, 0, .07, h], [0, h * .08, w, .07]].forEach(([a, b, c, e]) => { g.push().tr(a, b, 0).box(c, e, .1, {b: .012}); g.pop(); }); g.pop();
    g.push().tr(0, -h / 2 - .06, .2).box(w + .5, .12, .34, {b: .03}); g.pop(); g.push().tr(0, -h / 2 + .045, .22); drip(g, w + .44, .1, .32, Math.max(2, Math.round(w * 2)), x); g.pop(); g.pop();
  }
  // 屋頂：剪成ㄑ字的厚紙板，上面一層雪，雪的下緣一垂一垂的。正面朝 +z；w 牆寬、y 牆頂、r 屋頂多高、d 多深
  function roof(g, w, y, r, d, c, s = 1, lo = 0){
    const ov = .5, sl = r / (w / 2), W = w / 2 + ov, y0 = y - ov * sl, L = Math.hypot(1, sl), t = .26 * L, u = .34 * L; g.col(c); g.ext([[-W, y0], [0, y + r], [W, y0], [W, y0 + t], [0, y + r + t], [-W, y0 + t]], d + .7, {b: .04, side: mixHex(c, '#2a2038', .3)});
    const n = Math.max(3, Math.round(W * 1.5)), p = [], bot = (x, k) => y + r - Math.abs(x) * sl + t * (.62 - k), top = x => y + r - Math.sqrt(x * x + .06) * sl + t + u * (.9 + .12 * Math.sin(x * 1.7 + s));
    for (let i = 0; i <= 10; i++) p.push([W + .1 - (W + .1) * 2 * i / 10, top(W + .1 - (W + .1) * 2 * i / 10)]); p[0][0] += .02; const q = lo ? 2 : 4, m = n * 2 * q;
    for (let i = 0; i <= m; i++){ const x = -W - .12 + (W * 2 + .24) * i / m, a = i / q * PI * 2, k = (.24 + .2 * Math.sin(Math.floor(i / q) * 2.1 + s)) * (1 - Math.cos(a)) * .5; p.push([x, bot(x, k)]); } g.col(SNOW); g.ext(p, d + 1.0, {b: .07, side: '#dfe8fa'});
  }
  // 屋頂下面的山形牆：box 的房子加三角形，一整塊
  const gable = (g, w, h, r, d, c) => { g.col(c); g.ext([[-w / 2, -.4], [w / 2, -.4], [w / 2, h], [0, h + r], [-w / 2, h]], d, {b: .04, side: mixHex(c, '#3a3352', .22)}); };
  function chimney(g, x, y, z, h, c = '#b8694f'){ g.col(c); g.push().tr(x, y + h / 2, z).box(.86, h, .86, {b: .04}); g.pop(); g.col(mixHex(c, '#3a2030', .3)); for (let i = 0; i < 4; i++){ g.push().tr(x + (i % 2 ? .2 : -.2), y + h * (.3 + i * .16), z + .435).box(.34, .11, .02, {b: 0}); g.pop(); } g.push().tr(x, y + h, z).box(1.04, .16, 1.04, {b: .03}); g.pop(); mound(g, x, y + h + .08, z, .55, .26, .55, .4, SNOW, 10); }
  // 一般民家（大家關燈等煙火，窗戶都是暗的）。side：屋脊跟街平行
  function house(g, o){
    const {w, d, h, r, c, rc = '#6d4a5c', s = 1} = o, dk = mixHex(c, '#33305a', .28); g.push().tr(o.x, o.y || 0, o.z - d / 2); if (o.ry) g.ry(o.ry);
    if (o.side){ g.push().ry(PI / 2); gable(g, d, h, r, w, c); roof(g, d, h, r, w, rc, s, o.lo); g.pop(); g.push().tr(0, h - .22, d / 2 + .56); drip(g, w + 1.02, .3, .16, Math.round(w * 1.2), s); g.pop(); } else { gable(g, w, h, r, d, c); roof(g, w, h, r, d, rc, s, o.lo); g.col(dk); g.push().tr(0, h + .02, d / 2 + .03).box(w - .1, .13, .08, {b: .02}); g.pop(); }
    const f = d / 2; g.col(dk); for (let i = 1; i < h / .52; i++){ g.push().tr(0, i * .52, f + .008).box(w - .06, .035, .016, {b: 0}); g.pop(); } [-1, 1].forEach(k => { g.push().tr(k * (w / 2 - .06), h / 2 - .1, f + .03).box(.2, h, .1, {b: .02}); g.pop(); }); g.push().tr(0, .16, f + .04).box(w + .05, .4, .1, {b: .02}); g.pop();
    (o.win || []).forEach(([x, y, a, b]) => win(g, x, y, f, a, b, {fr: o.fr || '#5b4358', lo: o.lo})); if (o.door !== undefined){ g.push().tr(o.door, 0, f); g.col(o.fr || '#5b4358'); g.push().tr(0, 1.38, .04).box(1.72, 2.86, .1, {b: .03}); g.pop(); g.col(o.dc || '#5f7fa8'); g.push().tr(0, 1.3, .1).box(1.4, 2.62, .1, {b: .03}); g.pop(); g.col(mixHex(o.dc || '#5f7fa8', '#26305a', .3)); [[-.32, 1.9], [.32, 1.9], [-.32, .8], [.32, .8]].forEach(([x, y]) => { g.push().tr(x, y, .16).box(.46, .86, .03, {b: .01}); g.pop(); }); g.col(GOLD); g.push().tr(.54, 1.3, .2).sph(.06, 8, 6); g.pop(); g.col(dk); g.push().tr(0, 2.98, .42).rx(.2).box(2.1, .12, .9, {b: .03}); g.pop(); g.push().tr(0, 3.1, .82); drip(g, 2.1, .15, .2, 4, 2); g.pop(); g.col(SNOW); g.push().tr(0, 3.12, .4).rx(.2).box(2.1, .16, .86, {b: .05}); g.pop(); g.pop(); }
    if (o.ch) chimney(g, o.ch[0], h + r * .35, o.ch[1], r * .9 + .5, o.cc); g.pop();
  }
  // 遠山：一層一層剪出來的紙，繞著一整圈，往哪邊拍都看不到邊
  function ring(g, cx, cz, R, y0, y1, c, s, o = {}){
    const n = 120, f = i => { const a = i / n * PI * 2; return y1 * (.62 + .2 * Math.sin(a * 5 + s) + .13 * Math.sin(a * 11 + s * 2.1) + .09 * Math.sin(a * 23 + s * 3.7) + .05 * Math.sin(a * 41 + s)) * (o.f ? o.f(a) : 1); }, P = (i, y, r = R) => { const a = i / n * PI * 2; return [cx + Math.sin(a) * r, y, cz + Math.cos(a) * r]; };
    for (let i = 0; i < n; i++){ const a = f(i), b = f(i + 1), k = o.cap || 0, t = i => Math.max(0, f(i) - y1 * .56) * (.55 + .3 * Math.sin(i * 1.9)); g.col(c, o.e || 0); g.quad(P(i + 1, y0), P(i, y0), P(i, a), P(i + 1, b)); if (k){ if (t(i) + t(i + 1) > .02){ g.col(o.cc || '#8fa3d6', (o.e || 0) * 1.3); g.quad(P(i + 1, b - t(i + 1), R - .3), P(i, a - t(i), R - .3), P(i, a + .05, R - .3), P(i + 1, b + .05, R - .3)); } } }
  }
  // 月亮：一片圓紙，壓著幾個淺淺的坑。面朝 p
  function moon(g, x, y, z, r, to){ const d = V.nrm(V.sub(to, [x, y, z])); g.push().tr(x, y, z).ry(Math.atan2(d[0], d[2])).rx(-Math.asin(d[1])); g.col('#ffe9b4', .36); g.push().ext(Geo.ell(r, r, 44), .3, {b: 0, nob: 1}); g.pop(); g.col('#eac77c', .30); [[-.3, .28, .2], [.34, -.12, .26], [-.12, -.42, .15], [.2, .5, .1]].forEach(([a, b, q]) => { g.push().tr(a * r, b * r, .2).ext(Geo.ell(q * r, q * r * .92, 20), .1, {b: 0, nob: 1}); g.pop(); }); g.pop(); }

  // 紙剪的雲：三層疊起來，一直很暗，不搶月亮
  function clouds(g, L, to){ const c = Geo.curve([[-1.6, -.28], [1.5, -.28], [1.85, .02], [1.35, .34], [.85, .28], [.45, .76], [-.25, .84], [-.62, .46], [-1.1, .5], [-1.65, .2]], 3, true); L.forEach(([x, y, z, s, k = 1]) => { g.push().tr(x, y, z).ry(Math.atan2(to[0] - x, to[2] - z)).sc(s * k, s, s); g.col('#33427f', .05); leaf(g, c); g.col('#4b5c9f', .06); g.push().tr(.3, -.2, .14).sc(.8); leaf(g, c); g.pop(); g.col('#7384c4', .07); g.push().tr(-.45, -.3, .28).sc(.5); leaf(g, c); g.pop(); g.pop(); }); }

  /* ---------- 天空、星星、雪、燈光：兩組場景共用 ---------- */
  const SKY = () => ({c0: lin(hex('#0b1130')), c1: lin(hex('#25326c')), c2: lin(hex('#4a5a9a')), aur: 0});
  function stars(X, f, n = 150){ const e = f.S.cam && f.S.cam.eye || f.cam.eye; for (let i = 0; i < n; i++){ const a = hs(i) * PI * 2, h = .10 + hs(i + 50) ** 1.4 * 1.2, R = 230, k = .4 + .6 * Math.sin(f.t * (.5 + hs(i + 9) * 1.3) + i) ** 2; X.add(e[0] + Math.sin(a) * Math.cos(h) * R, e[1] + Math.sin(h) * R, e[2] + Math.cos(a) * Math.cos(h) * R, .5 + hs(i + 20) * .9, i % 6 ? [.86, .91, 1] : [1, .9, .7], k * .9, i % 13 ? 0 : 2, 1); } }
  // 雪：跟著鏡頭的一塊方形空間，超出去就從另一邊進來。dz：世界往後退了多少；v：多快（快的時候拉成一條）
  function snowfall(X, f, amt, dz = 0, v = 0){
    const e = f.cam.eye, at = f.cam.at, L = 24, n = Math.round(230 * clamp(amt, 0, 2)); if (!n) return; const F = V.nrm(V.sub(at, e)), R = V.nrm(V.crs(F, [0, 1, 0])), U = V.crs(R, F), sx = -R[2], sy = -U[2], q = Math.hypot(sx, sy), rot = Math.atan2(sy, sx), ln = clamp((v - 5) / 20) * q;
    for (let i = 0; i < n; i++){ const w = (a, c) => ((a - c) % L + L) % L - L / 2 + c, sp = 1 + hs(i + 11) * .8, x = w(hs(i) * L + Math.sin(f.t * .5 + i) * .9 + f.t * .3, e[0]), y = w(hs(i + 77) * L - f.t * sp * 1.25, e[1]), z = w(hs(i + 154) * L - dz, e[2]), d = V.len([x - e[0], y - e[1], z - e[2]]); if (d < 1.6) continue; const s = .028 + hs(i + 5) * .05, al = .85 * clamp((L / 2 - d) / 4) * clamp((d - 1.6) / 2); ln > .02 ? X.add(x, y, z, s + ln * .42, [.93, .96, 1], al * .62, 0, 0, rot, s * .8) : X.add(x, y, z, s, [.93, .96, 1], al, i % 8 ? 0 : 3, 0, f.t * .4 + i); }
  }
  // 小燈最多六盞：挑離鏡頭看的地方最近的
  const near = (L, at) => L.filter(l => l[4][0] > .01).map(l => [l, V.len(V.sub(l, at)) - l[3] * .3]).sort((a, b) => a[1] - b[1]).slice(0, 6).map(q => q[0]);
  const halo = (X, p, v, s = 1) => { if (v < .01) return; X.add(p[0], p[1], p[2], 1.7 * s, WARM, .30 * v, 0, 1); X.add(p[0], p[1], p[2], .62 * s, [1, .86, .56], .5 * v, 0, 1); };

  /* ================= 滑雪橇的山坡 ================= */
  const CL = 9, CN = 12, LEN = CL * CN, Z1 = 36, TOP = -62;               // 一段多長、幾段、最前面到哪、山脊在哪
  // 彎的世界：原點前後平的，後面往上翹、前面往下掉；過了山脊很快沉下去，東西才會消失在山的後面
  const H = z => { if (z > 6) return Y - .006 * (z - 6) ** 2; if (z >= -6) return Y; if (z >= TOP) return Y + .0055 * (z + 6) ** 2; return H(TOP) - 1.7 * (TOP - z); };
  // 滑道的橫切面：中間平、兩邊雪牆、外面慢慢變高
  const sink = (z, z2 = z) => 10 * (sm((z - 23) / 12) + sm((-57 - z2) / 9));   // 兩頭換位置的地方：樹和路燈先慢慢沉到坡底下，才不會突然冒出來
  const bank = x => { const a = Math.abs(x); return a < 3.1 ? 0 : a < 3.75 ? .62 * sm((a - 3.1) / .65) : a < 5 ? mix(.62, .4, sm((a - 3.75) / 1.25)) : .4 + .034 * (a - 5) ** 1.65; };
  function ride(G){
    const N = [], S = [], X = {nodes: N, v: 0, d: 0, H, snow: 1, far: 420, lamps: []};
    // 一段坡：len 多長、z0 這一段的後緣。斜推的矩陣：地面貼著坡，樹還是直的
    const lay = (n, z, len) => { const a = H(z), b = H(z + len), k = (b - a) / len, M = n.M; M[9] = k; M[12] = 0; M[13] = a; M[14] = z; };
    const XS = [-46, -32, -22, -15, -10, -7, -5.2, -4.3, -3.75, -3.4, -3.1, -2, -1, 0, 1, 2, 3.1, 3.4, 3.75, 4.3, 5.2, 7, 10, 15, 22, 32, 46];
    const chunk = s => G.build(g => {
      const r = rng(s * 977 + 31), id = [], nz = 6; for (let j = 0; j <= nz; j++) XS.forEach((x, i) => { const z = j / nz * CL, wv = Math.sin(j / nz * PI), a = Math.abs(x), y = bank(x) + (a > 3.3 ? wv * (Math.sin(x * 2.1 + s * 1.7) * .1 + (a > 6 ? .22 * Math.sin(x * .6 + s) : 0)) : 0), e = .05, sl = (bank(x + e) - bank(x - e)) / (2 * e), l = Math.hypot(sl, 1), q = r(); g.col(a < 3 ? mixHex('#e4ebfa', '#bccbec', wv * q) : a < 3.6 ? mixHex(SHADE, SNOW, q * .5) : mixHex(SNOW, SHADE, q * wv * .7)); id.push(g.v(x, y, z, -sl / l, 1 / l, 0)); });
      const w = XS.length; for (let j = 0; j < nz; j++) for (let i = 0; i < w - 1; i++){ const a = j * w + i; g.I.push(id[a], id[a + w], id[a + w + 1], id[a], id[a + w + 1], id[a + 1]); }
      // 雪橇的軌跡：兩條壓下去的溝；往後跑的紋路：一片一片細長的紙
      const flat = (x, z, a, b, ry, c, y = .014) => { g.col(c); g.push().tr(x, y, z).ry(ry).rx(-PI / 2); leaf(g, Array.from({length: 8}, (_, i) => { const t = i / 8 * PI * 2; return [Math.cos(t) * a, Math.sin(t) * b]; })); g.pop(); };
      [-.72, .72].forEach(x => { g.col('#b3c2e4'); g.quad([x - .075, .012, CL], [x + .075, .012, CL], [x + .075, .012, 0], [x - .075, .012, 0]); g.col('#dfe7f8'); g.quad([x + .075, .014, CL], [x + .125, .014, CL], [x + .125, .014, 0], [x + .075, .014, 0]); });
      for (let i = 0; i < 22; i++){ const x = (r() - .5) * 5.4, z = .4 + r() * (CL - .8); if (Math.abs(Math.abs(x) - .72) < .34) continue; i % 3 ? flat(x, z, .035 + r() * .06, .5 + r() * .6, (r() - .5) * .08, i % 2 ? '#bccaea' : '#f8faff', .014 + i * .001) : flat(x, z, .25 + r() * .3, .045, (r() - .5) * .3, '#c3d0ec', .014 + i * .001); }
      for (let i = 0; i < 4; i++){ const k = r() < .5 ? -1 : 1; mound(g, k * (2.5 + r() * .5), -.01, r() * 8 + .5, .16 + r() * .16, .1 + r() * .08, .16 + r() * .1, r() * 3, SNOW, 7); }
      [-1, 1].forEach(k => { for (let i = 0; i < 2; i++) mound(g, k * (3.9 + r() * .5), .38, 1.4 + i * 4.4 + r() * 1.6, .5 + r() * .35, .32 + r() * .12, .7 + r() * .5, r() * 3, SNOW, 8); });
      // 右邊靠鏡頭的地方：矮樹叢、枯草、小石頭，都在膝蓋以下
      [[5.2, 2.2], [6.2, 6.6]].forEach(([x, z], i) => { x += r() * .5; z += r(); if ((i + s) % 2 === 0) bush(g, x, bank(x) - .06, z, .62, i + s); else { g.push().tr(x, bank(x), z).ry(PI / 2); grass(g, 0, 0, 0, .7, r); g.pop(); } });
      // 雪牆外面一層一層的紙邊（一段接一段剛好接得起來）
      [-1, 1].forEach(k => [4.75, 5.9, 7.2].forEach((x0, i) => { const m = 10, E = j => x0 + .2 * Math.sin(j / m * PI * 2 + i * 2) + .1 * Math.sin(j / m * PI * 4 + i), F = (x, y, z) => [k * x, y, z], Q4 = (a, b, c, d) => (k > 0 ? g.quad(a, b, c, d) : g.quad(d, c, b, a)); for (let j = 0; j < m; j++){ const a = E(j), b = E(j + 1), z = j / m * CL, z2 = (j + 1) / m * CL, h = .11 - i * .01, ya = bank(a) + h, yb = bank(b) + h; g.col(SNOW); Q4(F(a, ya, z), F(a - .75, bank(a - .75) - .02, z), F(b - .75, bank(b - .75) - .02, z2), F(b, yb, z2)); g.col('#ffffff'); Q4(F(a + .03, ya - .04, z), F(a, ya, z), F(b, yb, z2), F(b + .03, yb - .04, z2)); g.col('#aebde2'); Q4(F(a + .03, bank(a) - .1, z), F(a + .03, ya - .04, z), F(b + .03, yb - .04, z2), F(b + .03, bank(b) - .1, z2)); } }));
      // 雪牆上的小旗子：一邊兩支，跑起來一支一支往後
      [-1, 1].forEach(k => [1.5, 4.5, 7.5].forEach((z, i) => { g.push().tr(k * 3.55, .4, z).rz(-k * .06); g.col('#a8764e'); g.cyl(.025, .02, .74, 4, false); g.col((i + s) % 2 ? CREAM : GOLD); g.push().tr(0, .58, 0).ry(k > 0 ? PI : 0).tr(.01, 0, 0).ext([[0, .13], [.36, 0], [0, -.13]], .02, {b: 0}); g.pop(); g.pop(); }));
      if (s % 2 === 0){ g.push().tr(-5.1, .4, .5).ry(-PI / 2); picket(g, 6.6, .8, {c: '#a9805f'}); g.pop(); } else { g.push().tr(5.3, .36, .8).ry(-PI / 2); picket(g, 5.4, .55, {c: '#a9805f'}); g.pop(); }
    });
    const add = (m, z, len, o = {}) => { const n = node(m, o); S.push({n, z, len, o}); N.push(n); return n; };
    const C = [0, 1, 2, 3].map(chunk), ord = [0, 1, 2, 3, 0, 3, 2, 1, 0, 1, 2, 3]; for (let i = 0; i < CN; i++) add(C[ord[i]], i * CL, CL);
    // 兩邊的松樹：從旁邊拍的時候，靠鏡頭那一邊會擋到牠們，所以左右分開，鏡頭移過去就收起來。左邊的多一點、靠近一點
    const RT = [[7.2, 2, 5.6, 0], [9.4, 9, 6.6, 1], [12.5, 5.4, 7.6, 1], [17, 10.5, 8.6, 1], [22, 4, 9, 1]], LT = [[6.7, 1.2, 5.4, 0], [8.2, 8.0, 6.6, 1], [6.2, 5.0, 2.8, 1], [11, 4.4, 7.4, 1], [14.5, 10.5, 8, 1], [19, 3, 9, 1]];
    [-1, 1].forEach(k => { const M = [0, 1].map(s => G.build(g => { const r = rng(s * 331 + 7 + k); (k < 0 ? LT : RT).forEach(([x, z, h, lo], i) => { x = k * (x + r() * 1.2); z += r() * 1.6; g.push().tr(x, bank(x) - .25, z); pine(g, h + r() * 1.4, i + s, lo); g.pop(); }); })); for (let i = 0; i < 8; i++) add(M[i % 2], i * LEN / 8, LEN / 8, {side: k}); });
    // 路燈：左右輪流，13.5 一支。亮、暗各一份形狀
    const LM = [0, 1].map(on => G.build(g => { post(g, 3.9); g.push().tr(0, 3.9, 0); bulb(g, on ? .95 : 0); g.pop(); })); for (let i = 0; i < 8; i++){ const x = i % 2 ? 4.75 : -4.75, L = {p: [x, 4.3, 0], v: 1}; X.lamps.push(L); const n = add(LM[1], i * LEN / 8 + 3, 0, {side: i % 2 ? 1 : -1, x, y: .4, L}); }
    // 跨過滑道的掛旗門
    const gate = G.build(g => { [-1, 1].forEach(k => { g.col('#a8764e'); g.push().tr(k * 4.35, -.2, 0).rz(k * .03); g.cyl(.13, .1, 7.9, 9); mound(g, 0, .1, 0, .6, .4, .55, 0, SNOW, 10); g.col(GOLD, .2); g.push().tr(0, 8.1, 0).star(.42, .18, .12); g.pop(); g.pop(); }); bunting(g, [-4.5, 7.5, 0], [4.5, 7.5, 0], 1.0, 15, {s: 1.25, star: 5}); });
    add(gate, 22, 0, {side: 2, x: 0, y: .4}); add(gate, 76, 0, {side: 2, x: 0, y: .4});
    // 前面：山谷、小鎮的燈、結冰的湖、一層一層的山
    const twinkle = [], LK = (x, z, k = 1) => Math.hypot((x - 13) / (15 * k), (z - 82) / (9 * k)); N.push(node(G.build(g => {
      const r = rng(77), vy = (x, z) => -15.5 + 12 * sm((z - 78) / 66) + 9 * sm((Math.abs(x) - 30) / 60) + .7 * Math.sin(x * .13) * Math.cos(z * .11), id = [], nx = 30, nz = 18;
      for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++){ const z = 34 + j * 6.6, x = (i / nx - .5) * (150 + j * 9); g.col(mixHex('#a9bbe6', '#8b9dd6', r())); id.push(g.v(x, LK(x, z) < 1.25 ? -16.2 : vy(x, z), z, 0, 1, 0)); } for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++){ const a = j * (nx + 1) + i; g.I.push(id[a], id[a + nx + 1], id[a + nx + 2], id[a], id[a + nx + 2], id[a + 1]); }
      g.col('#7fb0ec', .10); g.push().tr(13, -15.4, 82).rx(-PI / 2).ext(Geo.ell(15, 9, 34), .1, {b: 0, nob: 1}); g.pop(); g.col('#c9dcfa', .12); g.push().tr(9, -15.3, 80).rx(-PI / 2).ext([[-6, -.5], [5, -.2], [7, .5], [-4, .3]], .1, {b: 0, nob: 1}); g.pop();
      const CO = ['#c9825f', '#7f9fc4', '#d8b277', '#8fae98', '#a897c4']; for (let i = 0, k = 0; k < 56 && i < 500; i++){ const x = (r() - .55) * 60, z = 64 + r() ** .8 * 62; if (LK(x, z, 1.25) < 1) continue; const y = vy(x, z), w = 2.2 + r() * 1.3, h = 1.7 + r() * 1.7; g.push().tr(x, y - .3, z).ry((r() - .5) * .7 + PI); g.col(CO[k % 5]); g.push().tr(0, h / 2, 0).box(w, h, 2.2, {b: 0}); g.pop(); g.col('#e6edfc'); g.ext([[-w * .66, h - .2], [w * .66, h - .2], [0, h + w * .62]], 2.7, {b: 0}); g.col('#ffc766', 1); (k % 3 ? [-.24, .24] : [0]).forEach(q => { g.push().tr(q * w, h * .5, 1.13).box(.62, .76, .05, {b: 0}); g.pop(); }); g.pop(); if (k % 2) twinkle.push([x, y + h * .5, z - 1.6]); k++; }
      for (let i = 0; i < 64; i++){ const x = (r() - .5) * 130, z = 50 + r() * 96; if (LK(x, z, 1.25) < 1) continue; const h = 3 + r() * 3; g.push().tr(x, vy(x, z) - .2, z); g.col(i % 2 ? '#4f7f92' : '#5d8f9c'); g.lathe([[h * .3, 0], [.001, h]], 6); g.col('#dfe8fa'); g.lathe([[h * .17, h * .5], [.001, h * 1.04]], 6); g.pop(); }
      const fr = a => (Math.cos(a) > -.3 ? 1 : .2); ring(g, 0, 40, 122, -30, 11, '#6d82cc', 1.2, {cap: 1, e: .07, cc: '#c9d7f6', f: fr}); ring(g, 0, 40, 150, -30, 22, '#4f63b4', 2.9, {cap: 1, e: .06, cc: '#9db0e6', f: fr}); ring(g, 0, 40, 180, -30, 38, '#3b4d98', 4.1, {cap: 1, e: .035, cc: '#7488cc', f: fr}); moon(g, -30, 52, 208, 12, [0, 4, -8]);
      clouds(g, [[34, 62, 190, 10, 1.5], [-70, 74, 185, 9, 1.4], [6, 84, 195, 7, 1.7], [-26, 46, -150, 9, 1.6], [30, 62, -160, 8, 1.5], [-4, 78, -150, 7, 1.3], [-110, 48, 0, 8, 1.5], [-100, 60, 40, 7, 1.4], [110, 56, 10, 8, 1.5]], [0, 3, 0]);
    }), {cast: false}));
    // 後面：山坡頂。兩支小小的路燈、缺一段的欄杆（牠們就是從那裡滑下來的），兩邊的林子
    const TL = [[-3.6, H(TOP) + 4.2, TOP + 1.2], [3.8, H(TOP) + 4.2, TOP + 1.2]]; N.push(node(G.build(g => {
      const y = H(TOP); TL.forEach(p => { g.push().tr(p[0], y - .1, p[2]); post(g, 3.9); g.push().tr(0, 3.9, 0); bulb(g, .95); g.pop(); g.pop(); }); bunting(g, [-3.6, y + 4.6, TOP + 1.2], [3.8, y + 4.6, TOP + 1.2], .6, 9, {star: 3, s: 1.2});
      g.col('#8a6248'); [[-9, -1.8], [1.8, 9]].forEach(([a, b]) => { [.5, .95].forEach(k => { g.push().tr((a + b) / 2, y + k, TOP + 1.4).box(b - a, .12, .1, {b: 0}); g.pop(); }); for (let x = a; x <= b + .01; x += 1.8){ g.push().tr(x, y + .5, TOP + 1.4).box(.16, 1.3, .16, {b: 0}); g.pop(); } });
      const r = rng(5); for (let i = 0; i < 16; i++){ const k = i % 2 ? 1 : -1, x = k * (11 + (i >> 1) * 4.6 + r() * 3), h = 7 + r() * 5; g.push().tr(x, y + bank(x) * .9 - 1.4, TOP - 1 - r() * 3); pine(g, h, i, 1); g.pop(); }
      g.col('#93a7d8'); for (let k = -1; k <= 1; k += 2) for (let i = 0; i < 12; i++){ const z = -66 + i * 9, z2 = z + 9, xx = k * 44, x3 = k * 120, h = q => H(Math.max(TOP, Math.min(36, q))) + 6; k < 0 ? g.quad([x3, h(z) + 8, z], [xx, h(z), z], [xx, h(z2), z2], [x3, h(z2) + 8, z2]) : g.quad([xx, h(z), z], [x3, h(z) + 8, z], [x3, h(z2) + 8, z2], [xx, h(z2), z2]); }
    }), {cast: false}));
    X.env = {key: [.34, .78, .62], keyC: [.42, .50, .84], a0: [.165, .21, .40], a1: [.10, .11, .21], shC: [0, .6, 0], shR: 9, em: 2.4, fogC: lin(hex('#2f3d7a')), fogP: [26, .0075, .014, .62], sky: SKY()};
    X.marks = {seat: [0, Y, 0], track: 3.1, top: [0, +H(TOP).toFixed(2), TOP]};
    const pw = Array.from({length: 46}, (_, i) => ({a: -9, k: i % 2 ? 1 : -1}));
    X.tick = (f, dt) => {
      const Q = f.G.sprites, eye = f.cam.eye, at = f.cam.at, sd = Math.abs(eye[0]) > 3.4 ? Math.sign(eye[0]) : 0, v = X.v; X.d += v * dt;
      S.forEach(s => { let z = ((s.z - X.d) % LEN + LEN) % LEN + Z1 - LEN; const o = s.o, n = s.n; if (s.len){ lay(n, z, s.len); if (o.side) n.M[13] -= sink(z, z + s.len); } else { const y = H(z) + o.y - sink(z); n.M[13] = y; n.M[12] = o.x; n.M[14] = z; if (o.ry){ const c = Math.cos(o.ry), q = Math.sin(o.ry); n.M[0] = c; n.M[2] = -q; n.M[8] = q; n.M[10] = c; } if (o.L){ o.L.p[1] = y + 3.9; o.L.p[2] = z; n.m = LM[o.L.v > .5 ? 1 : 0]; } }
        n.vis = !(o.side && sd && (o.side === sd || o.side === 2) && Math.abs(z + s.len / 2) < 13 + s.len / 2); });   // 掛旗門兩邊都有柱子，從旁邊拍也收起來
      const P = X.lamps.map(l => { const v = l.v * (sd && Math.sign(l.p[0]) === sd && Math.abs(l.p[2]) < 13 ? .3 : 1); return [l.p[0], l.p[1], l.p[2], 9.5, [2.0 * v, 1.2 * v, .5 * v]]; }); f.S.env.pl = near(P, [at[0], at[1], at[2]]);
      stars(Q, f, 150); X.lamps.forEach(l => { if (l.p[2] > TOP + 4 && !(sd && Math.sign(l.p[0]) === sd && Math.abs(l.p[2]) < 13)) halo(Q, l.p, l.v); }); TL.forEach(p => halo(Q, p, 1, 1.5)); Q.add(-30, 51, 192, 32, [1, .9, .62], .22, 0, 1); twinkle.forEach((p, i) => Q.add(...p, 1.9, WARM, .30 + .1 * Math.sin(f.t * 1.4 + i * 2.2), 0, 1));
      snowfall(Q, f, X.snow, X.d, v);
      // 滑板濺起來的雪：一小團一小團，從雪橇兩邊往後飛
      const go = clamp(v / 18); pw.forEach((p, i) => { p.a += dt; if (p.a > .75 || p.a < 0){ if (p.a > .75 || p.a < -8){ p.a = p.a < -8 ? -hs(i + 3) * .75 : 0; p.x = p.k * (.72 + hs(i + X.d) * .3); p.z = -1 - hs(i * 3 + X.d) * 1.2; p.h = .5 + hs(i * 7 + X.d) * 1.1; p.w = p.k * (.5 + hs(i * 5 + X.d) * 1.5); } } if (p.a < 0 || go < .05) return; const u = p.a; Q.add(p.x + p.w * u, Y + .06 + Math.max(0, p.h * u * 2.4 - 3.1 * u * u), p.z - v * .42 * u, .10 + u * .36 * go, [.92, .95, 1], .62 * go * (1 - u / .75), 0, 0); });
    };
    return X;
  }

  /* ================= 木雪橇 =================
     自己的座標：y＝0 是滑板底，前面朝 +z。拉繩綁在前面捲起來的橫桿兩端，另一頭在 pull 給的位置（也是雪橇自己的座標） */
  function sled(G){
    const top = .52, body = node(G.build(g => {
      // 滑板：一條厚木片往前捲起來
      const C = Geo.curve([[-2.2, .1], [-1.9, .045], [-.4, .045], [1.1, .045], [1.72, .13], [2.08, .42], [2.12, .74], [1.95, .93], [1.78, .88]], 5), band = C.map(([z, y], i) => { const a = C[Math.max(0, i - 1)], b = C[Math.min(C.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [z, y, -(b[1] - a[1]) / l * .045, (b[0] - a[0]) / l * .045]; });
      const poly = [...band.map(([z, y, a, b]) => [z + a, y + b]), ...band.slice().reverse().map(([z, y, a, b]) => [z - a, y - b])];
      [-1, 1].forEach(k => { g.push().tr(k * .8, 0, 0).ry(-PI / 2); g.col('#d9694f'); g.ext(poly, .15, {b: .016, side: '#b9503c'}); g.pop();
        g.col('#a86f4c'); [-1.45, -.2, 1.05].forEach(z => { g.push().tr(k * .8, .25, z).box(.13, .36, .17, {b: .02}); g.pop(); }); g.push().tr(k * .8, .385, -.15).box(.15, .09, 3.5, {b: .02}); g.pop(); });
      g.col('#8f5c3e'); [-1.45, -.2, 1.05].forEach(z => { g.push().tr(0, .385, z).box(1.74, .085, .2, {b: .02}); g.pop(); });
      // 坐的板子：五片，長短不完全一樣，釘子是金色的
      for (let i = 0; i < 5; i++){ const x = (i - 2) * .378, z0 = -2.12 + (i % 2) * .05, z1 = 1.62 - Math.abs(i - 2) * .1; g.col(['#d8a271', '#c98f5e', '#dcaa7a', '#cb9362', '#d5a06d'][i]); g.push().tr(x, top - .045, (z0 + z1) / 2).rx(-PI / 2).rbox(.356, z1 - z0, .09, .07, {b: .018, side: '#a8764e'}); g.pop(); g.col(GOLD); [-1.45, -.2, 1.05].forEach(z => { g.push().tr(x, top + .002, z).disc(.032, 8, 0, 1); g.pop(); }); }
      // 前面的橫桿，中間一顆紙星星
      g.col('#a86f4c'); g.push().tr(-.98, .9, 1.95).rz(-PI / 2).cyl(.06, .06, 1.96, 10); g.pop(); g.col(GOLD); g.push().tr(0, .9, 2.05).star(.22, .095, .07); g.pop(); [-1, 1].forEach(k => { g.push().tr(k * .92, .9, 1.95).rz(PI / 2).lathe([[.075, -.035], [.085, 0], [.075, .035]], 10); g.pop(); });
    }));
    const shape = p => g => { const e = p, mk = k => { const a = [k * .92, .9, 2.0], m = V.mix(a, e, .5), l = V.len(V.sub(e, a)), s = Math.max(.02, .42 - l * .1); return Geo.curve([a, [mix(a[0], e[0], .3), mix(a[1], e[1], .3) - s, mix(a[2], e[2], .3)], [m[0] * .9 + e[0] * .1, m[1] - s, m[2]], [e[0] + k * .16, e[1], e[2]]], 6); }; g.col('#ead9b6'); [-1, 1].forEach(k => g.tube(mk(k), .028, 6)); g.col('#d9694f'); g.tube([[e[0] - .2, e[1], e[2]], [e[0], e[1], e[2]], [e[0] + .2, e[1], e[2]]], .05, 8); };
    const rope = node(G.build(shape([0, .62, 3.0]))), X = {nodes: [body, rope], top, body, rope, pull(p){ G.redo(rope.m, shape(p)); }, set(M){ body.M = M; rope.M = M; }}; X.set(M4.trs([0, Y, 0])); return X;
  }

  /* ================= 小窩門口、回山坡的小路 ================= */
  const LX = [2.5, 6.5, 10.5, 14.5, 18.5], LZ = -1.9, LH = 3.9, HX = -1.9, HF = -2.4, DX = -3.2, DW = 1.9, DH = 2.7;   // 路燈；小窩的中心、正面；門
  const ST = {x: 21.7, dx: .9, dy: .42, n: 18, z: 1};                     // 木階梯
  const GH = (x, z) => {   // 地面高度：能走的地方平的
    const nz = .10 * Math.sin(x * .9 + 1.3) * Math.cos(z * .7) + .07 * Math.sin(x * .37 + z * .5), s = sm((z - 3.5) / .8), n = x > 1.8 ? sm((-2.0 - z) / 1.0) : sm((-7.8 - z) / 1.5); let y = s * (-.36 + nz * .4) + n * (.26 + nz);
    y += 7.5 * sm((-15 - z) / 24) * (1 + .2 * Math.sin(x * .16)) + 3.2 * sm((z - 22) / 22); const l = sm((-7.2 - x) / 3); y = Math.max(y, l * (.4 + nz)); y += 3.4 * sm((-13 - x) / 16);
    const u = clamp((x - ST.x) / (ST.n * ST.dx)), up = u * ST.n * ST.dy, k = 1 - .8 * sm((z - 6) / 9); y = mix(y, up * k + (Math.abs(z - ST.z) > 1.7 ? .16 + nz * 1.4 : -.05), sm((x - 20.9) / 1.5)); return Y + y; };
  const wob = (x, s) => .11 * Math.sin(x * 1.9 + s) + .07 * Math.sin(x * 4.3 + s * 2);
  // 前面幾層雪：[邊在哪, 高度, 波浪, 顏色]。FH：那裡的高度
  const LAY = [[4.9, Y + .10, 1.0, '#e9effc'], [6.9, Y + .01, 2.6, '#dce5f8'], [9.3, Y - .08, 4.4, '#cfdaf3'], [12.4, Y - .17, 5.9, '#c3d0ee']], layZ = (k, x) => LAY[k][0] + .42 * Math.sin(x * (.52 + k * .05) + LAY[k][2]) + .2 * Math.sin(x * 1.31 + LAY[k][2] * 2) + .06 * Math.sin(x * 3.7);
  const FH = (x, z) => { for (let k = 0; k < 4; k++) if (z < layZ(k, x)) return Math.max(LAY[k][1], GH(x, z)); return GH(x, z); };
  function home(G){
    const N = [], X = {nodes: N, snow: 1, far: 420, H: GH}, dy = Y;
    /* 小窩：奶油色的牆、咖啡色屋頂、藍綠色的門（跟水晶球小鎮裡那一間同一個樣子） */
    const D = 5.2, HW = 7, WH = 3.95, RR = 3.1, lx = DX - HX, arch = (w, h, b = 0) => { const p = [[-w / 2, b]], s = h - .72; p.push([-w / 2, s]); for (let i = 1; i < 12; i++){ const a = PI - i / 12 * PI; p.push([Math.cos(a) * w / 2, s + Math.sin(a) * .72]); } p.push([w / 2, s], [w / 2, b]); return p; };
    /* 雪地、小路、階梯，還有小窩（併成一塊，一次畫完） */
    N.push(node(G.build(g => {
      const span = (a, b, n) => Array.from({length: n}, (_, i) => a + (b - a) * i / n), GX = [...span(-70, -28, 6), ...span(-28, -9, 9), ...span(-9, 2, 7), ...span(2, 20, 11), ...span(20, 25, 8), ...span(25, 40, 11), ...span(40, 90, 8), 90], GZ = [...span(-66, -20, 8), ...span(-20, -5, 8), ...span(-5, -1.6, 9), ...span(-1.6, 3.2, 3), ...span(3.2, 5, 5), ...span(5, 24, 9), ...span(24, 60, 6), 60], id = [], e = .1, w = GX.length;
      GZ.forEach(z => GX.forEach(x => { const n = V.nrm([(GH(x - e, z) - GH(x + e, z)) / (2 * e), 1, (GH(x, z - e) - GH(x, z + e)) / (2 * e)]); g.col(mixHex(SNOW, SHADE, clamp(.35 + .35 * Math.sin(x * .8 + z * .5) * Math.cos(z * .9 - x * .3)))); id.push(g.v(x, GH(x, z), z, ...n)); }));
      for (let j = 0; j < GZ.length - 1; j++) for (let i = 0; i < w - 1; i++){ const a = j * w + i; g.I.push(id[a], id[a + w], id[a + w + 1], id[a], id[a + w + 1], id[a + 1]); }
      // 靠鏡頭這一邊的雪：四層紙，一層比一層低，邊邊剪成波浪
      LAY.forEach(([z0, y, s, c], k) => { const n = 76, X0 = -34, dx = .8, ed = x => layZ(k, x), top = mixHex(c, SHADE, .15); for (let i = 0; i < n; i++){ const a = X0 + i * dx, b = a + dx, za = ed(a), zb = ed(b), q = k ? layZ(k - 1, a) - .3 : 3.45 + wob(a, 6), w = k ? layZ(k - 1, b) - .3 : 3.45 + wob(b, 6); g.col(i % 7 === k ? top : c); g.quad([a, y, za], [b, y, zb], [b, y, w], [a, y, q]); g.col('#ffffff'); g.quad([a, y - .045, za + .03], [b, y - .045, zb + .03], [b, y, zb], [a, y, za]); g.col('#b3c1e4'); g.quad([a, y - .3, za + .03], [b, y - .3, zb + .03], [b, y - .045, zb + .03], [a, y - .045, za + .03]); if (!k){ g.col(SHADE); g.quad([b, -.1, w], [a, -.1, q], [a, y, q], [b, y, w]); } } });
      // 有人從這裡走過去：一串腳印、兩條雪橇的軌跡
      for (let i = 0; i < 30; i++){ const x = 1.5 + i * .5, z = 5.3 + i * .16 + Math.sin(i * .5) * .3 + (i % 2 ? .13 : -.13); g.col('#a9b9df'); g.push().tr(x, FH(x, z) + .012, z).ry(-.3).sc(1.5, 1, .8).disc(.1, 9, 0, 1); g.pop(); }
      // 小路：踩實的雪，邊邊剪成不規則的波浪。先一塊從門口出來，再接到往 +x 的那一條
      const strip = (P, y, c) => { g.col(c); for (let i = 0; i < P.length - 1; i++){ const [a, b] = P[i], [d, q] = P[i + 1]; g.quad([a[0], y, a[1]], [b[0], y, b[1]], [q[0], y, q[1]], [d[0], y, d[1]]); } };
      const rd = (y, k, c) => { strip(Array.from({length: 58}, (_, i) => { const x = -4.6 + i * .46; const o = sm((x + 4.7) / 1.4); return [[x, 1 + (1.55 - k) * o + wob(x, 1)], [x, 1 - (1.35 - k) * o + wob(x, 4)]]; }), y, c); strip(Array.from({length: 9}, (_, i) => { const z = .3 - i * .34; return [[DX - 1.02 + k + wob(z * 2, 2) * .6, z], [DX + 1.02 - k + wob(z * 2, 5) * .6, z]].reverse(); }), y + .002, c); };
      rd(Y + .008, 0, '#d3def4'); rd(Y + .016, .24, '#bccae8');
      // 腳印：大大小小，都是往前走的
      const r = rng(12); for (let i = 0; i < 74; i++){ const x = -2.6 + i * .32 + r() * .2, z = .1 + r() * 1.9; g.col(i % 4 ? '#a4b5dc' : '#dfe7f7'); g.push().tr(x, Y + .024 + (i % 5) * .001, z).ry(r() * .8 - .4).sc(1.35, 1, .8).disc(.09 + r() * .07, 9, 0, 1); g.pop(); }
      // 階梯：一階一塊木板，上面有雪；右邊（z 小的那一邊）有扶手
      for (let i = 0; i < ST.n; i++){ const x = ST.x + (i + .5) * ST.dx, y = Y + (i + 1) * ST.dy; g.col(i % 2 ? '#a8764e' : '#b98458'); g.push().tr(x, y - .1, ST.z).box(ST.dx + .06, .18, 2.9, {b: .025}); g.pop(); g.col('#6d4a44'); g.push().tr(x - ST.dx / 2 + .06, y - .3, ST.z).box(.08, .34, 2.7, {b: 0}); g.pop(); g.col(SNOW); g.push().tr(x + .08, y + .005, ST.z + .05 * Math.sin(i * 2)).rx(-PI / 2).ext([[-.32, -1.2], [.3, -1.25], [.33, 1.15], [.05, 1.25], [-.3, 1.2]], .07, {b: .02, nob: 1}); g.pop(); if (i % 3 === 0){ g.col('#8a6248'); g.push().tr(x, y + .5, ST.z - 1.55).box(.13, 1.3, .13, {b: .02}); g.pop(); mound(g, x, y + 1.13, ST.z - 1.55, .13, .13, .13, 0, SNOW, 7); } }
      { const a = [ST.x + .45, Y + ST.dy + .95, ST.z - 1.55], b = [ST.x + (ST.n - .5) * ST.dx, Y + ST.n * ST.dy + .95, ST.z - 1.55]; g.col('#a8764e'); g.tube([a, V.mix(a, b, .5), b], .06, 6); g.col(SNOW); g.tube([V.add(a, [0, .07, 0]), V.mix(a, b, .5).map((v, i) => v + (i === 1 ? .07 : 0)), V.add(b, [0, .07, 0])], .045, 5); }
      // 小窩
      const c = '#f3e2c6', dk = '#8a5a45'; g.push().tr(HX, dy, HF);
      g.push().tr(0, 0, -.15); g.col(c); g.ext([[-HW / 2, -.3], [lx - DW / 2, -.3], ...arch(DW, DH, 0).map(p => [p[0] + lx, p[1]]), [lx + DW / 2, -.3], [HW / 2, -.3], [HW / 2, WH], [0, WH + RR], [-HW / 2, WH]], .3, {b: .02, side: '#d9c3a2'}); g.pop();
      g.col('#e2cda9'); [-1, 1].forEach(k => { g.push().tr(k * (HW / 2 - .15), WH / 2 - .15, -D / 2 - .15).box(.3, WH + .3, D - .3, {b: 0}); g.pop(); }); g.push().tr(0, 0, -D + .15).ext([[-HW / 2, -.3], [HW / 2, -.3], [HW / 2, WH], [0, WH + RR], [-HW / 2, WH]], .3, {b: 0}); g.pop();
      // 門裡面：暖黃的牆、木地板、一張小桌子和檯燈、牆上的照片
      g.push().tr(lx + .4, 0, -.3); g.col('#ffc87e', .34); g.push().tr(0, 1.6, -3).box(3.7, 3.4, .1, {b: 0}); g.pop(); g.col('#f7b56a', .26); [-1.85, 1.85].forEach(x => { g.push().tr(x, 1.6, -1.5).box(.1, 3.4, 3, {b: 0}); g.pop(); }); g.col('#ffdca4', .3); g.push().tr(0, 3.3, -1.5).box(3.7, .1, 3, {b: 0}); g.pop(); g.col('#c98f5e', .12); g.push().tr(0, -.045, -1.5).box(3.7, .1, 3.2, {b: 0}); g.pop(); g.col('#d9694f', .14); g.push().tr(-.4, .012, -1.3).rx(-PI / 2).ext(Geo.ell(1.0, .8, 26), .01, {b: 0, nob: 1}); g.pop();
      g.col('#9c6a48', .25); g.push().tr(.35, 0, -2.4); g.cyl(.07, .09, .95, 8); g.push().tr(0, .95, 0).cyl(.55, .55, .08, 18); g.pop(); g.col('#fff3cf', 1); g.push().tr(0, 1.18, 0).lathe([[.3, 0], [.18, .36]], 14); g.pop(); g.col(dk, .2); g.push().tr(0, 1.0, 0).cyl(.05, .05, .2, 8); g.pop(); g.pop(); [[-.75, 1.95, .5, .4], [-.15, 2.35, .4, .5], [-1.15, 2.5, .36, .36]].forEach(([x, y, w, h], i) => { g.col('#fffaf0', .3); g.push().tr(x, y, -2.93).box(w, h, .03, {b: 0}); g.pop(); g.col(['#3f9aa5', '#f0bd4a', '#d9694f'][i], .12); g.push().tr(x, y, -2.905).box(w * .74, h * .68, .02, {b: 0}); g.pop(); }); g.pop();
      // 牆上：一條一條的木板線、四個角、牆腳
      g.col('#e3cfab'); for (let i = 1; i < 13; i++){ const y = i * .52, hw = y < WH ? HW / 2 - .1 : (WH + RR - y) / RR * HW / 2 - .15; if (hw < .3) continue; const cut = y < DH ? [[-hw, lx - DW / 2 - .16], [lx + DW / 2 + .16, hw]] : [[-hw, hw]]; cut.forEach(([a, b]) => { if (b > a){ g.push().tr((a + b) / 2, y, .008).box(b - a, .035, .016, {b: 0}); g.pop(); } }); }
      g.col(dk); [-1, 1].forEach(k => { g.push().tr(k * (HW / 2 - .1), WH / 2, .05).box(.28, WH, .14, {b: .03}); g.pop(); }); g.push().tr(0, WH + .02, .05).box(HW, .24, .16, {b: .03}); g.pop(); g.push().tr((lx + DW / 2 + .16 + HW / 2) / 2, .15, .05).box(HW / 2 - lx - DW / 2 - .16, .34, .12, {b: .03}); g.pop(); g.push().tr((-HW / 2 + lx - DW / 2 - .16) / 2, .15, .05).box(lx - DW / 2 - .16 + HW / 2, .34, .12, {b: .03}); g.pop();
      // 門框：一圈咖啡色的拱
      { const o = arch(DW + .36, DH + .17), q = arch(DW - .02, DH - .01).reverse(); g.push().tr(lx, 0, .06).ext([...o, ...q], .16, {b: .03, side: '#6d4334'}); g.pop(); }
      roof(g, HW, WH, RR, D, '#a8563f', 2); 
      win(g, 1.55, 1.98, 0, 1.75, 1.7, {lit: 1, fr: dk, pot: 1}); // 上面的小圓窗
      g.push().tr(0, 5.05, 0); g.col('#ffcb74', .5); g.push().tr(0, 0, .03).ext(Geo.ell(.6, .6, 28), .06, {b: 0}); g.pop(); g.col(dk); g.push().tr(0, 0, .09); g.tube(Array.from({length: 29}, (_, i) => [Math.cos(i / 28 * PI * 2) * .64, Math.sin(i / 28 * PI * 2) * .64, 0]), .085, 6); g.box(.07, 1.2, .07, {b: .01}).box(1.2, .07, .07, {b: .01}); g.pop(); g.push().tr(0, -.6, .14); drip(g, .9, .09, .2, 3); g.pop(); g.pop();
      // 門上的小雨遮、門口的地墊、牆上一串掛旗
      g.push().tr(lx, 3.13, .4).rx(.24); g.col('#a8563f'); g.box(2.7, .13, 1.0, {b: .03}); g.col(SNOW); g.push().tr(0, .13, 0).box(2.66, .17, 1.0, {b: .06}); g.pop(); g.pop(); g.push().tr(lx, 3.09, .92); drip(g, 2.7, .14, .16, 6, 3); g.pop(); g.col(dk); [-1, 1].forEach(k => { g.tube([[lx + k * 1.2, 2.55, .06], [lx + k * 1.2, 2.98, .72]], .045, 6); });
      g.push().tr(lx, .026, .62).rx(-PI / 2); g.col('#c98f56'); g.rbox(1.7, .72, .03, .06, {b: .01}); g.col('#e9c48e'); [-.5, 0, .5].forEach(x => { g.push().tr(x, 0, .02).star(.14, .06, .008); g.pop(); }); g.pop();
      bunting(g, [-3.4, 4.5, .62], [3.4, 4.5, .62], .42, 15, {s: .82, star: 5}); g.pop();
      chimney(g, HX + 1.9, dy + WH + 1.35, HF - 2.2, 2.5);
      // 牆邊：信箱、一把鏟子、疊好的木柴、雪堆
      g.push().tr(-5.05, dy, -1.95); g.col('#8a5a45'); g.cyl(.06, .06, 1.05, 7); g.col('#d9694f'); g.push().tr(0, 1.2, .05).rbox(.52, .4, .62, .16, {b: .04}); g.pop(); g.col(GOLD); g.push().tr(.29, 1.3, .1).box(.04, .28, .08, {b: .01}); g.pop(); mound(g, 0, 1.36, .05, .32, .17, .38); mound(g, 0, -.02, 0, .5, .26, .45); g.pop();
      for (let i = 0; i < 9; i++){ const k = i < 4 ? 0 : i < 7 ? 1 : 2, j = i - [0, 4, 7][k]; g.push().tr(-7.0 + j * .4 + k * .2, dy + .2 + k * .35, HF - .4).rx(PI / 2); g.col('#8a6248'); g.cyl(.2, .19, 1.3, 9, false); g.col('#e6c69a'); g.disc(.19, 9, 1.3, 1); g.pop(); } mound(g, -6.2, dy + 1.12, HF + .3, .8, .24, .7);
      mound(g, 1.0, dy - .02, HF + .38, .95, .42, .5); mound(g, -1.5, dy - .02, HF + .3, .6, .26, .36); mound(g, -5.7, dy - .03, HF + .5, 1.2, .5, .8);
    })));
    const door = node(G.build(g => { const w = DW - .05, p = arch(w, DH - .025).map(q => [q[0] + w / 2, q[1]]), sh = (k, a, b) => p.map(q => [w / 2 + (q[0] - w / 2) * k, a + q[1] * b]);
      g.col('#4fb0b8'); g.ext(p, .13, {b: .03, side: '#3a8d96'}); g.col('#3f9aa5'); g.push().tr(0, 0, .07).ext(sh(.76, 1.42, .44), .04, {b: .015}); g.pop(); [.29, .71].forEach(k => { g.push().tr(w * k, .72, .075).rbox(w * .34, .94, .04, .07, {b: .015}); g.pop(); }); g.col('#6cc4ca'); [.29, .71].forEach(k => { g.push().tr(w * k, .72, .1).rbox(w * .24, .74, .02, .05, {b: .008}); g.pop(); });
      g.col(GOLD); g.push().tr(w - .19, 1.28, .15).sph(.085, 12, 8); g.pop(); g.push().tr(w - .19, 1.28, -.13).sph(.075, 10, 7); g.pop();
      g.col(CREAM); [-1, 1].forEach(k => { g.push().tr(w / 2 + k * .1, 1.68, .125).rz(k * .32).ext([[-.09, .0], [.09, 0], [.1, -.44], [0, -.36], [-.1, -.44]], .02, {b: .005}); g.pop(); }); g.col(GOLD, .1); g.push().tr(w / 2, 1.92, .15).star(.34, .15, .1); g.pop(); g.col('#f7d57e', .1); g.push().tr(w / 2, 1.92, .18).star(.18, .08, .1); g.pop();   // 門上掛一顆金色紙星星
    })); N.push(door); let dk = 0; X.door = k => { dk = clamp(k); door.M = M4.trs([DX - DW / 2 + .025, dy + .015, HF - .16], dk * 1.78); }; X.door(0);
    /* 路燈的桿子、籬笆、松樹、鄰居 */
    N.push(node(G.build(g => {
      LX.forEach(x => { g.push().tr(x, GH(x, LZ) - .02, LZ); post(g, LH); g.pop(); }); for (let i = 0; i < 4; i++) bunting(g, [LX[i] + .1, LH + .35, LZ], [LX[i + 1] - .1, LH + .35, LZ], .55, 9, {s: .78, star: i % 2 ? 9 : 3}); bunting(g, [HX + HW / 2 + .5, 4.4, HF + .3], [LX[0] - .1, LH + .35, LZ], .1, 2, {s: .7});
      [[3.4, 2.5], [7.3, 2.5], [11.3, 2.5], [15.3, 2.5]].forEach(([x, l]) => { g.push().tr(x, GH(x + 1, -3) - .06, -3.05); picket(g, l, .82, {c: '#d8c3a4'}); g.pop(); });
      const r = rng(41); for (let i = 0; i < 12; i++){ const x = 3.2 + i * 1.5 + r() * .7; mound(g, x, GH(x, -2.5) - .1, -2.6 - r() * .3, .6 + r() * .6, .26 + r() * .2, .4 + r() * .2, r() * .4); }
      // 前面（靠鏡頭）：只放矮的，娃娃的腳要看得到
      for (let i = 0; i < 13; i++){ const x = -9 + i * 2.3 + r(), z = 4.1 + r() * .4; mound(g, x, FH(x, z) - .06, z, .5 + r() * .5, .14 + r() * .07, .3 + r() * .14, r() * .5); } [[-8.6, 6.1, 3.4], [4.2, 6.2, 3.0], [13.0, 6.1, 3.8]].forEach(([x, z, l]) => { g.push().tr(x, FH(x + l / 2, z) - .08, z).ry(-.05); picket(g, l, .52, {c: '#c7a27c'}); g.pop(); });
      [[-2.2, 6.2, .8], [4.6, 6.7, .7], [9.4, 6.0, .75], [12.4, 7.6, .75], [18.6, 5.8, .8], [-6.4, 8.8, 1], [6.2, 10.6, .9], [16.4, 10.4, .9]].forEach(([x, z, q], i) => bush(g, x, FH(x, z) - .05, z, q, i * 1.7));
      for (let i = 0; i < 8; i++){ const x = -6 + i * 3.1 + r() * 1.4, z = 5.4 + r() * 5, y = FH(x, z); grass(g, x, y, z, 1, r); }
      // 後面的松樹
      [[-8.6, -3.6, 6.2], [-10.8, -.8, 5], [-9.4, 2.2, 2.6], [3.2, -6.6, 6.8], [9.4, -5.8, 5.6], [15.4, -6.2, 6.4], [21.4, -4.2, 5.4], [23.8, -5.4, 7.2], [-13.6, -6.6, 7.4]].forEach(([x, z, h], i) => { g.push().tr(x, GH(x, z) - .2, z); pine(g, h, i); g.pop(); });
      for (let i = 0; i < 24; i++){ const x = -26 + i * 3.1 + r() * 1.2, z = -19 - r() * 14, h = 5 + r() * 4; g.push().tr(x, GH(x, z) - .3, z); pine(g, h, i, 1); g.pop(); } for (let i = 0; i < 14; i++){ const x = 24 + r() * 22, z = i % 2 ? -4.5 - r() * 10 : 7 + r() * 8; g.push().tr(x, GH(x, z) - .3, z); pine(g, 3.4 + r() * 3.4, i, 1); g.pop(); } for (let i = 0; i < 10; i++){ const x = -13 - r() * 14, z = -10 + r() * 22; g.push().tr(x, GH(x, z) - .3, z); pine(g, 4.5 + r() * 4, i, 1); g.pop(); }
    })));
    N.push(node(G.build(g => {
      const y = Y + .1; house(g, {x: 6.2, y, z: -4.5, w: 5, d: 4.4, h: 3.5, r: 2.5, c: '#d98f7a', rc: '#5f4560', door: -1.2, dc: '#5a86a8', win: [[1.1, 1.75, 1.4, 1.4], [0, 4.3, .9, .9]], ch: [1.4, -.6], s: 1});
      house(g, {x: 12.4, y, z: -4.9, w: 5.8, d: 4.6, h: 5.4, r: 2.3, side: 1, c: '#c9b27e', rc: '#4f5a80', door: 1.5, dc: '#a86a5c', win: [[-1.2, 1.75, 1.7, 1.4], [-1.5, 4.0, 1.1, 1.2], [1.5, 4.0, 1.1, 1.2]], ch: [-1.8, 0], s: 3}); house(g, {x: 18.2, y, z: -4.6, w: 4.4, d: 4.6, h: 4.9, r: 2.6, c: '#8fb0a4', rc: '#6a4650', door: -.9, dc: '#d9a94e', win: [[1.05, 1.75, 1.1, 1.4], [-.95, 4.2, 1, 1.1], [.95, 4.2, 1, 1.1], [0, 6, .6, .6]], s: 5});
      house(g, {lo: 1, x: 1.2, y: Y + .2, z: -10.6, w: 5.4, d: 4.4, h: 5.6, r: 2.9, side: 1, c: '#9d92bf', rc: '#56486e', win: [[-1.3, 4.2, 1.1, 1.2], [1.3, 4.2, 1.1, 1.2]], ch: [1.6, 0], s: 2}); house(g, {lo: 1, x: 9.2, y: Y + .2, z: -11.6, w: 5, d: 4.4, h: 6.2, r: 3, c: '#b9857e', rc: '#4f4668', win: [[-1, 5, 1, 1.2], [1, 5, 1, 1.2]], s: 4}); house(g, {lo: 1, x: 15.8, y: Y + .2, z: -11.4, w: 5.4, d: 4.4, h: 6.6, r: 2.6, side: 1, c: '#8c9cc4', rc: '#5c4a62', win: [[-1.3, 5.2, 1, 1.2], [1.3, 5.2, 1, 1.2]], ch: [-1.5, 0], s: 6});
      house(g, {lo: 1, x: -14.6, y: GH(-14.6, -4) - .3, z: -1.6, w: 5, d: 4.6, h: 3.6, r: 2.6, ry: .5, c: '#b7a1b4', rc: '#4d5478', door: 1.1, win: [[-1.1, 1.8, 1.3, 1.3], [0, 4.4, .8, .8]], s: 2});
    })));
    // 街的另一邊：往 +z 拍的時候才看得到，鏡頭退到那裡就收起來
    const south = node(G.build(g => { house(g, {lo: 1, x: -3, y: Y, z: 0, w: 5.4, d: 4.4, h: 4, r: 2.8, side: 1, c: '#a9b48c', rc: '#5a4660', door: 1.2, win: [[-1.2, 1.8, 1.5, 1.4]], s: 3}); house(g, {lo: 1, x: -11, y: Y, z: -.6, w: 4.8, d: 4.4, h: 4.6, r: 2.8, c: '#cf9a80', rc: '#4f5a80', door: -1, win: [[1, 1.8, 1.2, 1.4], [0, 5, .8, .8]], s: 1}); house(g, {lo: 1, x: -19, y: Y, z: .3, w: 5, d: 4.4, h: 3.8, r: 2.6, c: '#9d92bf', rc: '#6a4650', door: 1, win: [[-1, 1.8, 1.2, 1.4], [0, 4.4, .8, .8]], s: 4}); [[1, 1, 5], [-7, 1, 6], [-15, .6, 5.4], [4, -1, 6.6]].forEach(([x, z, h], i) => { g.push().tr(x, 0, z); pine(g, h, i, 1); g.pop(); }); })); south.M = M4.trs([0, -.3, 15.2], PI); N.push(south);
    /* 山坡頂的兩支路燈（遠遠的、小小的，一直亮著）、遠山、月亮 */
    const TX = ST.x + ST.n * ST.dx, TY = GH(TX + 2, 1), TL = [[TX + 1.6, TY + 3.9, -2.2], [TX + 8.4, TY + 3.9, -2.2]], MN = [22, 56, -112];
    N.push(node(G.build(g => {
      TL.forEach(p => { g.push().tr(p[0], TY - .1, p[2]); post(g, 3.9); g.push().tr(0, 3.9, 0); bulb(g, .95); g.pop(); g.pop(); }); bunting(g, V.add(TL[0], [0, .4, 0]), V.add(TL[1], [0, .4, 0]), .7, 9, {star: 3, s: .9});
      ring(g, 8, 0, 74, -4, 18, '#5368b8', 2.4, {cap: 1, e: .06, cc: '#a3b5e8'}); ring(g, 8, 0, 96, -4, 30, '#3b4d98', .6, {cap: 1, e: .04, cc: '#7488cc'}); moon(g, ...MN, 7.5, [8, 2.5, 11]); clouds(g, [[-14, 47, -100, 5.4, 1.5], [44, 66, -100, 5, 1.6], [4, 72, -104, 4, 1.7], [-44, 60, -90, 5, 1.4], [64, 44, -80, 5, 1.5], [104, 50, -14, 6, 1.5], [96, 66, 20, 5, 1.5], [-80, 46, 6, 6, 1.5], [-70, 62, -30, 5, 1.4], [10, 48, 100, 6, 1.6], [-30, 60, 90, 5, 1.5]], [6, 2, 4]);
    }), {cast: false}));
    /* 門前那一大堆雪：1 整堆、0 塌平散開 */
    const PC = [1.4, Y, 1.0], PR = rng(8), CL2 = Array.from({length: 26}, (_, i) => { const a = i * 2.39996 + PR() * .9, q = ((i + 2.5) / 28) ** .36 * (.86 + PR() * .14); return {a, q, r: (.14 + PR() * PR() * .62) * (q > .8 ? 1.15 : .9), o: .82 + PR() * .3, t: PR()}; });
    const pileG = k => g => { const R = mix(3.55, 2.72, k), h = mix(.07, 2.2, k); g.push().tr(...PC); g.col(SNOW); const prof = [[1.0, -.03], [.97, .05], [.9, .17], [.8, .34], [.68, .53], [.54, .71], [.38, .86], [.2, .96], [.001, 1]]; let j0 = 0; g.lathe(prof, 36, {w: (a, j, p) => { const b = 1 + (.055 * Math.sin(a * 3 + 1) + .04 * Math.sin(a * 5 + j * .8) + .025 * Math.sin(a * 9 + j)) * (j < 8 ? 1 : 0) * mix(1.7, 1, k); return [p[0] * R * b, j === 0 ? -.04 : p[1] * h]; }});
      const hp = q => { for (let j = 1; j < prof.length; j++) if (q >= prof[j][0]) return mix(prof[j][1], prof[j - 1][1], (q - prof[j][0]) / (prof[j - 1][0] - prof[j][0])); return 1; };
      CL2.forEach((c, i) => { const on = c.q, rr = mix(R * c.o * .98, R * on, k), yy = mix(.0, h * hp(on) - c.r * mix(.3, .1, on), k), path = Math.abs(Math.cos(c.a) * rr) < 1.75, s = c.r * mix(path ? .3 : .75, 1, k); g.col(i % 5 ? SNOW : '#e8effc'); g.push().tr(Math.sin(c.a) * rr, yy, Math.cos(c.a) * rr).ry(c.a + c.t).rx(.5 * k * on).sc(1.25, mix(.55, .66, k), 1); g.sph(s, 9, 5); g.pop(); }); g.pop(); };
    const pile = node(G.build(pileG(1))); let pk = 1; N.push(pile); X.pile = pile; X.pileSet = k => { k = clamp(k); if (Math.abs(k - pk) < 1e-4) return; pk = k; G.redo(pile.m, pileG(k)); };
    /* 燈泡 */
    const BM = G.build(g => bulb(g, 0)); X.lamps = LX.map(x => ({p: [x, GH(x, LZ) - .02 + LH, LZ], v: 1})); const B = X.lamps.map(l => { const n = node(BM, {cast: false, tint: [1, 1, 1, 0]}); n.M = M4.trs(l.p); N.push(n); return n; });
    X.env = {key: [-.42, .74, .56], keyC: [.36, .44, .80], a0: [.135, .175, .355], a1: [.08, .09, .18], shC: [2, .6, 0], shR: 11, em: 2.4, fogC: lin(hex('#2b3873')), fogP: [24, .0085, .016, .66], sky: SKY()};
    X.marks = {door: [DX, Y, -1.6], pile: PC.slice(), foot: [21, Y, 1], steps: Array.from({length: ST.n}, (_, i) => [ST.x + (i + .5) * ST.dx, Y + (i + 1) * ST.dy + .04, ST.z]), top: [TX + 4, TY, 1], chimney: [HX + 1.9, 8.1, HF - 2.2]};
    X.tick = (f, dt) => {
      const Q = f.G.sprites, e = f.cam.eye, at = f.cam.at, C = X.marks.chimney; south.vis = e[2] < 10.2; X.lamps.forEach((l, i) => { const v = l.v; B[i].tint = [mix(.34, 1, v), mix(.36, 1, v), mix(.5, 1, v), v * 2.3]; halo(Q, l.p, v); });
      const L = X.lamps.map(l => [l.p[0], l.p[1] - .5, l.p[2] + 1.3, 8.2, [3.3 * l.v, 1.95 * l.v, .78 * l.v]]); L.push([HX + 1.55, 2.0, HF + 1.1, 4.6, [1.5, .86, .34]], [DX, 1.7, HF + .9, 5.4, [2.4 * dk, 1.4 * dk, .56 * dk]]); TL.forEach(p => { L.push([...p, 8, [2.2, 1.35, .6]]); halo(Q, p, 1, 1.25); }); f.S.env.pl = near(L, at); f.S.env.shC = [clamp(at[0], -4, 40), .6 + Math.max(0, at[1] - 3) * .6, clamp(at[2], -3, 4)];
      Q.add(HX + 1.55, 2.05, HF + .5, 1.9, WARM, .2, 0, 1); Q.add(HX, 5.1, HF + .4, 1.0, WARM, .22, 0, 1); if (dk > .02) Q.add(DX, 1.5, HF + .5, 2.2, WARM, .26 * dk, 0, 1);
      stars(Q, f, 150); Q.add(MN[0], MN[1], MN[2] + 9, 19, [1, .9, .62], .26, 0, 1);
      for (let i = 0; i < 9; i++){ const u = (f.t * .16 + i / 9) % 1; Q.add(C[0] + u * u * 1.8 + Math.sin(f.t * .7 + i * 2) * .12, C[1] + u * 4.2, C[2], .26 + u * .8, [.62, .68, .88], .34 * Math.sin(u * PI) ** .8 * (1 - u * .4), 0, 0); }
      snowfall(Q, f, X.snow);
    };
    return X;
  }
  return {ride, sled, home};
})();
