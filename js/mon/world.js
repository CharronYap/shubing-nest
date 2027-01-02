/* 夢獸：大地圖引擎。
   戶外所有地方縫在同一個大座標上（M.AREA 的 at），走過去不用換頁；屋裡、洞窟是另外的小地圖（M.ROOM），用門連。
   一格一格走（按著會一直走）、點地圖也會自己走過去、草叢遇怪、跳台、冰地、泡澡桶渡水、訓練家看到人會走過來、跟在後面走的夢獸、白天晚上、下雨下雪。
   M.W＝現在的狀態；M.g＝寫劇情用的小工具（js/mon/story.js、map*.js 用）。 */
(function(M){
'use strict';
const U = M.ui, DV = {u: [0, -1], d: [0, 1], l: [-1, 0], r: [1, 0]}, OP = {u: 'd', d: 'u', l: 'r', r: 'l'}, hash = M.hash2, mix = M.K.mix;
const W = M.W = {map: null, ents: [], busy: 0, t: 0, cam: {x: 0, y: 0}, fx: []};
M.DV = DV; M.OP = OP; M.AREA = M.AREA || {}; M.ROOM = M.ROOM || {}; M.TR = M.TR || {};

/* ---------- 旗標：劇情走到哪 ---------- */
M.F = k => M.G.fl[k] || 0;
M.setF = (k, v) => { if (v === 0) delete M.G.fl[k]; else M.G.fl[k] = v == null ? 1 : v; };
// 條件：'a&!b'、'a|b'、'b3'（三個徽章以上）、函式
const itOn = q => !q.off && !M.F(q.f) && cond(q.if);          // 地上的道具還在不在（off：劇情演到一半先收起來）
const cond = M.cond = c => !c || (typeof c === 'function' ? !!c(M.G) : String(c).split('|').some(o => o.split('&').every(s => { const n = s[0] === '!', k = n ? s.slice(1) : s, m = /^b(\d)$/.exec(k), v = m ? M.G.badge.length >= +m[1] : k === 'night' ? night() : !!M.F(k); return n ? !v : v; })));

/* ---------- 地圖資料 → 格子 ---------- */
const BLK = {v: ['..', 'vv'], '<': ['<.', '<.'], '>': ['.>', '.>'], F: ['..', 'FF'], t: ['T.', '.T'], '1': ['T.', '..'], '2': ['.T', '..'], '3': ['..', 'T.'], '4': ['..', '.T'], n: ['""', '..'], u: ['..', '""'], '[': ['".', '".'], ']': ['."', '."']};
function grid(o){                                       // 一塊地圖展開成一格一字
  let r; if (o.b) r = o.b.flatMap(l => [0, 1].map(k => [...l].map(c => BLK[c] ? BLK[c][k] : c + c).join(''))); else if (o.t) r = o.t.slice(); else if (o.cave) r = Array.from({length: o.h}, () => '#'.repeat(o.w));
  else { r = []; for (let y = 0; y < o.h; y++) r.push(y < 2 ? 'W'.repeat(o.w) : y < o.h - 1 ? '_'.repeat(o.w) : ' '.repeat(o.w)); }
  const w = Math.max(...r.map(l => l.length)), a = r.map(l => [...l.padEnd(w, l[l.length - 1] || ' ')]); (o.put || []).forEach(([c, x, y, pw = 1, ph = 1]) => { for (let j = 0; j < ph; j++) for (let i = 0; i < pw; i++) if (a[y + j] && a[y + j][x + i] != null) a[y + j][x + i] = c; });
  if (o.ex != null) (Array.isArray(o.ex) ? o.ex : [o.ex, o.ex + 1]).forEach(x => { a[a.length - 1][x] = '_'; });
  o.w = w; o.h = a.length; return a;
}
const objSolid = (ob, f) => { const d = M.OBJ[ob.id]; if (!d){ console.warn('[mon] 沒有這個東西', ob.id); return; } if (!d.s) return; for (let j = 0; j < d.h; j++) for (let i = 0; i < d.w; i++) if (!(d.open && d.open.includes(i))) f(ob.x + i, ob.y + j); };
function mkMap(id, x0, y0, w, h, cells, th, extra){
  const m = Object.assign({id, x0, y0, w, h, c: cells, th, sol: new Uint8Array(w * h), obj: [], flat: [], act: {}, warp: {}, npc: [], item: [], trg: [], sw: [], pad: {}}, extra), ix = (x, y) => x < x0 || y < y0 || x >= x0 + w || y >= y0 + h ? -1 : (y - y0) * w + x - x0;
  m.ix = ix; m.get = (x, y) => { const i = ix(x, y); return i < 0 ? ' ' : m.c[i]; }; m.set = (x, y, c) => { const i = ix(x, y); if (i >= 0) m.c[i] = c; }; m.block = (x, y, v) => { const i = ix(x, y); if (i >= 0) m.sol[i] = v; }; return m;
}
function addAll(m, o, dx, dy, aid){                     // 東西、人、門、道具放進去
  (o.obj || []).forEach(a => { const [id, x, y, v, e] = a, d = M.OBJ[id], ob = Object.assign({id, x: x + dx, y: y + dy, v: v || 0, ar: aid}, e || {}); if (!d){ console.warn('[mon] 沒有這個東西', id, aid); return; }
    ob.foot = d.wall ? ob.y + d.h - .02 : ob.y + d.h; (d.f ? m.flat : m.obj).push(ob); if (d.bld || d.a && d.a[2]) (m.lit = m.lit || []).push(ob);
    const on = () => cond(ob.if); objSolid(ob, (X, Y) => { m.dyn = m.dyn || []; if (ob.if) m.dyn.push([X, Y, on]); else m.block(X, Y, 1); (m.act[X + ',' + Y] = m.act[X + ',' + Y] || []).push(ob); });
    if (!d.s && (ob.t || ob.run || ob.act)) (m.act[ob.x + ',' + ob.y] = m.act[ob.x + ',' + ob.y] || []).push(ob);
    if (ob.tg && !d.s) m.trg.push({x: ob.x, y: ob.y, w: 1, h: 1, if: ob.if, ar: aid, tg: ob.tg, run: g => toggle(g, ob)});
    if (d.door != null && ob.to){ const X = ob.x + d.door, Y = ob.y + d.h - 1; m.block(X, Y, 0); m.warp[X + ',' + Y] = Object.assign({door: 1}, typeof ob.to === 'string' ? {to: ob.to} : ob.to, {ob}); } });
  (o.warp || []).forEach(a => { m.block(a[0] + dx, a[1] + dy, 0); m.warp[(a[0] + dx) + ',' + (a[1] + dy)] = typeof a[2] === 'object' ? a[2] : {to: a[2], x: a[3], y: a[4], d: a[5], if: a[6], no: a[7]}; });
  (o.npc || []).forEach((n, i) => { m.npc.push(Object.assign({}, n, {id: n.id || aid + '_n' + i, x: n.x + dx, y: n.y + dy, ar: aid})); });
  (o.item || []).forEach(a => { m.item.push(Object.assign({i: a[0], x: a[1] + dx, y: a[2] + dy, n: a[3] || 1, hid: a[4] || 0, f: 'i_' + aid + '_' + a[1] + '_' + a[2], ar: aid}, a[5])); });
  (o.trg || []).forEach(t => m.trg.push(Object.assign({w: 1, h: 1}, t, {x: t.x + dx, y: t.y + dy, ar: aid})));
  (o.sw || []).forEach(a => m.sw.push([a[0], a[1] + dx, a[2] + dy, a[3], a[4], a[5], a[6]]));
  (o.pad || []).forEach(a => { m.pad[(a[0] + dx) + ',' + (a[1] + dy)] = [a[2] + dx, a[3] + dy]; m.flat.push({id: 'padj', x: a[0] + dx, y: a[1] + dy, v: a[4] || 0, ar: aid}); });
}
/* 會變的地面（水門、泥巴堆…）：照現在的旗標換 */
const applySw = M.applySw = m => { let n = 0; for (const [c, x, y, w, h, A, B] of m.sw){ const ch = cond(c) ? A : B; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (m.get(x + i, y + j) !== ch){ m.set(x + i, y + j, ch); n++; if (W.map === m) W.redraw(x + i, y + j); } } return n; };
// 開關：按 A（牆上的、站著的）或踩上去（地上的）
const toggle = async (g, o) => { M.setF(o.tg, M.F(o.tg) ? 0 : 1); M.sfx('switch'); await g.wait(120); const n = applySw(W.map); W.refresh(); if (n || o.tgq) await g.shake(260); if (o.tgt) await g.say(typeof o.tgt === 'function' ? o.tgt(!!M.F(o.tg)) : o.tgt); };
let OUT = null; const cache = {};
/* 戶外：全部縫在一起；外面的空地自動長滿最近那一塊的樹（或海、山），往外 14 格 */
M.out = () => {
  if (OUT) return OUT; const A = Object.values(M.AREA), G = {}; A.forEach(o => { G[o.id] = grid(o); });
  const pad = 16, x0 = Math.min(...A.map(o => o.at[0])) - pad, y0 = Math.min(...A.map(o => o.at[1])) - pad, x1 = Math.max(...A.map(o => o.at[0] + o.w)) + pad, y1 = Math.max(...A.map(o => o.at[1] + o.h)) + pad, w = x1 - x0, h = y1 - y0;
  const c = new Array(w * h).fill(' '), ar = new Array(w * h).fill(null); const m = OUT = mkMap('out', x0, y0, w, h, c, null, {out: 1}); m.ar = ar; let q = [];
  A.forEach(o => G[o.id].forEach((r, y) => r.forEach((ch, x) => { const i = m.ix(x + o.at[0], y + o.at[1]); if (ar[i]) console.warn('[mon] 地圖疊到了', o.id, ar[i].id, x, y); c[i] = ch; ar[i] = o; })));
  const far = ar.slice(); for (let i = 0; i < c.length; i++) if (ar[i]){ const x = i % w, y = i / w | 0; if (x && y && x < w - 1 && y < h - 1 && (!ar[i - 1] || !ar[i + 1] || !ar[i - w] || !ar[i + w])) q.push(i); }
  for (let d = 0; d < 15 && q.length; d++){ const nq = []; for (const i of q) for (const j of [i - 1, i + 1, i - w, i + w]){ if (j < 0 || j >= c.length || far[j]) continue; if (Math.abs(j % w - i % w) > 1) continue; far[j] = far[i]; const s = c[i]; c[j] = s === '~' ? '~' : s === 'C' ? 'C' : 'T'; nq.push(j); } q = nq; }
  m.far = far; m.th = (x, y) => { const i = m.ix(x, y), a = i < 0 ? null : far[i]; return a ? M.TH[a.th] : null; }; m.area = (x, y) => { const i = m.ix(x, y); return i < 0 ? null : ar[i]; };
  A.forEach(o => addAll(m, o, o.at[0], o.at[1], o.id)); return m;
};
/* ---------- 大毛線球（像推石頭） ----------
   房間寫 roll:'旗標'（洞全部填平的記號）、balls:[[x,y,顏色 0～3]]、holes:[[x,y]]、in:[x,y,方向]（拉繩子重來的時候站哪裡）、done(g)（填平的那一刻）。
   走過去（或面對它按 A）就往前推一格，拉不回來；掉進洞裡，洞就平了。還沒全部填平就走掉，下次進來從頭。
   每一間解不解得開：tools/mon/roll.cjs。str:[[顏色,[[x,y],…]],…] 是地上的毛線。 */
const full = (m, k) => M.F(m.roll) ? 1 + m.hole[k] % 4 : W.map === m && W.fill && W.fill[k] || 0;
const rollInit = (m, o) => { m.roll = o.roll; m.hole = {}; o.holes.forEach(([x, y], i) => { const k = x + ',' + y; m.hole[k] = i; (m.dyn = m.dyn || []).push([x, y, () => !full(m, k)]); m.flat.push({id: 'yhole', x, y, v: () => full(m, k), ar: m.id}); }); };
M.room = id => {
  if (cache[id]) return cache[id]; const o = M.ROOM[id]; if (!o){ console.warn('[mon] 沒有這間', id); return null; } o.id = id; const g = grid(o);
  const m = cache[id] = mkMap(id, 0, 0, o.w, o.h, g.flat(), () => M.TH[o.th || 'cave'], {o, cave: o.cave, room: o.cave ? null : {fl: o.fl, wl: o.wl, wp: o.wp, bb: o.bb, cp: o.cp, bg: o.bg, wat: o.wat, vo: o.vo}}); m.area = () => o; if (o.sea || o.cave){ const gt = m.get, c = o.rim || (o.sea ? '~' : '#'); m.get = (x, y) => m.ix(x, y) < 0 ? c : gt(x, y); } addAll(m, o, 0, 0, id); if (o.roll) rollInit(m, o); m.str = o.str;
  if (o.ex != null) (Array.isArray(o.ex) ? o.ex : [o.ex, o.ex + 1]).forEach(x => { const k = x + ',' + (o.h - 1); if (!m.warp[k]) m.warp[k] = o.to ? {to: o.to[0], x: o.to[1], y: o.to[2], d: o.to[3] || 'd'} : {back: 1}; }); return m;
};
M.mapOf = id => id === 'out' ? M.out() : M.room(id);
M.loc = (a, x, y) => { const o = M.AREA[a]; return [o.at[0] + x, o.at[1] + y]; };
M.areaNow = () => { const p = W.p; return !p || !W.map ? null : W.map.out ? (W.map.area(p.x, p.y) || W.ar) : W.map.o; };

/* ---------- 圖：東西、路人、娃娃（照螢幕大小轉成點陣，之後每格重畫才快） ---------- */
const SPRC = {}; let TD = 0, TK = 0, swT = 0;          // TD 一格幾個實際像素；TK 現在第幾秒
const use = k => { const o = SPRC[k]; if (o) o.t = TK; return o; };
// 手機的畫布記憶體有上限：太多的時候，45 秒沒用到的先丟（再看到會重畫）
function sweep(){ if (TK - swT < 5) return; swT = TK; const l = Object.keys(SPRC), sz = k => SPRC[k].w * SPRC[k].h * 4; let sum = l.reduce((a, k) => a + sz(k), 0); if (sum < 6e7) return; for (const k of l.sort((a, b) => SPRC[a].t - SPRC[b].t)){ if (sum < 45e6 || TK - SPRC[k].t < 45) break; sum -= sz(k); delete SPRC[k]; } }
// 一格多大：手機橫的大約 9 格半；大螢幕最多看到 16×12 格半左右，跟 DS 差不多，不會縮得太小
M.onFit = () => { const cap = Math.max(62, Math.min(104, U.h / 12.5, U.w / 16)), T = M.zoom || Math.max(32, Math.round(Math.min(cap, U.w / 9.4, U.h / 8))); W.T = T; const n = Math.round(T * U.dpr); if (n !== TD){ TD = n; for (const k in SPRC) delete SPRC[k]; wipe(); } W.dirty = 1; };
function rast(key, svg, w, h, cb){                      // svg 字串 → 畫布
  let o = use(key); if (o) return o; o = SPRC[key] = {c: null, w, h, t: TK}; const i = new Image(), mine = o;
  o.p = new Promise(ok => { i.onload = () => { const c = document.createElement('canvas'); c.width = Math.max(1, w); c.height = Math.max(1, h); c.getContext('2d').drawImage(i, 0, 0, w, h); mine.c = c; ok(); }; i.onerror = () => ok(); }); i.src = 'data:image/svg+xml;utf8,' + encodeURIComponent(svg); return o;
}
const spr = M.spr = (id, v) => { const d = M.OBJ[id], k = TD / 48; return use(id + ':' + v) || rast(id + ':' + v, M.mkSvg(d.W, d.H, () => d.d(v), k), Math.round(d.W * k), Math.round(d.H * k)); };
const PS = .76;
const sheet = id => use('w:' + id) || (() => { const L = M.LOOK[id], k = TD / 48 * PS * (L.z || 1), o = rast('w:' + id, M.whoSheet(id, k), Math.round(864 * k), Math.round(100 * k)); o.k = k; return o; })();
const DIMG = {}, dfile = M.dollFile = id => M.DOLL[id].src === 'spin' ? `img/spin/${id}.webp` : `img/mon/${id}.webp`;
const dimg = id => { let s = DIMG[id]; if (!s){ s = DIMG[id] = {i: new Image()}; s.p = new Promise(ok => { s.i.onload = () => { s.ok = 1; ok(); }; s.i.onerror = () => ok(); }); s.i.src = dfile(id); } return s; };
function doll(id, ang){                                 // 娃娃：先把要的那個角度縮好
  const D = M.DOLL[id], key = 'd:' + id + ang, h = use(key); if (h) return h; const s = dimg(id);
  if (!s.ok) return {p: s.p}; const f = D.src === 'spin' ? 384 : 448, k = TD * D.z / D.w, n = Math.round(f * k), c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high';
  if (D.src === 'spin') x.drawImage(s.i, (ang % 6) * 384, (ang / 6 | 0) * 384, 384, 384, 0, 0, n, n); else x.drawImage(s.i, 0, 0, n, n); return SPRC[key] = {c, w: n, h: n, foot: D.foot * k, t: TK};
}
/* 娃娃的大張正面圖（片頭、徽章頁、名人堂、說話的頭像）：從走路圖正面那一格切下來。走路圖還沒抓到的時候先給小張的；lazy＝沒抓到也不要特地去抓；a＝要第幾格（登場畫面用側一點的） */
const DP = {};
M.dollLoad = id => dimg(id).p;
M.dollSrc = (id, lazy, a0 = 0) => {
  const D = M.DOLL[id], old = typeof SPR !== 'undefined' && SPR[id] || `img/${id}.png`; if (!D) return old; if (D.src !== 'spin') return dfile(id); if (DP[id + a0]) return DP[id + a0]; const s = lazy ? DIMG[id] : dimg(id); if (!s || !s.ok) return old;
  try { const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = c.height = 384; x.drawImage(s.i, a0 % 6 * 384, (a0 / 6 | 0) * 384, 384, 384, 0, 0, 384, 384); const a = x.getImageData(0, 0, 384, 384).data; let x0 = 384, y0 = 384, x1 = 0, y1 = 0; for (let i = 3, k = 0; i < a.length; i += 4, k++) if (a[i] > 24){ const u = k % 384, v = k / 384 | 0; if (u < x0) x0 = u; if (u > x1) x1 = u; if (v < y0) y0 = v; if (v > y1) y1 = v; }
    const n = Math.max(x1 - x0, y1 - y0) + 10, o = document.createElement('canvas'); o.width = o.height = n; o.getContext('2d').drawImage(c, (x0 + x1 - n) / 2, (y0 + y1 - n) / 2, n, n, 0, 0, n, n); return DP[id + a0] = o.toDataURL('image/webp', .92); } catch (e) { return old; }
};
const ANG = {d: 0, r: 6, u: 12, l: 18};

/* ---------- 會動的人（主角、路人、跟在後面的夢獸） ---------- */
let eid = 0;
function mkEnt(o){ const e = Object.assign({id: 'e' + (++eid), d: 'd', x: 0, y: 0, ph: 0, st: 0}, o); e.fx = e.x; e.fy = e.y; e.home = [e.x, e.y]; e.ang = ANG[e.d]; return e; }
const entAt = (x, y, not) => W.ents.find(e => e !== not && !e.hide && !e.ghost && (e.x === x && e.y === y || e.mv && e.mv.ox === x && e.mv.oy === y && e.mv.p < .5));
const pr = e => (e.mv ? e.mv.p : 1);
M.solidAt = (m, x, y) => { const t = M.TER[m.get(x, y)]; if (!t || t.s && !(t.cut && M.F('cut_' + m.id + x + '_' + y))) return true; const i = m.ix(x, y); if (m.ar && !m.ar[i]) return true; if (m.sol[i]) return true; if (m.dyn && m.dyn.some(d => d[0] === x && d[1] === y && d[2]())) return true; return m.item.some(q => !q.hid && q.x === x && q.y === y && itOn(q)); };
/* 一個人往某個方向走一步。回 null＝走不過去，不然是 {tx,ty,jump} */
function can(e, d, o = {}){
  const m = W.map, [dx, dy] = DV[d], x = e.x + dx, y = e.y + dy, t = M.TER[m.get(x, y)]; if (!t) return null;
  if (o.ghost) return {tx: x, ty: y};
  if (t.j){ if (t.j !== d) return null; const X = x + dx, Y = y + dy, t2 = M.TER[m.get(X, Y)]; return t2 && !t2.w && !M.solidAt(m, X, Y) && !entAt(X, Y, e) ? {tx: X, ty: Y, jump: 1} : null; }
  if (M.solidAt(m, x, y)) return null; if (t.w && !e.surf) return null; const b = entAt(x, y, e); if (b && !(b === W.fol && e === W.p) && !o.thru) return null; if (e !== W.p && !o.force && m.warp[x + ',' + y]) return null;
  return {tx: x, ty: y, off: e.surf && !t.w};
}
W.mkEnt = mkEnt; W.step = go;
function go(e, d, c, ms){ e.d = d; e.mv = {ox: e.x, oy: e.y, p: 0, ms, jump: c.jump}; e.x = c.tx; e.y = c.ty; }
const stepMs = e => { const t = M.TER[W.map.get(e.x, e.y)] || {}; if (e.slide) return 95; if (e === W.p) return e.surf ? 150 : W.riding() ? (t.slow ? 200 : 88) : t.slow ? 330 : running() ? 128 : 225; return e.ms || 235; };
// 點了睡著的夢獸（roam.js）：快到的時候自己放輕腳步
const tiptoe = () => { const q = W.goal && W.goal.w; return q && q.sl && Math.abs(q.x - W.p.x) + Math.abs(q.y - W.p.y) < 5; }, running = () => !tiptoe() && !!(M.F('shoes') && (M.G.opt.run === 0 ? M.hold.b : !M.hold.b) || W.path && M.F('shoes'));
W.rush = () => running() || W.riding();

/* ---------- 換地圖 ---------- */
/* o.fade 0＝不淡出；o.quiet 不跳地名 */
W.enter = (id, x, y, d, o = {}) => {
  const m = M.mapOf(id); if (!m) return; const was = W.map; applySw(m); W.map = m; wipe(); W.path = null; W.goal = null; W.fx = []; if (!W.p) W.p = mkEnt({id: 'me'}); const p = W.p; p.k = M.G.lead; p.x = p.fx = x; p.y = p.fy = y; p.mv = null; p.slide = 0; if (d) p.d = d; p.ang = ANG[p.d]; p.surf = m.get(x, y) === '~'; W.cam.lock = null;
  W.ents = [p]; if (was !== m) m.npc.forEach(n => { n._e = null; }); W.fill = {}; W.rolled = 0; if (m.roll){ for (let i = 0; i < 5; i++) spr('yhole', i); if (!M.F(m.roll)){ const q = m.o.in; p.x = p.fx = x = q[0]; p.y = p.fy = y = q[1]; m.o.balls.forEach(([bx, by, c], i) => M.ball(bx, by, c, {id: 'ball' + i})); } } W.follow(1); W.refresh(); W.camSnap(); W.ar = null; W.seen = 0; W.lampOn = M.F('lamp'); areaCheck(o.quiet); G2(); W.wx = null; M.G.map = id; M.G.x = x; M.G.y = y; M.G.d = p.d;
};
const G2 = () => { W.wait = preload(); };
W.go = async (id, x, y, d, o = {}) => { W.busy++; W.path = null; await U.fade(true, o.c, o.ms); W.enter(id, x, y, d, o); await Promise.race([W.wait, M.wait(1500)]); if (o.mid) await o.mid(); await U.fade(false, o.c, o.ms); W.busy--; };
// 出現條件會變：重新看一次誰在、誰不在
W.refresh = () => { const m = W.map; applySw(m); m.npc.forEach(n => { const on = cond(n.if) && !(n.un && M.F(n.un)); if (on && !n._e){ const e = n._e = mkEnt({id: n.id, k: M.isDoll(n.k) ? swap(n.k) : n.k, x: n.x, y: n.y, d: n.d || 'd', n, big: n.big}); if (n.pos){ const q = n.pos(M.G); if (q){ e.x = e.fx = q[0]; e.y = e.fy = q[1]; if (q[2]) e.d = q[2]; } } e.home = [e.x, e.y]; if (n.bob) e.bob = 1; if (n.surf) e.surf = 1; if (n.em) e.em = {k: n.em, t: -999}; W.ents.push(e); } else if (!on && n._e){ W.ents = W.ents.filter(e => e !== n._e); n._e = null; } else if (on && n._e && !W.ents.includes(n._e)) W.ents.push(n._e); if (n._e && M.isDoll(n.k)) n._e.k = swap(n.k); if (n._e) n._e.re = n.tr && M.canRe ? M.canRe(n.tr) : false; }); };
W.camSnap = () => { const c = camAim(); W.cam.x = c[0]; W.cam.y = c[1]; };
/* 跟在後面的夢獸：隊伍第一隻還醒著的 */
W.follow = reset => { if (W.map && W.map.o && W.map.o.nofol){ W.ents = W.ents.filter(e => e !== W.fol); W.fol = null; if (M.picShow) M.picShow(); return; } const on = M.G.opt.fol !== 0 && M.G.party.length && M.F('mine'), k = on ? (M.G.party.find(m => m.hp > 0) || M.G.party[0]) : null; if (W.fol && (!k || W.fol.m !== k || reset)){ W.ents = W.ents.filter(e => e !== W.fol); if (!k || reset) W.fol = null; } if (!k) return; if (!W.fol || reset){ W.fol = mkEnt({id: 'fol', x: W.p.x, y: W.p.y, d: W.p.d}); W.fol.hide = 1; } W.fol.m = k; W.fol.k = k.no; W.fol.sh = k.sh; if (!W.ents.includes(W.fol)) W.ents.push(W.fol); };
function preload(){                                     // 附近會看到的圖先準備好
  const m = W.map, p = W.p, R = 16, s = new Set(), a = []; for (const o of m.obj.concat(m.flat)) if (Math.abs(o.x - p.x) < R + 8 && Math.abs(o.y - p.y) < R) s.add(o.id + '|' + (typeof o.v === 'function' ? o.v(M.G) : o.v)); s.forEach(k => { const [i, v] = k.split('|'); a.push(spr(i, +v).p); });
  const vw = Math.ceil(U.w / W.T / 2) + 1, vh = Math.ceil(U.h / W.T / 2) + 2; for (let y = p.y - vh; y <= p.y + vh; y++) for (let x = p.x - vw; x <= p.x + vw; x++){ const q = tileSpr(m, x, y); if (q) a.push(spr(q[0], q[1]).p); } W.ents.forEach(e => { if (Math.abs(e.x - p.x) < R && Math.abs(e.y - p.y) < R) a.push(entImg(e)); }); return Promise.all(a.filter(Boolean));
}
const entImg = e => { if (e.ball) return spr('yball', e.ball - 1).p; if (M.isDoll(e.k)) return (doll(e.k, ANG[e.d]) || {}).p; if (typeof e.k === 'number') return new Promise(ok => M.img(e.k, false, e.sh, ok)); return M.LOOK[e.k] ? sheet(e.k).p : null; };
let lastBgm = '';
function areaCheck(quiet){ const a = M.areaNow(); if (!a || a === W.ar) return; W.ar = a; if (!quiet && a.n && !a.mute) U.banner(a.n, typeof a.sub === 'function' ? a.sub(M.G) : a.sub); M.G.been = M.G.been || {}; if (W.map.out && !M.G.been[a.id]) M.G.been[a.id] = 1; W.music(); if (M.onArea) M.onArea(a); }
W.music = () => { const a = M.areaNow(); if (!a) return; const b = typeof a.bgm === 'function' ? a.bgm(M.G) : a.bgm; M.bgm(W.p.surf ? 'surf' : W.riding() && W.map.out && !a.town ? 'ride' : b || 'town'); };

/* ---------- 每一格 ---------- */
// 天色跟小窩一樣（js/sky.js）；沒有小窩的時候自己看時鐘
const clock = h => h >= 19 || h < 5 ? 'night' : h < 7 ? 'dawn' : h >= 17 ? 'dusk' : 'day';
const phase = M.sky = () => M.phase || (typeof skyPhase === 'function' ? skyPhase() : clock(new Date().getHours())), night = M.night = () => phase() === 'night';
W.tick = dt => {
  W.t += dt; const p = W.p; if (!p || !W.map) return;
  for (const e of W.ents){ if (e.on){ e.mv = null; e.x = e.on.x; e.y = e.on.y; e.fx = e.on.fx; e.fy = e.on.fy; continue; } if (e.mv){ const q = e.mv; q.p += dt / q.ms; e.ph += dt / q.ms; if (q.p >= 1){ const over = (q.p - 1) * q.ms; e.mv = null; e.fx = e.x; e.fy = e.y; e.st = 1 - e.st; if (e === p) arrive(over); else if (e.onEnd){ const f = e.onEnd; e.onEnd = null; f(); } } else { e.fx = q.ox + (e.x - q.ox) * q.p; e.fy = q.oy + (e.y - q.oy) * q.p; } }
    const ta = ANG[e.d]; if (e.ang !== ta){ let df = (ta - e.ang + 36) % 24 - 12; const mv = dt / (e.tms || 14); e.ang = Math.abs(df) <= mv ? ta : (e.ang + Math.sign(df) * mv + 24) % 24; } }
  if (!W.busy && !U.talking()) { if (!p.mv) control(); idle(dt); if (M.roamTick) M.roamTick(dt); }
  const c = camAim(), k = W.cam.lock ? 1 - Math.pow(.004, dt / 1000) : 1; W.cam.x += (c[0] - W.cam.x) * k; W.cam.y += (c[1] - W.cam.y) * k;
};
function camAim(){ const L = W.cam.lock; if (L) return [L.x + .5, L.y + .5]; const p = W.p, m = W.map; let x = p.fx + .5, y = p.fy + .3; if (!m.out){ const hw = U.w / W.T / 2, hh = U.h / W.T / 2, ov = .6; x = m.w <= hw * 2 ? m.w / 2 : Math.max(hw - ov, Math.min(m.w - hw + ov, x)); y = m.h <= hh * 2 ? m.h / 2 : Math.max(hh - ov, Math.min(m.h - hh + ov, y)); } return [x, y]; }
/* 推毛線球：1＝推動了、0＝推不動、-1＝還在滾，等一下 */
const ROLL = 1 / .43;                                   // 滾一格轉多少
M.ball = (x, y, c, o) => { const e = mkEnt(Object.assign({k: 'ball', ball: 1 + (c || 0), x, y, a: 0}, o)); W.ents.push(e); return e; };
const rollTo = (b, d) => { const m = W.map, [dx, dy] = DV[d], x = b.x + dx, y = b.y + dy, k = x + ',' + y, t = M.TER[m.get(x, y)]; if (m.hole && k in m.hole && !full(m, k)) return entAt(x, y, b) ? null : {tx: x, ty: y, hole: k}; if (!t || t.j || t.w || m.warp[k] || M.solidAt(m, x, y)) return null; const e = entAt(x, y, b); return e && e !== W.fol ? null : {tx: x, ty: y}; };
const spin = (b, d) => { b.sg = d === 'l' || d === 'u' ? -1 : 1; b.a = (b.a || 0) + b.sg * ROLL / (b.big || 1); };
const sink = (b, k) => { const m = W.map; b.sink = W.t || 1; W.fill[k] = b.ball; M.sfx('plop'); setTimeout(() => { W.ents = W.ents.filter(e => e !== b); }, M.FAST ? 0 : 260); if (Object.keys(m.hole).every(q => full(m, q))){ M.setF(m.roll); M.sfx('solve'); W.rolled = 1; } };
const push = M.push = (b, d) => {
  const p = W.p; if (b.mv || b.sink || W.t < (p.pw || 0)) return -1; const c = rollTo(b, d); if (!c) return 0; const x = b.x, y = b.y, ox = p.x, oy = p.y; spin(b, d); M.sfx('roll'); go(b, d, c, 232); b.onEnd = () => { if (c.hole) sink(b, c.hole); }; go(p, d, {tx: x, ty: y}, 262); p.was = 1; p.pw = W.t + 262 + 120; trail(ox, oy, d, {}); return 1;
};
const ballAt = d => { const p = W.p, x = p.x + DV[d][0], y = p.y + DV[d][1]; return W.ents.find(e => e.ball && !e.sink && e.x === x && e.y === y); };
// 劇情用：球自己滾幾格
M.rollBall = async (b, ds, ms) => { for (const d of ds){ spin(b, d); M.sfx('roll'); const c = {tx: b.x + DV[d][0], ty: b.y + DV[d][1]}; if (M.FAST){ b.x = b.fx = c.tx; b.y = b.fy = c.ty; continue; } await new Promise(ok => { go(b, d, c, ms || 240); b.onEnd = ok; }); } };
// 主角：看現在按著哪個方向，或照點好的路走
function control(over){
  const p = W.p; let d = M.hold.d; if (d){ W.path = null; W.goal = null; } else if (W.path && W.path.length) d = W.path.shift(); else if (W.path){ const g = W.goal; W.path = null; W.goal = null; if (g && g.w){ M.roamChase(g); return; } if (g && g.d){ p.d = g.d; if (g.a) M.onA(1); } return; } else return;
  if (d !== p.d && M.hold.d && performance.now() - (M.hold.t || 0) < 70 && !p.was){ p.d = d; return; }
  const c = can(p, d); p.d = d; if (!c){ const b = entAt(p.x + DV[d][0], p.y + DV[d][1], p); if (b && b.wild){ W.path = null; W.goal = null; M.roamHit(b); return; } }
  if (!c && W.map.hole){ const b = ballAt(d); if (b && push(b, d)){ W.path = null; W.goal = null; return; } }
  if (!c){ const w = W.map.warp[(p.x + DV[d][0]) + ',' + (p.y + DV[d][1])]; if (W.path){ W.path = null; W.goal = null; } if (performance.now() - (W.bump || 0) > 380){ W.bump = performance.now(); M.sfx('bump'); } p.was = 0; return; }
  const ox = p.x, oy = p.y; if (c.off){ p.surf = false; M.sfx('step'); W.music(); } go(p, d, c, c.jump ? 330 : stepMs(p)); p.was = 1; if (c.jump) M.sfx('jump');
  if (over) p.mv.p = Math.min(.5, over / p.mv.ms);
  trail(ox, oy, d, c);
}
// 跟在後面的走到主角剛剛站的那一格
function trail(ox, oy, d, c){
  const p = W.p, f = W.fol; if (f){ if (p.surf) f.hide = 1; else if (f.hide){ f.x = f.fx = ox; f.y = f.fy = oy; f.d = d; f.hide = 0; f.pop = W.t; } else if (f.x !== ox || f.y !== oy){ const dx = ox - f.x, dy = oy - f.y; if (Math.abs(dx) + Math.abs(dy) > 3){ f.x = f.fx = ox; f.y = f.fy = oy; f.mv = null; } else { f.d = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'l' : 'r') : (dy < 0 ? 'u' : 'd'); f.mv = {ox: f.fx, oy: f.fy, p: 0, ms: p.mv.ms, jump: Math.abs(dx) + Math.abs(dy) > 1 && c.jump}; f.x = ox; f.y = oy; } } }
}
/* 走到新的一格 */
let stepN = 0;
function arrive(over){
  const p = W.p, m = W.map, G = M.G, t = M.TER[m.get(p.x, p.y)] || {}, a = M.areaNow(); G.map = m.id; G.x = p.x; G.y = p.y; G.d = p.d; G.steps = (G.steps || 0) + 1;
  areaCheck(); const ch = m.get(p.x, p.y); stepN++; const rd = W.riding(); if (!p.surf && stepN % (rd ? 3 : running() ? 2 : 1) === 0) M.sfx(ch === '"' || ch === 'g' ? 'grass' : ch === 'm' ? 'mud' : rd ? 'bike' : m.room ? 'floor' : 'step'); if (ch === '"') W.fx.push({k: 'leaf', x: p.x + .5, y: p.y + .8, t: W.t});
  if (G.steps % 128 === 0) G.party.forEach(q => { if (q.hp > 0) M.addFr(q, 1); }); if (G.spray > 0 && --G.spray === 0) W.spent = 1;
  const w = m.warp[p.x + ',' + p.y]; if (w){ if (warp(w)) return; }
  const pd = m.pad[p.x + ',' + p.y]; if (pd && !p.fly){ p.fly = 1; W.path = null; p.slide = 0; const f = W.fol; if (f) f.hide = 1; M.sfx('jump'); const n = Math.abs(pd[0] - p.x) + Math.abs(pd[1] - p.y); go(p, Math.abs(pd[0] - p.x) > Math.abs(pd[1] - p.y) ? (pd[0] > p.x ? 'r' : 'l') : pd[1] > p.y ? 'd' : 'u', {tx: pd[0], ty: pd[1], jump: Math.min(2.2, .8 + n * .16)}, 260 + n * 55); return; } if (p.fly){ p.fly = 0; M.sfx('step'); }
  if (trigger()) return;
  if (sight()) return;
  if (W.rolled){ W.rolled = 0; if (m.o && m.o.done){ W.path = null; M.run(m.o.done); return; } }
  if (t.ice || m.get(p.x, p.y) === 'i'){ const c = can(p, p.d); if (c){ p.slide = 1; go(p, p.d, c, 95); const f = W.fol; if (f) f.hide = 1; return; } } p.slide = 0;
  if (W.spent){ W.spent = 0; W.path = null; M.run(M.sprayAsk); return; }   // 噴霧散掉了：問要不要再噴一瓶
  if (M.onStep && M.onStep()) return;                   // 托兒所、夢蛋（extra.js）
  if (t.e && encounter(t.e, a)) return;
  if (M.hold.d || W.path) control(over); else p.was = 0;
}
// 站在會發生事情的格子上
function trigger(){ const p = W.p, m = W.map; if (W.busy || U.talking()) return false; for (const q of m.trg) if (p.x >= q.x && p.x < q.x + q.w && p.y >= q.y && p.y < q.y + q.h && cond(q.if)){ p.slide = 0; W.path = null; M.run(q.run, q); return true; } return false; }
W.trigger = trigger;
function warp(w){
  if (w.if && !cond(w.if)){ W.path = null; M.run(async g => { await g.say(w.no || '現在還不能進去。'); await g.walk('me', OP[W.p.d], {thru: 1}); }); return true; }
  const G = M.G; M.sfx(w.door ? 'door' : w.to === W.map.id ? 'warp' : 'stairs'); let to = w.to, x = w.x, y = w.y, d = w.d; if (w.back || to === 'back'){ const b = G.back || {map: 'out', x: W.p.x, y: W.p.y}; to = b.map; x = b.x; y = b.y; d = 'd'; }
  else if (M.AREA[to]) [x, y] = M.loc(to, x, y), to = 'out';
  if (W.map.out && to !== 'out'){ G.back = {map: 'out', x: W.p.x, y: W.p.y + 1}; if (x == null){ const o = M.ROOM[to]; if (!o){ console.warn('沒有這間', to); return false; } M.room(to); x = o.in ? o.in[0] : Array.isArray(o.ex) ? o.ex[0] : o.ex; y = o.in ? o.in[1] : o.h - 2; d = 'u'; } }
  W.go(to, x, y, d || W.p.d).then(() => { if (!W.map || !W.p) return; M.save(1); if (W.map.o && W.map.o.enter && !W.busy) M.run(W.map.o.enter); else trigger(); }); return true;
}
/* 遇到野生的 */
const table = M.encTable = (a, k) => ((a && a.enc && a.enc[k]) || []).filter(r => !r[4] || (r[4] === 'n' ? night() : r[4] === 'd' ? !night() : cond(r[4])));
function encounter(k, a){ const l = table(a, k); if (!l.length || !M.G.party.some(q => q.hp > 0) || a.safari && !M.F('gb')) return false; W.since = (W.since || 0) + 1; const rate = (k === 'c' ? .055 : k === 'w' ? .06 : .105) * (W.since < 4 ? .25 : W.since > 24 ? 1.8 : 1) * (M.roamOn && M.roamOn() ? .7 : 1); if (M.noEnc || Math.random() > rate) return false; const r = M.swRoll && M.swRoll(k, a, l) || M.rollEnc(l), hi = M.G.party.find(q => q.hp > 0); if (M.G.spray > 0 && r.lv < hi.lv && !a.safari) return false; W.since = 0; W.path = null; M.run(async g => { if (a.safari) await M.safari(r.no, r.lv); else await M.wild(r.no, r.lv, {where: k, mk: r.mk}); }); return true; }
M.rollEnc = l => { let s = 0; l.forEach(r => { s += r[3]; }); let q = Math.random() * s; const r = l.find(z => (q -= z[3]) < 0) || l[0]; return {no: r[0], lv: r[1] + Math.floor(Math.random() * (r[2] - r[1] + 1))}; };
/* 訓練家看到了 */
function sight(){
  const p = W.p, m = W.map; if (!M.G.party.some(q => q.hp > 0)) return false;
  for (const e of W.ents){ const n = e.n; if (!n || !n.tr || M.F('t_' + n.tr) || n.nosee || e.mv || (M.TR[n.tr] || {}).dbl && M.G.party.filter(q => q.hp > 0).length < 2) continue; const R = n.see || 5, dx = p.x - e.x, dy = p.y - e.y, [vx, vy] = DV[e.d]; const k = vx ? dx * vx : dy * vy; if (k < 1 || k > R || (vx ? dy : dx)) continue; let ok = true; for (let i = 1; i < k; i++) if (M.solidAt(m, e.x + vx * i, e.y + vy * i) || (M.TER[m.get(e.x + vx * i, e.y + vy * i)] || {}).w && m.get(e.x, e.y) !== '~'){ ok = false; break; } if (!ok) continue;
    W.path = null; p.slide = 0; M.run(async g => { const mt = W.ents.find(q => q !== e && q.n && q.n.tr === n.tr); M.sfx('spot'); M.bgm('spot'); if (mt){ mt.d = e.d; g.emote(mt, '!'); } await g.emote(e, '!'); for (let i = 1; i < k; i++) await Promise.all([g.walk(e, e.d, {thru: 1}), mt && !M.solidAt(m, mt.x + vx, mt.y + vy) && g.walk(mt, mt.d, {thru: 1})]); p.d = OP[e.d]; await M.trainer(n.tr, e); }); return true; }
  return false;
}
// 路人沒事會轉頭、走兩步
const byDoor = (x, y) => [[0, 0], [0, -1], [0, 1], [-1, 0], [1, 0]].some(([a, b]) => W.map.warp[(x + a) + ',' + (y + b)]);   // 門口不站人，不然會擋到要進去的
function idle(dt){ for (const e of W.ents){ const n = e.n; if (!n || !n.mv || e.mv || M.calm()) continue; e.nx = e.nx == null ? 900 + Math.random() * 2600 : e.nx - dt; if (e.nx > 0) continue; e.nx = 1100 + Math.random() * 3000; if (Math.abs(e.x - W.p.x) > 16 || Math.abs(e.y - W.p.y) > 12) continue; const d = 'udlr'[Math.random() * 4 | 0]; if (n.mv === 't' || Math.random() < .4){ e.d = n.look ? n.look[Math.random() * n.look.length | 0] : d; if (n.tr) sight(); continue; } const [dx, dy] = DV[d]; if (Math.abs(e.x + dx - e.home[0]) > (n.r || 2) || Math.abs(e.y + dy - e.home[1]) > (n.r || 2)) continue; if (byDoor(e.x + dx, e.y + dy)){ e.d = d; continue; } const c = can(e, d); if (c && !c.jump && !M.F('nomove')) go(e, d, c, 300); else e.d = d; } }

/* ---------- 按 A、點地圖 ---------- */
M.onA = async quiet => {
  const p = W.p, m = W.map; if (W.busy || !p || p.mv || U.talking()) return; let [dx, dy] = DV[p.d], x = p.x + dx, y = p.y + dy; const dy2 = M.DOLL;
  let e = entAt(x, y, p); const acts = m.act[x + ',' + y]; if ((!e || e === W.fol) && acts && acts.some(o => /count|healer|desk/.test(o.id))){ const e2 = entAt(x + dx, y + dy, p) || (acts.some(o => o.id === 'healer') && entAt(x + dx * 1, y + dy * 2, p)); if (e2) e = e2; }
  if (e && e.ball && !quiet){ if (m.hole && !push(e, p.d)) return M.run(g => M.ST.stuck(g)); return; }
  if (e && e !== W.fol){ if (e.wild) return M.roamHit(e); if (e.n) return M.run(g => talk(g, e)); return; }
  const it = m.item.find(q => q.x === x && q.y === y && itOn(q)) || m.item.find(q => q.hid && q.x === p.x && q.y === p.y && itOn(q)); if (it) return M.run(async g => { if (it.tr) return M.ST.pearl(g, it); M.setF(it.f); await g.give(it.i, it.n, {find: 1}); M.save(1); });
  const o = acts && acts.filter(q => cond(q.if)).sort((a, b) => (b.t || b.run || b.act || b.tg ? 1 : 0) - (a.t || a.run || a.act || a.tg ? 1 : 0))[0];
  if (o && (o.run || o.tg || o.t || o.act || M.OBJTX[o.id])) return M.run(async g => { if (o.tg) return toggle(g, o); if (o.run) return o.run(g, o); if (o.act) return M.ACT[o.act](g, o); const t = o.t || M.OBJTX[o.id]; for (const s of [].concat(typeof t === 'function' ? t(M.G, o) : t)) await g.say(s); });
  const c = m.get(x, y), T = M.TER[c]; if (T && T.cut && !M.F('cut_' + m.id + x + '_' + y)) return M.run(g => M.ACT.cut(g, x, y)); if (T && T.w && !p.surf) return M.run(g => M.ACT.water(g, x, y));
  if (e === W.fol) return M.run(g => M.ACT.pet(g));
};
async function talk(g, e){
  const n = e.n; if (!n.stay) e.d = OP[W.p.d]; if (n.tr && !M.F('t_' + n.tr)) return M.trainer(n.tr, e); if (n.tr && M.canRe(n.tr) && M.G.party.some(q => q.hp > 0) && await M.rematch(g, e)) return; if (n.run) return n.run(g, e); if (n.act) return M.ACT[n.act](g, e, n);
  let t = n.t; if (n.tr){ const T = M.TR[n.tr]; t = n.two && T.aft2 || T.aft || t; } if (typeof t === 'function') t = t(M.G); if (!t) return; for (const s of [].concat(t)) await g.say(s, n.nm || (M.isDoll(n.k) ? n.k : null), {who: n.k});
}
M.onB = () => {}; 
M.onDir = k => { const p = W.p; if (!p || p.mv || W.busy || U.talking()) return; W.path = null; };
/* 點地圖：走過去；點到人或東西就走到旁邊再按 A */
M.onTap = (px, py) => {
  const p = W.p, m = W.map; if (W.busy || !p || U.talking()) return; const x = Math.floor((px - U.w / 2) / W.T + W.cam.x), y = Math.floor((py - U.h / 2) / W.T + W.cam.y); if (x === p.x && y === p.y){ M.onA(); return; }
  let hit = entAt(x, y, p); if (!hit || hit === W.fol){ const up = entAt(x, y + 1, p); if (up && up !== W.fol && !M.reach(x, y)) hit = up; }
  const tx = hit && hit !== W.fol ? hit.x : x, ty = hit && hit !== W.fol ? hit.y : y, T = M.TER[m.get(tx, ty)]; if (!T && !(m.act[tx + ',' + ty])) return;
  const solid = hit && hit !== W.fol || M.solidAt(m, tx, ty) || T && T.w && !p.surf || !!hit; let r = null; if (!solid) r = find(p, tx, ty, 0); else { r = find(p, tx, ty, 1); if (!r && hit && hit.n && W.map.act[tx + ',' + (ty + 1)]) r = find(p, tx, ty + 1, 1); }
  if (!r && !solid) r = find(p, tx, ty, 1); if (!r) return; W.path = r.dirs; W.goal = hit && hit.wild ? {w: hit, n: 0} : solid ? {d: r.face, a: 1} : null; W.mark = {x: tx, y: ty, t: W.t}; M.sfx('blip'); if (!r.dirs.length && solid){ p.d = r.face; W.path = null; W.goal = null; if (!p.mv) M.onA(); }
};
M.reach = (x, y) => !M.solidAt(W.map, x, y);
/* 找路（上限 1500 格） */
function find(p, tx, ty, near){
  const m = W.map, q = [[p.x, p.y]], from = {[p.x + ',' + p.y]: ''}, end = (x, y) => near ? Math.abs(x - tx) + Math.abs(y - ty) === 1 : x === tx && y === ty; let n = 0;
  while (q.length && n++ < 1500){ const [x, y] = q.shift(); if (end(x, y)){ const ds = []; let k = x + ',' + y; while (from[k]){ const [d, pk] = from[k]; ds.unshift(d); k = pk; } let face = null; if (near) face = tx < x ? 'l' : tx > x ? 'r' : ty < y ? 'u' : 'd'; return {dirs: ds, face}; }
    for (const d of 'udlr'){ const c = can({x, y, surf: p.surf}, d, {force: 1}); if (!c) continue; const k = c.tx + ',' + c.ty; if (from[k] != null) continue; if (Math.abs(c.tx - p.x) > 16 || Math.abs(c.ty - p.y) > 14) continue; if (m.warp[k] && !(c.tx === tx && c.ty === ty)) continue; if (c.off && !(c.tx === tx && c.ty === ty) && 0) continue; from[k] = [d, x + ',' + y]; q.push([c.tx, c.ty]); } } return null;
}
W.find = find; W.can = can; W.entAt = entAt;

/* ---------- 寫劇情用的 g ---------- */
const E = x => x === 'me' ? W.p : x === 'fol' ? W.fol : typeof x === 'object' ? x : W.ents.find(e => e.id === x || e.n && (e.n.id === x || e.n.k === x)) || (() => { console.warn('[mon] 找不到人', x); return null; })();
/* 換了主角：劇情裡「薯餅」說的話由現在的主角說；那隻娃娃原本的戲由薯餅代班 */
const swap = M.swapDoll = n => { const l = M.G && M.G.lead; return !l || l === 'sloth' ? n : n === 'sloth' ? l : n === l ? 'sloth' : n; };
const who = (n, o) => { n = swap(n); const d = n && M.DOLL[n]; return Object.assign({n: d ? d.n : n || '', who: d ? n : null}, o, o && o.who ? {who: swap(o.who)} : {}); };
const TX = t => String(t).replace(/\{me\}/g, M.DOLL[M.G.lead].n);
const g = M.g = {
  E, F: M.F, set: M.setF, wait: M.wait, sfx: k => M.sfx(k), bgm: k => M.bgm(k), music: () => W.music(),
  // 說話：n 可以是娃娃 id、路人的名字，或不寫（旁白）
  say: async (t, n, o) => { await U.say(TX(t), who(n, o)); },
  ask: (t, n, o) => U.ask(TX(t), who(n, o)),
  pick: async (t, list, n, o = {}) => { if (t) await U.say(TX(t), Object.assign(who(n, o.who ? {who: o.who} : null), {hold: 1})); return U.choose(list, o); },
  walk: async (e, ds, o = {}) => { e = E(e); if (!e) return; for (const d of ds){ if (d === '.'){ await M.wait(200); continue; } if (d === d.toUpperCase() && /[UDLR]/.test(d)){ e.d = d.toLowerCase(); await M.wait(120); continue; } const c = can(e, d, {thru: 1, force: 1, ghost: o.ghost}); e.d = d; if (!c){ await M.wait(120); continue; } if (M.FAST){ e.x = e.fx = c.tx; e.y = e.fy = c.ty; e.mv = null; continue; } const f = W.fol; if (e === W.p && f && !f.hide && !o.nof){ f.d = W.p.x - f.x ? (W.p.x > f.x ? 'r' : 'l') : W.p.y - f.y ? (W.p.y > f.y ? 'd' : 'u') : f.d; f.mv = {ox: f.fx, oy: f.fy, p: 0, ms: o.ms || 225}; f.x = W.p.x; f.y = W.p.y; } go(e, d, c, o.ms || (c.jump ? 330 : 225)); await new Promise(r => { const t = setInterval(() => { if (!e.mv){ clearInterval(t); r(); } }, 12); }); } if (e === W.p){ M.G.x = e.x; M.G.y = e.y; } },
  // 走到某一格（找路，可以穿過別人）
  to: async (e, x, y, o = {}) => { e = E(e); if (!e) return; const s = {x: e.x, y: e.y, surf: e.surf}; const q = [[s.x, s.y]], from = {[s.x + ',' + s.y]: ''}; let hit = null, n = 0; while (q.length && n++ < 1600){ const [a, b] = q.shift(); if (a === x && b === y){ hit = 1; break; } for (const d of 'udlr'){ const c = can({x: a, y: b}, d, {thru: 1, force: 1}); if (!c || c.jump) continue; const k = c.tx + ',' + c.ty; if (from[k] != null || (W.p !== e && c.tx === W.p.x && c.ty === W.p.y && !(x === W.p.x && y === W.p.y))) continue; from[k] = [d, a + ',' + b]; q.push([c.tx, c.ty]); } } if (!hit){ e.x = e.fx = x; e.y = e.fy = y; return; } let ds = '', k = x + ',' + y; while (from[k]){ ds = from[k][0] + ds; k = from[k][1]; } await g.walk(e, ds, o); },
  face: (e, d) => { e = E(e); if (!e) return; if (d.length > 1 || !DV[d]){ const t = E(d); if (!t) return; const dx = t.x - e.x, dy = t.y - e.y; d = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'l' : 'r') : (dy < 0 ? 'u' : 'd'); } e.d = d; },
  emote: async (e, k, ms) => { e = E(e); if (!e) return; e.em = {k, t: W.t}; if (k === '!') M.sfx('em'); await M.wait(ms || 620); e.em = null; },
  hop: async (e, h, ms) => { e = E(e); if (!e) return; e.hop = W.t; e.hh = h || .4; e.hd = ms || 300; M.sfx('jump'); await M.wait(e.hd + 20); },   // h 跳多高（幾格）
  add: (k, x, y, d, o = {}) => { const e = mkEnt(Object.assign({k: M.isDoll(k) ? swap(k) : k, x, y, d: d || 'd', id: o.id || k}, o)); if (W.map.out && o.ar){ const a = M.AREA[o.ar].at; e.x = e.fx = x + a[0]; e.y = e.fy = y + a[1]; } W.ents.push(e); return e; },
  rm: e => { e = E(e); if (e){ W.ents = W.ents.filter(q => q !== e); if (e.n) e.n._e = e.n._e === e ? null : e.n._e; } },
  put: (e, x, y, d) => { e = E(e); if (e){ e.x = e.fx = x; e.y = e.fy = y; e.mv = null; if (d) e.d = d; } },
  cam: async (x, y, ms) => { if (x == null){ W.cam.lock = W.p ? {x: W.p.x, y: W.p.y} : null; await M.wait(ms || 500); W.cam.lock = null; return; } const e = typeof x === 'string' ? E(x) : null; W.cam.lock = e ? {x: e.x, y: e.y} : {x, y}; await M.wait(e ? y || 600 : ms || 600); },
  fade: (on, c, ms) => U.fade(on, c, ms), flash: (c, ms) => U.flash(c, ms), shake: async ms => { U.shake(); M.sfx('quake'); await M.wait(ms || 400); }, go: (id, x, y, d, o) => { if (M.AREA[id]){ [x, y] = M.loc(id, x, y); id = 'out'; } return W.go(id, x, y, d, o); },
  // 拿到東西
  give: async (id, n = 1, o = {}) => { const it = M.ITEMS[id]; if (!it){ console.warn('[mon] 沒有這個道具', id); return; } M.addItem(id, n); M.sfx(it.g === 'key' ? 'key' : 'item'); const me = M.DOLL[M.G.lead].n, nn = it.n + (it.tm ? `　${M.MOVES[it.tm].n}` : ''); await U.say(o.t || (o.find ? `${me}撿到了【${nn}】${n > 1 ? ` ${n} 個` : ''}！` : `拿到【${nn}】${n > 1 ? ` ${n} 個` : ''}了！`), {ic: id}); if (it.g === 'key' || o.ds) await U.say(it.ds); },
  money: async n => { M.G.money += n; M.sfx('coin'); await U.say(`拿到 ${n} 顆鈕扣！`); },
  heal: async o => { M.G.party.forEach(M.heal); }, save: () => M.save(1), refresh: () => W.refresh(), busy: v => { W.busy += v; },
  battle: (id, e, o) => M.trainer(id, e, o), wild: (no, lv, o) => M.wild(no, lv, o), toast: t => U.toast(t),
};
/* 跑一段劇情：跑的時候不能走路 */
M.run = async (fn, a) => { if (!fn) return; W.busy++; W.path = null; W.goal = null; M.hold.t = performance.now(); try { await fn(g, a); } catch (e){ if (e !== 'quit') console.error('[mon] 劇情', e); U.keep(0); U.hideBox(); } W.busy = Math.max(0, W.busy - 1); if (!W.busy && U.root){ if (W.p) W.p.was = 0; if (!U._keep) U.hideBox(); if (W.map){ W.refresh(); W.follow(); if (M.dexTell) M.dexTell(); } } };

