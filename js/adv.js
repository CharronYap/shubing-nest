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
  if (!Array.isArray(a.pos) || !advWalk(a.pos[0], a.pos[1])) a.pos = ADV_START.slice();
  a.n = a.n || 1; a.boss = a.boss || 0;
  // 1203-112 學招等級調過：已經過了那一級、還沒會的，下次升級補問一次（m.lx）
  if (!a.m112){ a.m112 = 1; for (const m of [...a.p, ...a.box]){ const x = ADV_LEARN_112[m.s]; if (x && m.l >= x[1] && m.l <= x[2] && !m.m.includes(x[0])) m.lx = x[0]; } }
  if (a.d !== todayStr()){ a.d = todayStr(); a.w = 0; }
  return a;
}
const advLvExp = l => l * l * l;
function advStats(m){
  const b = ADV_SP[m.s].b, L = m.l, f = i => Math.floor(b[i] * L / 50) + 5;
  return {hp: Math.floor(b[0] * L / 50) + L + 10, atk: f(1), def: f(2), spa: f(3), spd: f(4), spe: f(5)};
}
const advMax = m => advStats(m).hp;
function advNew(s, l){
  const a = advData(), sp = ADV_SP[s];
  const ms = sp.ls.filter(x => x[0] <= l).map(x => x[1]);
  const m = {u: a.n++, s, l, x: advLvExp(l), h: 0, m: [...new Set(ms)].slice(-4), p: [], st: '', sl: 0};
  m.p = m.m.map(id => ADV_MOVES[id].pp);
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
const advTile = (x, y) => (ADV_MAP[y] || '')[x] || 'T';
const advWalk = (x, y) => '.gf'.includes(advTile(x, y));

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
  const W = w.clientWidth, H = w.clientHeight, k = Math.min(W / 11, H / 16);
  m.style.width = (k * 11).toFixed(1) + 'px'; m.style.height = (k * 16).toFixed(1) + 'px';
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
  const is = (x, y, c) => advTile(x, y) === c;
  let gpS = '', gp = '', tuftS = '', tuft = '', ground = '', deco = '', water = '';
  const trees = [];
  ADV_MAP.forEach((row, y) => [...row].forEach((c, x) => {
    const X = x * 10, Y = y * 10, h = advHash(x, y);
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
    } else if ('.fHSBr'.includes(c) && (h % 7 === 0)){
      deco += `<ellipse class="am-pb" cx="${X + 2 + (h >> 4) % 6}" cy="${Y + 3 + (h >> 7) % 5}" rx=".7" ry=".45"/>`;
    }
    if (c === 'f'){
      for (const [fx, fy] of [[X + 3, Y + 3.6], [X + 6.8, Y + 6.6]]){
        deco += `<g transform="translate(${fx} ${fy})"><circle class="am-sh" cy=".7" r="1.5"/>${[0, 72, 144, 216, 288].map(t => `<circle class="am-fl" cx="${(Math.cos(t * Math.PI / 180) * .85).toFixed(2)}" cy="${(Math.sin(t * Math.PI / 180) * .85).toFixed(2)}" r=".7"/>`).join('')}<circle class="am-fc" r=".55"/></g>`;
      }
    }
    if (c === 'r') deco += `<path class="am-sh" d="M${X + 1.8} ${Y + 9.2}q-.4 -4.2 3.4 -5q4.4 -.4 3.8 5z"/><path class="am-rk" d="M${X + 1.6} ${Y + 8.4}q-.4 -4.2 3.4 -5q4.4 -.4 3.8 5z"/><path class="am-rkl" d="M${X + 3.4} ${Y + 5.4}q1.2 -1 2.6 -.8"/>`;
    if (c === 'S') deco += `<rect class="am-sh" x="${X + 1.6}" y="${Y + 2.4}" width="7.2" height="4.6" rx=".8"/><rect class="am-w2" x="${X + 4.4}" y="${Y + 5}" width="1.2" height="4.6"/><rect class="am-w1" x="${X + 1.4}" y="${Y + 1.6}" width="7.2" height="4.4" rx=".8"/><path class="am-wl" d="M${X + 2.8} ${Y + 3.2}h4.4M${X + 2.8} ${Y + 4.5}h3"/>`;
    if (c === 'H') deco += `<g transform="translate(${X} ${Y})"><rect class="am-sh" x="1" y="1.4" width="8.6" height="9" rx=".6"/><rect class="am-hw" x=".7" y=".6" width="8.6" height="9.2" rx=".6"/>
      <path class="am-sh" d="M-.6 2.2L5 -2.6L10.6 2.2Z" transform="translate(0 .9)"/><path class="am-hr" d="M-.6 2.2L5 -2.6L10.6 2.2Z"/>
      <rect class="am-hd" x="3.2" y="4.2" width="3.6" height="5.6" rx="1.6"/><circle class="am-fc" cx="6" cy="7.2" r=".35"/><rect class="am-hwin" x="1.5" y="3.4" width="1.3" height="1.6" rx=".3"/><rect class="am-hwin" x="7.2" y="3.4" width="1.3" height="1.6" rx=".3"/></g>`;
  }));
  // 池塘：同一片連起來的水算一個洞
  const seen = new Set();
  ADV_MAP.forEach((row, y) => [...row].forEach((c, x) => {
    if (c !== 'w' || seen.has(x + ',' + y)) return;
    let x0 = x, x1 = x, y0 = y, y1 = y; const q = [[x, y]]; seen.add(x + ',' + y);
    while (q.length){ const [px, py] = q.pop(); x0 = Math.min(x0, px); x1 = Math.max(x1, px); y0 = Math.min(y0, py); y1 = Math.max(y1, py);
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]){ const k = (px + dx) + ',' + (py + dy); if (is(px + dx, py + dy, 'w') && !seen.has(k)){ seen.add(k); q.push([px + dx, py + dy]); } } }
    const X = x0 * 10 + .5, Y = y0 * 10 + .5, W = (x1 - x0 + 1) * 10 - 1, H = (y1 - y0 + 1) * 10 - 1;
    water += `<rect class="am-we" x="${X}" y="${Y}" width="${W}" height="${H}" rx="3.6"/><rect class="am-wt" x="${X + .9}" y="${Y + 1}" width="${W - .9}" height="${H - 1}" rx="3"/>
      <path class="am-wv" d="M${X + 3} ${Y + H * .38}q1.6 -1.2 3.2 0t3.2 0M${X + W - 9} ${Y + H * .7}q1.6 -1.2 3.2 0t3.2 0"/>`;
    // 鴨比還沒加入：在池塘裡探出頭，旁邊冒泡泡（點池塘或走到旁邊就會說話）
    if (!a.platy && typeof SPR !== 'undefined' && SPR.platy){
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
  if (xm) ADV_MAP.forEach((row, y) => [...row].forEach((c, x) => {
    if (c !== 'g') return; const h = advHash(x, y), X = x * 10, Y = y * 10;
    snow += `<ellipse class="am-sn" cx="${(X + 2.4 + (h >> 3) % 5).toFixed(1)}" cy="${(Y + 2 + (h >> 6) % 3).toFixed(1)}" rx="1.9" ry=".9"/>`;
    if (h % 3) snow += `<ellipse class="am-sn" cx="${(X + 5.4 + (h >> 9) % 3).toFixed(1)}" cy="${(Y + 7.4 + (h >> 11) % 2).toFixed(1)}" rx="1.3" ry=".7"/>`;
  }));
  const [bx, by] = [ADV_MAP[0].indexOf('B'), 0];
  const boss = a.boss ? `<g transform="translate(${bx * 10} ${by * 10})"><rect class="am-sh" x="1.2" y="4.2" width="7.6" height="4.4" rx=".8"/><rect class="am-w2" x="4.4" y="7" width="1.2" height="3"/><rect class="am-w1" x="1" y="3.4" width="7.6" height="4.4" rx=".8"/><text class="am-tx" x="4.8" y="6.6" font-size="2.6" text-anchor="middle">還沒開</text></g>`
    : `<g transform="translate(${bx * 10 - 4} ${by * 10 - 3}) scale(.18)">${ADV_ART.pillow()}</g>`;
  bg.innerHTML = `<svg viewBox="0 0 110 160" preserveAspectRatio="none" aria-hidden="true">
    <rect class="am-gr" width="110" height="160"/>${water}<g class="am-gps">${gpS}</g><g class="am-gp">${gp}</g><g class="am-ts">${tuftS}</g><g class="am-t">${tuft}</g>${snow}${deco}${tr}${boss}</svg>`;
  advMe(true);
}
function advMe(instant){
  const a = advData(), me = advQ('.adv-me'), lead = a.p.find(m => m.h > 0) || a.p[0];
  if (!me) return;
  if (instant) me.style.transition = 'none';
  me.style.left = (a.pos[0] / 11 * 100) + '%'; me.style.top = (a.pos[1] / 16 * 100) + '%';
  const key = lead ? lead.s : '';
  if (me.dataset.s !== key){ me.dataset.s = key; me.innerHTML = lead ? `<span class="adv-mep">${advPic(lead.s)}</span>` : ''; }
  me.classList.toggle('flip', advFace < 0);
  if (instant){ me.offsetWidth; me.style.transition = ''; }
}
function advTip(t, ms = 2200){
  const p = advQ('.adv-tip'); if (!p) return;
  p.textContent = t; p.hidden = false; clearTimeout(advTip.t);
  advTip.t = setTimeout(() => { p.hidden = true; }, ms);
}
let advStepT = 0;
function advStep(dx, dy){
  const a = advData();
  if (advBusy || advBt || !a.p.length || !advQ('.adv-sheet').hidden) return false;
  const now = Date.now(); if (now - advStepT < 150) return false; advStepT = now;
  if (dx) advFace = dx;
  const nx = a.pos[0] + dx, ny = a.pos[1] + dy, c = advTile(nx, ny);
  if (c === 'H'){ advPath = null; clearInterval(advHold); advRest(); return false; }
  if (c === 'S'){ advPath = null; clearInterval(advHold); advTip('小窩後面的小路：草叢裡有野生的小怪。最上面住著枕頭山怪。'); return false; }
  if (c === 'B'){ advPath = null; clearInterval(advHold); advBossAsk(); return false; }
  if (c === 'w' && !a.platy){ advPath = null; clearInterval(advHold); advHold = null; advPlaty(); return false; }
  if (!advWalk(nx, ny)){ advMe(); const me = advQ('.adv-me'); me.classList.remove('bump'); me.offsetWidth; me.classList.add('bump'); return false; }
  a.pos = [nx, ny]; advMe(); save();
  // 第一次走到池塘邊：鴨比冒出來（1203-112）
  if (!a.platy && !a.pm && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([ex, ey]) => advTile(nx + ex, ny + ey) === 'w')){
    advPath = null; clearInterval(advHold); advHold = null; advBusy = true; setTimeout(() => { advBusy = false; advPlaty(); }, 200); return true;
  }
  if (c === 'g' && Math.random() < 1 / 9){ advPath = null; clearInterval(advHold); advHold = null; advBusy = true; setTimeout(() => { advBusy = false; advWild(ny); }, 200); }
  return true;
}
function advMapTap(ev){
  const a = advData(); if (advBusy || advBt || !a.p.length) return;
  const r = advQ('.adv-map').getBoundingClientRect();
  const tx = Math.floor((ev.clientX - r.left) / r.width * 11), ty = Math.floor((ev.clientY - r.top) / r.height * 16);
  const c = advTile(tx, ty), special = 'HSB'.includes(c) || (c === 'w' && !a.platy);
  if (!special && !advWalk(tx, ty)) return;
  // 找路（BFS）；點的是門、牌子、枕頭山怪就走到旁邊再碰一下
  const key = (x, y) => y * 11 + x, prev = new Map([[key(...a.pos), null]]), q = [a.pos.slice()];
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
const advRow = (m, extra = '') => `<div class="adv-row"><span class="adv-rp">${advPic(m.s)}</span><span class="adv-rn"><b>${advName(m)}</b> <small>${m.l} 級</small> ${advStChip(m)}<br>${advHpBar(m)}<small class="adv-hpn">${Math.max(0, m.h)} / ${advMax(m)}</small></span>${extra}</div>`;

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
  advHealAll(); save();
  const k = await advPick(`<h3>小窩後門</h3><p class="adv-say">大家在門口休息了一下，體力和招式次數都回滿了。</p>
    <div class="adv-btns"><button type="button" class="btn" data-pick="shop">小店</button><button type="button" class="btn" data-pick="box">隊伍和花園</button>
    <button type="button" class="btn" data-pick="home">回小窩</button><button type="button" class="btn y" data-pick="go">繼續冒險</button></div>`);
  if (k === 'shop') advShop();
  else if (k === 'box') advParty(true);
  else if (k === 'home') advClose();
}
// back：按「回去」回到哪裡（小窩後門那一頁，或從背包來的就回背包）
function advShop(back = advRest){
  const a = advData();
  const html = () => `<h3>小店</h3><p class="adv-note">用小窩的幣買。你有 <span class="adv-ci">${COIN}</span><b>${S.coins}</b> 枚。</p>
    <div class="adv-list">${ADV_ITEM_ORDER.map(id => { const it = ADV_ITEMS[id];
      return `<div class="adv-row"><span class="adv-ic">${advItemSvg[id]}</span><span class="adv-rn"><b>${it.n}</b> <small>有 ${a.bag[id]} 個</small><br><small>${it.d}</small></span>
        <button type="button" class="btn sm" data-buy="${id}" ${S.coins < it.p ? 'disabled' : ''}>${it.p} 枚</button></div>`; }).join('')}</div>
    <button type="button" class="btn" data-back="1">回去</button>`;
  const s = advSheet(html());
  s.onclick = ev => {
    if (ev.target.closest('[data-back]')){ s.onclick = null; back(); return; }
    const b = ev.target.closest('[data-buy]'); if (!b || b.disabled) return;
    const it = ADV_ITEMS[b.dataset.buy]; if (S.coins < it.p) return;
    S.coins -= it.p; a.bag[b.dataset.buy]++; save(); advCoins();
    s.querySelector('.adv-card').innerHTML = '<button type="button" class="adv-x" aria-label="關掉">×</button>' + html();
    s.querySelector('.adv-x').onclick = () => advSheetClose();
  };
}

