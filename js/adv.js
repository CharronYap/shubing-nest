/* ================= 出門冒險：畫面和對戰（2026-12-05，企劃 docs/出門冒險企劃_1205.md） =================
   點小屋地圖的「出門冒險」才載入（js/advdoor.js 先載 js/advdata.js 再載這個）。
   - 第一次進來：薯餅說明，三選一（皮蛋、火腿、史努比），5 級。
   - 地圖：小窩後面的小路（js/advdata.js 的 ADV_MAP）。方向鍵、按住方向鈕、點地圖都能走；走進草叢有機會遇到小怪。
     小窩後門：休息（全部回滿，不用錢）、小店（用小窩的幣買道具）、隊伍和花園、回小窩。最上面是枕頭山怪。
   - 對戰：一對一，回合制；速度快的先出手、招式有先後；同屬性招式 ×1.5、屬性相剋、偶爾打得特別準 ×1.5、85%～100% 隨機。
     狀態：睡著、濕答答（速度減半、偶爾滑倒）、黏黏（每回合扣八分之一）、分心（會自己絆倒）、嚇一跳。能力升降 ±6 階。
   - 交朋友：送點心，小怪越沒力氣、有狀態越容易收下。交到的朋友可以上場，隊伍最多 6 隻，多的去花園。
   - 輸了：大家回小窩後門休息，什麼都不會少。
   - 經驗：有上場的拿全部，在隊伍裡沒上場的拿一半。升級照等級的三次方。學招滿 4 招時選一招忘掉，也可以不學。
   - 幣：每天前 ADV_WIN_COIN_TOP 場打贏或交到朋友各 ADV_WIN_COINS 枚；第一次打贏枕頭山怪 ADV_BOSS_COINS 枚。
   存檔：S.album.adv = {v, p: 隊伍, box: 花園, bag: {道具: 個數}, dex: {小怪: 1 見過 / 2 交到朋友}, pos: [x, y], n: 下一個編號,
     boss: 打贏枕頭山怪的時間, d: 哪一天, w: 那天拿過幣的場數, t0: 第一次來的時間}
   每一隻：{u 編號, s 種類, l 等級, x 經驗, h 體力, m [招式], p [剩幾次], st 狀態, sl 還要睡幾回合, t 哪天變朋友} */

/* ---------- 小怪的圖（2026-12-08 重畫：紙雕，每隻是一隻小動物加上家裡的東西） ----------
   advPaper 一層一層疊色紙：後面的先寫。每層 {d 形狀, c 顏色, sh 下面墊影子, clip 只畫在這層裡面的花紋, hl 亮面, t 轉動, w 線條粗細（只畫線）}。
   clipPath 的編號每次都換，同一個畫面放兩隻也不會打架。 */
let advUid = 0;
function advBlob(cx, cy, r, n, amp){
  let d = '';
  for (let i = 0; i <= n; i++){
    const a = i / n * Math.PI * 2, x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
    if (!i){ d += `M${x.toFixed(1)} ${y.toFixed(1)}`; continue; }
    const m = (i - .5) / n * Math.PI * 2, qx = cx + Math.cos(m) * (r + amp), qy = cy + Math.sin(m) * (r + amp);
    d += `Q${qx.toFixed(1)} ${qy.toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)}`;
  }
  return d + 'Z';
}
function advEll(cx, cy, rx, ry, rot = 0){
  const k = .5523, r = rot * Math.PI / 180;
  const T = ([x, y]) => { const dx = x - cx, dy = y - cy; return (cx + dx * Math.cos(r) - dy * Math.sin(r)).toFixed(2) + ' ' + (cy + dx * Math.sin(r) + dy * Math.cos(r)).toFixed(2); };
  const c = [[[cx - rx, cy - ry * k], [cx - rx * k, cy - ry], [cx, cy - ry]], [[cx + rx * k, cy - ry], [cx + rx, cy - ry * k], [cx + rx, cy]],
    [[cx + rx, cy + ry * k], [cx + rx * k, cy + ry], [cx, cy + ry]], [[cx - rx * k, cy + ry], [cx - rx, cy + ry * k], [cx - rx, cy]]];
  return `M${T([cx - rx, cy])}` + c.map(s => 'C' + s.map(T).join(' ')).join('') + 'Z';
}
function advStar(cx, cy, r, ri = r * .48){
  let d = '';
  for (let i = 0; i < 10; i++){ const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? ri : r; d += (i ? 'L' : 'M') + (cx + Math.cos(a) * q).toFixed(1) + ' ' + (cy + Math.sin(a) * q).toFixed(1); }
  return d + 'Z';
}
const advRect = (cx, cy, s, r) => { const a = cx - s / 2, b = cy - s / 2, e = s - r * 2;
  return `M${a + r} ${b}h${e}q${r} 0 ${r} ${r}v${e}q0 ${r} ${-r} ${r}h${-e}q${-r} 0 ${-r} ${-r}v${-e}q0 ${-r} ${r} ${-r}Z`; };
const ADV_INK = '#2b2240';
// 大眼睛：黑眼珠、下半一圈顏色、兩個亮點
const advEye = (x, y, rx, ry, iris) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${ADV_INK}"/>${iris ? `<ellipse cx="${x}" cy="${(y + ry * .38).toFixed(1)}" rx="${(rx * .62).toFixed(2)}" ry="${(ry * .4).toFixed(2)}" fill="${iris}"/>` : ''}<circle cx="${(x + rx * .3).toFixed(1)}" cy="${(y - ry * .38).toFixed(1)}" r="${(rx * .42).toFixed(2)}" fill="#fff"/><circle cx="${(x - rx * .35).toFixed(1)}" cy="${(y + ry * .2).toFixed(1)}" r="${(rx * .18).toFixed(2)}" fill="#fff"/>`;
const advBlush = (x1, x2, y, rx = 4.6) => `<g fill="#ff9cc0" opacity=".7"><ellipse cx="${x1}" cy="${y}" rx="${rx}" ry="${rx * .56}"/><ellipse cx="${x2}" cy="${y}" rx="${rx}" ry="${rx * .56}"/></g>`;
const advLine = (d, c = ADV_INK, w = 1.8) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const advGround = (rx = 30) => `<ellipse cx="50" cy="93" rx="${rx}" ry="4.6" fill="#000" opacity=".1"/>`;
function advPaper(L){
  const P = 'ap' + (advUid++);
  let defs = '', out = '';
  L.forEach((s, i) => {
    const t = s.t ? ` transform="${s.t}"` : '', ts = ` transform="translate(0 2.6)${s.t ? ' ' + s.t : ''}"`;
    if (s.w){
      if (s.sh) out += `<path d="${s.d}" fill="none" stroke="#23264a" stroke-opacity=".2" stroke-width="${s.w}" stroke-linecap="round"${ts}/>`;
      out += `<path d="${s.d}" fill="none" stroke="${s.c}" stroke-width="${s.w}" stroke-linecap="round" stroke-linejoin="round"${t}/>`;
      return;
    }
    if (s.sh) out += `<path d="${s.d}" fill="#23264a" opacity=".2"${ts}/>`;
    out += `<path d="${s.d}" fill="${s.c}"${t}/>`;
    if (s.clip){
      defs += `<clipPath id="${P}_${i}"><path d="${s.d}"${t}/></clipPath>`;
      out += `<g clip-path="url(#${P}_${i})">${s.clip.map(c => `<path d="${c.d}" fill="${c.c}"${c.t ? ` transform="${c.t}"` : ''}/>`).join('')}</g>`;
    }
    if (s.hl) out += `<ellipse cx="${s.hl[0]}" cy="${s.hl[1]}" rx="${s.hl[2]}" ry="${s.hl[3]}" fill="#fff" opacity=".45"${s.hl[4] ? ` transform="rotate(${s.hl[4]} ${s.hl[0]} ${s.hl[1]})"` : ''}/>`;
  });
  return (defs ? `<defs>${defs}</defs>` : '') + out;
}
// 葉子：尖的朝上，放到 (x, y) 再轉 r 度
const advLeaf = (x, y, r, c, s = 1) => ({d: 'M0 0Q-7 -9 0 -21Q7 -9 0 0Z', c, sh: 1, t: `translate(${x} ${y}) rotate(${r}) scale(${s})`});

