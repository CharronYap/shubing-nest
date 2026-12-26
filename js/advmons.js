/* ================= 出門冒險：新小怪和長大（1219 大改版，企劃 docs/出門冒險企劃_1219.md 六） =================
   js/advdoor.js 在 js/adv.js 後面、js/advfx.js 前面載入（圖要用 adv.js 的 advPaper 那些）。
   - 原本的小怪加上 evo（長大）；長大以後的樣子大部分用原本的圖再加東西（變大、多一圈、換顏色）
   - 新小怪：洗澡小鴨、肥皂泡泡魚、棉花羊
   - 圖鑑照「長大前、長大後」排（ADV_DEX 重新排，編號跟著改） */

// 換顏色（SVG 的 feColorMatrix，手機 Safari 也可以；CSS filter 放在 SVG 裡面的 g 上 Safari 不一定有用）
const advHue = (deg, body) => { const id = 'ahr' + (advUid++); return `<defs><filter id="${id}"><feColorMatrix type="hueRotate" values="${deg}"/></filter></defs><g filter="url(#${id})">${body}</g>`; };
// 以 (cx, cy) 為中心放大縮小
const advScale = (k, body, cx = 50, cy = 60, dx = 0, dy = 0) => `<g transform="translate(${cx + dx} ${cy + dy}) scale(${k}) translate(${-cx} ${-cy})">${body}</g>`;