/* ---------- 隊伍、花園、看一隻 ---------- */
function advParty(box){
  const a = advData();
  const paint = () => {
    const P = a.p.map((m, i) => advRow(m, `<span class="adv-rb"><button type="button" class="btn sm" data-see="${m.u}">看看</button>${i ? `<button type="button" class="btn sm" data-lead="${m.u}">排第一</button>` : ''}${box && a.p.length > 1 ? `<button type="button" class="btn sm" data-tobox="${m.u}">去花園</button>` : ''}</span>`)).join('');
    const B = a.box.map(m => advRow(m, `<span class="adv-rb"><button type="button" class="btn sm" data-see="${m.u}">看看</button>${box ? `<button type="button" class="btn sm" data-take="${m.u}" ${a.p.length >= 6 ? 'disabled' : ''}>帶上</button>` : ''}</span>`)).join('');
    return `<h3>隊伍 <small>${a.p.length} / 6</small></h3><div class="adv-list">${P}</div>
      <h3>花園 <small>${a.box.length} 隻</small></h3>${a.box.length ? `<div class="adv-list">${B}</div>` : '<p class="adv-note">交到朋友的小怪，隊伍滿了就會來花園玩。</p>'}
      ${box ? '' : '<p class="adv-note">要帶花園的朋友出門，回小窩後門換。</p>'}`;
  };
  const s = advSheet(paint());
  s.onclick = ev => {
    const b = ev.target.closest('button'); if (!b || b.disabled) return;
    const find = u => a.p.find(m => m.u == u) || a.box.find(m => m.u == u);
    if (b.dataset.see){ advSummary(find(b.dataset.see), () => advParty(box)); return; }
    if (b.dataset.lead){ const i = a.p.findIndex(m => m.u == b.dataset.lead); a.p.unshift(a.p.splice(i, 1)[0]); }
    else if (b.dataset.tobox){ const i = a.p.findIndex(m => m.u == b.dataset.tobox); a.box.push(a.p.splice(i, 1)[0]); }
    else if (b.dataset.take){ const i = a.box.findIndex(m => m.u == b.dataset.take); if (a.p.length < 6) a.p.push(a.box.splice(i, 1)[0]); }
    else return;
    save(); advMe();
    s.querySelector('.adv-card').innerHTML = '<button type="button" class="adv-x" aria-label="關掉">×</button>' + paint();
    s.querySelector('.adv-x').onclick = () => advSheetClose();
  };
}
const advMoveLine = (id, pp) => { const v = ADV_MOVES[id];
  return `<div class="adv-mv">${advChip(v.t)}<b>${v.n}</b><small>${{p: '力氣招', s: '心思招', x: '變化招'}[v.c]}${v.pw ? `・威力 ${v.pw}${v.hits ? ` × ${v.hits}` : ''}` : ''}・命中 ${v.ac || '一定中'}・次數 ${pp != null ? pp + ' / ' : ''}${v.pp}</small><small class="adv-mvd">${v.d}</small></div>`; };
