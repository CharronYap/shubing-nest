/* 蛋蛋島 × 小窩 聯名第二批：恐龍谷四件樣品（2026-11-28，Claude B，草稿・待審；使用者指定第二批做恐龍谷）
   ─────────────────────────────────────────────────────────────────────────────
   ★ 跟 collab-moon.js 一樣，小窩目前「沒有」載入這個檔。要排在 collab-moon 後面（用到它的 egmEgg、EGM_FURN、EGM_TRIP），
     collab-hook-furn / collab-hook-trip 不用改：這個檔只把東西加進 EGM_FURN 和 EGM_TRIP。
   ★ 名稱、取得方式、價格都還沒核准；家具一樣 gift: 1（娃娃機、小店都不會出現）。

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
  egm_dinoshelf: {room: 'living', name: '恐龍谷展示架', gift: 1, collab: 'egg', theme: 'dino', vb: [90, 88], w: 24, svg: () => `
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
EGM_TRIP.dinovalley = {name: '恐龍谷', short: '恐龍谷', country: '蛋蛋島', city: '恐龍谷', collab: 'egg', fav: ['dino', 'dog'],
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
    egg: ['腳印很大。走一步要很久。我不走了。', '這裡的石頭曬得暖暖的。適合趴。'],
    dog: ['我聞到好大好大的腳印！我跟著走了好久，結果走回原本的地方了！', '我找到一顆有點點的蛋！我沒有挖，我只有看，看很久！'],
    moodeng: ['我在腳印裡跳，水花比我還大。哼，還可以。', '聽說這裡以前住很大的動物。我也很大。……好啦，小一點。'],
    nyanko: ['恐龍谷沒有饅頭。本大爺咬了一口蕨葉，馬上吐掉了。', '本大爺不怕大腳印。只是走路的時候剛好繞開而已。'],
    dino: ['吼——！這裡的回音好大，我把自己嚇到了。', '我撿了一片超大的蕨葉，比我還大。我放在別人頭上了，剛剛不是我。'],
    snoopy: ['我是恐龍谷的探險家。地圖是我自己畫的，畫錯了一點點。', '我在化石前面站了很久，想寫一本很古老的小說。'],
    piggy: ['腳印的大小我量過了，大概是三個我。不用謝。', '恐龍谷其實沒有恐龍。名字取得很好，騙到很多人。'],
  },
  duo: [
    ['dino', 'dog', '這裡是我的老家喔！大概啦！', '那我要把你老家每個地方都聞一遍！'],
    ['dog', 'sloth', '薯餅！你站的地方是腳印！', '嗯，難怪這裡凹凹的，很好坐。'],
    ['dino', 'snoopy', '吼——！有沒有嚇到？', '探險家不會被嚇到。……剛剛只是在暖身。'],
    ['egg', 'sloth', '好熱。', '那我們去蕨葉下面。走慢一點。'],
    ['piggy', 'dino', '你說這是你老家，有證據嗎？', '有啊，我一看到蛋就想躲進去，這就是證據。'],
    ['moodeng', 'nyanko', '我要跳進那個大腳印！', '跳吧，本大爺先站遠一點。'],
  ],
  diary: {
    sloth: ['去了{p}。腳印好大，我在裡面躺了一下才走。', '從{p}回來了。身上還有蕨葉的味道。'],
    egg: ['{p}的路有很多石頭。每一顆我都坐過了。', '去了{p}。還好。腳印裡可以躺。'],
    dog: ['我在{p}追腳印！腳印的主人沒找到！下次再找！', '{p}的蛋我都有打招呼！牠們沒有回我，因為還在睡！'],
    moodeng: ['{p}的水坑我全部跳過了。身上的泥巴不要問。', '在{p}吼了一下，被回音嚇一跳。我沒有被嚇到。'],
    nyanko: ['{p}沒有好吃的。本大爺很快就看完了。……下次帶點心再去。', '本大爺在{p}當了一整天的保鑣。蛋都很安全。'],
    dino: ['我回{p}了！大家都很像我小時候！', '我在{p}躲了好多地方，最後是我自己先跑出來的。'],
    snoopy: ['{p}是我第三本小說的舞台。第一本和第二本還沒寫完。', '我在{p}找到一塊化石。它看起來也想當作家。'],
    piggy: ['{p}的路我記好了。下次可以帶路，要收費。', '{p}比我想的大一點。只有一點。'],
  },
  memo: {
    dinoeggmodel: ['這顆是模型喔。真的那顆留在恐龍谷，等牠的家人。', '蛋上的點點，跟那天看到的一樣。'],
    footfossil: ['好大的腳印，變成石頭了。', '摸起來涼涼的，跟那天坐的石頭一樣。'],
  },
};