/* ================= 畫 ================= */
const chunks = new Map(), CN = 8, keepN = () => Math.max(16, Math.min(42, 27e6 / (CN * TD) ** 2));   // 大螢幕一塊比較大，少留幾塊，免得吃太多記憶體
// 丟掉的那幾塊留著重複用，不要一直開新的畫布（手機不會馬上把記憶體收回去）
const pool = [], free = k => { const c = chunks.get(k); if (!c) return; chunks.delete(k); if (pool.length < 24) pool.push(c); else c.width = c.height = 0; }, wipe = () => [...chunks.keys()].forEach(free);
function chunk(cx, cy){ const k = cx + ',' + cy, n = CN * TD; let c = chunks.get(k); if (c){ chunks.delete(k); chunks.set(k, c); return c; } c = pool.pop() || document.createElement('canvas'); c.width = n; if (c.height !== n) c.height = n; M.drawGround(c.getContext('2d'), W.map, cx * CN, cy * CN, CN, TD); chunks.set(k, c); if (chunks.size > keepN()) free(chunks.keys().next().value); return c; }
// 旁邊一圈先在背後畫好（一次一塊，往前走的那一邊先），走過去才不會頓一下。留不下那麼多塊就不先畫
let preT = 0;
function ahead(a, b, c, d){ const now = performance.now(), m = W.map, p = W.p; if (now < preT || (c - a + 3) * (d - b + 3) > keepN()) return; const [vx, vy] = {u: [0, -1], d: [0, 1], l: [-1, 0], r: [1, 0]}[p.d] || [0, 0], mx = (a + c) / 2, my = (b + d) / 2; let best = null, bs = 1e9;
  for (let cy = b - 1; cy <= d + 1; cy++) for (let cx = a - 1; cx <= c + 1; cx++){ if (chunks.has(cx + ',' + cy) || !m.out && (cx < 0 || cy < 0 || cx * CN >= m.w || cy * CN >= m.h)) continue; const s = Math.abs(cx - mx) + Math.abs(cy - my) - 3 * ((cx - mx) * vx + (cy - my) * vy); if (s < bs){ bs = s; best = [cx, cy]; } }
  if (best) chunk(best[0], best[1]); preT = performance.now() + (!best ? 250 : p.mv ? 200 : 40); }
