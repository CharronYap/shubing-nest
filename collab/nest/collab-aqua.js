/* 蛋蛋島 × 小窩 聯名第七批：水族館四件樣品（2026-11-29，Claude B，草稿・待審；使用者指定第七批做水族館）
   ─────────────────────────────────────────────────────────────────────────────
   ★ 跟前六批一樣，小窩目前「沒有」載入這個檔。排在 collab-art 後面（用到 collab-moon 的 egmEgg、EGM_FURN、EGM_TRIP），
     collab-hook-furn / collab-hook-trip 不用改：這個檔只把東西加進 EGM_FURN 和 EGM_TRIP。
   ★ 家具照「過關送」：蛋蛋島第 34 章水族館的王關（第 170 關）過關 → 小窩收到水母燈（collab-grant.js 的 NEST_GIFTS）。家具一樣 gift: 1。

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
  egm_jellylamp: {room: 'bath', name: '水母燈', gift: 1, collab: 'egg', theme: 'aqua', vb: [60, 92], w: 15, glow: [.48, .26], svg: () => `
    <ellipse cx="30" cy="86" rx="20" ry="5.500" fill="#8fd3ef" ${st('#3f97c4', 2)}/>
    <path d="M14 84q4-3 8 0t8 0 8 0 8 0" ${st('#fff', 1.600)} fill="none" opacity=".8"/>
    ${egmEgg(13, 80, .42)}
    ${[[20, -1], [26, 1], [34, -1], [40, 1]].map(([tx, s]) => `<path d="M${tx} 34q${s * 5} 9 0 16t0 16t0 16" ${st('#c4a3ff', 2.400)} fill="none"/>`).join('')}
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
EGM_TRIP.aquarium = {name: '水族館', short: '水族館', country: '蛋蛋島', city: '水族館', collab: 'egg', fav: ['sloth', 'moodeng'],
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
    egg: ['魚一直游。好累。我看就好。', '這裡暗暗的，涼涼的。適合躺。'],
    dog: ['我想跟魚玩！可是有玻璃！我在玻璃上留了一個鼻子印！', '有一條魚一直跟著我游！我走到哪牠就游到哪！'],
    moodeng: ['我也想進去水裡。他們說不行。哼。', '水母飄來飄去，很軟，很像我。……好啦，我比較兇。'],
    nyanko: ['這麼多魚，本大爺只是看，沒有別的意思。', '水族館不能吃東西。本大爺很失望。'],
    dino: ['我躲在柱子後面，結果魚都游過來看我。', '吼——！魚沒有被嚇到，還吐了一個泡泡給我。'],
    snoopy: ['我是深海探險家，潛水艇開到這裡就到了。', '水母的故事我想好了：牠在找一顆會發光的星星。'],
    piggy: ['水箱裡有幾條魚，我數了三次，三次都不一樣。', '紀念票我收好了，比門票還值錢。'],
  },
  duo: [
    ['sloth', 'moodeng', '那條魚游得好慢，跟我一樣。', '我游得很快！……如果讓我下去的話。'],
    ['dog', 'nyanko', '你看你看！那條魚在看你！', '本大爺知道。本大爺也在看牠。'],
    ['snoopy', 'dino', '我們現在在海底兩萬里。', '那我是海底恐龍！吼——！'],
    ['egg', 'sloth', '水母都在飄。', '嗯，我們也飄回家吧，慢慢的。'],
    ['piggy', 'dog', '這裡有一百二十三條魚。', '一百二十四！我剛剛又看到一條！'],
    ['moodeng', 'egg', '我想跳進水箱。', '你跳。我在這裡看。'],
  ],
  diary: {
    sloth: ['去了{p}。看魚游了一整天，我也慢慢游回家了。', '從{p}回來了。覺得自己像一條很慢的魚。'],
    egg: ['{p}暗暗的。很好睡。', '去了{p}。魚很忙。我不忙。'],
    dog: ['我在{p}的玻璃上留了鼻子印！好多個！', '{p}的魚都很喜歡我！有一條一直跟著我！'],
    moodeng: ['{p}不讓我下水。下次我要帶泳圈去。', '在{p}看了一整天的水母。牠們很軟，我比較強。'],
    nyanko: ['{p}的魚本大爺全部看過了。只是看。', '本大爺在{p}看魚看到肚子餓。'],
    dino: ['我在{p}躲在柱子後面，魚都來找我！', '{p}的魚吐泡泡給我，我也吐了一個回去。'],
    snoopy: ['{p}是深海探險的終點站。我寫下了航海日誌。', '我在{p}想到水母的故事。結局還沒想好。'],
    piggy: ['{p}的魚我數了很多次，答案我自己知道就好。', '{p}還可以。紀念票我收好了。'],
  },
  memo: {
    oceanmodel: ['這是水族館的海洋小模型，裡面的魚不會游，但是很可愛。', '搖一搖，好像又回到那個大水箱前面。'],
    aquaticket: ['這張是水族館的紀念票，我留下來當紀念。', '票上的魚，跟那天游最慢的那條很像。'],
  },
};
