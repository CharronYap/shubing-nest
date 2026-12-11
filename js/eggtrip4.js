/* 坐船去薯餅蛋蛋島：第四批四個地方（2026-12-04，中間章節的第五到第八章，第 76～95 關）
   照 js/eggtrip3.js（第三批）的做法：每個地方 3 張明信片、2 件土產、每隻 2 句、兩隻一起的對話。tier 5、egg: 1，背包裡放船票才會去。
   - 四個地方照蛋蛋島地圖的站：音樂會、海底、宇宙、城市（BONK520/shubing js/mapart.js、js/story.js、js/levels.js，只讀）。
     站號照前三批算（關卡 / 5 - 2）：音樂會第 14 站、海底第 15 站、宇宙第 16 站、城市第 17 站。
   - 小窩已經有海邊系列、太空系列，B 也有水母燈、月亮島，所以地點名字加「站」，明信片只畫蛋蛋島那一站才有的東西，
     不畫燈塔、水母、望遠鏡、月亮椅、有環的星球、火箭：
     音樂會站：林間空地的舞台（森林那邊掛起的燈泡）、喇叭和聚光燈、到處飄的音符，舞台一路搭到海邊（往下一站）。
     海底站：從海面照下來的光、海草和珊瑚、章魚和鯨魚（盤面）、打開的寶箱（第 85 關的盤面），泡泡往上飄（往下一站）。
     宇宙站：泡泡變成星星、幽浮和外星人、彗星（盤面）、銀河漩渦（第 90 關的盤面），下面看得到城市的影子（往下一站）。
     城市站：夜空下的公寓和路燈、公車、雨傘、咖啡店（盤面）、天亮時的城市高塔（第 95 關的盤面），後面是最後一座山。
   - id 用 egm 開頭、不用底線。土產回憶每件兩句，寫在 EGM_B4_MEMO。
   - 畫法一樣是色紙剪的色塊、下面墊一塊往下錯開的影子（tvSh）。tvSh 只換第一個 />，所以它包的圖形只放一個元素、
     不放 transform；要轉或縮放就在外面包一層 <g transform>。這個檔排在 'eggtrip3' 後面、'main' 前面，最後一樣把蛋蛋島的地方照站重排。 */

/* ---------- 明信片的小工具 ---------- */
// 音符：符頭的中心 (x, y)
const egmNoteP = (x, y, k = 1, c = '#a46bd6') => tvSh(`<ellipse cx="${x}" cy="${y}" rx="${5.6 * k}" ry="${4.2 * k}"/>`, c, 1)
  + `<rect x="${x + 3.8 * k}" y="${y - 22 * k}" width="${2.4 * k}" height="${22 * k}" fill="${c}"/><path d="M${x + 6.2 * k} ${y - 22 * k}q${7 * k} ${3 * k} ${6 * k} ${11 * k}q${-1 * k} ${-5 * k} ${-6 * k} ${-6 * k}z" fill="${c}"/>`;
// 喇叭（地圖 speaker）：底的中心 (x, y)
const egmSpeakerP = (x, y, k = 1) => tvSh(`<rect x="${x - 12 * k}" y="${y - 34 * k}" width="${24 * k}" height="${34 * k}" rx="${4 * k}"/>`, '#5a4a6e', 1.2)
  + `<circle cx="${x}" cy="${y - 11 * k}" r="${7 * k}" fill="#2f2640"/><circle cx="${x}" cy="${y - 11 * k}" r="${3 * k}" fill="#8f7fb0"/><circle cx="${x}" cy="${y - 26 * k}" r="${4 * k}" fill="#2f2640"/>`;
// 聚光燈（地圖 spot）：燈在 (x, y)，光打到地面 gy、往右偏 dx
const egmSpotP = (x, y, gy, dx = 0) => `<path d="M${x - 4} ${y}H${x + 4}L${x + dx + 26} ${gy}H${x + dx - 26}z" fill="#fff6b0" opacity=".38"/><rect x="${x - 7}" y="${y - 8}" width="14" height="9" rx="3" fill="#5a4a6e"/>`;
// 小吉他（第 77 關的盤面）：琴身底 (x, y)
const egmGuitarP = (x, y, k = 1, c = '#ff9e5a') => `<rect x="${x - 1.6 * k}" y="${y - 40 * k}" width="${3.2 * k}" height="${30 * k}" fill="#9a6431"/><rect x="${x - 3 * k}" y="${y - 46 * k}" width="${6 * k}" height="${8 * k}" rx="${1.5 * k}" fill="#7a4a32"/>`
  + tvSh(`<circle cx="${x}" cy="${y - 9 * k}" r="${9 * k}"/>`, c, 1) + tvSh(`<circle cx="${x}" cy="${y - 20 * k}" r="${6.6 * k}"/>`, c, .8)
  + `<circle cx="${x}" cy="${y - 13 * k}" r="${3 * k}" fill="#5a3a28"/><rect x="${x - 5 * k}" y="${y - 6 * k}" width="${10 * k}" height="${2.4 * k}" rx="${k}" fill="#5a3a28"/>`
  + `<path d="M${x - .8 * k} ${y - 40 * k}V${y - 6 * k}M${x + .8 * k} ${y - 40 * k}V${y - 6 * k}" stroke="#fff" stroke-width="${.5 * k}" opacity=".8"/>`;
// 小鼓（第 78 關的盤面）：底的中心 (x, y)
const egmDrumP = (x, y, k = 1, c = '#ff6b8a') => tvSh(`<rect x="${x - 14 * k}" y="${y - 18 * k}" width="${28 * k}" height="${18 * k}" rx="${2 * k}"/>`, c, 1.2)
  + `<path d="M${x - 13 * k} ${y - 15 * k}L${x - 6.5 * k} ${y - 3 * k}L${x} ${y - 15 * k}L${x + 6.5 * k} ${y - 3 * k}L${x + 13 * k} ${y - 15 * k}" fill="none" stroke="#ffd45c" stroke-width="${1.6 * k}" stroke-linejoin="round"/>`
  + `<rect x="${x - 15 * k}" y="${y - 3 * k}" width="${30 * k}" height="${3 * k}" rx="${1.5 * k}" fill="#fff4e6"/><ellipse cx="${x}" cy="${y - 18 * k}" rx="${15 * k}" ry="${4 * k}" fill="#fff4e6"/><ellipse cx="${x}" cy="${y - 18.5 * k}" rx="${12 * k}" ry="${2.6 * k}" fill="#fffaf2"/>`;
// 鋼琴的琴鍵（第 79 關的盤面）：左上角 (x, y)、n 個白鍵
const egmKeysP = (x, y, n, k = 1) => tvSh(`<rect x="${x}" y="${y}" width="${n * 10 * k}" height="${20 * k}" rx="${2 * k}"/>`, '#fffaf2', 1.2)
  + Array.from({length: n - 1}, (_, i) => `<rect x="${x + (i + 1) * 10 * k - .5}" y="${y}" width="1" height="${20 * k}" fill="#d8ccb8"/>`).join('')
  + Array.from({length: n - 1}, (_, i) => [0, 1, 3, 4, 5].includes(i % 7) ? `<rect x="${x + (i + 1) * 10 * k - 3 * k}" y="${y}" width="${6 * k}" height="${12 * k}" rx="${k}" fill="#3a2f4a"/>` : '').join('');
