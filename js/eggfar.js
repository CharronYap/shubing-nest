/* 薯餅蛋蛋島 × 小窩 聯名：Claude B 做的七批（蛋蛋島第 145～210 關），2026-12-03 接進小窩
   使用者 12-03 說「接著做完」：B 11-28～29 在分支 claude/nice-ptolemy-j6ul6h 畫好、名稱核准的七批，照 P2 第一批（js/eggdata.js、js/eggtrip.js）的規則接進來。
   這個檔是 B 的 collab/nest/collab-moon.js … collab-aqua.js 照順序接起來，畫法、名稱、台詞都沒改，只改了：
   - 兩個跟 js/eggtrip.js 撞名的小工具改名：蜂蜜森林的 egmFlowerP → egmHoneyFlowerP、美術教室的 egmHashP → egmArtHashP
     （小窩的 js 是一般 script，最上層的名字共用，撞名整個檔會載不進來）。
   - 家具多 egL（過關送的那一關）、egCh（章名），跟第一批一樣，家具收藏和收納架寫「在薯餅蛋蛋島過第 N 關」。
   - 旅行地點的 city 改成蛋蛋島地圖的第幾站（跟第一批的「第 1 站」一樣）。
   - 拿掉「小窩還沒載入」那幾行說明。
   排在 'eggdata' 後面（EGM_GIFTS 在那裡）、'paper' 前面（js/paper.js 載入時把當下 FURN 裡的家具剪成紙）。
   旅行地點、土產在 js/eggtrip.js 最後面放進 TV_*（那時候 js/traveldata.js 才載好）。

   七批（照蛋蛋島地圖的站排）：
     第 27 站 蜂蜜森林 141～145 關  蜂巢燈（客廳）       蜂蜜罐、蜂蜜森林遊戲盒
     第 32 站 水族館   166～170 關  水母燈（浴室）       海洋小模型、水族館紀念票
     第 33 站 恐龍谷   171～175 關  恐龍谷展示架（客廳） 龍龍蛋模型、腳印化石
     第 35 站 圖書館   181～185 關  閱讀椅（臥室）       書堆書擋、圖書館借書卡
     第 36 站 麵包店   186～190 關  麵包窯（廚房）       麵包磁鐵、麵包店食譜卡
     第 37 站 美術教室 191～195 關  畫架（客廳）         蠟筆盒、娃娃畫作
     第 40 站 月亮島   206～210 關  月亮島夜燈（臥室）   月亮島小模型、月亮島徽章
   規則跟第一批一樣：家具 collab: 'egg'、gift: 1，不進娃娃機、小店、三個等級；那一章最後一關有星星就送（js/account.js eggGiftCheck）。
   土產沒有 collab（沒玩蛋蛋島也拿得到）。B 多寫的回家日記（diary）和土產回憶（memo）在 js/eggtrip.js 接上。 */

/* 蛋蛋島 × 小窩 聯名第一批：月亮島四件樣品（2026-11-28，Claude B 畫的；2026-12-03 接進小窩）
   ─────────────────────────────────────────────────────────────────────────────

   來源：蛋蛋島第 42 章「月亮島」（206–210 關，js/mapart.js 第 179 行）：
     地圖配色 #f1e2ff → #4a5596 → #33397a → #2f3370；地圖物件 moon / star / boat / star；
     劇情「月亮好圓。好睏。」「燈籠跟熱氣球一起飄上天了」；蛋蛋島的開場字「划船上島中…」。
     蛋蛋島整條主線是「找回龍龍的蛋」，所以每件都放一顆有彩色點點的龍龍蛋（蛋蛋島地圖的 dinoegg 配色）當聯名記號。

   四件（PDF LINK-02）：
     A 小窩重繪   egm_moonlamp  月亮島夜燈       家具（臥室，會亮）。跟中秋的「月亮燈」（js/season.js moonlamp：
                                                 直立彎月插在燈座上）分開：這盞是彎月躺在小船裡、底下是夜裡的海，帶一顆龍龍蛋。
     B 保留造型   moonmodel     月亮島小模型     土產（每一間都能擺）。木頭底座上的小島、彎月插在小棍子上、小船、星星。
     C 原風格圖案 moonbadge     月亮島徽章       土產。圓形別針，中間印蛋蛋島地圖原本的月亮、星星、小船（形狀照抄，月亮照原意修正，見下面）。
     D 旅行明信片 moonisle      月亮島（旅行地點）三張明信片 + 每隻兩句 + 兩隻一起的對話 + 回家日記 + 土產回憶。

   畫法：
     - 家具照 js/data.js、js/furn2～4.js：程式畫 SVG、用 st() 描邊；每一塊都有自己的填色，細線用 fill="none"，
       js/paper.js 會自動轉成新風格（紙片），不用另外寫 PF。
     - 土產、明信片照 js/traveldata.js、js/abroad.js：色紙剪的色塊、沒有描邊、下面墊一塊往下錯開的影子（tvSh）。
     - 全部自己畫，沒有用外面的圖。
   全域名稱一律用 EGM / egm 開頭（小窩的 js 是一般 script，最上層的 const 共用同一個範圍，不能撞名）。

   蛋蛋島地圖的 moon 物件（mapart.js 第 63 行 M6-40A18 18 0 1 0 6-4A14 14 0 1 1 6-40Z）兩段弧都是半圓、走同一邊，
   畫出來是空的（2026-11-28 用 Chromium 實測）。徽章照它的「原意」畫成彎月：外圈半徑 18、內圈改成半徑 22 的小弧。 */

/* ---------- 小工具 ---------- */
// 五角星的 path：中心 (x, y)、外半徑 R、內半徑 r
const egmStarD = (x, y, R, r = R * .45) => Array.from({length: 10}, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, k = i % 2 ? r : R; return (i ? 'L' : 'M') + (x + Math.cos(a) * k).toFixed(2) + ' ' + (y + Math.sin(a) * k).toFixed(2); }).join('') + 'Z';
// 彎月的 path：外圓中心 (x, y)、半徑 R；挖掉的圓半徑 r、圓心往 deg 方向偏 d（deg 0 = 往右挖，開口朝右）
function egmMoonD(x, y, R, r, d, deg = 0){
  const ix = (R * R - r * r + d * d) / (2 * d), iy = Math.sqrt(Math.max(0, R * R - ix * ix));
  const a = deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a);
  const P = (u, v) => `${(x + u * c - v * s).toFixed(2)} ${(y + u * s + v * c).toFixed(2)}`;
  return `M${P(ix, -iy)}A${R} ${R} 0 1 0 ${P(ix, iy)}A${r} ${r} 0 ${ix - d > 0 ? 1 : 0} 1 ${P(ix, -iy)}Z`;
}
// 龍龍蛋（蛋蛋島地圖 dinoegg 的配色）：家具版有描邊
const egmEgg = (x, y, k = 1) => `<ellipse cx="${x}" cy="${y}" rx="${6.4 * k}" ry="${8.4 * k}" fill="#fff6e4" ${st('#d9c29c', 1.8)}/>`
  + [[-2, -4, 1.9, '#7fd6a6'], [2.6, 2, 1.6, '#8fc9ff'], [-2.4, 4, 1.3, '#ffb36b'], [2.2, -5.6, 1.1, '#8fc9ff']].map(([u, v, r, f]) => `<circle cx="${x + u * k}" cy="${y + v * k}" r="${r * k}" fill="${f}"/>`).join('');
// 月亮島的顏色（從蛋蛋島地圖第 42 站和棋盤主題 moon 抄來）
const EGM_C = {lilac: '#f1e2ff', sea: '#4a5596', night: '#33397a', deep: '#2f3370', ring: '#c8cdf2', ring2: '#8f97d8', moon: '#fff1b0', moonD: '#e0b84a', star: '#ffe27a',
  boat: '#ff8fb8', boat2: '#ffb36b', mast: '#a5657f', sail: '#fff', sail2: '#ffe9f1', egg: '#fff6e4', eggG: '#7fd6a6', eggB: '#8fc9ff', eggO: '#ffb36b'};

/* ---------- A：月亮島夜燈（家具） ----------
   LINK-03 欄位：itemId egm_moonlamp｜來源 collab:egg/moon（蛋蛋島第 42 章）｜vb 70×74、w 16（跟星球燈 15、中秋月亮燈 12 差不多大）
   ｜放地上（不是 wall / floor）｜glow 在月亮中間｜不能坐（不寫 seats）｜一般圖層（room.js zOf 照 y 算）。
   gift: 1 = 娃娃機和小店都不會出現（js/rarity.js furnClawable、js/shop.js shopPool 也另外擋 collab）。取得方式：蛋蛋島第 210 關過關送（js/account.js eggGiftCheck）。 */
const EGM_FURN = {
  egm_moonlamp: {room: 'bed', name: '月亮島夜燈', gift: 1, collab: 'egg', egL: 210, egCh: '月亮島', theme: 'moon', vb: [70, 74], w: 16, glow: [.44, .36], svg: () => `
    <ellipse cx="35" cy="66" rx="31" ry="7" fill="${EGM_C.sea}" ${st(EGM_C.deep, 2.2)}/>
    <path d="M11 65q6-3.400 12 0t12 0 12 0 12 0" ${st(EGM_C.ring2, 1.8)} fill="none"/>
    <path d="${egmMoonD(30, 29, 22, 19, 12, -24)}" fill="${EGM_C.moon}" ${st(EGM_C.moonD, 2.2)}/>
    <path d="M14 23.500q3 2.600 6 0" ${st('#c99a3a', 1.6)} fill="none"/><circle cx="15.500" cy="30" r="2.400" fill="#ffc2dc"/>
    ${egmEgg(49, 44)}
    <path d="M12 47H58L50 61H20Z" fill="${EGM_C.boat}" ${st('#e0609d', 2.2)}/>
    <path d="M15.500 51.500H54.500" ${st('#fff', 2)} fill="none"/>
    <rect x="59.700" y="15" width="2.600" height="17" rx="1.300" fill="${EGM_C.ring2}"/><path d="${egmStarD(61, 11.500, 5.600)}" fill="${EGM_C.star}" ${st(EGM_C.moonD, 1.4)}/>
    <rect x="4.900" y="21" width="2.200" height="12" rx="1.100" fill="${EGM_C.ring2}"/><path d="${egmStarD(6, 19, 3.800)}" fill="${EGM_C.star}" ${st(EGM_C.moonD, 1.2)}/>`},
};

/* ---------- B、C：土產（旅行帶回來；每一間都能擺，跟 js/abroad.js 的 sv 一樣的寫法） ---------- */
const EGM_SV = {
  // B 月亮島小模型：保留月亮島的輪廓（小島 + 彎月 + 小船 + 星星），加上木頭底座的厚度和接地影子
  moonmodel: {name: '月亮島小模型', unit: '一個', vb: [40, 46], w: 9, svg: () =>
    tvSh('<ellipse cx="20" cy="41" rx="17" ry="4.600"/>', '#8a5a45', 1.2) + `<ellipse cx="20" cy="39.400" rx="15" ry="3.200" fill="#a9735c"/>`
    + tvSh('<path d="M6 39.400C7 29 13 24 20 24s13 5 14 15.400z"/>', EGM_C.sea, 1)
    + `<path d="M11 31c3-3 8-4.600 13-3.800" fill="none" stroke="${EGM_C.ring2}" stroke-width="1.400" stroke-linecap="round"/>`
    + `<rect x="13.300" y="12" width="1.400" height="14" rx=".7" fill="#e9c9a8"/>`
    + tvSh(`<path d="${egmMoonD(14, 11, 7, 6, 4, -20)}"/>`, EGM_C.moon, 1)
    + tvSh(`<path d="${egmStarD(29, 9, 3.600)}"/>`, EGM_C.star, .8)
    + tvSh('<path d="M21 34h11l-2.400 3.400h-6.200z"/>', EGM_C.boat, .8) + `<rect x="25.900" y="27" width="1" height="7" fill="${EGM_C.mast}"/><path d="M27.200 27.600l4 5.400h-4z" fill="${EGM_C.sail}"/>`
    + `<ellipse cx="17" cy="33" rx="2.200" ry="2.900" fill="${EGM_C.egg}"/><circle cx="16.300" cy="31.800" r=".7" fill="${EGM_C.eggG}"/><circle cx="17.800" cy="34" r=".6" fill="${EGM_C.eggB}"/>`},
  // C 月亮島徽章：圓形別針，裡面是蛋蛋島地圖原本的月亮、星星、小船（照 mapart.js 的形狀縮小，月亮照原意修正）
  moonbadge: {name: '月亮島徽章', unit: '一個', vb: [36, 40], w: 7, svg: () =>
    `<path d="M11 30l-3 9 5-2.400 2.600 3.400 2-9zM25 30l3 9-5-2.400-2.600 3.400-2-9z" fill="#ff8a66"/>`
    + tvSh('<circle cx="18" cy="18" r="16"/>', '#e6ecf2', 1.4) + `<circle cx="18" cy="18" r="14" fill="${EGM_C.night}"/>`
    + `<path d="M4.400 21.500h27.200A14 14 0 0 1 4.400 21.500z" fill="${EGM_C.sea}"/>`
    + `<g transform="translate(13 22) scale(.36)"><path d="M6-40A18 18 0 1 0 6-4A22 22 0 0 1 6-40Z" fill="${EGM_C.moon}"/></g>`
    + `<g transform="translate(25 11) scale(.4)"><path d="${egmStarD(0, -12, 10, 4.400)}" fill="${EGM_C.star}" stroke="${EGM_C.star}" stroke-width="2" stroke-linejoin="round"/></g>`
    + `<g transform="translate(23.400 27) scale(.22)"><path d="M-30-14H30L20 0H-20Z" fill="${EGM_C.boat}"/><path d="M-27-12H27" stroke="#fff" stroke-width="3" stroke-linecap="round"/><path d="M0-14V-54" stroke="${EGM_C.mast}" stroke-width="3"/><path d="M3-52L26-18H3Z" fill="${EGM_C.sail}"/><path d="M-3-46L-20-18H-3Z" fill="${EGM_C.sail2}"/></g>`
    + `<circle cx="8.800" cy="10" r=".9" fill="${EGM_C.star}"/><circle cx="29" cy="18" r=".7" fill="${EGM_C.star}"/>`
    + `<path d="M7 10.500a13 13 0 0 1 9-6.600" fill="none" stroke="#fff" stroke-width="1.600" stroke-linecap="round" opacity=".55"/>`},
};

/* ---------- D：旅行地點「月亮島」 ----------
   跟 js/abroad.js 的 TV_ABROAD 同一個格式（name、short、country、city、stamp、fav、sv、cards、lines、duo），多兩欄：
     diary：回家日記（每隻 2 句，{p} 換成地方的名字）；memo：娃娃偶爾對擺出來的土產說的回憶（LINK-04「回憶對話」）。
   怎麼去：背包放船票（60 枚，用一次），坐船去蛋蛋島，牠們自己挑一個地方（js/travel.js tvPlan，跟第一批一樣）。 */
