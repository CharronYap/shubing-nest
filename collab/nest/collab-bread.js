/* 蛋蛋島 × 小窩 聯名第四批：麵包店四件樣品（2026-11-29，Claude B，草稿・待審；使用者說「做第四批」，B 照 PDF 原企劃「再做麵包店」選麵包店）
   ─────────────────────────────────────────────────────────────────────────────
   ★ 跟前三批一樣，小窩目前「沒有」載入這個檔。排在 collab-honey 後面（用到 collab-moon 的 egmEgg、egmStarD、EGM_FURN、EGM_TRIP），
     collab-hook-furn / collab-hook-trip 不用改：這個檔只把東西加進 EGM_FURN 和 EGM_TRIP。
   ★ 家具照「過關送」：蛋蛋島第 38 章麵包店的王關（第 190 關）過關 → 小窩收到麵包窯（collab-grant.js 的 NEST_GIFTS）。家具一樣 gift: 1。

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
  egm_breadoven: {room: 'kitchen', name: '麵包窯', gift: 1, collab: 'egg', theme: 'bread', vb: [84, 84], w: 24, glow: [.47, .7], svg: () => `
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
EGM_TRIP.bakery = {name: '麵包店', short: '麵包店', country: '蛋蛋島', city: '麵包店', collab: 'egg', fav: ['nyanko', 'dog'],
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
      ${tvSh('<path d="M250 150L282 104l8 4-30 44z"/>', EGM_BC.woodD, 1)}${tvSh('<ellipse cx="288" cy="100" rx="14" ry="9" transform="rotate(-30 288 100)"/>', EGM_BC.wood, 1)}${egmBreadP(288, 102, .4)}
      ${[[176, 20, 7], [186, 8, 9]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" opacity=".8"/>`).join('')}`},
    {name: '一起揉麵團', at: [58, 95, 22], svg: () => `<rect width="300" height="200" fill="${EGM_BC.cream}"/><rect width="300" height="20" fill="${EGM_BC.wall}"/>
      ${tvSh('<rect x="0" y="118" width="300" height="82"/>', EGM_BC.wood, 2)}<rect x="0" y="118" width="300" height="6" fill="#dba06e"/>
      ${egmFlourP(40, 118, 2.2)}
      ${tvSh('<ellipse cx="200" cy="112" rx="34" ry="14"/>', '#f6e3c9', 1.5)}<ellipse cx="192" cy="106" rx="12" ry="4" fill="#fff" opacity=".6"/>
      ${tvSh('<rect x="232" y="94" width="56" height="10" rx="5" transform="rotate(-12 260 99)"/>', '#e2a868', 1)}
      ${[[100, 70, 9], [116, 58, 6], [82, 56, 7], [130, 80, 5], [92, 86, 4]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" opacity=".75"/>`).join('')}
      ${tvSh('<rect x="226" y="40" width="64" height="5" rx="2"/>', EGM_BC.woodD, 1)}${egmBreadP(244, 40, .45)}${egmBreadP(272, 40, .45)}`},
  ],
  lines: {
    sloth: ['麵包剛出爐的時候會冒煙，我等它不冒煙，等到睡著了。', '麵包店的阿姨給我一塊試吃的，我吃了好久好久。'],
    egg: ['麵包軟軟的。很像床。', '排隊買麵包好累。看別人排就好。'],
    dog: ['好香好香！我在門口聞了一整個早上！', '我幫忙搬了一袋麵粉！搬完我變成白色的了！'],
    moodeng: ['麵團被我壓扁了。我說這是新的形狀。', '烤箱好熱，我不靠近。……我靠近了一點，聞一下。'],
    nyanko: ['這裡沒有饅頭，但是有很像饅頭的麵包。本大爺勉強接受。', '本大爺試吃了每一種。工作需要。'],
    dino: ['我躲在麵粉袋後面，出來的時候整隻都是白的，沒有人認出我。', '吼——！麵包師傅沒被嚇到，還送我一塊麵包。'],
    snoopy: ['我在麵包店門口想劇情。主角是一個很會烤麵包的英雄。', '剛出爐的麵包，香到我忘記要寫什麼。'],
    piggy: ['麵包烤幾分鐘，我站在旁邊算過了。剛剛好。', '這裡的麵包比外面的大一點，價錢一樣。划算。'],
  },
  duo: [
    ['nyanko', 'dog', '本大爺先吃，你排後面。', '我排好了！我口水先流出來了！'],
    ['dog', 'sloth', '薯餅！麵包要出爐了！', '嗯……我在這裡等它，等它走過來。'],
    ['egg', 'moodeng', '麵團好軟。躺上去。', '不行！那是要烤的！……好啦，躺一下下。'],
    ['dino', 'snoopy', '我們來做恐龍形狀的麵包！', '好主意。我來寫它的故事：一隻麵包恐龍的冒險。'],
    ['piggy', 'nyanko', '你已經吃第五塊了。', '第四塊。第五塊還在嘴巴裡，不算。'],
    ['sloth', 'egg', '麵包好香喔。', '香。不想動。很好。'],
  ],
  diary: {
    sloth: ['去了{p}。麵包很軟，我抱著睡了一下。', '從{p}回來了。身上都是麵包的味道。'],
    egg: ['{p}的麵包可以。下次叫人買回來。', '去了{p}。烤箱很暖。適合躺旁邊。'],
    dog: ['我在{p}幫忙搬麵粉！我變成白色的狗了！', '{p}好香！我把香味帶回來了！聞聞看！'],
    moodeng: ['{p}的麵團我壓過了。壓得很平。', '在{p}吃了三個麵包。不要問第四個。'],
    nyanko: ['{p}的麵包本大爺全部評過了：圓的那種最好。', '本大爺在{p}當了一天的試吃員。肚子很滿意。'],
    dino: ['我在{p}變成一隻白色的恐龍！麵粉的錯！', '{p}的師傅做了一個恐龍麵包給我！我捨不得吃！……吃掉了。'],
    snoopy: ['{p}給了我靈感：一本關於麵包英雄的小說。', '我在{p}聞了一整天的麵包香。第二章寫好了。'],
    piggy: ['{p}的麵包價錢我記下來了，值得。', '{p}還可以。出爐的時間我抄下來了。'],
  },
  memo: {
    breadmagnet: ['這個麵包是磁鐵，不能吃，我確認過了。', '看到它就想起麵包店的香味。'],
    recipecard: ['這張是麵包店的食譜卡，上面畫的跟那天看到的一樣。', '照著做的話，我們也可以烤麵包嗎。'],
  },
};
