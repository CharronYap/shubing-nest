/* ================= 冒險第三區「溪邊的泥巴地」（1203-130，2026-12-21） =================
   打贏森林的樹墩爺爺以後，森林最上面往上走就到這裡。兩條小溪交叉，踩踏腳石過溪；泥巴坑會冒泡泡；左下河邊的小船屋可以休息。
   7 種新小怪（圖鑑 18～24，臉在 js/advface.js）、這張地圖遇到的娃娃彈跳豬、最上面的泥巴澡水牛（27 級，打贏 40 枚和家具「水牛泡澡桶」）。
   存檔（S.album.adv）：mv 第一次進泥巴地、mb 打贏泥巴澡水牛、pig/pgm 彈跳豬加入了／問過了、mt 泡澡桶給過了。
   js/advdoor.js 在 advface 後面載入；CSS 在 css/adv.css 最後面。 */
/* ---------- 2. 招式 ---------- */
Object.assign(ADV_MOVES, {
  // 彈跳豬（跳最高、衝最快：力氣招多，心思招幾乎沒有）
  boing:    {n: '彈一下', t: 'wild', c: 'p', pw: 40, ac: 100, pp: 35, d: '彈起來撞一下。'},
  hmph:     {n: '哼！', t: 'wild', c: 'x', ac: 100, pp: 30, fs: {atk: -1}, d: '「這裡是我先找到的！」對方被兇到，力氣降一階。'},
  puddle:   {n: '跳進水窪', t: 'water', c: 'p', pw: 50, ac: 100, pp: 25, st: ['wet', 20], d: '整隻跳進水窪，20% 濺得對方濕答答。'},
  dash:     {n: '我要第一個', t: 'wild', c: 'p', pw: 40, ac: 100, pp: 30, pri: 1, d: '搶著衝出去，一定先出手。'},
  mudroll:  {n: '泥巴打滾', t: 'water', c: 'x', ac: 0, pp: 10, heal: .5, d: '在泥巴裡滾一滾，回一半體力。'},
  bounce3:  {n: '彈彈彈', t: 'wild', c: 'p', pw: 25, ac: 100, pp: 15, hits: 3, d: '連跳三下，打三下。'},
  bigjump:  {n: '大跳躍', t: 'wild', c: 'p', pw: 90, ac: 95, pp: 10, chg: 'fly', cs: '跳到好高好高的地方', d: '第一回合跳到半空中（打不到），第二回合踩下來。'},
  stomp:    {n: '生氣跺腳', t: 'wild', c: 'p', pw: 75, ac: 100, pp: 15, fl: 30, d: '跺得地都在抖，30% 讓對方嚇一跳。'},
  mudbomb:  {n: '泥巴砲彈', t: 'water', c: 'p', pw: 100, ac: 90, pp: 10, d: '縮成一顆泥巴球，從坑裡彈出去。'},
  moonjump: {n: '跳到月亮上', t: 'wild', c: 'p', pw: 120, ac: 85, pp: 5, ss: {def: -1}, d: '跳得比月亮還高再掉下來。落地太用力，自己耐打降一階。'},
  // 泥巴地的小怪
  mudpat:   {n: '泥巴拍拍', t: 'water', c: 'p', pw: 45, ac: 100, pp: 30, d: '沾滿泥巴的手拍一下。'},
  footprint:{n: '踩腳印', t: 'wild', c: 'x', ac: 100, pp: 20, fs: {spe: -1}, d: '在對方前面踩一排腳印，對方看著看著慢下來，速度降一階。'},
  mudthrow: {n: '丟泥巴', t: 'water', c: 's', pw: 60, ac: 95, pp: 20, fs: {acc: -1}, fsc: 30, d: '30% 糊到眼睛，對方命中降一階。'},
  mudpack:  {n: '泥巴面膜', t: 'water', c: 'x', ac: 0, pp: 15, ss: {def: 1, spd: 1}, d: '全身敷一層泥巴，耐打、定力各升一階。'},
  hop:      {n: '呱呱跳', t: 'water', c: 'p', pw: 40, ac: 100, pp: 35, d: '跳過來踩一下。'},
  ribbit:   {n: '呱！', t: 'water', c: 'x', ac: 100, pp: 30, fs: {spa: -1}, d: '突然大叫一聲，對方心思降一階。'},
  tongue:   {n: '舌頭一伸', t: 'water', c: 'p', pw: 45, ac: 100, pp: 25, pri: 1, d: '舌頭比誰都快，一定先出手。'},
  lilyumb:  {n: '荷葉雨傘', t: 'water', c: 'x', ac: 0, pp: 20, ss: {spd: 2}, d: '撐起荷葉擋雨，定力升兩階。'},
  pinch:    {n: '夾夾', t: 'hard', c: 'p', pw: 45, ac: 100, pp: 30, cr: 1, d: '用大鉗子夾，比較容易打得特別準。'},
  soapbub:  {n: '肥皂泡泡', t: 'water', c: 's', pw: 55, ac: 100, pp: 25, cf: 20, d: '吐一串肥皂泡泡，20% 讓對方分心。'},
  sidestep: {n: '橫著走', t: 'hard', c: 'x', ac: 0, pp: 20, ss: {eva: 1}, d: '往旁邊一閃，閃避升一階。'},
  bigbub:   {n: '大泡泡罩住', t: 'water', c: 's', pw: 80, ac: 95, pp: 10, st: ['wet', 30], d: '吐一顆大泡泡把對方罩住，30% 讓對方濕答答。'},
  wiggle:   {n: '扭扭爬', t: 'wild', c: 'p', pw: 45, ac: 100, pp: 30, d: '一節一節扭過來。'},
  fluffout: {n: '絨毛飛散', t: 'wild', c: 'x', ac: 100, pp: 20, fs: {acc: -1}, d: '蘆葦棒一拍，絨毛飛得到處都是，對方命中降一階。'},
  sway:     {n: '跟著風擺', t: 'wild', c: 'x', ac: 0, pp: 20, ss: {atk: 1, spe: 1}, d: '跟著風左右搖，力氣、速度各升一階。'},
  reedwhip: {n: '蘆葦鞭', t: 'wild', c: 'p', pw: 70, ac: 95, pp: 15, d: '整根蘆葦甩過來。'},
  skate:    {n: '溜過來', t: 'water', c: 'p', pw: 40, ac: 100, pp: 30, pri: 1, d: '在水面上一溜，一定先出手。'},
  ripple:   {n: '水紋圈圈', t: 'water', c: 's', pw: 55, ac: 100, pp: 25, fs: {spe: -1}, fsc: 30, d: '畫出一圈一圈的水紋，30% 對方速度降一階。'},
  spinjump: {n: '轉圈跳', t: 'wild', c: 'p', pw: 65, ac: 100, pp: 20, d: '在水面上轉一圈，再跳起來踢。'},
  slime:    {n: '慢慢黏', t: 'water', c: 'x', ac: 90, pp: 20, st: ['stk', 100], d: '從對方腳邊爬過去，留下一條黏黏的路。'},
  hideshell:{n: '躲進殼裡', t: 'dream', c: 'x', ac: 0, pp: 15, ss: {def: 2}, d: '整隻躲進殼裡，耐打升兩階。'},
  moonshell:{n: '月光殼', t: 'dream', c: 's', pw: 85, ac: 100, pp: 10, d: '把殼裡收著的月光一次放出來。'},
  mudwave:  {n: '泥巴大浪', t: 'water', c: 's', pw: 70, ac: 100, pp: 15, st: ['wet', 30], d: '翻個身，泥巴浪打過來，30% 讓對方濕答答。'},
  yawn:     {n: '大哈欠', t: 'dream', c: 'x', ac: 75, pp: 15, st: ['slp', 100], d: '嘴巴張好大打哈欠，對方跟著睡著。'},
  mudbath:  {n: '泥巴澡', t: 'water', c: 'x', ac: 0, pp: 10, heal: .5, d: '整隻泡回泥巴裡，回一半體力。'},
  bellyflop:{n: '肚子拍泥巴', t: 'water', c: 'p', pw: 90, ac: 90, pp: 5, d: '整隻跳起來，肚子先落地。'},
  noget:    {n: '不想起來', t: 'wild', c: 'x', ac: 0, pp: 15, ss: {def: 1, spd: 1}, d: '賴在泥巴裡不動，耐打、定力各升一階。'},
});

