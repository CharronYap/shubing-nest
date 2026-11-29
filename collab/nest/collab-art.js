/* 蛋蛋島 × 小窩 聯名第六批：美術教室四件樣品（2026-11-29，Claude B，草稿・待審；使用者指定第六批做美術教室）
   ─────────────────────────────────────────────────────────────────────────────
   ★ 跟前五批一樣，小窩目前「沒有」載入這個檔。排在 collab-library 後面（用到 collab-moon 的 egmEgg、egmStarD、EGM_FURN、EGM_TRIP），
     collab-hook-furn / collab-hook-trip 不用改：這個檔只把東西加進 EGM_FURN 和 EGM_TRIP。
   ★ 家具照「過關送」：蛋蛋島第 39 章美術教室的王關（第 195 關）過關 → 小窩收到畫架（collab-grant.js 的 NEST_GIFTS）。家具一樣 gift: 1。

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
const egmHashP = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})"><rect x="-21" y="-20" width="42" height="20" rx="9" fill="#d98f2b"/><rect x="-21" y="-25" width="42" height="21" rx="9" fill="#f6bd4f"/>`
  + [[-12, -17], [-3, -20], [7, -15], [13, -20], [-8, -10], [3, -10]].map(([cx, cy]) => `<circle cx="${cx}" cy="${cy}" r="1.600" fill="#c97a1c"/>`).join('') + '<rect x="-15" y="-23" width="16" height="3" rx="1.500" fill="#fff1c4" opacity=".8"/></g>';
// 蛋蛋島地圖的腳印（mapart.js paw，地圖上是淡淡的），這裡給顏色
const egmPawP = (x, y, k, deg, c) => `<g transform="translate(${x} ${y}) rotate(${deg}) scale(${k})" fill="${c}"><ellipse cx="0" cy="-7" rx="8" ry="6.500"/><circle cx="-9" cy="-16" r="3.500"/><circle cx="-3" cy="-20" r="3.500"/><circle cx="3" cy="-20" r="3.500"/><circle cx="9" cy="-16" r="3.500"/></g>`;
// 一灘顏料
const egmSplat = (x, y, r, c) => `<path d="M${x - r} ${y}c0-${r * .7} ${r * .5}-${r} ${r}-${r * .8}s${r * .9}${r * .2} ${r} ${r * .6}-${r * .2} ${r}-${r * .9} ${r * .9}-${r * 1.1}-${r * .1}-${r * 1.1}-${r * .7}z" fill="${c}"/><circle cx="${x + r * 1.4}" cy="${y - r * .6}" r="${r * .22}" fill="${c}"/><circle cx="${x - r * 1.3}" cy="${y + r * .4}" r="${r * .16}" fill="${c}"/>`;

/* ---------- A：畫架（家具） ----------
   LINK-03：itemId egm_easel｜來源 collab:egg/art（蛋蛋島第 39 章）｜vb 72×100、w 18｜放地上｜不能坐、不會亮｜一般圖層
   ｜gift: 1｜取得：第 195 關過關送（egg-art-195）。 */
