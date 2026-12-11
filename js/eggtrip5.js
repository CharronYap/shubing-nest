/* 坐船去薯餅蛋蛋島：第五批四個地方（2026-12-04，中間章節的第九到第十二章，第 96～115 關）
   照 js/eggtrip4.js（第四批）的做法：每個地方 3 張明信片、2 件土產、每隻 2 句、兩隻一起的對話。tier 5、egg: 1，背包裡放船票才會去。
   - 四個地方照蛋蛋島地圖的站：終極冒險、玩具工廠、鐘錶店、糖果礦坑（BONK520/shubing js/mapart.js、js/story.js、js/levels.js，只讀）。
     站號照前四批算（關卡 / 5 - 2）：終極冒險第 18 站、玩具工廠第 19 站、鐘錶店第 20 站、糖果礦坑第 21 站。
   - 地圖上每一章的東西和接到下一章的地方：
     終極冒險站：最後一座山、山頂的旗子、王冠和獎牌（第 97、99 關的盤面）、山頂放煙火（第 100 關），彩色紙片飄到工廠（往下一站）。
     玩具工廠站：煙囪和鋸齒屋頂、紙箱、輸送帶上的機器人和玩具車（第 101、103 關）、發條兔（第 105 關），齒輪一路接到鐘錶店（往下一站）。
     鐘錶店站：一整面牆的鐘、落地鐘、木頭地板、布穀鐘和鬧鐘（第 106、108 關）、時光機（第 110 關），地下室通往礦坑洞口（往下一站）。
     糖果礦坑站：糖果水晶、礦車和鐵軌（第 111 關）、提燈、十字鎬（第 114 關）、寶石洞（第 115 關），深處流出巧克力（往下一站）。
   - 不畫第三批大冒險站已經有的獎盃，也不做第三批玩具屋站的發條小熊、積木。
   - id 用 egm 開頭、不用底線。土產回憶每件兩句，寫在 EGM_B5_MEMO。小工具名字用 egm5 開頭，不跟前幾批、B 的 js/eggfar.js 撞名。
   - 畫法一樣是色紙剪的色塊、下面墊一塊往下錯開的影子（tvSh）。tvSh 只換第一個 />，所以它包的圖形只放一個元素、
     不放 transform；要轉或縮放就在外面包一層 <g transform>。這個檔排在 'eggtrip4' 後面、'main' 前面，最後一樣把蛋蛋島的地方照站重排。 */

/* ---------- 明信片的小工具 ---------- */
const egm5F = n => (+n).toFixed(2);
// 煙火（第 100 關的盤面）：中心 (x, y)、半徑 R
const egm5FireP = (x, y, R, c = '#ff8fb8', c2 = '#ffd45c') => Array.from({length: 12}, (_, i) => { const a = i * Math.PI / 6, co = Math.cos(a), si = Math.sin(a);
  return `<path d="M${egm5F(x + co * R * .34)} ${egm5F(y + si * R * .34)}L${egm5F(x + co * R)} ${egm5F(y + si * R)}" stroke="${i % 2 ? c2 : c}" stroke-width="${egm5F(R * .09)}" stroke-linecap="round"/>`
    + `<circle cx="${egm5F(x + co * R * 1.16)}" cy="${egm5F(y + si * R * 1.16)}" r="${egm5F(R * .07)}" fill="${i % 2 ? c : c2}"/>`; }).join('')
  + `<circle cx="${x}" cy="${y}" r="${egm5F(R * .17)}" fill="#fff6c4"/>`;
// 彩色紙片：[x, y, 轉幾度]
const egm5Confetti = pts => pts.map(([x, y, a], i) => `<rect x="${x - 3}" y="${y - 1.500}" width="6" height="3" rx="1" fill="${['#ff8fb8', '#ffd45c', '#8fc9ff', '#7fd6a6', '#b99bff'][i % 5]}" transform="rotate(${a} ${x} ${y})"/>`).join('');
// 小旗子（山頂）：旗桿底 (x, y)
const egm5FlagP = (x, y, k = 1, c = '#ff6b8a') => `<rect x="${x - 1.200 * k}" y="${y - 40 * k}" width="${2.400 * k}" height="${40 * k}" fill="#9a6431"/>`
  + tvSh(`<path d="M${x + 1.200 * k} ${y - 40 * k}h${20 * k}l${-6 * k} ${6 * k}l${6 * k} ${6 * k}h${-20 * k}z"/>`, c, 1);
// 獎牌（第 99 關的盤面）：獎牌的中心 (x, y)，緞帶往上
const egm5MedalP = (x, y, k = 1) => `<path d="M${x - 8 * k} ${y - 26 * k}L${x - 2 * k} ${y - 8 * k}M${x + 8 * k} ${y - 26 * k}L${x + 2 * k} ${y - 8 * k}" stroke="#5f9cf0" stroke-width="${5 * k}" stroke-linecap="round"/>`
  + tvSh(`<circle cx="${x}" cy="${y}" r="${9 * k}"/>`, '#ffd45c', 1) + `<path d="${egmEarlyStar(x, y + .400 * k, 5 * k)}" fill="#fff1b0"/>`;
// 王冠（第 97 關的盤面）：底的中心 (x, y)
const egm5CrownP = (x, y, k = 1) => tvSh(`<path d="M${x - 16 * k} ${y}V${y - 18 * k}L${x - 8 * k} ${y - 9 * k}L${x} ${y - 22 * k}L${x + 8 * k} ${y - 9 * k}L${x + 16 * k} ${y - 18 * k}V${y}z"/>`, '#ffd45c', 1.200)
  + [[-16, 18], [0, 22], [16, 18]].map(([u, v]) => `<circle cx="${x + u * k}" cy="${y - v * k}" r="${2.400 * k}" fill="#ff8fb8"/>`).join('')
  + `<rect x="${x - 16 * k}" y="${y - 6 * k}" width="${32 * k}" height="${3 * k}" fill="#f6bd4f"/><circle cx="${x}" cy="${y - 11 * k}" r="${2 * k}" fill="#8fe0ff"/>`;
// 寶石（第 96、112 關的盤面）：下面的尖 (x, y)
const egm5GemP = (x, y, k = 1, c = '#8fe0ff') => tvSh(`<path d="M${x - 12 * k} ${y - 14 * k}L${x - 6 * k} ${y - 20 * k}H${x + 6 * k}L${x + 12 * k} ${y - 14 * k}L${x} ${y}z"/>`, c, 1)
  + `<path d="M${x - 12 * k} ${y - 14 * k}H${x + 12 * k}M${x - 5 * k} ${y - 14 * k}L${x} ${y - .500 * k}L${x + 5 * k} ${y - 14 * k}" fill="none" stroke="#fff" stroke-width="${1.200 * k}" opacity=".7"/>`;
