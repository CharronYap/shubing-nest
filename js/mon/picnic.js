/* 夢獸：野餐（2027-01-02）。
   小窩主人寄來一床有九個洞的小棉被（信在 story4.js 的 MAIL）。在外面鋪開，會走進一張小空地（ROOM.picnic，地面照現在那一區），隊伍六隻都在旁邊走來走去：
   摸一摸、從籃子裡丟毛線球、在小鍋子煮菜。菜是小窩廚房的那十道（js/kitchen.js），一樣沒有食材、不會失敗，一天煮三次。
   每隻娃娃最喜歡哪一道也照廚房的（KC_EAT_FAV）：聞到味道會走過來吃，第一次會幫棉被補一個洞。烤吐司是主角自己最喜歡的；蛋包飯沒有人特別喜歡——那是小窩主人的。
   在哪裡鋪的記在 M.pcn（不存檔）；野餐到一半存檔，存的是外面原本站的地方（main.js 的 M.save）。
   旗標：pq_娃娃 補過的洞、pq_home 中間那塊、pqdone 全部補好；pk_菜 煮過最好幾顆星、pkall 十道都三顆星；pic1 第一次鋪、pck1 第一次煮、pq8 看過「還有一個洞」。
   每天：pc1～5 煮過幾次、pcw 今天有野生的來過、ptg 今天撿到東西、pp／pb＋夢獸編號 摸過／丟過球、plie 躺過。 */
