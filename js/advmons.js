/* ================= 出門冒險 大改版：新小怪、長大、三隻娃娃的數值（企劃 docs/出門冒險企劃_1219.md） =================
   js/advdoor.js 在 js/advmud.js 後面、js/advworld.js 前面載入（圖要用 js/adv.js 的 advPaper、js/advface.js 的眼睛）。
   - 23 種新小怪（圖鑑 25～47）：14 種是長大以後的樣子，9 種是新的
   - 蛋黃哥、龍龍、貓咪老師：新地圖路上遇到（js/advworld.js），數值加起來 450，跟其他娃娃一樣
   - 每一種小怪和娃娃的特性 ab、打倒給的練習點數 y
   使用者 12/21：「小怪長得太像了，尤其是眼睛的部分」，所以這裡每一隻的眼睛都不一樣，長大以後表情也換。 */

/* ---------- 眼睛的小工具（js/advface.js 沒有的那幾種） ---------- */
// 鑰匙孔瞳孔
const amKeyEye = (x, y, r, c = '#ffd36e') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${ADV_INK}" stroke-width="1"/><path d="M${advN(x)} ${advN(y - r * .5)}a${advN(r * .3)} ${advN(r * .3)} 0 0 1 ${advN(r * .17)} ${advN(r * .55)}l${advN(r * .16)} ${advN(r * .5)}h${advN(-r * .66)}l${advN(r * .16)} ${advN(-r * .5)}a${advN(r * .3)} ${advN(r * .3)} 0 0 1 ${advN(r * .17)} ${advN(-r * .55)}z" fill="${ADV_INK}"/>`;
// 快哭出來的眼睛：下半部都是水光
const amTeary = (x, y, rx, ry) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${ADV_INK}"/><ellipse cx="${advN(x)}" cy="${advN(y + ry * .42)}" rx="${advN(rx * .74)}" ry="${advN(ry * .42)}" fill="#8fcbe8"/><circle cx="${advN(x - rx * .28)}" cy="${advN(y - ry * .34)}" r="${advN(rx * .36)}" fill="#fff"/><ellipse cx="${advN(x + rx * .2)}" cy="${advN(y + ry * .5)}" rx="${advN(rx * .3)}" ry="${advN(ry * .16)}" fill="#fff"/>`;
// 失眠的大圓眼：一圈一圈
const amOwlEye = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fffdf8"/><circle cx="${x}" cy="${y}" r="${advN(r * .74)}" fill="#f2b33d"/><circle cx="${x}" cy="${y}" r="${advN(r * .44)}" fill="${ADV_INK}"/><circle cx="${advN(x + r * .2)}" cy="${advN(y - r * .22)}" r="${advN(r * .16)}" fill="#fff"/>`;
// 彎月瞳孔
const amMoonEye = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff3b0" stroke="${ADV_INK}" stroke-width="1"/><path d="M${advN(x + r * .2)} ${advN(y - r * .62)}a${advN(r * .64)} ${advN(r * .64)} 0 1 0 ${advN(r * .36)} ${advN(r * 1.02)}a${advN(r * .5)} ${advN(r * .5)} 0 1 1 ${advN(-r * .36)} ${advN(-r * 1.02)}z" fill="${ADV_INK}"/>`;
// 楓葉：柄在 (x, y)，尖的朝上，轉 r 度
const amMaple = (x, y, r, c, s = 1) => ({d: 'M0 0L-.8 -5L-7 -3.600L-5.800 -7L-12 -11L-8.600 -12.400L-9.800 -17L-4.800 -14.800L-3.200 -20.400L0 -26L3.200 -20.400L4.800 -14.800L9.800 -17L8.600 -12.400L12 -11L5.800 -7L7 -3.600L.8 -5Z', c, sh: 1, t: `translate(${advN(x)} ${advN(y)}) rotate(${advN(r)}) scale(${s})`});
// 換顏色（SVG 的 feColorMatrix，手機 Safari 也可以）
const amHue = (deg, body) => { const id = 'amh' + (advUid++); return `<defs><filter id="${id}" color-interpolation-filters="sRGB"><feColorMatrix type="hueRotate" values="${deg}"/></filter></defs><g filter="url(#${id})">${body}</g>`; };
const amDot = (x, y, r, c = ADV_INK) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;