const ADV_ART = {
  // 灰塵毛球：沙發底下的小毛鼠，圓耳朵，捲捲的毛尾巴
  dust: () => advGround(28) + advPaper([
    {d: advBlob(80, 72, 8.5, 9, 2.6), c: '#e6e0ef', sh: 1},
    {d: advEll(27, 36, 12, 12), c: '#e6e0ef', sh: 1, clip: [{d: advEll(29, 38, 7, 7), c: '#f6b3cf'}]},
    {d: advEll(73, 36, 12, 12), c: '#e6e0ef', sh: 1, clip: [{d: advEll(71, 38, 7, 7), c: '#f6b3cf'}]},
    {d: advEll(39, 88, 7.5, 4), c: '#cfc5e0'}, {d: advEll(61, 88, 7.5, 4), c: '#cfc5e0'},
    {d: advBlob(50, 63, 26, 18, 3.6), c: '#e6e0ef', sh: 1, hl: [37, 50, 7, 4.5, -20], clip: [{d: advEll(50, 80, 14, 9), c: '#f5f0f8'}]},
    {d: advBlob(46, 39, 5, 7, 1.6) + advBlob(54, 37, 5.4, 7, 1.6), c: '#e6e0ef'},
    {d: advEll(31, 74, 5, 4, -20), c: '#d8cfe6'}, {d: advEll(69, 74, 5, 4, 20), c: '#d8cfe6'},
    {d: advEll(21, 86, 3.4, 3), c: '#d8cfe6'}, {d: advEll(84, 88, 2.6, 2.3), c: '#d8cfe6'},
  ]) + `${advEye(41, 60, 5.2, 6.4, '#7a5ea8')}${advEye(59, 60, 5.2, 6.4, '#7a5ea8')}${advBlush(32, 68, 67)}
    <ellipse cx="50" cy="66" rx="2" ry="1.5" fill="#f08cb4"/>${advLine('M45.5 68.4q2.2 2.6 4.5 0q2.3 2.6 4.5 0')}
    <g fill="#fff"><path d="${advStar(13, 46, 4, 1.4)}"/><path d="${advStar(88, 46, 3, 1)}" fill="#f6b3cf"/><circle cx="18" cy="62" r="1.5"/></g>`,

  // 襪子精：站著的一隻襪子，襪口在下面，腳尖那頭是嘴巴
  sock: () => advGround(26) + `<g transform="rotate(-4 44 92)">` + advPaper([
    {d: 'M30 90L30 49Q30 22 55 20L80 21Q96 22 96 37Q96 51 81 52L61 53Q58 59 58 67L58 90Q44 94 30 90Z', c: '#fff4e6', sh: 1, hl: [38, 52, 3, 10],
      clip: [{d: 'M20 68H70V96H20Z', c: '#ffd9e6'}, {d: 'M20 72H70V76.5H20Z M20 81H70V85.5H20Z', c: '#ff8fb4'},
        {d: advEll(34, 25, 14, 12), c: '#ffb3cc'}, {d: advEll(96, 37, 14, 18), c: '#ffb3cc'}]},
    {d: 'M97 35Q86 38.5 74 38Q85 47 96 42Z', c: '#c4567c'},
    {d: 'M95 41.5Q88 45 81 42Q88 44.5 95 41.5Z', c: '#ff8fb4'},
    {d: 'M80 38.6L82.4 43L84.6 38.4Z', c: '#fff'},
    {d: 'M45 94Q47 98 51 99', c: '#ff8fb4', w: 1.6},
  ]) + `${advEye(62, 32, 4, 5, '#c85a7e')}${advEye(73.5, 30.5, 4, 5, '#c85a7e')}
    ${advLine('M57.6 25.4l7.6 2.2M69.6 24.6l8 .6')}<ellipse cx="58" cy="42" rx="4" ry="2.3" fill="#ff8fb4" opacity=".7"/></g>
    <g fill="#b8b0a2" opacity=".7"><path d="M8 40q3 -4 0 -8q-3 -4 0 -8" fill="none" stroke="#b8b0a2" stroke-width="1.6" stroke-linecap="round"/></g>`,

  // 鈕扣蟲：背著一顆鈕扣的小甲蟲，四個洞是眼睛和鼻孔，線頭變成觸角
  button: () => advGround(30) + advPaper([
    {d: 'M28 64L14 58M27 74L12 76M32 82L22 90M72 64L86 58M73 74L88 76M68 82L78 90', c: '#6f6a8a', w: 4, sh: 1},
    {d: 'M44 34Q40 22 30 18M56 34Q60 22 70 18', c: '#e8687c', w: 2.6},
    {d: advEll(29, 17, 3.6, 3.6) + advEll(71, 17, 3.6, 3.6), c: '#e8687c', sh: 1},
    {d: advEll(50, 60, 29, 28), c: '#c3c0da', sh: 1, hl: [36, 42, 8, 4.5, -30],
      clip: [{d: advEll(50, 60, 22, 21), c: '#aeaacb'}, {d: advEll(50, 60, 19.6, 18.6), c: '#d4d1e8'}]},
    {d: advEll(42, 53, 6.4, 6.4) + advEll(58, 53, 6.4, 6.4), c: '#fffdf8'},
    {d: advEll(43.5, 67, 3.2, 3.4) + advEll(56.5, 67, 3.2, 3.4), c: '#5c5878'},
  ]) + `${advEye(43.4, 53.6, 3.4, 4, '#6c84c8')}${advEye(59.4, 53.6, 3.4, 4, '#6c84c8')}${advBlush(32, 68, 66, 3.6)}
    ${advLine('M46 75q4 2.4 8 0')}<path d="${advStar(84, 34, 3.6, 1.3)}" fill="#fff"/>`,

  // 糖粒小蟲：方糖接成的毛毛蟲，拱起來走路，頭上淋了焦糖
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
  ]) + `${advEye(70.5, 63, 3.8, 4.8, '#c9832a')}${advEye(83.5, 63, 3.8, 4.8, '#c9832a')}${advBlush(65, 89, 70, 3.6)}
    <path d="M73 70.6q4 4.6 8 0z" fill="${ADV_INK}"/><path d="M75.4 72.6q1.6 1.6 3.2 0" fill="#ff8fb4"/>`,

  // 雨滴蝌蚪：頭是一顆雨滴，尾巴往上甩，快長出小腳了
  drop: () => advGround(26) + advPaper([
    {d: 'M56 70Q74 78 85 66Q93 56 89 42Q98 51 97 63Q95 81 77 86Q64 88 54 80Z', c: '#8ccbee', sh: 1, clip: [{d: 'M86 48Q94 56 92 66Q88 76 78 80Q90 70 86 48Z', c: '#c6e7f8'}]},
    {d: advEll(32, 86, 5, 3) + advEll(52, 87, 5, 3), c: '#6cb8e6'},
    {d: 'M46 18Q57 33 63 49Q68 62 62 73Q54 84 42 84Q28 83 24 70Q21 57 30 44Q38 31 46 18Z', c: '#a8dcf6', sh: 1, hl: [34, 46, 3.6, 8, 25],
      clip: [{d: advEll(43, 76, 14, 8), c: '#e2f4fd'}]},
    {d: 'M12 26q4 6 0 8.6q-4 -2.6 0 -8.6Z M84 18q3.4 5 0 7.4q-3.4 -2.4 0 -7.4Z', c: '#a8dcf6', sh: 1},
  ]) + `${advEye(36, 59, 5, 6.2, '#3f7fb0')}${advEye(52, 59, 5, 6.2, '#3f7fb0')}${advBlush(29, 59, 67, 3.8)}
    <ellipse cx="44" cy="69.6" rx="2.6" ry="2.8" fill="${ADV_INK}"/><ellipse cx="44" cy="70.8" rx="1.5" ry="1.2" fill="#ff8fb4"/>`,

  // 落葉刺蝟：背上的刺是秋天的葉子，頭上黏著一片新的綠葉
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
    ${advEye(74, 63, 3.6, 4.6, '#8a5a2a')}<ellipse cx="78" cy="72" rx="4" ry="2.3" fill="#ff9cc0" opacity=".7"/>${advLine('M84 73q3 2.6 6 0')}`,

  // 迷路的紙飛機：紙折的小鳥，翅膀上貼著郵票，一直在找要寄去哪裡
  plane: () => advGround(24) + advPaper([
    {d: 'M8 42h12M4 52h11M9 62h11', c: '#c9c2d8', w: 2.4},
    {d: 'M22 52L6 42L13 52L4 61Z', c: '#d8d0f2', sh: 1},
    {d: 'M20 52L92 24L58 72Z', c: '#e6e0f5', sh: 1},
    {d: 'M58 72L50 86L47 59Z', c: '#c9bff0', sh: 1},
    {d: 'M20 52L92 24L47 59Z', c: '#fffdf8', sh: 1, hl: [44, 47, 10, 2.2, -21],
      clip: [{d: 'M28 47l12 -4.6l3.6 9.4l-12 4.6Z', c: '#9d8fe0'}, {d: advStar(35.8, 49.2, 3, 1.3), c: '#ffd36e'}]},
    {d: 'M47 59L92 24', c: '#d8d0f2', w: 1.4},
    {d: 'M92 24L99 25.4L93 29Z', c: '#f2b33d', sh: 1},
  ]) + `${advEye(72, 40, 3.4, 4.2, '#7a5ea8')}${advEye(82, 35.6, 3.4, 4.2, '#7a5ea8')}${advBlush(68, 86, 47, 3.2)}
    <g fill="#ffd36e"><path d="${advStar(28, 30, 3.2, 1.2)}"/><path d="${advStar(16, 76, 2.4, .9)}"/></g>`,

  // 夜光蘑菇：戴著一頂會亮的蘑菇帽，晚上才出來
  shroom: () => { const g = 'ag' + (advUid++); return `<defs><radialGradient id="${g}"><stop offset="0" stop-color="#e4dcff" stop-opacity=".9"/><stop offset="1" stop-color="#e4dcff" stop-opacity="0"/></radialGradient></defs>
    <circle cx="50" cy="48" r="46" fill="url(#${g})"/>` + advGround(24) + advPaper([
    {d: advLeaf(34, 90, -40, '#7cc46a', .6).d, c: '#7cc46a', t: 'translate(34 90) rotate(-40) scale(.6)'},
    {d: advLeaf(67, 90, 36, '#9bd36f', .55).d, c: '#9bd36f', t: 'translate(67 90) rotate(36) scale(.55)'},
    {d: advEll(29, 70, 6, 4, -35) + advEll(71, 70, 6, 4, 35), c: '#fff5e6', sh: 1},
    {d: 'M35 52Q31 76 37 88H63Q69 76 65 52Z', c: '#fff5e6', sh: 1, clip: [{d: advEll(50, 92, 20, 8), c: '#ece0cc'}]},
    {d: 'M9 50Q9 15 50 13Q91 15 91 50Q72 59 50 56Q28 59 9 50Z', c: '#b7a6ff', sh: 1, t: 'rotate(-7 50 40)', hl: [30, 26, 8, 3.6, -30],
      clip: [{d: advEll(33, 33, 5.6, 5.6) + advEll(57, 25, 4.4, 4.4) + advEll(74, 38, 6, 6) + advEll(48, 44, 3.4, 3.4) + advEll(20, 46, 3, 3), c: '#fff7c2'},
        {d: 'M0 50Q30 60 50 56Q70 60 100 48V70H0Z', c: '#9583ea'}]},
  ]) + `${advEye(43.5, 67, 3.8, 4.8, '#7a5ea8')}${advEye(56.5, 67, 3.8, 4.8, '#7a5ea8')}${advBlush(39, 61, 74, 3.4)}${advLine('M47.6 75.2q2.4 2.4 4.8 0')}
    <g fill="#fff7c2"><circle cx="14" cy="22" r="2"/><circle cx="88" cy="70" r="1.6"/><circle cx="84" cy="16" r="1.4"/><circle cx="12" cy="66" r="1.2"/></g>`; },

  // 枕頭山怪：睡在大枕頭裡的熊，戴著長長的睡帽，肚子上有星星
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
  ]) + `${advLine('M30 53q6 4.8 12 0M58 53q6 4.8 12 0', ADV_INK, 2.6)}${advBlush(28, 72, 62, 5)}
    <ellipse cx="50" cy="65" rx="4.8" ry="5.8" fill="${ADV_INK}"/><ellipse cx="50" cy="68" rx="3.2" ry="2.2" fill="#ff8fb4"/>
    ${advLine('M4 10h6l-6 7h6M3 0h4l-4 4.6h4', '#9d8fe0', 2)}`,

  // 滾滾雪球（1203-87）：圓耳朵的小動物滾成一顆雪球，頭上戴一隻紅色毛線手套，後面拖著一條白白的路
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
  ]) + `${advEye(46, 58, 4.4, 5.4, '#6cb8e6')}${advEye(64, 58, 4.4, 5.4, '#6cb8e6')}${advBlush(37, 73, 66, 4.2)}
    <ellipse cx="55" cy="64" rx="1.8" ry="1.3" fill="#f08cb4"/>${advLine('M51 66.6q2 2.4 4 0q2 2.4 4 0')}
    <g stroke="#9cc8ec" stroke-width="1.3" stroke-linecap="round"><path d="M10 40v10M5 45h10M6.5 41.5l7 7M13.5 41.5l-7 7"/><path d="M90 52v6M87 55h6M88 53l4 4M92 53l-4 4"/></g>
    <g fill="#fff"><circle cx="22" cy="60" r="1.6"/><circle cx="92" cy="74" r="1.3"/><circle cx="16" cy="76" r="1.1"/></g>`,
};
const advSvg = (s, cls = '') => `<svg class="adv-svg ${cls}" viewBox="0 0 100 100" aria-hidden="true">${ADV_ART[s]()}</svg>`;
// 娃娃用小窩的圖（SPR），小怪用上面的圖
const advPic = (s, cls = '') => ADV_SP[s].doll ? `<img class="adv-img ${cls}" src="${SPR[s]}" alt="">` : advSvg(s, cls);
// 一隻的圖：閃亮亮的換顏色（1/512，娃娃沒有）
const advPicM = (m, cls = '') => advPic(m.s, cls + (m.sh ? ' adv-shiny' : ''));
const advItemSvg = {
  cookie: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="#e9b26a" stroke="#a8682a" stroke-width="1.6"/><g fill="#7a4a24"><circle cx="9" cy="9" r="1.3"/><circle cx="15" cy="10" r="1.3"/><circle cx="11" cy="15" r="1.3"/><circle cx="16" cy="15" r="1"/></g></svg>',
  cake: '<svg viewBox="0 0 24 24"><path d="M6 13h12l-1.6 8H7.6z" fill="#ffc2dc" stroke="#d9608f" stroke-width="1.4"/><path d="M5 13c0-5 14-5 14 0z" fill="#fffaf2" stroke="#d9608f" stroke-width="1.4"/><circle cx="12" cy="6.5" r="2" fill="#ff5a7a"/></svg>',
  cocoa: '<svg viewBox="0 0 24 24"><path d="M5 9h12v8a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4z" fill="#fff" stroke="#8a5a45" stroke-width="1.6"/><path d="M17 11h1.5a2.5 2.5 0 0 1 0 5H17" fill="none" stroke="#8a5a45" stroke-width="1.6"/><path d="M6.5 11h9" stroke="#8a5a45" stroke-width="2.4"/><path d="M9 3c-1 1.5 1 2 0 4M13 3c-1 1.5 1 2 0 4" stroke="#c9b3a8" stroke-width="1.3" fill="none" stroke-linecap="round"/></svg>',
  milk: '<svg viewBox="0 0 24 24"><path d="M8 3h8v3l2 3v12H6V9l2-3z" fill="#fff" stroke="#6cb8e6" stroke-width="1.6" stroke-linejoin="round"/><path d="M6 13h12v4H6z" fill="#a8d8f5"/></svg>',
  mint: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="6.5" fill="#bff0dc" stroke="#3fae86" stroke-width="1.6"/><path d="M5.5 12L2 9v6zM18.5 12L22 9v6z" fill="#bff0dc" stroke="#3fae86" stroke-width="1.4" stroke-linejoin="round"/><path d="M9 10q3 4 6 0" stroke="#3fae86" stroke-width="1.4" fill="none"/></svg>',
  pillow: '<svg viewBox="0 0 24 24"><path d="M3 8q0-3 3-3h12q3 0 3 3v8q0 3-3 3H6q-3 0-3-3z" fill="#fffdf8" stroke="#9d8fe0" stroke-width="1.6"/><path d="M6 9q6-2 12 0" stroke="#d6ccff" stroke-width="1.4" fill="none"/></svg>',
};

/* ---------- 存檔和數值 ---------- */
function advData(){
  S.album = S.album || {};
  const a = S.album.adv && typeof S.album.adv === 'object' && !Array.isArray(S.album.adv) ? S.album.adv : (S.album.adv = {});
  a.v = 1;
  // 清單沒壞就不換掉（別的地方可能正拿著同一個陣列）
  const ok = m => m && ADV_SP[m.s];
  for (const k of ['p', 'box']) if (!Array.isArray(a[k])) a[k] = []; else if (!a[k].every(ok)) a[k] = a[k].filter(ok);
  if (!a.bag || typeof a.bag !== 'object') a.bag = {};
  for (const k of ADV_ITEM_ORDER) if (!(a.bag[k] >= 0)) a.bag[k] = 0;
  if (!a.dex || typeof a.dex !== 'object') a.dex = {};
  for (const k of ['badge', 'tr', 'pick', 'ev']) if (!a[k] || typeof a[k] !== 'object' || Array.isArray(a[k])) a[k] = {};
  if (!a.map || !ADV_WORLD[a.map]) a.map = 'r1';
  if (!Array.isArray(a.pos) || !advWalkT(a.pos[0], a.pos[1])){ a.map = 'r1'; a.pos = ADV_START.slice(); }
  a.n = a.n || 1; a.boss = a.boss || 0;
  // 1203-112 學招等級調過：已經過了那一級、還沒會的，下次升級補問一次（m.lx）
  if (!a.m112){ a.m112 = 1; for (const m of [...a.p, ...a.box]){ const x = ADV_LEARN_112[m.s]; if (x && m.l >= x[1] && m.l <= x[2] && !m.m.includes(x[0])) m.lx = x[0]; } }
  if (a.d !== todayStr()){ a.d = todayStr(); a.w = 0; }
  // 1219 大改版：每一隻補個性、天生資質、練習點數、特性、帶著的東西（舊存檔第一次打開時補，資質隨機，只會變強一點點）
  for (const m of [...a.p, ...a.box]) advFix(m);
  return a;
}
const advLvExp = l => l * l * l;
const advIv = () => ADV_SK.map(() => Math.floor(Math.random() * 32));
function advFix(m){
  const sp = ADV_SP[m.s];
  if (!(m.nt >= 0 && m.nt < 25)) m.nt = Math.floor(Math.random() * 25);
  if (!Array.isArray(m.iv) || m.iv.length !== 6) m.iv = advIv();
  if (!Array.isArray(m.ep) || m.ep.length !== 6) m.ep = [0, 0, 0, 0, 0, 0];
  if (!m.ab || !ADV_ABIL[m.ab]) m.ab = (sp.ab || ['thick'])[Math.floor(Math.random() * (sp.ab || [1]).length)];
  if (m.it && !ADV_ITEMS[m.it]) m.it = '';
  if (m.it == null) m.it = '';
  return m;
}
// 數值照原版：(2×底子＋資質＋練習÷4)×等級÷100＋5，個性再 ×1.1 或 ×0.9；體力 …＋等級＋10
// 資質和練習都是 0、個性沒有變化的時候，跟初版 floor(底子×等級÷50)＋5 一模一樣
function advStats(m){
  const b = ADV_SP[m.s].b, L = m.l, iv = m.iv || [], ep = m.ep || [], [up, dn] = advNt(m.nt | 0);
  const f = i => Math.floor((2 * b[i] + (iv[i] | 0) + Math.floor((ep[i] | 0) / 4)) * L / 100);
  const r = {hp: f(0) + L + 10};
  for (let i = 1; i < 6; i++){ let v = f(i) + 5; if (up !== dn){ if (i === up) v = Math.floor(v * 1.1); else if (i === dn) v = Math.floor(v * .9); } r[ADV_SK[i]] = v; }
  return r;
}
const advMax = m => advStats(m).hp;
// o：{nt 個性, iv 資質, ab 特性, it 帶著的東西, sh 閃亮亮, m 招式}（訓練家的小怪用）
function advNew(s, l, o = {}){
  const a = advData(), sp = ADV_SP[s];
  const ms = sp.ls.filter(x => x[0] <= l).map(x => x[1]);
  const m = {u: a.n++, s, l, x: advLvExp(l), h: 0, m: o.m ? o.m.slice() : [...new Set(ms)].slice(-4), p: [], st: '', sl: 0};
  m.p = m.m.map(id => ADV_MOVES[id].pp);
  if (o.nt != null) m.nt = o.nt;
  if (o.iv) m.iv = o.iv.slice();
  if (o.ab) m.ab = o.ab;
  m.it = o.it || '';
  m.sh = o.sh != null ? o.sh : (!sp.doll && Math.random() < 1 / 512 ? 1 : 0);
  advFix(m);
  m.h = advMax(m);
  return m;
}
function advHealAll(){
  const a = advData();
  [...a.p, ...a.box].forEach(m => { m.h = advMax(m); m.st = ''; m.sl = 0; m.p = m.m.map(id => ADV_MOVES[id].pp); });
}
const advName = m => ADV_SP[m.s].n;
const advTypes = s => ADV_SP[s].t;
const advChip = t => `<i class="adv-ty" style="--c:${ADV_TYPES[t].c}">${ADV_TYPES[t].n}</i>`;
const advEff = (mt, ts) => ts.reduce((k, t) => k * ((ADV_CHART[mt] || {})[t] || 1), 1);
const advNight = () => { const h = new Date().getHours(); return h >= 18 || h < 6; };
// 畫面暗不暗跟著小窩的天色（js/sky.js，傍晚也算暗）；哪些小怪出來還是看 advNight
const advDark = () => { try { return typeof skyPhase === 'function' ? ['night', 'dusk'].includes(skyPhase()) : advNight(); } catch (e) { return advNight(); } };
// 聖誕市集期間（12/11～1/1，js/xmas.js）：草叢多滾滾雪球、小路積雪
const advXm = () => { try { return typeof xmOn === 'function' && xmOn(); } catch (e) { return false; } };
// 第一次遇到滾滾雪球，隊伍第一隻說一句（從花園換上來的小怪不說）
const ADV_SNOW_HI = {dog: '汪！會動的雪球！', piggy: '滾滾雪球，冬天才有。這個我早就知道了。', snoopy: '冬天的小路，有新的訪客。', platy: '雪球……泡進池塘裡會不會化掉？'};
const advRain = () => { try { return typeof ydC === 'function' && !!ydC().wet; } catch (e) { return false; } };
const advR = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
// 1219：好幾張地圖（js/advworld.js 的 ADV_WORLD），advHere 是現在這一張
const advHere = () => ADV_WORLD[(S.album && S.album.adv && S.album.adv.map) || 'r1'] || ADV_WORLD.r1;
const advRows = () => advHere().map;
const advW = () => advRows()[0].length, advH = () => advRows().length;
const advTile = (x, y) => (advRows()[y] || '')[x] || (advHere().inside ? '#' : 'T');
const advWalkT = (x, y) => '.gf,'.includes(advTile(x, y));
// 站著的（說話、訓練家）、地上的東西也擋路
const advSOf = n => typeof n.s === 'function' ? n.s() : n.s;
const advNpcs = () => { const a = S.album.adv; return (advHere().npc || []).filter(n => !n.show || n.show(a)); };
const advNpcAt = (x, y) => advNpcs().find(n => n.x === x && n.y === y);
const advItemAt = (x, y) => { const a = S.album.adv; return (advHere().items || []).find(it => it.x === x && it.y === y && !(a.pick || {})[it.k]); };
const advWalk = (x, y) => advWalkT(x, y) && !advNpcAt(x, y) && !advItemAt(x, y);
// 碰了會做事的格子（advfx 不出撞到的聲音、點地圖會走到旁邊再碰一下）
const advSpecial = (x, y) => { const a = S.album.adv, c = advTile(x, y);
  return 'HSBCMG'.includes(c) || (c === 'w' && a.map === 'r1' && !a.platy) || !!advNpcAt(x, y) || !!advItemAt(x, y) || (advHere().go || []).some(o => o.x === x && o.y === y); };

/* ---------- 畫面 ---------- */
// 選單的小圖示（線條，跟著字的顏色）
const advIco = d => `<svg class="adv-uic" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const ADV_UI = {
  bag: advIco('M6 9h12l-1 11H7zM9 9V7a3 3 0 0 1 6 0v2M9 13h6'),
  party: advIco('M9 11a3 3 0 1 0 0-6a3 3 0 0 0 0 6M3.5 19c.6-3.2 2.8-5 5.5-5s4.9 1.8 5.5 5M16 11a2.5 2.5 0 1 0 0-5M17 14c2 .4 3.3 2 3.6 4.6'),
  dex: advIco('M5 4.5h10a3 3 0 0 1 3 3V20H8a3 3 0 0 1-3-3zM5 17a3 3 0 0 1 3-3h10M9 8.5h5'),
  swap: advIco('M7 7h11l-3-3M17 17H6l3 3'),
  shop: advIco('M4 10h16l-1.5-5h-13zM5 10v9h14v-9M10 19v-5h4v5'),
  run: advIco('M13 5a1.5 1.5 0 1 0 0-.1M10 21l2-6l3 2v4M8 12l3-4h3l2 3h3M12 15l-2-3'),
};
let advBusy = false, advFace = 1, advPath = null, advHold = null, advKeyOn = false, advBt = null;
const advOpenNow = () => { const e = document.getElementById('adv'); return !!(e && !e.hidden); };
const advQ = s => document.querySelector('#adv ' + s);
function advEl(){
  let e = document.getElementById('adv'); if (e) return e;
  e = document.createElement('div'); e.id = 'adv'; e.className = 'adv'; e.hidden = true;
  e.setAttribute('role', 'dialog'); e.setAttribute('aria-label', '出門冒險');
  const arr = r => `<svg viewBox="0 0 24 24" style="transform:rotate(${r}deg)"><path d="M12 5l7 9H5z" fill="currentColor"/></svg>`;
  e.innerHTML = `<div class="adv-top"><button type="button" class="ib w adv-home" aria-label="回小窩">${typeof STW_HOME !== 'undefined' ? STW_HOME : ''}</button>
      <b class="adv-ttl">${ADV_ICON}<span>小窩後面的小路</span></b>
      <span class="coin adv-coin" aria-label="幣">${typeof COIN !== 'undefined' ? COIN : ''}<span class="adv-cn">0</span></span></div>
    <div class="adv-wrap"><div class="adv-map"><div class="adv-bg"></div><div class="adv-me"></div><p class="adv-tip" hidden></p></div></div>
    <div class="adv-ctl">
      <div class="adv-pad" aria-label="走路">
        <button type="button" data-dir="0,-1" class="u" aria-label="往上">${arr(0)}</button><button type="button" data-dir="-1,0" class="l" aria-label="往左">${arr(-90)}</button>
        <button type="button" data-dir="1,0" class="r" aria-label="往右">${arr(90)}</button><button type="button" data-dir="0,1" class="d" aria-label="往下">${arr(180)}</button>
      </div>
      <div class="adv-menu"><button type="button" class="btn sm" data-advm="party">${ADV_UI.party}隊伍</button><button type="button" class="btn sm" data-advm="bag">${ADV_UI.bag}背包</button><button type="button" class="btn sm" data-advm="dex">${ADV_UI.dex}圖鑑</button></div>
    </div>
    <div class="adv-bt" hidden></div>
    <div class="adv-sheet" hidden></div>`;
  (document.getElementById('screen') || document.body).appendChild(e);
  e.querySelector('.adv-home').onclick = () => advClose();
  e.querySelector('.adv-map').addEventListener('click', advMapTap);
  e.querySelectorAll('[data-dir]').forEach(b => {
    const [dx, dy] = b.dataset.dir.split(',').map(Number);
    const go = ev => { ev.preventDefault(); advPath = null; advStep(dx, dy); clearInterval(advHold); advHold = setInterval(() => advStep(dx, dy), 190); };
    const stop = () => { clearInterval(advHold); advHold = null; };
    b.addEventListener('pointerdown', go); ['pointerup', 'pointerleave', 'pointercancel'].forEach(k => b.addEventListener(k, stop));
    b.addEventListener('contextmenu', ev => ev.preventDefault());
  });
  e.querySelector('.adv-menu').addEventListener('click', ev => {
    const b = ev.target.closest('[data-advm]'); if (!b || advBusy) return;
    ({party: () => advParty(), bag: () => advBag(), dex: () => advDex()})[b.dataset.advm]();
  });
  window.addEventListener('resize', () => { if (advOpenNow()) advFit(); });
  if (!advKeyOn){
    advKeyOn = true;
    document.addEventListener('keydown', ev => {
      if (!advOpenNow() || ev.ctrlKey || ev.metaKey || ev.altKey) return;
      // 方向鍵或 WASD；用 code 才不會被注音／拼音輸入法吃掉
      const d = {ArrowUp: [0, -1], KeyW: [0, -1], ArrowDown: [0, 1], KeyS: [0, 1], ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0]}[ev.code];
      if (ev.key === 'Escape'){ ev.stopPropagation(); if (!advQ('.adv-sheet').hidden && !advQ('.adv-sheet').dataset.lock) advSheetClose(); return; }
      if (!advQ('.adv-bt').hidden && advQ('.adv-sheet').hidden && (ev.code === 'Space' || ev.code === 'Enter') && advSayRes){ ev.preventDefault(); ev.stopPropagation(); advSayDone(); return; }
      if (!d || !advQ('.adv-bt').hidden || !advQ('.adv-sheet').hidden) return;
      ev.preventDefault(); ev.stopPropagation(); advPath = null; advStep(d[0], d[1]);
    }, true);
  }
  return e;
}
function advFit(){
  const w = advQ('.adv-wrap'), m = advQ('.adv-map'); if (!w || !m) return;
  const cw = advW(), ch = advH(), W = w.clientWidth, H = w.clientHeight, k = Math.min(W / cw, H / ch);
  m.style.width = (k * cw).toFixed(1) + 'px'; m.style.height = (k * ch).toFixed(1) + 'px';
}
function advOpen(){
  if (typeof VISIT !== 'undefined' && VISIT) return;
  const e = advEl(), a = advData();
  if (typeof trayDone === 'function') try { trayDone(); } catch (er) {}
  const sh = document.getElementById('sheet'); if (sh) sh.hidden = true;
  e.hidden = false;
  e.classList.toggle('night', advDark());
  e.classList.toggle('xm', advXm());
  advCoins(); advFit(); advDraw();
  if (!a.p.length) advStarter();
  else if (!a.p.some(m => m.h > 0)){ advHealAll(); save(); }
}
function advClose(){
  if (advBt) return;
  const e = document.getElementById('adv'); if (!e) return;
  advPath = null; clearInterval(advHold);
  e.hidden = true; advSheetClose();
  if (typeof renderHud === 'function') renderHud();
}
function advCoins(){ const n = advQ('.adv-cn'); if (n) n.textContent = S.coins; if (typeof renderHud === 'function') renderHud(); }

/* ---------- 最後休息的地方：輸了回這裡（js/advworld.js 有好幾張地圖以後，是最後一個休息站） ---------- */
function advSetLast(){ const a = advData(); a.last = {map: a.map || 'r1', pos: a.pos.slice()}; }
function advRespawn(){
  const a = advData(), L = a.last;
  if (L && typeof ADV_WORLD !== 'undefined' && ADV_WORLD[L.map]){ a.map = L.map; a.pos = L.pos.slice(); }
  else { a.map = 'r1'; a.pos = ADV_START.slice(); }
}
const advRestName = () => { const a = advData(), L = a.last; return L && typeof ADV_WORLD !== 'undefined' && ADV_WORLD[L.map] && ADV_WORLD[L.map].rest ? ADV_WORLD[L.map].rest : '小窩後門'; };