// 閃光（地圖 sparks）：[x, y, 大小, 顏色]
const egm5Sparks = pts => pts.map(([x, y, r = 3, c = '#fff6c4']) => `<path d="M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}z" fill="${c}"/>`).join('');
// 玩具工廠（地圖 chimney）：左下角 (x, y)、寬 w，鋸齒屋頂、兩根煙囪
const egm5FactoryP = (x, y, w, smoke = true) => {
  const t = w / 3;
  let s = `<rect x="${x + t * .3}" y="${y - 92}" width="12" height="40" fill="#c96b5a"/><rect x="${x + t * 2.2}" y="${y - 84}" width="12" height="32" fill="#c96b5a"/>`;
  if (smoke) s += [[x + t * .3 + 6, y - 100, 7], [x + t * .3 + 14, y - 112, 9], [x + t * 2.2 + 8, y - 92, 6], [x + t * 2.2 + 16, y - 102, 8]].map(([a, b, r]) => `<circle cx="${a}" cy="${b}" r="${r}" fill="#fff" opacity=".7"/>`).join('');
  s += tvSh(`<path d="M${x} ${y}V${y - 46}L${x + t} ${y - 60}V${y - 46}L${x + 2 * t} ${y - 60}V${y - 46}L${x + 3 * t} ${y - 60}V${y}z"/>`, '#f0d6b8', 1.600);
  s += [0, 1, 2].map(i => `<path d="M${x + i * t} ${y - 46}L${x + (i + 1) * t} ${y - 60}" stroke="#ff8fb8" stroke-width="3" stroke-linecap="round"/>`).join('');
  for (let i = 0, cx = x + 10; cx + 14 < x + w - 6; i++, cx += 22) if (Math.abs(cx + 7 - (x + w / 2)) > 14) s += `<path d="M${cx} ${y - 20}v-10a7 7 0 0 1 14 0v10z" fill="#8fc9ff"/><rect x="${cx + 6.200}" y="${y - 37}" width="1.600" height="17" fill="#fff" opacity=".6"/>`;
  return s + `<path d="M${x + w / 2 - 12} ${y}v-24a12 12 0 0 1 24 0v24z" fill="#a8693c"/><circle cx="${x + w / 2 + 6}" cy="${y - 12}" r="1.600" fill="#ffd45c"/>`;
};
// 齒輪（地圖 gear、第 102 關的盤面）：中心 (x, y)、半徑 r、n 齒
const egm5GearD = (x, y, r, n = 8) => Array.from({length: n}, (_, i) => { const t = 2 * Math.PI / n, a = i * t;
  return [[-.32, .8], [-.18, 1], [.18, 1], [.32, .8]].map(([u, q]) => [x + Math.cos(a + u * t) * r * q, y + Math.sin(a + u * t) * r * q]); })
  .flat().map(([px, py], j) => (j ? 'L' : 'M') + egm5F(px) + ' ' + egm5F(py)).join('') + 'Z';
const egm5GearP = (x, y, r, c = '#d8b45a', n = 8) => tvSh(`<path d="${egm5GearD(x, y, r, n)}"/>`, c, 1.200) + `<circle cx="${x}" cy="${y}" r="${egm5F(r * .32)}" fill="#5a4a6e" opacity=".5"/>`;
// 輸送帶（地圖 belt）：左上角 (x0, y)、到 x1
const egm5BeltP = (x0, x1, y) => `<rect x="${x0 + 10}" y="${y + 12}" width="6" height="${200 - y}" fill="#5a4a6e"/><rect x="${x1 - 16}" y="${y + 12}" width="6" height="${200 - y}" fill="#5a4a6e"/>`
  + tvSh(`<rect x="${x0}" y="${y}" width="${x1 - x0}" height="12" rx="6"/>`, '#6a6a8a', 1.400)
  + Array.from({length: Math.floor((x1 - x0 - 12) / 18) + 1}, (_, i) => `<circle cx="${x0 + 6 + i * 18}" cy="${y + 6}" r="3.600" fill="#c8d6e4"/>`).join('');
// 紙箱（地圖 box）：底的中心 (x, y)、邊長 s
const egm5BoxP = (x, y, s, c = '#e3b27a', r = '#fff4e6') => tvSh(`<rect x="${x - s / 2}" y="${y - s}" width="${s}" height="${s}" rx="${s * .08}"/>`, c, 1.200)
  + `<rect x="${x - s * .08}" y="${y - s}" width="${s * .16}" height="${s}" fill="${r}"/><rect x="${x - s / 2}" y="${y - s * .6}" width="${s}" height="${s * .14}" fill="${r}"/>`;
// 機器人（第 101 關的盤面）：腳底的中心 (x, y)
const egm5RobotP = (x, y, k = 1, c = '#8fc9ff') => `<g transform="translate(${x} ${y}) scale(${k})">`
  + '<rect x="-9" y="-10" width="6" height="10" rx="2" fill="#6a6a8a"/><rect x="3" y="-10" width="6" height="10" rx="2" fill="#6a6a8a"/>'
  + '<path d="M-14 -26l-6 10M14 -26l6 -10" stroke="#6a6a8a" stroke-width="4" stroke-linecap="round"/>'
  + tvSh('<rect x="-14" y="-32" width="28" height="23" rx="4"/>', c, 1.200)
  + '<rect x="-7" y="-27" width="14" height="9" rx="2" fill="#fff4e6"/><circle cx="-3" cy="-22.500" r="1.600" fill="#ff6b8a"/><circle cx="3" cy="-22.500" r="1.600" fill="#ffd45c"/>'
  + tvSh('<rect x="-11" y="-52" width="22" height="18" rx="5"/>', c, 1.200)
  + '<rect x="-1.200" y="-60" width="2.400" height="8" fill="#6a6a8a"/><circle cx="0" cy="-61" r="2.800" fill="#ff6b8a"/>'
  + '<circle cx="-5" cy="-44" r="3" fill="#2b2b44"/><circle cx="5" cy="-44" r="3" fill="#2b2b44"/><circle cx="-5.800" cy="-45" r="1" fill="#fff"/><circle cx="4.200" cy="-45" r="1" fill="#fff"/><rect x="-4" y="-38.500" width="8" height="1.800" rx=".9" fill="#2b2b44"/></g>';
// 玩具車（第 103 關的盤面）：輪子底的中心 (x, y)，車頭朝右
const egm5CarP = (x, y, k = 1, c = '#ff6b8a') => `<g transform="translate(${x} ${y}) scale(${k})">` + tvSh('<path d="M-22 -8v-10q0-4 4-4h6l6-9h16l7 9h5q4 0 4 4v10z"/>', c, 1.200)
  + '<path d="M-9 -22l4-6h7v6zM5 -22v-6h5l5 6z" fill="#e2f6ff"/>' + [-12, 13].map(u => `<circle cx="${u}" cy="-6" r="6" fill="#3a2f4a"/><circle cx="${u}" cy="-6" r="2.400" fill="#d6d0ec"/>`).join('')
  + '<circle cx="23" cy="-15" r="1.600" fill="#fff6c4"/></g>';