const EGM_TRIP = {
  moonisle: {name: '月亮島', short: '月亮島', country: '蛋蛋島', city: '第 40 站', collab: 'egg', fav: ['dino', 'sloth'],
    // 護照上的章（24×24，currentColor）：彎月 + 兩道海浪
    stamp: `<path d="${egmMoonD(11, 10, 6.500, 5.600, 3.600, -20)}" fill="none" stroke="currentColor" stroke-width="1.500" stroke-linejoin="round"/><path d="M3 18.500q2.600-1.800 5.200 0t5.200 0 5.200 0M5 22q2.300-1.600 4.600 0t4.600 0 4.600 0" fill="none" stroke="currentColor" stroke-width="1.400" stroke-linecap="round"/><path d="${egmStarD(19, 6.500, 2.600)}" fill="currentColor"/>`,
    sv: EGM_SV,
    // at：娃娃貼在哪裡 [x%, y%（腳底）, 寬%]
    cards: [
      {name: '月亮升起來', at: [72, 93, 23], svg: () => `<rect width="300" height="200" fill="${EGM_C.deep}"/><rect width="300" height="120" fill="${EGM_C.night}"/><rect width="300" height="64" fill="${EGM_C.sea}"/>
        ${tvStars(22)}<circle cx="96" cy="58" r="46" fill="${EGM_C.moon}" opacity=".12"/>
        ${tvSh(`<path d="${egmMoonD(96, 58, 30, 26, 15, -28)}"/>`, EGM_C.moon, 2)}
        ${tvSh('<path d="M0 132c40-6 70-30 112-30s60 26 92 26 60-18 96-14v86H0z"/>', '#3d4488', 2)}
        ${tvSh('<path d="M0 150c80-10 200-10 300 0v50H0z"/>', EGM_C.deep, 2)}
        ${[[30, 160], [120, 172], [210, 158], [262, 176]].map(([x, y]) => `<path d="M${x} ${y}q8-4 16 0" fill="none" stroke="${EGM_C.ring2}" stroke-width="2" stroke-linecap="round" opacity=".7"/>`).join('')}
        ${[[80, 158, 30], [88, 166, 20], [84, 174, 12]].map(([x, y, w]) => `<rect x="${x}" y="${y}" width="${w}" height="3" rx="1.500" fill="#f6e7a0" opacity=".85"/>`).join('')}
        ${tvSh('<path d="M28 146h36l-6 8H34z"/>', EGM_C.boat, 1.2)}<rect x="44.500" y="126" width="2" height="20" fill="${EGM_C.mast}"/>${tvSh('<path d="M47 128l13 16H47z"/>', EGM_C.sail, 1)}
        ${tvSh('<ellipse cx="168" cy="118" rx="5" ry="6.500"/>', EGM_C.egg, 1)}<circle cx="166.600" cy="116" r="1.300" fill="${EGM_C.eggG}"/><circle cx="169.600" cy="120" r="1.100" fill="${EGM_C.eggB}"/>
        ${tvSh(`<path d="${egmStarD(234, 40, 7)}"/>`, EGM_C.star, 1.2)}${tvSh(`<path d="${egmStarD(40, 96, 5)}"/>`, EGM_C.star, 1)}`},
      {name: '划船上島', at: [30, 96, 22], svg: () => `<rect width="300" height="200" fill="${EGM_C.lilac}"/><rect y="70" width="300" height="60" fill="#c9c4ef"/>
        <circle cx="236" cy="46" r="22" fill="#fff8e2"/>${tvCloud(26, 40, .8)}${tvCloud(170, 26, .6)}
        ${tvSh('<path d="M150 124c10-34 40-52 76-52s62 20 74 52z"/>', '#7f88c8', 2)}${tvSh('<path d="M196 124c8-18 24-28 44-28s36 12 42 28z"/>', '#9aa2d8', 1.5)}
        ${tvSh(`<path d="${egmMoonD(238, 58, 8, 7, 4.400, -20)}"/>`, EGM_C.moon, 1)}<rect x="237.400" y="64" width="1.600" height="12" fill="#e9c9a8"/>
        ${tvSh('<path d="M0 124h300v76H0z"/>', EGM_C.sea, 2)}
        ${[[24, 140], [96, 150], [170, 138], [244, 156], [60, 176], [200, 182]].map(([x, y]) => `<path d="M${x} ${y}q10-5 20 0t20 0" fill="none" stroke="${EGM_C.ring}" stroke-width="2.200" stroke-linecap="round" opacity=".6"/>`).join('')}
        ${tvSh('<path d="M96 156h86l-14 18h-58z"/>', EGM_C.boat, 2)}<path d="M100 160h78" stroke="#fff" stroke-width="3" stroke-linecap="round"/>
        <rect x="137" y="104" width="3" height="52" fill="${EGM_C.mast}"/>${tvSh('<path d="M141 106l32 44h-32z"/>', EGM_C.sail, 1.5)}${tvSh('<path d="M136 114l-22 36h22z"/>', EGM_C.sail2, 1.5)}
        <path d="M182 168q14 6 30 4" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".7"/>`},
      {name: '燈籠和熱氣球', at: [50, 95, 22], svg: () => {
        const lan = (x, y, c, k = 1) => `<path d="M${x} ${y - 14 * k}v-6" stroke="#6a4a3a" stroke-width="1.400"/>` + tvSh(`<ellipse cx="${x}" cy="${y}" rx="${10 * k}" ry="${12 * k}"/>`, c, 1.2) + `<rect x="${x - 4 * k}" y="${y - 13.500 * k}" width="${8 * k}" height="${3 * k}" rx="1" fill="#d6a63a"/><rect x="${x - 4 * k}" y="${y + 10.500 * k}" width="${8 * k}" height="${3 * k}" rx="1" fill="#d6a63a"/><circle cx="${x}" cy="${y}" r="${18 * k}" fill="${EGM_C.star}" opacity=".14"/>`;
        const bal = (x, y, c, c2, k = 1) => tvSh(`<path d="M${x} ${y + 22 * k}C${x - 20 * k} ${y + 6 * k} ${x - 22 * k} ${y - 20 * k} ${x} ${y - 22 * k}C${x + 22 * k} ${y - 20 * k} ${x + 20 * k} ${y + 6 * k} ${x} ${y + 22 * k}z"/>`, c, 1.5)
          + `<path d="M${x} ${y - 22 * k}C${x - 8 * k} ${y - 10 * k} ${x - 7 * k} ${y + 10 * k} ${x} ${y + 22 * k}" fill="none" stroke="${c2}" stroke-width="2"/>`
          + `<path d="M${x - 6 * k} ${y + 24 * k}l2 ${7 * k}M${x + 6 * k} ${y + 24 * k}l-2 ${7 * k}" stroke="#6a4a3a" stroke-width="1.200"/>` + tvSh(`<rect x="${x - 5 * k}" y="${y + 30 * k}" width="${10 * k}" height="${7 * k}" rx="1.500"/>`, '#c98a5a', 1);
        return `<rect width="300" height="200" fill="${EGM_C.night}"/><rect width="300" height="70" fill="${EGM_C.deep}"/>${tvStars(26)}
        ${tvSh(`<path d="${egmMoonD(250, 40, 20, 17, 10, -30)}"/>`, EGM_C.moon, 1.5)}
        ${bal(70, 64, '#ff8fb8', '#ffc2dc', 1.1)}${bal(210, 92, EGM_C.boat2, '#ffd8a8', .8)}
        ${lan(130, 46, '#ff6b6b', .9)}${lan(168, 78, '#ff8fb8', .7)}${lan(26, 116, '#ffb36b', .6)}${lan(270, 120, '#ff6b6b', .6)}
        ${tvSh('<path d="M0 150c60-14 120-16 170-6 50-8 96-6 130 4v52H0z"/>', '#3d4488', 2)}
        ${tvSh('<path d="M0 172c90-8 210-8 300 0v28H0z"/>', EGM_C.deep, 2)}`; }},
    ],
    // 明信片背面：每隻兩句（照 docs/gpt 的個性；不寫其他娃娃的名字以外的規則照 js/traveldata.js TV_LINES）
    lines: {
      sloth: ['月亮好大，就在船旁邊。我想摸摸看，手伸到一半就睡著了。', '這裡的人說月亮很圓所以大家都很睏。我覺得很有道理。'],
      egg: ['島上的月亮會發光，不用開燈，很省事。', '划船上島要划很久。我沒有划，我負責躺。'],
      dog: ['我在沙灘上挖到一顆有點點的蛋！我沒有帶走，牠的家人在等牠！', '晚上的海是藍色的，月亮掉在水裡，我一直想去叼它！'],
      moodeng: ['我在水裡跳了一下，月亮就碎掉了，過一下又好了，那就再跳一次！', '這邊的浪很溫柔，跟我完全相反。'],
      nyanko: ['島上沒有饅頭。本大爺吃了月亮形狀的餅，勉強可以。', '燈籠飄上天了，本大爺有看到。沒有很感動，只是看很久。'],
      dino: ['這裡有好多跟我一樣的蛋！我數了，數到一半有一顆跑走了。', '我躲在一顆大蛋後面，等人來嚇。等太久，我自己先笑出來了。'],
      snoopy: ['月亮島這個名字我先記下來，下一本小說要用。', '我坐在船頭，假裝在找新大陸。其實已經找到了，就是這裡。'],
      piggy: ['月亮島的月亮比家裡的大兩號，我用眼睛量過。', '划船上島要四十分鐘，划回來要三十八分鐘，因為比較想回家。'],
      platy: ['划船去月亮島要划好久。我負責划，大家說我划得最好。', '島上有好多顆蛋在沙灘上睡覺。我走路好小聲，怕吵醒牠們。'],
    },
    // 兩隻一起去：[甲, 乙, 甲說的, 乙說的]
    duo: [
      ['dino', 'sloth', '薯餅薯餅，這裡的蛋都有點點，跟我小時候一樣！', '嗯，你小時候也是蛋喔。我剛剛才知道。'],
      ['sloth', 'egg', '月亮好圓，我好睏。', '我也是，躺著看就好。'],
      ['dog', 'dino', '我找到你的親戚了！一整排！', '那不是親戚，是我躲起來的地方啦！'],
      ['snoopy', 'nyanko', '我是夜航的船長，月亮是我的燈塔。', '船長，你的點心本大爺先幫你保管了。'],
      ['moodeng', 'piggy', '燈籠飄好高！我也要飄！', '你太重了。這不是批評，是物理。'],
      ['piggy', 'egg', '划船的是我，休息的是你。', '分工合作，很好。'],
      ['platy', 'nyanko', '我划船，老師坐在前面。', '本大爺在看月亮。順便看你有沒有划歪。'],
    ],
    // 回家日記：每隻 2 句（{p} 換成地方的名字）
    diary: {
      sloth: ['去了{p}。月亮很近，近到我以為可以帶回家。', '從{p}回來了。船搖啊搖，醒來就到了。'],
      egg: ['{p}的晚上很安靜，很適合躺著。', '去了{p}，划船的不是我，很好。'],
      dog: ['{p}的蛋我都有好好打招呼！一顆都沒有叼！', '我在{p}追浪花！浪花跑得比我快！'],
      moodeng: ['{p}的水我都踩過了，連水裡的月亮也踩過了。', '在{p}跳了很多下，船晃了很多下。'],
      nyanko: ['{p}的月亮餅本大爺評過了：還行。', '本大爺在{p}守了一整晚的燈籠，沒有睡著，只是閉了一下眼睛。'],
      dino: ['我在{p}找到好多蛋！我跟牠們說我會再來玩！', '{p}的捉迷藏好難，大家都長得跟我小時候一樣。'],
      snoopy: ['{p}是一個適合當結局的地方。可是我還沒寫開頭。', '我在{p}當了一晚的船長。回來又變回作家。'],
      piggy: ['{p}的路我記好了：划船、上島、看月亮、回家。', '{p}還可以。月亮那麼大，總要有人去看一下。'],
      platy: ['去了{p}。晚上的海水是溫的，我在裡面漂了好久，捨不得上岸。', '從{p}回來了。我好想再去一次，下次跟你一起。'],
    },
    // 擺在房間的土產，娃娃偶爾經過會說一句（LINK-04 回憶對話）
    memo: {
      moonmodel: ['這是小小的月亮島，我們真的去過喔。', '小船還在。月亮也還在。'],
      moonbadge: ['別針上的月亮跟那天晚上一樣。', '這個徽章是蛋蛋島給的，要好好放。'],
    },
  },
};

/* 蛋蛋島 × 小窩 聯名第二批：恐龍谷四件樣品（2026-11-28，Claude B 畫的；2026-12-03 接進小窩；使用者指定第二批做恐龍谷）
   ─────────────────────────────────────────────────────────────────────────────

   來源：蛋蛋島第 35 章「恐龍谷」（171–175 關，js/mapart.js 第 173 行）：
     地圖配色 #a8dcee（天空）→ #c8e2b0（山谷綠）→ #e6dcb8（沙地）；地圖物件 fern 蕨葉 / footprint 腳印 / dinoegg 龍龍蛋 / rock 石頭；
     第 171 關的盤面是火山（VOLCANO）；劇情「汪！地上有好大的腳印！我聞一下……是恐龍谷！」「龍龍坐在輸送帶上面耶」；
     地圖往下一站的銜接是「恐龍谷上空飄來雨雲」。PDF 第 10 頁：恐龍谷的家具「可選展示架，不必成套」，紀念品「化石、恐龍模型」。

   跟小窩已有的分開：龍龍的專屬家具「龍龍的山洞帳篷」（js/furn2.js cavetent，綠色帳篷、背上有刺）是龍龍的家；
   這批是「去恐龍谷玩帶回來的東西」，不畫恐龍本體（龍龍娃娃本人就在小窩裡），用腳印、蕨葉、蛋、石頭、火山表現。

   四件：
     A 小窩重繪   egm_dinoshelf  恐龍谷展示架   家具（客廳）。小窩櫃子的木頭和線條，兩層格子用恐龍谷的山谷綠和沙色，
                                                上層擺龍龍蛋和石頭，下層擺腳印石板和小蕨葉盆，左邊長出兩片蕨葉。只是外觀，不會真的把土產放上去。
     B 保留造型   dinoeggmodel   龍龍蛋模型     土產。蛋蛋島地圖 dinoegg 的形狀（奶油色蛋、綠藍橘點點、咖啡色蛋殼杯、鋸齒邊）放在木頭底座上。
     C 原風格圖案 footfossil     腳印化石       土產。石板上刻蛋蛋島地圖 footprint 的腳印（一個腳掌 + 三個腳趾，形狀照抄）。
     D 旅行地點   dinovalley     恐龍谷         三張明信片 + 每隻兩句 + 兩隻一起 6 組 + 回家日記 + 土產回憶 + 護照章。 */

/* ---------- 小工具 ---------- */
// 家具用的蕨葉（有描邊）：從 (x, y) 長出去，len 長度，deg 角度（0 = 往上），每邊 n 片小葉
const egmFernF = (x, y, len, deg, n = 5) => `<g transform="translate(${x} ${y}) rotate(${deg})"><path d="M0 0Q${len * .12} ${-len * .5} 0 ${-len}" ${st('#5ea33c', 1.8)} fill="none"/>`
  + Array.from({length: n * 2}, (_, i) => { const k = Math.floor(i / 2) + 1, s = i % 2 ? 1 : -1, yy = -k * len / (n + 1.2), r = len * (.17 - k * .016);
    return `<ellipse cx="${s * r * .9}" cy="${yy}" rx="${r}" ry="${r * .4}" fill="#8fd16a" ${st('#5ea33c', 1.1)} transform="rotate(${s * -28} ${s * r * .9} ${yy})"/>`; }).join('') + '</g>';
// 明信片用的蕨葉（新風格：沒有描邊）
const egmFernP = (x, y, len, deg, c, n = 6) => `<g transform="translate(${x} ${y}) rotate(${deg})"><path d="M0 0Q${len * .12} ${-len * .5} 0 ${-len}" stroke="${c}" stroke-width="${Math.max(1.6, len * .04)}" fill="none" stroke-linecap="round"/>`
  + Array.from({length: n * 2}, (_, i) => { const k = Math.floor(i / 2) + 1, s = i % 2 ? 1 : -1, yy = -k * len / (n + 1.2), r = len * (.16 - k * .013);
    return `<ellipse cx="${s * r * .9}" cy="${yy}" rx="${r}" ry="${r * .38}" fill="${c}" transform="rotate(${s * -28} ${s * r * .9} ${yy})"/>`; }).join('') + '</g>';