Object.assign(ADV_ART, {
  /* ---------- 長大以後的樣子 ---------- */
  // 毛毛團（灰塵毛球）：毛長到把眼睛蓋住了，瀏海上別一個星星髮夾
  fluffy: () => advGround(36) + advPaper([
    {d: advBlob(87, 76, 9, 9, 2.800), c: '#d3c9e4', sh: 1},
    {d: advEll(23, 27, 13, 13), c: '#d3c9e4', sh: 1, clip: [{d: advEll(25.500, 30, 7.600, 7.600), c: '#f6b3cf'}]},
    {d: advEll(77, 27, 13, 13), c: '#d3c9e4', sh: 1, clip: [{d: advEll(74.500, 30, 7.600, 7.600), c: '#f6b3cf'}]},
    {d: advEll(37, 91, 9, 4) + advEll(63, 91, 9, 4), c: '#b9add0'},
    {d: advBlob(50, 62, 31, 20, 4.400), c: '#d3c9e4', sh: 1, clip: [{d: advEll(50, 86, 20, 11), c: '#efe9f6'}]},
    {d: 'M20 54Q22 27 50 25Q78 27 80 54Q75 66 70 54Q67 68 60 55Q57 69 50 56Q43 69 40 55Q33 68 30 54Q25 66 20 54Z', c: '#e9e3f2', sh: 1, hl: [36, 37, 8, 4, -24]},
    {d: advStar(67, 39, 6, 2.700), c: '#ffd36e', sh: 1},
  ]) + `<ellipse cx="50" cy="71" rx="3" ry="2.200" fill="#f08cb4"/><path d="M47 74.400h6v4.600q-3 1 -6 0Z" fill="#fff" stroke="${ADV_INK}" stroke-width="1"/>${advLine('M50 73v6', ADV_INK, 1)}
    ${advBlush(31, 69, 72, 4.600)}${advLine('M39 73l-10 -1.600M39 76l-9.600 1.800M61 73l10 -1.600M61 76l9.600 1.800', '#a99bc0', 1)}`,
  // 襪子雙胞胎（襪子精）：找到另一隻了，粉紅的和藍的，面對面
  socks: () => { const one = ADV_ART.sock().replace(advGround(26), ''), fit = b => `<g transform="translate(-33 28) scale(.7)">${b}</g>`, L = `<g transform="translate(15 0)">${fit(one)}</g>`;
    return advGround(40) + `<g transform="translate(0 0)"><g transform="translate(0 .6) translate(15 0)">${fit(one)}</g></g><g transform="translate(100 0) scale(-1 1)">${amHue(212, L)}</g>` +
      `<path d="M50 33c-5.200-4.200-7-7.200-4.600-9.800c1.900-1.900 4-1.100 4.600 1c.6-2.100 2.700-2.900 4.600-1c2.400 2.600.6 5.600-4.600 9.800z" fill="#ff6f97"/><g fill="#ffd36e"><path d="${advStar(30, 30, 3, 1.200)}"/><path d="${advStar(70, 30, 3, 1.200)}"/></g>`; },
  // 大衣鈕扣甲蟲（鈕扣蟲）：自己做了一件格子大衣，戴單片眼鏡、留兩撇線頭鬍子
  coatbug: () => advGround(34) + advPaper([
    {d: 'M42 20Q38 9 29 7M58 20Q62 9 71 7', c: '#e8687c', w: 2.600}, {d: advEll(28, 7, 3.800, 3.800) + advEll(72, 7, 3.800, 3.800), c: '#e8687c', sh: 1},
    {d: 'M26 58Q12 62 9 76M74 58Q88 62 91 76', c: '#9a6644', w: 10, sh: 1}, {d: advEll(9, 79, 5, 4.600) + advEll(91, 79, 5, 4.600), c: '#aeaacb', sh: 1},
    {d: advEll(38, 92, 8, 3.800) + advEll(62, 92, 8, 3.800), c: '#6f6a8a'},
    {d: 'M27 54Q50 45 73 54L82 86Q50 96 18 86Z', c: '#b57a52', sh: 1, clip: [{d: 'M10 58H90V60.500H10ZM10 69H90V71.500H10ZM10 80H90V82.500H10ZM28 44H30.500V96H28ZM40 44H42.500V96H40ZM59 44H61.500V96H59ZM71 44H73.500V96H71Z', c: '#a0683f'}]},
    {d: 'M50 64V93', c: '#8a5535', w: 1.800},
    {d: 'M33 52L50 70L67 52L58 47H42Z', c: '#8a5535', sh: 1}, {d: 'M42 50L50 60L58 50Z', c: '#fff6e2'},
    {d: advEll(56, 75, 2.800, 2.800) + advEll(56, 85, 2.800, 2.800), c: '#f2b33d', sh: 1},
    {d: advEll(50, 34, 23, 20), c: '#c3c0da', sh: 1, hl: [38, 22, 7, 3.600, -30], clip: [{d: advEll(50, 34, 18, 15.400), c: '#d8d5ea'}]},
  ]) + `${advBtnEye(41.500, 32, 5, '#7a72a8', '#ffe3a3')}<circle cx="59" cy="32" r="7" fill="#eef8ff" fill-opacity=".7" stroke="#c9922a" stroke-width="1.800"/>${advBtnEye(59, 32, 4.400, '#7a72a8', '#ffe3a3')}${advLine('M65.500 35Q70 44 64 52', '#c9922a', 1)}
    ${advLine('M50 42q-4 4.400 -9.600 .6M50 42q4 4.400 9.600 .6', '#8a5535', 2.600)}${advLine('M36.600 24.600l7.400 1.400')}`,
  // 棉花糖蝴蝶（糖粒小蟲）：身體是一節一節的棉花糖，閉著眼睛、睫毛長長的
  mallowfly: () => advGround(24) + advPaper([
    {d: 'M50 44Q34 8 12 14Q-2 24 8 44Q18 60 48 54Z', c: '#ffc2dc', sh: 1, hl: [22, 24, 6, 3, -30], clip: [{d: advEll(22, 34, 8, 7) + advEll(36, 46, 5, 4), c: '#fff6e2'}, {d: advEll(12, 42, 3, 2.400) + advEll(30, 24, 2.400, 2), c: '#f49ac0'}]},
    {d: 'M50 44Q66 8 88 14Q102 24 92 44Q82 60 52 54Z', c: '#ffc2dc', sh: 1, clip: [{d: advEll(78, 34, 8, 7) + advEll(64, 46, 5, 4), c: '#fff6e2'}, {d: advEll(88, 42, 3, 2.400) + advEll(70, 24, 2.400, 2), c: '#f49ac0'}]},
    {d: 'M48 56Q26 58 17 74Q16 87 31 84Q45 78 49 64Z', c: '#d6ccff', sh: 1, clip: [{d: advEll(29, 74, 5, 4), c: '#fff6e2'}]},
    {d: 'M52 56Q74 58 83 74Q84 87 69 84Q55 78 51 64Z', c: '#d6ccff', sh: 1, clip: [{d: advEll(71, 74, 5, 4), c: '#fff6e2'}]},
    {d: 'M44 28Q40 14 31 9M56 28Q60 14 69 9', c: '#c98a2a', w: 2.200}, {d: advRect(30, 8, 7, 1.800) + advRect(70, 8, 7, 1.800), c: '#fff6e2', sh: 1},
    {d: advRect(50, 85, 12, 3.600), c: '#fff6e2', sh: 1}, {d: advRect(50, 72, 15, 4.400), c: '#ffe3ef', sh: 1},
    {d: 'M34 38Q34 27 50 27Q66 27 66 38V52Q66 62 50 62Q34 62 34 52Z', c: '#fffdf8', sh: 1, hl: [41, 33, 4, 2.200, -14]},
  ]) + `${advLine('M38.600 44q4 4.400 8 0M53.400 44q4 4.400 8 0', ADV_INK, 2)}${advLine('M39.200 46.200l-2.400 2M42.600 47.400l-.6 2.800M60.800 46.200l2.400 2M57.400 47.400l.6 2.800', ADV_INK, 1.200)}${advBlush(38.500, 61.500, 52, 3)}
    <path d="M47.400 51.600q2.600 3.400 5.200 0z" fill="#d9608f"/><g fill="#fff"><path d="${advStar(50, 12, 3.400, 1.300)}"/><path d="${advStar(95, 62, 3, 1.100)}"/><path d="${advStar(6, 64, 2.600, 1)}"/></g>`,
  // 雨傘青蛙（雨滴蝌蚪）：長出腳了，穿雨鞋、撐一把黃雨傘，橫的金色瞳孔，一臉沒事的樣子
  umbrog: () => advGround(34) + advPaper([
    {d: 'M50 24Q64 44 75 66', c: '#8a5a45', w: 2.600},
    {d: 'M10 30Q12 5 50 3Q88 5 90 30Q83 24 77 30Q70 24 63 30Q57 24 50 30Q43 24 37 30Q30 24 23 30Q17 24 10 30Z', c: '#f2b33d', sh: 1, hl: [30, 13, 9, 3, -14], clip: [{d: 'M36 0L43 40H57L64 0ZM4 0L20 40H27L20 0ZM96 0L80 40H73L80 0Z', c: '#ffd36e'}]}, {d: advEll(50, 2.800, 2.600, 2.600), c: '#e8a332'},
    {d: 'M24 82H42V91Q42 94 36 94H23Q18 94 19 90ZM58 82H76L81 90Q82 94 77 94H64Q58 94 58 91Z', c: '#ea6a5e', sh: 1, clip: [{d: 'M10 90H90V96H10Z', c: '#c9524a'}]},
    {d: 'M20 70Q18 46 50 44Q82 46 80 70Q78 88 50 88Q22 88 20 70Z', c: '#7cc0e6', sh: 1, clip: [{d: advEll(50, 82, 19, 13), c: '#dff2fc'}, {d: advEll(28, 74, 2.400, 2) + advEll(72, 76, 2.400, 2) + advEll(33, 80, 1.800, 1.500), c: '#5fa8d8'}]},
    {d: advEll(34, 45, 10.400, 9.400) + advEll(66, 45, 10.400, 9.400), c: '#7cc0e6', sh: 1}, {d: advEll(76, 67, 5.400, 4.800), c: '#7cc0e6', sh: 1},
  ]) + `${advSlit(34, 45, 6.200)}${advSlit(66, 45, 6.200)}${advLine('M37 64q13 5.600 26 0', ADV_INK, 2)}${amDot(47, 57.500, .9)}${amDot(53, 57.500, .9)}${advBlush(26, 74, 61, 4)}
    <g fill="#8fcbe8"><path d="M6 44q3 5 0 7q-3 -2 0 -7Z"/><path d="M94 42q3 5 0 7q-3 -2 0 -7Z"/><path d="M12 62q2.400 4 0 5.600q-2.400 -1.600 0 -5.600Z"/></g>`,
  // 楓葉刺蝟（落葉刺蝟）：站起來了，背後一圈紅色的大楓葉，眼神很有決心
  maplehog: () => advGround(32) + advPaper([
    ...[-78, -52, -26, 0, 26, 52, 78].map((r, i) => amMaple(50 + Math.sin(r * Math.PI / 180) * 17, 58 - Math.cos(r * Math.PI / 180) * 14, r, ['#c8402e', '#e8703a', '#d9503a', '#c8402e', '#e8703a', '#d9503a', '#c8402e'][i], 1.340)),
    ...[-62, 62].map(r => amMaple(50 + Math.sin(r * Math.PI / 180) * 20, 76 - Math.cos(r * Math.PI / 180) * 6, r * 1.500, '#e8a33a', .9)),
    {d: advEll(38, 91, 7.400, 4) + advEll(62, 91, 7.400, 4), c: '#b9804c', sh: 1},
    {d: advEll(50, 66, 25, 25), c: '#d9a26a', sh: 1, clip: [{d: advEll(50, 76, 17, 17), c: '#fff1dc'}]},
    {d: 'M27 56Q30 42 50 42Q70 42 73 56Q72 68 50 69Q28 68 27 56Z', c: '#f3dcb6', sh: 1},
    {d: advEll(25, 70, 5, 7.400, 24) + advEll(75, 70, 5, 7.400, -24), c: '#d9a26a', sh: 1},
    amMaple(50, 47, 0, '#e8703a', .62),
  ]) + `<path d="M34 52.600L46 56.600Q45.400 62 40.600 61.600Q35 60.600 34 52.600Z" fill="${ADV_INK}"/><path d="M66 52.600L54 56.600Q54.600 62 59.400 61.600Q65 60.600 66 52.600Z" fill="${ADV_INK}"/>${amDot(41.400, 57.800, 1.300, '#ffb35a')}${amDot(58.600, 57.800, 1.300, '#ffb35a')}
    <ellipse cx="50" cy="62.600" rx="3.200" ry="2.400" fill="${ADV_INK}"/>${advLine('M45.600 66.400q4.400 2 8.400 -1', ADV_INK, 1.500)}`,
  // 信差紙鶴（迷路的紙飛機）：把自己折成紙鶴，戴郵差帽、背郵差包，眼睛是兩條直直的線
  crane: () => advGround(26) + advPaper([
    {d: 'M62 62L97 42L82 68Z', c: '#d8d0f2', sh: 1},
    {d: 'M52 58L36 12L70 50Z', c: '#cfc5ee', sh: 1},
    {d: 'M26 64L54 46L84 64L54 86Z', c: '#fffdf8', sh: 1, clip: [{d: 'M26 64L54 66L84 64L54 90Z', c: '#ece7f8'}]},
    {d: 'M50 64L82 14L80 58Z', c: '#e6e0f5', sh: 1}, {d: 'M50 64L82 14', c: '#c9bff0', w: 1.200},
    {d: 'M34 68L14 42L32 34L50 58Z', c: '#fffdf8', sh: 1, clip: [{d: 'M34 68L24 38L32 34L50 58Z', c: '#efeaf9'}]},
    {d: 'M4 38L12 22Q24 14 36 24L40 40Q28 50 12 46Z', c: '#fffdf8', sh: 1, clip: [{d: 'M0 40H46V54H0Z', c: '#ece7f8'}]},
    {d: 'M6 36L-3 41L8 43Z', c: '#f2b33d', sh: 1},
    {d: 'M10 24Q12 11 25 11Q37 12 38 25Q24 19 10 24Z', c: '#5a78c8', sh: 1}, {d: 'M7 27Q23 19 41 27L39 29.600Q23 23 9 30Z', c: '#3f5aa4', sh: 1}, {d: advStar(24, 16.600, 2.800, 1.200), c: '#ffd36e'},
    {d: 'M42 62L64 74', c: '#a06a44', w: 2.200}, {d: 'M58 70H76V83Q76 85 74 85H60Q58 85 58 83Z', c: '#c98a54', sh: 1, clip: [{d: 'M56 68H78V75L67 79L56 75Z', c: '#a8683a'}]}, {d: advEll(67, 78.600, 1.700, 1.700), c: '#ffd36e'},
  ]) + `${advLine('M16.600 32v6.400M27.600 32v6.400', ADV_INK, 2.600)}${advBlush(12.600, 32, 42, 2.800)}<g fill="#ffd36e"><path d="${advStar(90, 24, 3, 1.200)}"/><path d="${advStar(12, 76, 2.600, 1)}"/></g>`,
  // 月光蘑菇（夜光蘑菇）：帽子變成夜空，上面一彎大月亮，瞳孔也是彎彎的月亮
  moonshroom: () => { const g = 'amg' + (advUid++); return `<defs><radialGradient id="${g}"><stop offset="0" stop-color="#fff3b0" stop-opacity=".75"/><stop offset="1" stop-color="#fff3b0" stop-opacity="0"/></radialGradient></defs><circle cx="50" cy="44" r="49" fill="url(#${g})"/>` + advGround(26) + advPaper([
    {d: advEll(27, 74, 7, 4.400, -38) + advEll(73, 74, 7, 4.400, 38), c: '#efe8ff', sh: 1},
    {d: 'M33 50Q28 80 35 91H65Q72 80 67 50Z', c: '#efe8ff', sh: 1, clip: [{d: advEll(50, 95, 22, 9), c: '#d8cdf2'}]},
    {d: 'M4 54Q2 12 50 7Q98 12 96 54Q74 64 50 60Q26 64 4 54Z', c: '#4a559c', sh: 1, hl: [24, 28, 8, 3.400, -38],
      clip: [{d: 'M0 54Q26 64 50 60Q74 64 100 54V72H0Z', c: '#3a4482'}, {d: 'M60 13A17 17 0 1 0 77 41A13.500 13.500 0 1 1 60 13Z', c: '#ffe68a'}, {d: advStar(26, 44, 3.400, 1.400) + advStar(40, 22, 2.800, 1.100) + advStar(86, 46, 2.600, 1) + advStar(14, 50, 2, .8), c: '#fff7c2'}]},
  ]) + `${amMoonEye(42, 72, 5)}${amMoonEye(58, 72, 5)}${advLine('M47 81q3 2.200 6 0', ADV_INK, 1.600)}${advBlush(36, 64, 80, 3)}
    <g fill="#fff3b0"><circle cx="10" cy="76" r="2"/><circle cx="90" cy="70" r="1.700"/><circle cx="84" cy="86" r="1.300"/><circle cx="15" cy="90" r="1.200"/></g>`; },
  // 雪人寶寶（滾滾雪球）：疊成雪人了，眼睛是兩塊煤炭，鼻子是紅蘿蔔，手是樹枝
  snowman: () => advGround(32) + advPaper([
    {d: 'M27 62L8 50M12 53L8 43M13 53L5 57M73 62L92 50M88 53L92 43M87 53L95 57', c: '#8a5a45', w: 2.400},
    {d: advBlob(50, 74, 24, 18, 1.200), c: '#f4f8ff', sh: 1, hl: [36, 66, 5, 3.400, -25], clip: [{d: advEll(50, 92, 27, 11), c: '#dbe9f6'}]},
    {d: advBlob(50, 40, 19, 16, 1), c: '#f9fbff', sh: 1, hl: [40, 31, 4.600, 2.800, -25], clip: [{d: advEll(50, 56, 19, 7), c: '#dbe9f6'}]},
    {d: 'M33 31Q34 12 51 10Q68 11 68 31Q50 25 33 31Z', c: '#e2504f', sh: 1, clip: [{d: 'M30 17H72V20H30ZM30 24H72V27H30Z', c: '#c43c43'}]}, {d: advEll(71, 20, 4.400, 7.400, 32), c: '#e2504f', sh: 1}, {d: 'M30 31Q50 23 71 31L70.500 36.500Q50 29.500 31 36.500Z', c: '#fff4e6', sh: 1},
    {d: 'M33 55Q50 62 67 55L68 61Q50 68 32 61Z', c: '#6cb8e6', sh: 1}, {d: 'M58 60L68 59L69 74L60 75Z', c: '#6cb8e6', sh: 1, clip: [{d: 'M56 70H72V72H56Z', c: '#4f92b4'}]},
    {d: 'M50 43L67 46.500L50 49Z', c: '#f28a3a', sh: 1}, {d: advEll(46, 74, 2.600, 2.600) + advEll(46, 84, 2.600, 2.600), c: '#3a3550'},
  ]) + `<path d="M38.400 38l3 -2.400l3.600 1l.6 3.600l-3.200 2.200l-3.600 -1.200z" fill="#3a3550"/><path d="M55.600 37.400l3.200 -1.800l3 1.600l.2 3.400l-3.400 1.800l-3.200 -1.600z" fill="#3a3550"/>${amDot(41, 38, .8, '#8a86a0')}${amDot(58.400, 37.800, .8, '#8a86a0')}
    ${[39, 43, 47, 51, 55].map((x, i) => amDot(x, [49.600, 51.400, 52, 51.800, 50.600][i], .95, '#3a3550')).join('')}${advBlush(35.500, 65.500, 46, 2.800)}`,
  // 浴缸艦長鴨（洗澡小鴨）：戴船長帽、一隻眼睛戴眼罩，坐在自己的浴缸船裡
  captain: () => `<ellipse cx="50" cy="91" rx="46" ry="6" fill="#a8dcf6" opacity=".55"/>` + advPaper([
    {d: 'M14 54Q5 46 9 38Q18 44 26 50Z', c: '#ffd24a', sh: 1},
    {d: advEll(44, 60, 30, 18), c: '#ffd24a', sh: 1}, {d: advEll(35, 57, 14, 8.400, -16), c: '#ffe27a', sh: 1},
    {d: advEll(63, 36, 21, 19), c: '#ffd24a', sh: 1, hl: [52, 30, 4, 5, 20]},
    {d: 'M76 40Q92 36 97 43Q94 50 78 49Z', c: '#f28a3a', sh: 1, clip: [{d: 'M74 44.600Q88 46 99 43V54H74Z', c: '#d9663a'}]},
    {d: 'M40 20Q38 4 62 3Q86 4 84 20Q62 13 40 20Z', c: '#fffdf8', sh: 1}, {d: 'M39 20Q62 11 85 20L84 26Q62 17 40 26Z', c: '#2f4274', sh: 1}, {d: 'M58 7.400h8M62 4.600v9M57.600 11.400q4.400 4 8.800 0', c: '#f2b33d', w: 1.500},
    {d: 'M4 64H96L89 84Q87 90 80 90H20Q13 90 11 84Z', c: '#fffdf8', sh: 1, clip: [{d: 'M0 82H100V92H0Z', c: '#dfe6ee'}, {d: 'M0 70H100V73H0Z', c: '#6cb8e6'}]}, {d: 'M2 62H98Q100 62 100 64.500Q100 67 98 67H2Q0 67 0 64.500Q0 62 2 62Z', c: '#e6ecf2', sh: 1},
    {d: advEll(50, 80, 6.400, 6.400), c: '#f2b33d', sh: 1}, {d: 'M50 76.400v7.200M47.600 77.400h4.800M46.400 81q3.600 5 7.200 0', c: '#8a5a1a', w: 1.300},
  ]) + `<path d="M46 27L82 34" stroke="${ADV_INK}" stroke-width="1.400"/><ellipse cx="57.500" cy="35" rx="6" ry="5.600" fill="${ADV_INK}"/><ellipse cx="74" cy="35.600" rx="3" ry="3.900" fill="${ADV_INK}"/>${amDot(75, 34, 1.200, '#fff')}${advLine('M70 29.400q4 -2.400 7.400 .4', ADV_INK, 1.800)}<ellipse cx="66" cy="44" rx="3.800" ry="2.200" fill="#ff9c7a" opacity=".75"/>`,
  // 抱枕羊（棉花羊）：長出捲捲的角，抱著抱枕不還，一隻眼睛偷看
  pillowsheep: () => advGround(36) + advPaper([
    {d: advEll(34, 92, 7, 3.600) + advEll(66, 92, 7, 3.600), c: '#5c4a5e'},
    {d: advBlob(50, 62, 32, 14, 5.600), c: '#fffaf2', sh: 1, hl: [28, 48, 7, 4.600, -30], clip: [{d: advEll(50, 92, 34, 11), c: '#efe5d8'}]},
    {d: 'M31 36Q17 30 15 42Q15 52 25 50Q30 47 27 42Q24 40 22.500 43', c: '#d9b48a', w: 5.600, sh: 1}, {d: 'M69 36Q83 30 85 42Q85 52 75 50Q70 47 73 42Q76 40 77.500 43', c: '#d9b48a', w: 5.600, sh: 1},
    {d: advEll(50, 44, 17, 15.500), c: '#6b5870', sh: 1}, {d: advBlob(50, 28, 13, 8, 3.600), c: '#fffaf2', sh: 1, hl: [45, 23, 3.400, 2, -20]},
    {d: 'M25 66Q22 58 31 59Q50 55 69 59Q78 58 75 66Q78 76 75 86Q78 93 69 91Q50 94 31 91Q22 93 25 86Q22 76 25 66Z', c: '#c7bcf5', sh: 1, hl: [34, 66, 5, 2.400, -8], clip: [{d: advStar(50, 76, 7, 3.200) + advStar(35, 82, 3.400, 1.500) + advStar(65, 82, 3.400, 1.500) + advStar(64, 67, 2.800, 1.200), c: '#fff7c2'}]},
    {d: advEll(27, 76, 7, 5, 30) + advEll(73, 76, 7, 5, -30), c: '#6b5870', sh: 1},
  ]) + `${advLine('M38.600 44q3.800 3 7.600 0', '#fff6e2', 2.200)}<ellipse cx="58" cy="43" rx="4.600" ry="4.800" fill="#fff6e2"/><rect x="54.800" y="42" width="6.400" height="2.600" rx="1.300" fill="${ADV_INK}"/>${advLine('M53.400 37.400q4.400 -2.600 9 0', '#fff6e2', 1.300)}
    <path d="M47.600 50.400h4.800l-2.400 2.400z" fill="#f49ab0"/>${advLine('M46.600 55q3.400 1.600 6.800 0', '#fff6e2', 1.300)}`,
  // 鑰匙圈蝙蝠（鑰匙蝙蝠）：撿到一大串鑰匙，掛在金色的大鐵圈上
  keyring: () => { const key = (x, y, r, c) => `<g transform="translate(${x} ${y}) rotate(${r})"><circle cy="4" r="4" fill="none" stroke="${c}" stroke-width="2.600"/><path d="M0 8V21M0 15h4M0 19.600h4.800" fill="none" stroke="${c}" stroke-width="2.600" stroke-linecap="round"/></g>`;
    return advGround(26) + advPaper([
    {d: 'M36 40Q20 14 0 16Q7 25 3 36Q12 33 14 44Q22 39 25 50Q31 45 38 50Z', c: '#6a5a98', sh: 1, clip: [{d: 'M0 16L38 48L10 20Z', c: '#8574b8'}]},
    {d: 'M64 40Q80 14 100 16Q93 25 97 36Q88 33 86 44Q78 39 75 50Q69 45 62 50Z', c: '#6a5a98', sh: 1, clip: [{d: 'M100 16L62 48L90 20Z', c: '#8574b8'}]},
    {d: 'M30 24L33 6L46 19ZM70 24L67 6L54 19Z', c: '#6a5a98', sh: 1, clip: [{d: 'M34 20L35.500 11L42 18ZM66 20L64.500 11L58 18Z', c: '#f49ab8'}]},
    {d: advBlob(50, 41, 22, 16, 1.800), c: '#6a5a98', sh: 1, clip: [{d: advEll(50, 58, 15, 11), c: '#a99bd4'}]},
    ]) + `<ellipse cx="50" cy="67" rx="24" ry="8.600" fill="none" stroke="#23264a" stroke-opacity=".2" stroke-width="4.400"/><ellipse cx="50" cy="65" rx="24" ry="8.600" fill="none" stroke="#f2b33d" stroke-width="4"/><ellipse cx="50" cy="64.400" rx="24" ry="8.600" fill="none" stroke="#ffe08a" stroke-width="1.200"/>
      ${key(29, 68, 16, '#9a98ad')}${key(41, 72.500, 5, '#e8687c')}${key(54, 73, -3, '#f2b33d')}${key(68, 69.500, -14, '#6cb8e6')}
      ${amKeyEye(41, 38, 6.200)}${amKeyEye(59, 38, 6.200)}${advLine('M33.600 30.600l9 3.200M66.400 30.600l-9 3.200', ADV_INK, 2.600)}<path d="M43 48.600q7 5.400 14 0l-2.400 .8l-1.600 3.400l-1.800 -2.800h-2.400l-1.800 2.800l-1.600 -3.400z" fill="#fff" stroke="${ADV_INK}" stroke-width="1" stroke-linejoin="round"/>`; },
  // 焦糖布丁（布丁史萊姆）：多了奶油和櫻桃，很得意，眼睛閃著星星
  caramel: () => advGround(40) + advPaper([
    {d: advEll(50, 89, 45, 6), c: '#fffdf8', sh: 1, clip: [{d: advEll(50, 91.500, 40, 3.600), c: '#dfe6ee'}]},
    {d: 'M14 84Q16 54 28 38Q36 28 50 28Q64 28 72 38Q84 54 86 84Q50 93 14 84Z', c: '#ffe39a', sh: 1, hl: [27, 56, 4.400, 9, 14],
      clip: [{d: 'M10 20H90V48Q85 58 80 49Q76 63 69 50Q64 68 56 51Q50 60 44 51Q38 66 31 50Q25 62 20 49Q15 57 10 48Z', c: '#b9701f'}, {d: 'M10 20H90V36Q50 46 10 36Z', c: '#d08a32'}, {d: advEll(50, 92, 40, 10), c: '#f2cd78'}]},
    {d: advBlob(50, 24, 14, 8, 3), c: '#fffdf8', sh: 1}, {d: advBlob(50, 16, 8.500, 7, 2), c: '#fffdf8', sh: 1},
    {d: 'M51 8Q54 0 62 -1', c: '#5a8a3a', w: 1.800}, {d: advEll(50.500, 9, 6, 5.800), c: '#e2504f', sh: 1, hl: [48.600, 7, 1.800, 1.200]},
  ]) + `<circle cx="37" cy="62" r="7" fill="${ADV_INK}"/><circle cx="63" cy="62" r="7" fill="${ADV_INK}"/><path d="${advStar(37, 62, 5.200, 2.200)}" fill="#ffd36e"/><path d="${advStar(63, 62, 5.200, 2.200)}" fill="#ffd36e"/>${advLine('M29.500 52.400q6 -4 12 -1M58.500 51.400q6 -3 12 1', '#7a4a14', 2.200)}
    <path d="M42 72q8 9 16 0z" fill="${ADV_INK}"/><path d="M45 75.600q5 2.800 10 0" fill="none" stroke="#ff8fb4" stroke-width="2"/>${advBlush(26, 74, 72, 5)}`,
  // 松果大王（松果松鼠）：戴松果王冠、披葉子披風，眨一隻眼睛
  pineking: () => advGround(34) + advPaper([
    {d: 'M66 84Q96 82 95 54Q93 30 74 28Q63 28 66 41Q78 40 80 54Q80 68 64 72Z', c: '#b9733c', sh: 1, clip: [{d: 'M72 30Q92 34 90 58Q88 76 70 80L72 74Q84 68 84 54Q82 40 70 36Z', c: '#d99a5f'}]},
    {d: 'M26 52Q12 72 17 91Q34 96 50 90Q62 96 78 91Q80 72 68 52Z', c: '#4f8a3c', sh: 1, clip: [{d: 'M17 78Q24 72 30 78T43 78T56 78T69 78T82 78V96H14Z', c: '#3f7230'}]},
    {d: advEll(38, 92, 7.400, 3.600) + advEll(58, 92, 7.400, 3.600), c: '#a8683a'},
    {d: advEll(48, 72, 16, 18), c: '#d08a4c', sh: 1, clip: [{d: advEll(48, 77, 10.500, 13), c: '#fff1dc'}]},
    {d: advEll(31, 30, 5, 7.400, -18) + advEll(65, 30, 5, 7.400, 18), c: '#d08a4c', sh: 1, clip: [{d: advEll(31, 31, 2.400, 4, -18) + advEll(65, 31, 2.400, 4, 18), c: '#ffc2a0'}]},
    {d: advEll(48, 43, 20, 17), c: '#d08a4c', sh: 1, hl: [35, 37, 3.600, 2.600, -25], clip: [{d: advEll(36, 53, 9, 7) + advEll(60, 53, 9, 7), c: '#fff1dc'}]},
    {d: 'M29 31L26 10L37 20L48 4L59 20L70 10L67 31Q48 24 29 31Z', c: '#8a5a2a', sh: 1, clip: [{d: 'M24 16L34 22L24 28ZM36 12L48 20L36 28ZM48 12L60 20L48 28ZM62 16L72 22L62 28Z', c: '#a9733c'}]}, {d: advEll(48, 24, 3, 3), c: '#e2504f', sh: 1}, {d: advEll(34, 26, 1.800, 1.800) + advEll(62, 26, 1.800, 1.800), c: '#ffd36e'},
    {d: 'M22 90L27 58', c: '#8a5a2a', w: 3, sh: 1}, {d: advEll(28, 54, 5.400, 6), c: '#c98a54', sh: 1, clip: [{d: 'M20 46H36V52H20Z', c: '#7a4a24'}]}, {d: advEll(28, 70, 5, 4.400), c: '#d08a4c', sh: 1},
  ]) + `${advLine('M35 42l6.400 2.400l-6.400 2.400', ADV_INK, 2.200)}<ellipse cx="56.500" cy="43.600" rx="3.800" ry="4.800" fill="${ADV_INK}"/>${amDot(57.800, 41.800, 1.500, '#fff')}${advLine('M51.600 36.400q5 -3 10 -.6', ADV_INK, 1.800)}
    <ellipse cx="48" cy="49.600" rx="2.400" ry="1.800" fill="${ADV_INK}"/>${advLine('M43 53.600q2.600 2.600 5 0q2.400 2.600 5 0', ADV_INK, 1.400)}`,

  /* ---------- 新的小怪 ---------- */
  // 洗澡小鴨：浴缸裡的黃色小鴨，側著臉只看得到一隻眼睛，頭上頂著泡泡
  duck: () => `<ellipse cx="50" cy="89" rx="40" ry="6.400" fill="#a8dcf6" opacity=".55"/>` + advPaper([
    {d: 'M17 66Q7 56 12 47Q21 55 30 60Z', c: '#ffd24a', sh: 1},
    {d: advEll(47, 72, 33, 17.500), c: '#ffd24a', sh: 1, clip: [{d: advEll(47, 90, 36, 10), c: '#f2b33d'}]},
    {d: advEll(39, 69, 14, 8.600, -14), c: '#ffe27a', sh: 1},
    {d: advEll(62, 42, 21, 19.500), c: '#ffd24a', sh: 1, hl: [50, 34, 4.400, 6, 24]},
    {d: 'M77 45Q92 39 98 46Q96 54 79 54Z', c: '#f28a3a', sh: 1, clip: [{d: 'M74 50Q88 51 100 47V60H74Z', c: '#d9663a'}]},
  ]) + `${advBub(54, 18, 7)}${advBub(66, 14, 4.600)}${advBub(44, 15, 3.600)}<ellipse cx="69" cy="40" rx="3.800" ry="5" fill="${ADV_INK}"/><circle cx="70.200" cy="38" r="1.600" fill="#fff"/>${advLine('M65.600 35l-2.400 -1.400M66.600 33.400l-1.400 -2.200', ADV_INK, 1.200)}<ellipse cx="62" cy="50" rx="4.400" ry="2.600" fill="#ff9c7a" opacity=".75"/>
    ${advBub(14, 30, 4)}${advBub(24, 20, 2.600)}`,
  // 肥皂泡泡魚：一塊粉紅肥皂變成的魚，側面一隻大魚眼，嘴巴嘟嘟的一直吐泡泡
  soapfish: () => advGround(28) + advPaper([
    {d: 'M24 56Q10 36 2 38Q8 52 4 60Q8 72 4 80Q14 80 24 64Z', c: '#c7bcf5', sh: 1, clip: [{d: 'M4 44L22 57M4 60H22M6 76L22 63', c: '#a99bd4'}]},
    {d: 'M40 36Q50 16 68 28Q64 32 66 38Z', c: '#c7bcf5', sh: 1},
    {d: 'M20 58Q20 36 46 36H68Q90 37 90 58Q90 80 68 80H46Q20 80 20 58Z', c: '#ffb9d4', sh: 1, hl: [38, 45, 9, 3.400, -8],
      clip: [{d: 'M14 70Q24 62 34 70T54 70T74 70T94 70V86H14Z', c: '#fff4f8'}, {d: 'M34 54q3 -4 6 0t6 0M34 61q3 -4 6 0t6 0', c: '#ffb9d4'}]},
    {d: 'M48 64Q40 76 50 83Q58 78 57 68Z', c: '#c7bcf5', sh: 1},
  ]) + `${advLine('M32 53q3 -3.600 6 0t6 0t6 0', '#f08cb4', 1.800)}<circle cx="71" cy="53" r="9" fill="#fff" stroke="${ADV_INK}" stroke-width="1.200"/><circle cx="73" cy="53.600" r="5.800" fill="#3fae9e"/><circle cx="73.600" cy="53.800" r="3.400" fill="${ADV_INK}"/><circle cx="75" cy="51.600" r="1.500" fill="#fff"/>
    <ellipse cx="90" cy="63" rx="3" ry="4.200" fill="#f08cb4"/><ellipse cx="90.800" cy="63" rx="1.400" ry="2.400" fill="${ADV_INK}"/><ellipse cx="66" cy="67" rx="4" ry="2.300" fill="#ff8fb4" opacity=".7"/>${advBub(92, 48, 3.600)}${advBub(88, 32, 5.400)}${advBub(96, 20, 3)}`,
  // 棉花羊：身體是一大朵棉花，臉黑黑的，瞳孔跟真的羊一樣是橫的一條
  sheep: () => advGround(32) + advPaper([
    {d: 'M34 78V90M44 80V91M56 80V91M66 78V90', c: '#5c4a5e', w: 5},
    {d: advBlob(50, 58, 29, 13, 5.400), c: '#fffaf2', sh: 1, hl: [30, 42, 8, 4.600, -30], clip: [{d: advEll(50, 84, 31, 9), c: '#efe5d8'}]},
    {d: advEll(31, 52, 7, 4, -28) + advEll(69, 52, 7, 4, 28), c: '#7d6884', sh: 1},
    {d: advEll(50, 56, 15, 15.500), c: '#6b5870', sh: 1}, {d: advBlob(50, 41, 11, 7, 3.400), c: '#fffaf2', sh: 1},
  ]) + `<circle cx="43.500" cy="55" r="4.800" fill="#fff6e2"/><circle cx="56.500" cy="55" r="4.800" fill="#fff6e2"/><rect x="40.200" y="53.800" width="6.600" height="2.400" rx="1.200" fill="${ADV_INK}"/><rect x="53.200" y="53.800" width="6.600" height="2.400" rx="1.200" fill="${ADV_INK}"/>
    <path d="M47.600 62h4.800l-2.400 2.400z" fill="#f49ab0"/>${advLine('M46 67.400q2 1.800 4 0q2 1.800 4 0', '#fff6e2', 1.300)}<ellipse cx="38.600" cy="62" rx="3.200" ry="1.800" fill="#f49ab0" opacity=".6"/><ellipse cx="61.400" cy="62" rx="3.200" ry="1.800" fill="#f49ab0" opacity=".6"/>`,
  // 鑰匙蝙蝠：尾巴是一把鑰匙，瞳孔是鑰匙孔，打不開任何一扇門
  keybat: () => advGround(18) + advPaper([
    {d: 'M50 58V90', c: '#f2b33d', w: 4.400, sh: 1}, {d: 'M52 78h9v4h-9ZM52 86h7v4h-7Z', c: '#f2b33d', sh: 1},
    {d: 'M36 48Q22 26 3 30Q10 38 7 48Q15 46 18 55Q25 50 29 59Q33 54 39 57Z', c: '#8574b8', sh: 1, clip: [{d: 'M3 30L38 54L14 34Z', c: '#a99bd4'}]},
    {d: 'M64 48Q78 26 97 30Q90 38 93 48Q85 46 82 55Q75 50 71 59Q67 54 61 57Z', c: '#8574b8', sh: 1, clip: [{d: 'M97 30L62 54L86 34Z', c: '#a99bd4'}]},
    {d: 'M34 36L33 17L46 29ZM66 36L67 17L54 29Z', c: '#8574b8', sh: 1, clip: [{d: 'M37 32L36.500 22.500L43 29ZM63 32L63.500 22.500L57 29Z', c: '#f9b8cc'}]},
    {d: advBlob(50, 48, 18.500, 14, 1.800), c: '#8574b8', sh: 1, hl: [41, 37, 4, 2.400, -28], clip: [{d: advEll(50, 62, 12, 9), c: '#c7bcf5'}]},
  ]) + `${amKeyEye(43, 46, 5.400)}${amKeyEye(57, 46, 5.400)}<path d="M46.400 56.400l1.800 3l1.800 -3l1.800 3l1.800 -3" fill="#fff" stroke="${ADV_INK}" stroke-width="1" stroke-linejoin="round"/>${advBlush(37, 63, 54, 2.800)}`,
  // 迴紋針小蛇：一根迴紋針彎成的蛇，眼睛小小兩點、眉毛很粗
  clip: () => advGround(36) + advPaper([
    {d: 'M14 86H74Q90 86 90 72Q90 58 74 58H30Q17 58 17 46Q17 34 30 34H58', c: '#8f8da6', w: 9.600, sh: 1},
    {d: 'M14 86H74Q90 86 90 72Q90 58 74 58H30Q17 58 17 46Q17 34 30 34H58', c: '#c9c6de', w: 6.400},
    {d: 'M14 84.600H74Q88 84.600 88.600 72M30 32.600H58M74 59.400H30Q18.500 59.400 18.400 46', c: '#ecebf6', w: 1.500},
    {d: 'M78 32L92 33L88 36L95 39', c: '#e8687c', w: 2},
    {d: 'M50 32Q50 18 66 18Q83 19 83 32Q82 46 65 46Q50 45 50 32Z', c: '#c9c6de', sh: 1, hl: [59, 23.500, 5, 2.600, -18], clip: [{d: advEll(66, 46, 18, 7), c: '#b3b0cc'}]},
  ]) + `${amDot(63, 32, 1.900)}${amDot(74, 32, 1.900)}${advLine('M58 25.600l7.600 2.600M79.400 25.600l-7.400 2.600', ADV_INK, 3)}${advLine('M64 38.600q4.600 2.600 9 0', ADV_INK, 1.800)}${advBlush(58.500, 78.500, 37.500, 3)}`,
  // 布丁史萊姆：冰箱裡被忘記的布丁，一晃就快哭出來
  pudding: () => advGround(36) + advPaper([
    {d: 'M17 86Q20 58 30 44Q38 34 50 34Q62 34 70 44Q80 58 83 86Q50 94 17 86Z', c: '#ffe9a8', sh: 1, hl: [30, 58, 4, 8, 14],
      clip: [{d: 'M10 30H90V52Q83 60 78 52Q73 62 66 53Q60 63 52 54Q45 62 38 53Q31 62 25 52Q18 58 10 52Z', c: '#c27a24'}, {d: 'M10 30H90V42Q50 50 10 42Z', c: '#d9953a'}, {d: advEll(50, 93, 36, 8), c: '#f6d688'}]},
  ]) + `${amTeary(39, 65, 5.800, 7)}${amTeary(61, 65, 5.800, 7)}${advLine('M31 56.400q4 -3.400 8.600 -3.400M69 56.400q-4 -3.400 -8.600 -3.400', ADV_INK, 1.700)}${advLine('M46 77.500q2 -2 4 0t4 0', ADV_INK, 1.800)}${advBlush(29, 71, 75, 4.400)}
    <path d="M30 72q2.800 5 0 7.400q-3 -2.400 0 -7.400Z" fill="#a8dcf6"/>${advLine('M8 60q-4 6 0 12M92 60q4 6 0 12M13 64q-2.400 4 0 8M87 64q2.400 4 0 8', '#d9b46a', 1.600)}`,
  // 餅乾小兵：薑餅做的小兵，五官是糖霜畫的，硬幣當盾牌、拐杖糖當長槍
  biscuit: () => advGround(30) + advPaper([
    {d: 'M16 92V26Q16 16 24 16Q31 17 30 25', c: '#fffdf8', w: 5, sh: 1}, {d: 'M14 84l5 -4M14 74l5 -4M14 64l5 -4M14 54l5 -4M14 44l5 -4M14 34l5 -4M18 21l5 -1.500', c: '#e2504f', w: 2.600},
    {d: 'M36 52H62Q78 50 83 60Q86 69 77 71L67 69V84Q68 92 60 92Q53 92 52 86L50 80L48 86Q47 92 40 92Q32 92 33 84V69L21 71Q13 70 15 61Q20 51 36 52Z', c: '#d08f48', sh: 1, hl: [38, 58, 4, 2], clip: [{d: 'M10 86H90V96H10Z', c: '#b9773a'}]},
    {d: advEll(49, 33, 20, 18.500), c: '#d08f48', sh: 1, hl: [38, 24, 5, 3, -28]},
    {d: 'M30 30Q33 16 49 14.500Q65 16 68 30Q62 22 56 26Q52 19 47 25Q41 20 38 27Q33 24 30 30Z', c: '#fffdf8', sh: 1},
    {d: advEll(79, 72, 15, 15), c: '#f2b33d', sh: 1, hl: [72, 63, 4, 2.200, -35], clip: [{d: advEll(79, 72, 11, 11), c: '#ffd36e'}, {d: advStar(79, 72.500, 8, 3.600), c: '#f2b33d'}]},
  ]) + `<circle cx="41" cy="35" r="3.800" fill="none" stroke="#fffdf8" stroke-width="2.400"/><circle cx="57" cy="35" r="3.800" fill="none" stroke="#fffdf8" stroke-width="2.400"/>${advLine('M43 43.600h3l2 2l2 -2l2 2l1.600 -2h2.400', '#fffdf8', 1.900)}<circle cx="34.500" cy="41" r="2.400" fill="#ff8fa4"/><circle cx="63.500" cy="41" r="2.400" fill="#ff8fa4"/>
    <circle cx="49.500" cy="60" r="2.600" fill="#e2504f"/><circle cx="49.500" cy="69" r="2.600" fill="#6cb87a"/>${advLine('M36 85q3 -2.400 6 0t6 0M52 85q3 -2.400 6 0t6 0', '#fffdf8', 1.600)}`,
  // 松果松鼠：腮幫子塞滿松子，被看到嚇一跳，眼睛睜得圓圓的
  squirrel: () => advGround(32) + advPaper([
    {d: 'M66 84Q94 82 93 54Q91 31 73 29Q62 30 65 42Q77 41 79 54Q79 68 62 73Z', c: '#b9733c', sh: 1, clip: [{d: 'M72 31Q90 36 88 58Q86 74 70 79L71 73Q82 68 82 54Q80 41 69 37Z', c: '#d99a5f'}]},
    {d: advEll(38, 90, 7.400, 3.800) + advEll(56, 90, 7.400, 3.800), c: '#a8683a'},
    {d: advEll(47, 74, 16, 16.500), c: '#d08a4c', sh: 1, clip: [{d: advEll(47, 79, 10, 11), c: '#fff1dc'}]},
    {d: 'M30 30L29 15L40 25ZM64 30L65 15L54 25Z', c: '#d08a4c', sh: 1, clip: [{d: 'M32 26L31.600 19L37.500 24.500ZM62 26L62.400 19L56.500 24.500Z', c: '#ffc2a0'}]},
    {d: 'M27 42Q29 24 47 24Q65 24 67 42Q72 48 68 55Q62 62 47 61Q32 62 26 55Q22 48 27 42Z', c: '#d08a4c', sh: 1, hl: [36, 31, 4, 2.400, -25], clip: [{d: advEll(33, 53, 10, 8) + advEll(61, 53, 10, 8), c: '#fff1dc'}]},
    {d: 'M38 70Q38 62 47 62Q56 62 56 70L54 82Q47 88 40 82Z', c: '#8a5a2a', sh: 1, clip: [{d: 'M36 68L41 72L36 76ZM42 64L47 68L42 72ZM47 64L52 68L47 72ZM53 68L58 72L53 76ZM42 74L47 78L42 82ZM47 74L52 78L47 82Z', c: '#a9733c'}]},
    {d: advEll(37, 72, 4, 3.400, 20) + advEll(57, 72, 4, 3.400, -20), c: '#d08a4c', sh: 1},
  ]) + `<circle cx="38.600" cy="43" r="6.200" fill="#fff" stroke="${ADV_INK}" stroke-width="1.100"/><circle cx="55.400" cy="43" r="6.200" fill="#fff" stroke="${ADV_INK}" stroke-width="1.100"/>${amDot(38.600, 43, 2)}${amDot(55.400, 43, 2)}
    <ellipse cx="47" cy="49" rx="2.200" ry="1.600" fill="${ADV_INK}"/><path d="M45 52h4v3.400q-2 .8 -4 0z" fill="#fff" stroke="${ADV_INK}" stroke-width=".9"/>${advBlush(30.500, 63.500, 53, 3.600)}${advLine('M20 26l-3 -4M25 21l-1.400 -4.600', ADV_INK, 1.600)}`,
  // 睡帽貓頭鷹：戴著睡帽卻一直睡不著，眼睛又大又圓，下面有黑眼圈
  owl: () => advGround(30) + advPaper([
    {d: 'M40 89v4M36 90v3M44 90v3M60 89v4M56 90v3M64 90v3', c: '#f2b33d', w: 2.600},
    {d: 'M50 30Q80 30 80 62Q80 90 50 90Q20 90 20 62Q20 30 50 30Z', c: '#8c7fd0', sh: 1, clip: [{d: advEll(50, 78, 19, 19), c: '#d9d1fb'}]},
    {d: 'M21 56Q8 66 14 82Q24 80 29 68ZM79 56Q92 66 86 82Q76 80 71 68Z', c: '#6f62b4', sh: 1},
    {d: 'M50 38Q66 32 76 42Q80 56 68 64Q56 68 50 58Q44 68 32 64Q20 56 24 42Q34 32 50 38Z', c: '#c7bcf5', sh: 1},
    {d: 'M26 36Q30 8 58 8Q86 8 95 28Q98 38 90 38Q82 24 68 27Q46 31 26 36Z', c: '#6cb8e6', sh: 1, hl: [46, 15, 7, 2.600, -16], clip: [{d: advStar(56, 20, 4.400, 1.900) + advStar(77, 18, 3.400, 1.500) + advStar(40, 27, 2.800, 1.200), c: '#fff7c2'}]},
    {d: 'M22 34Q46 24 74 27L75 34Q47 31 24 42Z', c: '#fffdf8', sh: 1}, {d: advBlob(91, 41, 5, 7, 1.400), c: '#fffdf8', sh: 1},
  ]) + `${amOwlEye(38, 50, 9.400)}${amOwlEye(62, 50, 9.400)}${advLine('M30.600 60.600q7 4 14.400 .4M55 61q7.400 3.600 14.400 -.4', '#6f62b4', 1.700)}<path d="M46 57.600h8l-4 7z" fill="#f2b33d" stroke="#c9832a" stroke-width=".8"/>
    ${advLine('M40 74q3.300 3 6.600 0M53.400 74q3.300 3 6.600 0M46.700 81q3.300 3 6.600 0', '#8c7fd0', 1.800)}`,
});