Object.assign(ADV_ART, {
  // 毛毛團：灰塵毛球滾大了，身上多一圈毛，頭上綁一個粉紅蝴蝶結
  fluffy: () => advGround(36) + advPaper([
    ...[[16, 52], [84, 52], [20, 76], [80, 76], [30, 34], [70, 34]].map(([x, y]) => ({d: advBlob(x, y, 8, 8, 2.4), c: '#ddd5ea', sh: 1})),
  ]) + advScale(1.12, ADV_ART.dust().replace(advGround(28), '')) + advPaper([
    {d: 'M50 28L40 22Q36 21 37 26L40 31Z M50 28L60 22Q64 21 63 26L60 31Z', c: '#ff8fb4', sh: 1},
    {d: advEll(50, 28.6, 3, 3), c: '#e8687c'},
  ]),

  // 襪子雙胞胎：襪子精找到另一隻了，一隻粉紅、一隻藍，中間一顆愛心
  socks: () => advGround(38) + advScale(.6, ADV_ART.sock().replace(advGround(26), ''), 50, 60, -22, 12)
    + advHue(185, advScale(.6, ADV_ART.sock().replace(advGround(26), ''), 50, 60, 18, 8))
    + `<path d="M50 32q-4 -5 -7 -1q-3 4 7 10q10 -6 7 -10q-3 -4 -7 1z" fill="#ff8fb4"/>`,

  // 大衣鈕扣甲蟲：鈕扣蟲長大了，背上的鈕扣變大，旁邊多了一件格子大衣（翅膀）和領子
  coatbug: () => advGround(36) + advPaper([
    {d: 'M50 40Q24 34 14 52Q8 72 26 84Q36 74 46 72Z', c: '#b98a64', sh: 1, clip: [{d: 'M0 50H60V53H0ZM0 64H60V67H0ZM22 30V90H25V30ZM36 30V90H39V30Z', c: '#a4764f'}]},
    {d: 'M50 40Q76 34 86 52Q92 72 74 84Q64 74 54 72Z', c: '#b98a64', sh: 1, clip: [{d: 'M40 50H100V53H40ZM40 64H100V67H40ZM61 30V90H64V30ZM75 30V90H78V30Z', c: '#a4764f'}]},
  ]) + advScale(1.08, ADV_ART.button().replace(advGround(30), ''), 50, 62) + advPaper([
    {d: 'M34 34L44 42L50 36L56 42L66 34L58 30H42Z', c: '#8a5a45', sh: 1},
  ]),

  // 棉花糖蝴蝶：糖粒小蟲變成的，身體是一節一節的棉花糖，翅膀撒著糖霜
  mallowfly: () => advGround(26) + advPaper([
    {d: 'M50 46Q30 12 12 24Q2 36 14 50Q26 60 48 55Z', c: '#ffc2dc', sh: 1, clip: [{d: advEll(25, 33, 7, 6) + advEll(36, 47, 4, 3.6), c: '#fff6e2'}, {d: advEll(19, 44, 2.4, 2), c: '#9d8fe0'}]},
    {d: 'M50 46Q70 12 88 24Q98 36 86 50Q74 60 52 55Z', c: '#ffc2dc', sh: 1, clip: [{d: advEll(75, 33, 7, 6) + advEll(64, 47, 4, 3.6), c: '#fff6e2'}, {d: advEll(81, 44, 2.4, 2), c: '#9d8fe0'}]},
    {d: 'M48 60Q30 61 22 75Q20 85 32 83Q44 79 49 66Z', c: '#d6ccff', sh: 1, clip: [{d: advEll(31, 75, 4, 3.4), c: '#fff6e2'}]},
    {d: 'M52 60Q70 61 78 75Q80 85 68 83Q56 79 51 66Z', c: '#d6ccff', sh: 1, clip: [{d: advEll(69, 75, 4, 3.4), c: '#fff6e2'}]},
    {d: 'M45 38Q41 26 34 20M55 38Q59 26 66 20', c: '#c98a2a', w: 2},
    {d: advRect(34, 19, 6.4, 1.6) + advRect(66, 19, 6.4, 1.6), c: '#fff6e2', sh: 1},
    {d: advRect(50, 84, 10, 3), c: '#fff6e2', sh: 1},
    {d: advRect(50, 72, 13, 3.4), c: '#ffe3ef', sh: 1},
    {d: 'M37 44Q37 36 50 36Q63 36 63 44V56Q63 62 50 62Q37 62 37 56Z', c: '#fffdf8', sh: 1, hl: [43, 41, 3, 2]},
  ]) + `${advEye(45, 50, 3.4, 4.2, '#d9608f')}${advEye(55, 50, 3.4, 4.2, '#d9608f')}${advBlush(40.5, 59.5, 56, 2.8)}${advLine('M47.6 57q2.4 2.2 4.8 0')}
    <g fill="#fff"><path d="${advStar(14, 16, 3, 1.1)}"/><path d="${advStar(88, 62, 2.6, 1)}"/><circle cx="90" cy="16" r="1.4"/></g>`,

  // 雨傘青蛙：雨滴蝌蚪長出腳了，撐著一把黃色的雨傘
  umbrog: () => advGround(34) + advPaper([
    {d: 'M50 30Q60 44 70 60', c: '#8a5a45', w: 2.4},
    {d: 'M14 32Q16 9 50 7Q84 9 86 32Q80 27 74 32Q68 27 62 32Q56 27 50 32Q44 27 38 32Q32 27 26 32Q20 27 14 32Z', c: '#f2b33d', sh: 1, hl: [33, 16, 9, 3, -12],
      clip: [{d: 'M38 0L44 40H56L62 0Z', c: '#ffd36e'}, {d: 'M10 0L22 40H28L22 0ZM90 0L78 40H72L78 0Z', c: '#e8a332'}]},
    {d: advEll(50, 6, 2.4, 2.4), c: '#f2b33d'},
    {d: advEll(30, 88, 10, 4.6) + advEll(70, 88, 10, 4.6), c: '#5fa8d8', sh: 1},
    {d: 'M22 72Q20 48 50 46Q80 48 78 72Q78 91 50 91Q22 91 22 72Z', c: '#8ccbee', sh: 1, hl: [33, 56, 6, 4, -25], clip: [{d: advEll(50, 80, 18, 10), c: '#e2f4fd'}]},
    {d: advEll(36, 47, 9, 8) + advEll(64, 47, 9, 8), c: '#8ccbee', sh: 1},
    {d: advEll(71, 61, 5, 4.4), c: '#8ccbee', sh: 1},
  ]) + `${advEye(36, 47, 4.6, 5.4, '#3f7fb0')}${advEye(64, 47, 4.6, 5.4, '#3f7fb0')}${advBlush(29, 71, 64, 4)}${advLine('M40 66q10 7 20 0')}
    <g fill="#a8dcf6"><path d="M8 44q3 5 0 7q-3 -2 0 -7Z"/><path d="M92 50q3 5 0 7q-3 -2 0 -7Z"/></g>`,

  // 楓葉刺蝟：落葉刺蝟長大了，背上換成紅色的大楓葉，頭上一片小楓葉
  maplehog: () => advGround(38) + advPaper([
    ...[[-160, '#c8402e'], [-130, '#e8603a'], [-100, '#c8402e'], [-70, '#e8603a'], [-40, '#d9663a']]
      .map(([a, c]) => advLeaf(44 + Math.cos(a * Math.PI / 180) * 26, 64 + Math.sin(a * Math.PI / 180) * 22, a + 90, c, 1.4)),
  ]) + advScale(1.08, ADV_ART.hog().replace(advGround(34), ''), 50, 66) + advPaper([advLeaf(70, 47, 20, '#e8603a', .8)]),

  // 信差紙鶴：紙飛機長大了，折成一隻紙鶴，背著一個小郵差包
  crane: () => advGround(28) + advPaper([
    {d: 'M50 58L18 18L44 50Z', c: '#e6e0f5', sh: 1},
    {d: 'M50 58L86 14L58 50Z', c: '#d8d0f2', sh: 1},
    {d: 'M64 62L94 46L88 54Z', c: '#e6e0f5', sh: 1},
    {d: 'M28 62L50 48L72 62L50 78Z', c: '#fffdf8', sh: 1, hl: [44, 57, 7, 2, -10]},
    {d: 'M36 60L26 40L32 38L44 56Z', c: '#fffdf8', sh: 1},
    {d: advEll(27, 33, 10, 9), c: '#fffdf8', sh: 1, clip: [{d: 'M14 36H40V44H14Z', c: '#e6e0f5'}]},
    {d: 'M17 34L7 37L17 39Z', c: '#f2b33d', sh: 1},
    {d: 'M42 66L60 56', c: '#9d8fe0', w: 2},
    {d: advRect(62, 70, 11, 2), c: '#c9a074', sh: 1, clip: [{d: advStar(62, 70, 2.8, 1.1), c: '#ffd36e'}]},
  ]) + `${advEye(24, 32, 2.8, 3.4, '#7a5ea8')}${advEye(31, 32, 2.8, 3.4, '#7a5ea8')}${advBlush(21, 34, 37, 2.2)}
    <g fill="#ffd36e"><path d="${advStar(86, 30, 3, 1.2)}"/><path d="${advStar(12, 70, 2.4, 1)}"/></g>`,

  // 月光蘑菇：夜光蘑菇照到月亮石，帽子變成夜空的顏色，上面一彎月亮
  moonshroom: () => advHue(-40, advScale(1.08, ADV_ART.shroom(), 50, 56)) + advPaper([
    {d: 'M60 10A12 12 0 1 0 72 28A9 9 0 1 1 60 10Z', c: '#ffe68a', sh: 1},
  ]) + `<g fill="#fff7c2"><path d="${advStar(20, 14, 3, 1.1)}"/><path d="${advStar(88, 44, 2.6, 1)}"/></g>`,

  // 雪人寶寶：滾滾雪球長大了，上面多疊一顆頭，紅手套戴在頭上，鼻子是紅蘿蔔
  snowman: () => advGround(32) + advPaper([
    {d: advBlob(50, 74, 26, 16, 1.6), c: '#f4f8ff', sh: 1, hl: [36, 64, 7, 4, -25], clip: [{d: advEll(50, 94, 28, 12), c: '#dbe9f6'}, {d: advEll(50, 66, 2.4, 2.4) + advEll(50, 76, 2.4, 2.4), c: '#7a8cae'}]},
    {d: 'M24 66Q12 60 8 50M76 66Q88 60 92 50', c: '#8a5a45', w: 2.4},
  ]) + advScale(.72, ADV_ART.snow().replace(advGround(30), ''), 55, 61, -4, -24) + advPaper([
    {d: 'M51 34L62 37L51 39Z', c: '#f28a3a', sh: 1},
  ]),

  // 洗澡小鴨：浴缸裡的黃色小鴨子，頭上頂著一顆泡泡
  duck: () => `<ellipse cx="50" cy="90" rx="38" ry="6" fill="#a8dcf6" opacity=".55"/>` + advPaper([
    {d: 'M16 66Q10 56 14 50Q22 58 28 60Z', c: '#ffd24a', sh: 1},
    {d: advEll(48, 72, 32, 17), c: '#ffd24a', sh: 1, hl: [34, 64, 8, 4, -15], clip: [{d: advEll(48, 88, 34, 9), c: '#f2b33d'}]},
    {d: advEll(40, 70, 13, 8, -15), c: '#ffe27a', sh: 1},
    {d: advEll(62, 40, 19, 18), c: '#ffd24a', sh: 1, hl: [54, 30, 6, 4, -20]},
    {d: advEll(82, 46, 10, 5.6, 8), c: '#f28a3a', sh: 1, clip: [{d: 'M70 47H96V54H70Z', c: '#d9663a'}]},
    {d: advEll(58, 16, 7, 7), c: '#e8f6ff', sh: 1, hl: [55, 13, 2.2, 1.6]},
  ]) + `${advEye(56, 37, 3.6, 4.4, '#8a5a2a')}${advEye(68, 37, 3.6, 4.4, '#8a5a2a')}${advBlush(51, 74, 46, 3.4)}
    <g fill="none" stroke="#a8dcf6" stroke-width="1.4"><circle cx="20" cy="30" r="4"/><circle cx="28" cy="20" r="2.4"/><circle cx="86" cy="22" r="2.8"/></g>`,

  // 肥皂泡泡魚：一塊粉紅肥皂變成的魚，身上有起泡的花紋，一直在吐泡泡
  soapfish: () => advGround(28) + advPaper([
    {d: 'M22 58L6 42Q4 58 6 74Z', c: '#d6ccff', sh: 1},
    {d: 'M44 38Q54 22 68 34Z', c: '#d6ccff', sh: 1},
    {d: 'M20 58Q20 38 48 38H70Q90 38 90 58Q90 78 70 78H48Q20 78 20 58Z', c: '#ffc2dc', sh: 1, hl: [36, 46, 10, 3.4, -6],
      clip: [{d: 'M24 66Q34 60 44 66T64 66T84 66V80H24Z', c: '#fff4f8'}, {d: advEll(40, 70, 3, 2.2) + advEll(58, 72, 2.4, 1.8) + advEll(76, 69, 2.8, 2), c: '#ffe3ef'}]},
    {d: 'M50 64Q44 74 52 78Z', c: '#d6ccff', sh: 1},
  ]) + `${advEye(68, 52, 4.4, 5.4, '#7a5ea8')}${advEye(80, 52, 3.4, 4.6, '#7a5ea8')}${advBlush(62, 86, 61, 3)}
    <ellipse cx="88" cy="60" rx="2" ry="2.4" fill="${ADV_INK}"/>
    <g fill="none" stroke="#9cc8ec" stroke-width="1.4"><circle cx="94" cy="44" r="3"/><circle cx="90" cy="32" r="4.4"/><circle cx="96" cy="20" r="2.4"/></g>`,

  // 棉花羊：身體是一朵棉花，臉是軟軟的粉色，頭上一撮棉花
  sheep: () => advGround(32) + advPaper([
    {d: advEll(32, 88, 4, 3.4) + advEll(44, 89, 4, 3.4) + advEll(58, 89, 4, 3.4) + advEll(70, 88, 4, 3.4), c: '#8a6a5a'},
    {d: 'M32 80v8M44 81v8M58 81v8M70 80v8', c: '#8a6a5a', w: 3.4},
    {d: advBlob(46, 64, 28, 13, 5), c: '#fffaf2', sh: 1, hl: [32, 52, 8, 4, -20], clip: [{d: advEll(46, 84, 30, 9), c: '#f1e7da'}]},
    {d: advEll(53, 50, 5.4, 3.2, -30) + advEll(81, 50, 5.4, 3.2, 30), c: '#ffc2d0', sh: 1},
    {d: advEll(67, 52, 13, 12), c: '#ffe3d6', sh: 1},
    {d: advBlob(67, 39, 10, 7, 3), c: '#fffaf2', sh: 1},
  ]) + `${advEye(62, 53, 3.2, 4, '#8a5a45')}${advEye(72, 53, 3.2, 4, '#8a5a45')}${advBlush(57, 77, 59, 3)}${advLine('M64.6 60q2.4 2.2 4.8 0')}`,
});

