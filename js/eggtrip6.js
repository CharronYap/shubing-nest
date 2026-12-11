/* 坐船去薯餅蛋蛋島：第六批五個地方（2026-12-04，第 116～140 關）
   照 js/eggtrip5.js（第五批）的做法：每個地方 3 張明信片、2 件土產、每隻 2 句、兩隻一起的對話。tier 5、egg: 1，背包裡放船票才會去。
   - 五個地方照蛋蛋島地圖的站：巧克力工坊、禮物包裝室、夢幻工廠、星光車站、熱氣球草原（BONK520/shubing js/mapart.js、js/story.js、js/levels.js，只讀）。
     站號照前五批算（關卡 / 5 - 2）：巧克力工坊第 22 站、禮物包裝室第 23 站、夢幻工廠第 24 站、星光車站第 25 站、熱氣球草原第 26 站。
   - 地圖上每一章的東西和接到下一章的地方：
     巧克力工坊站：礦坑流出來的巧克力河、會一直噴巧克力的巧克力壺（這一章的機關）、熱可可、可頌、巧克力磚、巧克力城堡（第 120 關），
       巧克力外面綁上緞帶（往下一站）。
     禮物包裝室站：包著保鮮膜的禮物（這一章的機關）、蝴蝶結、緞帶、拉炮、禮物山（第 125 關），緞帶上的星星飄向夢幻工廠（往下一站）。
     夢幻工廠站：輸送帶把玩偶送來送去（這一章的機關）、包裝機、煙囪、檢查站、薯餅大工廠（第 130 關），輸送帶接上星光車站的鐵軌（往下一站）。
     星光車站站：票閘和車票（這一章的機關）、火車頭、號誌燈、月台、星光列車（第 135 關），鐵軌旁邊是一片小山坡（往下一站）。
     熱氣球草原站：熱氣球（這一章的機關）、菱形風箏、白雲、草原、風車、吊籃（第 140 關），熱氣球降落在蜂巢旁邊（接 B 的蜂蜜森林）。
   - 不畫前幾批已經有的：甜點站的巧克力盒、果樹林的巧克力果子、玩具屋站的小火車、遊樂園的售票亭、天空站的氣球、第五批玩具工廠的發條兔。
   - id 用 egm 開頭、不用底線。土產回憶每件兩句，寫在 EGM_B6_MEMO。小工具名字用 egm6 開頭，不跟前幾批、B 的 js/eggfar.js 撞名。
   - 畫法一樣是色紙剪的色塊、下面墊一塊往下錯開的影子（tvSh）。tvSh 只換第一個 />，所以它包的圖形只放一個元素、
     不放 transform；要轉或縮放就在外面包一層 <g transform>。這個檔排在 'eggtrip5' 後面、'main' 前面，最後一樣把蛋蛋島的地方照站重排。 */

/* ---------- 明信片的小工具 ---------- */
const egm6F = n => (+n).toFixed(2);
// 巧克力壺（這一章的機關）：底的中心 (x, y)，壺嘴朝右上，spray = 噴出巧克力
const egm6PotP = (x, y, k = 1, spray = true) => `<g transform="translate(${x} ${y}) scale(${k})">`
  + '<path d="M16 -28q14 -4 18 -16" stroke="#c96a92" stroke-width="7" stroke-linecap="round" fill="none"/>'
  + tvSh('<path d="M-22 -4q-6 -30 22 -36q28 6 22 36z"/>', '#f2a7c3', 1.400)
  + '<rect x="-24" y="-7" width="48" height="7" rx="3.500" fill="#d97aa0"/>'
  + '<ellipse cx="0" cy="-39" rx="13" ry="4" fill="#7a4a32"/><path d="M-8 -38q0 7 2.500 7t2 -6M6 -38q1 9 3.500 9t1.500 -8" fill="#7a4a32"/>'
  + '<path d="M-14 -22q3 -8 10 -10" stroke="#fff" stroke-width="2.400" stroke-linecap="round" fill="none" opacity=".7"/>'
  + (spray ? '<path d="M35 -46q5 -10 1 -18M38 -44q10 -5 12 -14" stroke="#7a4a32" stroke-width="3.200" stroke-linecap="round" fill="none"/><circle cx="37" cy="-68" r="2.800" fill="#7a4a32"/><circle cx="52" cy="-62" r="2.400" fill="#7a4a32"/><circle cx="46" cy="-74" r="1.800" fill="#7a4a32"/>' : '')
  + '</g>';
// 巧克力磚：左上角 (x, y)、寬 w、高 h
const egm6BarP = (x, y, w, h, c = '#7a4a32') => tvSh(`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3"/>`, c, 1.200)
  + Array.from({length: 6}, (_, i) => `<rect x="${egm6F(x + 3 + (i % 3) * (w - 6) / 3)}" y="${egm6F(y + 3 + Math.floor(i / 3) * (h - 6) / 2)}" width="${egm6F((w - 6) / 3 - 2)}" height="${egm6F((h - 6) / 2 - 2)}" rx="1.500" fill="#fff" opacity=".18"/>`).join('');
// 可頌：中心 (x, y)
const egm6CroissantP = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})">`
  + tvSh('<path d="M-24 6q-6 -16 8 -22q16 -7 32 0q14 6 8 22q-6 -8 -12 -8q-6 -6 -12 -6t-12 6q-6 0 -12 8z"/>', '#f0b45a', 1.200)
  + '<path d="M-9 -15q3 9 0 16M9 -15q-3 9 0 16M0 -17v13" stroke="#c9822f" stroke-width="1.800" fill="none" stroke-linecap="round"/>'
  + '<path d="M-14 -9q4 -5 10 -6" stroke="#fff" stroke-width="1.800" fill="none" stroke-linecap="round" opacity=".6"/></g>';
// 熱可可：杯底的中心 (x, y)，上面浮兩顆棉花糖
const egm6CocoaP = (x, y, k = 1, c = '#8fc9ff') => `<g transform="translate(${x} ${y}) scale(${k})">`
  + `<path d="M12 -22a7 7 0 0 1 0 14" stroke="${c}" stroke-width="3.600" fill="none"/>`
  + tvSh('<path d="M-13 -28h26l-2 26q0 2 -2 2h-18q-2 0 -2 -2z"/>', c, 1.200)
  + '<ellipse cx="0" cy="-28" rx="13" ry="3" fill="#8a5a3c"/>'
  + '<rect x="-7" y="-33" width="6" height="6" rx="1.500" fill="#fff"/><rect x="1" y="-32" width="6" height="6" rx="1.500" fill="#ffd3e3"/>'
  + '<path d="M-4 -38q-3 -5 0 -9M4 -38q-3 -5 0 -9" stroke="#fff" stroke-width="1.800" fill="none" stroke-linecap="round" opacity=".85"/></g>';
// 巧克力城堡（第 120 關的盤面）：底的中心 (x, y)，城牆上緣滴著粉紅糖霜
const egm6CastleP = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})">`
  + tvSh('<rect x="-40" y="-50" width="80" height="50"/>', '#8a5a3c', 1.600)
  + tvSh('<rect x="-52" y="-72" width="22" height="72"/>', '#7a4a32', 1.400) + tvSh('<rect x="30" y="-72" width="22" height="72"/>', '#7a4a32', 1.400) + tvSh('<rect x="-12" y="-90" width="24" height="40"/>', '#7a4a32', 1.400)
  + '<path d="M-54 -72l13 -16l13 16zM28 -72l13 -16l13 16zM-14 -90l14 -18l14 18z" fill="#ff9fc6"/>'
  + '<path d="M-40 -50h80v5q-4 6 -8 0q-6 8 -10 0q-6 6 -10 0q-6 8 -12 0q-4 6 -10 0q-6 6 -10 0q-6 8 -10 0q-4 5 -10 0z" fill="#ffe3ee"/>'
  + '<path d="M-8 0v-18a8 8 0 0 1 16 0v18z" fill="#4a2f22"/>'
  + '<rect x="-45" y="-60" width="8" height="11" rx="4" fill="#ffd45c"/><rect x="37" y="-60" width="8" height="11" rx="4" fill="#ffd45c"/><rect x="-4" y="-82" width="8" height="11" rx="4" fill="#ffd45c"/></g>';