// 蛋蛋島地圖的腳印（mapart.js footprint：腳掌 + 三個腳趾），中心在腳掌下緣，k 倍，deg 轉幾度，fill 顏色
const egmFoot = (x, y, k, deg, fill, op = 1) => `<g transform="translate(${x} ${y}) rotate(${deg}) scale(${k})" fill="${fill}" opacity="${op}"><ellipse cx="0" cy="-8" rx="10" ry="8"/><ellipse cx="-9" cy="-22" rx="3.5" ry="6" transform="rotate(-25 -9 -22)"/><ellipse cx="0" cy="-25" rx="3.5" ry="6.5"/><ellipse cx="9" cy="-22" rx="3.5" ry="6" transform="rotate(25 9 -22)"/></g>`;
// 蛋蛋島地圖的龍龍蛋（mapart.js dinoegg），原點在蛋殼杯底部中間；新風格（tvSh 影子），點點顏色固定（地圖是隨機挑）
const egmDinoEggP = (x, y, k = 1, dots = ['#7fd6a6', '#8fc9ff', '#ffb36b', '#7fd6a6']) => `<g transform="translate(${x} ${y}) scale(${k})">`
  + tvSh('<ellipse cx="0" cy="-18" rx="11" ry="15"/>', '#fff6e4', 1)
  + [[-4, -24, 3], [5, -16, 2.5], [-3, -12, 2], [4, -27, 2]].map(([cx, cy, r], i) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${dots[i]}"/>`).join('')
  + tvSh('<path d="M-12-10Q-14 0-6 0H6Q14 0 12-10l-4 3-4-3-3 3-4-3-3 3-4-3z"/>', '#c8a983', 1)
  + '<path d="M-11-10l4-3 3 3 4-3 3 3 4-3 4 3" stroke="#e6d5b8" stroke-width="2" fill="none" stroke-linejoin="round"/></g>';
const EGM_DC = {sky: '#a8dcee', valley: '#c8e2b0', sand: '#e6dcb8', sand2: '#d9c9a0', rock: '#c8bfb6', rock2: '#a99a8c', rockL: '#e7e1da',
  volc: '#b98e72', volc2: '#9a6f58', fern: '#4c9a78', fernL: '#7dbb96', fernD: '#3a7a5e', cup: '#c8a983', print: '#b8a27c', rain: '#8fb0d0', cloud: '#c9d3df'};

/* ---------- A：恐龍谷展示架（家具） ----------
   LINK-03：itemId egm_dinoshelf｜來源 collab:egg/dino（蛋蛋島第 35 章）｜vb 90×88、w 24（小窩櫃子 shelf 是 w 22）
   ｜放地上｜不能坐｜一般圖層｜gift: 1（娃娃機、小店不會出現）。 */
Object.assign(EGM_FURN, {
  egm_dinoshelf: {room: 'living', name: '恐龍谷展示架', gift: 1, collab: 'egg', egL: 175, egCh: '恐龍谷', theme: 'dino', vb: [90, 88], w: 24, svg: () => `
    ${egmFernF(16, 32, 30, -24)}${egmFernF(24, 30, 24, 10, 4)}
    <rect x="14" y="80" width="8" height="7" rx="2.500" fill="#c98f56" ${st('#9a6431', 1.6)}/><rect x="68" y="80" width="8" height="7" rx="2.500" fill="#c98f56" ${st('#9a6431', 1.6)}/>
    <rect x="8" y="26" width="74" height="56" rx="8" fill="#f2b880" ${st('#b9773f', 2.2)}/>
    <rect x="14" y="32" width="62" height="21" rx="4" fill="${EGM_DC.valley}"/><rect x="14" y="58" width="62" height="19" rx="4" fill="${EGM_DC.sand}"/>
    ${egmEgg(31, 43.500, .95)}
    <path d="M21 52.500Q31 44 41 52.500Z" fill="${EGM_DC.cup}" ${st('#a5865c', 1.4)}/><path d="M24 49.600l3-2 3 2 3-2 3 2 3-2" ${st('#e6d5b8', 1.4)} fill="none"/>
    <path d="M52 52q-2-9 6-11 8-2 11 4 3 5 0 7z" fill="${EGM_DC.rock}" ${st(EGM_DC.rock2, 1.6)}/><path d="M56 44q4-2 7 0" ${st(EGM_DC.rockL, 1.6)} fill="none"/>
    <rect x="20" y="62" width="28" height="13" rx="4" fill="#ece5da" ${st(EGM_DC.rock2, 1.6)}/>${egmFoot(33, 73, .3, -14, EGM_DC.rock2)}
    <path d="M58 66h12l-2 10h-8z" fill="#ff9e7a" ${st('#d9673f', 1.6)}/><rect x="56.500" y="63.500" width="15" height="4" rx="2" fill="#ffb898" ${st('#d9673f', 1.6)}/>
    ${egmFernF(64, 63, 12, -18, 3)}${egmFernF(64, 63, 11, 22, 3)}`},
});

/* ---------- B、C：土產 ---------- */
const EGM_DINO_SV = {
  // B 龍龍蛋模型：蛋蛋島地圖的龍龍蛋（蛋 + 點點 + 蛋殼杯 + 鋸齒邊）放在木頭底座上，後面兩片蕨葉
  dinoeggmodel: {name: '龍龍蛋模型', unit: '一個', vb: [36, 44], w: 8, svg: () =>
    egmFernP(9, 36, 22, -28, EGM_DC.fern, 4) + egmFernP(27, 36, 18, 30, EGM_DC.fernL, 4)
    + tvSh('<ellipse cx="18" cy="39.500" rx="15" ry="4.200"/>', '#8a5a45', 1.2) + '<ellipse cx="18" cy="38" rx="13" ry="3" fill="#a9735c"/>'
    + egmDinoEggP(18, 37.400, .92)},
  // C 腳印化石：石板上刻蛋蛋島地圖的腳印（形狀照抄 mapart.js footprint），旁邊一片蕨葉的印子
  footfossil: {name: '腳印化石', unit: '一塊', vb: [40, 32], w: 8, svg: () =>
    tvSh('<path d="M4 27C1.500 19 3 9 9 5.500 16 2 27 2 33 6.500 38.500 11 38.500 21 35 27z"/>', EGM_DC.rock, 1.6)
    + `<path d="M9 8.500c5-3 13-3.600 19-1.600" fill="none" stroke="${EGM_DC.rockL}" stroke-width="2" stroke-linecap="round"/>`
    + egmFoot(17, 25.500, .52, -10, EGM_DC.rock2)
    + `<path d="M31 25V11" stroke="#b3a698" stroke-width="1.200" fill="none"/>${[13, 16.500, 20].map(y => `<path d="M31 ${y}l-3.200-2.400M31 ${y}l3.200-2.400" stroke="#b3a698" stroke-width="1.200" stroke-linecap="round"/>`).join('')}`},
};

/* ---------- D：旅行地點「恐龍谷」（格式同 collab-moon.js 的 EGM_TRIP.moonisle） ---------- */
// 雨雲：跟 tvCloud 同一個形狀，顏色改灰藍
const egmRainCloud = (x, y, k = 1) => tvSh(`<path d="M${x} ${y}a${9 * k} ${9 * k} 0 0 1 ${17 * k} ${-4 * k} ${11 * k} ${11 * k} 0 0 1 ${20 * k} ${2 * k} ${7 * k} ${7 * k} 0 0 1 ${3 * k} ${13 * k}h${-42 * k}a${6 * k} ${6 * k} 0 0 1 ${2 * k} ${-11 * k}z"/>`, EGM_DC.cloud, 1.6);
const egmRock = (x, y, k, c = EGM_DC.rock) => tvSh(`<path d="M${x - 18 * k} ${y}Q${x - 20 * k} ${y - 16 * k} ${x - 6 * k} ${y - 20 * k}Q${x + 8 * k} ${y - 24 * k} ${x + 16 * k} ${y - 12 * k}Q${x + 20 * k} ${y - 4 * k} ${x + 16 * k} ${y}Z"/>`, c, 1.4);
EGM_TRIP.dinovalley = {name: '恐龍谷', short: '恐龍谷', country: '蛋蛋島', city: '第 33 站', collab: 'egg', fav: ['dino', 'dog'],
  // 護照上的章（24×24，currentColor）：腳印 + 一片蕨葉
  stamp: '<g fill="currentColor"><ellipse cx="9.500" cy="16.500" rx="5" ry="4"/><ellipse cx="5" cy="9.500" rx="1.700" ry="2.900" transform="rotate(-25 5 9.500)"/><ellipse cx="9.500" cy="8" rx="1.700" ry="3.100"/><ellipse cx="14" cy="9.500" rx="1.700" ry="2.900" transform="rotate(25 14 9.500)"/></g>'
    + '<path d="M19.500 22V5" stroke="currentColor" stroke-width="1.300" fill="none"/>' + [8, 11.500, 15, 18.500].map(y => `<path d="M19.500 ${y}l-2.600-2M19.500 ${y}l2.600-2" stroke="currentColor" stroke-width="1.300" stroke-linecap="round"/>`).join(''),
  sv: EGM_DINO_SV,
  cards: [
    {name: '好大的腳印', at: [76, 94, 23], svg: () => `<rect width="300" height="200" fill="${EGM_DC.sky}"/><circle cx="252" cy="34" r="15" fill="${TV_C.sun}"/>${tvCloud(22, 40, .8)}${tvCloud(196, 58, .6)}
      ${tvSh('<path d="M104 122L146 60h24l44 62z"/>', EGM_DC.volc, 2)}${tvSh('<path d="M146 60h24l-5 9h-14z"/>', EGM_DC.volc2, 1)}
      ${[[158, 50, 7], [166, 40, 8.500], [156, 30, 6.500]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" opacity=".9"/>`).join('')}
      ${tvSh('<path d="M0 120c40-16 84-18 124-6v86H0z"/>', EGM_DC.fernL, 2)}${tvSh('<path d="M186 118c42-14 82-14 114-4v86H186z"/>', EGM_DC.fernL, 2)}
      ${tvSh('<path d="M0 134c80-12 220-12 300 0v66H0z"/>', EGM_DC.valley, 2)}
      ${tvSh('<path d="M84 200C104 172 146 150 208 134l24 2C182 152 152 174 142 200z"/>', EGM_DC.sand, 1)}
      ${[[118, 188, .95, -40], [140, 166, .8, -50], [170, 150, .62, -60], [198, 140, .48, -66]].map(([x, y, k, d]) => egmFoot(x, y, k, d, EGM_DC.print)).join('')}
      ${egmFernP(22, 176, 46, -18, EGM_DC.fernD)}${egmFernP(40, 180, 36, 14, EGM_DC.fern)}${egmFernP(282, 178, 44, 16, EGM_DC.fernD)}
      ${egmRock(250, 168, .8)}${egmRock(66, 150, .5, EGM_DC.rock2)}`},
    {name: '蕨葉下的蛋', at: [26, 96, 21], svg: () => `<rect width="300" height="200" fill="#dff0d0"/>
      ${egmFernP(40, 150, 120, -30, EGM_DC.fernD, 8)}${egmFernP(150, 140, 120, 6, EGM_DC.fernD, 8)}${egmFernP(270, 150, 120, 32, EGM_DC.fernD, 8)}
      ${egmFernP(96, 160, 90, -12, EGM_DC.fern, 7)}${egmFernP(220, 160, 96, 18, EGM_DC.fern, 7)}
      ${tvSh('<path d="M0 150c90-14 210-14 300 0v50H0z"/>', EGM_DC.sand, 2)}
      ${tvSh('<ellipse cx="190" cy="172" rx="62" ry="14"/>', EGM_DC.cup, 1.6)}<path d="M136 168q14-6 28 0t28 0 28 0 22 0" fill="none" stroke="${EGM_DC.sand}" stroke-width="2.400" stroke-linecap="round"/>
      ${egmDinoEggP(160, 176, 1.6)}${egmDinoEggP(198, 178, 1.9, ['#8fc9ff', '#ffb36b', '#7fd6a6', '#ffb36b'])}${egmDinoEggP(234, 176, 1.5, ['#ffb36b', '#7fd6a6', '#8fc9ff', '#8fc9ff'])}
      <path d="M190 122l4 5-3 4 4 5" fill="none" stroke="${EGM_DC.sand2}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
      ${egmFernP(8, 200, 64, 24, EGM_DC.fernL, 6)}${egmFernP(296, 200, 58, -26, EGM_DC.fernL, 6)}`},
    {name: '腳印裡的小水坑', at: [64, 95, 22], svg: () => `<rect width="300" height="200" fill="#dbe4ec"/><rect width="300" height="70" fill="${EGM_DC.cloud}" opacity=".45"/>
      ${egmRainCloud(18, 40, 1.3)}${egmRainCloud(150, 30, 1.6)}${egmRainCloud(236, 56, 1)}
      ${Array.from({length: 22}, (_, i) => { const x = (i * 53 + 17) % 300, y = 62 + (i * 29) % 70; return `<path d="M${x} ${y}l-4 10" stroke="${EGM_DC.rain}" stroke-width="1.800" stroke-linecap="round" opacity=".7"/>`; }).join('')}
      ${tvSh('<path d="M0 124c50-12 110-14 160-6 50-8 100-6 140 2v80H0z"/>', EGM_DC.fernL, 2)}
      ${tvSh('<path d="M0 140c80-10 220-10 300 0v60H0z"/>', EGM_DC.valley, 2)}
      ${[[70, 186, 1.1, -20], [128, 166, .9, -32], [186, 156, .72, -44]].map(([x, y, k, d]) => egmFoot(x, y, k, d, EGM_DC.print) + egmFoot(x + 2.500 * k * Math.sin(d * Math.PI / 180), y - 2.500 * k * Math.cos(d * Math.PI / 180), k * .82, d, EGM_DC.sky) + `<ellipse cx="${x - 4 * k}" cy="${y - 12 * k}" rx="${4 * k}" ry="${1.600 * k}" fill="#fff" opacity=".7"/>`).join('')}
      ${egmFernP(20, 182, 50, -14, EGM_DC.fernD)}${egmFernP(280, 184, 52, 18, EGM_DC.fern)}${egmRock(240, 176, .7)}
      ${egmDinoEggP(262, 150, .7)}`},
  ],
  lines: {
    sloth: ['這裡的腳印好大，我站在裡面，剛好可以躺下來。', '蕨葉很軟，我躲在下面睡午覺，醒來葉子還在搖。'],
    egg: ['腳印很大，走一步要很久，我不走了。', '這裡的石頭曬得暖暖的，很適合趴著。'],
    dog: ['我聞到好大好大的腳印！我跟著走了好久，結果走回原本的地方了！', '我找到一顆有點點的蛋！我沒有挖，我只有看，看很久！'],
    moodeng: ['我在腳印裡跳，水花比我還大。哼，還可以。', '聽說這裡以前住很大的動物。我也很大。……好啦，小一點。'],
    nyanko: ['恐龍谷沒有饅頭。本大爺咬了一口蕨葉，馬上吐掉了。', '本大爺不怕大腳印。只是走路的時候剛好繞開而已。'],
    dino: ['吼——！這裡的回音好大，我把自己嚇到了。', '我撿了一片比我還大的蕨葉，放到別人頭上了。剛剛不是我。'],
    snoopy: ['我是恐龍谷的探險家。地圖是我自己畫的，畫錯了一點點。', '我在化石前面站了很久，想寫一本很古老的小說。'],
    piggy: ['腳印的大小我量過了，大概是三個我。不用謝。', '恐龍谷其實沒有恐龍。名字取得很好，騙到很多人。'],
    platy: ['河邊有一排好大的腳印，一路走進水裡。我跟著游過去，想看看牠去了哪裡。', '龍龍說這裡是牠的老家。我跟在牠後面，牠一直回頭看我有沒有跟上。'],
  },
  duo: [
    ['dino', 'dog', '這裡是我的老家喔！大概啦！', '那我要把你老家每個地方都聞一遍！'],
    ['dog', 'sloth', '薯餅！你站的地方是腳印！', '嗯，難怪這裡凹凹的，很好坐。'],
    ['dino', 'snoopy', '吼——！有沒有嚇到？', '探險家不會被嚇到。……剛剛只是在暖身。'],
    ['egg', 'sloth', '好熱。', '那我們去蕨葉下面，走慢一點喔。'],
    ['piggy', 'dino', '你說這是你老家，有證據嗎？', '有啊，我一看到蛋就想躲進去，這就是證據。'],
    ['moodeng', 'nyanko', '我要跳進那個大腳印！', '跳吧，本大爺先站遠一點。'],
    ['dino', 'platy', '這裡是我的老家！鴨比的老家在哪裡？', '在很遠的河邊。現在的話，是家裡的浴缸。'],
  ],
  diary: {
    sloth: ['去了{p}。腳印好大，我在裡面躺了一下才走。', '從{p}回來了。身上還有蕨葉的味道。'],
    egg: ['{p}的路有很多石頭。每一顆我都坐過了。', '去了{p}，還好，腳印裡可以躺。'],
    dog: ['我在{p}追腳印！腳印的主人沒找到！下次再找！', '{p}的蛋我都有打招呼！牠們沒有回我，因為還在睡！'],
    moodeng: ['{p}的水坑我全部跳過了。身上的泥巴不要問。', '在{p}吼了一下，被回音嚇一跳。我沒有被嚇到。'],
    nyanko: ['{p}沒有好吃的。本大爺很快就看完了。……下次帶點心再去。', '本大爺在{p}當了一整天的保鑣。蛋都很安全。'],
    dino: ['我回{p}了！大家都很像我小時候！', '我在{p}躲了好多地方，最後是我自己先跑出來的。'],
    snoopy: ['{p}是我第三本小說的舞台。第一本和第二本還沒寫完。', '我在{p}找到一塊化石。它看起來也想當作家。'],
    piggy: ['{p}的路我記好了。下次可以帶路，要收費。', '{p}比我想的大一點。只有一點。'],
    platy: ['去了{p}。我在河底撿到一塊石頭，上面印著一片很老的葉子。帶回來給你看。', '{p}好大，我一開始有點怕。龍龍一直走在我前面。'],
  },
  memo: {
    dinoeggmodel: ['這顆是模型喔。真的那顆留在恐龍谷，等牠的家人。', '蛋上的點點，跟那天看到的一樣。'],
    footfossil: ['好大的腳印，變成石頭了。', '摸起來涼涼的，跟那天坐的石頭一樣。'],
  },
};

/* 蛋蛋島 × 小窩 聯名第三批：蜂蜜森林四件樣品（2026-11-29，Claude B 畫的；2026-12-03 接進小窩；使用者指定第三批做蜂蜜森林）
   ─────────────────────────────────────────────────────────────────────────────

   來源：蛋蛋島第 29 章「蜂蜜森林」（141–145 關，js/mapart.js 的第 27 站）：
     地圖配色 #d3eebb（草地）→ #f6e3a6 → #f3dba0（蜂蜜色）；地圖物件 hive 蜂巢 / honeypot 蜂蜜罐 / bigtree 大樹 / flower 花；
     機關是蜂蜜罐（旁邊消掉同色毛絨就裝一格，裝滿炸開）；劇情「汪汪！森林裡好香好香！是蜂蜜對不對！」。
     PDF 第 10 頁：家具「蜂巢燈、木桌、野餐」，紀念品「蜂蜜罐、乾燥花、徽章」；LINK-04 的例子是史努比去觀察蜜蜂、品嚐蜂蜜、帶回蜂蜜罐。

   跟小窩已有的分開：小窩的「森林露營系列」已經有野餐墊、木箱、營火燈，所以不做木桌和野餐；小窩只有一款「蜂蜜格紋」壁紙（js/furn3.js DECO.honey），
   沒有蜂蜜的家具。月亮島已經做過徽章，C 改做 PDF 也列的「遊戲盒」。

   四件：
     A 小窩重繪   egm_hivelamp  蜂巢燈             家具（客廳，會亮）。蛋蛋島地圖蜂巢的一圈一圈造型，改成小窩的黃色燈罩、木頭燈座，
                                                  旁邊一隻小蜜蜂停在細線上，燈座邊放一顆龍龍蛋當聯名記號。
     B 保留造型   honeyjar      蜂蜜罐             土產。蛋蛋島地圖 honeypot 的形狀（罐身、蓋子、滿出來的蜂蜜、標籤）加一根木頭蜂蜜棒。
     C 原風格圖案 honeybox      蜂蜜森林遊戲盒     土產。小紙盒，盒蓋印蛋蛋島地圖原本的蜂巢、大樹、花，下面一排消消樂的格子。
     D 旅行地點   honeywood     蜂蜜森林           三張明信片 + 每隻兩句 + 兩隻一起 6 組 + 回家日記 + 土產回憶 + 護照章。 */

/* ---------- 小工具 ---------- */
// 一隻小蜜蜂（新風格：色塊、沒有描邊），中心 (x, y)、k 倍
const egmBee = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})"><ellipse cx="-1" cy="-4.500" rx="3" ry="2" fill="#fff" opacity=".85"/><ellipse cx="2" cy="-4.200" rx="2.600" ry="1.800" fill="#fff" opacity=".7"/>`
  + '<ellipse rx="5" ry="3.800" fill="#ffd45c"/><path d="M-1-3.400V3.400M2-3V3" stroke="#6b4a2a" stroke-width="1.400"/><circle cx="4.200" cy="-.600" r=".800" fill="#6b4a2a"/></g>';
// 蛋蛋島地圖的蜂巢（mapart.js hive：五圈圓角長條），原點在蜂巢底部中間；新風格
const egmHiveP = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M0-48V-56" stroke="#8f6143" stroke-width="3"/>`
  + [[-9, -48, 9], [-14, -38, 14], [-16, -27, 16], [-14, -16, 14], [-9, -6, 9]].map(([bx, by, w]) => `<rect x="${bx - 1}" y="${by}" width="${w * 2 + 2}" height="11" rx="5.5" fill="#f6c14f"/><path d="M${bx + 2} ${by + 10.500}h${w * 2 - 4}" stroke="#d99a2b" stroke-width="1.500"/>`).join('')
  + '<path d="M-5 0V-6A5 5 0 0 1 5-6V0Z" fill="#8a5a24"/></g>';
// 蛋蛋島地圖的蜂蜜罐（mapart.js honeypot），原點在罐底中間；新風格（tvSh 影子）
const egmHoneyPotP = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})">`
  + tvSh('<path d="M-14-24Q-18-4-10 0H10Q18-4 14-24Z"/>', '#e3a14a', 1.2) + '<rect x="-15" y="-30" width="30" height="8" rx="3" fill="#c98738"/>'
  + '<path d="M-12-30Q-12-38-4-36Q0-42 6-36Q12-38 12-30Z" fill="#ffcf5a"/><path d="M-8-26Q-8-18-5-14" stroke="#ffcf5a" stroke-width="4" stroke-linecap="round" fill="none"/>'
  + '<rect x="-8" y="-16" width="16" height="9" rx="2" fill="#fff4dc"/></g>';
// 蛋蛋島地圖的花（mapart.js flower），原點在花莖底部；新風格
const egmHoneyFlowerP = (x, y, k, c) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M0 0V-18" stroke="#5fb37a" stroke-width="3"/><ellipse cx="5" cy="-8" rx="5" ry="2.500" fill="#6cc48a" transform="rotate(-30 5 -8)"/>`
  + [0, 72, 144, 216, 288].map(a => `<circle cx="${(6 * Math.cos(a * Math.PI / 180)).toFixed(1)}" cy="${(-24 + 6 * Math.sin(a * Math.PI / 180)).toFixed(1)}" r="5" fill="${c}"/>`).join('') + '<circle cx="0" cy="-24" r="3.500" fill="#ffb02e"/></g>';
const egmHex = (x, y, r) => Array.from({length: 6}, (_, i) => { const a = Math.PI / 6 + i * Math.PI / 3; return (i ? 'L' : 'M') + (x + r * Math.cos(a)).toFixed(2) + ' ' + (y + r * Math.sin(a)).toFixed(2); }).join('') + 'Z';
const EGM_HC = {grass: '#d3eebb', honey: '#f6e3a6', honey2: '#f3dba0', gold: '#f6c14f', goldD: '#d99a2b', pot: '#e3a14a', potD: '#c98738', drip: '#ffcf5a', label: '#fff4dc',
  bark: '#8f6143', leaf: '#3f9b6c', leafL: '#4fae7c', leafLL: '#7cc99d', dusk1: '#f7c98a', dusk2: '#f3a978', pinks: ['#ff8fb8', '#ffffff', '#ffd45c', '#b99bff']};

/* ---------- A：蜂巢燈（家具） ----------
   LINK-03：itemId egm_hivelamp｜來源 collab:egg/honey（蛋蛋島第 29 章）｜vb 64×92、w 15（星球燈 15）｜放地上｜glow 在蜂巢中間
   ｜不能坐｜一般圖層｜gift: 1｜取得：蛋蛋島第 145 關過關送（collab-grant.js egg-honey-145）。 */
