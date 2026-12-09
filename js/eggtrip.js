/* 坐船去薯餅蛋蛋島（2026-12-03，P2 第一批：蛋蛋島最前面四章的地點）
   使用者決定：蛋蛋島旅行用船票（60 枚，跟機票一樣），第一張是薯餅的更新信附送的（js/mail.js 的 egg1）。
   沒玩蛋蛋島的人也去得了、也拿得到土產（V3）；過關送的是另外的聯名家具（js/eggdata.js）。
   - 四個地方：蛋蛋碼頭、毛毛村、果樹林、薯餅城堡。照 js/abroad.js 的格式：每個地方 3 張明信片、2 件土產、每隻 2 句、兩隻一起的對話。
   - 蛋蛋島自己一類：tier 5、egg: 1（不算出國、不用機票）。一趟 24～48 小時（B 的建議值）。一般出門只抽 tier ≤ 3、出國只抽 abroad，
     所以只有背包裡放了船票才會去。
   - 護照多一段「蛋蛋島」，第一次回來蓋章（js/travel.js）。
   - 地點和土產的 id 用 egm 開頭、不用底線：明信片副本的規則（firestore.rules okTvSnap 的 q）只收小寫英文、數字和 =;.-。
   - 畫法照 js/traveldata.js：色紙剪的色塊、沒有描邊、下面墊一塊往下錯開的影子（tvSh）。顏色從蛋蛋島地圖抄。全部自己畫。
   這個檔要排在 js/abroad.js 後面、js/main.js 前面（土產要先進家具表）。 */
const EGM_EARLY_C = {sky: '#b8e6f4', sky2: '#dff4fb', sea: '#8fd3ef', sea2: '#5fb2d8', sand: '#ffecc8', sand2: '#f3d9a8', grass: '#cdeeb4', grass2: '#a8d98a', grass3: '#8cc874',
  leaf: '#68c085', leaf2: '#8ad6a0', bush: '#6fc48c', bush2: '#86d39c', wood: '#c98f56', wood2: '#9a6431', pink: '#ff8fb8', peach: '#ffb36b', lilac: '#b99bff', blue: '#8fc9ff',
  house: '#fff4e6', door: '#c98f6b', dog: '#ffd3a8', roof: '#ff8f8f', choco: '#7a4a32', choco2: '#5a3020', basket: '#d49a63', stone: '#f6ead6', stone2: '#e6d3b4',
  flag: '#ffd45c', hash: '#f6bd4f', hash2: '#c97a1c', egg: '#fff6e4', eggG: '#7fd6a6', eggB: '#8fc9ff', eggO: '#ffb36b', dune: '#f3e2c0', dune2: '#e6cc9c', dusk: '#ffe3cf', dusk2: '#ffc9b0'};

/* ---------- 明信片的小工具 ---------- */
const egmC = EGM_EARLY_C;
// 龍龍蛋（色塊版）
const egmEggP = (x, y, k = 1) => tvSh(`<ellipse cx="${x}" cy="${y}" rx="${6 * k}" ry="${7.800 * k}"/>`, egmC.egg, 1.200 * k)
  + `<circle cx="${x - 1.800 * k}" cy="${y - 3 * k}" r="${1.700 * k}" fill="${egmC.eggG}"/><circle cx="${x + 2.400 * k}" cy="${y + 1.600 * k}" r="${1.400 * k}" fill="${egmC.eggB}"/><circle cx="${x - 2 * k}" cy="${y + 3.600 * k}" r="${1.100 * k}" fill="${egmC.eggO}"/>`;
// 小帆船（蛋蛋島地圖 boat）：船底的中心 (x, y)
const egmBoatP = (x, y, k = 1, hull = egmC.pink) => tvSh(`<path d="M${x - 30 * k} ${y - 14 * k}H${x + 30 * k}L${x + 20 * k} ${y}H${x - 20 * k}z"/>`, hull, 1.600)
  + `<rect x="${x - 27 * k}" y="${y - 12.800 * k}" width="${54 * k}" height="${2.400 * k}" rx="${1.200 * k}" fill="#fff"/>`
  + `<rect x="${x - 1.400 * k}" y="${y - 54 * k}" width="${2.800 * k}" height="${40 * k}" fill="#a5657f"/>`
  + tvSh(`<path d="M${x + 3 * k} ${y - 52 * k}L${x + 26 * k} ${y - 18 * k}H${x + 3 * k}z"/>`, '#fff', 1.200) + tvSh(`<path d="M${x - 3 * k} ${y - 46 * k}L${x - 20 * k} ${y - 18 * k}H${x - 3 * k}z"/>`, '#ffe9f1', 1.200);
// 海浪：一道白色的弧
const egmWaves = pts => pts.map(([x, y, w = 20]) => `<path d="M${x} ${y}q${w / 4} -${w / 5} ${w / 2} 0t${w / 2} 0" fill="none" stroke="#fff" stroke-width="2.400" stroke-linecap="round" opacity=".8"/>`).join('');
// 房子（蛋蛋島地圖 house）：底的中心 (x, y)。frost：屋頂鋪一層糖霜
function egmHouseP(x, y, k = 1, roof = egmC.pink, frost = true){
  let s = tvSh(`<rect x="${x - 20 * k}" y="${y - 34 * k}" width="${40 * k}" height="${34 * k}" rx="${4 * k}"/>`, egmC.house, 1.600)
    + tvSh(`<path d="M${x - 27 * k} ${y - 30 * k}L${x} ${y - 55 * k}L${x + 27 * k} ${y - 30 * k}z"/>`, roof, 1.600);
  if (frost) s += `<path d="M${x - 14 * k} ${y - 42 * k}L${x} ${y - 55 * k}L${x + 14 * k} ${y - 42 * k}q${-2.300 * k} ${3.600 * k} ${-4.600 * k} 0q${-2.300 * k} ${3.600 * k} ${-4.700 * k} 0q${-2.300 * k} ${3.600 * k} ${-4.700 * k} 0q${-2.300 * k} ${3.600 * k} ${-4.700 * k} 0q${-2.300 * k} ${3.600 * k} ${-4.700 * k} 0q${-2.300 * k} ${3.600 * k} ${-4.600 * k} 0z" fill="#fff"/>`
    + [[-6, -46, egmC.blue], [1, -50, egmC.flag], [6, -45, egmC.leaf2]].map(([u, v, c]) => `<rect x="${x + u * k}" y="${y + v * k}" width="${3 * k}" height="${1.400 * k}" rx="${.7 * k}" fill="${c}"/>`).join('');
  return s + `<path d="M${x - 6 * k} ${y}V${y - 11 * k}a${6 * k} ${6 * k} 0 0 1 ${12 * k} 0V${y}z" fill="${egmC.door}"/><circle cx="${x + 11 * k}" cy="${y - 24 * k}" r="${4.500 * k}" fill="#bfe6ff"/>`;
}
// 狗屋（蛋蛋島地圖 doghouse）
const egmDogHouseP = (x, y, k = 1) => tvSh(`<rect x="${x - 18 * k}" y="${y - 28 * k}" width="${36 * k}" height="${28 * k}" rx="${4 * k}"/>`, egmC.dog, 1.600)
  + tvSh(`<path d="M${x - 24 * k} ${y - 24 * k}L${x} ${y - 46 * k}L${x + 24 * k} ${y - 24 * k}z"/>`, egmC.roof, 1.600)
  + `<path d="M${x - 8 * k} ${y}V${y - 10 * k}a${8 * k} ${8 * k} 0 0 1 ${16 * k} 0V${y}z" fill="#8a5a44"/><rect x="${x - 8 * k}" y="${y - 36 * k}" width="${16 * k}" height="${3 * k}" rx="${1.500 * k}" fill="#fff"/>`;