/* ---------- 種類 ---------- */
const advLs = (base, more) => [...ADV_SP[base].ls, ...more];
Object.assign(ADV_SP, {
  fluffy:    {n: '毛毛團', t: ['soft'], b: [80, 65, 75, 65, 75, 70], ex: 120, rate: 90, ab: ['pickup', 'cure'], y: {spe: 2},
              d: '灰塵毛球滾著滾著就變大了。沙發底下住不下了，搬到床底下。', ls: advLs('dust', [[16, 'cottonwall'], [22, 'wrap'], [28, 'sneeze'], [34, 'bigball'], [40, 'pillowwar']])},
  socks:     {n: '襪子雙胞胎', t: ['soft', 'wild'], b: [70, 95, 65, 45, 60, 100], ex: 130, rate: 90, ab: ['tech', 'scary'], y: {atk: 2},
              d: '襪子精終於找到另一隻了。不是同一雙，但是很合得來。', ls: advLs('sock', [[20, 'furyswipe'], [26, 'quickhit'], [32, 'rampage']])},
  coatbug:   {n: '大衣鈕扣甲蟲', t: ['hard'], b: [75, 85, 115, 45, 80, 50], ex: 135, rate: 90, ab: ['sturdy', 'pinch_hard'], y: {def: 2},
              d: '鈕扣蟲長大以後，自己做了一件大衣。冬天的時候很得意。', ls: advLs('button', [[22, 'hide2'], [28, 'ironcoin'], [34, 'headslam']])},
  mallowfly: {n: '棉花糖蝴蝶', t: ['sweet', 'dream'], b: [70, 50, 60, 100, 85, 90], ex: 135, rate: 90, ab: ['luck', 'sticky'], y: {spa: 2},
              d: '糖粒小蟲睡了一覺，醒來就有翅膀了。飛過的地方會下一點糖霜。', ls: advLs('sugar', [[18, 'stardust'], [22, 'sleepy'], [28, 'marshmallow'], [34, 'hotcocoa'], [40, 'sugarrush']])},
  umbrog:    {n: '雨傘青蛙', t: ['water'], b: [85, 60, 75, 90, 80, 70], ex: 135, rate: 90, ab: ['drizzle', 'swim'], y: {spa: 2},
              d: '雨滴蝌蚪長出腳了。撐著雨傘不是怕淋濕，是因為牠一出來就會下雨。', ls: advLs('drop', [[18, 'bubblebeam'], [24, 'raindance'], [30, 'icecube'], [36, 'icecream']])},
  maplehog:  {n: '楓葉刺蝟', t: ['wild'], b: [80, 105, 85, 45, 60, 75], ex: 140, rate: 90, ab: ['chloro', 'scary'], y: {atk: 2},
              d: '背上的落葉變成紅色的大楓葉。秋天的時候，沒有人比牠更有精神。', ls: advLs('hog', [[24, 'sunnyday'], [28, 'furyswipe'], [34, 'rampage']])},
  crane:     {n: '信差紙鶴', t: ['dream', 'hard'], b: [70, 70, 70, 95, 70, 105], ex: 145, rate: 80, ab: ['float', 'runaway'], y: {spe: 2},
              d: '迷路的紙飛機把自己折成紙鶴，終於知道要寄去哪裡了。', ls: advLs('plane', [[20, 'bounceback'], [26, 'stardust'], [32, 'ironcoin'], [38, 'focusup']])},
  moonshroom:{n: '月光蘑菇', t: ['dream', 'wild'], b: [90, 70, 75, 110, 95, 55], ex: 160, rate: 60, ab: ['luck', 'awake'], y: {spa: 3},
              d: '夜光蘑菇碰到月亮石，帽子變成夜空的顏色。整晚都亮亮的。', ls: advLs('shroom', [[30, 'sleepy'], [36, 'stardust']])},
  snowman:   {n: '雪人寶寶', t: ['soft', 'water'], b: [90, 75, 85, 70, 75, 55], ex: 130, rate: 90, winter: 1, ab: ['thick', 'wetbody'], y: {hp: 2},
              d: '滾滾雪球滾到停不下來，最後疊成了雪人。手套戴在頭上，因為牠沒有手。', ls: advLs('snow', [[22, 'icecube'], [28, 'snowday'], [34, 'icecream']])},
  duck:      {n: '洗澡小鴨', t: ['water'], b: [50, 45, 50, 55, 50, 50], ex: 55, rate: 190, ab: ['swim', 'wetbody'], y: {spd: 1},
              d: '從浴缸游出來的。捏一下會叫，可是牠不喜歡被捏。',
              ls: [[1, 'splash'], [1, 'huh'], [5, 'beak'], [9, 'swim'], [14, 'bubblebeam'], [20, 'soak'], [25, 'spout'], [31, 'raindance']]},
  soapfish:  {n: '肥皂泡泡魚', t: ['water'], b: [55, 45, 50, 80, 60, 85], ex: 90, rate: 150, ab: ['wetbody', 'swim'], y: {spe: 1},
              d: '一塊肥皂掉進河裡，變成了魚。游過的地方都是泡泡。',
              ls: [[1, 'bubble'], [1, 'swim'], [6, 'soak'], [10, 'bubblebeam'], [16, 'raindance'], [21, 'icecube'], [27, 'bathwave']]},
  sheep:     {n: '棉花羊', t: ['soft'], b: [60, 40, 55, 50, 55, 40], ex: 55, rate: 190, ab: ['cure', 'absorb'], y: {hp: 1},
              d: '身上的毛是棉花。下雨天會吸飽水，變得很重，走不動。',
              ls: [[1, 'roll'], [1, 'cutecry'], [6, 'curl'], [10, 'fluff'], [15, 'sleepy'], [20, 'cottonwall'], [26, 'wrap']]},
});
// 原本的小怪會長大
Object.assign(ADV_SP.dust,   {evo: [{lv: 16, to: 'fluffy'}]});
Object.assign(ADV_SP.sock,   {evo: [{lv: 20, to: 'socks'}]});
Object.assign(ADV_SP.button, {evo: [{lv: 22, to: 'coatbug'}]});
Object.assign(ADV_SP.sugar,  {evo: [{lv: 18, to: 'mallowfly'}]});
Object.assign(ADV_SP.drop,   {evo: [{lv: 18, to: 'umbrog'}]});
Object.assign(ADV_SP.hog,    {evo: [{lv: 24, to: 'maplehog'}]});
Object.assign(ADV_SP.plane,  {evo: [{lv: 20, to: 'crane'}]});
Object.assign(ADV_SP.shroom, {evo: [{it: 'moon', to: 'moonshroom'}]});
Object.assign(ADV_SP.snow,   {evo: [{lv: 22, to: 'snowman'}]});