Object.assign(EGM_FURN, {
  egm_hivelamp: {room: 'living', name: '蜂巢燈', gift: 1, collab: 'egg', egL: 145, egCh: '蜂蜜森林', theme: 'honey', vb: [64, 92], w: 15, glow: [.45, .34], svg: () => `
    <ellipse cx="30" cy="86" rx="20" ry="5" fill="#c98f56" ${st('#9a6431', 2)}/>
    <rect x="27.500" y="54" width="5" height="32" rx="2.500" fill="#e2a868" ${st('#9a6431', 1.6)}/>
    ${egmEgg(13, 79, .5)}
    <path d="M30 4V10" ${st('#9a6431', 2.4)} fill="none"/>
    ${[[30, 10, 9], [30, 19, 15], [30, 29, 18], [30, 39, 15], [30, 48, 9]].map(([cx, y, w]) => `<rect x="${cx - w}" y="${y}" width="${w * 2}" height="10.500" rx="5.250" fill="#ffd75e" ${st('#d99a00', 2)}/>`).join('')}
    <path d="M25.500 58.500V53A4.500 4.500 0 0 1 34.500 53V58.500Z" fill="#fff3c4" ${st('#d99a00', 1.6)}/>
    <path d="M22 23c2-2 5-3 8-3" ${st('#fff', 2.200)} fill="none" opacity=".75"/>
    <path d="M46 28Q54 20 54 12" ${st('#c9bdf2', 1.2)} fill="none"/>
    <g transform="translate(54 10)"><ellipse cx="-1.500" cy="-5" rx="3.400" ry="2.300" fill="#fff" ${st('#c9bdf2', 1)}/><ellipse rx="5.600" ry="4.200" fill="#ffd75e" ${st('#d99a00', 1.6)}/><path d="M-1-3.600V3.600M2.200-3.200V3.200" ${st('#6b4a2a', 1.500)} fill="none"/></g>`},
});

/* ---------- B、C：土產 ---------- */
const EGM_HONEY_SV = {
  // B 蜂蜜罐：蛋蛋島地圖 honeypot 的形狀，旁邊斜放一根木頭蜂蜜棒
  honeyjar: {name: '蜂蜜罐', unit: '一罐', vb: [40, 40], w: 8, svg: () =>
    egmHoneyPotP(17, 38, .9)
    + '<g transform="rotate(18 28.500 17)">' + tvSh('<rect x="27" y="4" width="3" height="26" rx="1.500"/>', '#c98a5a', 1) + '</g>'
    + '<g transform="rotate(18 34 30)">' + tvSh('<ellipse cx="34" cy="30" rx="4.400" ry="6"/>', '#c98a5a', 1) + '</g>'
    + '<path d="M30.600 27.400l6.800 2.400M29.800 30.800l6.800 2.400" stroke="#8a5a45" stroke-width="1.200" stroke-linecap="round"/>'},
  // C 蜂蜜森林遊戲盒：小紙盒，盒蓋印蛋蛋島地圖原本的蜂巢、大樹、花（形狀照抄 mapart.js），下面一排消消樂的格子
  honeybox: {name: '蜂蜜森林遊戲盒', unit: '一盒', vb: [44, 36], w: 9, svg: () =>
    tvSh('<path d="M3 13h38v18a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3z"/>', '#e9c28a', 1.4)
    + tvSh('<rect x="2" y="4" width="40" height="27" rx="3"/>', '#fbf6ea', 1.2)
    + `<rect x="4.500" y="6.500" width="35" height="22" rx="2" fill="${EGM_HC.grass}"/><rect x="4.500" y="6.500" width="35" height="9" rx="2" fill="#e8f6d8"/>`
    + `<g transform="translate(12 22) scale(.28)"><rect x="-5" y="-30" width="10" height="30" rx="3" fill="${EGM_HC.bark}"/><circle cx="-12" cy="-40" r="16" fill="${EGM_HC.leaf}"/><circle cx="12" cy="-42" r="16" fill="${EGM_HC.leaf}"/><circle cx="0" cy="-56" r="18" fill="${EGM_HC.leafL}"/><circle cx="-6" cy="-62" r="6" fill="${EGM_HC.leafLL}"/></g>`
    + egmHiveP(25, 22, .27) + egmHoneyFlowerP(34, 22, .3, '#ff8fb8') + egmBee(31, 9.500, .5)
    + [0, 1, 2, 3, 4].map(i => `<rect x="${7 + i * 6.300}" y="23.400" width="5.400" height="4.400" rx="1.200" fill="${['#ffd45c', '#ff8fb8', '#8fc9ff', '#7fd6a6', '#ffb36b'][i]}"/>`).join('')},
};

/* ---------- D：旅行地點「蜂蜜森林」（格式同 collab-moon.js 的 EGM_TRIP.moonisle） ---------- */
EGM_TRIP.honeywood = {name: '蜂蜜森林', short: '蜂蜜森林', country: '蛋蛋島', city: '第 27 站', collab: 'egg', fav: ['snoopy', 'nyanko'],
  // 護照上的章（24×24，currentColor）：一格六角形蜂巢 + 一隻小蜜蜂
  stamp: `<path d="${egmHex(9.500, 14, 7.200)}" fill="none" stroke="currentColor" stroke-width="1.600" stroke-linejoin="round"/><path d="${egmHex(9.500, 14, 3.400)}" fill="currentColor"/>`
    + '<ellipse cx="18.500" cy="6.500" rx="3.400" ry="2.600" fill="currentColor"/><ellipse cx="17.400" cy="3.400" rx="2" ry="1.300" fill="none" stroke="currentColor" stroke-width="1.100"/><path d="M15 9q-2 2-1 5" fill="none" stroke="currentColor" stroke-width="1.100" stroke-dasharray="1.400 1.200"/>',
  sv: EGM_HONEY_SV,
  cards: [
    {name: '大樹上的蜂巢', at: [72, 94, 22], svg: () => `<rect width="300" height="200" fill="#cfe8f0"/><rect y="96" width="300" height="104" fill="${EGM_HC.grass}"/>
      <circle cx="40" cy="34" r="15" fill="${TV_C.sun}"/>${tvCloud(196, 40, .7)}
      ${tvSh('<path d="M0 118c60-14 120-14 180-4 50-8 90-6 120 2v84H0z"/>', '#b7dc9c', 2)}
      ${tvSh('<rect x="120" y="58" width="22" height="104" rx="6"/>', EGM_HC.bark, 2)}<path d="M138 74q22-6 40-2" stroke="${EGM_HC.bark}" stroke-width="7" stroke-linecap="round" fill="none"/>
      ${tvSh('<circle cx="104" cy="52" r="40"/>', EGM_HC.leaf, 2)}${tvSh('<circle cx="160" cy="46" r="42"/>', EGM_HC.leaf, 2)}${tvSh('<circle cx="132" cy="26" r="40"/>', EGM_HC.leafL, 2)}<circle cx="118" cy="14" r="12" fill="${EGM_HC.leafLL}"/>
      ${egmHiveP(176, 118, .92)}
      ${[[200, 62], [214, 84], [192, 92], [228, 64]].map(([x, y], i) => egmBee(x, y, .9) + `<path d="M${x - 6} ${y + 2}q-8 6-14 2" fill="none" stroke="#6b4a2a" stroke-width="1" stroke-dasharray="2 2" opacity=".5"/>`).join('')}
      ${[[20, 186, '#ff8fb8'], [44, 178, '#ffd45c'], [62, 192, '#ffffff'], [236, 182, '#b99bff'], [260, 192, '#ff8fb8'], [284, 180, '#ffd45c']].map(([x, y, c]) => egmHoneyFlowerP(x, y, .9, c)).join('')}`},
    {name: '一起嚐蜂蜜', at: [26, 96, 21], svg: () => `<rect width="300" height="200" fill="${EGM_HC.honey}"/><rect y="120" width="300" height="80" fill="${EGM_HC.honey2}"/>
      ${Array.from({length: 14}, (_, i) => `<path d="${egmHex(30 + (i % 7) * 40 + (Math.floor(i / 7) % 2) * 20, 30 + Math.floor(i / 7) * 34, 20)}" fill="#fff3c8" opacity=".6"/>`).join('')}
      ${tvSh('<rect x="96" y="128" width="190" height="14" rx="4"/>', '#c98a5a', 2)}<rect x="108" y="142" width="10" height="44" fill="#a9735c"/><rect x="264" y="142" width="10" height="44" fill="#a9735c"/>
      ${egmHoneyPotP(140, 128, 1.15)}${egmHoneyPotP(186, 128, 1)}${egmHoneyPotP(228, 128, 1.25)}
      ${tvSh(`<path d="${egmHex(262, 112, 12)}"/>`, EGM_HC.gold, 1.2)}<path d="${egmHex(262, 112, 6)}" fill="${EGM_HC.drip}"/>
      <path d="M186 101q0 8-2 14" stroke="${EGM_HC.drip}" stroke-width="3.400" stroke-linecap="round" fill="none"/>
      ${egmBee(154, 74, 1.1)}${egmBee(208, 66, 1)}${egmBee(250, 84, .9)}`},
    {name: '花田的傍晚', at: [56, 95, 22], svg: () => `<rect width="300" height="200" fill="${EGM_HC.dusk1}"/><rect width="300" height="60" fill="${EGM_HC.dusk2}" opacity=".55"/>
      <circle cx="236" cy="96" r="26" fill="#ffe2a0"/>
      ${tvSh('<path d="M0 110c50-12 100-14 150-6 60-10 110-8 150 2v94H0z"/>', '#9cc77f', 2)}
      ${tvSh('<path d="M0 134c80-10 220-10 300 0v66H0z"/>', '#b7dc9c', 2)}
      ${[[30, 126], [70, 122]].map(([x, y]) => tvSh(`<rect x="${x}" y="${y - 24}" width="26" height="24" rx="2"/>`, '#e9c28a', 1.5) + `<rect x="${x - 2}" y="${y - 28}" width="30" height="6" rx="2" fill="#c98a5a"/><rect x="${x + 4}" y="${y - 14}" width="18" height="3" fill="#a9735c"/>`).join('')}
      ${Array.from({length: 22}, (_, i) => { const x = (i * 47 + 11) % 300, y = 150 + (i * 23) % 46; return egmHoneyFlowerP(x, y, .62 + (i % 3) * .14, EGM_HC.pinks[i % 4]); }).join('')}
      ${egmBee(120, 96, .8)}${egmBee(176, 112, .7)}`},
  ],
  lines: {
    sloth: ['蜜蜂一直飛來飛去，我看著看著就睡著了，醒來牠們還在忙。', '樹上的蜂巢好大，我抬頭看太久，脖子痠了。'],
    egg: ['蜂蜜很甜，吃一口就想躺。', '蜜蜂很勤勞，我光看就累了。'],
    dog: ['我聞到蜂蜜的味道！跟著味道跑，跑到一棵超大的樹下面！', '有一隻蜜蜂停在我鼻子上！我一動也不敢動！牠飛走了我才敢搖尾巴！'],
    moodeng: ['蜜蜂叫我不要靠太近。哼，我才不想靠近。……我靠了一點點。', '我在花田裡打滾，身上都是花粉，打了好大一個噴嚏。'],
    nyanko: ['本大爺嚐了這裡的蜂蜜，普普通通。再來一匙。', '饅頭沾蜂蜜這種吃法是本大爺發明的，不要跟別人說。'],
    dino: ['我躲在花田裡，蜜蜂以為我是一朵花，在我頭上停了好久。', '吼——！蜜蜂沒有被嚇到，我被牠們嗡嗡嗡嚇到了。'],
    snoopy: ['我是森林裡的蜜蜂觀察家。今天的紀錄：牠們都很忙，我很閒。', '蜂巢裡面一定有一個王國。我要寫一本關於它的小說。'],
    piggy: ['我想數一個蜂巢住幾隻蜜蜂，數到一半牠們動來動去，只好作廢。', '蜂蜜這麼甜，難怪大家都要排隊。我沒有排，我直接買了。'],
    platy: ['蜂蜜黏在我的嘴巴上，舔不到。我去小溪邊洗了好久。', '我買了一小罐蜂蜜，是要給你的。回來的路上我一口都沒吃。'],
  },
  duo: [
    ['snoopy', 'nyanko', '我在觀察蜜蜂怎麼採花蜜。', '本大爺在觀察蜂蜜怎麼進到嘴巴裡。'],
    ['dog', 'sloth', '薯餅！那邊有蜂蜜！快點快點！', '好喔……我走過去的時候蜂蜜還會在嗎？'],
    ['egg', 'nyanko', '蜂蜜給我一匙。', '本大爺吃剩的才給你。……好啦，一匙。'],
    ['dino', 'moodeng', '我們來比誰躲在花田裡比較久！', '我躲好了！……你看得到我嗎？我的鼻子露出來了嗎？'],
    ['piggy', 'snoopy', '你那本蜂蜜王國的小說，寫幾頁了？', '標題寫好了。標題最難。'],
    ['sloth', 'egg', '蜜蜂好忙喔。', '我們不忙，很好。'],
    ['nyanko', 'platy', '你那罐蜂蜜，本大爺幫你保管。', '不行……這罐是要給主人的。老師的我另外買了。'],
  ],
  diary: {
    sloth: ['去了{p}。蜂蜜很甜，我吃很慢，所以吃了很久。', '從{p}回來了。身上還有花的味道。'],
    egg: ['{p}的蜂蜜還可以，就是路太遠。', '去了{p}。蜜蜂一直在忙，我一直在躺。'],
    dog: ['我在{p}追蜂蜜的味道！追到了！是一罐蜂蜜！', '{p}的蜜蜂都很好！只有一隻追我！我跑贏了！'],
    moodeng: ['{p}的花田我滾過了。滾得很平。', '在{p}打了十二個噴嚏，都是花粉的錯。'],
    nyanko: ['{p}的蜂蜜本大爺全部評過了：第三罐最好。', '本大爺在{p}當了一天的蜂蜜試吃員。工作很辛苦。'],
    dino: ['我在{p}裝成一朵花，裝得很像！', '{p}的蜜蜂不怕我。我有一點點不服氣。'],
    snoopy: ['{p}給了我一本小說的靈感：蜜蜂王國的偉大冒險。', '我在{p}觀察了一整天的蜜蜂。牠們好像也在觀察我。'],
    piggy: ['{p}的蜂蜜價錢我記好了，比外面便宜一點。', '{p}還可以。蜜蜂比我想的有禮貌。'],
    platy: ['去了{p}。小溪的水聲跟蜜蜂的聲音混在一起，好好聽。', '{p}的蜜蜂一開始對我嗡嗡叫，後來就不叫了。我想我們變成朋友了。'],
  },
  memo: {
    honeyjar: ['這罐蜂蜜是蜂蜜森林帶回來的，要省著吃。', '打開聞一下，好像回到那片花田。'],
    honeybox: ['盒子上畫的是蜂蜜森林，跟那天看到的一樣。', '這個遊戲要三個一樣的排在一起，好難。'],
  },
};

/* 蛋蛋島 × 小窩 聯名第四批：麵包店四件樣品（2026-11-29，Claude B 畫的；2026-12-03 接進小窩；使用者說「做第四批」，B 照 PDF 原企劃「再做麵包店」選麵包店）
   ─────────────────────────────────────────────────────────────────────────────

   來源：蛋蛋島第 38 章「麵包店」（186–190 關，js/mapart.js 的第 36 站）：
     地圖配色 #ead8c2 → #fbe7c8 → #f8dfc0（麵包色）；地圖物件 bread 麵包 / ovenprop 圓頂烤窯 / flourbag 麵粉袋；
     機關是烤箱（旁邊消三次就烤一次，橫直各炸一條）；劇情「汪汪！好香！是剛出爐的麵包！我可以吃一個嗎？」；地圖上一站是圖書館旁邊的一片麥田。
     PDF 第 10 頁：家具「烤箱、展示櫃、烘焙」，紀念品「麵包磁鐵、食譜卡」。

   跟小窩已有的分開：小窩廚房已經有「爐台」「冰箱」「餐桌」（js/furn3.js，爐台可以煮東西，js/kitchen.js），甜點系列有「蛋糕櫃」，
   所以不做一般的烤箱和展示櫃，改做外型完全不同的「麵包窯」（蛋蛋島地圖那個圓頂窯爐），只是擺設，不會煮東西，不會跟爐台搞混。

   四件：
     A 小窩重繪   egm_breadoven  麵包窯         家具（廚房，火會亮）。圓頂磚窯、拱門裡的火、煙囪，窯口旁邊放一條剛出爐的麵包，底座邊一顆龍龍蛋當聯名記號。
     B 保留造型   breadmagnet    麵包磁鐵       土產。蛋蛋島地圖 bread 的形狀（兩層麵包色、三道割紋）做成冰箱磁鐵，背後一塊磁鐵片。
     C 原風格圖案 recipecard     麵包店食譜卡   土產。立在小木架上的卡片，上面印蛋蛋島地圖原本的烤窯、麵粉袋、麵包。
     D 旅行地點   bakery         麵包店         三張明信片 + 每隻兩句 + 兩隻一起 6 組 + 回家日記 + 土產回憶 + 護照章。 */

/* ---------- 小工具（新風格：色塊、沒有描邊，tvSh 影子） ---------- */
// 蛋蛋島地圖的麵包（mapart.js bread），原點在麵包底部中間
const egmBreadP = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})">` + tvSh('<path d="M-20 0Q-24-20 0-22Q24-20 20 0Z"/>', '#d9954a', 1.4)
  + '<path d="M-18-2Q-20-18 0-19Q20-18 18-2Z" fill="#efb96f"/>' + [-9, 0, 9].map(bx => `<path d="M${bx - 4}-8L${bx + 3}-17" stroke="#fff1d0" stroke-width="3" stroke-linecap="round"/>`).join('') + '</g>';
// 蛋蛋島地圖的圓頂烤窯（mapart.js ovenprop），原點在底部中間
const egmOvenP = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})"><rect x="10" y="-62" width="9" height="16" rx="2" fill="#c98f6b"/>`
  + tvSh('<path d="M-24 0V-26Q-24-48 0-48Q24-48 24-26V0Z"/>', '#e8b89a', 1.5) + '<path d="M-24-26Q-24-48 0-48Q24-48 24-26" stroke="#c98f6b" stroke-width="3" fill="none"/>'
  + '<path d="M-12 0V-16Q-12-28 0-28Q12-28 12-16V0Z" fill="#5a3424"/><path d="M-8 0Q-6-10 0-12Q6-10 8 0Z" fill="#ffb02e"/><path d="M-3 0Q-2-6 0-7Q2-6 3 0Z" fill="#ffe28a"/></g>';
// 蛋蛋島地圖的麵粉袋（mapart.js flourbag），原點在底部中間
const egmFlourP = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})">` + tvSh('<path d="M-13 0Q-16-20-10-28H10Q16-20 13 0Z"/>', '#fffaf0', 1.2)
  + '<path d="M-10-28L-6-34H6L10-28" fill="#fffaf0"/><path d="M-6-34Q0-30 6-34" stroke="#c98f6b" stroke-width="2" fill="none"/>'
  + `<path d="${egmStarD(0, -14, 6, 2.600)}" fill="#ffd45c"/></g>`;
