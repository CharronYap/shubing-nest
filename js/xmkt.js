/* ================= 聖誕市集的場景和休息區（1203-100，改版第二階段；使用者 12/12 的改版需求第三節） =================
   在 js/xmas.js 的市集上面再加一層（包 xmHut、xmBack、xmFront、xmScene、xmStreetHTML），攤位、小遊戲、蓋章本、卡片、吊飾、薑餅人都不動。
   畫法跟街上一樣（js/street.js 的 stwR／stwP／stwO、ydSh：色紙＋往下錯開的影子，晚上 c.dk 變暗），不用外面的圖。
   街上（市集那一段，x 430～680）：
   - 入口：車站右邊一個小木牌（往右兩塊箭頭板：大樹、熱飲），路燈後面一座木頭拱門（松枝、花圈、暖黃小燈串，上緣一層雪）。
   - 每間小木屋的屋頂多一層雪，兩頭屋簷垂下一點。
   - 遠處山坡上幾間小屋（只放在攤位之間的空位），窗戶白天是淡淡的、天黑亮暖黃。
   - 人行道上一排小紙燈籠，天黑亮、地上一圈暖光；小木屋、大樹腳下一層淡淡的影子，天黑攤位前面一片暖光。
   - 兩堆包好的禮物（攤位旁邊的空位）。大樹右邊一張木長椅（椅背上積雪），來逛的娃娃一隻坐在長椅上、一隻站在大樹左邊。
   - 市集那一段慢慢飄雪（跟攤位裡同一種，片數少一點）。
   - 都畫得小、放在空位，人行道和大樹前面留空，娃娃走得過去。
   大聖誕樹那一站（點大樹進去）：樹的左邊一張長椅（有一條小毯子），右邊一張小圓桌、兩杯冒著熱氣的熱可可，地上兩盞燈籠，樹腳一小堆禮物。
   來逛的娃娃（js/street.js 的 stwHere('xtree')、帶出來的 stwWith）：第一隻坐長椅、第二隻站在熱可可桌旁邊、後面兩隻在前面看樹。
   站在這一站的時候，每 14～24 秒其中一隻說一句（坐著休息、喝熱可可、看樹、聽市集的華爾滋），兩隻以上偶爾講兩句；
   離開這一站、回到街上、回家、切到別的分頁就停掉計時器。不存檔、不給東西、不用做什麼。 */

