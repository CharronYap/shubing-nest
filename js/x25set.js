/* ================= 聖誕彩蛋的場景（1203-160） =================
   立體紙雕：半夜的客廳、禮物盒（牠們坐著飛的那一個）、星星、整座小鎮、外面的水晶球和你的房間。全部是 js/x25gl.js 的 X3.Geo 一塊一塊剪出來的，沒有模型檔。
   顏色照 js/paper.js 的色票和小窩原本的家具（珊瑚色沙發、藍綠窗簾、咖啡色窗框、紫色地毯）。大小的單位：薯餅從正面看寬 1.87。
   每一組回傳 {nodes: [要畫的東西], …會用到的位置}；場景本身不會動，會動的（門、盒蓋、星星）另外一個節點，位置由 js/x25.js 決定。 */
const X3Set = (() => {
  'use strict';
  const {Geo, M4, V, mixHex} = X3, PI = Math.PI;
  const rng = s => () => (s = (s * 9301 + 49297) % 233280) / 233280;
  const node = (m, o = {}) => Object.assign({m, M: M4.id()}, o);
  // 一張畫了字或圖的紙（貼在牆上、掛在盒子上）
  function card(G, w, h, draw, o = {}){
    const c = document.createElement('canvas'), k = o.k || 160; c.width = Math.round(w * k); c.height = Math.round(h * k); const x = c.getContext('2d'); draw(x, c.width, c.height);
    const P = [-w / 2, -h / 2, 0, w / 2, -h / 2, 0, w / 2, h / 2, 0, -w / 2, h / 2, 0], N = [0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1], U = [0, 1, 1, 1, 1, 0, 0, 0];
    return {m: G.mesh({P, N, U, I: [0, 1, 2, 0, 2, 3]}), tex: G.tex(c), mode: 2, M: M4.id(), cv: c};
  }
  const FT = (k, sz, w = 900) => { try { if (typeof cvFam === 'function') return `${w} ${sz}px ${cvFam(k || '', 'head')}`; } catch (e) {} return `${w} ${sz}px sans-serif`; };
  const rrp = (x, a, b, w, h, r) => { x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); };

  /* ---------- 小零件 ---------- */
  // 聖誕樹的一層：波浪邊往下垂
  const wavy = (n, a, b) => ({w: (t, j, p) => [p[0] * (1 + (j === 0 ? a * Math.cos(t * n) : j === 1 ? a * .5 * Math.cos(t * n) : 0)), p[1] + (j === 0 ? -b * Math.cos(t * n) : j === 1 ? -b * .4 * Math.cos(t * n) : 0)]});
  function pine(g, h, snow, c0 = '#3f8a68', c1 = '#4c9a78'){
    const T = [[1, 0, .46], [.78, .24, .42], [.56, .47, .53]];
    g.col('#6e4a36').cyl(h * .055, h * .045, h * .2, 8, false);
    T.forEach(([r, y, hh], i) => { const R = h * .36 * r, y0 = h * (.14 + y * .82); g.col(i % 2 ? c1 : c0); g.lathe([[R, y0], [R * .86, y0 + h * .035], [R * .42, y0 + h * hh * .45], [.001, y0 + h * hh * .92]], 27, wavy(9, .06, h * .018)); g.col(mixHex(c0, '#12152a', .45)); g.lathe([[.001, y0 + h * .07], [R * .98, y0 - h * .004]], 27, wavy(9, .06, h * .018));
      if (snow){ g.col('#f3f7ff'); g.lathe([[R * .62, y0 + h * hh * .30], [R * .60, y0 + h * hh * .345], [R * .36, y0 + h * hh * .56], [.001, y0 + h * hh * .96]], 27, wavy(9, .10, h * .02)); } });
  }
  const bow = (g, s, c = '#f2c14e', dn = 1) => {   // 蝴蝶結：兩個圈、兩條尾巴、中間的結
    g.col(c); [-1, 1].forEach(k => { const p = Geo.curve([[0, 0, 0], [k * .42, .36, .10], [k * .92, .34, .02], [k * .98, -.06, -.04], [k * .5, -.16, .06], [0, 0, 0]].map(q => q.map(v => v * s)), 7); g.tube(p, t => s * (.10 + .10 * Math.sin(t * PI)), 8, {flat: .34}); g.tube(Geo.curve([[0, 0, .02], [k * (.22 + (1 - dn) * .3), -.42 * dn, .10], [k * (.46 + (1 - dn) * .7), -.92 * dn, .02]].map(q => q.map(v => v * s)), 7), t => s * (.09 + .07 * t), 8, {flat: .3}); });
    g.col(mixHex(c, '#8a5a1a', .12)); g.push().sc(1, .9, .8).sph(s * .17, 14, 8); g.pop();
  };
  const candy = (g, h) => { const p = Geo.curve([[0, 0, 0], [0, h * .62, 0], [h * .03, h * .86, 0], [h * .17, h * .98, 0], [h * .30, h * .86, 0], [h * .31, h * .72, 0]], 7); g.tube(p, h * .055, 9, {f: (q, i) => q.col(Math.floor(i / 2.4) % 2 ? '#e2483d' : '#fffaf2')}); };
  function gift(g, w, h, d, c, r){ g.col(c); g.push().tr(0, h * .43, 0).box(w, h * .86, d, {b: .02}); g.pop(); g.col(mixHex(c, '#ffffff', .12)); g.push().tr(0, h * .89, 0).box(w * 1.08, h * .2, d * 1.08, {b: .02}); g.pop(); g.col(r); g.push().tr(0, h * .5, 0).box(w * .16, h * 1.005, d * 1.095, {b: .01}).box(w * 1.095, h * 1.005, d * .16, {b: .01}); g.pop(); g.push().tr(0, h + w * .1, 0); bow(g, w * .34, r); g.pop(); }
  // 雪蛋人：照 js/snow.js 的家具（兩顆雪球、粉紅毛線帽、白色帽緣）
  function snowegg(g, s){ g.push().sc(s); g.col('#f7faff'); g.push().tr(0, .56, 0).sc(1, .88, 1).sph(.68, 24, 14); g.pop().push().tr(0, 1.42, 0).sph(.5, 22, 13); g.pop(); g.col('#6b2d4a'); [[-.17, 1.46], [.17, 1.46]].forEach(([x, y]) => { g.push().tr(x, y, .455).sph(.05, 10, 7); g.pop(); }); g.col('#ff9db3'); [[-.3, 1.34], [.3, 1.34]].forEach(([x, y]) => { g.push().tr(x, y, .38).sc(1, .6, .5).sph(.07, 10, 7); g.pop(); });
    g.col('#6b2d4a'); g.tube(Array.from({length: 9}, (_, i) => { const a = (i / 8 - .5) * 1.5; return [Math.sin(a) * .09, 1.33 - Math.cos(a) * .05 + .05, .485]; }), .014, 6); g.push().tr(0, 1.66, -.01).rx(-.06); g.col('#ff6b8a'); g.lathe([[.49, 0], [.47, .16], [.36, .36], [.16, .47], [.001, .5]], 28, {w: (a, j, p) => [p[0] * (1 + .025 * Math.cos(a * 14)), p[1]]}); g.col('#ffffff'); g.tube(Array.from({length: 29}, (_, i) => { const a = i / 28 * PI * 2; return [Math.sin(a) * .47, .03, Math.cos(a) * .47]; }), .1, 9); g.push().tr(0, .56, 0).sph(.14, 12, 8); g.pop(); g.pop();
    g.col('#7a5038'); [-1, 1].forEach(k => g.tube([[k * .58, .8, .05], [k * .92, 1.02, .1], [k * 1.06, 1.2, .08]], .03, 6)); g.pop(); }
  function lamp(g, h){ g.col('#3a2f3f'); g.cyl(.16, .12, .14, 10); g.cyl(.05, .045, h, 8, false); g.push().tr(0, h, 0); g.cyl(.17, .2, .06, 8); g.col('#ffd98a', .9); g.cyl(.15, .19, .34, 8, false); g.col('#3a2f3f'); g.push().tr(0, .34, 0); g.lathe([[.27, 0], [.16, .13], [.03, .22], [.001, .27]], 8, {flat: 1}); g.pop(); g.pop(); g.col('#f3f7ff'); g.push().tr(0, h + .45, 0).sc(1, .4, 1).sph(.2, 10, 6); g.pop(); }
  const twig = (g, R, n = 16, y = 0) => { for (let i = 0; i < n; i++){ const a = i / n * PI * 2; g.col(i % 2 ? '#3f8a5a' : '#2f7350'); g.push().tr(Math.cos(a) * R, y + Math.sin(a) * R, .02).rz(a + .5).sc(1, .62, .55).sph(R * .30, 8, 6); g.pop(); } g.col('#e2483d'); [[-.7, .72], [.95, .2], [.25, .98], [-.98, -.2]].forEach(([a, b]) => { g.push().tr(a * R, y + b * R, .09).sph(R * .13, 8, 6); g.pop(); }); g.push().tr(0, y - R, .1); bow(g, R * .62, '#e2483d'); g.pop(); };

  /* ---------- 半夜的客廳 ----------
     o.ny：跨年那天的同一個客廳（js/ny26.js）。聖誕的東西收起來（樹、門上的花圈、雪花、地上的包裝紙），換成金色和米白的紙；日曆是 31 號 */
  function room(G, o = {}){
    const N = [], W = 13, wz = -4.2, ny = !!o.ny;
    N.push(node(G.build(g => {
      const r = rng(7);
      // 地板：一條一條的木板
      for (let i = 0; i < 27; i++){ let x = -W / 2 - r() * 2; while (x < W / 2){ const l = 2.4 + r() * 2.2; g.col(mixHex('#c79a7c', '#ab7f6a', r())); g.push().tr(x + l / 2, -.05, wz + .32 + i * .62).box(l - .025, .1, .6, {b: .018}); g.pop(); x += l; } }
      // 牆：上面有圓點，下面是護牆板
      g.col('#e4d2cc'); g.push().tr(0, 5.8, wz - .1).box(W + 3, 11.8, .2, {b: 0}); g.pop();
      g.col('#f1e4dc'); for (let j = 0; j < 10; j++) for (let i = 0; i < 13; i++){ const x = -6.6 + i * 1.1 + (j % 2) * .55, y = 2.75 + j * .86; if (Math.abs(x + .1) < 2.2 && y > 2.9 && y < 6.6) continue; g.push().tr(x, y, wz + .012).ext(Geo.ell(.13, .13, 14), .024, {b: 0, nob: 1}); g.pop(); }
      g.col('#a5bdb6'); g.push().tr(0, 1.06, wz + .05).box(W + 3, 2.1, .1, {b: 0}); g.pop(); for (let i = 0; i < 15; i++){ g.col('#b3c9c2'); g.push().tr(-7 + i, 1.02, wz + .12).rbox(.8, 1.62, .06, .06, {b: .02}); g.pop(); }
      g.col('#8a5a45'); g.push().tr(0, 2.16, wz + .13).box(W + 3, .14, .16, {b: .02}); g.pop().push().tr(0, .14, wz + .14).box(W + 3, .28, .16, {b: .02}); g.pop();
      // 側牆
      [-1, 1].forEach(k => { g.col('#d6c4c0'); g.push().tr(k * (W / 2 + .1), 5.8, 4).ry(-k * PI / 2).box(18, 11.8, .2, {b: 0}); g.pop(); });
      // 天花板、木梁、一串紙旗子、吊著的紙雪花和星星
      g.col('#c4b2b0'); g.push().tr(0, 11.6, 9).box(W + 3, .2, 28, {b: 0}); g.pop(); g.col('#74493a'); [-2.6, .7, 4].forEach(z => { g.push().tr(0, 11.3, z).box(W + 2, .42, .5, {b: .04}); g.pop(); }); g.push().tr(0, 11.36, wz + .12).box(W + 3, .3, .2, {b: .03}); g.pop();
      const FC = ny ? ['#e9b949', '#fbf6ea', '#f3d58c', '#e7dcc4', '#d9a441', '#fffaf0'] : ['#ff8a66', '#f2c14e', '#4fb0b8', '#fbf6ea', '#e2685a', '#4c9a78']; [[-6.4, 0, 9.5], [0, 6.4, 9.5]].forEach(([x0, x1, y], q) => { const P = t => [x0 + (x1 - x0) * t, y - 1.25 * 4 * t * (1 - t), wz + 1.1]; g.col('#fbf6ea'); g.tube(Array.from({length: 25}, (_, i) => P(i / 24)), .018, 5); for (let i = 0; i < 9; i++){ const a = P((i + .5) / 9), b = P((i + .6) / 9); g.col(FC[(i + q * 2) % 6]); g.push().tr(a[0], a[1], a[2]).rz(Math.atan2(b[1] - a[1], b[0] - a[0])).ext([[-.3, 0], [.3, 0], [0, -.62]], .03, {b: .008}); g.pop(); } });
      [[-4.7, 7.5, 1.0, .5, 0], [4.6, 8.0, .6, .56, 1], [-3.1, 8.7, 2.2, .42, 1], [3.0, 7.2, 1.9, .4, 0], [5.7, 6.9, 1.6, .34, 0], [-5.9, 8.9, 1.8, .36, 1]].forEach(([x, y, z, k, st], i) => { g.col('#d9def2'); g.push().tr(x, y, z).cyl(.012, .012, 11.5 - y, 5, false); g.pop(); g.push().tr(x, y - k * .9, z).ry(.3 * (i % 3 - 1)); if (st || ny && i % 3 === 0){ g.col(ny && !st ? '#fbf6ea' : '#f2c14e'); g.star(k, k * .44, k * .2); } else if (ny){ g.col(i % 2 ? '#fbf6ea' : '#f3d58c'); g.push().tr(0, k * .35, 0); for (let q = 0; q < 4; q++){ g.push().ry(q * PI / 4).ext(Geo.ell(k * .62, k * .62, 26), .02, {b: 0}); g.pop(); } g.pop(); } else { g.col('#fbfcff'); for (let q = 0; q < 6; q++){ g.push().rz(q * PI / 3); g.push().tr(0, k * .5, 0).box(k * .12, k, .03, {b: .006}); g.pop(); [-1, 1].forEach(m => { g.push().tr(m * k * .13, k * .66, 0).rz(-m * .85).box(k * .08, k * .34, .03, {b: .006}); g.pop(); }); g.pop(); } } g.pop(); });
      // 地毯
      g.col('#6a67a6'); g.push().tr(0, .035, .9).rx(-PI / 2).ext(Geo.ell(4.4, 3.1, 56), .05, {b: .015}); g.pop(); g.col('#a7a6d6'); g.push().tr(0, .066, .9).rx(-PI / 2); { const o = Geo.ell(4.05, 2.78, 64), q = Geo.ell(3.95, 2.69, 64); for (let i = 0; i < 64; i++){ const a = o[i], b = o[(i + 1) % 64], c = q[(i + 1) % 64], d = q[i]; g.quad([...a, 0], [...b, 0], [...c, 0], [...d, 0]); } } g.pop();
      // 窗框、窗台、窗簾桿
      g.push().tr(0, 4.72, wz + .1); g.col('#8a5a45'); [[0, 1.52, 3.7, .26], [0, -1.52, 3.7, .26], [-1.72, 0, .26, 3.3], [1.72, 0, .26, 3.3]].forEach(([x, y, w, h]) => { g.push().tr(x, y, .06).rbox(w, h, .3, .07, {b: .03}); g.pop(); }); g.push().tr(0, 0, .03).box(.13, 3, .16, {b: .02}).box(3.4, .13, .16, {b: .02}); g.pop(); g.col('#74493a'); g.push().tr(0, -1.74, .3).rbox(4.2, .2, .72, .06, {b: .03}); g.pop();
      g.col('#c98f56'); g.push().tr(-2.7, 1.98, .34).rz(-PI / 2).cyl(.06, .06, 5.4, 10); g.pop(); [-2.75, 2.75].forEach(x => { g.push().tr(x, 1.98, .34).sph(.13, 12, 8); g.pop(); });
      g.pop();
      // 窗台積雪、窗邊的小燈串（亮的部分用小片子畫）
      // 書櫃
      g.push().tr(-4.75, 0, wz + .62); g.col('#7f5240'); g.push().tr(0, 2.0, 0); [[-1.12, 0, .16, 4], [1.12, 0, .16, 4]].forEach(([x, y, w, h]) => { g.push().tr(x, y, 0).box(w, h, 1, {b: .03}); g.pop(); }); [-1.92, -.66, .62, 1.92].forEach(y => { g.push().tr(0, y, 0).box(2.3, .15, 1, {b: .03}); g.pop(); }); g.col('#5a3a30'); g.push().tr(0, 0, -.46).box(2.3, 4, .06, {b: 0}); g.pop();
      const bk = (x, y, w, h, c, t = 0) => { g.col(c); g.push().tr(x, y + h / 2, .02).rz(t).rbox(w, h, .62, .02, {b: .02}); g.pop(); };
      [[-.86, .24, .86, '#4fb0b8'], [-.6, .22, .98, '#ff8a66'], [-.36, .2, .8, '#f2c14e'], [-.12, .22, .92, '#6a67a6']].forEach(([x, w, h, c]) => bk(x, -.58, w, h, c)); bk(.18, -.58, .2, .84, '#4c9a78', -.16); g.col('#fbf6ea'); g.push().tr(.7, -.36, .1).sc(1, 1.15, 1).sph(.24, 14, 10); g.pop();
      [[-.8, .22, .84, '#e2483d'], [-.56, .2, .9, '#5b7fc4'], [.4, .24, .88, '#f7f0df'], [.66, .2, .8, '#ff8a66'], [.88, .2, .94, '#4c9a78']].forEach(([x, w, h, c]) => bk(x, .7, w, h, c)); g.push().tr(-.1, .7, .1); if (!ny) gift(g, .4, .34, .4, '#4fb0b8', '#fbf6ea'); g.pop();
      [[-.5, .5, .46, '#c98f56'], [.4, .7, .4, '#4fb0b8']].forEach(([x, w, h, c]) => { g.col(c); g.push().tr(x, -1.84 + h / 2, .1).rbox(w, h, .6, .05, {b: .03}); g.pop(); }); g.pop(); g.pop();
      // 沙發
      g.push().tr(4.05, 0, -1.5).ry(-.5); g.col('#d9694f'); g.push().tr(0, 1.35, -.62).rbox(3.5, 2.1, .62, .42, {b: .1}); g.pop(); g.col('#f07f5f'); g.push().tr(0, .72, .1).rbox(3.1, .62, 1.62, .16, {b: .1}); g.pop(); g.col('#ff9c7e'); [-1.62, 1.62].forEach(x => { g.push().tr(x, .84, .06).ry(PI / 2).rbox(1.74, 1.34, .56, .34, {b: .12}); g.pop(); }); g.col('#623f30'); [[-1.4, .7], [1.4, .7]].forEach(([x, z]) => { g.push().tr(x, 0, z).cyl(.08, .1, .42, 8); g.pop(); }); g.col('#4fb0b8'); g.push().tr(-.72, 1.4, -.16).rx(-.24).rz(.16).rbox(.92, .86, .3, .16, {b: .1}); g.pop(); g.pop();
      // 窗邊的小松樹（家具）
      if (!ny){ g.push().tr(-2.95, 0, wz + 1.25); g.col('#c98f56'); g.cyl(.3, .4, .46, 14); g.push().tr(0, .3, 0); pine(g, 3.0, true, '#3a8462', '#479372'); g.pop(); g.pop(); }
      // 門框、門墊
      g.push().tr(4.1, 0, wz + .1); g.col('#74493a'); [[-1.12, 2.1, .24, 4.3], [1.12, 2.1, .24, 4.3], [0, 4.22, 2.5, .26]].forEach(([x, y, w, h]) => { g.push().tr(x, y, .06).box(w, h, .3, {b: .03}); g.pop(); }); g.col('#c98f56'); g.push().tr(0, .03, .75).box(1.9, .06, .8, {b: .02}); g.pop(); g.pop();
      // 盒子旁邊的包裝紙、膠帶、剪下來的紙星星
      if (ny) return;
      g.col('#4fb0b8'); g.push().tr(-2.5, .19, 2.15).ry(.5).rz(PI / 2).cyl(.17, .17, 1.5, 14); g.pop(); g.col('#f2c14e'); g.push().tr(2.75, .1, 2.35).rx(PI / 2).cyl(.17, .17, .1, 16); g.pop();
      const r2 = rng(3); ['#f2c14e', '#ff8a66', '#fbf6ea', '#4fb0b8', '#f2c14e', '#e2483d'].forEach((c, i) => { g.col(c); g.push().tr(-2.6 + r2() * 5.4, .085, 2.3 + r2() * 1.3).rx(-PI / 2).rz(r2() * 6).star(.17, .075, .02); g.pop(); });
    })));
    // 窗簾：左邊一大片，拉開的皺褶
    const cloth = (x0, x1, y0, y1, z, n, amp, c, pin) => G.build(g => { const nx = 48, ny = 14, id = []; g.col(c); for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++){ const u = i / nx, v = j / ny, pin2 = pin ? 1 - pin * Math.sin(Math.min(1, v * 1.15) * PI) * .62 : 1, x = x0 + (x1 - x0) * u * pin2, a = u * n * PI * 2, zz = z + Math.sin(a) * amp * (.55 + .45 * v), dz = Math.cos(a) * amp * n * PI * 2 / ((x1 - x0) * pin2), l = Math.hypot(1, dz); id.push(g.v(x, y1 + (y0 - y1) * v, zz, -dz / l, .06, 1 / l)); } for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++){ const a = j * (nx + 1) + i; g.I.push(id[a], id[a + nx + 1], id[a + 1], id[a + 1], id[a + nx + 1], id[a + nx + 2]); } });
    N.push(node(cloth(-2.62, -1.12, 2.5, 6.72, wz + .52, 5, .11, '#3f9aa5', .55)), node(cloth(2.62, 1.32, 2.5, 6.72, wz + .52, 5, .11, '#3f9aa5', .55)));
    // 窗外的夜景（自己會亮）
    const out = card(G, 3.3, 3.0, (x, w, h) => { const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#16204a'); gr.addColorStop(.7, '#33508a'); gr.addColorStop(1, '#5c7fb4'); x.fillStyle = gr; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(255,240,190,.22)'; x.beginPath(); x.arc(w * .72, h * .28, w * .2, 0, 7); x.fill(); x.fillStyle = '#fff3c4'; x.beginPath(); x.arc(w * .72, h * .28, w * .1, 0, 7); x.fill(); x.fillStyle = '#29477a'; x.beginPath(); x.moveTo(0, h * .72); x.quadraticCurveTo(w * .25, h * .55, w * .55, h * .7); x.quadraticCurveTo(w * .8, h * .8, w, h * .64); x.lineTo(w, h); x.lineTo(0, h); x.fill(); x.fillStyle = '#e8eefa'; x.beginPath(); x.moveTo(0, h * .88); x.quadraticCurveTo(w * .4, h * .76, w, h * .9); x.lineTo(w, h); x.lineTo(0, h); x.fill(); });
    out.M = M4.trs([0, 4.72, wz + .02]); out.tint = [1, 1, 1, .85]; out.cast = false; out.fuzz = 0; N.push(out);
    const door2 = card(G, 2.1, 4.1, (x, w, h) => { const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#1b2a5c'); gr.addColorStop(.62, '#4a6fae'); gr.addColorStop(1, '#dfe9fb'); x.fillStyle = gr; x.fillRect(0, 0, w, h); x.fillStyle = '#f4f8ff'; x.beginPath(); x.moveTo(0, h * .8); x.quadraticCurveTo(w * .5, h * .7, w, h * .82); x.lineTo(w, h); x.lineTo(0, h); x.fill(); });
    door2.M = M4.trs([4.1, 2.08, wz + .05]); door2.tint = [1, 1, 1, 1.1]; door2.cast = false; N.push(door2);
    // 門（從左邊的鉸鏈打開）
    const door = node(G.build(g => { g.tr(1.05, 0, 0); g.col('#4fb0b8'); g.push().tr(0, 2.08, 0).rbox(2.06, 4.1, .14, .06, {b: .03}); g.pop(); g.col('#3f9aa5'); [[0, 3.0, 1.5, 1.5], [0, 1.1, 1.5, 1.5]].forEach(([x, y, w, h]) => { g.push().tr(x, y, .08).rbox(w, h, .05, .08, {b: .02}); g.pop(); }); g.col('#f2c14e'); g.push().tr(.78, 2.05, .16).sph(.1, 12, 8); g.pop(); if (!ny){ g.push().tr(0, 3.05, .14); twig(g, .46); g.pop(); } }));
    door.at = [3.05, 0, wz + .2]; N.push(door);
    // 牆上的日曆：12 月 25
    const cal = card(G, .92, 1.12, (x, w, h) => { rrp(x, 3, 3, w - 6, h - 6, 14); x.fillStyle = '#fbf6ea'; x.fill(); x.save(); x.clip(); x.fillStyle = '#e2685a'; x.fillRect(0, 0, w, h * .27); x.restore(); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#fff'; x.font = FT('12月', h * .15); x.fillText('12月', w / 2, h * .15); x.fillStyle = '#4a2c2a'; const dd = ny ? '31' : '25'; x.font = FT(dd, h * .5); x.fillText(dd, w / 2, h * .655); });
    cal.M = M4.trs([2.45, 4.55, wz + .06], 0, 0, .03); N.push(cal);
    // 吊燈：開燈的時候燈罩裡面會亮
    const lampM = G.build(g => { g.col('#623f30'); g.push().tr(0, .62, 0).cyl(.022, .022, 4.3, 6, false); g.pop(); g.col('#ff8a66'); g.lathe([[.98, 0], [.94, .06], [.42, .58], [.1, .7], [.001, .72]], 32); g.col('#ffe9c0'); g.lathe([[.1, .64], [.4, .54], [.92, .03], [.97, .0]], 32); });
    const bulb = G.build(g => { g.col('#fff0c4', 1); g.push().tr(0, .16, 0).sph(.24, 16, 10); g.pop(); g.col('#ffd98a', .9); g.push().tr(0, .02, 0).disc(.9, 32, 0, -1); g.pop(); });
    const pend = node(lampM), glow = node(bulb, {vis: false, cast: false}); pend.at = glow.at = [0, 6.75, .7]; N.push(pend, glow);
    // 地上的紙條
    const note = card(G, 1.5, 1.05, (x, w, h) => { rrp(x, 2, 2, w - 4, h - 4, 10); x.fillStyle = '#fff6d8'; x.fill(); x.strokeStyle = '#b9905a'; x.lineWidth = 4; x.lineCap = 'round'; [.26, .44, .62].forEach((y, i) => { x.beginPath(); x.moveTo(w * .14, h * y); for (let k = 0; k <= 20; k++) x.lineTo(w * (.14 + (i === 2 ? .4 : .7) * k / 20), h * (y + .018 * Math.sin(k * 2.1 + i))); x.stroke(); }); x.fillStyle = '#e2685a'; x.beginPath(); const s = h * .1, cx = w * .8, cy = h * .72; x.moveTo(cx, cy + s); x.bezierCurveTo(cx - s * 2, cy - s * .4, cx - s * .7, cy - s * 1.5, cx, cy - s * .5); x.bezierCurveTo(cx + s * .7, cy - s * 1.5, cx + s * 2, cy - s * .4, cx, cy + s); x.fill(); });
    note.at = [0, .1, 1.7]; note.M = M4.trs(note.at, .16, -PI / 2); note.vis = false; N.push(note);
    return {nodes: N, door, lamp: pend, bulb: glow, note, wz, win: {x: [-1.55, 1.55], y: [3.35, 6.1], z: wz + .08},
      lights: Array.from({length: 13}, (_, i) => { const t = i / 12; return [-2.5 + 5 * t, 6.62 - .34 * Math.sin(t * PI * 3) ** 2 - .05, wz + .74]; }),
      tree: Array.from({length: 26}, (_, i) => { const t = i / 26, a = t * PI * 7, y = .95 + t * 2.1, r = (1 - t) * 1.02 + .1; return [-2.95 + Math.sin(a) * r, y, wz + 1.25 + Math.cos(a) * r]; })};
  }

  /* ---------- 禮物盒：牠們自己包的，也是坐著飛的那一個 ---------- */
  const BX = {w: 4.3, h: 2.3, d: 3.9};
  function box(G, to){
    const {w, h, d} = BX, t = .13, red = '#d9483b', gold = '#f2c14e';
    const body = node(G.build(g => {
      const wall = (W, f) => { g.push(); f(); g.col(red); g.box(W, h, t, {b: .03}); g.col('#e46354'); const r = rng(5); for (let j = 0; j < 3; j++) for (let i = 0; i < Math.floor(W / .72); i++){ const x = -W / 2 + .48 + i * .72 + (j % 2) * .36, y = -h / 2 + .42 + j * .72; if (Math.abs(x) < .46 || x > W / 2 - .2) continue; g.push().tr(x, y, t / 2 + .012).rz(r() * 6).star(.13, .056, .012); g.pop(); } g.col(gold); g.push().tr(0, 0, t / 2 + .02).box(.52, h + .01, .05, {b: .015}); g.pop(); g.pop(); };
      wall(w, () => g.tr(0, h / 2, d / 2)); wall(w, () => g.tr(0, h / 2, -d / 2).ry(PI)); wall(d, () => g.tr(w / 2, h / 2, 0).ry(PI / 2)); wall(d, () => g.tr(-w / 2, h / 2, 0).ry(-PI / 2));
      g.col('#8e2f2a'); g.push().tr(0, .06, 0).box(w, .12, d, {b: 0}); g.pop();
      // 盒子裡面鋪的紙
      const r = rng(9); for (let i = 0; i < 46; i++){ g.col(['#fbf6ea', '#ffe3a3', '#f7d9c4'][i % 3]); g.push().tr((r() - .5) * (w - .7), .7 + r() * .28, (r() - .5) * (d - .7)).ry(r() * 6).rx(r() * .8 - .4).box(.7, .04, .34, {b: 0}); g.pop(); }
      g.push().tr(0, h * .62, d / 2 + .16); bow(g, .78, gold); g.pop();
    }));
    const lid = node(G.build(g => {   // 盒蓋：鉸鏈在後面上緣（原點）
      const W = w + .3, D = d + .3; g.push().tr(0, .02, D / 2 - .15); g.col('#e2574a'); g.push().tr(0, .3, 0).box(W, .12, D, {b: .03}); g.pop(); [[0, D / 2, 0, W], [0, -D / 2, PI, W], [W / 2, 0, PI / 2, D], [-W / 2, 0, -PI / 2, D]].forEach(([x, z, a, l]) => { g.push().tr(x, .06, z).ry(a).box(l, .56, .1, {b: .03}); g.pop(); });
      g.col(gold); g.push().tr(0, .375, 0).box(.52, .06, D + .03, {b: .015}).box(W + .03, .06, .52, {b: .015}); g.pop(); g.push().tr(0, .06, D / 2 + .07).box(.52, .57, .05, {b: .01}); g.pop(); g.pop();
    }));
    const lidBow = node(G.build(g => { g.push().tr(0, .74, d / 2 + .02); bow(g, 1.02, gold, .12); g.pop(); }));
    const tag = card(G, .95, .62, (x, W, H) => { x.beginPath(); x.moveTo(W * .18, 4); x.lineTo(W - 4, 4); x.lineTo(W - 4, H - 4); x.lineTo(W * .18, H - 4); x.lineTo(4, H / 2); x.closePath(); x.fillStyle = '#fff6d8'; x.fill(); x.fillStyle = '#c98f56'; x.beginPath(); x.arc(W * .17, H / 2, 6, 0, 7); x.fill(); x.fillStyle = '#7a3b32'; x.textAlign = 'center'; x.textBaseline = 'middle'; const s = to || '給你'; let z = H * .5; x.font = FT(s, z); while (x.measureText(s).width > W * .68 && z > 14){ z -= 2; x.font = FT(s, z); } x.fillText(s, W * .59, H * .53); });
    tag.loc = M4.trs([1.12, h * .47, d / 2 + .24], 0, 0, -.16);
    return {body, lid, lidBow, tag, nodes: [body, lid, lidBow, tag], S: BX};
  }
  // 留給聖誕老人的餅乾：一個盤子、四塊餅乾（少一塊就把那塊的 vis 關掉）、吃剩的碎屑。
  const cookie = g => { g.col('#c98a48'); g.push().cyl(.2, .19, .07, 18); g.pop(); g.col('#dca35f'); g.push().tr(0, .062, 0).cyl(.17, .15, .02, 16); g.pop(); g.col('#5f3522'); [[.07, .05], [-.08, .03], [.01, -.09], [-.03, .12], [.12, -.05]].forEach(([x, z]) => { g.push().tr(x, .085, z).sph(.026, 7, 5); g.pop(); }); };
  function cookies(G){
    const plate = node(G.build(g => { g.col('#f7f2e8'); g.lathe([[.34, 0], [.40, .02], [.62, .075], [.64, .1], [.6, .1], [.36, .045], [.001, .04]], 40); g.col('#5b8fc4'); g.tube(Array.from({length: 41}, (_, i) => { const a = i / 40 * PI * 2; return [Math.sin(a) * .56, .088, Math.cos(a) * .56]; }), .014, 5); }));
    const m = G.build(cookie), C = [[-.2, .06, .1, .4], [.2, .06, .13, 1.6], [.02, .06, -.2, 2.7], [.01, .125, .03, .9]].map(([x, y, z, a], i) => Object.assign(node(m), {loc: M4.trs([x, y, z], a, 0, i === 3 ? .12 : 0)}));
    const crumbs = node(G.build(g => { const r = rng(17); for (let i = 0; i < 17; i++){ g.col(i % 3 ? '#c98a48' : '#5f3522'); const a = r() * 6.3, R = r() * .62; g.push().tr(Math.sin(a) * R, R > .5 ? .1 : .06, Math.cos(a) * R).sph(.016 + r() * .016, 6, 4); g.pop(); } }));
    return {plate, cs: C, crumbs, m, nodes: [plate, ...C, crumbs]};
  }
  // 史努比的紅圍巾（牠在小窩裡的玩具也是一條小圍巾）：圍在下巴底下，兩條尾巴會飄。w：風有多大，0～1。一秒重做 12 次，點數固定
  function scarf(g, t, w){
    const f = (a, b, q) => a + (b - a) * q, s = (k, a) => Math.sin(t * (2.6 + 7 * w) - k * 5.2 + a) * k * (.02 + .15 * w);
    g.col('#d9302f'); g.tube(Geo.curve([[-.48, .52, -.03], [-.42, .24, .09], [-.20, .09, .13], [.08, .055, .14], [.33, .17, .13], [.48, .50, -.03]], 4), .078, 8, {flat: .5});
    [0, 1].forEach(j => { g.col(j ? '#b9262b' : '#d9302f'); g.tube(Array.from({length: 13}, (_, i) => { const k = i / 12; return [f(.36 + k * (.20 + j * .10), .36 + k * (1.15 - j * .28), w), f(Math.max(.04, .2 - k * .34), .2 + k * (.28 + j * .30), w) + s(k, j * 1.4), f(.15 + k * (.10 + j * .08), .13 - k * .55, w) + s(k, 2 + j) * .6]; }), k => .066 + .04 * k, 6, {flat: .3}); });
    g.col('#ea4b41'); g.push().tr(.36, .2, .15).sc(1, 1, .8).sph(.10, 10, 7); g.pop();
  }
  // 樹頂那顆星星：摺出來的，自己會亮
  function star(G){ return node(G.build(g => { g.col('#ffd35a', .55); g.star(.62, .27, .2); }), {cast: false}); }
  // 紙摺的小星星（路上撿的）
  function starlet(G){ return G.build(g => { g.col('#ffe08a', .8); g.star(.5, .22, .16); }); }
  // 聖誕帽：歪一邊的帽子
  function hat(G){ return G.build(g => { const p = Geo.curve([[0, 0, 0], [.02, .3, 0], [.10, .58, -.02], [.30, .78, -.02], [.54, .76, .02]], 7); g.col('#d9413a'); g.tube(p, t => .47 * (1 - t) ** .82 + .06, 20); g.col('#fffaf2'); g.tube(Array.from({length: 29}, (_, i) => { const a = i / 28 * PI * 2; return [Math.sin(a) * .47, .02 + .02 * Math.sin(a * 3), Math.cos(a) * .47]; }), .125, 10); g.push().tr(.6, .72, .02).sph(.17, 14, 10); g.pop(); }); }

  /* ---------- 整座小鎮（水晶球裡面）。地面半徑 10，樹在中間偏後，小窩在左邊，市集在右邊 ---------- */
  const TH = (x, z) => { const r = Math.hypot(x, z); return .42 * Math.cos(Math.min(1, r / 10) * 1.35) + .16 * Math.sin(x * .7 + 1.2) * Math.cos(z * .62) + (r > 6.6 ? (z < 1 ? .9 : .28) * Math.min(1, (r - 6.6) / 2.6) ** 2 * (.8 + .4 * Math.sin(Math.atan2(x, z) * 7)) : 0); };
  function town(G, o = {}){
    const N = [], r = rng(21), glow = [], win = [];
    const T = [1.1, TH(1.1, -2.4), -2.4], TREE = 7.4;
    N.push(node(G.build(g => {
      // 雪地
      const RI = 30, SE = 84, path = Geo.curve([[-3.0, 0, 1.9], [-1.9, 0, 3.4], [.4, 0, 3.7], [2.6, 0, 2.6], [4.6, 0, 1.4], [6.6, 0, .4]], 9), pd = (x, z) => path.reduce((m, p) => Math.min(m, Math.hypot(p[0] - x, p[2] - z)), 9), id = [];
      for (let j = 0; j <= RI; j++) for (let i = 0; i <= SE; i++){ const R = 10 * j / RI, a = i / SE * PI * 2, x = Math.sin(a) * R, z = Math.cos(a) * R, e = .06, y = TH(x, z), n = V.nrm([(TH(x - e, z) - TH(x + e, z)) / (2 * e), 1, (TH(x, z - e) - TH(x, z + e)) / (2 * e)]), q = pd(x, z), ic = Math.hypot((x + 3.7) / 2.0, (z - 5.4) / 1.35); g.col(q < .46 ? '#cdb497' : q < .62 ? '#dcd2cc' : ic < 1 ? '#a9cfe6' : ic < 1.12 ? '#d5e6f4' : mixHex('#f1f5fd', '#d6e1f4', .5 + .5 * Math.sin(x * 1.3 + z * .9))); id.push(g.v(x, ic < 1 ? Math.min(y, TH(-3.7, 5.4) - .05) : y - (q < .46 ? .03 : 0), z, ...n)); }
      for (let j = 0; j < RI; j++) for (let i = 0; i < SE; i++){ const a = j * (SE + 1) + i; g.I.push(id[a], id[a + SE + 1], id[a + SE + 2], id[a], id[a + SE + 2], id[a + 1]); }
      g.col('#c3d2ea'); for (let i = 0; i < SE; i++){ const a = i / SE * PI * 2, b = (i + 1) / SE * PI * 2, A = [Math.sin(a) * 10, TH(Math.sin(a) * 10, Math.cos(a) * 10), Math.cos(a) * 10], B = [Math.sin(b) * 10, TH(Math.sin(b) * 10, Math.cos(b) * 10), Math.cos(b) * 10]; g.quad([A[0], -.6, A[2]], [B[0], -.6, B[2]], B, A); }
      // 小窩：奶油色的牆、咖啡色屋頂、煙囪、暖暖的窗戶
      const hx = -3.5, hz = .1, hy = TH(hx, hz) - .06; g.push().tr(hx, hy, hz).ry(.42);
      g.col('#f3e2c6'); g.push().ext([[-1.75, 0], [1.75, 0], [1.75, 1.85], [0, 3.35], [-1.75, 1.85]], 2.7, {b: .04}); g.pop(); g.col('#8a5a45'); [-1.72, 1.72].forEach(x => { g.push().tr(x, .95, 1.38).box(.14, 1.9, .1, {b: .02}); g.pop(); }); g.push().tr(0, .1, 1.4).box(3.6, .2, .12, {b: .02}); g.pop();
      [-1, 1].forEach(k => { g.push().tr(k * .98, 2.72, .05).rz(-k * .71); g.col('#a8563f'); g.box(2.75, .16, 3.25, {b: .03}); g.col('#f6f9ff'); g.push().tr(-k * .12, .15, 0).rbox(2.52, .2, 3.34, .09, {b: .06}); g.pop(); for (let i = 0; i < 5; i++){ g.push().tr(k * (1.1 + .06 * (i % 2)), .08, -1.35 + i * .68).sc(1, .8, 1.25).sph(.2, 10, 7); g.pop(); } g.pop(); });
      g.col('#b8694f'); g.push().tr(.95, 3.15, -.55).box(.5, 1.25, .5, {b: .03}); g.pop(); g.col('#f6f9ff'); g.push().tr(.95, 3.8, -.55).rbox(.62, .18, .62, .07, {b: .05}); g.pop();
      g.col('#4fb0b8'); g.push().tr(-.62, .82, 1.4).ext([[-.42, -.8], [.42, -.8], [.42, .34], [.3, .62], [0, .74], [-.3, .62], [-.42, .34]], .1, {b: .03}); g.pop(); g.col('#f2c14e'); g.push().tr(-.34, .78, 1.49).sph(.055, 8, 6); g.pop(); g.push().tr(-.62, 1.12, 1.5); twig(g, .24, 12); g.pop();
      const pane = (x, y, z, w, h, ry = 0) => { g.push().tr(x, y, z).ry(ry); g.col('#ffd685', 1); g.box(w, h, .06, {b: 0}); g.col('#7a4e3c'); [[0, h / 2, w + .14, .09], [0, -h / 2, w + .14, .09], [-w / 2, 0, .09, h + .14], [w / 2, 0, .09, h + .14], [0, 0, .06, h], [0, 0, w, .06]].forEach(([a, b, c, e]) => { g.push().tr(a, b, .05).box(c, e, .07, {b: .01}); g.pop(); }); g.col('#f6f9ff'); g.push().tr(0, -h / 2 + .03, .1).rbox(w + .2, .1, .16, .04, {b: .03}); g.pop(); g.pop(); };
      pane(.72, 1.02, 1.37, .98, .92); pane(1.78, 1.0, -.1, .9, .84, PI / 2); g.col('#ffd685', 1); g.push().tr(0, 2.35, 1.37).ext(Geo.ell(.3, .3, 20), .06, {b: 0}); g.pop(); g.col('#7a4e3c'); g.push().tr(0, 2.35, 1.4); g.tube(Array.from({length: 25}, (_, i) => [Math.cos(i / 24 * PI * 2) * .32, Math.sin(i / 24 * PI * 2) * .32, 0]), .05, 6); g.pop(); g.pop();
      const HM = M4.mul(M4.trs([hx, hy, hz], .42), M4.id()); [[.72, 1.02, 1.8], [2.3, 1, -.1], [0, 2.35, 1.6]].forEach(p => glow.push([...M4.pt(HM, p).slice(0, 3), 2.6, [1.5, .82, .34]])); win.push(...[[.72, 1.02, 1.55], [0, 2.35, 1.5]].map(p => M4.pt(HM, p).slice(0, 3)));
      // 大聖誕樹
      g.push().tr(...T); g.col('#7a5038'); g.cyl(.34, .28, 1.1, 14, false); const tier = [[2.35, .72, 2.5], [1.92, 2.05, 2.25], [1.46, 3.35, 2.0], [.98, 4.55, 2.5]];
      tier.forEach(([R, y, hh], i) => { const n = 11 - i; g.col(i % 2 ? '#4aa345' : '#3f9336'); g.lathe([[R, y], [R * .93, y + .13], [R * .60, y + hh * .34], [R * .30, y + hh * .66], [.001, y + hh]], 66, wavy(n, .05, .13)); g.col('#2c6e2a'); g.lathe([[.001, y + .3], [R * .985, y - .02]], 66, wavy(n, .05, .13)); g.col('#f6f9ff'); g.lathe([[R * .55, y + hh * .37], [R * .54, y + hh * .43], [R * .30, y + hh * .72], [.001, y + hh * 1.03]], 66, wavy(n, .10, .12)); }); g.pop();
      // 市集小木屋
      [['#e2574a', 4.6, -.7, -.75], ['#4c9a78', 6.5, -2.5, -1.1], ['#5b7fc4', 6.9, 1.9, -1.55], ['#e0a23a', 3.9, 4.6, -2.45]].forEach(([c, x, z, a], i) => { const y = TH(x, z) - .05; g.push().tr(x, y, z).ry(a).sc(.95); g.col('#c98f56'); g.push().tr(0, .75, 0).box(1.9, 1.5, 1.2, {b: .03}); g.pop(); g.col('#a8703f'); [-.5, 0, .5].forEach(q => { g.push().tr(0, .35 + q * .3, .605).box(1.86, .02, .02, {b: 0}); g.pop(); }); g.col('#ffcf7a', .95); g.push().tr(0, 1.0, .6).box(1.46, .72, .05, {b: 0}); g.pop(); g.col('#8a5a35'); g.push().tr(0, .62, .74).rbox(1.96, .1, .4, .03, {b: .02}); g.pop();
        const cs = [['#ff6b7a', '#ffd75e', '#8fc6ff'], ['#c9853f', '#c9853f', '#c9853f'], ['#f6a6c1', '#8fc6ff', '#fbf6ea'], ['#e2483d', '#4c9a78', '#ffd75e']][i]; cs.forEach((q, k) => { g.col(q); g.push().tr(-.45 + k * .45, .78, .74).sph(.12, 10, 7); g.pop(); });
        for (let k = 0; k < 6; k++){ g.col(k % 2 ? '#fbf6ea' : c); g.push().tr(-.83 + k * .333, 1.52, .82).rx(.62).box(.333, .035, .56, {b: 0}); g.pop(); } [-1, 1].forEach(k => { g.push().tr(k * .54, 1.98, 0).rz(-k * .74); g.col(c); g.box(1.55, .1, 1.5, {b: .02}); g.col('#f6f9ff'); g.push().tr(-k * .08, .1, 0).rbox(1.42, .15, 1.56, .06, {b: .05}); g.pop(); g.pop(); }); g.pop(); glow.push([x + Math.sin(a) * 1.3, y + 1, z + Math.cos(a) * 1.3, 2.4, [1.3, .7, .28]]); });
      // 松樹：前面矮、後面高
      for (let i = 0, k = 0; k < 26 && i < 400; i++){ const a = r() * PI * 2, R = 7.2 + r() * 2.3, x = Math.sin(a) * R, z = Math.cos(a) * R; if (z > 5.2 && Math.abs(x) < 5.4) continue; if (Math.hypot(x - 6.7, z - .2) < 3 || Math.hypot(x + 3.7, z - 5.4) < 2.5 || Math.hypot(x - 3.9, z - 4.6) < 1.7) continue; g.push().tr(x, TH(x, z) - .08, z).ry(r() * 6); pine(g, (z < 0 ? 2.1 : 1.3) + r() * 1.2, true, i % 3 ? '#3f7f6a' : '#4a8f6f', i % 3 ? '#4c9a78' : '#59a37e'); g.pop(); k++; }
      // 路燈、雪人、長椅、禮物、枴杖糖、郵筒
      [[-1.5, 2.6], [1.7, 3.95], [4.7, 2.7], [-5.6, 2.7]].forEach(([x, z]) => { const y = TH(x, z) - .04; g.push().tr(x, y, z); lamp(g, 1.7); g.pop(); glow.push([x, y + 1.9, z, 3.2, [1.5, .9, .4]]); win.push([x, y + 1.88, z]); });
      g.push().tr(-6.6, TH(-6.6, 4.4) - .06, 4.4).ry(.75); snowegg(g, .82); g.pop();
      [[-.5, -.9, .62, '#5b7fc4', '#fbf6ea'], [2.6, -.6, .7, '#e2574a', '#f2c14e'], [.35, -.35, .5, '#f2c14e', '#e2574a'], [2.0, .15, .42, '#4c9a78', '#fbf6ea'], [3.2, -1.5, .54, '#9a7fc0', '#ffe08a']].forEach(([x, z, s, c, b]) => { g.push().tr(x, TH(x, z) - .02, z).ry(r() * 1.2 - .6); gift(g, s, s * .8, s, c, b); g.pop(); });
      [[-2.4, 2.35], [-4.35, 2.25]].forEach(([x, z]) => { g.push().tr(x, TH(x, z), z).ry(.3); candy(g, 1.15); g.pop(); });
      g.col('#d9483b'); g.push().tr(-1.75, TH(-1.75, 1.45), 1.45).ry(.35); g.cyl(.05, .05, .6, 8, false); g.push().tr(0, .72, 0).rbox(.36, .3, .5, .12, {b: .04}); g.pop(); g.col('#f6f9ff'); g.push().tr(0, .9, 0).rbox(.4, .08, .54, .03, {b: .03}); g.pop(); g.pop();
      g.push().tr(4.1, TH(4.1, 6.3) - .02, 6.3).ry(-.5); g.col('#a8703f'); [[.42, 0], [.42, .2], [.42, -.2]].forEach(([y, z]) => { g.push().tr(0, y, z).box(1.5, .06, .16, {b: .015}); g.pop(); }); [.66, .84].forEach(y => { g.push().tr(0, y, -.32).rx(-.16).box(1.5, .14, .05, {b: .015}); g.pop(); }); g.col('#3a2f3f'); [-.6, .6].forEach(x => { g.push().tr(x, .2, 0).box(.08, .42, .5, {b: .01}); g.pop(); }); g.pop();
    })));
    // 樹上的燈和你掛的吊飾
    const TX = {'star': '#ffd75e', 'bell': '#ffcf4a', 'ball': '#ff6b7a', 'cane': '#fff4ee', 'sock': '#e8564a', 'flake': '#a9dbf5'}, half = v => { let m = 0; [[2.35, .72, 2.5], [1.92, 2.05, 2.25], [1.46, 3.35, 2.0], [.98, 4.55, 2.5]].forEach(([R, y, hh]) => { if (v >= y && v <= y + hh) m = Math.max(m, R * Math.max(0, 1 - (v - y) / hh) ** .9); }); return m; };
    const bulbs = Array.from({length: 96}, (_, i) => { const t = i / 96, y = .95 + t * 5.4, a = t * PI * 13, R = half(y) * 1.03 + .04; return [T[0] + Math.sin(a) * R, T[1] + y, T[2] + Math.cos(a) * R, i % 5]; });
    const orn = Object.entries(o.orn || {}).slice(0, 24).map(([i, k]) => { i = +i; const t = (i + .5) / 24, y = 5.5 - t * 4.5, a = i * 2.39996 + .6, front = Math.sin(a) * 1.25, R = half(y) * 1.05 + .05; return {k, p: [T[0] + Math.sin(front) * R, T[1] + y, T[2] + Math.cos(front) * R], a: front}; });
    if (orn.length) N.push(node(G.build(g => orn.forEach(({k, p, a}) => { g.push().tr(...p).ry(a); g.col(TX[k] || '#ffd75e', .18); if (k === 'star') g.star(.2, .09, .07); else if (k === 'bell') g.push().tr(0, -.14, 0).lathe([[.17, 0], [.13, .06], [.1, .2], [.001, .27]], 14) && g.pop(); else if (k === 'cane') g.push().tr(-.06, -.2, 0) && (candy(g, .4), g.pop()); else if (k === 'sock') g.ext([[-.1, .2], [.08, .2], [.08, -.04], [.2, -.1], [.18, -.2], [-.04, -.2], [-.1, -.1]], .1, {b: .03}); else if (k === 'flake') [0, 1, 2].forEach(q => g.push().rz(q * PI / 3).box(.4, .05, .05, {b: .01}) && g.pop()); else g.sph(.17, 14, 10); g.pop(); }))));
    // 紙剪的雲，吊在天上
    // 一朵一塊：飛行的時候會慢慢轉向鏡頭（js/x25.js 的 cloudTurn），不然從旁邊看只剩兩條白白的邊
    const cloud = G.build(g => { const c = Geo.curve([[-1.5, -.3], [1.4, -.3], [1.75, .05], [1.3, .36], [.8, .3], [.45, .78], [-.25, .86], [-.62, .48], [-1.1, .52], [-1.6, .22]], 5, true); g.col('#dfe8f8'); g.ext(c, .22, {b: .06}); g.col('#f8fbff'); g.push().tr(.25, -.12, .2).sc(.7).ext(c, .22, {b: .06}); g.pop(); });
    [[-5.6, 6.4, -3.4, .82], [5.4, 7.2, -4.2, 1], [-6.6, 8.2, 1.8, .7], [2.6, 12.0, -1.8, .74], [.2, 9.6, -5.6, 1.1], [-2.8, 10.2, 3.6, .72], [3.8, 9.9, 1.4, .8]].forEach(([x, y, z, sc]) => N.push(node(cloud, {cloud: 1, at: [x, y, z], r0: Math.atan2(-x, -z) + PI, sc})));
    return {nodes: N, glow, win, bulbs, tree: T, top: [T[0], T[1] + TREE - .1, T[2]], TH};
  }

  /* ---------- 外面：水晶球的底座、你的桌子和房間 ---------- */
  const GL = {R: 11.3, y: 5.3};   // 玻璃球的半徑、中心高度（地面在 0）
  function outside(G, o = {}){
    const N = [];
    N.push(node(G.build(g => {
      g.col('#7a4a35'); g.lathe([[.01, -4.7], [9.6, -4.7], [10.2, -4.45], [10.2, -3.9], [9.5, -3.55], [8.9, -3.2], [8.75, -2.2], [9.0, -1.4], [9.7, -.95], [10.25, -.62]], 72); g.col('#e0b45a'); const rg = (r, y, w, k) => g.tube(Array.from({length: 73}, (_, i) => { const a = PI + i / 72 * PI * 2; return [Math.sin(a) * r, y, Math.cos(a) * r]; }), w, k); rg(10.12, -.34, .34, 10); rg(9.72, -3.72, .15, 8);   // 接縫在後面
      for (let i = 0; i < 24; i++){ if (i < 3 || i > 21) continue; const a = i / 24 * PI * 2, b = i % 2; g.col(b ? '#f2c14e' : '#e0b45a'); g.push().tr(Math.sin(a) * 8.93, -2.34, Math.cos(a) * 8.93).ry(a).rx(-.12); b ? g.star(.46, .21, .10) : g.push().sc(1, 1, .4).sph(.13, 10, 8).pop(); g.pop(); }
    })));
    // 桌面、桌布
    N.push(node(G.build(g => { g.col('#4a3346'); g.push().tr(0, -5.0, 0).cyl(46, 46, .3, 72); g.pop(); g.col('#8d3f45'); g.push().tr(0, -4.69, 0).disc(17.5, 72); g.pop(); g.col('#b86a5e'); g.push().tr(0, -4.67, 0); for (let i = 0; i < 72; i++){ const a = i / 72 * PI * 2, b = (i + .55) / 72 * PI * 2; g.quad([Math.sin(a) * 16.2, 0, Math.cos(a) * 16.2], [Math.sin(b) * 16.2, 0, Math.cos(b) * 16.2], [Math.sin(b) * 15.8, 0, Math.cos(b) * 15.8], [Math.sin(a) * 15.8, 0, Math.cos(a) * 15.8]); } g.pop(); }), {cast: false}));
    // 後面的窗戶和窗簾（從裡面看是極光）
    const back = G.build(g => { const z = -62; g.col('#2a2440'); g.push().tr(0, 60, z - 3).box(220, 190, 1, {b: 0}); g.pop(); g.col('#4a3040'); g.push().tr(0, 24, z).tr(0, 0, 1); [[0, 17, 40, 2], [0, -17, 40, 2], [-19, 0, 2, 36], [19, 0, 2, 36], [0, 0, 1.4, 34], [0, 0, 38, 1.4]].forEach(([x, y, w, h]) => { g.push().tr(x, y, 0).box(w, h, 1.6, {b: .2}); g.pop(); }); g.pop(); g.col('#2f4f86', .22); g.push().tr(0, 24, z - .4).box(38, 34, .4, {b: 0}); g.pop(); });
    N.push(node(back, {cast: false, bk: 1}));
    const cur = (x0, x1, c) => G.build(g => { const nx = 90, id = []; for (let j = 0; j <= 8; j++) for (let i = 0; i <= nx; i++){ const u = i / nx, v = j / 8, x = x0 + (x1 - x0) * u, a = u * PI * 2 * 9, z = -57 + Math.sin(a) * 1.5, dz = Math.cos(a) * 1.5 * 9 * PI * 2 / (x1 - x0), l = Math.hypot(1, dz); g.col(mixHex(c, '#3a2f7a', v * .5), .10 * (1 - v)); id.push(g.v(x, 46 - 62 * v, z, -dz / l, 0, 1 / l)); } for (let j = 0; j < 8; j++) for (let i = 0; i < nx; i++){ const a = j * (nx + 1) + i; g.I.push(id[a], id[a + nx + 1], id[a + 1], id[a + 1], id[a + nx + 1], id[a + nx + 2]); } });
    N.push(node(cur(-40, -13, '#2f9a9a'), {cast: false, bk: 1}), node(cur(13, 40, '#2f9a9a'), {cast: false, bk: 1}));
    N.push(node(G.build(g => { g.col('#ffd89a', .34); g.push().tr(18, 25, -40).sc(1, .86, 1).sph(5.0, 32, 20); g.pop(); g.col('#c98f4e', .14); for (let i = 1; i < 8; i++){ const a = -PI / 2 + i * PI / 8; g.push().tr(18, 25 + Math.sin(a) * 4.3, -40); g.tube(Array.from({length: 33}, (_, j) => [Math.sin(j / 32 * PI * 2) * (Math.cos(a) * 5.0 + .03), 0, Math.cos(j / 32 * PI * 2) * (Math.cos(a) * 5.0 + .03)]), .07, 5); g.pop(); } g.col('#5a3a30'); g.push().tr(18, 29, -40).cyl(1.1, 1.3, .7, 20); g.cyl(.1, .1, 60, 6, false); g.pop(); }), {cast: false, bk: 1}));
    const pl = card(G, 7.4, 1.9, (x, w, h) => { rrp(x, 4, 4, w - 8, h - 8, h * .22); const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#f6dc9a'); gr.addColorStop(1, '#d9a94e'); x.fillStyle = gr; x.fill(); x.strokeStyle = '#a8762a'; x.lineWidth = 5; x.stroke(); x.fillStyle = '#5a3420'; x.textAlign = 'center'; x.textBaseline = 'middle'; const L = o.plate || ['薯餅的小窩', '2026.12.25']; let z = h * .36; x.font = FT(L[0], z); while (x.measureText(L[0]).width > w * .84 && z > 16){ z -= 2; x.font = FT(L[0], z); } x.fillText(L[0], w / 2, h * .37); x.font = FT(L[1], h * .22); x.fillText(L[1], w / 2, h * .72); }, {k: 90});
    pl.M = M4.trs([0, -2.32, 9.35], 0, -.06); N.push(pl);
    const ball = G.build(g => { const y0 = -GL.y, a0 = Math.asin(Math.max(-1, y0 / GL.R)); g.lathe(Array.from({length: 37}, (_, i) => { const a = a0 + (PI / 2 - a0) * i / 36; return [Math.max(1e-5, Math.cos(a) * GL.R), Math.sin(a) * GL.R]; }), 72); });
    return {nodes: N, glass: {m: ball, M: M4.trs([0, GL.y, 0]), a: 1}, G: GL};
  }
  // 掛在你房間裡的燈串（從裡面看是星星）：幾條垂下來的線，上面一顆一顆
  function garland(){
    const out = [], C = [[1, .86, .55], [1, .72, .42], [.75, .88, 1], [1, .9, .75], [1, .62, .55]], r = rng(33);
    [[-34, 47, -9, 54, 6], [-11, 54, 12, 54, 6.5], [10, 54, 35, 46, 6], [-33, 33, -12, 39, 4.5], [13, 39, 33, 32, 4.5], [-36, 62, -10, 68, 7], [-12, 68, 14, 68, 7], [12, 68, 37, 61, 7], [-34, 20, -17, 25, 3.4], [18, 25, 34, 19, 3.4]].forEach(([x0, y0, x1, y1, sag], k) => { const n = 15, z = -52 + (k % 3) * 3; for (let i = 0; i <= n; i++){ const t = i / n; out.push({p: [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t - sag * 4 * t * (1 - t), z], c: C[(i + k) % 5], w: k, r: r()}); } });
    return out;
  }
  return {room, box, cookies, scarf, star, starlet, hat, town, outside, garland, card, bow, gift, node, rng, FT, rrp, BX, GL};
})();