// 蝴蝶結：結的中心 (x, y)、大小 s
const egm6BowP = (x, y, s, c = '#ff8fb8') => [-1, 1].map(m => `<ellipse cx="${egm6F(x + m * s)}" cy="${egm6F(y - s * .3)}" rx="${egm6F(s)}" ry="${egm6F(s * .6)}" fill="${c}" transform="rotate(${m * 20} ${egm6F(x + m * s)} ${egm6F(y - s * .3)})"/>`).join('')
  + [-1, 1].map(m => `<path d="M${x} ${y}l${egm6F(m * s * .6)} ${egm6F(s * 1.300)}" stroke="${c}" stroke-width="${egm6F(s * .4)}" stroke-linecap="round"/>`).join('')
  + `<circle cx="${x}" cy="${egm6F(y - s * .2)}" r="${egm6F(s * .42)}" fill="${c}"/><circle cx="${x}" cy="${egm6F(y - s * .2)}" r="${egm6F(s * .42)}" fill="#fff" opacity=".25"/>`;
// 禮物盒：底的中心 (x, y)、寬 w、高 h，盒子色 c、緞帶色 r
const egm6GiftP = (x, y, w, h, c = '#ff8fb8', r = '#fff4e6', bow = true) => tvSh(`<rect x="${egm6F(x - w / 2)}" y="${egm6F(y - h)}" width="${w}" height="${h}" rx="${egm6F(w * .06)}"/>`, c, 1.200)
  + `<rect x="${egm6F(x - w * .08)}" y="${egm6F(y - h)}" width="${egm6F(w * .16)}" height="${h}" fill="${r}"/>`
  + tvSh(`<rect x="${egm6F(x - w * .55)}" y="${egm6F(y - h * 1.12)}" width="${egm6F(w * 1.1)}" height="${egm6F(h * .2)}" rx="${egm6F(w * .05)}"/>`, c, 1)
  + `<rect x="${egm6F(x - w * .08)}" y="${egm6F(y - h * 1.12)}" width="${egm6F(w * .16)}" height="${egm6F(h * .2)}" fill="${r}"/>`
  + (bow ? egm6BowP(x, y - h * 1.12, w * .16, r) : '');
// 保鮮膜（這一章的機關）：包在禮物外面的一層亮亮的膜
const egm6WrapP = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="#e2f6ff" opacity=".35"/>`
  + `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="none" stroke="#fff" stroke-width="1.600" opacity=".9"/>`
  + `<path d="M${x + 6} ${y + h - 8}L${egm6F(x + w * .35)} ${y + 6}" stroke="#fff" stroke-width="3" opacity=".7" stroke-linecap="round"/>`;
// 緞帶捲：中心 (x, y)、半徑 r，尾巴往下垂
const egm6RollP = (x, y, r, c) => `<path d="M${egm6F(x + r * .8)} ${egm6F(y + r * .4)}q${egm6F(r * .7)} ${egm6F(r * 1.400)} 0 ${egm6F(r * 2.600)}" stroke="${c}" stroke-width="${egm6F(r * .55)}" fill="none" stroke-linecap="round"/>`
  + tvSh(`<circle cx="${x}" cy="${y}" r="${r}"/>`, c, 1) + `<circle cx="${x}" cy="${y}" r="${egm6F(r * .38)}" fill="#fff4e6"/>`;
// 拉炮（第 124 關的盤面）：底的尖 (x, y)，往上噴彩帶
const egm6PopperP = (x, y, k = 1, a = 15) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${k})">`
  + tvSh('<path d="M0 0L-11 -32H11z"/>', '#ffd45c', 1) + '<path d="M-7 -20H7M-9 -27H9" stroke="#ff8fb8" stroke-width="2.400"/>'
  + '<path d="M-6 -36l-10 -16M0 -36v-20M6 -36l10 -16" stroke="#8fc9ff" stroke-width="2.200" stroke-linecap="round"/>'
  + egm5Confetti([[-16, -44, 30], [-4, -60, -20], [12, -56, 50], [18, -40, -40], [-10, -54, 70]]) + '</g>';
// 緞帶上的星星（往下一站）：一條往右上飄的緞帶
const egm6StarBandP = () => '<path d="M130 104Q200 96 236 64T300 18" fill="none" stroke="#ffd45c" stroke-width="6" stroke-linecap="round"/>'
  + [[164, 98, 5], [202, 86, 5.500], [232, 66, 6], [258, 44, 5], [284, 26, 4.500]].map(([x, y, R]) => egmStarP(x, y - 10, R, '#fff6a8')).join('');
// 夢幻工廠的煙囪：底的中心 (x, y)，冒出來的是星星
const egm6ChimneyP = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})">`
  + tvSh('<rect x="-7" y="-36" width="14" height="36" rx="2"/>', '#b99bff', 1) + '<rect x="-9" y="-40" width="18" height="6" rx="2" fill="#8b6fae"/>'
  + egmStarP(4, -50, 5, '#fff6a8') + egmStarP(11, -64, 6, '#ffe27a') + egmStarP(3, -80, 7, '#fff6a8') + '</g>';
// 薯餅大工廠（第 130 關）：底的中心 (x, y)，粉紅色、圓窗、屋頂一顆星
const egm6DreamFacP = (x, y) => egm6ChimneyP(x - 40, y - 84) + egm6ChimneyP(x + 34, y - 84, .8)
  + tvSh(`<path d="M${x - 70} ${y}V${y - 70}Q${x - 70} ${y - 84} ${x - 56} ${y - 84}H${x + 56}Q${x + 70} ${y - 84} ${x + 70} ${y - 70}V${y}z"/>`, '#ffd3e3', 1.600)
  + `<rect x="${x - 70}" y="${y - 74}" width="140" height="6" fill="#b99bff"/>`
  + [x - 46, x - 16, x + 16, x + 46].map(cx => `<circle cx="${cx}" cy="${y - 48}" r="9" fill="#e2f6ff"/><circle cx="${cx}" cy="${y - 48}" r="9" fill="none" stroke="#fff" stroke-width="2"/>`).join('')
  + `<path d="M${x - 12} ${y}v-20a12 12 0 0 1 24 0v20z" fill="#b99bff"/>` + egmStarP(x, y - 96, 9, '#ffd45c');
// 管子：上面 (x, y)、長 h
const egm6PipeP = (x, y, h, c) => tvSh(`<rect x="${x - 6}" y="${y}" width="12" height="${h}"/>`, c, 1)
  + Array.from({length: Math.floor(h / 22)}, (_, i) => `<rect x="${x - 8}" y="${y + 14 + i * 22}" width="16" height="5" rx="2" fill="#fff" opacity=".55"/>`).join('')
  + `<circle cx="${x}" cy="${y + h}" r="8" fill="${c}"/><circle cx="${x}" cy="${y + h}" r="3.500" fill="#5a4a6e" opacity=".5"/>`;
// 包裝機：底的中心 (x, y)，跨在輸送帶上
const egm6MachineP = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})">`
  + tvSh('<path d="M-16 -70h32l-8 14h-16z"/>', '#ffc6d8', 1) + tvSh('<rect x="-28" y="-58" width="56" height="58" rx="6"/>', '#b99bff', 1.400)
  + '<rect x="-15" y="-26" width="30" height="26" rx="3" fill="#5a4a6e"/><circle cx="0" cy="-42" r="8" fill="#e2f6ff"/><circle cx="0" cy="-42" r="8" fill="none" stroke="#fff" stroke-width="1.800"/>'
  + '<circle cx="-19" cy="-48" r="3" fill="#ff6b8a"/><circle cx="19" cy="-48" r="3" fill="#7fd6a6"/></g>';