// 海草、珊瑚（地圖 seaweed、coral）：底 (x, y)
const egm4WeedP = (x, y, h, c = '#4fbf8f', w = 5) => `<path d="M${x} ${y}q-8 ${-h * .25} 0 ${-h * .5}t0 ${-h * .5}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
const egm4CoralP = (x, y, k = 1, c = '#ff8fa3') => `<path d="M${x} ${y}v${-22 * k}M${x} ${y - 12 * k}l${-10 * k} ${-12 * k}v${-8 * k}M${x} ${y - 18 * k}l${9 * k} ${-10 * k}v${-8 * k}" fill="none" stroke="${c}" stroke-width="${5 * k}" stroke-linecap="round" stroke-linejoin="round"/>`;
// 小魚（地圖 fish）：身體的中心 (x, y)，d = 1 頭朝左、-1 頭朝右
const egm4FishP = (x, y, c, k = 1, d = 1) => tvSh(`<path d="M${x + 9 * d * k} ${y}l${10 * d * k} ${-7 * k}v${14 * k}z"/>`, c, 1) + tvSh(`<ellipse cx="${x}" cy="${y}" rx="${12 * k}" ry="${8 * k}"/>`, c, 1)
  + `<circle cx="${x - 6 * d * k}" cy="${y - 2 * k}" r="${1.6 * k}" fill="#2b2b44"/>`;
// 泡泡（地圖 bubble）
const egmBubbles = pts => pts.map(([x, y, r = 4]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" fill-opacity=".2" stroke="#fff" stroke-width="1.4" opacity=".85"/><circle cx="${x - r * .35}" cy="${y - r * .35}" r="${r * .25}" fill="#fff"/>`).join('');
// 海面照下來的光（地圖 rays）
const egmRays = xs => xs.map(x => `<path d="M${x} 0h26l${x > 150 ? 30 : -10} 200h-46z" fill="#fff" opacity=".1"/>`).join('');
// 章魚（第 81 關的盤面）：腳底的中心 (x, y)
const egmOctoP = (x, y, k = 1, c = '#ff8fb8') => `<g transform="translate(${x} ${y}) scale(${k})">`
  + [-15, -5, 5, 15].map((u, i) => `<path d="M${u * .8} -18q-2 10 ${i < 2 ? -7 : 7} 16" fill="none" stroke="${c}" stroke-width="6" stroke-linecap="round"/>`).join('')
  + tvSh('<ellipse cx="0" cy="-30" rx="17" ry="16"/>', c, 1.4)
  + '<circle cx="-6" cy="-29" r="3.2" fill="#fff"/><circle cx="6" cy="-29" r="3.2" fill="#fff"/><circle cx="-6" cy="-28.5" r="1.7" fill="#3a2a20"/><circle cx="6" cy="-28.5" r="1.7" fill="#3a2a20"/>'
  + '<ellipse cx="0" cy="-22" rx="3" ry="2" fill="#e0609d"/><ellipse cx="-7" cy="-39" rx="4" ry="2.6" fill="#fff" opacity=".45"/></g>';
// 鯨魚（第 84 關的盤面）：肚子底下的中心 (x, y)，頭朝左
const egmWhaleP = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})">`
  + tvSh('<path d="M-60 -10c0-20 22-32 50-32c26 0 40 12 50 24l20-14c4 10 2 20-4 26c8 4 10 12 8 18c-10-2-20-4-26-10c-12 8-30 12-50 12c-30 0-48-8-48-24z"/>', '#7fa8d8', 2)
  + '<path d="M-58 -4c10 10 30 14 50 14c16 0 28-3 38-8c-20 2-60 2-88-6z" fill="#dbe9f6"/><circle cx="-40" cy="-18" r="2.6" fill="#2b2b44"/>'
  + '<path d="M-26 -42q-6-12-14-14M-26 -42q4-12 12-14M-26 -42v-14" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".85"/></g>';
// 貝殼（第 82 關的盤面）：底的中心 (x, y)
const egmShellP = (x, y, k = 1) => tvSh(`<path d="M${x - 13 * k} ${y}a${13 * k} ${14 * k} 0 0 1 ${26 * k} 0z"/>`, '#ffc6d8', 1)
  + `<path d="M${x} ${y}V${y - 13 * k}M${x - 7 * k} ${y}L${x - 5 * k} ${y - 11 * k}M${x + 7 * k} ${y}L${x + 5 * k} ${y - 11 * k}" stroke="#f290b2" stroke-width="${1.6 * k}"/>`;