// 發條兔（第 105 關的盤面）：腳底的中心 (x, y)，右邊插著發條
const egm5BunnyP = (x, y, k = 1, c = '#fff4e6', e = '#ffc6d8') => `<g transform="translate(${x} ${y}) scale(${k})">`
  + '<rect x="13" y="-17" width="7" height="3" rx="1" fill="#c8b06a"/><ellipse cx="23" cy="-21" rx="3.400" ry="5" fill="#ffd45c"/><ellipse cx="23" cy="-10" rx="3.400" ry="5" fill="#ffd45c"/><circle cx="21" cy="-15.500" r="2" fill="#f6bd4f"/>'
  + tvSh('<ellipse cx="-6" cy="-48" rx="4.400" ry="12"/>', c, 1) + tvSh('<ellipse cx="6" cy="-48" rx="4.400" ry="12"/>', c, 1)
  + `<ellipse cx="-6" cy="-47" rx="2" ry="8" fill="${e}"/><ellipse cx="6" cy="-47" rx="2" ry="8" fill="${e}"/>`
  + `<ellipse cx="-8" cy="-2.500" rx="7" ry="3.600" fill="${c}"/><ellipse cx="8" cy="-2.500" rx="7" ry="3.600" fill="${c}"/>`
  + tvSh('<ellipse cx="0" cy="-15" rx="15" ry="13"/>', c, 1.200) + tvSh('<circle cx="0" cy="-32" r="11"/>', c, 1.200)
  + `<circle cx="-4" cy="-33" r="1.800" fill="#3a2a20"/><circle cx="4" cy="-33" r="1.800" fill="#3a2a20"/><ellipse cx="0" cy="-29" rx="2" ry="1.400" fill="#ff8fb8"/>`
  + `<circle cx="-7.500" cy="-29" r="2" fill="${e}"/><circle cx="7.500" cy="-29" r="2" fill="${e}"/><path d="M-5 -21l5 2.400l5 -2.400v4.800l-5 -2.400l-5 2.400z" fill="#ff8fb8"/></g>`;
// 鐘面：中心 (x, y)、半徑 r、h 點（分針都在 12）
const egm5ClockP = (x, y, r, c = '#ffc6d8', h = 3) => { const a = (h % 12) / 12 * 2 * Math.PI - Math.PI / 2;
  return tvSh(`<circle cx="${x}" cy="${y}" r="${r}"/>`, c, 1.200) + `<circle cx="${x}" cy="${y}" r="${egm5F(r * .78)}" fill="#fffaf2"/>`
    + Array.from({length: 12}, (_, i) => `<circle cx="${egm5F(x + Math.cos(i * Math.PI / 6) * r * .62)}" cy="${egm5F(y + Math.sin(i * Math.PI / 6) * r * .62)}" r="${egm5F(r * (i % 3 ? .04 : .07))}" fill="#8a7aa0"/>`).join('')
    + `<path d="M${x} ${y}L${egm5F(x + Math.cos(a) * r * .38)} ${egm5F(y + Math.sin(a) * r * .38)}M${x} ${y}V${egm5F(y - r * .55)}" stroke="#5a4a6e" stroke-width="${egm5F(Math.max(1, r * .09))}" stroke-linecap="round"/>`
    + `<circle cx="${x}" cy="${y}" r="${egm5F(Math.max(1, r * .08))}" fill="#ff6b8a"/>`; };
// 落地鐘（地圖 grandclock）：底的中心 (x, y)
const egm5GrandP = (x, y, k = 1, c = '#a8693c') => tvSh(`<rect x="${x - 14 * k}" y="${y - 94 * k}" width="${28 * k}" height="${94 * k}" rx="${3 * k}"/>`, c, 1.600)
  + tvSh(`<path d="M${x - 17 * k} ${y - 92 * k}Q${x} ${y - 112 * k} ${x + 17 * k} ${y - 92 * k}z"/>`, '#8a5a34', 1)
  + egm5ClockP(x, y - 78 * k, 10 * k, '#ffd45c', 4)
  + `<rect x="${x - 8 * k}" y="${y - 62 * k}" width="${16 * k}" height="${50 * k}" rx="${8 * k}" fill="#5a3a28"/><path d="M${x} ${y - 60 * k}V${y - 27 * k}" stroke="#ffd45c" stroke-width="${1.400 * k}"/><circle cx="${x}" cy="${y - 23 * k}" r="${5 * k}" fill="#ffd45c"/>`;
// 布穀鐘（第 108 關的盤面）：小屋底的中心 (x, y)，布穀鳥從上面的小門跑出來
const egm5CuckooP = (x, y, k = 1, out = true) => `<g transform="translate(${x} ${y}) scale(${k})">`
  + '<path d="M-6 0v14M6 0v20" stroke="#5a3a28" stroke-width="1.400"/><ellipse cx="-6" cy="18" rx="3" ry="5" fill="#8a5a34"/><ellipse cx="6" cy="24" rx="3" ry="5" fill="#8a5a34"/>'
  + tvSh('<rect x="-20" y="-36" width="40" height="36" rx="2"/>', '#c98f56', 1.400)
  + tvSh('<path d="M-27 -32L0 -56L27 -32z"/>', '#8a5a34', 1.200)
  + '<rect x="-5" y="-48" width="10" height="10" rx="1.500" fill="#3a2a20"/>'
  + (out ? '<path d="M0 -43h7" stroke="#d8b45a" stroke-width="1.400"/>' + tvSh('<ellipse cx="12" cy="-44" rx="7" ry="5"/>', '#ffd45c', 1) + '<path d="M18.500 -45.500l5 1.500l-5 1.500z" fill="#ff9e5a"/><circle cx="14" cy="-45.500" r="1.100" fill="#2b2b44"/><path d="M8 -44q3 3 6 0" fill="none" stroke="#f6bd4f" stroke-width="1.400"/>' : '')
  + egm5ClockP(0, -17, 11, '#fff4e6', 2)
  + '<path d="M-20 -3h40" stroke="#7fd6a6" stroke-width="3"/><circle cx="-14" cy="-3" r="2.400" fill="#ff8fb8"/><circle cx="14" cy="-3" r="2.400" fill="#ff8fb8"/></g>';
// 鬧鐘（第 106 關的盤面）：腳底的中心 (x, y)
const egm5AlarmP = (x, y, k = 1, c = '#ff8fb8') => `<g transform="translate(${x} ${y}) scale(${k})">`
  + '<path d="M-9 -4l-4 4M9 -4l4 4" stroke="#5a4a6e" stroke-width="3" stroke-linecap="round"/>'
  + tvSh('<circle cx="-11" cy="-31" r="6"/>', '#ffd45c', 1) + tvSh('<circle cx="11" cy="-31" r="6"/>', '#ffd45c', 1)
  + '<path d="M-5 -34q5 -6 10 0" fill="none" stroke="#5a4a6e" stroke-width="2"/>'
  + egm5ClockP(0, -17, 15, c, 7) + '</g>';
// 懷錶（第 107 關的盤面）：錶的中心 (x, y)、半徑 r，鍊子往左上
const egm5WatchP = (x, y, r) => `<path d="M${x} ${y - r * 1.500}q${-r * 1.100} ${-r * .500} ${-r * 1.400} ${r * .600}" fill="none" stroke="#d99a1c" stroke-width="${egm5F(r * .14)}" stroke-dasharray="${egm5F(r * .22)} ${egm5F(r * .12)}" stroke-linecap="round"/>`
  + `<circle cx="${x}" cy="${y - r * 1.320}" r="${egm5F(r * .2)}" fill="none" stroke="#d99a1c" stroke-width="${egm5F(r * .1)}"/><rect x="${x - r * .14}" y="${y - r * 1.180}" width="${r * .28}" height="${r * .25}" fill="#d99a1c"/>`
  + egm5ClockP(x, y, r, '#ffd45c', 10);
