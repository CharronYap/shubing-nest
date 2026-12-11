/* 坐船去薯餅蛋蛋島：第二批四個地方（2026-12-04，接在城堡後面的第 31～50 關）
   使用者 12/04「先做家具」，選了「蛋蛋島下一批聯名」。照 js/eggtrip.js（第一批）的做法：每個地方 3 張明信片、2 件土產、每隻 2 句、兩隻一起的對話。
   一樣是 tier 5、egg: 1，背包裡放船票才會去，一趟 24～48 小時（TV_HOURS[5]，第一批設好了）。
   - 四個地方照蛋蛋島地圖的站：海邊、甜點、天空、花園（BONK520/shubing js/mapart.js、js/story.js、js/levels.js，只讀）。
     小窩自己也有「海邊」（js/traveldata.js 的 beach）和門外的花園，所以地點名字寫成「海邊站」「花園站」這樣，明信片也只畫蛋蛋島那一站才有的東西：
     海邊站：沙灘上會發光的傳送門（第 31 關）、燈塔（第 35 關的盤面）、沙灘慢慢變成糖霜（往下一站的路）。
     甜點站：甜甜圈、巧克力盒（第 40 關的盤面）、棒棒糖（第 38 關）、棉花糖往上堆（往下一站）。不畫蛋糕。
     天空站：卡在雲上的蛋（故事）、氣球和小鳥、彩虹從雲上落到花圃（往下一站）。
     花園站：鬱金香、蝴蝶、掉進花圃的彩虹（故事）、積木排成的矮牆（往下一站的玩具屋）。
   - 地點和土產的 id 用 egm 開頭、不用底線（明信片副本規則的 q 只收小寫英文、數字和 =;.-）。
   - 土產回憶（B 的七批接上的 PDF LINK-04，js/eggtrip.js 的 egmMemoOf）：房間裡點這一批的土產，醒著的娃娃說一句那趟的回憶，每件兩句，寫在 EGM_MID_MEMO。
   - 順序：B 的七批（js/eggfar.js，第 27～40 站）在 js/eggtrip.js 先放進 TV_PLACES。這一批是第 5～8 站，放完以後把蛋蛋島的地方照站重排，
     行李的「想去的地方」、旅行相簿、護照才會是第 1～8 站、再接第 27 站。
   - 畫法照第一批：色紙剪的色塊、沒有描邊、下面墊一塊往下錯開的影子（tvSh）。用到 js/eggtrip.js 的 egmC、egmEggP、egmWaves、egmFlowerP、egmBushP，
     所以這個檔排在 'eggtrip' 後面、'main' 前面。 */

/* ---------- 明信片的小工具 ---------- */
// 傳送門（蛋蛋島第 31 關）：底的中心 (x, y)，一圈淡淡的光、紫色的門框、裡面亮亮的
const egmPortalP = (x, y, k = 1) => `<ellipse cx="${x}" cy="${y - 20 * k}" rx="${22 * k}" ry="${28 * k}" fill="#e6dcff" opacity=".55"/>`
  + tvSh(`<path d="M${x - 15 * k} ${y}V${y - 26 * k}a${15 * k} ${15 * k} 0 0 1 ${30 * k} 0V${y}z"/>`, '#b99bff', 1.400)
  + `<path d="M${x - 10 * k} ${y}V${y - 25 * k}a${10 * k} ${10 * k} 0 0 1 ${20 * k} 0V${y}z" fill="#eaf8ff"/>`
  + [[-18, -40, 2.200], [17, -36, 1.800], [-20, -12, 1.500], [19, -8, 1.600]].map(([u, v, r]) => `<circle cx="${x + u * k}" cy="${y + v * k}" r="${r * k}" fill="#fff"/>`).join('');
// 遮陽傘（地圖 umbrella）：桿子底 (x, y)
const egmUmbP = (x, y, k = 1, c = '#ff8fb8') => `<rect x="${x - 1.500 * k}" y="${y - 50 * k}" width="${3 * k}" height="${50 * k}" fill="#a5657f"/>`
  + tvSh(`<path d="M${x - 32 * k} ${y - 46 * k}Q${x} ${y - 76 * k} ${x + 32 * k} ${y - 46 * k}z"/>`, c, 1.600) + `<path d="M${x - 10 * k} ${y - 46 * k}Q${x} ${y - 74 * k} ${x + 10 * k} ${y - 46 * k}z" fill="#fff"/>`;
// 沙灘球（地圖 ball）：中心 (x, y)
const egmBallP = (x, y, r) => tvSh(`<circle cx="${x}" cy="${y}" r="${r}"/>`, '#fff', 1.400)
  + `<path d="M${x} ${y - r}A${r} ${r} 0 0 1 ${x + r} ${y}H${x}z" fill="#ff6b8a"/><path d="M${x} ${y + r}A${r} ${r} 0 0 1 ${x - r} ${y}H${x}z" fill="#5bb8ff"/><path d="M${x - r} ${y}A${r} ${r} 0 0 1 ${x} ${y - r}V${y}z" fill="#ffd45c"/>`;