/* ---------- 圖鑑順序：長大前、長大後排在一起 ---------- */
const ADV_DEX_ORDER = ['dust', 'fluffy', 'sock', 'socks', 'button', 'coatbug', 'sugar', 'mallowfly', 'drop', 'umbrog', 'hog', 'maplehog',
  'plane', 'crane', 'shroom', 'moonshroom', 'pillow', 'snow', 'snowman', 'duck', 'soapfish', 'sheep'];
ADV_DEX_ORDER.forEach((k, i) => { if (ADV_SP[k]) ADV_SP[k].no = i + 1; });
ADV_DEX.length = 0; ADV_DEX.push(...ADV_DEX_ORDER.filter(k => ADV_SP[k]));

/* ---------- 新小怪住哪裡 ---------- */
if (ADV_WORLD.r2){
  Object.assign(ADV_WORLD.r2.zones[0].mons, {duck: 20, sheep: 20});
  Object.assign(ADV_WORLD.r2.zones[1].mons, {duck: 15, soapfish: 20});
}
// 河邊步道：月亮石（晚上才看得到的小包包，之後再做；先放在河邊步道右上角）
if (ADV_WORLD.r2) ADV_WORLD.r2.items.push({k: 'r2-moon', x: 9, y: 1, id: 'moon'});

