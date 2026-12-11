/* 坐船去薯餅蛋蛋島：第三批四個地方（2026-12-04，中間章節的前四章，第 51～75 關）
   使用者 12/04「接著做蛋蛋島中間章節的聯名」。照 js/eggtrip2.js（第二批）的做法：每個地方 3 張明信片、2 件土產、每隻 2 句、兩隻一起的對話。
   一樣是 tier 5、egg: 1，背包裡放船票才會去。
   - 四個地方照蛋蛋島地圖的站：玩具屋、大冒險、遊樂園、森林（BONK520/shubing js/mapart.js、js/story.js、js/levels.js，只讀）。
     雪地（61～65 關，第 11 站）小窩已經有自己的雪地系列，跳過，所以遊樂園是第 12 站、森林是第 13 站。
     小窩自己也有玩具、遊樂園、森林露營，所以地點名字加「站」，明信片只畫蛋蛋島那一站才有的東西：
     玩具屋站：積木牆後面的玩具屋、一直看著我們的玩具（小熊、彈跳豬的臉、小火車、風箏，都是盤面）、木門打開是山路（往下一站）。
     大冒險站：長長的山路和路牌、靠在山壁的梯子和寶藏鑰匙（盤面）、積雪的山脊，山頂放著冠軍獎盃（第 60 關的盤面）。
     遊樂園站：掛滿彩旗的入口（雪地過來的路）、旋轉木馬（「旋轉木馬是坐著的」）、摩天輪和遠遠的雲霄飛車、後面一排大樹（往下一站）。
     森林站：一排大樹和香菇、小木屋屋頂的貓頭鷹和躲在後面的狐狸（盤面）、林間空地掛起燈泡（往下一站的音樂會）。
   - 地點和土產的 id 用 egm 開頭、不用底線（明信片副本規則的 q 只收小寫英文、數字和 =;.-）。
   - 土產回憶照第二批：每件兩句，寫在 EGM_B3_MEMO。
   - 畫法照第一批、第二批：色紙剪的色塊、沒有描邊、下面墊一塊往下錯開的影子（tvSh）。用到 js/eggtrip.js、js/eggtrip2.js 的小工具，
     所以這個檔排在 'eggtrip2' 後面、'main' 前面。最後一樣把蛋蛋島的地方照站重排。 */

/* ---------- 明信片的小工具 ---------- */
// 坐著的小熊（第 51 關的盤面）：臉的中心 (x, y)
const egmTeddyP = (x, y, k = 1, c = '#c98f56') => tvSh(`<ellipse cx="${x}" cy="${y + 15 * k}" rx="${10 * k}" ry="${11 * k}"/>`, c, 1.200)
  + `<ellipse cx="${x}" cy="${y + 17 * k}" rx="${5.500 * k}" ry="${6 * k}" fill="#f3d9a8"/>`
  + tvSh(`<circle cx="${x - 8 * k}" cy="${y - 8 * k}" r="${4.500 * k}"/>`, c, 1) + tvSh(`<circle cx="${x + 8 * k}" cy="${y - 8 * k}" r="${4.500 * k}"/>`, c, 1)
  + tvSh(`<circle cx="${x}" cy="${y}" r="${11 * k}"/>`, c, 1.200)
  + `<ellipse cx="${x}" cy="${y + 4 * k}" rx="${5 * k}" ry="${3.600 * k}" fill="#f3d9a8"/><circle cx="${x - 4 * k}" cy="${y - 2 * k}" r="${1.500 * k}" fill="#4a3020"/><circle cx="${x + 4 * k}" cy="${y - 2 * k}" r="${1.500 * k}" fill="#4a3020"/><circle cx="${x}" cy="${y + 2.600 * k}" r="${1.300 * k}" fill="#4a3020"/>`;
// 彈跳豬的臉（第 55 關的盤面）：中心 (x, y)
const egmPigP = (x, y, k = 1) => tvSh(`<path d="M${x - 10 * k} ${y - 5 * k}l${2 * k} ${-10 * k}l${7 * k} ${5 * k}z"/>`, '#ff9fb8', 1) + tvSh(`<path d="M${x + 10 * k} ${y - 5 * k}l${-2 * k} ${-10 * k}l${-7 * k} ${5 * k}z"/>`, '#ff9fb8', 1)
  + tvSh(`<circle cx="${x}" cy="${y}" r="${11 * k}"/>`, '#ffb3c8', 1.200)
  + `<ellipse cx="${x}" cy="${y + 3 * k}" rx="${5 * k}" ry="${3.600 * k}" fill="#ff8fb0"/><circle cx="${x - 1.800 * k}" cy="${y + 3 * k}" r="${k}" fill="#a8445f"/><circle cx="${x + 1.800 * k}" cy="${y + 3 * k}" r="${k}" fill="#a8445f"/>`
  + `<circle cx="${x - 4.400 * k}" cy="${y - 3 * k}" r="${1.500 * k}" fill="#4a3020"/><circle cx="${x + 4.400 * k}" cy="${y - 3 * k}" r="${1.500 * k}" fill="#4a3020"/>`;
// 玩具屋：底的中心 (x, y)。屋頂一扇圓窗，兩扇窗裡是小熊和彈跳豬的臉，中間一扇木門
const egmToyHouseP = (x, y, k = 1) => tvSh(`<rect x="${x - 40 * k}" y="${y - 56 * k}" width="${80 * k}" height="${56 * k}" rx="${4 * k}"/>`, '#fff4e6', 1.600)
  + tvSh(`<path d="M${x - 50 * k} ${y - 52 * k}L${x} ${y - 92 * k}L${x + 50 * k} ${y - 52 * k}z"/>`, '#b99bff', 1.600) + `<circle cx="${x}" cy="${y - 66 * k}" r="${7 * k}" fill="#fff3b0"/>`
  + `<rect x="${x - 34 * k}" y="${y - 47 * k}" width="${20 * k}" height="${18 * k}" rx="${2 * k}" fill="#e2f6ff"/><rect x="${x + 14 * k}" y="${y - 47 * k}" width="${20 * k}" height="${18 * k}" rx="${2 * k}" fill="#e2f6ff"/>`
  + `<circle cx="${x - 28 * k}" cy="${y - 42 * k}" r="${2.400 * k}" fill="#c98f56"/><circle cx="${x - 20 * k}" cy="${y - 42 * k}" r="${2.400 * k}" fill="#c98f56"/><circle cx="${x - 24 * k}" cy="${y - 37 * k}" r="${5.600 * k}" fill="#c98f56"/><ellipse cx="${x - 24 * k}" cy="${y - 35 * k}" rx="${2.600 * k}" ry="${2 * k}" fill="#f3d9a8"/>`
  + `<circle cx="${x + 24 * k}" cy="${y - 37 * k}" r="${5.600 * k}" fill="#ffb3c8"/><ellipse cx="${x + 24 * k}" cy="${y - 35.200 * k}" rx="${2.800 * k}" ry="${2 * k}" fill="#ff8fb0"/>`
  + `<path d="M${x - 11 * k} ${y}V${y - 24 * k}a${11 * k} ${11 * k} 0 0 1 ${22 * k} 0V${y}z" fill="#c98f6b"/><rect x="${x - 4.800 * k}" y="${y - 33 * k}" width="${1.600 * k}" height="${33 * k}" fill="#9a6431"/><rect x="${x + 3.200 * k}" y="${y - 33 * k}" width="${1.600 * k}" height="${33 * k}" fill="#9a6431"/>`;