// 燈塔（第 35 關的盤面）：底的中心 (x, y)
function egmLightP(x, y, k = 1){
  const w0 = 14 * k, w1 = 9 * k, h = 70 * k, L = t => x - (w0 + (w1 - w0) * t), R = t => x + (w0 + (w1 - w0) * t);
  const band = (a, b) => `<path d="M${L(a)} ${y - h * a}H${R(a)}L${R(b)} ${y - h * b}H${L(b)}z" fill="#ff6b8a"/>`;
  return `<ellipse cx="${x}" cy="${y - h - 8 * k}" rx="${40 * k}" ry="${18 * k}" fill="#fff4c8" opacity=".55"/>`
    + tvSh(`<path d="M${L(0)} ${y}H${R(0)}L${R(1)} ${y - h}H${L(1)}z"/>`, '#fff', 1.600) + band(.18, .36) + band(.56, .74)
    + tvSh(`<rect x="${x - 12 * k}" y="${y - h - 3 * k}" width="${24 * k}" height="${4 * k}" rx="${1.600 * k}"/>`, '#ff8fb8', 1)
    + tvSh(`<rect x="${x - 8 * k}" y="${y - h - 15 * k}" width="${16 * k}" height="${12 * k}" rx="${2 * k}"/>`, '#ffe27a', 1)
    + tvSh(`<path d="M${x - 11 * k} ${y - h - 14 * k}L${x} ${y - h - 25 * k}L${x + 11 * k} ${y - h - 14 * k}z"/>`, '#ff6b8a', 1.200)
    + `<path d="M${x - 5 * k} ${y}V${y - 9 * k}a${5 * k} ${5 * k} 0 0 1 ${10 * k} 0V${y}z" fill="#b99bff"/>`;
}
// 甜甜圈（地圖 donut）：中心 (x, y)、半徑 r；c 是上面那層糖霜
const egmDonutP = (x, y, r, c = '#ff9fc6') => tvSh(`<circle cx="${x}" cy="${y}" r="${r}"/>`, '#e3a160', 1.600)
  + `<circle cx="${x}" cy="${y - r * .08}" r="${r * .86}" fill="${c}"/><circle cx="${x}" cy="${y}" r="${r * .32}" fill="#e3a160"/><circle cx="${x}" cy="${y}" r="${r * .24}" fill="#fff3f7"/>`
  + [[-.55, -.3, 20, '#fff'], [.42, -.5, -30, '#ffd45c'], [.55, .25, 60, '#5bb8ff'], [-.45, .45, 10, '#fff'], [0, -.66, 80, '#7fd6a6'], [-.1, .66, -40, '#ffd45c']].map(([u, v, a, f]) => `<rect x="${x + u * r - 2.400}" y="${y + v * r - .8}" width="4.800" height="1.600" rx=".8" fill="${f}" transform="rotate(${a} ${x + u * r} ${y + v * r})"/>`).join('');
// 餅乾（地圖 cookie）：中心 (x, y)
const egmCookieP = (x, y, k = 1) => `<ellipse cx="${x}" cy="${y + 2 * k}" rx="${17 * k}" ry="${9 * k}" fill="#d99a55"/>` + tvSh(`<ellipse cx="${x}" cy="${y}" rx="${17 * k}" ry="${9 * k}"/>`, '#efb96f', 1)
  + [[-8, -1], [5, 3], [6, -4], [-2, -3], [-10, 3]].map(([u, v]) => `<circle cx="${x + u * k}" cy="${y + v * k}" r="${2 * k}" fill="#7a4a2b"/>`).join('');
// 棒棒糖（第 38 關的盤面）：棍子底 (x, y)
const egmLollyP = (x, y, k = 1, c = '#ff6b8a') => `<rect x="${x - 1.400 * k}" y="${y - 34 * k}" width="${2.800 * k}" height="${34 * k}" fill="#fff"/>` + tvSh(`<circle cx="${x}" cy="${y - 42 * k}" r="${11 * k}"/>`, '#fff6fa', 1.200)
  + `<path d="M${x} ${y - 42 * k}m${-2 * k} 0a${2 * k} ${2 * k} 0 1 1 ${4 * k} 0a${5 * k} ${5 * k} 0 1 1 ${-10 * k} 0a${8 * k} ${8 * k} 0 1 1 ${16 * k} 0" fill="none" stroke="${c}" stroke-width="${2.400 * k}" stroke-linecap="round"/>`;
// 一把彩色糖粒
const egmSprinkles = pts => pts.map(([x, y, a], i) => `<rect x="${x - 3}" y="${y - 1}" width="6" height="2.200" rx="1.100" fill="${['#ff8fb8', '#5bb8ff', '#ffd45c', '#7fd6a6', '#fff'][i % 5]}" transform="rotate(${a} ${x} ${y})"/>`).join('');
// 巧克力（圓的，上面一道白色淋醬）
const egmChocoP = (x, y, r = 5) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${egmC.choco}"/><path d="M${x - r * .5} ${y - r * .3}q${r * .5} ${-r * .45} ${r} 0" fill="none" stroke="#fff6ea" stroke-width="${r * .26}" stroke-linecap="round"/>`;
// 氣球（地圖 balloon）：氣球的中心 (x, y)，繩子往下 len
const egmBalloonP = (x, y, c, k = 1, len = 26) => `<path d="M${x} ${y + 12 * k}q${-4 * k} ${len * .4} ${2 * k} ${len}" fill="none" stroke="#c49ab0" stroke-width="1.300" stroke-linecap="round"/>`
  + tvSh(`<ellipse cx="${x}" cy="${y}" rx="${10 * k}" ry="${12.500 * k}"/>`, c, 1.200) + `<ellipse cx="${x - 3.400 * k}" cy="${y - 4.400 * k}" rx="${2.400 * k}" ry="${4 * k}" fill="#fff" opacity=".6"/><path d="M${x - 2.400 * k} ${y + 12.500 * k}h${4.800 * k}l${-2.400 * k} ${2.400 * k}z" fill="${c}"/>`;
// 小鳥（地圖 bird）
const egmBirdP = (x, y, k = 1) => `<path d="M${x - 10 * k} ${y}q${5 * k} ${-6 * k} ${10 * k} 0q${5 * k} ${-6 * k} ${10 * k} 0" fill="none" stroke="#8a6a9a" stroke-width="${2.200 * k}" stroke-linecap="round"/>`;
// 彩虹（第 50 關的盤面）：中心 (cx, cy)、外半徑 R（半圓，往上拱）
const egmRainbowP = (cx, cy, R, w = 7, ry = 1) => ['#ff9fb8', '#ffc98a', '#fff09a', '#a8e6b4', '#9fd2ff', '#c8b0ff'].map((c, i) => { const r = R - i * w - w / 2;
  return `<path d="M${cx - r} ${cy}A${r} ${r * ry} 0 0 1 ${cx + r} ${cy}" fill="none" stroke="${c}" stroke-width="${w}"/>`; }).join('');