// 圓圓的小玩偶（輸送帶上送來送去的）：腳底的中心 (x, y)
const egm6PlushP = (x, y, k = 1, c = '#ffc6d8') => `<g transform="translate(${x} ${y}) scale(${k})">`
  + `<circle cx="-8" cy="-35" r="4" fill="${c}"/><circle cx="8" cy="-35" r="4" fill="${c}"/>`
  + tvSh('<circle cx="0" cy="-11" r="11"/>', c, 1) + tvSh('<circle cx="0" cy="-28" r="10"/>', c, 1)
  + '<circle cx="-3.500" cy="-29" r="1.400" fill="#3a2a20"/><circle cx="3.500" cy="-29" r="1.400" fill="#3a2a20"/><ellipse cx="0" cy="-25" rx="2" ry="1.300" fill="#fff4e6"/>'
  + '<ellipse cx="0" cy="-10" rx="6" ry="5" fill="#fff" opacity=".45"/></g>';
// 檢查站（第 129 關）：底的中心 (x, y)，跨在輸送帶上，上面一顆綠燈打勾
const egm6CheckP = (x, y) => `<rect x="${x - 30}" y="${y - 52}" width="6" height="52" fill="#8b6fae"/><rect x="${x + 24}" y="${y - 52}" width="6" height="52" fill="#8b6fae"/>`
  + tvSh(`<rect x="${x - 36}" y="${y - 64}" width="72" height="14" rx="4"/>`, '#ffc6d8', 1.200)
  + `<circle cx="${x}" cy="${y - 57}" r="11" fill="#7fd6a6" opacity=".25"/><circle cx="${x}" cy="${y - 57}" r="5" fill="#7fd6a6"/>`
  + `<path d="M${x - 2.500} ${y - 57}l2 2l4 -4" fill="none" stroke="#fff" stroke-width="1.600" stroke-linecap="round" stroke-linejoin="round"/>`;
// 票閘（這一章的機關）：柱子底的中心 (x, y)
const egm6GateP = (x, y) => tvSh(`<rect x="${x - 8}" y="${y - 44}" width="16" height="44" rx="3"/>`, '#c8d6e4', 1.200)
  + `<rect x="${x - 5}" y="${y - 40}" width="10" height="6" rx="1.500" fill="#5f9cf0"/><circle cx="${x}" cy="${y - 24}" r="2.400" fill="#7fd6a6"/><rect x="${x + 8}" y="${y - 30}" width="18" height="5" rx="2.500" fill="#ff8fb8"/>`;
// 車票：中心 (x, y)，轉 a 度；notch = 兩邊剪一個缺口（用底色畫）
const egm6TicketP = (x, y, k = 1, a = 0, notch = '#f3e9f0') => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${k})">`
  + tvSh('<rect x="-16" y="-9" width="32" height="18" rx="2"/>', '#ffe28a', 1) + '<path d="M6 -9v18" stroke="#d9a83a" stroke-width="1.200" stroke-dasharray="2 2"/>'
  + egmStarP(-5, 0, 4.500, '#ff8fb8') + (notch ? `<circle cx="-16" cy="0" r="3" fill="${notch}"/><circle cx="16" cy="0" r="3" fill="${notch}"/>` : '') + '</g>';
// 火車頭：輪子底的左邊 (x, y)，車頭朝右
const egm6LocoP = (x, y, k = 1, c = '#5f9cf0') => `<g transform="translate(${x} ${y}) scale(${k})">`
  + tvSh('<rect x="0" y="-34" width="22" height="28" rx="3"/>', c, 1.200) + tvSh('<rect x="20" y="-24" width="34" height="18" rx="8"/>', c, 1.200)
  + '<rect x="38" y="-38" width="8" height="14" fill="#5a4a6e"/><rect x="36" y="-42" width="12" height="5" rx="2" fill="#5a4a6e"/>'
  + '<rect x="4" y="-30" width="14" height="10" rx="2" fill="#fff6c4"/><rect x="-2" y="-38" width="26" height="5" rx="2" fill="#5a4a6e"/>'
  + '<path d="M54 -8l6 8h-8z" fill="#5a4a6e"/><circle cx="55" cy="-16" r="2.600" fill="#fff6c4"/>'
  + [[10, 6], [28, 5], [44, 5]].map(([u, r]) => `<circle cx="${u}" cy="-5" r="${r}" fill="#3a2f4a"/><circle cx="${u}" cy="-5" r="2" fill="#d6d0ec"/>`).join('') + '</g>';
// 星光列車的車廂：輪子底的左邊 (x, y)、長 w，窗戶亮著
const egm6CoachP = (x, y, w, c = '#b99bff') => tvSh(`<rect x="${x}" y="${y - 32}" width="${w}" height="24" rx="4"/>`, c, 1.200)
  + `<rect x="${x - 1}" y="${y - 35}" width="${w + 2}" height="5" rx="2" fill="#5a4a6e"/>`
  + Array.from({length: Math.floor((w - 6) / 14)}, (_, i) => `<rect x="${x + 6 + i * 14}" y="${y - 27}" width="9" height="10" rx="2" fill="#fff3b0"/>`).join('')
  + [x + 10, x + w - 10].map(u => `<circle cx="${u}" cy="${y - 5}" r="5" fill="#3a2f4a"/><circle cx="${u}" cy="${y - 5}" r="2" fill="#d6d0ec"/>`).join('');
// 號誌燈（第 132 關的盤面）：柱子底 (x, y)，紅黃綠三顆，綠的亮著
const egm6SignalP = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})"><rect x="-2" y="-80" width="4" height="80" fill="#5a4a6e"/>`
  + tvSh('<rect x="-10" y="-112" width="20" height="40" rx="6"/>', '#3a2f4a', 1.200)
  + '<circle cx="0" cy="-102" r="5" fill="#ff6b8a" opacity=".55"/><circle cx="0" cy="-92" r="5" fill="#ffd45c" opacity=".55"/><circle cx="0" cy="-82" r="11" fill="#7fd6a6" opacity=".3"/><circle cx="0" cy="-82" r="5" fill="#7fd6a6"/>'
  + '<rect x="-8" y="-4" width="16" height="4" rx="1.500" fill="#5a4a6e"/></g>';
// 月台的燈：柱子底 (x, y)
const egm6PlatLampP = (x, y) => `<rect x="${x - 1.500}" y="${y - 54}" width="3" height="54" fill="#8a7aa0"/><circle cx="${x}" cy="${y - 48}" r="12" fill="#fff6c4" opacity=".35"/>`
  + `<path d="M${x - 8} ${y - 54}h16l-3 -8h-10z" fill="#5f9cf0"/><circle cx="${x}" cy="${y - 50}" r="4" fill="#fff6c4"/>`;
// 月台的站牌（第 133 關）：兩根柱子底的中間 (x, y)
const egm6PlatSignP = (x, y, k = 1) => `<rect x="${egm6F(x - 20 * k)}" y="${egm6F(y - 44 * k)}" width="${egm6F(3 * k)}" height="${egm6F(44 * k)}" fill="#8a7aa0"/><rect x="${egm6F(x + 17 * k)}" y="${egm6F(y - 44 * k)}" width="${egm6F(3 * k)}" height="${egm6F(44 * k)}" fill="#8a7aa0"/>`
  + tvSh(`<rect x="${egm6F(x - 26 * k)}" y="${egm6F(y - 58 * k)}" width="${egm6F(52 * k)}" height="${egm6F(20 * k)}" rx="${egm6F(4 * k)}"/>`, '#fff', 1)
  + `<rect x="${egm6F(x - 26 * k)}" y="${egm6F(y - 58 * k)}" width="${egm6F(52 * k)}" height="${egm6F(5 * k)}" fill="#5f9cf0"/>` + egmStarP(x, y - 46 * k, 5 * k, '#ffd45c');