// 一根麥穗（明信片的麥田、護照章用）
const egmWheat = (x, y, h, c = '#e2b04a') => `<path d="M${x} ${y}V${y - h}" stroke="${c}" stroke-width="1.600" stroke-linecap="round"/>`
  + [0, 1, 2, 3].map(i => `<ellipse cx="${x - 2.400}" cy="${y - h + 3 + i * 4}" rx="2.200" ry="1.200" fill="${c}" transform="rotate(-35 ${x - 2.400} ${y - h + 3 + i * 4})"/><ellipse cx="${x + 2.400}" cy="${y - h + 3 + i * 4}" rx="2.200" ry="1.200" fill="${c}" transform="rotate(35 ${x + 2.400} ${y - h + 3 + i * 4})"/>`).join('');
const EGM_BC = {wall: '#ead8c2', cream: '#fbe7c8', crust: '#d9954a', crumb: '#efb96f', brick: '#e8b89a', brickD: '#c98f6b', door: '#5a3424', fire: '#ffb02e', fire2: '#ffe28a',
  wheat: '#e9c46a', wheatD: '#d9a83a', flour: '#fffaf0', wood: '#c98a5a', woodD: '#a9735c'};

/* ---------- A：麵包窯（家具） ----------
   LINK-03：itemId egm_breadoven｜來源 collab:egg/bread（蛋蛋島第 38 章）｜vb 84×84、w 24（爐台 26）｜放地上｜glow 在窯口的火
   ｜不能坐｜一般圖層｜room kitchen（沒有廚房的房子也能擺在別間，跟爐台一樣由收納架決定）｜gift: 1｜取得：第 190 關過關送（egg-bread-190）。 */
Object.assign(EGM_FURN, {
  egm_breadoven: {room: 'kitchen', name: '麵包窯', gift: 1, collab: 'egg', egL: 190, egCh: '麵包店', theme: 'bread', vb: [84, 84], w: 24, glow: [.47, .7], svg: () => `
    <rect x="52" y="2" width="11" height="20" rx="3" fill="#c98f56" ${st('#9a6431', 2)}/><rect x="50" y="1" width="15" height="5" rx="2.500" fill="#e2a868" ${st('#9a6431', 1.6)}/>
    <rect x="4" y="66" width="76" height="16" rx="5" fill="#e2a868" ${st('#9a6431', 2.200)}/>
    <path d="M10 66V42Q10 12 40 12Q70 12 70 42V66Z" fill="#f2b880" ${st('#b9773f', 2.400)}/>
    <path d="M16 30h12M34 22h12M52 30h12M14 46h10M58 46h10M24 38h12M46 38h12" ${st('#d99a5e', 2)} fill="none"/>
    <path d="M26 66V52Q26 38 40 38Q54 38 54 52V66Z" fill="#6b3d2a" ${st('#4a2a1c', 2)}/>
    <path d="M31 66Q33 54 40 51Q47 54 49 66Z" fill="#ffb02e"/><path d="M36 66Q37 59 40 57Q43 59 44 66Z" fill="#ffe28a"/>
    <path d="M62 66Q60 58 70 57Q80 58 78 66Z" fill="#d9954a" ${st('#a8652a', 1.600)}/><path d="M66 61l3-3M70 62l3-3" ${st('#fff1d0', 1.600)} fill="none"/>
    ${egmEgg(13, 74, .42)}
    <path d="M22 22c3-4 8-6 13-6" ${st('#fff', 2.200)} fill="none" opacity=".7"/>`},
});

/* ---------- B、C：土產 ---------- */
const EGM_BREAD_SV = {
  // B 麵包磁鐵：蛋蛋島地圖 bread 的形狀做成冰箱磁鐵，背後露出一點灰色的磁鐵片
  breadmagnet: {name: '麵包磁鐵', unit: '一個', vb: [40, 28], w: 7, svg: () =>
    '<rect x="11" y="12" width="18" height="10" rx="3" fill="#8794aa"/>' + egmBreadP(20, 24, .82)
    + '<ellipse cx="13" cy="10" rx="3" ry="1.400" fill="#fff" opacity=".6"/>'},
  // C 麵包店食譜卡：小木架上立著一張卡，上面印蛋蛋島地圖原本的烤窯、麵粉袋、麵包，下面幾行字（用線代替）
  recipecard: {name: '麵包店食譜卡', unit: '一張', vb: [38, 44], w: 7, svg: () =>
    tvSh('<path d="M8 42L19 10 30 42z"/>', EGM_BC.woodD, 1) + tvSh('<rect x="5" y="36" width="28" height="5" rx="2"/>', EGM_BC.wood, 1)
    + tvSh('<rect x="6" y="6" width="26" height="31" rx="2"/>', '#fbf6ea', 1.2) + `<rect x="8" y="8" width="22" height="15" rx="1.500" fill="${EGM_BC.cream}"/>`
    + egmOvenP(15, 22, .27) + egmFlourP(24.500, 22, .32) + egmBreadP(19, 22.600, .16)
    + [26, 29.400, 32.800].map((y, i) => `<rect x="9" y="${y}" width="${[20, 16, 18][i]}" height="1.600" rx=".8" fill="#d9c29c"/>`).join('')},
};