// 鬱金香（地圖 tulip）：莖的底 (x, y)
const egmTulipP = (x, y, c, k = 1) => `<rect x="${x - 1.300 * k}" y="${y - 20 * k}" width="${2.600 * k}" height="${20 * k}" fill="#5fb37a"/><ellipse cx="${x - 5 * k}" cy="${y - 8 * k}" rx="${6 * k}" ry="${2.500 * k}" fill="#6cc48a" transform="rotate(30 ${x - 5 * k} ${y - 8 * k})"/>`
  + tvSh(`<path d="M${x - 8 * k} ${y - 31 * k}Q${x - 9 * k} ${y - 18 * k} ${x} ${y - 18 * k}Q${x + 9 * k} ${y - 18 * k} ${x + 8 * k} ${y - 31 * k}L${x + 4 * k} ${y - 26 * k}L${x} ${y - 32 * k}L${x - 4 * k} ${y - 26 * k}z"/>`, c, 1);
// 蝴蝶（地圖 butterfly）：身體的中心 (x, y)
const egmFlyP = (x, y, c, k = 1) => `<ellipse cx="${x - 6 * k}" cy="${y - 3.500 * k}" rx="${6 * k}" ry="${7.500 * k}" fill="${c}"/><ellipse cx="${x + 6 * k}" cy="${y - 3.500 * k}" rx="${6 * k}" ry="${7.500 * k}" fill="${c}"/>`
  + `<ellipse cx="${x - 4.400 * k}" cy="${y + 5 * k}" rx="${4.400 * k}" ry="${4.400 * k}" fill="${c}" opacity=".8"/><ellipse cx="${x + 4.400 * k}" cy="${y + 5 * k}" rx="${4.400 * k}" ry="${4.400 * k}" fill="${c}" opacity=".8"/><rect x="${x - 1.300 * k}" y="${y - 7 * k}" width="${2.600 * k}" height="${14 * k}" rx="${1.300 * k}" fill="#6b2d4a"/>`;
// 積木（往下一站玩具屋的矮牆）：左上角 (x, y)、邊長 s
const egmBlockP = (x, y, s, c, ch = '') => tvSh(`<rect x="${x}" y="${y}" width="${s}" height="${s}" rx="${s * .12}"/>`, c, 1.400)
  + `<rect x="${x + s * .18}" y="${y + s * .18}" width="${s * .64}" height="${s * .64}" rx="${s * .1}" fill="#fff" opacity=".45"/>` + (ch === 'dot' ? `<circle cx="${x + s / 2}" cy="${y + s / 2}" r="${s * .16}" fill="${c}"/>` : '');
// 天上的雲地板（天空站：走在棉花糖雲上）
const egmCloudFloor = (y, c = '#fff') => tvSh(`<path d="M-10 ${y}c20-16 44-16 58-4 12-14 40-16 56-2 14-14 42-14 56 0 14-12 40-14 56 0 12-10 34-12 50 2 14-12 40-12 56 0V210H-10z"/>`, c, 2);

/* ---------- 土產（每一間都能擺） ---------- */
const EGM_MID_SV = {
  egmbeach: {
    egmportal: {name: '傳送門鑰匙圈', unit: '一個', vb: [30, 46], w: 7, svg: () => '<circle cx="15" cy="7" r="5" fill="none" stroke="#c9b8a8" stroke-width="2"/><rect x="13.800" y="11" width="2.400" height="5" fill="#c9b8a8"/>'
      + tvSh('<path d="M4 43V27a11 11 0 0 1 22 0v16z"/>', '#b99bff', 1) + '<path d="M8 43V27.500a7 7 0 0 1 14 0V43z" fill="#eaf8ff"/>'
      + '<ellipse cx="15" cy="36" rx="3.600" ry="4.600" fill="#fff6e4"/><circle cx="14" cy="34.400" r="1.100" fill="#7fd6a6"/><circle cx="16.400" cy="37.400" r=".9" fill="#8fc9ff"/>'
      + '<circle cx="3" cy="22" r="1.400" fill="#fff"/><circle cx="27" cy="24" r="1.200" fill="#fff"/>'},
    egmball: {name: '沙灘球', unit: '一顆', vb: [34, 34], w: 8, svg: () => '<ellipse cx="17" cy="31" rx="12" ry="2.400" fill="#1b2140" opacity=".14"/>' + egmBallP(17, 16, 13)
      + '<circle cx="11" cy="10" r="2.600" fill="#fff" opacity=".7"/>'},
  },
  egmsweet: {
    egmsprinkle: {name: '彩色糖粒罐', unit: '一罐', vb: [30, 42], w: 7, svg: () => tvSh('<rect x="5" y="12" width="20" height="28" rx="5"/>', '#e6f6ff', 1.200)
      + egmSprinkles([[10, 22, 20], [17, 19, -30], [21, 26, 60], [12, 30, 10], [18, 34, 80], [10, 36, -40], [20, 31, 30], [14, 25, -70]])
      + tvSh('<rect x="3" y="6" width="24" height="7" rx="3"/>', '#ff8fb8', 1) + '<rect x="10" y="2" width="10" height="5" rx="2.400" fill="#ffd45c"/><path d="M8 17v14" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".8"/>'},
    egmcookie: {name: '巧克力豆餅乾', unit: '一包', vb: [40, 34], w: 9, svg: () => egmCookieP(20, 24, .95) + egmCookieP(20, 15, .85)
      + '<path d="M4 28q16 6 32 0" fill="none" stroke="#ff8fb8" stroke-width="2.400" stroke-linecap="round"/>'},
  },
  egmsky: {
    egmstar: {name: '星星糖', unit: '一包', vb: [36, 38], w: 8, svg: () => tvSh('<path d="M7 12h22l-2 24H9z"/>', '#fff4e6', 1.200) + '<path d="M7 12h22" stroke="#ffb3d4" stroke-width="3"/>'
      + [[18, 8, 7, '#ffd45c'], [10, 6, 5, '#ff9fc6'], [27, 7, 5, '#8fc9ff'], [18, 26, 5.500, '#ffd45c']].map(([x, y, r, c]) => tvSh(`<path d="${egmEarlyStar(x, y, r)}"/>`, c, .8)).join('')},
    egmrocket: {name: '紙火箭', unit: '一支', vb: [30, 46], w: 7, svg: () => tvSh('<path d="M7 34l-4 9 9-4z"/>', '#8fc9ff', .8) + tvSh('<path d="M23 34l4 9-9-4z"/>', '#8fc9ff', .8)
      + tvSh('<path d="M15 2c7 6 9 16 8 34H7C6 18 8 8 15 2z"/>', '#fff', 1.200) + '<path d="M15 2c4 3 6 7 7 11H8c1-4 3-8 7-11z" fill="#ff8fb8"/>'
      + '<circle cx="15" cy="21" r="4" fill="#bfe6ff"/><circle cx="15" cy="21" r="2" fill="#fff" opacity=".6"/><path d="M11 36h8l-1 5h-6z" fill="#ffb36b"/><path d="M9 28h12" stroke="#e6e0f0" stroke-width="1.400"/>'},
  },
  egmgarden: {
    egmbulb: {name: '鬱金香球根', unit: '一袋', vb: [36, 40], w: 8, svg: () => tvSh('<path d="M6 14h24l-2 24H8z"/>', '#e9d3b4', 1.200) + '<path d="M6 14l3-5h18l3 5" fill="#d9bf98"/>'
      + '<rect x="10" y="21" width="16" height="12" rx="2" fill="#fff"/><rect x="17.300" y="26" width="1.400" height="5" fill="#5fb37a"/><path d="M14.600 23q0 4 3.400 4t3.400-4l-1.700 1.500-1.700-2.300-1.700 2.300z" fill="#ff6b8a"/>'
      + tvSh('<path d="M14 9c-4 0-6-3-5-6 3 0 5 2 5 6z"/>', '#c98f56', .6) + tvSh('<path d="M22 9c-4-1-5-4-3-7 3 1 4 3 3 7z"/>', '#b98257', .6) + '<rect x="17.300" y="1" width="1.400" height="8" fill="#6cc48a"/>'},
    egmkite: {name: '蝴蝶風箏', unit: '一隻', vb: [40, 46], w: 9, svg: () => '<path d="M20 26q-6 6 0 10t0 9" fill="none" stroke="#c49ab0" stroke-width="1.400" stroke-linecap="round"/>'
      + '<path d="M17 34l3-2 3 2-3 2zM17 42l3-2 3 2-3 2z" fill="#ffd45c"/>'
      + tvSh('<path d="M20 14C12 2 2 4 3 13c1 7 9 9 17 5z"/>', '#ff9fc6', 1) + tvSh('<path d="M20 14C28 2 38 4 37 13c-1 7-9 9-17 5z"/>', '#ff9fc6', 1)
      + tvSh('<path d="M20 17c-7 1-12 5-10 10 3 4 8 0 10-6z"/>', '#b99bff', 1) + tvSh('<path d="M20 17c7 1 12 5 10 10-3 4-8 0-10-6z"/>', '#b99bff', 1)
      + '<rect x="18.600" y="8" width="2.800" height="20" rx="1.400" fill="#6b2d4a"/><circle cx="10" cy="11" r="2.400" fill="#fff" opacity=".7"/><circle cx="30" cy="11" r="2.400" fill="#fff" opacity=".7"/>'},
  },
};