// 熱氣球（這一章的機關）：球的中心 (x, y)、半徑 R，c1 底色、c2 中間那條
const egm6HotAirP = (x, y, R, c1, c2) => tvSh(`<path d="M${x} ${egm6F(y - R)}a${R} ${R} 0 0 1 ${R} ${R}q0 ${egm6F(R * .7)} ${egm6F(-R * .5)} ${egm6F(R * 1.200)}h${-R}q${egm6F(-R * .5)} ${egm6F(-R * .5)} ${egm6F(-R * .5)} ${egm6F(-R * 1.200)}a${R} ${R} 0 0 1 ${R} ${-R}z"/>`, c1, 1.400)
  + `<path d="M${x} ${egm6F(y - R)}q${egm6F(-R * .45)} ${egm6F(R * 1.100)} ${egm6F(-R * .2)} ${egm6F(R * 2.200)}h${egm6F(R * .4)}q${egm6F(R * .25)} ${egm6F(-R * 1.100)} ${egm6F(-R * .2)} ${egm6F(-R * 2.200)}z" fill="${c2}"/>`
  + `<path d="M${egm6F(x - R * .6)} ${egm6F(y - R * .3)}q${egm6F(R * .1)} ${egm6F(-R * .5)} ${egm6F(R * .45)} ${egm6F(-R * .55)}" stroke="#fff" stroke-width="${egm6F(Math.max(1.400, R * .1))}" fill="none" stroke-linecap="round" opacity=".6"/>`
  + `<path d="M${egm6F(x - R * .5)} ${egm6F(y + R * 1.200)}l${egm6F(R * .15)} ${egm6F(R * .5)}M${egm6F(x + R * .5)} ${egm6F(y + R * 1.200)}l${egm6F(-R * .15)} ${egm6F(R * .5)}" stroke="#8a6a4a" stroke-width="1.200"/>`
  + tvSh(`<rect x="${egm6F(x - R * .38)}" y="${egm6F(y + R * 1.700)}" width="${egm6F(R * .76)}" height="${egm6F(R * .5)}" rx="${egm6F(R * .08)}"/>`, '#c98f56', 1);
// 風車：底的中心 (x, y)
const egm6WindmillP = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})">` + tvSh('<path d="M-16 0L-10 -60H10L16 0z"/>', '#fff4e6', 1.400)
  + '<path d="M-14 -60L0 -74L14 -60z" fill="#ff8fb8"/><path d="M-5 0v-12a5 5 0 0 1 10 0v12z" fill="#c98f56"/><circle cx="0" cy="-36" r="4" fill="#8fc9ff"/>'
  + '<g transform="translate(0 -62) rotate(20)">' + [0, 90, 180, 270].map(a => `<g transform="rotate(${a})"><rect x="-2.500" y="-44" width="5" height="40" fill="#e3b27a"/><rect x="2.500" y="-42" width="10" height="30" fill="#fff" opacity=".9"/></g>`).join('')
  + '<circle cx="0" cy="0" r="4" fill="#c98f56"/></g></g>';
// 一叢一叢的草：[x, y]
const egm6GrassP = pts => pts.map(([x, y]) => `<path d="M${x - 6} ${y}q2 -8 0 -12M${x} ${y}q0 -10 2 -14M${x + 6} ${y}q-2 -8 0 -12" fill="none" stroke="#5fb37a" stroke-width="2" stroke-linecap="round"/>`).join('');

/* ---------- 土產（每一間都能擺） ---------- */
const EGM_B6_SV = {
  egmchocolab: {
    egmcocoa: {name: '熱可可杯', unit: '一杯', vb: [40, 44], w: 7, svg: () => '<ellipse cx="18" cy="42" rx="13" ry="2" fill="#1b2140" opacity=".14"/>' + egm6CocoaP(17, 42, 1.050, '#ffb3d0')},
    egmcroissant: {name: '巧克力可頌', unit: '一個', vb: [56, 34], w: 9, svg: () => '<ellipse cx="28" cy="31" rx="22" ry="2" fill="#1b2140" opacity=".14"/>' + egm6CroissantP(28, 22, .95)
      + '<path d="M18 20q10 4 20 0" stroke="#7a4a32" stroke-width="3" fill="none" stroke-linecap="round"/>'},
  },
  egmgiftroom: {
    egmgiftbox: {name: '小禮物盒', unit: '一個', vb: [40, 44], w: 7, svg: () => '<ellipse cx="20" cy="42" rx="14" ry="2" fill="#1b2140" opacity=".14"/>' + egm6GiftP(20, 41, 26, 22, '#8fc9ff', '#ffd45c') + egm6WrapP(5, 14, 30, 28)},
    egmribbon: {name: '緞帶捲', unit: '一捲', vb: [40, 40], w: 6, svg: () => '<ellipse cx="18" cy="38" rx="12" ry="2" fill="#1b2140" opacity=".14"/>' + egm6RollP(16, 18, 13, '#ff8fb8') + egmStarP(32, 33, 3.500, '#ffd45c')},
  },
  egmdream: {
    egmstarjar: {name: '星星糖罐', unit: '一罐', vb: [32, 46], w: 6, svg: () => '<ellipse cx="16" cy="44" rx="11" ry="2" fill="#1b2140" opacity=".14"/>'
      + tvSh('<rect x="10" y="3" width="12" height="7" rx="2"/>', '#b99bff', 1) + tvSh('<rect x="4" y="9" width="24" height="34" rx="7"/>', '#e2f6ff', 1)
      + [[11, 36, 4], [20, 32, 4.400], [14, 26, 3.800], [22, 22, 3.600], [12, 17, 3.400], [20, 39, 3.400]].map(([x, y, R], i) => egmStarP(x, y, R, ['#ffd45c', '#ff8fb8', '#8fc9ff'][i % 3])).join('')
      + '<path d="M8 14v10" stroke="#fff" stroke-width="2.200" stroke-linecap="round" opacity=".85"/>'},
    egmplush: {name: '夢幻小玩偶', unit: '一隻', vb: [34, 46], w: 6, svg: () => '<ellipse cx="17" cy="44" rx="11" ry="2" fill="#1b2140" opacity=".14"/>' + egm6PlushP(17, 44, 1.050, '#ffc6d8')
      + '<circle cx="25" cy="34" r="3.600" fill="#7fd6a6"/><path d="M23.400 34l1.200 1.200l2.400 -2.400" fill="none" stroke="#fff" stroke-width="1.200" stroke-linecap="round" stroke-linejoin="round"/>'},
  },
  egmstation: {
    egmstarticket: {name: '星光車票', unit: '一張', vb: [40, 28], w: 6, svg: () => '<ellipse cx="20" cy="26" rx="15" ry="1.800" fill="#1b2140" opacity=".14"/>' + egm6TicketP(20, 14, 1.050, -6, '')},
    egmminitrain: {name: '迷你火車頭', unit: '一個', vb: [66, 50], w: 10, svg: () => '<ellipse cx="32" cy="48" rx="28" ry="2" fill="#1b2140" opacity=".14"/>' + egm6LocoP(3, 47, 1, '#ff8fb8')
      + egmStarP(46, 7, 3.400, '#ffd45c') + egmStarP(54, 2, 2.400, '#fff6a8')},
  },
  egmmeadow: {
    egmdiamondkite: {name: '菱形小風箏', unit: '一個', vb: [34, 66], w: 6, svg: () => egmDiamondKiteP(17, 20, 1.100, '#ff8fb8')},
    egmwindmill: {name: '草原小風車', unit: '一個', vb: [64, 92], w: 9, svg: () => '<ellipse cx="32" cy="90" rx="16" ry="2" fill="#1b2140" opacity=".14"/>' + egm6WindmillP(32, 90, .78)},
  },
};

