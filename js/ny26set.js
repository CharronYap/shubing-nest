/* ================= 跨年短片〈今年最後一張照片〉的道具（1203-164，2026-12-26） =================
   客廳用聖誕短片那一間（js/x25set.js 的 room({ny:1})：聖誕的東西收起來，換成金色和米白的紙）。這一檔是這次新做的：
   桌子、紙雕相機（快門鈕、單拍／連拍旋鈕、出照片的口）、紙星星和小棍子、墊腳的兩本書、構圖的紙、照片、手翻小書（封面、封底、一頁一頁、書背夾）、窗邊的長椅、時鐘、史努比的小帽子、兩隻立牌的背面。
   全部用 js/x25gl.js 的 X3.Geo 剪出來，沒有模型檔。單位跟客廳一樣：薯餅從正面看寬 1.87。 */
const NY26Set = (() => {
  'use strict';
  if (typeof X3 === 'undefined' || typeof X3Set === 'undefined') return null;
  const {Geo, M4, V, mixHex} = X3, {node, rng, card, rrp} = X3Set, PI = Math.PI;
  const GOLD = '#f0bd4a', CREAM = '#fbf6ea', TAN = '#d9b98c', INK = '#3a2f3f', TEAL = '#3f9aa5', CORAL = '#ff8a66';
  const TB = {x: 0, y: .66, z: 5.5, w: 4.7, d: 2.7};                     // 桌面：中心、高、寬、深
  const CAM = {p: [.12, TB.y, 4.78], s: 1};                              // 相機放在桌子靠娃娃那一邊，鏡頭朝牠們

  /* ---------- 桌子、長椅、墊腳的 ---------- */
  function table(G){
    return node(G.build(g => {
      const {x, y, z, w, d} = TB; g.push().tr(x, 0, z);
      g.col('#b77f52'); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => { g.push().tr(a * (w / 2 - .34), 0, b * (d / 2 - .32)).cyl(.1, .14, y - .1, 12); g.pop(); });
      g.col('#c98f5e'); g.push().tr(0, y - .19, 0).rx(-PI / 2).rbox(w - .5, d - .5, .16, .2, {b: .02}); g.pop();
      g.col('#dba877'); g.push().tr(0, y - .06, 0).rx(-PI / 2).rbox(w, d, .12, .42, {b: .035, side: '#b77f52'}); g.pop();
      // 桌墊：一塊米白的紙，邊邊剪成波浪
      g.col('#f3ead6'); g.push().tr(0, y + .008, 0).rx(-PI / 2); { const n = 96, p = Array.from({length: n}, (_, i) => { const a = i / n * PI * 2, c = Math.cos(a), s = Math.sin(a), q = 1 + .018 * Math.cos(i * PI / 2), k = 1 / Math.pow(Math.pow(Math.abs(c), 5) + Math.pow(Math.abs(s), 5), .2); return [c * k * (w / 2 - .28) * q, s * k * (d / 2 - .26) * q]; }); g.ext(p, .016, {b: .004, nob: 1}); } g.pop(); g.pop();
    }));
  }
  // 窗邊的長椅：下面兩個抽屜，上面一條坐墊
  function bench(G){
    return node(G.build(g => {
      g.push().tr(-.1, 0, -3.25); g.col('#a86f4c'); g.push().tr(0, .3, 0).box(5.3, .6, 1.25, {b: .03}); g.pop(); g.col('#bd8259'); [-1.75, 0, 1.75].forEach(x => { g.push().tr(x, .31, .63).rbox(1.6, .42, .05, .05, {b: .015}); g.pop(); }); g.col(GOLD); [-1.75, 0, 1.75].forEach(x => { g.push().tr(x, .33, .69).sph(.05, 10, 7); g.pop(); });
      g.col('#f0e3c8'); g.push().tr(0, .69, .02).rx(-PI / 2).rbox(5.3, 1.24, .18, .16, {b: .06}); g.pop(); g.col(GOLD); [-1.3, 1.3].forEach(x => { g.push().tr(x, .784, .02).rx(-PI / 2).ext(Geo.rr(.07, 1.2, .02), .008, {b: 0, nob: 1}); g.pop(); }); g.pop();
    }));
  }
  // 薯餅站的矮凳
  const stool = G => node(G.build(g => { g.col('#e8d2a8'); g.lathe([[.86, 0], [.9, .05], [.9, .4], [.86, .46]], 40); g.disc(.86, 40, .46, 1); g.col(GOLD); g.push().tr(0, .23, 0); g.lathe([[.905, -.05], [.925, 0], [.905, .05]], 40); g.pop(); g.col('#fbf6ea'); g.push().tr(0, .47, 0).disc(.74, 40, 0, 1); g.pop(); }));
  // 墊腳的兩本厚書
  function books(G){
    const mk = (w, h, d, c, r) => node(G.build(g => { g.col(c); g.push().tr(0, h - .025, 0).box(w, .05, d, {b: .012}); g.pop().push().tr(0, .025, 0).box(w, .05, d, {b: .012}); g.pop().push().tr(-w / 2 + .03, h / 2, 0).box(.06, h, d, {b: .012}); g.pop(); const n = 7; for (let i = 0; i < n; i++){ g.col(i % 2 ? '#fffaf0' : '#eee2c8'); const y = .05 + (h - .1) * (i + .5) / n; g.push().tr(.03, y, 0).box(w - .1, (h - .1) / n, d - .08, {b: 0}); g.pop(); } g.col(r); g.push().tr(0, h + .004, 0).rx(-PI / 2).ext(Geo.rr(w * .72, d * .7, .05), .01, {b: 0, nob: 1}); g.pop(); g.col(GOLD); g.push().tr(0, h + .012, 0).rx(-PI / 2).star(d * .17, d * .075, .02); g.pop(); }));
    return [mk(1.75, .3, .92, '#c9573f', '#dd7257'), mk(1.55, .27, .84, '#2f7f8b', '#4fa3ad')];
  }

  /* ---------- 紙雕相機 ----------
     自己的座標：鏡頭朝 -z（對著娃娃），背面朝 +z（對著你）。快門鈕、旋鈕另外一塊，才能按、能轉 */
  function camera(G){
    const W = 1.36, H = .82, D = .5;
    const body = node(G.build(g => {
      g.col(CREAM); g.push().tr(0, .06, 0).rbox(W, .12, D + .02, .05, {b: .02}); g.pop();
      g.col(TEAL); g.push().tr(0, H * .46, 0).rbox(W + .03, H * .62, D + .03, .1, {b: .03}); g.pop();
      g.col('#358591'); { const r = rng(4); for (let i = 0; i < 54; i++){ const x = (r() - .5) * W * .92, y = H * .46 + (r() - .5) * H * .5; if (Math.abs(x) < .42 && y > .1) continue; [-1, 1].forEach(k => { g.push().tr(x, y, k * (D / 2 + .017)).sc(1, .7, .2).sph(.018, 6, 4); g.pop(); }); } }   // 皮革的顆粒
      g.col(CREAM); g.push().tr(0, H * .89, 0).rbox(W, H * .24, D, .07, {b: .025}); g.pop();
      g.push().tr(-.02, H * 1.1, 0).ext([[-.26, -.1], [.26, -.1], [.17, .13], [-.17, .13]], D * .86, {b: .03}); g.pop();   // 上面觀景窗的小屋頂
      g.col(GOLD); g.push().tr(-.02, H * 1.245, 0).box(.16, .03, .3, {b: .008}); g.pop();
      // 鏡頭：一圈一圈往前（-z）
      g.push().tr(0, H * .5, -D / 2).ry(PI).rx(PI / 2); g.col('#efe6d2'); g.cyl(.36, .36, .1, 36); g.col(INK); g.cyl(.31, .31, .22, 36); g.col(GOLD); g.push().tr(0, .2, 0).cyl(.315, .315, .045, 36); g.pop(); g.col('#4a3f52'); g.cyl(.25, .25, .34, 32); g.col('#26304f'); g.push().tr(0, .345, 0).disc(.2, 30, 0, 1); g.pop(); g.col('#5b74b0'); g.push().tr(-.06, .35, -.05).disc(.07, 18, 0, 1); g.pop(); g.pop();
      // 正面：閃光燈、觀景窗。背面：觀景窗、紙做的小螢幕框、出照片的口
      g.col('#fff3cf'); g.push().tr(-.46, H * .86, -D / 2 - .012).rbox(.26, .15, .03, .03, {b: .008}); g.pop(); g.col('#26304f'); g.push().tr(-.02, H * 1.1, -D * .43 - .01).rbox(.2, .13, .02, .02, {b: .005}); g.pop().push().tr(-.02, H * 1.1, D * .43 + .01).rbox(.2, .13, .02, .02, {b: .005}); g.pop();
      g.col('#efe6d2'); g.push().tr(0, H * .5, D / 2 + .02).rbox(.96, .34, .03, .05, {b: .012}); g.pop(); g.col(INK); g.push().tr(0, H * .5, D / 2 + .038).rbox(.82, .075, .012, .03, {b: .003}); g.pop();
      g.col(CORAL); g.push().tr(0, H * .5 + .115, D / 2 + .04).box(.5, .028, .01, {b: 0}); g.pop();
      // 背帶的環、旋鈕和快門下面的座
      g.col(GOLD); [-1, 1].forEach(k => { g.push().tr(k * (W / 2 + .035), H * .84, 0).rx(PI / 2); g.tube(Array.from({length: 17}, (_, i) => [Math.cos(i / 16 * PI * 2) * .055, 0, Math.sin(i / 16 * PI * 2) * .055]), .014, 6); g.pop(); }); g.push().tr(.46, H * 1.01, 0).cyl(.17, .165, .045, 30); g.pop();
    }));
    const btn = node(G.build(g => { g.col('#e2574a'); g.cyl(.115, .11, .085, 28); g.col('#f07c68'); g.push().tr(0, .086, 0).disc(.085, 26, 0, 1); g.pop(); })); btn.at = [.46, H * 1.01 + .045, 0];
    // 旋鈕：一圈齒，上面一張圖示（一張照片／三張疊在一起），跟著轉
    const dial = node(G.build(g => { g.col('#efe0bd'); const n = 22; g.ext(Array.from({length: n * 2}, (_, i) => { const a = i / (n * 2) * PI * 2, r = i % 2 ? .205 : .19; return [Math.cos(a) * r, Math.sin(a) * r]; }), .1, {b: .015, side: '#c9a86a'}); })); dial.at = [-.44, H * 1.01 + .05, 0];
    const icon = card(G, .34, .34, (x, w, h) => {
      x.fillStyle = '#fbf6ea'; x.beginPath(); x.arc(w / 2, h / 2, w / 2 - 1, 0, 7); x.fill(); const pic = (cx, cy, s, r) => { x.save(); x.translate(cx, cy); x.rotate(r); x.fillStyle = '#3f9aa5'; rrp(x, -s, -s * .78, s * 2, s * 1.56, s * .2); x.fill(); x.fillStyle = '#fffaf0'; rrp(x, -s * .74, -s * .54, s * 1.48, s * .92, s * .1); x.fill(); x.fillStyle = '#ff8a66'; x.beginPath(); x.arc(0, -s * .06, s * .26, 0, 7); x.fill(); x.restore(); };
      // 一張在上半圈（朝著你），三張疊在下半圈：轉半圈就換過來
      pic(w * .5, h * .73, w * .135, 0); x.save(); x.translate(w / 2, h / 2); x.rotate(PI); x.translate(-w / 2, -h / 2); pic(w * .405, h * .69, w * .115, -.18); pic(w * .5, h * .725, w * .115, 0); pic(w * .595, h * .76, w * .115, .18); x.restore();
    }, {k: 760});
    const mark = node(G.build(g => { g.col('#e2574a'); g.push().tr(0, .02, 0).rx(-PI / 2).ext([[-.035, -.03], [.035, -.03], [0, .035]], .02, {b: .003}); g.pop(); })); mark.at = [-.44, H * 1.01 + .02, .235];
    const set = (M, st) => { body.M = M; btn.M = M4.mul(M, M4.trs([btn.at[0], btn.at[1] - .05 * st.press, 0])); const q = M4.mul(M, M4.trs(dial.at, st.dial, -PI / 2)); dial.M = q; icon.M = M4.mul(q, M4.trs([0, 0, .054])); mark.M = M4.mul(M, M4.trs(mark.at)); };
    return {nodes: [body, btn, dial, icon, mark], set, W, H, D, btn, top: [.46, H * 1.12, 0], slot: [0, H * .5, D / 2 + .05]};
  }

  /* ---------- 星星 ---------- */
  function star(G){
    const s = node(G.build(g => { g.col(GOLD, .16); g.star(.36, .155, .085); g.col('#f7d273', .16); g.push().tr(0, 0, .02).star(.2, .086, .085); g.pop(); })), stick = node(G.build(g => { g.col('#d9b98c'); g.cyl(.022, .022, 1.3, 8); }));
    return {s, stick};
  }
  // 從手到星星的小棍子：棍子的上端在星星後面，經過手，剩下的在手下面
  const stickM = (star, hand) => { const d = V.nrm(V.sub(star, hand)), b = V.sub(star, V.mul(d, 1.3)), z = V.nrm(V.crs(Math.abs(d[0]) > .9 ? [0, 0, 1] : [1, 0, 0], d)), x = V.crs(d, z); return new Float32Array([x[0], x[1], x[2], 0, d[0], d[1], d[2], 0, z[0], z[1], z[2], 0, b[0], b[1], b[2], 1]); };

  /* ---------- 構圖的紙：史努比畫的，每一隻都站得好好的 ---------- */
  function plan(G){
    const blob = (x, cx, by, w, h, c, o = {}) => { x.fillStyle = c; x.beginPath(); x.moveTo(cx - w / 2, by); x.bezierCurveTo(cx - w * .56, by - h * .9, cx - w * .3, by - h, cx, by - h); x.bezierCurveTo(cx + w * .3, by - h, cx + w * .56, by - h * .9, cx + w / 2, by); x.closePath(); x.fill(); x.lineWidth = 3; x.strokeStyle = 'rgba(58,47,63,.62)'; x.stroke(); if (o.ear){ x.fillStyle = o.ear; [-1, 1].forEach(k => { x.beginPath(); x.ellipse(cx + k * w * .4, by - h * .66, w * .13, h * .26, k * .3, 0, 7); x.fill(); x.stroke(); }); } x.fillStyle = '#3a2f3f'; [-1, 1].forEach(k => { x.beginPath(); x.arc(cx + k * w * .15, by - h * (o.e || .62), 3.4, 0, 7); x.fill(); }); x.beginPath(); x.lineWidth = 2.6; x.arc(cx, by - h * (o.e || .62) + 5, w * .1, .2, PI - .2); x.stroke(); };
    const c = card(G, 1.5, 1.14, (x, w, h) => {
      rrp(x, 2, 2, w - 4, h - 4, 10); x.fillStyle = '#fffaf0'; x.fill(); x.lineWidth = 2; x.strokeStyle = 'rgba(63,154,165,.34)'; x.setLineDash([9, 8]); [1 / 3, 2 / 3].forEach(k => { x.beginPath(); x.moveTo(w * .07, h * (.08 + k * .84)); x.lineTo(w * .93, h * (.08 + k * .84)); x.moveTo(w * (.07 + k * .86), h * .08); x.lineTo(w * (.07 + k * .86), h * .92); x.stroke(); }); x.setLineDash([]); x.strokeStyle = 'rgba(58,47,63,.55)'; x.lineWidth = 3; x.strokeRect(w * .07, h * .08, w * .86, h * .84);
      const u = w / 100; blob(x, 26 * u, 58 * u, 21 * u, 23 * u, '#79b89a'); blob(x, 74 * u, 58 * u, 20 * u, 19 * u, '#e5cc93'); blob(x, 50 * u, 54 * u, 20 * u, 25 * u, '#a9683c'); blob(x, 33 * u, 65 * u, 18 * u, 17 * u, '#cda493'); blob(x, 67 * u, 65 * u, 13 * u, 18 * u, '#fffdf8', {ear: '#3a3340'}); blob(x, 20 * u, 68 * u, 10 * u, 11 * u, '#5c6588'); blob(x, 43.5 * u, 69 * u, 7 * u, 9 * u, '#fff3e4'); blob(x, 51 * u, 69 * u, 7 * u, 7 * u, '#eec6d2'); blob(x, 81 * u, 69 * u, 9 * u, 11 * u, '#f2c94e');
      x.fillStyle = '#f0bd4a'; x.beginPath(); for (let i = 0; i < 10; i++){ const a = -PI / 2 + i * PI / 5, r = (i % 2 ? 2.4 : 5.6) * u; x.lineTo(50 * u + Math.cos(a) * r, 21 * u + Math.sin(a) * r); } x.closePath(); x.fill(); x.stroke();
    }, {k: 420});
    return c;
  }

  /* ---------- 照片：一張厚紙、白邊、中間是剛剛拍到的那一格 ---------- */
  const PW = 1.04, PH = .81, PT = .012;                                  // 照片、書頁一樣大（一張 4:3 的照片加白邊）；PT：一張多厚
  const quad = (G, w, h, z = 0, u = [0, 0, 1, 1]) => G.mesh({P: [-w / 2, -h / 2, z, w / 2, -h / 2, z, w / 2, h / 2, z, -w / 2, h / 2, z], N: [0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1], U: [u[0], u[3], u[2], u[3], u[2], u[1], u[0], u[1]], I: [0, 1, 2, 0, 2, 3]});
  function photos(G, texs){
    const m = quad(G, PW, PH), edge = G.build(g => { g.col('#f6f0e2'); g.push().tr(0, 0, -PT / 2 - .001).box(PW, PH, PT, {b: .002}); g.pop(); });
    return texs.map((t, i) => { const a = {m, tex: t, mode: 2, M: M4.id(), fuzz: 0, tint: [.62, .62, .62, .42], cast: false}, b = {m: edge, M: M4.id()}; return {i, a, b, set(M){ a.M = M; b.M = M; }, vis(v){ a.vis = v; b.vis = v; }}; });
  }

  /* ---------- 手翻小書 ----------
     書自己的座標：平躺著，書背在 x＝0，右邊是還沒翻的，左邊是翻過去的；y 往上是厚度，照片的上緣朝 -z。
     翻的那幾頁是會彎的紙：把一頁切成一條一條，手拿的那一邊先起來，靠書背的慢慢跟上，長度不變。 */
  const NX = 14, SL = 6;                                                 // NX：一頁切幾條；SL：同時最多幾頁在空中
  function book(G, texs){
    const n = texs.length, th = n * PT, cw = PW + .05, ch = PH + .08, ct = .035;
    const cover = (front) => node(G.build(g => {   // 封面、封底：厚紙板，圓角；書背那邊貼一條深一點的
      g.col(front ? '#dcc096' : '#cfae80'); g.push().tr(cw / 2 - .02, 0, 0).rx(-PI / 2).rbox(cw, ch, ct, .05, {b: .008, side: '#b08d5c'}); g.pop(); g.col('#b98a57'); g.push().tr(.045, ct / 2 + .003, 0).rx(-PI / 2).ext(Geo.rr(.13, ch - .004, .02), .008, {b: 0}); g.pop();
      if (front){ g.col('#f6ecd6'); g.push().tr(cw / 2 + .05, ct / 2 + .004, 0).rx(-PI / 2).ext(Geo.rr(.62, .62, .1), .01, {b: .002}); g.pop(); g.col('#c79c62'); g.push().tr(cw / 2 + .05, ct / 2 + .01, 0).rx(-PI / 2); const o = Geo.rr(.55, .55, .08), q = Geo.rr(.525, .525, .07); for (let i = 0; i < o.length; i++){ const j = (i + 1) % o.length; g.quad([...o[i], 0], [...o[j], 0], [...q[j], 0], [...q[i], 0]); } g.pop(); }
    }));
    const front = cover(1), back = cover(0);
    // 還沒翻的那一疊、翻過去的那一疊：一張張紙邊看得出來。高度用縮放（y）
    const stack = G.build(g => { for (let i = 0; i < 12; i++){ g.col(i % 2 ? '#fffaf0' : '#e9dcc0'); const s = ((i * 37) % 7 - 3) * .0016; g.push().tr(PW / 2 + .02 + s, (i + .5) / 12, 0).box(PW, 1 / 12, PH, {b: 0}); g.pop(); } });
    const right = node(stack), left = node(stack), top = {m: G.mesh({P: [0, 0, PH / 2, PW, 0, PH / 2, PW, 0, -PH / 2, 0, 0, -PH / 2], N: [0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], U: [0, 1, 1, 1, 1, 0, 0, 0], I: [0, 1, 2, 0, 2, 3]}), mode: 2, M: M4.id(), fuzz: 0, tint: [.62, .62, .62, .42], cast: false};
    // 書背夾：一個金色的長尾夾
    const clip = node(G.build(g => { g.col(GOLD); const h = th + ct * 2 + .03; g.push().tr(-.035, 0, 0).box(.03, h, .34, {b: .006}); g.pop(); [-1, 1].forEach(k => { g.push().tr(-.005, k * h / 2, 0).box(.075, .02, .34, {b: .006}); g.pop(); }); g.tube(Geo.curve([[-.05, h * .3, -.1], [-.13, h * .34, -.09], [-.2, h * .1, -.03], [-.2, h * .1, .03], [-.13, h * .34, .09], [-.05, h * .3, .1]], 5), .012, 6); }));
    // 空中的頁：正面照片、背面白紙，各一張網格（同一個形狀、反過來繞）
    const strip = (rev) => { const P = [], N = [], U = [], I = []; for (let i = 0; i <= NX; i++) for (let j = 0; j < 2; j++){ P.push(i / NX * PW, 0, (j ? -1 : 1) * PH / 2); N.push(0, rev ? -1 : 1, 0); U.push(i / NX, j ? 0 : 1); } for (let i = 0; i < NX; i++){ const a = i * 2; rev ? I.push(a, a + 3, a + 2, a, a + 1, a + 3) : I.push(a, a + 2, a + 3, a, a + 3, a + 1); } return {P, N, U, I}; };
    const paper = (() => { const c = document.createElement('canvas'); c.width = c.height = 8; const x = c.getContext('2d'); x.fillStyle = '#f7f1e3'; x.fillRect(0, 0, 8, 8); return G.tex(c); })();
    const slots = Array.from({length: SL}, () => ({f: {m: G.mesh(strip(0)), mode: 2, M: M4.id(), fuzz: 0, cull: 1, vis: false, tint: [.62, .62, .62, .42], tex: texs[0]}, b: {m: G.mesh(strip(1)), mode: 2, M: M4.id(), fuzz: 0, cull: 1, vis: false, tint: [.9, .9, .9, .1], tex: paper, cast: false}}));
    // u：0 還躺在右邊，1 躺在左邊。base：從哪個高度起來、落在哪個高度
    const bend = (sl, u, y0, y1) => {
      const L = .62, P = [], N = [], dx = PW / NX, at = s => { const q = Math.max(0, Math.min(1, u * (1 + L) - L * (1 - s))); return PI * q * q * (3 - 2 * q); }; let x = 0, y = y0 + (y1 - y0) * u; const pts = [[x, y]]; const an = [at(0)];
      for (let i = 1; i <= NX; i++){ const a = at((i - .5) / NX); x += Math.cos(a) * dx; y += Math.sin(a) * dx; const lo = x >= 0 ? y0 : y1; pts.push([x, Math.max(lo + .002, y)]); an.push(at(i / NX)); }
      pts.forEach((p, i) => { const a = an[i], nx = -Math.sin(a), ny = Math.cos(a); for (let j = 0; j < 2; j++){ P.push(p[0], p[1], (j ? -1 : 1) * PH / 2); N.push(nx, ny, 0); } });
      G.redo(sl.f.m, g => { g.P = P; g.N = N; }); G.redo(sl.b.m, g => { g.P = P; g.N = N.map(v => -v); });
    };
    const nodes = [back, right, left, top, front, clip, ...slots.flatMap(s => [s.f, s.b])];
    /* st：{open 封面翻開多少 0～1，pos 翻到第幾頁（小數），turn[i] 每一頁現在翻了多少} */
    const st = {open: 0, pos: 0, turn: new Float32Array(n), star: null, spread: 1};
    const lay = M => {
      let r = 0; while (r < n - 1 && st.turn[r] > .001) r++;               // r：右邊最上面那一頁
      let l = 0; while (l < n - 1 && st.turn[l] > .999) l++;               // l：左邊躺平了幾頁
      const hR = (n - r) * PT, hL = l * PT, s = M4.scale3; back.M = M4.mul(M, M4.trs([0, ct / 2, 0]));
      right.M = M4.mul(M, s([0, ct, 0], 1, Math.max(.004, hR), 1)); top.M = M4.mul(M, M4.trs([.02, ct + hR + .0015, 0])); top.tex = texs[r]; top.vis = st.open > .02;
      left.vis = l > 0; const lc = M4.mul(M, M4.trs([0, 0, 0])); if (l) left.M = M4.mul(lc, s([0, ct, 0], -1, hL, -1));
      // 封面：關著的時候在最上面；翻開繞著書背轉過去，躺在左邊最下面
      const o = st.open, a = o * PI, hy = (ct * 1.5 + n * PT) * (1 - o) + ct * .5 * o; front.M = M4.mul(M, M4.trs([0, hy, 0], 0, 0, a));
      clip.M = M4.mul(M, M4.trs([-.01, ct + n * PT / 2, 0]));
      let k = 0; for (let i = 0; i < n && k < SL; i++){ const u = st.turn[i]; if (u <= .001 || u >= .999) continue; const q = slots[k++]; q.f.vis = q.b.vis = true; q.f.tex = texs[i]; q.f.M = q.b.M = M4.mul(M, M4.trs([.02, 0, 0])); bend(q, u, ct + (n - i) * PT + .002, ct + i * PT + .002); } for (; k < SL; k++) slots[k].f.vis = slots[k].b.vis = false;
    };
    const vis = v => { nodes.forEach(q => { q.vis = v; }); };
    return {nodes, st, lay, vis, n, front, back, clip, right, th: th + ct * 2, ct, cw, ch, SL, starAt: [cw / 2 + .05, ct / 2 + .02, 0], stackH: th};
  }

  /* ---------- 牆上、頭上的 ---------- */
  // 紙摺的扇花：一圈一圈的摺痕
  const rosette = (g, R, c0, c1, n = 22) => { for (let i = 0; i < n * 2; i++){ const a = i / (n * 2) * PI * 2, b = (i + 1) / (n * 2) * PI * 2, z0 = i % 2 ? .07 : 0, z1 = i % 2 ? 0 : .07; g.col(i % 2 ? c0 : c1); g.tri([0, 0, .035], [Math.cos(a) * R, Math.sin(a) * R, z0], [Math.cos(b) * R, Math.sin(b) * R, z1]); } g.col(CREAM); g.push().tr(0, 0, .06).ext(Geo.ell(R * .26, R * .26, 24), .03, {b: .006}); g.pop(); g.col(GOLD); g.push().tr(0, 0, .085).star(R * .19, R * .083, .03); g.pop(); };
  function wall(G){
    const wz = -4.2, N = [];
    N.push(node(G.build(g => {
      [[-2.55, 7.15, .62, 0], [2.5, 7.2, .56, 1], [-3.2, 6.45, .36, 1], [3.15, 6.55, .4, 0], [-1.95, 7.75, .38, 1], [1.85, 7.8, .34, 0]].forEach(([x, y, r, k]) => { g.push().tr(x, y, wz + .1); rosette(g, r, k ? '#f3d58c' : '#e9b949', k ? '#fff6df' : '#f7dc95'); g.pop(); });
      // 窗戶上面一串金色和米白的圓片
      const P = t => [-2.3 + 4.6 * t, 7.0 - .5 * 4 * t * (1 - t), wz + .2]; g.col(CREAM); g.tube(Array.from({length: 21}, (_, i) => P(i / 20)), .014, 5); for (let i = 0; i < 11; i++){ const p = P((i + .5) / 11); g.col(i % 2 ? GOLD : CREAM); g.push().tr(p[0], p[1] - .16, p[2]); i % 3 === 1 ? g.star(.17, .075, .04) : g.ext(Geo.ell(.13, .13, 20), .025, {b: .005}); g.pop(); }
    })));
    return N;
  }
  function clock(G){
    const p = [3.75, 5.72, -4.05], face = node(G.build(g => { g.push().tr(...p); g.col('#8a5a45'); g.ext(Geo.ell(.62, .62, 44), .14, {b: .03}); g.col('#fffaf0'); g.push().tr(0, 0, .07).ext(Geo.ell(.51, .51, 40), .03, {b: .004}); g.pop(); for (let i = 0; i < 12; i++){ const a = i * PI / 6; g.col(i % 3 ? '#c9a86a' : '#3a2f3f'); g.push().tr(Math.sin(a) * .42, Math.cos(a) * .42, .09).rz(-a).box(i % 3 ? .024 : .04, i % 3 ? .05 : .09, .014, {b: 0}); g.pop(); } g.pop(); }));
    const hand = (l, w, c) => node(G.build(g => { g.col(c); g.push().tr(0, l / 2 - .04, 0).rbox(w, l, .016, w / 2, {b: .003}); g.pop(); })), h = hand(.27, .05, INK), m = hand(.38, .036, '#e2574a');
    const set = min => { const M = z => [p[0], p[1], p[2] + z]; h.M = M4.trs(M(.11), 0, 0, -(min / 60 % 12) * PI / 6); m.M = M4.trs(M(.128), 0, 0, -(min % 60) * PI / 30); };   // min：從 12 點起算幾分鐘
    set(-35); return {nodes: [face, h, m], set, p};
  }
  // 史努比的小帽子：尖尖的紙帽
  const hat = G => G.build(g => { g.lathe([[.47, 0], [.001, 1.05]], 32, {}); g.col(CREAM); g.tube(Array.from({length: 33}, (_, i) => { const a = i / 32 * PI * 2; return [Math.sin(a) * .47, .02 + .03 * Math.cos(a * 8), Math.cos(a) * .47]; }), .06, 7); g.push().tr(0, 1.05, 0).sph(.13, 12, 8); g.pop(); g.col(CREAM); [[.33, .3, .3], [-.3, .42, .28], [.05, .62, .22]].forEach(([x, y, z]) => { g.push().tr(x, y, z * 1.0).ry(Math.atan2(x, z)).star(.09, .04, .03); g.pop(); }); });
  // 兩隻立牌的背面：照片只有正面，從後面看要是紙板，才不會背對著你還有臉
  function backs(G, d, draw){
    const c = document.createElement('canvas'); c.width = c.height = 512; return G.img(typeof SPR !== 'undefined' && SPR[d.id] ? SPR[d.id] : `img/${d.id}.png`).then(im => { const x = c.getContext('2d'); x.drawImage(im, 0, 0, 512, 472); x.globalCompositeOperation = 'source-atop'; draw(x); return {n: {m: d.m, tex: G.tex(c), mode: 2, M: M4.id(), vis: false}, loc: M4.trs([0, 0, -.014]), k: 0}; });   // 同一塊紙板往後挪一點點：從前面看被正面蓋住，從後面看就是這一面
  }
  // 房間的另一頭：只有從窗戶往回看的時候才開
  const far = G => node(G.build(g => { g.push().tr(0, 0, 11.4).ry(PI); g.col('#e4d2cc'); g.push().tr(0, 5.8, -.1).box(16, 11.8, .2, {b: 0}); g.pop(); g.col('#a5bdb6'); g.push().tr(0, 1.06, .05).box(16, 2.1, .1, {b: 0}); g.pop(); for (let i = 0; i < 15; i++){ g.col('#b3c9c2'); g.push().tr(-7 + i, 1.02, .12).rbox(.8, 1.62, .06, .06, {b: .02}); g.pop(); } g.col('#8a5a45'); g.push().tr(0, 2.16, .13).box(16, .14, .16, {b: .02}); g.pop();
    // 一個矮櫃、檯燈、掛著的扇花
    g.push().tr(-2.4, 0, .75); g.col('#a86f4c'); g.push().tr(0, .75, 0).box(3.2, 1.5, 1, {b: .03}); g.pop(); g.col('#bd8259'); [-.8, .8].forEach(x => { g.push().tr(x, .78, .51).rbox(1.4, 1.1, .05, .06, {b: .02}); g.pop(); }); g.col(CREAM); g.push().tr(-.9, 1.5, 0).cyl(.22, .16, .5, 16); g.pop(); g.col('#ffe2a0', .85); g.push().tr(-.9, 2.0, 0).cyl(.55, .34, .6, 24, false); g.pop(); g.pop(); [[1.6, 4.6, .7, 0], [2.8, 5.3, .5, 1], [-3.6, 5.4, .55, 1], [-2.2, 4.7, .42, 0]].forEach(([x, y, r, k]) => { g.push().tr(x, y, .06); rosette(g, r, k ? '#f3d58c' : '#e9b949', k ? '#fff6df' : '#f7dc95'); g.pop(); }); g.pop(); }));

  M4.scale3 = (p, x, y, z) => new Float32Array([x, 0, 0, 0, 0, y, 0, 0, 0, 0, z, 0, p[0], p[1], p[2], 1]);
  return {TB, CAM, PW, PH, PT, table, bench, stool, books, camera, star, stickM, plan, photos, book, wall, clock, hat, backs, far, quad};
})();