/* ---------- 小東西的畫法（街上的單位：高 100，人行道上緣 82） ---------- */
// 一盞小紙燈籠：x 中間、y 底、k 大小。lit：天黑亮著（燈籠本身亮、地上一圈暖光）
function xmkLantern(x, y, k, c, lit){
  const f = v => +v.toFixed(2), w = 2.2 * k, h = 3.2 * k, body = lit ? ydMix(c.sun, '#ffb35c', .3) : c.dk('#f2c879');
  return (lit ? `<ellipse cx="${f(x)}" cy="${f(y + .2)}" rx="${f(4.6 * k)}" ry="${f(.9 * k)}" fill="${c.sun}" opacity=".3"/><circle cx="${f(x)}" cy="${f(y - h * .55)}" r="${f(3.4 * k)}" fill="${c.sun}" opacity=".2"/>` : `<ellipse cx="${f(x)}" cy="${f(y + .2)}" rx="${f(2.2 * k)}" ry="${f(.45 * k)}" fill="#12152a" opacity=".12"/>`)
    + stwR(f(x - w / 2), f(y - h), f(w), f(h), f(.9 * k), body, .5 * k)
    + `<path d="M${f(x - w / 2)} ${f(y - h * .5)}h${f(w)}" stroke="${c.dk('#c9853f')}" stroke-width="${f(.22 * k)}" opacity=".6"/>`
    + stwR(f(x - w * .36), f(y - h - .7 * k), f(w * .72), f(.8 * k), f(.3 * k), c.dk('#7a5038'), .3 * k)
    + `<path d="M${f(x)} ${f(y - h - .7 * k)}v${f(-.8 * k)}" stroke="${c.dk('#7a5038')}" stroke-width="${f(.25 * k)}"/>`;
}
// 一個包好的禮物：x 左、y 底、寬 w 高 h、紙的顏色、緞帶的顏色
function xmkGift(x, y, w, h, col, rib, c){
  const f = v => +v.toFixed(2), cx = x + w / 2;
  return stwR(f(x), f(y - h), f(w), f(h), f(Math.min(w, h) * .12), c.dk(col), .5)
    + `<rect x="${f(cx - w * .08)}" y="${f(y - h)}" width="${f(w * .16)}" height="${f(h)}" fill="${c.dk(rib)}"/><rect x="${f(x)}" y="${f(y - h * .6)}" width="${f(w)}" height="${f(h * .14)}" fill="${c.dk(rib)}"/>`
    + `<path d="M${f(cx)} ${f(y - h)}c${f(-w * .35)} ${f(-h * .45)} ${f(-w * .4)} ${f(-h * .05)} 0 0c${f(w * .4)} ${f(-h * .05)} ${f(w * .35)} ${f(-h * .45)} 0 0z" fill="${c.dk(rib)}"/>`;
}
const xmkGifts = (x, y, k, c) => xmkGift(x, y, 4.2 * k, 3.4 * k, '#e8564a', '#ffd75e', c) + xmkGift(x + 4.6 * k, y, 3.4 * k, 2.8 * k, '#4fa35a', '#fbf6ea', c) + xmkGift(x + 1.2 * k, y - 3.4 * k, 2.8 * k, 2.4 * k, '#5b7fc4', '#ff8fbf', c);
// 一間遠處的小屋（山坡上）：遠一點，顏色往天空靠；窗戶天黑亮
function xmkCabin(x, y, k, c, lit){
  const f = v => +v.toFixed(2), far = col => ydMix(c.dk(col), c.sky, .3), w = 6 * k, h = 4.4 * k;
  return `<rect x="${f(x - w / 2)}" y="${f(y - h)}" width="${f(w)}" height="${f(h)}" rx="${f(.4 * k)}" fill="${far('#b98a62')}"/>`
    + `<path d="M${f(x - w / 2 - .8 * k)} ${f(y - h + .2)}L${f(x)} ${f(y - h - 3.4 * k)}L${f(x + w / 2 + .8 * k)} ${f(y - h + .2)}z" fill="${far('#8a4f3f')}"/>`
    + `<path d="M${f(x - w / 2 - .9 * k)} ${f(y - h + .3)}L${f(x)} ${f(y - h - 3.6 * k)}L${f(x + w / 2 + .9 * k)} ${f(y - h + .3)}L${f(x + w / 2 - .2 * k)} ${f(y - h + .7 * k)}L${f(x)} ${f(y - h - 2.5 * k)}L${f(x - w / 2 + .2 * k)} ${f(y - h + .7 * k)}z" fill="${xmSnowC(c)}" opacity=".95"/>`
    + `<rect x="${f(x + w * .12)}" y="${f(y - h * .72)}" width="${f(w * .26)}" height="${f(h * .38)}" rx="${f(.2 * k)}" fill="${lit ? c.sun : ydMix(far(c.paper), c.sun, .2)}"${lit ? '' : ' opacity=".85"'}/>`
    + (lit ? `<circle cx="${f(x + w * .25)}" cy="${f(y - h * .53)}" r="${f(1.8 * k)}" fill="${c.sun}" opacity=".22"/>` : '');
}
// 木長椅：x 左、y 椅面、寬 w（街上用 k=1）；snow：椅背上積雪；rug：搭一條小毯子
function xmkBench(x, y, w, k, c, o = {}){
  const f = v => +v.toFixed(2), wood = c.dk('#b97d4f'), dk = c.dk('#8a5a3c');
  let s = stwR(f(x + w * .1), f(y), f(.9 * k), f(3 * k), f(.3 * k), dk, .4 * k) + stwR(f(x + w * .9 - .9 * k), f(y), f(.9 * k), f(3 * k), f(.3 * k), dk, .4 * k)   // 前腳
    + stwR(f(x + w * .1), f(y - 5.4 * k), f(.8 * k), f(5.6 * k), f(.3 * k), dk, .3 * k) + stwR(f(x + w * .9 - .8 * k), f(y - 5.4 * k), f(.8 * k), f(5.6 * k), f(.3 * k), dk, .3 * k)   // 椅背的柱子
    + stwR(f(x), f(y - 5 * k), f(w), f(1.3 * k), f(.5 * k), wood, .4 * k) + stwR(f(x), f(y - 2.9 * k), f(w), f(1.1 * k), f(.45 * k), wood, .4 * k)   // 椅背兩條
    + stwR(f(x - .4 * k), f(y - .6 * k), f(w + .8 * k), f(1.3 * k), f(.5 * k), ydMix(wood, c.paper, .12), .6 * k);   // 椅面
  if (o.snow) s += ydSh(`<path d="M${f(x - .2 * k)} ${f(y - 5 * k)}q${f(w * .25)} ${f(-1.1 * k)} ${f(w * .5)} ${f(-.5 * k)}q${f(w * .25)} ${f(-.9 * k)} ${f(w * .5 + .4 * k)} ${f(.1 * k)}v${f(.5 * k)}h${f(-w - .6 * k)}z"/>`, xmSnowC(c), .25 * k, .1);
  if (o.rug) s += ydSh(`<path d="M${f(x + w * .55)} ${f(y - 4.4 * k)}h${f(w * .3)}l${f(.6 * k)} ${f(6.4 * k)}h${f(-w * .32)}z"/>`, c.dk('#c95f5f'), .3 * k, .16)
    + `<path d="M${f(x + w * .62)} ${f(y - 4.2 * k)}l${f(.3 * k)} ${f(6 * k)}M${f(x + w * .74)} ${f(y - 4.2 * k)}l${f(.35 * k)} ${f(6 * k)}" stroke="${c.dk('#fbf6ea')}" stroke-width="${f(.3 * k)}" opacity=".7"/>`;
  return s;
}
// 一杯熱可可：x 中間、y 杯底；steam：冒熱氣（css 讓它慢慢往上飄）
function xmkMug(x, y, k, col, c, steam){
  const f = v => +v.toFixed(2);
  return `<path d="M${f(x - 1.5 * k)} ${f(y - 2.8 * k)}h${f(3 * k)}v${f(2.2 * k)}a${f(.6 * k)} ${f(.6 * k)} 0 0 1 ${f(-.6 * k)} ${f(.6 * k)}h${f(-1.8 * k)}a${f(.6 * k)} ${f(.6 * k)} 0 0 1 ${f(-.6 * k)} ${f(-.6 * k)}z" fill="${c.dk(col)}"/>`
    + `<path d="M${f(x + 1.5 * k)} ${f(y - 2.2 * k)}a${f(.8 * k)} ${f(.8 * k)} 0 0 1 0 ${f(1.4 * k)}" fill="none" stroke="${c.dk(col)}" stroke-width="${f(.4 * k)}"/>`
    + `<ellipse cx="${f(x)}" cy="${f(y - 2.8 * k)}" rx="${f(1.3 * k)}" ry="${f(.35 * k)}" fill="${c.dk('#7a4a30')}"/>`
    + (steam ? `<g class="xmk-steam"><path d="M${f(x - .5 * k)} ${f(y - 3.4 * k)}c${f(-.6 * k)} ${f(-.9 * k)} ${f(.6 * k)} ${f(-1.3 * k)} 0 ${f(-2.4 * k)}M${f(x + .6 * k)} ${f(y - 3.4 * k)}c${f(-.6 * k)} ${f(-.9 * k)} ${f(.6 * k)} ${f(-1.3 * k)} 0 ${f(-2.4 * k)}" fill="none" stroke="${c.dark ? '#fbf6ea' : '#ffffff'}" stroke-width="${f(.35 * k)}" stroke-linecap="round" opacity=".75"/></g>` : '');
}