function advSummary(m, back){
  const st = advStats(m), sp = ADV_SP[m.s], nx = sp.ls.find(x => x[0] > m.l);
  const need = m.l < 50 ? advLvExp(m.l + 1) - m.x : 0;
  const s = advSheet(`<div class="adv-sum"><span class="adv-big">${advPic(m.s)}</span><div><h3>${advName(m)} <small>${m.l} 級</small></h3>${sp.t.map(advChip).join('')} ${advStChip(m)}
      <p class="adv-note">${sp.d}</p></div></div>
    <div class="adv-stats">${['hp', 'atk', 'def', 'spa', 'spd', 'spe'].map((k, i) => `<span><small>${ADV_STAT[k]}</small><b>${k === 'hp' ? `${Math.max(0, m.h)} / ${st.hp}` : st[k]}</b><i style="width:${Math.min(100, sp.b[i] / 1.3).toFixed(0)}%"></i></span>`).join('')}</div>
    <p class="adv-note">${m.l < 50 ? `再 ${need} 點經驗升到 ${m.l + 1} 級。` : '已經 50 級了。'}${nx ? `${nx[0]} 級會學「${ADV_MOVES[nx[1]].n}」。` : ''}</p>
    <div class="adv-mvs">${m.m.map((id, i) => advMoveLine(id, m.p[i])).join('')}</div>
    ${back ? '<button type="button" class="btn" data-back="1">回去</button>' : ''}`);
  s.onclick = ev => { if (ev.target.closest('[data-back]')){ s.onclick = null; back(); } };
}