/* ---------- 3. 彈跳豬和小怪（圖鑑 18～24） ---------- */
Object.assign(ADV_SP, {
  // 彈跳豬：泥巴地的泥巴坑裡遇到（advMoodeng）。數值加起來 450，跟其他娃娃一樣
  moodeng:  {n: '彈跳豬', doll: 1, t: ['wild', 'water'], b: [80, 100, 55, 45, 50, 120], ex: 64, rate: 45,
             d: '跳最高、衝最快，力氣招很痛。可是不太耐打，脾氣也很大。',
             ls: [[1, 'boing'], [1, 'hmph'], [5, 'puddle'], [9, 'dash'], [13, 'mudroll'], [17, 'bounce3'], [22, 'bigjump'], [28, 'stomp'], [35, 'mudbomb'], [44, 'moonjump']]},
  mudball:  {n: '泥巴丸子', no: 18, t: ['water', 'wild'], b: [80, 70, 75, 50, 60, 50], ex: 76, rate: 170,
             d: '一團泥巴自己捏成的。走過的地方都有一排小腳印，所以藏不起來。',
             ls: [[1, 'mudpat'], [1, 'footprint'], [19, 'mudthrow'], [23, 'mudpack'], [27, 'downhill']]},
  lilyfrog: {n: '荷葉小青蛙', no: 19, t: ['water'], b: [65, 55, 60, 75, 70, 70], ex: 78, rate: 160,
             d: '頂著荷葉當雨傘。其實牠很喜歡淋雨，只是捨不得放下那片荷葉。',
             ls: [[1, 'hop'], [1, 'ribbit'], [19, 'tongue'], [22, 'lilyumb'], [26, 'rain']]},
  crab:     {n: '吹泡泡螃蟹', no: 20, t: ['water', 'hard'], b: [60, 80, 95, 60, 60, 45], ex: 80, rate: 150,
             d: '一緊張就吐泡泡。被看到也會緊張，所以一直在吐。',
             ls: [[1, 'pinch'], [1, 'shell'], [19, 'soapbub'], [22, 'sidestep'], [26, 'bigbub']]},
  cattail:  {n: '蘆葦毛毛', no: 21, t: ['wild'], b: [70, 85, 60, 45, 60, 75], ex: 80, rate: 150,
             d: '一根蘆葦棒長出了腳。站在蘆葦叢裡不動的時候，誰也找不到牠。',
             ls: [[1, 'wiggle'], [1, 'fluffout'], [22, 'sway'], [24, 'reedwhip'], [28, 'knot']]},
  strider:  {n: '水黽溜冰手', no: 22, t: ['wild', 'water'], b: [55, 75, 50, 55, 55, 115], ex: 82, rate: 140,
             d: '在水面上溜冰，溪裡沒有誰比牠快。脖子上的圍巾是比賽拿到的。',
             ls: [[1, 'skate'], [1, 'swim'], [22, 'ripple'], [25, 'spinjump'], [28, 'pair']]},
  snail:    {n: '月光小蝸牛', no: 23, t: ['dream', 'water'], b: [75, 40, 85, 100, 95, 45], ex: 96, rate: 50, rare: 1,
             d: '只有晚上才出來散步。殼裡收著月光，越晚越亮。很少見。',
             ls: [[1, 'glow'], [1, 'slime'], [20, 'hideshell'], [23, 'moon'], [27, 'moonshell']]},
  buffalo:  {n: '泥巴澡水牛', no: 24, t: ['water', 'wild'], b: [150, 100, 105, 65, 95, 30], ex: 200, rate: 3, boss: 1,
             d: '泥巴地最上面的大泥巴坑是牠的。泡進去就不想起來，嘴裡那根草可以嚼一整個下午。',
             ls: [[1, 'mudwave'], [1, 'yawn'], [18, 'mudbath'], [24, 'bellyflop'], [30, 'noget']]},
});
// 圖鑑變成 24 種（遊戲裡 ADV_DEX 是載入時算好的，做進遊戲時不用這一行）
ADV_DEX.splice(0, ADV_DEX.length, ...Object.keys(ADV_SP).filter(k => ADV_SP[k].no).sort((a, b) => ADV_SP[a].no - ADV_SP[b].no));