// 小火車（第 52 關的盤面）：車頭左下角 (x, y)
const egmTrainP = (x, y, k = 1) => tvSh(`<rect x="${x + 30 * k}" y="${y - 14 * k}" width="${22 * k}" height="${10 * k}" rx="${2 * k}"/>`, '#8fc9ff', 1)
  + tvSh(`<rect x="${x}" y="${y - 16 * k}" width="${27 * k}" height="${12 * k}" rx="${2 * k}"/>`, '#ff6b8a', 1) + tvSh(`<rect x="${x + 14 * k}" y="${y - 27 * k}" width="${13 * k}" height="${12 * k}" rx="${2 * k}"/>`, '#ff6b8a', 1)
  + `<rect x="${x + 4 * k}" y="${y - 24 * k}" width="${5 * k}" height="${8 * k}" fill="#5a6a8a"/><rect x="${x + 17 * k}" y="${y - 24 * k}" width="${7 * k}" height="${5 * k}" fill="#e2f6ff"/>`
  + [6, 20, 35, 47].map(u => `<circle cx="${x + u * k}" cy="${y - 3 * k}" r="${3.400 * k}" fill="#5a6a8a"/>`).join('');
// 菱形風箏（第 54 關的盤面）：中心 (x, y)
const egmDiamondKiteP = (x, y, k = 1, c = '#8fc9ff') => tvSh(`<path d="M${x} ${y - 16 * k}L${x + 12 * k} ${y}L${x} ${y + 18 * k}L${x - 12 * k} ${y}z"/>`, c, 1.200)
  + `<path d="M${x} ${y - 16 * k}V${y + 18 * k}M${x - 12 * k} ${y}H${x + 12 * k}" stroke="#fff" stroke-width="${1.400 * k}" opacity=".8"/>`
  + `<path d="M${x} ${y + 18 * k}q${-6 * k} ${8 * k} 0 ${14 * k}t0 ${12 * k}" fill="none" stroke="#c49ab0" stroke-width="1.300" stroke-linecap="round"/><path d="M${x - 3 * k} ${y + 26 * k}l${3 * k} ${-2 * k} ${3 * k} ${2 * k} ${-3 * k} ${2 * k}z" fill="#ffd45c"/>`;
// 木頭地板（玩具屋的 planks）：從 y 往下鋪到底
const egmPlanks = y => tvSh(`<rect y="${y}" width="300" height="${200 - y}"/>`, '#e3b27a', -1.400)
  + [1, 2, 3].map(i => `<rect y="${y + i * 18}" width="300" height="2" fill="#c98f56"/>`).join('')
  + [[40, 0], [130, 0], [220, 0], [80, 1], [180, 1], [270, 1], [30, 2], [150, 2], [250, 2]].map(([x, r]) => `<rect x="${x}" y="${y + r * 18}" width="2" height="18" fill="#c98f56"/>`).join('');
// 山（大冒險的山路）：尖的中心 x、山腳 y、半寬 w、高 h，上面一頂雪
const egmPeakP = (x, y, w, h, c, snow = true) => tvSh(`<path d="M${x - w} ${y}L${x} ${y - h}L${x + w} ${y}z"/>`, c, 2)
  + (snow ? `<path d="M${x - w * .3} ${y - h * .7}L${x} ${y - h}L${x + w * .3} ${y - h * .7}L${x + w * .14} ${y - h * .76}L${x} ${y - h * .68}L${x - w * .14} ${y - h * .76}z" fill="#fff"/>` : '');
// 路牌（地圖 signpost）：柱子底 (x, y)
const egmSignP = (x, y, k = 1) => `<rect x="${x - 2 * k}" y="${y - 40 * k}" width="${4 * k}" height="${40 * k}" fill="#9a6431"/>`
  + tvSh(`<path d="M${x - 2 * k} ${y - 38 * k}h${22 * k}l${5 * k} ${5 * k}l${-5 * k} ${5 * k}h${-22 * k}z"/>`, '#ffd45c', 1) + tvSh(`<path d="M${x + 2 * k} ${y - 25 * k}h${-22 * k}l${-5 * k} ${5 * k}l${5 * k} ${5 * k}h${22 * k}z"/>`, '#ff9fb8', 1);
// 石頭（地圖 rock）：底的中心 (x, y)
const egmRockP = (x, y, r, c = '#d8ccb8') => tvSh(`<path d="M${x - r} ${y}q${r * .1} ${-r * .9} ${r * .8} ${-r * .9}q${r * 1.100} 0 ${r * 1.200} ${r * .9}z"/>`, c, 1.200);
// 梯子（第 58 關的盤面）：左邊那根的底 (x, y)、高 h，往右靠
const egmLadderP = (x, y, h, k = 1) => `<g transform="rotate(12 ${x} ${y})">` + tvSh(`<rect x="${x}" y="${y - h}" width="${4 * k}" height="${h}" rx="${1.500 * k}"/>`, '#c98f56', 1)
  + tvSh(`<rect x="${x + 16 * k}" y="${y - h}" width="${4 * k}" height="${h}" rx="${1.500 * k}"/>`, '#c98f56', 1)
  + Array.from({length: Math.floor(h / (12 * k))}, (_, i) => `<rect x="${x + 2 * k}" y="${y - 9 * k - i * 12 * k}" width="${16 * k}" height="${3 * k}" rx="${k}" fill="#e3b27a"/>`).join('') + '</g>';
// 寶藏鑰匙（第 56 關的盤面）：圈圈的中心 (x, y)
const egmKeyP = (x, y, k = 1) => tvSh(`<rect x="${x + 5 * k}" y="${y - 2 * k}" width="${19 * k}" height="${4 * k}" rx="${1.500 * k}"/>`, '#ffd45c', 1)
  + `<rect x="${x + 17 * k}" y="${y + 1.500 * k}" width="${3 * k}" height="${5 * k}" fill="#ffd45c"/><rect x="${x + 21 * k}" y="${y + 1.500 * k}" width="${3 * k}" height="${4 * k}" fill="#ffd45c"/>`
  + tvSh(`<circle cx="${x}" cy="${y}" r="${7 * k}"/>`, '#ffd45c', 1) + `<circle cx="${x}" cy="${y}" r="${3 * k}" fill="#fff6d8"/>`;
// 帳篷（地圖 tent）：底的中心 (x, y)
const egmTentP = (x, y, k = 1, c = '#ffb36b') => tvSh(`<path d="M${x - 26 * k} ${y}L${x} ${y - 36 * k}L${x + 26 * k} ${y}z"/>`, c, 1.600) + `<path d="M${x - 8 * k} ${y}L${x} ${y - 22 * k}L${x + 8 * k} ${y}z" fill="#7a4a32"/>`;
// 冠軍獎盃（第 60 關的盤面）：底座的中心 (x, y)
const egmTrophyP = (x, y, k = 1) => `<ellipse cx="${x}" cy="${y - 28 * k}" rx="${22 * k}" ry="${20 * k}" fill="#fff4c8" opacity=".6"/>`
  + `<path d="M${x - 11 * k} ${y - 30 * k}c${-8 * k} 0 ${-8 * k} ${10 * k} 0 ${10 * k}M${x + 11 * k} ${y - 30 * k}c${8 * k} 0 ${8 * k} ${10 * k} 0 ${10 * k}" fill="none" stroke="#ffd45c" stroke-width="${3 * k}" stroke-linecap="round"/>`
  + tvSh(`<path d="M${x - 12 * k} ${y - 34 * k}h${24 * k}v${6 * k}a${12 * k} ${12 * k} 0 0 1 ${-24 * k} 0z"/>`, '#ffd45c', 1.200)
  + `<rect x="${x - 2.500 * k}" y="${y - 16 * k}" width="${5 * k}" height="${11 * k}" fill="#f6bd4f"/>` + tvSh(`<rect x="${x - 9 * k}" y="${y - 6 * k}" width="${18 * k}" height="${6 * k}" rx="${1.500 * k}"/>`, '#f6bd4f', 1)
  + `<path d="${egmEarlyStar(x, y - 27 * k, 5 * k)}" fill="#fff8d8"/>`;