// 時光機（第 110 關的盤面）：底座的中心 (x, y)
const egm5TimeP = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})">`
  + '<ellipse cx="0" cy="-46" rx="46" ry="40" fill="#fff4c8" opacity=".35"/>'
  + '<path d="M-12 -84v-8M12 -84v-8" stroke="#8a7aa0" stroke-width="2.400"/><circle cx="-12" cy="-94" r="3.400" fill="#ffe27a"/><circle cx="12" cy="-94" r="3.400" fill="#ffe27a"/>'
  + tvSh('<path d="M-24 -12L-18 -70H18L24 -12z"/>', '#d8b45a', 1.600)
  + tvSh('<rect x="-30" y="-84" width="60" height="14" rx="5"/>', '#a8693c', 1.400)
  + '<circle cx="-20" cy="-77" r="3.400" fill="#8fe0ff"/><circle cx="20" cy="-77" r="3.400" fill="#8fe0ff"/><rect x="-10" y="-79" width="20" height="4" rx="2" fill="#ffd45c"/>'
  + egm5ClockP(0, -44, 14, '#b99bff', 7)
  + '<path d="M16 -24l10 -14" stroke="#5a4a6e" stroke-width="3" stroke-linecap="round"/><circle cx="26" cy="-38" r="3.600" fill="#ff6b8a"/>'
  + '<circle cx="-12" cy="-20" r="2.400" fill="#7fd6a6"/><circle cx="-4" cy="-20" r="2.400" fill="#ff8fb8"/>'
  + tvSh('<rect x="-34" y="-13" width="68" height="13" rx="4"/>', '#8a6aa6', 1.400) + '</g>';
// 鐵軌（礦坑）：x0～x1、軌道在 y
const egm5RailP = (x0, x1, y) => Array.from({length: Math.floor((x1 - x0) / 14) + 1}, (_, i) => `<rect x="${x0 + i * 14}" y="${y - 1}" width="7" height="6" rx="1" fill="#8a5a34"/>`).join('')
  + `<rect x="${x0}" y="${y - 4}" width="${x1 - x0}" height="2.600" fill="#c8d6e4"/>`;
// 糖果水晶（地圖 crystal）：底的中心 (x, y)、高 h
const egm5CrystalP = (x, y, h, c = '#ff8fb8', w = h * .4) => tvSh(`<path d="M${egm5F(x - w / 2)} ${y}L${egm5F(x - w / 2)} ${egm5F(y - h * .7)}L${x} ${egm5F(y - h)}L${egm5F(x + w / 2)} ${egm5F(y - h * .7)}L${egm5F(x + w / 2)} ${y}z"/>`, c, 1)
  + `<path d="M${egm5F(x - w * .15)} ${egm5F(y - h * .1)}L${egm5F(x - w * .15)} ${egm5F(y - h * .65)}L${x} ${egm5F(y - h * .85)}" fill="none" stroke="#fff" stroke-width="${egm5F(Math.max(1, w * .12))}" opacity=".6" stroke-linecap="round"/>`;
// 一叢水晶：底 (x, y)、大小 k、顏色
const egm5CrystalsP = (x, y, k = 1, cs = ['#ff8fb8', '#b99bff', '#7fd6a6']) => `<g transform="rotate(-18 ${x - 8 * k} ${y})">${egm5CrystalP(x - 8 * k, y, 20 * k, cs[0])}</g>`
  + `<g transform="rotate(16 ${x + 9 * k} ${y})">${egm5CrystalP(x + 9 * k, y, 18 * k, cs[2])}</g>` + egm5CrystalP(x, y, 30 * k, cs[1]);
// 礦車（第 111 關的盤面）：輪子底的中心 (x, y)，裝滿糖果水晶
const egm5CartP = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})">`
  + egm5CrystalsP(0, -28, .8)
  + tvSh('<path d="M-28 -30H28L22 -8H-22z"/>', '#8a8aa8', 1.600)
  + '<rect x="-28" y="-30" width="56" height="4" fill="#6a6a8a"/><path d="M-14 -24v12M0 -24v14M14 -24v12" stroke="#6a6a8a" stroke-width="1.600"/>'
  + [-14, 14].map(u => `<circle cx="${u}" cy="-6" r="6" fill="#3a2f4a"/><circle cx="${u}" cy="-6" r="2.400" fill="#c8d6e4"/>`).join('') + '</g>';
// 提燈（地圖 lantern）：掛起來的那一點 (x, y)
const egm5LanternP = (x, y, k = 1, glow = true) => (glow ? `<circle cx="${x}" cy="${y + 18 * k}" r="${20 * k}" fill="#ffe9a8" opacity=".3"/>` : '')
  + `<path d="M${x - 5 * k} ${y + 7 * k}a${5 * k} ${6 * k} 0 0 1 ${10 * k} 0" fill="none" stroke="#5a4a6e" stroke-width="${1.600 * k}"/>`
  + `<rect x="${x - 7 * k}" y="${y + 7 * k}" width="${14 * k}" height="${4 * k}" rx="${1.500 * k}" fill="#5a4a6e"/>`
  + tvSh(`<rect x="${x - 6 * k}" y="${y + 11 * k}" width="${12 * k}" height="${15 * k}" rx="${2 * k}"/>`, '#ffe28a', 1)
  + `<rect x="${x - 2 * k}" y="${y + 15 * k}" width="${4 * k}" height="${7 * k}" rx="${2 * k}" fill="#ff9e5a"/><rect x="${x - 7 * k}" y="${y + 26 * k}" width="${14 * k}" height="${4 * k}" rx="${1.500 * k}" fill="#5a4a6e"/>`;
// 十字鎬（第 114 關的盤面）：把手底 (x, y)，往右斜
const egm5PickP = (x, y, k = 1, a = 18) => `<g transform="rotate(${a} ${x} ${y})"><rect x="${x - 2 * k}" y="${y - 40 * k}" width="${4 * k}" height="${40 * k}" rx="${1.500 * k}" fill="#c98f56"/>`
  + tvSh(`<path d="M${x - 18 * k} ${y - 31 * k}Q${x} ${y - 48 * k} ${x + 18 * k} ${y - 31 * k}Q${x} ${y - 41 * k} ${x - 18 * k} ${y - 31 * k}z"/>`, '#a8b4c8', 1) + '</g>';
// 礦坑洞口（第 113 關的盤面）：底的中心 (x, y)、半寬 w、高 h
const egm5TunnelP = (x, y, w, h) => `<path d="M${x - w} ${y}V${y - h + w}A${w} ${w} 0 0 1 ${x + w} ${y - h + w}V${y}z" fill="#2f2440"/>`
  + `<rect x="${x - w - 6}" y="${y - h + 6}" width="8" height="${h - 6}" fill="#9a6431"/><rect x="${x + w - 2}" y="${y - h + 6}" width="8" height="${h - 6}" fill="#9a6431"/>`
  + tvSh(`<rect x="${x - w - 12}" y="${y - h}" width="${w * 2 + 24}" height="9" rx="2"/>`, '#c98f56', 1.200);