/* ---------- 地圖 ---------- */
/* 12/8 改成小窩的紙雕畫法（使用者說畫面要美化）：每一塊是色紙剪出來的，沒有描邊，下面一塊往下錯開的影子。
   顏色用 class，css/adv.css 照 js/paper.js 的天色（--p-*）上色，白天晚上會跟著換。
   草叢是一整片的紙（旁邊的格子連起來，外面的角才圓）；樹是一叢一叢重疊的圓；池塘是割開的洞（上緣、左緣有影子）。 */
const advHash = (x, y) => (((x + 3) * 73856093) ^ ((y + 7) * 19349663)) >>> 0;
// 四個角各自圓不圓的方塊（r：左上、右上、右下、左下）
function advRR(X, Y, w, h, r){
  const [a, b, c, d] = r;
  return `M${X + a} ${Y}H${X + w - b}${b ? `Q${X + w} ${Y} ${X + w} ${Y + b}` : ''}V${Y + h - c}${c ? `Q${X + w} ${Y + h} ${X + w - c} ${Y + h}` : ''}H${X + d}${d ? `Q${X} ${Y + h} ${X} ${Y + h - d}` : ''}V${Y + a}${a ? `Q${X} ${Y} ${X + a} ${Y}` : ''}Z`;
}
function advDraw(){
  const a = advData(), bg = advQ('.adv-bg');
  const is = (x, y, c) => advTile(x, y) === c, ROWS = advRows(), MW = advW(), MH = advH(), HERE = advHere();
  const ttl = advQ('.adv-ttl span'); if (ttl) ttl.textContent = HERE.n;
  advQ('.adv-map').classList.toggle('inside', !!HERE.inside); advQ('.adv-map').dataset.theme = HERE.theme || '';
  let gpS = '', gp = '', tuftS = '', tuft = '', ground = '', deco = '', water = '';
  const trees = [];
  // 房子：小窩後門（珊瑚色屋頂）、休息站（紅屋頂）、小店（藍屋頂）、館（紫屋頂、大一點）
  const house = (X, Y, roof, mark = '') => `<g transform="translate(${X} ${Y})"><rect class="am-sh" x="1" y="1.4" width="8.6" height="9" rx=".6"/><rect class="am-hw" x=".7" y=".6" width="8.6" height="9.2" rx=".6"/>
      <path class="am-sh" d="M-.6 2.2L5 -2.6L10.6 2.2Z" transform="translate(0 .9)"/><path class="am-hr ${roof}" d="M-.6 2.2L5 -2.6L10.6 2.2Z"/>
      <rect class="am-hd" x="3.2" y="4.2" width="3.6" height="5.6" rx="1.6"/><circle class="am-fc" cx="6" cy="7.2" r=".35"/><rect class="am-hwin" x="1.5" y="3.4" width="1.3" height="1.6" rx=".3"/><rect class="am-hwin" x="7.2" y="3.4" width="1.3" height="1.6" rx=".3"/>${mark}</g>`;
  let inside = '';
  ROWS.forEach((row, y) => [...row].forEach((c, x) => {
    const X = x * 10, Y = y * 10, h = advHash(x, y);
    // 館裡：牆是一塊一塊有厚度的紙，擋路的是一團一團（棉花館是棉花）
    if (c === '#'){ inside += `<rect class="am-walls" x="${X + .2}" y="${Y + 1}" width="9.6" height="9.4" rx="1.4"/><rect class="am-wall" x="${X + .2}" y="${Y + .2}" width="9.6" height="9.2" rx="1.4"/>`; return; }
    if (c === 'x'){ inside += `<path class="am-sh" d="${advBlob(X + 5, Y + 6.2, 3.8, 8, 1.2)}"/><path class="am-x ${HERE.theme || ''}" d="${advBlob(X + 5, Y + 5.4, 3.8, 8, 1.2)}"/><circle class="am-xl" cx="${X + 3.8}" cy="${Y + 4}" r="1.2"/>`; return; }
    if (c === 'C'){ deco += house(X, Y, 'c', '<path class="am-fc" d="M5 .1v2.2M3.9 1.2h2.2" stroke-width=".7" stroke="#fff"/>'); return; }
    if (c === 'M'){ deco += house(X, Y, 'm', '<rect class="am-hwin" x="4" y=".2" width="2" height="1.6" rx=".4"/>'); return; }
    if (c === 'G'){ deco += house(X, Y, 'g', `<path fill="#ffd36e" d="${advStar(5, .1, 1.5, .7)}"/>`); return; }
    if (c === 'g'){
      const n = (dx, dy) => is(x + dx, y + dy, 'g');
      const R = 3.2, r = [!n(-1, 0) && !n(0, -1) ? R : 0, !n(1, 0) && !n(0, -1) ? R : 0, !n(1, 0) && !n(0, 1) ? R : 0, !n(-1, 0) && !n(0, 1) ? R : 0];
      const ex = [n(-1, 0) ? .5 : 0, n(0, -1) ? .5 : 0, n(1, 0) ? .5 : 0, n(0, 1) ? .5 : 0];
      const d = advRR(X + .4 - ex[0], Y + .4 - ex[1], 9.2 + ex[0] + ex[2], 9.2 + ex[1] + ex[3], r);
      gpS += `<path d="${d}" transform="translate(0 1.1)"/>`; gp += `<path d="${d}"/>`;
      // 兩叢草：三片葉子
      for (let k = 0; k < 2; k++){
        const tx = X + 1.6 + ((h >> (k * 4)) % 5) * .9 + k * 3.4, ty = Y + 4.4 + ((h >> (k * 4 + 2)) % 4) * 1.2 + k * 1.4;
        const blade = `M${tx} ${ty}l.9 -3.4l.9 3.4ZM${tx + 1.3} ${ty}l1.1 -4.4l1.1 4.4ZM${tx + 2.9} ${ty}l.8 -2.9l.8 2.9Z`;
        tuftS += `<path d="${blade}" transform="translate(.5 .6)"/>`; tuft += `<path d="${blade}"/>`;
      }
    } else if (c === 'T'){
      const r = 5.3 + (h % 5) * .22;
      trees.push({x: X + 5 + ((h >> 3) % 3 - 1) * .45, y: Y + 5 + ((h >> 5) % 3 - 1) * .35, r, h});
    } else if ('.fHSBr,'.includes(c) && (h % 7 === 0) && !HERE.inside){
      deco += `<ellipse class="am-pb" cx="${X + 2 + (h >> 4) % 6}" cy="${Y + 3 + (h >> 7) % 5}" rx=".7" ry=".45"/>`;
    }
    if (c === 'f'){
      for (const [fx, fy] of [[X + 3, Y + 3.6], [X + 6.8, Y + 6.6]]){
        deco += `<g transform="translate(${fx} ${fy})"><circle class="am-sh" cy=".7" r="1.5"/>${[0, 72, 144, 216, 288].map(t => `<circle class="am-fl" cx="${(Math.cos(t * Math.PI / 180) * .85).toFixed(2)}" cy="${(Math.sin(t * Math.PI / 180) * .85).toFixed(2)}" r=".7"/>`).join('')}<circle class="am-fc" r=".55"/></g>`;
      }
    }
    if (c === 'r') deco += `<path class="am-sh" d="M${X + 1.8} ${Y + 9.2}q-.4 -4.2 3.4 -5q4.4 -.4 3.8 5z"/><path class="am-rk" d="M${X + 1.6} ${Y + 8.4}q-.4 -4.2 3.4 -5q4.4 -.4 3.8 5z"/><path class="am-rkl" d="M${X + 3.4} ${Y + 5.4}q1.2 -1 2.6 -.8"/>`;
    if (c === 'S') deco += `<rect class="am-sh" x="${X + 1.6}" y="${Y + 2.4}" width="7.2" height="4.6" rx=".8"/><rect class="am-w2" x="${X + 4.4}" y="${Y + 5}" width="1.2" height="4.6"/><rect class="am-w1" x="${X + 1.4}" y="${Y + 1.6}" width="7.2" height="4.4" rx=".8"/><path class="am-wl" d="M${X + 2.8} ${Y + 3.2}h4.4M${X + 2.8} ${Y + 4.5}h3"/>`;
    if (c === 'H') deco += house(X, Y, '');
  }));
  // 池塘：同一片連起來的水算一個洞
  const seen = new Set();
  ROWS.forEach((row, y) => [...row].forEach((c, x) => {
    if (c !== 'w' || seen.has(x + ',' + y)) return;
    let x0 = x, x1 = x, y0 = y, y1 = y; const q = [[x, y]]; seen.add(x + ',' + y);
    while (q.length){ const [px, py] = q.pop(); x0 = Math.min(x0, px); x1 = Math.max(x1, px); y0 = Math.min(y0, py); y1 = Math.max(y1, py);
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]){ const k = (px + dx) + ',' + (py + dy); if (is(px + dx, py + dy, 'w') && !seen.has(k)){ seen.add(k); q.push([px + dx, py + dy]); } } }
    const X = x0 * 10 + .5, Y = y0 * 10 + .5, W = (x1 - x0 + 1) * 10 - 1, H = (y1 - y0 + 1) * 10 - 1;
    water += `<rect class="am-we" x="${X}" y="${Y}" width="${W}" height="${H}" rx="3.6"/><rect class="am-wt" x="${X + .9}" y="${Y + 1}" width="${W - .9}" height="${H - 1}" rx="3"/>
      <path class="am-wv" d="M${X + 3} ${Y + H * .38}q1.6 -1.2 3.2 0t3.2 0M${X + W - 9} ${Y + H * .7}q1.6 -1.2 3.2 0t3.2 0"/>`;
    // 鴨比還沒加入：在池塘裡探出頭，旁邊冒泡泡（點池塘或走到旁邊就會說話）
    if (a.map === 'r1' && !a.platy && typeof SPR !== 'undefined' && SPR.platy){
      const cx = X + W / 2, cy = Y + H / 2, cid = 'advpc' + (++advUid);
      water += `<clipPath id="${cid}"><rect x="${cx - 9}" y="${cy - 13}" width="18" height="14.6"/></clipPath>
        <image href="${SPR.platy}" x="${cx - 7.5}" y="${cy - 11.5}" width="15" height="15" preserveAspectRatio="xMidYMax meet" clip-path="url(#${cid})"/>
        <ellipse class="am-wv" cx="${cx}" cy="${cy + 1.6}" rx="7" ry="1.4"/>
        <g class="am-bb"><circle cx="${cx + 6.4}" cy="${cy - 6}" r=".9"/><circle cx="${cx + 7.6}" cy="${cy - 8.6}" r=".6"/><circle cx="${cx + 6.8}" cy="${cy - 10.6}" r=".4"/></g>`;
    }
  }));
  // 樹：上面的先畫，下面的疊在前面；每一叢下面一塊影子、左上一塊亮的
  trees.sort((p, q) => p.y - q.y);
  const xm = advXm();
  // 聖誕市集期間：樹頂蓋一層雪（上半圓的雪帽，邊緣一高一低）
  const cap = t => { const r = t.r, x = t.x, y = t.y, k = (t.h >> 2) % 3 * .3;
    return `<path class="am-sn" d="M${(x - r * .92).toFixed(2)} ${(y - r * .3).toFixed(2)}A${r} ${r} 0 0 1 ${(x + r * .92).toFixed(2)} ${(y - r * .3).toFixed(2)}Q${(x + r * .55).toFixed(2)} ${(y - r * .05 + k).toFixed(2)} ${(x + r * .22).toFixed(2)} ${(y - r * .28).toFixed(2)}Q${(x - r * .1).toFixed(2)} ${(y + r * .02).toFixed(2)} ${(x - r * .42).toFixed(2)} ${(y - r * .24 - k).toFixed(2)}Q${(x - r * .7).toFixed(2)} ${(y - r * .1).toFixed(2)} ${(x - r * .92).toFixed(2)} ${(y - r * .3).toFixed(2)}Z"/>`; };
  const tr = trees.map(t => `<circle class="am-trs" cx="${t.x + .3}" cy="${t.y + 1.5}" r="${t.r}"/><circle class="am-tr${t.h % 3 ? '' : ' b'}" cx="${t.x}" cy="${t.y}" r="${t.r}"/>${xm ? cap(t) : `<circle class="am-trl" cx="${t.x - t.r * .32}" cy="${t.y - t.r * .34}" r="${t.r * .42}"/>`}`).join('');
  // 草叢上的雪：每格一兩小片
  let snow = '';
  if (xm && !HERE.inside) ROWS.forEach((row, y) => [...row].forEach((c, x) => {
    if (c !== 'g') return; const h = advHash(x, y), X = x * 10, Y = y * 10;
    snow += `<ellipse class="am-sn" cx="${(X + 2.4 + (h >> 3) % 5).toFixed(1)}" cy="${(Y + 2 + (h >> 6) % 3).toFixed(1)}" rx="1.9" ry=".9"/>`;
    if (h % 3) snow += `<ellipse class="am-sn" cx="${(X + 5.4 + (h >> 9) % 3).toFixed(1)}" cy="${(Y + 7.4 + (h >> 11) % 2).toFixed(1)}" rx="1.3" ry=".7"/>`;
  }));
  // 枕頭山怪：打贏以後那一格變成往上的路（棉被鎮）
  const by = ROWS.findIndex(r => r.includes('B')), bx = by >= 0 ? ROWS[by].indexOf('B') : -1;
  const boss = bx < 0 ? '' : a.boss ? `<g transform="translate(${bx * 10} ${by * 10})"><rect class="am-pa" x="2" y="0" width="6" height="10"/><path class="am-tx" d="M5 2.4l2.4 3h-1.5v3h-1.8v-3h-1.5z" opacity=".55"/></g>`
    : `<g transform="translate(${bx * 10 - 4} ${by * 10 - 3}) scale(.18)">${ADV_ART.pillow()}</g>`;
  // 地上的東西：小包包
  const items = (HERE.items || []).filter(it => !a.pick[it.k]).map(it => `<g transform="translate(${it.x * 10} ${it.y * 10})"><ellipse class="am-sh" cx="5" cy="8.4" rx="3.2" ry="1.1"/><path class="am-it" d="M2.4 4.6Q2.4 3.4 3.6 3.4H6.4Q7.6 3.4 7.6 4.6L7.9 7.6Q7.9 8.6 6.9 8.6H3.1Q2.1 8.6 2.1 7.6Z"/><path class="am-itb" d="M3.8 3.4Q3.8 1.6 5 1.6Q6.2 1.6 6.2 3.4" fill="none" stroke-width=".7"/><circle class="am-fc" cx="5" cy="5.6" r=".7"/></g>`).join('');
  bg.innerHTML = `<svg viewBox="0 0 ${MW * 10} ${MH * 10}" preserveAspectRatio="none" aria-hidden="true">
    <rect class="${HERE.inside ? 'am-in' : 'am-gr'}" width="${MW * 10}" height="${MH * 10}"/>${inside}${water}<g class="am-gps">${gpS}</g><g class="am-gp">${gp}</g><g class="am-ts">${tuftS}</g><g class="am-t">${tuft}</g>${snow}${deco}${tr}${boss}${items}</svg>`;
  advDrawNpc();
  advMe(true);
}
function advMe(instant){
  const a = advData(), me = advQ('.adv-me'), lead = a.p.find(m => m.h > 0) || a.p[0];
  if (!me) return;
  if (instant) me.style.transition = 'none';
  me.style.left = (a.pos[0] / advW() * 100) + '%'; me.style.top = (a.pos[1] / advH() * 100) + '%';
  me.style.width = (100 / advW()) + '%'; me.style.height = (100 / advH()) + '%';
  // 洞窟、晚上：光跟著帶頭的走
  const mp = advQ('.adv-map'); if (mp){ mp.style.setProperty('--mx', ((a.pos[0] + .5) / advW() * 100).toFixed(1) + '%'); mp.style.setProperty('--my', ((a.pos[1] + .5) / advH() * 100).toFixed(1) + '%'); }
  const key = lead ? lead.s + (lead.sh ? '*' : '') : '';
  if (me.dataset.s !== key){ me.dataset.s = key; me.innerHTML = lead ? `<span class="adv-mep">${advPicM(lead)}</span>` : ''; }
  me.classList.toggle('flip', advFace < 0);
  if (instant){ me.offsetWidth; me.style.transition = ''; }
}
function advTip(t, ms = 2200){
  const p = advQ('.adv-tip'); if (!p) return;
  p.textContent = t; p.hidden = false; clearTimeout(advTip.t);
  advTip.t = setTimeout(() => { p.hidden = true; }, ms);
}
let advStepT = 0;
const advBump = () => { advMe(); const me = advQ('.adv-me'); me.classList.remove('bump'); me.offsetWidth; me.classList.add('bump'); };
function advStep(dx, dy){
  const a = advData();
  if (advBusy || advBt || !a.p.length || !advQ('.adv-sheet').hidden) return false;
  const now = Date.now(); if (now - advStepT < 150) return false; advStepT = now;
  if (dx) advFace = dx;
  const H = advHere(), nx = a.pos[0] + dx, ny = a.pos[1] + dy, c = advTile(nx, ny);
  const stop = () => { advPath = null; clearInterval(advHold); advHold = null; };
  // 出口（走到邊上、門）
  const g = (H.go || []).find(o => o.x === nx && o.y === ny);
  if (g){
    stop();
    if (g.need && !g.need(a)){ if (g.boss) advBossAsk(); else if (g.no) advTip(g.no, 2600); else advBump(); return false; }
    advWarp(g.to, g.at); return true;
  }
  if (c === 'H'){ stop(); advRest(); return false; }
  if (c === 'C'){ stop(); advCenter(); return false; }
  if (c === 'M'){ stop(); advShop(() => advSheetClose()); return false; }
  if (c === 'S'){ stop(); advTip((H.sign || {})[nx + ',' + ny] || '牌子上的字看不清楚。', 3400); return false; }
  if (c === 'B'){ stop(); advBossAsk(); return false; }
  const n = advNpcAt(nx, ny); if (n){ stop(); advTalk(n); return false; }
  const it = advItemAt(nx, ny); if (it){ stop(); advPickItem(it); return false; }
  if (c === 'w' && a.map === 'r1' && !a.platy){ stop(); advPlaty(); return false; }
  if (!advWalk(nx, ny)){ advBump(); return false; }
  a.pos = [nx, ny]; advMe(); save();
  if (a.spray > 0 && !--a.spray) advTip('香包的味道散掉了。', 2200);
  // 第一次走到池塘邊：鴨比冒出來（1203-112）
  if (a.map === 'r1' && !a.platy && !a.pm && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([ex, ey]) => advTile(nx + ex, ny + ey) === 'w')){
    stop(); advBusy = true; setTimeout(() => { advBusy = false; advPlaty(); }, 200); return true;
  }
  // 訓練家看到你：頭上冒「！」，走過來
  const seer = advSeen(); if (seer){ stop(); advBusy = true; setTimeout(() => advSpotted(seer), 150); return true; }
  if ((c === 'g' || (H.cave && c === ',')) && Math.random() < (c === 'g' ? 1 / 9 : 1 / 14) && !advSprayOk(ny)){ stop(); advBusy = true; setTimeout(() => { advBusy = false; advWild(ny); }, 200); }
  return true;
}
// 香包：帶頭那隻比這一段草叢最強的還高級，就不會遇到
function advSprayOk(row){
  const a = advData(); if (!(a.spray > 0)) return false;
  const z = (advHere().zones || []).find(z => row >= z.rows[0] && row <= z.rows[1]), lead = a.p.find(m => m.h > 0);
  return !!(z && lead && lead.l > z.lv[1]);
}
// 換地圖：畫面淡出淡入
function advWarp(to, at){
  const a = advData(); a.map = to; a.pos = at.slice(); save();
  const m = advQ('.adv-map'); if (m){ m.classList.remove('warp'); m.offsetWidth; m.classList.add('warp'); }
  advFit(); advDraw();
  const H = advHere(), ev = H.enter && H.enter(a);
  if (ev){ advBusy = true; setTimeout(() => { advBusy = false; advEvent(ev); }, 450); }
}
// 站著的：畫在地圖上（訓練家臉朝哪邊，打過的就不再看你）
function advDrawNpc(){
  const map = advQ('.adv-map'); if (!map) return;
  let ly = map.querySelector('.adv-npcs');
  if (!ly){ ly = document.createElement('div'); ly.className = 'adv-npcs'; map.insertBefore(ly, map.querySelector('.adv-me')); }
  const a = advData(), w = advW(), h = advH();
  ly.innerHTML = advNpcs().map(n => `<div class="adv-npc f-${n.face || 'd'}${n.tr && !a.tr[n.id] ? ' tr' : ''}${n.leader ? ' ld' : ''}" data-id="${n.id}" style="left:${n.x / w * 100}%;top:${n.y / h * 100}%;width:${100 / w}%;height:${100 / h}%"><span class="adv-mep">${advPic(advSOf(n))}</span></div>`).join('');
}
const ADV_FACE = {u: [0, -1], d: [0, 1], l: [-1, 0], r: [1, 0]};
// 有沒有還沒打過的訓練家看到你
function advSeen(){
  const a = advData();
  for (const n of advNpcs()){
    if (!n.tr || !n.see || a.tr[n.id] || n.leader) continue;
    const [fx, fy] = ADV_FACE[n.face || 'd'];
    for (let i = 1; i <= n.see; i++){
      const x = n.x + fx * i, y = n.y + fy * i;
      if (x === a.pos[0] && y === a.pos[1]) return n;
      if (!advWalkT(x, y) || advNpcAt(x, y)) break;
    }
  }
  return null;
}
async function advSpotted(n){
  const a = advData(), el = advQ(`.adv-npc[data-id="${n.id}"]`);
  if (el){ el.classList.add('alert'); }
  await advWait(650);
  // 走到你旁邊
  if (el){
    const [fx, fy] = ADV_FACE[n.face || 'd'], d = Math.abs(a.pos[0] - n.x) + Math.abs(a.pos[1] - n.y) - 1;
    for (let i = 1; i <= d; i++){ el.style.left = ((n.x + fx * i) / advW() * 100) + '%'; el.style.top = ((n.y + fy * i) / advH() * 100) + '%'; await advWait(190); }
    el.classList.remove('alert');
  }
  advBusy = false;
  advTrainer(n);
}
// 說話：一張小卡，左邊是誰，右邊是說的話
function advSayCard(pic, name, lines, lock){
  return advPick(`<div class="adv-talk"><span class="adv-tp">${pic}</span><div><b>${name}</b><p class="adv-say">${lines.join('<br>')}</p></div></div>
    <button type="button" class="btn" data-pick="ok">好</button>`, lock);
}
async function advTalk(n){
  const a = advData(), s = advSOf(n), name = n.tr ? n.tr.n : ADV_SP[s].n;
  if (n.rival){ advEvent('rival' + n.rival); return; }
  if (n.third){
    await advSayCard(advPic(s), name, ADV_THIRD_TALK[s] || ['我也想一起去。']);
    if ([...a.p, ...a.box].some(m => m.s === s)) return;
    const m = advNew(s, 35); m.t = todayStr(); const full = a.p.length >= 6; (full ? a.box : a.p).push(m); a.dex[s] = 2; save(); advDraw();
    await advPick(`<h3>${advName(m)}加入了</h3><div class="adv-big">${advPic(s)}</div><p class="adv-say">九隻娃娃都到齊了。</p>
      <p class="adv-note">${advName(m)} 35 級。${full ? '隊伍滿了，先去花園。' : '跟在隊伍最後面。'}</p><button type="button" class="btn" data-pick="ok">好</button>`, true);
    return;
  }
  if (n.tr && !a.tr[n.id]){
    if (n.leader){ await advSayCard(advPic(s), name, [n.tr.hi || '來比賽吧。']); }
    advTrainer(n); return;
  }
  // 冠軍打完以後還可以再比（沒有幣）
  if (n.champ){
    const k = await advPick(`<div class="adv-talk"><span class="adv-tp">${advPic(s)}</span><div><b>${name}</b><p class="adv-say">${a.p.some(m => m.s === 'sloth') ? '（薯餅在你的隊伍裡打了一個哈欠。）<br>這張床好像還有別人在等你……' : '要再比一次嗎？慢慢比。'}</p></div></div>
      <div class="adv-btns"><button type="button" class="btn" data-pick="no">先不要</button><button type="button" class="btn y" data-pick="go">再比一次</button></div>`);
    if (k === 'go') advTrainer(n);
    return;
  }
  await advSayCard(advPic(s), name, n.tr ? (n.after || [n.tr.lose || '']) : n.say || ['……']);
}
// 訓練家的隊伍：館主、對手的資質固定比較好（每項 20），其他隨機
function advTeam(list, good){
  return list.map(([s, l, o]) => advNew(s, l, Object.assign(good ? {iv: [20, 20, 20, 20, 20, 20]} : {}, o || {})));
}
function advTrainer(n){
  const t = n.tr, team = advTeam(t.team, n.leader || n.rival);
  advBattle(team[0], {tr: {id: n.id, n: t.n, pic: advSOf(n), team, ai: t.ai || 1, heal: t.heal || 0, prize: t.prize || 0, hi: n.leader ? '' : t.hi, lose: t.lose, win: t.win,
    done: async win => {
      advDraw();
      if (!win) return;
      if (t.badge) await advLeaderWin(n);
      else if (n.champ) await advChampWin(n);
      else if (n.after) await advSayCard(advPic(advSOf(n)), t.n, n.after);
    }}});
}
const ADV_BADGES = {soft: '棉被徽章', water: '泡泡徽章', sweet: '點心徽章', wild: '元氣徽章'};
// 館主輸了：徽章、送的東西、館主加入隊伍
async function advLeaderWin(n){
  const a = advData(), t = n.tr, first = !a.badge[t.badge];
  if (!first) return;
  a.badge[t.badge] = Date.now();
  if (t.gift) a.bag[t.gift] = (a.bag[t.gift] || 0) + 1;
  save();
  await advPick(`<h3>拿到${ADV_BADGES[t.badge]}了！</h3><div class="adv-big adv-badge b-${t.badge}">${advBadgeSvg(t.badge)}</div>
    <p class="adv-say">${t.n}給你${ADV_BADGES[t.badge]}${t.gift ? `，還有一個${ADV_ITEMS[t.gift].n}` : ''}。</p>
    <p class="adv-note">${t.gift ? ADV_ITEMS[t.gift].d + '<br>' : ''}小店會賣更多東西了。</p><button type="button" class="btn" data-pick="ok">好</button>`, true);
  if (t.join && ![...a.p, ...a.box].some(m => m.s === t.join)){
    const ace = t.team[t.team.length - 1], m = advNew(t.join, ace[1]); m.t = todayStr();
    const full = a.p.length >= 6; (full ? a.box : a.p).push(m); a.dex[t.join] = 2; save(); advDraw();
    await advPick(`<h3>${advName(m)}加入了</h3><div class="adv-big">${advPic(t.join)}</div>
      <p class="adv-say">${ADV_JOIN_TALK[t.join] || `${advName(m)}說要跟你一起走。`}</p>
      <p class="adv-note">${advName(m)} ${m.l} 級，${ADV_SP[t.join].t.map(x => ADV_TYPES[x].n).join('・')}。${full ? '隊伍滿了，先去花園。' : '跟在隊伍最後面。'}</p>
      <button type="button" class="btn" data-pick="ok">好</button>`, true);
  }
}
const ADV_JOIN_TALK = {
  egg: '「躺哪裡都一樣……我跟你走好了。比賽的時候叫我，沒叫我就讓我睡。」',
  moodeng: '「不准你贏的！！……算了，我跟你走，下次換我贏！！」',
  nyanko: '「本大爺就勉強陪你走一段。點心要分本大爺。」',
  dino: '「嘿嘿，躲貓貓我輸了。那我跟你走，路上繼續玩！」',
  sloth: '「你回來啦……那我們一起走吧。慢慢走。」',
};
// 徽章的圖
const advBadgeSvg = k => { const c = ADV_TYPES[k] ? ADV_TYPES[k].c : '#ffd36e';
  return `<svg class="adv-svg" viewBox="0 0 100 100"><circle cx="50" cy="54" r="32" fill="#23264a" opacity=".2"/><circle cx="50" cy="50" r="32" fill="${c}"/><circle cx="50" cy="50" r="24" fill="#fffdf8" opacity=".55"/><path d="${advStar(50, 50, 18, 8)}" fill="${c}"/><ellipse cx="38" cy="34" rx="9" ry="5" fill="#fff" opacity=".5" transform="rotate(-30 38 34)"/></svg>`; };