// 彩旗（雪地盡頭掛滿彩旗）：從 x0 到 x1、兩端高 y、中間往下垂 sag，一共 n 面
const egmBuntingP = (x0, x1, y, sag, n) => `<path d="M${x0} ${y}Q${(x0 + x1) / 2} ${y + sag * 2} ${x1} ${y}" fill="none" stroke="#c49ab0" stroke-width="1.400"/>`
  + Array.from({length: n}, (_, i) => { const t = (i + .5) / n, x = x0 + (x1 - x0) * t, yy = y + 4 * sag * t * (1 - t);
    return `<path d="M${(x - 6).toFixed(1)} ${yy.toFixed(1)}H${(x + 6).toFixed(1)}L${x.toFixed(1)} ${(yy + 12).toFixed(1)}z" fill="${['#ff8fb8', '#ffd45c', '#8fc9ff', '#7fd6a6', '#b99bff'][i % 5]}"/>`; }).join('');
// 遊樂園的拱門：中心 x、地面 y、柱子之間半寬 w、柱子高 h
const egmGateP = (x, y, w, h) => tvSh(`<rect x="${x - w}" y="${y - h}" width="12" height="${h}" rx="3"/>`, '#fff', 1.400) + tvSh(`<rect x="${x + w - 12}" y="${y - h}" width="12" height="${h}" rx="3"/>`, '#fff', 1.400)
  + [.2, .45, .7].map(t => `<rect x="${x - w}" y="${y - h * t}" width="12" height="6" fill="#ff8fb8"/><rect x="${x + w - 12}" y="${y - h * t}" width="12" height="6" fill="#ff8fb8"/>`).join('')
  + tvSh(`<path d="M${x - w - 6} ${y - h + 4}Q${x} ${y - h - 44} ${x + w + 6} ${y - h + 4}v14Q${x} ${y - h - 28} ${x - w - 6} ${y - h + 18}z"/>`, '#ff8fb8', 1.600)
  + `<circle cx="${x}" cy="${y - h - 18}" r="6" fill="#ffd45c"/>`;
// 旋轉木馬的小馬（第 69 關的盤面）：身體的中心 (x, y)，頭朝右
const egmPonyP = (x, y, c = '#fff', k = 1, m = '#ff8fb8') => `<rect x="${x - 8 * k}" y="${y + 4 * k}" width="${3 * k}" height="${9 * k}" fill="${c}"/><rect x="${x + 6 * k}" y="${y + 4 * k}" width="${3 * k}" height="${9 * k}" fill="${c}"/>`
  + tvSh(`<ellipse cx="${x}" cy="${y}" rx="${12 * k}" ry="${7 * k}"/>`, c, 1) + tvSh(`<path d="M${x + 6 * k} ${y - 3 * k}l${5 * k} ${-12 * k}h${7 * k}l${2 * k} ${7 * k}l${-5 * k} ${2 * k}l${-2 * k} ${6 * k}z"/>`, c, 1)
  + `<path d="M${x + 11 * k} ${y - 15 * k}q${-5 * k} ${4 * k} ${-5 * k} ${12 * k}M${x - 12 * k} ${y - 2 * k}q${-5 * k} ${2 * k} ${-4 * k} ${9 * k}" fill="none" stroke="${m}" stroke-width="${2.400 * k}" stroke-linecap="round"/><circle cx="${x + 15.500 * k}" cy="${y - 11 * k}" r="${k}" fill="#4a3020"/>`;
// 旋轉木馬（地圖 carousel）：中心 x、地面 y、半寬 w
const egmCarouselP = (x, y, w) => [-.62, 0, .62].map(u => `<rect x="${x + u * w - 1.600}" y="${y - 72}" width="3.200" height="60" fill="#ffd45c"/>`).join('')
  + egmPonyP(x - w * .62, y - 34, '#fff', 1) + egmPonyP(x, y - 40, '#ffd3e3', 1, '#b99bff') + egmPonyP(x + w * .62, y - 30, '#d6ebff', 1, '#ffb36b')
  + tvSh(`<rect x="${x - w}" y="${y - 14}" width="${w * 2}" height="14" rx="6"/>`, '#b99bff', 1.600)
  + tvSh(`<path d="M${x - w - 8} ${y - 70}L${x} ${y - 102}L${x + w + 8} ${y - 70}z"/>`, '#ff8fb8', 1.600)
  + Array.from({length: 8}, (_, i) => { const s = (w * 2 + 16) / 8, cx = x - w - 8 + s * (i + .5); return `<path d="M${(cx - s / 2).toFixed(1)} ${y - 70}a${(s / 2).toFixed(1)} ${(s / 2).toFixed(1)} 0 0 0 ${s.toFixed(1)} 0z" fill="${i % 2 ? '#fff' : '#ffd45c'}"/>`; }).join('')
  + `<rect x="${x - 1}" y="${y - 116}" width="2" height="16" fill="#c49ab0"/><path d="M${x + 1} ${y - 116}l10 4-10 4z" fill="#ffd45c"/>`;
// 摩天輪（第 67 關的盤面）：輪子中心 (x, y)、半徑 r、地面 gy
const egmFerrisP = (x, y, r, gy) => `<path d="M${x} ${y}L${x - r * .55} ${gy}M${x} ${y}L${x + r * .55} ${gy}" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`
  + Array.from({length: 8}, (_, i) => { const a = i * Math.PI / 4; return `<path d="M${x} ${y}L${(x + r * Math.cos(a)).toFixed(1)} ${(y + r * Math.sin(a)).toFixed(1)}" stroke="#fff" stroke-width="1.600"/>`; }).join('')
  + `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#fff" stroke-width="4"/>`
  + Array.from({length: 8}, (_, i) => { const a = i * Math.PI / 4 + .2; return tvSh(`<circle cx="${(x + r * Math.cos(a)).toFixed(1)}" cy="${(y + r * Math.sin(a) + r * .1).toFixed(1)}" r="${(r * .15).toFixed(1)}"/>`, ['#ff8fb8', '#ffd45c', '#8fc9ff', '#b99bff'][i % 4], 1); }).join('')
  + `<circle cx="${x}" cy="${y}" r="${r * .1}" fill="#ffd45c"/>`;
// 香菇（地圖 mushroom）：柄的底 (x, y)
const egmMushP = (x, y, k = 1, c = '#ff6b8a') => `<rect x="${x - 3 * k}" y="${y - 10 * k}" width="${6 * k}" height="${10 * k}" rx="${2 * k}" fill="#fff4e6"/>`
  + tvSh(`<path d="M${x - 11 * k} ${y - 8 * k}a${11 * k} ${10 * k} 0 0 1 ${22 * k} 0z"/>`, c, 1) + `<circle cx="${x - 4 * k}" cy="${y - 13 * k}" r="${1.800 * k}" fill="#fff"/><circle cx="${x + 4 * k}" cy="${y - 11 * k}" r="${1.400 * k}" fill="#fff"/>`;
