/* ================= 小怪的臉（1203-130，2026-12-21） =================
   使用者：「小怪長得太像了，尤其是眼睛的部分」。原本 24 隻都用同一個 advEye（黑眼珠、兩個亮點），看起來像同一張臉換身體。
   這一份每隻換一種眼睛（同一種最多兩隻），嘴、腮紅、表情跟著換；身體的輪廓、配色、紙雕畫法沒動。
   12/21 使用者看過樣張：泥巴丸子改成兩隻長橢圓眼（原本一隻被泥巴糊住，看起來可怕）；荷葉小青蛙改了三次，最後選正面圓滾滾、圓亮大眼睛。
   js/advdoor.js 載入順序：advdata → adv → advface（這個，蓋掉 ADV_ART 的 24 隻）→ advmud（泥巴地）→ advfx。 */
/* ---------- 臉的小工具（12/20 重畫：每一隻換一種眼睛，原本的 advEye 只留給雨滴蝌蚪） ---------- */
function advN(v){ return +(+v).toFixed(2); }
// 小黑豆眼：一顆黑豆加一個小亮點
function advBean(x, y, r = 2.4){ return `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${advN(r * 1.15)}" fill="${ADV_INK}"/><circle cx="${advN(x + r * .35)}" cy="${advN(y - r * .45)}" r="${advN(r * .34)}" fill="#fff"/>`; }
// 會亂轉的塑膠眼（襪子精）：白圓圈，黑眼珠往 (px, py) 偏
function advGoog(x, y, r, px, py){ return `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" stroke="${ADV_INK}" stroke-width="1.1"/><circle cx="${advN(x + px)}" cy="${advN(y + py)}" r="${advN(r * .46)}" fill="${ADV_INK}"/>`; }
// 鈕扣眼：一顆小鈕扣，四個洞，線縫成叉叉
function advBtnEye(x, y, r, c, th){ const k = r * .34, h = [[-k, -k], [k, -k], [k, k], [-k, k]];
  return `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/><circle cx="${x}" cy="${y}" r="${advN(r * .78)}" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width=".7"/>` +
    advLine(`M${advN(x - k)} ${advN(y - k)}L${advN(x + k)} ${advN(y + k)}M${advN(x + k)} ${advN(y - k)}L${advN(x - k)} ${advN(y + k)}`, th, 1.3) +
    h.map(([a, b]) => `<circle cx="${advN(x + a)}" cy="${advN(y + b)}" r="${advN(r * .14)}" fill="${ADV_INK}" opacity=".5"/>`).join(''); }
// 漩渦眼（暈頭轉向）
function advSwirl(x, y, r, w = 1.3){ let d = ''; for (let i = 0; i <= 26; i++){ const t = i * .42, q = r * i / 26; d += (i ? 'L' : 'M') + advN(x + Math.cos(t) * q) + ' ' + advN(y + Math.sin(t) * q); } return advLine(d, ADV_INK, w); }
// 愛心眼
function advHeart(x, y, s, c){ return `<path d="M0 3C-4.2 0 -4.2 -3.6 -2 -3.7C-.8 -3.8 0 -2.8 0 -2C0 -2.8 .8 -3.8 2 -3.7C4.2 -3.6 4.2 0 0 3Z" fill="${c}" transform="translate(${x} ${y}) scale(${s})"/><circle cx="${advN(x - s * 1.6)}" cy="${advN(y - s * 1.8)}" r="${advN(s * .6)}" fill="#fff" opacity=".8"/>`; }
// 有眼皮的半開眼：上面一半被眼皮蓋住（skin 是眼皮的顏色）
function advLid(x, y, rx, ry, skin, k = .15){ const top = y - ry * k;
  return `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${ADV_INK}"/><circle cx="${advN(x + rx * .3)}" cy="${advN(y + ry * .25)}" r="${advN(rx * .3)}" fill="#fff"/>` +
    `<path d="M${advN(x - rx - .8)} ${advN(y - ry - .8)}H${advN(x + rx + .8)}V${advN(top)}Q${x} ${advN(top + ry * .3)} ${advN(x - rx - .8)} ${advN(top)}Z" fill="${skin}"/>` +
    advLine(`M${advN(x - rx - .6)} ${advN(top)}Q${x} ${advN(top + ry * .3)} ${advN(x + rx + .6)} ${advN(top)}`, ADV_INK, 1.5); }
// 半月眼：下半圓，上面平的（老爺爺那種瞇著笑）
function advHalf(x, y, r){ return `<path d="M${advN(x - r)} ${y}A${r} ${r} 0 0 0 ${advN(x + r)} ${y}Z" fill="${ADV_INK}"/><circle cx="${advN(x + r * .3)}" cy="${advN(y + r * .42)}" r="${advN(r * .24)}" fill="#fff"/>`; }
// 複眼：一大顆，上面一格一格的小點
function advMany(x, y, rx, ry, c, dot){ let o = `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}"/>`;
  for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++){ const px = x + i * rx * .38 + (j % 2 ? rx * .19 : 0), py = y + j * ry * .34;
    if (((px - x) / rx) ** 2 + ((py - y) / ry) ** 2 < .7) o += `<circle cx="${advN(px)}" cy="${advN(py)}" r="${advN(rx * .11)}" fill="${dot}"/>`; }
  return o + `<ellipse cx="${advN(x - rx * .3)}" cy="${advN(y - ry * .42)}" rx="${advN(rx * .34)}" ry="${advN(ry * .2)}" fill="#fff" opacity=".85" transform="rotate(-25 ${advN(x - rx * .3)} ${advN(y - ry * .42)})"/>`; }
// 橫的瞳孔（青蛙）：金色的眼睛，中間一條橫的黑線
function advSlit(x, y, r){ return `<circle cx="${x}" cy="${y}" r="${r}" fill="#f2c94c" stroke="${ADV_INK}" stroke-width="1"/><ellipse cx="${x}" cy="${y}" rx="${advN(r * .72)}" ry="${advN(r * .26)}" fill="${ADV_INK}"/><circle cx="${advN(x + r * .38)}" cy="${advN(y - r * .45)}" r="${advN(r * .22)}" fill="#fff"/>`; }
// 黑眼珠在白眼睛裡（眼柄上的、一隻眼睛的）：px, py 是看的方向
function advBall(x, y, r, px, py, iris){ return (iris ? `<circle cx="${advN(x + px)}" cy="${advN(y + py)}" r="${advN(r * .62)}" fill="${iris}"/>` : '') + `<circle cx="${advN(x + px)}" cy="${advN(y + py)}" r="${advN(r * .36)}" fill="${ADV_INK}"/><circle cx="${advN(x + px + r * .2)}" cy="${advN(y + py - r * .2)}" r="${advN(r * .14)}" fill="#fff"/>`; }
// 泥巴地的兩個小工具（泥巴丸子的腳印、螃蟹的肥皂泡泡），mud_sample.js 也有同一份
function advPaw(x, y, s = 1){ return advEll(x, y, 2.4 * s, 1.8 * s) + advEll(x - 2.2 * s, y - 2.6 * s, .9 * s, .9 * s) + advEll(x, y - 3.3 * s, .9 * s, .9 * s) + advEll(x + 2.2 * s, y - 2.6 * s, .9 * s, .9 * s); }
function advBub(x, y, r){ return `<circle cx="${x}" cy="${y}" r="${r}" fill="#eef8ff" fill-opacity=".55" stroke="#8fcbe8" stroke-width="${Math.max(.8, r * .14).toFixed(2)}"/><path d="M${(x - r * .62).toFixed(1)} ${(y - r * .1).toFixed(1)}a${(r * .64).toFixed(1)} ${(r * .64).toFixed(1)} 0 0 1 ${(r * .5).toFixed(1)} ${(-r * .5).toFixed(1)}" fill="none" stroke="#fff" stroke-width="${Math.max(.7, r * .16).toFixed(2)}" stroke-linecap="round"/>`; }