/* ---------- D：旅行地點「麵包店」（格式同 collab-moon.js 的 EGM_TRIP.moonisle） ---------- */
EGM_TRIP.bakery = {name: '麵包店', short: '麵包店', country: '蛋蛋島', city: '第 36 站', collab: 'egg', fav: ['nyanko', 'dog'],
  // 護照上的章（24×24，currentColor）：一條麵包 + 一根麥穗
  stamp: '<path d="M2.500 17Q1.500 9.500 9.500 9Q17.500 9.500 16.500 17Z" fill="none" stroke="currentColor" stroke-width="1.600" stroke-linejoin="round"/><path d="M6 15l2.400-3.400M9.500 15l2.400-3.400" stroke="currentColor" stroke-width="1.300" stroke-linecap="round"/>'
    + '<path d="M20 21V5" stroke="currentColor" stroke-width="1.300" stroke-linecap="round"/>' + [6.500, 10, 13.500].map(y => `<ellipse cx="18.300" cy="${y}" rx="1.900" ry="1" fill="currentColor" transform="rotate(-35 18.300 ${y})"/><ellipse cx="21.700" cy="${y}" rx="1.900" ry="1" fill="currentColor" transform="rotate(35 21.700 ${y})"/>`).join(''),
  sv: EGM_BREAD_SV,
  cards: [
    {name: '麥田旁的麵包店', at: [74, 95, 22], svg: () => `<rect width="300" height="200" fill="#cfe0f2"/><circle cx="252" cy="34" r="15" fill="${TV_C.sun}"/>${tvCloud(24, 40, .8)}
      ${tvSh('<path d="M0 118c70-12 150-14 300-4v86H0z"/>', EGM_BC.wheat, 2)}
      ${Array.from({length: 30}, (_, i) => egmWheat(6 + i * 10, 150 + (i % 3) * 6, 22 + (i % 4) * 4, i % 2 ? EGM_BC.wheatD : '#f0d27a')).join('')}
      ${tvSh('<rect x="96" y="70" width="104" height="66"/>', '#fbf6ea', 2)}${tvSh('<path d="M88 72L148 36L208 72z"/>', EGM_BC.wood, 2)}
      <rect x="168" y="38" width="12" height="22" fill="${EGM_BC.woodD}"/>${[[174, 30, 6], [182, 20, 7], [176, 10, 5]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" opacity=".85"/>`).join('')}
      ${Array.from({length: 7}, (_, i) => `<path d="M${96 + i * 14.900} 76h14.900v10a7.450 7.450 0 0 1-14.900 0z" fill="${i % 2 ? '#fff' : '#ff8fb8'}"/>`).join('')}
      ${tvSh('<rect x="108" y="96" width="34" height="26" rx="2"/>', '#cfe0f2', 1)}${egmBreadP(125, 118, .55)}
      ${tvSh('<path d="M158 136V104Q158 94 168 94Q178 94 178 104V136z"/>', EGM_BC.woodD, 1)}
      ${tvSh('<rect x="126" y="58" width="44" height="12" rx="6"/>', '#fff4dc', 1)}${egmBreadP(148, 68, .3)}`},
    {name: '剛出爐', at: [26, 96, 21], svg: () => `<rect width="300" height="200" fill="#f3d9b8"/>
      ${Array.from({length: 24}, (_, i) => `<rect x="${(i % 6) * 52 - (Math.floor(i / 6) % 2) * 26}" y="${Math.floor(i / 6) * 22}" width="48" height="18" rx="3" fill="#ecc9a4" opacity=".7"/>`).join('')}
      ${tvSh('<rect x="0" y="150" width="300" height="50"/>', '#e2bf98', 2)}
      ${egmOvenP(196, 152, 2.6)}
      ${tvSh('<rect x="60" y="112" width="70" height="8" rx="3"/>', EGM_BC.wood, 1.5)}<rect x="66" y="120" width="5" height="32" fill="${EGM_BC.woodD}"/><rect x="119" y="120" width="5" height="32" fill="${EGM_BC.woodD}"/>
      ${egmBreadP(78, 112, .55)}${egmBreadP(104, 112, .6)}
      ${tvSh('<path d="M250 150L282 104l8 4-30 44z"/>', EGM_BC.woodD, 1)}${'<g transform="rotate(-30 288 100)">' + tvSh('<ellipse cx="288" cy="100" rx="14" ry="9"/>', EGM_BC.wood, 1) + '</g>'}${egmBreadP(288, 102, .4)}
      ${[[176, 20, 7], [186, 8, 9]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" opacity=".8"/>`).join('')}`},
    {name: '一起揉麵團', at: [58, 95, 22], svg: () => `<rect width="300" height="200" fill="${EGM_BC.cream}"/><rect width="300" height="20" fill="${EGM_BC.wall}"/>
      ${tvSh('<rect x="0" y="118" width="300" height="82"/>', EGM_BC.wood, 2)}<rect x="0" y="118" width="300" height="6" fill="#dba06e"/>
      ${egmFlourP(40, 118, 2.2)}
      ${tvSh('<ellipse cx="200" cy="112" rx="34" ry="14"/>', '#f6e3c9', 1.5)}<ellipse cx="192" cy="106" rx="12" ry="4" fill="#fff" opacity=".6"/>
      ${'<g transform="rotate(-12 260 99)">' + tvSh('<rect x="232" y="94" width="56" height="10" rx="5"/>', '#e2a868', 1) + '</g>'}
      ${[[100, 70, 9], [116, 58, 6], [82, 56, 7], [130, 80, 5], [92, 86, 4]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" opacity=".75"/>`).join('')}
      ${tvSh('<rect x="226" y="40" width="64" height="5" rx="2"/>', EGM_BC.woodD, 1)}${egmBreadP(244, 40, .45)}${egmBreadP(272, 40, .45)}`},
  ],
  lines: {
    sloth: ['麵包剛出爐的時候會冒煙，我等它不冒煙，等到睡著了。', '麵包店的阿姨給我一塊試吃的，我吃了好久好久。'],
    egg: ['麵包軟軟的，很像床。', '排隊買麵包好累，看別人排就好。'],
    dog: ['好香好香！我在門口聞了一整個早上！', '我幫忙搬了一袋麵粉！搬完我變成白色的了！'],
    moodeng: ['麵團被我壓扁了。我說這是新的形狀。', '烤箱好熱，我不靠近。……我靠近了一點，聞一下。'],
    nyanko: ['這裡沒有饅頭，但是有很像饅頭的麵包。本大爺勉強接受。', '本大爺試吃了每一種。工作需要。'],
    dino: ['我躲在麵粉袋後面，出來的時候整隻都是白的，沒有人認出我。', '吼——！麵包師傅沒被嚇到，還送我一塊麵包。'],
    snoopy: ['我在麵包店門口想劇情。主角是一個很會烤麵包的英雄。', '剛出爐的麵包，香到我忘記要寫什麼。'],
    piggy: ['麵包要烤幾分鐘，我站在旁邊算過了，時間剛剛好。', '這裡的麵包比外面的大一點，價錢一樣，很划算。'],
    platy: ['師傅讓我幫忙揉麵團。我揉得很慢，師傅說慢慢揉的比較好吃。', '剛出爐的麵包好燙，我吹了好久才敢咬。'],
  },
  duo: [
    ['nyanko', 'dog', '本大爺先吃，你排後面。', '我排好了！我口水先流出來了！'],
    ['dog', 'sloth', '薯餅！麵包要出爐了！', '嗯……我在這裡等它，等它走過來。'],
    ['egg', 'moodeng', '麵團好軟，我要躺上去。', '不行！那是要烤的！……好啦，躺一下下。'],
    ['dino', 'snoopy', '我們來做恐龍形狀的麵包！', '好主意。我來寫它的故事：一隻麵包恐龍的冒險。'],
    ['piggy', 'nyanko', '你已經吃第五塊了。', '第四塊。第五塊還在嘴巴裡，不算。'],
    ['sloth', 'egg', '麵包好香喔。', '好香，不想動，很好。'],
    ['sloth', 'platy', '麵包店好暖，好想睡。', '我幫你看著烤箱。麵包好了我會叫你兩次。'],
  ],
  diary: {
    sloth: ['去了{p}。麵包很軟，我抱著睡了一下。', '從{p}回來了。身上都是麵包的味道。'],
    egg: ['{p}的麵包還可以，下次叫人買回來就好。', '去了{p}，烤箱很暖，很適合躺在旁邊。'],
    dog: ['我在{p}幫忙搬麵粉！我變成白色的狗了！', '{p}好香！我把香味帶回來了！聞聞看！'],
    moodeng: ['{p}的麵團我壓過了。壓得很平。', '在{p}吃了三個麵包。不要問第四個。'],
    nyanko: ['{p}的麵包本大爺全部評過了：圓的那種最好。', '本大爺在{p}當了一天的試吃員。肚子很滿意。'],
    dino: ['我在{p}變成一隻白色的恐龍！麵粉的錯！', '{p}的師傅做了一個恐龍麵包給我！我捨不得吃！……吃掉了。'],
    snoopy: ['{p}給了我靈感：一本關於麵包英雄的小說。', '我在{p}聞了一整天的麵包香。第二章寫好了。'],
    piggy: ['{p}的麵包價錢我記下來了，買起來很值得。', '{p}還可以。出爐的時間我抄下來了。'],
    platy: ['去了{p}。我揉的麵團烤出來歪歪的，師傅還是說很好。', '{p}好香。我留了一個小麵包，要回家跟你一人一半。'],
  },
  memo: {
    breadmagnet: ['這個麵包是磁鐵，不能吃，我確認過了。', '看到它就想起麵包店的香味。'],
    recipecard: ['這張是麵包店的食譜卡，上面畫的跟那天看到的一樣。', '照著做的話，我們也可以烤麵包嗎？'],
  },
};

/* 蛋蛋島 × 小窩 聯名第五批：圖書館四件樣品（2026-11-29，Claude B 畫的；2026-12-03 接進小窩；使用者指定第五批做圖書館）
   ─────────────────────────────────────────────────────────────────────────────

   來源：蛋蛋島第 37 章「圖書館」（181–185 關，js/mapart.js 的第 35 站）：
     地圖配色 #e9eaf2 → #efe2cf → #ead8c2，地板是木板（extra planks）；地圖物件 shelf 書架 / bookstack 書堆 / desklamp 檯燈；
     機關是票閘和籠子；劇情「我們躲雨躲到圖書館了，這裡好安靜，很適合睡午覺」；上一站是雨天小鎮，下一站的路上是一片麥田（麵包店）。
     PDF 第 10 頁：家具「書櫃、閱讀椅、讀書」，紀念品「書籤、借書卡」。

   跟小窩已有的分開：小窩已經有「櫃子」（js/data.js shelf，裡面畫了幾本書）和「史努比的寫字桌」，所以不做書櫃，
   家具做「閱讀椅」（可以坐，娃娃坐上去就是在看書），旁邊放一疊書和蛋蛋島地圖那盞檯燈。

   四件：
     A 小窩重繪   egm_readchair  閱讀椅         家具（臥室，檯燈會亮，可以坐一隻）。圓圓的單人扶手椅、椅背後面一疊書、
                                                旁邊一盞蛋蛋島地圖的檯燈（細燈桿、斜斜的燈罩），扶手上一顆龍龍蛋當聯名記號。
     B 保留造型   bookend        書堆書擋       土產。蛋蛋島地圖 bookstack 的四本書疊起來的造型（每本錯開一點、書背一道白線），下面墊一塊木頭。
     C 原風格圖案 libcard        圖書館借書卡   土產。上面印蛋蛋島地圖原本的書架和檯燈，下面幾行借書日期（用線代替）和一個圓章。
     D 旅行地點   library        圖書館         三張明信片 + 每隻兩句 + 兩隻一起 6 組 + 回家日記 + 土產回憶 + 護照章。 */

/* ---------- 小工具（新風格：色塊、沒有描邊，tvSh 影子） ---------- */
const EGM_LC = {pinks: ['#ff8fb8', '#ffb36b', '#8fc9ff', '#b99bff', '#7fd6a6', '#ffd45c'], shelf: '#b07a55', shelfIn: '#8a5a44', lampPole: '#8a7a9a', glow: '#ffe28a',
  wall: '#e9eaf2', wall2: '#efe2cf', floor: '#ead8c2', plank: '#dcc4a6', rain: '#8fb0d0', win: '#fff3c4', wood: '#c98a5a', woodD: '#a9735c'};
// 蛋蛋島地圖的書架（mapart.js shelf），原點在底部中間；書的寬高照固定的序列（地圖是隨機的）
function egmShelfP(x, y, k = 1, seed = 0){
  let s = tvSh('<rect x="-22" y="-56" width="44" height="56" rx="3"/>', EGM_LC.shelf, 1.5), n = seed;
  for (const yy of [-52, -34, -16]){
    s += `<rect x="-19" y="${yy}" width="38" height="15" fill="${EGM_LC.shelfIn}"/>`;
    let bx = -18;
    while (bx < 15){ const w = 4 + (n * 7 % 4), hh = 10 + (n * 5 % 5); s += `<rect x="${bx}" y="${yy + 15 - hh}" width="${w}" height="${hh}" rx="1" fill="${EGM_LC.pinks[n % 6]}"/>`; bx += w + 1; n++; }
  }
  return `<g transform="translate(${x} ${y}) scale(${k})">${s}</g>`;
}
// 蛋蛋島地圖的書堆（mapart.js bookstack）：四本書，原點在底部中間
const egmBookStackP = (x, y, k = 1, seed = 0) => {
  let s = '', yy = 0;
  for (let i = 0; i < 4; i++){ const w = 26 + ((seed + i) * 5 % 8), h = 6 + ((seed + i) % 3), dx = ((seed + i) * 3 % 6) - 3, c = EGM_LC.pinks[(seed + i * 2) % 6];
    s += tvSh(`<rect x="${-w / 2 + dx}" y="${yy - h}" width="${w}" height="${h}" rx="2"/>`, c, .8) + `<rect x="${w / 2 + dx - 3}" y="${yy - h + 1.500}" width="2" height="${h - 3}" fill="#fff" opacity=".7"/>`; yy -= h; }
  return `<g transform="translate(${x} ${y}) scale(${k})">${s}</g>`;
};
// 蛋蛋島地圖的檯燈（mapart.js desklamp），原點在底部中間
const egmDeskLampP = (x, y, k = 1, c = '#7fd6a6', glow = true) => `<g transform="translate(${x} ${y}) scale(${k})">${glow ? `<path d="M14-30L4 0" stroke="${EGM_LC.glow}" stroke-width="16" opacity=".22"/>` : ''}`
  + `<ellipse cx="0" cy="-3" rx="11" ry="3.500" fill="${EGM_LC.lampPole}"/><path d="M0-3L-6-26L8-38" stroke="${EGM_LC.lampPole}" stroke-width="3.500" fill="none" stroke-linecap="round"/><path d="M2-44L18-34L10-28Z" fill="${c}"/></g>`;

/* ---------- A：閱讀椅（家具） ----------
   LINK-03：itemId egm_readchair｜來源 collab:egg/library（蛋蛋島第 37 章）｜vb 96×86、w 26（沙發 36、蛋椅 20）｜放地上
   ｜seats 一個位子（坐墊中間）｜glow 在檯燈下面｜一般圖層｜gift: 1｜取得：第 185 關過關送（egg-library-185）。 */
Object.assign(EGM_FURN, {
  egm_readchair: {room: 'bed', name: '閱讀椅', gift: 1, collab: 'egg', egL: 185, egCh: '圖書館', theme: 'library', vb: [96, 86], w: 26, seats: [[.4, .58]], glow: [.86, .3], svg: () => `
    <path d="M80 80V35.400L71.300 19L74.700 17L84 33.600V80z" fill="#a99bc0" ${st('#8a7a9a', 1.400)}/><ellipse cx="82" cy="80" rx="9" ry="3" fill="#cbbfff" ${st('#8a7a9a', 1.600)}/>
    <path d="M66 10L88 20L78 26Z" fill="#a8e6cf" ${st('#5cb592', 1.800)}/>
    ${[[52, 0, '#ff9cc8', '#e0609d', 22], [50, 7, '#8fd3ef', '#3f97c4', 26], [54, 14, '#ffd75e', '#d99a00', 20]].map(([x0, dy, f, s2, w]) => `<rect x="${x0}" y="${48 + dy}" width="${w}" height="7" rx="2" fill="${f}" ${st(s2, 1.400)}/>`).join('')}
    <rect x="12" y="74" width="6" height="9" rx="2" fill="#c98f56" ${st('#9a6431', 1.400)}/><rect x="56" y="74" width="6" height="9" rx="2" fill="#c98f56" ${st('#9a6431', 1.400)}/>
    <path d="M14 24Q14 8 37 8Q60 8 60 24V54H14Z" fill="#cbbfff" ${st('#9d8fe0', 2.400)}/>
    <path d="M24 16Q37 12 50 16" ${st('#e2dbff', 2.400)} fill="none"/>
    <rect x="12" y="50" width="50" height="24" rx="8" fill="#e2dbff" ${st('#9d8fe0', 2.200)}/>
    <rect x="4" y="36" width="14" height="38" rx="7" fill="#cbbfff" ${st('#9d8fe0', 2.200)}/><rect x="56" y="36" width="14" height="38" rx="7" fill="#cbbfff" ${st('#9d8fe0', 2.200)}/>
    ${egmEgg(11, 31, .42)}
    <path d="M28 46h18v6H28z" fill="#fff" ${st('#ff9cc8', 1.400)}/><path d="M37 46v6" ${st('#ff9cc8', 1.200)} fill="none"/>`},
});

/* ---------- B、C：土產 ---------- */
const EGM_LIB_SV = {
  // B 書堆書擋：蛋蛋島地圖 bookstack 的四本書，下面墊一塊木頭
  bookend: {name: '書堆書擋', unit: '一個', vb: [40, 36], w: 8, svg: () =>
    tvSh('<rect x="4" y="29" width="32" height="5" rx="2"/>', EGM_LC.wood, 1) + egmBookStackP(20, 29, .82, 1)},
  // C 圖書館借書卡：上面印蛋蛋島地圖原本的書架和檯燈，下面幾行日期和一個圓章
  libcard: {name: '圖書館借書卡', unit: '一張', vb: [34, 42], w: 7, svg: () =>
    tvSh('<rect x="4" y="3" width="26" height="36" rx="2"/>', '#fbf6ea', 1.2) + `<rect x="6" y="5" width="22" height="15" rx="1.500" fill="${EGM_LC.wall2}"/>`
    + egmShelfP(14, 19.500, .24, 2) + egmDeskLampP(24, 19.500, .3, '#ff8fb8', false)
    + [24, 28, 32, 36].map(y => `<path d="M7 ${y}H27" stroke="#d9c29c" stroke-width="1" opacity=".8"/>`).join('')
    + '<rect x="8" y="25.200" width="9" height="1.600" rx=".8" fill="#8fb0d0"/><rect x="8" y="29.200" width="7" height="1.600" rx=".8" fill="#8fb0d0"/>'
    + '<circle cx="23" cy="31" r="4.200" fill="none" stroke="#ff8a66" stroke-width="1.200" opacity=".85"/><path d="M21 31.400l1.400 1.400 2.600-2.800" fill="none" stroke="#ff8a66" stroke-width="1.100" stroke-linecap="round"/>'},
};

/* ---------- D：旅行地點「圖書館」（格式同 collab-moon.js 的 EGM_TRIP.moonisle） ---------- */
EGM_TRIP.library = {name: '圖書館', short: '圖書館', country: '蛋蛋島', city: '第 35 站', collab: 'egg', fav: ['snoopy', 'sloth'],
  // 護照上的章（24×24，currentColor）：一本打開的書
  stamp: '<path d="M12 7C9 5 5.500 4.800 3 5.500V18.500C5.500 17.800 9 18 12 20C15 18 18.500 17.800 21 18.500V5.500C18.500 4.800 15 5 12 7Z" fill="none" stroke="currentColor" stroke-width="1.600" stroke-linejoin="round"/>'
    + '<path d="M12 7V20" stroke="currentColor" stroke-width="1.300"/><path d="M5.500 9.500c1.800-.400 3.400-.200 4.600.500M5.500 12.500c1.800-.400 3.400-.200 4.600.500M13.900 10c1.200-.700 2.800-.900 4.600-.500" fill="none" stroke="currentColor" stroke-width="1.100" stroke-linecap="round"/>',
  sv: EGM_LIB_SV,
  cards: [
    {name: '躲雨躲進圖書館', at: [76, 95, 22], svg: () => `<rect width="300" height="200" fill="#d5dfea"/><rect width="300" height="64" fill="#aebccd"/>
      ${typeof egmRainCloud === 'function' ? egmRainCloud(20, 34, 1.2) + egmRainCloud(210, 26, 1.4) : tvCloud(20, 34, 1) + tvCloud(210, 26, 1.2)}
      ${Array.from({length: 26}, (_, i) => { const x = (i * 41 + 9) % 300, y = 50 + (i * 31) % 120; return `<path d="M${x} ${y}l-4 10" stroke="${EGM_LC.rain}" stroke-width="1.800" stroke-linecap="round" opacity=".6"/>`; }).join('')}
      ${tvSh('<rect x="0" y="152" width="300" height="48"/>', '#c3ccd8', 2)}
      ${tvSh('<path d="M70 62L150 30L230 62z"/>', '#b07a55', 2)}${tvSh('<rect x="76" y="62" width="148" height="92"/>', '#f6ead6', 2)}
      ${[92, 124, 176, 208].map(x => `<rect x="${x - 4}" y="66" width="8" height="88" fill="#e8d6ba"/>`).join('')}
      ${[[100, 78], [184, 78]].map(([x, y]) => tvSh(`<path d="M${x} ${y + 42}V${y + 14}A14 14 0 0 1 ${x + 28} ${y + 14}V${y + 42}z"/>`, EGM_LC.win, 1) + `<path d="M${x + 14} ${y}V${y + 42}M${x} ${y + 24}H${x + 28}" stroke="#e8c98a" stroke-width="2"/>`).join('')}
      ${tvSh('<path d="M138 154V116A12 12 0 0 1 162 116V154z"/>', '#8a5a44', 1.5)}
      ${tvSh('<rect x="122" y="44" width="56" height="12" rx="3"/>', '#fbf6ea', 1)}${egmBookStackP(150, 55, .28, 3)}
      ${tvSh('<path d="M112 152q8-16 16 0z"/>', '#ff8fb8', 1)}<rect x="119.500" y="140" width="1.600" height="14" fill="#a5657f"/>`},
    {name: '書架之間', at: [28, 96, 21], svg: () => `<rect width="300" height="200" fill="${EGM_LC.wall2}"/>
      ${tvSh('<rect x="0" y="160" width="300" height="40"/>', EGM_LC.floor, 2)}${[0, 1, 2, 3, 4, 5].map(i => `<path d="M${i * 60} 160V200" stroke="${EGM_LC.plank}" stroke-width="2"/>`).join('')}
      ${egmShelfP(150, 160, 2.6, 0)}${egmShelfP(260, 160, 2, 5)}
      ${tvSh('<path d="M196 160L214 40h6L204 160z"/>', EGM_LC.wood, 1)}${tvSh('<path d="M210 160L228 40h6L218 160z"/>', EGM_LC.wood, 1)}${[60, 84, 108, 132, 152].map(y => `<path d="M${200 + (160 - y) * .15} ${y}h16" stroke="${EGM_LC.woodD}" stroke-width="3" stroke-linecap="round"/>`).join('')}
      ${egmBookStackP(82, 160, .9, 4)}${egmDeskLampP(282, 92, 1.1, '#ffd45c')}`},
    {name: '窗邊的午睡', at: [62, 95, 22], svg: () => `<rect width="300" height="200" fill="${EGM_LC.wall}"/>
      ${tvSh('<rect x="150" y="20" width="124" height="92" rx="4"/>', '#fbf6ea', 1.5)}<rect x="158" y="28" width="108" height="76" fill="#cfe0f2"/>
      <rect x="158" y="76" width="108" height="28" fill="#e9c46a"/>${typeof egmWheat === 'function' ? Array.from({length: 11}, (_, i) => egmWheat(162 + i * 10, 102, 16 + (i % 3) * 4, i % 2 ? '#d9a83a' : '#f0d27a')).join('') : ''}
      <path d="M212 28V104M158 66H266" stroke="#fbf6ea" stroke-width="4"/>
      <path d="M210 112L120 200H190L250 112z" fill="#fff3c4" opacity=".45"/>
      ${tvSh('<rect x="0" y="146" width="300" height="54"/>', EGM_LC.floor, 2)}
      ${tvSh('<rect x="18" y="118" width="150" height="10" rx="3"/>', EGM_LC.wood, 1.5)}<rect x="28" y="128" width="8" height="40" fill="${EGM_LC.woodD}"/><rect x="150" y="128" width="8" height="40" fill="${EGM_LC.woodD}"/>
      ${tvSh('<path d="M60 118Q76 108 92 116Q108 108 124 118z"/>', '#fbf6ea', 1)}<path d="M92 116V118" stroke="#d9c29c" stroke-width="2"/>${[0, 1, 2].map(i => `<path d="M${66 + i * 6} ${115 - i}h${16 - i * 2}M${98 + i * 6} ${115 - i}h${16 - i * 2}" stroke="#d9c29c" stroke-width="1" opacity=".8"/>`).join('')}
      ${egmDeskLampP(40, 118, 1, '#ff8fb8')}${egmBookStackP(140, 118, .7, 2)}`},
  ],
  lines: {
    sloth: ['圖書館好安靜，我翻了一頁就睡著了。醒來書還在同一頁。', '躲雨躲進來的，雨停了我還不想走。'],
    egg: ['書很重，看封面就好。', '這裡大家都很安靜。我最擅長安靜。'],
    dog: ['我想汪一聲，可是這裡要小聲。我用氣音汪了一下！', '書架好高好高！我找到一本有狗狗的書！'],
    moodeng: ['我想跳，可是這裡不能跳。我在心裡跳了很多下。', '有一本書講河馬。牠沒有我可愛。'],
    nyanko: ['本大爺看了一本點心大全。看完更餓了。', '借書卡要寫名字。本大爺寫了很大的字。'],
    dino: ['我躲在書架後面，等了好久，大家都在看書，沒有人來找我。', '我找到一本恐龍的書！裡面沒有我。我覺得應該要有。'],
    snoopy: ['這裡的每一本書我都想寫一本。先從第一句開始。', '我坐在窗邊寫小說，寫了一頁，翻到後面發現是別人的書。'],
    piggy: ['書照順序排好了。只有一本放錯，我幫它放回去了。', '借書要記得還。還書的日子我記在肚子裡。'],
    platy: ['我找到一本講鴨嘴獸的書。原來我們會下蛋，我自己都不知道。', '外面下雨，我坐在窗邊看雨滴在玻璃上跑。'],
  },
  duo: [
    ['snoopy', 'sloth', '我在寫一本關於圖書館的小說。', '那我在裡面睡午覺可以嗎？'],
    ['dog', 'egg', '這本書好好看！你要不要看！', '你唸給我聽。小聲一點。'],
    ['nyanko', 'piggy', '本大爺要借點心大全。', '那本你已經借三次了。'],
    ['dino', 'moodeng', '我們來比賽誰先找到恐龍的書！', '找到了！……這是河馬的書。也很好。'],
    ['piggy', 'snoopy', '你借的書都超過還書的日子了。', '偉大的作家需要多一點時間。'],
    ['sloth', 'dog', '這裡好安靜喔。', '嗯！我很安靜！……汪。對不起。'],
    ['snoopy', 'platy', '圖書館要安靜。我寫字太大聲了嗎？', '不會。我在聽雨，聽不到你的筆。'],
  ],
  diary: {
    sloth: ['去了{p}。看了一頁書，又睡了一個午覺，好充實喔。', '從{p}回來了。書的味道很好聞。'],
    egg: ['{p}很安靜，很適合躺著。', '去了{p}，書很多，我只看了封面。'],
    dog: ['我在{p}很小聲！一整天都很小聲！只有汪了一次！', '{p}有一本狗狗的書！我記住牠的名字了！'],
    moodeng: ['{p}不能跳，我忍住了，很厲害吧！', '在{p}看了一本河馬的書。我比較可愛。'],
    nyanko: ['{p}的點心書本大爺全部看過了。肚子更餓了。', '本大爺在{p}睡了一個午覺，拿書當枕頭。'],
    dino: ['我在{p}躲了一整天，書架後面很好躲。', '我跟{p}的館員說，恐龍的書可以把我寫進去。'],
    snoopy: ['{p}是作家的天堂。我寫了三行。', '我在{p}找到靈感，也找到一張空的椅子。'],
    piggy: ['{p}的書我幫忙排好了。不用謝。', '{p}還可以。安靜，而且不用錢。'],
    platy: ['去了{p}。我知道了好多鴨嘴獸的事，回來想一件一件講給你聽。', '{p}的窗邊好舒服。下雨的時候，那裡最好聽。'],
  },
  memo: {
    bookend: ['這是圖書館帶回來的書擋，可以把書排好。', '看到它就想起那天的書架。'],
    libcard: ['借書卡上蓋了蛋蛋島圖書館的章。', '上面的名字是我寫的，寫得有點歪。'],
  },
};

/* 蛋蛋島 × 小窩 聯名第六批：美術教室四件樣品（2026-11-29，Claude B 畫的；2026-12-03 接進小窩；使用者指定第六批做美術教室）
   ─────────────────────────────────────────────────────────────────────────────

   來源：蛋蛋島第 39 章「美術教室」（191–195 關，js/mapart.js 的第 37 站）：
     地圖配色 #f8dfc0 → #fdf1e4 → #f3ecfb → #ecf3fb；地圖物件 easel 畫架 / palette 調色盤 / crayon 蠟筆（兩個）；
     機關是訂單和保鮮膜禮物；劇情「顏料到處都是。不想收。」「汪！我們幫老師把作品訂單做完！我的腳印也算作品對不對？」；
     地圖上一站是麵包店（「麵包店樓上是美術教室」，中間用蠟筆接起來），下一站「顏料滴下來，變成冰淇淋」。
     PDF 第 10 頁：家具「畫架、畫桌、畫畫」，紀念品「娃娃畫作、顏料盒」。

   小窩目前沒有任何畫畫的家具（只有牆上的「相框」「全家福相框牆」），撞題少。

   四件：
     A 小窩重繪   egm_easel   畫架       家具（客廳）。三隻腳的木頭畫架，畫布上畫著蛋蛋島（海、小島、島上一顆有點點的龍龍蛋、太陽），
                                         架子上掛一塊調色盤、底下一杯畫筆。
     B 保留造型   crayonbox   蠟筆盒     土產。紙盒裡站著五根蛋蛋島地圖 crayon 造型的蠟筆（筆身、尖頭、一圈白色包裝紙）。
     C 原風格圖案 dollart     娃娃畫作   土產。小木框裡一張圖畫紙，畫的是蛋蛋島地圖原本的「蛋寶寶」（egg）和「薯餅」（hashbrown），旁邊一個太陽。
     D 旅行地點   artclass    美術教室   三張明信片 + 每隻兩句 + 兩隻一起 6 組 + 回家日記 + 土產回憶 + 護照章。 */

/* ---------- 小工具（新風格：色塊、沒有描邊，tvSh 影子） ---------- */
const EGM_AC = {wood: '#b07a55', woodL: '#d9a77a', canvas: '#fff', canvasE: '#e6d3b4', wall: '#fdf1e4', wall2: '#f3ecfb', floor: '#ecdcc8',
  paints: ['#ff6b8a', '#ffd45c', '#5bb8ff', '#7fd6a6', '#b99bff'], palette: '#f3d7b0'};
// 蛋蛋島地圖的畫架（mapart.js easel），原點在底部中間；畫布上的圖案可以換（inner：畫在 -17,-46 起 34×28 的範圍裡）
const egmEaselP = (x, y, k = 1, inner = '') => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-14 0L-2-50M14 0L2-50M0-12V0" stroke="${EGM_AC.wood}" stroke-width="3.500" stroke-linecap="round"/>`
  + tvSh('<rect x="-17" y="-46" width="34" height="28" rx="2"/>', EGM_AC.canvas, 1) + `<rect x="-17" y="-46" width="34" height="28" rx="2" fill="none" stroke="${EGM_AC.canvasE}" stroke-width="2"/>`
  + (inner || '<circle cx="-6" cy="-34" r="5" fill="#ff8fb8"/><path d="M-12-24Q-2-34 6-26T14-30" stroke="#8fc9ff" stroke-width="3" fill="none" stroke-linecap="round"/>')
  + `<rect x="-17" y="-20" width="34" height="3" rx="1.500" fill="${EGM_AC.wood}"/></g>`;
// 蛋蛋島地圖的調色盤（mapart.js palette），原點在底部中間
const egmPaletteP = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})">` + tvSh('<path d="M-20-8Q-22-24 0-24Q22-24 20-10Q18-2 8-6Q2-8 0-2Q-4 4-14 0Q-20-2-20-8Z"/>', EGM_AC.palette, 1)
  + [['#ff6b8a', -12, -16], ['#ffd45c', -2, -19], ['#5bb8ff', 9, -17], ['#7fd6a6', 13, -10]].map(([c, cx, cy]) => `<circle cx="${cx}" cy="${cy}" r="3.600" fill="${c}"/>`).join('') + '<ellipse cx="-8" cy="-6" rx="3.500" ry="2.500" fill="#fff" opacity=".7"/></g>';