// 劇情
async function advEvent(k){
  const a = advData();
  // 對手：rival1、rival2……（js/advworld.js 的 ADV_RIVAL_TEAMS、ADV_RIVAL_TALK）
  const rm = /^rival(\d)$/.exec(k);
  if (rm){
    if (a.ev[k]) return;
    const i = rm[1], s = advRivalS(), T = ADV_RIVAL_TALK[s], n = advNpcs().find(x => x.rival == i), el = n && advQ(`.adv-npc[data-id="${n.id}"]`);
    if (el) el.classList.add('alert');
    await advWait(500);
    await advSayCard(advPic(s), ADV_SP[s].n, [i === '1' ? '咦，是你！' : '又見面了！', T['hi' + i]]);
    const team = advTeam(ADV_RIVAL_TEAMS[k](s), true);
    advBattle(team[0], {tr: {id: k, n: ADV_SP[s].n, pic: s, team, ai: +i >= 3 ? 3 : 2, heal: +i - 1, prize: 10 * +i, lose: T['lose' + i], win: T['win' + i],
      done: async win => { if (!win){ advDraw(); return; } a.ev[k] = Date.now(); save(); await advSayCard(advPic(s), ADV_SP[s].n, [T['after' + i]]); advDraw(); if (T['join' + i]) await advRivalJoin(s); }}});
  }
}
// 冠軍：第一次打贏拍進「薯餅的相簿」，薯餅加入
async function advChampWin(n){
  const a = advData(), t = n.tr;
  if (!a.ev.champ){
    a.ev.champ = Date.now();
    a.hof = Array.isArray(a.hof) ? a.hof : [];
    a.hof.push({t: Date.now(), team: a.p.map(m => [m.s, m.l, m.sh ? 1 : 0])});
    if (t.gift) a.bag[t.gift] = (a.bag[t.gift] || 0) + 1;
    save();
    await advPick(`<h3>冠軍！</h3><div class="adv-hof">${a.p.map(m => `<span>${advPicM(m)}<small>${advName(m)} ${m.l} 級</small></span>`).join('')}</div>
      <p class="adv-say">薯餅慢慢地拿出一本相簿，把你們拍了進去。<br>「這是今年最厲害的一隊。……我會記得的。」</p>
      <p class="adv-note">打進薯餅的相簿了（圖鑑最下面可以看）。</p><button type="button" class="btn" data-pick="ok">好</button>`, true);
    if (t.join && ![...a.p, ...a.box].some(m => m.s === t.join)){
      const m = advNew(t.join, 40); m.t = todayStr(); const full = a.p.length >= 6; (full ? a.box : a.p).push(m); a.dex[t.join] = 2; save(); advDraw();
      await advPick(`<h3>薯餅加入了</h3><div class="adv-big">${advPic('sloth')}</div><p class="adv-say">${ADV_JOIN_TALK.sloth}</p>
        <p class="adv-note">薯餅 40 級。${full ? '隊伍滿了，先去花園。' : '跟在隊伍最後面。'}</p><button type="button" class="btn" data-pick="ok">好</button>`, true);
    }
    await advPick(`<h3>謝謝你陪薯餅的小窩出門冒險</h3><p class="adv-say">九隻娃娃都在你身邊了。<br>草叢裡還有沒見過的小怪，花園裡的朋友也在等你。<br>想再比一次的話，冠軍一直都在這張床上。</p>
      <p class="adv-note">之後還會有新的地方和傳說的小怪。</p><button type="button" class="btn y" data-pick="ok">繼續冒險</button>`, true);
  } else {
    a.hof = Array.isArray(a.hof) ? a.hof : []; a.hof.push({t: Date.now(), team: a.p.map(m => [m.s, m.l, m.sh ? 1 : 0])}); if (a.hof.length > 20) a.hof.splice(0, a.hof.length - 20); save();
    await advSayCard(advPic('sloth'), t.n, ['又贏了……你們真的很厲害。', '我再拍一張。']);
  }
}
// 對手最後一次打完：跟你走
async function advRivalJoin(s){
  const a = advData(); if ([...a.p, ...a.box].some(m => m.s === s)) return;
  const lv = Math.max(5, ...a.p.map(m => m.l)) - 2, m = advNew(s, lv); m.t = todayStr();
  const full = a.p.length >= 6; (full ? a.box : a.p).push(m); a.dex[s] = 2; save(); advDraw();
  await advPick(`<h3>${advName(m)}加入了</h3><div class="adv-big">${advPic(s)}</div>
    <p class="adv-say">${advName(m)}說要跟你一起走。以後一起練習。</p>
    <p class="adv-note">${advName(m)} ${m.l} 級。${full ? '隊伍滿了，先去花園。' : '跟在隊伍最後面。'}</p><button type="button" class="btn" data-pick="ok">好</button>`, true);
}
// 休息站：回滿、花園
async function advCenter(){
  advHealAll(); advSetLast(); save();
  const k = await advPick(`<h3>${advHere().rest || '休息站'}</h3><p class="adv-say">大家在休息站睡了一下，體力和招式次數都回滿了。</p>
    <p class="adv-note">累倒了會回到最後休息的地方。</p>
    <div class="adv-btns"><button type="button" class="btn" data-pick="box">隊伍和花園</button><button type="button" class="btn y" data-pick="go">繼續冒險</button></div>`);
  if (k === 'box') advParty(true);
}
// 撿地上的東西
function advPickItem(it){
  const a = advData(), n = it.n || 1;
  a.pick[it.k] = Date.now(); a.bag[it.id] = (a.bag[it.id] || 0) + n; save(); advDraw();
  advTip(`撿到了${ADV_ITEMS[it.id].n}${n > 1 ? ` × ${n}` : ''}！`, 2400);
}
function advMapTap(ev){
  const a = advData(); if (advBusy || advBt || !a.p.length) return;
  const r = advQ('.adv-map').getBoundingClientRect();
  const tx = Math.floor((ev.clientX - r.left) / r.width * advW()), ty = Math.floor((ev.clientY - r.top) / r.height * advH());
  const special = advSpecial(tx, ty);
  if (!special && !advWalk(tx, ty)) return;
  // 找路（BFS）；點的是門、牌子、枕頭山怪就走到旁邊再碰一下
  const key = (x, y) => y * 100 + x, prev = new Map([[key(...a.pos), null]]), q = [a.pos.slice()];
  let end = null;
  while (q.length){
    const [x, y] = q.shift();
    if (special ? Math.abs(x - tx) + Math.abs(y - ty) === 1 : x === tx && y === ty){ end = [x, y]; break; }
    for (const [dx, dy] of [[0, -1], [1, 0], [0, 1], [-1, 0]]){
      const nx = x + dx, ny = y + dy; if (!advWalk(nx, ny) || prev.has(key(nx, ny))) continue;
      prev.set(key(nx, ny), [x, y]); q.push([nx, ny]);
    }
  }
  if (!end) return;
  const steps = []; let cur = end;
  while (cur && !(cur[0] === a.pos[0] && cur[1] === a.pos[1])){ const p = prev.get(key(...cur)); steps.unshift([cur[0] - p[0], cur[1] - p[1]]); cur = p; }
  if (special) steps.push([tx - end[0], ty - end[1]]);
  const id = advPath = {};
  const next = () => {
    if (advPath !== id || !steps.length) return;
    advStepT = 0;
    const [dx, dy] = steps.shift(), ok = advStep(dx, dy);
    if (ok && steps.length && advPath === id && !advBusy) setTimeout(next, 180);
  };
  next();
}

/* ---------- 小視窗 ---------- */
function advSheet(html, lock){
  const s = advQ('.adv-sheet');
  s.onclick = null;
  s.innerHTML = `<div class="adv-card">${lock ? '' : '<button type="button" class="adv-x" aria-label="關掉">×</button>'}${html}</div>`;
  s.hidden = false; s.dataset.lock = lock ? '1' : '';
  const x = s.querySelector('.adv-x'); if (x) x.onclick = () => advSheetClose();
  s.querySelector('.adv-card').scrollTop = 0;
  return s;
}
function advSheetClose(){
  const s = advQ('.adv-sheet'); if (!s) return;
  s.hidden = true; s.innerHTML = ''; s.dataset.lock = '';
  if (advSheet.done){ const f = advSheet.done; advSheet.done = null; f(); }
}
// 在小視窗裡選一個，回傳選到的值（null = 關掉）
function advPick(html, lock){
  return new Promise(res => {
    const s = advSheet(html, lock);
    advSheet.done = () => res(null);
    s.onclick = ev => {
      const b = ev.target.closest('[data-pick]'); if (!b || b.disabled) return;
      advSheet.done = null; s.onclick = null; advSheetClose(); res(b.dataset.pick);
    };
  });
}
const advHpBar = m => { const M = advMax(m), r = Math.max(0, m.h) / M;
  return `<span class="adv-hp"><i style="width:${(r * 100).toFixed(1)}%" class="${r > .5 ? '' : r > .2 ? 'y' : 'r'}"></i></span>`; };
const advStChip = m => m.h <= 0 ? '<i class="adv-st adv-st-ko">累倒</i>' : m.st ? `<i class="adv-st adv-st-${m.st}">${ADV_STATUS[m.st]}</i>` : '';
const advRow = (m, extra = '') => `<div class="adv-row"><span class="adv-rp">${advPicM(m)}</span><span class="adv-rn"><b>${advName(m)}</b> <small>${m.l} 級</small> ${advStChip(m)}<br>${advHpBar(m)}<small class="adv-hpn">${Math.max(0, m.h)} / ${advMax(m)}</small></span>${extra}</div>`;

/* ---------- 三選一 ---------- */
async function advStarter(){
  const a = advData();
  const card = s => { const sp = ADV_SP[s]; return `<button type="button" class="adv-pick" data-pick="${s}"><span class="adv-pp">${advPic(s)}</span><b>${sp.n}</b>${sp.t.map(advChip).join('')}<small>${sp.d}</small></button>`; };
  const s = await advPick(`<h3>出門冒險</h3>
    <p class="adv-say">小窩後面那條小路的草叢裡，有野生的小怪喔……<br>牠們很愛比賽，比完了，送點心就會變成朋友。<br>我走路太慢了……你帶一隻去吧。</p>
    <p class="adv-note">三隻互相剋：${[['wild', 'hard'], ['hard', 'dream'], ['dream', 'wild']].map(([x, y]) => `${ADV_TYPES[x].n}打${ADV_TYPES[y].n}很有效`).join('、')}。</p>
    <div class="adv-picks">${ADV_STARTERS.map(card).join('')}</div>`, true);
  if (!s) return;
  const m = advNew(s, 5);
  a.p = [m]; a.t0 = a.t0 || Date.now(); a.st = s;
  a.bag.cookie += 5; a.bag.cocoa += 3; a.bag.mint += 1;
  a.pos = ADV_START.slice();
  save(); advDraw();
  await advPick(`<h3>${advName(m)}跟你一起出發</h3><div class="adv-big">${advPic(s)}</div>
    <p class="adv-say">薯餅塞了 5 個小餅乾、3 杯熱可可、1 顆薄荷糖在背包裡。<br>走進草叢就會遇到小怪。累了就回小窩後門休息。</p>
    <button type="button" class="btn" data-pick="ok">出發</button>`, true);
}