/* ---------- 第六期：浴缸港、鈕扣洞窟、點心街的小怪 ---------- */
Object.assign(ADV_ART, {
  // 鑰匙蝙蝠：頭是一把鑰匙的圓圈，翅膀是兩片紫色的布，尾巴是鑰匙的齒
  keybat: () => advGround(22) + advPaper([
    {d: 'M40 50Q22 30 6 38Q12 44 10 52Q18 50 22 58Q28 54 36 60Z', c: '#7a6aa8', sh: 1, clip: [{d: 'M0 46L40 52V60H0Z', c: '#6a5a98'}]},
    {d: 'M60 50Q78 30 94 38Q88 44 90 52Q82 50 78 58Q72 54 64 60Z', c: '#7a6aa8', sh: 1, clip: [{d: 'M100 46L60 52V60H100Z', c: '#6a5a98'}]},
    {d: 'M50 62V86', c: '#c3c0da', w: 6, sh: 1},
    {d: 'M50 76h7v4h-4v4h3v3h-6Z', c: '#c3c0da', sh: 1},
    {d: advEll(50, 48, 17, 16), c: '#d4d1e8', sh: 1, hl: [43, 40, 5, 3, -30], clip: [{d: advEll(50, 37, 5, 3.4), c: '#aeaacb'}]},
    {d: advEll(39, 33, 4.4, 6, -20) + advEll(61, 33, 4.4, 6, 20), c: '#d4d1e8', sh: 1},
  ]) + `${advEye(44, 50, 3.4, 4.2, '#7a5ea8')}${advEye(56, 50, 3.4, 4.2, '#7a5ea8')}${advBlush(39, 61, 57, 2.6)}<path d="M47 58l1.4 2.4l1.6 -2.4l1.6 2.4l1.4 -2.4" fill="none" stroke="${ADV_INK}" stroke-width="1.2" stroke-linejoin="round"/>`,
  // 鑰匙圈蝙蝠：長大了，身上掛著一整串鑰匙
  keyring: () => advScale(1.12, ADV_ART.keybat(), 50, 56) + advPaper([
    {d: 'M24 70Q30 80 40 84M76 70Q70 80 60 84', c: '#f2b33d', w: 2},
    {d: 'M22 70h-6v3h3v3h-4M78 70h6v3h-3v3h4', c: '#f2b33d', w: 2.4},
    {d: advEll(50, 14, 7, 5), c: '#f2b33d', sh: 1, clip: [{d: advEll(50, 14, 3.4, 2), c: '#fffdf8'}]},
  ]),
  // 迴紋針小蛇：一根迴紋針彎成的蛇，頭是圓的，舌頭是紅色的線頭
  clip: () => advGround(30) + advPaper([
    {d: 'M22 86H72Q86 86 86 74Q86 62 72 62H32Q20 62 20 50Q20 40 32 40H62', c: '#9a98ad', w: 7.4, sh: 1},
    {d: 'M22 86H72Q86 86 86 74Q86 62 72 62H32Q20 62 20 50Q20 40 32 40H62', c: '#d4d1e8', w: 4.4},
    {d: advEll(68, 36, 13, 11), c: '#c3c0da', sh: 1, hl: [63, 30, 4, 2.4, -20]},
    {d: 'M80 40L88 42L85 44L90 46', c: '#e8687c', w: 1.6},
  ]) + `${advEye(64, 35, 3.2, 4, '#6c84c8')}${advEye(73, 35, 3.2, 4, '#6c84c8')}${advBlush(60, 77, 41, 2.6)}${advLine('M66.6 42q2 1.6 4 0')}`,
  // 布丁史萊姆：一顆會晃的布丁，頭上淋焦糖
  pudding: () => advGround(32) + advPaper([
    {d: 'M22 86Q18 60 28 42Q36 30 50 30Q64 30 72 42Q82 60 78 86Q50 92 22 86Z', c: '#ffe7b0', sh: 1, hl: [33, 50, 5, 9, 10],
      clip: [{d: 'M10 30H90V46Q84 52 80 46Q76 54 70 47Q66 55 60 48Q55 56 50 48Q45 55 40 48Q34 54 30 47Q25 53 20 46Q16 50 10 46Z', c: '#c9832a'}, {d: advEll(50, 92, 32, 8), c: '#f2d28a'}]},
    {d: advEll(50, 88, 32, 4), c: '#fffdf8', sh: 1},
  ]) + `${advEye(42, 62, 3.8, 4.8, '#c9832a')}${advEye(58, 62, 3.8, 4.8, '#c9832a')}${advBlush(35, 65, 70, 3.4)}<path d="M46.6 70q3.4 3.6 6.8 0z" fill="${ADV_INK}"/>
    <g fill="#fff6e2"><circle cx="16" cy="40" r="1.6"/><circle cx="84" cy="56" r="1.3"/></g>`,
  // 焦糖布丁：布丁長大了，上面多一坨奶油和一顆櫻桃，坐在盤子上
  caramel: () => advScale(1.14, ADV_ART.pudding(), 50, 70) + advPaper([
    {d: advBlob(50, 25, 12, 9, 2.4), c: '#fffdf8', sh: 1},
    {d: 'M52 14Q56 6 62 4', c: '#5a8a3a', w: 1.6},
    {d: advEll(51, 14, 5, 5), c: '#e2504f', sh: 1, hl: [49.4, 12.4, 1.6, 1.1]},
  ]),
  // 餅乾小兵：一塊薑餅人，拿著硬幣當盾牌
  biscuit: () => advGround(28) + advPaper([
    {d: 'M38 40H62Q76 40 80 52Q82 60 74 60H66V84Q66 90 60 90H56L50 78L44 90H40Q34 90 34 84V60H26Q18 60 20 52Q24 40 38 40Z', c: '#d9984f', sh: 1, hl: [40, 50, 5, 3],
      clip: [{d: 'M38 66h4M44 66h4M50 66h4', c: '#fffdf8'}]},
    {d: 'M40 66h3M48 66h3M56 66h3', c: '#fffdf8', w: 1.6},
    {d: advEll(50, 30, 15, 14), c: '#d9984f', sh: 1, hl: [44, 22, 4, 2.4, -20]},
    {d: 'M36 28Q50 18 64 28', c: '#fffdf8', w: 1.8},
    {d: advEll(80, 64, 12, 12), c: '#f2b33d', sh: 1, hl: [76, 58, 3.4, 2], clip: [{d: advStar(80, 64, 6, 2.6), c: '#ffd36e'}]},
  ]) + `${advEye(45, 32, 2.8, 3.4, '#6a3a1a')}${advEye(55, 32, 2.8, 3.4, '#6a3a1a')}${advBlush(40, 60, 37, 2.6)}${advLine('M47 38q3 2.4 6 0', '#fffdf8')}`,
  // 浴缸艦長鴨：洗澡小鴨長大了，戴著船長帽、拿著船錨
  captain: () => advScale(1.06, ADV_ART.duck(), 50, 62) + advPaper([
    {d: 'M44 22Q46 10 62 10Q78 10 80 22Q62 18 44 22Z', c: '#fffdf8', sh: 1},
    {d: 'M42 24Q62 18 82 24L80 28Q62 22 44 28Z', c: '#2b3a6a', sh: 1},
    {d: advEll(62, 15, 3, 3), c: '#f2b33d'},
    {d: 'M18 50V80M10 72Q18 84 26 72M13 56H23', c: '#7a8cae', w: 2.6},
    {d: advEll(18, 47, 3.4, 3.4), c: '#7a8cae'},
  ]),
  // 抱枕羊：棉花羊長大了，抱著一個軟軟的抱枕
  pillowsheep: () => advScale(1.12, ADV_ART.sheep(), 50, 66) + advPaper([
    {d: 'M28 64Q26 56 34 56H52Q60 56 58 64V78Q60 86 52 86H34Q26 86 28 78Z', c: '#c7bcf5', sh: 1, hl: [34, 62, 4, 2],
      clip: [{d: advStar(43, 71, 5, 2.2), c: '#fff7c2'}]},
  ]),
});
Object.assign(ADV_SP, {
  keybat:  {n: '鑰匙蝙蝠', t: ['hard', 'dream'], b: [45, 50, 45, 45, 45, 75], ex: 58, rate: 190, ab: ['float', 'peek'], y: {spe: 1},
            d: '掉在洞窟裡的鑰匙，倒掛著睡覺。牠打不開任何一扇門，但是很努力。',
            ls: [[1, 'button'], [1, 'stare'], [6, 'quickhit'], [11, 'bounceback'], [16, 'ironcoin'], [22, 'nightshade'], [28, 'stardust']], evo: [{lv: 24, to: 'keyring'}]},
  keyring: {n: '鑰匙圈蝙蝠', t: ['hard', 'dream'], b: [75, 80, 70, 70, 75, 110], ex: 150, rate: 80, ab: ['float', 'peek'], y: {spe: 2},
            d: '鑰匙蝙蝠撿到很多鑰匙，串成一串掛在身上。走路叮叮噹噹，躲不起來。',
            ls: [[1, 'button'], [1, 'stare'], [6, 'quickhit'], [11, 'bounceback'], [16, 'ironcoin'], [22, 'nightshade'], [24, 'coinflip'], [28, 'stardust'], [30, 'headslam']]},
  clip:    {n: '迴紋針小蛇', t: ['hard'], b: [55, 75, 80, 40, 50, 70], ex: 85, rate: 150, ab: ['sturdy', 'tech'], y: {def: 1},
            d: '抽屜裡的迴紋針，自己彎成一條蛇。最喜歡把東西纏在一起。',
            ls: [[1, 'wrap'], [1, 'shell'], [7, 'pin'], [13, 'quickhit'], [19, 'ironcoin'], [25, 'headslam']]},
  pudding: {n: '布丁史萊姆', t: ['sweet', 'soft'], b: [70, 40, 50, 55, 60, 30], ex: 58, rate: 180, ab: ['sticky', 'thick'], y: {hp: 1},
            d: '冰箱裡忘了吃的布丁。走路的時候一直晃，晃久了自己會頭暈。',
            ls: [[1, 'lick'], [1, 'yum'], [6, 'curl'], [11, 'goo'], [16, 'seed'], [22, 'snackshelf']], evo: [{lv: 26, to: 'caramel'}]},
  caramel: {n: '焦糖布丁', t: ['sweet', 'soft'], b: [110, 60, 80, 90, 95, 35], ex: 150, rate: 80, ab: ['sticky', 'thick'], y: {hp: 2},
            d: '布丁長大以後，頭上多了一坨奶油和一顆櫻桃。很得意，但是不太動。',
            ls: [[1, 'lick'], [1, 'yum'], [6, 'curl'], [11, 'goo'], [16, 'seed'], [22, 'snackshelf'], [26, 'hotcocoa'], [32, 'marshmallow'], [38, 'sugarrush']]},
  biscuit: {n: '餅乾小兵', t: ['sweet', 'hard'], b: [65, 85, 85, 40, 55, 60], ex: 90, rate: 140, ab: ['sturdy', 'pinch_sweet'], y: {atk: 1, def: 1},
            d: '點心街的餅乾，拿著硬幣當盾牌守著店門口。被咬一口也不會哭。',
            ls: [[1, 'bump'], [1, 'shell'], [8, 'sneaksnack'], [14, 'coin'], [20, 'ironcoin'], [26, 'sugarrush']]},
  captain: {n: '浴缸艦長鴨', t: ['water', 'hard'], b: [85, 80, 90, 85, 75, 60], ex: 150, rate: 80, ab: ['swim', 'sturdy'], y: {def: 2},
            d: '洗澡小鴨長大以後，當上了浴缸的艦長。船錨是牙刷架改的。',
            ls: advLs('duck', [[25, 'ironcoin'], [31, 'raindance'], [37, 'bathwave']])},
  pillowsheep: {n: '抱枕羊', t: ['soft'], b: [100, 60, 90, 70, 90, 40], ex: 140, rate: 80, ab: ['cure', 'absorb'], y: {hp: 2},
            d: '棉花羊長大以後，一直抱著一個抱枕。抱枕不是牠的，牠也不還。',
            ls: advLs('sheep', [[20, 'cottonwall'], [28, 'yawn'], [34, 'pillowwar']])},
});
Object.assign(ADV_SP.duck, {evo: [{lv: 25, to: 'captain'}]});
Object.assign(ADV_SP.sheep, {evo: [{lv: 20, to: 'pillowsheep'}]});
['captain', 'soapfish', 'sheep', 'pillowsheep', 'keybat', 'keyring', 'clip', 'pudding', 'caramel', 'biscuit'].forEach(k => { if (!ADV_DEX_ORDER.includes(k)) ADV_DEX_ORDER.push(k); });
// duck 後面接 captain、sheep 後面接 pillowsheep
ADV_DEX_ORDER.splice(ADV_DEX_ORDER.indexOf('captain'), 1); ADV_DEX_ORDER.splice(ADV_DEX_ORDER.indexOf('duck') + 1, 0, 'captain');
ADV_DEX_ORDER.splice(ADV_DEX_ORDER.indexOf('pillowsheep'), 1); ADV_DEX_ORDER.splice(ADV_DEX_ORDER.indexOf('sheep') + 1, 0, 'pillowsheep');
ADV_DEX_ORDER.forEach((k, i) => { if (ADV_SP[k]) ADV_SP[k].no = i + 1; });
ADV_DEX.length = 0; ADV_DEX.push(...ADV_DEX_ORDER.filter(k => ADV_SP[k]));