W.redraw = (x, y) => { if (x == null){ wipe(); return; } for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) free(Math.floor((x + i) / CN) + ',' + Math.floor((y + j) / CN)); };
// 有些東西是照地面代號長出來的（樹、柵欄、石頭、灌木）
function tileSpr(m, x, y){ const t = m.get(x, y); if (t === 'T'){ const h = m.th(x, y), id = h && h.tree || 'tree', n = M.OBJ[id].v || 1; return [id, hash(x, y, 1) * n | 0]; } if (t === 'F') return ['fence', 0]; if (t === 'R') return ['rock', hash(x, y, 1) * 2 | 0]; if (t === 'b') return M.F('cut_' + m.id + x + '_' + y) ? null : ['bush', 0]; if (t === 'M') return ['mudpile', 0]; if (t === 'f') return ['flower', hash(x, y, 1) * 4 | 0]; return null; }
const TU = {};
W.draw = () => {
  TK = performance.now() / 1000 | 0; sweep();
  const c = U.cv.getContext('2d'), w = U.cv.width, h = U.cv.height, m = W.map, p = W.p; if (!m || !p || !TD) return; c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
  const ox = Math.round(w / 2 - W.cam.x * TD), oy = Math.round(h / 2 - W.cam.y * TD), x0 = Math.floor(-ox / TD), y0 = Math.floor(-oy / TD), x1 = Math.ceil((w - ox) / TD), y1 = Math.ceil((h - oy) / TD); W.ox = ox; W.oy = oy;
  if (!m.out){ c.fillStyle = m.cave ? (m.o.sea && M.TH[m.o.th].wa || M.TH[m.o.th || 'cave'].wall) : (m.room && m.room.bg) || '#2b2440'; c.fillRect(0, 0, w, h); }
  // 地面
  const ca = Math.floor(x0 / CN), cb = Math.floor(y0 / CN), cc = Math.floor((x1 - 1) / CN), cd = Math.floor((y1 - 1) / CN); for (let cy = cb; cy <= cd; cy++) for (let cx = ca; cx <= cc; cx++) c.drawImage(chunk(cx, cy), ox + cx * CN * TD, oy + cy * CN * TD);
  if (!W.busy || p.mv) ahead(ca, cb, cc, cd);
  const L = [], add = (y, f) => L.push([y, L.length, f]), t = W.t, calm = M.calm();
  // 水波
  c.lineCap = 'round'; for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) if (m.get(x, y) === '~' && hash(x, y, 21) < .28){ const q = ((t / 2600 + hash(x, y, 22)) % 1), a = Math.sin(q * Math.PI); c.strokeStyle = `rgba(255,255,255,${(a * .75).toFixed(2)})`; c.lineWidth = TD * .045; const X = ox + (x + .2 + q * .3) * TD, Y = oy + (y + .35 + hash(x, y, 23) * .4) * TD; c.beginPath(); c.arc(X + TD * .12, Y, TD * .12, Math.PI * 1.12, Math.PI * 1.88); c.arc(X + TD * .35, Y, TD * .12, Math.PI * 1.12, Math.PI * 1.88); c.stroke(); }
  // 貼在地上的
  const img = (id, v, x, y, fl) => { const d = M.OBJ[id], s = spr(id, v); if (!s.c) return; const X = Math.round(ox + (x + d.w / 2) * TD - s.w / 2), Y = Math.round(oy + (y + d.h) * TD + d.b * TD / 48 - s.h); c.drawImage(s.c, X, Y); };
  for (const o of m.flat){ const d = M.OBJ[o.id]; if (o.x > x1 || o.x + d.w < x0 || o.y > y1 || o.y + d.h < y0 - 1 || !cond(o.if)) continue; img(o.id, typeof o.v === 'function' ? o.v(M.G) : o.v, o.x, o.y); }
  if (m.str) for (const s of m.str) yarnLine(c, s, ox, oy);
  // 樹、草、柵欄
  for (let y = y0 - 1; y < y1 + 2; y++) for (let x = x0 - 1; x < x1 + 1; x++){ const q = tileSpr(m, x, y); if (q){ if (q[0] === 'flower') img(q[0], q[1], x, y); else add(y + .97, () => img(q[0], q[1], x, y)); } const ch = m.get(x, y); if (ch === '"' || ch === 'g'){ const th = m.th(x, y) || M.TH.grass, v = th.tu || 0, s = spr('tuft', v); if (s.c){ const on = p.x === x && p.y === y && p.mv ? Math.sin(t / 45) * TD * .05 : calm ? 0 : Math.sin(t / 700 + x * 1.3 + y) * TD * .018; const X = Math.round(ox + (x + .5) * TD - s.w / 2 + on), Y = oy + y * TD; add(y + .52, () => c.drawImage(s.c, X, Math.round(Y + TD * .52 - s.h))); add(y + 1.0, () => c.drawImage(s.c, X, Math.round(Y + TD * 1.02 - s.h))); } } }
  for (const o of m.obj){ const d = M.OBJ[o.id]; if (o.x > x1 + 1 || o.x + d.w < x0 - 1 || o.y > y1 + 4 || o.y + d.h < y0 - 1 || !cond(o.if)) continue; add(o.foot - .03, () => img(o.id, typeof o.v === 'function' ? o.v(M.G) : o.v, o.x, o.y)); }
  for (const q of m.item){ if (q.x < x0 - 1 || q.x > x1 || q.y < y0 - 1 || q.y > y1 || !itOn(q)) continue; if (q.hid){ const k = (t / 1900 + hash(q.x, q.y)) % 1; if (k < .25 && !calm) add(q.y + 1, () => star(c, ox + (q.x + .5) * TD, oy + (q.y + .5) * TD, TD * .13 * Math.sin(k * 4 * Math.PI), '#fff8c8')); } else { const k = q.tr && !calm ? (t / 4300 + hash(q.x, q.y)) % 1 : 1, dx = k < .07 ? Math.sin(k / .07 * Math.PI * 4) * .05 : 0; add(q.y + .9, () => img('ball', 0, q.x + dx, q.y)); } }   // tr：假的球，偶爾偷偷動一下
  for (const e of W.ents){ if (e.hide || e.fx < x0 - 2 || e.fx > x1 + 1 || e.fy < y0 - 2 || e.fy > y1 + 2) continue; add(e.fy + .9 + (e === p ? .01 : 0) + (e.z || 0), () => drawEnt(c, e, ox, oy)); }
  L.sort((a, b) => a[0] - b[0] || a[1] - b[1]); for (const q of L) q[2]();
  // 小效果
  W.fx = W.fx.filter(f => t - f.t < 420); for (const f of W.fx) if (f.k === 'leaf'){ const k = (t - f.t) / 420; c.fillStyle = (m.th(f.x | 0, f.y | 0) || M.TH.grass).tg; for (let i = 0; i < 5; i++){ const a = i * 1.26 + .4; c.globalAlpha = 1 - k; c.beginPath(); c.ellipse(ox + (f.x + Math.cos(a) * k * .7) * TD, oy + (f.y - .2 - Math.sin(k * Math.PI) * .35 + Math.sin(a) * .16) * TD, TD * .07, TD * .04, a + k * 4, 0, 7); c.fill(); } c.globalAlpha = 1; }
  if (W.mark && t - W.mark.t < 500){ const k = (t - W.mark.t) / 500; c.strokeStyle = `rgba(255,255,255,${(1 - k).toFixed(2)})`; c.lineWidth = TD * .07; c.beginPath(); c.ellipse(ox + (W.mark.x + .5) * TD, oy + (W.mark.y + .6) * TD, TD * (.2 + k * .35), TD * (.14 + k * .24), 0, 0, 7); c.stroke(); }
  for (const e of W.ents) if (e.em) bubble(c, e, ox, oy); else if (e.sl && !e.gone) zzz(c, e, ox, oy); else if (e.re && !e.hide && e.fx > x0 - 1 && e.fx < x1 && e.fy > y0 - 1 && e.fy < y1 + 1) again(c, e, ox, oy);
  sky(c, w, h, ox, oy, x0, y0, x1, y1);
};
function star(c, x, y, r, col){ c.fillStyle = col; c.beginPath(); for (let i = 0; i < 8; i++){ const a = i * Math.PI / 4, q = i % 2 ? r * .32 : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.fill(); }
const flat2 = {};
// 地上的毛線：一條彎彎的線
function yarnLine(c, [col, pts], ox, oy){
  const q = pts.map(([x, y]) => [ox + x * TD, oy + y * TD]); c.save(); c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(q[0][0], q[0][1]); for (let i = 1; i < q.length - 1; i++) c.quadraticCurveTo(q[i][0], q[i][1], (q[i][0] + q[i + 1][0]) / 2, (q[i][1] + q[i + 1][1]) / 2); c.lineTo(q[q.length - 1][0], q[q.length - 1][1]);
  c.strokeStyle = '#3a2c4a'; c.lineWidth = TD * .15; c.stroke(); c.strokeStyle = col; c.lineWidth = TD * .085; c.stroke(); c.restore();
}
function drawBall(c, e, ox, oy){
  const s = spr('yball', e.ball - 1), z = e.big || 1; if (!s.c) return; const r = TD * .43 * z, k = e.sink ? Math.min(1, (W.t - e.sink) / 240) : 0, mv = e.mv, X = ox + (e.fx + .5) * TD, G = oy + (e.fy + .9) * TD, Y = G - r + r * .75 * k, n = r * 2.2, a = (e.a || 0) - (mv ? e.sg * ROLL / z * (1 - mv.p) : 0);
  // 丟在空中的（mv.jump）、被夢獸頂在頭上的（on）
  const up = e.on ? TD * (Math.max(.95, Math.min(1.75, M.DEX[e.on.k].z * 1.28)) * .86 - .1 + (e.on.mv ? Math.abs(Math.sin((e.on.st + e.on.mv.p) * Math.PI)) * .1 : 0)) : mv && mv.jump ? Math.sin(mv.p * Math.PI) * TD * mv.jump : 0;
  if (!k && !e.on){ c.fillStyle = 'rgba(42,31,58,.2)'; c.beginPath(); c.ellipse(X, G, r * .96, r * .28, 0, 0, 7); c.fill(); } c.save(); c.globalAlpha = 1 - k * .6; c.translate(X, Y - up); c.scale(1 - k * .18, 1 - k * .18); c.save(); c.rotate(a); c.drawImage(s.c, -n / 2, -n / 2, n, n); c.restore(); c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = r * .13; c.lineCap = 'round'; c.beginPath(); c.arc(0, 0, r * .66, Math.PI * 1.12, Math.PI * 1.42); c.stroke(); c.restore();
}
// 泡在溫泉裡的（npc 寫 soak:1）：只露出上半身，水面有一圈
function drawEnt(c, e, ox, oy){
  if (e.ball) return drawBall(c, e, ox, oy); if (!(e.soak || e.n && e.n.soak)) return drawOne(c, e, ox, oy); const b = e.big || 1, X = ox + (e.fx + .5) * TD, Y = oy + (e.fy + .7) * TD, w = TD * .46 * b, q = M.calm() ? .5 : .5 + .5 * Math.sin(W.t / 700 + e.x);
  c.save(); c.beginPath(); c.rect(X - TD * 3, Y - TD * 6, TD * 6, TD * 6); c.clip(); drawOne(c, e, ox, oy + TD * (e.wild ? -.04 : .1 + .3 * b)); c.restore(); c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = TD * .05; c.beginPath(); c.ellipse(X, Y, w, w * .24, 0, .1, Math.PI - .1); c.stroke(); c.strokeStyle = `rgba(255,255,255,${(.5 - q * .35).toFixed(2)})`; c.beginPath(); c.ellipse(X, Y + TD * .05, w * (1.12 + q * .22), w * (.3 + q * .06), 0, .2, Math.PI - .2); c.stroke();
}
function drawOne(c, e, ox, oy){
  const t = W.t, X = ox + (e.fx + .5) * TD, Y0 = oy + (e.fy + .92 - (e.up || 0)) * TD, mv = e.mv, k = mv ? mv.p : 0; let j = mv && mv.jump ? Math.sin(k * Math.PI) * TD * (mv.jump > 1 || mv.jump === .8 ? mv.jump : .55) : 0; if (e.hop != null){ const q = (t - e.hop) / (e.hd || 300); if (q < 1) j += Math.sin(q * Math.PI) * TD * (e.hh || .4); else e.hop = null; }
  const Y = Y0 - j, sh = r => { c.fillStyle = 'rgba(42,31,58,.2)'; c.beginPath(); c.ellipse(X, Y0 - TD * .02, TD * r, TD * r * .3, 0, 0, 7); c.fill(); };
  if (M.isDoll(e.k)){
    const D = M.DOLL[e.k], s = doll(e.k, Math.round(e.ang) % 24); if (!s.c) return; const wk = mv && !mv.jump && !e.surf && !e.slide, ph = (e.st + k) * Math.PI, bob = wk ? Math.abs(Math.sin(ph)) * TD * .09 : 0, sq = wk ? 1 + Math.cos(ph * 2) * .03 : 1 + (M.calm() ? 0 : Math.sin(t / 620 + e.x) * .012), rot = wk ? Math.sin(ph) * .055 : 0;
    let y = Y; if (e.surf){ const b = spr('rideb', 0), f = spr('ridef', 0), wv = Math.sin(t / 420) * TD * .03; y = Y - TD * .2 + wv; if (b.c) c.drawImage(b.c, Math.round(X - b.w / 2), Math.round(Y0 + TD * .12 + wv - b.h)); c.save(); c.translate(X, y); c.drawImage(s.c, -s.w / 2, -s.foot); c.restore(); if (f.c) c.drawImage(f.c, Math.round(X - f.w / 2), Math.round(Y0 + TD * .12 + wv - f.h)); return; }
    if (e === W.p && W.riding()){ const v = e.d === 'd' ? 0 : e.d === 'u' ? 1 : 2, b = spr('trikeb', v), f = spr('trikef', v), q = mv && !mv.jump ? Math.abs(Math.sin(t / 46)) * TD * .025 : 0, fl = e.d === 'l' ? -1 : 1, pt = s => { if (!s.c) return; c.save(); c.translate(X, Y + TD * .1); c.scale(fl, 1); c.drawImage(s.c, Math.round(-s.w / 2), Math.round(-s.h)); c.restore(); }; sh(.44); pt(b); c.save(); c.translate(X, Y - TD * .24 - q); if (D.src === 'one' && e.d === 'l') c.scale(-1, 1); c.drawImage(s.c, -s.w / 2, -s.foot); c.restore(); pt(f); return; }
    sh(.36); c.save(); c.translate(X, y - bob); c.rotate(rot); if (D.src === 'one' && (e.d === 'l')) c.scale(-1, 1); c.scale(2 - sq, sq); c.drawImage(s.c, -s.w / 2, -s.foot); c.restore(); return;
  }
  if (typeof e.k === 'number'){                         // 夢獸
    const s = M.DEX[e.k], back = e.d === 'u', o = M.img(e.k, back, e.sh); if (!o) return; const sz = TD * Math.max(.95, Math.min(1.75, s.z * 1.28)) * (e.big || 1), hh = sz, ww = hh * o.w / o.h, pop = e.pop ? Math.min(1, (t - e.pop) / 200) : 1, fly = s.t.includes('fl') || s.t.includes('gh') || /shuijing|taideng|gugzhong/.test(s.id), ph = mv ? (e.st + k) * Math.PI : t / 480, bob = e.sl ? 0 : fly ? TD * (.12 + Math.sin(t / 360) * .05) : Math.abs(Math.sin(ph)) * TD * (mv ? .1 : .025), br = e.sl && !M.calm() ? Math.sin(t / 900 + e.x) * .025 : 0, zk = e.gone ? Math.max(0, 1 - (t - e.gone) / 180) : pop; if (!e.soak) sh(.3 * Math.min(1.3, s.z) * zk); c.save(); c.translate(X, Y - bob + hh * .04); const fl = e.d === 'r' ? -1 : 1; c.scale(fl * zk, zk); if (e.sl){ c.rotate(-.13); c.scale(1.05 - br, .9 + br); } c.drawImage(o.c, -ww / 2, -hh, ww, hh); c.restore();
    if (e.wild && e.sh && !e.gone) for (let i = 0; i < 3; i++){ const q = (t / 1500 + i / 3) % 1; star(c, X + Math.sin(i * 2.4 + e.x) * ww * .46, Y - hh * (.3 + .28 * i), TD * .13 * Math.sin(q * Math.PI), '#fff6b0'); } return;
  }
  const s = sheet(e.k); if (!s || !s.c) return; const fr = mv ? (k < .5 ? 1 + e.st : 0) : 0, row = e.d === 'u' ? 1 : e.d === 'd' ? 0 : 2, cw = 96 * s.k, ch = 100 * s.k, dy = e.bob ? Math.abs(Math.sin(t / 300)) * TD * .08 : 0; c.save(); c.translate(X, Y - dy); if (e.d === 'l') c.scale(-1, 1); c.drawImage(s.c, (row * 3 + fr) * cw, 0, cw, s.h, -cw / 2, -96 * s.k, cw, s.h); c.restore();
}
function bubble(c, e, ox, oy){ const q = Math.min(1, (W.t - e.em.t) / 130), r = TD * .33 * (q < 1 ? q * 1.2 : 1), X = ox + (e.fx + .5) * TD, Y = oy + (e.fy - .72 - (e.big > 1 && typeof e.k === 'number' ? M.DEX[e.k].z * 1.28 * e.big - 1.1 : 0)) * TD; c.save(); c.translate(X, Y); c.fillStyle = '#fff'; c.strokeStyle = '#4a3550'; c.lineWidth = TD * .055; c.beginPath(); c.ellipse(0, 0, r * 1.05, r, 0, 0, 7); c.fill(); c.stroke(); c.beginPath(); c.moveTo(-r * .3, r * .82); c.lineTo(0, r * 1.5); c.lineTo(r * .32, r * .8); c.fill(); c.beginPath(); c.moveTo(-r * .3, r * .88); c.lineTo(0, r * 1.5); c.lineTo(r * .32, r * .86); c.stroke(); const k = e.em.k; c.fillStyle = k === '!' ? '#e2405a' : k === 'heart' ? '#ff6a8a' : k === 'mad' ? '#e2405a' : '#5a7ad0';
  if (k === 'heart'){ const s = r * .62; c.beginPath(); c.moveTo(0, s * .8); c.bezierCurveTo(-s * 1.5, -s * .2, -s * .7, -s * 1.2, 0, -s * .35); c.bezierCurveTo(s * .7, -s * 1.2, s * 1.5, -s * .2, 0, s * .8); c.fill(); } else if (k.length === 1 && 'udlr'.includes(k)){ const s = r * .66; c.fillStyle = '#ff7f9f'; c.rotate('urdl'.indexOf(k) * Math.PI / 2); c.beginPath(); [[0, -s], [s * .9, s * .05], [s * .34, s * .05], [s * .34, s * .85], [-s * .34, s * .85], [-s * .34, s * .05], [-s * .9, s * .05]].forEach((q, i) => c[i ? 'lineTo' : 'moveTo'](q[0], q[1])); c.closePath(); c.fill(); } else { c.font = `${Math.round(r * (k.length > 1 ? .8 : 1.35))}px "GenSenRounded","Huninn",sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText({mad: '!!', dots: '⋯', note: '♪', zz: 'z', sweat: ';'}[k] || k, 0, r * .06); } c.restore(); }

// 睡著的夢獸：頭上慢慢飄的 z
function zzz(c, e, ox, oy){ const q = M.calm() ? .5 : W.t / 1900 + e.x * .37, h = typeof e.k === 'number' ? Math.max(.95, Math.min(1.75, M.DEX[e.k].z * 1.28)) * .8 : 1; c.save(); c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; for (let i = 0; i < 2; i++){ const k = (q + i * .5) % 1, X = ox + (e.fx + .62 + k * .34 + Math.sin(k * 7) * .05) * TD, Y = oy + (e.fy + .78 - h - k * .55) * TD; c.globalAlpha = Math.sin(k * Math.PI); c.font = `${Math.round(TD * (.24 + k * .14))}px "GenSenRounded","Huninn",sans-serif`; c.lineWidth = TD * .09; c.strokeStyle = '#4a3550'; c.strokeText('z', X, Y); c.fillStyle = '#fff'; c.fillText('z', X, Y); } c.restore(); }

// 可以再比一次的訓練家：頭上有一顆小小的捕夢球
function again(c, e, ox, oy){ const s = spr('ball', 0); if (!s.c) return; const k = .62, q = M.calm() ? 0 : Math.abs(Math.sin(W.t / 420 + e.x)) * TD * .09; c.drawImage(s.c, ox + (e.fx + .5) * TD - s.w * k / 2, oy + (e.fy - .46) * TD - q - s.h * k, s.w * k, s.h * k); }

/* ---------- 天色、燈、天氣 ---------- */
let lc = null, puff = null; const drops = [];
W.weather = () => { const a = M.areaNow(); if (!a) return null; if (a.wx) return typeof a.wx === 'function' ? a.wx(M.G) : a.wx; if (!W.map.out) return null; return M.rain || (typeof skyWeather === 'function' && skyWeather() === 'rain') ? 'rain' : null; };
function sky(c, w, h, ox, oy, x0, y0, x1, y1){
  const m = W.map, a = M.areaNow() || {}, ph = m.out || m.o && m.o.sky ? phase() : 'in', wx = W.weather(), t = W.t; weather(c, w, h, wx);
  const dark = m.cave && a.dark, col = dark ? (M.F('lamp') ? '#5a5488' : '#191430') : ph === 'night' ? '#8286ca' : ph === 'dusk' ? '#ffcfae' : ph === 'dawn' ? '#ffdfd0' : wx === 'rain' ? '#c9d2e6' : a.tint || null; if (!col) return;
  const q = 4, W2 = Math.ceil(w / q), H2 = Math.ceil(h / q); if (!lc) lc = document.createElement('canvas'); if (lc.width !== W2 || lc.height !== H2){ lc.width = W2; lc.height = H2; } const l = lc.getContext('2d'); l.globalCompositeOperation = 'source-over'; l.fillStyle = col; l.fillRect(0, 0, W2, H2);
  const glow = (x, y, r, k, cc) => { const X = (ox + x * TD) / q, Y = (oy + y * TD) / q, R = r * TD / q, g = l.createRadialGradient(X, Y, 0, X, Y, R); g.addColorStop(0, `rgba(${cc || '255,226,160'},${k})`); g.addColorStop(.55, `rgba(${cc || '255,226,160'},${k * .55})`); g.addColorStop(1, `rgba(${cc || '255,226,160'},0)`); l.fillStyle = g; l.fillRect(X - R, Y - R, R * 2, R * 2); };
  if (dark || ph === 'night'){ l.globalCompositeOperation = 'lighter'; if (dark) glow(W.p.fx + .5, W.p.fy + .4, M.F('lamp') ? 5.2 : 1.9, M.F('lamp') ? .8 : .62, '255,244,214'); else glow(W.p.fx + .5, W.p.fy + .4, 2.4, .22);
    for (const o of m.lit || []){ const d = M.OBJ[o.id]; if (o.x > x1 + 4 || o.x + d.w < x0 - 4 || o.y > y1 + 6 || o.y + d.h < y0 - 4 || !cond(o.if)) continue; if (d.a) glow(o.x + d.w / 2 + (d.a[0] - d.W / 2) / 48, o.y + d.h - (d.H - d.a[1]) / 48, d.a[3] || 2.6, d.a[4] || .75, d.a[5]); else if (d.bld){ const on = a.lit && a.lit(M.G), H = d.H / 48; glow(o.x + d.door + .5, o.y + d.h - .3, 2.4, .5); if (on) for (let i = 0; i < d.w; i += 2) for (let j = .9; j < H; j += 1.7) glow(o.x + i + 1, o.y + d.h - j, 1.9, .55, '255,238,190'); else glow(o.x + d.w / 2, o.y + d.h - .8, d.w * .62, a.lit ? .12 : .38); } } }
  c.save(); c.globalCompositeOperation = 'multiply'; c.imageSmoothingEnabled = true; c.drawImage(lc, 0, 0, W2 * q, H2 * q); c.restore();
}
function weather(c, w, h, k){
  if (!k || M.calm()){ drops.length = 0; return; } const n = k === 'rain' ? 70 : 34; if (W.wxk !== k){ W.wxk = k; drops.length = 0; } while (drops.length < n) drops.push({x: Math.random(), y: Math.random(), v: .6 + Math.random() * .7, s: Math.random()}); const cx = W.cam.x * TD / w, cy = W.cam.y * TD / h, t = W.t / 1000, md = v => ((v % 1) + 1) % 1;
  if (k === 'steam'){ if (!puff){ puff = document.createElement('canvas'); puff.width = puff.height = 64; const x = puff.getContext('2d'), g = x.createRadialGradient(32, 32, 2, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.5, 'rgba(255,255,255,.5)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); }   // 溫泉的煙：慢慢往上飄、散掉
    for (const d of drops){ const q = md(t * .08 * d.v + d.s * 7), x = md(d.x - cx) * (w + TD * 4) - TD * 2 + Math.sin(t * .5 + d.s * 9) * TD * .3, y = md(d.y - cy) * (h + TD * 5) - TD * .5 - q * TD * 2.6, r = TD * (.7 + d.s * .9) * (.6 + q * .8); c.globalAlpha = Math.sin(q * Math.PI) * .42; c.drawImage(puff, x - r * 1.3, y - r, r * 2.6, r * 2); } c.globalAlpha = 1; return; }
  if (k === 'rain'){ c.strokeStyle = 'rgba(214,236,255,.8)'; c.lineWidth = TD * .03; c.beginPath(); for (const d of drops){ const x = md(d.x - t * .12 * d.v - cx) * w, y = md(d.y + t * 1.5 * d.v - cy) * h; c.moveTo(x, y); c.lineTo(x - TD * .06, y + TD * .3); } c.stroke(); return; }
  for (const d of drops){ const x = md(d.x + Math.sin(t * .6 + d.s * 9) * .02 - cx + (k === 'fluff' ? t * .02 : 0)) * (w + 40) - 20, y = md(d.y + t * (k === 'snow' ? .09 : .045) * d.v - cy) * (h + 40) - 20, r = TD * (.05 + d.s * .06); c.fillStyle = k === 'snow' ? 'rgba(255,255,255,.95)' : k === 'fluff' ? 'rgba(255,255,255,.85)' : k === 'star' ? 'rgba(255,240,170,.9)' : ['#f7a8c4', '#fbe19a', '#a5d4f2', '#cdb4ea'][d.s * 4 | 0]; c.beginPath(); if (k === 'star'){ star(c, x, y, r * 1.6 * (.6 + .4 * Math.sin(t * 2 + d.s * 9)), c.fillStyle); continue; } if (k === 'yarn'){ c.strokeStyle = c.fillStyle; c.lineWidth = TD * .035; c.arc(x, y, r * 1.4, t + d.s * 9, t + d.s * 9 + 4.4); c.stroke(); continue; } c.arc(x, y, r, 0, 7); c.fill(); }
}
})(globalThis.MON = globalThis.MON || {});