/* ---------- 四個地方 ---------- */
// at：娃娃貼在哪裡 [x%, y%（腳底）, 寬%]
const EGM_MID_TRIP = {
  egmbeach: {name: '海邊站', short: '海邊站', country: '蛋蛋島', city: '第 5 站', fav: ['dino', 'moodeng'],
    stamp: '<path d="M6 21V12a6 6 0 0 1 12 0v9z" fill="none" stroke="currentColor" stroke-width="1.600"/><path d="M9.500 21v-8a2.500 2.500 0 0 1 5 0v8" fill="currentColor"/><circle cx="4" cy="6" r="1.300" fill="currentColor"/><circle cx="20" cy="5" r="1.100" fill="currentColor"/><path d="M2 22.500h20" stroke="currentColor" stroke-width="1.400" stroke-linecap="round"/>',
    cards: [
      {name: '沙灘上發光的門', at: [30, 95, 22], svg: () => `<rect width="300" height="200" fill="${egmC.sand}"/><rect width="300" height="70" fill="${egmC.sky}"/>
        ${tvCloud(24, 26, .7)}${tvCloud(210, 16, .6)}
        ${tvSh('<rect y="62" width="300" height="34"/>', egmC.sea, 1.400)}${egmWaves([[30, 76], [130, 82], [230, 74]])}
        ${tvSh('<path d="M0 92c80-8 180 4 300-4v112H0z"/>', egmC.sand, 2)}
        ${egmPortalP(160, 168, 1.300)}${egmPortalP(246, 160, 1.100)}
        ${egmEggP(246, 116, 1.100)}<path d="M240 100v-8M252 100v-8M246 96v-10" stroke="#fff" stroke-width="2" stroke-linecap="round"/>
        ${tvSh('<path d="M184 186a10 11 0 0 1 20 0z"/>', '#ffc6d8', 1)}${tvSh(`<path d="${egmEarlyStar(278, 188, 8, 3.600)}"/>`, '#ff9e7a', 1)}${tvSh('<path d="M8 180a8 9 0 0 1 16 0z"/>', '#ffc6d8', 1)}`},
      {name: '燈塔下的沙灘', at: [46, 94, 22], svg: () => `<rect width="300" height="200" fill="${egmC.sand}"/><rect width="300" height="96" fill="${egmC.sky2}"/><rect width="300" height="36" fill="${egmC.sky}"/>
        ${tvCloud(70, 30, .7)}
        ${tvSh('<rect y="84" width="300" height="40"/>', egmC.sea, 1.400)}${egmWaves([[20, 100], [110, 108], [180, 96]])}
        ${tvSh('<path d="M216 118c10-20 60-24 84-14v30H210z"/>', '#cfc2b4', 1.600)}${egmLightP(258, 112, 1)}
        ${tvSh('<path d="M0 120c90-6 200-2 300 4v76H0z"/>', egmC.sand, 2)}
        ${egmUmbP(44, 176, 1, '#8fc9ff')}${egmBallP(216, 180, 11)}
        ${tvSh(`<path d="${egmEarlyStar(254, 188, 9, 4)}"/>`, '#ff9e7a', 1.200)}${tvSh('<path d="M276 192a9 10 0 0 1 18 0z"/>', '#ffc6d8', 1)}${egmEggP(18, 184, .8)}`},
      {name: '沙灘慢慢變成糖霜', at: [36, 95, 22], svg: () => `<rect width="300" height="200" fill="${egmC.sand}"/><rect width="300" height="84" fill="${egmC.sky}"/>
        ${tvCloud(40, 22, .6)}${tvCloud(180, 30, .7)}
        ${tvSh('<path d="M0 84c100-6 200-6 300 0v116H0z"/>', egmC.sand, 2)}
        ${tvSh('<path d="M150 200c10-40 40-90 150-118V200z"/>', '#ffd3e3', 1.600)}
        <path d="M168 200c14-34 44-76 132-100" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".8"/>
        ${egmSprinkles([[200, 170, 20], [226, 150, -30], [256, 128, 60], [240, 182, 10], [276, 160, 80], [270, 194, -40], [214, 192, 30], [288, 116, -70]])}
        ${tvSh('<path d="M196 84h104v14c-6 0-6 10-12 10s-6-10-12-10-6 16-13 16-6-16-12-16-6 8-12 8-6-8-12-8-6 12-12 12-6-12-13-12z"/>', '#fff8ee', 1)}
        ${abPalm(40, 150, 1.300, egmC.leaf)}${egmUmbP(110, 168, .8, '#ffb36b')}${tvSh('<path d="M70 188a9 10 0 0 1 18 0z"/>', '#ffc6d8', 1)}`},
    ],
    lines: {
      sloth: ['沙灘上的門在發光耶。我走進去，然後就從另一個門走出來了，腳上都是沙。', '燈塔晚上會亮喔。我想等它亮，可是我先睡著了。'],
      egg: ['門一直在發光，好亮，害我睡不著。', '沙灘很軟。躺下去就不想起來。'],
      dog: ['汪！我跳進發光的門，結果從對面的門掉出來！再一次再一次！', '沙灘球被我追到海裡了！我游過去把它頂回來！'],
      moodeng: ['我跳進傳送門，出來的時候也是用跳的。落地很漂亮。', '燈塔很高，我跳了三次都沒有跳到窗戶。下次再試。'],
      nyanko: ['本大爺不走傳送門。萬一掉出來的地方沒有點心怎麼辦？', '遮陽傘下面最涼。本大爺先坐，誰都不准搶。'],
      dino: ['我從這個門掉下去，就從那個門掉出來。我的蛋以前也是這樣跑掉的吧。', '我躲在燈塔後面，燈一轉過來，影子就把我出賣了。'],
      snoopy: ['一座燈塔，兩扇會發光的門。這一章我要寫成推理小說。', '我在燈塔下面寫字。海浪每來一次，我就多想到一句。'],
      piggy: ['傳送門一共有兩扇。從左邊進去，會從右邊出來，我試了四次都一樣。', '燈塔的樓梯我算過，一共五十二階。'],
      platy: ['我在燈塔下面撿到一個瓶子，裡面有一張紙。字被水泡糊了，我還是收起來了。', '發光的門我不敢進去。等大家都進去了，我才閉著眼睛跟上。'],
    },
    duo: [
      ['dog', 'dino', '我們一起跳進發光的門！', '好！出來的時候要接住我喔。'],
      ['sloth', 'egg', '燈塔要亮了，我們等一下。', '嗯。我閉著眼睛等。'],
      ['piggy', 'nyanko', '往前走，沙灘會慢慢變成糖霜。', '那本大爺走快一點。'],
      ['snoopy', 'platy', '瓶子裡的紙，一定是一封很重要的信。', '字都糊了。史努比說，那我們來把後面寫完。'],
    ]},
  egmsweet: {name: '甜點站', short: '甜點站', country: '蛋蛋島', city: '第 6 站', fav: ['nyanko', 'dog'],
    stamp: '<circle cx="12" cy="12" r="8.500" fill="none" stroke="currentColor" stroke-width="1.600"/><circle cx="12" cy="12" r="2.800" fill="none" stroke="currentColor" stroke-width="1.400"/><path d="M7.400 8.600l1.600-.8M15.600 7.400l1 1.400M16.600 15l-1.600.8M8 15.600l1.200 1" stroke="currentColor" stroke-width="1.300" stroke-linecap="round"/>',
    cards: [
      {name: '甜甜圈小山', at: [70, 95, 22], svg: () => `<rect width="300" height="200" fill="#ffdbe8"/><rect width="300" height="96" fill="#fff0f5"/>
        ${tvSh('<path d="M0 98c50-20 100-22 150-6 50-18 110-16 150 0v108H0z"/>', '#ffc4da', 2)}
        ${egmDonutP(64, 116, 30, '#c4a3ff')}${egmDonutP(132, 106, 24, '#8fd6ff')}${egmDonutP(246, 112, 28)}
        ${tvSh('<path d="M0 132c100-8 200-8 300 0v68H0z"/>', '#ffd3e3', 2)}
        ${egmDonutP(40, 176, 16, '#fff')}${egmCookieP(130, 182, .9)}
        ${egmSprinkles([[90, 150, 20], [170, 160, -30], [196, 146, 60], [110, 194, 10], [280, 186, 80], [20, 146, -40], [262, 150, 30]])}`},
      {name: '巧克力盒', at: [26, 95, 22], svg: () => `<rect width="300" height="200" fill="#ffdbe8"/><rect width="300" height="110" fill="#fff0f5"/>
        ${tvSh('<path d="M120 30h160v34H120z"/>', '#ffc2dc', 1.600)}${tvSh('<rect x="194" y="30" width="12" height="34"/>', '#ffd45c', .8)}
        ${tvSh('<path d="M112 66h176v100H112z"/>', '#ff9cc8', 2)}<rect x="122" y="76" width="156" height="80" rx="4" fill="#fff3e6"/>
        <path d="M174 76v80M226 76v80M122 116h156" stroke="#f0c8b8" stroke-width="3"/>
        ${egmChocoP(148, 96, 12)}${egmChocoP(252, 96, 12)}${egmChocoP(148, 136, 12)}${egmChocoP(200, 136, 12)}${egmEggP(200, 98, 1.300)}
        <path d="M241 128h22v16h-22z" fill="#9a6a50"/><path d="M246 136h12" stroke="#ffc2dc" stroke-width="2" stroke-linecap="round"/>
        ${tvSh('<path d="M0 164c100-6 200-6 300 0v36H0z"/>', '#ffd3e3', -1.400)}
        ${egmSprinkles([[30, 180, 20], [80, 190, -30], [150, 186, 60], [230, 192, 10], [276, 180, 80], [60, 172, -40]])}`},
      {name: '棒棒糖小路', at: [50, 95, 22], svg: () => `<rect width="300" height="200" fill="#ffdbe8"/><rect width="300" height="100" fill="#efe9ff"/><rect width="300" height="44" fill="#e6e4ff"/>
        ${[[30, 70, 18], [70, 56, 22], [118, 44, 20], [170, 38, 24], [220, 46, 20], [266, 60, 22]].map(([x, y, r]) => tvSh(`<circle cx="${x}" cy="${y}" r="${r}"/>`, '#fff8fb', 1.400)).join('')}
        ${tvSh('<path d="M0 100c100-10 200-10 300 0v100H0z"/>', '#ffc4da', 2)}
        ${tvSh('<path d="M118 200l18-100h28l18 100z"/>', '#fff3e6', 1)}
        ${egmLollyP(108, 150, .8, '#5bb8ff')}${egmLollyP(196, 150, .8, '#ffb02e')}${egmLollyP(80, 186, 1.100)}${egmLollyP(228, 186, 1.100, '#b99bff')}
        ${egmSprinkles([[30, 160, 20], [270, 170, -30], [50, 120, 60], [252, 124, 10]])}`},
    ],
    lines: {
      sloth: ['欸，地上踩起來黏黏的，原來是糖霜。我的腳變甜了。', '甜甜圈好大，我坐在中間的洞裡面剛剛好。'],
      egg: ['到處都是甜的，好膩，再吃一口就好。', '我躺在甜甜圈上。滾下去也不想起來。'],
      dog: ['汪！整個地上都是糖霜！我舔了一口，又舔了一口！', '巧克力盒裡面有一顆蛋！我聞出來的！'],
      moodeng: ['我在餅乾上面跳，餅乾碎了一點點。……一整片啦。', '彩色糖粒黏在我身上，我變成彩色的了。'],
      nyanko: ['巧克力盒一共六格，本大爺每一格都檢查過了。都很好吃。', '棒棒糖本大爺不咬。慢慢舔，比較有品味。'],
      dino: ['我躲進巧克力盒的格子裡，大家以為我是一顆巧克力。', '甜甜圈的洞剛好可以讓我鑽過去。我鑽過來又鑽過去。'],
      snoopy: ['一個整片都是甜點的地方。我得寫得很小心，不然讀者會餓。', '我坐在巧克力盒的蓋子上，假裝自己是盒子上的緞帶。'],
      piggy: ['棒棒糖小路一共有十八支棒棒糖，每一支顏色都不一樣。', '我照著餅乾排的路走，走到盡頭就是往天上堆的棉花糖。'],
      platy: ['地上的糖霜黏黏的，我的腳掌黏了好多。回去要洗很久。', '我把一顆糖放進口袋要給你。走到一半，它化掉了。對不起。'],
    },
    duo: [
      ['nyanko', 'dog', '這一格的巧克力最好吃。', '我也要我也要！給我一口！'],
      ['dino', 'moodeng', '我躲在甜甜圈的洞裡。', '那我坐在上面，你就不會被發現。'],
      ['egg', 'sloth', '甜點好多，吃都吃不完。', '那我們帶一點回家，然後明天再吃。'],
      ['platy', 'egg', '我的腳黏在糖霜上，拔不起來了。', '那就不要拔。在這裡躺一下。'],
    ]},
  egmsky: {name: '天空站', short: '天空站', country: '蛋蛋島', city: '第 7 站', fav: ['snoopy', 'sloth'],
    stamp: '<ellipse cx="12" cy="9" rx="5.500" ry="6.800" fill="none" stroke="currentColor" stroke-width="1.600"/><path d="M12 15.800q-2 3 1 6.200" fill="none" stroke="currentColor" stroke-width="1.300" stroke-linecap="round"/><path d="M2 20q2-2.600 4 0q2-2.600 4 0M15 21q1.600-2 3.200 0q1.600-2 3.200 0" fill="none" stroke="currentColor" stroke-width="1.300" stroke-linecap="round"/>',
    cards: [
      {name: '卡在雲上的蛋', at: [34, 92, 22], svg: () => `<rect width="300" height="200" fill="#d6ebff"/><rect width="300" height="90" fill="#e6e4ff"/><rect width="300" height="40" fill="#f2e6ff"/>
        ${tvCloud(196, 60, 1.700)}${egmEggP(240, 52, 1.300)}${tvCloud(40, 40, .8)}
        ${egmBirdP(150, 40, .9)}${egmBirdP(176, 28, .7)}
        ${egmCloudFloor(160)}${egmCloudFloor(178, '#f6f8ff')}`},
      {name: '一串氣球', at: [66, 94, 22], svg: () => `<rect width="300" height="200" fill="#d6ebff"/><rect width="300" height="100" fill="#e6f2ff"/>
        ${tvCloud(210, 30, .7)}
        ${egmBalloonP(50, 70, '#ff9fc6', 1.300, 60)}${egmBalloonP(80, 56, '#ffd45c', 1.200, 74)}${egmBalloonP(108, 74, '#8fc9ff', 1.300, 56)}${egmBalloonP(70, 96, '#b99bff', 1.100, 36)}
        ${egmBirdP(160, 60)}${egmBirdP(190, 76, .8)}${egmBirdP(250, 60, .9)}
        ${egmCloudFloor(172)}`},
      {name: '彩虹落到花圃', at: [50, 95, 22], svg: () => `<rect width="300" height="200" fill="#dcf3d0"/><rect width="300" height="110" fill="#d6ebff"/>
        ${egmRainbowP(150, 140, 120, 9, .8)}
        ${tvCloud(10, 56, 1.300)}
        ${tvSh('<path d="M0 132c100-12 200-12 300 0v68H0z"/>', '#cdeeb4', 2)}
        ${egmFlowerP(240, 152, '#ff8fb8', .9)}${egmFlowerP(262, 160, '#ffd45c', .8)}${egmFlowerP(284, 150, '#fff', .8)}${egmTulipP(222, 170, '#b99bff', .9)}
        ${egmFlowerP(30, 190, '#fff', .8)}${egmTulipP(268, 196, '#ff6b8a', .9)}${egmBushP(120, 150, .6)}`},
    ],
    lines: {
      sloth: ['我們走在棉花糖雲上面，一直往上走。雲好軟，我走一走就想躺下來。', '有一顆蛋卡在雲上面，我把它抱下來了。它好像在睡覺。'],
      egg: ['雲很軟。躺上去就不想走了。', '飛這麼高好累，往下看更累。'],
      dog: ['汪！我追著小鳥跑，跑到雲的邊邊才停下來！', '氣球飄走了！我跳起來咬住繩子，它把我拉高了一點點！'],
      moodeng: ['雲上面很適合跳。跳下去會陷進去，再彈起來。', '我抓著一串氣球，結果氣球飛不起來。是氣球太小了。'],
      nyanko: ['雲吃起來像棉花糖。本大爺確認過了，可以吃。', '小鳥飛過去，本大爺只是看著。沒有要抓。真的沒有。'],
      dino: ['我找到一顆卡在雲上的蛋，跟我的一樣有點點。', '我躲在雲裡面，只露出尾巴。小鳥以為我是一條綠色的雲。'],
      snoopy: ['終於來到天上了。我是一個王牌飛行員，只是今天沒開飛機。', '我坐在雲的邊邊寫字。風一吹，稿紙就飛走一張。'],
      piggy: ['從雲上往下看，可以看到我們走過的每一站。我一站一站數了一次。', '彩虹的另一頭落在花圃。我記下方向了，下一站就是那裡。'],
      platy: ['走在雲上，腳底軟軟的，有點像水。我差點想潛下去。', '好高。我一直抓著龍龍的尾巴，牠說我抓太緊了。'],
    },
    duo: [
      ['snoopy', 'sloth', '我們在雲上，就像在開飛機。', '嗯，那我坐後面，然後睡一下。'],
      ['dog', 'moodeng', '我們比賽誰跳得比較高！', '雲比較軟，我會贏。'],
      ['dino', 'piggy', '這顆卡在雲上的蛋要帶回去嗎？', '要。我記好是哪一朵雲了。'],
      ['moodeng', 'platy', '雲好軟！我在上面跳得比在地上還高！', '你每跳一下，我就陷下去一點。我一直抓著雲。'],
    ]},
  egmgarden: {name: '花園站', short: '花園站', country: '蛋蛋島', city: '第 8 站', fav: ['piggy', 'egg'],
    stamp: '<path d="M12 21v-8" stroke="currentColor" stroke-width="1.600" stroke-linecap="round"/><path d="M6.500 4.500Q6 12 12 12q6 0 5.500-7.500L15 7.500 12 3.500 9 7.500z" fill="currentColor"/><path d="M12 18c-3 0-5-2-5.500-4.500 3 0 5 2 5.500 4.500zM12 17c3 0 5-2 5.500-4.500-3 0-5 2-5.500 4.500z" fill="currentColor"/><path d="M4 22h16" stroke="currentColor" stroke-width="1.400" stroke-linecap="round"/>',
    cards: [
      {name: '鬱金香花圃', at: [50, 95, 22], svg: () => `<rect width="300" height="200" fill="#dcf3d0"/><rect width="300" height="96" fill="#ece4ff"/>${tvCloud(40, 24, .6)}
        ${tvSh('<path d="M0 96c100-10 200-10 300 0v104H0z"/>', '#cdeeb4', 2)}
        ${[0, 1, 2].map(r => Array.from({length: 9}, (_, i) => egmTulipP(18 + i * 33 + (r % 2) * 16, 116 + r * 22, ['#ff6b8a', '#ffb02e', '#b99bff', '#ff8fb8'][(i + r) % 4], .7 + r * .1)).join('')).join('')}
        ${tvSh('<path d="M0 172c100-6 200-6 300 0v28H0z"/>', '#a8d98a', -1.400)}
        ${egmFlyP(90, 74, '#ffb3d4', .9)}${egmFlyP(226, 66, '#b9a3ff', .8)}${egmFlyP(270, 150, '#ffd45c', .7)}`},
      {name: '彩虹掉下來的地方', at: [70, 95, 22], svg: () => `<rect width="300" height="200" fill="#dcf3d0"/><rect width="300" height="84" fill="#d6ebff"/>
        ${tvSh('<path d="M0 84c100-8 200-8 300 0v116H0z"/>', '#cdeeb4', 2)}
        ${egmRainbowP(110, 178, 96, 9, .55)}
        ${egmFlowerP(16, 180, '#fff', .9)}${egmTulipP(40, 186, '#ff6b8a', .9)}${egmFlowerP(196, 184, '#ffd45c', .9)}${egmTulipP(178, 190, '#b99bff', .9)}
        ${egmBushP(270, 120, .8)}${egmFlyP(120, 90, '#ffb3d4', .8)}${egmEggP(110, 160, .9)}
        ${tvSh('<path d="M0 186c100-4 200-4 300 0v14H0z"/>', '#a8d98a', -1)}`},
      {name: '積木排成的矮牆', at: [30, 95, 22], svg: () => `<rect width="300" height="200" fill="#dcf3d0"/><rect width="300" height="104" fill="#ece4ff"/>${tvCloud(60, 26, .6)}
        ${tvSh('<path d="M170 98V60l50-30 50 30v38z"/>', '#f8e4cc', 1.600)}${tvSh('<path d="M160 64l60-40 60 40z"/>', '#ff9fb8', 1.400)}<path d="M206 98V78a14 14 0 0 1 28 0v20z" fill="#c98f6b"/>
        ${tvSh('<path d="M0 100c100-6 200-6 300 0v100H0z"/>', '#cdeeb4', 2)}
        ${[['#ff8fb8', 'dot'], ['#8fc9ff', ''], ['#ffd45c', 'dot'], ['#7fd6a6', ''], ['#b99bff', 'dot'], ['#ffb36b', ''], ['#ff8fb8', ''], ['#8fc9ff', 'dot'], ['#ffd45c', '']].map(([c, ch], i) => egmBlockP(128 + i * 19, 156, 18, c, ch)).join('')}
        ${[['#7fd6a6', 'dot'], ['#ffb36b', ''], ['#ff8fb8', 'dot'], ['#8fc9ff', '']].map(([c, ch], i) => egmBlockP(137 + i * 38, 137, 18, c, ch)).join('')}
        ${egmTulipP(30, 190, '#ff6b8a', .9)}${egmTulipP(92, 188, '#ffb02e', .8)}${egmFlyP(76, 120, '#b9a3ff', .7)}${egmFlowerP(270, 192, '#fff', .8)}`},
    ],
    lines: {
      sloth: ['彩虹掉到花圃裡了。我在彩虹旁邊躺了一下，然後就睡著了。', '蝴蝶停在我的頭上，我不敢動。後來我就真的不動了，因為睡著了。'],
      egg: ['彩虹掉下來了，我不撿，躺旁邊就好。', '花好多又好香，害我好想睡。'],
      dog: ['汪！蝴蝶在追我，不對，是我在追蝴蝶！', '我在花圃裡跑了好幾圈！鬱金香都在跟我搖頭！'],
      moodeng: ['我跳上彩虹，滑下來的時候變成彩色的了。', '鬱金香很高，我跳起來剛好聞到最上面那一朵。'],
      nyanko: ['花園的點心本大爺沒找到，只有花，花又不能吃。', '本大爺坐在花圃中間，蝴蝶都來排隊。'],
      dino: ['我躲在鬱金香裡面，花瓣剛好把我包起來。', '積木牆後面好像有一間玩具屋。我先躲在牆後面偷看。'],
      snoopy: ['彩虹掉進花圃。這一句我想了很久，決定當成這一章的開頭。', '我坐在積木牆上寫字。寫完一頁，就疊一塊積木。'],
      piggy: ['花圃一共有三排鬱金香，紅的、黃的、紫的、粉紅的輪流種。', '積木排成一道矮牆，從牆的這一頭走到那一頭，剛好一百步。'],
      platy: ['有人在澆花，水從水管噴出來。我站到下面，順便也被澆了。', '鬱金香有好多顏色。我選了一朵最像你的，可是不能摘，我就一直看著它。'],
    },
    duo: [
      ['piggy', 'egg', '鬱金香我數完了，一共二十七朵。', '好。那我躺在第二十八個位子。'],
      ['dog', 'dino', '蝴蝶飛去那邊了！快追！', '等我，我先從花裡面出來。'],
      ['sloth', 'snoopy', '彩虹掉下來了耶，它會不會痛？', '不會。它只是想下來看看花。'],
      ['nyanko', 'platy', '本大爺在花圃旁邊午睡，被澆醒了。', '我也在旁邊。我是自己站過去給它澆的。'],
    ]},
};

