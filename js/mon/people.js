/* 夢獸：路人和訓練家。都是小布偶動物，四個方向、會走路（SVG 畫的）。
   M.LOOK[id] = {s 哪種動物, c 毛色, t 衣服樣式, k 衣服顏色, h 帽子, hk 帽子顏色, p 手上拿的, z 大小}
   M.who(id, 方向 'f'|'b'|'s', 腳步 0|1|2) → svg。's' 朝右，朝左的翻面。 */
(function(M){
'use strict';
const {O, E, P, L, LB, N, FL, W2, TR, CL, ST, DOTS, STIT, FLUFF, MO, EY, BL, mix, R} = M.K;
const S3 = {s: 3}, S2 = {s: 2.6};
/* 畫布 72×92，腳底在 y=88，正中間 x=36 */
const EARS = {
  bunny: (k, c, i, v) => v === 's' ? E(30, 10, 5.5, 14, c, {r: -14, s: 3}) + E(38, 9, 5.5, 14, c, {r: 6, s: 3}) + (N(38, 10, 2.4, 9, i, 6)) : W2(36, E(26, 9, 6, 15, c, {r: -8, s: 3}) + (v === 'f' ? N(26, 10, 2.6, 10, i, -8) : '')),
  bear: (k, c, i, v) => v === 's' ? E(27, 16, 7, 7, c, S3) : W2(36, E(19, 17, 7.6, 7.6, c, S3) + (v === 'f' ? N(19, 18, 3.6, 3.6, i) : '')),
  cat: (k, c, i, v) => v === 's' ? P('M22 22L23 4l13 11z', c, S3) + P('M34 14l10 -10l3 14z', c, S3) : W2(36, P('M15 25L15 5l16 10z', c, S3) + (v === 'f' ? P('M18.5 19l.4 -7l7 5z', i, {n: 1, f: 1}) : '')),
  dog: (k, c, i, v) => v === 's' ? '' : '',
  fox: (k, c, i, v) => v === 's' ? P('M21 22L20 1l15 13z', c, S3) + P('M34 13l9 -12l5 17z', c, S3) + P('M20.6 8L20 1l6 5z', '#4a3038', {n: 1, f: 1}) : W2(36, P('M13 25L13 1l18 14z', c, S3) + P('M13.6 9L13 1l7 5z', '#4a3038', {n: 1, f: 1}) + (v === 'f' ? P('M17.5 19l0 -7l7 5z', i, {n: 1, f: 1}) : '')),
  mouse: (k, c, i, v) => v === 's' ? E(26, 15, 11, 11, c, S3) + N(26, 15, 6.4, 6.4, i) : W2(36, E(15, 14, 11, 11, c, S3) + (v === 'f' ? N(15, 14, 6.6, 6.6, i) : '')),
  sheep: (k, c, i, v) => v === 's' ? '' : W2(36, E(13, 30, 8, 5, c, {s: 3, r: -20})),
  owl: (k, c, i, v) => v === 's' ? P('M24 16L20 3l13 8z', c, S3) + P('M38 11l11 -8l0 13z', c, S3) : W2(36, P('M17 20L12 4l15 7z', c, S3)),
  monkey: (k, c, i, v) => v === 's' ? '' : W2(36, E(13, 30, 7, 7.6, i, S3)),
  koala: (k, c, i, v) => v === 's' ? FLUFF(25, 17, 10, c, 8) : W2(36, FLUFF(14, 18, 11, c, 8) + (v === 'f' ? N(15, 19, 5, 5, i) : '')),
  pig: (k, c, i, v) => v === 's' ? P('M24 18l2 -12l10 7z', c, S3) : W2(36, P('M16 23l1 -14l14 7z', c, S3)),
  deer: (k, c, i, v) => W2(36, L('M26 14q-4 -6 -10 -7M23 10q1 -5 -1 -8', O, 6.4) + L('M26 14q-4 -6 -10 -7M23 10q1 -5 -1 -8', '#b98650', 3) + (v === 's' ? '' : E(13, 24, 7, 4.4, c, {s: 3, r: 24}))),
  otter: (k, c, i, v) => W2(36, E(19, 17, 5, 5, c, S3)),
  elep: (k, c, i, v) => v === 's' ? '' : W2(36, E(10, 32, 11, 14, c, S3) + (v === 'f' ? N(10, 33, 6, 9, i) : '')),
  tiger: (k, c, i, v) => EARS.bear(k, c, i, v), panda: (k, c, i, v) => EARS.bear(k, '#3a3040', '#3a3040', v), rac: (k, c, i, v) => EARS.cat(k, c, i, v),
};
const HEAD = {
  hog: (c, v) => { let s = ''; const n = v === 's' ? 9 : 13, cx = v === 's' ? 31 : 36, a0 = v === 's' ? 70 : -200, a1 = v === 's' ? 250 : 20; for (let i = 0; i < n; i++){ const a = (v === 's' ? (a0 + (a1 - a0) * i / (n - 1)) : (160 + 220 * i / (n - 1))) * Math.PI / 180, sg = v === 's' ? -1 : 1, x = cx + Math.cos(a) * 20, y = 32 + sg * Math.sin(a) * 18, x2 = cx + Math.cos(a) * 32, y2 = 32 + sg * Math.sin(a) * 29, px = -Math.sin(a) * 6, py = sg * Math.cos(a) * 6; s += P(`M${(x + px).toFixed(1)} ${(y + py).toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}L${(x - px).toFixed(1)} ${(y - py).toFixed(1)}z`, c, S2); } return s; },
};
/* 臉：f 正面、s 側面。t 是動物 */
function face(o, v, c){
  const i = o.i || '#ffd3cf', dk = o.dk || O, ey = o.eye || '#5a3a2a', bad = o.bad, x0 = v === 's' ? 43 : 36, hap = o.w;
  const eyes = (y, dx, r) => v === 's' ? EY(47, y, r || 4.6, ey, {w: hap, a: bad ? -1 : 0}) : EY(36 - dx, y, r || 4.6, ey, {w: hap, a: bad ? 1 : 0}) + EY(36 + dx, y, r || 4.6, ey, {w: hap, a: bad ? -1 : 0});
  const cheek = v === 's' ? `<ellipse cx="41" cy="40" rx="3.6" ry="2.2" fill="#ff8fa8" opacity=".62"/>` : BL(22, 50, 40, 3.8);
  const nose = (y, w, col) => v === 's' ? E(57, y, w * .8, w * .7, col || dk, {f: 1, s: 0}) : E(36, y, w, w * .76, col || dk, {f: 1, s: 0});
  const mouth = y => v === 's' ? L(`M54 ${y}q-4 3 -7 .6`, O, 2.2) : L(`M31.6 ${y}q2.2 3 4.4 0q2.2 3 4.4 0`, O, 2.2);
  switch (o.s){
    case 'fox': return (v === 's' ? P('M44 44Q50 34 60 37q2 5 -6 9q-6 3 -10 -2z', '#fff', {n: 1, f: 1}) : P('M16 36q12 -4 20 2q8 -6 20 -2q-4 12 -20 13q-16 -1 -20 -13z', '#fff', {n: 1, f: 1})) + eyes(32, 9) + nose(38.5, 2.8) + mouth(42) + cheek;
    case 'panda': return (v === 's' ? N(47, 32, 6.6, 8, '#3a3040', -12) : N(26.4, 32, 7, 8.4, '#3a3040', 24) + N(45.6, 32, 7, 8.4, '#3a3040', -24)) + (v === 's' ? EY(48, 32, 4, ey, {z: bad ? '#3a3040' : 0, a: 0}) : EY(27.4, 32, 4, ey, {z: bad ? '#3a3040' : 0}) + EY(44.6, 32, 4, ey, {z: bad ? '#3a3040' : 0})) + nose(38, 2.8) + mouth(41.5) + (bad ? (v === 's' ? L('M43 26l9 3', O, 2.8) : L('M20 25l10 3.4M52 25l-10 3.4', O, 2.8)) : cheek);
    case 'rac': return (v === 's' ? P('M34 28q12 -6 24 4q-4 8 -12 6q-8 0 -12 -10z', '#4a4250', {n: 1, f: 1}) + N(54, 40, 6, 5, '#fff') : P('M14 30q10 -8 20 0q2 2 4 0q10 -8 20 0q-2 10 -10 9q-6 0 -9 -5h-6q-3 5 -9 5q-8 1 -10 -9z', '#4a4250', {n: 1, f: 1}) + N(36, 41, 8, 5.6, '#fff')) + eyes(32, 9, 4) + nose(38.5, 2.6) + mouth(42);
    case 'frog': return (v === 's' ? EY(42, 14, 5, ey) : EY(24, 13, 5, ey) + EY(48, 13, 5, ey)) + (v === 's' ? L('M59 36q-8 7 -18 3', O, 2.6) : L('M22 35q14 10 28 0', O, 2.6)) + cheek;
    case 'peng': return (v === 's' ? P('M40 20q14 0 18 14q-2 14 -16 14q-8 -14 -2 -28z', '#fff', {n: 1, f: 1}) : P('M36 26q-6 -8 -13 -4q-7 6 -4 16q4 10 17 10t17 -10q3 -10 -4 -16q-7 -4 -13 4z', '#fff', {n: 1, f: 1})) + eyes(32, 8.4, 4.2) + (v === 's' ? P('M56 35l9 3l-9 4z', '#ffb03a', S2) : P('M30.6 37h10.8l-5.4 7z', '#ffb03a', S2)) + cheek;
    case 'owl': return (v === 's' ? N(48, 31, 9, 10, '#fff4dc') : N(27, 32, 10.6, 11, '#fff4dc') + N(45, 32, 10.6, 11, '#fff4dc')) + eyes(32, 9, 5.4) + (v === 's' ? P('M57 33l6 5l-7 3z', '#ffb03a', S2) : P('M32.6 36h6.8l-3.4 7z', '#ffb03a', S2));
    case 'duck': return eyes(29, 9, 4.4) + (v === 's' ? P('M54 33q14 0 14 5q-6 5 -15 3z', '#ff9a3c', S2) : P('M24 37q12 -8 24 0q-2 8 -12 8t-12 -8z', '#ff9a3c', S2)) + cheek;
    case 'koala': return eyes(31, 10.4, 4.2) + (v === 's' ? E(56, 35, 4, 6.4, '#4a4250', S2) : E(36, 36, 4.6, 7, '#4a4250', S2)) + mouth(45) + cheek;
    case 'pig': return eyes(29, 10, 4.2) + (v === 's' ? E(57, 37, 4, 5, '#ff9db4', S2) : E(36, 37.6, 7, 5, '#ff9db4', S2) + DOTS([[33.4, 37.6], [38.6, 37.6]], O, 1.3)) + (v === 's' ? '' : L('M32 45.6q4 2.4 8 0', O, 2.2)) + cheek;
    case 'sheep': return eyes(33, 8.4, 4.2) + nose(38.6, 2.2) + mouth(41.4) + cheek;
    case 'monkey': return (v === 's' ? P('M42 20q14 -2 16 14q-2 14 -14 14q-6 -12 -2 -28z', o.i || '#ffe0bd', {n: 1, f: 1}) : P('M36 25q-6 -7 -13 -3q-6 6 -4 14q2 13 17 13t17 -13q2 -8 -4 -14q-7 -4 -13 3z', o.i || '#ffe0bd', {n: 1, f: 1})) + eyes(32, 8.4, 4.2) + nose(38, 1.8) + mouth(41.6) + cheek;
    case 'tiger': return (v === 's' ? L('M30 14l3 6M38 12l1 6M20 32h7M21 39h6', '#4a3038', 3) : L('M36 14v7M29 15l2 6M43 15l-2 6M15 31h6M16 38h5M57 31h-6M56 38h-5', '#4a3038', 3) + N(36, 41, 9, 6, '#fff')) + eyes(32, 9) + nose(38, 2.8, '#e2505a') + mouth(41.6) + cheek;
    case 'elep': return eyes(29, 10, 4.2) + (v === 's' ? LB('M56 36q10 4 8 16', c, 7) : LB('M36 36q0 10 -5 14', c, 7)) + cheek + (v === 's' ? E(24, 32, 10, 13, c, S3) : '');
    case 'bear': case 'otter': case 'dog': case 'mouse': case 'deer': default: {
      const mz = {bear: '#fff2df', otter: '#fff2df', dog: '#fff', deer: '#fff2df', hog: '', cat: '#fff', bunny: '#fff', mouse: ''}[o.s] || '';
      return (mz ? (v === 's' ? N(53, 40, 6.6, 5.4, mz) : N(36, 40.6, 9, 6.2, mz)) : '') + eyes(31.6, 9.4) + nose(37.4, o.s === 'bear' || o.s === 'dog' ? 3.2 : 2.4, o.s === 'bunny' || o.s === 'cat' || o.s === 'mouse' ? '#f08a96' : dk) + mouth(41) + cheek + (o.s === 'cat' ? (v === 's' ? L('M46 38l-9 -1M46 42l-8 2', O, 1.8) : L('M20 36l-9 -1M20 40l-8 2M52 36l9 -1M52 40l8 2', O, 1.8)) : '') + (o.s === 'dog' ? (v === 's' ? E(27, 30, 6, 13, o.i || mix(c, -.2), {s: 3, r: 8}) : W2(36, E(14, 30, 6.4, 13, o.i || mix(c, -.2), {s: 3, r: 14}))) : ''); }
  }
}
/* 帽子、頭上的東西 */
const HAT = {
  cap: (k, v) => v === 's' ? P('M18 22q2 -16 20 -16q16 0 18 14l-2 3q-18 4 -36 -1z', k, S3) + P('M50 19q14 -1 17 5q-8 3 -17 0z', mix(k, -.16), S3) : v === 'f' ? P('M15 22q2 -17 21 -17t21 17q-21 7 -42 0z', k, S3) + P('M19 22q17 -8 34 0q-6 7 -17 7t-17 -7z', mix(k, -.16), S3) + E(36, 13, 4, 4, '#fff', {s: 2}) : P('M15 24q2 -19 21 -19t21 19q-21 7 -42 0z', k, S3) + L('M28 26q8 -5 16 0', '#fff', 2.4),
  night: (k, v) => { const f = v === 's' ? 1 : 0; return P(f ? 'M18 23Q22 4 38 6q-14 -8 -30 4q-6 6 -4 14q10 -4 14 -1z' : 'M15 24Q18 4 38 4q18 -2 24 16q-8 -6 -12 -2l6 7q-20 6 -41 -1z', k, S3) + (f ? FLUFF(6, 26, 5, '#fff', 6) : FLUFF(62, 23, 5, '#fff', 6)) + L(f ? 'M18 23q18 6 38 -2' : 'M16 24q20 7 40 0', O, 8.4) + L(f ? 'M18 23q18 6 38 -2' : 'M16 24q20 7 40 0', '#fff', 4) + STIT(f ? 'M24 14q8 -6 14 -4' : 'M24 13q10 -6 24 -2', '#fff', 1.8); },
  bow: (k, v) => TR(v === 's' ? 'translate(-6 0)' : 'translate(14 0)', P('M36 12c-9 -9 -15 -5 -13 2c2 6 9 5 13 0c4 5 11 6 13 0c2 -7 -4 -11 -13 -2z', k, S2) + E(36, 13, 3, 3, mix(k, .3), {s: 2})),
  flower: (k, v) => TR(v === 's' ? 'translate(-6 2)' : 'translate(14 2)', [0, 72, 144, 216, 288].map(a => TR(`rotate(${a} 36 12)`, E(36, 6.6, 3.4, 4.2, k, {s: 2}))).join('') + E(36, 12, 3, 3, '#ffe07a', {s: 2})),
  straw: (k, v) => E(36, 20, 32, 7, k || '#f3d58a', S3) + P('M20 19q0 -16 16 -16t16 16q-16 5 -32 0z', k || '#f3d58a', S3) + L('M20 17q16 5 32 0', '#e2505a', 4),
  bucket: (k, v) => P('M20 8h32l4 14q14 2 12 6q-32 8 -64 0q-2 -4 12 -6z', k, S3) + STIT('M10 27q26 5 52 0', '#fff', 1.8),
  helm: (k, v) => P('M14 24q0 -20 22 -20t22 20q-22 7 -44 0z', k, S3) + (v === 'b' ? '' : TR(v === 's' ? 'translate(16 0)' : '', E(36, 13, 6, 6, '#ffeaa0', S2))) + L('M16 24q20 6 40 0', mix(k, -.2), 3),
  chef: (k, v) => P('M18 22v-8q-8 -2 -4 -9q4 -6 11 -3q5 -7 13 -4q8 -3 12 4q8 0 8 7q0 5 -6 6v7q-17 6 -34 0z', '#fff', S3) + L('M18 21q17 6 34 0', '#e4dce8', 3),
  beret: (k, v) => E(v === 's' ? 32 : 32, 12, 22, 9, k, S3) + L('M32 4v-3', O, 4) + L('M18 19q18 6 36 0', mix(k, -.2), 3.4),
  beanie: (k, v) => P('M15 24q0 -19 21 -19t21 19q-21 7 -42 0z', k, S3) + L('M16 23q20 7 40 0', mix(k, .35), 6) + FLUFF(36, 3, 5, '#fff', 6),
  band: (k, v) => L('M15 22q21 7 42 0', O, 8) + L('M15 22q21 7 42 0', k, 4.6) + (v === 'f' ? '' : v === 's' ? P('M16 22l-11 -3l3 6l-5 5l13 -4z', k, S2) : P('M36 25l-6 12l6 -2l6 2z', k, S2)),
  gog: (k, v) => L('M15 20q21 6 42 0', O, 8) + L('M15 20q21 6 42 0', '#5a4a5a', 4.6) + (v === 'b' ? '' : v === 's' ? E(48, 18, 8, 6.4, '#a9e0f5', S3) : E(27, 19, 7.6, 6.4, '#a9e0f5', S3) + E(45, 19, 7.6, 6.4, '#a9e0f5', S3)),
  top: (k, v) => E(36, 18, 25, 5.6, k, S3) + P('M22 17v-17h28v17q-14 4 -28 0z', k, S3) + L('M22 13q14 4 28 0', '#e2505a', 4),
  phone: (k, v) => v === 's' ? L('M24 28q-2 -22 16 -24', O, 7) + L('M24 28q-2 -22 16 -24', k, 3.4) + E(27, 32, 7, 8, k, S3) : L('M13 30q0 -28 23 -28t23 28', O, 7) + L('M13 30q0 -28 23 -28t23 28', k, 3.4) + W2(36, E(12, 32, 5.6, 8, k, S3)),
  towel: (k, v) => P('M18 18q-2 -12 18 -13t18 13q-18 6 -36 0z', '#fff', S3) + L('M20 15q16 6 32 0', '#8fc6f5', 3),
  crown: (k, v) => P('M20 18l-2 -15l9 7l9 -10l9 10l9 -7l-2 15q-16 5 -32 0z', '#ffd45a', S3),
  leaf: (k, v) => TR(v === 's' ? 'translate(-4 0)' : '', P('M36 12c-10 -2 -14 -10 -9 -12c6 0 10 5 9 12zM36 12c2 -8 9 -13 15 -10c2 6 -5 11 -15 10z', k || '#e8743a', S2)),
  cone: (k, v) => P('M36 -4l16 25q-16 6 -32 0z', k, S3) + ST(36, 12, 4.4, '#ffe07a', {s: 1.8}),
  hair: (k, v) => P('M13 30q-2 -26 23 -26t23 26q-6 -12 -14 -13q-8 4 -20 2q-8 2 -12 11z', k, S3) + (v === 'b' ? E(36, 26, 21, 17, k, S3) + E(36, 6, 8, 7, k, S3) : ''),
};
const AFTER = {   // 蓋在臉上的
  glass: (v) => v === 's' ? L('M40 31h-14', O, 2.4) + `<circle cx="48" cy="32" r="7" fill="#fff" fill-opacity=".35" stroke="${O}" stroke-width="2.6"/>` : `<circle cx="26" cy="32" r="7.4" fill="#fff" fill-opacity=".35" stroke="${O}" stroke-width="2.6"/><circle cx="46" cy="32" r="7.4" fill="#fff" fill-opacity=".35" stroke="${O}" stroke-width="2.6"/>` + L('M33 31q3 -2 6 0', O, 2.4),
  mono: (v) => v === 's' ? `<circle cx="48" cy="32" r="7" fill="#fff" fill-opacity=".3" stroke="#d9a030" stroke-width="2.6"/>` : `<circle cx="46" cy="32" r="7.4" fill="#fff" fill-opacity=".3" stroke="#d9a030" stroke-width="2.6"/>` + L('M53 35q3 8 1 14', '#d9a030', 1.8),
  shade: (v) => v === 's' ? P('M41 27h17q1 9 -7 9t-10 -9z', '#2a2436', S2) : P('M17 27h38q-1 10 -9 10t-9 -7h-2q-1 7 -9 7t-9 -10z', '#2a2436', S2) + L('M22 30l4 3M42 30l4 3', '#8a86a8', 1.8),
};
/* 身體：腳、手、衣服 */
function body(o, v, st){
  const c = o.pc || o.c, k = o.k || '#8fc6f5', kd = mix(k, -.16), t = o.t || 'shirt', y1 = st === 1 ? -5 : 0, y2 = st === 2 ? -5 : 0, sw = st === 1 ? 4 : st === 2 ? -4 : 0, shoe = o.sh || (o.s === 'peng' || o.s === 'duck' ? '#ff9a3c' : mix(c, -.12));
  let s = '';
  if (v === 's') s += E(33 - sw, 85 + (st === 1 ? -3 : 0), 7.4, 4.6, mix(shoe, -.14), S3) + E(39 + sw, 85 + (st === 2 ? -3 : 0), 7.8, 4.8, shoe, S3);
  else s += E(28.6, 85 + y1, 7.4, 4.8, shoe, S3) + E(43.4, 85 + y2, 7.4, 4.8, shoe, S3);
  const tail = {fox: P('M22 70q-22 2 -20 -22q14 2 22 14z', c, S3) + P('M2.6 52q-1 -4 0 -5q6 .6 10 4q-4 6 -10 1z', '#fff', {n: 1, f: 1}), cat: LB('M24 74q-14 0 -14 -18', c, 4.6), mouse: L('M24 78q-16 2 -16 -14', O, 5) + L('M24 78q-16 2 -16 -14', '#f0b0b0', 2.4), monkey: LB('M24 74q-18 2 -14 -18q6 -6 8 2', c, 4), rac: LB('M24 74q-16 0 -16 -18', c, 8) + L('M10 66l8 -3M8 58l8 0', '#4a4250', 3.4), tiger: LB('M24 74q-14 0 -14 -18', c, 5), bunny: FLUFF(23, 74, 6, '#fff', 6), otter: LB('M26 76q-14 4 -18 -4', c, 6)}[o.s];
  const tailB = {bunny: FLUFF(36, 74, 6.4, '#fff', 7), bear: E(36, 75, 5, 4.4, c, S3), panda: E(36, 75, 5, 4.4, '#fff', S3), fox: P('M32 72q-20 0 -18 -24q14 2 26 20z', c, S3) + P('M14.6 52q-.6 -3 -.4 -4q6 1 9 4q-4 5 -8.600 0z', '#fff', {n: 1, f: 1}), cat: LB('M36 74q-16 2 -18 -14', c, 4.6), rac: LB('M36 74q-18 2 -20 -14', c, 8) + L('M20 70l6 -5M14 62l8 -1', '#4a4250', 3.4), mouse: L('M36 78q-18 2 -20 -10', O, 5) + L('M36 78q-18 2 -20 -10', '#f0b0b0', 2.4), monkey: LB('M36 74q-20 2 -18 -16q6 -6 9 1', c, 4), tiger: LB('M36 74q-16 2 -18 -14', c, 5)}[o.s];
  if (v === 's' && tail) s = tail + s;
  const armc = t === 'apron' || t === 'over' || t === 'vest' ? (o.k2 || '#fff') : t === 'none' ? c : k;
  const bodyc = t === 'apron' || t === 'over' || t === 'vest' ? (o.k2 || '#fff') : t === 'none' ? c : k;
  const dress = t === 'dress' || t === 'robe';
  const bw = v === 's' ? 11 : 14.4;
  const bod = dress ? P(v === 's' ? 'M29 46q8 -3 15 0q5 16 9 34q-16 6 -33 0q4 -18 9 -34z' : 'M27 46q9 -3 18 0q6 16 11 34q-20 6 -40 0q5 -18 11 -34z', k, S3) : E(36, 65, bw, 18, bodyc, S3);
  const armL = (x, d) => LB(d, armc, 6.4) + E(...x, 4, 4, c, S2);
  // 後面那隻手
  if (v === 's') s += armL([42 - sw * 1.6, 72], `M36 56L${41 - sw * 1.4} 68`);
  s += bod;
  if (o.s === 'peng' && t === 'none') s += v === 'b' ? '' : v === 's' ? N(42, 66, 6, 14, '#fff') : N(36, 66, 9, 14, '#fff');
  // 衣服細節
  if (t === 'over' ){ if (v === 'f') s += P('M26 58h20v20q-10 5 -20 0z', k, S2) + L('M27 58l-3 -8M45 58l3 -8', k, 4) + DOTS([[29, 61], [43, 61]], '#ffe07a', 2) + P('M31 65h10v7h-10z', kd, {s: 2}); else if (v === 'b') s += P('M23 62h26v14q-13 8 -26 0z', k, S2) + L('M28 62l12 -14M44 62l-12 -14', k, 4); else s += P('M27 60h16l3 14q-9 9 -20 1z', k, S2) + L('M34 60v-11', k, 4); }
  if (t === 'apron'){ if (v === 'f') s += P('M27 56q9 -3 18 0l3 20q-12 6 -24 0z', k, S2) + P('M31 66h10v7h-10z', mix(k, .3), {s: 1.8}); else if (v === 'b') s += L('M23 66q13 5 26 0', k, 4) + P('M36 68l-7 9M36 68l7 9', k, {s: 0}) + L('M36 68l-6 8M36 68l6 8', k, 4); else s += P('M38 55q8 2 8 14l-2 9q-6 3 -12 1l2 -12z', k, S2); }
  if (t === 'vest'){ s += v === 'f' ? P('M23 56q4 -7 9 -8l2 34q-8 0 -12 -7zM49 56q-4 -7 -9 -8l-2 34q8 0 12 -7z', k, S2) : v === 'b' ? P('M23 56q5 -9 13 -9t13 9l1 18q-14 10 -28 0z', k, S2) : P('M27 54q8 -8 15 -2l2 26q-10 6 -18 -2z', k, S2); }
  if (t === 'shirt' && o.st) s += CL(E(36, 65, bw, 18, k), L('M18 58h36M18 67h36M18 76h36', o.st, 4));
  if (t === 'paj' && v !== 'b') s += v === 's' ? L('M44 52v26', mix(k, .5), 2) : L('M36 50v30', mix(k, .5), 2) + DOTS([[36, 58], [36, 66], [36, 74]], '#fff', 1.8) + L('M30 49l6 6l6 -6', mix(k, .5), 2.6);
  if (t === 'paj' && o.em) s += v === 'b' ? P('M29 60h12v7q-1 5 -6 5t-6 -5z', '#fff', {n: 1, f: 1}) + L('M41 62q5 0 3 5h-4', '#fff', 1.8) + L('M33 57q-1 -3 0 -5M37 57q-1 -3 0 -5', '#fff', 1.4) : v === 'f' ? P('M41 60h6v4q-.5 2.600 -3 2.600t-3 -2.600z', '#fff', {n: 1, f: 1}) : '';
  if (t === 'coat'){ s += v === 'f' ? P('M27 46q-8 12 -8 32q7 6 14 5l1 -30zM45 46q8 12 8 32q-7 6 -14 5l-1 -30z', '#fff', S2) : v === 'b' ? P('M27 46q-9 14 -8 33q17 8 34 0q1 -19 -8 -33q-9 -3 -18 0z', '#fff', S2) + L('M36 66v16', '#d9d2e2', 2.4) : P('M28 47q-7 14 -5 33q10 5 17 3q3 -20 0 -36q-6 -3 -12 0z', '#fff', S2); }
  if (t === 'robe') s += v === 'b' ? '' : L(v === 's' ? 'M42 47l-4 34' : 'M36 47v34', mix(k, .5), 2.6);
  if (o.ring) s += TR('translate(0 2)', L('M19 68q17 12 34 0', O, 15) + L('M19 68q17 12 34 0', '#fff', 10.4) + `<path d="M19 68q17 12 34 0" fill="none" stroke="${o.ring}" stroke-width="10.400" stroke-dasharray="8 8"/>`);
  if (o.scarf) s += L(v === 's' ? 'M26 49q10 6 20 0' : 'M24 49q12 7 24 0', O, 10) + L(v === 's' ? 'M26 49q10 6 20 0' : 'M24 49q12 7 24 0', o.scarf, 6.4) + (v === 'b' ? '' : v === 's' ? P('M27 49l-13 4l2 8l14 -5z', o.scarf, S2) : P('M42 51l5 15l-8 1l-3 -14z', o.scarf, S2));
  if (o.bag) s += v === 'b' ? P('M24 52q12 -5 24 0v20q-12 6 -24 0z', o.bag, S2) + L('M24 60q12 5 24 0', mix(o.bag, -.2), 2.6) : v === 's' ? P('M24 52q-10 2 -9 12q0 8 11 8z', o.bag, S2) : L('M28 48q-3 10 -2 20M44 48q3 10 2 20', o.bag, 4);
  if (o.sat) s += L(v === 'f' ? 'M28 48L48 70' : v === 'b' ? 'M44 48L24 70' : 'M40 48L30 70', mix(o.sat, -.2), 3) + P(v === 'f' ? 'M42 66h14v12h-14z' : v === 'b' ? 'M16 66h14v12h-14z' : 'M22 66h15v12h-15z', o.sat, S2);
  // 前面的手
  if (v === 's') s += armL([32 + sw * 1.6 + (o.p ? 9 : 0), 72 - (o.p ? 4 : 0)], o.p ? 'M34 56Q36 64 41 67' : `M34 56L${32 + sw * 1.4} 68`);
  else s += armL([19.6, 71 - y2 * .6 - (o.p && v === 'f' ? 2 : 0)], `M26 55Q20 60 20 ${67 - y2 * .6}`) + armL([52.4, 71 - y1 * .6], `M46 55Q52 60 52 ${67 - y1 * .6}`);
  if (v === 'b' && tailB) s += tailB;
  return s;
}
/* 手上拿的東西：正面畫在左手、側面畫在前面 */
const PROP = {
  cup: () => P('M-5 -8h10v9q-1 4 -5 4t-5 -4z', '#fff', S2) + L('M5 -5q5 0 3 5h-3', O, 2.2) + L('M-2 -12q-2 -3 0 -5M2 -12q-2 -3 0 -5', '#fff', 1.8),
  net: () => L('M0 8L-4 -38', O, 5) + L('M0 8L-4 -38', '#d9a868', 2.4) + E(-6, -46, 9, 9, '#eafaf0', S2) + L('M-12 -50l12 8M-13 -44l10 6M-8 -54l8 10', '#8fc7a0', 1.4),
  rod: () => L('M0 8L-16 -44', O, 4.6) + L('M0 8L-16 -44', '#c98f5c', 2) + L('M-16 -44q-6 20 -4 40', '#fff', 1.4) + E(-20, -4, 2.600, 3.400, '#e2505a', {s: 1.8}),
  broom: () => L('M0 10L-2 -30', O, 5) + L('M0 10L-2 -30', '#d9a868', 2.4) + P('M-6 8h13l3 12h-19z', '#f3d58a', S2),
  bread: () => TR('rotate(-30)', E(0, -8, 5, 14, '#e8b06a', S2) + L('M-3 -13l5 2M-3 -7l5 2', '#b87a38', 1.8)),
  book: () => P('M-8 -8q8 -3 8 1q0 -4 8 -1v11q-8 -3 -8 1q0 -4 -8 -1z', '#fff', S2),
  letter: () => P('M-8 -6h16v11h-16z', '#fff', S2) + L('M-7 -5l7 5l7 -5', '#e2505a', 1.8),
  yarn: () => E(0, -2, 7, 7, '#f5a3bd', S2) + L('M-6 -3q6 -4 12 1M-4 2q5 -4 9 1', '#c8648c', 1.5) + L('M-4 -8l-6 -10M4 -8l6 -10', '#d9a868', 2.4),
  spoon: () => L('M0 8L-2 -20', O, 5) + L('M0 8L-2 -20', '#dfe6f0', 2.4) + E(-2, -25, 5, 7, '#dfe6f0', S2),
  star: () => ST(0, -4, 9, '#ffe07a', S2),
  flag: () => L('M0 10V-26', O, 4.6) + L('M0 10V-26', '#d9a868', 2) + P('M0 -26l-16 5l16 6z', '#ff9ab8', S2),
  umb: () => L('M0 10V-30', O, 4.6) + L('M0 10V-30', '#8a5a5a', 2) + P('M-20 -26q0 -18 20 -18t20 18q-5 -4 -10 0q-5 -4 -10 0q-5 -4 -10 0q-5 -4 -10 0z', '#9fd0f5', S2),
  pick: () => L('M0 10V-24', O, 5) + L('M0 10V-24', '#c98f5c', 2.4) + P('M-14 -18q14 -14 28 0q-14 -6 -28 0z', '#b9b2c6', S2),
  mic: () => L('M0 2V-10', O, 5) + L('M0 2V-10', '#5a5470', 2.4) + E(0, -13, 4.6, 5, '#b9b2c6', S2),
  tele: () => TR('rotate(-24)', R(-6, -16, 9, 22, 2, '#d9a030', S2) + R(-5, -24, 7, 9, 2, '#8a5a5a', S2)),
  tray: () => P('M-11 -2h22l-2 4h-18z', '#c98f5c', S2) + E(-4, -5, 4, 3.4, '#ffe9a8', {s: 2}) + E(4, -5, 4, 3.4, '#ffc6da', {s: 2}),
  shov: () => L('M0 10V-20', O, 5) + L('M0 10V-20', '#c98f5c', 2.4) + P('M-6 -20h12v-8q-6 -8 -12 0z', '#b9b2c6', S2),
  ladle: () => L('M0 10L-6 -34', O, 5) + L('M0 10L-6 -34', '#d9a066', 2.4) + P('M-15 -44h16v9q-8 5 -16 0z', '#c98f56', S2),
};
function whoSvg(id, v, st){
  const o = M.LOOK[id] || M.LOOK.bunnyf, c = o.c, i = o.i || '#ffd3cf', b = v === 'b';
  let s = SHW(o);
  const hd = st ? 1.4 : 0;                               // 走路時頭上下
  let up = '';
  if (HEAD[o.s]) up += HEAD[o.s](o.sp || '#8a6244', v);
  if (o.s === 'frog') up += v === 's' ? E(42, 14, 8, 8, c, S3) + E(33, 14, 7, 7, mix(c, -.1), S3) : W2(36, E(24, 14, 8, 8, c, S3));
  if (EARS[o.s]) up += EARS[o.s](o, o.e || c, i, v);
  const hw = v === 's' ? 20 : 22;
  up += E(36, 31, hw, 18.4, c, S3);
  if (o.s === 'hog' && !b) up += v === 's' ? N(42, 34, 13, 13, mix(c, .35)) : N(36, 34, 17, 13, mix(c, .35));
  if (o.s === 'hog' && b) up += CL(E(36, 31, hw, 18.400, c), Array.from({length: 4}, (_, r) => Array.from({length: 6}, (_, q) => L(`M${14 + q * 9 + (r % 2) * 4} ${18 + r * 9}l3 6l3 -6`, mix(o.sp || '#8a6244', -.2), 2.400)).join('')).join('')) ;
  if (o.s === 'sheep') up += v === 's' ? FLUFF(28, 18, 13, '#fff', 8) + E(24, 32, 5, 8, c, {s: 3, r: 14}) : b ? FLUFF(36, 26, 19, '#fff', 10) : FLUFF(36, 14, 14, '#fff', 9);
  if (o.s === 'tiger' && b) up += L('M36 16v8M28 18l2 7M44 18l-2 7M18 32h7M54 32h-7', '#4a3038', 3);
  if (o.s === 'owl' && b) up += L('M24 28l4 5l4 -5M40 28l4 5l4 -5M32 38l4 5l4 -5', mix(c, -.2), 2.6);
  if (o.s === 'peng' && !b) {/* 臉在 face 裡 */}
  if (o.s === 'dog' && b) up += W2(36, E(15, 30, 6.4, 13, o.i || mix(c, -.2), {s: 3, r: 14}));
  if (!b) up += face(o, v, c);
  if (o.s === 'monkey' && v === 's') up += E(27, 32, 6, 7, i, S3);
  if (!b && o.g) up += AFTER[o.g](v);
  if (o.h) up += HAT[o.h](o.hk || o.k || '#8fc6f5', v);
  const bd = body(o, v, st), pr = o.p && !b ? TR(v === 's' ? `translate(47 66)` : `translate(17 ${68 + (st === 2 ? 3 : 0)})`, PROP[o.p]()) : '';
  return s + TR(`translate(0 ${-hd})`, bd + pr + up);
}
var SHW = o => `<ellipse cx="36" cy="87" rx="19" ry="4.600" fill="#2a1f3a" opacity=".18"/>`;
M.WHO_W = 72; M.WHO_H = 92;
M.who = (id, v, st, k) => M.mkSvg(72 + 24, 92 + 8, () => whoSvg(id, v, st || 0), k || 1, -12, -8);

// 九格排成一條：正面、背面、朝右，各有站著和兩步
M.whoSheet = (id, k) => M.mkSvg(864, 100, () => { let s = ''; ['f', 'b', 's'].forEach((v, r) => [0, 1, 2].forEach(st => { s += `<g transform="translate(${12 + (r * 3 + st) * 96} 8)">${whoSvg(id, v, st)}</g>`; })); return s; }, k);
/* ---------- 每一種長相 ---------- */
const K = M.LOOK = {
  // 鎮上的人
  bunnyf: {s: 'bunny', c: '#fbeee4', t: 'dress', k: '#ff9ab8', h: 'flower', hk: '#ffd45a'},
  bunnym: {s: 'bunny', c: '#d9c3ac', t: 'over', k: '#6fa8d8', k2: '#fff'},
  bearm: {s: 'bear', c: '#b98458', i: '#e8c39a', t: 'vest', k: '#e8a03c', k2: '#fff6e6'},
  bearf: {s: 'bear', c: '#d9a878', i: '#f6dcbc', t: 'apron', k: '#ffb3cc', k2: '#fff6e6', h: 'bow', hk: '#ff7a9a'},
  catf: {s: 'cat', c: '#f0c08a', i: '#ffc3c3', t: 'dress', k: '#8fc6a0', h: 'bow', hk: '#fff'},
  catm: {s: 'cat', c: '#9a94a8', i: '#ffc3c3', t: 'shirt', k: '#f3c84a', st: '#fff'},
  dogm: {s: 'dog', c: '#f2dcb8', i: '#c98f5c', t: 'shirt', k: '#7ab8f0'},
  mousef: {s: 'mouse', c: '#c9c3d2', i: '#ffc3d0', t: 'dress', k: '#c9b2ea'},
  mousek: {s: 'mouse', c: '#e3d2c0', i: '#ffc3d0', t: 'over', k: '#e2705a', k2: '#ffe9a8', z: .82},
  frogm: {s: 'frog', c: '#9fd07a', t: 'shirt', k: '#ffd45a'},
  sheepf: {s: 'sheep', c: '#f6dcc8', t: 'dress', k: '#9fc8f0'},
  granny: {s: 'sheep', c: '#f2d6c4', t: 'dress', k: '#b08ac8', g: 'glass', p: 'yarn'},
  gramps: {s: 'owl', c: '#a98a6a', t: 'vest', k: '#6a8a5a', k2: '#fff6e6', g: 'glass', eye: '#5a3a2a'},
  koalaf: {s: 'koala', c: '#b9b4c4', i: '#ffd0da', t: 'dress', k: '#ffd98a'},
  monkm: {s: 'monkey', c: '#a5704a', i: '#ffe0bd', t: 'shirt', k: '#f07a6a', st: '#fff'},
  pigf: {s: 'pig', c: '#ffc3ce', t: 'apron', k: '#fff', k2: '#ff9ab8'},
  elepm: {s: 'elep', c: '#a9b8d0', i: '#ffd0da', t: 'over', k: '#c98f5c', k2: '#fff'},
  deerf: {s: 'deer', c: '#d9a66a', t: 'dress', k: '#f6cf7a'},
  otterm: {s: 'otter', c: '#8a6248', t: 'vest', k: '#4a8ac8', k2: '#fff'},
  duckk: {s: 'duck', c: '#ffe07a', t: 'shirt', k: '#ff9a7a', z: .8},
  kid: {s: 'bear', c: '#e8c39a', i: '#fff2df', t: 'over', k: '#5b9bee', k2: '#ffd45a', z: .8},
  kidf: {s: 'bunny', c: '#fff6f0', t: 'dress', k: '#c9b2ea', z: .8, h: 'bow', hk: '#8fc6f5'},
  // 固定的幾位
  cocoa: {s: 'bear', c: '#9a6a48', i: '#d9a878', t: 'apron', k: '#ff9ab8', k2: '#fff', h: 'chef'},                 // 休息站的可可（都是表姊妹）
  clerk: {s: 'rac', c: '#b0a296', t: 'apron', k: '#5b9bee', k2: '#fff', h: 'cap', hk: '#5b9bee'},
  chestnut: {s: 'hog', c: '#ecc9a2', sp: '#7a5236', t: 'shirt', k: '#3f6fb0', h: 'cap', hk: '#3f6fb0', sat: '#a8703f', p: 'letter'},
  mochi: {s: 'bunny', c: '#fdf9f4', t: 'none', scarf: '#d9443b', p: 'bread', k: '#fff'},
  snowball: {s: 'bear', c: '#f6fafd', i: '#d6e6f2', t: 'none', scarf: '#5b9bee', h: 'beanie', hk: '#5b9bee', k: '#fff', z: 1.12},
  maple: {s: 'fox', c: '#e88a4a', i: '#ffd3cf', t: 'vest', k: '#8a4a3a', k2: '#fff2df', h: 'leaf', hk: '#d9443b'},
  mom: {s: 'sheep', c: '#f6dcc8', t: 'apron', k: '#ffd98a', k2: '#ffb3cc'},
  aide: {s: 'mouse', c: '#e3d2c0', i: '#ffc3d0', t: 'coat', k: '#8fc6f5', g: 'glass', p: 'book'},
  lostf: {s: 'hog', c: '#f3d9bd', sp: '#8d6f9c', t: 'apron', k: '#9fd0b8', k2: '#fff6e6', g: 'glass', p: 'letter'},   // 失物招領處的阿針（story8.js）
  aide2: {s: 'frog', c: '#8fc98a', t: 'coat', k: '#ffb3cc'},
  // 失眠團
  grunt: {s: 'panda', c: '#f7f3f6', t: 'paj', k: '#3a3450', em: 1, h: 'night', hk: '#4a4264', p: 'cup', bad: 1, eye: '#c8455a'},
  gruntf: {s: 'panda', c: '#f7f3f6', t: 'paj', k: '#4a3450', em: 1, h: 'bow', hk: '#ff8ac0', p: 'cup', bad: 1, eye: '#c8455a'},
  amer: {s: 'rac', c: '#8f8a9c', t: 'robe', k: '#5a3a30', h: 'top', hk: '#3a2a30', p: 'cup', bad: 1, eye: '#e6a81e', z: 1.12},   // 幹部：美式
  espr: {s: 'cat', c: '#4a4258', i: '#c8788a', t: 'paj', k: '#8a2a3a', em: 1, g: 'shade', p: 'cup', bad: 1, z: .84},                // 幹部：濃縮
  // 訓練家
  lazy: {s: 'dog', c: '#f2dcb8', i: '#a97450', t: 'paj', k: '#7ab8f0', h: 'cap', hk: '#e2565a'},
  pilgirl: {s: 'bunny', c: '#fff0e6', t: 'dress', k: '#ff8fae', h: 'bow', hk: '#ff5a86'},
  bugkid: {s: 'otter', c: '#c9945c', i: '#f3dcb8', t: 'over', k: '#c98f5c', k2: '#fff', h: 'straw', p: 'net'},
  picnic: {s: 'deer', c: '#d9a66a', t: 'over', k: '#6fae6a', k2: '#ffe9a8', bag: '#f07a8a'},
  camper: {s: 'bear', c: '#a5744c', i: '#e8c39a', t: 'over', k: '#5a8a5a', k2: '#f3d58a', h: 'cap', hk: '#5a8a5a', bag: '#c98f5c'},
  fisher: {s: 'otter', c: '#7a5642', t: 'vest', k: '#5a8ac0', k2: '#fff', h: 'bucket', hk: '#8fae7a', p: 'rod'},
  swimm: {s: 'peng', c: '#3f5a8a', t: 'none', k: '#fff', ring: '#5b9bee', h: 'gog'},
  swimf: {s: 'duck', c: '#ffe07a', t: 'none', k: '#fff', ring: '#ff7a9a', h: 'flower', hk: '#ff7a9a'},
  hiker: {s: 'monkey', c: '#8a5a3c', i: '#f0cfa8', t: 'vest', k: '#c8703a', k2: '#f3e2c0', h: 'helm', hk: '#f3b53a', bag: '#8a6a48', p: 'pick'},
  baker: {s: 'pig', c: '#ffc3ce', t: 'apron', k: '#fff', k2: '#f3c84a', h: 'chef', p: 'tray'},
  knitter: {s: 'sheep', c: '#f2d6c4', t: 'dress', k: '#7fb8a8', p: 'yarn'},
  gent: {s: 'owl', c: '#8a7a9a', t: 'vest', k: '#4a4264', k2: '#fff', h: 'top', hk: '#3a3450', g: 'mono'},
  lady: {s: 'fox', c: '#f0b26a', t: 'dress', k: '#c8648c', h: 'flower', hk: '#fff', p: 'umb'},
  fan: {s: 'mouse', c: '#f0d6c0', i: '#ffc3d0', t: 'dress', k: '#ffb84a', h: 'bow', hk: '#ff7a9a', p: 'star'},
  black: {s: 'tiger', c: '#f5b04a', t: 'shirt', k: '#fff', h: 'band', hk: '#e2404a'},
  mudman: {s: 'elep', c: '#b9a28a', i: '#e8cfb8', t: 'over', k: '#8a5a3c', k2: '#f3d58a', h: 'helm', hk: '#ffd45a', p: 'shov'},
  kiln: {s: 'rac', c: '#c9a080', t: 'apron', k: '#a9683c', k2: '#fff2df', h: 'band', hk: '#fff'},
  skier: {s: 'peng', c: '#4a5a8a', t: 'shirt', k: '#ff7a5a', h: 'gog', scarf: '#ffd45a'},
  skif: {s: 'bunny', c: '#ffffff', t: 'shirt', k: '#8fc6f5', h: 'beanie', hk: '#ff8fae', scarf: '#ff8fae'},
  pilot: {s: 'dog', c: '#fff', i: '#3a3040', t: 'shirt', k: '#8a5a3c', h: 'gog', scarf: '#e2404a'},
  cloud: {s: 'sheep', c: '#e8dcf5', t: 'robe', k: '#a9c3f2', p: 'umb'},
  music: {s: 'koala', c: '#8a84a8', i: '#ffd0da', t: 'vest', k: '#3a3450', k2: '#fff', h: 'phone', hk: '#ff7a9a', p: 'mic'},
  astro: {s: 'owl', c: '#6a78b8', t: 'robe', k: '#3a4a8a', h: 'cone', hk: '#3a4a8a', p: 'tele', eye: '#c98a1a'},
  ace: {s: 'cat', c: '#fff6ee', i: '#ffc3c3', t: 'vest', k: '#3a5aa8', k2: '#fff', h: 'beret', hk: '#3a5aa8'},
  acef: {s: 'fox', c: '#d9d2ea', i: '#ffd3cf', t: 'dress', k: '#5a5ab8', h: 'beret', hk: '#e2565a'},
  nurse: {s: 'koala', c: '#b9b4c4', i: '#ffd0da', t: 'apron', k: '#fff', k2: '#a9d8f5', h: 'bow', hk: '#ff7a8a'},
  bather: {s: 'monkey', c: '#c98f6a', i: '#ffe0bd', t: 'none', h: 'towel', k: '#fff', w: 1},
  cleaner: {s: 'mouse', c: '#b0a6b8', i: '#ffc3d0', t: 'apron', k: '#8fc6f5', k2: '#fff', h: 'band', hk: '#fff', p: 'broom'},
  vet: {s: 'bear', c: '#6a4a3c', i: '#a97450', t: 'coat', k: '#4a4264', g: 'mono', h: 'hair', hk: '#d9d2e2'},
};

/* 名字下面的稱呼（訓練家） */
M.TCLASS = {lazy: '賴床小子', pilgirl: '枕頭女孩', bugkid: '抓蟲少年', picnic: '野餐姐姐', camper: '露營小子', fisher: '釣魚大叔', swimm: '泳圈弟弟', swimf: '泳圈妹妹', hiker: '登山客', baker: '烘焙師', knitter: '毛線阿姨', gent: '紳士', lady: '撐傘小姐', fan: '夢獸迷', black: '武術家', mudman: '泥巴工人', kiln: '陶藝家', skier: '滑雪客', skif: '雪人女孩', pilot: '飛行員學徒', cloud: '雲朵師', music: '音樂家', astro: '觀星人', ace: '精銳訓練家', acef: '精銳訓練家', nurse: '保母', bather: '泡湯客', cleaner: '打掃阿姨', vet: '老練訓練家', kid: '小朋友', kidf: '小朋友', grunt: '失眠團手下', gruntf: '失眠團手下', amer: '失眠團幹部', espr: '失眠團幹部', mochi: '四天王', chestnut: '四天王', snowball: '四天王', maple: '四天王'};

/* ---------- 娃娃（照片做的，4 個方向；史努比和彈跳豬只有正面） ---------- */
// k：一格的幾倍高（或寬）當大小；dy：腳底對齊
M.DOLL = {
  sloth: {n: '薯餅', src: 'spin', z: 1.42, w: 322, foot: 325}, egg: {n: '蛋黃哥', src: 'spin', z: 1.34, w: 324, foot: 354}, dino: {n: '龍龍', src: 'spin', z: 1.39, w: 290, foot: 320},
  dog: {n: '皮蛋', src: 'spin', z: 1.32, w: 280, foot: 318}, nyanko: {n: '貓咪老師', src: 'spin', z: 1.39, w: 326, foot: 358}, piggy: {n: '火腿', src: 'spin', z: 1.32, w: 290, foot: 320}, platy: {n: '鴨比', src: 'spin', z: 1.27, w: 250, foot: 275},
  snoopy: {n: '史努比', src: 'one', z: 1.34, w: 362, foot: 407}, moodeng: {n: '彈跳豬', src: 'one', z: 1.27, w: 376, foot: 345},   // 只有正面圖：img/mon/，448×448（tools/mon/doll.py）
};
M.isDoll = id => !!M.DOLL[id];
M.spName = id => M.DOLL[id] ? M.DOLL[id].n : '';
})(globalThis.MON = globalThis.MON || {});