// 打開的寶箱（第 85 關的盤面）：底的中心 (x, y)，裡面有一顆蛋
const egmChestP = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})">`
  + '<ellipse cx="0" cy="-34" rx="44" ry="28" fill="#fff4c8" opacity=".4"/>'
  + tvSh('<path d="M-30 -30l4-22a26 12 0 0 1 52 0l4 22z"/>', '#8a5a34', 1.4) + '<path d="M-27 -46a27 12 0 0 1 54 0" fill="none" stroke="#ffd45c" stroke-width="4"/>'
  + egmEggP(8, -40, .9)
  + [[-20, -31], [-10, -34], [-1, -32], [16, -33], [-15, -27], [11, -28], [22, -29], [3, -27]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="5.4" fill="#ffd45c"/><circle cx="${a - 1.4}" cy="${b - 1.4}" r="1.6" fill="#fff6c4"/>`).join('')
  + tvSh('<rect x="-32" y="-30" width="64" height="30" rx="3"/>', '#a8693c', 1.6)
  + '<rect x="-32" y="-30" width="64" height="5" fill="#ffd45c"/><rect x="-24" y="-25" width="5" height="25" fill="#ffd45c"/><rect x="19" y="-25" width="5" height="25" fill="#ffd45c"/>'
  + '<rect x="-6" y="-22" width="12" height="12" rx="2" fill="#ffd45c"/><rect x="-1.5" y="-18" width="3" height="5" fill="#7a4a32"/></g>';
// 星球（沒有環）、星星、彎月
const egmPlanetP = (x, y, r, c) => tvSh(`<circle cx="${x}" cy="${y}" r="${r}"/>`, c, 1.4)
  + `<path d="M${x - r * .7} ${y - r * .2}q${r * .5} ${-r * .4} ${r * 1.1} ${-r * .1}" fill="none" stroke="#fff" stroke-width="${Math.max(1.4, r * .18).toFixed(1)}" stroke-linecap="round" opacity=".35"/><circle cx="${x + r * .3}" cy="${y + r * .35}" r="${r * .18}" fill="#1b2140" opacity=".12"/>`;
const egmStarP = (x, y, R, c = '#ffe27a') => `<path d="${egmEarlyStar(x, y, R)}" fill="${c}"/>`;
const egmMoonP = (x, y, r) => tvSh(`<path d="M${x + r * .3} ${y - r}A${r} ${r} 0 1 0 ${x + r * .3} ${y + r}A${r * 1.22} ${r * 1.22} 0 0 1 ${x + r * .3} ${y - r}z"/>`, '#fff1b0', 1);
// 幽浮（第 86 關的盤面）：盤子的中心 (x, y)，beam 是光往下照多長
const egmUfoP = (x, y, k = 1, beam = 0) => `<g transform="translate(${x} ${y}) scale(${k})">`
  + (beam ? `<path d="M-14 4h28l${beam * .4} ${beam}h${-28 - beam * .8}z" fill="#fff6b0" opacity=".35"/>` : '')
  + tvSh('<path d="M-15 -4a15 14 0 0 1 30 0z"/>', '#bfe8f7', 1)
  + '<ellipse cx="0" cy="-9" rx="5.6" ry="5" fill="#8fdc8a"/><circle cx="-2" cy="-9.6" r="1.4" fill="#2b2b44"/><circle cx="2" cy="-9.6" r="1.4" fill="#2b2b44"/><path d="M-9 -12a10 9 0 0 1 6-5" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".7"/>'
  + tvSh('<ellipse cx="0" cy="0" rx="32" ry="9"/>', '#b8b0d8', 1.6)
  + '<ellipse cx="0" cy="-2.6" rx="22" ry="3.6" fill="#d6d0ec"/>' + [-21, -10.5, 0, 10.5, 21].map(u => `<circle cx="${u}" cy="3" r="2.2" fill="#ffe27a"/>`).join('') + '</g>';
// 外星人（第 88 關的盤面）：腳底的中心 (x, y)，右手舉起來揮
const egmAlienP = (x, y, k = 1, c = '#8fdc8a') => `<g transform="translate(${x} ${y}) scale(${k})">`
  + `<rect x="-8" y="-13" width="5" height="13" rx="2.4" fill="${c}"/><rect x="3" y="-13" width="5" height="13" rx="2.4" fill="${c}"/>`
  + `<path d="M8 -24l9-10" fill="none" stroke="${c}" stroke-width="4.6" stroke-linecap="round"/><path d="M-8 -24l-6 8" fill="none" stroke="${c}" stroke-width="4.6" stroke-linecap="round"/>`
  + tvSh('<rect x="-10" y="-31" width="20" height="21" rx="8"/>', c, 1.2)
  + `<path d="M-5 -49l-4-9M5 -49l4-9" stroke="${c}" stroke-width="2.2" stroke-linecap="round"/><circle cx="-9" cy="-59" r="2.8" fill="#ffd45c"/><circle cx="9" cy="-59" r="2.8" fill="#ffd45c"/>`
  + tvSh('<ellipse cx="0" cy="-40" rx="13" ry="11"/>', c, 1.2)
  + '<ellipse cx="-5" cy="-41" rx="3.6" ry="4.6" fill="#2b2b44"/><ellipse cx="5" cy="-41" rx="3.6" ry="4.6" fill="#2b2b44"/><circle cx="-6" cy="-43" r="1.3" fill="#fff"/><circle cx="4" cy="-43" r="1.3" fill="#fff"/>'
  + '<path d="M-3 -34q3 2.4 6 0" fill="none" stroke="#3f8a4a" stroke-width="1.4" stroke-linecap="round"/></g>';
// 彗星（第 87 關的盤面）：頭的中心 (x, y)，尾巴往右上
const egmCometP = (x, y, k = 1, c = '#8fe0ff') => `<path d="M${x - 2 * k} ${y - 6 * k}L${x + 50 * k} ${y - 30 * k}L${x + 8 * k} ${y + 5 * k}z" fill="${c}" opacity=".45"/><path d="M${x} ${y - 3 * k}L${x + 32 * k} ${y - 17 * k}L${x + 5 * k} ${y + 2 * k}z" fill="#fff" opacity=".55"/>`
  + tvSh(`<circle cx="${x}" cy="${y}" r="${7 * k}"/>`, '#fff6c4', 1);
// 銀河漩渦（第 90 關的盤面）：中心 (x, y)
const egmGalaxyP = (x, y, r) => `<g transform="translate(${x} ${y})"><g transform="rotate(-16) scale(1 .5)">`
  + `<circle r="${r}" fill="#b99bff" opacity=".2"/>`
  + [0, 120, 240].map(a => `<path d="M0 0c${r * .3} ${-r * .55} ${r * .95} ${-r * .45} ${r} 0" fill="none" stroke="#e6d9fb" stroke-width="${(r * .14).toFixed(1)}" stroke-linecap="round" opacity=".75" transform="rotate(${a})"/>`).join('')
  + `</g><circle r="${r * .34}" fill="#fff6c4" opacity=".3"/><circle r="${r * .16}" fill="#fff6c4"/></g>`;
// 公寓、大樓（地圖 building）：左下角 (x, y)、寬 w、高 h，s 換一種窗戶亮法
const egmBuildingP = (x, y, w, h, c, s = 0) => {
  let win = '';
  for (let r = 0, yy = y - h + 8; yy < y - 14; r++, yy += 12)
    for (let i = 0, cx = x + 5; cx + 6 < x + w - 3; i++, cx += 11)
      win += `<rect x="${cx}" y="${yy}" width="6" height="6" rx="1" fill="${(r * 3 + i * 5 + s) % 4 ? '#ffe28a' : '#4a3f7a'}"${(r * 3 + i * 5 + s) % 4 ? '' : ' opacity=".5"'}/>`;
  return tvSh(`<rect x="${x}" y="${y - h}" width="${w}" height="${h}" rx="2"/>`, c, 1.6) + win;
};
// 路燈（地圖 lamp）：底 (x, y)
const egmLampP = (x, y, k = 1) => `<rect x="${x - 1.5 * k}" y="${y - 44 * k}" width="${3 * k}" height="${44 * k}" fill="#5a4a6e"/><circle cx="${x}" cy="${y - 46 * k}" r="${14 * k}" fill="#ffe28a" opacity=".25"/>`
  + `<circle cx="${x}" cy="${y - 46 * k}" r="${5 * k}" fill="#ffe28a"/><rect x="${x - 4 * k}" y="${y - 2 * k}" width="${8 * k}" height="${2 * k}" fill="#5a4a6e"/>`;
// 公車（第 92 關的盤面）：左下角 (x, y)，車頭朝右
const egmBusP = (x, y, k = 1, c = '#ffd45c') => `<g transform="translate(${x} ${y}) scale(${k})">` + tvSh('<rect x="0" y="-42" width="90" height="35" rx="7"/>', c, 1.6)
  + [6, 24, 42, 60].map(u => `<rect x="${u}" y="-36" width="14" height="12" rx="2" fill="#e2f6ff"/>`).join('') + '<rect x="78" y="-36" width="8" height="24" rx="2" fill="#e2f6ff"/>'
  + '<rect x="0" y="-19" width="76" height="4" fill="#ff8fb8"/><circle cx="86" cy="-13" r="2" fill="#fff6c4"/>'
  + [18, 68].map(u => `<circle cx="${u}" cy="-6" r="7" fill="#5a4a6e"/><circle cx="${u}" cy="-6" r="2.6" fill="#d6d0ec"/>`).join('') + '</g>';
// 雨傘（第 93 關的盤面）：柄的底 (x, y)
const egmUmbrellaP = (x, y, k = 1, c = '#ff8fb8') => `<path d="M${x} ${y}V${y - 28 * k}" stroke="#5a4a6e" stroke-width="${2 * k}"/><path d="M${x} ${y}q0 ${4 * k} ${-4 * k} ${4 * k}" fill="none" stroke="#5a4a6e" stroke-width="${2 * k}" stroke-linecap="round"/>`
  + tvSh(`<path d="M${x - 18 * k} ${y - 26 * k}a${18 * k} ${16 * k} 0 0 1 ${36 * k} 0q${-6 * k} ${-4 * k} ${-12 * k} 0q${-6 * k} ${-4 * k} ${-12 * k} 0q${-6 * k} ${-4 * k} ${-12 * k} 0z"/>`, c, 1);
// 咖啡杯（第 94 關的盤面）：杯底的中心 (x, y)
const egmCoffeeP = (x, y, k = 1, c = '#fff4e6') => `<path d="M${x + 7 * k} ${y - 11 * k}a${4 * k} ${4 * k} 0 0 1 0 ${7 * k}" fill="none" stroke="${c}" stroke-width="${2.4 * k}"/>`
  + tvSh(`<path d="M${x - 9 * k} ${y - 14 * k}h${18 * k}l${-2 * k} ${14 * k}h${-14 * k}z"/>`, c, 1)
  + `<path d="M${x - 3 * k} ${y - 17 * k}q${-2 * k} ${-4 * k} 0 ${-8 * k}M${x + 3 * k} ${y - 17 * k}q${-2 * k} ${-4 * k} 0 ${-8 * k}" fill="none" stroke="#fff" stroke-width="${1.4 * k}" stroke-linecap="round" opacity=".7"/>`;
// 城市高塔（第 95 關的盤面）：底的中心 (x, y)
const egmCityTowerP = (x, y, k = 1, c = '#8a6aa6') => `<rect x="${x - 1.5 * k}" y="${y - 150 * k}" width="${3 * k}" height="${24 * k}" fill="#c49ab0"/><circle cx="${x}" cy="${y - 152 * k}" r="${3 * k}" fill="#ff6b8a"/>`
  + tvSh(`<path d="M${x - 16 * k} ${y}L${x - 6 * k} ${y - 112 * k}H${x + 6 * k}L${x + 16 * k} ${y}z"/>`, c, 2)
  + tvSh(`<path d="M${x - 8 * k} ${y - 116 * k}L${x} ${y - 130 * k}L${x + 8 * k} ${y - 116 * k}z"/>`, c, 1)
  + tvSh(`<ellipse cx="${x}" cy="${y - 112 * k}" rx="${17 * k}" ry="${7 * k}"/>`, '#b99bff', 1.2)
  + [-10, -3.4, 3.4].map(u => `<rect x="${x + u * k}" y="${y - 114 * k}" width="${5 * k}" height="${3 * k}" rx="${k}" fill="#ffe28a"/>`).join('')
  + [30, 52, 74].map(v => `<rect x="${x - 3 * k}" y="${y - v * k}" width="${6 * k}" height="${6 * k}" rx="${k}" fill="#ffe28a"/>`).join('')
  + `<path d="M${x - 15 * k} ${y - 10 * k}H${x + 15 * k}" stroke="#b99bff" stroke-width="${3 * k}"/>`;

/* ---------- 土產（每一間都能擺） ---------- */
const EGM_B4_SV = {
  egmmusic: {
    egmdrum: {name: '玩具小鼓', unit: '一個', vb: [40, 34], w: 8, svg: () => '<ellipse cx="20" cy="32" rx="15" ry="2.200" fill="#1b2140" opacity=".14"/>' + egmDrumP(20, 31, 1)
      + '<rect x="4" y="3" width="2.400" height="17" rx="1.200" fill="#c98f56" transform="rotate(-28 5 11)"/><rect x="33" y="3" width="2.400" height="17" rx="1.200" fill="#c98f56" transform="rotate(28 34 11)"/>'
      + '<circle cx="9" cy="4" r="2.200" fill="#fff4e6"/><circle cx="30.500" cy="4" r="2.200" fill="#fff4e6"/>'},
    egmguitar: {name: '小吉他吊飾', unit: '一個', vb: [28, 52], w: 6, svg: () => '<circle cx="14" cy="5" r="3.600" fill="none" stroke="#c9b8a8" stroke-width="1.600"/><rect x="13.200" y="8.400" width="1.600" height="3" fill="#c9b8a8"/>'
      + egmGuitarP(14, 50, .9) + egmNoteP(20.500, 34, .45, '#a46bd6')},
  },
  egmsea: {
    egmocto: {name: '章魚小玩偶', unit: '一隻', vb: [44, 46], w: 8, svg: () => '<ellipse cx="22" cy="44" rx="14" ry="2.200" fill="#1b2140" opacity=".14"/>' + egmOctoP(22, 44, .9)},
    egmcoin: {name: '海底金幣', unit: '一枚', vb: [34, 34], w: 7, svg: () => tvSh('<circle cx="17" cy="17" r="14"/>', '#f6bd4f', 1.200)
      + '<circle cx="17" cy="17" r="11" fill="#ffd45c"/>' + egmStarP(17, 17.500, 6.400, '#fff1b0') + '<path d="M8 11a10 10 0 0 1 6-4.600" fill="none" stroke="#fff6c4" stroke-width="1.800" stroke-linecap="round"/>'},
  },
  egmspace: {
    egmalien: {name: '外星人布偶', unit: '一隻', vb: [36, 46], w: 8, svg: () => '<ellipse cx="18" cy="44" rx="10" ry="2" fill="#1b2140" opacity=".14"/>' + egmAlienP(17, 44.500, .7)},
    egmcomet: {name: '彗星彈珠', unit: '一顆', vb: [34, 34], w: 6, svg: () => '<ellipse cx="17" cy="31.500" rx="10" ry="2" fill="#1b2140" opacity=".14"/>' + tvSh('<circle cx="17" cy="17" r="13"/>', '#d6ebff', 1)
      + egmCometP(11, 22, .3, '#7fb8ff') + egmStarP(23, 11, 2.400, '#fff') + '<path d="M8 10a11 11 0 0 1 7-5" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".85"/>'},
  },
  egmcity: {
    egmbus: {name: '公車小模型', unit: '一台', vb: [50, 28], w: 10, svg: () => '<ellipse cx="25" cy="26" rx="21" ry="1.800" fill="#1b2140" opacity=".14"/>' + egmBusP(3, 27, .48)},
    egmglobe: {name: '高塔雪花球', unit: '一顆', vb: [36, 44], w: 8, svg: () => tvSh('<circle cx="18" cy="18" r="15"/>', '#e2f6ff', 1)
      + egmCityTowerP(18, 30, .17) + [[10, 12], [24, 9], [27, 20], [9, 23], [15, 7], [21, 26]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.200" fill="#fff"/>`).join('')
      + '<path d="M8 11a12 12 0 0 1 7-6" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".85"/>'
      + tvSh('<path d="M7 31h22l3 11H4z"/>', '#b99bff', 1) + '<rect x="9" y="35" width="18" height="2" fill="#ffd45c"/>'},
  },
};