/* ---------- 小窩後門：休息、小店、花園 ---------- */
async function advRest(){
  advHealAll(); advSetLast(); save();
  const k = await advPick(`<h3>小窩後門</h3><p class="adv-say">大家在門口休息了一下，體力和招式次數都回滿了。</p>
    <div class="adv-btns"><button type="button" class="btn" data-pick="shop">小店</button><button type="button" class="btn" data-pick="box">隊伍和花園</button>
    <button type="button" class="btn" data-pick="home">回小窩</button><button type="button" class="btn y" data-pick="go">繼續冒險</button></div>`);
  if (k === 'shop') advShop();
  else if (k === 'box') advParty(true);
  else if (k === 'home') advClose();
}
// 道具的小圖：沒有畫的照種類給一個
const ADV_ITEM_C = {ball: '#ffc2dc', heal: '#a8d8f5', cure: '#bff0dc', revive: '#d6ccff', pp: '#ffe3a3', hold: '#f6d7b0', evo: '#e4dcff', spray: '#d8f0c8', key: '#eee'};
const advItemIcon = id => { if (advItemSvg[id]) return advItemSvg[id]; const it = ADV_ITEMS[id] || {}, c = it.boost ? ADV_TYPES[it.boost].c : ADV_ITEM_C[it.k] || '#eee';
  return `<svg viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="16" rx="5" fill="${c}" stroke="${ADV_INK}" stroke-opacity=".5" stroke-width="1.4"/><text x="12" y="16" font-size="9" text-anchor="middle" fill="${ADV_INK}">${(it.n || '?')[0]}</text></svg>`; };
// 這一間小店賣到第幾級（小窩後門 0；新的鎮在 js/advworld.js 設）
const advShopLv = () => { try { return typeof advHere === 'function' ? (advHere().shop || 0) : 0; } catch (e) { return 0; } };
// back：按「回去」回到哪裡（小窩後門那一頁，或從背包來的就回背包）
function advShop(back = advRest){
  const a = advData(), lv = Math.max(advShopLv(), ...Object.keys(a.badge).map(k => ADV_BADGE_SHOP[k] || 0));
  const list = ADV_ITEM_ORDER.filter(id => ADV_ITEMS[id].shop != null && ADV_ITEMS[id].shop <= lv && ADV_ITEMS[id].p > 0);
  const html = () => `<h3>小店</h3><p class="adv-note">用小窩的幣買。你有 <span class="adv-ci">${COIN}</span><b>${S.coins}</b> 枚。${lv ? '' : '拿到徽章以後，會賣更多東西。'}</p>
    <div class="adv-list">${list.map(id => { const it = ADV_ITEMS[id];
      return `<div class="adv-row"><span class="adv-ic">${advItemIcon(id)}</span><span class="adv-rn"><b>${it.n}</b> <small>有 ${a.bag[id] || 0} 個</small><br><small>${it.d}</small></span>
        <button type="button" class="btn sm" data-buy="${id}" ${S.coins < it.p ? 'disabled' : ''}>${it.p} 枚</button></div>`; }).join('')}</div>
    <button type="button" class="btn" data-back="1">回去</button>`;
  const s = advSheet(html());
  s.onclick = ev => {
    if (ev.target.closest('[data-back]')){ s.onclick = null; back(); return; }
    const b = ev.target.closest('[data-buy]'); if (!b || b.disabled) return;
    const it = ADV_ITEMS[b.dataset.buy]; if (S.coins < it.p) return;
    S.coins -= it.p; a.bag[b.dataset.buy] = (a.bag[b.dataset.buy] || 0) + 1; save(); advCoins();
    s.querySelector('.adv-card').innerHTML = '<button type="button" class="adv-x" aria-label="關掉">×</button>' + html();
    s.querySelector('.adv-x').onclick = () => advSheetClose();
  };
}
// 徽章讓每一間小店多賣一級（拿到棉被徽章，小窩後門也開始賣棉被鎮的東西）
const ADV_BADGE_SHOP = {soft: 1, water: 2, sweet: 3, wild: 4};

/* ---------- 隊伍、花園、看一隻 ---------- */
function advParty(box){
  const a = advData();
  const itm = m => m.it ? `<small class="adv-hold">${advItemIcon(m.it)}${ADV_ITEMS[m.it].n}</small>` : '';
  const paint = () => {
    const P = a.p.map((m, i) => advRow(m, `<span class="adv-rb">${itm(m)}<button type="button" class="btn sm" data-see="${m.u}">看看</button><button type="button" class="btn sm" data-hold="${m.u}">${m.it ? '拿下' : '帶東西'}</button>${i ? `<button type="button" class="btn sm" data-lead="${m.u}">排第一</button>` : ''}${box && a.p.length > 1 ? `<button type="button" class="btn sm" data-tobox="${m.u}">去花園</button>` : ''}</span>`)).join('');
    const B = a.box.map(m => advRow(m, `<span class="adv-rb">${itm(m)}<button type="button" class="btn sm" data-see="${m.u}">看看</button>${box ? `<button type="button" class="btn sm" data-take="${m.u}" ${a.p.length >= 6 ? 'disabled' : ''}>帶上</button>` : ''}</span>`)).join('');
    return `<h3>隊伍 <small>${a.p.length} / 6</small></h3><div class="adv-list">${P}</div>
      <h3>花園 <small>${a.box.length} 隻</small></h3>${a.box.length ? `<div class="adv-list">${B}</div>` : '<p class="adv-note">交到朋友的小怪，隊伍滿了就會來花園玩。</p>'}
      ${box ? '' : '<p class="adv-note">要帶花園的朋友出門，回休息的地方換。</p>'}`;
  };
  const s = advSheet(paint());
  s.onclick = async ev => {
    const b = ev.target.closest('button'); if (!b || b.disabled) return;
    const find = u => a.p.find(m => m.u == u) || a.box.find(m => m.u == u);
    if (b.dataset.see){ advSummary(find(b.dataset.see), () => advParty(box)); return; }
    if (b.dataset.hold){
      const m = find(b.dataset.hold);
      if (m.it){ a.bag[m.it] = (a.bag[m.it] || 0) + 1; m.it = ''; }
      else { const id = await advBagPick(false, 'hold', `${advName(m)}要帶什麼？`); if (id){ a.bag[id]--; m.it = id; } save(); advParty(box); return; }
    }
    else if (b.dataset.lead){ const i = a.p.findIndex(m => m.u == b.dataset.lead); a.p.unshift(a.p.splice(i, 1)[0]); }
    else if (b.dataset.tobox){ const i = a.p.findIndex(m => m.u == b.dataset.tobox); a.box.push(a.p.splice(i, 1)[0]); }
    else if (b.dataset.take){ const i = a.box.findIndex(m => m.u == b.dataset.take); if (a.p.length < 6) a.p.push(a.box.splice(i, 1)[0]); }
    else return;
    save(); advMe();
    s.querySelector('.adv-card').innerHTML = '<button type="button" class="adv-x" aria-label="關掉">×</button>' + paint();
    s.querySelector('.adv-x').onclick = () => advSheetClose();
  };
}
const advMoveLine = (id, pp) => { const v = ADV_MOVES[id];
  return `<div class="adv-mv">${advChip(v.t)}<b>${v.n}</b><small>${{p: '力氣招', s: '心思招', x: '變化招'}[v.c]}${v.pw ? (v.fix ? '・固定傷害' : `・威力 ${v.pw}${v.hits ? ` × ${Array.isArray(v.hits) ? v.hits.join('～') : v.hits}` : ''}`) : ''}・命中 ${v.ac || '一定中'}・次數 ${pp != null ? pp + ' / ' : ''}${v.pp}</small><small class="adv-mvd">${v.d}</small></div>`; };
function advSummary(m, back){
  const st = advStats(m), sp = ADV_SP[m.s], nx = sp.ls.find(x => x[0] > m.l);
  const need = m.l < ADV_MAX_LV ? advLvExp(m.l + 1) - m.x : 0;
  const [up, dn] = advNt(m.nt), ab = ADV_ABIL[m.ab] || {n: '—', d: ''};
  // 天生資質最高的那一項（一樣高的時候照原版：從體力那邊數過來第一個）
  const best = ADV_SK[m.iv.indexOf(Math.max(...m.iv))];
  const evo = sp.evo ? sp.evo.map(e => `${e.lv ? `${e.lv} 級${e.night ? '（晚上）' : ''}` : `用${ADV_ITEMS[e.it].n}`}會長大成${ADV_SP[e.to].n}`).join('；') : '';
  const s = advSheet(`<div class="adv-sum"><span class="adv-big">${advPicM(m)}</span><div><h3>${advName(m)}${m.sh ? ' <i class="adv-shn">✧ 閃亮亮</i>' : ''} <small>${m.l} 級</small></h3>${sp.t.map(advChip).join('')} ${advStChip(m)}
      <p class="adv-note">${sp.d}</p></div></div>
    <div class="adv-tags"><span><small>個性</small><b>${ADV_NATURES[m.nt]}</b>${up !== dn ? `<small>${ADV_STAT[ADV_SK[up]]}↑ ${ADV_STAT[ADV_SK[dn]]}↓</small>` : '<small>沒有變化</small>'}</span>
      <span><small>特性</small><b>${ab.n}</b><small>${ab.d}</small></span>
      <span><small>帶著</small><b>${m.it ? ADV_ITEMS[m.it].n : '沒有'}</b>${m.it ? `<small>${ADV_ITEMS[m.it].d.replace(/^帶著：/, '')}</small>` : ''}</span></div>
    <p class="adv-note">天生${ADV_BEST[best]}。</p>
    <div class="adv-stats">${ADV_SK.map((k, i) => `<span class="${i === up && up !== dn ? 'up' : i === dn && up !== dn ? 'dn' : ''}"><small>${ADV_STAT[k]}</small><b>${k === 'hp' ? `${Math.max(0, m.h)} / ${st.hp}` : st[k]}</b><i style="width:${Math.min(100, sp.b[i] / 1.3).toFixed(0)}%"></i><em style="width:${(m.ep[i] / 252 * 100).toFixed(0)}%"></em></span>`).join('')}</div>
    <p class="adv-note">${m.l < ADV_MAX_LV ? `再 ${need} 點經驗升到 ${m.l + 1} 級。` : `已經 ${ADV_MAX_LV} 級了。`}${nx ? `${nx[0]} 級會學「${ADV_MOVES[nx[1]].n}」。` : ''}${evo ? '<br>' + evo + '。' : ''}<br><small>粗的是底子，下面細的是練習點數（打倒小怪拿到的）。</small></p>
    <div class="adv-mvs">${m.m.map((id, i) => advMoveLine(id, m.p[i])).join('')}</div>
    ${back ? '<button type="button" class="btn" data-back="1">回去</button>' : ''}`);
  s.onclick = ev => { if (ev.target.closest('[data-back]')){ s.onclick = null; back(); } };
}

/* ---------- 背包 ---------- */
// 分類列出來；inBt 對戰中（不能去小店），only 只列某一種（例如 'hold' 帶東西）
function advBagHtml(inBt, only, pick){
  const a = advData();
  return ADV_ITEM_KINDS.map(([name, ks]) => {
    const ids = ADV_ITEM_ORDER.filter(id => ks.includes(ADV_ITEMS[id].k) && (!only || ADV_ITEMS[id].k === only) && (a.bag[id] > 0 || (!only && ['cookie', 'cocoa', 'mint'].includes(id))));
    if (!ids.length) return '';
    return `<h4 class="adv-bagh">${name}</h4><div class="adv-list">${ids.map(id => { const it = ADV_ITEMS[id];
      const can = a.bag[id] > 0 && pick(it, id);
      return `<div class="adv-row"><span class="adv-ic">${advItemIcon(id)}</span><span class="adv-rn"><b>${it.n}</b> <small>× ${a.bag[id] || 0}</small><br><small>${it.d}</small></span>${can ? `<button type="button" class="btn sm" data-pick="${id}">${can === true ? '用' : can}</button>` : ''}</div>`; }).join('')}</div>`;
  }).join('') || '<p class="adv-note">背包是空的。</p>';
}
function advBagPick(inBt, only, title){
  const B = advBt;
  const pick = (it, id) => only ? (it.k === only ? '選這個' : false)
    : inBt ? (['ball', 'heal', 'cure', 'revive', 'pp'].includes(it.k) ? true : false)
    : (['heal', 'cure', 'revive', 'pp', 'evo', 'spray'].includes(it.k) ? true : it.k === 'hold' ? '給誰帶' : false);
  return advPick(`<h3>${title || '背包'}</h3>${advBagHtml(inBt, only, pick)}
    ${inBt ? '<p class="adv-note">比完以後，地圖上的「背包」可以去小店買。</p>' : only ? '' : '<p class="adv-note">點心在比賽的時候送給小怪。</p><button type="button" class="btn y adv-shopb" data-pick="shop">' + ADV_UI.shop + '去小店買</button>'}`);
}
async function advBag(){
  const a = advData();
  const k = await advBagPick(false);
  if (!k) return;
  // 12/8 使用者找不到哪裡買：背包直接開小店（以前只能走到小窩後門）；回去回到背包，休息還是要回後門
  if (k === 'shop'){ advShop(advBag); return; }
  const it = ADV_ITEMS[k];
  if (it.k === 'spray'){ a.spray = it.steps; a.bag[k]--; save(); await advPick(`<p class="adv-say">把${it.n}掛在背包上。${it.steps} 步之內，比帶頭那隻弱的小怪不會跑出來。</p><button type="button" class="btn" data-pick="ok">好</button>`); advBag(); return; }
  if (it.k === 'hold'){
    const m = await advChooseFor(k, true);
    if (m){ if (m.it) a.bag[m.it] = (a.bag[m.it] || 0) + 1; m.it = k; a.bag[k]--; save(); await advPick(`<p class="adv-say">${advName(m)}帶著${it.n}了。</p><button type="button" class="btn" data-pick="ok">好</button>`); }
    advBag(); return;
  }
  const m = await advChooseFor(k);
  if (!m){ advBag(); return; }
  if (it.k === 'evo'){ const to = advEvoTo(m, k); if (to){ a.bag[k]--; save(); await advEvolve(m, to); } advBag(); return; }
  const t = advUseItem(k, m); save(); await advPick(`<p class="adv-say">${t}</p><button type="button" class="btn" data-pick="ok">好</button>`); advBag();
}
function advItemOk(id, m){
  const it = ADV_ITEMS[id];
  if (it.k === 'heal') return m.h > 0 && m.h < advMax(m);
  if (it.k === 'cure') return m.h > 0 && !!m.st;
  if (it.k === 'revive') return m.h <= 0;
  if (it.k === 'pp') return m.p.some((p, i) => p < ADV_MOVES[m.m[i]].pp);
  if (it.k === 'evo') return !!advEvoTo(m, id);
  if (it.k === 'hold') return true;
  return false;
}
async function advChooseFor(id, hold){
  const a = advData(), it = ADV_ITEMS[id];
  const k = await advPick(`<h3>${it.n}要給誰${hold ? '帶' : ''}？</h3><div class="adv-list">${a.p.map(m => advRow(m, `<button type="button" class="btn sm" data-pick="${m.u}" ${advItemOk(id, m) ? '' : 'disabled'}>${it.k === 'evo' && !advEvoTo(m, id) ? '沒有用' : '給牠'}</button>`)).join('')}</div>`);
  return k ? a.p.find(m => m.u == k) : null;
}
function advUseItem(id, m){
  const a = advData(), it = ADV_ITEMS[id], M = advMax(m);
  a.bag[id]--;
  if (it.k === 'heal'){ const n = Math.min(it.hp, M - m.h); m.h += n; return `${advName(m)}喝了${it.n}，回了 ${n} 體力。`; }
  if (it.k === 'cure'){ m.st = ''; m.sl = 0; if (advBt){ const s = advBt.me.m === m ? advBt.me : null; if (s) s.tx = 0; } return `${advName(m)}吃了${it.n}，精神都回來了。`; }
  if (it.k === 'revive'){ m.h = Math.floor(M / 2); return `${advName(m)}靠著小枕頭休息，又站起來了。`; }
  if (it.k === 'pp'){ m.p = m.m.map(x => ADV_MOVES[x].pp); return `${advName(m)}吃了${it.n}，招式次數都回滿了。`; }
  return '';
}

/* ---------- 圖鑑 ---------- */
function advDex(){
  const a = advData();
  const seen = ADV_DEX.filter(s => a.dex[s]).length, got = ADV_DEX.filter(s => a.dex[s] === 2).length;
  const cell = s => { const k = a.dex[s] || 0, sp = ADV_SP[s];
    return `<button type="button" class="adv-dx ${k ? '' : 'un'}${sp.winter ? ' w' : ''}" data-dx="${s}" ${k ? '' : 'disabled'}><small>${String(sp.no).padStart(3, '0')}</small>${advSvg(s, k ? '' : 'sil')}<b>${k ? sp.n : sp.winter ? '冬天才會出現' : '？？？'}</b>${k === 2 ? '<i class="adv-got">朋友</i>' : ''}</button>`; };
  const chart = Object.keys(ADV_TYPES).map(t => `<div class="adv-chr">${advChip(t)}<span>打 ${Object.keys(ADV_CHART[t]).filter(d => ADV_CHART[t][d] === 2).map(d => `${advChip(d)}<small>${ADV_WHY[t + '>' + d]}</small>`).join('')}</span></div>`).join('');
  const s = advSheet(`<h3>小怪圖鑑 <small>見過 ${seen}・朋友 ${got} / ${ADV_DEX.length}</small></h3><div class="adv-dexg">${ADV_DEX.map(cell).join('')}</div>
    <h3>屬性相剋 <small>很有效 ×2</small></h3><div class="adv-chart">${chart}</div>
    ${Array.isArray(a.hof) && a.hof.length ? `<h3>薯餅的相簿 <small>${a.hof.length} 張</small></h3>${a.hof.slice().reverse().map(h => `<div class="adv-hofr"><small>${new Date(h.t).toLocaleDateString('zh-TW')}</small><div class="adv-hof">${h.team.map(([sp, l, sh]) => ADV_SP[sp] ? `<span>${advPic(sp, sh ? 'adv-shiny' : '')}<small>${ADV_SP[sp].n} ${l}</small></span>` : '').join('')}</div></div>`).join('')}` : ''}`);
  s.onclick = ev => {
    const b = ev.target.closest('[data-dx]'); if (!b) return;
    const sp = ADV_SP[b.dataset.dx], k = a.dex[b.dataset.dx];
    // 1219：每一張地圖的草叢都算（小路分三段，其他的寫地圖名字）
    const k0 = b.dataset.dx, places = [];
    for (const [mk, W] of Object.entries(ADV_WORLD)) (W.zones || []).forEach((z, i) => { if (z.mons[k0] || (z.night || {})[k0] || (z.xmas || {})[k0]) places.push(mk === 'r1' ? ['小路下面的草叢', '小路中間的草叢', '小路上面的草叢'][i] || W.n : W.n); });
    const pre = Object.entries(ADV_SP).filter(([, x]) => (x.evo || []).some(e => e.to === k0)).map(([, x]) => x.n);
    const where = sp.boss ? '小路最上面' : ([...new Set(places)].join('、') || (pre.length ? `${pre.join('、')}長大以後` : '還不知道')) + (sp.rare ? '（只有晚上）' : sp.winter ? '（只有冬天，聖誕市集的時候）' : k0 === 'drop' ? '（下雨天很多）' : '');
    const s2 = advSheet(`<div class="adv-sum"><span class="adv-big">${advSvg(b.dataset.dx)}</span><div><h3>${sp.n}</h3>${sp.t.map(advChip).join('')}${k === 2 ? ' <i class="adv-got">朋友</i>' : ''}<p class="adv-note">在哪裡：${where}</p></div></div>
      <p class="adv-say">${sp.d}</p><button type="button" class="btn" data-back="1">回圖鑑</button>`);
    s2.onclick = e2 => { if (e2.target.closest('[data-back]')){ s2.onclick = null; advDex(); } };
  };
}