// 腳印（皮蛋的）
const egmPaw = (x, y, k = 1, c = '#c98f6b') => `<g fill="${c}"><ellipse cx="${x}" cy="${y}" rx="${4 * k}" ry="${3.200 * k}"/><circle cx="${x - 4.400 * k}" cy="${y - 4.600 * k}" r="${1.700 * k}"/><circle cx="${x - 1.500 * k}" cy="${y - 6.600 * k}" r="${1.700 * k}"/><circle cx="${x + 1.500 * k}" cy="${y - 6.600 * k}" r="${1.700 * k}"/><circle cx="${x + 4.400 * k}" cy="${y - 4.600 * k}" r="${1.700 * k}"/></g>`;
// 柵欄（蛋蛋島地圖 fence）：從 x0 到 x1、底在 y
const egmFenceP = (x0, x1, y, k = 1) => { let s = tvSh(`<rect x="${x0}" y="${y - 16 * k}" width="${x1 - x0}" height="${4.500 * k}" rx="${2 * k}"/>`, '#fffaf2', 1.200); for (let x = x0 + 5 * k; x < x1; x += 12 * k) s += tvSh(`<path d="M${x - 4 * k} ${y}V${y - 20 * k}L${x} ${y - 25 * k}L${x + 4 * k} ${y - 20 * k}V${y}z"/>`, '#fffaf2', 1.200); return s; };
// 樹叢（蛋蛋島地圖 bush）
const egmBushP = (x, y, k = 1) => tvSh(`<circle cx="${x - 11 * k}" cy="${y - 11 * k}" r="${12 * k}"/>`, egmC.bush, 1.400) + tvSh(`<circle cx="${x + 11 * k}" cy="${y - 11 * k}" r="${12 * k}"/>`, egmC.bush, 1.400) + tvSh(`<circle cx="${x}" cy="${y - 19 * k}" r="${14 * k}"/>`, egmC.bush2, 1.400) + `<circle cx="${x - 5 * k}" cy="${y - 24 * k}" r="${4 * k}" fill="#b2e8c0"/>`;
// 花（蛋蛋島地圖 flower）
const egmFlowerP = (x, y, c, k = 1) => `<rect x="${x - 1.200 * k}" y="${y - 16 * k}" width="${2.400 * k}" height="${16 * k}" fill="#5fb37a"/>` + [0, 72, 144, 216, 288].map(a => `<circle cx="${(x + 5 * k * Math.cos(a * Math.PI / 180)).toFixed(1)}" cy="${(y - 20 * k + 5 * k * Math.sin(a * Math.PI / 180)).toFixed(1)}" r="${4 * k}" fill="${c}"/>`).join('') + `<circle cx="${x}" cy="${y - 20 * k}" r="${2.800 * k}" fill="#ffb02e"/>`;
// 果樹（蛋蛋島地圖 fruittree）：choco = 長巧克力
function egmTreeP(x, y, k = 1, choco = true){
  const fr = [[-10, -38], [8, -48], [10, -34], [-2, -56], [-14, -50], [0, -42]];
  return `<rect x="${x - 4 * k}" y="${y - 28 * k}" width="${8 * k}" height="${28 * k}" rx="${3 * k}" fill="#b98257"/>` + tvSh(`<circle cx="${x}" cy="${y - 44 * k}" r="${21 * k}"/>`, egmC.leaf, 2) + `<circle cx="${x - 8 * k}" cy="${y - 51 * k}" r="${8 * k}" fill="${egmC.leaf2}"/>`
    + fr.map(([u, v], i) => (choco ? `<circle cx="${x + u * k}" cy="${y + v * k}" r="${3.800 * k}" fill="${egmC.choco}"/><path d="M${x + (u - 1.800) * k} ${y + (v - 1) * k}q${1.800 * k} ${-1.600 * k} ${3.600 * k} 0" fill="none" stroke="#fff6ea" stroke-width="${1.100 * k}" stroke-linecap="round"/>`
      : `<circle cx="${x + u * k}" cy="${y + v * k}" r="${3.600 * k}" fill="${i % 2 ? '#ff6b8a' : '#ffb02e'}"/>`)).join('');
}
// 水果籃（蛋蛋島地圖 basket）
const egmBasketP = (x, y, k = 1) => [[-7, -16, '#ff6b8a'], [5, -17, '#ffb02e'], [-1, -21, '#9bd36b'], [10, -13, egmC.choco]].map(([u, v, c]) => tvSh(`<circle cx="${x + u * k}" cy="${y + v * k}" r="${6 * k}"/>`, c, 1)).join('')
  + tvSh(`<path d="M${x - 16 * k} ${y - 14 * k}H${x + 16 * k}L${x + 12 * k} ${y}H${x - 12 * k}z"/>`, egmC.basket, 1.400) + `<rect x="${x - 14 * k}" y="${y - 9 * k}" width="${28 * k}" height="${1.800 * k}" fill="#b77a45"/>`;
// 塔樓（蛋蛋島地圖 tower）：底的中心 (x, y)
const egmTowerP = (x, y, k = 1, roof = egmC.pink) => tvSh(`<rect x="${x - 16 * k}" y="${y - 58 * k}" width="${32 * k}" height="${58 * k}" rx="${3 * k}"/>`, egmC.stone, 1.600)
  + `<rect x="${x - 16 * k}" y="${y - 44 * k}" width="${32 * k}" height="${1.600 * k}" fill="${egmC.stone2}"/>`
  + tvSh(`<path d="M${x - 19 * k} ${y - 56 * k}L${x} ${y - 86 * k}L${x + 19 * k} ${y - 56 * k}z"/>`, roof, 1.600)
  + `<rect x="${x - .900 * k}" y="${y - 98 * k}" width="${1.800 * k}" height="${13 * k}" fill="#a5657f"/><path d="M${x + .900 * k} ${y - 98 * k}l${12 * k} ${4 * k}-${12 * k} ${4 * k}z" fill="${egmC.flag}"/>`
  + `<path d="M${x - 6 * k} ${y}V${y - 12 * k}a${6 * k} ${6 * k} 0 0 1 ${12 * k} 0V${y}z" fill="${egmC.door}"/><path d="M${x - 4 * k} ${y - 30 * k}V${y - 37 * k}a${4 * k} ${4 * k} 0 0 1 ${8 * k} 0V${y - 30 * k}z" fill="#8a5a8a"/>`;
// 薯餅（蛋蛋島地圖 hashbrown）：底的中心 (x, y)
const egmHashP = (x, y, k = 1) => tvSh(`<rect x="${x - 21 * k}" y="${y - 22 * k}" width="${42 * k}" height="${21 * k}" rx="${9 * k}"/>`, egmC.hash, 1.400)
  + [[-12, -15], [-3, -18], [7, -13], [13, -17], [-8, -8], [3, -8]].map(([u, v]) => `<circle cx="${x + u * k}" cy="${y + v * k}" r="${1.600 * k}" fill="${egmC.hash2}"/>`).join('');