/* ---------- 街上 ---------- */
const XMK_LANTERN_X = [432, 474, 560, 600, 640, 677];
// 入口的小木牌（車站右邊）：兩塊往右的箭頭板，一塊畫大樹、一塊畫杯子
function xmkSign(x, c){
  const wood = c.dk('#c98f56'), dk = c.dk('#8a5a3c'), board = (y, ic) => stwP(`M${x - 3.6} ${y}h6.4l1.8 1.7-1.8 1.7h-6.4z`, wood, .4) + ic;
  const tree = `<path d="M${x - .4} ${57.3}l-1.5 2.3h3z" fill="${c.dk('#3d9a2a')}"/>`, cup = stwCup(x - .3, 62.6, .42, c.dk('#8a5a45'), c);
  return stwR(x - .55, 55, 1.1, 27, .4, dk, .5) + board(57, tree) + board(61.2, cup)
    + ydSh(`<path d="M${x - .9} 55.2q.9-1.3 1.8 0z"/>`, xmSnowC(c), .2, .1);
}
// 入口的木頭拱門：兩根柱子、一條彎彎的橫樑，上面松枝、小燈、正中間一個花圈；橫樑上緣一層雪
function xmkArch(c, lit){
  const L = 424.6, R = 438.4, wood = c.dk('#b97d4f'), dk = c.dk('#8a5a3c'), f = v => +v.toFixed(2), cx = (L + R) / 2;
  const at = t => [ (1 - t) ** 2 * (L - 1.4) + 2 * (1 - t) * t * cx + t * t * (R + 1.4), (1 - t) ** 2 * 53 + 2 * (1 - t) * t * 43.4 + t * t * 53 ];
  let pine = '', bulbs = '';
  for (let i = 0; i <= 12; i++){ const [x, y] = at(i / 12); pine += `<circle cx="${f(x)}" cy="${f(y + .5)}" r="1.25" fill="${c.dk(i % 2 ? '#3f8f3c' : '#4fa35a')}"/>`; }
  for (let i = 1; i < 12; i += 2){ const [x, y] = at(i / 12); bulbs += (lit ? `<circle cx="${f(x)}" cy="${f(y + 1.5)}" r="1.4" fill="${c.sun}" opacity=".35"/>` : '') + `<circle cx="${f(x)}" cy="${f(y + 1.5)}" r=".5" fill="${lit ? '#fff1bf' : c.dk('#f2c879')}"/>`; }
  const sn = []; for (let i = 0; i <= 12; i++){ const [x, y] = at(i / 12); sn.push([x, y - .7]); }
  return stwR(L - .9, 52, 1.8, 30, .5, dk, .7) + stwR(R - .9, 52, 1.8, 30, .5, dk, .7)
    + ydSh(`<path d="M${f(L - 1.4)} 53Q${f(cx)} 43.4 ${f(R + 1.4)} 53l0 2Q${f(cx)} 45.4 ${f(L - 1.4)} 55z"/>`, wood, .5, .2)
    + ydSh(`<path d="${xmSnowB(c, sn, .9, 4)}"/>`, xmSnowC(c), .3, .1)
    + pine + bulbs + xmWreath(f(cx), 49.6, 2.1, c);
}
// 大樹右邊的長椅（街上）
const xmkStreetBench = c => xmkBench(STW_SHOPS.xtree.cx + 14, 79.6, 13, 1, c, {snow: 1});
{ const prev = xmBack; xmBack = function(c){
    const lit = !!(c && c.dark);   // 遠處小屋的窗：天黑就亮（攤位的燈串要等營業時間）
    return prev.apply(this, arguments) + xmkCabin(474, 66.2, .9, c, lit) + xmkCabin(561, 67.2, 1, c, lit) + xmkCabin(600, 67.4, .85, c, lit) + xmkCabin(640, 69, .9, c, lit) + xmkCabin(521, 60.6, .7, c, lit);
  }; }