// 小木屋（第 74 關的盤面）：底的中心 (x, y)
const egmCabinP = (x, y, k = 1) => tvSh(`<rect x="${x - 34 * k}" y="${y - 40 * k}" width="${68 * k}" height="${40 * k}"/>`, '#c98f56', 1.600)
  + [1, 2, 3].map(i => `<rect x="${x - 34 * k}" y="${y - 10 * k * i}" width="${68 * k}" height="${1.600 * k}" fill="#9a6431" opacity=".55"/>`).join('')
  + tvSh(`<path d="M${x - 42 * k} ${y - 38 * k}L${x} ${y - 68 * k}L${x + 42 * k} ${y - 38 * k}z"/>`, '#7a4a32', 1.600)
  + `<rect x="${x - 8 * k}" y="${y - 26 * k}" width="${16 * k}" height="${26 * k}" rx="${2 * k}" fill="#5a3a28"/><rect x="${x + 14 * k}" y="${y - 30 * k}" width="${13 * k}" height="${11 * k}" rx="${2 * k}" fill="#fff3b0"/><rect x="${x - 27 * k}" y="${y - 30 * k}" width="${13 * k}" height="${11 * k}" rx="${2 * k}" fill="#fff3b0"/>`;
// 貓頭鷹（第 73 關的盤面）：身體的中心 (x, y)
const egmOwlP = (x, y, k = 1) => tvSh(`<ellipse cx="${x}" cy="${y}" rx="${9 * k}" ry="${11 * k}"/>`, '#c9a27a', 1.200)
  + `<path d="M${x - 8 * k} ${y - 6 * k}l${k} ${-8 * k}l${5 * k} ${4 * k}zM${x + 8 * k} ${y - 6 * k}l${-k} ${-8 * k}l${-5 * k} ${4 * k}z" fill="#c9a27a"/><ellipse cx="${x}" cy="${y + 4 * k}" rx="${5 * k}" ry="${5.600 * k}" fill="#f3e2c8"/>`
  + `<circle cx="${x - 3.600 * k}" cy="${y - 3 * k}" r="${3.400 * k}" fill="#fff"/><circle cx="${x + 3.600 * k}" cy="${y - 3 * k}" r="${3.400 * k}" fill="#fff"/><circle cx="${x - 3.400 * k}" cy="${y - 2.800 * k}" r="${1.600 * k}" fill="#3a2a20"/><circle cx="${x + 3.400 * k}" cy="${y - 2.800 * k}" r="${1.600 * k}" fill="#3a2a20"/>`
  + `<path d="M${x - 1.400 * k} ${y}l${1.400 * k} ${2.600 * k}l${1.400 * k} ${-2.600 * k}z" fill="#ffb02e"/>`;
// 狐狸（第 75 關的盤面）：尾巴、頭分開畫，土產布偶要把身體夾在中間
const egmFoxTailP = (x, y, k = 1, a = -30) => `<g transform="rotate(${a} ${x} ${y})">${tvSh(`<ellipse cx="${x}" cy="${y}" rx="${13 * k}" ry="${6 * k}"/>`, '#ff9e5a', 1)}<ellipse cx="${x + 10 * k}" cy="${y}" rx="${4 * k}" ry="${4 * k}" fill="#fff"/></g>`;
const egmFoxHeadP = (x, y, k = 1) => tvSh(`<path d="M${x - 10 * k} ${y - 4 * k}L${x - 9 * k} ${y - 16 * k}L${x - 3 * k} ${y - 9 * k}H${x + 3 * k}L${x + 9 * k} ${y - 16 * k}L${x + 10 * k} ${y - 4 * k}L${x} ${y + 8 * k}z"/>`, '#ff9e5a', 1.200)
  + `<path d="M${x - 10 * k} ${y - 4 * k}L${x} ${y + 8 * k}L${x + 10 * k} ${y - 4 * k}L${x} ${y + k}z" fill="#fff"/><circle cx="${x - 4 * k}" cy="${y - 3 * k}" r="${1.400 * k}" fill="#3a2a20"/><circle cx="${x + 4 * k}" cy="${y - 3 * k}" r="${1.400 * k}" fill="#3a2a20"/><circle cx="${x}" cy="${y + 6.600 * k}" r="${1.500 * k}" fill="#3a2a20"/>`;
// 螢火蟲：一圈淡淡的光
const egmFlies = pts => pts.map(([x, y, r = 2]) => `<circle cx="${x}" cy="${y}" r="${r * 3}" fill="#fff3b0" opacity=".45"/><circle cx="${x}" cy="${y}" r="${r}" fill="#ffe27a"/>`).join('');