(function(M){
'use strict';
const U = M.ui, W = M.W, F = k => M.F(k), G = () => M.G, nm = m => M.nameOf(m), ri = n => Math.floor(Math.random() * n), one = l => l[ri(l.length)], ST = M.ST = M.ST || {}, K = M.K, {O, E, P, L, TR, CL, DOTS, STIT, FLUFF, mix} = K, R = (...a) => K.R(...a);
const s3 = {s: 3}, SH = (x, y, rx, ry) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#2a1f3a" opacity=".17"/>`;

/* ================= 十道菜（48×48） ================= */
const PLATE = () => E(24, 39, 21, 6, '#fff', s3), STEAM = () => L('M17 9q-3 -3 0 -7M28 9q-3 -3 0 -7', '#cfc3ca', 2.4);
const DISH = M.PDISH = {
  toast: {n: '烤吐司', c: '#e9b872', say: '吐司軟軟的，像雲一樣。', d: () => P('M9 43V21q-6 -2 -5 -8q2 -9 20 -9t20 9q1 6 -5 8v22z', '#d9944a', s3) + P('M14 38V18q-5 -1 -4 -5q2 -4 14 -4t14 4q1 4 -4 5v20z', '#ffe9c4', {f: 1, s: 0}) + R(18, 18, 12, 9, 2, '#ffe06a', {s: 2.4})},
  pudding: {n: '布丁', c: '#ffd873', say: '湯匙放下去，它晃了一下。', d: () => PLATE() + P('M14 15h20l5 22q-15 6 -30 0z', '#ffd873', s3) + P('M14 15q0 -5 10 -5t10 5l2 8q-4 4 -7 0q-4 6 -9 1q-4 4 -8 -1z', '#a05f30', s3) + L('M18 13q5 -2 9 -1', '#d99a62', 2.6) + L('M33 29l1.500 6', '#fff0c0', 3)},
  dumpling: {n: '水餃', c: '#f4ead8', say: '燙。……好吃。……燙。', d: () => PLATE() + [[3, 36], [23, 36], [13, 25]].map(([x, y]) => P(`M${x} ${y}q0 -14 11 -14t11 14q-11 5 -22 0z`, '#fff8ee', s3) + L(`M${x + 6} ${y - 10}l1 3M${x + 11} ${y - 12}v4M${x + 16} ${y - 10}l-1 3`, '#d9b48a', 2)).join('')},
  soup: {n: '玉米湯', c: '#ffe27a', say: '喝完，肚子裡暖暖的。想睡。', d: () => STEAM() + P('M3 21h42q0 21 -21 21t-21 -21z', '#8fd3ef', s3) + E(24, 21, 21, 6.5, '#ffe27a', s3) + DOTS([[15, 21], [24, 19], [32, 22], [21, 24]], '#e8a92a', 2) + STIT('M10 32q14 6 28 0', '#fff', 2.2)},
  jelly: {n: '果凍', c: '#ff9cc8', say: '會透光。看得到後面的你。', d: () => PLATE() + P('M8 38q0 -27 16 -27t16 27q-16 5 -32 0z', '#ff9cc8', s3) + L('M14 33q0 -11 5 -16', '#fff', 3.4) + E(24, 10, 5, 5, '#f0485f', s3) + L('M24 5q1 -4 5 -4', '#5aa23c', 2.6)},
  omelet: {n: '蛋包飯', c: '#ffe06a', say: '蛋蓋在飯上面。……飯也有棉被。', d: () => PLATE() + P('M5 34q0 -20 19 -20t19 20q-19 7 -38 0z', '#ffe06a', s3) + L('M12 24l4 4l4 -4l4 4l4 -4l4 4l4 -4', '#e8455a', 3.4)},
  bun: {n: '饅頭', c: '#fffaf2', say: '白白的，鼓鼓的。好像雲。', d: () => STEAM() + P('M4 37q0 -25 20 -25t20 25q0 5 -5 5H9q-5 0 -5 -5z', '#fffaf2', s3) + L('M18 15q6 6 12 0', '#d9b48a', 2.6) + E(24, 13, 2.6, 2.6, '#ff9cc8', {s: 2})},
  potato: {n: '烤地瓜', c: '#ffd24a', say: '剝開的時候，冒了一朵雲出來。', d: () => STEAM() + P('M5 34q-3 -12 14 -19q16 -6 23 3q3 12 -12 19q-19 8 -25 -3z', '#b56a8a', s3) + E(27, 24, 11, 7.5, '#ffd24a', {s: 2.4, r: -20})},
  pancake: {n: '鬆餅', c: '#f2b880', say: '圓圓的。圓圓的都好吃。', d: () => PLATE() + E(24, 34, 17, 5.5, '#f2b880', s3) + E(24, 27, 17, 5.5, '#f2b880', s3) + E(24, 20, 17, 5.5, '#f6c99a', s3) + P('M9 20q15 8 30 0q1 6 -3 6t-4 5t-5 -4q-10 2 -14 -1q-4 0 -4 -6z', '#b9682a', {s: 0, f: 1}) + R(18, 13, 12, 8, 2, '#ffe58f', {s: 2.4})},
  friedrice: {n: '蛋炒飯', c: '#fff0b8', say: '飯粒黏在臉上了。留著等一下吃。', d: () => PLATE() + P('M5 36q1 -21 19 -21t19 21q-19 7 -38 0z', '#fff3c4', s3) + DOTS([[16, 27, 2.6], [25, 21, 2.6], [33, 29, 2.6]], '#ffc83a') + DOTS([[21, 32, 2], [29, 26, 2], [12, 33, 2]], '#6fb35a') + DOTS([[36, 34, 2], [24, 27, 2], [19, 21, 2]], '#ff9e4a')},
};
const KEYS = Object.keys(DISH), DU = {};
M.dishSvg = (id, k) => M.mkSvg(48, 48, () => DISH[id].d(), k);
const dishImg = id => `<img class="m-ic" src="${DU[id] = DU[id] || 'data:image/svg+xml;utf8,' + encodeURIComponent(M.dishSvg(id, 2)).replace(/'/g, '%27')}" alt="">`, stars = n => '★'.repeat(n) + '☆'.repeat(3 - n);

/* ================= 棉被：九個洞 =================
   由左到右、由上到下。還沒補的：一個洞，旁邊有小窩主人用鉛筆畫的菜 */
const CELL = ['egg', 'dog', 'platy', 'moodeng', 'home', 'nyanko', 'dino', 'snoopy', 'piggy'];
const PEN = ['M-8 -8h16l4 14h-24zM-8 -8q8 7 16 0', 'M-12 6q0 -14 12 -14t12 14q-12 5 -24 0zM-5 -5l1 4M0 -7v4M5 -5l-1 4', 'M-12 -2h24q-1 11 -12 11t-12 -11zM-4 -6q-3 -3 0 -5M4 -6q-3 -3 0 -5', 'M-10 8q0 -16 10 -16t10 16zM0 -8q1 -4 4 -4', 'M-12 6q0 -13 12 -13t12 13zM-7 -1l3.500 3l3.500 -3l3.500 3l3.500 -3', 'M-11 7q0 -15 11 -15t11 15zM-4 -6q4 4 8 0', 'M-11 6q-2 -10 9 -13q11 -3 13 4q-2 10 -14 12q-6 1 -8 -3zM-3 0q5 -5 9 -1', 'M-11 5q11 6 22 0M-11 1q11 6 22 0M-11 -3q11 6 22 0q-11 -7 -22 0v8M11 -3v8M-3 -9h6v4h-6z', 'M-12 5q1 -13 12 -13t12 13zM-13 8h26M-4 -1h1M3 -3h1M4 2h1M-2 3h1'];
const cloth = c => R(0, 0, 68, 39, 6, c, {s: 2.6, f: 1}), sew = c => STIT('M7 5h54M7 34h54M5 9v21M63 9v21', c, 2);
const HOLE = i => R(0, 0, 68, 39, 6, '#fffaf2', {s: 2, f: 1, sc: '#e6c9b4'}) + P('M7 20q0 -11 11 -12q4 3 7 1q8 2 7 11q2 8 -7 11q-5 -2 -8 1q-10 -2 -10 -12z', '#c9ab98', {s: 2.2, f: 1, sc: '#a98672'}) + L('M8 14l-3 -3M30 11l3 -3M31 27l4 2M12 30l-3 3', '#a98672', 1.8) + TR('translate(50 20)', L(PEN[i], '#a698a8', 1.8));
const PT = [
  () => TR('rotate(-4 34 20)', cloth('#ffd95a') + L('M3 8l8 5M61 4l-3 9M8 36l6 -8', '#e2565a', 2.8)),                                        // 蛋黃哥：沒有花樣，三針
  () => cloth('#ffb3c6') + DOTS([[14, 13], [31, 11], [22, 25], [41, 26], [55, 30]], '#fff', 3.2) + sew('#e0557f') + P('M48 -2q1 8 7 6q0 7 7 6q1 6 8 5v-17z', '#fff4ea', {f: 1, s: 2.4}),   // 皮蛋：拖鞋的布，有牙印
  () => cloth('#a9d8f5') + [[13, 14, 6], [30, 11, 4], [44, 17, 7], [20, 28, 4.5], [34, 27, 5.500], [57, 29, 4]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#e6f6ff" stroke="#fff" stroke-width="2"/>`).join('') + L('M57 8l3 -3M62 12h3M57 15l2 3M52 11h-2', '#fff', 2) + sew('#5f9fd0'),   // 鴨比：七個泡泡，破了一個
  () => cloth('#f5e6d4') + TR('translate(34 20) rotate(-10)', E(-6, 0, 7, 11, '#8f6a4a', {s: 0, f: 1, r: -14}) + E(7, 0, 7, 11, '#8f6a4a', {s: 0, f: 1, r: 14})) + DOTS([[12, 12, 2.4], [55, 11, 3], [58, 27, 2], [11, 29, 3], [50, 32, 1.8]], '#8f6a4a') + sew('#c9a27c'),   // 彈跳豬：腳印
  () => cloth('#ff8fa6') + DOTS([[10, 10], [10, 28], [58, 10], [58, 28]], '#fff', 2.6) + R(18, 10, 32, 24, 5, '#fff', {s: 2.6, f: 1}) + L('M19 17h30', '#ffb3c6', 2.6) + P('M34 31q-9 -6 -6 -10q3 -3 6 1q3 -4 6 -1q3 4 -6 10z', '#ff6a8a', {s: 0, f: 1}),   // 中間：圍裙的布，有口袋
  () => cloth('#fffdf6') + L('M8 10q14 6 26 2M8 29q12 -6 22 -2', '#e6d9c4', 2.2) + E(46, 20, 12, 12, '#e2565a', {s: 0, f: 1}) + E(46, 23, 5, 4, '#fffdf6', {s: 0, f: 1}) + DOTS([[40, 18, 1.9], [44, 14.500, 1.9], [49, 14.500, 1.9], [52.500, 18, 1.9]], '#fffdf6') + sew('#d9b48a'),   // 貓咪老師：包饅頭的布
  () => cloth('#eaf6d2') + P('M12 31Q10 6 59 6Q61 35 21 35z', '#8fd06a', {s: 2.6, f: 1}) + L('M9 37Q26 23 51 11M24 26l-2 -9M35 20v-9M31 22l13 4', '#5a9a44', 2.2) + STIT('M5 8v22M63 12v18', '#8fc56c', 2),   // 龍龍：一片葉子
  () => L('M69 7h5M69 15h5M69 23h5M69 31h5', '#e2505a', 3.2) + cloth('#e2505a') + L('M2 11h64M2 28h64', '#fff', 3.6) + STIT('M7 19.500h54', '#ffc2c8', 2.2),   // 史努比：圍巾的一角
  () => cloth('#d9b07c') + STIT('M7 8q27 13 54 0M7 34h54', '#8f6a3c', 2.2) + E(34, 24, 10, 9.500, '#ffd24a', {s: 2.6}) + DOTS([[31, 21.500], [37, 21.500], [31, 27], [37, 27]], '#a9742a', 1.8),   // 火腿：口袋布和鈕扣
];
const quilt = (mask, nw) => {
  const b = R(5, 4, 242, 148, 18, '#fff6ee', {s: 3.4, f: 1}), bars = [...Array(13)].map((_, i) => `<rect x="${i * 20}" y="0" width="10" height="156" fill="#ff9cb8" opacity=".42"/>`).join('') + [...Array(8)].map((_, i) => `<rect x="0" y="${4 + i * 20}" width="252" height="10" fill="#ff9cb8" opacity=".42"/>`).join('');
  return b + CL(b, bars) + R(5, 4, 242, 148, 18, 'none', {s: 3.4}) + CELL.map((_, i) => `<g transform="translate(${20 + i % 3 * 72} ${15 + (i / 3 | 0) * 43})"><g${nw === i ? ' class="nw"' : ''}>${mask >> i & 1 ? PT[i]() : HOLE(i)}</g></g>`).join('');
};
const mask = () => CELL.reduce((a, k, i) => a | (F('pq_' + k) ? 1 << i : 0), 0), sewn = M.picN = () => CELL.filter(k => F('pq_' + k)).length;
const showQ = nw => U.stage(`<div class="m-let q">${M.mkSvg(252, 156, () => quilt(mask(), nw))}</div>`, 'let');

/* ================= 地圖上的東西 ================= */
const def = (id, w, h, WW, H, d, o) => { M.OBJ[id] = Object.assign({w, h, W: WW, H, b: 4, s: 1, d}, o); };
def('picq', 5, 3, 252, 156, v => quilt(v), {s: 0, f: 1, b: 6});
def('picdish', 1, 1, 60, 56, v => SH(30, 48, 24, 6) + TR('translate(4 2) scale(1.080)', DISH[KEYS[v]].d()), {s: 0, f: 1, v: KEYS.length});
// 小鍋子：0 空的、1 正在煮
def('picpot', 1, 1, 70, 84, v => SH(35, 77, 26, 6) + L('M14 76L50 62M56 76L20 62', O, 10) + L('M14 76L50 62M56 76L20 62', '#a9744c', 5) + K.FIRE(35, 62, v ? .62 : .46) + L('M9 44H3M61 44h6', O, 8) + L('M9 44H3M61 44h6', '#fff', 3.4) + P('M9 36h52v12q0 16 -26 16t-26 -16z', '#ff8fae', s3) + DOTS([[20, 48], [35, 53], [50, 48]], '#fff', 3) + (v ? E(35, 36, 26, 7, '#fff0c4', s3) + L('M24 24q-5 -5 0 -10t0 -10M44 24q-5 -5 0 -10t0 -10', '#fff', 4) : E(35, 36, 26, 7, '#ffb7c9', s3) + E(35, 29, 5, 4.500, '#fff', {s: 2.6})), {v: 2});
def('picbk', 1, 1, 64, 60, () => SH(32, 53, 25, 6) + L('M12 30Q32 -10 52 30', O, 8) + L('M12 30Q32 -10 52 30', '#c9945a', 3.6) + E(42, 24, 11, 10.500, '#8fc6f5', s3) + L('M33 22q9 -8 18 1M34 28q8 -7 17 -1M39 15q-4 9 2 18', '#dcefff', 2.2) + P('M6 28h52l-6 25q-20 6 -40 0z', '#dcae76', s3) + L('M10 37h44M12 46h40', '#b98650', 2.6) + P('M4 25h34l-3 13l-8 -4l-8 5l-7 -5l-6 3z', '#fff', {s: 2.8, f: 1}) + L('M8 30h26M15 26v10M26 26v9', '#ff9cb8', 2.4));
def('picps', 1, 1, 196, 176, () => SH(98, 169, 15, 4) + R(95, 40, 6, 130, 2, '#c9945a', s3) + P('M8 62Q20 14 98 10Q176 14 188 62Q170 50 152 62Q134 50 116 62Q98 50 80 62Q62 50 44 62Q26 50 8 62z', '#ff9cb8', s3) + P('M44 62Q52 18 98 10Q72 24 80 62Q62 50 44 62zM152 62Q144 18 98 10Q124 24 116 62Q134 50 152 62z', '#fff6ee', {s: 2.6, f: 1}) + E(98, 8, 5, 5, '#ffd24a', s3));
def('piclp', 1, 1, 40, 58, () => SH(20, 52, 13, 4) + L('M10 18Q20 -4 30 18', O, 6) + L('M10 18Q20 -4 30 18', '#8a7aa8', 2.6) + R(10, 20, 20, 24, 5, '#fff0b8', s3) + R(7, 15, 26, 7, 3, '#8a7aa8', s3) + R(7, 42, 26, 8, 3, '#8a7aa8', s3) + FL2(20, 33), {a: [20, 32, 1, 3.7, .6]});
function FL2(x, y){ return `<ellipse cx="${x}" cy="${y}" rx="4" ry="6" fill="#ffb347"/><ellipse cx="${x}" cy="${y + 2}" rx="2" ry="3.400" fill="#fff6c8"/>`; }

/* ================= 小空地 ================= */
M.pcn = null;
const on = () => !!W.map && W.map.id === 'picnic';
M.ROOM.picnic = {n: '野餐', sub: () => M.pcn && M.pcn.a && M.pcn.a.n || '', th: 'grass', cave: 1, rim: 'T', sky: 1, nofol: 1, walk: 1, bgm: 'picnic', wx: () => M.pcn && M.pcn.wx, t: [
  'TTTTTTTT:::TTTTTTTT',
  'TTTTTTTT:::TTTTTTTT',
  'TTTTTTTT:::TTTTTTTT',
  'TTTTT.,.:::.,.TTTTT',
  'TTTT....:::....TTTT',
  'TTT......:......TTT',
  'TTT.............TTT',
  'TTT.............TTT',
  'TTT.............TTT',
  'TTT.............TTT',
  'TTT......,......TTT',
  'TTTT..,......,.TTTT',
  'TTTTTf.......fTTTTT',
  'TTTTTTTTTTTTTTTTTTT',
  'TTTTTTTTTTTTTTTTTTT'],
  obj: [['picq', 7, 6, () => mask()], ['picdish', 9, 7, () => M.pcn && M.pcn.dish ? M.pcn.dish - 1 : 0, {if: () => !!(M.pcn && M.pcn.dish)}], ['paper', 9, 5, 0, {if: () => !!(M.pcn && M.pcn.pp)}],
    ['picpot', 5, 7, () => M.pcn && M.pcn.hot ? 1 : 0, {run: g => cook(g)}], ['picbk', 13, 7, 0, {run: g => basket(g)}], ['picps', 12, 5, 0, {t: '好大的傘。太陽走到哪裡，影子就走到哪裡。'}], ['piclp', 6, 5, 0, {t: '小燈。晚上會亮。白天它也在休息。'}]],
  trg: [{x: 8, y: 2, w: 3, h: 1, run: async g => { if (await g.ask('要把棉被收起來嗎？', null, {yes: '收起來', no: '再待一下'})) return pack(g); await g.walk('me', 'd'); }}]};
(M.LINK = M.LINK || []).push(['nest', 11, 2, 'picnic', 9, 9, 'b1']);

/* 隊伍的六隻：站的地方、吃飯時坐的地方 */
const SPOT = [[5, 10], [13, 10], [7, 4], [15, 8], [3, 6], [9, 11]], SEAT = [[7, 6, 'r'], [11, 6, 'l'], [6, 8, 'r'], [12, 8, 'l'], [8, 10, 'u'], [10, 10, 'u']];
const free = (x, y) => !M.solidAt(W.map, x, y) && !W.entAt(x, y), mons = () => W.ents.filter(e => e.pm);
const near = (x, y) => [[0, 1], [-1, 0], [1, 0], [0, -1], [-1, 1], [1, 1], [-1, -1], [1, -1]].map(([a, b]) => [x + a, y + b]).find(q => free(...q)) || [x, y];
// 照隊伍現在的樣子補人、拿掉（world.js 的 W.follow 會叫：換順序、孵出蛋、帶回野生的，都會跟著變）
M.picShow = () => {
  if (!on()) return; const T = G().party; W.ents = W.ents.filter(e => !e.pm || T.includes(e.pm));
  T.forEach((m, i) => { let e = W.ents.find(q => q.pm === m); if (!e){ const [x, y] = free(...SPOT[i]) ? SPOT[i] : near(...SPOT[i]); e = M.g.add(m.no, x, y, 'dlr'[ri(3)], {id: 'pm' + m.u, pm: m, n: {id: 'pm' + m.u, k: m.no, r: 2, run: pet}}); } e.k = m.no; e.sh = m.sh; e.n.mv = m.hp > 0 ? 'w' : ''; if (m.hp <= 0) e.em = {k: 'zz', t: -999}; else if (e.em && e.em.k === 'zz') e.em = null; });
};

/* ================= 鋪開、收起來 ================= */
ST.picnic = async g => {
  if (on()){ if (await g.ask('把棉被收起來嗎？', null, {yes: '收起來', no: '再待一下'})) await pack(g); return; }
  const w = W.map, p = W.p, a = M.areaNow(); if (p.surf) return g.say('水上鋪不了棉被。會變成船。'); if (w.id === 'deck') return g.say('船一直晃。湯會灑出來。'); if (a && a.safari) return g.say('花園裡的草是夢獸的床。爺爺說，不能鋪東西在上面。');
  if (!w.out && w.id !== 'sofa' && w.id !== 'box') return g.say(w.cave ? '這裡沒有太陽。棉被會以為天黑了。' : '屋子裡已經有棉被了。要到外面鋪。');
  M.pcn = {map: w.id, x: p.x, y: p.y, d: p.d, a, wx: W.weather(), dish: 0, hot: 0, pp: 0}; M.ROOM.picnic.th = a && a.th || 'grass'; M.ROOM.picnic.tint = a && a.tint; M.sfx('m:soft'); await g.emote('me', 'note', 420); await W.go('picnic', 9, 9, 'u');
  if (!F('pic1')){ g.set('pic1'); await g.say('棉被鋪好了。有點舊，可是很軟。'); showQ(); await g.say('上面有九個洞。每個洞旁邊，都用鉛筆畫了一道小小的菜。'); U.stage(null); await g.say('……為什麼是菜呢。', 'sloth'); await g.say('左邊的【小鍋子】可以煮東西。右邊的【籃子】裡有毛線球。\n夢獸想摸就摸，走過去就好。'); M.save(1); }
};
const pack = async g => { const q = M.pcn || {map: 'out', x: G().x, y: G().y, d: 'd'}; M.sfx('m:soft'); await W.go(q.map, q.x, q.y, q.d); M.pcn = null; W.music(); M.save(1); };

/* ================= 摸一摸 ================= */
// 照性格（data.js 的 NATURES 順序）
const NA = ['坐得很直。摸頭的時候，也坐得很直。', '一直跟在後面。你停下來，牠就撞上來。', '假裝不想被摸。可是頭一直往這邊靠。', '佔住棉被的一個角，誰來都不讓。', '把湯匙藏起來了。藏在自己的屁股下面。', '第一個去聞鍋子。被燙到，又去聞了一次。', '乖乖排隊等著被摸。前面沒有人。', '被摸了三秒以後，才發現自己被摸了。', '滾過來，又滾走，再滾過來。', '躺成一個大字，佔了半條棉被。', '聽到樹葉的聲音，躲到你後面去了。', '還沒摸到，就先把頭伸過來了。', '一臉想吃的樣子。寫得清清楚楚。', '叫了一聲。遠遠的山也叫了一聲。牠嚇了一跳。', '在追自己的影子。差一點點就追到了。', '坐得有點遠。可是每次看過去，都剛好對到眼。', '慢慢靠過來。靠到的時候，已經睡著了。', '盯著鍋子看。風吹過來，也沒有動。', '被摸了一下，就把臉埋進棉被裡。', '坐到盤子上了。還沒有發現。', '把位子讓給別隻，然後坐到你的腿上。', '把頭放在你的手上。手不敢動了。', '叫你摸這裡。再摸這裡。這裡也要。', '先聞了一下你的手。聞了很久。……可以摸了。', '一下坐這裡，一下坐那裡，最後坐回原本的地方。'];
const TYL = {no: '摸起來軟軟的，像曬過的枕頭。', fi: '摸起來暖暖的。冬天一定很多人搶。', wa: '摸起來涼涼的。手濕了一點。', gr: '聞起來像剛割過的草。', el: '摸一下，手指麻麻的。頭髮也站起來了。', ic: '冰冰的。摸久了手會紅。', fg: '手臂硬硬的。牠很得意，又給你摸另外一邊。', po: '摸完要記得洗手。', gd: '手上沾了一點泥巴。擦在棉被上……不行。', fl: '輕輕的，好像一鬆手就會飛走。', ps: '你還沒伸手，牠就先把頭靠過來了。', bu: '小小的腳抓著你的手指，癢癢的。', ro: '硬硬的。曬到太陽的那一面是溫的。', gh: '手穿過去了。再試一次，這次有摸到。', dr: '滑滑的。要順著摸，牠才喜歡。', da: '黑黑的一團。摸了才知道哪一邊是頭。', st: '敲一下，會「叮」一聲。牠覺得很好玩。', fa: '手上沾了一點亮粉。'};
const TIER = [[220, '把頭靠在你的膝蓋上，發出呼嚕呼嚕的聲音。', 'heart'], [150, '翻過來，肚子朝上。意思是：這裡也要。', 'heart'], [90, '靠過來坐好，貼著你的腳。', 'note'], [50, '讓你摸了一下頭。沒有躲開。', 'note'], [0, '坐得有點遠。不過一直偷看這邊。', 'dots']];
const pet = async (g, e) => {
  const m = e.pm, n = nm(m); if (!m) return; if (m.hp <= 0){ await g.say(`${n}累壞了，睡得很熟。……煮點東西的話，牠應該聞得到。`); e.em = {k: 'zz', t: -999}; return; }
  M.sfx('cry:' + m.no); if (!M.did('pp' + m.u)){ M.done('pp' + m.u); M.addFr(m, 3); } const q = TIER.find(t => m.fr >= t[0]), i = e.pn = (e.pn || 0) % 4 + 1, t = M.DEX[m.no].t; await g.emote(e, q[2], 620); if (i < 3 && !M.calm()) await g.hop(e);
  await g.say(n + (i === 1 ? NA[m.na] || NA[0] : i === 2 ? q[1] : i === 3 || !m.at ? '……' + TYL[t[ri(t.length)]] : (/^跟/.test(m.at) ? `是${m.at}來的。` : `是在【${m.at}】遇到的。`) + (m.al && m.lv > m.al ? `\n那時候才 ${m.al} 級。現在 ${m.lv} 級了。` : '')));
};

/* ================= 籃子：丟毛線球、躺一下、看棉被、收起來 ================= */
const LIE = {day: ['雲剛剛變成一隻兔子。……現在是吐司。', '太陽曬過的棉被有一種味道。說不出來是什麼，可是很好聞。', '風從腳那邊吹過來，從頭那邊走掉。', '閉上眼睛，眼睛裡面是橘色的。'], dawn: ['草上有一點點水。大家都在打哈欠，一個傳一個。', '天空還沒決定好要什麼顏色。'], dusk: ['天空變成橘子的顏色了。', '影子變得好長。大家的影子都疊在一起。'], night: ['星星好多。數到七就忘了，又從一開始數。', '有一顆星星動了一下。……是螢火蟲。', '月亮今天也有出來散步。'], rain: ['雨打在大傘上，叮叮咚咚的。坐在傘下面，很剛好。'], snow: ['雪落在傘上，沒有聲音。……湯不可以放太久。']};
/* 躺著看到的：樹從四個角落長上來，中間是天空（白天的雲、晚上的星星）；下雨下雪的時候是大傘的裡面。cv＝補好的棉被蓋在身上 */
const CLOUD = [
  () => FLUFF(75, 62, 30, '#fff', 8) + E(58, 24, 9, 25, '#fff', {s: 0, f: 1, r: -10}) + E(88, 22, 9, 25, '#fff', {s: 0, f: 1, r: 12}) + FLUFF(112, 74, 17, '#fff', 7),              // 兔子
  () => P('M34 96V52q-13 -3 -11 -19q6 -21 52 -21t52 21q2 16 -11 19v44q-5 7 -14 3q-7 7 -16 1q-9 7 -18 0q-9 6 -17 -1q-11 5 -17 -3z', '#fff', {s: 0, f: 1}),                          // 吐司
  () => FLUFF(52, 62, 27, '#fff', 8) + FLUFF(86, 54, 33, '#fff', 9) + FLUFF(116, 68, 20, '#fff', 7) + E(84, 80, 56, 15, '#fff', {s: 0, f: 1})];
const bare = f => f().replace(/ stroke="[^"]*" stroke-width="[^"]*"/g, '');
const above = cv => {
  const wx = W.weather(), ph = M.sky(), um = wx === 'rain' || wx === 'snow', th = M.TH[M.ROOM.picnic.th] || M.TH.grass, sd = M.seed(M.dayN() + 7), q = (n, f) => [...Array(n)].map((_, i) => f(i)).join('');
  const sky = ph === 'night' ? q(34, i => `<i class="st" style="left:${(sd() * 100).toFixed(1)}%;top:${(sd() * 82).toFixed(1)}%;--z:${(1.6 + sd() * 3).toFixed(1)}px;animation-delay:${(-sd() * 4).toFixed(1)}s"></i>`) + `<span class="mn">${M.mkSvg(60, 60, () => `<path d="M38 6a25 25 0 1 0 16 36a21 21 0 0 1 -16 -36z" fill="#fff3c0"/>`)}</span><i class="ff"></i>` : CLOUD.map((f, i) => `<span class="cl c${i}">${M.mkSvg(150, 104, () => bare(f))}</span>`).join('');
  const ub = () => q(10, i => { const a = i * 36 - 90, c = (x, r) => `${(200 + Math.cos(x * Math.PI / 180) * r).toFixed(1)} ${(200 + Math.sin(x * Math.PI / 180) * r).toFixed(1)}`; return P(`M200 200L${c(a, 188)}Q${c(a + 18, 168)} ${c(a + 36, 188)}z`, i & 1 ? '#fff6ee' : '#ff9cb8', {s: 3.4, f: 1}); }) + E(200, 200, 15, 15, '#c9945a', {s: 3.4});
  return `<div class="m-lie ${ph}">${sky}${q(4, i => `<span class="tr t${i}">${M.objSvg(th.tree || 'tree', i % (M.OBJ[th.tree || 'tree'].v || 1))}</span>`)}${um ? `<span class="um">${M.mkSvg(400, 400, ub)}</span>` : ''}${cv ? `<span class="qt">${M.mkSvg(252, 156, () => quilt(mask()))}</span>` : ''}</div>`;
};
const fly = (b, x, y, jump, ms) => M.FAST ? (b.x = b.fx = x, b.y = b.fy = y, Promise.resolve()) : new Promise(ok => { b.mv = {ox: b.x, oy: b.y, p: 0, ms, jump}; b.x = x; b.y = y; b.onEnd = ok; });
const TOY = ['把毛線球頂在頭上，帶回來了。', '帶著毛線球跑回來。臉上寫著：再一次。', '把毛線球放在你的腳邊，退後兩步，等你丟。', '繞了一大圈才回來。毛線也繞了一大圈。'], FIND = ['candy', 'cocoa', 'honey', 'mint', 'berry', 'peach', 'sequin', 'good', 'pearl', 'nut', 'lemon', 'dream'];
const toss = async g => {
  const p = W.p, l = mons().filter(e => e.pm.hp > 0); if (!l.length) return g.say('大家都還在睡。球先收著。'); let t = [9, 11]; for (let i = 0; i < 60; i++){ const x = 4 + ri(11), y = 4 + ri(8); if (free(x, y) && Math.abs(x - p.x) + Math.abs(y - p.y) > 4){ t = [x, y]; break; } }
  g.face('me', Math.abs(t[0] - p.x) > Math.abs(t[1] - p.y) ? (t[0] < p.x ? 'l' : 'r') : t[1] < p.y ? 'u' : 'd'); const b = M.ball(p.x, p.y, ri(4), {id: 'toy', big: .58, ghost: 1, sg: 1}); M.sfx('throw'); const d = e => Math.abs(e.x - t[0]) + Math.abs(e.y - t[1]), ms = e => Math.round(M.clamp(330 - M.DEX[e.k].bs.spe * 1.6, 130, 300)); await fly(b, t[0], t[1], 1.9, 620); M.sfx('ballland');
  const [a, c] = l.sort((x, y) => d(x) * ms(x) - d(y) * ms(y)), z = near(...t); a.em = {k: '!', t: W.t}; M.sfx('em'); await g.wait(260); a.em = null; await Promise.all([g.to(a, t[0], t[1], {ms: ms(a)}), c && d(c) > 1 && g.to(c, z[0], z[1], {ms: ms(c) + 40})]); const m = a.pm, n = nm(m), r = Math.random(), bk = async () => { b.on = a; const q = near(p.x, p.y); await g.to(a, q[0], q[1], {ms: ms(a) + 30}); g.face(a, 'me'); g.face('me', a); };
  if (c) c.em = {k: 'dots', t: W.t}; M.sfx('cry:' + m.no); if (!M.did('pb' + m.u)){ M.done('pb' + m.u); M.addFr(m, 2); }
  if (r < .1){ b.on = a; a.em = {k: 'zz', t: W.t}; if (c) c.em = null; await g.say(`${n}追到毛線球，抱著它，就這樣睡著了。`); a.em = null; }
  else if (r < .2){ if (!M.calm()) await g.hop(a); await g.say(`毛線散開了。${n}越滾越多，變成一顆球。\n……其他隻以為那是新的球。`); if (c) c.em = null; }
  else if (r < .36 && !M.did('ptg')){ M.done('ptg'); await bk(); if (c) c.em = null; M.g.rm(b); await g.say(`${n}帶回來的，不是毛線球。`); await g.give(M.dayPick('ptg', FIND)); }
  else { await bk(); if (c) c.em = null; a.em = {k: 'heart', t: W.t}; if (!M.calm()) await g.hop(a); await g.say(n + one(TOY)); a.em = null; }
  M.g.rm(b); a.home = [a.x, a.y]; if (c) c.home = [c.x, c.y];
};
const lie = async g => {
  const wx = W.weather(), ph = M.sky(), k = wx === 'rain' ? 'rain' : wx === 'snow' && ph !== 'night' ? 'snow' : ph; await g.to('me', 9, 8); g.face('me', 'd'); M.sfx('m:soft'); await g.fade(true, '#2b2440', 300); U.stage(above(F('pqdone')), 'lie'); await g.fade(false, '#2b2440', 500); await g.say(one(LIE[k] || LIE.day)); if (F('pqdone')) await g.say('棉被裡有布丁的味道。還有一點點泥巴。'); if (!M.did('plie')){ M.done('plie'); G().party.forEach(m => M.addFr(m, 1)); } M.sfx('m:lull'); await g.wait(400); U.hideBox(); await g.fade(true, '#2b2440', 420); U.stage(null); await g.fade(false, '#2b2440', 420);
  await g.say(one(['……剛剛是不是睡著了。', '躺了一下。大家都圍過來，一起躺。', '起來的時候，肚子上多了一隻。'])); M.save(1);
};
const look = async g => { const n = sewn(); showQ(); await g.say(n >= 9 ? '九個洞都補好了。每一塊都不一樣，合起來剛剛好。' : n ? `補好了 ${n} 個洞，還有 ${9 - n} 個。` : '九個洞，還沒有人來補。'); if (n < 9) await g.say(n === 8 ? '只剩中間的洞了。旁邊畫的是蛋包飯。' : '洞的旁邊，都有用鉛筆畫的小小的菜。'); U.stage(null); };
const basket = async g => {
  for (;;){ const l = [['丟毛線球', toss], ['躺一下', lie], ['看看棉被', look], ['收起來', null]], i = await g.pick('籃子裡有毛線球、點心紙，還有一支湯匙。', l.map(q => ({t: q[0]})), null, {no: '沒事', cls: 'g2', def: basket.last || 0}); U.hideBox(); if (i < 0) return; basket.last = i === 3 ? 0 : i; if (!l[i][1]){ await pack(g); return; } await l[i][1](g); if (M.FAST) return; }
};

/* ================= 煮菜 ================= */
const DAY = () => F('pqdone') ? 5 : 3, times = () => [1, 2, 3, 4, 5].filter(i => M.did('pc' + i)).length;
// 大鍋子（煮的時候在上面的螢幕）
const POT = c => M.mkSvg(220, 176, () => SH(110, 166, 78, 9) + L('M58 164L150 142M162 164L70 142', O, 15) + L('M58 164L150 142M162 164L70 142', '#a9744c', 8) + `<g class="fi">${K.FIRE(84, 138, .8)}${K.FIRE(138, 138, .8)}${K.FIRE(111, 132, 1.050)}</g>` + L('M32 76H12M188 76h20', O, 16) + L('M32 76H12M188 76h20', '#fff', 9) + P('M30 62h160v32q0 44 -80 44t-80 -44z', '#ff8fae', {s: 4}) + DOTS([[58, 96], [84, 112], [110, 98], [136, 112], [162, 96]], '#fff', 6) + E(110, 62, 80, 20, '#ffd9e4', {s: 4}) + E(110, 63, 66, 14, c, {s: 3}) + DOTS([[84, 62, 5], [124, 67, 6], [150, 60, 4], [104, 57, 3]], mix(c.length === 7 ? c : '#ffffff', .5)) + `<g class="sp">${L('M128 62L172 2', O, 12) + L('M128 62L172 2', '#d9a25f', 6)}</g>`);
const STEP = [['搧一搧火', 2300, .17], ['攪一攪', 1750, .15], ['放一點心意', 2000, .14]], SAY = ['嗯……也可以。', '差一點點。', '剛剛好！'];
const cookGo = id => M.FAST ? Promise.resolve(3) : new Promise(ok => {
  const s = U.stage(`<div class="m-ckg"><div class="nm">${dishImg(id)}<b>${DISH[id].n}</b><span class="dt"><i></i><i></i><i></i></span></div><div class="pt">${POT(DISH[id].c)}</div><p class="tx"></p><div class="gg"><b></b><u></u></div></div>`, 'cook'), q = k => s.querySelector(k), nd = q('.gg u'), zn = q('.gg b'), pt = q('.pt'), tx = q('.tx'); let i = 0, run = 1, x = -1, t0 = performance.now(), sum = F('pqdone') ? 1 : 0;
  const set = () => { const [t, , z] = STEP[i]; zn.style.width = (z * 92).toFixed(1) + '%'; tx.textContent = t; p.el.querySelector('button').textContent = t; t0 = performance.now(); run = 1; }, f = () => { if (!U.root || !nd.isConnected) return; if (run){ x = Math.sin((performance.now() - t0) / STEP[i][1] * Math.PI * 2 - Math.PI / 2); nd.style.left = (50 + x * 46).toFixed(2) + '%'; } requestAnimationFrame(f); };
  const hit = async () => {
    if (!run) return; run = 0; const z = STEP[i][2], d = Math.abs(x), r = d <= z ? 2 : d <= z * 3 ? 1 : 0; sum += r; q('.dt').children[i].className = 'g' + r; tx.textContent = SAY[r]; M.sfx(r > 1 ? 'm:shine' : i ? 'm:bubble' : 'm:fire'); pt.classList.remove('go'); void pt.offsetWidth; pt.classList.add('go'); nd.className = 'h' + r; await M.wait(760); nd.className = ''; if (!U.root) return; if (++i < 3){ set(); return; } U.pop(p); ok(sum >= 5 ? 3 : sum >= 3 ? 2 : 1);
  };
  const p = U.push('<div class="m-evb"><button type="button" data-f="go" data-q="1" data-1></button></div>', {click: hit}); set(); f();
});
const cook = async g => {
  const n = times(); if (n >= DAY()) return g.say(`今天煮了 ${n} 次。鍋子要休息了，明天再煮。`);
  const i = await g.pick(`要煮什麼呢？（今天還可以煮 ${DAY() - n} 次）`, KEYS.map(k => ({t: DISH[k].n, ic: dishImg(k), s: F('pk_' + k) ? stars(F('pk_' + k)) : ''})), null, {no: '先不要', cls: 'g2'}); U.hideBox(); if (i < 0) return; const id = KEYS[i], D = DISH[id]; M.done('pc' + (n + 1));
  if (!F('pck1')){ g.set('pck1'); await g.say('小火慢慢煮。按三下就好。\n指針走到【粉紅色】的時候按，最剛好。'); } M.pcn.hot = 1; U.hideBox(); const st = await cookGo(id); if (!U.root) return; if (st > F('pk_' + id)) M.setF('pk_' + id, st);
  M.sfx(st > 2 ? 'get' : 'item'); U.stage(`<div class="m-one dish"><div class="pc">${M.dishSvg(id)}</div><b>${D.n}</b><span class="str">${stars(st)}</span></div>`, 'pick'); await g.say(`【${D.n}】煮好了！` + ['', '邊邊有一點焦。焦的也好吃。', '聞起來很香。', '連鍋子都很滿意。'][st]); U.stage(null); M.pcn.hot = 0; await meal(g, id, st);
  if (!F('pkall') && KEYS.every(k => F('pk_' + k) > 2)){ g.set('pkall'); await g.say('冰箱上貼的十道菜，都煮到三顆星了。'); await g.say('……其實一顆星的時候，就很好吃了。', 'sloth'); await g.give('dream', 3, {t: '籃子底下壓著【夢夢糖】 3 個！紙上寫著：「給小廚師」。'}); } M.save(1);
};
// 大家圍著棉被吃
const meal = async (g, id, st) => {
  const T = G().party, D = DISH[id], dn = T.filter(m => m.hp <= 0); if (dn.length){ dn.forEach(m => { m.hp = 1; m.st = ''; }); M.picShow(); await g.say(`${dn.length > 1 ? '累倒的那幾隻' : nm(dn[0])}聞到味道，慢慢坐起來了。`); }
  M.pcn.dish = KEYS.indexOf(id) + 1; const l = mons(); await Promise.all([g.to('me', 9, 8).then(() => g.face('me', 'u')), ...l.map((e, i) => g.to(e, SEAT[i][0], SEAT[i][1], {ms: 190}).then(() => { e.d = SEAT[i][2]; }))]);
  for (let i = 0; i < 2; i++){ M.sfx('eat'); l.forEach(e => { if (!M.calm()) e.hop = W.t + ri(90); }); await g.wait(420); } l.forEach(e => { e.em = {k: st > 2 ? 'heart' : 'note', t: W.t}; }); await g.wait(620); l.forEach(e => { e.em = null; });
  T.forEach(m => { if (st > 2) M.heal(m); else { const h = M.maxHp(m); m.hp = st > 1 ? h : Math.min(h, m.hp + Math.ceil(h / 2)); if (st > 1){ m.st = ''; m.sl = 0; } } M.addFr(m, st); }); M.sfx('heal'); await g.say(['', '大家分著吃完了。體力回了一半。', '大家吃得很香。體力全部回滿了！', '大家吃得飽飽的。體力和招式全部回滿了！'][st]); if (st > 2) await M.pinAll(g, 'p', {t: '小棉被的角落，掉出幾枚小小的別針。'}); await g.say(D.say, 'sloth');
  const k = Object.keys(GUEST).find(q => GUEST[q].dish === id); let big = 0; if (k) big = await guest(g, k); else if (id === 'omelet') big = await home(g); else if (id === 'toast'){ await g.say('這是自己最喜歡的。……煮給自己吃，也很好。'); T.forEach(m => M.addFr(m, 1)); } if (!big) await wild(g, st);
  M.pcn.dish = 0; await Promise.all(mons().map((e, i) => { const [x, y] = SPOT[i]; return g.to(e, x, y, {ms: 210}).then(() => { e.home = [x, y]; }); }));
};

/* ================= 聞到味道來的娃娃 =================
   dish 最喜歡的菜（照小窩廚房）；hi 走過來、eat 吃、sew 補洞、bye 走之前；again 之後再來（一天輪一句）。「*」開頭是旁白，{n} 換成牠的名字。at 從哪裡出來，ms 走多快 */
const GUEST = {
  egg: {dish: 'pudding', ms: 430, hi: ['……有布丁的味道。', '我本來躺得好好的。腳自己走過來了。'], eat: ['*{n}看著布丁，看了很久。', '布丁不用咬。最棒了。', '它抖一下，我也抖一下。……好像喔。'], sew: ['這裡有洞喔。……我坐在上面了。涼涼的。', '這塊布給你。黃色的。沒有花樣，因為要畫很麻煩。', '*{n}縫了三針，就躺下來了。', '三針就好了啦。……大概不會掉。'], bye: ['毯子也給你。蓋著就不用起來了。'], gift: ['blanket', 1], again: ['……又是布丁。那我又來了。', '可以躺著吃嗎。……我已經躺了。', '今天的比較軟。不錯。……好累，走好遠。']},
  dog: {dish: 'dumpling', ms: 120, hi: ['汪！！水餃！是水餃對不對！', '我在好遠的地方就聞到了！我一直跑一直跑！跑過頭了！又跑回來！'], eat: ['*{n}吃得好快。盤子一下子就亮了。', '汪！一口一個！還要！', '……沒有了？沒關係！我記得味道！'], sew: ['你看！這裡有洞！不是我咬的喔！真的啦！', '我有布！是拖鞋的布！它自己掉下來的！對不對！\n（翻譯：是我咬下來的。）', '*{n}用咬的，把線打了一個結。'], bye: ['這個給你！滾過來的！不是我藏的！', '我還埋了一顆水餃！下次來挖！汪！'], gift: ['fast', 3], again: ['汪！今天也是水餃！今天也是好日子！', '我有排隊喔！排第一個！後面沒有人！', '上次埋的水餃不見了！……好像是我吃掉了！']},
  platy: {dish: 'soup', hi: ['咦。……是湯的味道。從河那邊就聞到了。', '鴨比本來在泡水。想說，上來一下下就好。'], eat: ['*{n}雙手捧著碗，吹了好久。', '湯湯的，好喝。……可以再來一碗嗎。', '喝完了。碗底有一粒玉米。鴨比想留著看。'], sew: ['這個洞，看得到下面的草。……補起來好了。', '鴨比的布有點濕。曬一下就乾了。上面的泡泡是自己畫的。', '*{n}畫了七個泡泡。有一個破掉了。'], bye: ['這個是河裡漂來的。謝謝你的湯。', '……下次，換鴨比帶水來。'], gift: ['bubb', 3], again: ['咦。今天也有湯。……鴨比帶了自己的碗。比較大的那個。', '今天的湯，在河的下面就聞到了。', '喝完想睡。……泡在湯裡睡，可以嗎。不可以喔。']},
  moodeng: {dish: 'jelly', hop: 1, hi: ['看我看我！！我是跳過來的！！', '聞到果凍了！！才不是特地來的！！是剛好跳到這裡！！'], eat: ['*{n}戳了果凍一下。果凍晃了三下。', '彈彈的！！跟我一樣！！', '它在抖耶！！它怕我！！……好好吃！！不准笑！！'], sew: ['這裡破洞了！！誰弄的！！……是不是我剛剛跳的！！', '我有布！！我來蓋章！！', '*{n}用力踩了一下。布上多了一個泥巴腳印。', '這一格是我的！！不准坐！！……好啦可以坐一下下啦！！'], bye: ['這個喝了會跳比較高！！給你！！', '我要跳回去了！！看好喔！！三！！二！！'], gift: ['honey', 2], again: ['又在抖了！！它記得我！！', '今天我要一口氣吃完！！……好冰！！頭好痛！！', '我是客人！！客人最大！！……好啦我有擦腳啦！！']},
  nyanko: {dish: 'bun', hi: ['哼。本大爺只是路過。', '……剛好在饅頭蒸好的時候路過。剛好。'], eat: ['*{n}把饅頭掰成兩半。兩半都自己吃掉了。', '哼，是饅頭。這個好。', '喂，還有沒有。本大爺是在幫你試毒。'], sew: ['這棉被怎麼有洞。本大爺坐著會漏風。', '這塊布是包饅頭用的。洗過了。……應該洗過了。', '*{n}縫得很整齊。意外地整齊。', '看什麼看。活得夠久，什麼都會一點啦。'], bye: ['這個本大爺吃不下。才不是特地留給你的。', '下次蒸之前，往山那邊搧一搧。不是要你叫本大爺。是山想聞。'], gift: ['feast', 1], again: ['哼。又路過。', '今天的比較鬆。……還行啦。再來一個。', '本大爺是來檢查的。這種東西，要多檢查幾次。']},
  dino: {dish: 'potato', at: [3, 5], hi: ['*樹後面露出一片葉子。葉子在抖。', '嘿嘿。你們都沒有看到我齁。', '我從生火的時候就躲在這裡了！等它烤好！'], eat: ['嘿嘿，我最會剝皮了。你看，一條這麼長！', '*{n}把剝好的第一條，放到你手上。', '……剛剛那個聲音不是我喔。真的不是我。好啦是我啦。吃地瓜都會這樣嘛。'], sew: ['欸欸，這裡有洞耶！可以躲東西！……要補喔？好啦。', '這塊給你！是葉子！真的葉子喔！', '會枯掉？……那就換一片啊。葉子很多。'], bye: ['這是樹下撿的！一人一半！我那一半吃掉了！', '我要去躲好了！你數到十再來找我！……要來找喔！'], gift: ['nut', 3], again: ['嘿嘿。今天我沒有躲喔。……有一下下啦。', '你看！雙胞胎地瓜！一人一半！', '我跟你說，皮也可以吃喔。……好像不行。']},
  snoopy: {dish: 'pancake', hi: ['咳咳。報告，前方發現鬆餅。一共三層。', '作家正在寫稿。寫著寫著，字都變成圓圓的了。'], eat: ['*{n}把圍巾圍好，坐得很直。', '一層一層，像章節。', '第一章，奶油融化了。第二章，作家吃掉了。……全書完。'], sew: ['讀者你看，這裡有一個洞。好故事都是從洞開始的。', '這是飛行圍巾的一角。被紅男爵打下來的時候破的。……好啦其實是被門夾到。', '*{n}每縫一針，就停下來看一下遠方。'], bye: ['這支筆送給讀者。作家還有一支。……那支也沒有在用。', '飛機要加油了。作家也是。下一片可以外帶嗎。'], gift: ['pencil', 1], again: ['各位讀者，續集來了。今天有四層。', '作家今天很忙。忙著吃。', '糖漿流下來了。這個在書裡，叫做伏筆。']},
  piggy: {dish: 'friedrice', hi: ['欸，誰在炒飯。火太大了啦，我在山那邊就聞到了。', '先說好，我不是來吃的喔。我是來看你有沒有浪費瓦斯。'], eat: ['*{n}先聞一聞，再嘗一小口。然後就停不下來了。', '剩飯變好吃，很省。……不錯嘛。', '我給九分。留一分，你才會進步。'], sew: ['這床棉被我看了一下，一共九個洞。不是我要講啦，早點補就不會那麼大。', '這塊是口袋布，很耐磨。上面那顆鈕扣先借你，要還喔。', '*{n}縫好以後，又拉了兩下，確定不會掉。', '……算了啦，鈕扣不用還了。'], bye: ['這是餐費。收據不用了。', '碗要洗喔。洗完要擦乾喔。……好啦，很好吃啦。'], gift: ['pearl', 1], again: ['欸，今天的飯粒粒分明。有在進步喔。', '不是我要講啦，這鍋少了蔥。……好啦還是很好吃。', '我算過了，來這裡吃，一個月可以省三百。']},
};
const guest = async (g, k) => {
  const Q = GUEST[k], n1 = M.DOLL[M.swapDoll(k)].n, first = !F('pq_' + k), [x, y] = Q.at || [9, 1], say = async l => { for (const s of l) await (s[0] === '*' ? g.say(s.slice(1).replace(/\{n\}/g, n1)) : g.say(s, k)); }, o = {ms: Q.ms || 220};
  let hi = Q.hi; await g.emote('me', '!', 420); if (Q.at && first){ M.sfx('grass'); await say(hi.slice(0, 1)); hi = hi.slice(1); } U.hideBox(); const e = g.add(k, x, y, 'd', {id: 'pgst'}); M.sfx('grass'); if (Q.hop && !M.calm()) for (let i = y; i < 5; i++){ e.hop = W.t; await g.walk(e, 'd', {ms: 300}); } else { if (k === 'dog' && first){ await g.to(e, 13, 4, o); await g.to(e, 6, 4, o); } await g.to(e, 9, 5, o); } e.d = 'd';
  if (!first){ await say([M.dayPick('pg' + k, Q.again)]); await g.to(e, 9, 6, o); e.d = 'd'; M.sfx('eat'); await g.emote(e, 'heart', 700); G().party.forEach(m => M.addFr(m, 1)); await g.say(`${n1}坐了一下，又慢慢走回去了。`); U.hideBox(); await g.to(e, 9, 1, o); M.g.rm(e); return 0; }
  await say(hi); await g.to(e, 9, 6, o); e.d = 'd'; M.sfx('eat'); await g.emote(e, 'heart', 620); await say(Q.eat); await say(Q.sew); await patch(g, k); await say(Q.bye.slice(0, 1)); await g.give(...Q.gift); if (Q.bye[1]) await say(Q.bye.slice(1)); U.hideBox(); await g.to(e, 9, 1, o); M.g.rm(e);
  if (sewn() === 8 && !F('pq8') && !F('pq_home')){ g.set('pq8'); showQ(); await g.say('只剩中間的洞了。旁邊畫的是……蛋包飯。'); U.stage(null); await g.say('還有誰沒來呢。', 'sloth'); } return 1;
};
// 補好一個洞：大張的棉被，新的那塊蓋上去
const patch = async (g, k) => { U.hideBox(); g.set('pq_' + k); showQ(CELL.indexOf(k)); M.sfx('m:soft'); await g.wait(260); M.sfx('solve'); await g.say(`補好了一個洞。（${sewn()}／9）`); U.stage(null); };

/* ================= 蛋包飯：沒有人特別喜歡，可是風會把味道吹回小窩 ================= */
const home = async g => {
  M.sfx('m:wind'); if (!F('pq8') || F('pq_home')){ await g.say('風吹過來，把蛋包飯的味道帶走了。……往小窩的方向。'); await g.say(F('pq_home') ? one(['應該有聞到吧。', '回去的時候，也帶一份。']) : '……好像有人在很遠的地方，吸了一下鼻子。', F('pq_home') ? 'sloth' : null); return 0; }
  await g.say('風吹過來，把蛋包飯的味道帶走了。……往小窩的方向。'); await g.wait(500); M.sfx('m:wind'); await g.say('風又吹回來了。'); M.pcn.pp = 1; M.sfx('step'); await g.emote('me', '!'); await g.say('有一張摺得很小的紙條，掉在棉被旁邊。是小窩主人的字。'); M.pcn.pp = 0;
  U.stage(`<div class="m-let">${M.mkSvg(260, 190, () => TR('rotate(-5 130 96)', R(70, 44, 120, 100, 4, '#fffdf0', {s: 4}) + L('M70 94h120M130 44v100', '#e0d4b8', 3)) + TR('translate(140 104) rotate(8)', PT[4]()))}</div>`, 'let'); for (const s of ['「好香喔。這裡就聞到了。」', '「中間那塊，一直在我這裡。是圍裙剪下來的，口袋也一起給你。」', '「補好了，就蓋著睡一下。」', '「不用急著回來。回來的時候，也煮給我吃。」']) await g.say(s); U.stage(null);
  await g.emote('me', 'heart', 900); await g.say('一針，一針，慢慢縫。', 'sloth'); await patch(g, 'home'); g.set('pqdone'); await g.say('九個洞，都補好了。'); M.sfx('get'); await g.give('apron', 1, {t: '口袋裡有東西。……是一條【小小圍裙】！'});
  await g.say('……有點想睡。蓋著睡一下好了。', 'sloth'); U.hideBox(); M.bgm('dream'); await g.fade(true, '#2b2440', 700); U.stage(above(1), 'lie'); await g.fade(false, '#2b2440', 900); await g.wait(700); for (const s of ['棉被裡有布丁的味道。', '水餃的味道。湯的味道。……還有一點點泥巴。', '閉著眼睛，也好像聽得到大家在講話。']) await g.say(s); M.sfx('m:lull'); G().party.forEach(m => { M.heal(m); M.addFr(m, 5); }); U.hideBox(); await g.fade(true, '#2b2440', 1100); U.stage(null); await g.wait(900); W.music(); await g.fade(false, '#2b2440', 900);
  await g.say('……睡得好飽。', 'sloth'); await g.say('（棉被補好了。以後一天可以煮五次，也比較容易煮得好吃。）'); await M.ST.furn(g, 'picnicquilt', '補好的小棉被', ['補丁剪剩的布，還有好多。拼一拼，又縫出一條一樣的。', '一條帶著走，一條放在小窩。回家也可以一起躺。']); return 1;
};

/* ================= 聞到味道的野生夢獸（一天最多一隻） ================= */
const wild = async (g, st) => {
  const a = M.pcn.a, l = a ? M.encTable(a, 'g').concat(M.encTable(a, 'c')) : []; if (!l.length || M.did('pcw') || M.boxFull() || Math.random() > [0, .22, .45, .7][st]) return; M.done('pcw');
  const r = M.rollEnc(l), m = M.make(r.no, r.lv), n = M.DEX[r.no].n; m.fr = Math.max(m.fr, 110); m.at = a.n; M.sfx('grass'); await g.wait(300); const e = g.add(r.no, 15, 9, 'l', {id: 'pwild', sh: m.sh, pop: W.t}); M.see(r.no); await g.emote(e, '!', 420); M.sfx('cry:' + r.no); await g.to(e, 12, 9, {ms: 260}); await g.say(`野生的【${n}】聞到味道，從樹後面跑出來了。`); M.sfx('eat'); if (!M.calm()) await g.hop(e); await g.say('分了一份給牠。牠吃得很慢，一直看大家。'); await g.say(`吃完了。${n}坐了下來，沒有要走的意思。`);
  if (await g.ask(`要帶【${n}】一起走嗎？`, null, {yes: '一起走吧', no: '下次再見'})){ U.hideBox(); await M.caught(m, `【${n}】跟過來了！是朋友了！`); M.g.rm(e); U.stage(null); W.music(); M.picShow(); M.save(1); } else { await g.say(`${n}叫了一聲，慢慢走回樹後面了。`); U.hideBox(); await g.to(e, 15, 9, {ms: 260}); M.g.rm(e); }
};
M.PIC = {DISH, GUEST, KEYS, CELL, meal, toss, lie, look};   // 給檢查工具用
})(globalThis.MON = globalThis.MON || {});
