/* 夢獸：掀被子（2027-01-02）。像寶可夢的地下挖寶：被窩地方的地是一層一層的被子，掉進去的東西會讓被子鼓起來。撥開棉花，把東西整個露出來就拿得到。
   一床 10×7 格，每一格蓋著 1～3 層（3 被面、2 棉花、1 薄棉花，看得到底下的影子）。「撥一撥」中間 2 層、上下左右 1 層，用掉 1 下；「掀一片」3×3 一大片，用掉 2 下。
   上面夾著 10 個夾子，兩下掉一個；掉光了被子會自己蓋回來，已經露出來的都帶得走。底下還有彈簧和拉鍊，拿不起來。
   每一區一天鼓起來一個地方（LUMP：兩個位置輪流），掀過就平了，明天再鼓。掉進沙發縫的東西（story8.js 的 M.lostAt）一定在裡面；那天沒拿到的話被子還是鼓的，可以再掀（只剩那一樣）。
   要先去枕頭鎮的失物招領處拿手套（道具 mitten）。一天一次：M.did('dg_區')；旗標 dgn 掀過幾次、fos2 挖到另一個化石了。
   M.digNew(東西, 亂數)、M.digHit(B, x, y, 大片)：只算格子，不碰畫面（tools/mon/rules.cjs 在測）。 */