/* ---------- 遇到小怪 ---------- */
function advWild(row){
  const z = (advHere().zones || []).find(z => row >= z.rows[0] && row <= z.rows[1]); if (!z) return;
  const t = Object.assign({}, z.mons, advNight() ? z.night || {} : {}, advXm() ? z.xmas || {} : {});
  if (advRain() && t.drop) t.drop *= 3;
  let r = Math.random() * Object.values(t).reduce((x, y) => x + y, 0), s = Object.keys(t)[0];
  for (const [k, w] of Object.entries(t)){ if ((r -= w) < 0){ s = k; break; } }
  const lv = ADV_SP[s].rare ? z.lv[1] : advR(z.lv[0], z.lv[1]);
  advBattle(advNew(s, lv), {});
}
async function advBossAsk(){
  const a = advData();
  if (a.boss){ advWarp('town1', [5, 11]); return; }
  const k = await advPick(`<div class="adv-big">${advSvg('pillow')}</div><p class="adv-say">枕頭山怪打了一個大哈欠：「要比賽嗎？比贏的話……我就跟你們一起走。」</p>
    <p class="adv-note">枕頭山怪 ${ADV_BOSS_LV} 級，${ADV_SP.pillow.t.map(t => ADV_TYPES[t].n).join('・')}。這一場不能逃跑，輸了也什麼都不會少。</p>
    <div class="adv-btns"><button type="button" class="btn" data-pick="no">再等一下</button><button type="button" class="btn y" data-pick="go">比賽</button></div>`);
  if (k === 'go') advBattle(advNew('pillow', ADV_BOSS_LV), {boss: 1});
}

/* ---------- 鴨比（1203-112）：冒險初版做的時候還沒有鴨比。三選一不動，走到池塘邊會遇到牠，加入隊伍 ---------- */
// 等級：隊伍最高的減 2，最少 5、最多 12（池塘在中間那段草叢旁邊，那裡的小怪 4～7 級）
const advPlatyLv = () => { const a = advData(); return Math.max(5, Math.min(12, Math.max(0, ...[...a.p, ...a.box].map(m => m.l)) - 2)); };
async function advPlaty(){
  const a = advData(); if (a.platy || advBt) return;
  a.pm = 1; save();
  const lv = advPlatyLv(), full = a.p.length >= 6;
  const k = await advPick(`<div class="adv-big">${advPic('platy')}</div>
    <p class="adv-say">池塘冒出一串泡泡……咕嚕咕嚕，是鴨比！<br>「咦，你們也在這裡？我出來玩水，游著游著就到這裡了。」<br>「我也可以一起去嗎？我會吐泡泡，也會潛水。」</p>
    <p class="adv-note">鴨比 ${lv} 級，${ADV_TYPES.water.n}屬性。${ADV_TYPES.water.n}打${Object.keys(ADV_CHART.water).filter(t => ADV_CHART.water[t] === 2).map(t => ADV_TYPES[t].n).join('、')}很有效。${full ? '隊伍已經 6 隻了，鴨比會先去花園。' : ''}</p>
    <div class="adv-btns"><button type="button" class="btn" data-pick="no">再等一下</button><button type="button" class="btn y" data-pick="go">一起走</button></div>`);
  if (k !== 'go'){ advTip('鴨比潛回池塘裡了。想帶牠走，再到池塘邊碰一下。', 2600); return; }
  if (a.platy) return;
  const m = advNew('platy', lv);
  (full ? a.box : a.p).push(m); a.platy = 1;
  save(); advDraw();
  await advPick(`<h3>鴨比加入了</h3><div class="adv-big">${advPic('platy')}</div>
    <p class="adv-say">鴨比甩了甩身上的水，${full ? '先去花園等你。要帶牠出門，回小窩後門換。' : '跟在隊伍最後面。'}</p>
    ${full ? '' : '<p class="adv-note">想讓鴨比先上場，打開「隊伍」按「排第一」。</p>'}
    <button type="button" class="btn" data-pick="ok">好</button>`, true);
}

/* ---------- 對戰 ----------
   1219 大改版：特性、帶著的東西、燙燙／凍凍／超黏、天氣、新招式效果、擊中要害等級、訓練家（對方好幾隻、會換人、AI 分級）、長大。
   js/advfx.js 包住 advBattle、advDmg、advAnim、advPaint、advSay、advLvPop：名字和參數不要改。 */
const advStg = () => ({atk: 0, def: 0, spa: 0, spd: 0, spe: 0, acc: 0, eva: 0});
// 一邊場上的樣子：cf 分心、fl 嚇一跳、chg 兩回合招、inv 鑽地／飛天、hit 這回合被打過、pr 守住、prc 連續守住、
// bd 被纏住、sd 被黏上、fe 聚氣、yw 打哈欠、lz 懶散、tx 超黏第幾回合、utp 打完要換
const advSide = m => ({m, stg: advStg(), cf: 0, fl: 0, chg: null, inv: '', hit: 0, pr: 0, prc: 0, bd: 0, sd: 0, fe: 0, yw: 0, lz: 0, tx: 0, utp: 0});
/* o：{boss 不能逃跑、不能送點心（枕頭山怪那種）,
       tr 訓練家：{id, n 名字, pic 頭像（ADV_SP 的 key）, team [小怪], ai 1～3, prize 幣, hi 開場那句, lose 輸給你說的, win 贏你說的, done(贏了沒)}} */