// 小木屋屋頂的雪：插在屋頂那一片後面（招牌、燈串在雪上面）
{ const prev = xmHut; xmHut = function(cx, roof, kind, c, lit){
    const s = prev.apply(this, arguments), L = cx - 14, key = `d="M${L - 3} 54L${cx} 39.5L${L + 31} 54z" fill="${c.dk(roof)}"/>`, i = s.indexOf(key);
    if (i < 0) return s;
    const N = 8, Lp = [], Rp = [];
    for (let j = 0; j <= N; j++){ const u = j / N; Lp.push([cx - (cx - L + 3) * u, 39.5 + 14.5 * u - .6]); Rp.push([cx + (L + 31 - cx) * u, 39.5 + 14.5 * u - .6]); }
    const sn = ydSh(`<path d="${xmSnowB(c, Lp.slice().reverse().concat(Rp.slice(1)), 1.3, cx % 5)}"/>`, xmSnowC(c), .4, .12)
      + ydSh(`<path d="M${L - 2.4} 53.4h1.4v1.6a.7 .7 0 0 1-1.4 0z"/>`, xmSnowC(c), .2, .1) + ydSh(`<path d="M${L + 29} 53.4h1.4v1.3a.7 .7 0 0 1-1.4 0z"/>`, xmSnowC(c), .2, .1);
    return s.slice(0, i + key.length) + sn + s.slice(i + key.length);
  }; }
{ const prev = xmFront; xmFront = function(c){
    const lit = xmLit(c), S0 = STW_SHOPS, T = S0.xtree.cx;
    // 腳下的影子、天黑攤位前面的暖光（畫在攤位前面、娃娃後面）
    const huts = XM_STALLS.map(s => S0[s].cx);
    const ground = huts.map(x => `<ellipse cx="${x}" cy="82.3" rx="15" ry=".8" fill="#12152a" opacity="${c.dark ? .16 : .1}"/>`).join('') + `<ellipse cx="${T}" cy="82.2" rx="16" ry=".9" fill="#12152a" opacity="${c.dark ? .16 : .1}"/>`
      + (lit ? huts.map(x => `<ellipse cx="${x}" cy="84" rx="12" ry="1.5" fill="${c.sun}" opacity=".16"/>`).join('') : '');
    const front = prev.apply(this, arguments);
    const extras = xmkGifts(469.6, 82, .9, c) + xmkGifts(596.6, 82, .95, c) + xmkStreetBench(c)
      + XMK_LANTERN_X.map(x => xmkLantern(x, 86.4, .85, c, lit)).join('');
    return ground + front + extras + xmkSign(415.6, c) + xmkArch(c, lit);   // 拱門、木牌在人行道邊上，畫在攤位前面
  }; }
