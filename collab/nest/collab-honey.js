/* 蛋蛋島 × 小窩 聯名第三批：蜂蜜森林四件樣品（2026-11-29，Claude B，草稿・待審；使用者指定第三批做蜂蜜森林）
   ─────────────────────────────────────────────────────────────────────────────
   ★ 跟 collab-moon.js、collab-dino.js 一樣，小窩目前「沒有」載入這個檔。排在 collab-dino 後面（用到 collab-moon 的 egmEgg、egmStarD、
     EGM_FURN、EGM_TRIP），collab-hook-furn / collab-hook-trip 不用改：這個檔只把東西加進 EGM_FURN 和 EGM_TRIP。
   ★ 家具照使用者 2026-11-28 的決定「過關送」：蛋蛋島第 29 章蜂蜜森林的王關（第 145 關）過關 → 小窩收到蜂巢燈（collab-grant.js 的 NEST_GIFTS）。
     家具一樣 gift: 1（娃娃機、小店都不會出現）。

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
const egmFlowerP = (x, y, k, c) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M0 0V-18" stroke="#5fb37a" stroke-width="3"/><ellipse cx="5" cy="-8" rx="5" ry="2.500" fill="#6cc48a" transform="rotate(-30 5 -8)"/>`
  + [0, 72, 144, 216, 288].map(a => `<circle cx="${(6 * Math.cos(a * Math.PI / 180)).toFixed(1)}" cy="${(-24 + 6 * Math.sin(a * Math.PI / 180)).toFixed(1)}" r="5" fill="${c}"/>`).join('') + '<circle cx="0" cy="-24" r="3.500" fill="#ffb02e"/></g>';
const egmHex = (x, y, r) => Array.from({length: 6}, (_, i) => { const a = Math.PI / 6 + i * Math.PI / 3; return (i ? 'L' : 'M') + (x + r * Math.cos(a)).toFixed(2) + ' ' + (y + r * Math.sin(a)).toFixed(2); }).join('') + 'Z';
const EGM_HC = {grass: '#d3eebb', honey: '#f6e3a6', honey2: '#f3dba0', gold: '#f6c14f', goldD: '#d99a2b', pot: '#e3a14a', potD: '#c98738', drip: '#ffcf5a', label: '#fff4dc',
  bark: '#8f6143', leaf: '#3f9b6c', leafL: '#4fae7c', leafLL: '#7cc99d', dusk1: '#f7c98a', dusk2: '#f3a978', pinks: ['#ff8fb8', '#ffffff', '#ffd45c', '#b99bff']};

/* ---------- A：蜂巢燈（家具） ----------
   LINK-03：itemId egm_hivelamp｜來源 collab:egg/honey（蛋蛋島第 29 章）｜vb 64×92、w 15（星球燈 15）｜放地上｜glow 在蜂巢中間
   ｜不能坐｜一般圖層｜gift: 1｜取得：蛋蛋島第 145 關過關送（collab-grant.js egg-honey-145）。 */