(function(M){
'use strict';
const U = M.ui, W = M.W, F = k => M.F(k), G = () => M.G, ST = M.ST = M.ST || {}, {O, E, P, L, R, TR, CL, DOTS, STIT, mix} = M.K;
const GW = 10, GH = 7, MAX = 20;

/* ================= 格子 ================= */
// 東西：{id 道具, w, h, n 幾個, hard 拿不起來的, k 誰掉的（story8.js）}
M.digNew = (list, rnd = Math.random) => {
  const r = n => Math.floor(rnd() * n), B = {w: GW, h: GH, n: MAX, it: [], d: Array(GW * GH).fill(2)}, own = Array(GW * GH).fill(0);
  [...list].sort((a, b) => b.w * b.h - a.w * a.h).forEach(t => { for (let k = 0; k < 120; k++){ const x = r(GW - t.w + 1), y = r(GH - t.h + 1), c = cells({x, y, w: t.w, h: t.h}); if (c.some(i => own[i])) continue; c.forEach(i => { own[i] = 1; }); B.it.push(Object.assign({}, t, {x, y, ok: 0})); return; } });
  for (let k = 0; k < 10; k++){ const cx = rnd() * GW, cy = rnd() * GH, q = 1.1 + rnd() * 1.5, v = k % 5 < 2 ? 1 : -1; B.d.forEach((o, i) => { if (Math.hypot(i % GW + .5 - cx, (i / GW | 0) + .5 - cy) < q) B.d[i] = Math.max(1, Math.min(3, o + v)); }); } return B;
};
const cells = t => { const l = []; for (let j = 0; j < t.h; j++) for (let i = 0; i < t.w; i++) l.push((t.y + j) * GW + t.x + i); return l; };
M.digHit = (B, x, y, big) => {
  const hit = [], c = y * GW + x, wall = !B.d[c] && B.it.some(t => t.hard && cells(t).includes(c)), at = (i, j, n) => { const X = x + i, Y = y + j, k = Y * GW + X; if (X < 0 || Y < 0 || X >= GW || Y >= GH || !B.d[k]) return; B.d[k] = Math.max(0, B.d[k] - n); hit.push(k); };
  if (!wall) for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++){ const e = Math.abs(i) + Math.abs(j), n = big ? (e > 1 ? 1 : 2) : [2, 1, 0][e]; if (n) at(i, j, n); }
  if (!wall && !hit.length) return {hit, got: [], no: 1, end: ''};   // 已經掀開的地方：不算一下
  B.n = Math.max(0, B.n - (big ? 2 : 1)); const got = B.it.filter(t => !t.hard && !t.ok && cells(t).every(k => !B.d[k])); got.forEach(t => { t.ok = 1; });
  return {hit, got, wall, end: B.it.every(t => t.hard || t.ok) ? 'all' : B.n <= 0 ? 'out' : ''};
};
M.digCells = cells;

/* ================= 底下有什麼 =================
   道具, 寬, 高, 比重, 要走到哪（0 一開始、1 有兩個徽章、2 有四個）, 幾個 */
const PRIZE = [['sequin', 2, 2, 14], ['pearl', 2, 2, 15], ['gold', 2, 2, 4, 1], ['berry', 2, 2, 9, 0, 3], ['peach', 2, 2, 7, 0, 2], ['mint', 2, 2, 8], ['good', 2, 2, 7, 0, 3], ['sweet', 2, 2, 5, 1, 2], ['dream', 2, 2, 5, 1], ['cocoa', 2, 2, 6, 0, 2],
  ['milktea', 2, 2, 4, 1], ['mango', 2, 2, 4, 1], ['crystal', 2, 2, 4, 1], ['nut', 2, 2, 5], ['clover', 2, 2, 2, 1], ['band', 3, 2, 2, 1], ['marble', 2, 2, 1, 2], ['eternal', 2, 2, 2], ['ppup', 2, 2, 1.5, 2], ['quilt', 3, 2, 2, 1],
  ...['no', 'fi', 'wa', 'gr', 'el', 'ic', 'fg', 'po', 'gd', 'fl', 'ps', 'bu', 'ro', 'gh', 'dr', 'da', 'st', 'fa'].map(t => ['pil_' + t, 3, 2, .9]), ...['hp', 'atk', 'def', 'spa', 'spd', 'spe'].map(t => ['v' + t, 2, 2, .5, 2])];
const ROCK = [['spring', 2, 2], ['spring', 2, 2], ['zip', 4, 1], ['zip', 1, 4], ['spring', 2, 2]], ri = n => Math.floor(Math.random() * n), T2 = () => { const n = (G().badge || []).length; return n > 3 ? 2 : n > 1 ? 1 : 0; };
const other = () => F('fosd') && !F('fos2') ? (F('fosg') === 1 ? 'fossb' : 'fossa') : '';   // 阿鏟挖到兩個，一人一個；另一種後來也會從被子裡掉出來
const list = M.digList = (k, again) => {
  const l = k ? [{id: M.LOST[k].ic, w: M.LOST[k].w || 3, h: M.LOST[k].h || 3, k}] : [], pool = PRIZE.filter(q => (q[4] || 0) <= T2()), n = again ? 0 : k ? 2 : 3 + ri(2), used = {};
  if (!again && !k && other() && Math.random() < .14) l.push({id: other(), w: 3, h: 3});
  while (l.length < n + (k ? 1 : 0)){ let s = pool.reduce((a, q) => a + (used[q[0]] ? 0 : q[3]), 0) * Math.random(); const q = pool.find(q => !used[q[0]] && (s -= q[3]) <= 0); if (!q) break; used[q[0]] = 1; l.push({id: q[0], w: q[1], h: q[2], n: q[5] || 1}); }
  for (let i = 0, m = k ? 1 : 1 + ri(2); i < m; i++){ const [id, w, h] = ROCK[ri(ROCK.length)]; l.push({id, w, h, hard: 1}); } return l;
};

/* ================= 畫面 ================= */
const svg = (w, h, f) => 'data:image/svg+xml;utf8,' + encodeURIComponent(M.mkSvg(w, h, f, 2)).replace(/'/g, '%27'), HARD = {};
const hardUrl = t => HARD[t.id + t.w] = HARD[t.id + t.w] || (t.id === 'spring' ? svg(96, 96, () => E(48, 76, 30, 10, '#a9a2b8', {s: 4}) + [66, 55, 44, 33].map(y => P(`M20 ${y}q28 16 56 0`, 'none', {s: 12}) + L(`M20 ${y}q28 16 56 0`, '#cfc9dc', 6.5)).join('') + E(48, 24, 29, 10, '#dcd7e6', {s: 4}) + E(48, 23, 14, 4, '#b9b2c9', {s: 0}))
  : svg(t.w * 48, t.h * 48, () => { const v = t.h > 1, f = R(4, 14, 184, 20, 8, '#8fa6d8', {s: 4}) + Array.from({length: 13}, (_, i) => R(14 + i * 13, i % 2 ? 17 : 24, 8, 7, 2, '#ffe08a', {s: 2})).join('') + R(150, 10, 22, 28, 6, '#ffd35a', {s: 3.4}) + E(161, 24, 4, 5, O, {s: 0}); return v ? TR('translate(48 0) rotate(90)', f) : f; }));
const pic = t => t.hard ? hardUrl(t) : M.iconUrl(t.id), TOOL = [['撥一撥', [0, 1, 0, 1, 2, 1, 0, 1, 0]], ['掀一片', [1, 2, 1, 2, 2, 2, 1, 2, 1]]];
const nameOf = t => t.k ? M.LOST[t.k].n : M.ITEMS[t.id].n;
// 上面那個螢幕：有幾樣東西（找到了就亮起來）、主角戴著手套趴在被子旁邊
const slots = B => B.it.filter(t => !t.hard).map(t => `<span class="${t.ok ? 'on' : ''}">${t.ok ? `<img src="${pic(t)}" alt="">` : '<i>？</i>'}<small>${t.ok ? nameOf(t) + (t.n > 1 ? ` ×${t.n}` : '') : ''}</small></span>`).join(''),
  top = (B, tx) => `<div class="m-dgt"><p>${tx}</p><div>${slots(B)}</div><b class="me"><img src="${M.dollSrc(G().lead)}" alt=""></b><b class="hill"></b><img class="mt" src="${M.iconUrl('mitten')}" alt=""><img class="mt" src="${M.iconUrl('mitten')}" alt=""></div>`;
let tool = 0;
// 回傳露出來的那些
M.digGo = (l, tip) => new Promise(ok => {
  const B = M.digNew(l), got = () => B.it.filter(t => t.ok); if (M.FAST){ for (let k = 0; k < 200; k++){ const t = B.it.find(t => !t.hard && !t.ok), c = t && cells(t).filter(i => B.d[i]), i = c && c[ri(c.length)]; if (!t || M.digHit(B, i % GW, i / GW | 0, c.length > 3).end) break; } ok(got()); return; }
  let p, end = 0, n0 = MAX / 2; const bits = [], q = s => p.el.querySelector(s), fit = () => { const a = q('.m-dgw'); if (!a) return; const c = Math.max(22, Math.min(64, Math.floor(Math.min((a.clientWidth - 8) / GW, (a.clientHeight - 8) / GH)))); q('.dgq').style.setProperty('--c', c + 'px'); };
  const cls = i => `d${B.d[i]} k${(i % GW + (i / GW | 0) * 2) % 4}`, tell = t => { const e = U.A.querySelector('.m-dgt'); if (!e){ U.stage(top(B, t), 'dig'); return; } e.querySelector('p').innerHTML = t; e.querySelector('div').innerHTML = slots(B); }, jig = k => { const e = U.A.querySelector('.m-dgt .me'); if (!e || M.calm()) return; e.className = 'me'; void e.offsetWidth; e.classList.add(k); }, done = () => { if (end === 2) return; end = 2; removeEventListener('resize', fit); U.pop(p); U.stage(null); ok(got()); };
  const html = `<div class="m-hd"><button type="button" class="hb" data-f="back" aria-label="蓋回去">${U.ic('back')}</button><div class="cl">${'<i></i>'.repeat(MAX / 2)}</div></div><div class="m-dgw"><div class="dgq">${B.it.map((t, i) => `<img class="it ${t.hard ? 'hard' : ''}" data-i="${i}" src="${pic(t)}" alt="" style="left:calc(var(--c)*${t.x});top:calc(var(--c)*${t.y});width:calc(var(--c)*${t.w});height:calc(var(--c)*${t.h})">`).join('')}${B.d.map((_, i) => `<button type="button" data-f="c:${i}" data-q="1" ${i === 34 ? 'data-1' : ''} class="${cls(i)}" aria-label="第 ${i / GW + 1 | 0} 排第 ${i % GW + 1} 格"></button>`).join('')}<u></u></div></div><div class="m-dgb">${TOOL.map(([n, a], i) => `<button type="button" data-f="t:${i}" class="${tool === i ? 'on' : ''}"><span class="g">${a.map(v => `<i class="v${v}"></i>`).join('')}</span>${n}</button>`).join('')}</div>`;
  const puff = (i, n) => { if (M.calm()) return; const b = q('.dgq'); for (let k = 0; k < n; k++){ const s = document.createElement('s'), a = Math.random() * 6.3, d = 18 + Math.random() * 30; s.style.cssText = `left:calc(var(--c)*${i % GW + .5});top:calc(var(--c)*${(i / GW | 0) + .5});--x:${(Math.cos(a) * d).toFixed(0)}px;--y:${(Math.sin(a) * d - 16).toFixed(0)}px`; b.appendChild(s); bits.push(s); } while (bits.length > 24) bits.shift().remove(); };
  const hit = i => {
    if (end) return; const r = M.digHit(B, i % GW, i / GW | 0, tool); if (r.no){ M.sfx('blip'); return; } const b = p.el.querySelectorAll('.dgq button');
    if (r.wall){ M.sfx('boing'); const t = B.it.findIndex(t => t.hard && cells(t).includes(i)), e = q(`[data-i="${t}"]`); e.classList.remove('bo'); void e.offsetWidth; e.classList.add('bo'); tell(['咚。……是彈簧。這個拿不起來。', '拿不起來。沙發的零件，先不要動。'][B.it[t].id === 'spring' ? 0 : 1]); }
    else { M.sfx('fluff'); r.hit.forEach(k => { b[k].className = cls(k) + (k === (p.foc && +p.foc.dataset.f.slice(2)) ? ' foc' : ''); }); puff(i, tool ? 7 : 4); jig('jig'); }
    const n = Math.ceil(B.n / 2); q('.cl').querySelectorAll('i').forEach((e, k) => { if (k >= n) e.classList.add('off'); }); if (n < n0 && n <= 3 && n) M.sfx('clip'); n0 = n;
    if (r.got.length){ r.got.forEach(t => q(`[data-i="${B.it.indexOf(t)}"]`).classList.add('ok')); M.sfx('get'); jig('hop'); tell(r.got.map(t => `找到了！是【${nameOf(t)}】！`).join('').replace(/【(.+?)】/g, '<b>$1</b>')); } else if (!r.wall && n <= 3 && !r.end) tell('夾子快要掉光了。被子想蓋回來。');
    if (r.end) finish(r.end); };
  const finish = async how => { end = 1; U.B.classList.add('wait'); await M.wait(how === 'all' ? 900 : 320); if (how !== 'all') tell('啪。夾子掉光了，被子自己蓋回來了。'); else tell('都拿出來了！把被子蓋好。'); M.sfx('fluff'); q('.dgq').classList.add('shut'); await M.wait(M.calm() ? 500 : 1100); U.B.classList.remove('wait'); done(); };
  p = U.push(html, {cls: 'm-dig', init: () => {}, back: async () => { if (end) return; end = 3; const y = await U.choose([{t: '蓋回去', s: B.it.some(t => t.ok) ? '找到的都可以帶走。' : ''}], {title: '要把被子蓋回去了嗎？', no: '再找一下'}); end = 0; if (y === 0) finish('stop'); }, click: (t, k, v) => { if (k === 'c') hit(+v); else if (k === 't'){ tool = +v; p.el.querySelectorAll('.m-dgb button').forEach((e, i) => e.classList.toggle('on', i === tool)); } }, bye: () => removeEventListener('resize', fit)});
  fit(); addEventListener('resize', fit); requestAnimationFrame(fit); tell(tip || `被子底下有 ${B.it.filter(t => !t.hard).length} 樣東西。`);
});

/* ================= 鼓起來的被子 ================= */
// 區: [[x, y], [x, y]]（一天一個，兩個地方輪流）
const LUMP = M.LUMP = {r1: [[9, 30], [14, 9]], pillow: [[12, 10], [4, 24]], yarn: [[25, 9], [11, 28]], line: [[17, 7], [31, 28]], port: [[16, 11], [29, 10]], sea: [[16, 25], [29, 9]], mud: [[19, 3], [3, 25]], spa: [[10, 18], [20, 14]], cotton: [[20, 19], [13, 5]], snow: [[31, 7], [23, 25]], cloud: [[3, 12], [22, 29]], vroad: [[20, 7], [13, 19]]};
const HOME = [6, 8], bump = (a, i) => F('clock') && (!M.did('dg_' + a) || !!M.lostAt(a)) && M.dayPick('dg_' + a, [0, 1]) === i;
// 今天還鼓著、而且去過的地方：[區…]
M.digToday = () => Object.keys(LUMP).filter(a => (G().been || {})[a] && (bump(a, 0) || bump(a, 1))).concat(M.lostAt('nest') ? ['nest'] : []);
ST.dig = async (g, a) => {
  if (!M.hasItem('mitten')){ await g.say('地上的被子鼓起來一塊。底下好像有東西。'); return g.say('用手掀了掀。……縫得好緊，掀不起來。\n（【枕頭鎮】的公園旁邊，有人在管這個。）'); }
  const k = M.lostAt(a), again = M.did('dg_' + a), first = !F('dgn'); if (!await g.ask(k && !again ? '被子鼓起來了。……底下的東西，好像溫溫的。\n要掀開來看看嗎？' : again ? '剛剛那個溫溫的東西，還在底下。\n要再掀開一次嗎？' : '被子鼓起來了。底下好像有東西。\n要掀開來看看嗎？')) return;
  if (first) await g.say('（點一格就可以撥開棉花。「掀一片」一次一大片，可是夾子會掉比較快。）\n（把東西整個露出來，就拿得到。）'); U.hideBox(); M.setF('dgn', F('dgn') + 1); M.sfx('fluff'); const l = await M.digGo(list(k, again), ''); if (!U.root) return; M.done('dg_' + a);
  const it = l.filter(t => !t.k), me = M.DOLL[G().lead].n; if (it.length){ it.forEach(t => { M.addItem(t.id, t.n || 1); if (/^foss/.test(t.id)) g.set('fos2'); }); M.sfx('item'); await g.say(`${me}拿到了${it.map(t => `【${M.ITEMS[t.id].n}】${t.n > 1 ? ` ${t.n} 個` : ''}`).join('、')}！`, null, {ic: it[0].id}); }
  const w = l.find(t => t.k); if (w) await ST.lostGot(g, w.k); else if (k) await g.say('溫溫的那個，還在底下。\n……被子沒有平，等一下可以再掀。'); else if (!it.length) await g.say('什麼都沒有拿到。……被子縫好了。明天再來。'); M.save(1);
};
const def = (id, w, h, W0, H0, d, o) => { M.OBJ[id] = Object.assign({w, h, W: W0, H: H0, b: 4, s: 1, d}, o); };
def('lump', 2, 1, 104, 66, v => { const [a, b] = [['#ffb3cc', '#ffd9a0'], ['#9fd0f5', '#ffe08a'], ['#c9b2ea', '#ffc9d9'], ['#a8dcb8', '#fff0c8']][v % 4], D = 'M5 58q-3 -12 10 -20q10 -22 34 -25q30 -3 40 21q13 9 10 24q-4 6 -47 6t-47 -6z'; return `<ellipse cx="52" cy="60" rx="48" ry="6" fill="rgba(60,40,80,.18)"/>` + P(D, a, {s: 3.4}) + CL(P(D, '#fff'), P('M0 66V34q26 -12 52 -2v34z', b, {s: 0}) + P('M52 -4h60v36q-30 -8 -60 0z', b, {s: 0}) + L('M52 8v60M4 36q24 -13 48 -4q28 -8 48 2', '#fff', 2.4)) + P(D, 'none', {s: 3.4}) + STIT('M14 54q-1 -9 9 -15q9 -19 28 -20q24 -2 32 18q9 6 8 16', '#ffffffd0', 2.2) + P('M74 62q3 -13 15 -13q9 2 10 11q-7 5 -25 2z', '#fffdf6', {s: 3}) + L('M80 57q4 -4 9 -3', '#e3d6ea', 2.4); }, {v: 4});
const A = M.AREA, put = (o, k, ...l) => { (o[k] = o[k] || []).push(...l); };
Object.entries(LUMP).forEach(([a, l], n) => l.forEach(([x, y], i) => put(A[a], 'obj', ['lump', x, y, n % 4, {if: () => bump(a, i), run: g => ST.dig(g, a)}])));
put(A.nest, 'obj', ['lump', HOME[0], HOME[1], 0, {if: () => !!M.lostAt('nest'), run: g => ST.dig(g, 'nest')}]);
})(globalThis.MON = globalThis.MON || {});