/* ---------- 五個地方 ---------- */
// at：娃娃貼在哪裡 [x%, y%（腳底）, 寬%]
const EGM_B6_TRIP = {
  egmchocolab: {name: '巧克力工坊站', short: '巧克力工坊站', country: '蛋蛋島', city: '第 22 站', fav: ['sloth', 'dog'],
    stamp: '<path d="M4 19q-2-10 8-12q10 2 8 12z" fill="none" stroke="currentColor" stroke-width="1.600" stroke-linejoin="round"/><path d="M19 11q4-1 4-5" fill="none" stroke="currentColor" stroke-width="1.600" stroke-linecap="round"/><path d="M3 19h18" stroke="currentColor" stroke-width="1.600" stroke-linecap="round"/>',
    cards: [
      {name: '礦坑流出的巧克力河', at: [62, 95, 22], svg: () => `<rect width="300" height="200" fill="#c99677"/><rect width="300" height="150" fill="#ecd0ba"/><rect width="300" height="60" fill="#ffe3ee"/>
        ${tvCloud(150, 24, .5)}
        <path d="M0 50h84v100H0z" fill="#93644f"/>${egm5TunnelP(40, 150, 24, 78)}${egm5Sparks([[14, 66, 3], [74, 74, 2.600]])}
        ${tvSh('<path d="M14 150q60 6 120 20t166 8v22H0v-50z"/>', '#7a4a32', 1.400)}
        <path d="M30 157q50 6 100 17t150 10" fill="none" stroke="#a06a4a" stroke-width="3" stroke-linecap="round" opacity=".7"/>
        ${egmCookieP(110, 174, .55)}${egmCookieP(150, 184, .5)}
        ${egm6PotP(256, 140, .9)}`},
      {name: '會一直噴的巧克力壺', at: [46, 95, 22], svg: () => `<rect width="300" height="200" fill="#c99677"/><rect width="300" height="140" fill="#ffe3ee"/>
        ${[0, 1, 2, 3, 4, 5].map(i => `<rect x="${i * 56}" y="0" width="28" height="140" fill="#ffd3e3" opacity=".6"/>`).join('')}
        ${tvSh('<rect x="170" y="62" width="122" height="6" rx="2"/>', '#a8693c', 1)}
        ${egm6BarP(178, 34, 30, 26)}${egm6BarP(214, 38, 26, 22, '#a06a4a')}${egm6CroissantP(264, 52, .7)}
        ${egm6PotP(42, 130, 1)}${egm6PotP(220, 132, .75)}
        ${tvSh('<rect y="140" width="300" height="60"/>', '#ecd0ba', -1.400)}<rect y="150" width="300" height="3" fill="#d9b49a"/>
        ${egm6CocoaP(262, 182, .9, '#8fc9ff')}${egm6CroissantP(190, 178, .8)}`},
      {name: '綁上緞帶的巧克力城堡', at: [24, 95, 22], svg: () => `<rect width="300" height="200" fill="#93644f"/><rect width="300" height="160" fill="#ecd0ba"/><rect width="300" height="80" fill="#ffe3ee"/>
        ${tvCloud(20, 30, .6)}
        ${egm6CastleP(190, 164, 1.050)}
        <path d="M134 132q56 14 112 0" fill="none" stroke="#ff8fb8" stroke-width="6" stroke-linecap="round"/>${egm6BowP(190, 140, 9, '#ff8fb8')}
        <path d="M246 132q20 -6 30 -20t30 -16" fill="none" stroke="#ff8fb8" stroke-width="5" stroke-linecap="round"/>
        ${tvSh('<path d="M0 164q150 -10 300 0v36H0z"/>', '#93644f', 2)}<path d="M0 178q75 -6 150 0t150 0" fill="none" stroke="#7a4a32" stroke-width="3"/>`},
    ],
    lines: {
      sloth: ['礦坑最裡面流出巧克力，我順著它慢慢走，走了好久。', '巧克力城堡外面綁著緞帶，我想知道裡面包著什麼。'],
      egg: ['巧克力壺一直噴，噴到我了，不想動。', '熱可可好喝。我喝完就睡。'],
      dog: ['汪！巧克力壺噴到我身上了！我現在是巧克力色的狗！', '我叼了一個可頌回來！只是叼著！……只咬一小口。'],
      moodeng: ['我跳過巧克力河，踩著餅乾一塊一塊跳過去。', '巧克力磚疊得好高，我跳上最上面看城堡。'],
      nyanko: ['熱可可本大爺喝了三杯，才確定它真的好喝。', '這座城堡是巧克力做的。本大爺先咬一口城牆。'],
      dino: ['我躲在巧克力壺後面，結果被噴得滿身都是。', '城堡的窗戶亮亮的，我以為裡面有一顆蛋。'],
      snoopy: ['一間做巧克力的工坊。這一章我要寫得很香。', '我在城堡前面寫信，信紙上沾到一點巧克力。'],
      piggy: ['巧克力壺一共五個，每個噴三下就停一下。', '巧克力磚一排六格，我數了四排，一共二十四格。'],
      platy: ['巧克力河流得好慢。我把腳伸進去，拿出來的時候變成咖啡色的。', '我學做巧克力。做出來的形狀歪歪的，可是是我做的第一顆。'],
    },
    duo: [
      ['dog', 'sloth', '汪！是巧克力壺！它一直噴！', '我們躲到旁邊，等它噴完再走過去。'],
      ['nyanko', 'egg', '這杯熱可可給你。', '嗯。幫我吹涼，我再喝。'],
      ['piggy', 'moodeng', '城堡外面綁了好多緞帶。', '跟著緞帶走，好像通到一間包禮物的房間。'],
      ['moodeng', 'platy', '巧克力河！我要跳進去！', '我先把腳伸進去試了。……變成咖啡色的，你還要跳嗎？'],
    ]},
  egmgiftroom: {name: '禮物包裝室站', short: '禮物包裝室站', country: '蛋蛋島', city: '第 23 站', fav: ['egg', 'snoopy'],
    stamp: '<rect x="3" y="10" width="18" height="11" rx="1.500" fill="none" stroke="currentColor" stroke-width="1.600"/><path d="M12 10v11M3 14h18" stroke="currentColor" stroke-width="1.600"/><path d="M12 10q-7-7-7-3t7 3q7-7 7-3t-7 3" fill="none" stroke="currentColor" stroke-width="1.400" stroke-linejoin="round"/>',
    cards: [
      {name: '包著保鮮膜的禮物', at: [34, 95, 22], svg: () => `<rect width="300" height="200" fill="#ffd3e3"/><rect width="300" height="150" fill="#fff1f6"/>
        ${Array.from({length: 18}, (_, i) => `<circle cx="${(i % 6) * 52 + 20 + (Math.floor(i / 6) % 2) * 26}" cy="${Math.floor(i / 6) * 30 + 18}" r="4" fill="#ffd3e3"/>`).join('')}
        ${tvSh('<rect x="168" y="90" width="128" height="6" rx="2"/>', '#e3b27a', 1)}
        ${egm6GiftP(190, 90, 30, 24, '#8fc9ff')}${egm6GiftP(232, 90, 34, 30, '#ffd45c', '#ff8fb8')}${egm6GiftP(274, 90, 24, 20, '#7fd6a6')}${egm6WrapP(170, 50, 122, 40)}
        ${tvSh('<rect y="150" width="300" height="50"/>', '#ffd3e3', -1.400)}
        ${egm6GiftP(176, 186, 40, 30, '#b99bff')}${egm6WrapP(152, 146, 48, 42)}${egm6GiftP(250, 188, 46, 36, '#ff8fb8')}${egm6WrapP(222, 140, 56, 50)}`},
      {name: '緞帶和蝴蝶結', at: [64, 95, 22], svg: () => `<rect width="300" height="200" fill="#ffd3e3"/><rect width="300" height="146" fill="#fff1f6"/>
        ${[[30, '#ff8fb8', 46], [70, '#8fc9ff', 60], [110, '#ffd45c', 40], [256, '#7fd6a6', 54]].map(([x, c, h]) => `<path d="M${x} 0v${h}" stroke="${c}" stroke-width="5"/>${egm6RollP(x, h + 8, 10, c)}`).join('')}
        ${egm6BowP(170, 70, 20, '#ff6b8a')}
        ${tvSh('<rect y="146" width="300" height="54"/>', '#f7c4d8', -1.400)}
        ${egm6PopperP(252, 180, 1, 18)}${egm6PopperP(34, 184, .8, -20)}
        ${egm5Confetti([[150, 120, 20], [196, 110, -40], [220, 130, 60], [120, 136, 10], [96, 116, -60], [280, 120, 30]])}`},
      {name: '禮物山', at: [26, 95, 22], svg: () => `<rect width="300" height="200" fill="#ffd3e3"/><rect width="300" height="160" fill="#fff1f6"/>
        ${egm6StarBandP()}
        ${[[150, 188, 44, 32, '#ff8fb8'], [196, 188, 44, 32, '#8fc9ff'], [242, 188, 44, 32, '#ffd45c'], [288, 188, 44, 32, '#b99bff'], [174, 152, 40, 28, '#7fd6a6'], [220, 152, 40, 28, '#ffb36b'], [266, 152, 40, 28, '#ff8fb8'], [198, 120, 36, 26, '#b99bff'], [244, 120, 36, 26, '#8fc9ff'], [222, 90, 32, 22, '#ffd45c']].map(a => egm6GiftP(...a)).join('')}
        ${egm6GiftP(92, 188, 38, 26, '#ff8fb8', '#fff4e6', false)}<ellipse cx="92" cy="158" rx="8" ry="10" fill="#fff6e4"/><circle cx="89" cy="155" r="1.600" fill="#9bd36b"/><circle cx="95" cy="161" r="1.400" fill="#ffb02e"/>
        <g transform="rotate(-24 60 150)">${tvSh('<rect x="40" y="146" width="42" height="8" rx="3"/>', '#ff8fb8', 1)}</g>
        ${tvSh('<rect y="186" width="300" height="14"/>', '#ffd3e3', -1.200)}`},
    ],
    lines: {
      sloth: ['禮物都包著保鮮膜，我一個一個慢慢拆。', '緞帶上有星星，一顆一顆飄到天上去了。'],
      egg: ['禮物都包保鮮膜。好麻煩。', '我躺在禮物山上，很軟，不想下來了。'],
      dog: ['汪！這個禮物在動！我聞到裡面有蛋！', '我把緞帶咬下來了！咬成一個蝴蝶結！'],
      moodeng: ['我跳上禮物山的最上面，被當成最後一個禮物。', '拉炮一拉，我嚇一跳，跳得比彩帶還高。'],
      nyanko: ['這一個禮物盒的蝴蝶結，本大爺綁得最漂亮。', '拆禮物本大爺最會。大家排隊。'],
      dino: ['我躲進禮物盒裡，差一點被包起來送走。', '禮物盒裡真的有一顆蛋！跟我小時候一樣圓。'],
      snoopy: ['一整間都是禮物的房間。我想寫一個還沒拆開的禮物的故事。', '我在每個禮物上都寫了一張小卡片。'],
      piggy: ['禮物山一共疊了四層，最下面那層最大。', '緞帶有四種顏色，粉紅色的最長。'],
      platy: ['好多禮物堆成山。我也想送你一個，可是我還不會綁緞帶。', '大家都在拆禮物，我在旁邊收包裝紙，一張一張折好。'],
    },
    duo: [
      ['egg', 'sloth', '禮物都包保鮮膜。好麻煩。', '那我們一個一個拆開看看，裡面可能有蛋。'],
      ['dog', 'dino', '這個禮物在動！', '是我啦，我躲在裡面。'],
      ['snoopy', 'nyanko', '緞帶上的星星飄到哪裡去了？', '飄向那間亮晶晶的工廠了。本大爺看到了。'],
      ['piggy', 'platy', '緞帶繞兩圈再打結。我教你。', '我綁好了。……綁在我自己的手上。'],
    ]},
  egmdream: {name: '夢幻工廠站', short: '夢幻工廠站', country: '蛋蛋島', city: '第 24 站', fav: ['dog', 'moodeng'],
    stamp: `<path d="${egmEarlyStar(12, 12.500, 10)}" fill="none" stroke="currentColor" stroke-width="1.600" stroke-linejoin="round"/><circle cx="12" cy="13" r="2.400" fill="currentColor"/>`,
    cards: [
      {name: '星星飄進夢幻工廠', at: [24, 95, 22], svg: () => `<rect width="300" height="200" fill="#e2f1ff"/><rect width="300" height="150" fill="#efe7ff"/><rect width="300" height="70" fill="#fff1f6"/>
        <path d="M0 40Q60 70 130 60" fill="none" stroke="#ff8fb8" stroke-width="4" stroke-linecap="round" opacity=".8"/>
        ${[[10, 32, 4.400], [34, 46, 4], [58, 42, 4.200], [84, 58, 3.800], [108, 52, 3.600], [130, 62, 3.400]].map(([x, y, R]) => egmStarP(x, y, R, '#ffd45c')).join('')}
        ${tvCloud(238, 30, .55)}
        ${egm6DreamFacP(200, 162)}
        ${tvSh('<rect y="160" width="300" height="40"/>', '#d6d0ec', -1.400)}`},
      {name: '輸送帶上的玩偶', at: [74, 95, 22], svg: () => `<rect width="300" height="200" fill="#e2f1ff"/><rect width="300" height="150" fill="#f6f0ff"/>
        ${egm6PipeP(24, 0, 70, '#8fc9ff')}${egm6PipeP(54, 0, 46, '#ffc6d8')}${egm6PipeP(280, 0, 60, '#b99bff')}
        ${egm5GearP(244, 38, 16, '#ffd45c')}${egm5GearP(218, 58, 10, '#c8d6e4', 6)}
        ${egm5BeltP(0, 300, 112)}
        ${egm6PlushP(40, 112, .8, '#ffc6d8')}${egm6PlushP(92, 112, .7, '#8fc9ff')}${egm6GiftP(208, 112, 22, 18, '#ffd45c')}${egm6PlushP(262, 112, .75, '#7fd6a6')}
        ${egm6MachineP(150, 112)}
        ${egm5Sparks([[120, 30, 4], [184, 24, 3], [196, 76, 3.400]])}
        ${tvSh('<rect y="150" width="300" height="50"/>', '#d6d0ec', -1.400)}`},
      {name: '檢查站接上鐵軌', at: [42, 95, 22], svg: () => `<rect width="300" height="200" fill="#e8e4f7"/><rect width="300" height="150" fill="#e2f1ff"/><rect width="300" height="60" fill="#efe7ff"/>
        ${tvCloud(40, 26, .6)}${tvCloud(212, 18, .5)}
        ${egm5BeltP(0, 172, 128)}${egm6PlushP(60, 128, .6, '#ffc6d8')}${egm6CheckP(112, 128)}
        ${egm5RailP(166, 300, 146)}
        ${egm6PlatSignP(270, 150, .6)}
        ${tvSh('<rect y="156" width="300" height="44"/>', '#d6d0ec', -1.400)}`},
    ],
    lines: {
      sloth: ['星星飄進工廠的煙囪，冒出來的煙也是星星。', '工廠最後面有一條鐵軌，我們沿著鐵軌繼續走。'],
      egg: ['輸送帶會自己動。我坐上去就好。', '檢查站說我合格。我可以睡了。'],
      dog: ['汪！輸送帶一直轉，把玩偶送來送去！我也要坐！', '包裝機噗一聲，就包好一個！我也想被包一次！'],
      moodeng: ['我在輸送帶上跳，帶子往前、我往後，結果一直在原地。', '煙囪噴出星星，我跳起來抓到一顆。'],
      nyanko: ['本大爺負責檢查站。這一隻玩偶，合格。', '包裝機包得太慢。本大爺在旁邊等。'],
      dino: ['我躲進包裝機旁邊的箱子，差一點被當成玩偶。', '管子裡會傳出咕嚕咕嚕的聲音，我聽了好久。'],
      snoopy: ['一間做夢的工廠。這一章我要寫得軟軟的。', '我把每一隻玩偶的名字寫在小牌子上。'],
      piggy: ['輸送帶送過去十二隻玩偶，有五隻是粉紅色的。', '管子一共七根，最粗的那根是藍色的。'],
      platy: ['這裡做出來的玩偶都軟軟的，跟我一樣。我摸了摸每一隻，跟它們說加油。', '有一隻玩偶的嘴巴扁扁的，跟我好像。我偷偷跟它說，我們是一國的。'],
    },
    duo: [
      ['dog', 'sloth', '我也要坐輸送帶！', '好啊，坐到最後面，我們沿著鐵軌繼續找。'],
      ['moodeng', 'piggy', '煙囪噴出來的是星星耶。', '我數了，一分鐘噴九顆。'],
      ['nyanko', 'egg', '你，過來檢查。', '我合格。我要睡了。'],
      ['dino', 'platy', '有一隻嘴巴扁扁的玩偶，我幫你藏起來了！嘿嘿。', '我找了好久，最後在龍龍的背後找到。'],
    ]},
  egmstation: {name: '星光車站', short: '星光車站', country: '蛋蛋島', city: '第 25 站', fav: ['nyanko', 'egg'],
    stamp: '<rect x="5" y="3" width="14" height="15" rx="3" fill="none" stroke="currentColor" stroke-width="1.600"/><rect x="8" y="6" width="8" height="5" rx="1" fill="currentColor"/><circle cx="9" cy="14.500" r="1.300" fill="currentColor"/><circle cx="15" cy="14.500" r="1.300" fill="currentColor"/><path d="M7 21l2-3M17 21l-2-3" stroke="currentColor" stroke-width="1.600" stroke-linecap="round"/>',
    cards: [
      {name: '票閘和車票', at: [30, 95, 22], svg: () => `<rect width="300" height="200" fill="#e8e4f7"/><rect width="300" height="150" fill="#f3e9f0"/>
        <path d="M124 0v18M176 0v18" stroke="#8a7aa0" stroke-width="2"/>${tvSh('<rect x="110" y="18" width="80" height="22" rx="6"/>', '#5f9cf0', 1.200)}<rect x="114" y="22" width="72" height="14" rx="4" fill="#fff"/>${egmStarP(150, 29, 5, '#ffd45c')}
        ${egm6TicketP(114, 74, .9, -15)}${egm6TicketP(200, 62, .8, 10)}${egm6TicketP(264, 94, .7, 25)}
        ${[150, 196, 242].map(x => egm6GateP(x, 160)).join('')}
        ${tvSh('<rect y="160" width="300" height="40"/>', '#d6d0ec', -1.400)}<path d="M0 178h300" stroke="#c0b8dc" stroke-width="3"/>`},
      {name: '月台和號誌燈', at: [60, 95, 22], svg: () => `<rect width="300" height="200" fill="#e2f1ff"/><rect width="300" height="120" fill="#e8e4f7"/>
        ${tvCloud(70, 24, .5)}${tvCloud(220, 36, .4)}
        ${egm5RailP(0, 300, 134)}${egm6SignalP(30, 134)}
        ${tvSh('<rect y="150" width="300" height="50"/>', '#d6d0ec', -1.400)}<rect y="150" width="300" height="5" fill="#ffd45c"/>
        ${egm6PlatLampP(112, 150)}${egm6PlatLampP(262, 150)}${egm6PlatSignP(208, 150)}`},
      {name: '星光列車', at: [50, 95, 22], svg: () => `<rect width="300" height="200" fill="#40478f"/><rect width="300" height="90" fill="#2e2f6d"/>${tvStars(14)}
        ${tvSh('<path d="M196 152q60 -56 120 -42v42z"/>', '#5a6a8a', 2)}
        ${egm6CoachP(6, 150, 64)}${egm6CoachP(76, 150, 64, '#ff9fc6')}${egm6LocoP(146, 150, 1, '#5f9cf0')}
        ${egm5Sparks([[40, 104, 3], [110, 98, 3.400], [176, 92, 3], [218, 100, 2.600]])}
        ${egm5RailP(0, 300, 154)}
        ${tvSh('<rect y="160" width="300" height="40"/>', '#3a3f72', -1.400)}`},
    ],
    lines: {
      sloth: ['月台好長，我一邊走一邊看號誌燈換顏色。', '星光列車開過去，窗戶一格一格亮起來。'],
      egg: ['到車站了。可以坐車嗎。', '坐上車了。我靠著窗戶睡。'],
      dog: ['要先蒐集車票，票閘才會打開喔！車票我幫你叼，汪！', '號誌燈變綠色了！汪！可以出發了！'],
      moodeng: ['票閘打開的時候，我一跳就跳過去了。', '我在月台上跳，一直跳到列車進站。'],
      nyanko: ['車票本大爺收好了。一張都沒有少。', '靠窗的位子是本大爺的。'],
      dino: ['我躲在柱子後面，等大家先過票閘。', '列車的窗戶亮晶晶的，我數到一半就睡著了。'],
      snoopy: ['一座晚上才會亮的車站。這一章我要寫得像在旅行。', '我在車票背面寫了一句話，剪票的時候被剪掉一角。'],
      piggy: ['票閘一共三個，其中一個要兩張車票。', '列車一共三節，第二節的燈最亮。'],
      platy: ['車站晚上才亮。我坐在月台上等車，燈一盞一盞亮起來。', '我的車票被風吹走了。皮蛋幫我追回來，我抱著牠說謝謝。'],
    },
    duo: [
      ['egg', 'dog', '到車站了。可以坐車嗎。', '要先蒐集車票！車票我幫你叼，汪！'],
      ['nyanko', 'snoopy', '號誌燈是什麼顏色？', '綠色。可以出發了。'],
      ['piggy', 'sloth', '鐵軌旁邊是一片小山坡。', '山坡上好像有熱氣球耶。'],
      ['snoopy', 'platy', '星光列車開了。下一章要開始了。', '我坐在窗邊，外面的星星像水裡的光。'],
    ]},
  egmmeadow: {name: '熱氣球草原站', short: '熱氣球草原站', country: '蛋蛋島', city: '第 26 站', fav: ['piggy', 'moodeng'],
    stamp: '<path d="M12 2a8 8 0 0 0-8 8q0 5 6 8h4q6-3 6-8a8 8 0 0 0-8-8z" fill="none" stroke="currentColor" stroke-width="1.600"/><path d="M12 2v16" stroke="currentColor" stroke-width="1.200"/><rect x="9" y="19" width="6" height="4" rx="1" fill="currentColor"/>',
    cards: [
      {name: '飛過草原的熱氣球', at: [34, 95, 22], svg: () => `<rect width="300" height="200" fill="#d3eebb"/><rect width="300" height="140" fill="#e0f2cc"/><rect width="300" height="80" fill="#f3e9f0"/>
        ${tvCloud(14, 40, .6)}${tvCloud(206, 64, .5)}
        ${egm6HotAirP(84, 40, 22, '#ff6b8a', '#ffd45c')}${egm6HotAirP(182, 30, 16, '#8fc9ff', '#fff4e6')}${egm6HotAirP(252, 76, 12, '#b99bff', '#7fd6a6')}
        ${tvSh('<path d="M0 150q70 -34 150 -10t150 -6v66H0z"/>', '#b8e09a', 2)}${tvSh('<path d="M0 172q90 -20 180 0t120 -4v32H0z"/>', '#d3eebb', 2)}
        ${egm6GrassP([[30, 184], [104, 180], [222, 188], [272, 180]])}`},
      {name: '風箏和風車', at: [62, 95, 22], svg: () => `<rect width="300" height="200" fill="#d3eebb"/><rect width="300" height="150" fill="#e0f2cc"/><rect width="300" height="70" fill="#f3e9f0"/>
        ${tvCloud(170, 22, .5)}
        <path d="M70 76q24 46 56 84" fill="none" stroke="#c49ab0" stroke-width="1.200"/>${egmDiamondKiteP(70, 46, 1, '#ff8fb8')}
        <path d="M140 54q10 50 20 100" fill="none" stroke="#c49ab0" stroke-width="1.200"/>${egmDiamondKiteP(140, 30, .8, '#8fc9ff')}
        ${egm6WindmillP(236, 156)}
        ${tvSh('<path d="M0 156q150 -24 300 0v44H0z"/>', '#b8e09a', 2)}
        ${[[24, '#ff8fb8'], [52, '#ffd45c'], [104, '#b99bff'], [150, '#ff8fb8'], [282, '#ffd45c']].map(([x, c]) => egmFlowerP(x, 186, c, .8)).join('')}
        ${egm6GrassP([[80, 190], [204, 188]])}`},
      {name: '吊籃降落在蜂巢旁邊', at: [36, 95, 22], svg: () => `<rect width="300" height="200" fill="#d3eebb"/><rect width="300" height="150" fill="#f6e3a6"/><rect width="300" height="70" fill="#f3e9f0"/>
        ${tvSh('<rect x="238" y="64" width="16" height="100" rx="3"/>', '#a8693c', 1.400)}${tvSh('<circle cx="246" cy="58" r="40"/>', '#8ccf6a', 2)}<path d="M238 96q-14 2 -20 10" stroke="#a8693c" stroke-width="5" fill="none" stroke-linecap="round"/>
        ${egmHiveP(214, 152, .7)}
        ${egm6HotAirP(150, 106, 24, '#ff6b8a', '#ffd45c')}
        ${tvSh('<path d="M0 162q150 -14 300 0v38H0z"/>', '#b8e09a', 2)}
        ${egmHoneyFlowerP(196, 188, .8, '#ffd45c')}${egmFlowerP(36, 190, '#ff8fb8', .8)}${egmFlowerP(272, 188, '#b99bff', .8)}`},
    ],
    lines: {
      sloth: ['我們坐熱氣球飛過草原，下面的草好像綠色的地毯。', '吊籃慢慢降下來，旁邊有一個蜂巢，好香。'],
      egg: ['熱氣球飄到最上面就飛走了，真舒服。', '我在吊籃裡躺著。不用走路。'],
      dog: ['汪！熱氣球好高！我從吊籃探出頭來，風好大！', '我追著風箏跑過整片草原！汪汪！'],
      moodeng: ['我在草原上跳，跳得跟熱氣球一樣高。……差一點點。', '風車轉一圈，我就跳一下。'],
      nyanko: ['吊籃本大爺坐中間，最穩。', '風箏的線本大爺拉著，不准飛走。'],
      dino: ['我躲在吊籃的角落，從縫縫裡看下面的草原。', '草原上有好多小花，我以為是一顆一顆的蛋。'],
      snoopy: ['草原上飄著好多熱氣球。這一章我要寫得輕輕的。', '我在熱氣球上寫明信片，寫好就讓風吹下去。'],
      piggy: ['天上一共有三顆熱氣球，紅色的最大。', '風車有四片葉子，一分鐘轉了十二圈。'],
      platy: ['坐熱氣球往下看，草原上有一條河在發亮。', '風好大，我的嘴巴被吹得一直抖。大家都笑了，我也笑了。'],
    },
    duo: [
      ['sloth', 'egg', '下面的草好像綠色的地毯。', '嗯，熱氣球飄到最上面就飛走了，真舒服。'],
      ['dog', 'nyanko', '我們去追風箏！', '本大爺拉線，你負責跑。'],
      ['piggy', 'moodeng', '吊籃要降落了，旁邊是蜂巢。', '那裡好像就是蜂蜜森林。'],
      ['egg', 'platy', '熱氣球好高。我不看下面。', '我幫你看。下面有一條河，亮亮的，很好看。'],
    ]},
};