// 漩渦糖（故事裡卡住城門的甘草漩渦糖）：糖的中心 (x, y)、半徑 r，下面一根棍子
const egmSwirlP = (x, y, r, c = '#e0506a') => `<rect x="${x - r * .1}" y="${y}" width="${r * .2}" height="${r * 1.600}" rx="${r * .1}" fill="#e9c9a8"/>` + tvSh(`<circle cx="${x}" cy="${y}" r="${r}"/>`, '#3a2a35', 1.400)
  + `<path d="M${x} ${y}m${-r * .15} 0a${r * .15} ${r * .15} 0 1 1 ${r * .3} 0a${r * .35} ${r * .35} 0 1 1 ${-r * .7} 0a${r * .55} ${r * .55} 0 1 1 ${r * 1.100} 0a${r * .75} ${r * .75} 0 1 1 ${-r * 1.500} 0" fill="none" stroke="${c}" stroke-width="${r * .16}" stroke-linecap="round"/>`;
// 沙丘
const egmDune = (y, h, c) => tvSh(`<path d="M-10 ${y}c50-${h} 90-${h} 140-${h * .2} 40 ${h * .5} 90-${h * .9} 180-${h * .3}V210H-10z"/>`, c, 2);

/* ---------- 土產（每一間都能擺，跟 js/abroad.js 的 sv 一樣） ---------- */
const EGM_EARLY_SV = {
  egmdock: {
    egmboat: {name: '碼頭小帆船', unit: '一艘', vb: [40, 44], w: 9, svg: () => tvSh('<ellipse cx="20" cy="40" rx="17" ry="3.600"/>', '#a9735c', 1)
      + '<path d="M5 38q3.500-2.400 7 0t7 0 7 0 7 0" fill="none" stroke="#8fd3ef" stroke-width="1.800" stroke-linecap="round"/>'
      + tvSh('<path d="M6 30h28l-4.600 7H10.600z"/>', egmC.pink, 1) + '<rect x="7.400" y="30.800" width="25" height="1.400" rx=".7" fill="#fff"/>'
      + '<rect x="19.300" y="6" width="1.400" height="24.500" fill="#a5657f"/>' + tvSh('<path d="M21.600 7l11 21h-11z"/>', '#fff', .8) + tvSh('<path d="M18.400 11l-9 17h9z"/>', '#ffe9f1', .8)
      + '<path d="M20.700 6l6 2.200-6 2.200z" fill="#ffd45c"/>'},
    egmbottle: {name: '瓶中信', unit: '一個', vb: [30, 44], w: 7, svg: () => tvSh('<rect x="11" y="3" width="8" height="7" rx="2"/>', '#c98a5a', 1)
      + tvSh('<path d="M11 9h8v5c5 2 7 6 7 11v13a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4V25c0-5 2-9 7-11z"/>', '#bfe6ea', 1.400)
      + '<rect x="9" y="20" width="12" height="16" rx="2" fill="#fbf6ea"/><path d="M11.500 25h7M11.500 29h7M11.500 33h4" stroke="#d9c29c" stroke-width="1.200" stroke-linecap="round"/>'
      + '<rect x="8" y="27" width="14" height="2.400" fill="#ff8fb8"/><path d="M7 22c0-3 2-5 4-6" fill="none" stroke="#fff" stroke-width="1.600" stroke-linecap="round"/>'},
  },
  egmvillage: {
    egmpaw: {name: '腳印餅乾', unit: '一盒', vb: [40, 34], w: 9, svg: () => tvSh('<rect x="3" y="12" width="34" height="19" rx="3"/>', '#ff8f8f', 1.200)
      + '<rect x="5.500" y="14.500" width="29" height="14" rx="2" fill="#fff4e6"/>'
      + [[11, 24], [20, 22], [29, 24]].map(([x, y]) => tvSh(`<ellipse cx="${x}" cy="${y}" rx="3.400" ry="2.800"/>`, '#e8b878', .6) + [[-3.600, -3.800], [-1.200, -5.400], [1.200, -5.400], [3.600, -3.800]].map(([u, v]) => `<circle cx="${x + u}" cy="${y + v}" r="1.300" fill="#e8b878"/>`).join('')).join('')
      + tvSh('<path d="M2 12l4-8h28l4 8z"/>', '#ffb3b3', .8) + '<rect x="16" y="6" width="8" height="3" rx="1.500" fill="#fff"/>'},
    egmhouse: {name: '糖霜小屋', unit: '一個', vb: [36, 40], w: 8, svg: () => tvSh('<ellipse cx="18" cy="37" rx="15" ry="3"/>', '#a8d98a', .8)
      + tvSh('<rect x="7" y="18" width="22" height="18" rx="2.400"/>', egmC.house, 1)
      + tvSh('<path d="M3 20L18 5l15 15z"/>', egmC.pink, 1)
      + '<path d="M10 13L18 5l8 8q-1.300 2.200-2.700 0q-1.300 2.200-2.700 0q-1.300 2.200-2.600 0q-1.300 2.200-2.700 0q-1.300 2.200-2.700 0q-1.300 2.200-2.600 0z" fill="#fff"/>'
      + '<rect x="14" y="10" width="2" height="1" rx=".5" fill="#8fc9ff"/><rect x="19" y="8" width="2" height="1" rx=".5" fill="#ffd45c"/>'
      + '<path d="M15 36v-6a3 3 0 0 1 6 0v6z" fill="#c98f6b"/><circle cx="24.500" cy="25" r="2.400" fill="#bfe6ff"/>'},
  },
  egmgrove: {
    egmchoco: {name: '巧克力果子', unit: '一顆', vb: [32, 34], w: 7, svg: () => '<rect x="15" y="2" width="2.400" height="7" rx="1.200" fill="#9a6431"/>'
      + tvSh('<path d="M17 6c4-4 10-3 12 0-3 3-8 4-12 0z"/>', egmC.leaf, .8)
      + tvSh('<circle cx="16" cy="20" r="11.500"/>', egmC.choco, 1.400)
      + '<path d="M8 16q4-3 8 0t8 0" fill="none" stroke="#fff6ea" stroke-width="2" stroke-linecap="round"/><circle cx="11.500" cy="22" r="1.800" fill="#9a6a50"/>'},
    egmbasket: {name: '小水果籃', unit: '一籃', vb: [38, 34], w: 8, svg: () => '<path d="M8 16C8 4 30 4 30 16" fill="none" stroke="#b77a45" stroke-width="2.200" stroke-linecap="round"/>'
      + [[12, 16, '#ff6b8a'], [19, 13, '#9bd36b'], [26, 16, '#ffb02e'], [17, 18, egmC.choco]].map(([x, y, c]) => tvSh(`<circle cx="${x}" cy="${y}" r="5"/>`, c, .8)).join('')
      + tvSh('<path d="M4 18h30l-4 13H8z"/>', egmC.basket, 1.200) + '<rect x="6" y="23" width="26" height="1.600" fill="#b77a45"/><rect x="7.400" y="27" width="23" height="1.400" fill="#b77a45"/>'},
  },
  egmcastle: {
    egmflag: {name: '城堡小旗子', unit: '一支', vb: [30, 44], w: 7, svg: () => tvSh('<rect x="6" y="37" width="18" height="5" rx="2"/>', '#a9735c', 1)
      + '<rect x="9" y="4" width="2.200" height="34" rx="1" fill="#a5657f"/><circle cx="10.100" cy="4" r="2" fill="#ffd45c"/>'
      + tvSh('<path d="M11.200 6h15l-3.600 6 3.600 6h-15z"/>', egmC.flag, 1)
      + '<rect x="13.400" y="9.400" width="8" height="4.600" rx="2" fill="#f6bd4f"/><circle cx="15.600" cy="11.200" r=".7" fill="#c97a1c"/><circle cx="18.600" cy="12" r=".7" fill="#c97a1c"/>'},
    egmswirl: {name: '漩渦糖', unit: '一支', vb: [30, 44], w: 7, svg: () => egmSwirlP(15, 15, 12)},
  },
};