// 來逛的娃娃：第一隻坐在大樹右邊的長椅上，第二隻站在大樹左邊；市集那一段慢慢飄雪
xmStreetHTML = function(){
  if (!xmState) return '';
  const T = STW_SHOPS.xtree.cx, at = [[T + 20.5, 80.2], [T - 11, 84.5]];
  // 生活事件（js/xlife.js）正在演的那幾隻由那邊畫；12/25 戴聖誕帽
  const busy = d => typeof XL !== 'undefined' && XL.hide && XL.hide.has(d), look = d => (typeof xlLook === 'function' ? xlLook(d) : undefined);
  const ds = stwHere('xtree').filter(d => !busy(d)).slice(0, 2).map((d, i) => `<span class="xm-vis dfit${i ? '' : ' sit'}" style="${stwPx(at[i][0], at[i][1])};width:${((i ? 13 : 11.5) / STW_W * 100).toFixed(2)}%;${dollKCss(d)}">${dollPic(d, look(d))}</span>`).join('');
  const snow = `<div class="xmk-snow" style="left:${(430 / STW_W * 100).toFixed(2)}%;width:${(XM_W / STW_W * 100).toFixed(2)}%">${xmkSnow(!!stwC().dark)}</div>`;
  return ds + snow;
};
// 街上的雪：跟攤位裡同一種（xmSnowFall），片數少一點
function xmkSnow(dark){
  const h = xmSnowFall(false, dark), keep = REDUCE ? 9 : 24;
  let n = 0;
  return h.replace(/<i class="xsf[^]*?<\/i>/g, m => (n++ < keep ? m : ''));
}

/* ---------- 大聖誕樹那一站：休息區 ---------- */
// 長椅在樹的左邊、熱可可桌在右邊；fy 把「地板的幾成」換成高度
{ const prev = xmScene; xmScene = function(s, c, H, wy){
    const sc = prev.apply(this, arguments);
    if (s !== 'xtree' || !sc) return sc;
    const F = H - wy, fy = v => wy + F * v, lit = xmLit(c) || xmEveLit(c), seat = fy(.6), ty = fy(.6);
    const bench = xmkBench(4, seat, 28, 2.2, c, {snow: 1, rug: 1});
    const table = stwR(79.2, ty - 9, 1.6, 9.4, .6, c.dk('#8a5a3c')) + `<ellipse cx="80" cy="${(ty + .3).toFixed(2)}" rx="4.4" ry="1.1" fill="${c.dk('#8a5a3c')}"/>`
      + ydSh(`<ellipse cx="80" cy="${(ty - 9).toFixed(2)}" rx="10" ry="2.8"/>`, c.dk('#d9a878'), .8, .2)
      + xmkMug(76.2, ty - 9.4, 1.2, '#e8564a', c, true) + xmkMug(83.6, ty - 9.6, 1.2, '#5b7fc4', c, true)
      + stwR(86.6, ty - 15.4, 4.2, 5.6, 1.6, c.dk('#c95f5f'), .4) + `<path d="M90.8 ${(ty - 14).toFixed(2)}q1.6.6 0 2.6" fill="none" stroke="${c.dk('#c95f5f')}" stroke-width=".6"/>`;
    const lanterns = xmkLantern(38, fy(.52), 1.7, c, lit) + xmkLantern(66, fy(.5), 1.6, c, lit) + xmkLantern(95, fy(.8), 1.9, c, lit);
    const gifts = xmkGifts(56.5, fy(.44), 1.6, c);
    sc.bg += gifts + bench + table + lanterns;
    // 來逛的娃娃站的位置：坐長椅、熱可可桌旁邊、前面兩個看樹的位置（跟 js/street.js 一樣是 [x, 高度]）
    sc.spot = [[19, seat - .4], [70, fy(.68)], [32, fy(.9)], [62, fy(.9)]];
    return sc;
  }; }
// 在大樹那一站時，娃娃偶爾說一句（坐著、喝熱可可、看樹、聽市集的華爾滋），兩隻以上偶爾講兩句
const XMK_SAY = {
  seat: ['坐著看樹最舒服', '這張椅子暖暖的', '腳可以休息一下了'],
  cup: ['熱可可好暖', '呼呼……還有點燙', '再一口就好'],
  tree: ['樹上的燈好漂亮', '星星在最上面耶', '想再掛一顆'],
  song: ['這首華爾滋好好聽', '音樂慢慢的，好想轉圈'],
};
const XMK_SAY_D = {sloth: '慢慢看，看久一點', egg: '這裡好適合躺著', dog: '汪！樹下有禮物！', moodeng: '可可再來一杯！', nyanko: '哼，可可還可以', dino: '我想爬到樹上', snoopy: '這一幕可以寫進小說', piggy: '禮物裡面是什麼，我知道喔', platy: '雪花跑到可可裡了'};
const XMK_PAIR = [['可可要不要分你一口？', '好，一口就好'], ['樹好高喔', '比火腿的小店還高'], ['明天還要來喔', '嗯，一起來']];
let xmkT = 0;
const xmkHere = () => typeof stwOpenNow === 'function' && stwOpenNow() && stwIn === 'xtree' && xmState && !document.hidden;
function xmkStop(){ clearTimeout(xmkT); xmkT = 0; }
function xmkKick(){
  if (!xmkHere()){ xmkStop(); return; }
  if (xmkT) return;
  xmkT = setTimeout(xmkTalk, (14 + Math.random() * 10) * 1000);
}
function xmkTalk(){
  xmkT = 0;
  if (!xmkHere()) return;
  const ds = stwInDolls('xtree').slice(0, 4);
  if (ds.length){
    if (ds.length > 1 && Math.random() < .25){
      const [a, b] = ds.slice().sort(() => Math.random() - .5), L = XMK_PAIR[Math.floor(Math.random() * XMK_PAIR.length)];
      stwSays(a, L[0]); setTimeout(() => { if (xmkHere() && stwInDolls('xtree').includes(b)) stwSays(b, L[1]); }, 2200);
    } else {
      const i = Math.floor(Math.random() * ds.length), d = ds[i];
      const pool = i === 0 ? XMK_SAY.seat : i === 1 ? XMK_SAY.cup : XMK_SAY.tree;
      const r = Math.random(), line = r < .25 && XMK_SAY_D[d] ? XMK_SAY_D[d] : r < .45 ? XMK_SAY.song[Math.floor(Math.random() * XMK_SAY.song.length)] : pool[Math.floor(Math.random() * pool.length)];
      stwSays(d, line);
    }
  }
  xmkKick();
}
{ const prev = stwInPaint; stwInPaint = function(){ const r = prev.apply(this, arguments); try { const s = $('#stw .stw-in .stw-scene'); if (s) s.classList.toggle('xmk-rest', stwIn === 'xtree'); xmkKick(); } catch (e) {} return r; }; }
{ const prev = stwLeave; stwLeave = function(){ xmkStop(); return prev.apply(this, arguments); }; }
{ const prev = stwClose; stwClose = function(){ xmkStop(); return prev.apply(this, arguments); }; }
document.addEventListener('visibilitychange', () => { if (document.hidden) xmkStop(); else xmkKick(); });