/* ---------- 土產（每一間都能擺） ---------- */
const EGM_B5_SV = {
  egmsummit: {
    egmmedal: {name: '登頂獎牌', unit: '一枚', vb: [32, 44], w: 6, svg: () => '<rect x="10" y="2" width="12" height="4" rx="2" fill="#5f9cf0"/>' + egm5MedalP(16, 32, 1.100)},
    egmconfetti: {name: '煙火紙片瓶', unit: '一瓶', vb: [30, 44], w: 6, svg: () => '<ellipse cx="15" cy="42" rx="11" ry="2" fill="#1b2140" opacity=".14"/>'
      + tvSh('<rect x="10" y="3" width="10" height="7" rx="2"/>', '#c98f56', 1) + tvSh('<rect x="4" y="9" width="22" height="32" rx="6"/>', '#e2f6ff', 1)
      + egm5Confetti([[10, 34, 20], [16, 30, -30], [21, 35, 60], [12, 26, -10], [19, 24, 40], [9, 19, 70], [17, 17, -50], [14, 37, 10], [22, 28, 0]])
      + '<path d="M8 14v10" stroke="#fff" stroke-width="2.200" stroke-linecap="round" opacity=".85"/>'},
  },
  egmfactory: {
    egmrobot: {name: '小機器人', unit: '一個', vb: [36, 48], w: 7, svg: () => '<ellipse cx="18" cy="46" rx="11" ry="2" fill="#1b2140" opacity=".14"/>' + egm5RobotP(18, 46, .72)},
    egmcar: {name: '玩具小汽車', unit: '一台', vb: [52, 30], w: 9, svg: () => '<ellipse cx="26" cy="28" rx="22" ry="2" fill="#1b2140" opacity=".14"/>' + egm5CarP(24, 28, .92, '#ffb36b')},
  },
  egmclock: {
    egmwatch: {name: '小懷錶', unit: '一個', vb: [34, 46], w: 6, svg: () => egm5WatchP(20, 30, 12)},
    egmalarm: {name: '迷你鬧鐘', unit: '一個', vb: [40, 40], w: 7, svg: () => '<ellipse cx="20" cy="38.500" rx="13" ry="2" fill="#1b2140" opacity=".14"/>' + egm5AlarmP(20, 38, 1, '#8fc9ff')},
  },
  egmmine: {
    egmgem: {name: '糖果寶石', unit: '一顆', vb: [34, 34], w: 6, svg: () => '<ellipse cx="17" cy="31.500" rx="10" ry="2" fill="#1b2140" opacity=".14"/>' + egm5GemP(17, 30, 1.200, '#ff9fc6') + egm5Sparks([[28, 6, 3.400], [5, 9, 2.400]])},
    egmlantern: {name: '礦坑小提燈', unit: '一盞', vb: [30, 46], w: 6, svg: () => '<ellipse cx="15" cy="44" rx="9" ry="1.800" fill="#1b2140" opacity=".14"/>' + egm5LanternP(15, 6, 1.200, false)},
  },
};