/* ---------- 種類（圖鑑 25～47） ---------- */
// 長大以後的學招：原本的＋更高級的，照等級排
const amLs = (base, more) => [...ADV_SP[base].ls, ...more].sort((a, b) => a[0] - b[0]);
Object.assign(ADV_SP, {
  // 三隻娃娃
  egg:     {n: '蛋黃哥', doll: 1, t: ['soft'], b: [125, 40, 115, 50, 100, 20], ex: 64, rate: 45,
            d: '最耐打、最慢、最不想動。比賽比到一半會躺下來。',
            ls: [[1, 'flop'], [1, 'meh'], [6, 'eggshell'], [11, 'turnover'], [16, 'mushy'], [21, 'goo'], [26, 'snooze'], [30, 'flatten'], [37, 'whatever'], [45, 'quilt']]},
  dino:    {n: '龍龍', doll: 1, t: ['wild', 'hard'], b: [70, 100, 75, 70, 45, 90], ex: 64, rate: 45,
            d: '又快又會打，可是怕心思招。最喜歡躲貓貓。',
            ls: [[1, 'tailwhip'], [1, 'hehe'], [6, 'leafhat'], [12, 'prank'], [18, 'peekaboo'], [24, 'notme'], [30, 'dinohead'], [37, 'rawr'], [44, 'dinorush']]},
  nyanko:  {n: '貓咪老師', doll: 1, t: ['sweet', 'dream'], b: [90, 75, 70, 105, 70, 40], ex: 64, rate: 45,
            d: '什麼都會一點，心思很高。本大爺的點心，誰都不准碰。',
            ls: [[1, 'catpaw'], [1, 'bigboss'], [7, 'sneaksnack'], [13, 'poisontest'], [18, 'twodrinks'], [24, 'snackshelf'], [30, 'tsundere'], [35, 'stardust'], [40, 'bigform'], [45, 'nyanroar']]},

  // 前面三張地圖的小怪長大以後
  fluffy:     {n: '毛毛團', no: 25, t: ['soft'], b: [80, 65, 75, 65, 75, 70], ex: 125, rate: 90,
               d: '灰塵毛球越滾越大，毛長到蓋住眼睛。看不到路，所以走到哪裡算哪裡。', ls: amLs('dust', [[16, 'cottonwall'], [25, 'wrap'], [30, 'cutecry'], [36, 'pillowwar'], [44, 'quilt']])},
  socks:      {n: '襪子雙胞胎', no: 26, t: ['soft', 'wild'], b: [70, 95, 65, 45, 60, 100], ex: 130, rate: 90,
               d: '襪子精終於找到另一隻了。顏色不一樣，不過牠們說這樣才好認。', ls: amLs('sock', [[20, 'furyswipe'], [27, 'quickhit'], [34, 'rampage'], [42, 'pillowwar']])},
  coatbug:    {n: '大衣鈕扣甲蟲', no: 27, t: ['hard'], b: [75, 85, 115, 45, 80, 50], ex: 138, rate: 90,
               d: '幫自己縫了一件格子大衣，留了兩撇線頭鬍子。見到人會先點頭。', ls: amLs('button', [[22, 'hide2'], [28, 'ironcoin'], [35, 'headslam'], [43, 'safebox']])},
  mallowfly:  {n: '棉花糖蝴蝶', no: 28, t: ['sweet', 'dream'], b: [70, 50, 60, 100, 85, 90], ex: 138, rate: 90,
               d: '糖粒小蟲睡了一覺，醒來就有翅膀了。飛過的地方會下一點點糖霜。', ls: amLs('sugar', [[18, 'stardust'], [24, 'sleepy'], [30, 'hotcocoa'], [37, 'seed'], [44, 'cakebomb']])},
  umbrog:     {n: '雨傘青蛙', no: 29, t: ['water'], b: [85, 60, 75, 90, 80, 70], ex: 138, rate: 90,
               d: '雨滴蝌蚪長出腳了。撐傘不是怕淋濕，是因為牠走到哪裡，哪裡就下雨。', ls: amLs('drop', [[18, 'bubblebeam'], [24, 'raindance'], [30, 'icecube'], [36, 'spout'], [44, 'bathwave']])},
  maplehog:   {n: '楓葉刺蝟', no: 30, t: ['wild'], b: [80, 105, 85, 45, 60, 75], ex: 142, rate: 90,
               d: '背上的落葉換成了大楓葉，走路也站得直直的。秋天的時候最有精神。', ls: amLs('hog', [[24, 'sunnyday'], [29, 'furyswipe'], [36, 'whip'], [42, 'rampage']])},
  crane:      {n: '信差紙鶴', no: 31, t: ['dream', 'hard'], b: [70, 70, 70, 95, 70, 105], ex: 148, rate: 80,
               d: '迷路的紙飛機把自己折成紙鶴，終於知道要寄去哪裡了。', ls: amLs('plane', [[20, 'bounceback'], [26, 'stardust'], [33, 'ironcoin'], [39, 'focusup'], [45, 'meteor']])},
  moonshroom: {n: '月光蘑菇', no: 32, t: ['dream', 'wild'], b: [90, 70, 75, 110, 95, 55], ex: 162, rate: 60,
               d: '夜光蘑菇碰到月亮石，帽子裡住進了一彎月亮。連牠的瞳孔也是彎彎的。', ls: amLs('shroom', [[28, 'stardust'], [35, 'sleepy'], [44, 'meteor']])},
  snowman:    {n: '雪人寶寶', no: 33, t: ['soft', 'water'], b: [90, 75, 85, 70, 75, 55], ex: 132, rate: 90, winter: 1,
               d: '滾滾雪球滾到停不下來，最後疊成了雪人。眼睛是撿來的煤炭，一邊大一邊小。', ls: amLs('snow', [[22, 'icecube'], [29, 'snowday'], [35, 'icecream'], [43, 'quilt']])},
  // 新地圖的小怪
  sheep:      {n: '棉花羊', no: 34, t: ['soft'], b: [60, 40, 55, 50, 55, 40], ex: 62, rate: 180,
               d: '身上的毛是棉花。下雨天會吸飽水，變得很重，走不動。',
               ls: [[1, 'roll'], [1, 'cutecry'], [8, 'curl'], [14, 'fluff'], [20, 'sleepy'], [26, 'bigball']]},
  pillowsheep:{n: '抱枕羊', no: 35, t: ['soft'], b: [100, 70, 90, 70, 90, 40], ex: 145, rate: 80,
               d: '一直抱著一個抱枕。那個抱枕不是牠的，牠也沒有要還。', ls: [[1, 'roll'], [1, 'cutecry'], [8, 'curl'], [14, 'fluff'], [20, 'sleepy'], [26, 'bigball'], [30, 'drowsy'], [36, 'cottonwall'], [42, 'pillowwar'], [47, 'quilt']]},
  squirrel:   {n: '松果松鼠', no: 36, t: ['wild', 'hard'], b: [45, 65, 55, 35, 45, 75], ex: 64, rate: 180,
               d: '腮幫子裡永遠塞著三顆松子。一有聲音就會嚇一跳，松子掉滿地。',
               ls: [[1, 'quickhit'], [1, 'stare'], [10, 'furyswipe'], [18, 'coin'], [24, 'conedrop'], [30, 'ironcoin']]},
  pineking:   {n: '松果大王', no: 37, t: ['wild', 'hard'], b: [80, 105, 85, 50, 60, 95], ex: 155, rate: 70,
               d: '自己做了王冠和披風，就說自己是大王。大家覺得很可愛，所以沒有人反對。', ls: [[1, 'quickhit'], [1, 'stare'], [10, 'furyswipe'], [18, 'coin'], [24, 'conedrop'], [30, 'ironcoin'], [34, 'burst'], [40, 'headslam'], [46, 'rampage']]},
  biscuit:    {n: '餅乾小兵', no: 38, t: ['sweet', 'hard'], b: [65, 85, 85, 40, 55, 60], ex: 92, rate: 140,
               d: '薑餅做的小兵，五官是糖霜畫的，所以表情永遠都一樣。淋到雨會軟掉。',
               ls: [[1, 'bump'], [1, 'shell'], [12, 'sneaksnack'], [20, 'coin'], [28, 'ironcoin'], [34, 'sugarrush'], [42, 'safebox']]},
  pudding:    {n: '布丁史萊姆', no: 39, t: ['sweet', 'soft'], b: [70, 40, 50, 55, 60, 30], ex: 64, rate: 180,
               d: '在冰箱最裡面被忘記的布丁。稍微晃一下就會快哭出來。',
               ls: [[1, 'lick'], [1, 'yum'], [10, 'curl'], [18, 'goo'], [26, 'seed'], [32, 'snackshelf']]},
  caramel:    {n: '焦糖布丁', no: 40, t: ['sweet', 'soft'], b: [110, 60, 80, 95, 95, 35], ex: 158, rate: 80,
               d: '布丁史萊姆有了奶油和櫻桃，也有了自信。再也沒有人會忘記牠。', ls: [[1, 'lick'], [1, 'yum'], [10, 'curl'], [18, 'goo'], [26, 'seed'], [32, 'snackshelf'], [38, 'hotcocoa'], [42, 'marshmallow'], [46, 'cakebomb']]},
  duck:       {n: '洗澡小鴨', no: 41, t: ['water'], b: [55, 45, 55, 60, 55, 50], ex: 64, rate: 180,
               d: '從浴缸游出來的。捏一下會叫，可是牠不喜歡被捏。',
               ls: [[1, 'splash'], [1, 'huh'], [8, 'beak'], [14, 'bubblebeam'], [20, 'soak'], [27, 'spout'], [33, 'raindance']]},
  captain:    {n: '浴缸艦長鴨', no: 42, t: ['water', 'hard'], b: [90, 80, 95, 90, 75, 55], ex: 158, rate: 75,
               d: '洗澡小鴨當上了艦長，船就是牠的浴缸。眼罩底下的眼睛其實好好的。', ls: [[1, 'splash'], [1, 'huh'], [8, 'beak'], [14, 'bubblebeam'], [20, 'soak'], [27, 'spout'], [33, 'raindance'], [36, 'ironcoin'], [41, 'hide2'], [46, 'bathwave']]},
  soapfish:   {n: '肥皂泡泡魚', no: 43, t: ['water'], b: [60, 45, 55, 80, 65, 85], ex: 88, rate: 150,
               d: '一塊肥皂掉進水裡，變成了魚。游得越快，身體就越小一點點。',
               ls: [[1, 'bubble'], [1, 'swim'], [12, 'soapbub'], [20, 'bubblebeam'], [27, 'ripple'], [34, 'bigbub'], [42, 'bathwave']]},
  keybat:     {n: '鑰匙蝙蝠', no: 44, t: ['hard', 'dream'], b: [50, 55, 50, 50, 50, 80], ex: 66, rate: 180,
               d: '掉在山洞裡的鑰匙，倒掛著睡覺。到處找配得上牠的門，還沒找到。',
               ls: [[1, 'button'], [1, 'stare'], [10, 'quickhit'], [18, 'nightshade'], [26, 'bounceback'], [32, 'ironcoin'], [38, 'stardust']]},
  keyring:    {n: '鑰匙圈蝙蝠', no: 45, t: ['hard', 'dream'], b: [75, 80, 70, 75, 75, 110], ex: 155, rate: 75,
               d: '撿到一整串鑰匙，飛起來叮叮噹噹。門還是打不開，不過牠現在有很多朋友。', ls: [[1, 'button'], [1, 'stare'], [10, 'quickhit'], [18, 'nightshade'], [26, 'bounceback'], [32, 'ironcoin'], [37, 'coinflip'], [39, 'stardust'], [45, 'safebox']]},
  clip:       {n: '迴紋針小蛇', no: 46, t: ['hard'], b: [60, 80, 85, 40, 55, 75], ex: 92, rate: 150,
               d: '抽屜裡的迴紋針自己彎成一條蛇。看起來很兇，其實只是眉毛太粗。',
               ls: [[1, 'wrap'], [1, 'shell'], [12, 'pin'], [20, 'quickhit'], [28, 'ironcoin'], [36, 'headslam'], [44, 'safebox']]},
  owl:        {n: '睡帽貓頭鷹', no: 47, t: ['dream', 'wild'], b: [85, 60, 70, 95, 85, 65], ex: 148, rate: 90,
               d: '戴著睡帽，可是一直睡不著。每天晚上數星星，數到天亮還沒數完。',
               ls: [[1, 'dart'], [1, 'focusup'], [12, 'glow'], [20, 'sleepy'], [28, 'prank'], [34, 'stardust'], [40, 'moon'], [45, 'fullmoon']]},
});

