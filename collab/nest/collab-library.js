/* 蛋蛋島 × 小窩 聯名第五批：圖書館四件樣品（2026-11-29，Claude B，草稿・待審；使用者指定第五批做圖書館）
   ─────────────────────────────────────────────────────────────────────────────
   ★ 跟前四批一樣，小窩目前「沒有」載入這個檔。排在 collab-bread 後面（用到 collab-moon 的 egmEgg、egmStarD、EGM_FURN、EGM_TRIP），
     collab-hook-furn / collab-hook-trip 不用改：這個檔只把東西加進 EGM_FURN 和 EGM_TRIP。
   ★ 家具照「過關送」：蛋蛋島第 37 章圖書館的王關（第 185 關）過關 → 小窩收到閱讀椅（collab-grant.js 的 NEST_GIFTS）。家具一樣 gift: 1。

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
  egm_readchair: {room: 'bed', name: '閱讀椅', gift: 1, collab: 'egg', theme: 'library', vb: [96, 86], w: 26, seats: [[.4, .58]], glow: [.86, .3], svg: () => `
    <path d="M82 80V34L73 18" ${st('#8a7a9a', 3)} fill="none"/><ellipse cx="82" cy="80" rx="9" ry="3" fill="#cbbfff" ${st('#8a7a9a', 1.600)}/>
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
EGM_TRIP.library = {name: '圖書館', short: '圖書館', country: '蛋蛋島', city: '圖書館', collab: 'egg', fav: ['snoopy', 'sloth'],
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
    egg: ['書很重。看封面就好。', '這裡大家都很安靜。我最擅長安靜。'],
    dog: ['我想汪一聲，可是這裡要小聲。我用氣音汪了一下！', '書架好高好高！我找到一本有狗狗的書！'],
    moodeng: ['我想跳，可是這裡不能跳。我在心裡跳了很多下。', '有一本書講河馬。牠沒有我可愛。'],
    nyanko: ['本大爺看了一本點心大全。看完更餓了。', '借書卡要寫名字。本大爺寫了很大的字。'],
    dino: ['我躲在書架後面，等了好久，大家都在看書，沒有人來找我。', '我找到一本恐龍的書！裡面沒有我。我覺得應該要有。'],
    snoopy: ['這裡的每一本書我都想寫一本。先從第一句開始。', '我坐在窗邊寫小說，寫了一頁，翻到後面發現是別人的書。'],
    piggy: ['書照順序排好了。只有一本放錯，我幫它放回去了。', '借書要記得還。還書的日子我記在肚子裡。'],
  },
  duo: [
    ['snoopy', 'sloth', '我在寫一本關於圖書館的小說。', '那我在裡面睡午覺可以嗎。'],
    ['dog', 'egg', '這本書好好看！你要不要看！', '你唸給我聽。小聲一點。'],
    ['nyanko', 'piggy', '本大爺要借點心大全。', '那本你已經借三次了。'],
    ['dino', 'moodeng', '我們來比賽誰先找到恐龍的書！', '找到了！……這是河馬的書。也很好。'],
    ['piggy', 'snoopy', '你借的書都超過還書的日子了。', '偉大的作家需要多一點時間。'],
    ['sloth', 'dog', '這裡好安靜喔。', '嗯！我很安靜！……汪。對不起。'],
  ],
  diary: {
    sloth: ['去了{p}。看了一頁書，睡了一個午覺。很充實。', '從{p}回來了。書的味道很好聞。'],
    egg: ['{p}很安靜。適合躺。', '去了{p}。書很多。看了封面。'],
    dog: ['我在{p}很小聲！一整天都很小聲！只有汪了一次！', '{p}有一本狗狗的書！我記住牠的名字了！'],
    moodeng: ['{p}不能跳。我忍住了。很厲害吧。', '在{p}看了一本河馬的書。我比較可愛。'],
    nyanko: ['{p}的點心書本大爺全部看過了。肚子更餓了。', '本大爺在{p}睡了一個午覺。書是枕頭。'],
    dino: ['我在{p}躲了一整天，書架後面很好躲。', '我跟{p}的館員說，恐龍的書可以把我寫進去。'],
    snoopy: ['{p}是作家的天堂。我寫了三行。', '我在{p}找到靈感，也找到一張空的椅子。'],
    piggy: ['{p}的書我幫忙排好了。不用謝。', '{p}還可以。安靜，而且不用錢。'],
  },
  memo: {
    bookend: ['這是圖書館帶回來的書擋，可以把書排好。', '看到它就想起那天的書架。'],
    libcard: ['借書卡上蓋了蛋蛋島圖書館的章。', '上面的名字是我寫的，寫得有點歪。'],
  },
};