/* ---------- 放進旅行的資料表：tier 5 = 蛋蛋島（跟前五批一樣） ---------- */
Object.keys(EGM_B6_TRIP).forEach(p => {
  if (TV_PLACES[p]) { console.warn('[eggtrip6] 旅行地點已經有了，跳過', p); return; }
  const a = EGM_B6_TRIP[p], sv = EGM_B6_SV[p];
  TV_PLACES[p] = {name: a.name, short: a.short, country: a.country, city: a.city, stamp: a.stamp, tier: 5, egg: 1, fav: a.fav, sv: Object.keys(sv), dir: `坐船去${a.country}`};
  TV_CARDS[p] = a.cards; TV_LINES[p] = a.lines; TV_DUO[p] = a.duo;
  Object.keys(sv).forEach(k => {
    if (TV_SOUV[k]) { console.warn('[eggtrip6] 土產 id 已經有了，跳過', k); return; }
    const s = sv[k];
    TV_SOUV[k] = {name: s.name, unit: s.unit || '一個', from: p, vb: s.vb, w: s.w, svg: s.svg};
    FURN[tvSouvId(k)] = {room: 'tv', name: s.name, gift: 1, souv: 1, vb: s.vb, w: s.w, svg: s.svg};
  });
});
// 土產回憶：每件兩句，同一間醒著的娃娃說（先挑去過那裡的），所以不寫成某一隻的口氣
const EGM_B6_MEMO = {
  egmcocoa: ['巧克力工坊站的熱可可杯。上面浮著兩顆棉花糖。', '那天巧克力壺一直噴，我們躲在旁邊喝熱可可。'],
  egmcroissant: ['巧克力工坊站的可頌，中間夾著巧克力。這一個是做成擺飾的。', '那天大家都吃了好幾個，這一個留下來當紀念。'],
  egmgiftbox: ['禮物包裝室站的小禮物盒。外面包著保鮮膜，還沒拆。', '那天拆了好多禮物，這一個說好要留到生日再拆。'],
  egmribbon: ['禮物包裝室站的緞帶捲。拉開來，上面都是星星。', '那天緞帶上的星星一路飄到夢幻工廠。'],
  egmstarjar: ['夢幻工廠煙囪噴出來的星星，裝了一小罐。', '那天星星一直噴，大家跳起來抓。'],
  egmplush: ['夢幻工廠站的小玩偶。檢查站幫它蓋過合格章。', '那天輸送帶上好多隻，這一隻一直看著我們。'],
  egmstarticket: ['星光車站的車票。剪票的時候缺了一角。', '那天車票蒐集齊了，票閘才打開。'],
  egmminitrain: ['星光車站的迷你火車頭。煙囪會冒出小星星。', '那天坐的星光列車就是這個樣子，窗戶一格一格亮。'],
  egmdiamondkite: ['熱氣球草原站的菱形小風箏。尾巴綁著一個蝴蝶結。', '那天風很大，風箏飛得比熱氣球還高。'],
  egmwindmill: ['熱氣球草原站的小風車。吹一口氣就會轉。', '那天草原上的大風車一直轉，我們在下面野餐。'],
};
window.TV_EGG = window.TV_EGG || {};
Object.keys(EGM_B6_SV).forEach(p => { window.TV_EGG[p] = window.TV_EGG[p] || {}; window.TV_EGG[p].memo = Object.assign({}, window.TV_EGG[p].memo, ...Object.keys(EGM_B6_SV[p]).filter(k => EGM_B6_MEMO[k]).map(k => ({[k]: EGM_B6_MEMO[k]}))); });
// 蛋蛋島的地方照站重排（第 1～26 站、再接 B 的第 27～40 站）：做法跟 js/eggtrip5.js 最後一段一樣
{
  const no = x => parseInt(String(TV_PLACES[x].city).replace(/\D/g, ''), 10) || 0;
  const eg = Object.keys(TV_PLACES).filter(x => TV_PLACES[x].egg).sort((a, b) => no(a) - no(b));
  eg.forEach(x => { const v = TV_PLACES[x]; delete TV_PLACES[x]; TV_PLACES[x] = v; });
}