// 蛋蛋島地圖的蠟筆（mapart.js crayon），中心在筆身中間，deg 轉幾度
const egmCrayonP = (x, y, k, deg, c) => `<g transform="translate(${x} ${y}) rotate(${deg}) scale(${k})"><rect x="-14" y="-4" width="24" height="8" rx="2" fill="${c}"/><path d="M10-4L18 0L10 4Z" fill="${c}"/><rect x="-8" y="-4" width="10" height="8" fill="#fff" opacity=".55"/></g>`;
// 蛋蛋島地圖的蛋寶寶（mapart.js egg）和薯餅（hashbrown），原點在底部中間
const egmEggFaceP = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})"><ellipse cx="0" cy="-19" rx="14" ry="19" fill="#fffaf0"/><ellipse cx="-5" cy="-26" rx="3.500" ry="6" fill="#fff"/><circle cx="-5" cy="-17" r="1.600" fill="#6b2d4a"/><circle cx="5" cy="-17" r="1.600" fill="#6b2d4a"/><ellipse cx="-8" cy="-12" rx="3" ry="2" fill="#ffb3c9"/><ellipse cx="8" cy="-12" rx="3" ry="2" fill="#ffb3c9"/></g>`;
const egmArtHashP = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})"><rect x="-21" y="-20" width="42" height="20" rx="9" fill="#d98f2b"/><rect x="-21" y="-25" width="42" height="21" rx="9" fill="#f6bd4f"/>`
  + [[-12, -17], [-3, -20], [7, -15], [13, -20], [-8, -10], [3, -10]].map(([cx, cy]) => `<circle cx="${cx}" cy="${cy}" r="1.600" fill="#c97a1c"/>`).join('') + '<rect x="-15" y="-23" width="16" height="3" rx="1.500" fill="#fff1c4" opacity=".8"/></g>';
// 蛋蛋島地圖的腳印（mapart.js paw，地圖上是淡淡的），這裡給顏色
const egmPawP = (x, y, k, deg, c) => `<g transform="translate(${x} ${y}) rotate(${deg}) scale(${k})" fill="${c}"><ellipse cx="0" cy="-7" rx="8" ry="6.500"/><circle cx="-9" cy="-16" r="3.500"/><circle cx="-3" cy="-20" r="3.500"/><circle cx="3" cy="-20" r="3.500"/><circle cx="9" cy="-16" r="3.500"/></g>`;
// 一灘顏料
const egmSplat = (x, y, r, c) => `<path d="M${x - r} ${y}c0-${r * .7} ${r * .5}-${r} ${r}-${r * .8}s${r * .9}${r * .2} ${r} ${r * .6}-${r * .2} ${r}-${r * .9} ${r * .9}-${r * 1.1}-${r * .1}-${r * 1.1}-${r * .7}z" fill="${c}"/><circle cx="${x + r * 1.4}" cy="${y - r * .6}" r="${r * .22}" fill="${c}"/><circle cx="${x - r * 1.3}" cy="${y + r * .4}" r="${r * .16}" fill="${c}"/>`;

/* ---------- A：畫架（家具） ----------
   LINK-03：itemId egm_easel｜來源 collab:egg/art（蛋蛋島第 39 章）｜vb 72×100、w 18｜放地上｜不能坐、不會亮｜一般圖層
   ｜gift: 1｜取得：第 195 關過關送（egg-art-195）。 */
Object.assign(EGM_FURN, {
  egm_easel: {room: 'living', name: '畫架', gift: 1, collab: 'egg', egL: 195, egCh: '美術教室', theme: 'art', vb: [72, 100], w: 18, svg: () => `
    <path d="M11 96L27.500 12h5L17 96z" fill="#c98f56" ${st('#9a6431', 1.600)}/><path d="M61 96L44.500 12h-5L55 96z" fill="#c98f56" ${st('#9a6431', 1.600)}/>
    <rect x="33.500" y="58" width="5" height="38" rx="2" fill="#c98f56" ${st('#9a6431', 1.600)}/>
    <rect x="10" y="10" width="52" height="42" rx="3" fill="#fff" ${st('#e0a85a', 2.400)}/>
    <rect x="14" y="14" width="44" height="34" rx="2" fill="#bfe8ff"/>
    <path d="M14 38q11-4 22 0t22 0V48H14z" fill="#8fd3ef"/>
    <path d="M22 40Q30 28 44 32Q52 34 54 40z" fill="#b8e986" ${st('#78b84a', 1.400)}/>
    ${egmEgg(37, 32, .48)}
    <circle cx="20" cy="21" r="4" fill="#ffd75e"/>
    <rect x="6" y="52" width="60" height="6" rx="3" fill="#e2a868" ${st('#9a6431', 1.800)}/>
    <path d="M58 62Q66 60 66 68Q66 76 58 74Q54 73 54 70Q50 70 50 66Q52 62 58 62Z" fill="#f3d7b0" ${st('#c98f56', 1.600)}/>
    <circle cx="57" cy="66" r="1.800" fill="#ff6b8a"/><circle cx="61" cy="68" r="1.800" fill="#5bb8ff"/><circle cx="58" cy="71" r="1.700" fill="#ffd45c"/>
    <path d="M22 84h10l-1.500 11h-7z" fill="#8fd3ef" ${st('#3f97c4', 1.600)}/><path d="M25 84l-3-12M29 84l2-14" ${st('#c98f56', 1.800)} fill="none"/><circle cx="22" cy="71" r="1.800" fill="#ff9cc8"/><circle cx="31" cy="69" r="1.800" fill="#ffd75e"/>`},
});

/* ---------- B、C：土產 ---------- */
const EGM_ART_SV = {
  // B 蠟筆盒：紙盒裡站著五根蛋蛋島 crayon 造型的蠟筆
  crayonbox: {name: '蠟筆盒', unit: '一盒', vb: [38, 40], w: 8, svg: () =>
    EGM_AC.paints.map((c, i) => egmCrayonP(9 + i * 5, 14 + (i % 2) * 3, .62, -90, c)).join('')
    + tvSh('<path d="M4 18h30v18a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z"/>', '#ffd45c', 1.2) + '<rect x="4" y="18" width="30" height="5" fill="#ffb02e"/>'
    + '<path d="M10 30q4-4 8 0t8 0" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/>'},
  // C 娃娃畫作：小木框裡一張圖畫紙，畫蛋蛋島地圖原本的蛋寶寶和薯餅，旁邊一個太陽（形狀照抄 mapart.js）
  dollart: {name: '娃娃畫作', unit: '一張', vb: [40, 38], w: 8, svg: () =>
    tvSh('<path d="M14 36l6-10 6 10z"/>', EGM_AC.wood, 1) + tvSh('<rect x="3" y="3" width="34" height="27" rx="2"/>', EGM_AC.woodL, 1.2)
    + '<rect x="6" y="6" width="28" height="21" rx="1" fill="#fffdf6"/><rect x="6" y="21" width="28" height="6" fill="#d4f1bd"/>'
    + egmEggFaceP(14, 25, .4) + egmArtHashP(26, 25, .3) + '<circle cx="29" cy="10.500" r="2.600" fill="#ffd45c"/>'
    + '<path d="M29 6.500v-1M33 10.500h1M24.500 10.500h-1" stroke="#ffd45c" stroke-width=".9" stroke-linecap="round"/>'},
};