Object.assign(EGM_FURN, {
  egm_easel: {room: 'living', name: '畫架', gift: 1, collab: 'egg', theme: 'art', vb: [72, 100], w: 18, svg: () => `
    <path d="M14 96L30 12M58 96L42 12M36 66V96" ${st('#9a6431', 4)} fill="none"/>
    <path d="M14 96L30 12M58 96L42 12M36 66V96" stroke="#c98f56" stroke-width="2" stroke-linecap="round" fill="none"/>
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
    + egmEggFaceP(14, 25, .4) + egmHashP(26, 25, .3) + '<circle cx="29" cy="10.500" r="2.600" fill="#ffd45c"/>'
    + '<path d="M29 6.500v-1M33 10.500h1M24.500 10.500h-1" stroke="#ffd45c" stroke-width=".9" stroke-linecap="round"/>'},
};

/* ---------- D：旅行地點「美術教室」（格式同 collab-moon.js 的 EGM_TRIP.moonisle） ---------- */
EGM_TRIP.artclass = {name: '美術教室', short: '美術教室', country: '蛋蛋島', city: '美術教室', collab: 'egg', fav: ['dog', 'dino'],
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
        + (kind === 'egg' ? egmEggFaceP(x + w / 2, y + h - 5, .9) : kind === 'hash' ? egmHashP(x + w / 2, y + h - 8, .9) : kind === 'island' ? `<rect x="${x + 3}" y="${y + h - 18}" width="${w - 6}" height="15" fill="#8fd3ef"/><path d="M${x + 14} ${y + h - 16}Q${x + w / 2} ${y + 14} ${x + w - 14} ${y + h - 16}z" fill="#b8e986"/><circle cx="${x + w - 14}" cy="${y + 14}" r="5" fill="#ffd45c"/>` : egmCrayonP(x + w / 2, y + h / 2, .7, -60, '#b99bff'))
        + `<path d="M${x + w / 2 - 5} ${y - 2}L${x + w / 2} ${y - 10}L${x + w / 2 + 5} ${y - 2}" stroke="#a5657f" stroke-width="1.400" fill="none"/>`).join('')}
      <circle cx="96" cy="104" r="6" fill="#ffd45c"/><path d="M93 108l-3 10 6-4 6 4-3-10" fill="#ff6b8a"/>
      ${tvSh('<rect x="0" y="152" width="300" height="48"/>', EGM_AC.floor, 2)}
      ${tvSh('<rect x="40" y="138" width="110" height="10" rx="4"/>', EGM_AC.wood, 1.5)}<rect x="50" y="148" width="7" height="20" fill="#8a5a44"/><rect x="133" y="148" width="7" height="20" fill="#8a5a44"/>`},
  ],
  lines: {
    sloth: ['我畫了一朵雲，畫得很慢，畫完的時候外面的雲已經飄走了。', '老師說我的畫很安靜。我覺得是在稱讚我。'],
    egg: ['我畫了一條線。躺著的。', '畫畫要站著。我坐著畫。'],
    dog: ['我踩到顏料了！地上都是我的腳印！老師說這也是作品！', '我畫了家裡的門口！我每天都在那裡等！'],
    moodeng: ['我把顏料噴到牆上了。大家說很有氣勢。哼，本來就是。', '我畫了一隻河馬，張大嘴巴，很兇，很可愛。'],
    nyanko: ['本大爺畫了饅頭。畫完就餓了。', '有人說本大爺的畫像普通的貓。本大爺不想再畫了。……再畫一張。'],
    dino: ['我在每個人的畫裡偷偷加了一隻恐龍！剛剛不是我！', '吼——！我畫了一隻很大的恐龍，大到紙不夠，畫到桌子上了。'],
    snoopy: ['我畫了小說的封面。小說還沒寫，封面先好了。', '老師問我畫的是什麼，我說是一架飛機，在跟紅色的對手打仗。'],
    piggy: ['我的畫每一格都用尺量過。老師說太整齊了。我說這叫風格。', '顏料一盒多少錢我問過了。我決定省著用。'],
  },
  duo: [
    ['dog', 'dino', '你看你看！我的腳印是藍色的！', '我的是綠色的！我們來排成一條路！'],
    ['snoopy', 'sloth', '我來畫你，你不要動喔。', '好。我最擅長不動了。'],
    ['egg', 'moodeng', '顏料噴到我了。', '對不起！……你變得比較好看了。'],
    ['nyanko', 'piggy', '本大爺的畫要放在最中間。', '中間那格是我量好的，你放旁邊。'],
    ['dino', 'snoopy', '我在你的飛機旁邊加了一隻恐龍！', '好吧。牠現在是副駕駛。'],
    ['sloth', 'egg', '我們畫什麼好呢。', '畫床。'],
  ],
  diary: {
    sloth: ['去了{p}。畫了一朵雲，畫了一整個下午。', '從{p}回來了。手上還有一點顏料。'],
    egg: ['{p}要站著畫畫。我坐著。', '去了{p}。畫了一張床。最滿意。'],
    dog: ['我在{p}用腳印畫了一幅畫！老師說很有精神！', '{p}的顏料有好多顏色！我每一種都踩過了！'],
    moodeng: ['{p}的牆我畫過了。老師說下次用紙。', '在{p}畫了一隻很兇的河馬。是我。'],
    nyanko: ['{p}的畫本大爺全部看過了：饅頭那張最好。是本大爺畫的。', '本大爺在{p}畫了一整天。肚子比較累。'],
    dino: ['我在{p}的每張畫裡都藏了一隻恐龍！還沒有人發現！', '{p}的紙太小了，我的恐龍畫不下。'],
    snoopy: ['{p}讓我畫好了小說的封面。內容下次寫。', '我在{p}畫了一架飛機。它飛得很好，在紙上。'],
    piggy: ['{p}的畫我都排整齊了。', '{p}還可以。顏料沒有浪費。'],
  },
  memo: {
    crayonbox: ['這盒蠟筆是美術教室帶回來的，短的那根是我用的。', '打開來每一根都還是好好的。'],
    dollart: ['這張是在美術教室畫的，畫的是蛋蛋島。', '畫得有一點歪，但是大家都說很可愛。'],
  },
};