function advBattle(foe, o){
  const a = advData();
  const tr = o.tr || null, first = !a.dex[foe.s];
  for (const m of tr ? tr.team : [foe]) a.dex[m.s] = Math.max(a.dex[m.s] || 0, 1);
  save();
  const lead = a.p.findIndex(m => m.h > 0);
  advBt = {foe: advSide(foe), me: advSide(a.p[lead]), boss: !!o.boss, tr, runs: 0, part: new Set([a.p[lead].u]), end: false, wx: null, turn: 0, evq: []};
  // 小窩那邊在下雨，草叢裡的比賽一開始就是下雨天（一直下）
  if (advRain()) advBt.wx = {k: 'rain', n: 0};
  const el = advQ('.adv-bt');
  // 場景（12/8）：紙剪的天空、遠山、近山、草地，前面一排草；顏色跟著小窩的天色
  el.innerHTML = `<div class="adv-field ${advDark() ? 'night' : ''}">
      <div class="adv-scene" aria-hidden="true"><i class="adv-sun"></i><i class="adv-cloud c1"></i><i class="adv-cloud c2"></i>
        <svg class="adv-hills" viewBox="0 0 400 100" preserveAspectRatio="none"><path class="h2" d="M0 52C50 18 104 24 150 44S236 14 300 30S372 46 400 36V100H0Z"/><path class="h1" d="M0 74C64 46 132 66 200 60S326 40 400 62V100H0Z"/></svg>
        <i class="adv-meadow"><svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMin slice"><path class="mt" d="M40 40l4 -14l4 14ZM46 40l5 -18l5 18ZM53 40l4 -12l4 12ZM150 22l4 -14l4 14ZM156 22l5 -18l5 18ZM163 22l4 -12l4 12ZM250 58l4 -14l4 14ZM256 58l5 -18l5 18ZM263 58l4 -12l4 12ZM330 30l4 -14l4 14ZM336 30l5 -18l5 18ZM343 30l4 -12l4 12ZM370 120l4 -14l4 14ZM376 120l5 -18l5 18ZM383 120l4 -12l4 12ZM210 150l4 -14l4 14ZM216 150l5 -18l5 18ZM223 150l4 -12l4 12ZM60 200l4 -14l4 14ZM66 200l5 -18l5 18ZM73 200l4 -12l4 12ZM300 210l4 -14l4 14ZM306 210l5 -18l5 18ZM313 210l4 -12l4 12ZM120 110l4 -14l4 14ZM126 110l5 -18l5 18ZM133 110l4 -12l4 12ZM390 250l4 -14l4 14ZM396 250l5 -18l5 18ZM403 250l4 -12l4 12Z"/><g class="mf"><circle cx="95" cy="70" r="3.2"/><circle cx="104" cy="75" r="2.6"/><circle cx="280" cy="95" r="3.2"/><circle cx="289" cy="100" r="2.6"/><circle cx="180" cy="230" r="3.2"/><circle cx="189" cy="235" r="2.6"/><circle cx="20" cy="140" r="3.2"/><circle cx="29" cy="145" r="2.6"/><circle cx="350" cy="175" r="3.2"/><circle cx="359" cy="180" r="2.6"/></g></svg></i>
        <svg class="adv-front" viewBox="0 0 400 40" preserveAspectRatio="none"><path d="M0 40V22Q12 6 22 20Q30 4 40 18Q52 8 60 22Q74 10 82 24Q96 6 106 20Q114 12 124 24V40ZM270 40V24Q282 8 292 20Q300 2 312 18Q322 6 330 22Q344 10 352 20Q364 4 374 18Q386 10 400 20V40Z"/></svg></div>
      <i class="adv-wxl" aria-hidden="true"></i><b class="adv-wxn" hidden></b>
      <div class="adv-box foe"></div><div class="adv-spr foe"><i class="adv-plat"></i><span class="adv-sp"></span></div>
      <div class="adv-spr me"><i class="adv-plat"></i><span class="adv-sp"></span></div><div class="adv-box me"></div></div>
    <div class="adv-msg" role="status" aria-live="polite"></div><div class="adv-cmd" hidden></div>`;
  el.hidden = false;
  el.querySelector('.adv-msg').onclick = () => advSayDone();
  el.querySelector('.adv-field').onclick = () => advSayDone();
  advPaint(true); advWxPaint();
  advRun(async () => {
    if (tr){
      if (tr.hi) await advSay(`${tr.n}：「${tr.hi}」`);
      await advSay(`${tr.n}想要比賽！`);
      await advSay(advSendOut(tr, foe));
    } else await advSay(o.boss ? `${advName(foe)}站起來了！` : ADV_SP[foe.s].rare ? `是很少見的${advName(foe)}！` : foe.sh ? `野生的${advName(foe)}……閃閃發亮！` : `野生的${advName(foe)}跳出來了！`);
    await advSay(`去吧，${advName(advBt.me.m)}！`);
    if (first && ADV_SP[foe.s].winter && ADV_SNOW_HI[advBt.me.m.s]) await advSay(`${advName(advBt.me.m)}：「${ADV_SNOW_HI[advBt.me.m.s]}」`);
    if (advBt.wx) await advSay(`外面在${ADV_WX[advBt.wx.k].n}。`);
    if (typeof fedAdv === 'function') await fedAdv(advBt.me);   // 吃飽飽的娃娃（js/food.js）：開場升一階
    await advOnEnter(advBt.foe); await advOnEnter(advBt.me);
  });
}
function advBox(side, me){
  const m = side.m, sp = ADV_SP[m.s], B = advBt;
  const exp = me ? (() => { const lo = advLvExp(m.l), hi = advLvExp(m.l + 1); return m.l >= ADV_MAX_LV ? 1 : (m.x - lo) / (hi - lo); })() : 0;
  // 訓練家的比賽：對方還有幾隻（小圓點）
  const balls = !me && B && B.tr ? `<span class="adv-balls">${B.tr.team.map(x => `<i class="${x.h > 0 ? '' : 'ko'}"></i>`).join('')}</span>` : '';
  return `${balls}<b>${sp.n}</b>${m.sh ? '<i class="adv-shn" title="閃亮亮">✧</i>' : ''} <small>${m.l} 級</small> ${sp.t.map(advChip).join('')} ${advStChip(m)}${advHpBar(m)}${me ? `<small class="adv-hpn">${Math.max(0, m.h)} / ${advMax(m)}</small><span class="adv-exp"><i style="width:${(exp * 100).toFixed(1)}%"></i></span>` : ''}`;
}
function advPaint(pics){
  const B = advBt; if (!B) return;
  // 體力條、經驗條從原本的長度滑到新的長度（直接換 innerHTML 會一下子跳過去）
  const old = pics ? null : ['foe', 'me'].map(k => [...advQ(`.adv-box.${k}`).querySelectorAll('.adv-hp i,.adv-exp i')].map(i => i.style.width));
  advQ('.adv-box.foe').innerHTML = advBox(B.foe, false);
  advQ('.adv-box.me').innerHTML = advBox(B.me, true);
  if (old) ['foe', 'me'].forEach((k, j) => {
    const bars = [...advQ(`.adv-box.${k}`).querySelectorAll('.adv-hp i,.adv-exp i')];
    const to = bars.map(i => i.style.width);
    bars.forEach((i, n) => { if (old[j][n] != null) i.style.width = old[j][n]; });
    advQ(`.adv-box.${k}`).offsetWidth;
    bars.forEach((i, n) => { i.style.width = to[n]; });
  });
  if (pics){
    advQ('.adv-spr.foe .adv-sp').innerHTML = advPicM(B.foe.m);
    advQ('.adv-spr.me .adv-sp').innerHTML = advPicM(B.me.m, 'adv-back');
    ['foe', 'me'].forEach(k => { const e = advQ(`.adv-spr.${k}`); e.classList.remove('ko', 'hit', 'in', 'away', 'gone'); e.offsetWidth; e.classList.add('in'); });
  }
}
// 天氣：場景上蓋一層（雨、太陽光、雪），左上角寫現在的天氣
function advWxPaint(){
  const f = advQ('.adv-field'), B = advBt; if (!f || !B) return;
  ['rain', 'sun', 'snow'].forEach(k => f.classList.toggle('wx-' + k, !!B.wx && B.wx.k === k));
  const n = f.querySelector('.adv-wxn'); if (!n) return;
  n.hidden = !B.wx; n.textContent = B.wx ? ADV_WX[B.wx.k].n : '';
}
async function advWeather(k, n, pre){
  const B = advBt; if (!B) return;
  if (B.wx && B.wx.k === k){ if (!pre) await advSay('沒有用。'); return; }
  if (pre) await advSay(pre);
  B.wx = {k, n}; advWxPaint();
  await advSay(ADV_WX[k].on);
}
let advSayRes = null, advSayT = 0;
function advSay(t, ms){
  return new Promise(res => {
    const box = advQ('.adv-msg'); if (!box){ res(); return; }
    box.textContent = t; box.classList.add('wait'); advSayRes = res; clearTimeout(advSayT);
    // 12/8 使用者說戰後訊息太慢：一句的時間從最多 2.6 秒改成最多 1.9 秒；點畫面任何地方、空白鍵、Enter 都能跳下一句
    advSayT = setTimeout(advSayDone, ms || Math.min(1900, 700 + t.length * 30));
  });
}
function advSayDone(){ clearTimeout(advSayT); const r = advSayRes; advSayRes = null; const b = advQ('.adv-msg'); if (b) b.classList.remove('wait'); if (r) r(); }
const advWait = ms => new Promise(r => setTimeout(r, ms));
function advAnim(k, cls, ms = 450){
  const e = advQ(`.adv-spr.${k}`); if (!e) return advWait(0);
  e.classList.remove(cls); e.offsetWidth; e.classList.add(cls);
  return advWait(ms);
}
// 一段對戰的流程：跑的時候選單收起來，跑完看要不要結束
async function advRun(f){
  advQ('.adv-cmd').hidden = true;
  try { await f(); } catch (e) { console.error('[adv]', e); }
  if (advBt && !advBt.end) advMenu();
}
const advCantRun = B => B.boss || B.tr;
function advMenu(){
  const B = advBt, m = B.me.m, c = advQ('.adv-cmd');
  if (B.me.chg){ advRun(() => advTurn({k: 'move', id: B.me.chg, forced: 1})); return; }
  const fx = id => { const v = ADV_MOVES[id]; if (!v.pw) return ''; const e = advEffOn(v, B.me, B.foe);
    return e === 0 ? '<em class="bad">沒有效果</em>' : e > 1 ? '<em class="good">很有效</em>' : e < 1 ? '<em class="bad">不太有效</em>' : ''; };
  const out = m.p.every(p => p <= 0);
  c.innerHTML = `<div class="adv-mvg">${m.m.map((id, i) => { const v = ADV_MOVES[id];
      return `<button type="button" class="adv-mb" data-mv="${i}" style="--c:${ADV_TYPES[v.t].c}" ${m.p[i] > 0 ? '' : 'disabled'}><b>${v.n}</b><small><i class="adv-mbt">${ADV_TYPES[v.t].n}</i>${v.pw ? (v.fix ? '固定' : '威力 ' + v.pw) : '變化'}<span class="adv-mbp">${m.p[i]}/${v.pp}</span></small>${fx(id)}</button>`; }).join('')}
      ${out ? '<button type="button" class="adv-mb out" data-mv="-1" style="--c:#c9b3a8"><b>亂揮一通</b><small>招式都用完了</small></button>' : ''}</div>
    <div class="adv-cmr"><button type="button" class="btn sm" data-cmd="bag">${ADV_UI.bag}背包</button><button type="button" class="btn sm" data-cmd="party">${ADV_UI.swap}換人</button><button type="button" class="btn sm" data-cmd="run" ${advCantRun(B) ? 'disabled' : ''}>${ADV_UI.run}逃跑</button></div>`;
  c.hidden = false;
  c.onclick = async ev => {
    const b = ev.target.closest('button'); if (!b || b.disabled || c.hidden) return;
    if (b.dataset.mv === '-1'){ advRun(() => advTurn({k: 'move', id: 'flail'})); return; }
    if (b.dataset.mv != null){ advRun(() => advTurn({k: 'move', id: m.m[+b.dataset.mv], i: +b.dataset.mv})); return; }
    const k = b.dataset.cmd;
    if (k === 'run'){ advRun(() => advTurn({k: 'run'})); return; }
    if (k === 'party'){
      if (B.me.bd){ advRun(() => advSay(`${advName(m)}被纏住了，換不下來！`)); return; }
      const u = await advSwitchPick(false); if (u) advRun(() => advTurn({k: 'switch', u}));
      return;
    }
    if (k === 'bag'){
      const id = await advBagPick(true);
      if (!id) return;
      if (ADV_ITEMS[id].k === 'ball'){
        if (B.tr){ advRun(() => advSay(`這是${B.tr.n}的小怪，不能送點心。`)); return; }
        if (B.boss){ advRun(() => advSay(`${advName(B.foe.m)}搖搖頭：「點心等比完再說。」`)); return; }
        advRun(() => advTurn({k: 'ball', id})); return;
      }
      const t = await advChooseFor(id); if (t) advRun(() => advTurn({k: 'item', id, m: t}));
    }
  };
}
async function advSwitchPick(must, title){
  const a = advData(), B = advBt;
  const u = await advPick(`<h3>${title || (must ? `${advName(B.me.m)}累倒了，換誰上場？` : '換誰上場？')}</h3><div class="adv-list">${a.p.map(m => advRow(m,
      `<button type="button" class="btn sm" data-pick="${m.u}" ${m.h > 0 && m !== B.me.m ? '' : 'disabled'}>${m === B.me.m ? '場上' : '上場'}</button>`)).join('')}</div>`, must);
  return u ? a.p.find(m => m.u == u) : null;
}
// 能力升降後的實際數值
const advMul = s => s >= 0 ? (2 + s) / 2 : 2 / (2 - s);
const advMulA = s => s >= 0 ? (3 + s) / 3 : 3 / (3 - s);
function advSpe(side){
  let v = advStats(side.m).spe * advMul(side.stg.spe);
  if (side.m.st === 'wet') v /= 2;
  const w = advBt && advBt.wx ? advBt.wx.k : '';
  if ((side.m.ab === 'chloro' && w === 'sun') || (side.m.ab === 'swim' && w === 'rain')) v *= 2;
  return v;
}
// 屬性相剋，加上特性（飄飄的、吸水）：0 = 沒有效果
function advEffOn(v, u, t){
  if (!v.t) return 1;
  if (t.m.ab === 'float' && v.t === 'wild') return 0;
  if (t.m.ab === 'absorb' && v.t === 'water') return 0;
  return advEff(v.t, advTypes(t.m.s));
}
// 這一邊還能上場的（自己的隊伍或訓練家的隊伍）
const advTeamOf = s => s === advBt.me ? advData().p : advBt.tr ? advBt.tr.team : [s.m];
const advBench = s => advTeamOf(s).filter(m => m.h > 0 && m !== s.m);
async function advTurn(act){
  const B = advBt;
  B.turn++;
  B.me.hit = 0; B.foe.hit = 0; B.me.pr = 0; B.foe.pr = 0;
  const foeAct = B.foe.chg ? {k: 'move', id: B.foe.chg, forced: 1} : advFoeAct();
  // 先做不是招式的事（自己的先，再來對方的）
  if (act.k === 'run'){
    if (B.me.bd){ await advSay(`${advName(B.me.m)}被纏住了，跑不掉！`); }
    else {
      B.runs++;
      const f = Math.floor(advSpe(B.me) * 128 / Math.max(1, advSpe(B.foe))) + 30 * B.runs;
      if (B.me.m.ab === 'runaway' || f > 255 || Math.random() * 256 < f){ await advSay('順利跑走了。'); return advEnd('run'); }
      await advSay('跑不掉！');
    }
  } else if (act.k === 'switch'){
    await advSay(`${advName(B.me.m)}，回來！`);
    await advSwitchOut(B.me);
    await advAnim('me', 'away', 300);
    B.me = advSide(act.u); B.part.add(act.u.u);
    await advEnter('me', B.me.m);
    await advSay(`去吧，${advName(B.me.m)}！`);
    if (typeof fedAdv === 'function') await fedAdv(B.me);
    await advOnEnter(B.me);
  } else if (act.k === 'item'){
    const t = advUseItem(act.id, act.m); save(); advPaint(false);
    await advSay(t);
  } else if (act.k === 'ball'){
    const r = await advTryFriend(act.id); if (r) return;
  }
  if (foeAct.k === 'switch'){
    await advFoeSwitch(foeAct.m, false);
  } else if (foeAct.k === 'item'){
    B.tr.heal--; const M = advMax(B.foe.m), n = Math.min(M - B.foe.m.h, foeAct.hp);
    B.foe.m.h += n; advPaint(false);
    await advSay(`${B.tr.n}給${advName(B.foe.m)}喝了${ADV_ITEMS[foeAct.id].n}，回了 ${n} 體力。`);
  }
  // 招式：先後、跑步鞋、速度
  const acts = [];
  if (act.k === 'move') acts.push([B.me, act]);
  if (foeAct.k === 'move') acts.push([B.foe, foeAct]);
  if (acts.length === 2){
    const p = x => (ADV_MOVES[x[1].id] || {}).pri || 0, q = x => x[0].m.it === 'shoes' && Math.random() < .2 ? 1 : 0;
    const [pa, pb] = [p(acts[0]), p(acts[1])], [qa, qb] = [q(acts[0]), q(acts[1])];
    const sa = advSpe(acts[0][0]), sb = advSpe(acts[1][0]);
    if (pb > pa || (pb === pa && (qb > qa || (qb === qa && (sb > sa || (sb === sa && Math.random() < .5)))))) acts.reverse();
  }
  for (const [u, x] of acts){
    if (B.end) return;
    if (u !== B.me && u !== B.foe) continue;   // 這一回合被換下去了
    if (u.m.h <= 0) continue;
    await advUse(u, u === B.me ? B.foe : B.me, x);
    if (await advFaintCheck()) return;
    if (u.utp){ u.utp = 0; await advUturn(u); }
  }
  if (!B.end) await advEndTurn();
}
// 回合結束：天氣、黏黏／超黏／燙燙、纏住、黏上去、吃剩的餅乾、打哈欠、越跑越快
async function advEndTurn(){
  const B = advBt;
  if (B.wx){
    const W = ADV_WX[B.wx.k];
    if (B.wx.n > 0 && --B.wx.n === 0){ B.wx = null; advWxPaint(); await advSay(W.go); }
    else if (W.hurt) for (const s of [B.me, B.foe]){
      if (s.m.h <= 0 || advTypes(s.m.s).some(t => t === 'soft' || t === 'water')) continue;
      s.m.h = Math.max(0, s.m.h - Math.max(1, Math.floor(advMax(s.m) / 16))); advPaint(false);
      await advSay(`${advWho(s)}被雪打到，好冷！`);
      if (await advFaintCheck()) return;
    }
  }
  for (const s of [B.me, B.foe]){
    s.fl = 0;
    if (B.end || s.m.h <= 0) continue;
    const M = advMax(s.m), who = advWho(s);
    const hurt = async (n, t) => { s.m.h = Math.max(0, s.m.h - Math.max(1, Math.floor(n))); advPaint(false); await advAnim(s === B.me ? 'me' : 'foe', 'hit', 300); await advSay(who + t); return advFaintCheck(); };
    if (s.m.st === 'stk' && await hurt(M / 8, '被糖黏住，少了一點體力。')) return;
    if (s.m.st === 'tox'){ s.tx = Math.min(15, s.tx + 1); if (await hurt(M * s.tx / 16, '被黏得緊緊的，少了好多體力！')) return; }
    if (s.m.st === 'brn' && await hurt(M / 16, '燙燙的，少了一點體力。')) return;
    if (s.bd > 0){ s.bd--; if (s.bd){ if (await hurt(M / 8, '被纏住，少了一點體力。')) return; } else await advSay(`${who}不再被纏住了。`); }
    if (s.sd){
      const o = s === B.me ? B.foe : B.me, d = Math.max(1, Math.floor(M / 8));
      if (o.m.h > 0){ o.m.h = Math.min(advMax(o.m), o.m.h + Math.min(d, s.m.h)); }
      if (await hurt(d, '被黏上的地方吸走了一點體力。')) return;
    }
    if (s.m.h <= 0) continue;
    if (s.m.it === 'crumbs' && s.m.h < M){ s.m.h = Math.min(M, s.m.h + Math.max(1, Math.floor(M / 16))); advPaint(false); await advSay(`${who}吃了一口剩下的餅乾，回了一點體力。`); }
    if (s.yw){ s.yw--; if (!s.yw && !s.m.st && s.m.ab !== 'awake'){ s.m.st = 'slp'; s.m.sl = advR(2, 4); advStop(s); advPaint(false); await advSay(`${who}睡著了！`); } }
    if (s.m.ab === 'speedup' && s.stg.spe < 6 && B.turn > 0){ await advSay(`${who}的「越跑越快」！`); await advStages(s, {spe: 1}); }
    await advBerry(s);
  }
  save();
}
// 帶著的東西：睡前牛奶（一半以下回 1/4）、薄荷葉（有狀態就解掉）
async function advBerry(s){
  const m = s.m, M = advMax(m); if (m.h <= 0 || !m.it) return;
  if (m.it === 'bmilk' && m.h * 2 <= M){ m.it = ''; m.h = Math.min(M, m.h + Math.floor(M / 4)); advPaint(false); await advSay(`${advWho(s)}喝掉了睡前牛奶，回了一點體力。`); }
  else if (m.it === 'mleaf' && m.st){ m.it = ''; m.st = ''; m.sl = 0; s.tx = 0; advPaint(false); await advSay(`${advWho(s)}吃了薄荷葉，狀態好了！`); }
}
// 對方這回合做什麼：野生的亂選招；訓練家照 AI 等級（1 挑有效的招、2 會用道具、3 也會換人）
function advFoeAct(){
  const B = advBt, tr = B.tr, f = B.foe, M = advMax(f.m);
  if (tr && tr.ai >= 2 && tr.heal > 0 && f.m.h > 0 && f.m.h * 4 < M && Math.random() < .6) return {k: 'item', id: 'milk', hp: 50 + (tr.ai >= 3 ? 50 : 0)};
  if (tr && tr.ai >= 3 && advBench(f).length && !f.bd){
    // 對方很怕場上這隻（自己的屬性被剋）、後面有不怕的：35% 換
    const threat = m => Math.max(...advTypes(B.me.m.s).map(t => advEff(t, advTypes(m.s))));
    if (threat(f.m) >= 2 && Math.random() < .35){ const alt = advBench(f).find(m => threat(m) <= 1); if (alt) return {k: 'switch', m: alt}; }
  }
  return {k: 'move', id: advAI()};
}
function advAI(){
  const B = advBt, m = B.foe.m, ok = m.m.map((id, i) => i).filter(i => m.p[i] > 0);
  if (!ok.length) return 'flail';
  const pick = i => { m.p[i]--; return m.m[i]; };
  const smart = B.boss || (B.tr && B.tr.ai >= 1);
  if (!smart) return pick(ok[Math.floor(Math.random() * ok.length)]);
  // 會選的：打得痛的招分數高；對方已經有狀態就不給狀態；體力少的時候會回血；天氣已經是那個就不換
  const tgt = B.me.m, M = advMax(m), score = i => { const v = ADV_MOVES[m.m[i]];
    if (v.heal || v.rest) return m.h * 2 < M ? 160 : 5;
    if (v.pt) return B.foe.prc ? 0 : 25;
    if (v.wx) return B.wx && B.wx.k === v.wx ? 0 : 45;
    if (v.st && !v.pw) return tgt.st || (ADV_ST_IMMUNE[v.st[0]] || []).some(t => advTypes(tgt.s).includes(t)) ? 0 : 75;
    if (v.yawn) return tgt.st || B.me.yw ? 0 : 60;
    if (v.sd) return B.me.sd ? 0 : 55; if (v.bd && !v.pw) return B.me.bd ? 0 : 40;
    if (!v.pw) return Math.max(0, 50 - 25 * Math.max(B.foe.stg.atk, B.foe.stg.def, B.foe.stg.spa, B.foe.stg.spd));
    const pw = v.fix ? (v.fix === 'lv' ? m.l : v.fix) * 1.6 : v.pw * (v.hits ? (Array.isArray(v.hits) ? 3 : v.hits) : 1);
    return pw * advEffOn(v, B.foe, B.me) * (advTypes(m.s).includes(v.t) ? 1.5 : 1); };
  const w = ok.map(i => Math.pow(score(i) + 1, 2)); let r = Math.random() * w.reduce((x, y) => x + y, 0);
  for (let j = 0; j < ok.length; j++){ if ((r -= w[j]) < 0) return pick(ok[j]); }
  return pick(ok[0]);
}
// 訓練家派出自己（館主、對手是娃娃）的時候，只叫名字
const advSelf = (tr, m) => tr && tr.pic === m.s && ADV_SP[m.s].doll;
const advWho = s => (s === advBt.foe ? (advBt.tr ? (advSelf(advBt.tr, s.m) ? '' : advBt.tr.n + '的') : advBt.boss ? '' : '野生的') : '') + advName(s.m);
const advSendOut = (tr, m) => advSelf(tr, m) ? `${advName(m)}自己上場了！` : `${tr.n}派出了${advName(m)}！`;
// 上場的時候發動的特性
async function advOnEnter(s){
  const B = advBt; if (!B || B.end || s.m.h <= 0) return;
  const o = s === B.me ? B.foe : B.me, ab = s.m.ab, who = advWho(s);
  if (ab === 'scary' && o.m.h > 0){ await advSay(`${who}的「兇巴巴」！`); await advStages(o, {atk: -1}); }
  else if (ab === 'drizzle') await advWeather('rain', 0, `${who}的「招雨」！`);
  else if (ab === 'sunny') await advWeather('sun', 0, `${who}的「招太陽」！`);
  else if (ab === 'peek' && o.m.it && ADV_ITEMS[o.m.it]) await advSay(`${who}的「看穿」：${advWho(o)}帶著${ADV_ITEMS[o.m.it].n}。`);
}
// 換下場的時候發動的特性
async function advSwitchOut(s){
  const m = s.m; if (m.h <= 0) return;
  if (m.ab === 'cure' && m.st){ m.st = ''; m.sl = 0; }
  if (m.ab === 'regen') m.h = Math.min(advMax(m), m.h + Math.floor(advMax(m) / 3));
}
// 對方換一隻（自己累倒換上來的 forced，或 AI 選擇換）
async function advFoeSwitch(m, fainted){
  const B = advBt;
  if (!fainted){ await advSay(`${B.tr.n}把${advName(B.foe.m)}叫回去了。`); await advSwitchOut(B.foe); await advAnim('foe', 'away', 300); }
  B.foe = advSide(m);
  const a = advData(); a.dex[m.s] = Math.max(a.dex[m.s] || 0, 1);
  await advEnter('foe', m);
  await advSay(advSendOut(B.tr, m));
  await advOnEnter(B.foe);
}
// 訓練家累倒一隻，下一隻派誰：AI 3 挑最能打你的，其他照順序
function advFoeNext(){
  const B = advBt, all = B.tr.team.filter(m => m.h > 0);
  // 館主、對手自己（娃娃）最後才上場
  const left = all.length > 1 ? all.filter(m => !advSelf(B.tr, m)) : all;
  if (B.tr.ai < 3) return left[0];
  const sc = m => Math.max(...m.m.map(id => { const v = ADV_MOVES[id]; return v.pw ? advEff(v.t, advTypes(B.me.m.s)) * (advTypes(m.s).includes(v.t) ? 1.5 : 1) : 0; }));
  return left.slice().sort((x, y) => sc(y) - sc(x))[0];
}
// 打完就換（剛剛不是我、打完就跑）
async function advUturn(u){
  const B = advBt; if (B.end || u.m.h <= 0) return;
  if (u === B.me){
    if (!advBench(u).length) return;
    const n = await advSwitchPick(true, `${advName(u.m)}回來了，換誰上場？`);
    await advSwitchOut(B.me); await advAnim('me', 'away', 300);
    B.me = advSide(n); B.part.add(n.u);
    await advEnter('me', B.me.m); await advSay(`去吧，${advName(B.me.m)}！`);
    await advOnEnter(B.me);
  } else if (B.tr && advBench(u).length){
    const left = advBench(u); await advFoeSwitch(left[Math.floor(Math.random() * left.length)], false);
  }
}
// 給狀態：屬性不會得的、特性擋住的、已經有狀態的都失敗（回傳 false）
const ADV_ST_ON = {slp: '睡著了！', wet: '變得濕答答！', stk: '被糖黏住了！', brn: '燙到了！', frz: '凍住了！', tox: '被黏得緊緊的！'};
async function advSetSt(t, st, loud){
  const m = t.m;
  if (m.h <= 0 || m.st || (st === 'slp' && m.ab === 'awake') || (ADV_ST_IMMUNE[st] || []).some(x => advTypes(m.s).includes(x))){
    if (loud) await advSay(st === 'slp' && m.ab === 'awake' ? `${advWho(t)}的「睡不著」！一點都不想睡。` : '沒有用。');
    return false;
  }
  m.st = st; t.tx = 0;
  if (st === 'slp'){ m.sl = advR(2, 4); advStop(t); }
  advPaint(false);
  await advSay(`${advWho(t)}${ADV_ST_ON[st]}`);
  await advBerry(t);
  return true;
}
async function advUse(u, t, x){
  const B = advBt, v = ADV_MOVES[x.id] || ADV_MOVES.flail, m = u.m, who = advWho(u), k = u === B.me ? 'me' : 'foe', tk = k === 'me' ? 'foe' : 'me';
  const luck = m.ab === 'luck' ? 2 : 1;
  // 懶散：動一回合、休息一回合
  if (m.ab === 'lazy'){ u.lz = !u.lz; if (!u.lz){ await advSay(`${who}在發懶……`); advStop(u); return; } }
  // 動不了的情況
  if (m.st === 'frz'){
    if (Math.random() < .2){ m.st = ''; advPaint(false); await advSay(`${who}解凍了！`); }
    else { await advSay(`${who}凍凍的，動不了！`); advStop(u); return; }
  }
  if (m.st === 'slp'){
    m.sl = (m.sl || 1) - 1;
    if (m.sl > 0){ await advSay(`${who}睡得很熟。`); advStop(u); return; }
    m.st = ''; advPaint(false); await advSay(`${who}醒來了！`);
  }
  if (u.fl){ await advSay(`${who}嚇一跳，動不了！`); advStop(u); return; }
  if (u.cf > 0){
    u.cf--;
    if (!u.cf){ await advSay(`${who}不分心了。`); }
    else {
      await advSay(`${who}分心了……`);
      if (Math.random() < 1 / 3){
        const st = advStats(m), d = Math.max(1, Math.floor((Math.floor(2 * m.l / 5 + 2) * 40 * st.atk / st.def) / 50) + 2);
        m.h = Math.max(0, m.h - d); await advAnim(k, 'hit'); advPaint(false);
        await advSay('跑去看別的東西，自己絆了一跤！'); advStop(u); return;
      }
    }
  }
  if (m.st === 'wet' && Math.random() < .25){ await advSay(`${who}濕答答的，滑了一跤，動不了！`); advStop(u); return; }
  // 兩回合招的第一回合
  if (v.chg && !x.forced){
    if (k === 'me' && x.i != null) m.p[x.i] = Math.max(0, m.p[x.i] - 1);
    u.chg = x.id; u.inv = v.chg;
    await advSay(`${who}用了「${v.n}」！`);
    await advAnim(k, v.chg === 'dig' ? 'dig' : 'fly', 400);
    await advSay(v.cs ? `${who}${v.cs}！` : v.chg === 'dig' ? `${who}鑽到地下了！` : `${who}飛得高高的！`);
    return;
  }
  if (x.forced) advStop(u);
  else if (k === 'me' && x.i != null) m.p[x.i] = Math.max(0, m.p[x.i] - 1);
  await advSay(`${who}用了「${v.n}」${/！$/.test(v.n) ? '' : '！'}`);
  // 守住：連用一次 1/3 成功、再連用 1/9……
  if (v.pt){
    if (Math.random() < Math.pow(1 / 3, u.prc)){ u.pr = 1; u.prc++; await advSay(`${who}縮成一團，躲起來了！`); }
    else { u.prc = 0; await advSay('失敗了！'); }
    return;
  }
  u.prc = 0;
  const onFoe = v.pw || v.fs || v.st || v.cf || v.yawn || v.bd || v.sd;
  if (onFoe && t.pr){ await advSay(`${advWho(t)}躲起來了，打不到！`); return; }
  // 命中
  if (onFoe && v.ac){
    const p = t.inv ? 0 : v.ac / 100 * advMulA(Math.max(-6, Math.min(6, u.stg.acc - t.stg.eva)));
    if (Math.random() >= p){ await advSay(t.inv ? `${advWho(t)}不在那裡，沒打中！` : '沒打中！'); return; }
  }
  if (v.pw){
    const e = advEffOn(v, u, t);
    if (e === 0){
      if (t.m.ab === 'absorb'){ const h = Math.min(advMax(t.m) - t.m.h, Math.floor(advMax(t.m) / 4)); t.m.h += h; advPaint(false); await advSay(`${advWho(t)}的「吸水」！${h > 0 ? '回了一點體力。' : '一點都不痛。'}`); }
      else await advSay(t.m.ab === 'float' ? `${advWho(t)}的「飄飄的」！打不到。` : '好像完全沒有效果……');
      return;
    }
    const hits = Array.isArray(v.hits) ? Math.max(v.hits[0], Math.min(v.hits[1], [2, 2, 3, 3, 4, 5][Math.floor(Math.random() * 6)])) : v.hits || 1;
    let total = 0, n = 0, crit = false, held = false;
    for (; n < hits && t.m.h > 0; n++){
      const stage = Math.min(3, (v.cr ? 1 : 0) + (u.fe ? 2 : 0));
      const c = !v.fix && Math.random() < [1 / 24, 1 / 8, 1 / 2, 1][stage]; crit = crit || c;
      let d = advDmg(u, t, v, c, e);
      if (t.m.ab === 'sturdy' && t.m.h === advMax(t.m) && d >= t.m.h){ d = t.m.h - 1; held = true; }
      t.m.h = Math.max(0, t.m.h - d); total += d; t.hit = 1;
      await advAnim(tk, 'hit', 380); advPaint(false);
    }
    if (crit) await advSay('打得特別準！');
    if (!v.fix){ if (e >= 4) await advSay('超級有效！！'); else if (e > 1) await advSay('很有效！'); else if (e < 1) await advSay('好像沒什麼用……'); }
    if (hits > 1) await advSay(`打了 ${n} 下！`);
    if (held) await advSay(`${advWho(t)}的「很硬」！撐住了！`);
    if (v.dr && total > 0 && m.h > 0){ const h = Math.min(advMax(m) - m.h, Math.max(1, Math.floor(total * v.dr))); if (h > 0){ m.h += h; advPaint(false); await advSay(`${who}吸回了一點體力。`); } }
    if (v.rc && total > 0 && m.h > 0){ m.h = Math.max(0, m.h - Math.max(1, Math.floor(total * v.rc))); await advAnim(k, 'hit', 300); advPaint(false); await advSay(`${who}也撞得好痛！`); }
    // 黏手、濕身體：被力氣招打到
    if (v.c === 'p' && m.h > 0 && !m.st && Math.random() < .3){
      if (t.m.ab === 'sticky'){ await advSay(`${advWho(t)}的「黏手」！`); await advSetSt(u, 'stk'); }
      else if (t.m.ab === 'wetbody'){ await advSay(`${advWho(t)}的「濕身體」！`); await advSetSt(u, 'wet'); }
    }
    if (t.m.h > 0) await advBerry(t);
    if (m.h > 0) await advBerry(u);
    if (t.m.h <= 0) { if (v.ss) await advStages(u, v.ss); if (v.ut && m.h > 0) u.utp = 1; return; }
  }
  // 效果（好運氣：機率兩倍）
  if (v.st && (!v.pw || Math.random() * 100 < v.st[1] * luck)) await advSetSt(t, v.st[0], !v.pw);
  if (v.cf && Math.random() * 100 < v.cf * luck){
    if (t.cf){ if (!v.pw) await advSay(`${advWho(t)}已經在分心了。`); }
    else { t.cf = advR(3, 5); await advSay(`${advWho(t)}分心了！`); }
  }
  if (v.fl && t.hit && Math.random() * 100 < v.fl * luck) t.fl = 1;
  if (v.fs && (!v.fsc || Math.random() * 100 < v.fsc * luck)) await advStages(t, v.fs);
  if (v.ss && (!v.ssc || Math.random() * 100 < v.ssc * luck)) await advStages(u, v.ss);
  if (v.scf && !u.cf && Math.random() * 100 < v.scf){ u.cf = advR(2, 4); await advSay(`${who}喝太多了，分心了！`); }
  if (v.yawn){ if (t.m.st || t.yw || t.m.ab === 'awake') await advSay('沒有用。'); else { t.yw = 2; await advSay(`${advWho(t)}開始想睡了……`); } }
  if (v.bd && t.m.h > 0 && !t.bd){ t.bd = advR(4, 5); await advSay(`${advWho(t)}被纏住了！`); }
  if (v.sd){ if (t.sd || advTypes(t.m.s).includes('sweet')) await advSay('沒有用。'); else { t.sd = 1; await advSay(`${advWho(t)}被黏上了！`); } }
  if (v.fe){ if (u.fe) await advSay('已經很專心了。'); else { u.fe = 1; await advSay(`${who}深呼吸，專心起來了！`); } }
  if (v.haze){ u.stg = advStg(); t.stg = advStg(); await advSay('大家的能力升降都歸零了！'); }
  if (v.wx) await advWeather(v.wx, 5);
  if (v.rest){
    if (m.h >= advMax(m)) await advSay('體力已經是滿的了。');
    else { m.h = advMax(m); m.st = 'slp'; m.sl = 3; u.tx = 0; advPaint(false); await advSay(`${who}睡著了，體力回滿了！`); }
  }
  if (v.heal){
    const h = Math.min(advMax(m) - m.h, Math.floor(advMax(m) * v.heal));
    if (h > 0){ m.h += h; advPaint(false); await advSay(`${who}回了 ${h} 體力。`); } else if (!v.ss) await advSay('體力已經是滿的了。');
  }
  if (v.ut && m.h > 0) u.utp = 1;
}
// 兩回合招被打斷或打出去了：回到地上
function advStop(u){
  u.chg = null; u.inv = '';
  const e = advQ(`.adv-spr.${u === advBt.me ? 'me' : 'foe'}`); if (e) e.classList.remove('dig', 'fly');
}
// 換一隻上場：清掉累倒、鑽地這些樣子，再跳出來
async function advEnter(k, m){
  const e = advQ(`.adv-spr.${k}`);
  e.classList.remove('ko', 'hit', 'in', 'away', 'dig', 'fly', 'chew', 'happy');
  e.querySelector('.adv-sp').innerHTML = advPicM(m, k === 'me' ? 'adv-back' : '');
  advPaint(false); e.offsetWidth; e.classList.add('in');
  await advWait(350);
}
function advDmg(u, t, v, crit, e){
  if (v.fix) return v.fix === 'lv' ? u.m.l : v.fix;
  const su = advStats(u.m), st = advStats(t.m), phys = v.c === 'p';
  let sa = v.bp ? u.stg.def : phys ? u.stg.atk : u.stg.spa, sd = phys ? t.stg.def : t.stg.spd;
  if (crit){ sa = Math.max(0, sa); sd = Math.min(0, sd); }
  let A = (v.bp ? su.def : phys ? su.atk : su.spa) * advMul(sa);
  if (phys && u.m.ab === 'guts' && u.m.st) A *= 1.5;
  const ab = ADV_ABIL[u.m.ab] || {};
  if (ab.pinch && ab.pinch === v.t && u.m.h * 3 <= advMax(u.m)) A *= 1.5;
  const D = Math.max(1, (phys ? st.def : st.spd) * advMul(sd));
  let pw = v.pw;
  if (v.rev && u.hit) pw *= 2;
  if (u.m.ab === 'tech' && pw <= 60) pw *= 1.5;
  const it = ADV_ITEMS[u.m.it]; if (it && it.boost === v.t) pw *= 1.2;
  let d = Math.floor(Math.floor(Math.floor(2 * u.m.l / 5 + 2) * pw * A / D) / 50) + 2;
  const W = advBt && advBt.wx && ADV_WX[advBt.wx.k]; if (W){ if (W.up === v.t) d *= 1.5; else if (W.down === v.t) d *= .5; }
  if (crit) d *= 1.5;
  d *= .85 + Math.random() * .15;
  if (v.t && advTypes(u.m.s).includes(v.t)) d *= u.m.ab === 'focus' ? 2 : 1.5;
  d *= e;
  if (phys && u.m.st === 'brn' && u.m.ab !== 'guts') d *= .5;
  if (phys && t.m.ab === 'thick') d *= .75;
  return Math.max(1, Math.floor(d));
}
async function advStages(s, ch){
  for (const [k, n] of Object.entries(ch)){
    const o = s.stg[k], v = Math.max(-6, Math.min(6, o + n));
    if (v === o){ await advSay(`${advWho(s)}的${ADV_STAT[k]}${n > 0 ? '不能再高了' : '不能再低了'}。`); continue; }
    s.stg[k] = v;
    await advSay(`${advWho(s)}的${ADV_STAT[k]}${n > 0 ? (n > 1 ? '升高了很多！' : '升高了！') : (n < -1 ? '降低了很多！' : '降低了！')}`);
  }
}
// 有人累倒了嗎？回傳 true = 這一場結束了，或換人之後這一回合不用再做
async function advFaintCheck(){
  const B = advBt, a = advData();
  let r = false;
  if (B.foe.m.h <= 0 && !B.foe.ko){
    B.foe.ko = 1; advStop(B.foe);
    await advAnim('foe', 'ko', 500);
    await advSay(`${advWho(B.foe)}累倒了！`);
    if (B.tr){
      const left = B.tr.team.filter(m => m.h > 0);
      await advExp(B.foe.m, '');
      if (!left.length){ await advTrWin(); advEnd('win'); return true; }
      if (B.me.m.h > 0) await advFoeSwitch(advFoeNext(), true);
      r = true;
    } else {
      if (B.boss){ await advExp(B.foe.m, `拿到 ${ADV_BOSS_COINS} 枚幣！`); await advBossWin(); }
      else { await advExp(B.foe.m, advCoinWin()); await advPickup(); }
      advEnd('win'); return true;
    }
  }
  if (B.me.m.h <= 0){
    advStop(B.me);
    await advAnim('me', 'ko', 500);
    await advSay(`${advName(B.me.m)}累倒了！`);
    if (!a.p.some(m => m.h > 0)){
      if (B.tr && B.tr.win) await advSay(`${B.tr.n}：「${B.tr.win}」`);
      await advSay('大家都累倒了……');
      await advSay(`一起回${advRestName()}休息。東西都還在，什麼都沒有少。`);
      advEnd('lose'); return true;
    }
    const n = await advSwitchPick(true);
    B.me = advSide(n); B.part.add(n.u);
    await advEnter('me', B.me.m);
    await advSay(`去吧，${advName(B.me.m)}！`);
    if (typeof fedAdv === 'function') await fedAdv(B.me);
    // 對方剛剛也累倒的話，現在才派下一隻
    if (B.tr && B.foe.m.h <= 0){ const left = B.tr.team.filter(m => m.h > 0); if (left.length) await advFoeSwitch(advFoeNext(), true); }
    await advOnEnter(B.me);
    return true;
  }
  return r;
}
// 戰後：經驗、幣併成一句（12/8 以前是一隻一句、幣再一句）；升級一隻一句，數值寫在第二行
// 1219：訓練家的小怪經驗 ×1.5；學習筆記帶著的拿全部；上場的（和帶學習筆記的）拿練習點數
async function advExp(foe, coin){
  const B = advBt, a = advData(), base = Math.floor(ADV_SP[foe.s].ex * foe.l / 5 * (B.boss || B.tr ? 1.5 : 1));
  const got = a.p.filter(m => m.h > 0 && m.l < ADV_MAX_LV), full = m => B.part.has(m.u) || m.it === 'note';
  const side = got.filter(m => !full(m)), on = got.filter(full);
  const half = Math.floor(base / 2);
  const t = [on.length ? `${andJoin(on.map(advName))}拿到 ${base} 點經驗` : '', side.length && half ? `${andJoin(side.map(advName))}在旁邊拿到 ${half} 點` : ''].filter(Boolean).join('，');
  if (t || coin) await advSay((t ? t + '。' : '') + (coin ? (t ? '\n' : '') + coin : ''), 1700);
  // 練習點數：每項最多 252、加起來 510
  const y = ADV_SP[foe.s].y || {};
  for (const m of a.p.filter(m => m.h > 0 && full(m))){
    for (const [k, n] of Object.entries(y)){ const i = ADV_SK.indexOf(k), tot = m.ep.reduce((p, q) => p + q, 0); m.ep[i] = Math.min(252, m.ep[i] + Math.max(0, Math.min(n, 510 - tot))); }
  }
  for (const m of got){
    const g = full(m) ? base : half; if (!g) continue;
    m.x += g;
    while (m.l < ADV_MAX_LV && m.x >= advLvExp(m.l + 1)){
      const s0 = advStats(m); m.l++; const s1 = advStats(m);
      m.h = Math.min(s1.hp, m.h + s1.hp - s0.hp);
      if (m === B.me.m) advPaint(false);
      advLvPop(m === B.me.m);
      await advSay(`${advName(m)}升到 ${m.l} 級了！\n` + ['hp', 'atk', 'def', 'spa', 'spd', 'spe'].map(k => `${ADV_STAT[k]} +${s1[k] - s0[k]}`).join('　'), 2000);
      for (const [lv, id] of ADV_SP[m.s].ls) if (lv === m.l && !m.m.includes(id)) await advLearn(m, id);
      if (m.lx){ const id = m.lx; delete m.lx; if (!m.m.includes(id)) await advLearn(m, id); }
      const to = advEvoTo(m); if (to && !B.evq.some(q => q.m === m)) B.evq.push({m, to});
    }
    if (m === B.me.m) advPaint(false);
  }
  save();
}
async function advLearn(m, id){
  const v = ADV_MOVES[id];
  if (m.m.length < 4){ m.m.push(id); m.p.push(v.pp); if (advBt) await advSay(`${advName(m)}學會了「${v.n}」！`); return; }
  const k = await advPick(`<h3>${advName(m)}想學「${v.n}」</h3>${advMoveLine(id)}<p class="adv-note">已經會 4 招了。要忘掉哪一招？</p>
    <div class="adv-list">${m.m.map((x, i) => `<button type="button" class="adv-fg" data-pick="${i}">${advMoveLine(x, m.p[i])}</button>`).join('')}</div>
    <button type="button" class="btn" data-pick="no">不學「${v.n}」</button>`, true);
  const say = advBt ? advSay : t => advPick(`<p class="adv-say">${t}</p><button type="button" class="btn" data-pick="ok">好</button>`, true);
  if (k == null || k === 'no'){ await say(`${advName(m)}沒有學「${v.n}」。`); return; }
  const old = ADV_MOVES[m.m[+k]].n; m.m[+k] = id; m.p[+k] = v.pp;
  await say(`${advName(m)}忘了「${old}」，學會了「${v.n}」！`);
}
// 給幣，回傳要說的那一句（沒有就是空字串），由 advExp 跟經驗併成一句；隊伍有人帶幸運幣 ×2
function advCoinWin(){
  const a = advData();
  if (a.d !== todayStr()){ a.d = todayStr(); a.w = 0; }
  if ((a.w || 0) >= ADV_WIN_COIN_TOP) return '';
  const n = ADV_WIN_COINS * (a.p.some(m => m.it === 'lucky') ? 2 : 1);
  a.w = (a.w || 0) + 1; S.coins += n; advCoins(); save();
  return `拿到 ${n} 枚幣。${a.w >= ADV_WIN_COIN_TOP ? '今天的幣拿完了，比賽和經驗照舊。' : ''}`;
}
// 撿東西：打贏野生的以後，有「撿東西」的 10% 撿到一個放進背包
async function advPickup(){
  const a = advData();
  for (const m of a.p) if (m.ab === 'pickup' && m.h > 0 && Math.random() < .1){
    const id = ADV_PICKUP[Math.floor(Math.random() * ADV_PICKUP.length)]; a.bag[id] = (a.bag[id] || 0) + 1;
    await advSay(`${advName(m)}的「撿東西」！撿到了${ADV_ITEMS[id].n}。`);
  }
}
// 訓練家輸了：說一句、第一次打贏給幣
async function advTrWin(){
  const B = advBt, tr = B.tr, a = advData();
  await advSay(`打贏${tr.n}了！`);
  if (tr.lose) await advSay(`${tr.n}：「${tr.lose}」`);
  if (!a.tr[tr.id]){
    a.tr[tr.id] = Date.now();
    const n = (tr.prize || 0) * (a.p.some(m => m.it === 'lucky') ? 2 : 1);
    if (n){ S.coins += n; advCoins(); await advSay(`拿到 ${n} 枚幣！`); }
  }
  save();
}
// 升級時，場上那一隻頭上冒「升級！」
function advLvPop(me){
  const e = advQ(`.adv-spr.${me ? 'me' : 'foe'}`); if (!me || !e) return;
  e.insertAdjacentHTML('beforeend', '<i class="adv-lv">升級！</i>'); setTimeout(() => { const x = e.querySelector('.adv-lv'); if (x) x.remove(); }, 1400);
}
async function advBossWin(){
  const a = advData(), B = advBt;
  a.boss = Date.now(); a.dex.pillow = 2;
  S.coins += ADV_BOSS_COINS; advCoins();
  const m = advNew('pillow', B.foe.m.l); m.t = todayStr();
  if (a.p.length < 6) a.p.push(m); else a.box.push(m);
  save();
  await advSay('枕頭山怪伸了一個懶腰：「好好玩……我跟你們走。」');
  await advSay(`枕頭山怪變成朋友了！${a.p.includes(m) ? '牠加入隊伍。' : '隊伍滿了，牠先去花園。'}`);
}
async function advTryFriend(id){
  const B = advBt, a = advData(), it = ADV_ITEMS[id], f = B.foe.m;
  if (B.boss || B.tr){ await advSay('現在不能送點心。'); return false; }
  a.bag[id]--; save();
  await advSay(`送出了${it.n}！`);
  const fx = advQ('.adv-field'); fx.insertAdjacentHTML('beforeend', `<span class="adv-throw">${advItemSvg[id] || advItemSvg.cake}</span>`);
  await advWait(600);
  const M = advMax(f), stb = f.st === 'slp' || f.st === 'frz' ? 2 : f.st ? 1.5 : 1;
  const A = (3 * M - 2 * f.h) * ADV_SP[f.s].rate * it.bonus / (3 * M) * stb;
  const p = it.bonus >= 255 ? 1 : Math.min(1, Math.pow(Math.min(255, A) / 255, .75));
  const ok = Math.random() < p, wob = ok ? 3 : Math.min(2, Math.floor(Math.random() * 3 * Math.sqrt(p) + Math.random()));
  for (let i = 0; i < wob; i++){ await advAnim('foe', 'chew', 520); }
  const th = fx.querySelector('.adv-throw'); if (th) th.remove();
  if (!ok){ await advSay(['小怪把點心吃掉，跑回來繼續比了。', '小怪聞了聞，不太想收。', '差一點點！小怪還想再比一下。'][Math.min(2, wob)]); return false; }
  f.t = todayStr();
  a.dex[f.s] = 2;
  const toBox = a.p.length >= 6; (toBox ? a.box : a.p).push(f);
  await advAnim('foe', 'happy', 600);
  await advSay(`${advName(f)}收下了！變成你的朋友了！${toBox ? '\n隊伍滿了，牠先去花園玩。' : ''}`);
  await advExp(f, advCoinWin());
  save(); advEnd('friend'); return true;
}
function advEnd(k){
  const B = advBt; if (!B) return;
  B.end = true;
  const a = advData();
  // 比完：超黏變回普通的黏黏那種計算（下一場重新數）；沒有別的要清
  if (k === 'lose'){ advHealAll(); advRespawn(); }
  save();
  setTimeout(async () => {
    advBt = null; const el = advQ('.adv-bt'); el.hidden = true; el.innerHTML = '';
    advDraw(); advCoins();
    if (k === 'win' && B.boss) advTip('枕頭山怪讓開了。往上走就是棉被鎮。', 3200);
    // 長大（比完才長，跟原版一樣）
    for (const q of B.evq) if (advEvoTo(q.m) === q.to) await advEvolve(q.m, q.to);
    if (B.tr && typeof B.tr.done === 'function') B.tr.done(k === 'win');
  }, 250);
}

