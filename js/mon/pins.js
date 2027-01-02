/* 夢獸：別針（2027-01-02）。像寶可夢的緞帶：一起做過的事，會變成一枚別針留在夢獸身上，能力頁翻得到，選一枚就是上場時的稱呼。
   名字、稱呼、說明在 data.js 的 M.PINS；夢獸身上存 m.pn、m.tt（core.js 的 M.addPin、M.pinT）。
   兔子奶奶（小窩鎮兔子家）：0～6 星期日～六（一天一種）、w 七枚都有、f 第一個夥伴、h 最喜歡你、l 一百級。
   做完那件事的時候發給隊伍裡的：c 名人堂、g 關燈、s 浴缸號、b 蹺蹺板、r 翻身、t 試睡員、p 野餐、k 毛線洞、d 長長的夢、e 蛋裡出來的、x 交換來的、z 夢話（tape.js）、o 失物招領（story8.js）。
   旗標：pin0 看過餅乾盒了；pin1 講過去哪裡看；pg_代號 發過了（以前就做完的，奶奶會補）；pinw 有一隻七枚都齊了。 */
(function(M){
'use strict';
const U = M.ui, ST = M.ST = M.ST || {}, F = M.F, G = () => M.G, {O, E, P, L, N, DOTS, STIT, R, ST: SR} = M.K;
const s = {s: 3}, t = {s: 2.4}, W = '#fff';

/* ================= 別針的圖（48×48）：星期的是方的布片，做過的事是圓的 ================= */
const SYM = {
  0: () => P('M13 18q11 -4 22 0q4 -4 4 1q-3 6 0 11q0 5 -4 1q-11 4 -22 0q-4 4 -4 -1q3 -5 0 -11q0 -5 4 -1z', W, t) + L('M21 20.500h6l-6 7h6', O, 2.4),
  1: () => E(17, 15, 4, 3.4, '#ffd35a', t) + E(31, 15, 4, 3.4, '#ffd35a', t) + E(24, 25, 10, 10, W, t) + L('M24 25V18.500M24 25l-4.500 -3', O, 2.6),
  2: () => P('M24 14q11 0 11 11t-11 11t-11 -11q0 -2 1 -4q4 2 6 -1q-1 -4 4 -6z', '#e3b072', t) + DOTS([[25, 20, 2], [30, 26, 2], [22, 30, 2], [18, 25, 1.6]], '#7a4a2a'),
  3: () => L('M24 11v3M24 34v3M11 24h3M34 24h3M15 15l2 2M33 15l-2 2M15 33l2 -2M33 33l-2 -2', O, 3) + E(24, 24, 8, 8, '#ffe06a', t) + L('M19.500 24q1.500 1.500 3 0M25.500 24q1.500 1.500 3 0', O, 2),
  4: () => P('M15 31q-6 0 -6 -5t6 -5q1 -7 9 -7t9 7q6 0 6 5t-6 5z', W, t) + DOTS([[18, 26, 1.7], [24, 26, 1.7], [30, 26, 1.7]], O) + E(15, 35, 2, 1.8, W, {s: 1.8}),
  5: () => R(12, 19, 24, 16, 4, '#8fb0e0', t) + L('M19 19v-3q0 -3 3 -3h4q3 0 3 3v3', O, 2.8) + L('M12 26h24', W, 2.4) + E(24, 26, 2.2, 2.2, '#ffe06a', {s: 1.8}),
  6: () => E(24, 20, 8, 8, '#ffe06a', t) + L('M24 9v-1M15 12l-1 -1M33 12l1 -1', O, 2.6) + P('M10 27q14 -7 28 0v7q-14 5 -28 0z', W, t) + STIT('M13 30q11 -4 22 0', '#ff9cb4', 2),
  w: () => E(24, 24, 8.500, 7, W, t) + L('M20 24q1.500 1.500 3 0M25 24q1.500 1.500 3 0', O, 2) + ['#ff9d7a', '#8fc6f5', '#ffb3cc', '#9fd8a8', '#cdb4ee', '#ffd86a', '#f7b267'].map((c, i) => { const a = i / 7 * Math.PI * 2 - Math.PI / 2; return E(+(24 + Math.cos(a) * 13.5).toFixed(1), +(24 + Math.sin(a) * 13.5).toFixed(1), 3, 3, c, {s: 1.8}); }).join(''),
  f: () => E(24, 24, 11, 11, W, t) + P('M13 24a11 11 0 0 0 22 0q-11 4 -22 0z', '#ff8fae', {s: 2.4, f: 1}) + E(24, 26, 3, 3, W, {s: 2}),
  h: () => P('M24 35q-13 -8 -11 -16q4 -8 11 -1q7 -7 11 1q2 8 -11 16z', '#ff6a8a', t) + L('M17 21q1 -3 4 -3', W, 2.4),
  l: () => L('M13 19l3 -2v14', O, 3.2) + `<ellipse cx="23" cy="24" rx="3.600" ry="7" fill="#fff" stroke="${O}" stroke-width="3"/><ellipse cx="33" cy="24" rx="3.600" ry="7" fill="#fff" stroke="${O}" stroke-width="3"/>`,
  o: () => P('M12 16q0 -4 4 -4h16q4 0 4 4v16q0 4 -4 4h-16q-4 0 -4 -4z', W, t) + `<circle cx="24" cy="24" r="7.5" fill="none" stroke="#e2504f" stroke-width="3"/>` + P('M24 28.500q-5 -3 -4.500 -6q1.500 -2.500 4.500 .5q3 -3 4.500 -.5q.5 3 -4.500 6z', '#e2504f', {s: 0}),
  e: () => P('M13 27l4 -4l3.500 4l3.500 -4l3.500 4l3.500 -4l4 4q0 10 -11 10t-11 -10z', W, t) + P('M15 20q3 -9 9 -9t9 9l-3 -2l-3 3l-3 -3l-3 3l-3 -3z', W, t),
  x: () => L('M14 19h18M28 14l5 5l-5 5', O, 6.400) + L('M34 30H16M20 25l-5 5l5 5', O, 6.400) + L('M14 19h18M28 14l5 5l-5 5', '#ff9cb4', 2.6) + L('M34 30H16M20 25l-5 5l5 5', W, 2.6),
  c: () => SR(24, 24, 13, '#ffe06a', t),
  g: () => P('M24 11q9 0 9 9q0 5 -4 8v3h-10v-3q-4 -3 -4 -8q0 -9 9 -9z', '#cfc9ea', t) + R(19, 31, 10, 5, 1.5, '#8a7aa8', t) + L('M20 20q1.500 1.500 3 0M25 20q1.500 1.500 3 0', O, 2),
  s: () => P('M12 20h24q0 12 -7 12h-10q-7 0 -7 -12z', W, t) + L('M24 20V11', O, 2.8) + P('M24 11l7 4l-7 3z', '#ff8fae', {s: 2}) + L('M9 36q4 -3 7.500 0t7.500 0t7.500 0t7.500 0', W, 2.8),
  b: () => P('M24 24l7 11h-14z', '#8fc6f5', t) + L('M11 28L37 19', O, 7) + L('M11 28L37 19', '#ff8fae', 3) + E(14, 21, 3.6, 3.6, W, t) + E(33, 14, 3.6, 3.6, W, t),
  r: () => E(24, 25, 9.500, 7.500, W, t) + E(24, 24.5, 4.200, 3.800, '#ffb52e', {s: 2}) + L('M12 20q3 -8 13 -8q5 0 8 3', O, 2.8) + L('M34 11v5h-5', O, 2.8),
  t: () => L('M12 17v18M36 28v7', O, 3.4) + R(12, 24, 24, 8, 2, W, t) + P('M21 24q7 -3 15 0v4h-15z', '#ff9cb4', t) + E(16.5, 22.500, 3.6, 2.6, W, {s: 2}),
  p: () => P('M24 12q3 0 5 4l6 12q2 6 -4 6h-14q-6 0 -4 -6l6 -12q2 -4 5 -4z', W, t) + P('M19 26h10v8h-10z', '#4a5a4a', {s: 2}),
  k: () => E(24, 24, 11.500, 11, '#ff9cc2', t) + L('M14 21q10 -6 20 1M14 27q9 -7 19 3M20 14q9 6 8 20', W, 2.2) + L('M33 31q5 1 5 5', O, 2.6),
  z: () => P('M12 22q0 -9 12 -9t12 9q0 9 -12 9q-2 0 -4 -.6l-6 4.600l1 -6.500q-3 -2.500 -3 -6.500z', W, t) + L('M17 18h5l-5 7h5', O, 2.4) + L('M26 17h5l-5 7h5', O, 2.4),
  d: () => P('M28 12q-13 0 -14 12q0 11 12 12q6 0 9 -4q-11 0 -13 -8q-1 -8 6 -12z', '#ffe89a', t) + SR(32, 18, 4, W, {s: 1.8}) + SR(34, 27, 2.6, W, {s: 1.6}),
};
const C = {};
M.pinUrl = c => C[c] = C[c] || 'data:image/svg+xml;utf8,' + encodeURIComponent(M.mkSvg(48, 48, () => { const c0 = M.PINS[c].c; return (/\d/.test(c) ? R(4, 4, 40, 40, 12, c0, s) + STIT('M15 8.500h18q6.500 0 6.500 6.500v18q0 6.500 -6.500 6.500h-18q-6.500 0 -6.500 -6.500v-18q0 -6.500 6.500 -6.500z', '#ffffffb0', 1.8) : E(24, 24, 20, 20, c0, s) + STIT('M24 8a16 16 0 1 1 -.1 0', '#ffffffb0', 1.8)) + SYM[c](); }, 2)).replace(/'/g, '%27');

/* ================= 發別針 =================
   l 給哪幾隻（沒寫＝整隊）；once 只有整個遊戲的第一次會說出來（蛋、交換）；t 先說的一句 */
const DONE = 'cgsbrtpkdexo';
M.pinAll = async (g, c, o = {}) => {
  const P0 = o.l || G().party, l = P0.filter(m => M.addPin(m, c)), d = M.PINS[c], was = F('pg_' + c); if (DONE.includes(c)) M.setF('pg_' + c); if (!l.length || o.once && was) return l.length;
  if (o.t) await g.say(o.t); M.sfx('get'); const n = l.map(m => M.nameOf(m)); await U.say((l.length > 1 && l.length === G().party.length ? '大家都' : l.length > 2 ? `${n[0]}和另外 ${l.length - 1} 隻` : n.join('和')) + `別上了【${d.n}】！`, {im: M.pinUrl(c)});
  if (!F('pin1')){ M.setF('pin1'); await g.say('（打開「夢獸」，看能力的時候翻到【別針】那一頁就有。\n選一枚，上場的時候就會這樣叫牠。）'); } return l.length;
};

/* ================= 兔子奶奶的餅乾盒 ================= */
const WD = ['星期日啊。今天沒有鬧鐘，慢慢來。', '星期一啊。再五分鐘，也沒有關係。', '星期二啊。點心吃過了嗎？', '星期三啊。走到一半了。睡個午覺吧。', '星期四啊。……奶奶剛剛，想說什麼呢。', '星期五啊。明天就放假了。', '星期六啊。太陽都曬到肚子了。'];
const LATE = [['c', 'hof', '走到星星塔的最上面了'], ['g', 'hqok', '去把那棟大樓的燈關掉了'], ['s', 'sailed', '坐浴缸出過海'], ['b', 'sw8', '跟大家都坐過蹺蹺板了'], ['r', () => F('etr') > 3, '幫蛋黃哥翻了一圈'], ['t', 'beddone', '睡過十張床了'], ['k', 'rlg', '在洞裡滾了好多毛線球'], ['d', () => F('dsb') >= 14, '做了一個很長很長的夢'], ['p', () => Object.keys(G().fl).some(k => /^pk_/.test(k) && G().fl[k] > 2), '野餐吃得好飽']];
M.wday = () => (M.dayN() + 4) % 7;                     // 0 星期日…6 星期六（跟「每天一次」用同一個日子）
// 以前就進過名人堂的：照機器裡的紀錄找（進化過、換過名字的找不到，就算現在這一隊）
const hofL = () => { const a = String(G().hofT || '').split('|').map(x => x.split(':')), l = G().party.concat(G().box || []).filter(m => m && a.some(q => +q[0] === m.no && (q[3] || '') === (m.nick || '') && +q[2] === (m.sh ? 1 : 0) && m.lv >= +q[1])); return l.length ? l : G().party; };
const first = m => { const b = M.STARTERS[(F('star') || 1) - 1]; return m.at === '研究所' && m.al === 5 && m.no >= b && m.no <= b + 2; };
ST.pins = async (g, e) => {
  const say = x => g.say(x, '兔子奶奶', {who: 'granny'}), P0 = () => G().party, cat = G().lead === 'nyanko';
  if (!F('mine')){ await say('夢獸就是夢做成的喔。'); return say('好夢會變成夢獸，掉在草叢裡。所以大家才要好好睡覺。'); }
  if (!F('pin0')){
    await say('夢獸就是夢做成的喔。……你後面這一隻，是很好的夢呢。'); await say('來，坐。奶奶這裡有一盒餅乾。'); await g.emote('me', '!'); M.sfx('item'); await g.say('圓圓的鐵盒子。蓋子打開來——'); await g.say('裡面是針、線、鈕扣，還有好多別針。'); await g.emote('me', 'dots', 900); await g.say('……沒有餅乾。', 'sloth'); await say('呵呵。每個人打開，都是這個臉。');
    await say(cat ? '盒子是你上次拿來的呀。你說裡面的餅乾自己不見了，空盒子丟掉可惜。' : '盒子是研究所那隻胖胖的貓拿來的。牠說，裡面的餅乾自己不見了，空盒子丟掉可惜。'); await g.say(cat ? '……本大爺不記得了。' : '……自己不見了。', 'sloth');
    await say('跟夢獸一起做過什麼，就別一枚上去。以後翻出來看，就會想起來。'); g.set('pin0');
  }
  const d = M.wday(), no = P0().filter(m => !M.hasPin(m, d)); let n = 0;
  if (no.length){ await say(WD[d]); await say('排好喔。一隻一隻來。'); n += await M.pinAll(g, String(d)); }
  const f = P0().filter(m => first(m) && !M.hasPin(m, 'f')); if (f.length){ await say('這是你的第一隻吧。走路的時候，會一直回頭看你。'); n += await M.pinAll(g, 'f', {l: f.slice(0, 1)}); }
  const h = P0().filter(m => m.fr >= 220 && !M.hasPin(m, 'h')); if (h.length){ await say(h.length > 1 ? '這幾隻，自己走過來了。牠們看你的眼神，不一樣喔。' : `${M.nameOf(h[0])}自己走過來了。牠看你的眼神，不一樣喔。`); n += await M.pinAll(g, 'h', {l: h}); }
  const l = P0().filter(m => m.lv >= 100 && !M.hasPin(m, 'l')); if (l.length){ await say('一百級啊。奶奶再過幾年，也要一百了。'); n += await M.pinAll(g, 'l', {l}); }
  for (const [c, k, x] of LATE) if (!F('pg_' + c) && (typeof k === 'function' ? k() : F(k))){ await say(`聽說你們${x}？這一枚，是補給你們的。`); n += await M.pinAll(g, c, c === 'c' ? {l: hofL()} : {}); }
  const w = P0().filter(m => [0, 1, 2, 3, 4, 5, 6].every(q => M.hasPin(m, q)) && !M.hasPin(m, 'w'));
  if (w.length){ await say('哎呀。七枚都齊了。'); await say('一整個禮拜，都有好好睡覺呢。'); n += await M.pinAll(g, 'w', {l: w}); if (!F('pinw')){ g.set('pinw'); await say('這個盒子，也給你。奶奶還有很多個。'); await say('針線留在裡面了。娃娃的衣服破了，隨時可以補。'); await g.say('（打開來看。……還是沒有餅乾。）'); await ST.furn(g, 'sewtin', '兔子奶奶的餅乾盒', []); } }
  await say(n ? M.pick(['走路的時候會叮叮的。那是別針碰在一起的聲音。', '好了。轉一圈，奶奶看看。……很好看。', '針有點鈍了，奶奶別得慢。牠們都有乖乖站好呢。']) : '今天的都別過了。明天，會換一枚。'); M.save(1);
};
})(globalThis.MON = globalThis.MON || {});