/* ---------- 四個地方 ---------- */
// at：娃娃貼在哪裡 [x%, y%（腳底）, 寬%]
const EGM_EARLY_TRIP = {
  egmdock: {name: '蛋蛋碼頭', short: '蛋蛋碼頭', country: '蛋蛋島', city: '第 1 站', fav: ['dino', 'dog'],
    stamp: '<path d="M5 14h14l-3 4H8z" fill="currentColor"/><rect x="11.300" y="4" width="1.400" height="10" fill="currentColor"/><path d="M13.400 5l5 8h-5z" fill="currentColor"/><path d="M3 21.500q2.300-1.600 4.600 0t4.600 0 4.600 0 4.600 0" fill="none" stroke="currentColor" stroke-width="1.400" stroke-linecap="round"/>',
    cards: [
      {name: '漂來的大箱子', at: [74, 94, 22], svg: () => `<rect width="300" height="200" fill="${egmC.sand}"/><rect width="300" height="74" fill="${egmC.sky}"/>
        ${tvCloud(26, 30, .8)}${tvCloud(196, 18, .6)}<circle cx="254" cy="32" r="14" fill="#fff8e2"/>
        ${tvSh('<rect y="66" width="300" height="50"/>', egmC.sea, 1.600)}${egmWaves([[20, 84], [96, 98], [170, 80], [236, 102]])}
        ${tvSh('<path d="M0 112c60-8 120 4 180-2s90-6 120 0v90H0z"/>', egmC.sand, 2)}<path d="M0 112c60-8 120 4 180-2s90-6 120 0" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".7"/>
        ${egmEggP(84, 122, 1.300)}${egmEggP(104, 116, 1.400)}${egmEggP(124, 123, 1.200)}
        ${tvSh('<rect x="58" y="126" width="92" height="46" rx="3"/>', egmC.wood, 2)}<path d="M58 141h92M58 156h92" stroke="${egmC.wood2}" stroke-width="2"/><rect x="70" y="126" width="4" height="46" fill="${egmC.wood2}"/><rect x="134" y="126" width="4" height="46" fill="${egmC.wood2}"/>
        ${tvSh('<path d="M52 128l96-14 4 8-96 14z"/>', '#b07a48', 1.400)}
        ${egmEggP(178, 168, .9)}${egmEggP(212, 150, .8)}
        ${tvSh(`<path d="${egmEarlyStar(30, 176, 10, 4.600)}"/>`, '#ff9e7a', 1.200)}${tvSh('<path d="M262 174a10 11 0 0 1 20 0z"/>', '#ffc6d8', 1)}`},
      {name: '碼頭的早上', at: [28, 92, 22], svg: () => `<rect width="300" height="200" fill="${egmC.sky2}"/><rect width="300" height="40" fill="${egmC.sky}"/>
        <circle cx="232" cy="54" r="30" fill="#fff4c8" opacity=".5"/>${tvSh('<circle cx="232" cy="54" r="18"/>', '#ffe08a', 1)}${tvCloud(40, 36, .7)}
        ${tvSh('<rect y="96" width="300" height="104"/>', egmC.sea, 1.600)}<rect y="150" width="300" height="50" fill="${egmC.sea2}" opacity=".45"/>
        ${egmWaves([[150, 112], [250, 126], [190, 160], [270, 178], [20, 120]])}
        ${egmBoatP(226, 150, 1.100)}
        ${[18, 66, 114, 160].map(x => `<rect x="${x}" y="178" width="7" height="22" fill="${egmC.wood2}"/>`).join('')}
        ${tvSh('<rect x="-4" y="170" width="180" height="10" rx="2"/>', egmC.wood, 1.800)}<path d="M30 170v10M60 170v10M90 170v10M120 170v10M150 170v10" stroke="${egmC.wood2}" stroke-width="1.400"/>
        ${tvSh('<rect x="150" y="160" width="9" height="11" rx="3"/>', '#7a5a4a', 1)}${egmEggP(118, 162, .8)}`},
      {name: '沙灘上的腳印', at: [52, 95, 22], svg: () => `<rect width="300" height="200" fill="${egmC.sand}"/><rect width="300" height="56" fill="${egmC.sky}"/>${tvCloud(120, 22, .7)}
        ${tvSh('<rect y="52" width="300" height="30"/>', egmC.sea, 1.400)}${egmWaves([[40, 66], [150, 70], [240, 64]])}
        ${tvSh('<path d="M0 80c80-6 160 4 300-4v124H0z"/>', egmC.sand, 2)}
        ${tvSh('<path d="M210 80c30-8 60-8 90-4v40c-40-6-70-10-90-36z"/>', egmC.grass, 1.600)}${egmHouseP(268, 102, .55, egmC.peach, false)}${egmFlowerP(232, 108, '#fff', .6)}
        ${abPalm(42, 150, 1.400, egmC.leaf)}
        <rect x="244" y="120" width="3" height="62" fill="#b98257"/>${tvSh('<path d="M216 124a30 18 0 0 1 60 0z"/>', egmC.pink, 1.600)}<path d="M236 124a10 18 0 0 1 20 0z" fill="#fff"/>
        ${[[70, 188], [86, 172], [104, 158], [126, 146], [150, 136], [174, 126], [196, 118]].map(([x, y], i) => egmPaw(x + (i % 2 ? 6 : -6), y, .8, '#e0c49a')).join('')}
        ${egmEggP(212, 112, .9)}${tvSh(`<path d="${egmEarlyStar(270, 176, 9, 4)}"/>`, '#ff9e7a', 1.200)}${tvSh('<path d="M18 186a9 10 0 0 1 18 0z"/>', '#ffc6d8', 1)}`},
    ],
    lines: {
      sloth: ['碼頭的風好舒服。我坐在木板上等船，等著等著就睡著了。', '我跟你說喔，龍龍的蛋就是從這裡漂上岸的。我找了一下，只找到一顆石頭。'],
      egg: ['海浪一直來。我不想動，讓它來就好。', '碼頭的木板曬過太陽。躺起來剛好。'],
      dog: ['碼頭有一個好大的木箱！我聞了一下，有龍龍的味道！', '我在沙灘上跑了好幾圈！腳印比海浪還多！'],
      moodeng: ['我在木板上跳了一下，整個碼頭都在晃。不是我太重，是木板太老。', '小帆船借我坐了一下。我坐上去，它就往下沉一點點。'],
      nyanko: ['碼頭旁邊有人在烤魚。本大爺只是剛好經過，剛好停下來。', '海星躺在沙灘上不動。本大爺看懂了，牠也在曬太陽。'],
      dino: ['這裡就是我們的蛋漂上岸的地方。我躲進木箱裡，大家都找不到我。', '我在沙灘上撿到一片蛋殼，跟我的一樣有點點。'],
      snoopy: ['一箱蛋漂到碼頭。這個開頭很好，我先寫在沙灘上。', '我站在路標下面，假裝在等一艘很重要的船。'],
      piggy: ['碼頭到毛毛村要走一段路，我先看好了路標。', '漲潮的時間我查過了。我們坐的那班船剛剛好。'],
      platy: ['碼頭的水好清，看得到底下的小魚。我跟牠們打招呼，牠們全部游走了。', '等船的時候，我坐在木板上把腳垂進海裡。船來了，我還捨不得起來。'],
    },
    duo: [
      ['dino', 'dog', '這裡就是我們的蛋漂上岸的地方！', '我知道！那個箱子的味道我還記得！'],
      ['sloth', 'egg', '我們坐在碼頭等船好不好。', '好。船不來也沒關係。'],
      ['piggy', 'moodeng', '路標說毛毛村往這邊。', '那我跳過去比較快。'],
      ['dino', 'platy', '我的蛋就是從這片海漂過來的。', '那我游出去一點，幫你看看海的另一邊有什麼。'],
    ]},
  egmvillage: {name: '毛毛村', short: '毛毛村', country: '蛋蛋島', city: '第 2 站', fav: ['dog', 'piggy'],
    stamp: '<path d="M4 11.500l8-7 8 7V20H4z" fill="none" stroke="currentColor" stroke-width="1.500" stroke-linejoin="round"/><g fill="currentColor"><ellipse cx="12" cy="16.500" rx="2.400" ry="2"/><circle cx="9.400" cy="13.600" r="1"/><circle cx="11.100" cy="12.400" r="1"/><circle cx="12.900" cy="12.400" r="1"/><circle cx="14.600" cy="13.600" r="1"/></g>',
    cards: [
      {name: '糖霜屋頂', at: [74, 95, 22], svg: () => `<rect width="300" height="200" fill="${egmC.grass}"/><rect width="300" height="96" fill="#e6f6ff"/>${tvCloud(30, 26, .7)}${tvCloud(220, 34, .6)}
        ${tvSh('<path d="M0 100c50-24 110-28 160-12 50-16 100-14 140 2v110H0z"/>', egmC.grass2, 2)}
        ${egmHouseP(150, 112, .8, egmC.peach)}${egmHouseP(250, 116, .75, egmC.lilac)}
        ${tvSh('<path d="M0 124c100-8 200-8 300 0v76H0z"/>', egmC.grass, 2)}
        ${egmHouseP(70, 160, 1.300, egmC.pink)}
        ${egmFenceP(124, 300, 170, .9)}${egmFlowerP(30, 178, '#ffd45c', .8)}${egmFlowerP(150, 186, '#fff', .8)}${egmFlowerP(186, 190, egmC.lilac, .7)}`},
      {name: '皮蛋長大的地方', at: [30, 95, 22], svg: () => `<rect width="300" height="200" fill="${egmC.grass}"/><rect width="300" height="84" fill="#e6f6ff"/>${tvCloud(150, 24, .8)}
        ${tvSh('<path d="M0 90c80-14 200-14 300 0v110H0z"/>', egmC.grass2, 2)}${egmBushP(40, 100, .9)}${egmBushP(280, 104, .8)}
        ${tvSh('<path d="M0 112c100-6 200-6 300 0v88H0z"/>', egmC.grass, 2)}
        ${egmDogHouseP(206, 162, 1.900)}
        ${[[60, 196], [82, 186], [104, 178], [126, 172], [148, 168], [170, 166]].map(([x, y], i) => egmPaw(x, y + (i % 2 ? -4 : 0), .9)).join('')}
        ${tvSh('<path d="M246 160h26l-3 8h-20z"/>', egmC.blue, 1.200)}${tvSh('<path d="M262 186h22a3 3 0 1 1 0 4h-22a3 3 0 1 1 0-4z"/>', '#fff6ea', 1)}${egmEggP(206, 150, .9)}`},
      {name: '一排圓圓的樹叢', at: [50, 95, 22], svg: () => `<rect width="300" height="200" fill="${egmC.grass}"/><rect width="300" height="110" fill="${egmC.dusk}"/><rect width="300" height="50" fill="${egmC.dusk2}"/>
        ${tvSh('<circle cx="236" cy="78" r="18"/>', '#ffd07a', 1)}
        ${egmTreeP(60, 110, .7, true)}${egmTreeP(230, 112, .6, true)}
        ${[12, 50, 88, 212, 250, 288].map(x => egmBushP(x, 140, 1.100)).join('')}
        ${tvSh('<path d="M128 200l8-60h28l8 60z"/>', egmC.sand2, 1.400)}
        ${tvSh('<path d="M0 140h300v60H0z"/>', egmC.grass, -1.400)}
        ${tvSh('<path d="M120 200l14-60h32l14 60z"/>', egmC.sand, 1)}${egmPaw(146, 176, .8, '#e0c49a')}${egmPaw(156, 158, .7, '#e0c49a')}
        ${egmFlowerP(40, 186, egmC.pink, .8)}${egmFlowerP(262, 188, '#fff', .8)}`},
    ],
    lines: {
      sloth: ['村子裡的屋頂都是白白的，我以為下雪了。原來是糖霜。', '皮蛋帶我去看牠的狗屋。我在裡面睡了午覺，牠也沒有說不行。'],
      egg: ['屋頂都是糖霜。好甜。不想清。', '這裡的大家走路都很快。我站著看就好。'],
      dog: ['汪汪！這是我長大的地方！每一棵樹我都認識！', '我的狗屋還在耶！門口的水碗也還在！我喝了三口！'],
      moodeng: ['屋頂的糖霜我只舔了一口。……三口啦。', '毛毛村的柵欄很矮，我一跳就過去了。再跳回來，再跳過去。'],
      nyanko: ['糖霜屋頂本大爺評過了：有點太甜，可以接受。', '村子裡的狗都很熱情。本大爺很忙，只跟其中十隻打招呼。'],
      dino: ['我躲在柵欄後面，可是柵欄太矮了。皮蛋一眼就看到我的尾巴。', '有一隻小狗以為我是蛋，一直推我滾。我配合牠滾了一下。'],
      snoopy: ['這個村子的每一條路都有腳印。我決定讓小說的主角在這裡長大。', '我坐在狗屋的屋頂上寫字。這是最好的位子，一直都是。'],
      piggy: ['毛毛村一共有十二間房子，七間是粉紅色的屋頂。我數了兩次。', '皮蛋說的那間狗屋我找到了，就在村子最裡面。'],
      platy: ['村子裡的狗都跑來聞我。我站著不敢動，牠們說我聞起來像河。', '有一隻小狗一直跟在我後面。我走慢，牠也走慢。'],
    },
    duo: [
      ['dog', 'piggy', '這是我的狗屋！我小時候住這裡！', '地址我記下來了。下次寄明信片給你。'],
      ['moodeng', 'nyanko', '屋頂的糖霜可以吃嗎？', '本大爺先試吃。你在旁邊等。'],
      ['dino', 'snoopy', '我躲在柵欄後面，你看得到我嗎？', '看得到。不過我在小說裡會寫你躲得很好。'],
      ['dog', 'platy', '村子裡最大的水碗，我幫你找來了！', '我把腳泡進去了。皮蛋說那是用來喝的。'],
    ]},
  egmgrove: {name: '果樹林', short: '果樹林', country: '蛋蛋島', city: '第 3 站', fav: ['nyanko', 'egg'],
    stamp: '<circle cx="12" cy="9.500" r="6.500" fill="none" stroke="currentColor" stroke-width="1.500"/><rect x="11.200" y="15.500" width="1.600" height="6" fill="currentColor"/><circle cx="9.600" cy="8.400" r="1.300" fill="currentColor"/><circle cx="14.200" cy="10.600" r="1.300" fill="currentColor"/><circle cx="12" cy="6" r="1.100" fill="currentColor"/><path d="M7 21.500h10" stroke="currentColor" stroke-width="1.400" stroke-linecap="round"/>',
    cards: [
      {name: '巧克力果樹', at: [72, 95, 22], svg: () => `<rect width="300" height="200" fill="${egmC.grass2}"/><rect width="300" height="120" fill="#e3f4ff"/>${tvCloud(120, 22, .7)}
        ${tvSh('<path d="M0 118c80-12 200-12 300 0v82H0z"/>', egmC.grass, 2)}
        ${egmTreeP(150, 128, 1, true)}${egmTreeP(260, 132, 1.100, true)}${egmTreeP(56, 168, 1.500, true)}
        ${tvSh('<path d="M0 166c100-6 200-6 300 0v34H0z"/>', egmC.grass2, -1.400)}
        ${[[104, 178], [126, 186], [186, 182], [282, 190]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4" fill="${egmC.choco}"/>`).join('')}${egmBushP(196, 168, .7)}`},
      {name: '水果籃', at: [30, 95, 22], svg: () => `<rect width="300" height="200" fill="${egmC.grass}"/><rect width="300" height="92" fill="#e3f4ff"/>
        ${egmTreeP(90, 112, .8, false)}${egmTreeP(250, 120, 2, true)}
        ${tvSh('<path d="M0 116c100-8 200-8 300 0v84H0z"/>', egmC.grass2, 2)}
        ${tvSh('<rect x="130" y="150" width="120" height="40" rx="4"/>', '#fff4e6', 1.400)}<path d="M150 150v40M170 150v40M190 150v40M210 150v40M230 150v40" stroke="#ffc2dc" stroke-width="5"/>
        ${egmBasketP(188, 170, 1.600)}${egmEggP(198, 140, .9)}
        ${[[110, 188, '#ff6b8a'], [262, 192, egmC.choco], [84, 176, '#ffb02e']].map(([x, y, c]) => tvSh(`<circle cx="${x}" cy="${y}" r="5"/>`, c, 1)).join('')}`},
      {name: '城牆和城門', at: [50, 95, 22], svg: () => `<rect width="300" height="200" fill="${egmC.grass}"/><rect width="300" height="100" fill="#e3f4ff"/>${tvCloud(40, 22, .6)}${tvCloud(220, 30, .7)}
        ${egmTowerP(70, 108, .8, egmC.blue)}${egmTowerP(230, 108, .8, egmC.lilac)}
        ${tvSh('<rect x="70" y="70" width="160" height="38"/>', egmC.stone, 1.600)}${[78, 98, 118, 168, 188, 208].map(x => `<rect x="${x}" y="62" width="12" height="9" fill="${egmC.stone}"/>`).join('')}
        ${tvSh('<path d="M132 108V86a18 18 0 0 1 36 0v22z"/>', egmC.door, 1)}
        ${tvSh('<path d="M0 108h300v92H0z"/>', egmC.grass2, -1.400)}
        ${tvSh('<path d="M110 200l26-92h28l26 92z"/>', egmC.sand, 1)}
        ${egmTreeP(30, 196, 1.300, true)}${egmTreeP(272, 196, 1.200, true)}`},
    ],
    lines: {
      sloth: ['欸，樹上長的不是果子，是巧克力耶。我在樹下等它掉下來。', '果樹林好香。我聞著聞著就睡著了，醒來嘴巴甜甜的。'],
      egg: ['巧克力會一直長出來。好累。吃不完。', '我躺在樹下，張開嘴巴。等它掉進來。'],
      dog: ['我叼了一顆巧克力回來！不能吃！我只是叼著！', '樹好多！我一棵一棵跑過去，每一棵都香香的！'],
      moodeng: ['我跳起來摘巧克力，第一次就摘到了。是運氣好。……其實是很會跳。', '水果籃裝滿了。我只放了一顆在嘴巴裡。'],
      nyanko: ['巧克力果子本大爺吃了五顆，才確定它真的好吃。', '這裡不用排隊，也不用付錢。本大爺決定以後常來。'],
      dino: ['我躲在水果籃裡，大家以為我是一顆大果子。', '樹上有一顆圓圓的，我以為是蛋。原來是巧克力，我還是很開心。'],
      snoopy: ['一片會長出巧克力的樹林。這種地方要寫得很小心，不然大家都會想來。', '我在樹下找到一個好位子，寫了半頁，吃了一整排。'],
      piggy: ['果樹一排十棵，一共六排。巧克力我沒有算，太多了。', '走到樹林的最後面就是城牆。路我記好了，回來不會迷路。'],
      platy: ['樹上長的是巧克力。我摘了一顆最小的，想說小的應該不會被罵。', '樹林旁邊有一條小溪。我以為水也是甜的，喝了一口，是普通的水。'],
    },
    duo: [
      ['nyanko', 'egg', '這棵樹的巧克力最好吃。', '那我躺這棵下面。'],
      ['dog', 'sloth', '我們摘一籃巧克力回家！', '好啊，那我先睡一下，你摘好再叫我。'],
      ['dino', 'moodeng', '我要躲進水果籃！', '那我坐在籃子上面，沒人會發現。'],
      ['piggy', 'platy', '六排樹我都走完了。你走到哪裡？', '我在第一排旁邊的小溪。……一直都在。'],
    ]},
  egmcastle: {name: '薯餅城堡', short: '薯餅城堡', country: '蛋蛋島', city: '第 4 站', fav: ['sloth', 'snoopy'],
    stamp: '<path d="M7 21V10h10v11z" fill="none" stroke="currentColor" stroke-width="1.500" stroke-linejoin="round"/><path d="M6 10.500L12 4l6 6.500z" fill="currentColor"/><rect x="11.300" y="1" width="1.400" height="4" fill="currentColor"/><path d="M12.700 1l4 1.400-4 1.400z" fill="currentColor"/><path d="M10 21v-3.500a2 2 0 0 1 4 0V21" fill="none" stroke="currentColor" stroke-width="1.400"/>',
    cards: [
      {name: '薯餅的城堡', at: [50, 96, 22], svg: () => `<rect width="300" height="200" fill="#f3e7cf"/><rect width="300" height="120" fill="#fdf3e0"/>${tvCloud(30, 28, .7)}${tvCloud(234, 20, .6)}
        ${tvSh('<rect x="80" y="96" width="140" height="44"/>', egmC.stone, 1.600)}${[84, 104, 124, 164, 184, 204].map(x => `<rect x="${x}" y="88" width="12" height="9" fill="${egmC.stone}"/>`).join('')}
        ${egmTowerP(84, 140, 1.100, egmC.blue)}${egmTowerP(216, 140, 1.100, egmC.lilac)}${egmTowerP(150, 140, 1.400, egmC.pink)}
        ${tvSh('<path d="M0 138h300v62H0z"/>', '#efe0c0', -1.400)}
        ${egmHashP(46, 178, .9)}${egmHashP(262, 184, .8)}${egmFlowerP(110, 190, egmC.pink, .7)}${egmFlowerP(196, 192, '#ffd45c', .7)}`},
      {name: '門口的漩渦糖', at: [76, 95, 22], svg: () => `<rect width="300" height="200" fill="#f3e7cf"/><rect width="300" height="150" fill="${egmC.stone}"/>
        ${[30, 60, 90, 120].map(y => `<path d="M0 ${y}h300" stroke="${egmC.stone2}" stroke-width="2"/>`).join('')}${[[40, 0], [130, 30], [220, 0], [80, 60], [260, 60], [30, 90], [200, 90], [100, 120]].map(([x, y]) => `<rect x="${x}" y="${y}" width="2" height="30" fill="${egmC.stone2}"/>`).join('')}
        ${tvSh('<path d="M70 150V70a60 60 0 0 1 120 0v80z"/>', '#8a5a44', 2)}<path d="M100 150V52M130 150V40M160 150V52" stroke="#6a4030" stroke-width="2.400"/>
        ${egmSwirlP(100, 112, 18)}${egmSwirlP(150, 96, 22, '#ff8fb8')}${egmSwirlP(124, 136, 14)}
        ${tvSh('<path d="M0 150h300v50H0z"/>', '#efe0c0', -1.400)}${egmFlowerP(24, 188, egmC.pink, .8)}${egmFlowerP(268, 190, '#fff', .8)}${egmHashP(212, 186, .7)}`},
      {name: '出了城門是沙丘', at: [30, 95, 22], svg: () => `<rect width="300" height="200" fill="${egmC.dune}"/><rect width="300" height="110" fill="${egmC.dusk}"/><rect width="300" height="54" fill="${egmC.dusk2}"/>
        ${tvSh('<circle cx="206" cy="92" r="22"/>', '#ffd07a', 1)}
        ${egmTowerP(56, 118, .55, egmC.pink)}${egmTowerP(30, 118, .4, egmC.blue)}
        ${egmDune(130, 30, egmC.dune2)}${egmDune(160, 26, egmC.dune)}
        ${[[120, 192], [140, 182], [160, 174], [182, 168], [204, 164]].map(([x, y], i) => egmPaw(x, y + (i % 2 ? -3 : 0), .7, '#d6b882')).join('')}
        ${egmEggP(236, 162, .8)}`},
    ],
    lines: {
      sloth: ['這是我的城堡喔。我住在這裡，可是我又忘記門在哪裡了。', '城堡的房間好多，我每一間都睡過。醒來都不知道自己在哪一間。'],
      egg: ['城堡好大。樓梯好多。不想爬。', '我在門口躺著。大家進進出出，都要跨過我。'],
      dog: ['門口的漩渦糖被我們清掉了！汪！門打開了！', '塔樓好高！我爬到最上面，看到好遠好遠的沙丘！'],
      moodeng: ['城堡的地板很適合跳。跳一下，回音響三下。', '塔樓上的旗子好黃。我跳起來想摸，差一點點。'],
      nyanko: ['城堡的廚房本大爺參觀過了。薯餅做得很好，給九分。', '本大爺坐在最大的椅子上。不是要當國王，只是那張椅子最軟。'],
      dino: ['城堡有好多可以躲的地方。我躲在塔樓裡，躲到大家都去吃飯了。', '我在城門旁邊找到一顆蛋，敲一敲，它說它還不想出來。'],
      snoopy: ['一座會讓主人迷路的城堡。我的小說終於有一個好結局了。', '我站在城牆上，想像下面有一整支軍隊。其實只有皮蛋在追蝴蝶。'],
      piggy: ['城堡一共有四座塔樓，最高的那座有九十九階。我走了兩次。', '薯餅說牠常常忘記門在哪裡。我畫了一張地圖給牠。'],
      platy: ['城堡好大，我一直跟緊薯餅。牠走好慢，剛好我也不想走快。', '我找了一圈，城堡沒有護城河。我在心裡幫它挖了一條。'],
    },
    duo: [
      ['sloth', 'snoopy', '這是我的城堡，我帶你參觀。咦，門在哪裡？', '沒關係，會迷路的城堡最適合寫成故事。'],
      ['dog', 'egg', '門口的漩渦糖我們一起清掉吧！', '你清。我幫你加油。'],
      ['piggy', 'nyanko', '城堡的地圖我畫好了。', '廚房在哪裡。先標那裡。'],
      ['sloth', 'platy', '我的城堡房間很多，你挑一間睡。', '我挑有浴缸的那間。……薯餅也不知道在哪裡。'],
    ]},
};

/* ---------- 放進旅行的資料表：tier 5 = 蛋蛋島 ---------- */
Object.keys(EGM_EARLY_TRIP).forEach(p => {
  if (TV_PLACES[p]) { console.warn('[eggtrip] 旅行地點已經有了，跳過', p); return; }
  const a = EGM_EARLY_TRIP[p], sv = EGM_EARLY_SV[p];
  TV_PLACES[p] = {name: a.name, short: a.short, country: a.country, city: a.city, stamp: a.stamp, tier: 5, egg: 1, fav: a.fav, sv: Object.keys(sv), dir: `坐船去${a.country}`};
  TV_CARDS[p] = a.cards; TV_LINES[p] = a.lines; TV_DUO[p] = a.duo;
  Object.keys(sv).forEach(k => {
    if (TV_SOUV[k]) { console.warn('[eggtrip] 土產 id 已經有了，跳過', k); return; }
    const s = sv[k];
    TV_SOUV[k] = {name: s.name, unit: s.unit || '一個', from: p, vb: s.vb, w: s.w, svg: s.svg};
    FURN[tvSouvId(k)] = {room: 'tv', name: s.name, gift: 1, souv: 1, vb: s.vb, w: s.w, svg: s.svg};
  });
});
/* Claude B 的七批（js/eggfar.js，第 27～40 站）：一樣放進來，照蛋蛋島地圖的站排在第一批後面（行李的「想去的地方」、旅行相簿、護照都照這個順序）。
   土產照第一批，不寫 collab（沒玩蛋蛋島也拿得到）。 */
window.TV_EGG = window.TV_EGG || {};
if (typeof EGM_TRIP !== 'undefined') Object.keys(EGM_TRIP).sort((a, b) => parseInt(EGM_TRIP[a].city.replace(/\D/g, ''), 10) - parseInt(EGM_TRIP[b].city.replace(/\D/g, ''), 10)).forEach(p => {
  if (TV_PLACES[p]) { console.warn('[eggtrip] 旅行地點已經有了，跳過', p); return; }
  const a = EGM_TRIP[p];
  TV_PLACES[p] = {name: a.name, short: a.short, country: a.country, city: a.city, stamp: a.stamp, tier: 5, egg: 1, fav: a.fav, sv: Object.keys(a.sv), dir: `坐船去${a.country}`};
  TV_CARDS[p] = a.cards; TV_LINES[p] = a.lines; TV_DUO[p] = a.duo;
  window.TV_EGG[p] = {diary: a.diary, memo: a.memo};
  Object.keys(a.sv).forEach(k => {
    if (TV_SOUV[k]) { console.warn('[eggtrip] 土產 id 已經有了，跳過', k); return; }
    const s = a.sv[k];
    TV_SOUV[k] = {name: s.name, unit: s.unit || '一個', from: p, vb: s.vb, w: s.w, svg: s.svg};
    FURN[tvSouvId(k)] = {room: 'tv', name: s.name, gift: 1, souv: 1, vb: s.vb, w: s.w, svg: s.svg};
  });
});
/* 土產回憶（B 的交接 H-03、PDF LINK-04「娃娃對展示物的回憶對話」，2026-12-03 接上）：
   房間裡擺著蛋蛋島帶回來的土產，點一下，同一間醒著的娃娃說一句那趟的回憶（先挑去過那裡的）。土產照樣晃一下。
   B 的七批每件兩句（js/eggfar.js 的 memo）；第一批四個地方的八件補寫在這裡。回家日記（diary）在 js/traveldata.js 的 tvDiaryOf 讀。 */
const EGM_EARLY_MEMO = {
  egmboat: ['蛋蛋碼頭的小帆船。那天的海風好像還在。', '我們坐的那艘船，比這艘大一點點。'],
  egmbottle: ['瓶子裡的信還沒打開。我們說好要一起看。', '這封信是從海上漂來的，跟龍龍的蛋一樣。'],
  egmpaw: ['毛毛村的腳印餅乾。捨不得吃，所以一直放著。', '餅乾上的腳印跟皮蛋的一樣大。'],
  egmhouse: ['屋頂是糖霜做的。不可以偷舔喔。', '毛毛村的房子都長這樣，白白的、甜甜的。'],
  egmchoco: ['這是果樹林樹上長的巧克力。真的是長出來的。', '那天大家都吃太多了，所以留一顆就好。'],
  egmbasket: ['果樹林的小水果籃。裡面的果子都是我們自己摘的。', '看到這個籃子，就想到那片樹林好香。'],
  egmflag: ['薯餅城堡的小旗子。插在這裡，這裡也像城堡了。', '城堡的門找了好久才找到。旗子倒是一下就看到。'],
  egmswirl: ['城堡門口的漩渦糖。看久了會有點暈。', '這顆糖卡過城堡的門。現在乖乖待在這裡。'],
};
Object.keys(EGM_EARLY_SV).forEach(p => { window.TV_EGG[p] = window.TV_EGG[p] || {}; window.TV_EGG[p].memo = Object.assign({}, window.TV_EGG[p].memo, ...Object.keys(EGM_EARLY_SV[p]).filter(k => EGM_EARLY_MEMO[k]).map(k => ({[k]: EGM_EARLY_MEMO[k]}))); });
// 這件土產（k，不含 tvs_）的回憶句；沒有回 null
function egmMemoOf(k){
  const s = TV_SOUV[k], e = s && window.TV_EGG[s.from];
  return e && e.memo && Array.isArray(e.memo[k]) && e.memo[k].length ? e.memo[k] : null;
}
const egmMemoLast = {};
function egmMemoTap(it){
  if (VISIT || !it || it.kind !== 'furn' || !/^tvs_/.test(it.id)) return;
  const k = it.id.replace(/^tvs_/, ''), L = egmMemoOf(k); if (!L) return;
  const awake = items.filter(i => i.kind === 'doll' && DOLL_NAME[i.id] && !(typeof asleep === 'function' && asleep(i.id)));
  if (!awake.length) return;
  const t = typeof tvData === 'function' ? tvData() : null, from = TV_SOUV[k].from;
  const been = awake.filter(i => t && t.cnt && t.cnt[i.id] && t.cnt[i.id][from]);
  const pool = been.length ? been : awake, d = pool[Math.floor(Math.random() * pool.length)];
  const i = L.length > 1 && egmMemoLast[k] !== undefined ? (egmMemoLast[k] + 1) % L.length : Math.floor(Math.random() * L.length);
  egmMemoLast[k] = i;
  say(d, L[i]);
}
// 接在原本的 onFurnTap 後面（js/wardrobe.js 的衣櫃；之後 js/games.js、js/kitchen.js 再接）。回 false：土產照樣晃一下
{
  const prev = typeof onFurnTap === 'function' ? onFurnTap : null;
  onFurnTap = function(it){
    if (prev && prev(it)) return true;
    try { egmMemoTap(it); } catch (e) { console.info('[eggtrip] 土產回憶', e); }
    return false;
  };
}
TV_HOURS[5] = [24, 48];   // 坐船上島，一兩天回來
TV_TIER_NAME[5] = '蛋蛋島';
// 船票：用一次（跟機票一樣算個數）。火腿的小店一開始就賣；第一張是薯餅的更新信附送的（js/mail.js 的 egg1，領的時候在 js/travel.js 的 tvBoatTake）
// 一趟只用一張票：船票和機票不會同時在背包裡（js/travel.js 的 tvPack 放一張就把另一張拿回來）
const EGM_BOAT_PRICE_A = 60;   // 使用者 2026-11-28 決定（跟機票一樣）
TV_GOODS.boat = {slot: 'tool', once: 1, name: '船票', price: EGM_BOAT_PRICE_A, tip: '下一趟坐船去蛋蛋島，一兩天回來', ic: tvIc(
  '<path d="M3 9h26v5a3 3 0 0 0 0 6v5H3v-5a3 3 0 0 0 0-6z" fill="#1b2140" opacity=".2" transform="translate(0 1.5)"/><path d="M3 9h26v5a3 3 0 0 0 0 6v5H3v-5a3 3 0 0 0 0-6z" fill="#fbf6ea"/>'
  + '<path d="M21 9v16" stroke="#d9c29c" stroke-width="1.400" stroke-dasharray="2 1.800"/>'
  + '<path d="M6.500 19h11l-1.800 2.600H8.300z" fill="#ff8fb8"/><rect x="11.300" y="12" width="1" height="7" fill="#a5657f"/><path d="M12.800 12.600l3.600 5.400h-3.600z" fill="#3f9aa5"/>'
  + '<path d="M5.500 23q1.500-1 3 0t3 0 3 0 3 0" fill="none" stroke="#8fc6e6" stroke-width="1.200" stroke-linecap="round"/><rect x="23.500" y="13" width="3" height="8" rx="1" fill="#4a5596"/>')};