/* ---------- 放進旅行的資料表：tier 5 = 蛋蛋島（跟第一批一樣） ---------- */
Object.keys(EGM_MID_TRIP).forEach(p => {
  if (TV_PLACES[p]) { console.warn('[eggtrip2] 旅行地點已經有了，跳過', p); return; }
  const a = EGM_MID_TRIP[p], sv = EGM_MID_SV[p];
  TV_PLACES[p] = {name: a.name, short: a.short, country: a.country, city: a.city, stamp: a.stamp, tier: 5, egg: 1, fav: a.fav, sv: Object.keys(sv), dir: `坐船去${a.country}`};
  TV_CARDS[p] = a.cards; TV_LINES[p] = a.lines; TV_DUO[p] = a.duo;
  Object.keys(sv).forEach(k => {
    if (TV_SOUV[k]) { console.warn('[eggtrip2] 土產 id 已經有了，跳過', k); return; }
    const s = sv[k];
    TV_SOUV[k] = {name: s.name, unit: s.unit || '一個', from: p, vb: s.vb, w: s.w, svg: s.svg};
    FURN[tvSouvId(k)] = {room: 'tv', name: s.name, gift: 1, souv: 1, vb: s.vb, w: s.w, svg: s.svg};
  });
});
// 土產回憶：每件兩句，同一間醒著的娃娃說（先挑去過那裡的），所以不寫成某一隻的口氣
const EGM_MID_MEMO = {
  egmportal: ['海邊站沙灘上那扇會發光的門，縮小變成鑰匙圈了。', '拿著它走來走去，好像隨時會從別的地方掉出來。'],
  egmball: ['在燈塔下面玩的沙灘球。上面還有一點點沙。', '那天球被海浪帶走，後來又自己漂回來了。'],
  egmsprinkle: ['甜點站的地上鋪滿這種糖粒。我們只裝了一罐回來。', '搖一搖，裡面的顏色就換一個位置。'],
  egmcookie: ['甜點站的路是用餅乾排的。這一包是挑最圓的。', '說好留到特別的日子再吃。'],
  egmstar: ['天空站的星星糖。那天我們走在雲上，一路吃一路往上走。', '一顆一顆數，數到一半就忘記數到哪裡了。'],
  egmrocket: ['在天空站摺的紙火箭。射出去，它真的飛很遠。', '那天的風很大，紙火箭差一點飛到雲上面。'],
  egmbulb: ['花園站的鬱金香球根。種下去，明年春天會開花。', '彩虹掉下來的那片花圃，就是長這種花。'],
  egmkite: ['花園站的蝴蝶風箏。那天真的蝴蝶一直跟著它飛。', '風箏的線收起來了，可是那天的風好像還在。'],
};
window.TV_EGG = window.TV_EGG || {};
Object.keys(EGM_MID_SV).forEach(p => { window.TV_EGG[p] = window.TV_EGG[p] || {}; window.TV_EGG[p].memo = Object.assign({}, window.TV_EGG[p].memo, ...Object.keys(EGM_MID_SV[p]).filter(k => EGM_MID_MEMO[k]).map(k => ({[k]: EGM_MID_MEMO[k]}))); });
// 蛋蛋島的地方照站重排（第 1～8 站、再接 B 的第 27～40 站）：拿出來照站的號碼放回去，其他地方的順序不動
{
  const no = x => parseInt(String(TV_PLACES[x].city).replace(/\D/g, ''), 10) || 0;
  const eg = Object.keys(TV_PLACES).filter(x => TV_PLACES[x].egg).sort((a, b) => no(a) - no(b));
  eg.forEach(x => { const v = TV_PLACES[x]; delete TV_PLACES[x]; TV_PLACES[x] = v; });
}