Object.assign(ADV_ART, {
  dust: () => advGround(28) + advPaper([
    {d: advBlob(80, 72, 8.5, 9, 2.6), c: '#e6e0ef', sh: 1},
    {d: advEll(27, 36, 12, 12), c: '#e6e0ef', sh: 1, clip: [{d: advEll(29, 38, 7, 7), c: '#f6b3cf'}]},
    {d: advEll(73, 36, 12, 12), c: '#e6e0ef', sh: 1, clip: [{d: advEll(71, 38, 7, 7), c: '#f6b3cf'}]},
    {d: advEll(39, 88, 7.5, 4), c: '#cfc5e0'}, {d: advEll(61, 88, 7.5, 4), c: '#cfc5e0'},
    {d: advBlob(50, 63, 26, 18, 3.6), c: '#e6e0ef', sh: 1, hl: [37, 50, 7, 4.5, -20], clip: [{d: advEll(50, 80, 14, 9), c: '#f5f0f8'}]},
    {d: advBlob(46, 39, 5, 7, 1.6) + advBlob(54, 37, 5.4, 7, 1.6), c: '#e6e0ef'},
    {d: advEll(31, 74, 5, 4, -20), c: '#d8cfe6'}, {d: advEll(69, 74, 5, 4, 20), c: '#d8cfe6'},
    {d: advEll(21, 86, 3.4, 3), c: '#d8cfe6'}, {d: advEll(84, 88, 2.6, 2.3), c: '#d8cfe6'},
  ]) + `${advBean(42, 58, 3)}${advBean(58, 58, 3)}<ellipse cx="50" cy="64.4" rx="2.4" ry="1.8" fill="#f08cb4"/>
    <path d="M47.6 67.2h4.8v3.4q-2.4 .9 -4.8 0Z" fill="#fff" stroke="#2b2240" stroke-width=".9"/>${advLine('M50 66.2v4.4', ADV_INK, .9)}${advLine('M41 64.6l-9 -2.2M41 67l-9 .8M59 64.6l9 -2.2M59 67l9 .8', '#b8acc9', 1)}
    <g fill="#fff"><path d="${advStar(13, 46, 4, 1.4)}"/><path d="${advStar(88, 46, 3, 1)}" fill="#f6b3cf"/><circle cx="18" cy="62" r="1.5"/></g>`,

  sock: () => advGround(26) + `<g transform="rotate(-4 44 92)">` + advPaper([
    {d: 'M30 90L30 49Q30 22 55 20L80 21Q96 22 96 37Q96 51 81 52L61 53Q58 59 58 67L58 90Q44 94 30 90Z', c: '#fff4e6', sh: 1, hl: [38, 52, 3, 10],
      clip: [{d: 'M20 68H70V96H20Z', c: '#ffd9e6'}, {d: 'M20 72H70V76.5H20Z M20 81H70V85.5H20Z', c: '#ff8fb4'},
        {d: advEll(34, 25, 14, 12), c: '#ffb3cc'}, {d: advEll(96, 37, 14, 18), c: '#ffb3cc'}]},
    {d: 'M97 35Q86 38.5 74 38Q85 47 96 42Z', c: '#c4567c'},
    {d: 'M95 41.5Q88 45 81 42Q88 44.5 95 41.5Z', c: '#ff8fb4'},
    {d: 'M80 38.6L82.4 43L84.6 38.4Z', c: '#fff'},
    {d: 'M45 94Q47 98 51 99', c: '#ff8fb4', w: 1.6},
  ]) + `${advGoog(61.4, 32, 5.2, -1.8, 2)}${advGoog(74.4, 30, 4.4, 1.6, -1.4)}<ellipse cx="58" cy="42" rx="4" ry="2.3" fill="#ff8fb4" opacity=".7"/></g>
    <g fill="#b8b0a2" opacity=".7"><path d="M8 40q3 -4 0 -8q-3 -4 0 -8" fill="none" stroke="#b8b0a2" stroke-width="1.6" stroke-linecap="round"/></g>`,

  button: () => advGround(30) + advPaper([
    {d: 'M28 64L14 58M27 74L12 76M32 82L22 90M72 64L86 58M73 74L88 76M68 82L78 90', c: '#6f6a8a', w: 4, sh: 1},
    {d: 'M44 34Q40 22 30 18M56 34Q60 22 70 18', c: '#e8687c', w: 2.6},
    {d: advEll(29, 17, 3.6, 3.6) + advEll(71, 17, 3.6, 3.6), c: '#e8687c', sh: 1},
    {d: advEll(50, 60, 29, 28), c: '#c3c0da', sh: 1, hl: [36, 42, 8, 4.5, -30],
      clip: [{d: advEll(50, 60, 22, 21), c: '#aeaacb'}, {d: advEll(50, 60, 19.6, 18.6), c: '#d4d1e8'}]},
    {d: advEll(42, 53, 6.4, 6.4) + advEll(58, 53, 6.4, 6.4), c: '#fffdf8'},
    {d: advEll(43.5, 67, 3.2, 3.4) + advEll(56.5, 67, 3.2, 3.4), c: '#5c5878'},
  ]) + `${advBtnEye(42, 53, 4.6, '#6c84c8', '#e8687c')}${advBtnEye(58, 53, 4.6, '#6c84c8', '#e8687c')}<path d="${advStar(84, 34, 3.6, 1.3)}" fill="#fff"/>`,

  sugar: () => advGround(36) + advPaper([
    {d: advEll(10, 86, 4, 3) + advEll(18, 86, 4, 3) + advEll(52, 84, 4, 3) + advEll(60, 84, 4, 3) + advEll(70, 85, 4.4, 3.2) + advEll(84, 85, 4.4, 3.2), c: '#e0b25a'},
    {d: advRect(14, 76, 16, 4.4), c: '#fff6e2', sh: 1, t: 'rotate(-10 14 76)', clip: [{d: advEll(10, 72, 1.8, .9, 30) + advEll(18, 79, 1.8, .9, -20), c: '#ff8fb4'}]},
    {d: advRect(26, 63, 18, 5), c: '#ffe7b0', sh: 1, t: 'rotate(-18 26 63)', clip: [{d: advEll(22, 60, 2, 1, 40) + advEll(30, 67, 2, 1, -10), c: '#6cb8e6'}]},
    {d: advRect(42, 57, 19, 5.2), c: '#fff6e2', sh: 1, clip: [{d: advEll(37, 54, 2, 1, -30) + advEll(46, 61, 2, 1, 20), c: '#ff8fb4'}, {d: advEll(45, 52, 1.6, .9, 60), c: '#7cc46a'}]},
    {d: advRect(56, 66, 20, 5.4), c: '#ffe7b0', sh: 1, t: 'rotate(14 56 66)', clip: [{d: advEll(52, 62, 2, 1, 10) + advEll(60, 71, 2, 1, -40), c: '#6cb8e6'}]},
    {d: 'M69 46Q65 36 59 31M85 45Q89 35 95 30', c: '#c98a2a', w: 2.2},
    {d: advEll(59, 30, 4, 4), c: '#ff8fb4', sh: 1}, {d: advEll(95, 29, 4, 4), c: '#6cb8e6', sh: 1},
    {d: advRect(77, 61, 34, 9), c: '#fff6e2', sh: 1, hl: [67, 51, 4.4, 2.4],
      clip: [{d: 'M58 38H96V49Q93 54 90 49.5Q87 57 83 50Q80 54.5 76 50Q72 56 68.5 49.5Q65 53 61 49Q59.5 51 58 49Z', c: '#f2b33d'}]},
  ]) + `${advLine('M67.6 64.4q2.9 -4.2 5.8 0M80.6 64.4q2.9 -4.2 5.8 0', ADV_INK, 2.2)}${advBlush(65, 89, 70, 3.6)}
    <path d="M73 69.4q4 4 8 0z" fill="${ADV_INK}"/><path d="M75.2 71q.4 5.4 3 4.4q1.8 -.8 .6 -4.6z" fill="#ff8fb4" stroke="#e0628e" stroke-width=".6"/>`,

  drop: () => advGround(26) + advPaper([
    {d: 'M56 70Q74 78 85 66Q93 56 89 42Q98 51 97 63Q95 81 77 86Q64 88 54 80Z', c: '#8ccbee', sh: 1, clip: [{d: 'M86 48Q94 56 92 66Q88 76 78 80Q90 70 86 48Z', c: '#c6e7f8'}]},
    {d: advEll(32, 86, 5, 3) + advEll(52, 87, 5, 3), c: '#6cb8e6'},
    {d: 'M46 18Q57 33 63 49Q68 62 62 73Q54 84 42 84Q28 83 24 70Q21 57 30 44Q38 31 46 18Z', c: '#a8dcf6', sh: 1, hl: [34, 46, 3.6, 8, 25],
      clip: [{d: advEll(43, 76, 14, 8), c: '#e2f4fd'}]},
    {d: 'M12 26q4 6 0 8.6q-4 -2.6 0 -8.6Z M84 18q3.4 5 0 7.4q-3.4 -2.4 0 -7.4Z', c: '#a8dcf6', sh: 1},
  ]) + `${advEye(36, 59, 5, 6.2, '#3f7fb0')}${advEye(52, 59, 5, 6.2, '#3f7fb0')}${advBlush(29, 59, 67, 3.8)}
    <ellipse cx="44" cy="69.6" rx="2.6" ry="2.8" fill="${ADV_INK}"/><ellipse cx="44" cy="70.8" rx="1.5" ry="1.2" fill="#ff8fb4"/>`,

  hog: () => advGround(34) + advPaper([
    ...[[-168, '#d9663a', 1], [-150, '#f2b33d', 1.1], [-128, '#e8873a', 1.15], [-104, '#7cc46a', 1.1], [-80, '#d9663a', 1.15], [-56, '#f2b33d', 1.05], [-34, '#e8873a', .95]]
      .map(([a, c, s]) => advLeaf(44 + Math.cos(a * Math.PI / 180) * 22, 66 + Math.sin(a * Math.PI / 180) * 18, a + 90, c, s)),
    ...[[-150, '#e8873a'], [-122, '#d9663a'], [-94, '#f2b33d'], [-66, '#9bd36f'], [-42, '#d9663a']]
      .map(([a, c]) => advLeaf(46 + Math.cos(a * Math.PI / 180) * 14, 66 + Math.sin(a * Math.PI / 180) * 11, a + 90, c, .9)),
    {d: advEll(32, 85, 6.4, 3.6) + advEll(64, 85, 6.4, 3.6), c: '#c9a074'},
    {d: 'M16 72Q16 50 44 49Q66 49 77 58Q88 60 93 66Q94 74 83 77Q73 83 48 83H26Q16 83 16 72Z', c: '#f3dcb6', sh: 1,
      clip: [{d: advEll(82, 69, 15, 10), c: '#fff1dc'}, {d: 'M14 52Q30 62 44 58Q40 70 46 86H10Z', c: '#e8c48f'}]},
    {d: advEll(64, 54, 4.6, 5.4, -10), c: '#f3dcb6', sh: 1, clip: [{d: advEll(64.4, 55, 2.4, 3, -10), c: '#ffb3cc'}]},
    advLeaf(68, 50, 30, '#7cc46a', .7),
  ]) + `<ellipse cx="93" cy="66.4" rx="3.4" ry="3" fill="${ADV_INK}"/><circle cx="92.2" cy="65.4" r="1" fill="#fff"/>
    ${advLid(74, 63, 3.2, 4.2, '#f3dcb6', .05)}<ellipse cx="78" cy="72" rx="4" ry="2.3" fill="#ff9cc0" opacity=".7"/>${advLine('M84 73q3 2.6 6 0')}`,

  plane: () => advGround(24) + advPaper([
    {d: 'M8 42h12M4 52h11M9 62h11', c: '#c9c2d8', w: 2.4},
    {d: 'M22 52L6 42L13 52L4 61Z', c: '#d8d0f2', sh: 1},
    {d: 'M20 52L92 24L58 72Z', c: '#e6e0f5', sh: 1},
    {d: 'M58 72L50 86L47 59Z', c: '#c9bff0', sh: 1},
    {d: 'M20 52L92 24L47 59Z', c: '#fffdf8', sh: 1, hl: [44, 47, 10, 2.2, -21],
      clip: [{d: 'M28 47l12 -4.6l3.6 9.4l-12 4.6Z', c: '#9d8fe0'}, {d: advStar(35.8, 49.2, 3, 1.3), c: '#ffd36e'}]},
    {d: 'M47 59L92 24', c: '#d8d0f2', w: 1.4},
    {d: 'M92 24L99 25.4L93 29Z', c: '#f2b33d', sh: 1},
  ]) + `${advLine('M62 45.4L91 30', '#7a5ea8', 2.4)}${[[71.6, 40.4], [82.4, 36]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4.8" fill="#d8eefa" stroke="#7a5ea8" stroke-width="1.7"/>${advBean(x, y + .4, 1.7)}<path d="M${x - 2.8} ${y - 1}a3 3 0 0 1 2.4 -2.2" fill="none" stroke="#fff" stroke-width="1" stroke-linecap="round"/>`).join('')}${advLine('M74.6 48.4q1 -1.2 2 0t2 0', ADV_INK, 1.2)}
    <g fill="#ffd36e"><path d="${advStar(28, 30, 3.2, 1.2)}"/><path d="${advStar(16, 76, 2.4, .9)}"/></g>`,

  shroom: () => { const g = 'ag' + (advUid++); return `<defs><radialGradient id="${g}"><stop offset="0" stop-color="#e4dcff" stop-opacity=".9"/><stop offset="1" stop-color="#e4dcff" stop-opacity="0"/></radialGradient></defs>
    <circle cx="50" cy="48" r="46" fill="url(#${g})"/>` + advGround(24) + advPaper([
    {d: advLeaf(34, 90, -40, '#7cc46a', .6).d, c: '#7cc46a', t: 'translate(34 90) rotate(-40) scale(.6)'},
    {d: advLeaf(67, 90, 36, '#9bd36f', .55).d, c: '#9bd36f', t: 'translate(67 90) rotate(36) scale(.55)'},
    {d: advEll(29, 70, 6, 4, -35) + advEll(71, 70, 6, 4, 35), c: '#fff5e6', sh: 1},
    {d: 'M35 52Q31 76 37 88H63Q69 76 65 52Z', c: '#fff5e6', sh: 1, clip: [{d: advEll(50, 92, 20, 8), c: '#ece0cc'}]},
    {d: 'M9 50Q9 15 50 13Q91 15 91 50Q72 59 50 56Q28 59 9 50Z', c: '#b7a6ff', sh: 1, t: 'rotate(-7 50 40)', hl: [30, 26, 8, 3.6, -30],
      clip: [{d: advEll(33, 33, 5.6, 5.6) + advEll(57, 25, 4.4, 4.4) + advEll(74, 38, 6, 6) + advEll(48, 44, 3.4, 3.4) + advEll(20, 46, 3, 3), c: '#fff7c2'},
        {d: 'M0 50Q30 60 50 56Q70 60 100 48V70H0Z', c: '#9583ea'}]},
  ]) + `${[43.5, 56.5].map(x => `<circle cx="${x}" cy="67" r="5.4" fill="#fff3a8" opacity=".45"/><ellipse cx="${x}" cy="67" rx="3.4" ry="4.2" fill="#5b4a9a"/><ellipse cx="${x}" cy="67.6" rx="1.7" ry="2.3" fill="#fff3a8"/>`).join('')}<ellipse cx="50" cy="75" rx="1.3" ry="1.1" fill="${ADV_INK}"/>
    <g fill="#fff7c2"><circle cx="14" cy="22" r="2"/><circle cx="88" cy="70" r="1.6"/><circle cx="84" cy="16" r="1.4"/><circle cx="12" cy="66" r="1.2"/></g>`; },

  pillow: () => advGround(40) + advPaper([
    {d: advEll(10, 64, 6.5, 10, 15), c: '#f4f0ff', sh: 1}, {d: advEll(90, 64, 6.5, 10, -15), c: '#f4f0ff', sh: 1},
    {d: advEll(20, 24, 9, 9), c: '#f4f0ff', sh: 1, clip: [{d: advEll(21, 25, 4.6, 4.6), c: '#c7bcf5'}]},
    {d: 'M14 40Q10 28 22 26Q50 20 78 26Q90 28 86 40Q90 62 86 84Q88 92 78 90Q50 94 22 90Q12 92 14 84Q10 62 14 40Z', c: '#f4f0ff', sh: 1, hl: [27, 36, 8, 3.6, -8],
      clip: [{d: advStar(39, 79, 5.4) + advStar(60, 83, 4.2) + advStar(51, 71, 3.2), c: '#c7bcf5'}]},
    {d: advEll(15, 28, 3.6, 3.6) + advEll(85, 28, 3.6, 3.6) + advEll(15, 89, 3.6, 3.6) + advEll(85, 89, 3.6, 3.6), c: '#9d8fe0'},
    {d: 'M26 31Q29 9 52 7Q75 5 87 19Q95 29 93 41Q87 33 81 29Q75 25 69 28Z', c: '#9d8fe0', sh: 1,
      clip: [{d: advStar(44, 18, 3.2) + advStar(62, 13, 2.6) + advStar(80, 24, 2.4), c: '#c7bcf5'}]},
    {d: 'M24 29Q47 22 71 25L72 32Q47 29 25 36Z', c: '#fffdf8', sh: 1},
    {d: advStar(93, 44, 7.4), c: '#ffd36e', sh: 1},
  ]) + `${advLine('M30 52q6 4.8 12 0M58 52q6 4.8 12 0M31.4 54.6l-2.2 2.4M36 56.6v3M40.6 54.6l2.2 2.4M59.4 54.6l-2.2 2.4M64 56.6v3M68.6 54.6l2.2 2.4', ADV_INK, 2)}${advBlush(26, 74, 63, 5)}
    <ellipse cx="46" cy="67" rx="2.6" ry="2" fill="${ADV_INK}"/><circle cx="57" cy="64" r="5" fill="#eef8ff" fill-opacity=".7" stroke="#9cc8ec" stroke-width="1"/><path d="M54 62.4a3.4 3.4 0 0 1 2.4 -2.4" fill="none" stroke="#fff" stroke-width="1" stroke-linecap="round"/>
    ${advLine('M4 10h6l-6 7h6M3 0h4l-4 4.6h4', '#9d8fe0', 2)}`,

  snow: () => advGround(30) + advPaper([
    {d: 'M2 90Q10 84 18 88Q26 92 34 86Q37 84 40 85L40 92Q34 96 26 95Q14 93 2 95Z', c: '#f4f8ff', sh: 1, clip: [{d: advEll(14, 94, 14, 3), c: '#dbe9f6'}]},
    {d: advEll(38, 32, 8, 8) + advEll(72, 32, 8, 8), c: '#f4f8ff', sh: 1, clip: [{d: advEll(38.6, 33.6, 4.4, 4.4) + advEll(71.4, 33.6, 4.4, 4.4), c: '#ffc4d8'}]},
    {d: advEll(45, 89, 6.6, 3.8) + advEll(66, 89, 6.6, 3.8), c: '#dbe9f6'},
    {d: advBlob(55, 61, 28, 16, 2), c: '#f4f8ff', sh: 1, hl: [40, 46, 8, 5, -25],
      clip: [{d: advEll(55, 84, 30, 13), c: '#dbe9f6'}, {d: advEll(31, 66, 3, 2.2) + advEll(79, 70, 2.6, 2) + advEll(70, 45, 2.2, 1.6), c: '#e6eff9'}]},
    {d: 'M40 33Q42 17 57 15Q72 14 75 27Q76 33 70 34Q55 30 40 33Z', c: '#e2504f', sh: 1,
      clip: [{d: 'M38 24H80V27H38Z M38 18H80V20.6H38Z', c: '#c43c43'}]},
    {d: advEll(77, 20, 4.2, 7, 35), c: '#e2504f', sh: 1, clip: [{d: 'M70 18H86V20.4H70Z', c: '#c43c43'}]},
    {d: 'M38 34Q55 28 73 33L73 38Q55 33.6 38 39Z', c: '#fff4e6', sh: 1, clip: [{d: 'M36 35H76V36.4H36Z', c: '#ff8fb4'}]},
  ]) + `${advLine('M42.6 54.8l5.4 3l-5.4 3M67.4 54.8l-5.4 3l5.4 3', ADV_INK, 2.2)}${advBlush(37, 73, 65, 4.2)}
    <path d="M49.6 62.6h10.8q-.4 6.6 -5.4 6.6q-5 0 -5.4 -6.6Z" fill="${ADV_INK}"/><ellipse cx="55" cy="67.4" rx="2.8" ry="1.4" fill="#ff8fb4"/>
    <g stroke="#9cc8ec" stroke-width="1.3" stroke-linecap="round"><path d="M10 40v10M5 45h10M6.5 41.5l7 7M13.5 41.5l-7 7"/><path d="M90 52v6M87 55h6M88 53l4 4M92 53l-4 4"/></g>
    <g fill="#fff"><circle cx="22" cy="60" r="1.6"/><circle cx="92" cy="74" r="1.3"/><circle cx="16" cy="76" r="1.1"/></g>`,

  cone: () => advGround(28) + advPaper([
    {d: advEll(36, 88, 6, 3.4) + advEll(64, 88, 6, 3.4), c: '#8a5a3c'},
    {d: 'M50 6Q47 14 50 20M50 8Q56 10 58 16M50 9Q44 10 42 15', c: '#6aa860', w: 2.2},
    {d: advEll(50, 56, 27, 33), c: '#a8693f', sh: 1, hl: [38, 34, 6, 4, -25],
      clip: [
        ...[30, 42, 54, 66, 78].flatMap((y, r) => [-30, -15, 0, 15, 30].map(dx => ({d: `M${50 + dx + (r % 2) * 7.5 - 7} ${y}Q${50 + dx + (r % 2) * 7.5} ${y + 9} ${50 + dx + (r % 2) * 7.5 + 7} ${y}Z`, c: r % 2 ? '#7f4a2c' : '#8f5634'}))),
        {d: advEll(50, 60, 15, 13), c: '#f3dcb6'},
      ]},
  ]) + `${advSwirl(43.6, 58, 3.8)}${advSwirl(56.4, 58, 3.8)}${advLine('M45.6 66.4q1.1 -1.4 2.2 0t2.2 0t2.2 0t2.2 0', ADV_INK, 1.4)}
    <g fill="#f2b33d"><path d="${advStar(30, 22, 3, 1.1)}"/><path d="${advStar(70, 16, 2.4, .9)}"/></g>
    <g fill="#c9a074"><circle cx="16" cy="78" r="1.8"/><circle cx="86" cy="72" r="1.4"/></g>`,

  acorn: () => advGround(26) + advPaper([
    {d: advEll(38, 89, 5.6, 3.2) + advEll(62, 89, 5.6, 3.2), c: '#b9814f'},
    {d: 'M24 50Q22 82 50 88Q78 82 76 50Z', c: '#e9b878', sh: 1, hl: [33, 60, 3.6, 9, 10],
      clip: [{d: advEll(50, 86, 20, 8), c: '#d49a5c'}]},
    {d: 'M50 6Q55 4 56 10Q53 12 50 12Z', c: '#6b4630', sh: 1},
    {d: 'M14 52Q12 22 50 14Q88 22 86 52Q68 58 50 56Q32 58 14 52Z', c: '#8a5a3c', sh: 1, t: 'rotate(-6 50 40)',
      clip: [{d: 'M0 46Q30 58 50 54Q70 58 100 44V70H0Z', c: '#6b4630'}]},
    {d: Array.from({length: 5}, (_, i) => `M${24 + i * 12} 28l5 8l-5 8`).join(''), c: '#a8714a', w: 1.6, t: 'rotate(-6 50 40)'},
  ]) + `${advBean(41.6, 64.4, 4)}${advBean(58.6, 65, 1.7)}${advBlush(35, 65, 72, 3.4)}
    <ellipse cx="51.4" cy="74.4" rx="1.6" ry="1.4" fill="${ADV_INK}"/>`,

  moss: () => advGround(32) + advPaper([
    {d: advBlob(50, 64, 30, 14, 2.6), c: '#7cbf6a', sh: 1, hl: [36, 50, 8, 4, -20],
      clip: [{d: advEll(50, 92, 34, 14), c: '#5f9f58'}, {d: advEll(28, 62, 4, 2.6) + advEll(70, 58, 3.4, 2.2) + advEll(60, 78, 3, 2), c: '#a3d68c'}]},
    {d: advEll(40, 89, 7, 3.4) + advEll(62, 89, 7, 3.4), c: '#5f9f58'},
    {d: 'M52 36Q52 28 53 22', c: '#5f9f58', w: 1.8},
    ...[0, 72, 144, 216, 288].map(t => ({d: advEll(53 + Math.cos(t * Math.PI / 180) * 4, 20 + Math.sin(t * Math.PI / 180) * 4, 3, 3), c: '#fffdf8', sh: 1})),
    {d: advEll(53, 20, 2.2, 2.2), c: '#f2b33d'},
    advLeaf(36, 38, -30, '#9bd36f', .5),
  ]) + `${advLine('M33 69h7.4M47 68.4h7.4', ADV_INK, 2.2)}${advBlush(31, 58, 74, 3.6)}${advLine('M41.6 75q2.6 1.6 5.2 0')}
    <g fill="#a3d68c"><circle cx="12" cy="70" r="1.6"/><circle cx="90" cy="64" r="1.3"/></g>`,

  twig: () => advGround(30) + advPaper([
    {d: 'M30 60L18 86M36 62L30 88M60 62L68 88M66 60L80 86', c: '#7a5236', w: 2.6, sh: 1},
    {d: 'M22 60Q50 50 80 40', c: '#9a6a44', w: 9, sh: 1},
    {d: 'M44 54L40 40M62 47L70 34', c: '#9a6a44', w: 3.4},
    advLeaf(40, 41, -20, '#7cc46a', .55), advLeaf(70, 35, 25, '#9bd36f', .5),
    {d: advEll(84, 38, 9, 8), c: '#a8784f', sh: 1, hl: [81, 34, 2.6, 1.6]},
    {d: 'M88 30Q92 20 98 18M84 30Q84 20 80 14', c: '#7a5236', w: 1.6},
    {d: 'M30 58l2 -3M50 52l2 -3M68 46l2 -3', c: '#7a5236', w: 1.4},
  ]) + `${advBean(82.4, 37.4, 1.4)}${advBean(88.6, 36.4, 1.4)}`,

  bee: () => advGround(22) + advPaper([
    {d: advEll(34, 30, 12, 9, -30) + advEll(64, 28, 12, 9, 30), c: '#eef6ff', sh: 1},
    {d: advEll(50, 58, 25, 22), c: '#ffd25e', sh: 1, hl: [38, 44, 7, 4, -25],
      clip: [{d: 'M20 62H80V70H20Z M20 76H80V84H20Z', c: '#7a4a2a'}]},
    {d: 'M40 38Q36 26 30 24M60 38Q64 26 70 24', c: '#7a4a2a', w: 2},
    {d: advEll(29, 23, 3, 3) + advEll(71, 23, 3, 3), c: '#7a4a2a'},
    {d: 'M82 50L74 74', c: '#c98a3a', w: 2.6},
    {d: advBlob(83, 46, 6, 8, 1.4), c: '#f2b33d', sh: 1, clip: [{d: 'M74 44H92V46H74Z M74 49H92V51H74Z', c: '#c98a3a'}]},
    {d: 'M84 54q1.6 4 0 6q-1.6 -2 0 -6Z', c: '#f2b33d'},
  ]) + `${advHeart(42, 52, 1.25, '#e2504f')}${advHeart(57, 52, 1.25, '#e2504f')}${advBlush(35, 64, 59, 3.4)}<path d="M46 57.4h7q-.4 4.4 -3.5 4.4q-3.1 0 -3.5 -4.4Z" fill="${ADV_INK}"/><ellipse cx="49.5" cy="60.4" rx="1.8" ry=".9" fill="#ff8fb4"/>`,

  firefly: () => { const g = 'ag' + (advUid++); return `<defs><radialGradient id="${g}"><stop offset="0" stop-color="#fff3a8" stop-opacity=".95"/><stop offset="1" stop-color="#fff3a8" stop-opacity="0"/></radialGradient></defs>
    <circle cx="52" cy="70" r="34" fill="url(#${g})"/>` + advGround(20) + advPaper([
    {d: advEll(36, 36, 13, 8, -35) + advEll(66, 34, 13, 8, 35), c: '#e9f0ff', sh: 1},
    {d: advEll(52, 70, 15, 15), c: '#fff3a8', sh: 1, clip: [{d: advEll(52, 70, 9, 9), c: '#fffbe0'}]},
    {d: advEll(50, 48, 17, 15), c: '#5b5a8f', sh: 1, hl: [43, 40, 4.4, 2.6, -20]},
    {d: 'M44 36Q40 24 34 20M58 36Q62 24 68 20', c: '#5b5a8f', w: 1.8},
    {d: advEll(33, 19, 2.6, 2.6) + advEll(69, 19, 2.6, 2.6), c: '#fff3a8'},
  ]) + `${[44, 57].map(x => `<circle cx="${x}" cy="47.6" r="4.6" fill="#fff3a8" opacity=".35"/><path d="${advStar(x, 47.6, 4, 1.8)}" fill="#fff3a8"/>`).join('')}<ellipse cx="50.5" cy="55.4" rx="1.5" ry="1.3" fill="none" stroke="#fff3a8" stroke-width="1"/>
    <g fill="#fff3a8"><circle cx="16" cy="40" r="1.6"/><circle cx="86" cy="60" r="1.4"/><circle cx="20" cy="76" r="1.1"/><circle cx="84" cy="22" r="1.2"/></g>`; },

  stump: () => advGround(42) + advPaper([
    {d: 'M14 90Q8 84 12 78L20 82ZM86 90Q92 84 88 78L80 82Z', c: '#7a5236', sh: 1},
    {d: 'M18 40Q16 70 14 88Q50 96 86 88Q84 70 82 40Z', c: '#a8784f', sh: 1,
      clip: [{d: 'M24 40Q22 70 22 92H28Q28 70 30 40ZM70 40Q72 70 72 92H78Q78 70 76 40Z', c: '#946640'}]},
    {d: advEll(50, 40, 32, 11), c: '#e9c79a', sh: 1,
      clip: [{d: advEll(50, 40, 24, 8), c: '#d9b07e'}, {d: advEll(50, 40, 16, 5.4), c: '#e9c79a'}, {d: advEll(50, 40, 8, 2.8), c: '#d9b07e'}]},
    {d: 'M50 30Q49 20 51 12', c: '#6aa860', w: 2},
    advLeaf(51, 14, -35, '#7cc46a', .55), advLeaf(51, 14, 40, '#9bd36f', .5),
    {d: 'M30 70Q34 84 42 80Q46 88 50 82Q54 88 58 80Q66 84 70 70Q50 76 30 70Z', c: '#7cbf6a', sh: 1, clip: [{d: advEll(50, 82, 12, 4), c: '#5f9f58'}]},
    {d: advEll(78, 60, 7, 4.4, -10), c: '#e2504f', sh: 1, clip: [{d: advEll(76, 59, 1.4, 1.2) + advEll(80, 61, 1.2, 1), c: '#fffdf8'}]},
    {d: 'M77 63L78 70', c: '#fff5e6', w: 2.4},
  ]) + `${advHalf(37, 63, 4)}${advHalf(63, 63, 4)}${advLine('M28.6 57.6q7 -5 14 .6M57.4 58.2q7 -5.6 14 -.6', '#f3e6cf', 3.4)}${advLine('M28.6 57.6q7 -5 14 .6M57.4 58.2q7 -5.6 14 -.6', '#c9b79a', .8)}
    <ellipse cx="50" cy="69" rx="4" ry="3" fill="#7a5236"/>
    ${advLine('M4 18h6l-6 7h6M2 6h4l-4 4.6h4', '#8a5a3c', 2)}`,

  mudball: () => advGround(26) + advPaper([
    {d: advPaw(9, 92, 1.25) + advPaw(19, 84, 1.1), c: '#cfa77c'},
    {d: advEll(33, 41, 7, 7) + advEll(69, 41, 7, 7), c: '#a8744a', sh: 1, clip: [{d: advEll(33.6, 42.4, 3.6, 3.6) + advEll(68.4, 42.4, 3.6, 3.6), c: '#d9a77a'}]},
    {d: advEll(40, 89, 6.6, 3.6) + advEll(62, 89, 6.6, 3.6), c: '#8a5a36'},
    {d: advBlob(51, 64, 25, 11, 2.2), c: '#a8744a', sh: 1, hl: [39, 49, 7, 4, -25],
      clip: [{d: advEll(51, 81, 16, 10), c: '#c08a5c'}, {d: advEll(29, 72, 3, 2.2) + advEll(73, 55, 2.6, 2) + advEll(68, 77, 2.2, 1.6) + advEll(36, 50, 1.8, 1.3), c: '#8f5e3a'}]},
    {d: 'M27 70q-1.8 7 0 9q1.8 -2 0 -9Z M76 72q-1.5 5.4 0 7q1.5 -1.6 0 -7Z', c: '#a8744a'},
    {d: 'M51 40Q50 32 53 25', c: '#6aa860', w: 2},
    advLeaf(53, 27, 40, '#8cc46a', .45), advLeaf(52, 31, -45, '#9bd36f', .38),
  ]) + `<ellipse cx="43" cy="58.4" rx="2.7" ry="4.2" fill="${ADV_INK}"/><ellipse cx="59" cy="58.4" rx="2.7" ry="4.2" fill="${ADV_INK}"/>
    <ellipse cx="44" cy="56.2" rx="1.1" ry="1.5" fill="#fff"/><ellipse cx="60" cy="56.2" rx="1.1" ry="1.5" fill="#fff"/><circle cx="42.2" cy="61" r=".6" fill="#fff"/><circle cx="58.2" cy="61" r=".6" fill="#fff"/>
    <path d="M47 65.4q4 4.2 8 0Z" fill="${ADV_INK}"/><path d="M49.6 65.6h2.6v1.9h-2.6Z" fill="#fffdf8"/>
    <ellipse cx="35.6" cy="65" rx="3.6" ry="2" fill="#ff9cc0" opacity=".75"/><ellipse cx="66.4" cy="65" rx="3.6" ry="2" fill="#ff9cc0" opacity=".75"/>
    <g fill="#a8744a"><circle cx="84" cy="60" r="2"/><circle cx="90" cy="70" r="1.4"/><circle cx="15" cy="58" r="1.6"/></g>`,

  // 12/21 使用者從三種裡選了 A：正面圓滾滾、兩顆圓亮大眼睛、波浪小嘴、兩邊腮紅
  lilyfrog: () => advGround(28) + advPaper([
    {d: advEll(35, 90, 8, 3.4) + advEll(65, 90, 8, 3.4), c: '#a9cf78'},
    {d: advEll(50, 71, 28, 21), c: '#bfdf8c', sh: 1, hl: [33, 63, 6, 3.4, -25], clip: [{d: advEll(50, 83, 17, 11), c: '#eef6d8'}]},
    {d: advEll(36, 52, 10, 9.4) + advEll(64, 52, 10, 9.4), c: '#bfdf8c', sh: 1},
    {d: advEll(74, 73, 5.4, 4.6, -20), c: '#a9cf78', sh: 1},
    {d: 'M75 71Q80 44 58 27', c: '#5f9f5a', w: 2.2},
    {d: 'M52 24L83.5 25.9A32 11 0 1 1 82.9 21.2Z', c: '#6fbf6a', sh: 1, clip: [{d: advEll(52, 31, 34, 6), c: '#56a258'}]},
    {d: 'M52 24L22 23M52 24L34 15M52 24L56 13.4M52 24L74 15M52 24L30 31M52 24L70 32', c: '#93d68a', w: 1},
    {d: advEll(32, 13, 2.6, 4, -20) + advEll(35.4, 12.4, 2.6, 4, 15), c: '#f49ab8', sh: 1},
  ]) + `<ellipse cx="36" cy="53" rx="4.2" ry="4.8" fill="${ADV_INK}"/><ellipse cx="64" cy="53" rx="4.2" ry="4.8" fill="${ADV_INK}"/>
    <circle cx="37.6" cy="51" r="1.7" fill="#fff"/><circle cx="65.6" cy="51" r="1.7" fill="#fff"/><circle cx="34.8" cy="55.4" r=".8" fill="#fff"/><circle cx="62.8" cy="55.4" r=".8" fill="#fff"/>
    ${advLine('M44.4 64q2.8 2.8 5.6 0q2.8 2.8 5.6 0', ADV_INK, 1.6)}<ellipse cx="31" cy="62" rx="3.8" ry="2.2" fill="#ff9cc0" opacity=".7"/><ellipse cx="69" cy="62" rx="3.8" ry="2.2" fill="#ff9cc0" opacity=".7"/>
    <g fill="#a8dcf6"><path d="M12 44q2.4 3.4 0 5q-2.4 -1.6 0 -5Z"/><path d="M90 42q2 3 0 4.4q-2 -1.4 0 -4.4Z"/><path d="M16 62q1.8 2.6 0 3.8q-1.8 -1.2 0 -3.8Z"/></g>`,

  crab: () => advGround(32) + advPaper([
    {d: 'M29 72L15 79L10 90M31 79L20 88M71 72L85 79L90 90M69 79L80 88', c: '#d9674f', w: 3.4, sh: 1},
    {d: 'M33 60Q24 54 20 46M67 60Q76 54 80 46', c: '#e2785d', w: 5, sh: 1},
    {d: 'M17 44L22 36.2A10 9 0 1 1 15.3 35.1Z', c: '#f2896b', sh: 1, t: 'rotate(-18 17 44)', clip: [{d: advEll(15, 48, 9, 4), c: '#e2785d'}]},
    {d: 'M83 44L84.7 35.1A10 9 0 1 1 78 36.2Z', c: '#f2896b', sh: 1, t: 'rotate(18 83 44)', clip: [{d: advEll(85, 48, 9, 4), c: '#e2785d'}]},
    {d: advEll(50, 68, 27, 18), c: '#f2896b', sh: 1, hl: [36, 58, 8, 3.6, -15],
      clip: [{d: advEll(50, 82, 20, 9), c: '#f8b39a'}, {d: advEll(30, 64, 1.6, 1.6) + advEll(70, 64, 1.6, 1.6) + advEll(26, 72, 1.2, 1.2) + advEll(74, 72, 1.2, 1.2), c: '#fbc6b2'}]},
    {d: 'M43 54L40 40M57 54L60 40', c: '#e2785d', w: 3},
    {d: advEll(40, 36, 6.4, 6.8) + advEll(60, 36, 6.4, 6.8), c: '#fffdf8', sh: 1},
  ]) + `${advBall(40, 36, 6.4, .6, -2.6)}${advBall(60, 36, 6.4, -.4, -2.6)}${advLine('M33 26.6l6 -1.8M67 26.6l-6 -1.8', '#c9583e', 1.6)}<path d="M27 36q2.2 3.2 0 4.8q-2.2 -1.6 0 -4.8Z" fill="#a8dcf6"/>
    <ellipse cx="50" cy="70" rx="2.6" ry="2.4" fill="${ADV_INK}"/><ellipse cx="50" cy="71" rx="1.4" ry="1" fill="#ff8fb4"/>
    ${advBub(57, 64, 2.6)}${advBub(50, 50, 4)}${advBub(52, 20, 6.6)}${advBub(68, 10, 3)}${advBub(34, 14, 2.4)}`,

  cattail: () => advGround(36) + advPaper([
    {d: 'M10 84Q5 80 4 71', c: '#7a9a50', w: 2},
    {d: advEll(16, 89, 3.4, 2.4) + advEll(30, 88, 3.4, 2.4) + advEll(46, 85, 3.2, 2.2) + advEll(62, 88, 3.4, 2.4) + advEll(80, 89, 3.6, 2.4), c: '#6aa860'},
    {d: advEll(16, 81, 8.4, 8), c: '#8f5e3a', sh: 1, hl: [13, 77, 2.4, 1.4, -30]},
    {d: advEll(29, 72, 9.4, 9), c: '#a06c44', sh: 1, hl: [25, 67, 2.8, 1.6, -30]},
    {d: advEll(44, 67, 10, 9.6), c: '#8f5e3a', sh: 1, hl: [40, 62, 3, 1.6, -20]},
    {d: advEll(59, 71, 10, 9.6), c: '#a06c44', sh: 1, hl: [55, 66, 3, 1.6, -20]},
    advLeaf(68, 52, -40, '#8cc46a', .95), advLeaf(72, 50, -12, '#7cbf6a', .85),
    {d: advEll(76, 66, 15, 14), c: '#a8744a', sh: 1, hl: [69, 58, 4, 2.4, -25], clip: [{d: advEll(76, 75, 11, 6.4), c: '#c99a6a'}]},
    {d: 'M81 53Q83 42 85 33', c: '#7a9a50', w: 1.6},
    {d: advEll(85.8, 27, 2.6, 6.4, 10), c: '#8f5e3a', sh: 1},
    {d: 'M86.8 20.6L87.8 14.6', c: '#7a9a50', w: 1.2},
  ]) + `${advBean(71, 66, 2.4)}${advBean(82, 66, 2.4)}${advLine('M66.6 60.4l6.6 2.4M86.4 60.4l-6.6 2.4', ADV_INK, 2.2)}${advLine('M73.6 74q2.8 -2.4 5.6 0', ADV_INK, 1.6)}
    ${[[40, 44, 1], [54, 35, .8], [27, 51, .7], [93, 47, .8]].map(([x, y, k]) => `<g transform="translate(${x} ${y}) scale(${k})" stroke="#e3d8c4" stroke-width="1" stroke-linecap="round">${[0, 60, 120, 180, 240, 300].map(a => `<path d="M0 0l${(Math.cos(a * Math.PI / 180) * 2.6).toFixed(1)} ${(Math.sin(a * Math.PI / 180) * 2.6).toFixed(1)}"/>`).join('')}<circle r="1" fill="#fffdf8"/></g>`).join('')}`,

  strider: () => `<ellipse cx="50" cy="88" rx="47" ry="7.4" fill="#8ccbe6" opacity=".35"/>
    <g fill="none" stroke="#6cb8e6" stroke-width="1.1">${[[8, 85], [92, 85], [26, 89.6], [74, 89.6]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="5.6" ry="1.7"/><ellipse cx="${x}" cy="${y}" rx="9.4" ry="2.8" opacity=".45"/>`).join('')}</g>` + advPaper([
    {d: 'M40 63Q24 48 8 84M60 63Q76 48 92 84', c: '#4f5f86', w: 2.4, sh: 1},
    {d: 'M43 71Q34 79 26 89M57 71Q66 79 74 89', c: '#4f5f86', w: 2.2, sh: 1},
    {d: 'M45 46Q42 36 36 31M55 46Q58 36 64 31', c: '#4f5f86', w: 1.6},
    {d: advEll(35.4, 30.4, 1.8, 1.8) + advEll(64.6, 30.4, 1.8, 1.8), c: '#ef6f6c'},
    {d: 'M39 69Q29 67 19 72L22 77Q30 72 40 74Z', c: '#ef6f6c', sh: 1, clip: [{d: 'M24 60L27 82L29.4 82L26.4 60Z M31 60L33 82L35.4 82L33.4 60Z', c: '#fffdf8'}]},
    {d: advEll(50, 60, 15, 15), c: '#7686b4', sh: 1, hl: [43, 51, 4.4, 2.6, -25], clip: [{d: advEll(50, 71, 10, 6), c: '#a9b6dc'}]},
    {d: 'M44 56Q35 52 31 58M56 56Q65 52 69 58', c: '#4f5f86', w: 2},
    {d: 'M37 66Q50 73 63 66L63 71Q50 78 37 71Z', c: '#ef6f6c', sh: 1, clip: [{d: 'M42 60H45V80H42Z M50 60H53V80H50Z M58 60H61V80H58Z', c: '#fffdf8'}]},
  ]) + `${advMany(42.4, 55.6, 5.4, 6, '#33406e', '#8da0dc')}${advMany(57.6, 55.6, 5.4, 6, '#33406e', '#8da0dc')}<path d="M46.6 63.6q3.4 3.6 6.8 0Z" fill="${ADV_INK}"/><path d="M49 63.8h2v1.4h-2Z" fill="#fff"/>
    ${advLine('M4 52h7M2 60h6M6 44h5', '#9fd3f0', 1.6)}`,

  snail: () => { const g = 'ag' + (advUid++);
    const sp = Array.from({length: 40}, (_, i) => { const t = i * .2, r = 1.2 + t * 2.45; return (i ? 'L' : 'M') + (42 + Math.cos(t + 2.4) * r).toFixed(1) + ' ' + (57 + Math.sin(t + 2.4) * r * .94).toFixed(1); }).join('');
    return `<defs><radialGradient id="${g}"><stop offset="0" stop-color="#fff3b0" stop-opacity=".9"/><stop offset="1" stop-color="#fff3b0" stop-opacity="0"/></radialGradient></defs>
    <circle cx="44" cy="56" r="40" fill="url(#${g})"/>` + advGround(36) + advPaper([
    {d: 'M3 91Q12 86 24 84L74 81Q88 80 91 87Q92 92 82 92H12Q3 93 3 91Z', c: '#c3cdf2', sh: 1, clip: [{d: advEll(50, 94, 44, 4), c: '#a9b5e6'}]},
    {d: 'M77 52Q73 38 68 31M86 52Q90 38 95 31', c: '#c3cdf2', w: 2.6, sh: 1},
    {d: advEll(68, 29, 4.4, 4.4) + advEll(95, 29, 4.4, 4.4), c: '#fffbe6', sh: 1},
    {d: advEll(81, 66, 12, 15), c: '#c3cdf2', sh: 1, hl: [76, 57, 3, 2, -20], clip: [{d: advEll(81, 78, 9, 5), c: '#d6ddf7'}]},
    {d: advEll(42, 58, 24, 22.6), c: '#fff1b8', sh: 1, hl: [31, 43, 7, 3.6, -30], clip: [{d: advEll(42, 72, 26, 9), c: '#f6dc8a'}]},
    {d: sp, c: '#e3be5c', w: 2.2},
  ]) + `<g fill="#fff3b0" opacity=".5"><circle cx="68" cy="29" r="7"/><circle cx="95" cy="29" r="7"/></g>${advBall(68, 29, 4.4, -.8, 1.4, '#9d8fe0')}${advBall(95, 29, 4.4, -1.4, 1.4, '#9d8fe0')}${advBlush(74, 89, 68, 2.8)}${advLine('M78.4 70q2.6 2.6 5.2 0')}
    <path d="M14 14a7 7 0 1 0 8.6 9.6a5.4 5.4 0 1 1 -8.6 -9.6Z" fill="#fff3b0"/>
    <g fill="#fff7c2"><path d="${advStar(88, 12, 3, 1.1)}"/><path d="${advStar(8, 46, 2.4, .9)}"/><circle cx="62" cy="22" r="1.3"/><circle cx="94" cy="62" r="1.1"/></g>`; },

  // 泥巴澡水牛：泡在泥巴裡就不想起來，嘴裡一直嚼著一根草。頭上的荷葉是別人放的，牠也懶得拿掉
  buffalo: () => advPaper([
    {d: advEll(50, 86, 48, 11), c: '#9a6a44', clip: [{d: advEll(50, 84, 40, 7), c: '#7f5434'}]},
    {d: 'M33 30Q16 32 8 20Q5 13 11 13Q15 22 34 22Z', c: '#efe3cc', sh: 1, clip: [{d: advEll(8, 14, 5, 5), c: '#a99a82'}]},
    {d: 'M67 30Q84 32 92 20Q95 13 89 13Q85 22 66 22Z', c: '#efe3cc', sh: 1, clip: [{d: advEll(92, 14, 5, 5), c: '#a99a82'}]},
    {d: advEll(20, 38, 8, 3.6, 18) + advEll(80, 38, 8, 3.6, -18), c: '#6f7489', sh: 1, clip: [{d: advEll(19, 38.4, 4.6, 1.8, 18) + advEll(81, 38.4, 4.6, 1.8, -18), c: '#d9a5b4'}]},
    {d: 'M14 86Q11 52 22 38Q32 23 50 23Q68 23 78 38Q89 52 86 86Z', c: '#6f7489', sh: 1, hl: [34, 35, 7, 3, -28],
      clip: [{d: 'M38 26Q44 34 50 30Q56 36 62 26Q56 20 50 20Q44 20 38 26Z', c: '#858aa0'}, {d: advEll(72, 44, 4.6, 2.4, 20) + advEll(26, 56, 3, 1.8) + advEll(78, 60, 2.4, 1.4), c: '#8f6a4c'}]},
    {d: advEll(57, 23.6, 10, 3.2), c: '#7fbf72', sh: 1, clip: [{d: 'M57 23.6L67 22L67 25Z', c: '#6f7489'}]},
    {d: advEll(54, 18, 2.4, 4.4, -25) + advEll(58.6, 17.4, 2.4, 4.4, 20) + advEll(56.4, 16.6, 2, 4), c: '#f49ab8', sh: 1},
    {d: advEll(50, 65, 21, 14), c: '#b9b6c8', sh: 1, hl: [41, 58, 5, 2, -10], clip: [{d: advEll(50, 75, 20, 7), c: '#a8a5ba'}]},
    {d: advEll(42.6, 62, 2.8, 3.6, -12) + advEll(57.4, 62, 2.8, 3.6, 12), c: '#4f5368'},
    {d: 'M2 87Q10 79 20 83Q28 77 36 83Q44 79 52 83Q60 77 68 83Q76 79 84 83Q92 79 98 87Q96 97 50 98Q4 97 2 87Z', c: '#a8744a', sh: 1, clip: [{d: advEll(50, 97, 44, 6), c: '#8f5e3a'}, {d: advEll(30, 86, 3, 1.4) + advEll(66, 88, 3.4, 1.4), c: '#c99a6a'}]},
    {d: advEll(21, 84, 6.4, 3.6) + advEll(79, 84, 6.4, 3.6), c: '#4f5368', sh: 1},
    {d: 'M56 72.6Q64 72 70 64', c: '#7cb85e', w: 1.8}, advLeaf(70, 64.6, 40, '#8cc46a', .32),
  ]) + `${advLid(36.6, 47, 3.2, 3.8, '#6f7489', -.05)}${advLid(63.4, 47, 3.2, 3.8, '#6f7489', -.05)}${advLine('M43 72.6q7 2.4 14 0', '#4f5368', 1.8)}
    <g fill="#c99a6a"><circle cx="10" cy="76" r="2.2"/><circle cx="92" cy="74" r="1.8"/><circle cx="88" cy="80" r="1.1"/></g>
    ${advLine('M86 2h5l-5 6h5', '#9a6a44', 1.8)}`,
});