/* ---------- D：旅行地點「美術教室」（格式同 collab-moon.js 的 EGM_TRIP.moonisle） ---------- */
EGM_TRIP.artclass = {name: '美術教室', short: '美術教室', country: '蛋蛋島', city: '第 37 站', collab: 'egg', fav: ['dog', 'dino'],
  // 護照上的章（24×24，currentColor）：調色盤 + 一支畫筆
  stamp: '<path d="M3.500 13Q3 5.500 12 5.500Q20.500 5.500 20 11.500Q19.500 15 15.500 13.500Q13 12.800 12.500 15.500Q12 18.500 7.500 17.800Q3.800 17 3.500 13Z" fill="none" stroke="currentColor" stroke-width="1.600" stroke-linejoin="round"/>'
    + '<circle cx="8" cy="10" r="1.300" fill="currentColor"/><circle cx="12" cy="8.800" r="1.300" fill="currentColor"/><circle cx="16" cy="9.600" r="1.300" fill="currentColor"/>'
    + '<path d="M14 21l6-8" stroke="currentColor" stroke-width="1.600" stroke-linecap="round"/><path d="M19.500 13.500l1.500-2" stroke="currentColor" stroke-width="2.600" stroke-linecap="round"/>',
  sv: EGM_ART_SV,
  cards: [
    {name: '畫架排排站', at: [76, 95, 22], svg: () => `<rect width="300" height="200" fill="${EGM_AC.wall}"/>
      ${tvSh('<rect x="18" y="18" width="80" height="62" rx="3"/>', '#fbf6ea', 1.5)}<rect x="24" y="24" width="68" height="50" fill="#cfe0f2"/><path d="M58 24V74M24 49H92" stroke="#fbf6ea" stroke-width="3"/>
      <path d="M92 78L150 200H210L120 78z" fill="#fff3c4" opacity=".4"/>
      ${[[130, 22, '#ff8fb8'], [176, 30, '#8fc9ff'], [222, 20, '#ffd45c'], [262, 34, '#7fd6a6']].map(([x, y, c], i) => tvSh(`<rect x="${x}" y="${y}" width="30" height="24" rx="1"/>`, '#fffdf6', 1) + `<circle cx="${x + 10}" cy="${y + 10}" r="5" fill="${c}"/><path d="M${x + 4} ${y + 20}q8-6 22 0" stroke="${EGM_AC.paints[(i + 2) % 5]}" stroke-width="2.400" fill="none" stroke-linecap="round"/>`).join('')}
      ${tvSh('<rect x="0" y="156" width="300" height="44"/>', EGM_AC.floor, 2)}
      ${egmEaselP(120, 168, 1.7)}${egmEaselP(180, 164, 1.5, `<g transform="translate(0 -32) scale(.5)">${egmEggFaceP(0, 19, 1)}</g>`)}${egmEaselP(236, 168, 1.7, '<path d="M-14-26q7-10 14 0t14 0" stroke="#7fd6a6" stroke-width="3" fill="none"/><circle cx="8" cy="-38" r="4" fill="#ffd45c"/>')}
      ${egmPaletteP(52, 182, 1.2)}`},
    {name: '顏料打翻了', at: [26, 96, 21], svg: () => `<rect width="300" height="200" fill="${EGM_AC.wall2}"/>
      ${tvSh('<rect x="0" y="112" width="300" height="88"/>', EGM_AC.floor, 2)}
      ${egmSplat(150, 150, 22, '#5bb8ff')}${egmSplat(210, 176, 16, '#ff6b8a')}${egmSplat(250, 136, 14, '#ffd45c')}
      ${[[162, 170, '#5bb8ff'], [186, 158, '#5bb8ff'], [208, 146, '#7fd6a6'], [232, 160, '#ff6b8a'], [256, 178, '#ffd45c'], [276, 160, '#b99bff']].map(([x, y, c], i) => egmPawP(x, y, .9, 60 + (i % 2) * 20, c)).join('')}
      ${tvSh('<path d="M110 132l18-10 10 16-18 10z"/>', '#fbf6ea', 1.2)}<path d="M128 122l10 16" stroke="#5bb8ff" stroke-width="4"/>
      ${tvSh('<rect x="232" y="92" width="22" height="24" rx="3"/>', '#fbf6ea', 1.2)}<rect x="232" y="92" width="22" height="7" fill="#ff6b8a"/>
      ${egmCrayonP(70, 170, 1.2, -20, '#ff6b8a')}${egmCrayonP(92, 186, 1.2, 15, '#7fd6a6')}
      ${tvSh('<rect x="20" y="30" width="56" height="40" rx="2"/>', '#fffdf6', 1.2)}${egmPawP(40, 60, .9, -10, '#5bb8ff')}${egmPawP(58, 52, .8, 10, '#ff6b8a')}`},
    {name: '作品展', at: [62, 95, 22], svg: () => `<rect width="300" height="200" fill="${EGM_AC.wall}"/><rect y="52" width="300" height="4" fill="#ecd7b8"/>
      ${[[24, 60, 60, 46, 'egg'], [104, 64, 56, 42, 'hash'], [180, 58, 70, 50, 'island'], [266, 66, 26, 34, 'crayon']].map(([x, y, w, h, kind]) => tvSh(`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2"/>`, EGM_AC.woodL, 1.5) + `<rect x="${x + 3}" y="${y + 3}" width="${w - 6}" height="${h - 6}" fill="#fffdf6"/>`
        + (kind === 'egg' ? egmEggFaceP(x + w / 2, y + h - 5, .9) : kind === 'hash' ? egmArtHashP(x + w / 2, y + h - 8, .9) : kind === 'island' ? `<rect x="${x + 3}" y="${y + h - 18}" width="${w - 6}" height="15" fill="#8fd3ef"/><path d="M${x + 14} ${y + h - 16}Q${x + w / 2} ${y + 14} ${x + w - 14} ${y + h - 16}z" fill="#b8e986"/><circle cx="${x + w - 14}" cy="${y + 14}" r="5" fill="#ffd45c"/>` : egmCrayonP(x + w / 2, y + h / 2, .7, -60, '#b99bff'))
        + `<path d="M${x + w / 2 - 5} ${y - 2}L${x + w / 2} ${y - 10}L${x + w / 2 + 5} ${y - 2}" stroke="#a5657f" stroke-width="1.400" fill="none"/>`).join('')}
      <circle cx="96" cy="104" r="6" fill="#ffd45c"/><path d="M93 108l-3 10 6-4 6 4-3-10" fill="#ff6b8a"/>
      ${tvSh('<rect x="0" y="152" width="300" height="48"/>', EGM_AC.floor, 2)}
      ${tvSh('<rect x="40" y="138" width="110" height="10" rx="4"/>', EGM_AC.wood, 1.5)}<rect x="50" y="148" width="7" height="20" fill="#8a5a44"/><rect x="133" y="148" width="7" height="20" fill="#8a5a44"/>`},
  ],
  lines: {
    sloth: ['我畫了一朵雲，畫得很慢，畫完的時候外面的雲已經飄走了。', '老師說我的畫很安靜。我覺得是在稱讚我。'],
    egg: ['我畫了一條躺著的線。', '畫畫要站著。我坐著畫。'],
    dog: ['我踩到顏料了！地上都是我的腳印！老師說這也是作品！', '我畫了家裡的門口！我每天都在那裡等！'],
    moodeng: ['我把顏料噴到牆上了。大家說很有氣勢。哼，本來就是。', '我畫了一隻河馬，張大嘴巴，很兇，很可愛。'],
    nyanko: ['本大爺畫了饅頭。畫完就餓了。', '有人說本大爺的畫像普通的貓。本大爺不想再畫了。……再畫一張。'],
    dino: ['我在每個人的畫裡偷偷加了一隻恐龍！剛剛不是我！', '吼——！我畫了一隻很大的恐龍，大到紙不夠，畫到桌子上了。'],
    snoopy: ['我畫了小說的封面。小說還沒寫，封面先好了。', '老師問我畫的是什麼，我說是一架飛機，在跟紅色的對手打仗。'],
    piggy: ['我的畫每一格都用尺量過。老師說太整齊了。我說這叫風格。', '顏料一盒多少錢我問過了。我決定省著用。'],
    platy: ['我畫了家裡的浴缸，畫得很圓。老師問是不是碗，我說是浴缸，老師說很好。', '洗筆的水桶裡有好多顏色。我一直看，捨不得倒掉。'],
  },
  duo: [
    ['dog', 'dino', '你看你看！我的腳印是藍色的！', '我的是綠色的！我們來排成一條路！'],
    ['snoopy', 'sloth', '我來畫你，你不要動喔。', '好啊，我最擅長不動了。'],
    ['egg', 'moodeng', '顏料噴到我了。', '對不起！……你變得比較好看了。'],
    ['nyanko', 'piggy', '本大爺的畫要放在最中間。', '中間那格是我量好的，你放旁邊。'],
    ['dino', 'snoopy', '我在你的飛機旁邊加了一隻恐龍！', '好吧。牠現在是副駕駛。'],
    ['sloth', 'egg', '我們畫什麼好呢？', '畫床。'],
    ['moodeng', 'platy', '洗筆的水桶好多顏色！我可以跳進去嗎？', '不行……那一桶我還沒看完。'],
  ],
  diary: {
    sloth: ['去了{p}。畫了一朵雲，畫了一整個下午。', '從{p}回來了。手上還有一點顏料。'],
    egg: ['{p}要站著畫畫，我坐著畫。', '去了{p}，畫了一張床，這張最滿意。'],
    dog: ['我在{p}用腳印畫了一幅畫！老師說很有精神！', '{p}的顏料有好多顏色！我每一種都踩過了！'],
    moodeng: ['{p}的牆我畫過了。老師說下次用紙。', '在{p}畫了一隻很兇的河馬。是我。'],
    nyanko: ['{p}的畫本大爺全部看過了：饅頭那張最好。是本大爺畫的。', '本大爺在{p}畫了一整天。肚子比較累。'],
    dino: ['我在{p}的每張畫裡都藏了一隻恐龍！還沒有人發現！', '{p}的紙太小了，我的恐龍畫不下。'],
    snoopy: ['我在{p}畫好了小說的封面，內容下次再寫。', '我在{p}畫了一架飛機。它飛得很好，在紙上。'],
    piggy: ['{p}的畫我都排整齊了。', '{p}還可以。顏料沒有浪費。'],
    platy: ['去了{p}。我畫了一張大家的畫，每一隻都畫進去了，我在最旁邊。', '從{p}回來了。那張畫我捲起來帶回來，想貼在浴室裡。'],
  },
  memo: {
    crayonbox: ['這盒蠟筆是美術教室帶回來的，短的那根是我用的。', '打開來每一根都還是好好的。'],
    dollart: ['這張是在美術教室畫的，畫的是蛋蛋島。', '畫得有一點歪，但是大家都說很可愛。'],
  },
};

/* 蛋蛋島 × 小窩 聯名第七批：水族館四件樣品（2026-11-29，Claude B 畫的；2026-12-03 接進小窩；使用者指定第七批做水族館）
   ─────────────────────────────────────────────────────────────────────────────

   來源：蛋蛋島第 34 章「水族館」（166–170 關，js/mapart.js 的第 32 站）：
     地圖配色 #43386a（夜市的夜）→ #5f9fd0 → #7cc4e6 → #a8dcee，有一道道光（extra rays）；地圖物件 tank 魚缸 / fish 魚 / seaweed 海草 / bubble 泡泡 / coral 珊瑚；
     機關是「熱氣球穿過傳送門往上飄」；劇情「欸，魚在我們頭上游來游去，有一隻游得比我還慢」「熱氣球會穿過傳送門。就這樣。」；
     地圖上一站是燈籠夜市（「夜市走到底是海邊的碼頭」），下一站「水族館外面長滿大蕨葉」（恐龍谷）。
     PDF 第 10 頁：家具「水族箱、水母燈、看魚」，紀念品「海洋模型、紀念票」。

   跟小窩已有的分開：小窩已經有「魚缸」（js/furn3.js fishtank，客廳，魚會游）和海邊系列的「貝殼燈」，
   所以不做水族箱，家具做「水母燈」（一隻站著的水母，傘蓋是燈罩、觸手垂下來），紀念品的海洋模型做成圓玻璃罩，不是方形魚缸。

   四件：
     A 小窩重繪   egm_jellylamp  水母燈       家具（浴室，會亮）。粉藍色的水母傘蓋是燈罩，四條波浪觸手垂到圓圓的海藍色底座，
                                              旁邊兩顆泡泡，底座邊一顆龍龍蛋當聯名記號。
     B 保留造型   oceanmodel     海洋小模型   土產。木頭底座上一個圓玻璃罩，裡面是蛋蛋島地圖的珊瑚、海草和一隻小魚（形狀照抄）。
     C 原風格圖案 aquaticket     水族館紀念票 土產。一張有撕線的票，票面印蛋蛋島地圖原本的魚、泡泡、海草。
     D 旅行地點   aquarium       水族館       三張明信片 + 每隻兩句 + 兩隻一起 6 組 + 回家日記 + 土產回憶 + 護照章。 */

/* ---------- 小工具（新風格：色塊、沒有描邊，tvSh 影子） ---------- */
const EGM_QC = {deep: '#43386a', sea: '#5f9fd0', sea2: '#7cc4e6', sea3: '#a8dcee', sand: '#e8dcc0', glass: '#d6f2fb', ray: '#ffffff',
  fishes: ['#ffb36b', '#ff8fb8', '#ffd45c', '#8fe0ff'], corals: ['#ff8fa3', '#ffb36b', '#c4a3ff'], weed: '#4fbf8f', weed2: '#6fd3a2', jelly: '#ffc2e8', jelly2: '#c4a3ff'};
// 蛋蛋島地圖的魚（mapart.js fish），中心 (x, y)，flip = -1 往右游
const egmFishP = (x, y, k, c, flip = 1) => `<g transform="translate(${x} ${y}) scale(${k * flip} ${k})"><path d="M10 0L20-8V8Z" fill="${c}"/><ellipse cx="0" cy="0" rx="13" ry="9" fill="${c}"/><circle cx="-6" cy="-2" r="2" fill="#2b2b44"/><path d="M-1-6Q3 0-1 6" stroke="#fff" stroke-width="1.500" fill="none" opacity=".6"/></g>`;
// 蛋蛋島地圖的海草（seaweed）和珊瑚（coral），原點在底部
const egmWeedP = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-4 0Q-12-14-4-26T-4-52" stroke="${EGM_QC.weed}" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M6 0Q0-10 6-20T6-38" stroke="${EGM_QC.weed2}" stroke-width="4" fill="none" stroke-linecap="round"/></g>`;
const egmCoralP = (x, y, k, c) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M0 0V-22M0-14L-10-26V-34M0-20L9-30V-38M-10-26L-16-30" stroke="${c}" stroke-width="5" fill="none" stroke-linecap="round"/></g>`;
// 蛋蛋島地圖的泡泡（bubble），中心 (x, y)
const egmBubbleP = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" fill-opacity=".18" stroke="#fff" stroke-width="${Math.max(1, r * .22)}" opacity=".85"/><circle cx="${x - r * .3}" cy="${y - r * .3}" r="${Math.max(.8, r * .22)}" fill="#fff"/>`;
// 一隻水母（新風格），傘頂中心 (x, y)
const egmJellyP = (x, y, k, c) => `<g transform="translate(${x} ${y}) scale(${k})"><circle cx="0" cy="6" r="22" fill="${c}" opacity=".18"/>`
  + [-8, -3, 3, 8].map((tx, i) => `<path d="M${tx} 8q${i % 2 ? 4 : -4} 8 0 14t0 14" stroke="${c}" stroke-width="2.400" fill="none" stroke-linecap="round" opacity=".85"/>`).join('')
  + `<path d="M-13 9Q-13-9 0-9Q13-9 13 9Q9 6 6.500 9Q3 6 0 9Q-3 6-6.500 9Q-9 6-13 9Z" fill="${c}"/><ellipse cx="-4" cy="-3" rx="4" ry="2.400" fill="#fff" opacity=".5"/></g>`;

/* ---------- A：水母燈（家具） ----------
   LINK-03：itemId egm_jellylamp｜來源 collab:egg/aqua（蛋蛋島第 34 章）｜vb 60×92、w 15｜放地上｜glow 在傘蓋中間
   ｜不能坐｜一般圖層｜room bath（跟海邊系列放一起也搭）｜gift: 1｜取得：第 170 關過關送（egg-aqua-170）。 */
Object.assign(EGM_FURN, {
  egm_jellylamp: {room: 'bath', name: '水母燈', gift: 1, collab: 'egg', egL: 170, egCh: '水族館', theme: 'aqua', vb: [60, 92], w: 15, glow: [.48, .26], svg: () => `
    <ellipse cx="30" cy="86" rx="20" ry="5.500" fill="#8fd3ef" ${st('#3f97c4', 2)}/>
    <path d="M14 84q4-3 8 0t8 0 8 0 8 0" ${st('#fff', 1.600)} fill="none" opacity=".8"/>
    ${egmEgg(13, 80, .42)}
    ${[[20, -1], [26, 1], [34, -1], [40, 1]].map(([tx, s]) => `<path d="M${tx} 34q${s * 5} 9 0 16t0 16t0 16" ${st('#c4a3ff', 3.400)} fill="none"/>`).join('')}
    <path d="M10 36Q10 8 30 8Q50 8 50 36Q45 31 40 36Q35 31 30 36Q25 31 20 36Q15 31 10 36Z" fill="#ffc2e8" ${st('#d88ac4', 2.200)}/>
    <path d="M18 22c3-6 8-8 13-8" ${st('#fff', 2.400)} fill="none" opacity=".8"/><circle cx="38" cy="20" r="2.200" fill="#fff" opacity=".8"/>
    <circle cx="52" cy="12" r="4" fill="#dff3ff" ${st('#8fc6e6', 1.400)}/><circle cx="51" cy="11" r="1.200" fill="#fff"/>
    <circle cx="8" cy="20" r="2.800" fill="#dff3ff" ${st('#8fc6e6', 1.200)}/>`},
});

/* ---------- B、C：土產 ---------- */
const EGM_AQUA_SV = {
  // B 海洋小模型：木頭底座上一個圓玻璃罩，裡面是蛋蛋島地圖的珊瑚、海草和小魚
  oceanmodel: {name: '海洋小模型', unit: '一個', vb: [36, 42], w: 8, svg: () =>
    tvSh('<ellipse cx="18" cy="38" rx="15" ry="4"/>', '#8a5a45', 1.2) + '<ellipse cx="18" cy="36.500" rx="13" ry="3" fill="#a9735c"/>'
    + `<circle cx="18" cy="20" r="15" fill="${EGM_QC.sea2}" opacity=".75"/><path d="M5 27h26a15 15 0 0 1-26 0z" fill="${EGM_QC.sand}"/>`
    + egmWeedP(11, 31, .3) + egmCoralP(24, 31, .36, '#ff8fa3') + egmFishP(17, 17, .32, '#ffd45c', -1) + egmBubbleP(23, 10, 1.600)
    + '<circle cx="18" cy="20" r="15" fill="none" stroke="#fff" stroke-width="1.400" opacity=".9"/><path d="M8 12a12 12 0 0 1 7-6" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".8"/>'},
  // C 水族館紀念票：有撕線的票，票面印蛋蛋島地圖原本的魚、泡泡、海草
  aquaticket: {name: '水族館紀念票', unit: '一張', vb: [44, 26], w: 9, svg: () =>
    tvSh('<path d="M3 4h38v6a3 3 0 0 0 0 6v6H3v-6a3 3 0 0 0 0-6z"/>', '#fbf6ea', 1.2)
    + `<rect x="5.500" y="6.500" width="25" height="13" rx="1.500" fill="${EGM_QC.sea3}"/>` + egmWeedP(9, 19.500, .2) + egmFishP(20, 13, .36, '#ffb36b', -1) + egmBubbleP(26.500, 9.500, 1.400) + egmBubbleP(28.400, 13.500, .9)
    + '<path d="M33 4v18" stroke="#d9c29c" stroke-width="1.200" stroke-dasharray="1.600 1.400"/><rect x="35" y="8" width="4" height="10" rx="1" fill="#5f9fd0"/>'},
};

/* ---------- D：旅行地點「水族館」（格式同 collab-moon.js 的 EGM_TRIP.moonisle） ---------- */
EGM_TRIP.aquarium = {name: '水族館', short: '水族館', country: '蛋蛋島', city: '第 32 站', collab: 'egg', fav: ['sloth', 'moodeng'],
  // 護照上的章（24×24，currentColor）：一條魚 + 兩顆泡泡
  stamp: '<path d="M4 13Q9 6.500 15 13Q9 19.500 4 13Z" fill="none" stroke="currentColor" stroke-width="1.600" stroke-linejoin="round"/><path d="M15 13l5-4v8z" fill="none" stroke="currentColor" stroke-width="1.500" stroke-linejoin="round"/>'
    + '<circle cx="7.600" cy="12" r="1" fill="currentColor"/><circle cx="17" cy="5" r="1.800" fill="none" stroke="currentColor" stroke-width="1.200"/><circle cx="20.500" cy="2.800" r="1.100" fill="none" stroke="currentColor" stroke-width="1"/>',
  sv: EGM_AQUA_SV,
  cards: [
    {name: '魚在頭上游', at: [70, 96, 22], svg: () => `<rect width="300" height="200" fill="${EGM_QC.sea}"/>
      <path d="M0 200V96Q150-20 300 96V200z" fill="${EGM_QC.sea2}"/><path d="M24 200V100Q150 4 276 100V200z" fill="${EGM_QC.sea3}" opacity=".55"/>
      ${[[40, 1], [110, -1], [190, 1], [250, -1]].map(([x, s]) => `<path d="M${x} 0L${x + s * 30} 200" stroke="${EGM_QC.ray}" stroke-width="16" opacity=".09"/>`).join('')}
      ${egmFishP(96, 54, 1.1, '#ffb36b')}${egmFishP(170, 38, .9, '#ff8fb8', -1)}${egmFishP(214, 76, 1, '#ffd45c')}${egmFishP(70, 98, .7, '#8fe0ff', -1)}${egmFishP(140, 84, .55, '#ffb36b')}
      ${[[124, 66, 4], [130, 52, 3], [228, 52, 3.5], [60, 70, 2.5]].map(([x, y, r]) => egmBubbleP(x, y, r)).join('')}
      ${tvSh('<path d="M0 168h300v32H0z"/>', '#4a7fb4', 2)}<path d="M0 168h300" stroke="#a8dcee" stroke-width="2" opacity=".6"/>`},
    {name: '水母慢慢飄', at: [28, 96, 21], svg: () => `<rect width="300" height="200" fill="${EGM_QC.deep}"/><rect y="120" width="300" height="80" fill="#3a3060"/>
      ${egmJellyP(150, 40, 1.4, EGM_QC.jelly)}${egmJellyP(222, 70, 1, EGM_QC.jelly2)}${egmJellyP(96, 86, .8, '#8fe0ff')}${egmJellyP(262, 26, .7, EGM_QC.jelly)}
      ${[[180, 120, 3], [120, 40, 2.500], [60, 60, 2], [250, 120, 2.500]].map(([x, y, r]) => egmBubbleP(x, y, r)).join('')}
      ${tvSh('<rect x="20" y="150" width="260" height="10" rx="4"/>', '#5a4f80', 1.5)}`},
    {name: '大水箱前面', at: [56, 95, 22], svg: () => `<rect width="300" height="200" fill="#3d5a86"/>
      ${tvSh('<rect x="16" y="14" width="268" height="140" rx="10"/>', EGM_QC.glass, 2)}<rect x="22" y="20" width="256" height="128" rx="7" fill="${EGM_QC.sea2}"/>
      <rect x="22" y="120" width="256" height="28" fill="${EGM_QC.sand}"/>
      ${egmWeedP(46, 132, 1.2)}${egmWeedP(250, 134, 1)}${egmCoralP(82, 130, 1.1, '#ff8fa3')}${egmCoralP(208, 132, 1, '#c4a3ff')}${egmCoralP(232, 130, .8, '#ffb36b')}
      ${egmFishP(120, 60, 1.2, '#ffd45c')}${egmFishP(184, 86, 1, '#ff8fb8', -1)}${egmFishP(150, 104, .7, '#ffb36b')}${egmFishP(86, 90, .6, '#8fe0ff', -1)}
      ${[[200, 50, 4], [208, 36, 3], [214, 24, 2.200], [60, 52, 3]].map(([x, y, r]) => egmBubbleP(x, y, r)).join('')}
      ${tvSh('<rect x="0" y="160" width="300" height="40"/>', '#2f4a72', 2)}`},
  ],
  lines: {
    sloth: ['魚在我頭上游來游去，有一隻游得比我還慢，我們很合得來。', '我在大水箱前面坐了很久，魚都游過去又游回來了。'],
    egg: ['魚一直游，好累，我看就好。', '這裡暗暗的、涼涼的，很適合躺。'],
    dog: ['我想跟魚玩！可是有玻璃！我在玻璃上留了一個鼻子印！', '有一條魚一直跟著我游！我走到哪牠就游到哪！'],
    moodeng: ['我也想進去水裡，他們說不行。哼！', '水母飄來飄去，很軟，很像我。……好啦，我比較兇。'],
    nyanko: ['這麼多魚，本大爺只是看，沒有別的意思。', '水族館不能吃東西。本大爺很失望。'],
    dino: ['我躲在柱子後面，結果魚都游過來看我。', '吼——！魚沒有被嚇到，還吐了一個泡泡給我。'],
    snoopy: ['我是深海探險家，潛水艇開到這裡就到了。', '水母的故事我想好了：牠在找一顆會發光的星星。'],
    piggy: ['水箱裡有幾條魚，我數了三次，三次都不一樣。', '紀念票我收好了，比門票還值錢。'],
    platy: ['有一個水箱裡住著一隻鴨嘴獸！我們隔著玻璃看了好久，誰都沒有先走。', '水母慢慢地亮，慢慢地暗。我看著看著，覺得自己也在水裡。'],
  },
  duo: [
    ['sloth', 'moodeng', '那條魚游得好慢，跟我一樣。', '我游得很快！……如果讓我下去的話。'],
    ['dog', 'nyanko', '你看你看！那條魚在看你！', '本大爺知道。本大爺也在看牠。'],
    ['snoopy', 'dino', '我們現在在海底兩萬里。', '那我是海底恐龍！吼——！'],
    ['egg', 'sloth', '水母都在飄。', '嗯，我們也飄回家吧，慢慢的。'],
    ['piggy', 'dog', '這裡有一百二十三條魚。', '一百二十四！我剛剛又看到一條！'],
    ['moodeng', 'egg', '我想跳進水箱。', '你跳。我在這裡看。'],
    ['platy', 'dog', '要走的時候，我跟水箱裡的那隻揮手。', '牠也揮了！我有看到！真的！'],
  ],
  diary: {
    sloth: ['去了{p}。看魚游了一整天，我也慢慢游回家了。', '從{p}回來了。覺得自己像一條很慢的魚。'],
    egg: ['{p}暗暗的，很好睡。', '去了{p}，魚很忙，我不忙。'],
    dog: ['我在{p}的玻璃上留了鼻子印！好多個！', '{p}的魚都很喜歡我！有一條一直跟著我！'],
    moodeng: ['{p}不讓我下水。下次我要帶泳圈去。', '在{p}看了一整天的水母。牠們很軟，我比較強。'],
    nyanko: ['{p}的魚本大爺全部看過了。只是看。', '本大爺在{p}看魚看到肚子餓。'],
    dino: ['我在{p}躲在柱子後面，魚都來找我！', '{p}的魚吐泡泡給我，我也吐了一個回去。'],
    snoopy: ['{p}是深海探險的終點站。我寫下了航海日誌。', '我在{p}想到水母的故事。結局還沒想好。'],
    piggy: ['{p}的魚我數了很多次，答案我自己知道就好。', '{p}還可以。紀念票我收好了。'],
    platy: ['去了{p}。那隻鴨嘴獸不知道現在在做什麼。', '{p}好涼好暗，跟潛水的時候好像。我很喜歡。'],
  },
  memo: {
    oceanmodel: ['這是水族館的海洋小模型，裡面的魚不會游，但是很可愛。', '搖一搖，好像又回到那個大水箱前面。'],
    aquaticket: ['這張是水族館的紀念票，我一直好好留著。', '票上的魚，跟那天游最慢的那條很像。'],
  },
};

/* ---------- 接進小窩：家具放進 FURN 和收納架，過關送的表接在第一批後面 ---------- */
Object.keys(EGM_FURN).forEach(id => {
  if (FURN[id]) { console.warn('[eggfar] 家具 id 已經有了，跳過', id); return; }
  FURN[id] = EGM_FURN[id];
  const l = ROOM_FURN[FURN[id].room] = ROOM_FURN[FURN[id].room] || [];
  if (!l.includes(id)) l.push(id);
});
/* 獎勵 id 照 B 寫好的（B 的交接 H-04：蛋蛋島那邊 BONK520/shubing js/cosmetics.js 的 NEST_GIFTS 是這七個，開始卡的提示留在 ?collab=1 等小窩能領）。
   第一批的 id 是 egg-<家具>-<關>，這七個是 egg-<主題>-<關>，兩邊對得上就好，不改。照關卡排。
   蛋蛋島那邊的 NEST_GIFTS 要變成第一批四個加這七個（共 11 個），開始卡才會寫「過關送薯餅小窩」；那個 repo 這裡改不到，要另外改。 */
[['egg-honey-145', 'egm_hivelamp'], ['egg-aqua-170', 'egm_jellylamp'], ['egg-dino-175', 'egm_dinoshelf'], ['egg-library-185', 'egm_readchair'],
  ['egg-bread-190', 'egm_breadoven'], ['egg-art-195', 'egm_easel'], ['egg-moon-210', 'egm_moonlamp']].forEach(([gid, id]) => {
  const f = EGM_FURN[id];
  if (!f || EGM_GIFTS.some(x => x.id === gid)) return;
  EGM_GIFTS.push({id: gid, level: f.egL, chapter: f.egCh, furn: id, name: f.name});
});