/* ---------- 四個地方 ---------- */
// at：娃娃貼在哪裡 [x%, y%（腳底）, 寬%]
const EGM_B5_TRIP = {
  egmsummit: {name: '終極冒險站', short: '終極冒險站', country: '蛋蛋島', city: '第 18 站', fav: ['dog', 'snoopy'],
    stamp: '<path d="M2 21L10 7l4 6 3-4 5 12z" fill="none" stroke="currentColor" stroke-width="1.600" stroke-linejoin="round"/><path d="M10 7V2h6l-2 2 2 2h-6" fill="currentColor"/>',
    cards: [
      {name: '最後一座山的山路', at: [36, 95, 22], svg: () => `<rect width="300" height="200" fill="#e9d8b8"/><rect width="300" height="160" fill="#fff0b6"/><rect width="300" height="64" fill="#ffd8c4"/>
        <circle cx="252" cy="96" r="20" fill="#ffb36b" opacity=".8"/>${tvCloud(18, 30, .6)}${tvCloud(226, 22, .5)}
        ${egmPeakP(250, 170, 70, 70, '#d8c8b4', false)}${egmPeakP(170, 172, 112, 140, '#c9b6a3', true)}
        <path d="M70 200Q100 176 140 166T186 120T172 70" fill="none" stroke="#fff4e6" stroke-width="5" stroke-dasharray="8 6" stroke-linecap="round"/>
        ${egm5FlagP(170, 34, .8)}
        ${tvSh('<path d="M0 172q150-16 300 0v28H0z"/>', '#e9d8b8', 2)}
        ${egmRockP(22, 186, 18)}${egmRockP(268, 188, 22, '#cbbfae')}${egmRockP(240, 192, 10)}`},
      {name: '山頂的王冠和獎牌', at: [64, 95, 22], svg: () => `<rect width="300" height="200" fill="#c9b6a3"/><rect width="300" height="140" fill="#fff0b6"/><rect width="300" height="40" fill="#ffe2c8"/>
        ${tvCloud(6, 112, .9)}${tvCloud(120, 120, .7)}${tvCloud(214, 108, 1)}
        ${tvSh('<path d="M0 150q40-14 90-12t110 0 100 10v52H0z"/>', '#c9b6a3', 2)}
        ${egmRockP(62, 160, 30, '#b8a690')}${egm5CrownP(62, 132, 1.300)}
        <rect x="236" y="96" width="3" height="62" fill="#9a6431"/>${tvSh('<rect x="226" y="98" width="24" height="3" rx="1.500"/>', '#9a6431', 1)}${egm5MedalP(232, 128, .9)}${egm5MedalP(246, 124, .7)}
        ${egm5GemP(120, 172, .8, '#8fe0ff')}${egm5GemP(276, 180, .6, '#ff9fc6')}
        ${egm5Sparks([[40, 108, 4], [86, 112, 3], [262, 88, 3.400], [150, 40, 3], [30, 30, 2.400]])}`},
      {name: '山頂放煙火', at: [50, 95, 22], svg: () => `<rect width="300" height="200" fill="#6a5a8a"/><rect width="300" height="150" fill="#40478f"/><rect width="300" height="70" fill="#2e2f6d"/>${tvStars(10)}
        ${egm5FireP(76, 56, 30)}${egm5FireP(178, 40, 34, '#8fe0ff', '#fff6c4')}${egm5FireP(246, 92, 22, '#b99bff', '#7fd6a6')}
        ${egm5Confetti([[120, 90, 20], [138, 104, 70], [156, 96, -30], [176, 112, 40], [200, 102, 10], [220, 120, -60], [244, 130, 30], [266, 124, 80], [286, 138, -20]])}
        <rect x="262" y="128" width="8" height="20" fill="#4a3f7a"/><path d="M252 160v-14l12-6v6l12-6v20z" fill="#4a3f7a"/>
        ${tvSh('<path d="M0 166L50 138L96 152L150 128L210 154L300 146V200H0z"/>', '#6a5a8a', 2)}
        ${egm5FlagP(150, 130, .7, '#ffd45c')}`},
    ],
    lines: {
      sloth: ['最後一座山，我走得慢慢的，每一步都看一下風景。', '山頂的煙火好漂亮。欸，紙片一直往那邊飄。'],
      egg: ['還要爬山喔。好吧，最後一座了。', '到山頂了。我先躺著看煙火。'],
      dog: ['汪！最後一座山了！我一口氣跑上去了！', '山頂在放煙火！汪汪汪，好大聲！'],
      moodeng: ['我一路跳上山頂，跳一下就高一點。', '煙火一放，我就跟著跳得好高。'],
      nyanko: ['王冠本大爺戴過了。剛剛好。', '爬山很累。本大爺是被抬上來的。'],
      dino: ['我躲在石頭後面，等大家先爬上去。', '山頂好高，往下看，龍寶寶都在下面揮手。'],
      snoopy: ['最後一座山。這一章我要寫得像電影的結局。', '我在山頂插上旗子，替大家拍了一張照片。'],
      piggy: ['山路一共轉了七個彎，我每一個都有數。', '煙火放了十二發。我數到最後一發才鼓掌。'],
      platy: ['最後一座山好難爬。爬到山頂的時候，大家一起叫我的名字。', '山頂在放煙火。我第一次看到這麼大的煙火，嘴巴一直合不起來。'],
    },
    duo: [
      ['dog', 'snoopy', '我們一起把旗子插上山頂！', '好！我數一二三。'],
      ['egg', 'sloth', '還要爬山喔。', '嗯，最後一座了，走慢慢的就好。'],
      ['moodeng', 'piggy', '煙火的紙片飄到哪裡去了？', '飄進下面那間工廠了。我看到它的煙囪。'],
      ['platy', 'egg', '大家在山頂叫我的名字，我好高興。', '我也有叫。叫得比較小聲。'],
    ]},
  egmfactory: {name: '玩具工廠站', short: '玩具工廠站', country: '蛋蛋島', city: '第 19 站', fav: ['piggy', 'dino'],
    stamp: `<path d="${egm5GearD(12, 12, 10, 8)}" fill="none" stroke="currentColor" stroke-width="1.600" stroke-linejoin="round"/><circle cx="12" cy="12" r="3.200" fill="currentColor"/>`,
    cards: [
      {name: '紙片飄進工廠', at: [28, 95, 22], svg: () => `<rect width="300" height="200" fill="#e5e8f5"/><rect width="300" height="160" fill="#f0ecdf"/><rect width="300" height="70" fill="#fff0b6"/>
        ${tvCloud(20, 24, .5)}
        ${egm5Confetti([[30, 40, 20], [52, 54, -40], [76, 48, 60], [100, 66, 10], [124, 58, -20], [150, 76, 50], [172, 70, -60], [196, 88, 30]])}
        ${egm5FactoryP(120, 162, 156)}
        ${tvSh('<rect y="160" width="300" height="40"/>', '#d6d0ec', -1.400)}<rect y="174" width="300" height="3" fill="#c0b8dc"/>
        ${egm5BoxP(104, 166, 18)}${egm5BoxP(286, 168, 16, '#ffc2dc')}${egm5BoxP(286, 152, 12, '#d6ebff')}`},
      {name: '輸送帶上的玩具', at: [72, 95, 22], svg: () => `<rect width="300" height="200" fill="#d8ccb8"/><rect width="300" height="150" fill="#f0ecdf"/>
        ${egm5GearP(46, 50, 26, '#d8b45a')}${egm5GearP(86, 30, 16, '#c8d6e4', 6)}${egm5GearP(256, 44, 22, '#ffb36b')}
        <rect x="200" y="0" width="10" height="22" fill="#8b6fae"/>${tvSh('<path d="M180 20h50l-8 30h-34z"/>', '#b99bff', 1.400)}<rect x="196" y="50" width="18" height="16" fill="#8b6fae"/>
        ${egm5BeltP(0, 300, 112)}
        ${egm5RobotP(60, 112, .7)}${egm5CarP(140, 112, .8)}${egm5BoxP(204, 112, 22, '#ffc2dc')}${egm5RobotP(262, 112, .62, '#7fd6a6')}
        ${tvSh('<rect y="150" width="300" height="50"/>', '#d8ccb8', -1.400)}`},
      {name: '發條兔跳起來', at: [50, 95, 22], svg: () => `<rect width="300" height="200" fill="#e5e8f5"/><rect width="300" height="146" fill="#f7f2e6"/>
        ${egm5GearP(214, 40, 14, '#d8b45a')}${egm5GearP(240, 54, 10, '#c8d6e4', 6)}${egm5GearP(262, 40, 14, '#d8b45a')}
        <rect x="264" y="70" width="36" height="76" fill="#c98f56"/>${egm5ClockP(282, 60, 12, '#ffd45c', 9)}<rect x="272" y="96" width="20" height="50" rx="2" fill="#8a5a34"/>
        ${tvSh('<rect y="146" width="300" height="54"/>', '#c8c0e0', -1.400)}
        ${egmBlockP(14, 126, 20, '#ff8fb8', 'dot')}${egmBlockP(36, 126, 20, '#8fc9ff')}${egmBlockP(25, 106, 20, '#ffd45c', 'dot')}
        ${egm5BunnyP(92, 172, .9)}<g transform="rotate(-8 214 120)">${egm5BunnyP(214, 128, .8, '#ffd3e3', '#ff8fb8')}</g>
        <path d="M200 140q14 8 28 0M204 148q10 6 20 0" fill="none" stroke="#8a7aa0" stroke-width="1.600" stroke-linecap="round"/>`},
    ],
    lines: {
      sloth: ['紙片一直飄，飄進工廠裡，我就跟著走進來了。', '輸送帶慢慢轉，我看著玩具一個一個過去。'],
      egg: ['工廠好吵。可是玩具好可愛。', '我坐在紙箱上。幫忙看著就好。'],
      dog: ['汪！工廠在接訂單！我幫忙把玩具裝進箱子！', '發條兔跳起來了！我也跟著跳，汪汪！'],
      moodeng: ['發條兔跳一下，我跳兩下。', '我跳上輸送帶，被一路送到最後面。'],
      nyanko: ['本大爺負責檢查玩具。這台車，合格。', '機器人跟本大爺敬禮了。牠很懂禮貌。'],
      dino: ['我躲在紙箱裡，差一點被裝起來寄走。', '機器人的眼睛會亮，我看了好久。'],
      snoopy: ['一間做玩具的工廠。我想寫一個機器人的故事。', '我替每一個玩具取了名字，寫在箱子上。'],
      piggy: ['輸送帶送過去九個玩具，三台車、四個機器人、兩隻兔子。', '牆上的齒輪有大有小，我一共數到八個。'],
      platy: ['輸送帶上有一隻小鴨子玩具。我跟它揮手，它就被裝進箱子了。', '有一個玩具少了一隻眼睛，被放到旁邊。我把它撿起來，抱了一下才放回去。'],
    },
    duo: [
      ['dog', 'nyanko', '我們幫工廠把玩具做完吧！', '本大爺來檢查，你來裝箱。'],
      ['piggy', 'dino', '齒輪一個接一個，接到外面去了。', '一路接到那間鐘錶店耶。'],
      ['moodeng', 'egg', '你看，發條兔跳得好高！', '嗯。幫我轉一下發條，我也想跳。'],
      ['piggy', 'platy', '少一隻眼睛的那個玩具，我登記在本子上了。', '我跟它說過了，會有人來幫它的。'],
    ]},
  egmclock: {name: '鐘錶店站', short: '鐘錶店站', country: '蛋蛋島', city: '第 20 站', fav: ['sloth', 'nyanko'],
    stamp: '<circle cx="12" cy="13" r="8.500" fill="none" stroke="currentColor" stroke-width="1.600"/><path d="M12 8v5l3 2" fill="none" stroke="currentColor" stroke-width="1.600" stroke-linecap="round"/><path d="M5 5l3-2M19 5l-3-2" stroke="currentColor" stroke-width="1.600" stroke-linecap="round"/>',
    cards: [
      {name: '滴答滴答的鐘錶店', at: [50, 95, 22], svg: () => `<rect width="300" height="200" fill="#efdfcb"/><rect width="300" height="150" fill="#f2e5d6"/>
        ${egm5ClockP(84, 40, 16, '#ffc6d8', 2)}${egm5ClockP(130, 30, 12, '#8fc9ff', 5)}${egm5ClockP(172, 46, 18, '#ffd45c', 9)}${egm5ClockP(216, 30, 11, '#7fd6a6', 12)}
        ${egm5ClockP(108, 78, 10, '#b99bff', 6)}${egm5ClockP(196, 88, 12, '#ffb36b', 1)}${egm5ClockP(150, 96, 14, '#d6ebff', 4)}
        ${egm5GrandP(36, 156, 1.100)}${egm5GrandP(264, 156, 1, '#8a6aa6')}
        ${egmPlanks(150)}`},
      {name: '布穀鳥跑出來了', at: [28, 95, 22], svg: () => `<rect width="300" height="200" fill="#efdfcb"/><rect width="300" height="146" fill="#e5e8f5"/>
        ${egm5CuckooP(190, 96, 1.300)}
        <path d="M232 30q8 6 0 12M240 26q12 10 0 20" fill="none" stroke="#8a7aa0" stroke-width="1.800" stroke-linecap="round"/>
        ${tvSh('<rect x="20" y="88" width="90" height="6" rx="2"/>', '#c98f56', 1.200)}${egm5AlarmP(42, 88, .8, '#ff8fb8')}${egm5AlarmP(86, 88, .7, '#7fd6a6')}
        <path d="M30 50q-6-4 0-10M56 46q6-4 0-10" fill="none" stroke="#ff8fb8" stroke-width="1.600" stroke-linecap="round"/>
        ${egm5WatchP(272, 130, 9)}
        ${egmPlanks(146)}`},
      {name: '地下室的時光機', at: [66, 95, 22], svg: () => `<rect width="300" height="200" fill="#c9b49a"/><rect width="300" height="156" fill="#e3d2bc"/>
        ${[[0, 30], [30, 60], [70, 40]].map(([y, x]) => `<rect x="${x}" y="${y + 10}" width="40" height="18" rx="2" fill="#d6c2a8"/>`).join('')}
        ${egm5TimeP(80, 168, 1)}
        ${egm5TunnelP(250, 158, 26, 80)}${egm5CrystalP(238, 158, 16, '#ff8fb8')}${egm5CrystalP(262, 158, 12, '#b99bff')}${egm5Sparks([[250, 112, 3], [236, 126, 2.400]])}
        ${[0, 1, 2, 3].map(i => `<rect x="${150 + i * 14}" y="${96 + i * 15}" width="${60 - i * 14}" height="6" fill="#a8693c"/>`).join('')}
        ${tvSh('<rect y="156" width="300" height="44"/>', '#b8a088', -1.400)}`},
    ],
    lines: {
      sloth: ['欸，鬧鐘跳到 0 之前要先消掉它喔。', '這麼多鐘一起滴答滴答，聽著聽著就想睡了。'],
      egg: ['鬧鐘好吵。', '我坐在落地鐘旁邊。它擺一下，我眨一下眼。'],
      dog: ['汪！布穀鳥跑出來了！我想跟牠玩！', '我找到樓梯了！下面好像可以通到礦坑！'],
      moodeng: ['鬧鐘一響我就跳起來，每一次都被嚇到。', '我跳上時光機，不知道會不會跳到昨天。'],
      nyanko: ['這只懷錶本大爺很喜歡。本大爺先戴著。', '時光機本大爺試過了。結果還是今天，失敗。'],
      dino: ['我躲在落地鐘後面，鐘一響我就跳出來了。', '地下室黑黑的，裡面好像有亮亮的石頭。'],
      snoopy: ['一台時光機。我要用它寫一個回到過去的故事。', '我替每一個鐘對好時間，對了一個下午。'],
      piggy: ['牆上一共有九個鐘，每一個的時間都不一樣。', '布穀鳥出來叫了三聲，我數得很清楚。'],
      platy: ['牆上好多鐘，每一個的時間都不一樣。我不知道要看哪一個，就一直跟著大家。', '我在時光機前面站了好久。我想回到剛搬來的那一天，再跟大家說一次謝謝。'],
    },
    duo: [
      ['sloth', 'egg', '欸，鬧鐘要響了，快消掉。', '好吵。我已經在摀耳朵了。'],
      ['nyanko', 'snoopy', '時光機本大爺要坐第一個。', '好，我在旁邊把過程寫下來。'],
      ['dog', 'dino', '地下室的樓梯往下通到哪裡？', '我看到一個洞口，裡面有糖果的味道。'],
      ['sloth', 'platy', '這裡的鐘，每一個走得都不一樣快。', '那我們看最慢的那一個。'],
    ]},
  egmmine: {name: '糖果礦坑站', short: '糖果礦坑站', country: '蛋蛋島', city: '第 21 站', fav: ['egg', 'moodeng'],
    stamp: '<path d="M4 20l4-10 4 4 3-8 5 14z" fill="none" stroke="currentColor" stroke-width="1.600" stroke-linejoin="round"/><path d="M3 21h18" stroke="currentColor" stroke-width="1.600" stroke-linecap="round"/>',
    cards: [
      {name: '走進糖果礦坑', at: [24, 95, 22], svg: () => `<rect width="300" height="200" fill="#6c557a"/><rect width="300" height="160" fill="#8f7393"/>
        ${[[20, 30, 40], [70, 14, 30], [230, 20, 44], [276, 60, 30], [30, 100, 26]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#9d82a2" opacity=".6"/>`).join('')}
        ${egm5TunnelP(176, 166, 48, 118)}
        ${egm5RailP(120, 236, 166)}
        ${egm5CrystalsP(102, 164, .9)}${egm5CrystalsP(264, 166, 1.100, ['#ffb36b', '#ff8fb8', '#8fe0ff'])}
        ${egm5LanternP(118, 50, .9)}${egm5LanternP(234, 50, .9)}
        ${tvSh('<path d="M0 164q150-10 300 0v36H0z"/>', '#6c557a', 2)}
        ${egm5Sparks([[60, 70, 3], [290, 110, 3.400], [150, 30, 2.400]])}`},
      {name: '坐礦車', at: [70, 95, 22], svg: () => `<rect width="300" height="200" fill="#5a4668"/><rect width="300" height="150" fill="#6c557a"/>
        ${[0, 1, 2].map(i => `<rect x="${20 + i * 100}" y="10" width="8" height="140" fill="#8a5a34"/>`).join('')}${tvSh('<rect y="8" width="300" height="9"/>', '#a8693c', 1.200)}
        ${egm5LanternP(74, 17, .8)}${egm5LanternP(174, 17, .8)}
        ${egm5RailP(0, 300, 150)}
        ${egm5CartP(96, 150, 1.300)}
        ${egm5PickP(250, 150, 1.100)}${egm5CrystalsP(290, 150, .8, ['#8fe0ff', '#ff8fb8', '#ffd45c'])}
        ${tvSh('<rect y="150" width="300" height="50"/>', '#5a4668', -1.400)}
        ${egm5Sparks([[150, 60, 3], [214, 80, 2.400], [40, 90, 2.400]])}`},
      {name: '寶石洞裡的巧克力', at: [50, 95, 22], svg: () => `<rect width="300" height="200" fill="#5a4668"/><rect width="300" height="160" fill="#6c557a"/>
        ${egm5CrystalsP(30, 70, 1.300, ['#8fe0ff', '#ff8fb8', '#b99bff'])}${egm5CrystalsP(272, 64, 1.200, ['#ffd45c', '#7fd6a6', '#ff8fb8'])}
        <g transform="rotate(180 150 18)">${egm5CrystalsP(150, 18, .9, ['#b99bff', '#8fe0ff', '#ff9fc6'])}</g>
        ${egm5GemP(96, 120, 1.100, '#ff9fc6')}${egm5GemP(214, 124, .9, '#8fe0ff')}
        <path d="M134 58q16-8 32 0l-4 8h-24z" fill="#2f2440"/>
        ${tvSh('<path d="M138 62h24c-3 30 4 64 2 100h-28c-2-36 5-70 2-100z"/>', '#8a5a3c', 1.400)}
        <path d="M146 72q-3 30 1 80M156 70q3 34 -1 84" fill="none" stroke="#b98257" stroke-width="2.400" stroke-linecap="round" opacity=".8"/>
        ${tvSh('<path d="M0 160q150-12 300 0v40H0z"/>', '#5a4668', 2)}
        ${tvSh('<ellipse cx="150" cy="166" rx="56" ry="8"/>', '#8a5a3c', 1)}<path d="M112 166q10-4 20 0M164 167q10-4 20 0" fill="none" stroke="#b98257" stroke-width="2" stroke-linecap="round"/>
        ${egm5Sparks([[60, 110, 3.400], [244, 100, 3], [120, 50, 2.400], [190, 40, 3], [280, 130, 2.400]])}`},
    ],
    lines: {
      sloth: ['礦坑裡的石頭亮亮的，好像糖果。欸，真的是糖果。', '坐礦車慢慢往下，風吹得好舒服。'],
      egg: ['糖果水晶有硬殼，要敲好幾下，好累。', '我坐在礦車裡，你們來推。'],
      dog: ['汪！地下室真的可以通到這裡！我先聞到糖果了！', '我拿十字鎬敲了一下，掉下來一顆粉紅色的糖果！'],
      moodeng: ['礦車一路往下衝，我在裡面一直跳。', '我跳起來摸到洞頂的水晶，涼涼的。'],
      nyanko: ['寶石洞的糖果本大爺試吃過了。甜度剛好。', '提燈拿好。本大爺走在中間，最安全。'],
      dino: ['我躲在水晶後面，水晶把我照成粉紅色了。', '最深的地方有巧克力流出來，好香。'],
      snoopy: ['一座長滿糖果的礦坑。我要寫一個找寶藏的故事。', '我舉著提燈走在最前面，假裝自己是探險家。'],
      piggy: ['礦車裡裝了十一顆糖果水晶，我數了兩次。', '鐵軌一共轉了四個彎，第三個彎最陡。'],
      platy: ['礦坑裡有一條地下的小河，水冰冰的。我想下去游，可是提燈照過去，好深。', '我敲下一顆糖果水晶，對著提燈看，裡面有一點一點的光。'],
    },
    duo: [
      ['egg', 'moodeng', '糖果水晶有硬殼，要敲好幾下。', '我來跳上去踩，踩一下就破了。'],
      ['dog', 'snoopy', '我們坐礦車去最深的地方！', '好！提燈交給我拿。'],
      ['dino', 'sloth', '欸，那邊在流巧克力耶。', '跟著它走，說不定會走到下一站。'],
      ['dog', 'platy', '地下的河好冰！我腳伸進去就縮回來了！', '我泡了好久。皮蛋一直在旁邊幫我拿提燈。'],
    ]},
};

/* ---------- 放進旅行的資料表：tier 5 = 蛋蛋島（跟前四批一樣） ---------- */
Object.keys(EGM_B5_TRIP).forEach(p => {
  if (TV_PLACES[p]) { console.warn('[eggtrip5] 旅行地點已經有了，跳過', p); return; }
  const a = EGM_B5_TRIP[p], sv = EGM_B5_SV[p];
  TV_PLACES[p] = {name: a.name, short: a.short, country: a.country, city: a.city, stamp: a.stamp, tier: 5, egg: 1, fav: a.fav, sv: Object.keys(sv), dir: `坐船去${a.country}`};
  TV_CARDS[p] = a.cards; TV_LINES[p] = a.lines; TV_DUO[p] = a.duo;
  Object.keys(sv).forEach(k => {
    if (TV_SOUV[k]) { console.warn('[eggtrip5] 土產 id 已經有了，跳過', k); return; }
    const s = sv[k];
    TV_SOUV[k] = {name: s.name, unit: s.unit || '一個', from: p, vb: s.vb, w: s.w, svg: s.svg};
    FURN[tvSouvId(k)] = {room: 'tv', name: s.name, gift: 1, souv: 1, vb: s.vb, w: s.w, svg: s.svg};
  });
});
// 土產回憶：每件兩句，同一間醒著的娃娃說（先挑去過那裡的），所以不寫成某一隻的口氣
const EGM_B5_MEMO = {
  egmmedal: ['終極冒險站的登頂獎牌。背面刻著最後一座山。', '那天爬到山頂，大家一起把旗子插上去。'],
  egmconfetti: ['山頂煙火掉下來的紙片，裝了一小瓶回來。', '那天紙片一直飄，飄進了下面的玩具工廠。'],
  egmrobot: ['玩具工廠站的小機器人。按一下頭頂，眼睛會亮。', '那天輸送帶上有好多隻，我們挑了最會敬禮的這一隻。'],
  egmcar: ['玩具工廠站的小汽車。往後拉一下，會自己跑。', '那天大家幫工廠裝箱，裝到最後一台才回家。'],
  egmwatch: ['鐘錶店站的小懷錶。打開蓋子，滴答滴答。', '那天店裡九個鐘的時間都不一樣，只有這只是準的。'],
  egmalarm: ['鐘錶店站的迷你鬧鐘。響起來很小聲。', '那天鬧鐘一響，布穀鳥也跟著跑出來叫。'],
  egmgem: ['糖果礦坑挖到的糖果寶石。舔一下是草莓口味。', '那天礦車裡裝滿了，這一顆是最亮的。'],
  egmlantern: ['糖果礦坑站的小提燈。晚上點起來，房間就暖暖的。', '那天大家拿著它，一路走到有巧克力流出來的地方。'],
};
window.TV_EGG = window.TV_EGG || {};
Object.keys(EGM_B5_SV).forEach(p => { window.TV_EGG[p] = window.TV_EGG[p] || {}; window.TV_EGG[p].memo = Object.assign({}, window.TV_EGG[p].memo, ...Object.keys(EGM_B5_SV[p]).filter(k => EGM_B5_MEMO[k]).map(k => ({[k]: EGM_B5_MEMO[k]}))); });
// 蛋蛋島的地方照站重排（第 1～21 站、再接 B 的第 27～40 站）：做法跟 js/eggtrip4.js 最後一段一樣
{
  const no = x => parseInt(String(TV_PLACES[x].city).replace(/\D/g, ''), 10) || 0;
  const eg = Object.keys(TV_PLACES).filter(x => TV_PLACES[x].egg).sort((a, b) => no(a) - no(b));
  eg.forEach(x => { const v = TV_PLACES[x]; delete TV_PLACES[x]; TV_PLACES[x] = v; });
}