/* ---------- 長大（進化） ----------
   ADV_SP[種類].evo：[{lv 等級, to 長成什麼}, {it 用什麼東西, to}, {lv, night 晚上才會, to}]
   帶著不長大石的不會長；長的時候可以按「先不要」 */
function advEvoTo(m, item){
  const sp = ADV_SP[m.s]; if (!sp || !sp.evo || m.it === 'ever') return null;
  for (const e of sp.evo){
    if (item){ if (e.it === item) return e.to; continue; }
    if (e.lv && m.l >= e.lv && (!e.night || advNight())) return e.to;
  }
  return null;
}
async function advEvolve(m, to){
  const from = m.s, a = advData();
  const k = await advPick(`<h3>咦？${advName(m)}的樣子……</h3><div class="adv-big adv-evo">${advPicM(m)}<span class="adv-evo2">${advPic(to, m.sh ? 'adv-shiny' : '')}</span></div>
    <p class="adv-say">${advName(m)}好像要長大了！</p>
    <div class="adv-btns"><button type="button" class="btn" data-pick="no">先不要</button><button type="button" class="btn y" data-pick="go">讓牠長大</button></div>`, true);
  if (k !== 'go'){ await advPick(`<p class="adv-say">${advName(m)}沒有長大。</p><button type="button" class="btn" data-pick="ok">好</button>`, true); return false; }
  const s0 = advStats(m), name0 = advName(m);
  m.s = to; const s1 = advStats(m);
  m.h = Math.max(1, Math.min(s1.hp, m.h + s1.hp - s0.hp));
  a.dex[to] = 2; save(); advDraw();
  await advPick(`<h3>長大了！</h3><div class="adv-big adv-evo done">${advPicM(m)}</div>
    <p class="adv-say">${name0}長大成${advName(m)}了！</p><button type="button" class="btn" data-pick="ok">好</button>`, true);
  // 長大以後這一級要學的招
  for (const [lv, id] of ADV_SP[to].ls) if (lv === m.l && !m.m.includes(id)) await advLearn(m, id);
  save(); advDraw();
  return true;
}

/* ---------- 給 js/advdoor.js 和測試用 ---------- */
window.advOpen = advOpen;