/* ---------- 4. 地圖（11 × 16 格） ----------
   沿用：T 樹、g 蘆葦叢（就是草叢，會遇到小怪，換一種畫法）、. 路、f 花、w 水、r 石頭、S 牌子、B 大隻的、E 出口
   新的：J 踏腳石（下面是水，可以走）、u 泥巴坑（可以走，會冒泡泡）、Q 河邊的小船屋（休息、小店、隊伍、回小窩）
   直的小溪在左邊第 4 格、橫的在第 8 排，兩條在 (3, 7) 交叉。 */
const MUD_MAP = [
  'TTTTTBTTTTT',
  'Tggwu.uggTT',
  'Tggwg.ggggT',
  'Tggw...rggT',
  'T..J.u...fT',
  'Tggwg.gg.gT',
  'Tggwg.gg.gT',
  'TwwwwJwwJwT',
  'Tg.w......T',
  'Tggwgg.u.gT',
  'T..J....ggT',
  'Tggw.gg.ggT',
  'Tguw.gg.ufT',
  'Tggw......T',
  'Tf.wQ..S.rT',
  'TTTTTETTTTT',
];
const MUD_START = [5, 14];
const MUD_PIG = [7, 9];   // 彈跳豬在哪一個泥巴坑
// 橫的那條溪下面一段、上面一段：上面比較強。小路的雨滴蝌蚪也住在這裡
const MUD_ZONES = [
  {rows: [8, 14], lv: [19, 22], mons: {mudball: 30, lilyfrog: 30, crab: 20, drop: 20}, night: {snail: 6}, xmas: {snow: 15}},
  {rows: [0, 6],  lv: [22, 25], mons: {cattail: 30, strider: 30, crab: 15, mudball: 15, lilyfrog: 10}, night: {snail: 10}, xmas: {snow: 15}},
];
ADV_AREAS.mud = {k: 'mud', n: '溪邊的泥巴地', map: MUD_MAP, start: MUD_START, zones: MUD_ZONES, zn: ['小溪下面的蘆葦叢', '小溪上面的蘆葦叢'],
  boss: 'buffalo', blv: 27, bc: 40, rest: '河邊的小船屋', restSay: '大家在小船屋裡休息了一下',
  sign: '溪邊的泥巴地：兩條小溪在這裡交叉，踩著石頭過溪。過了橫的那條溪小怪比較強。最上面住著泥巴澡水牛。往下走回森林。'};
// 顏色：偏暖的土黃、蘆葦綠、淺藍溪水。mud 泥巴坑、reed 蘆葦棒、lily 荷葉、lotus 荷花
AW_PAL.mud = {k: 'mud', bg: '#f5e7c6', pb: '#dcc49a', wash: ['#ecd7a8', '#e0e2b8', '#f0d9ac', '#d9e5c8', '#f1dbb0'], g: ['#b4cc7e', '#7f9f58'],
  t: [['#a2c47a', '#6b9656'], ['#b6cf86', '#7fa462'], ['#8fb874', '#5d8650']], trunk: '#8e6a4c', bark: '#9c7452',
  w: ['#5aa6c8', '#93d0ea', '#ffffff'], rock: ['#d2c8b8', '#a99e8e'], fl: ['#b7a2ec', '#f7d06e', '#ffffff', '#f49aae'], fc: '#f2b84b',
  wall: '#fbf5ea', roof: ['#6fb0c0', '#4f8ea2'], wood: ['#d2aa7c', '#9b7254'], leaf: ['#e6a85e', '#f0c868', '#d08a50'], cap: '#e45c52', ink: '#6a5040', snow: '#fbfdff',
  flag: '#e8665a', mud: ['#b98a5c', '#8f6240', '#dcb98e'], reed: ['#8f5e3a', '#a8744a'], lily: ['#7fbf72', '#5f9f5a'], lotus: '#f49ab8'};

/* ---------- 5. 泥巴地的畫法（水彩，照 awSvg） ----------
   小路和森林的水是一整塊方的（awGeo 把連起來的水框成一個方塊）；泥巴地兩條溪交叉，改成一格一格接起來，跟草叢一樣外面的角才圓。 */