/* ---------- 長大 ---------- */
for (const [k, lv, to] of [['dust', 16, 'fluffy'], ['sock', 20, 'socks'], ['button', 22, 'coatbug'], ['sugar', 18, 'mallowfly'], ['drop', 18, 'umbrog'], ['hog', 24, 'maplehog'],
  ['plane', 20, 'crane'], ['snow', 22, 'snowman'], ['sheep', 30, 'pillowsheep'], ['squirrel', 34, 'pineking'], ['duck', 36, 'captain'], ['keybat', 37, 'keyring'], ['pudding', 38, 'caramel']])
  ADV_SP[k].evo = [{lv, to}];
ADV_SP.shroom.evo = [{it: 'moon', to: 'moonshroom'}];

/* ---------- 特性（交到的時候隨機一個）、打倒給的練習點數 ----------
   大隻的只給不影響比賽難度的特性（回神要換下場才有用、睡不著只擋睡著），照原本調好的難度。 */
for (const [k, ab, y] of [
  ['dog', 'pinch_wild speedup', {spe: 2}], ['piggy', 'pinch_hard sturdy', {def: 2}], ['snoopy', 'pinch_dream tech', {spa: 2}], ['platy', 'pinch_water regen', {spd: 2}],
  ['sloth', 'thick regen', {spd: 2}], ['moodeng', 'guts scary', {spe: 2}], ['egg', 'thick cure', {hp: 2}], ['dino', 'scary pinch_wild', {atk: 2}], ['nyanko', 'focus peek', {spa: 2}],
  ['dust', 'pickup cure', {spe: 1}], ['sock', 'tech scary', {atk: 1}], ['button', 'sturdy pinch_hard', {def: 1}], ['sugar', 'sticky pinch_sweet', {spa: 1}], ['drop', 'wetbody swim', {spa: 1}],
  ['hog', 'chloro pinch_wild', {atk: 1}], ['plane', 'runaway float', {spe: 1}], ['shroom', 'luck awake', {spa: 2}], ['pillow', 'awake', {hp: 3}], ['snow', 'thick wetbody', {hp: 1}],
  ['cone', 'sturdy pinch_hard', {def: 1}], ['acorn', 'sturdy cure', {def: 1}], ['moss', 'absorb regen', {spd: 1}], ['twig', 'tech runaway', {spe: 1}], ['bee', 'pinch_sweet sticky', {spe: 1}],
  ['firefly', 'luck pinch_dream', {spa: 2}], ['stump', 'regen', {hp: 3}], ['mudball', 'wetbody thick', {hp: 1}], ['lilyfrog', 'swim pinch_water', {spa: 1}], ['crab', 'sturdy wetbody', {def: 1}],
  ['cattail', 'runaway chloro', {atk: 1}], ['strider', 'swim runaway', {spe: 2}], ['snail', 'sturdy regen', {spa: 2}], ['buffalo', 'regen', {hp: 3}],
  ['fluffy', 'pickup cure', {spe: 2}], ['socks', 'tech scary', {atk: 2}], ['coatbug', 'sturdy pinch_hard', {def: 2}], ['mallowfly', 'sticky luck', {spa: 2}], ['umbrog', 'drizzle swim', {spa: 2}],
  ['maplehog', 'chloro scary', {atk: 2}], ['crane', 'float runaway', {spe: 2}], ['moonshroom', 'luck awake', {spa: 3}], ['snowman', 'thick wetbody', {hp: 2}],
  ['sheep', 'absorb cure', {hp: 1}], ['pillowsheep', 'absorb thick', {spd: 2}], ['squirrel', 'pickup chloro', {spe: 1}], ['pineking', 'scary chloro', {atk: 2}], ['biscuit', 'sturdy pinch_sweet', {atk: 1, def: 1}],
  ['pudding', 'sticky thick', {hp: 1}], ['caramel', 'sunny sticky', {hp: 2}], ['duck', 'swim wetbody', {spd: 1}], ['captain', 'swim sturdy', {def: 2}], ['soapfish', 'wetbody swim', {spe: 1}],
  ['keybat', 'float peek', {spe: 1}], ['keyring', 'float peek', {spe: 2}], ['clip', 'sturdy tech', {def: 1}], ['owl', 'awake peek', {spa: 2}],
]) Object.assign(ADV_SP[k], {ab: ab.split(' '), y});

// 圖鑑重新排（advdata.js 載入時算的那一份還沒有新的）
ADV_DEX.splice(0, ADV_DEX.length, ...Object.keys(ADV_SP).filter(k => ADV_SP[k].no).sort((a, b) => ADV_SP[a].no - ADV_SP[b].no));