/* ---------- 第七期：落葉森林的小怪 ---------- */
Object.assign(ADV_ART, {
  // 松果松鼠：抱著一顆松果的小松鼠，頭上戴著松果殼當安全帽
  squirrel: () => advGround(30) + advPaper([
    {d: 'M30 82Q8 80 10 56Q12 36 28 30Q40 26 40 40Q30 40 28 52Q26 66 38 72Z', c: '#c98a54', sh: 1, clip: [{d: 'M14 50Q24 42 34 48Q26 54 18 62Z', c: '#e0aa74'}]},
    {d: advEll(42, 88, 6, 3.4) + advEll(62, 88, 6, 3.4), c: '#a8683a'},
    {d: advEll(54, 72, 17, 16), c: '#d99a5f', sh: 1, hl: [46, 64, 4, 3, -20], clip: [{d: advEll(56, 78, 10, 9), c: '#fff1dc'}]},
    {d: advEll(56, 46, 16, 14), c: '#d99a5f', sh: 1, hl: [49, 40, 4, 2.6, -25]},
    {d: advEll(44, 34, 4, 6, -20) + advEll(68, 34, 4, 6, 20), c: '#d99a5f', sh: 1},
    {d: 'M40 40Q42 24 56 24Q70 24 72 40Q56 34 40 40Z', c: '#8a5a2a', sh: 1, clip: [{d: 'M40 30H74V32H40ZM40 36H74V38H40ZM50 20V44H52V20ZM60 20V44H62V20Z', c: '#6a3a1a'}]},
    {d: advEll(56, 76, 7, 8), c: '#a8683a', sh: 1, clip: [{d: 'M48 72H64V74H48ZM48 78H64V80H48Z', c: '#8a5a2a'}]},
  ]) + `${advEye(51, 48, 3.4, 4.2, '#6a3a1a')}${advEye(61, 48, 3.4, 4.2, '#6a3a1a')}${advBlush(46, 66, 54, 2.8)}<ellipse cx="56" cy="54" rx="1.6" ry="1.2" fill="${ADV_INK}"/>${advLine('M53.6 56.6q2.4 2 4.8 0')}`,
  // 松果大王：松果松鼠長大了，戴著松果做的王冠，披著葉子的披風
  pineking: () => advPaper([
    {d: 'M24 54Q14 74 22 90H78Q86 74 76 54Z', c: '#5a8a3a', sh: 1, clip: [{d: 'M20 70Q30 64 40 70T60 70T80 70V92H20Z', c: '#4a7a2e'}]},
  ]) + advScale(1.1, ADV_ART.squirrel(), 52, 62) + advPaper([
    {d: 'M42 26L40 12L48 20L56 8L62 20L70 12L68 26Z', c: '#f2b33d', sh: 1, clip: [{d: advEll(56, 20, 2.4, 2.4), c: '#e2504f'}]},
  ]),
  // 睡帽貓頭鷹：圓圓的貓頭鷹，戴著長長的睡帽，一隻眼睛還沒睡醒
  owl: () => advGround(28) + advPaper([
    {d: advEll(42, 90, 5, 3) + advEll(58, 90, 5, 3), c: '#f2b33d'},
    {d: 'M24 62Q14 70 18 82Q26 80 30 72Z M76 62Q86 70 82 82Q74 80 70 72Z', c: '#7a6aa8', sh: 1},
    {d: advEll(50, 64, 26, 26), c: '#9d8fe0', sh: 1, hl: [38, 50, 6, 4, -25], clip: [{d: advEll(50, 76, 16, 14), c: '#d6ccff'}, {d: 'M38 72q4 3 8 0M48 78q4 3 8 0M44 84q4 3 8 0', c: '#9d8fe0'}]},
    {d: advEll(40, 56, 9, 9) + advEll(60, 56, 9, 9), c: '#fffdf8', sh: 1},
    {d: 'M50 60L46 66H54Z', c: '#f2b33d', sh: 1},
    {d: 'M28 44Q34 20 58 18Q78 16 88 30Q90 36 84 38Q74 30 62 34Q48 38 28 44Z', c: '#6cb8e6', sh: 1, clip: [{d: advStar(58, 26, 3.4) + advStar(74, 26, 2.6), c: '#fff7c2'}]},
    {d: 'M26 42Q48 34 72 36L72 42Q48 40 27 48Z', c: '#fffdf8', sh: 1},
    {d: advEll(88, 36, 5, 5), c: '#fffdf8', sh: 1},
  ]) + `${advEye(40, 57, 4, 5, '#7a5ea8')}${advLine('M56 57q4 3 8 0', ADV_INK, 2.2)}${advBlush(33, 67, 64, 3)}
    ${advLine('M90 14h5l-5 5h5M84 6h3l-3 3.4h3', '#9d8fe0', 1.6)}`,
});
Object.assign(ADV_SP, {
  squirrel: {n: '松果松鼠', t: ['wild', 'hard'], b: [45, 60, 55, 35, 40, 70], ex: 60, rate: 190, ab: ['chloro', 'pickup'], y: {spe: 1},
             d: '在森林裡撿松果。撿到最大顆的那一天，會戴在頭上走來走去。',
             ls: [[1, 'quickhit'], [1, 'stare'], [6, 'furyswipe'], [11, 'coin'], [16, 'leaves'], [22, 'ironcoin'], [28, 'spikeroll']], evo: [{lv: 28, to: 'pineking'}]},
  pineking: {n: '松果大王', t: ['wild', 'hard'], b: [80, 105, 85, 50, 60, 95], ex: 155, rate: 70, ab: ['chloro', 'scary'], y: {atk: 2},
             d: '松果松鼠長大以後，當上了森林的大王。王冠是自己做的，有點刺。',
             ls: [[1, 'quickhit'], [1, 'stare'], [6, 'furyswipe'], [11, 'coin'], [16, 'leaves'], [22, 'ironcoin'], [28, 'spikeroll'], [32, 'sunnyday'], [36, 'headslam'], [42, 'burst']]},
  owl:      {n: '睡帽貓頭鷹', t: ['dream', 'wild'], b: [85, 60, 65, 90, 80, 60], ex: 140, rate: 90, ab: ['awake', 'peek'], y: {hp: 1, spa: 1},
             d: '晚上才出來的貓頭鷹。戴著睡帽，可是一直睡不著，所以整晚都在森林裡飛。',
             ls: [[1, 'dart'], [1, 'focusup'], [8, 'glow'], [14, 'sleepy'], [20, 'prank'], [26, 'stardust'], [32, 'moon'], [38, 'fullmoon']]},
});
['squirrel', 'pineking', 'owl'].forEach(k => { if (!ADV_DEX_ORDER.includes(k)) ADV_DEX_ORDER.push(k); });
ADV_DEX_ORDER.forEach((k, i) => { if (ADV_SP[k]) ADV_SP[k].no = i + 1; });
ADV_DEX.length = 0; ADV_DEX.push(...ADV_DEX_ORDER.filter(k => ADV_SP[k]));