const awWet = c => 'wJ'.includes(c);
function awPatchOf(M, x, y, is, R = 3.2){
  const n = (dx, dy) => is(awT(M, x + dx, y + dy)), X = x * 10, Y = y * 10;
  const r = [!n(-1, 0) && !n(0, -1) ? R : 0, !n(1, 0) && !n(0, -1) ? R : 0, !n(1, 0) && !n(0, 1) ? R : 0, !n(-1, 0) && !n(0, 1) ? R : 0];
  const e = [n(-1, 0) ? .5 : 0, n(0, -1) ? .5 : 0, n(1, 0) ? .5 : 0, n(0, 1) ? .5 : 0];
  return advRR(X + .4 - e[0], Y + .4 - e[1], 9.2 + e[0] + e[2], 9.2 + e[1] + e[3], r);
}
function awEdgeOf(M, is, k, R = 3.4){
  let d = '';
  M.forEach((row, y) => [...row].forEach((c, x) => {
    if (!is(c)) return; const X = x * 10, Y = y * 10, n = (dx, dy) => is(awT(M, x + dx, y + dy));
    const a = n(-1, 0) ? 0 : R, b = n(1, 0) ? 0 : R, t = n(0, -1) ? 0 : R, u = n(0, 1) ? 0 : R;
    if (!n(0, -1)) d += `M${X + a} ${Y + k}H${X + 10 - b}`;
    if (!n(0, 1)) d += `M${X + a} ${Y + 10 - k}H${X + 10 - b}`;
    if (!n(-1, 0)) d += `M${X + k} ${Y + t}V${Y + 10 - u}`;
    if (!n(1, 0)) d += `M${X + 10 - k} ${Y + t}V${Y + 10 - u}`;
  }));
  return d;
}
// 荷葉：一個缺一角的圓
const awLily = (x, y, r, a, c) => `<path d="M0 0L${r} 0A${r} ${r} 0 1 1 ${awF(r * .766)} ${awF(-r * .643)}Z" fill="${c}" transform="translate(${awF(x)} ${awF(y)}) rotate(${a})"/>`;
// 不會動的那一張
function awSvgMud(M, P, xm){
  const G = awGeo(M), T = (x, y) => awT(M, x, y), tiles = [];
  M.forEach((row, y) => [...row].forEach((c, x) => tiles.push({c, x, y, X: x * 10, Y: y * 10, h: awH(x, y)})));
  const ink = (d, w = .3) => `<path d="${d}" fill="none" stroke="${P.ink}" stroke-width="${w}" stroke-linecap="round" opacity="${P.night ? .4 : .55}" filter="url(#aw-pen)"/>`;
  const wash = [[20, 30, 22], [80, 60, 26], [40, 110, 28], [90, 140, 20], [15, 150, 18]].map(([x, y, r], i) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${P.wash[i]}" opacity=".7"/>`).join('');
  // 路：小石子，偶爾一排泥巴腳印
  const pebbles = tiles.filter(t => t.c === '.').map(({X, Y, h}) => (h % 6 === 0 ? `<ellipse cx="${X + 2 + (h >> 4) % 6}" cy="${Y + 3 + (h >> 7) % 5}" rx=".8" ry=".5" fill="${P.pb}"/>` : '') +
    (h % 7 === 3 ? `<path d="${advPaw(X + 3.4, Y + 6.4, .34) + advPaw(X + 6.2, Y + 4.4, .34)}" fill="${P.mud[0]}" opacity=".55"/>` : '')).join('');
  // 水：一格一格接起來
  const wd = tiles.filter(t => awWet(t.c)).map(t => awPatchOf(M, t.x, t.y, awWet, 3.6)).join('');
  const waves = tiles.filter(t => t.c === 'w' && t.h % 3 === 0).map(({X, Y, h}) => `M${X + 2 + (h >> 5) % 3} ${Y + 4 + (h >> 8) % 4}q1.5 -1 3 0t3 0`).join('');
  const lilies = tiles.filter(t => t.c === 'w' && t.h % 4 === 1 && !(awWet(T(t.x - 1, t.y)) && awWet(T(t.x, t.y - 1)))).map(({X, Y, h}) => {
    const lx = X + 3 + (h >> 3) % 4, ly = Y + 3 + (h >> 6) % 4;
    return awLily(lx, ly, 1.9, (h >> 2) % 360, P.lily[0]) + (h % 3 === 0 ? `<circle cx="${lx + .4}" cy="${ly - .3}" r=".7" fill="${P.lotus}"/>` : '') + awLily(lx + 2.6, ly + 2.2, 1.2, (h >> 4) % 360, P.lily[1]);
  }).join('');
  // 蘆葦叢：底色一片，上面是一根根蘆葦，有的頂著咖啡色的蘆葦棒
  const gd = G.g.map(([x, y]) => awPatchOf(M, x, y, c => c === 'g', 3.6)).join('');
  let stalk = '', heads = '', blades = '';
  G.g.forEach(([x, y, h]) => { for (let k = 0; k < 4; k++){
    const sx = x * 10 + 1.5 + k * 2.2 + ((h >> (k * 3)) % 3) * .3, by = y * 10 + 8.6 - (k % 2) * .8, top = by - 5 - ((h >> (k * 2 + 1)) % 3), lean = ((h >> k) % 3 - 1) * .5;
    stalk += `M${awF(sx)} ${awF(by)}q${awF(lean * .3)} -2.4 ${awF(lean)} ${awF(top - by)}`;
    if ((h >> (k + 4)) % 3 !== 0) heads += advEll(sx + lean, top + 1.1, .55, 1.5, lean * 8);
    blades += `M${awF(sx)} ${awF(by)}q${k % 2 ? 1.4 : -1.4} -1.8 ${k % 2 ? 2.4 : -2.4} -2.6`;
  } });
  // 雪（聖誕市集期間）：蘆葦叢上一點一點
  const snow = xm ? G.g.map(([x, y, h]) => `<ellipse cx="${awF(x * 10 + 2.4 + (h >> 3) % 5)}" cy="${awF(y * 10 + 2.6 + (h >> 6) % 3)}" rx="1.6" ry=".8" fill="${P.snow}"/>`).join('') : '';
  // 泥巴坑：外面一圈淺的、裡面深的、上面幾顆泡泡（會動的泡泡在 awTopMud）
  const mud = tiles.filter(t => t.c === 'u').map(({X, Y, h}) => { const cx = X + 5, cy = Y + 5.6;
    return `<path d="${advBlob(cx, cy, 4.2, 8, .5)}" fill="${P.mud[0]}" transform="translate(${cx} ${cy}) scale(1.12 .86) translate(${-cx} ${-cy})"/>
      <ellipse cx="${cx}" cy="${cy + .3}" rx="3.4" ry="2.3" fill="${P.mud[1]}"/><circle cx="${awF(cx - 1.2 + (h % 3) * .6)}" cy="${cy}" r=".6" fill="${P.mud[2]}"/>
      <circle cx="${X + 1}" cy="${Y + 8.6}" r=".55" fill="${P.mud[0]}"/><circle cx="${X + 9}" cy="${Y + 3}" r=".45" fill="${P.mud[0]}"/>`; }).join('');
  // 踏腳石：溪是橫的就直著排，溪是直的就橫著排
  const stones = tiles.filter(t => t.c === 'J').map(({x, y, X, Y}) => {
    const v = awWet(T(x - 1, y)) && awWet(T(x + 1, y)), pts = v ? [[5.2, 1.6], [4.6, 4.9], [5.4, 8.2]] : [[1.7, 5.2], [4.9, 4.6], [8.2, 5.4]];
    return pts.map(([a, b], i) => `<ellipse cx="${X + a}" cy="${awF(Y + b + .6)}" rx="${2 - i % 2 * .2}" ry="1.4" fill="${P.rock[1]}"/><ellipse cx="${X + a}" cy="${Y + b}" rx="${2 - i % 2 * .2}" ry="1.4" fill="${P.rock[0]}"/>`).join('');
  }).join('');
  // 河邊的小船屋：木頭小屋、藍綠色屋頂，旁邊水上綁著一艘小船
  const boat = tiles.filter(t => t.c === 'Q').map(({x, y, X, Y}) => {
    const wl = awWet(T(x - 1, y)), bx = wl ? X - 9.4 : X + 10.6;
    return (wl ? `<rect x="${X - 2.6}" y="${Y + 6.2}" width="3.4" height="2.2" rx=".4" fill="${P.wood[1]}"/>` : '') +
      `<path d="M${awF(bx)} ${Y + 5.6}H${awF(bx + 7.6)}Q${awF(bx + 7)} ${Y + 8.8} ${awF(bx + 3.8)} ${Y + 8.8}Q${awF(bx + .6)} ${Y + 8.8} ${awF(bx)} ${Y + 5.6}Z" fill="${P.wood[1]}"/><path d="M${awF(bx + .3)} ${Y + 5.6}H${awF(bx + 7.3)}" stroke="${P.wood[0]}" stroke-width=".7" stroke-linecap="round"/>
      <path d="M${awF(bx + 3.6)} ${Y + 5.6}V${Y + .6}" stroke="${P.wood[1]}" stroke-width=".5"/><path d="M${awF(bx + 3.9)} ${Y + .8}l3 1.3l-3 1.3Z" fill="${P.flag}"/>
      <path class="aw-x" d="M${awF(bx + 7)} ${Y + 6}Q${X - 1} ${Y + 7.6} ${X + 1} ${Y + 6.8}" fill="none" stroke="${P.wood[0]}" stroke-width=".3"/>
      <rect x="${X + 1.1}" y="${Y + 1.8}" width="7.8" height="8" rx=".8" fill="${P.wood[0]}"/><path class="aw-x" d="M${X + 1.1} ${Y + 4.4}h7.8M${X + 1.1} ${Y + 7}h7.8" stroke="${P.wood[1]}" stroke-width=".3"/>
      <path d="M${X - .4} ${Y + 2.8}L${X + 5} ${Y - 2.4}V${Y + 2.8}Z" fill="${P.roof[0]}"/><path d="M${X + 5} ${Y - 2.4}L${X + 10.4} ${Y + 2.8}H${X + 5}Z" fill="${P.roof[1]}"/>
      <path d="M${X + 3.2} ${Y + 9.8}v-3a1.8 1.8 0 0 1 3.6 0v3z" fill="${P.ink}" opacity=".75"/><circle cx="${X + 5}" cy="${Y + 3.6}" r=".9" fill="${P.w[2]}"/><circle cx="${X + 8.2}" cy="${Y + 5.2}" r=".7" fill="#ffd98a"/>`;
  }).join('');
  const deco = G.deco.filter(d => !'JuQ'.includes(d.c)).map(d => awDeco(d, P)).join('') + stones + boat;
  const tree = t => { const x = t.x, y = t.y - .6, [L, D] = P.t[t.h % 3], r = t.r, k = (t.h >> 2) % 3 * .3;
    const cap = xm ? `<path d="M${awF(x - r * .92)} ${awF(y - r * .3)}A${awF(r)} ${awF(r)} 0 0 1 ${awF(x + r * .92)} ${awF(y - r * .3)}Q${awF(x + r * .5)} ${awF(y - r * .05 + k)} ${awF(x + r * .2)} ${awF(y - r * .28)}Q${awF(x - r * .1)} ${awF(y + r * .02)} ${awF(x - r * .42)} ${awF(y - r * .24 - k)}Q${awF(x - r * .7)} ${awF(y - r * .1)} ${awF(x - r * .92)} ${awF(y - r * .3)}Z" fill="${P.snow}"/>` : '';
    return `<g filter="url(#aw-wc)"><rect x="${awF(x - .7)}" y="${awF(y + 2.4)}" width="1.4" height="3.6" fill="${P.trunk}"/><circle cx="${awF(x)}" cy="${awF(y)}" r="${awF(r)}" fill="${D}"/><circle cx="${awF(x - r * .25)}" cy="${awF(y - r * .25)}" r="${awF(r * .66)}" fill="${L}"/>${cap}</g>
      ${ink(`M${awF(x - r * .95)} ${awF(y + r * .1)}A${awF(r)} ${awF(r)} 0 0 1 ${awF(x + r * .7)} ${awF(y - r * .7)}`)}`; };
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 110 160" width="110" height="160" preserveAspectRatio="none"><defs>
    <filter id="aw-wc" x="-15%" y="-15%" width="130%" height="130%">
      <feTurbulence type="fractalNoise" baseFrequency=".2" numOctaves="3" seed="3" result="t"/><feDisplacementMap in="SourceGraphic" in2="t" scale="2" xChannelSelector="R" yChannelSelector="G" result="d"/>
      <feGaussianBlur in="d" stdDeviation=".25" result="b"/><feMorphology in="b" operator="erode" radius=".5" result="e"/><feComposite in="b" in2="e" operator="out" result="edge"/>
      <feColorMatrix in="edge" values=".7 0 0 0 0  0 .7 0 0 0  0 0 .72 0 0  0 0 0 .85 0" result="ed"/><feComponentTransfer in="b" result="bf"><feFuncA type="linear" slope=".8"/></feComponentTransfer>
      <feMerge><feMergeNode in="bf"/><feMergeNode in="ed"/></feMerge></filter>
    <filter id="aw-pen" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".3" numOctaves="2" seed="8"/><feDisplacementMap in="SourceGraphic" scale="1.2"/></filter>
    <filter id="aw-blur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="5"/></filter>
    <filter id="aw-grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="3" seed="12"/><feColorMatrix values="0 0 0 0 .45  0 0 0 0 .38  0 0 0 0 .28  .5 0 0 0 -.18"/></filter>
    <style>.aw-ink *{fill:none;stroke:${P.ink};stroke-width:.26;opacity:${P.night ? .45 : .6}}.aw-ink .aw-x{display:none}</style></defs>
    <rect width="110" height="160" fill="${P.bg}"/><g filter="url(#aw-blur)">${wash}</g>${pebbles}
    <path d="${wd}" fill="${P.w[1]}" filter="url(#aw-wc)"/>${ink(awEdgeOf(M, awWet, .5, 3.6), .28)}
    <path d="${waves}" fill="none" stroke="${P.w[2]}" stroke-width=".7" stroke-linecap="round" opacity=".85"/><g filter="url(#aw-wc)">${lilies}</g>
    <path d="${gd}" fill="${P.g[0]}" filter="url(#aw-wc)"/>${ink(awEdgeOf(M, c => c === 'g', .6), .28)}
    <path d="${blades}" fill="none" stroke="${P.g[1]}" stroke-width=".4" stroke-linecap="round" opacity=".7"/><path d="${stalk}" fill="none" stroke="${P.g[1]}" stroke-width=".45" stroke-linecap="round"/><path d="${heads}" fill="${P.reed[0]}"/>${snow}
    <g filter="url(#aw-wc)">${mud}</g><g filter="url(#aw-wc)">${deco}</g><g class="aw-ink" filter="url(#aw-pen)">${deco}</g>${G.trees.map(tree).join('')}
    <rect width="110" height="160" filter="url(#aw-grain)" opacity="${P.night ? .35 : .55}"/></svg>`;
}
// 上面那一層：泥巴澡水牛、牌子、出口的字、泥巴坑冒泡泡、彈跳豬、晚上水面的月光
function awTopMud(a, A){
  const M = A.draw || A.map, bx = M[0].indexOf('B');
  let o = '';
  const sign = t => `<g transform="translate(${bx * 10} 0)"><rect x="4.4" y="7" width="1.2" height="3" fill="#8e6648"/><rect x="1" y="3.4" width="7.6" height="4.4" rx=".8" fill="#d2aa7c"/><text class="am-tx" x="4.8" y="6.6" font-size="2.6" text-anchor="middle">${t}</text></g>`;
  o += a.mb ? sign('還沒開') : `<g transform="translate(${bx * 10 - 3.2} .6) scale(.164)">${ADV_ART.buffalo()}</g>`;
  const ex = (M[M.length - 1] || '').indexOf('E');
  if (ex >= 0) o += `<text class="am-tx" x="${ex * 10 + 5}" y="158.6" font-size="2.6" text-anchor="middle">回森林</text>`;
  M.forEach((row, y) => [...row].forEach((c, x) => {
    if (c !== 'u' || (!a.pig && x === MUD_PIG[0] && y === MUD_PIG[1])) return;
    o += `<g class="am-bb am-mb" style="--d:${((x * 7 + y * 3) % 10) / 10}s"><circle cx="${x * 10 + 3.6}" cy="${y * 10 + 5}" r=".8"/><circle cx="${x * 10 + 6.2}" cy="${y * 10 + 4.4}" r=".55"/><circle cx="${x * 10 + 5}" cy="${y * 10 + 3}" r=".4"/></g>`;
  }));
  // 彈跳豬還沒加入：在泥巴坑裡一直跳，頭上有「！」
  if (!a.pig && typeof SPR !== 'undefined' && SPR.moodeng){
    const [x, y] = MUD_PIG;
    const cid = 'advmc' + (++advUid);
    o += `<g transform="translate(${x * 10 + 5} ${y * 10 + 5.6})"><ellipse class="am-spl" cy=".2" rx="4.8" ry="1.6"/>
      <clipPath id="${cid}"><rect x="-8" y="-16" width="16" height="16"/></clipPath>
      <g clip-path="url(#${cid})"><g class="am-jump"><image href="${SPR.moodeng}" x="-5.5" y="-7.6" width="11" height="11"/></g></g>
      <path class="am-pf1" d="M-4.8 0q4.8 2.4 9.6 0q-4.8 1 -9.6 0Z"/><path class="am-pf2" d="M-3.6 -.2q3.6 1 7.2 0" fill="none" stroke-width=".5" stroke-linecap="round"/>
      <g class="am-dr"><circle cx="-5" cy="-1.6" r=".6"/><circle cx="5.2" cy="-2.2" r=".5"/><circle cx="-3.4" cy="-3.6" r=".4"/></g>
      <g class="am-hi" transform="translate(4.8 -8.4)"><circle r="2.3" fill="#fff"/><text y="1.1" font-size="3.4" font-weight="900" text-anchor="middle" fill="#d9735a">!</text></g></g>`;
  }
  // 晚上：水面上一閃一閃的月光
  if (advDark()) o += [[35, 22], [35, 96], [62, 75], [18, 75], [35, 128], [92, 75], [35, 52]].map(([x, y], i) =>
    `<ellipse class="am-ff am-moon" cx="${x}" cy="${y}" rx="1.4" ry=".45" style="animation-delay:${(i * .6).toFixed(1)}s"/>`).join('');
  return o;
}

/* ---------- 6. 接到冒險裡 ----------
   踏腳石 J、泥巴坑 u 可以走、小船屋 Q 休息，寫在 js/adv.js 的 advWalk、advStep、advMapTap；在泥巴地但還沒打贏樹墩爺爺就回小路，寫在 advData。
   這裡包一層：地圖的畫法、森林最上面的牌子、換地圖、走路、大隻的、打贏泥巴澡水牛。 */
ADV_BOSS_SAY.buffalo = '泥巴坑裡冒出兩隻彎彎的角，接著是一顆好大的頭。泥巴澡水牛嚼著草，懶懶地說：「我泡得正舒服……要比賽喔？比贏的話，我就起來跟你們走。」';
{
  const svg0 = awSvg, top0 = awTop, step0 = advStep, ask0 = advBossAsk, win0 = advBossWin, end0 = advEnd;
  awSvg = (M, P, xm) => P.k === 'mud' ? awSvgMud(MUD_MAP, P, xm) : svg0(M, P, xm);
  // 森林打贏樹墩爺爺以後，最上面的牌子從「還沒開」改成往泥巴地
  awTop = (a, A) => A.k === 'mud' ? awTopMud(a, A) : A.k === 'forest' && a.fb ? top0(a, A).replace('>還沒開<', '>↑溪邊<') : top0(a, A);
  // 換地圖：小路 ↔ 森林 ↔ 泥巴地。從上面一張下來，站在那一張的最上面
  advGoArea = function(k){
    const a = advData(), from = a.at, top = m => [m[0].indexOf('B'), 1];
    advPath = null; clearInterval(advHold); advHold = null;
    a.at = k;
    a.pos = k === 'mud' ? MUD_START.slice() : k === 'forest' ? (from === 'mud' ? top(FOREST_MAP) : FOREST_START.slice()) : top(ADV_MAP);
    const fk = {forest: 'fv', mud: 'mv'}[k], first = !!fk && !a[fk]; if (first) a[fk] = Date.now();
    save(); advDraw();
    const say = {
      path: '回到小窩後面的小路。',
      forest: first ? '走進了花園外面的森林。過了木頭橋小怪比較強，左下的樹洞小屋可以休息。' : from === 'mud' ? '回到花園外面的森林。' : '走進了花園外面的森林。',
      mud: first ? '來到溪邊的泥巴地。踩著石頭過溪，過了橫的那條溪小怪比較強，左下的小船屋可以休息。' : '來到溪邊的泥巴地。',
    }[k];
    advTip(say, first ? 3600 : 1800);
  };
  advStep = function(dx, dy){
    const a = advData(), A = advArea();
    if (advBusy || advBt || !a.p.length || !advQ('.adv-sheet').hidden) return false;
    const nx = a.pos[0] + dx, ny = a.pos[1] + dy, c = advTile(nx, ny), stop = () => { advPath = null; clearInterval(advHold); advHold = null; };
    if (A.k === 'forest' && c === 'B' && a.fb){ stop(); advGoArea('mud'); return false; }
    if (A.k === 'mud' && c === 'E'){ stop(); advGoArea('forest'); return false; }
    if (A.k === 'mud' && !a.pig && advAt(nx, ny, MUD_PIG)){ stop(); if (dx) advFace = dx; advMe(); advMoodeng(); return false; }
    const ok = step0(dx, dy);
    // 第一次走到彈跳豬的泥巴坑旁邊：彈跳豬先開口
    if (ok && A.k === 'mud' && !a.pig && !a.pgm && !advBt && advNear(a.pos[0], a.pos[1], MUD_PIG)){
      stop(); advBusy = true; setTimeout(() => { advBusy = false; advMoodeng(); }, 200);
    }
    return ok;
  };
  advBossAsk = async function(){
    const a = advData(), A = advArea();
    if (A.k === 'mud' && a.mb){ advTip('泥巴澡水牛後面的路還沒開，下一區還在準備中。'); return; }
    return ask0();
  };
  // 打贏泥巴澡水牛：40 枚幣、牠變成朋友、送冒險限定的家具「水牛泡澡桶」（js/advfurn.js）
  advBossWin = async function(){
    const B = advBt; if (!B || B.foe.m.s !== 'buffalo') return win0();
    const a = advData(), A = advArea();
    a.mb = Date.now(); a.dex.buffalo = 2;
    S.coins += A.bc; advCoins();
    const m = advNew('buffalo', B.foe.m.l); m.t = todayStr();
    if (a.p.length < 6) a.p.push(m); else a.box.push(m);
    let gift = false;
    if (typeof FURN !== 'undefined' && FURN.mudtub && typeof FURN_OWN !== 'undefined' && !FURN_OWN.mudtub){
      FURN_OWN.mudtub = 1; a.mt = 1; gift = true;
      if (typeof newFurnAdd === 'function') try { newFurnAdd('mudtub'); } catch (e) {}
      if (typeof renderTray === 'function') try { renderTray(); } catch (e) {}
    }
    save();
    await advSay('泥巴澡水牛終於從泥巴裡站起來，抖了抖身上的泥巴：「好啦好啦，我起來了。我跟你們走。」');
    await advSay(`泥巴澡水牛變成朋友了！${a.p.includes(m) ? '牠加入隊伍。' : '隊伍滿了，牠先去花園。'}`);
    if (gift) await advSay('泥巴澡水牛推過來一個木頭澡盆：「這個給你，回家泡澡用。不用放泥巴也很舒服。」\n拿到家具「水牛泡澡桶」，在小窩的收納架裡。', 2600);
  };
  advEnd = function(k){
    const boss = advBt && advBt.boss && advBt.foe.m.s === 'buffalo';
    end0(k);
    if (k === 'win' && boss) setTimeout(() => advTip('泥巴澡水牛後面的路，下一區還在準備中。', 3200), 300);
  };
}
// 水牛泡澡桶補送：跟樹墩小桌一樣（js/adv.js 的 advData），打贏的時候家具還沒載到，之後補給；mt = 給過了，給過就不再補
{
  const data0 = advData;
  advData = function(){
    const a = data0.apply(this, arguments);
    if (typeof FURN_OWN !== 'undefined' && FURN_OWN.mudtub) a.mt = 1;
    else if (a.mb && !a.mt && typeof VISIT !== 'undefined' && !VISIT && typeof FURN !== 'undefined' && FURN.mudtub){
      a.mt = 1; FURN_OWN.mudtub = 1;
      if (typeof newFurnAdd === 'function') try { newFurnAdd('mudtub'); } catch (e) {}
      if (typeof renderTray === 'function') try { renderTray(); } catch (e) {}
    }
    return a;
  };
}
// 彈跳豬：一張地圖遇到一隻娃娃。泥巴地的泥巴坑裡一直在跳，碰一下或第一次走到旁邊就會說話
// 等級：隊伍最高的減 2，最少 19、最多 25（泥巴地下面的小怪 19～22 級）
const advMoodengLv = () => { const a = advData(); return Math.max(19, Math.min(25, Math.max(0, ...[...a.p, ...a.box].map(m => m.l)) - 2)); };
async function advMoodeng(){
  const a = advData(); if (a.pig || advBt) return;
  a.pgm = 1; save();
  const lv = advMoodengLv(), full = a.p.length >= 6;
  const k = await advPick(`<div class="adv-big">${advPic('moodeng')}</div>
    <p class="adv-say">泥巴坑裡有個東西一直彈上來又掉下去，泥巴濺得到處都是……是彈跳豬！<br>「哼！這裡是我先找到的！」<br>「……你們也想跳？算了，帶我一起走也可以。我跳最高，也跑最快。」</p>
    <p class="adv-note">彈跳豬 ${lv} 級，${ADV_TYPES.wild.n}・${ADV_TYPES.water.n}屬性。跳最高、衝最快，可是不太耐打。${full ? '隊伍已經 6 隻了，彈跳豬會先去花園。' : ''}</p>
    <div class="adv-btns"><button type="button" class="btn" data-pick="no">再等一下</button><button type="button" class="btn y" data-pick="go">一起走</button></div>`);
  if (k !== 'go'){ advTip('彈跳豬哼了一聲，又跳回泥巴坑裡。想帶牠走，再到泥巴坑旁邊碰一下。', 2600); return; }
  if (a.pig) return;
  const m = advNew('moodeng', lv);
  (full ? a.box : a.p).push(m); a.pig = 1;
  save(); advDraw();
  await advPick(`<h3>彈跳豬加入了</h3><div class="adv-big">${advPic('moodeng')}</div>
    <p class="adv-say">彈跳豬從泥巴坑裡彈出來，${full ? '先去花園等你。要帶牠出門，回小窩後門或河邊的小船屋換。' : '一下子就跳到隊伍最前面，又被叫回最後面。'}</p>
    ${full ? '' : '<p class="adv-note">想讓彈跳豬先上場，打開「隊伍」按「排第一」。</p>'}
    <button type="button" class="btn" data-pick="ok">好</button>`, true);
}