Object.assign(EGM_FURN, {
  egm_hivelamp: {room: 'living', name: '蜂巢燈', gift: 1, collab: 'egg', theme: 'honey', vb: [64, 92], w: 15, glow: [.45, .34], svg: () => `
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
    + tvSh('<rect x="27" y="4" width="3" height="26" rx="1.500" transform="rotate(18 28.500 17)"/>', '#c98a5a', 1)
    + tvSh('<ellipse cx="34" cy="30" rx="4.400" ry="6" transform="rotate(18 34 30)"/>', '#c98a5a', 1)
    + '<path d="M30.600 27.400l6.800 2.400M29.800 30.800l6.800 2.400" stroke="#8a5a45" stroke-width="1.200" stroke-linecap="round"/>'},
  // C 蜂蜜森林遊戲盒：小紙盒，盒蓋印蛋蛋島地圖原本的蜂巢、大樹、花（形狀照抄 mapart.js），下面一排消消樂的格子
  honeybox: {name: '蜂蜜森林遊戲盒', unit: '一盒', vb: [44, 36], w: 9, svg: () =>
    tvSh('<path d="M3 13h38v18a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3z"/>', '#e9c28a', 1.4)
    + tvSh('<rect x="2" y="4" width="40" height="27" rx="3"/>', '#fbf6ea', 1.2)
    + `<rect x="4.500" y="6.500" width="35" height="22" rx="2" fill="${EGM_HC.grass}"/><rect x="4.500" y="6.500" width="35" height="9" rx="2" fill="#e8f6d8"/>`
    + `<g transform="translate(12 22) scale(.28)"><rect x="-5" y="-30" width="10" height="30" rx="3" fill="${EGM_HC.bark}"/><circle cx="-12" cy="-40" r="16" fill="${EGM_HC.leaf}"/><circle cx="12" cy="-42" r="16" fill="${EGM_HC.leaf}"/><circle cx="0" cy="-56" r="18" fill="${EGM_HC.leafL}"/><circle cx="-6" cy="-62" r="6" fill="${EGM_HC.leafLL}"/></g>`
    + egmHiveP(25, 22, .27) + egmFlowerP(34, 22, .3, '#ff8fb8') + egmBee(31, 9.500, .5)
    + [0, 1, 2, 3, 4].map(i => `<rect x="${7 + i * 6.300}" y="23.400" width="5.400" height="4.400" rx="1.200" fill="${['#ffd45c', '#ff8fb8', '#8fc9ff', '#7fd6a6', '#ffb36b'][i]}"/>`).join('')},
};

/* ---------- D：旅行地點「蜂蜜森林」（格式同 collab-moon.js 的 EGM_TRIP.moonisle） ---------- */
EGM_TRIP.honeywood = {name: '蜂蜜森林', short: '蜂蜜森林', country: '蛋蛋島', city: '蜂蜜森林', collab: 'egg', fav: ['snoopy', 'nyanko'],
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
      ${[[20, 186, '#ff8fb8'], [44, 178, '#ffd45c'], [62, 192, '#ffffff'], [236, 182, '#b99bff'], [260, 192, '#ff8fb8'], [284, 180, '#ffd45c']].map(([x, y, c]) => egmFlowerP(x, y, .9, c)).join('')}`},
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
      ${Array.from({length: 22}, (_, i) => { const x = (i * 47 + 11) % 300, y = 150 + (i * 23) % 46; return egmFlowerP(x, y, .62 + (i % 3) * .14, EGM_HC.pinks[i % 4]); }).join('')}
      ${egmBee(120, 96, .8)}${egmBee(176, 112, .7)}`},
  ],
  lines: {
    sloth: ['蜜蜂一直飛來飛去，我看著看著就睡著了，醒來牠們還在忙。', '樹上的蜂巢好大，我抬頭看太久，脖子痠了。'],
    egg: ['蜂蜜很甜。吃一口就想躺。', '蜜蜂很勤勞。我看了很累。'],
    dog: ['我聞到蜂蜜的味道！跟著味道跑，跑到一棵超大的樹下面！', '有一隻蜜蜂停在我鼻子上！我一動也不敢動！牠飛走了我才敢搖尾巴！'],
    moodeng: ['蜜蜂叫我不要靠太近。哼，我才不想靠近。……我靠了一點點。', '我在花田裡打滾，身上都是花粉，打了好大一個噴嚏。'],
    nyanko: ['本大爺嚐了這裡的蜂蜜。普普通通。再一匙。', '饅頭沾蜂蜜這種吃法，本大爺發明的。不要跟別人說。'],
    dino: ['我躲在花田裡，蜜蜂以為我是一朵花，在我頭上停了好久。', '吼——！蜜蜂沒有被嚇到，我被牠們嗡嗡嗡嚇到了。'],
    snoopy: ['我是森林裡的蜜蜂觀察家。今天的紀錄：牠們都很忙，我很閒。', '蜂巢裡面一定有一個王國。我要寫一本關於它的小說。'],
    piggy: ['一個蜂巢住幾隻蜜蜂，我數到一半，牠們動來動去，作廢。', '蜂蜜這麼甜，難怪大家都要排隊。我沒有排，我直接買了。'],
  },
  duo: [
    ['snoopy', 'nyanko', '我在觀察蜜蜂怎麼採花蜜。', '本大爺在觀察蜂蜜怎麼進到嘴巴裡。'],
    ['dog', 'sloth', '薯餅！那邊有蜂蜜！快點快點！', '好喔……我走過去的時候蜂蜜還會在嗎。'],
    ['egg', 'nyanko', '蜂蜜。給我一匙。', '本大爺吃剩的才給你。……好啦，一匙。'],
    ['dino', 'moodeng', '我們來比誰躲在花田裡比較久！', '我躲好了！……你看得到我嗎？我的鼻子露出來了嗎？'],
    ['piggy', 'snoopy', '你那本蜂蜜王國的小說，寫幾頁了？', '標題寫好了。標題最難。'],
    ['sloth', 'egg', '蜜蜂好忙喔。', '我們不忙。很好。'],
  ],
  diary: {
    sloth: ['去了{p}。蜂蜜很甜，我吃很慢，所以吃了很久。', '從{p}回來了。身上還有花的味道。'],
    egg: ['{p}的蜂蜜可以。路太遠。', '去了{p}。蜜蜂一直在忙，我一直在躺。'],
    dog: ['我在{p}追蜂蜜的味道！追到了！是一罐蜂蜜！', '{p}的蜜蜂都很好！只有一隻追我！我跑贏了！'],
    moodeng: ['{p}的花田我滾過了。滾得很平。', '在{p}打了十二個噴嚏。花粉的錯。'],
    nyanko: ['{p}的蜂蜜本大爺全部評過了：第三罐最好。', '本大爺在{p}當了一天的蜂蜜試吃員。工作很辛苦。'],
    dino: ['我在{p}裝成一朵花，裝得很像！', '{p}的蜜蜂不怕我。我有一點點不服氣。'],
    snoopy: ['{p}給了我一本小說的靈感：蜜蜂王國的偉大冒險。', '我在{p}觀察了一整天的蜜蜂。牠們好像也在觀察我。'],
    piggy: ['{p}的蜂蜜價錢我記好了，比外面便宜一點。', '{p}還可以。蜜蜂比我想的有禮貌。'],
  },
  memo: {
    honeyjar: ['這罐蜂蜜是蜂蜜森林帶回來的，要省著吃。', '打開聞一下，好像回到那片花田。'],
    honeybox: ['盒子上畫的是蜂蜜森林，跟那天看到的一樣。', '這個遊戲要三個一樣的排在一起，好難。'],
  },
};