/* ---------- 背包 ---------- */
async function advBag(){
  const a = advData();
  const k = await advPick(`<h3>背包</h3><div class="adv-list">${ADV_ITEM_ORDER.map(id => { const it = ADV_ITEMS[id], use = it.k !== 'ball' && a.bag[id] > 0;
      return `<div class="adv-row"><span class="adv-ic">${advItemSvg[id]}</span><span class="adv-rn"><b>${it.n}</b> <small>× ${a.bag[id]}</small><br><small>${it.d}</small></span>${use ? `<button type="button" class="btn sm" data-pick="${id}">用</button>` : ''}</div>`; }).join('')}</div>
    <p class="adv-note">點心在比賽的時候送給小怪。</p>
    <button type="button" class="btn y adv-shopb" data-pick="shop">${ADV_UI.shop}去小店買</button>`);
  if (!k) return;
  // 12/8 使用者找不到哪裡買：背包直接開小店（以前只能走到小窩後門）；回去回到背包，休息還是要回後門
  if (k === 'shop'){ advShop(advBag); return; }
  const m = await advChooseFor(k);
  if (m){ const t = advUseItem(k, m); save(); await advPick(`<p class="adv-say">${t}</p><button type="button" class="btn" data-pick="ok">好</button>`); advBag(); }
  else advBag();
}
function advItemOk(id, m){
  const it = ADV_ITEMS[id];
  if (it.k === 'heal') return m.h > 0 && m.h < advMax(m);
  if (it.k === 'cure') return m.h > 0 && !!m.st;
  if (it.k === 'revive') return m.h <= 0;
  return false;
}
async function advChooseFor(id){
  const a = advData(), it = ADV_ITEMS[id];
  const k = await advPick(`<h3>${it.n}要給誰？</h3><div class="adv-list">${a.p.map(m => advRow(m, `<button type="button" class="btn sm" data-pick="${m.u}" ${advItemOk(id, m) ? '' : 'disabled'}>給牠</button>`)).join('')}</div>`);
  return k ? a.p.find(m => m.u == k) : null;
}
function advUseItem(id, m){
  const a = advData(), it = ADV_ITEMS[id], M = advMax(m);
  a.bag[id]--;
  if (it.k === 'heal'){ const n = Math.min(it.hp, M - m.h); m.h += n; return `${advName(m)}喝了${it.n}，回了 ${n} 體力。`; }
  if (it.k === 'cure'){ m.st = ''; m.sl = 0; return `${advName(m)}吃了薄荷糖，精神都回來了。`; }
  if (it.k === 'revive'){ m.h = Math.floor(M / 2); return `${advName(m)}靠著小枕頭休息，又站起來了。`; }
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
    <h3>屬性相剋 <small>很有效 ×2</small></h3><div class="adv-chart">${chart}</div>`);
  s.onclick = ev => {
    const b = ev.target.closest('[data-dx]'); if (!b) return;
    const sp = ADV_SP[b.dataset.dx], k = a.dex[b.dataset.dx];
    const where = sp.boss ? '小路最上面' : ADV_ZONES.filter(z => (z.mons[b.dataset.dx] || (z.night || {})[b.dataset.dx] || (z.xmas || {})[b.dataset.dx])).map(z => ['小路下面的草叢', '小路中間的草叢', '小路上面的草叢'][ADV_ZONES.indexOf(z)]).join('、') + (sp.rare ? '（只有晚上）' : sp.winter ? '（只有冬天，聖誕市集的時候）' : b.dataset.dx === 'drop' ? '（下雨天很多）' : '');
    const s2 = advSheet(`<div class="adv-sum"><span class="adv-big">${advSvg(b.dataset.dx)}</span><div><h3>${sp.n}</h3>${sp.t.map(advChip).join('')}${k === 2 ? ' <i class="adv-got">朋友</i>' : ''}<p class="adv-note">在哪裡：${where}</p></div></div>
      <p class="adv-say">${sp.d}</p><button type="button" class="btn" data-back="1">回圖鑑</button>`);
    s2.onclick = e2 => { if (e2.target.closest('[data-back]')){ s2.onclick = null; advDex(); } };
  };
}

/* ---------- 遇到小怪 ---------- */
function advWild(row){
  const z = ADV_ZONES.find(z => row >= z.rows[0] && row <= z.rows[1]); if (!z) return;
  const t = Object.assign({}, z.mons, advNight() ? z.night || {} : {}, advXm() ? z.xmas || {} : {});
  if (advRain() && t.drop) t.drop *= 3;
  let r = Math.random() * Object.values(t).reduce((x, y) => x + y, 0), s = Object.keys(t)[0];
  for (const [k, w] of Object.entries(t)){ if ((r -= w) < 0){ s = k; break; } }
  const lv = ADV_SP[s].rare ? z.lv[1] : advR(z.lv[0], z.lv[1]);
  advBattle(advNew(s, lv), {});
}
async function advBossAsk(){
  const a = advData();
  if (a.boss){ advTip('枕頭山怪後面的路還沒開，下一區還在準備中。'); return; }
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

/* ---------- 對戰 ---------- */
const advStg = () => ({atk: 0, def: 0, spa: 0, spd: 0, spe: 0, acc: 0, eva: 0});
const advSide = m => ({m, stg: advStg(), cf: 0, fl: 0, chg: null, inv: '', hit: 0});
function advBattle(foe, o){
  const a = advData();
  const first = !a.dex[foe.s];
  a.dex[foe.s] = Math.max(a.dex[foe.s] || 0, 1); save();
  const lead = a.p.findIndex(m => m.h > 0);
  advBt = {foe: advSide(foe), me: advSide(a.p[lead]), boss: !!o.boss, runs: 0, part: new Set([a.p[lead].u]), end: false};
  const el = advQ('.adv-bt');
  // 場景（12/8）：紙剪的天空、遠山、近山、草地，前面一排草；顏色跟著小窩的天色
  el.innerHTML = `<div class="adv-field ${advDark() ? 'night' : ''}">
      <div class="adv-scene" aria-hidden="true"><i class="adv-sun"></i><i class="adv-cloud c1"></i><i class="adv-cloud c2"></i>
        <svg class="adv-hills" viewBox="0 0 400 100" preserveAspectRatio="none"><path class="h2" d="M0 52C50 18 104 24 150 44S236 14 300 30S372 46 400 36V100H0Z"/><path class="h1" d="M0 74C64 46 132 66 200 60S326 40 400 62V100H0Z"/></svg>
        <i class="adv-meadow"><svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMin slice"><path class="mt" d="M40 40l4 -14l4 14ZM46 40l5 -18l5 18ZM53 40l4 -12l4 12ZM150 22l4 -14l4 14ZM156 22l5 -18l5 18ZM163 22l4 -12l4 12ZM250 58l4 -14l4 14ZM256 58l5 -18l5 18ZM263 58l4 -12l4 12ZM330 30l4 -14l4 14ZM336 30l5 -18l5 18ZM343 30l4 -12l4 12ZM370 120l4 -14l4 14ZM376 120l5 -18l5 18ZM383 120l4 -12l4 12ZM210 150l4 -14l4 14ZM216 150l5 -18l5 18ZM223 150l4 -12l4 12ZM60 200l4 -14l4 14ZM66 200l5 -18l5 18ZM73 200l4 -12l4 12ZM300 210l4 -14l4 14ZM306 210l5 -18l5 18ZM313 210l4 -12l4 12ZM120 110l4 -14l4 14ZM126 110l5 -18l5 18ZM133 110l4 -12l4 12ZM390 250l4 -14l4 14ZM396 250l5 -18l5 18ZM403 250l4 -12l4 12Z"/><g class="mf"><circle cx="95" cy="70" r="3.2"/><circle cx="104" cy="75" r="2.6"/><circle cx="280" cy="95" r="3.2"/><circle cx="289" cy="100" r="2.6"/><circle cx="180" cy="230" r="3.2"/><circle cx="189" cy="235" r="2.6"/><circle cx="20" cy="140" r="3.2"/><circle cx="29" cy="145" r="2.6"/><circle cx="350" cy="175" r="3.2"/><circle cx="359" cy="180" r="2.6"/></g></svg></i>
        <svg class="adv-front" viewBox="0 0 400 40" preserveAspectRatio="none"><path d="M0 40V22Q12 6 22 20Q30 4 40 18Q52 8 60 22Q74 10 82 24Q96 6 106 20Q114 12 124 24V40ZM270 40V24Q282 8 292 20Q300 2 312 18Q322 6 330 22Q344 10 352 20Q364 4 374 18Q386 10 400 20V40Z"/></svg></div>
      <div class="adv-box foe"></div><div class="adv-spr foe"><i class="adv-plat"></i><span class="adv-sp"></span></div>
      <div class="adv-spr me"><i class="adv-plat"></i><span class="adv-sp"></span></div><div class="adv-box me"></div></div>
    <div class="adv-msg" role="status" aria-live="polite"></div><div class="adv-cmd" hidden></div>`;
  el.hidden = false;
  el.querySelector('.adv-msg').onclick = () => advSayDone();
  el.querySelector('.adv-field').onclick = () => advSayDone();
  advPaint(true);
  advRun(async () => {
    await advSay(o.boss ? '枕頭山怪站起來了！' : ADV_SP[foe.s].rare ? `是很少見的${advName(foe)}！` : `野生的${advName(foe)}跳出來了！`);
    await advSay(`去吧，${advName(advBt.me.m)}！`);
    if (first && ADV_SP[foe.s].winter && ADV_SNOW_HI[advBt.me.m.s]) await advSay(`${advName(advBt.me.m)}：「${ADV_SNOW_HI[advBt.me.m.s]}」`);
    if (typeof fedAdv === 'function') await fedAdv(advBt.me);   // 吃飽飽的娃娃（js/food.js）：開場升一階
  });
}
function advBox(side, me){
  const m = side.m, sp = ADV_SP[m.s];
  const exp = me ? (() => { const lo = advLvExp(m.l), hi = advLvExp(m.l + 1); return m.l >= 50 ? 1 : (m.x - lo) / (hi - lo); })() : 0;
  return `<b>${sp.n}</b> <small>${m.l} 級</small> ${sp.t.map(advChip).join('')} ${advStChip(m)}${advHpBar(m)}${me ? `<small class="adv-hpn">${Math.max(0, m.h)} / ${advMax(m)}</small><span class="adv-exp"><i style="width:${(exp * 100).toFixed(1)}%"></i></span>` : ''}`;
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
    advQ('.adv-spr.foe .adv-sp').innerHTML = advPic(B.foe.m.s);
    advQ('.adv-spr.me .adv-sp').innerHTML = advPic(B.me.m.s, 'adv-back');
    ['foe', 'me'].forEach(k => { const e = advQ(`.adv-spr.${k}`); e.classList.remove('ko', 'hit', 'in', 'away', 'gone'); e.offsetWidth; e.classList.add('in'); });
  }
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
function advMenu(){
  const B = advBt, m = B.me.m, c = advQ('.adv-cmd');
  if (B.me.chg){ advRun(() => advTurn({k: 'move', id: B.me.chg, forced: 1})); return; }
  const fx = id => { const v = ADV_MOVES[id]; if (!v.pw) return ''; const e = advEff(v.t, advTypes(B.foe.m.s));
    return e > 1 ? '<em class="good">很有效</em>' : e < 1 ? '<em class="bad">不太有效</em>' : ''; };
  const out = m.p.every(p => p <= 0);
  c.innerHTML = `<div class="adv-mvg">${m.m.map((id, i) => { const v = ADV_MOVES[id];
      return `<button type="button" class="adv-mb" data-mv="${i}" style="--c:${ADV_TYPES[v.t].c}" ${m.p[i] > 0 ? '' : 'disabled'}><b>${v.n}</b><small><i class="adv-mbt">${ADV_TYPES[v.t].n}</i>${v.pw ? '威力 ' + v.pw : '變化'}<span class="adv-mbp">${m.p[i]}/${v.pp}</span></small>${fx(id)}</button>`; }).join('')}
      ${out ? '<button type="button" class="adv-mb out" data-mv="-1" style="--c:#c9b3a8"><b>亂揮一通</b><small>招式都用完了</small></button>' : ''}</div>
    <div class="adv-cmr"><button type="button" class="btn sm" data-cmd="bag">${ADV_UI.bag}背包</button><button type="button" class="btn sm" data-cmd="party">${ADV_UI.swap}換人</button><button type="button" class="btn sm" data-cmd="run" ${B.boss ? 'disabled' : ''}>${ADV_UI.run}逃跑</button></div>`;
  c.hidden = false;
  c.onclick = async ev => {
    const b = ev.target.closest('button'); if (!b || b.disabled || c.hidden) return;
    if (b.dataset.mv === '-1'){ advRun(() => advTurn({k: 'move', id: 'flail'})); return; }
    if (b.dataset.mv != null){ advRun(() => advTurn({k: 'move', id: m.m[+b.dataset.mv], i: +b.dataset.mv})); return; }
    const k = b.dataset.cmd;
    if (k === 'run'){ advRun(() => advTurn({k: 'run'})); return; }
    if (k === 'party'){
      const u = await advSwitchPick(false); if (u) advRun(() => advTurn({k: 'switch', u}));
      return;
    }
    if (k === 'bag'){
      const a = advData();
      const id = await advPick(`<h3>背包</h3><div class="adv-list">${ADV_ITEM_ORDER.map(id => { const it = ADV_ITEMS[id];
          return `<div class="adv-row"><span class="adv-ic">${advItemSvg[id]}</span><span class="adv-rn"><b>${it.n}</b> <small>× ${a.bag[id]}</small><br><small>${it.d}</small></span><button type="button" class="btn sm" data-pick="${id}" ${a.bag[id] > 0 ? '' : 'disabled'}>用</button></div>`; }).join('')}</div>
        <p class="adv-note">比完以後，地圖上的「背包」可以去小店買。</p>`);
      if (!id) return;
      if (ADV_ITEMS[id].k === 'ball'){
        if (B.boss){ advRun(() => advSay('枕頭山怪搖搖頭：「點心等比完再說。」')); return; }
        advRun(() => advTurn({k: 'ball', id})); return;
      }
      const t = await advChooseFor(id); if (t) advRun(() => advTurn({k: 'item', id, m: t}));
    }
  };
}
async function advSwitchPick(must){
  const a = advData(), B = advBt;
  const u = await advPick(`<h3>${must ? `${advName(B.me.m)}累倒了，換誰上場？` : '換誰上場？'}</h3><div class="adv-list">${a.p.map(m => advRow(m,
      `<button type="button" class="btn sm" data-pick="${m.u}" ${m.h > 0 && m !== B.me.m ? '' : 'disabled'}>${m === B.me.m ? '場上' : '上場'}</button>`)).join('')}</div>`, must);
  return u ? a.p.find(m => m.u == u) : null;
}
// 能力升降後的實際數值
const advMul = s => s >= 0 ? (2 + s) / 2 : 2 / (2 - s);
const advMulA = s => s >= 0 ? (3 + s) / 3 : 3 / (3 - s);
function advSpe(side){ let v = advStats(side.m).spe * advMul(side.stg.spe); if (side.m.st === 'wet') v /= 2; return v; }
async function advTurn(act){
  const B = advBt, a = advData();
  const foeAct = B.foe.chg ? {k: 'move', id: B.foe.chg, forced: 1} : {k: 'move', id: advAI()};
  // 先做不是招式的事
  if (act.k === 'run'){
    B.runs++;
    const f = Math.floor(advSpe(B.me) * 128 / Math.max(1, advSpe(B.foe))) + 30 * B.runs;
    if (f > 255 || Math.random() * 256 < f){ await advSay('順利跑走了。'); return advEnd('run'); }
    await advSay('跑不掉！');
  } else if (act.k === 'switch'){
    await advSay(`${advName(B.me.m)}，回來！`);
    await advAnim('me', 'away', 300);
    B.me = advSide(act.u); B.part.add(act.u.u);
    await advEnter('me', B.me.m);
    await advSay(`去吧，${advName(B.me.m)}！`);
    if (typeof fedAdv === 'function') await fedAdv(B.me);
  } else if (act.k === 'item'){
    const t = advUseItem(act.id, act.m); save(); advPaint(false);
    await advSay(t);
  } else if (act.k === 'ball'){
    const r = await advTryFriend(act.id); if (r) return;
  }
  // 招式：先後、速度
  const acts = [];
  if (act.k === 'move') acts.push([B.me, B.foe, act]);
  acts.push([B.foe, B.me, foeAct]);
  if (acts.length === 2){
    const p = x => ADV_MOVES[x[2].id].pri || 0;
    if (p(acts[1]) > p(acts[0]) || (p(acts[1]) === p(acts[0]) && (advSpe(acts[1][0]) > advSpe(acts[0][0]) || (advSpe(acts[1][0]) === advSpe(acts[0][0]) && Math.random() < .5)))) acts.reverse();
  }
  B.me.hit = 0; B.foe.hit = 0;
  for (const [u, t, x] of acts){
    if (B.end || u.m.h <= 0) continue;
    if (u !== B.me && u !== B.foe) continue;   // 這一回合被換下去了
    await advUse(u, u === B.me ? B.foe : B.me, x);
    if (await advFaintCheck()) return;
  }
  // 回合結束：黏黏扣血、嚇一跳清掉
  for (const s of [B.me, B.foe]){
    s.fl = 0;
    if (s.m.h > 0 && s.m.st === 'stk'){
      const d = Math.max(1, Math.floor(advMax(s.m) / 8)); s.m.h = Math.max(0, s.m.h - d); advPaint(false);
      await advSay(`${s === B.foe ? '野生的' : ''}${advName(s.m)}被糖黏住，少了一點體力。`);
      if (await advFaintCheck()) return;
    }
  }
  save();
}
function advAI(){
  const B = advBt, m = B.foe.m, ok = m.m.map((id, i) => i).filter(i => m.p[i] > 0);
  if (!ok.length) return 'flail';
  const pick = i => { m.p[i]--; return m.m[i]; };
  if (!B.boss) return pick(ok[Math.floor(Math.random() * ok.length)]);
  // 枕頭山怪：比較會選
  const tgt = B.me.m, score = i => { const v = ADV_MOVES[m.m[i]];
    if (v.st) return tgt.st ? 0 : 70;
    if (!v.pw) return Math.max(0, 50 - 25 * Math.max(B.foe.stg.def, B.foe.stg.spd));
    return v.pw * advEff(v.t, advTypes(tgt.s)) * (advTypes(m.s).includes(v.t) ? 1.5 : 1); };
  const w = ok.map(i => Math.pow(score(i) + 1, 2)); let r = Math.random() * w.reduce((x, y) => x + y, 0);
  for (let j = 0; j < ok.length; j++){ if ((r -= w[j]) < 0) return pick(ok[j]); }
  return pick(ok[0]);
}
const advWho = s => (s === advBt.foe ? (advBt.boss ? '' : '野生的') : '') + advName(s.m);
async function advUse(u, t, x){
  const B = advBt, v = ADV_MOVES[x.id] || ADV_MOVES.flail, m = u.m, who = advWho(u), k = u === B.me ? 'me' : 'foe', tk = k === 'me' ? 'foe' : 'me';
  // 動不了的情況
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
  const onFoe = v.pw || v.fs || v.st || v.cf;
  // 命中
  if (onFoe && v.ac){
    const p = t.inv ? 0 : v.ac / 100 * advMulA(Math.max(-6, Math.min(6, u.stg.acc - t.stg.eva)));
    if (Math.random() >= p){ await advSay(t.inv ? `${advWho(t)}不在那裡，沒打中！` : '沒打中！'); return; }
  }
  if (v.pw){
    const e = advEff(v.t, advTypes(t.m.s)), hits = v.hits || 1;
    let total = 0, n = 0, crit = false;
    for (; n < hits && t.m.h > 0; n++){
      const c = Math.random() < (v.cr ? 1 / 8 : 1 / 24); crit = crit || c;
      const d = advDmg(u, t, v, c, e);
      t.m.h = Math.max(0, t.m.h - d); total += d; t.hit = 1;
      await advAnim(tk, 'hit', 380); advPaint(false);
    }
    if (crit) await advSay('打得特別準！');
    if (e >= 4) await advSay('超級有效！！'); else if (e > 1) await advSay('很有效！'); else if (e < 1) await advSay('好像沒什麼用……');
    if (hits > 1) await advSay(`打了 ${n} 下！`);
    if (v.dr && total > 0 && m.h > 0){ const h = Math.min(advMax(m) - m.h, Math.max(1, Math.floor(total * v.dr))); if (h > 0){ m.h += h; advPaint(false); await advSay(`${who}吸回了一點體力。`); } }
    if (t.m.h <= 0) { if (v.ss) await advStages(u, v.ss); return; }
  }
  // 效果
  if (v.st && (!v.pw || Math.random() * 100 < v.st[1])){
    if (t.m.st || t.m.h <= 0){ if (!v.pw) await advSay('沒有用。'); }
    else { t.m.st = v.st[0]; if (v.st[0] === 'slp') t.m.sl = advR(2, 4); t.chg = t.chg && v.st[0] === 'slp' ? null : t.chg; advPaint(false);
      await advSay(`${advWho(t)}${{slp: '睡著了！', wet: '變得濕答答！', stk: '被糖黏住了！'}[v.st[0]]}`); }
  }
  if (v.cf && Math.random() * 100 < v.cf){
    if (t.cf){ if (!v.pw) await advSay(`${advWho(t)}已經在分心了。`); }
    else { t.cf = advR(3, 5); await advSay(`${advWho(t)}分心了！`); }
  }
  if (v.fl && t.hit && Math.random() * 100 < v.fl) t.fl = 1;
  if (v.fs && (!v.fsc || Math.random() * 100 < v.fsc)) await advStages(t, v.fs);
  if (v.ss && (!v.ssc || Math.random() * 100 < v.ssc)) await advStages(u, v.ss);
  if (v.heal){
    const h = Math.min(advMax(m) - m.h, Math.floor(advMax(m) * v.heal));
    if (h > 0){ m.h += h; advPaint(false); await advSay(`${who}回了 ${h} 體力。`); } else if (!v.ss) await advSay('體力已經是滿的了。');
  }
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
  e.querySelector('.adv-sp').innerHTML = advPic(m.s, k === 'me' ? 'adv-back' : '');
  advPaint(false); e.offsetWidth; e.classList.add('in');
  await advWait(350);
}
function advDmg(u, t, v, crit, e){
  const su = advStats(u.m), st = advStats(t.m), phys = v.c === 'p';
  let sa = phys ? u.stg.atk : u.stg.spa, sd = phys ? t.stg.def : t.stg.spd;
  if (crit){ sa = Math.max(0, sa); sd = Math.min(0, sd); }
  const A = (phys ? su.atk : su.spa) * advMul(sa), D = Math.max(1, (phys ? st.def : st.spd) * advMul(sd));
  let d = Math.floor(Math.floor(Math.floor(2 * u.m.l / 5 + 2) * v.pw * A / D) / 50) + 2;
  if (advTypes(u.m.s).includes(v.t)) d *= 1.5;
  d *= e; if (crit) d *= 1.5;
  d *= .85 + Math.random() * .15;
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
  if (B.foe.m.h <= 0){
    await advAnim('foe', 'ko', 500);
    await advSay(`${advWho(B.foe)}累倒了！`);
    if (B.boss){ await advExp(B.foe.m, `拿到 ${ADV_BOSS_COINS} 枚幣！`); await advBossWin(); }
    else await advExp(B.foe.m, advCoinWin());
    advEnd('win'); return true;
  }
  if (B.me.m.h <= 0){
    B.me.chg = null; B.me.inv = '';
    await advAnim('me', 'ko', 500);
    await advSay(`${advName(B.me.m)}累倒了！`);
    if (!a.p.some(m => m.h > 0)){
      await advSay('大家都累倒了……');
      await advSay('一起回小窩後門休息。東西都還在，什麼都沒有少。');
      advEnd('lose'); return true;
    }
    const n = await advSwitchPick(true);
    B.me = advSide(n); B.part.add(n.u);
    await advEnter('me', B.me.m);
    await advSay(`去吧，${advName(B.me.m)}！`);
    if (typeof fedAdv === 'function') await fedAdv(B.me);
    return true;
  }
  return false;
}
// 戰後：經驗、幣併成一句（12/8 以前是一隻一句、幣再一句）；升級一隻一句，數值寫在第二行
async function advExp(foe, coin){
  const B = advBt, a = advData(), base = Math.floor(ADV_SP[foe.s].ex * foe.l / 5 * (B.boss ? 1.5 : 1));
  const got = a.p.filter(m => m.h > 0 && m.l < 50), side = got.filter(m => !B.part.has(m.u)), on = got.filter(m => B.part.has(m.u));
  const half = Math.floor(base / 2);
  const t = [on.length ? `${andJoin(on.map(advName))}拿到 ${base} 點經驗` : '', side.length && half ? `${andJoin(side.map(advName))}在旁邊拿到 ${half} 點` : ''].filter(Boolean).join('，');
  if (t || coin) await advSay((t ? t + '。' : '') + (coin ? (t ? '\n' : '') + coin : ''), 1700);
  for (const m of got){
    const g = B.part.has(m.u) ? base : Math.floor(base / 2); if (!g) continue;
    m.x += g;
    while (m.l < 50 && m.x >= advLvExp(m.l + 1)){
      const s0 = advStats(m); m.l++; const s1 = advStats(m);
      m.h = Math.min(s1.hp, m.h + s1.hp - s0.hp);
      if (m === B.me.m) advPaint(false);
      advLvPop(m === B.me.m);
      await advSay(`${advName(m)}升到 ${m.l} 級了！\n` + ['hp', 'atk', 'def', 'spa', 'spd', 'spe'].map(k => `${ADV_STAT[k]} +${s1[k] - s0[k]}`).join('　'), 2000);
      for (const [lv, id] of ADV_SP[m.s].ls) if (lv === m.l && !m.m.includes(id)) await advLearn(m, id);
      if (m.lx){ const id = m.lx; delete m.lx; if (!m.m.includes(id)) await advLearn(m, id); }
    }
    if (m === B.me.m) advPaint(false);
  }
  save();
}
async function advLearn(m, id){
  const v = ADV_MOVES[id];
  if (m.m.length < 4){ m.m.push(id); m.p.push(v.pp); await advSay(`${advName(m)}學會了「${v.n}」！`); return; }
  const k = await advPick(`<h3>${advName(m)}想學「${v.n}」</h3>${advMoveLine(id)}<p class="adv-note">已經會 4 招了。要忘掉哪一招？</p>
    <div class="adv-list">${m.m.map((x, i) => `<button type="button" class="adv-fg" data-pick="${i}">${advMoveLine(x, m.p[i])}</button>`).join('')}</div>
    <button type="button" class="btn" data-pick="no">不學「${v.n}」</button>`, true);
  if (k == null || k === 'no'){ await advSay(`${advName(m)}沒有學「${v.n}」。`); return; }
  const old = ADV_MOVES[m.m[+k]].n; m.m[+k] = id; m.p[+k] = v.pp;
  await advSay(`${advName(m)}忘了「${old}」，學會了「${v.n}」！`);
}
// 給幣，回傳要說的那一句（沒有就是空字串），由 advExp 跟經驗併成一句
function advCoinWin(){
  const a = advData();
  if (a.d !== todayStr()){ a.d = todayStr(); a.w = 0; }
  if ((a.w || 0) >= ADV_WIN_COIN_TOP) return '';
  a.w = (a.w || 0) + 1; S.coins += ADV_WIN_COINS; advCoins(); save();
  return `拿到 ${ADV_WIN_COINS} 枚幣。${a.w >= ADV_WIN_COIN_TOP ? '今天的幣拿完了，比賽和經驗照舊。' : ''}`;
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
  if (B.boss){ await advSay('枕頭山怪搖搖頭：「先比完再說。」'); return false; }
  a.bag[id]--; save();
  await advSay(`送出了${it.n}！`);
  const fx = advQ('.adv-field'); fx.insertAdjacentHTML('beforeend', `<span class="adv-throw">${advItemSvg[id]}</span>`);
  await advWait(600);
  const M = advMax(f), stb = f.st === 'slp' ? 2 : f.st ? 1.5 : 1;
  const A = (3 * M - 2 * f.h) * ADV_SP[f.s].rate * it.bonus / (3 * M) * stb;
  const p = Math.min(1, Math.pow(Math.min(255, A) / 255, .75));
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
  if (k === 'lose'){ advHealAll(); a.pos = ADV_START.slice(); }
  save();
  setTimeout(() => {
    advBt = null; const el = advQ('.adv-bt'); el.hidden = true; el.innerHTML = '';
    advDraw(); advCoins();
    if (k === 'win' && B.boss) advTip('枕頭山怪後面的路，下一區還在準備中。', 3200);
  }, 250);
}

/* ---------- 給 js/advdoor.js 和測試用 ---------- */
window.advOpen = advOpen;
