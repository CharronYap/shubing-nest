/* 夢獸：地面。整個世界是一床縫起來的被子：草地是綠布、路是米色棉布、水是藍緞、跳台是摺起來的被子邊。
   M.TER：每一種地面能不能走；M.TH：每個地方的顏色；M.drawGround：把一塊（n×n 格）畫到畫布上。 */
(function(M){
// iOS 16 以前的 Safari 沒有 roundRect，補一個（四個角一樣圓）
if (typeof CanvasRenderingContext2D !== 'undefined' && !CanvasRenderingContext2D.prototype.roundRect) CanvasRenderingContext2D.prototype.roundRect = function(x, y, w, h, r){ r = Math.max(0, Math.min(Array.isArray(r) ? r[0] : r || 0, Math.abs(w) / 2, Math.abs(h) / 2)); this.moveTo(x + r, y); this.arcTo(x + w, y, x + w, y + h, r); this.arcTo(x + w, y + h, x, y + h, r); this.arcTo(x, y + h, x, y, r); this.arcTo(x, y, x + w, y, r); this.closePath(); };
'use strict';
const mix = M.K.mix;
/* 地面代號。s＝擋路、w＝水（要泡澡桶）、e＝會遇到夢獸、j＝跳台（只能往那個方向跳） */
M.TER = {
  '.': {}, ',': {}, ':': {}, '"': {e: 'g'}, 'T': {s: 1}, 'X': {s: 1}, 'C': {s: 1}, '~': {w: 1, e: 'w'}, 's': {}, 'm': {slow: 1}, 'i': {ice: 1}, '=': {}, 'v': {j: 'd'}, '<': {j: 'l'}, '>': {j: 'r'},
  'F': {s: 1}, 'R': {s: 1}, 'f': {}, 'b': {s: 1, cut: 1}, 'L': {s: 1}, 'p': {}, 'M': {s: 1},
  '#': {s: 1}, '_': {}, 'W': {s: 1}, 'c': {}, 'g': {e: 'c'}, 'V': {s: 1}, ' ': {s: 1},
};
M.TH = {
  grass: {a: '#aadd86', b: '#a1d57d', st: '#d6f2ba', tg: '#74c26d', tu: 0, p: '#f4e2c0', pe: '#d3b486', tree: 'tree'},
  town: {a: '#b4e08f', b: '#acda87', st: '#dff5c4', tg: '#74c26d', tu: 0, p: '#f7e7c9', pe: '#dcbf92', tree: 'tree'},
  forest: {a: '#8fcb8c', b: '#86c384', st: '#c2e9b9', tg: '#5aa972', tu: 0, p: '#e6d3ac', pe: '#bd9d72', tree: 'yarn'},
  slope: {a: '#c3e38c', b: '#bbdc83', st: '#e8f7c6', tg: '#8ebf5c', tu: 0, p: '#f4e2c0', pe: '#d3b486', tree: 'treeb'},
  beach: {a: '#b9e0a4', b: '#b0d99b', st: '#def4cf', tg: '#74c26d', tu: 0, p: '#f7ecd2', pe: '#dcc59a', tree: 'tree'},
  mud: {a: '#d6bd90', b: '#cfb486', st: '#efe0bd', tg: '#a98f5c', tu: 5, p: '#b98d62', pe: '#96704a', tree: 'tree'},
  cotton: {a: '#d3e8a8', b: '#cbe29e', st: '#f3fadb', tg: '#a5c46c', tu: 3, p: '#f4e6cc', pe: '#d6bc92', tree: 'cotton'},
  snow: {a: '#f4f9ff', b: '#eaf2fd', st: '#ffffff', tg: '#cfdff0', tu: 4, p: '#d8e6f7', pe: '#b3c9e6', tree: 'pines', deco: '#c5d8ee'},
  city: {a: '#dfe9fb', b: '#d6e2f8', st: '#ffffff', tg: '#b9cdf0', tu: 4, p: '#fffaf2', pe: '#b9c3e6', tree: 'treeb', deco: '#b9c8ea'},
  vroad: {a: '#cfc2ea', b: '#c7b9e5', st: '#ebe3fa', tg: '#9d8cc8', tu: 2, p: '#efe6f8', pe: '#a999d0', tree: 'pine', deco: '#b3a3dc'},
  star: {a: '#9f9bdc', b: '#9692d6', st: '#cfccf5', tg: '#7a76c0', tu: 2, p: '#e6e2fb', pe: '#7f7ac4', tree: 'pine', deco: '#ffe9a8'},
  cave: {a: '#a89cc0', b: '#a094ba', st: '#c5bbd8', tg: '#8a7ea8', tu: 2, p: '#c5b9d6', pe: '#8a7ea8', wall: '#5e5278', face: '#83759e', deco: '#8f83ab'},
  cavem: {a: '#c0a07c', b: '#b89873', st: '#dcc4a2', tg: '#9a7a54', tu: 5, p: '#d6bd96', pe: '#94744e', wall: '#6a4c38', face: '#94705080'.slice(0, 7), deco: '#a5845f'},
  spa: {a: '#cbdfa2', b: '#c3d898', st: '#ecf6d0', tg: '#93b862', tu: 0, p: '#e9dccb', pe: '#bda88e', tree: 'tree', deco: '#dfeab8', wa: '#a6e3dd', wd: '#74c2c0', we: '#f6fffc'},   // 柚子溫泉（map7.js）
  // 浴缸號出航（map6.js）：沙發島、沙發縫、點心盒島、浴缸號。wa／wd／we 是地毯海的顏色（水面、陰影、邊）
  sofa: {a: '#f6bcc6', b: '#f2b2bd', st: '#ffe9ed', tg: '#e39aa9', tu: 6, p: '#fff0d2', pe: '#dcb98c', tree: 'sofat', deco: '#ffe3e8', wall: '#dd8b9b', face: '#b9647a', wa: '#5f7fd0', wd: '#4866b6', we: '#dfe8ff'},
  gap: {a: '#8d5a6c', b: '#855466', st: '#b07c8c', tg: '#6c4052', tu: 6, p: '#a87484', pe: '#6c4052', wall: '#d27f90', face: '#9c4f64', deco: '#c08a9a'},
  snack: {a: '#f8e6c2', b: '#f4deb4', st: '#fffaf0', tg: '#e0b070', tu: 7, p: '#fffaf0', pe: '#dcb98c', tree: 'cookt', deco: '#edcb94', wall: '#8fc6ee', face: '#5f9cca', wa: '#5f7fd0', wd: '#4866b6', we: '#dfe8ff'},
  deck: {a: '#f8fbff', b: '#eef4fb', st: '#cfdcec', tg: '#cfdcec', tu: 4, p: '#f6e3c4', pe: '#cfb58a', tree: 'pine', deco: '#dbe6f3', wall: '#ffffff', face: '#c3d3e8', wa: '#5f7fd0', wd: '#4866b6', we: '#dfe8ff'},
  icec: {a: '#cfe3f5', b: '#c5dcf2', st: '#eef7ff', tg: '#a9c6e4', tu: 4, p: '#e6f1fc', pe: '#93b3d8', wall: '#6f8cba', face: '#9db9de', deco: '#a5c0e0'},
};
const TAU = Math.PI * 2;
const hash = (x, y, s = 0) => { let h = (x * 374761393 + y * 668265263 + s * 2147483647) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
M.hash2 = hash;

/* 一整片同樣的地面：圓角、深色邊、內側一圈縫線 */
function region(c, g, x0, y0, n, T, is, o){
  const r = T * (o.r == null ? .34 : o.r), e = T * (o.e == null ? .05 : o.e), at = (x, y) => is(g.get(x, y), x, y);
  const px = x => (x - x0) * T, py = y => (y - y0) * T;
  const shape = (x, y, ex) => { const u = at(x, y - 1), d = at(x, y + 1), l = at(x - 1, y), q = at(x + 1, y), X = px(x) - (l ? .5 : -(ex < 0 ? -ex : 0) + (ex > 0 ? ex : 0)), Y = py(y) - (u ? .5 : (ex > 0 ? ex : ex)), X2 = px(x + 1) + (q ? .5 : ex), Y2 = py(y + 1) + (d ? .5 : ex), rr = Math.max(0, r + Math.min(0, ex)); const tl = !u && !l ? rr : 0, tr = !u && !q ? rr : 0, br = !d && !q ? rr : 0, bl = !d && !l ? rr : 0; c.moveTo(X + tl, Y); c.lineTo(X2 - tr, Y); if (tr) c.quadraticCurveTo(X2, Y, X2, Y + tr); c.lineTo(X2, Y2 - br); if (br) c.quadraticCurveTo(X2, Y2, X2 - br, Y2); c.lineTo(X + bl, Y2); if (bl) c.quadraticCurveTo(X, Y2, X, Y2 - bl); c.lineTo(X, Y + tl); if (tl) c.quadraticCurveTo(X, Y, X + tl, Y); c.closePath(); };
  const fillet = (ex) => { const q = r * .8 + ex; for (let y = y0 - 1; y <= y0 + n; y++) for (let x = x0 - 1; x <= x0 + n; x++){ if (at(x, y)) continue; const u = at(x, y - 1), d = at(x, y + 1), l = at(x - 1, y), R = at(x + 1, y); const co = (cx, cy, sx, sy) => { c.moveTo(cx, cy); c.lineTo(cx + sx * q, cy); c.quadraticCurveTo(cx + sx * ex, cy + sy * ex, cx, cy + sy * q); c.closePath(); };
    if (u && l && at(x - 1, y - 1)) co(px(x), py(y), 1, 1); if (u && R && at(x + 1, y - 1)) co(px(x + 1), py(y), -1, 1); if (d && l && at(x - 1, y + 1)) co(px(x), py(y + 1), 1, -1); if (d && R && at(x + 1, y + 1)) co(px(x + 1), py(y + 1), -1, -1); } };
  let any = false; const list = []; for (let y = y0 - 1; y <= y0 + n; y++) for (let x = x0 - 1; x <= x0 + n; x++) if (at(x, y)){ list.push([x, y]); any = true; }
  if (!any) return null;
  if (o.edge){ c.fillStyle = o.edge; c.beginPath(); list.forEach(p => shape(p[0], p[1], e)); fillet(e); c.fill(); }
  c.fillStyle = o.fill; if (typeof o.fill === 'function'){ for (const p of list){ c.fillStyle = o.fill(p[0], p[1]); c.beginPath(); shape(p[0], p[1], -e * .3); c.fill(); } c.fillStyle = o.fill(list[0][0], list[0][1]); c.beginPath(); fillet(0); c.fill(); } else { c.beginPath(); list.forEach(p => shape(p[0], p[1], -e * .3)); fillet(0); c.fill(); }
  if (o.st){ c.strokeStyle = o.st; c.lineWidth = Math.max(1.4, T * .035); c.setLineDash([T * .13, T * .12]); c.lineCap = 'round'; c.beginPath(); const k = T * .15;
    for (const [x, y] of list){ const u = at(x, y - 1), d = at(x, y + 1), l = at(x - 1, y), q = at(x + 1, y), X = px(x), Y = py(y);
      const seg = (off, a, b, c1, c2, hz, in1) => { const s = a ? (c1 ? -k : 0) : r * .9, t = b ? (c2 ? T + k : T) : T - r * .9; if (hz){ c.moveTo(X + s, Y + in1); c.lineTo(X + t, Y + in1); } else { c.moveTo(X + in1, Y + s); c.lineTo(X + in1, Y + t); } };
      if (!u) seg(0, l, q, l && at(x - 1, y - 1), q && at(x + 1, y - 1), 1, k); if (!d) seg(0, l, q, l && at(x - 1, y + 1), q && at(x + 1, y + 1), 1, T - k); if (!l) seg(0, u, d, u && at(x - 1, y - 1), d && at(x - 1, y + 1), 0, k); if (!q) seg(0, u, d, u && at(x + 1, y - 1), d && at(x + 1, y + 1), 0, T - k); }
    c.stroke(); c.setLineDash([]); }
  return list;
}
const isP = t => t === ':' || t === 'p', isW = t => t === '~', isS = t => t === 's', isT = t => t === '"' || t === 'g', isC = t => t === 'C' || t === '#', isM = t => t === 'm' || t === 'M', isI = t => t === 'i';

M.drawGround = function(c, g, x0, y0, n, T){
  c.save(); c.lineJoin = 'round';
  if (g.room) room(c, g, x0, y0, n, T); else out(c, g, x0, y0, n, T);
  c.restore();
};

function out(c, g, x0, y0, n, T){
  const px = x => (x - x0) * T, py = y => (y - y0) * T, th = (x, y) => g.th(x, y);
  // 底布：4×4 格一塊，兩種深淺，中間縫線
  for (let y = y0; y < y0 + n; y++) for (let x = x0; x < x0 + n; x++){ const h = th(x, y); if (!h){ c.fillStyle = '#7fb8d8'; c.fillRect(px(x), py(y), T + 1, T + 1); continue; } c.fillStyle = (Math.floor(x / 4) + Math.floor(y / 4)) & 1 ? h.a : h.b; c.fillRect(px(x), py(y), T + 1, T + 1); }
  c.lineWidth = Math.max(1.2, T * .03); c.lineCap = 'round'; c.setLineDash([T * .13, T * .12]);
  for (let y = y0; y < y0 + n; y++) for (let x = x0; x < x0 + n; x++){ const h = th(x, y); if (!h) continue; c.strokeStyle = h.st; c.beginPath(); if (!((x % 4 + 4) % 4)){ c.moveTo(px(x), py(y) + T * .06); c.lineTo(px(x), py(y + 1)); } if (!((y % 4 + 4) % 4)){ c.moveTo(px(x) + T * .06, py(y)); c.lineTo(px(x + 1), py(y)); } c.stroke();
    // 兩個地方的交界：粗一點的縫線
    c.setLineDash([]); const hl = th(x - 1, y), hu = th(x, y - 1); if (hl && hl !== h){ c.strokeStyle = '#ffffffb0'; c.lineWidth = T * .07; c.beginPath(); for (let k = 0; k < 4; k++){ c.moveTo(px(x) - T * .12, py(y) + T * (k + .3) / 4); c.lineTo(px(x) + T * .12, py(y) + T * (k + .6) / 4); } c.stroke(); } if (hu && hu !== h){ c.strokeStyle = '#ffffffb0'; c.lineWidth = T * .07; c.beginPath(); for (let k = 0; k < 4; k++){ c.moveTo(px(x) + T * (k + .3) / 4, py(y) - T * .12); c.lineTo(px(x) + T * (k + .6) / 4, py(y) + T * .12); } c.stroke(); }
    c.lineWidth = Math.max(1.2, T * .03); c.setLineDash([T * .13, T * .12]); }
  c.setLineDash([]);
  // 草地上的小東西
  for (let y = y0; y < y0 + n; y++) for (let x = x0; x < x0 + n; x++){ const t = g.get(x, y), h = th(x, y); if (!h || !(t === '.' || t === ',')) continue; const r = hash(x, y), X = px(x) + T * (.25 + hash(x, y, 1) * .5), Y = py(y) + T * (.25 + hash(x, y, 2) * .5);
    if (t === ',' || r < .1) flower(c, X, Y, T * .09, h.deco || ['#fff', '#ffd3e0', '#fff0a8', '#d9dcff'][hash(x, y, 3) * 4 | 0], h.deco);
    else if (r < .3){ c.strokeStyle = mix(h.b, -.13); c.lineWidth = T * .04; c.beginPath(); c.moveTo(X - T * .07, Y - T * .06); c.lineTo(X - T * .03, Y + T * .03); c.moveTo(X, Y - T * .1); c.lineTo(X, Y + T * .03); c.moveTo(X + T * .07, Y - T * .06); c.lineTo(X + T * .03, Y + T * .03); c.stroke(); } }
  const A = th(x0, y0) || th(x0 + n - 1, y0 + n - 1) || M.TH.grass, H = (x, y) => th(x, y) || A;
  // 沙灘、泥巴、冰
  region(c, g, x0, y0, n, T, (t, x, y) => isS(t), {fill: '#f7e8c0', edge: '#e0cc98', st: '#fffaf0'});
  for (let y = y0; y < y0 + n; y++) for (let x = x0; x < x0 + n; x++) if (g.get(x, y) === 's' && hash(x, y, 5) < .24){ c.fillStyle = '#e6d29c'; for (let k = 0; k < 3; k++){ c.beginPath(); c.arc(px(x) + T * (.2 + hash(x, y, 6 + k) * .6), py(y) + T * (.2 + hash(x, y, 9 + k) * .6), T * .03, 0, TAU); c.fill(); } }
  const mud = region(c, g, x0, y0, n, T, isM, {fill: '#9a7350', edge: '#7a5638', st: '#b98f68', r: .42});
  if (mud) for (const [x, y] of mud) if (hash(x, y, 4) < .5){ c.strokeStyle = '#b48a62'; c.lineWidth = T * .05; c.beginPath(); c.arc(px(x) + T * .5, py(y) + T * .6, T * .2, Math.PI * 1.15, Math.PI * 1.85); c.stroke(); }
  const ice = region(c, g, x0, y0, n, T, isI, {fill: '#bfe3f7', edge: '#93c4e6', r: .3});
  if (ice){ c.strokeStyle = '#ffffff'; c.lineWidth = T * .05; for (const [x, y] of ice) if (hash(x, y, 4) < .45){ const X = px(x) + T * .3, Y = py(y) + T * .7; c.beginPath(); c.moveTo(X, Y); c.lineTo(X + T * .32, Y - T * .32); c.moveTo(X + T * .2, Y + T * .06); c.lineTo(X + T * .38, Y - T * .12); c.stroke(); } }
  // 路
  region(c, g, x0, y0, n, T, isP, {fill: (x, y) => H(x, y).p, edge: A.pe, st: '#ffffff'});
  for (let y = y0; y < y0 + n; y++) for (let x = x0; x < x0 + n; x++) if (isP(g.get(x, y)) && hash(x, y, 7) < .16){ c.fillStyle = H(x, y).pe + '66'; c.beginPath(); c.ellipse(px(x) + T * (.3 + hash(x, y, 1) * .4), py(y) + T * (.3 + hash(x, y, 2) * .4), T * .06, T * .04, 0, 0, TAU); c.fill(); }
  // 水
  const wat = region(c, g, x0, y0, n, T, isW, {fill: A.wa || '#86cdf3', edge: A.we || '#f6fbff', e: .075, r: .4});
  if (wat) for (const [x, y] of wat){ if (!isW(g.get(x, y - 1)) && g.get(x, y - 1) !== '='){ c.fillStyle = A.wd || '#5fb0e2'; c.beginPath(); const X = px(x), Y = py(y), l = isW(g.get(x - 1, y)), r = isW(g.get(x + 1, y)); c.moveTo(X + (l ? -1 : T * .36), Y); c.lineTo(X + (r ? T + 1 : T * .64), Y); c.quadraticCurveTo(r ? X + T + 1 : X + T, r ? Y + T * .14 : Y + T * .05, r ? X + T + 1 : X + T * .98, Y + T * (r ? .16 : .34)); c.quadraticCurveTo(X + T * .5, Y + T * .2, l ? X - 1 : X + T * .02, Y + T * (l ? .16 : .34)); c.quadraticCurveTo(l ? X - 1 : X, l ? Y + T * .14 : Y + T * .05, X + (l ? -1 : T * .36), Y); c.fill(); } if (hash(x, y, 3) < .3){ c.strokeStyle = '#b9e6fb'; c.lineWidth = T * .045; c.beginPath(); c.arc(px(x) + T * .4, py(y) + T * .6, T * .12, Math.PI * 1.1, Math.PI * 1.9); c.arc(px(x) + T * .63, py(y) + T * .6, T * .12, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); } }
  // 木橋
  for (let y = y0; y < y0 + n; y++) for (let x = x0; x < x0 + n; x++) if (g.get(x, y) === '='){ const X = px(x), Y = py(y), v = g.get(x, y - 1) === '=' || g.get(x, y + 1) === '=' ? 1 : 0, hz = g.get(x - 1, y) === '=' || g.get(x + 1, y) === '=', vert = v && !(hz && !isW(g.get(x, y - 1)) ); c.fillStyle = '#e0b57e'; c.fillRect(X, Y, T + 1, T + 1); c.strokeStyle = '#b98650'; c.lineWidth = T * .04; c.beginPath(); for (let k = 0; k < 3; k++){ if (vert){ c.moveTo(X, Y + T * (k + 1) / 3); c.lineTo(X + T, Y + T * (k + 1) / 3); } else { c.moveTo(X + T * (k + 1) / 3, Y); c.lineTo(X + T * (k + 1) / 3, Y + T); } } c.stroke(); c.fillStyle = '#c4935c'; if (isW(g.get(x, y - 1))) c.fillRect(X, Y, T + 1, T * .12); if (isW(g.get(x, y + 1))){ c.fillRect(X, Y + T * .88, T + 1, T * .12); } if (isW(g.get(x - 1, y))) c.fillRect(X, Y, T * .1, T + 1); if (isW(g.get(x + 1, y))) c.fillRect(X + T * .9, Y, T * .1, T + 1); }
  // 高草叢的底
  region(c, g, x0, y0, n, T, isT, {fill: (x, y) => H(x, y).tg, edge: mix(A.tg, -.16), r: .3, e: .04});
  // 山（摺起來的厚被子）
  cliffs(c, g, x0, y0, n, T, H);
  ledges(c, g, x0, y0, n, T, H);
}
function flower(c, X, Y, r, col, star){
  c.fillStyle = col;
  if (star){ c.beginPath(); for (let i = 0; i < 8; i++){ const a = i * Math.PI / 4, q = i % 2 ? r * .4 : r; c.lineTo(X + Math.cos(a) * q, Y + Math.sin(a) * q); } c.fill(); return; }
  for (let i = 0; i < 5; i++){ const a = i * TAU / 5 - Math.PI / 2; c.beginPath(); c.arc(X + Math.cos(a) * r * .8, Y + Math.sin(a) * r * .8, r * .62, 0, TAU); c.fill(); }
  c.fillStyle = '#ffc94a'; c.beginPath(); c.arc(X, Y, r * .5, 0, TAU); c.fill();
}
/* 山壁：上面一層布、下面看得到的那格是正面 */
function cliffs(c, g, x0, y0, n, T, H){
  const cav = g.cave, px = x => (x - x0) * T, py = y => (y - y0) * T;
  let hit = false; for (let y = y0 - 1; y <= y0 + n && !hit; y++) for (let x = x0 - 1; x <= x0 + n; x++) if (isC(g.get(x, y))){ hit = true; break; } if (!hit) return;
  const h0 = H(x0, y0), top = h0.wall || mix(h0.b, -.22), face = h0.face || mix(h0.b, -.4), line = mix(face, -.3);
  region(c, g, x0, y0, n, T, isC, {fill: face, edge: '#3b2a3c55', r: .3, e: .06});
  // 正面的花紋
  for (let y = y0 - 1; y <= y0 + n; y++) for (let x = x0 - 1; x <= x0 + n; x++) if (isC(g.get(x, y)) && !isC(g.get(x, y + 1))){ const X = px(x), Y = py(y); c.strokeStyle = mix(face, .25); c.lineWidth = T * .035; c.setLineDash([T * .1, T * .1]); c.beginPath(); c.moveTo(X, Y + T * .84); c.lineTo(X + T, Y + T * .84); c.stroke(); c.setLineDash([]); c.strokeStyle = line; c.lineWidth = T * .04; c.beginPath(); if (hash(x, y, 2) < .6){ const q = X + T * (.25 + hash(x, y, 3) * .5); c.moveTo(q, Y + T * .52); c.quadraticCurveTo(q + T * .06, Y + T * .7, q - T * .03, Y + T * .8); } c.stroke(); if (hash(x, y, 8) < .2){ const q = X + T * .5, w = Y + T * .64; c.fillStyle = mix(face, .4); c.beginPath(); c.arc(q, w, T * .13, 0, TAU); c.fill(); c.fillStyle = line; for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]){ c.beginPath(); c.arc(q + a * T * .045, w + b * T * .045, T * .024, 0, TAU); c.fill(); } } }
  // 上面
  const g2 = {get: (x, y) => { const t = g.get(x, y); return isC(t) ? '#' : t; }}, px2 = (x, y) => isC(g.get(x, y));
  c.save(); c.translate(0, -T * .42); region(c, g2, x0, y0, n + 1, T, isC, {fill: top, edge: line, st: mix(top, .3), r: .34, e: .04}); c.restore();
  if (!cav) for (let y = y0 - 1; y <= y0 + n + 1; y++) for (let x = x0; x < x0 + n; x++) if (px2(x, y) && hash(x, y, 11) < .16) flower(c, px(x) + T * .5, py(y) - T * .02, T * .07, mix(top, .4), 1);
}
function ledges(c, g, x0, y0, n, T, H){
  const px = x => (x - x0) * T, py = y => (y - y0) * T;
  for (let y = y0; y < y0 + n; y++) for (let x = x0; x < x0 + n; x++){ const t = g.get(x, y); if (t !== 'v' && t !== '<' && t !== '>') continue; const h = H(x, y), X = px(x), Y = py(y), f = mix(h.b, -.3), d = mix(h.b, -.5), l = mix(h.a, .35);
    if (t === 'v'){ const a = g.get(x - 1, y) === 'v', b = g.get(x + 1, y) === 'v', xa = X + (a ? -1 : T * .06), xb = X + T - (b ? -1 : T * .06), q = T * .16;
      c.fillStyle = '#2a1f3a22'; c.fillRect(xa, Y + T * .86, xb - xa, T * .16); c.fillStyle = f; c.beginPath(); c.moveTo(xa, Y + T * .42); c.lineTo(xb, Y + T * .42); c.lineTo(xb, Y + T * .9 - (b ? 0 : q)); if (!b) c.quadraticCurveTo(xb, Y + T * .9, xb - q, Y + T * .9); c.lineTo(xa + (a ? 0 : q), Y + T * .9); if (!a) c.quadraticCurveTo(xa, Y + T * .9, xa, Y + T * .9 - q); c.closePath(); c.fill();
      c.fillStyle = l; c.beginPath(); c.roundRect(xa - (a ? 4 : 0), Y + T * .28, xb - xa + (a ? 4 : 0) + (b ? 4 : 0), T * .26, a && b ? 0 : T * .13); c.fill(); c.strokeStyle = d; c.lineWidth = T * .035; c.beginPath(); c.moveTo(xa, Y + T * .55); c.lineTo(xb, Y + T * .55); c.moveTo(xa + (a ? 0 : q), Y + T * .91); c.lineTo(xb - (b ? 0 : q), Y + T * .91); c.stroke(); c.strokeStyle = '#fff'; c.setLineDash([T * .13, T * .12]); c.beginPath(); c.moveTo(xa, Y + T * .72); c.lineTo(xb, Y + T * .72); c.stroke(); c.setLineDash([]); }
    else { const L = t === '<', a = g.get(x, y - 1) === t, b = g.get(x, y + 1) === t, ya = Y + (a ? -1 : T * .1), yb = Y + T - (b ? -1 : T * .1), wx = L ? X + T * .1 : X + T * .5; c.fillStyle = f; c.beginPath(); c.roundRect(wx, ya, T * .4, yb - ya, a && b ? 0 : T * .12); c.fill(); c.fillStyle = l; c.beginPath(); c.roundRect(L ? X + T * .42 : X + T * .34, ya, T * .24, yb - ya, a && b ? 0 : T * .1); c.fill(); c.strokeStyle = d; c.lineWidth = T * .035; c.beginPath(); c.moveTo(L ? X + T * .42 : X + T * .58, ya); c.lineTo(L ? X + T * .42 : X + T * .58, yb); c.stroke(); c.strokeStyle = '#fff'; c.setLineDash([T * .13, T * .12]); c.beginPath(); c.moveTo(L ? X + T * .26 : X + T * .74, ya); c.lineTo(L ? X + T * .26 : X + T * .74, yb); c.stroke(); c.setLineDash([]); } }
}

/* 屋裡：g.room = {fl 地板, wl 牆紙顏色, wp 牆紙花樣} */
const FLOOR = {
  wood: ['#efd2a4', '#e8c896', '#cfa76e'], pink: ['#fde3e8', '#fbd9e0', '#eebbc8'], tile: ['#f7f4ee', '#ebe6dc', '#d3ccbe'], blue: ['#dcedfa', '#d0e5f7', '#a9cbe8'], sand: ['#ecd9b0', '#e5cfa1', '#c9ae78'], dark: ['#5a5276', '#534b6e', '#3f3858'], star: ['#7f7ac8', '#7772c0', '#5f5aa8'], lab: ['#eef1fa', '#e4e9f6', '#c5cee4'], gym: ['#f6efe0', '#efe6d2', '#d9cbae'], cloud: ['#f2f6ff', '#e8effd', '#c9d6f2'], stone: ['#cfc8dc', '#c6bed6', '#a59cba'],
};
function room(c, g, x0, y0, n, T){
  const R = g.room, F = FLOOR[R.fl] || FLOOR.wood, wl = R.wl || '#ffe6ec', px = x => (x - x0) * T, py = y => (y - y0) * T, isF = t => t !== ' ' && t !== 'W' && t !== 'V';
  c.fillStyle = R.bg || '#2b2440'; c.fillRect(0, 0, n * T, n * T);
  const planks = R.fl === 'wood' || !FLOOR[R.fl] || R.fl === 'dark' && R.pl;
  for (let y = y0; y < y0 + n; y++) for (let x = x0; x < x0 + n; x++){ const t = g.get(x, y), X = px(x), Y = py(y); if (!isF(t)) continue;
    if (planks){ c.fillStyle = y & 1 ? F[0] : F[1]; c.fillRect(X, Y, T + 1, T + 1); c.strokeStyle = F[2]; c.lineWidth = Math.max(1, T * .03); c.beginPath(); c.moveTo(X, Y + T); c.lineTo(X + T, Y + T); c.moveTo(X, Y + T * .5); c.lineTo(X + T, Y + T * .5); const q = ((x * 7 + y * 3) % 3 + 3) % 3; if (q === 0){ c.moveTo(X + T * .3, Y); c.lineTo(X + T * .3, Y + T * .5); } if (q === 1){ c.moveTo(X + T * .7, Y + T * .5); c.lineTo(X + T * .7, Y + T); } c.stroke(); }
    else { c.fillStyle = (x + y) & 1 ? F[0] : F[1]; c.fillRect(X, Y, T + 1, T + 1); c.strokeStyle = F[2] + '80'; c.lineWidth = Math.max(1, T * .025); c.setLineDash([T * .1, T * .1]); c.strokeRect(X, Y, T, T); c.setLineDash([]); if (R.fl === 'star' && hash(x, y, 1) < .3) flower(c, X + T * .5, Y + T * .5, T * .1, '#ffe9a8', 1); if (R.fl === 'cloud' && hash(x, y, 1) < .18) flower(c, X + T * .5, Y + T * .5, T * .1, '#ffffff', 1); }
    // 特別的地面：澡堂的水、冰、地毯、有草的
    if (t === 'c'){ c.fillStyle = R.cp || '#ffc3d2'; c.fillRect(X, Y, T + 1, T + 1); c.strokeStyle = '#fff'; c.lineWidth = T * .04; c.setLineDash([T * .13, T * .12]); c.beginPath(); for (const [dx, dy, ax, ay, bx, by] of [[-1, 0, .12, 0, .12, 1], [1, 0, .88, 0, .88, 1], [0, -1, 0, .12, 1, .12], [0, 1, 0, .88, 1, .88]]) if (g.get(x + dx, y + dy) !== 'c'){ c.moveTo(X + ax * T, Y + ay * T); c.lineTo(X + bx * T, Y + by * T); } c.stroke(); c.setLineDash([]); } }
  region(c, g, x0, y0, n, T, isW, {fill: (typeof R.wat === 'function' ? R.wat() : R.wat) || '#9adcf5', edge: '#ffffff', e: .1, r: .3});
  for (let y = y0; y < y0 + n; y++) for (let x = x0; x < x0 + n; x++) if (isW(g.get(x, y)) && hash(x, y, 3) < .35){ c.strokeStyle = '#ffffffaa'; c.lineWidth = T * .045; c.beginPath(); c.arc(px(x) + T * .5, py(y) + T * .6, T * .14, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); }
  region(c, g, x0, y0, n, T, isM, {fill: '#9a7350', edge: '#7a5638', st: '#b98f68', r: .4}); region(c, g, x0, y0, n, T, isT, {fill: '#74c26d', edge: '#5aa95c', r: .3});
  const ice = region(c, g, x0, y0, n, T, isI, {fill: '#bfe3f7', edge: '#93c4e6', r: .3}); if (ice){ c.strokeStyle = '#fff'; c.lineWidth = T * .05; for (const [x, y] of ice) if (hash(x, y, 4) < .4){ const X = px(x) + T * .3, Y = py(y) + T * .7; c.beginPath(); c.moveTo(X, Y); c.lineTo(X + T * .32, Y - T * .32); c.stroke(); } }
  // 洞（掉不下去，只是擋路）
  for (let y = y0; y < y0 + n; y++) for (let x = x0; x < x0 + n; x++) if (g.get(x, y) === 'V'){ const X = px(x), Y = py(y); c.fillStyle = R.vo || '#cfe0fa'; c.fillRect(X, Y, T + 1, T + 1); if (g.get(x, y - 1) !== 'V'){ c.fillStyle = F[2]; c.fillRect(X, Y, T + 1, T * .22); } if (hash(x, y, 2) < .4){ c.fillStyle = '#ffffffb0'; c.beginPath(); c.ellipse(X + T * .5, Y + T * .62, T * .3, T * .13, 0, 0, TAU); c.fill(); } }
  ledges(c, g, x0, y0, n, T, () => ({a: F[0], b: F[2]}));
  // 牆：最上面兩格是牆面
  for (let y = y0; y < y0 + n; y++) for (let x = x0; x < x0 + n; x++) if (g.get(x, y) === 'W'){ const X = px(x), Y = py(y), below = g.get(x, y + 1) !== 'W' && g.get(x, y + 1) !== ' ', d2 = g.get(x, y + 1) === 'W' && g.get(x, y + 2) !== 'W' && g.get(x, y + 2) !== ' ';
    if (!below && !d2){ c.fillStyle = mix(wl, -.34); c.fillRect(X, Y, T + 1, T + 1); c.strokeStyle = mix(wl, -.2); c.lineWidth = T * .04; if ((x + y) & 1){ c.beginPath(); c.moveTo(X + T * .2, Y + T * .5); c.lineTo(X + T * .8, Y + T * .5); c.stroke(); } continue; }
    c.fillStyle = wl; c.fillRect(X, Y, T + 1, T + 1);
    if (R.wp === 'dot'){ c.fillStyle = mix(wl, .5); for (const [a, b] of [[.25, .3], [.75, .75]]){ c.beginPath(); c.arc(X + a * T, Y + b * T, T * .07, 0, TAU); c.fill(); } } else if (R.wp === 'brick'){ c.strokeStyle = mix(wl, -.12); c.lineWidth = T * .035; c.beginPath(); c.moveTo(X, Y + T * .5); c.lineTo(X + T, Y + T * .5); c.moveTo(X, Y); c.lineTo(X + T, Y); c.moveTo(X + T * .25, Y); c.lineTo(X + T * .25, Y + T * .5); c.moveTo(X + T * .75, Y + T * .5); c.lineTo(X + T * .75, Y + T); c.stroke(); } else if (R.wp !== 'no'){ c.fillStyle = mix(wl, .4); c.fillRect(X + T * .12, Y, T * .2, T + 1); c.fillRect(X + T * .62, Y, T * .2, T + 1); }
    if (d2){ c.fillStyle = mix(wl, -.3); c.fillRect(X, Y, T + 1, T * .16); }
    if (below){ c.fillStyle = R.bb || '#d9a878'; c.fillRect(X, Y + T * .84, T + 1, T * .17); c.fillStyle = '#3b2a3c33'; c.fillRect(X, Y + T, T + 1, T * .12); } }
  // 地板最上面一排有牆的影子
  c.fillStyle = '#3b2a3c1f'; for (let y = y0; y < y0 + n; y++) for (let x = x0; x < x0 + n; x++) if (g.get(x, y - 1) === 'W' && isF(g.get(x, y))) c.fillRect(px(x), py(y), T + 1, T * .2);
}
})(globalThis.MON = globalThis.MON || {});