/* ---------- 土產（每一間都能擺） ---------- */
const EGM_B3_SV = {
  egmtoy: {
    egmteddy: {name: '發條小熊', unit: '一隻', vb: [36, 44], w: 8, svg: () => '<ellipse cx="17" cy="41" rx="11" ry="2.400" fill="#1b2140" opacity=".14"/>'
      + '<rect x="25" y="27" width="6" height="2.400" fill="#c9b8a8"/><path d="M30 23.500a3.400 3.400 0 0 1 0 9.400z" fill="#c9b8a8"/><path d="M31 23.500a3.400 3.400 0 0 1 0 9.400" fill="#e0d4c6"/>' + egmTeddyP(17, 14, .9)},
    egmabc: {name: '字母積木', unit: '一盒', vb: [40, 38], w: 9, svg: () => egmBlockP(3, 19, 17, '#ff8fb8') + egmBlockP(21, 19, 17, '#8fc9ff') + egmBlockP(12, 2, 17, '#ffd45c')
      + '<path d="M7.500 32l4-9 4 9M9 28.500h5" fill="none" stroke="#c84a78" stroke-width="1.800" stroke-linecap="round" stroke-linejoin="round"/>'
      + '<circle cx="29.500" cy="27.500" r="4" fill="none" stroke="#3a78b8" stroke-width="1.800"/><path d="M17 7v9M17 7h3.400a2.200 2.200 0 0 1 0 4.400H17h3.800a2.300 2.300 0 0 1 0 4.600H17" fill="none" stroke="#c98a1c" stroke-width="1.800" stroke-linecap="round" stroke-linejoin="round"/>'},
  },
  egmquest: {
    egmkey: {name: '寶藏鑰匙', unit: '一支', vb: [44, 26], w: 9, svg: () => egmKeyP(10, 12, 1) + `<path d="${egmEarlyStar(38, 5, 3.600)}" fill="#fff4c8"/>`},
    egmmap: {name: '冒險地圖', unit: '一張', vb: [42, 36], w: 9, svg: () => tvSh('<path d="M2 7l11-4 15 4 12-4v26l-12 4-15-4-11 4z"/>', '#fff4d8', 1.200)
      + '<path d="M13 3v26M28 7v26" stroke="#ead6ae" stroke-width="1.400"/><path d="M5 18l4-7 4 7zM15 14l5-8 5 8z" fill="#b9c9b4"/><path d="M17.600 10l2.400-4 2.400 4z" fill="#fff"/>'
      + '<path d="M7 27q6-8 13-4t11-11" fill="none" stroke="#e0609d" stroke-width="1.600" stroke-dasharray="2.400 2.400" stroke-linecap="round"/>'
      + '<path d="M31 9l4 4M35 9l-4 4" stroke="#d94a6a" stroke-width="2.200" stroke-linecap="round"/>'},
  },
  egmpark: {
    egmpony: {name: '旋轉木馬小馬', unit: '一隻', vb: [40, 50], w: 8, svg: () => '<ellipse cx="20" cy="46" rx="13" ry="3" fill="#b99bff"/><rect x="18.800" y="1" width="2.400" height="45" fill="#ffd45c"/>'
      + '<circle cx="20" cy="2.400" r="2.400" fill="#ff8fb8"/>' + egmPonyP(16, 27, '#fff', .9)},
    egmticket: {name: '摩天輪門票', unit: '一張', vb: [46, 28], w: 9, svg: () => tvSh('<path d="M2 4h42v7a3 3 0 0 0 0 6v7H2v-7a3 3 0 0 0 0-6z"/>', '#ffd3e3', 1)
      + '<path d="M32 6v16" stroke="#fff" stroke-width="1.600" stroke-dasharray="2 2"/><circle cx="16" cy="13" r="6.400" fill="none" stroke="#e0609d" stroke-width="1.600"/>'
      + '<path d="M16 6.600v12.800M9.600 13h12.800M16 13l-4 9M16 13l4 9" stroke="#e0609d" stroke-width="1.200" stroke-linecap="round"/><circle cx="38" cy="14" r="2.400" fill="#fff"/>'},
  },
  egmwood: {
    egmfox: {name: '小狐狸布偶', unit: '一隻', vb: [40, 42], w: 8, svg: () => '<ellipse cx="18" cy="39.500" rx="12" ry="2.400" fill="#1b2140" opacity=".14"/>' + egmFoxTailP(27, 31, .9, -40)
      + tvSh('<ellipse cx="17" cy="29" rx="9" ry="10"/>', '#ff9e5a', 1) + '<ellipse cx="17" cy="31" rx="5" ry="6.400" fill="#fff"/>' + egmFoxHeadP(17, 15, .95)},
    egmfirefly: {name: '螢火蟲小罐', unit: '一罐', vb: [30, 44], w: 7, svg: () => tvSh('<rect x="4" y="12" width="22" height="30" rx="6"/>', '#e6f6ff', 1.200)
      + egmFlies([[11, 24, 1.600], [19, 20, 1.400], [16, 32, 1.800], [21, 35, 1.300]])
      + tvSh('<rect x="3" y="7" width="24" height="6" rx="2.600"/>', '#c98f56', 1) + '<path d="M9 7q6-7 12 0" fill="none" stroke="#c9b8a8" stroke-width="1.600"/><path d="M8 17v15" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".8"/>'},
  },
};