/* ---------- 四個地方 ---------- */
// at：娃娃貼在哪裡 [x%, y%（腳底）, 寬%]
const EGM_B4_TRIP = {
  egmmusic: {name: '音樂會站', short: '音樂會站', country: '蛋蛋島', city: '第 14 站', fav: ['dog', 'sloth'],
    stamp: '<ellipse cx="8" cy="18" rx="4" ry="3" fill="currentColor"/><path d="M11 18V4l9-2v13" fill="none" stroke="currentColor" stroke-width="1.600" stroke-linejoin="round"/><ellipse cx="17" cy="15.500" rx="3.400" ry="2.600" fill="currentColor"/>',
    cards: [
      {name: '林間空地的舞台', at: [50, 95, 22], svg: () => `<rect width="300" height="200" fill="#bfe0ae"/><rect width="300" height="120" fill="#e6d9fb"/>${tvStars(5)}
        ${tvTree(16, 132, 1.300, '#3f9b6c', '#5fb37a')}${tvTree(284, 132, 1.300, '#3f9b6c', '#5fb37a')}${tvTree(52, 124, .8, '#4f8a68', '#6fb88a')}${tvTree(250, 124, .8, '#4f8a68', '#6fb88a')}
        ${tvSh('<path d="M0 126c100-8 200-8 300 0v74H0z"/>', '#bfe0ae', 2)}
        ${tvLights(22, 12, ['#fff3b0', '#ffd3e3', '#d6ebff'])}
        ${tvSh('<path d="M76 150V96a74 30 0 0 1 148 0v54z"/>', '#b99bff', 1.600)}<path d="M88 150V100a62 24 0 0 1 124 0v50z" fill="#d6c8f5"/>
        ${tvSh('<rect x="64" y="148" width="172" height="12" rx="3"/>', '#c98f56', 1.600)}<rect x="68" y="160" width="164" height="10" fill="#9a6431"/>
        ${egmSpeakerP(84, 148, .9)}${egmSpeakerP(216, 148, .9)}
        ${egmNoteP(40, 76, 1, '#a46bd6')}${egmNoteP(118, 58, .8, '#ff6fa8')}${egmNoteP(196, 66, .9, '#5f9cf0')}${egmNoteP(264, 84, 1, '#ff6fa8')}`},
      {name: '跟著音樂跳舞', at: [30, 95, 22], svg: () => `<rect width="300" height="200" fill="#d6c8f5"/><rect width="300" height="140" fill="#5f5a8f"/>${tvStars(9)}
        ${egmSpotP(60, 14, 168, 30)}${egmSpotP(240, 14, 168, -60)}
        ${tvSh('<rect y="138" width="300" height="62"/>', '#c98f56', -1.400)}${[1, 2].map(i => `<rect y="${138 + i * 20}" width="300" height="2" fill="#9a6431"/>`).join('')}
        ${egmKeysP(150, 104, 12, .9)}${tvSh('<rect x="146" y="122" width="116" height="16" rx="2"/>', '#3a2f4a', 1)}<rect x="152" y="138" width="6" height="22" fill="#3a2f4a"/><rect x="250" y="138" width="6" height="22" fill="#3a2f4a"/>
        ${egmDrumP(222, 186, 1.300)}${egmGuitarP(276, 188, 1.200, '#ffb36b')}
        ${egmNoteP(110, 54, 1, '#ffd45c')}${egmNoteP(160, 36, .8, '#ff9fc6')}${egmNoteP(214, 64, .9, '#8fe0ff')}
        ${[[24, 60], [96, 26], [270, 50]].map(([x, y]) => egmStarP(x, y, 3.400, '#fff3b0')).join('')}`},
      {name: '搭在海邊的舞台', at: [70, 95, 22], svg: () => `<rect width="300" height="200" fill="#f6e6c8"/><rect width="300" height="112" fill="#ffe4ef"/>${tvCloud(26, 26, .6)}${tvCloud(200, 16, .5)}
        <rect y="78" width="300" height="34" fill="#8fd0ee"/><path d="M0 92q12-6 24 0t24 0t24 0t24 0t24 0t24 0t24 0t24 0t24 0t24 0t24 0t24 0t24 0" fill="none" stroke="#fff" stroke-width="2.400" opacity=".8"/>
        ${tvSh('<path d="M0 112c100-6 200-6 300 0v88H0z"/>', '#f6e6c8', 2)}
        ${tvSh('<path d="M16 150V112a52 22 0 0 1 104 0v38z"/>', '#b99bff', 1.400)}${tvSh('<rect x="8" y="148" width="120" height="10" rx="3"/>', '#c98f56', 1.400)}<rect x="12" y="158" width="112" height="8" fill="#9a6431"/>
        ${egmSpeakerP(26, 148, .7)}${egmSpeakerP(110, 148, .7)}${egmNoteP(66, 116, .8, '#ff6fa8')}
        ${egmShellP(150, 186, .8)}<path d="${egmEarlyStar(266, 186, 8)}" fill="#ffa36b"/>
        ${egmNoteP(160, 60, .9, '#a46bd6')}${egmNoteP(232, 50, .8, '#5f9cf0')}${egmNoteP(284, 70, .7, '#ff6fa8')}`},
    ],
    lines: {
      sloth: ['音樂慢下來的時候，我就跟著搖。快的時候我就坐著聽。', '我躺在舞台旁邊的草地上，聽完了一整首歌。'],
      egg: ['音樂好大聲，可是好聽。', '我坐在喇叭旁邊，你們去跳就好。'],
      dog: ['汪汪汪！我也上台唱了一首！大家都有拍手對不對！', '我跟著小鼓跑，咚咚咚，汪汪汪！'],
      moodeng: ['音樂一快，我就跳得更高。聚光燈一直追著我。', '我在舞台上跳，舞台也跟著咚咚響。'],
      nyanko: ['本大爺坐第一排。最好的位子當然是本大爺的。', '麥克風借本大爺。本大爺宣布中場休息，大家去吃點心。'],
      dino: ['我躲在喇叭後面跳舞，被聚光燈照到了。', '大家都在跳，我也跟著跳，尾巴甩來甩去。'],
      snoopy: ['一場在森林裡的音樂會。我負責寫歌詞。', '我坐在鋼琴前面，假裝自己是有名的鋼琴家。'],
      piggy: ['這首歌的副歌一共唱了三遍，我每一遍都有跟著數。', '舞台上有兩個喇叭、一面小鼓、一把吉他。我點過名了。'],
      platy: ['大家上台唱歌，我躲在後面拍手，拍到手都紅了。', '有一首歌好好聽。我記不住歌詞，只記得一點點調子，回家哼給你聽。'],
    },
    duo: [
      ['dog', 'moodeng', '我們上台表演吧！', '好！你唱歌，我負責跳。'],
      ['sloth', 'egg', '音樂好好聽喔。', '嗯。聽著聽著就想睡了。'],
      ['snoopy', 'dino', '舞台一路搭到海邊了。', '再往前，就要跳進海裡了。'],
      ['moodeng', 'platy', '鴨比，上台跟我一起跳！', '我上去了。……音樂停了，我才跳第一下。'],
    ]},
  egmsea: {name: '海底站', short: '海底站', country: '蛋蛋島', city: '第 15 站', fav: ['piggy', 'egg'],
    stamp: '<path d="M3 12q6-7 13-3l5-4v14l-5-4q-7 4-13-3z" fill="none" stroke="currentColor" stroke-width="1.600" stroke-linejoin="round"/><circle cx="8" cy="11" r="1.400" fill="currentColor"/><circle cx="20" cy="4" r="1.600" fill="none" stroke="currentColor" stroke-width="1.200"/>',
    cards: [
      {name: '跳進海裡', at: [50, 95, 22], svg: () => `<rect width="300" height="200" fill="#5a98d2"/><rect width="300" height="120" fill="#86cbe9"/><rect width="300" height="44" fill="#bfe8f7"/>
        <path d="M0 10q15-8 30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0" fill="none" stroke="#fff" stroke-width="3" opacity=".8"/>${egmRays([40, 130, 210])}
        ${tvSh('<path d="M0 166c60-12 110-4 150-4s100-10 150 2v36H0z"/>', '#e8d6b0', 2)}
        ${egm4WeedP(22, 190, 70)}${egm4WeedP(36, 192, 50, '#6fd3a2', 4)}${egm4WeedP(272, 188, 80)}${egm4WeedP(286, 190, 54, '#6fd3a2', 4)}
        ${egm4CoralP(70, 186, 1.200)}${egm4CoralP(236, 184, 1, '#ffb36b')}${egm4CoralP(250, 190, .7, '#c4a3ff')}
        ${egm4FishP(84, 70, '#ffb36b', 1, -1)}${egm4FishP(220, 54, '#ff8fb8', .9, 1)}${egm4FishP(250, 112, '#ffd45c', .8, 1)}
        ${egmBubbles([[150, 30, 6], [160, 54, 4], [142, 76, 5], [110, 110, 3], [196, 100, 4]])}`},
      {name: '章魚和鯨魚', at: [28, 95, 22], svg: () => `<rect width="300" height="200" fill="#4f88c4"/><rect width="300" height="130" fill="#6faedc"/>${egmRays([60, 200])}
        ${egmWhaleP(160, 78, 1.300)}
        ${tvSh('<path d="M0 168c80-10 200-10 300 0v32H0z"/>', '#e8d6b0', 2)}
        ${egmRockP(232, 172, 34, '#9fb4c8')}${egmOctoP(232, 140, .95)}
        ${egm4WeedP(290, 192, 66)}${egm4CoralP(184, 186, .9, '#ff8fa3')}${egmShellP(122, 190, .9)}<path d="${egmEarlyStar(272, 188, 7)}" fill="#ffa36b"/>
        ${egm4FishP(40, 60, '#ffd45c', .7, -1)}${egm4FishP(62, 82, '#ffb36b', .6, -1)}
        ${egmBubbles([[96, 34, 4], [104, 20, 3], [250, 98, 4], [262, 80, 3]])}`},
      {name: '海底的寶箱', at: [66, 95, 22], svg: () => `<rect width="300" height="200" fill="#3f78b8"/><rect width="300" height="130" fill="#5a98d2"/>
        ${[[30, 18], [70, 30], [140, 10], [230, 22], [280, 40]].map(([x, y]) => egmStarP(x, y, 3, '#fff6c4')).join('')}
        ${egmBubbles([[50, 52, 3], [100, 66, 4], [190, 48, 3], [260, 64, 4], [150, 86, 5]])}
        ${tvSh('<path d="M0 162c80-10 200-10 300 0v38H0z"/>', '#d8c8a4', 2)}
        ${egm4WeedP(18, 192, 76)}${egm4WeedP(122, 192, 58, '#6fd3a2', 4)}${egm4WeedP(288, 190, 70)}
        ${egmChestP(72, 186, 1.100)}${egm4CoralP(140, 188, .8, '#ffb36b')}${egmShellP(270, 194, .7)}
        ${egm4FishP(240, 104, '#ff8fb8', .7, 1)}`},
    ],
    lines: {
      sloth: ['在水裡游得慢慢的，跟我平常一樣。', '我抱著一片海草，跟著海水晃來晃去。'],
      egg: ['跳進來了。水涼涼的，還可以。', '泡泡一直冒上去。我就躺著看。'],
      dog: ['汪！我會游泳喔，狗爬式！游到鯨魚旁邊了！', '我找到寶箱了！裡面亮亮的，汪，是金幣！'],
      moodeng: ['在水裡跳起來，會慢慢的落下去，好好玩。', '我跳到鯨魚的背上，牠噴水把我噴得好高。'],
      nyanko: ['海裡的魚本大爺只看不吃。今天先放過牠們。', '寶箱裡沒有罐頭。本大爺很失望。'],
      dino: ['我躲在珊瑚後面，小魚一直游過來看我。', '寶箱裡有一顆蛋，跟金幣放在一起，亮亮的。'],
      snoopy: ['我在海底寫信，可是信紙一直漂走。', '鯨魚游過去的時候好安靜。這一段我要寫得慢一點。'],
      piggy: ['章魚有八隻腳，我數了兩次，都是八隻。', '寶箱裡的金幣我一枚一枚數，數到一半被泡泡打斷了。'],
      platy: ['這裡整個都是水！我游得好快，一回頭，大家都還在上面。', '我在海底撿到一顆小珍珠，含在嘴巴裡帶回來了。'],
    },
    duo: [
      ['dog', 'egg', '我們游去看鯨魚！', '你游。我抓著你的尾巴。'],
      ['piggy', 'nyanko', '章魚在跟我們揮手，八隻腳都在揮。', '本大爺也揮一下。一下就好。'],
      ['sloth', 'moodeng', '欸，泡泡一直往上飄。', '跟著它跳，說不定可以跳到星星那裡。'],
      ['platy', 'dino', '在海裡，換我帶路了。我一直回頭看龍龍。', '我游很慢。嘿嘿，可是你每次都會等我。'],
    ]},
  egmspace: {name: '宇宙站', short: '宇宙站', country: '蛋蛋島', city: '第 16 站', fav: ['snoopy', 'moodeng'],
    stamp: '<path d="M7 10a5 4.600 0 0 1 10 0z" fill="none" stroke="currentColor" stroke-width="1.600"/><ellipse cx="12" cy="12" rx="10" ry="3" fill="none" stroke="currentColor" stroke-width="1.600"/><path d="M8 16l-2 5M16 16l2 5" stroke="currentColor" stroke-width="1.400" stroke-linecap="round"/>',
    cards: [
      {name: '泡泡變成星星', at: [50, 95, 22], svg: () => `<rect width="300" height="200" fill="#5a98d2"/><rect width="300" height="130" fill="#40478f"/><rect width="300" height="70" fill="#2e2f6d"/>
        ${[[24, 20, 4], [70, 44, 3], [118, 16, 5], [176, 36, 4], [222, 14, 3], [270, 30, 5], [46, 78, 3], [250, 70, 3.400]].map(([x, y, R]) => egmStarP(x, y, R, '#ffe27a')).join('')}
        ${egmBubbles([[40, 120, 4], [92, 100, 3], [210, 108, 4], [262, 128, 5], [150, 92, 3], [120, 140, 5], [190, 150, 3]])}
        ${tvSh('<path d="M0 168q150-30 300 0v32H0z"/>', '#86cbe9', 2)}
        ${egmPlanetP(256, 88, 12, '#ffb36b')}${egmMoonP(40, 64, 12)}`},
      {name: '幽浮和外星人', at: [30, 95, 22], svg: () => `<rect width="300" height="200" fill="#9a8ac8"/><rect width="300" height="150" fill="#2e2f6d"/>${tvStars(14)}
        ${egmPlanetP(60, 50, 20, '#ff8fb8')}${egmStarP(130, 30, 4)}${egmStarP(30, 110, 3)}
        ${egmUfoP(214, 62, 1.200, 96)}
        ${tvSh('<path d="M0 158q80-18 160-6t140-4v52H0z"/>', '#b8a8e0', 2)}
        ${[[60, 176, 12, 4], [150, 186, 9, 3], [270, 178, 14, 4.400]].map(([x, y, rx, ry]) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#9a8ac8"/>`).join('')}
        ${egmAlienP(214, 180, .9)}${egmEggP(258, 178, .8)}`},
      {name: '轉啊轉的銀河', at: [62, 95, 22], svg: () => `<rect width="300" height="200" fill="#3a3a7a"/><rect width="300" height="160" fill="#2e2f6d"/>${tvStars(16)}
        ${egmGalaxyP(130, 70, 74)}
        ${egmCometP(232, 40, 1.100)}${egmPlanetP(40, 140, 14, '#8fc9ff')}${egmPlanetP(270, 110, 9, '#b99bff')}
        ${[[0, 26], [24, 40], [52, 18], [70, 34], [96, 24], [120, 44], [150, 22], [176, 36], [204, 16], [230, 32], [256, 20], [280, 38]].map(([x, h], i) => `<rect x="${x}" y="${200 - h}" width="${i % 3 ? 22 : 26}" height="${h}" fill="#26275a"/>`).join('')}
        ${[[8, 182], [32, 170], [60, 188], [78, 176], [128, 166], [182, 172], [212, 190], [238, 176], [288, 170]].map(([x, y]) => `<rect x="${x}" y="${y}" width="4" height="4" fill="#ffe28a" opacity=".8"/>`).join('')}`},
    ],
    lines: {
      sloth: ['在宇宙裡飄著，不用走路，真好。', '我抱著一顆小星星，在它旁邊睡著了。'],
      egg: ['到宇宙了。在星星上躺一下。', '幽浮好亮，我不想動，在這裡看就好。'],
      dog: ['汪！外星人跟我握手了！牠的手軟軟的！', '我追著彗星跑！牠的尾巴好長，我追不到！'],
      moodeng: ['在宇宙裡跳起來就不會掉下去了。我一直往上。', '我從這顆星球跳到那顆星球，一共跳了三顆。'],
      nyanko: ['外星人請本大爺吃宇宙的點心。味道還可以。', '幽浮本大爺坐過了，比船舒服。'],
      dino: ['我躲在星球後面，外星人也躲在那裡。我們都嚇了一跳。', '銀河轉啊轉，我看到裡面有一顆亮亮的蛋。'],
      snoopy: ['我坐上幽浮，假裝自己是太空飛行員。', '一場宇宙裡的冒險。這一章我要取名叫「彗星」。'],
      piggy: ['這裡的星星太多了，我數到一百就放棄了。', '外星人有兩根觸角、三根手指。我都看清楚了。'],
      platy: ['宇宙裡沒有水。我有一點想家裡的浴缸。', '外星人問我是什麼動物。我說鴨嘴獸，牠說牠沒聽過。我們就變成朋友了。'],
    },
    duo: [
      ['snoopy', 'moodeng', '我們坐幽浮去下一站！', '好！我先跳上去。'],
      ['sloth', 'egg', '泡泡真的變成星星了耶。', '嗯，太亮了，很難睡。'],
      ['dog', 'dino', '夜空下面好像有一座城市！', '我看到了，好多燈。'],
      ['snoopy', 'platy', '太空人要帶水。你有帶嗎？', '帶了一小瓶。我一直打開聞一聞，又蓋起來。'],
    ]},
  egmcity: {name: '城市站', short: '城市站', country: '蛋蛋島', city: '第 17 站', fav: ['nyanko', 'dino'],
    stamp: '<path d="M3 21V9h6v12M9 21V4h7v17M16 21v-9h5v9" fill="none" stroke="currentColor" stroke-width="1.600" stroke-linejoin="round"/><path d="M2 21h20" stroke="currentColor" stroke-width="1.600" stroke-linecap="round"/>',
    cards: [
      {name: '夜空下的城市', at: [50, 95, 22], svg: () => `<rect width="300" height="200" fill="#8b6fae"/><rect width="300" height="130" fill="#2e2f6d"/>${tvStars(10)}${egmMoonP(250, 34, 14)}
        ${egmBuildingP(-4, 160, 52, 104, '#6a5aa0', 1)}${egmBuildingP(52, 160, 40, 76, '#7f6ab3', 2)}${egmBuildingP(200, 160, 44, 88, '#5b6aa8', 3)}${egmBuildingP(250, 160, 54, 120, '#8a6aa6', 0)}
        ${tvSh('<rect y="158" width="300" height="42"/>', '#6a5f8a', -1.400)}<rect y="176" width="300" height="3" fill="#8a80aa"/>
        ${[16, 116, 236].map(x => `<rect x="${x}" y="186" width="28" height="3" rx="1.500" fill="#fff6c4" opacity=".6"/>`).join('')}
        ${egmLampP(106, 160, 1)}${egmLampP(196, 160, 1)}`},
      {name: '坐公車', at: [26, 95, 22], svg: () => `<rect width="300" height="200" fill="#a08ac0"/><rect width="300" height="140" fill="#8b6fae"/>
        ${egmBuildingP(130, 142, 70, 120, '#6a5aa0', 2)}${egmBuildingP(204, 142, 96, 90, '#7f6ab3', 1)}
        ${tvSh('<path d="M210 112h86l-6 12h-74z"/>', '#ff8fb8', 1.200)}${[218, 238, 258, 278].map(x => `<rect x="${x}" y="112" width="10" height="12" fill="#fff" opacity=".5"/>`).join('')}
        ${tvSh('<rect y="140" width="300" height="60"/>', '#6a5f8a', -1.400)}<rect y="140" width="300" height="10" fill="#c9c0dc"/>
        ${egmBusP(176, 186, .95)}${egmUmbrellaP(32, 144, 1, '#8fc9ff')}
        ${tvSh('<rect x="224" y="132" width="40" height="5" rx="2"/>', '#fff4e6', 1)}<rect x="242" y="137" width="4" height="3" fill="#fff4e6"/>${egmCoffeeP(236, 132, .6)}${egmCoffeeP(254, 132, .6, '#ffd3e3')}
        ${egmLampP(116, 140, .7)}`},
      {name: '天亮的高塔', at: [70, 95, 22], svg: () => `<rect width="300" height="200" fill="#c9b2d8"/><rect width="300" height="140" fill="#ffd8c4"/><rect width="300" height="60" fill="#f6c8d8"/>
        ${tvCloud(30, 30, .6)}${tvCloud(196, 20, .5)}
        ${egmPeakP(210, 140, 110, 104, '#c9b6a3', true)}
        ${egmBuildingP(4, 160, 40, 70, '#8a6aa6', 3)}${egmBuildingP(240, 160, 30, 62, '#7f6ab3', 1)}${egmBuildingP(272, 160, 32, 84, '#8a6aa6', 2)}
        ${egmCityTowerP(110, 168, 1)}
        ${tvSh('<rect y="160" width="300" height="40"/>', '#8a80aa', -1.400)}<rect y="176" width="300" height="3" fill="#a59ac2"/>
        ${egmLampP(60, 160, .8)}`},
    ],
    lines: {
      sloth: ['城市好熱鬧，我走在最旁邊，慢慢看。', '公車開得慢慢的，我在車上睡了一站。'],
      egg: ['好多燈，好亮，眼睛都想閉起來了。', '咖啡店的椅子好軟。我不走了。'],
      dog: ['汪！城市裡好多味道！麵包、咖啡，還有烤地瓜！', '我跟著公車跑了一站！司機有跟我揮手！'],
      moodeng: ['我在公寓的屋頂上跳，從這一棟跳到那一棟。', '下雨了，我撐著雨傘跳，雨傘被風吹起來了。'],
      nyanko: ['咖啡店的蛋糕本大爺點了兩塊。一塊是你的，本大爺先幫你吃。', '公車最後一排是本大爺的位子。'],
      dino: ['我躲在雨傘下面，沒有人看得到我。', '高塔最上面那一層，好像有一顆蛋在發亮。'],
      snoopy: ['夜晚的城市、一台公車、一間咖啡店，這就是一個城市故事。', '我在咖啡店裡寫稿，寫完一頁，天就亮了。'],
      piggy: ['這棟公寓一共有二十扇窗，亮著的有十四扇。', '我們找到好多龍寶寶了。我記在本子上，一隻都沒漏。'],
      platy: ['城市晚上好亮。我坐在咖啡店的窗邊，看外面的人走來走去。', '下雨了，大家都在躲雨，只有我在雨裡走。好舒服。'],
    },
    duo: [
      ['nyanko', 'dog', '我們去咖啡店坐一下。', '好！我要聞每一種咖啡。'],
      ['dino', 'sloth', '我們找到好多龍寶寶了。', '嗯，我數到一半就忘記了。'],
      ['egg', 'moodeng', '天亮了，高塔後面有一座山。', '那就是最後一站了吧。我先跳過去看看。'],
      ['nyanko', 'platy', '下雨了，本大爺在屋簷下等。', '我在外面陪老師等。老師叫了我三次，我才進去。'],
    ]},
};

/* ---------- 放進旅行的資料表：tier 5 = 蛋蛋島（跟前三批一樣） ---------- */
Object.keys(EGM_B4_TRIP).forEach(p => {
  if (TV_PLACES[p]) { console.warn('[eggtrip4] 旅行地點已經有了，跳過', p); return; }
  const a = EGM_B4_TRIP[p], sv = EGM_B4_SV[p];
  TV_PLACES[p] = {name: a.name, short: a.short, country: a.country, city: a.city, stamp: a.stamp, tier: 5, egg: 1, fav: a.fav, sv: Object.keys(sv), dir: `坐船去${a.country}`};
  TV_CARDS[p] = a.cards; TV_LINES[p] = a.lines; TV_DUO[p] = a.duo;
  Object.keys(sv).forEach(k => {
    if (TV_SOUV[k]) { console.warn('[eggtrip4] 土產 id 已經有了，跳過', k); return; }
    const s = sv[k];
    TV_SOUV[k] = {name: s.name, unit: s.unit || '一個', from: p, vb: s.vb, w: s.w, svg: s.svg};
    FURN[tvSouvId(k)] = {room: 'tv', name: s.name, gift: 1, souv: 1, vb: s.vb, w: s.w, svg: s.svg};
  });
});
// 土產回憶：每件兩句，同一間醒著的娃娃說（先挑去過那裡的），所以不寫成某一隻的口氣
const EGM_B4_MEMO = {
  egmdrum: ['音樂會站帶回來的玩具小鼓。敲一下，咚。', '那天大家跟著鼓聲跳舞，跳到舞台都在晃。'],
  egmguitar: ['音樂會站的小吉他吊飾。弦是真的，可以撥一下。', '掛在牆上，好像還聽得到那天的歌。'],
  egmocto: ['海底站的章魚小玩偶。八隻腳都軟軟的。', '那天遇到的章魚一直跟我們揮手，揮到我們游遠了。'],
  egmcoin: ['海底寶箱裡的金幣。拿起來的時候還有一點涼。', '寶箱裡還有好多，我們只帶了一枚回來。'],
  egmalien: ['宇宙站的外星人布偶。觸角上的兩顆球會發亮。', '那天遇到的外星人跟我們揮手，還請我們吃點心。'],
  egmcomet: ['宇宙站的彗星彈珠。對著燈看，裡面有一條小尾巴。', '那天彗星飛得好快，大家都沒追到。'],
  egmbus: ['城市站的公車小模型。輪子會轉。', '那天坐公車繞了城市一圈，有人在車上睡著了。'],
  egmglobe: ['城市站的高塔雪花球。搖一搖，雪花落在高塔上。', '那天天亮的時候，高塔後面就是最後一座山。'],
};
window.TV_EGG = window.TV_EGG || {};
Object.keys(EGM_B4_SV).forEach(p => { window.TV_EGG[p] = window.TV_EGG[p] || {}; window.TV_EGG[p].memo = Object.assign({}, window.TV_EGG[p].memo, ...Object.keys(EGM_B4_SV[p]).filter(k => EGM_B4_MEMO[k]).map(k => ({[k]: EGM_B4_MEMO[k]}))); });
// 蛋蛋島的地方照站重排（第 1～17 站、再接 B 的第 27～40 站）：做法跟 js/eggtrip3.js 最後一段一樣
{
  const no = x => parseInt(String(TV_PLACES[x].city).replace(/\D/g, ''), 10) || 0;
  const eg = Object.keys(TV_PLACES).filter(x => TV_PLACES[x].egg).sort((a, b) => no(a) - no(b));
  eg.forEach(x => { const v = TV_PLACES[x]; delete TV_PLACES[x]; TV_PLACES[x] = v; });
}