/* ---------- 四個地方 ---------- */
// at：娃娃貼在哪裡 [x%, y%（腳底）, 寬%]
const EGM_B3_TRIP = {
  egmtoy: {name: '玩具屋站', short: '玩具屋站', country: '蛋蛋島', city: '第 9 站', fav: ['piggy', 'dino'],
    stamp: '<path d="M4 11L12 4l8 7v10H4z" fill="none" stroke="currentColor" stroke-width="1.600" stroke-linejoin="round"/><path d="M10 21v-5a2 2 0 0 1 4 0v5" fill="currentColor"/><circle cx="12" cy="10.500" r="1.700" fill="currentColor"/>',
    cards: [
      {name: '積木牆後面的玩具屋', at: [28, 95, 22], svg: () => `<rect width="300" height="200" fill="#f6dec4"/><rect width="300" height="110" fill="#ece4ff"/>${tvCloud(30, 24, .6)}${tvCloud(120, 14, .5)}
        ${tvSh('<path d="M0 108c100-8 200-8 300 0v92H0z"/>', '#cdeeb4', 2)}
        ${egmToyHouseP(212, 152, 1)}${tvSh('<path d="M201 152h22l14 48h-50z"/>', '#f3d9a8', 1)}
        ${egmBalloonP(280, 62, '#ff9fc6', 1, 54)}${egmBalloonP(292, 84, '#ffd45c', .9, 36)}
        ${[['#ff8fb8', 'dot'], ['#8fc9ff', ''], ['#ffd45c', 'dot'], ['#7fd6a6', ''], ['#b99bff', 'dot'], ['#ffb36b', '']].map(([c, ch], i) => egmBlockP(6 + i * 19, 168, 18, c, ch)).join('')}
        ${[['#ffb36b', 'dot'], ['#8fc9ff', '']].map(([c, ch], i) => egmBlockP(25 + i * 38, 149, 18, c, ch)).join('')}
        ${egmBallP(150, 184, 10)}`},
      {name: '一直看著我們的玩具', at: [64, 95, 22], svg: () => `<rect width="300" height="200" fill="#f8e4cc"/>
        ${[[30, 110], [160, 20], [250, 104], [200, 70], [120, 116]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3" fill="#f0d2b0"/>`).join('')}
        <rect x="200" y="22" width="76" height="56" rx="4" fill="#d6ebff"/><rect x="236" y="22" width="4" height="56" fill="#f8e4cc"/>${tvCloud(206, 44, .5)}
        ${egmDiamondKiteP(160, 50, 1, '#b99bff')}
        ${tvSh('<rect x="12" y="42" width="100" height="6" rx="2"/>', '#c98f56', 1.400)}${tvSh('<rect x="12" y="92" width="100" height="6" rx="2"/>', '#c98f56', 1.400)}
        ${egmTeddyP(34, 24, .7)}${egmPigP(66, 31, .8)}${egmBlockP(84, 24, 17, '#7fd6a6', 'dot')}
        ${egmTrainP(18, 92, .85)}${egmTeddyP(98, 73, .65, '#ffb3c8')}
        ${egmPlanks(132)}
        <ellipse cx="196" cy="178" rx="92" ry="16" fill="#ffc2dc"/><ellipse cx="196" cy="178" rx="70" ry="10" fill="#ffd8e8"/>
        ${egmTeddyP(46, 150, 1.100)}${egmEggP(118, 172, .9)}${egmBallP(272, 176, 9)}`},
      {name: '打開木門就是山路', at: [26, 95, 22], svg: () => `<rect width="300" height="200" fill="#f8e4cc"/>
        <path d="M150 172V84a60 54 0 0 1 120 0v88z" fill="#d6ebff"/>
        ${egmPeakP(184, 150, 34, 58, '#b9c9b4', true)}${egmPeakP(240, 150, 40, 72, '#cfd9c4', true)}
        ${tvSh('<path d="M150 172V140c40-12 80-12 120 0v32z"/>', '#cdeeb4', 1.400)}
        <path d="M196 172c4-12 24-16 20-26h12c4 10-18 16-20 26z" fill="#f3e2c0"/>${egmSignP(254, 160, .55)}
        <path d="M150 172V84a60 54 0 0 1 120 0v88" fill="none" stroke="#c98f6b" stroke-width="7"/>
        ${tvSh('<path d="M150 174L118 184V72l32 10z"/>', '#c98f6b', 1.400)}
        <path d="M128 76v102M138 79v96" stroke="#9a6431" stroke-width="1.600"/><circle cx="143" cy="130" r="2.400" fill="#ffd45c"/>
        ${egmPlanks(172)}
        ${egmBalloonP(42, 40, '#ff9fc6', 1, 30)}${egmBlockP(86, 156, 16, '#ffd45c', 'dot')}${egmBlockP(90, 140, 14, '#8fc9ff')}`},
    ],
    lines: {
      sloth: ['玩具屋裡的玩具一直看著我。我看回去，它們都不眨眼睛，後來是我先眨了。', '我躺在地毯上，小熊就坐在我旁邊。我們一起發呆了好久。'],
      egg: ['玩具好多，我不想收。', '小熊一直看我，好吧，那我也看它。'],
      dog: ['汪！這顆球是我的！不是，是玩具屋的！可是我先咬到的！', '積木被我撞倒了！我再疊起來，汪，又倒了！'],
      moodeng: ['我在彈跳豬的臉旁邊跳，它好像也跟著在跳。我們跳一樣高。', '積木疊得好高，我跳上去，最上面那一塊掉下來了。'],
      nyanko: ['玩具屋的櫃子本大爺翻過了，連一顆糖都沒有。', '小火車的車廂剛好坐得下本大爺。開車吧。'],
      dino: ['我躲在玩具堆裡，大家以為我也是一個玩具。', '小熊的窗戶旁邊有一顆蛋。我把它抱下來了，它很輕。'],
      snoopy: ['一間玩具會看人的屋子。這一章我要寫得有一點點可怕。', '我坐在玩具屋的屋頂上，打字機放在煙囪旁邊。'],
      piggy: ['玩具屋裡有三隻小熊、一列小火車、十塊積木。我都數過了。', '那張彈跳豬的臉長得好像我。我跟它比了一下，我的鼻子比較大。'],
      platy: ['玩具屋裡有一個小浴缸，剛好是我的大小。我在裡面坐了好久。', '玩具們好像在看我。我跟它們說你好，說得很小聲。'],
    },
    duo: [
      ['dog', 'moodeng', '我們把積木疊到天花板！', '好，我負責跳上去放最上面那塊。'],
      ['sloth', 'dino', '欸，小熊是不是動了一下？', '嗯。我躲起來看它會不會再動。'],
      ['piggy', 'egg', '木門打開，外面就是山路。', '好遠。我在門口等你們。'],
      ['platy', 'egg', '玩具屋有一個小浴缸，蛋黃哥要不要也坐坐看？', '不要。旁邊的小床剛剛好。'],
    ]},
  egmquest: {name: '大冒險站', short: '大冒險站', country: '蛋蛋島', city: '第 10 站', fav: ['dog', 'snoopy'],
    stamp: '<path d="M2 21L9 9l4 6 3-4 6 10z" fill="none" stroke="currentColor" stroke-width="1.600" stroke-linejoin="round"/><path d="M9 9V2.500l5 2-5 2" fill="currentColor"/><path d="M9 9v.1" stroke="currentColor" stroke-width="1.600"/>',
    cards: [
      {name: '長長的山路', at: [40, 95, 22], svg: () => `<rect width="300" height="200" fill="#e3e9c8"/><rect width="300" height="110" fill="#e4eef7"/>${tvCloud(130, 20, .6)}
        ${egmPeakP(60, 112, 70, 66, '#cfd9c4')}${egmPeakP(210, 112, 96, 92, '#b9c9b4')}${egmPeakP(292, 112, 56, 56, '#cfd9c4')}
        ${tvSh('<path d="M0 110c80-14 200-14 300 0v90H0z"/>', '#dce6c4', 2)}
        ${tvSh('<path d="M150 200c-10-30 40-40 30-60s-40-20-20-36h10c-14 14 18 20 26 36s-30 34-14 60z"/>', '#f3e2c0', 1)}
        ${tvPine(246, 152, 1.100)}${tvPine(276, 164, .9)}${tvPine(22, 150, 1)}${tvPine(100, 136, .7)}
        ${egmSignP(214, 172, 1)}${egmRockP(262, 194, 14)}${egmRockP(30, 190, 10)}${egmRockP(196, 128, 8, '#e6dccb')}`},
      {name: '靠在山壁的梯子', at: [28, 95, 22], svg: () => `<rect width="300" height="200" fill="#e3e9c8"/><rect width="300" height="120" fill="#e4eef7"/>
        ${egmPeakP(70, 124, 60, 54, '#cfd9c4')}${tvPine(40, 124, .8)}${tvPine(110, 120, .6)}
        ${tvSh('<path d="M170 200V72l20-16h50l20 20 40-6V200z"/>', '#d8ccb8', 2)}
        <path d="M184 110h40M200 140h60M240 100h40M190 170h50" stroke="#c4b69c" stroke-width="2.400" stroke-linecap="round"/>
        ${tvSh('<path d="M0 170c60-6 120-6 180 0v30H0z"/>', '#dce6c4', 1.400)}
        ${egmLadderP(146, 190, 132)}${egmKeyP(208, 46, 1)}${egmEggP(266, 56, 1)}
        ${egmRockP(120, 194, 10)}${egmRockP(60, 196, 7)}`},
      {name: '積雪的山脊', at: [60, 95, 22], svg: () => `<rect width="300" height="200" fill="#f2f6fb"/><rect width="300" height="120" fill="#e4eef7"/>
        ${tvSh('<path d="M0 122L52 72l38 30 60-60 58 56 42-30 50 44V200H0z"/>', '#f7fbff', 2)}
        <path d="M150 42l58 56-30-6-28-24zM52 72l38 30-22-4zM250 68l50 44-26-8z" fill="#dbe6f2"/>
        ${egmTrophyP(150, 44, .9)}
        ${tvSh('<path d="M0 152c100-10 200-10 300 0v48H0z"/>', '#fff', 2)}
        ${egmTentP(66, 172, 1.100)}${tvPine(262, 176, 1, '#9cc8b0')}<path d="M254 140l8-12 8 12z" fill="#fff"/>${egmRockP(120, 190, 9, '#dbe6f2')}
        ${[[30, 40], [100, 30], [200, 20], [270, 40], [240, 120], [20, 110]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.400" fill="#fff"/>`).join('')}`},
    ],
    lines: {
      sloth: ['山路好長，我走一步停一下，然後再走一步。', '我爬梯子爬到一半，就在梯子上睡著了。'],
      egg: ['山路好長。可以躺著走嗎。', '爬到山頂了，獎盃亮得我眼睛好累。'],
      dog: ['汪！冒險要用跑的！我跑上山又跑下來，再跑上去一次！', '我找到寶藏鑰匙了！在山壁上面，我聞出來的！'],
      moodeng: ['我一路跳上山，每一塊石頭都踩過。', '梯子太慢了，我直接跳上山壁。差一點點就到了。'],
      nyanko: ['本大爺不爬山。你們去拿獎盃，本大爺在帳篷裡等。', '冠軍獎盃裡面沒有裝點心。本大爺檢查過了。'],
      dino: ['我躲在路牌後面，可是我的尾巴露出來了。', '山頂好冷，我把那顆蛋抱在懷裡，它就不冷了。'],
      snoopy: ['一條上山的路、一把梯子、一支寶藏鑰匙。這就是冒險故事。', '我是登山家，可是我要先在帳篷裡寫完這一頁再出發。'],
      piggy: ['路牌指著山頂。我照著走，一共轉了七個彎。', '梯子有十一階。我一階一階數上去，數到最上面。'],
      platy: ['山路好陡，我爬得好喘。大家停下來等我，還分我水喝。', '我們找到寶藏鑰匙了。是皮蛋找到的，可是牠讓我拿著。'],
    },
    duo: [
      ['dog', 'egg', '最後一段我們用跑的！', '你跑。我在後面慢慢走。'],
      ['snoopy', 'piggy', '這支鑰匙要開哪個寶箱呢？', '我記下來了，等找到寶箱再試。'],
      ['moodeng', 'nyanko', '山脊上積雪了，再過去就是雪地。', '那本大爺要先戴手套。'],
      ['dog', 'platy', '山路好陡！我跑上去，再跑下來接鴨比！', '皮蛋來回跑了好幾趟。我只走一趟，就跟牠一樣喘。'],
    ]},
  egmpark: {name: '遊樂園站', short: '遊樂園站', country: '蛋蛋島', city: '第 12 站', fav: ['egg', 'moodeng'],
    stamp: '<circle cx="12" cy="10" r="7" fill="none" stroke="currentColor" stroke-width="1.600"/><path d="M12 3v14M5 10h14M7 5l10 10M17 5L7 15" stroke="currentColor" stroke-width="1"/><path d="M12 10L7 22M12 10l5 12" stroke="currentColor" stroke-width="1.600" stroke-linecap="round"/>',
    cards: [
      {name: '彩旗下的入口', at: [50, 95, 22], svg: () => `<rect width="300" height="200" fill="#ffe4ef"/><rect width="300" height="110" fill="#fff4f8"/>
        ${egmFerrisP(150, 70, 44, 130)}
        ${tvSh('<path d="M0 130c100-10 200-10 300 0v70H0z"/>', '#ffd3e3', 2)}${tvSh('<path d="M0 142c30-8 60-6 90 4v54H0z"/>', '#f7fbff', 1.400)}
        ${egmGateP(150, 180, 82, 108)}${egmBuntingP(74, 226, 80, 9, 9)}
        ${egmBalloonP(34, 62, '#ff9fc6', 1.200, 50)}${egmBalloonP(264, 52, '#8fc9ff', 1.200, 58)}${egmBalloonP(286, 74, '#ffd45c', 1, 42)}`},
      {name: '坐著的旋轉木馬', at: [72, 95, 22], svg: () => `<rect width="300" height="200" fill="#ffe4ef"/><rect width="300" height="116" fill="#fff4f8"/>
        ${egmBuntingP(0, 300, 6, 8, 12)}
        ${tvSh('<path d="M0 150c100-8 200-8 300 0v50H0z"/>', '#ffd3e3', 2)}
        ${egmCarouselP(96, 184, 66)}
        ${egmBalloonP(276, 60, '#b99bff', 1.100, 40)}${egmBalloonP(254, 74, '#ff9fc6', 1, 34)}`},
      {name: '轉好高的摩天輪', at: [28, 95, 22], svg: () => `<rect width="300" height="200" fill="#d6edc6"/><rect width="300" height="130" fill="#ffeef5"/>
        <path d="M0 110Q36 50 72 92T150 80" fill="none" stroke="#ff9fc6" stroke-width="4" stroke-linecap="round"/>${[[16, 92], [40, 72], [96, 98], [126, 86]].map(([x, y]) => `<rect x="${x - 1.500}" y="${y}" width="3" height="${136 - y}" fill="#fff"/>`).join('')}
        ${egmFerrisP(206, 84, 64, 180)}
        ${tvSh('<path d="M0 136c100-8 200-8 300 0v64H0z"/>', '#cdeeb4', 2)}
        ${tvTree(272, 176, .9, egmC.leaf, egmC.leaf2)}${tvTree(296, 184, .7, egmC.leaf, egmC.leaf2)}
        ${egmBalloonP(120, 40, '#ffd45c', 1, 30)}`},
    ],
    lines: {
      sloth: ['旋轉木馬轉得慢慢的，跟我的速度剛好。', '摩天輪轉到最上面，我看到一排大樹，然後我就睡著了。'],
      egg: ['旋轉木馬是坐著的，這個可以。', '雲霄飛車太快了。我在下面揮手。'],
      dog: ['汪汪！每一個都要玩！雲霄飛車再坐一次！', '我追著氣球跑，跑了一整圈遊樂園！'],
      moodeng: ['我在旋轉木馬上跳，小馬也上上下下。我們一起跳。', '雲霄飛車往下衝的時候，我跳得比車廂還高。'],
      nyanko: ['遊樂園的棉花糖，本大爺一口氣吃了三支。', '摩天輪的車廂本大爺先挑。粉紅色那一台。'],
      dino: ['我躲在旋轉木馬的小馬後面，轉一圈就被找到了。', '摩天輪最上面那一台車廂裡，好像有一顆蛋。'],
      snoopy: ['我坐雲霄飛車的時候，假裝自己在開飛機。', '彩旗下面就是遊樂園。這一章的開頭我想好了。'],
      piggy: ['摩天輪一共有八台車廂，轉一圈要數到六十。', '大家的門票我先收好，等一下再一張一張還給大家。'],
      platy: ['坐雲霄飛車的時候，我把眼睛閉起來，像潛水一樣，就不怕了。', '旋轉木馬上有一隻木頭鴨子。我坐上去，覺得牠是我的遠房親戚。'],
    },
    duo: [
      ['egg', 'sloth', '旋轉木馬再坐一次。', '好，我們坐同一匹，然後一起轉。'],
      ['dog', 'moodeng', '我們去坐雲霄飛車！', '好！我坐最前面。'],
      ['nyanko', 'dino', '摩天輪轉到最上面了。', '我看到一排大樹，下一站就在那裡。'],
      ['piggy', 'platy', '雲霄飛車一圈是一分二十秒。', '我閉著眼睛數到八十，剛好停下來。'],
    ]},
  egmwood: {name: '森林站', short: '森林站', country: '蛋蛋島', city: '第 13 站', fav: ['sloth', 'dino'],
    stamp: '<ellipse cx="12" cy="13" rx="7" ry="8" fill="none" stroke="currentColor" stroke-width="1.600"/><circle cx="9.400" cy="11" r="2" fill="currentColor"/><circle cx="14.600" cy="11" r="2" fill="currentColor"/><path d="M6 7l1-4 3 3zM18 7l-1-4-3 3zM11 14l1 2 1-2z" fill="currentColor"/>',
    cards: [
      {name: '一排大樹', at: [50, 95, 22], svg: () => `<rect width="300" height="200" fill="#bfe0ae"/><rect width="300" height="100" fill="#d6edc6"/>
        ${[50, 140, 170, 250].map(x => tvTree(x, 130, .9, '#8ad6a0', '#a8e2b4')).join('')}
        ${tvSh('<path d="M0 128c100-8 200-8 300 0v72H0z"/>', '#a8d98a', 2)}
        ${[20, 84, 216, 280].map(x => tvTree(x, 156, 1.400, egmC.leaf, egmC.leaf2)).join('')}
        ${egmMushP(112, 188, 1)}${egmMushP(196, 192, .8, '#ffb36b')}${egmMushP(128, 194, .6)}${egmBushP(254, 198, .7)}${egmBushP(40, 196, .6)}`},
      {name: '林子裡的小木屋', at: [28, 95, 22], svg: () => `<rect width="300" height="200" fill="#bfe0ae"/><rect width="300" height="104" fill="#d6edc6"/>
        ${tvTree(140, 140, 1.200, egmC.leaf, egmC.leaf2)}${tvTree(296, 130, 1, egmC.leaf, egmC.leaf2)}
        ${tvSh('<path d="M0 132c100-8 200-8 300 0v68H0z"/>', '#a8d98a', 2)}
        ${egmFoxTailP(266, 160, 1, -30)}${egmCabinP(220, 172, 1)}${egmFoxHeadP(258, 146, .9)}
        ${egmOwlP(220, 94, .9)}
        ${egmMushP(150, 190, .9)}${egmMushP(290, 192, .7, '#ffb36b')}${egmBushP(100, 192, .6)}`},
      {name: '掛起燈泡的空地', at: [50, 95, 22], svg: () => `<rect width="300" height="200" fill="#a8cf96"/><rect width="300" height="120" fill="#5f6f8f"/>${tvStars(10)}
        ${tvTree(20, 150, 1.500, '#3f7a5a', '#4f8a68')}${tvTree(282, 150, 1.500, '#3f7a5a', '#4f8a68')}
        ${tvSh('<path d="M0 132c100-10 200-10 300 0v68H0z"/>', '#a8cf96', 2)}<ellipse cx="150" cy="170" rx="120" ry="24" fill="#c6e6b0"/>
        ${tvLights(40, 14, ['#fff3b0', '#ffd3e3', '#d6ebff'])}
        ${tvSh('<rect x="96" y="150" width="108" height="14" rx="3"/>', '#c98f56', 1.400)}
        ${egmFlies([[70, 100], [230, 92], [250, 130, 1.600], [44, 126, 1.600], [180, 110, 1.400]])}${egmMushP(30, 192, .8)}`},
    ],
    lines: {
      sloth: ['我們三個一起走，走慢一點就不怕了。', '貓頭鷹在屋頂上看我。我們比賽誰先閉眼睛，我輸了。'],
      egg: ['後面好黑。算了，你在就好。', '香菇好大，躺在旁邊剛剛好。'],
      dog: ['汪！我聞到狐狸的味道！在小木屋後面！', '我跑到大樹下面，橡實掉下來，打到我的頭了！'],
      moodeng: ['我在香菇上面跳，香菇軟軟的，會把我彈回來。', '樹葉一片一片掉下來，我跳起來一片一片接住。'],
      nyanko: ['小木屋裡有一點烤餅乾的味道。本大爺先進去看看。', '狐狸本大爺不怕。是它先跑走的。'],
      dino: ['我躲在大樹後面，貓頭鷹一直看著我那邊。', '森林好暗，我身上的點點看不太到。剛好可以躲。'],
      snoopy: ['一片很暗的森林、一隻貓頭鷹、一間小木屋。我要寫成睡前故事。', '林子裡掛起燈泡，那裡好像在準備一場音樂會。'],
      piggy: ['這一排大樹我數過了，前面四棵，後面四棵。', '螢火蟲一共有五隻。牠們一直飛，我數了三次才數對。'],
      platy: ['森林裡剛下過雨，葉子上都是水珠。我走過去，每一片都滴我一下。', '小木屋旁邊有一個小水塘。晚上燈泡亮起來，水裡也亮亮的。'],
    },
    duo: [
      ['sloth', 'egg', '後面好黑喔。', '嗯。靠近一點就好。'],
      ['dog', 'dino', '狐狸跑去小木屋後面了！', '我從另一邊繞過去。'],
      ['snoopy', 'moodeng', '燈泡亮了，空地變成舞台了。', '那我先上去跳一段。'],
      ['sloth', 'platy', '小木屋的床好小。', '我們擠在一起睡。我的尾巴露在外面，晚上有點冷。'],
    ]},
};

/* ---------- 放進旅行的資料表：tier 5 = 蛋蛋島（跟第一批、第二批一樣） ---------- */
Object.keys(EGM_B3_TRIP).forEach(p => {
  if (TV_PLACES[p]) { console.warn('[eggtrip3] 旅行地點已經有了，跳過', p); return; }
  const a = EGM_B3_TRIP[p], sv = EGM_B3_SV[p];
  TV_PLACES[p] = {name: a.name, short: a.short, country: a.country, city: a.city, stamp: a.stamp, tier: 5, egg: 1, fav: a.fav, sv: Object.keys(sv), dir: `坐船去${a.country}`};
  TV_CARDS[p] = a.cards; TV_LINES[p] = a.lines; TV_DUO[p] = a.duo;
  Object.keys(sv).forEach(k => {
    if (TV_SOUV[k]) { console.warn('[eggtrip3] 土產 id 已經有了，跳過', k); return; }
    const s = sv[k];
    TV_SOUV[k] = {name: s.name, unit: s.unit || '一個', from: p, vb: s.vb, w: s.w, svg: s.svg};
    FURN[tvSouvId(k)] = {room: 'tv', name: s.name, gift: 1, souv: 1, vb: s.vb, w: s.w, svg: s.svg};
  });
});
// 土產回憶：每件兩句，同一間醒著的娃娃說（先挑去過那裡的），所以不寫成某一隻的口氣
const EGM_B3_MEMO = {
  egmteddy: ['玩具屋帶回來的發條小熊。轉一轉鑰匙，它會走三步。', '那天它一直看著我們，現在換我們一直看著它。'],
  egmabc: ['玩具屋地上撿到的字母積木。那天積木倒了好幾次。', '最後還是疊起來了，最上面那一塊是黃色的。'],
  egmkey: ['大冒險站山壁上找到的寶藏鑰匙。還不知道要開哪個寶箱。', '那天爬到山頂，鑰匙在太陽下面一直發亮。'],
  egmmap: ['大冒險站的冒險地圖。上面畫著山路、梯子和山頂。', '地圖上那個叉叉，就是我們找到鑰匙的地方。'],
  egmpony: ['遊樂園站旋轉木馬上的小馬。那天轉了好多圈。', '拿著它，好像還聽得到旋轉木馬的音樂。'],
  egmticket: ['坐摩天輪的門票。那天轉到最上面，看得到一排大樹。', '門票一直留著，捨不得丟。'],
  egmfox: ['森林站的小狐狸布偶。那天真的狐狸一直躲在小木屋後面。', '晚上把它放在旁邊，就不怕黑了。'],
  egmfirefly: ['森林站的螢火蟲小罐。那天我們看完螢火蟲，就讓牠們飛回林子裡了。', '罐子裡放了一顆小燈泡，晚上亮起來，跟那天的林子一樣。'],
};
window.TV_EGG = window.TV_EGG || {};
Object.keys(EGM_B3_SV).forEach(p => { window.TV_EGG[p] = window.TV_EGG[p] || {}; window.TV_EGG[p].memo = Object.assign({}, window.TV_EGG[p].memo, ...Object.keys(EGM_B3_SV[p]).filter(k => EGM_B3_MEMO[k]).map(k => ({[k]: EGM_B3_MEMO[k]}))); });
// 蛋蛋島的地方照站重排（第 1～13 站、再接 B 的第 27～40 站）：做法跟 js/eggtrip2.js 最後一段一樣
{
  const no = x => parseInt(String(TV_PLACES[x].city).replace(/\D/g, ''), 10) || 0;
  const eg = Object.keys(TV_PLACES).filter(x => TV_PLACES[x].egg).sort((a, b) => no(a) - no(b));
  eg.forEach(x => { const v = TV_PLACES[x]; delete TV_PLACES[x]; TV_PLACES[x] = v; });
}
