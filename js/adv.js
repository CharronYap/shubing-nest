/* ================= 出門冒險：畫面和對戰（2026-12-05，企劃 docs/出門冒險企劃_1205.md） =================
   點小屋地圖的「出門冒險」才載入（js/advdoor.js 先載 js/advdata.js 再載這個）。
   - 第一次進來：薯餅說明，三選一（皮蛋、火腿、史努比），5 級。
   - 地圖：小窩後面的小路（js/advdata.js 的 ADV_MAP）。方向鍵、按住方向鈕、點地圖都能走；走進草叢有機會遇到小怪。
     小窩後門：休息（全部回滿，不用錢）、小店（用小窩的幣買道具）、隊伍和花園、回小窩。最上面是枕頭山怪。
   - 第二張地圖（1203-124）：打贏枕頭山怪以後，小路最上面通到花園外面的森林（js/advdata.js 的 FOREST_MAP、ADV_AREAS）。
     森林的樹洞小屋跟小窩後門一樣；最下面的出口回小路；最上面是樹墩爺爺（20 級，打贏送 30 枚和家具「樹墩小桌」）。
     一張地圖只遇到一隻娃娃（使用者 12/20）：小路池塘的鴨比、森林樹上的薯餅。
   - 地圖畫法 12/20 改成水彩繪本（advDraw，使用者從四種樣張選的）。「看一隻」的能力值改成六角形（advRadar）。
   - 大改版（企劃 docs/出門冒險企劃_1219.md）：泥巴地後面接小鎮、館主、徽章、對手、冠軍（js/advworld.js），新小怪和長大（js/advmons.js），
     脾氣、天生資質、練習點數、特性、帶在身上的東西、天氣、新狀態、招式卡（js/advdata2.js）。這個檔是大家共用的：存檔、數值、地圖畫法、小視窗、對戰。
   - 對戰：一對一，回合制；速度快的先出手、招式有先後；同屬性招式 ×1.5、屬性相剋、偶爾打得特別準 ×1.5、85%～100% 隨機。
     狀態：睡著、濕答答（速度減半、偶爾滑倒）、黏黏（每回合扣八分之一）、分心（會自己絆倒）、嚇一跳。能力升降 ±6 階。
   - 交朋友：送點心，小怪越沒力氣、有狀態越容易收下。交到的朋友可以上場，隊伍最多 6 隻，多的去花園。
   - 輸了：大家回小窩後門休息，什麼都不會少。
   - 經驗：有上場的拿全部，在隊伍裡沒上場的拿一半。升級照等級的三次方。學招滿 4 招時選一招忘掉，也可以不學。
   - 幣：每天前 ADV_WIN_COIN_TOP 場打贏或交到朋友各 ADV_WIN_COINS 枚；第一次打贏枕頭山怪 ADV_BOSS_COINS 枚。
   存檔：S.album.adv = {v, p: 隊伍, box: 花園, bag: {道具: 個數}, dex: {小怪: 1 見過 / 2 交到朋友}, pos: [x, y], n: 下一個編號,
     boss: 打贏枕頭山怪的時間, d: 哪一天, w: 那天拿過幣的場數, t0: 第一次來的時間,
     platy/pm: 鴨比加入了／問過了, at: 在哪一張地圖（'path' 小路、'forest' 森林）, fv: 第一次進森林的時間, fb: 打贏樹墩爺爺的時間, sloth/sm: 薯餅加入了／問過了,
     大改版：badge {徽章: 時間}, tr {訓練家: 第一次打贏的時間}, pick {地上的東西: 時間}, ev {劇情: 時間}, last 最後休息的地方, spray 香包還剩幾步, hof 相簿}
   每一隻：{u 編號, s 種類, l 等級, x 經驗, h 體力, m [招式], p [剩幾次], st 狀態, sl 還要睡幾回合, t 哪天變朋友,
     大改版：nt 脾氣, iv [天生資質], ep [練習點數], ab 特性, it 帶著的東西, sh 閃亮亮} */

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
// 一隻的圖（閃亮亮的換顏色）
const advPicM = (m, cls = '') => advPic(m.s, cls + (m.sh ? ' adv-shiny' : ''));
/* 森林的小怪（1203-124）：松果球、橡實小帽、青苔糰子、樹枝竹節蟲、蜂蜜小蜂、螢火小燈、樹墩爺爺 */
Object.assign(ADV_ART, {
  // 松果球：整顆松果縮成一團滾來滾去，頭頂冒一根松針
  cone: () => advGround(28) + advPaper([
    {d: advEll(36, 88, 6, 3.4) + advEll(64, 88, 6, 3.4), c: '#8a5a3c'},
    {d: 'M50 6Q47 14 50 20M50 8Q56 10 58 16M50 9Q44 10 42 15', c: '#6aa860', w: 2.2},
    {d: advEll(50, 56, 27, 33), c: '#a8693f', sh: 1, hl: [38, 34, 6, 4, -25],
      clip: [
        ...[30, 42, 54, 66, 78].flatMap((y, r) => [-30, -15, 0, 15, 30].map(dx => ({d: `M${50 + dx + (r % 2) * 7.5 - 7} ${y}Q${50 + dx + (r % 2) * 7.5} ${y + 9} ${50 + dx + (r % 2) * 7.5 + 7} ${y}Z`, c: r % 2 ? '#7f4a2c' : '#8f5634'}))),
        {d: advEll(50, 60, 15, 13), c: '#f3dcb6'},
      ]},
  ]) + `${advEye(44, 58, 3.6, 4.4, '#8a5a2a')}${advEye(56, 58, 3.6, 4.4, '#8a5a2a')}${advBlush(39, 61, 65, 3.2)}${advLine('M47.6 66q2.4 2.4 4.8 0')}
    <g fill="#c9a074"><circle cx="16" cy="78" r="1.8"/><circle cx="86" cy="72" r="1.4"/></g>`,

  // 橡實小帽：帽子太大，一直蓋到眼睛，所以常常撞到樹
  acorn: () => advGround(26) + advPaper([
    {d: advEll(38, 89, 5.6, 3.2) + advEll(62, 89, 5.6, 3.2), c: '#b9814f'},
    {d: 'M24 50Q22 82 50 88Q78 82 76 50Z', c: '#e9b878', sh: 1, hl: [33, 60, 3.6, 9, 10],
      clip: [{d: advEll(50, 86, 20, 8), c: '#d49a5c'}]},
    {d: 'M50 6Q55 4 56 10Q53 12 50 12Z', c: '#6b4630', sh: 1},
    {d: 'M14 52Q12 22 50 14Q88 22 86 52Q68 58 50 56Q32 58 14 52Z', c: '#8a5a3c', sh: 1, t: 'rotate(-6 50 40)',
      clip: [{d: 'M0 46Q30 58 50 54Q70 58 100 44V70H0Z', c: '#6b4630'}]},
    {d: Array.from({length: 5}, (_, i) => `M${24 + i * 12} 28l5 8l-5 8`).join(''), c: '#a8714a', w: 1.6, t: 'rotate(-6 50 40)'},
  ]) + `${advEye(42, 64, 3.8, 4.4, '#8a5a2a')}${advEye(58, 64, 3.8, 4.4, '#8a5a2a')}${advBlush(35, 65, 72, 3.4)}
    <ellipse cx="50" cy="74" rx="2.6" ry="2" fill="${ADV_INK}"/>`,

  // 青苔糰子：石頭上長了太久的一團青苔，頭頂開一朵小白花，走得很慢
  moss: () => advGround(32) + advPaper([
    {d: advBlob(50, 64, 30, 14, 2.6), c: '#7cbf6a', sh: 1, hl: [36, 50, 8, 4, -20],
      clip: [{d: advEll(50, 92, 34, 14), c: '#5f9f58'}, {d: advEll(28, 62, 4, 2.6) + advEll(70, 58, 3.4, 2.2) + advEll(60, 78, 3, 2), c: '#a3d68c'}]},
    {d: advEll(40, 89, 7, 3.4) + advEll(62, 89, 7, 3.4), c: '#5f9f58'},
    {d: 'M52 36Q52 28 53 22', c: '#5f9f58', w: 1.8},
    ...[0, 72, 144, 216, 288].map(t => ({d: advEll(53 + Math.cos(t * Math.PI / 180) * 4, 20 + Math.sin(t * Math.PI / 180) * 4, 3, 3), c: '#fffdf8', sh: 1})),
    {d: advEll(53, 20, 2.2, 2.2), c: '#f2b33d'},
    advLeaf(36, 38, -30, '#9bd36f', .5),
  ]) + `${advLine('M38 64q4 3 8 0M54 64q4 3 8 0', ADV_INK, 2.2)}${advBlush(34, 66, 71, 3.8)}${advLine('M47 74q3 2 6 0')}
    <g fill="#a3d68c"><circle cx="12" cy="70" r="1.6"/><circle cx="90" cy="64" r="1.3"/></g>`,

  // 樹枝竹節蟲：一根會走路的小樹枝，裝成樹枝的時候誰都找不到
  twig: () => advGround(30) + advPaper([
    {d: 'M30 60L18 86M36 62L30 88M60 62L68 88M66 60L80 86', c: '#7a5236', w: 2.6, sh: 1},
    {d: 'M22 60Q50 50 80 40', c: '#9a6a44', w: 9, sh: 1},
    {d: 'M44 54L40 40M62 47L70 34', c: '#9a6a44', w: 3.4},
    advLeaf(40, 41, -20, '#7cc46a', .55), advLeaf(70, 35, 25, '#9bd36f', .5),
    {d: advEll(84, 38, 9, 8), c: '#a8784f', sh: 1, hl: [81, 34, 2.6, 1.6]},
    {d: 'M88 30Q92 20 98 18M84 30Q84 20 80 14', c: '#7a5236', w: 1.6},
    {d: 'M30 58l2 -3M50 52l2 -3M68 46l2 -3', c: '#7a5236', w: 1.4},
  ]) + `${advEye(82, 37, 2.4, 3, '#5f7f3a')}${advEye(89, 36, 2.4, 3, '#5f7f3a')}${advBlush(79, 92, 43, 2.4)}`,

  // 蜂蜜小蜂：抱著一根蜂蜜棒，飛到哪裡都滴一點，所以走過的地方都甜甜的
  bee: () => advGround(22) + advPaper([
    {d: advEll(34, 30, 12, 9, -30) + advEll(64, 28, 12, 9, 30), c: '#eef6ff', sh: 1},
    {d: advEll(50, 58, 25, 22), c: '#ffd25e', sh: 1, hl: [38, 44, 7, 4, -25],
      clip: [{d: 'M20 62H80V70H20Z M20 76H80V84H20Z', c: '#7a4a2a'}]},
    {d: 'M40 38Q36 26 30 24M60 38Q64 26 70 24', c: '#7a4a2a', w: 2},
    {d: advEll(29, 23, 3, 3) + advEll(71, 23, 3, 3), c: '#7a4a2a'},
    {d: 'M82 50L74 74', c: '#c98a3a', w: 2.6},
    {d: advBlob(83, 46, 6, 8, 1.4), c: '#f2b33d', sh: 1, clip: [{d: 'M74 44H92V46H74Z M74 49H92V51H74Z', c: '#c98a3a'}]},
    {d: 'M84 54q1.6 4 0 6q-1.6 -2 0 -6Z', c: '#f2b33d'},
  ]) + `${advEye(42, 52, 3.8, 4.6, '#c9832a')}${advEye(57, 52, 3.8, 4.6, '#c9832a')}${advBlush(36, 63, 59, 3.4)}${advLine('M47 60q2.6 2.6 5.2 0')}`,

  // 螢火小燈：屁股是一盞小燈，晚上在森林裡幫迷路的人照路。很少見
  firefly: () => { const g = 'ag' + (advUid++); return `<defs><radialGradient id="${g}"><stop offset="0" stop-color="#fff3a8" stop-opacity=".95"/><stop offset="1" stop-color="#fff3a8" stop-opacity="0"/></radialGradient></defs>
    <circle cx="52" cy="70" r="34" fill="url(#${g})"/>` + advGround(20) + advPaper([
    {d: advEll(36, 36, 13, 8, -35) + advEll(66, 34, 13, 8, 35), c: '#e9f0ff', sh: 1},
    {d: advEll(52, 70, 15, 15), c: '#fff3a8', sh: 1, clip: [{d: advEll(52, 70, 9, 9), c: '#fffbe0'}]},
    {d: advEll(50, 48, 17, 15), c: '#5b5a8f', sh: 1, hl: [43, 40, 4.4, 2.6, -20]},
    {d: 'M44 36Q40 24 34 20M58 36Q62 24 68 20', c: '#5b5a8f', w: 1.8},
    {d: advEll(33, 19, 2.6, 2.6) + advEll(69, 19, 2.6, 2.6), c: '#fff3a8'},
  ]) + `${advEye(44, 48, 3.6, 4.4, '#9d8fe0')}${advEye(57, 48, 3.6, 4.4, '#9d8fe0')}${advBlush(39, 62, 55, 3)}${advLine('M48.4 55q2 2 4 0', '#fffdf8')}
    <g fill="#fff3a8"><circle cx="16" cy="40" r="1.6"/><circle cx="86" cy="60" r="1.4"/><circle cx="20" cy="76" r="1.1"/><circle cx="84" cy="22" r="1.2"/></g>`; },

  // 樹墩爺爺：森林最裡面的老樹墩，年輪是牠的皺紋，鬍子是青苔，頭上冒一棵小樹苗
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
  ]) + `${advLine('M30 58q6 -3 12 0M58 58q6 -3 12 0', '#5b3a26', 2.6)}${advLine('M33 64q4 2.6 8 0M59 64q4 2.6 8 0', ADV_INK, 2.4)}
    ${advBlush(28, 72, 72, 4.2)}<ellipse cx="50" cy="69" rx="4" ry="3" fill="#7a5236"/>
    ${advLine('M4 18h6l-6 7h6M2 6h4l-4 4.6h4', '#8a5a3c', 2)}`,
});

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
  for (const k of ADV_ITEM_BASE) if (!(a.bag[k] >= 0)) a.bag[k] = 0;   // 新道具沒有就不寫，存檔才不會變長
  if (!a.dex || typeof a.dex !== 'object') a.dex = {};
  for (const k of ['badge', 'tr', 'pick', 'ev']) if (!a[k] || typeof a[k] !== 'object' || Array.isArray(a[k])) a[k] = {};
  // 在哪一張地圖（1203-124）：at 'path' 小路／'forest' 森林；森林要打贏枕頭山怪才開
  // 1203-130 泥巴地（js/advmud.js）要打贏樹墩爺爺才開
  // 大改版的新地圖（js/advworld.js）自己寫什麼時候開（open）
  if (!ADV_AREAS[a.at] || (a.at === 'forest' && !a.boss) || (a.at === 'mud' && !a.fb) || (ADV_AREAS[a.at].open && !ADV_AREAS[a.at].open(a))) a.at = 'path';
  if (!Array.isArray(a.pos) || !advWalkT(a.pos[0], a.pos[1])) a.pos = advArea().start.slice();
  a.n = a.n || 1; a.boss = a.boss || 0;
  for (const m of a.p) advFix(m);
  for (const m of a.box) advFix(m);
  // 1203-112 學招等級調過：已經過了那一級、還沒會的，下次升級補問一次（m.lx）
  if (!a.m112){ a.m112 = 1; for (const m of [...a.p, ...a.box]){ const x = ADV_LEARN_112[m.s]; if (x && m.l >= x[1] && m.l <= x[2] && !m.m.includes(x[0])) m.lx = x[0]; } }
  if (a.d !== todayStr()){ a.d = todayStr(); a.w = 0; }
  // 樹墩小桌補送（12/20 除錯）：打贏樹墩爺爺時如果家具還沒載到（開著上線前的舊分頁），只記了 fb 沒拿到桌子，之後也打不到第二次。
  // ft = 桌子給過了，給過就不再補（之後送人、收掉都不會再冒出來）
  if (typeof FURN_OWN !== 'undefined' && FURN_OWN.stumptable) a.ft = 1;
  else if (a.fb && !a.ft && typeof VISIT !== 'undefined' && !VISIT && typeof FURN !== 'undefined' && FURN.stumptable){
    a.ft = 1; FURN_OWN.stumptable = 1;
    if (typeof newFurnAdd === 'function') try { newFurnAdd('stumptable'); } catch (e) {}
    if (typeof renderTray === 'function') try { renderTray(); } catch (e) {}
  }
  return a;
}
const advLvExp = l => l * l * l;
// 每一隻補上脾氣、天生資質、練習點數、特性（大改版以前的存檔第一次打開時補；資質隨機，只會變強一點點）
function advFix(m){
  const sp = ADV_SP[m.s];
  if (!(m.nt >= 0 && m.nt < 25)) m.nt = Math.floor(Math.random() * 25);
  if (!Array.isArray(m.iv) || m.iv.length !== 6) m.iv = ADV_SK.map(() => Math.floor(Math.random() * 32));
  if (!Array.isArray(m.ep) || m.ep.length !== 6) m.ep = [0, 0, 0, 0, 0, 0];
  if (!ADV_ABIL[m.ab]){ const ab = sp.ab || ['cure']; m.ab = ab[Math.floor(Math.random() * ab.length)]; }
  if (m.it && !ADV_ITEMS[m.it]) delete m.it;
  return m;
}
// 數值：(2×底子＋資質＋練習÷4)×等級÷100＋5，脾氣再 ×1.1 或 ×0.9；體力 …＋等級＋10
// 資質、練習都是 0、脾氣沒有變化的時候，跟初版的 floor(底子×等級÷50)＋5 一模一樣
function advStats(m){
  const b = ADV_SP[m.s].b, L = m.l, iv = m.iv || [], ep = m.ep || [], [up, dn] = advNt(m.nt | 0);
  const f = i => Math.floor((2 * b[i] + (iv[i] | 0) + Math.floor((ep[i] | 0) / 4)) * L / 100);
  const r = {hp: f(0) + L + 10};
  for (let i = 1; i < 6; i++){
    let v = f(i) + 5;
    if (up !== dn) v = i === up ? Math.floor(v * 1.1) : i === dn ? Math.floor(v * .9) : v;
    r[ADV_SK[i]] = v;
  }
  return r;
}
const advMax = m => advStats(m).hp;
// o（訓練家的隊伍用）：{nt 脾氣, iv 資質, ab 特性, it 帶著的東西, sh 閃亮亮, m 招式}
function advNew(s, l, o = {}){
  const a = advData(), sp = ADV_SP[s];
  const ms = o.m || sp.ls.filter(x => x[0] <= l).map(x => x[1]);
  const m = {u: a.n++, s, l, x: advLvExp(l), h: 0, m: [...new Set(ms)].slice(-4), p: [], st: '', sl: 0};
  // 大隻的（枕頭山怪那些）資質固定中間、脾氣普通：每個人遇到的一樣強，也跟大改版以前調好的差不多
  if (sp.boss){ m.nt = 0; m.iv = [12, 12, 12, 12, 12, 12]; }
  for (const k of ['nt', 'iv', 'ab', 'it']) if (o[k] != null) m[k] = Array.isArray(o[k]) ? o[k].slice() : o[k];
  // 閃亮亮：1/512，顏色不一樣（娃娃、大隻的沒有）
  if (o.sh != null ? o.sh : !sp.doll && !sp.boss && Math.random() < 1 / 512) m.sh = 1;
  advFix(m);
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
const ADV_SNOW_HI = {dog: '汪！會動的雪球！', piggy: '滾滾雪球，冬天才有。這個我早就知道了。', snoopy: '冬天的小路，有新的訪客。', platy: '雪球……泡進池塘裡會不會化掉？', sloth: '雪球滾得好慢……跟我一樣。'};
const advRain = () => { try { return typeof ydC === 'function' && !!ydC().wet; } catch (e) { return false; } };
const advR = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
// 現在在哪一張地圖（js/advdata.js 的 ADV_AREAS）。直接讀存檔，advData 自己也會用到
const advArea = () => { const a = S.album && S.album.adv; return ADV_AREAS[a && a.at] || ADV_AREAS.path; };
const advTile = (x, y) => (advArea().map[y] || '')[x] || 'T';
const advWalkT = (x, y) => '.gfLkmJu,'.includes(advTile(x, y));   // J 踏腳石、u 泥巴坑（泥巴地，1203-130）、, 館裡和山洞的地板
// 站在那裡的小怪、地上的東西也會擋路（js/advworld.js 包一層）
function advBlock(){ return false; }
const advWalk = (x, y) => advWalkT(x, y) && !advBlock(x, y);
const advAt = (x, y, p) => x === p[0] && y === p[1];
const advNear = (x, y, p) => Math.abs(x - p[0]) + Math.abs(y - p[1]) === 1;
// 碰了會做事的格子：點地圖會走到旁邊再碰一下，advfx 也不會出撞到的聲音（新地圖的門、小怪在 js/advworld.js 包一層）
function advSpecial(x, y){
  const a = S.album.adv, A = advArea(), c = advTile(x, y);
  return 'HSBOEQ'.includes(c) || (c === 'w' && A.k === 'path' && !a.platy) || (A.k === 'forest' && !a.sloth && advAt(x, y, FOREST_SLOTH));
}
// 香包（背包裡用）：帶頭那隻比這一段草叢最強的還高級，就不會遇到
const advSprayOk = row => { const a = advData(), z = a.spray > 0 && advArea().zones.find(z => row >= z.rows[0] && row <= z.rows[1]), lead = z && a.p.find(m => m.h > 0); return !!lead && lead.l > z.lv[1]; };
const advSprayStep = a => { if (a.spray > 0 && !--a.spray){ delete a.spray; advTip('香包的味道散掉了。'); } };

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
/* 12/20 改成水彩繪本（使用者從四種樣張選了 C，樣張在 樣張/冒險森林_1220/map_styles.js）：
   顏色暈開、邊緣比較深，上面一層鉛筆線，紙上有一點顆粒。
   不會動的部分畫成一張圖（<img>）：水彩的 SVG 濾鏡只算一次，走路的時候不用重畫。
   會變的（池塘裡的鴨比、樹上的薯餅、大隻的、牌子上的字、晚上的螢火蟲）疊在上面一層 SVG。
   一格是 10，整張 110 × 160；小路和森林共用這一套，顏色照地圖和白天晚上換（AW_PAL、awNight）。 */
const advHash = (x, y) => (((x + 3) * 73856093) ^ ((y + 7) * 19349663)) >>> 0;
const awH = (x, y) => { let h = Math.imul(x + 31, 374761393) ^ Math.imul(y + 17, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return (h ^ (h >>> 16)) >>> 0; };
const awF = v => +v.toFixed(2);
const AW_PAL = {
  path: {bg: '#f8f1e3', pb: '#e4d6bb', wash: ['#e6dcc0', '#dfe8c8', '#e9dcc4', '#dce9d0', '#efe0c8'], g: ['#98c97b', '#7fb06c'],
    t: [['#8fc27f', '#5f9a5e'], ['#a6d08b', '#74a866'], ['#7fb878', '#4f8a55']], trunk: '#9b7254', bark: '#a47a58',
    w: ['#5e9fc0', '#7dbcdb', '#ffffff'], rock: ['#cfc9c0', '#aaa39a'], fl: ['#f49aae', '#f7d06e', '#b7a2ec', '#ffffff'], fc: '#f2b84b',
    wall: '#fbf5ea', roof: ['#ec8f74', '#cf6c53'], wood: ['#d2aa7c', '#9b7254'], leaf: ['#f0a35e', '#f6cc66', '#dc7f55'], cap: '#ea6a5e', ink: '#6b5444', snow: '#fbfdff'},
  forest: {bg: '#f1e8d4', pb: '#dccbaa', wash: ['#d9dfbf', '#cfe0c0', '#e3d6b8', '#cde0c6', '#e6d8bc'], g: ['#86bb72', '#66a060'],
    t: [['#77b06e', '#467f52'], ['#8cbf7c', '#558c5a'], ['#68a466', '#3a7149']], trunk: '#8e6648', bark: '#9c6f4c',
    w: ['#4f92b4', '#74b3d2', '#ffffff'], rock: ['#c9c3b8', '#a49c90'], fl: ['#f49aae', '#f7d06e', '#ffffff', '#b7a2ec'], fc: '#f2b84b',
    wall: '#fbf5ea', roof: ['#ec8f74', '#cf6c53'], wood: ['#c99f70', '#8e6648'], leaf: ['#ee9a52', '#f4c45a', '#d6743f'], cap: '#e45c52', ink: '#5f4a3a', snow: '#fbfdff'},
};
// 晚上：每個顏色往藍紫的夜色混一半；水上的亮光、雪改成淡藍，蘑菇變成會發光的紫色
const awMix = (a, b, t) => { const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), A = p(a), B = p(b);
  return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
function awNight(P){
  const f = v => typeof v === 'string' ? (v[0] === '#' ? awMix(v, '#29305a', .5) : v) : v.map(f);
  const N = {}; for (const k in P) N[k] = f(P[k]);
  N.w[2] = '#cfe0ff'; N.snow = '#d6e0f0'; N.cap = '#b7a6ff'; N.ink = '#2a2440'; N.night = 1;
  return N;
}
const awT = (M, x, y) => (M[y] || '')[x] || 'T';
// 四個角各自圓不圓的方塊（r：左上、右上、右下、左下）
function advRR(X, Y, w, h, [a, b, c, d]){
  return `M${awF(X + a)} ${awF(Y)}H${awF(X + w - b)}${b ? `A${b} ${b} 0 0 1 ${awF(X + w)} ${awF(Y + b)}` : ''}V${awF(Y + h - c)}${c ? `A${c} ${c} 0 0 1 ${awF(X + w - c)} ${awF(Y + h)}` : ''}H${awF(X + d)}${d ? `A${d} ${d} 0 0 1 ${awF(X)} ${awF(Y + h - d)}` : ''}V${awF(Y + a)}${a ? `A${a} ${a} 0 0 1 ${awF(X + a)} ${awF(Y)}` : ''}Z`;
}
// 草叢一格：跟旁邊的草叢連成一片，外面的角才圓
function awPatch(M, x, y, R = 3.2){
  const n = (dx, dy) => awT(M, x + dx, y + dy) === 'g', X = x * 10, Y = y * 10;
  const r = [!n(-1, 0) && !n(0, -1) ? R : 0, !n(1, 0) && !n(0, -1) ? R : 0, !n(1, 0) && !n(0, 1) ? R : 0, !n(-1, 0) && !n(0, 1) ? R : 0];
  const e = [n(-1, 0) ? .5 : 0, n(0, -1) ? .5 : 0, n(1, 0) ? .5 : 0, n(0, 1) ? .5 : 0];
  return advRR(X + .4 - e[0], Y + .4 - e[1], 9.2 + e[0] + e[2], 9.2 + e[1] + e[3], r);
}
// 草叢外圍的鉛筆線（往內縮 k）
function awEdge(M, k){
  let d = '';
  M.forEach((row, y) => [...row].forEach((c, x) => {
    if (c !== 'g') return; const X = x * 10, Y = y * 10, n = (dx, dy) => awT(M, x + dx, y + dy) === 'g';
    const a = n(-1, 0) ? 0 : 3.4, b = n(1, 0) ? 0 : 3.4, t = n(0, -1) ? 0 : 3.4, u = n(0, 1) ? 0 : 3.4;
    if (!n(0, -1)) d += `M${X + a} ${Y + k}H${X + 10 - b}`;
    if (!n(0, 1)) d += `M${X + a} ${Y + 10 - k}H${X + 10 - b}`;
    if (!n(-1, 0)) d += `M${X + k} ${Y + t}V${Y + 10 - u}`;
    if (!n(1, 0)) d += `M${X + 10 - k} ${Y + t}V${Y + 10 - u}`;
  }));
  return d;
}
// 地圖上有哪些東西：草叢、樹（由上往下排，下面的蓋在前面）、水（連起來的算一片，橋下也是水）、其他小東西
function awGeo(M){
  const g = [], trees = [], water = [], deco = [], seen = new Set();
  const isW = (x, y) => x >= 0 && y >= 0 && x < 11 && y < M.length && 'wL'.includes(awT(M, x, y));
  M.forEach((row, y) => [...row].forEach((c, x) => {
    const h = awH(x, y);
    if (c === 'g') g.push([x, y, h]);
    else if (c === 'T') trees.push({x: x * 10 + 5 + ((h >> 3) % 3 - 1) * .5, y: y * 10 + 5 + ((h >> 5) % 3 - 1) * .4, r: 5.3 + (h % 5) * .22, h});
    else if (!'.wB'.includes(c)) deco.push({c, X: x * 10, Y: y * 10, h});
    if (isW(x, y) && !seen.has(x + ',' + y)){
      let x0 = x, x1 = x, y0 = y, y1 = y; const q = [[x, y]]; seen.add(x + ',' + y);
      while (q.length){ const [px, py] = q.pop(); x0 = Math.min(x0, px); x1 = Math.max(x1, px); y0 = Math.min(y0, py); y1 = Math.max(y1, py);
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]){ const k = (px + dx) + ',' + (py + dy); if (isW(px + dx, py + dy) && !seen.has(k)){ seen.add(k); q.push([px + dx, py + dy]); } } }
      water.push({X: x0 * 10 + .4, Y: y0 * 10 + .4, W: (x1 - x0 + 1) * 10 - .8, H: (y1 - y0 + 1) * 10 - .8});
    }
  }));
  trees.sort((p, q) => p.y - q.y);
  return {g, trees, water, deco};
}
// 花、石頭、牌子、小窩後門、木頭橋、落葉、蘑菇、樹洞小屋、出口
function awDeco(d, P){
  const {c, X, Y, h} = d;
  if (c === 'f') return [[X + 3, Y + 3.6], [X + 6.8, Y + 6.6]].map(([x, y], i) => {
    const col = P.fl[(h >>> (i * 3)) % P.fl.length];   // >>>：h 很大時 >> 會變負數，拿不到顏色，花會變黑
    return `<ellipse cx="${awF(x - 1)}" cy="${awF(y + 1.3)}" rx="1.1" ry=".5" fill="${P.g[1]}" transform="rotate(-25 ${awF(x - 1)} ${awF(y + 1.3)})"/>` +
      [0, 72, 144, 216, 288].map(t => `<circle cx="${awF(x + Math.cos((t - 90) * Math.PI / 180) * .95)}" cy="${awF(y + Math.sin((t - 90) * Math.PI / 180) * .95)}" r=".8" fill="${col}"/>`).join('') + `<circle cx="${x}" cy="${y}" r=".55" fill="${P.fc}"/>`;
  }).join('');
  if (c === 'r') return `<path d="M${X + 1.6} ${Y + 8.6}q-.5 -4.4 3.4 -5.2q4.6 -.4 3.9 5.2z" fill="${P.rock[0]}"/><path d="M${X + 5} ${Y + 3.42}q4 .1 3.9 5.18h-3.9z" fill="${P.rock[1]}"/>`;
  if (c === 'S') return `<rect x="${X + 4.4}" y="${Y + 5}" width="1.2" height="4.4" fill="${P.wood[1]}"/><rect x="${X + 1.4}" y="${Y + 1.6}" width="7.2" height="4.4" rx=".8" fill="${P.wood[0]}"/><path class="aw-x" d="M${X + 2.8} ${Y + 3.2}h4.4M${X + 2.8} ${Y + 4.5}h3" stroke="${P.wood[1]}" stroke-width=".55" stroke-linecap="round"/>`;
  if (c === 'H') return `<g transform="translate(${X} ${Y})"><rect x=".7" y="1" width="8.6" height="8.9" rx=".6" fill="${P.wall}"/><path d="M-.7 2.6L5 -2.6V2.6Z" fill="${P.roof[0]}"/><path d="M5 -2.6L10.7 2.6H5Z" fill="${P.roof[1]}"/>
    <rect x="3.2" y="4.6" width="3.6" height="5.3" rx="1.6" fill="${P.wood[1]}"/><circle class="aw-x" cx="6" cy="7.4" r=".35" fill="${P.fc}"/><rect x="1.5" y="3.8" width="1.3" height="1.6" rx=".3" fill="${P.w[2]}"/><rect x="7.2" y="3.8" width="1.3" height="1.6" rx=".3" fill="${P.w[2]}"/></g>`;
  if (c === 'L') return `<rect x="${X - .4}" y="${Y + 1.8}" width="10.8" height="6.4" rx=".6" fill="${P.wood[0]}"/>${[1.9, 3.8, 5.7, 7.6, 9.5].map(v => `<path class="aw-x" d="M${awF(X - .4 + v)} ${Y + 1.8}v6.4" stroke="${P.wood[1]}" stroke-width=".35"/>`).join('')}<rect x="${X - .4}" y="${Y + 1.1}" width="10.8" height="1.1" rx=".4" fill="${P.wood[1]}"/><rect x="${X - .4}" y="${Y + 7.8}" width="10.8" height="1.1" rx=".4" fill="${P.wood[1]}"/>`;
  if (c === 'k') return [0, 1, 2, 3, 4, 5].map(i => { const lx = X + 2 + (h >> (i * 3)) % 6, ly = Y + 2.4 + (h >> (i * 3 + 1)) % 6, a = (h >> (i * 2)) % 180;
    return `<ellipse cx="${lx}" cy="${ly}" rx="1.5" ry=".8" fill="${P.leaf[i % 3]}" transform="rotate(${a} ${lx} ${ly})"/>`; }).join('');
  if (c === 'm') return [[X + 3, Y + 6.6, 1], [X + 6.9, Y + 4.6, .8]].map(([x, y, s]) =>
    `<rect x="${awF(x - .55 * s)}" y="${awF(y - .3)}" width="${awF(1.1 * s)}" height="${awF(2.2 * s)}" rx=".4" fill="${P.night ? '#c9c4e0' : '#f6efe0'}"/><path d="M${awF(x - 2 * s)} ${y}q${awF(2 * s)} ${awF(-3 * s)} ${awF(4 * s)} 0z" fill="${P.cap}"/><circle class="aw-x" cx="${awF(x - .7 * s)}" cy="${awF(y - 1 * s)}" r="${awF(.4 * s)}" fill="#fff"/><circle class="aw-x" cx="${awF(x + .8 * s)}" cy="${awF(y - .7 * s)}" r="${awF(.3 * s)}" fill="#fff"/>`).join('');
  if (c === 'O') return `<circle cx="${X + 5.4}" cy="${Y - .4}" r="6" fill="${P.t[0][1]}"/><circle cx="${X + 4.4}" cy="${Y - 1.2}" r="5" fill="${P.t[0][0]}"/><rect x="${X + 1}" y="${Y + 1.4}" width="8" height="8.4" rx="2.2" fill="${P.bark}"/>
    <path d="M${X + 3.4} ${Y + 9.8}v-3a1.6 1.6 0 0 1 3.2 0v3z" fill="${P.ink}" opacity=".75"/><circle cx="${X + 7}" cy="${Y + 4}" r=".9" fill="#ffd98a"/>`;
  if (c === 'E') return `<path d="M${X + 3} ${Y + 2.4}l2 2l2 -2M${X + 3} ${Y + 5.4}l2 2l2 -2" fill="none" stroke="${P.ink}" stroke-width=".7" stroke-linecap="round" stroke-linejoin="round" opacity=".45"/>`;
  return '';
}
// 不會動的那一張：底色、水彩暈染、水、草叢、小東西、樹、紙的顆粒
function awSvg(M, P, xm){
  const G = awGeo(M), gd = G.g.map(([x, y]) => awPatch(M, x, y)).join('');
  const ink = (d, w = .3) => `<path d="${d}" fill="none" stroke="${P.ink}" stroke-width="${w}" stroke-linecap="round" opacity="${P.night ? .4 : .55}" filter="url(#aw-pen)"/>`;
  const tufts = G.g.map(([x, y, h]) => { let o = '';
    for (let k = 0; k < 2; k++){ const tx = x * 10 + 1.6 + ((h >> (k * 4)) % 5) * .9 + k * 3.4, ty = y * 10 + 4.4 + ((h >> (k * 4 + 2)) % 4) * 1.2 + k * 1.4;
      o += `M${awF(tx)} ${awF(ty)}l.9 -3.4l.9 3.4ZM${awF(tx + 1.3)} ${awF(ty)}l1.1 -4.4l1.1 4.4ZM${awF(tx + 2.9)} ${awF(ty)}l.8 -2.9l.8 2.9Z`; }
    return o; }).join('');
  const pebbles = M.map((row, y) => [...row].map((c, x) => { const h = awH(x, y);
    return c === '.' && h % 6 === 0 ? `<ellipse cx="${x * 10 + 2 + (h >> 4) % 6}" cy="${y * 10 + 3 + (h >> 7) % 5}" rx=".8" ry=".5" fill="${P.pb}"/>` : ''; }).join('')).join('');
  const wash = [[20, 30, 22], [80, 60, 26], [40, 110, 28], [90, 140, 20], [15, 150, 18]].map(([x, y, r], i) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${P.wash[i]}" opacity=".7"/>`).join('');
  const water = G.water.map(w => `<rect x="${w.X}" y="${w.Y}" width="${w.W}" height="${w.H}" rx="3.6" fill="${P.w[1]}" filter="url(#aw-wc)"/>
    <path d="M${w.X + 2.4} ${awF(w.Y + w.H * .38)}q1.7 -1.1 3.4 0M${w.X + w.W - 8} ${awF(w.Y + w.H * .7)}q1.7 -1.1 3.4 0t3.4 0" fill="none" stroke="${P.w[2]}" stroke-width=".8" stroke-linecap="round" opacity=".85"/>${ink(advRR(w.X, w.Y, w.W, w.H, [3.6, 3.6, 3.6, 3.6]), .28)}`).join('');
  const tree = t => { const x = t.x, y = t.y - .6, [L, D] = P.t[t.h % 3], r = t.r, k = (t.h >> 2) % 3 * .3;
    const cap = xm ? `<path d="M${awF(x - r * .92)} ${awF(y - r * .3)}A${awF(r)} ${awF(r)} 0 0 1 ${awF(x + r * .92)} ${awF(y - r * .3)}Q${awF(x + r * .5)} ${awF(y - r * .05 + k)} ${awF(x + r * .2)} ${awF(y - r * .28)}Q${awF(x - r * .1)} ${awF(y + r * .02)} ${awF(x - r * .42)} ${awF(y - r * .24 - k)}Q${awF(x - r * .7)} ${awF(y - r * .1)} ${awF(x - r * .92)} ${awF(y - r * .3)}Z" fill="${P.snow}"/>` : '';
    return `<g filter="url(#aw-wc)"><rect x="${awF(x - .7)}" y="${awF(y + 2.4)}" width="1.4" height="3.6" fill="${P.trunk}"/><circle cx="${awF(x)}" cy="${awF(y)}" r="${awF(r)}" fill="${D}"/><circle cx="${awF(x - r * .25)}" cy="${awF(y - r * .25)}" r="${awF(r * .66)}" fill="${L}"/>${cap}</g>
      ${ink(`M${awF(x - r * .95)} ${awF(y + r * .1)}A${awF(r)} ${awF(r)} 0 0 1 ${awF(x + r * .7)} ${awF(y - r * .7)}`)}`; };
  const snow = xm ? G.g.map(([x, y, h]) => `<ellipse cx="${awF(x * 10 + 2.4 + (h >> 3) % 5)}" cy="${awF(y * 10 + 2 + (h >> 6) % 3)}" rx="1.9" ry=".9" fill="${P.snow}"/>` +
    (h % 3 ? `<ellipse cx="${awF(x * 10 + 5.4 + (h >> 9) % 3)}" cy="${awF(y * 10 + 7.4 + (h >> 11) % 2)}" rx="1.3" ry=".7" fill="${P.snow}"/>` : '')).join('') : '';
  // 晚上蘑菇會發光
  const glow = P.night ? G.deco.filter(d => d.c === 'm').map(d => `<circle cx="${d.X + 5}" cy="${d.Y + 5}" r="5" fill="#b7a6ff" opacity=".35"/>`).join('') : '';
  const deco = G.deco.map(d => awDeco(d, P)).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 110 160" width="110" height="160" preserveAspectRatio="none"><defs>
    <filter id="aw-wc" x="-15%" y="-15%" width="130%" height="130%">
      <feTurbulence type="fractalNoise" baseFrequency=".2" numOctaves="3" seed="3" result="t"/><feDisplacementMap in="SourceGraphic" in2="t" scale="2" xChannelSelector="R" yChannelSelector="G" result="d"/>
      <feGaussianBlur in="d" stdDeviation=".25" result="b"/><feMorphology in="b" operator="erode" radius=".5" result="e"/><feComposite in="b" in2="e" operator="out" result="edge"/>
      <feColorMatrix in="edge" values=".7 0 0 0 0  0 .7 0 0 0  0 0 .72 0 0  0 0 0 .85 0" result="ed"/><feComponentTransfer in="b" result="bf"><feFuncA type="linear" slope=".8"/></feComponentTransfer>
      <feMerge><feMergeNode in="bf"/><feMergeNode in="ed"/></feMerge></filter>
    <filter id="aw-pen" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".3" numOctaves="2" seed="8"/><feDisplacementMap in="SourceGraphic" scale="1.2"/></filter>
    <filter id="aw-blur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="5"/></filter>
    <filter id="aw-glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2"/></filter>
    <filter id="aw-grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="3" seed="12"/><feColorMatrix values="0 0 0 0 .45  0 0 0 0 .38  0 0 0 0 .28  .5 0 0 0 -.18"/></filter>
    <style>.aw-ink *{fill:none;stroke:${P.ink};stroke-width:.26;opacity:${P.night ? .45 : .6}}.aw-ink .aw-x{display:none}</style></defs>
    <rect width="110" height="160" fill="${P.bg}"/><g filter="url(#aw-blur)">${wash}</g>${pebbles}${water}
    <path d="${gd}" fill="${P.g[0]}" filter="url(#aw-wc)"/>${ink(awEdge(M, .6), .28)}<path d="${tufts}" fill="${P.g[1]}" opacity=".8"/>${snow}
    <g filter="url(#aw-glow)">${glow}</g><g filter="url(#aw-wc)">${deco}</g><g class="aw-ink" filter="url(#aw-pen)">${deco}</g>${G.trees.map(tree).join('')}
    <rect width="110" height="160" filter="url(#aw-grain)" opacity="${P.night ? .35 : .55}"/></svg>`;
}
// 上面那一層：會變的東西
function awTop(a, A){
  const M = A.map, bx = M[0].indexOf('B');
  let o = '';
  // 大隻的：還沒打贏是牠本人；小路打贏以後是往森林的牌子；森林打贏以後寫「還沒開」
  const won = A.k === 'forest' ? a.fb : a.boss;
  const sign = (t, arrow) => `<g transform="translate(${bx * 10} 0)"><rect x="4.4" y="7" width="1.2" height="3" fill="#8e6648"/><rect x="1" y="3.4" width="${t.length > 3 ? 8.4 : 7.6}" height="4.4" rx=".8" fill="#d2aa7c"/><text class="am-tx" x="${t.length > 3 ? 5.2 : 4.8}" y="6.6" font-size="2.6" text-anchor="middle">${arrow || ''}${t}</text></g>`;
  if (!won) o += `<g transform="translate(${bx * 10 - 4} -3) scale(.18)">${ADV_ART[A.boss]()}</g>`;
  else o += A.k === 'path' ? sign('森林', '↑') : sign('還沒開');
  // 森林的出口
  const ex = (M[M.length - 1] || '').indexOf('E');
  if (ex >= 0) o += `<text class="am-tx" x="${ex * 10 + 5}" y="158.6" font-size="2.6" text-anchor="middle">回小路</text>`;
  // 小路：鴨比還沒加入，在池塘裡探出頭
  if (A.k === 'path' && !a.platy && typeof SPR !== 'undefined' && SPR.platy){
    const w = awGeo(M).water[0];
    if (w){ const cx = w.X + w.W / 2, cy = w.Y + w.H / 2 + 1, cid = 'advpc' + (++advUid);
      o += `<clipPath id="${cid}"><rect x="${cx - 9}" y="${cy - 13}" width="18" height="14.6"/></clipPath>
        <image href="${SPR.platy}" x="${cx - 7.5}" y="${cy - 11.5}" width="15" height="15" preserveAspectRatio="xMidYMax meet" clip-path="url(#${cid})"/>
        <ellipse class="am-wv" cx="${cx}" cy="${cy + 1.6}" rx="7" ry="1.4"/>
        <g class="am-bb"><circle cx="${cx + 6.4}" cy="${cy - 6}" r=".9"/><circle cx="${cx + 7.6}" cy="${cy - 8.6}" r=".6"/><circle cx="${cx + 6.8}" cy="${cy - 10.6}" r=".4"/></g>`; }
  }
  // 森林：薯餅還沒加入，掛在樹上
  if (A.k === 'forest' && !a.sloth && typeof SPR !== 'undefined' && SPR.sloth){
    const [x, y] = FOREST_SLOTH;
    o += `<g transform="translate(${x * 10 + 5} ${y * 10 + 6})"><ellipse cy="5" rx="3.4" ry="1" fill="#000" opacity=".15"/><image href="${SPR.sloth}" x="-5.5" y="-6" width="11" height="11"/>
      <g class="am-hi" transform="translate(4 -6)"><circle r="2.3" fill="#fff"/><text y="1.1" font-size="3.4" font-weight="900" text-anchor="middle" fill="#d9735a">!</text></g></g>`;
  }
  // 森林的晚上：螢火蟲一閃一閃
  if (A.k === 'forest' && advDark()) o += [[16, 52], [92, 44], [30, 98], [84, 104], [60, 74], [22, 134], [88, 128]].map(([x, y], i) =>
    `<circle class="am-ff" cx="${x}" cy="${y}" r=".7" style="animation-delay:${(i * .7).toFixed(1)}s"/>`).join('');
  return o;
}
let awKey = '', awSrc = '';
function advDraw(){
  const a = advData(), A = advArea(), bg = advQ('.adv-bg'), e = document.getElementById('adv');
  const night = advDark(), xm = advXm(), key = [A.k, night, xm].join();
  if (e){ e.classList.toggle('forest', A.k === 'forest'); const t = e.querySelector('.adv-ttl span'); if (t) t.textContent = A.n; }
  if (key !== awKey){ const P0 = AW_PAL[A.k] || AW_PAL.path; awKey = key; awSrc = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(awSvg(A.map, night ? awNight(P0) : P0, xm)); }
  bg.innerHTML = `<img class="am-img" src="${awSrc}" alt="" draggable="false"><svg viewBox="0 0 110 160" preserveAspectRatio="none" aria-hidden="true">${awTop(a, A)}</svg>`;
  advMe(true);
}
// 換地圖：小路最上面（打贏枕頭山怪以後）走進森林，森林最下面的出口回小路
function advGoArea(k){
  const a = advData();
  advPath = null; clearInterval(advHold); advHold = null;
  a.at = k; a.pos = k === 'forest' ? FOREST_START.slice() : [ADV_MAP[0].indexOf('B'), 1];
  const first = k === 'forest' && !a.fv; if (first) a.fv = Date.now();
  save(); advDraw();
  advTip(k === 'forest' ? (first ? '走進了花園外面的森林。過了木頭橋小怪比較強，左下的樹洞小屋可以休息。' : '走進了花園外面的森林。') : '回到小窩後面的小路。', first ? 3600 : 1800);
}
function advMe(instant){
  const a = advData(), me = advQ('.adv-me'), lead = a.p.find(m => m.h > 0) || a.p[0];
  if (!me) return;
  if (instant) me.style.transition = 'none';
  me.style.left = (a.pos[0] / 11 * 100) + '%'; me.style.top = (a.pos[1] / 16 * 100) + '%';
  const mp = advQ('.adv-map'); mp.style.setProperty('--mx', ((a.pos[0] + .5) / 11 * 100).toFixed(1) + '%'); mp.style.setProperty('--my', ((a.pos[1] + .5) / 16 * 100).toFixed(1) + '%');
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
function advStep(dx, dy){
  const a = advData();
  if (advBusy || advBt || !a.p.length || !advQ('.adv-sheet').hidden) return false;
  const now = Date.now(); if (now - advStepT < 150) return false; advStepT = now;
  if (dx) advFace = dx;
  const nx = a.pos[0] + dx, ny = a.pos[1] + dy, c = advTile(nx, ny);
  const A = advArea(), stop = () => { advPath = null; clearInterval(advHold); advHold = null; };
  if (c === 'H' || c === 'O' || c === 'Q'){ stop(); advRest(); return false; }   // Q 河邊的小船屋（泥巴地）
  if (c === 'S'){ stop(); advTip(A.sign, 3200); return false; }
  if (c === 'E'){ stop(); advGoArea('path'); return false; }
  if (c === 'B'){ stop(); if (A.k === 'path' && a.boss) advGoArea('forest'); else advBossAsk(); return false; }
  if (c === 'w' && A.k === 'path' && !a.platy){ stop(); advPlaty(); return false; }
  if (A.k === 'forest' && !a.sloth && advAt(nx, ny, FOREST_SLOTH)){ stop(); advSloth(); return false; }
  if (!advWalk(nx, ny)){ advMe(); const me = advQ('.adv-me'); me.classList.remove('bump'); me.offsetWidth; me.classList.add('bump'); return false; }
  a.pos = [nx, ny]; advSprayStep(a); advMe(); save();
  // 第一次走到池塘邊：鴨比冒出來（1203-112）
  if (A.k === 'path' && !a.platy && !a.pm && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([ex, ey]) => advTile(nx + ex, ny + ey) === 'w')){
    advPath = null; clearInterval(advHold); advHold = null; advBusy = true; setTimeout(() => { advBusy = false; advPlaty(); }, 200); return true;
  }
  // 第一次走到薯餅那棵樹旁邊：薯餅打招呼（1203-124）
  if (A.k === 'forest' && !a.sloth && !a.sm && advNear(nx, ny, FOREST_SLOTH)){
    advPath = null; clearInterval(advHold); advHold = null; advBusy = true; setTimeout(() => { advBusy = false; advSloth(); }, 200); return true;
  }
  if (c === 'g' && Math.random() < 1 / 9 && !advSprayOk(ny)){ advPath = null; clearInterval(advHold); advHold = null; advBusy = true; setTimeout(() => { advBusy = false; advWild(ny); }, 200); }
  return true;
}
function advMapTap(ev){
  const a = advData(); if (advBusy || advBt || !a.p.length) return;
  const r = advQ('.adv-map').getBoundingClientRect();
  const tx = Math.floor((ev.clientX - r.left) / r.width * 11), ty = Math.floor((ev.clientY - r.top) / r.height * 16);
  const special = advSpecial(tx, ty);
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
  a.at = 'path'; a.pos = ADV_START.slice();
  save(); advDraw();
  await advPick(`<h3>${advName(m)}跟你一起出發</h3><div class="adv-big">${advPic(s)}</div>
    <p class="adv-say">薯餅塞了 5 個小餅乾、3 杯熱可可、1 顆薄荷糖在背包裡。<br>走進草叢就會遇到小怪。累了就回小窩後門休息。</p>
    <button type="button" class="btn" data-pick="ok">出發</button>`, true);
}

/* ---------- 小窩後門：休息、小店、花園 ---------- */
async function advRest(){
  advHealAll(); save();
  const A = advArea();
  const k = await advPick(`<h3>${A.rest}</h3><p class="adv-say">${A.restSay}，體力和招式次數都回滿了。</p>
    <div class="adv-btns"><button type="button" class="btn" data-pick="shop">小店</button><button type="button" class="btn" data-pick="box">隊伍和花園</button>
    <button type="button" class="btn" data-pick="home">回小窩</button><button type="button" class="btn y" data-pick="go">繼續冒險</button></div>`);
  if (k === 'shop') advShop();
  else if (k === 'box') advParty(true);
  else if (k === 'home') advClose();
}
const advItemIcon = id => advItemSvg[id] || ADV_ITEM_SVG2[id] || '';
// 小店賣到第幾級：拿到一個徽章，每一間小店都多賣一級（js/advworld.js 的徽章）
const advShopLv = () => Object.keys(advData().badge).length;
// back：按「回去」回到哪裡（小窩後門那一頁，或從背包來的就回背包）
function advShop(back = advRest){
  const a = advData(), lv = advShopLv(), list = ADV_ITEM_ORDER.filter(id => ADV_ITEMS[id].shop <= lv);
  const more = ADV_ITEM_ORDER.some(id => ADV_ITEMS[id].shop > lv);
  const html = () => `<h3>小店</h3><p class="adv-note">用小窩的幣買。你有 <span class="adv-ci">${COIN}</span><b>${S.coins}</b> 枚。</p>
    <div class="adv-list">${list.map(id => { const it = ADV_ITEMS[id], own = it.k === 'tm' && a.bag[id] > 0;
      return `<div class="adv-row"><span class="adv-ic">${advItemIcon(id)}</span><span class="adv-rn"><b>${it.n}</b> <small>${own ? '已經有了' : `有 ${a.bag[id] || 0} 個`}</small><br><small>${it.d}</small></span>
        <button type="button" class="btn sm" data-buy="${id}" ${S.coins < it.p || own ? 'disabled' : ''}>${it.p} 枚</button></div>`; }).join('')}</div>
    ${more ? '<p class="adv-note">拿到館的徽章以後，小店會賣更多東西。</p>' : ''}
    <button type="button" class="btn" data-back="1">回去</button>`;
  const s = advSheet(html());
  s.onclick = ev => {
    if (ev.target.closest('[data-back]')){ s.onclick = null; back(); return; }
    const b = ev.target.closest('[data-buy]'); if (!b || b.disabled) return;
    const it = ADV_ITEMS[b.dataset.buy]; if (S.coins < it.p) return;
    S.coins -= it.p; a.bag[b.dataset.buy] = (a.bag[b.dataset.buy] || 0) + 1; save(); advCoins();
    const card = s.querySelector('.adv-card'), y = card.scrollTop;
    card.innerHTML = '<button type="button" class="adv-x" aria-label="關掉">×</button>' + html(); card.scrollTop = y;
    s.querySelector('.adv-x').onclick = () => advSheetClose();
  };
}

/* ---------- 隊伍、花園、看一隻 ---------- */
function advParty(box){
  const a = advData();
  const held = m => m.it ? `<small class="adv-hold">${advItemIcon(m.it)}${ADV_ITEMS[m.it].n}</small>` : '';
  const paint = () => {
    const P = a.p.map((m, i) => advRow(m, `<span class="adv-rb">${held(m)}<button type="button" class="btn sm" data-see="${m.u}">看看</button>${i ? `<button type="button" class="btn sm" data-lead="${m.u}">排第一</button>` : ''}${box && a.p.length > 1 ? `<button type="button" class="btn sm" data-tobox="${m.u}">去花園</button>` : ''}</span>`)).join('');
    const B = a.box.map(m => advRow(m, `<span class="adv-rb">${held(m)}<button type="button" class="btn sm" data-see="${m.u}">看看</button>${box ? `<button type="button" class="btn sm" data-take="${m.u}" ${a.p.length >= 6 ? 'disabled' : ''}>帶上</button>` : ''}</span>`)).join('');
    return `<h3>隊伍 <small>${a.p.length} / 6</small></h3><div class="adv-list">${P}</div>
      <h3>花園 <small>${a.box.length} 隻</small></h3>${a.box.length ? `<div class="adv-list">${B}</div>` : '<p class="adv-note">交到朋友的小怪，隊伍滿了就會來花園玩。</p>'}
      ${box ? '' : '<p class="adv-note">要帶花園的朋友出門，回可以休息的地方換（小窩後門、樹洞小屋、河邊的小船屋、鎮上的休息站）。</p>'}`;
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
  const pw = !v.pw ? '' : v.fix ? '・固定傷害' : `・威力 ${v.pw}${v.hits ? ` × ${Array.isArray(v.hits) ? v.hits.join('～') : v.hits}` : ''}`;
  return `<div class="adv-mv">${advChip(v.t)}<b>${v.n}</b><small>${{p: '力氣招', s: '心思招', x: '變化招'}[v.c]}${pw}・命中 ${v.ac || '一定中'}・次數 ${pp != null ? pp + ' / ' : ''}${v.pp}</small><small class="adv-mvd">${v.d}</small></div>`; };
// 六角形能力值（1203-124，使用者給了一張六角形的截圖，說「比較好看易懂」）：上面體力，順時針力氣、耐打、速度、定力、心思。
// 形狀照底子畫（一眼看出擅長什麼），顏色跟第一個屬性；今天吃飽飽升高的那一項（js/food.js 的 fedOf）字變橘色加「↑」
// 大改版：裡面一圈虛線是練習點數（打倒小怪拿到的，每項最多 252）
const ADV_AX = [['hp', -90], ['atk', -30], ['def', 30], ['spe', 90], ['spd', 150], ['spa', 210]];
function advRadar(m){
  const st = advStats(m), sp = ADV_SP[m.s], bi = {hp: 0, atk: 1, def: 2, spa: 3, spd: 4, spe: 5};
  const fed = sp.doll && typeof fedOf === 'function' ? fedOf(m.s) : null;
  const cx = 150, cy = 118, R = 74, pt = (a, r) => [cx + Math.cos(a * Math.PI / 180) * r, cy + Math.sin(a * Math.PI / 180) * r];
  const poly = f => ADV_AX.map(([k, a]) => pt(a, f(k)).map(v => v.toFixed(1)).join(',')).join(' ');
  const col = ADV_TYPES[sp.t[0]].c, val = k => k === 'hp' ? `${Math.max(0, m.h)} / ${st.hp}` : st[k];
  const lab = ADV_AX.map(([k, a]) => { const [x, y] = pt(a, R + 30), up = fed && fed.stat === k;
    return `<text x="${x.toFixed(1)}" y="${(y - 4).toFixed(1)}" class="adv-rk${up ? ' up' : ''}">${ADV_STAT[k]}${up ? (fed.n > 1 ? '↑↑' : '↑') : ''}</text><text x="${x.toFixed(1)}" y="${(y + 13).toFixed(1)}" class="adv-rv">${val(k)}</text>`; }).join('');
  const ep = m.ep.some(v => v >= 4) ? `<polygon points="${poly(k => Math.min(1, m.ep[bi[k]] / 252) * R)}" class="adv-rep"/>` : '';
  return `<svg class="adv-radar" viewBox="0 0 300 240" role="img" aria-label="${ADV_AX.map(([k]) => ADV_STAT[k] + ' ' + val(k)).join('，')}">
    <polygon points="${poly(() => R)}" class="adv-rbg"/><polygon points="${poly(() => R * .66)}" class="adv-rin"/><polygon points="${poly(() => R * .33)}" class="adv-rin"/>
    ${ADV_AX.map(([, a]) => { const [x, y] = pt(a, R); return `<line x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" class="adv-rln"/>`; }).join('')}
    <polygon points="${poly(k => Math.max(.16, Math.min(1, sp.b[bi[k]] / 130)) * R)}" fill="${col}" fill-opacity=".72" stroke="${col}" stroke-width="2" stroke-linejoin="round"/>${ep}${lab}</svg>`;
}
// 怎麼長大（長大以後的樣子沒見過就不說名字）
const advEvoText = s => { const a = advData(); return (ADV_SP[s].evo || []).map(e => `${e.lv ? `${e.lv} 級` : `用${ADV_ITEMS[e.it].n}`}會長大${a.dex[e.to] ? `成${ADV_SP[e.to].n}` : ''}`).join('、'); };
function advSummary(m, back){
  const a = advData(), sp = ADV_SP[m.s], nx = sp.ls.find(x => x[0] > m.l), need = m.l < ADV_MAX_LV ? advLvExp(m.l + 1) - m.x : 0;
  const fed = sp.doll && typeof fedOf === 'function' ? fedOf(m.s) : null, ab = ADV_ABIL[m.ab], [up, dn] = advNt(m.nt), ep = m.ep.reduce((x, y) => x + y, 0);
  const rows = [
    sp.doll && typeof DOLL_TRAIT !== 'undefined' && DOLL_TRAIT[m.s] ? ['個性', DOLL_TRAIT[m.s].join('、')] : null,
    ['脾氣', `${ADV_NATURES[m.nt]}${up !== dn ? `（${ADV_STAT[ADV_SK[up]]}高一點、${ADV_STAT[ADV_SK[dn]]}低一點）` : ''}`],
    ['天生', ADV_BEST[ADV_SK[m.iv.indexOf(Math.max(...m.iv))]]],
    ['特性', `<b>${ab.n}</b>：${ab.d}`],
    ['帶著', `${m.it ? `<b>${ADV_ITEMS[m.it].n}</b>：${ADV_ITEMS[m.it].d}` : '沒有帶東西'}${advBt ? '' : ` <button type="button" class="btn sm adv-hb" data-hold="1">${m.it ? '換一個' : '帶東西'}</button>${m.it ? '<button type="button" class="btn sm adv-hb" data-off="1">拿下來</button>' : ''}`}`],
    fed && fed.stat ? ['吃飽飽', `${typeof fedName === 'function' ? fedName(fed.key) : ''}：${ADV_STAT[fed.stat]}${fed.n > 1 ? '升兩階' : '升一階'}（今天）`] : null,
    ep ? ['練習', `${ep} / 510 點（六角形裡的虛線）`] : null,
    ['經驗', m.l < ADV_MAX_LV ? `再 ${need} 點升到 ${m.l + 1} 級` : `已經 ${ADV_MAX_LV} 級了`],
    nx ? ['下一招', `${nx[0]} 級學「${ADV_MOVES[nx[1]].n}」`] : null,
    sp.evo ? ['長大', advEvoText(m.s)] : null,
  ].filter(Boolean);
  const s = advSheet(`<div class="adv-sum"><span class="adv-big">${advPicM(m)}</span><div><h3>${advName(m)} <small>${m.l} 級</small></h3>${sp.t.map(advChip).join('')} ${advStChip(m)}${m.sh ? ' <i class="adv-got">閃亮亮</i>' : ''}
      <p class="adv-note">${sp.d}</p></div></div>
    ${advRadar(m)}
    <table class="adv-tb">${rows.map(([x, y]) => `<tr><th>${x}</th><td>${y}</td></tr>`).join('')}</table>
    <div class="adv-mvs">${m.m.map((id, i) => advMoveLine(id, m.p[i])).join('')}</div>
    ${back ? '<button type="button" class="btn" data-back="1">回去</button>' : ''}`);
  s.onclick = async ev => {
    if (ev.target.closest('[data-back]')){ s.onclick = null; back(); return; }
    if (ev.target.closest('[data-off]')){ a.bag[m.it] = (a.bag[m.it] || 0) + 1; delete m.it; save(); advSummary(m, back); return; }
    if (ev.target.closest('[data-hold]')){
      const id = await advBagPick('hold', `${advName(m)}要帶什麼？`);
      if (id) advGiveHold(m, id);
      advSummary(m, back);
    }
  };
}
// 帶東西：原本帶著的放回背包
function advGiveHold(m, id){
  const a = advData(); if (!(a.bag[id] > 0)) return;
  if (m.it) a.bag[m.it] = (a.bag[m.it] || 0) + 1;
  a.bag[id]--; m.it = id; save();
}

/* ---------- 背包：照種類分 ---------- */
// mode：'map' 地圖上、'bt' 對戰中、'hold' 選一個帶在身上
function advBagPick(mode, title){
  const a = advData(), bt = ['ball', 'heal', 'cure', 'revive', 'pp'], lab = {hold: '給誰帶', tm: '教誰', ball: ''};
  const list = ADV_ITEM_KINDS.map(([name, ks]) => {
    const ids = ADV_ITEM_ORDER.filter(id => { const k = ADV_ITEMS[id].k; return ks.includes(k) && (mode !== 'hold' || k === 'hold') && (mode !== 'bt' || bt.includes(k)) && (a.bag[id] > 0 || (mode !== 'hold' && ADV_ITEM_BASE.includes(id))); });
    if (!ids.length) return '';
    return `<h4 class="adv-bagh">${name}</h4><div class="adv-list">${ids.map(id => { const it = ADV_ITEMS[id], n = a.bag[id] || 0;
      const t = mode === 'hold' ? '選這個' : mode === 'bt' ? '用' : it.k in lab ? lab[it.k] : '用';
      return `<div class="adv-row"><span class="adv-ic">${advItemIcon(id)}</span><span class="adv-rn"><b>${it.n}</b> <small>${it.k === 'tm' ? '' : `× ${n}`}</small><br><small>${it.d}</small></span>${t && (n > 0 || mode === 'bt') ? `<button type="button" class="btn sm" data-pick="${id}" ${n > 0 ? '' : 'disabled'}>${t}</button>` : ''}</div>`; }).join('')}</div>`;
  }).join('');
  const foot = mode === 'bt' ? '<p class="adv-note">比完以後，地圖上的「背包」可以去小店買。</p>' : mode === 'hold' ? '' : `<p class="adv-note">點心在比賽的時候送給小怪。</p>
    <button type="button" class="btn y adv-shopb" data-pick="shop">${ADV_UI.shop}去小店買</button>`;
  return advPick(`<h3>${title || '背包'}</h3>${list || '<p class="adv-note">還沒有可以帶的東西。館主會送，路上的小包包裡也有。</p>'}${foot}`);
}
const advOk = t => advPick(`<p class="adv-say">${t}</p><button type="button" class="btn" data-pick="ok">好</button>`);
async function advBag(){
  const a = advData(), k = await advBagPick('map');
  if (!k) return;
  // 12/8 使用者找不到哪裡買：背包直接開小店（以前只能走到小窩後門）；回去回到背包，休息還是要回後門
  if (k === 'shop'){ advShop(advBag); return; }
  const it = ADV_ITEMS[k];
  if (it.k === 'spray'){
    if (a.spray > 0) await advOk(`背包上還掛著一個香包，再走 ${a.spray} 步才會散掉。`);
    else { a.spray = it.steps; a.bag[k]--; save(); await advOk(`把香包掛在背包上了。${it.steps} 步之內，比帶頭那隻弱很多的小怪不會跑出來。`); }
    return advBag();
  }
  const m = await advChooseFor(k);
  if (!m) return advBag();
  if (it.k === 'hold'){ advGiveHold(m, k); await advOk(`${advName(m)}帶著${it.n}了。`); }
  else if (it.k === 'tm') await advLearn(m, it.mv);
  else if (it.k === 'evo'){ const to = advEvoTo(m, k); if (to && await advEvolve(m, to)){ a.bag[k]--; save(); } }
  else { const t = advUseItem(k, m); save(); await advOk(t); }
  save(); advBag();
}
const advTmOk = (it, m) => !m.m.includes(it.mv) && (it.any || ADV_SP[m.s].t.includes(ADV_MOVES[it.mv].t));
function advItemOk(id, m){
  const it = ADV_ITEMS[id];
  if (it.k === 'heal') return m.h > 0 && m.h < advMax(m);
  if (it.k === 'cure') return m.h > 0 && !!m.st;
  if (it.k === 'revive') return m.h <= 0;
  if (it.k === 'pp') return m.p.some((p, i) => p < ADV_MOVES[m.m[i]].pp);
  if (it.k === 'evo') return !!advEvoTo(m, id);
  if (it.k === 'tm') return advTmOk(it, m);
  return it.k === 'hold';
}
async function advChooseFor(id){
  const a = advData(), it = ADV_ITEMS[id], no = m => it.k === 'tm' ? (m.m.includes(it.mv) ? '已經會了' : '學不來') : it.k === 'evo' ? '沒有用' : '給牠';
  const k = await advPick(`<h3>${it.k === 'tm' ? `誰要學「${ADV_MOVES[it.mv].n}」？` : `${it.n}要給誰？`}</h3><div class="adv-list">${a.p.map(m => { const ok = advItemOk(id, m);
    return advRow(m, `<button type="button" class="btn sm" data-pick="${m.u}" ${ok ? '' : 'disabled'}>${ok ? (it.k === 'tm' ? '教牠' : '給牠') : no(m)}</button>`); }).join('')}</div>`);
  return k ? a.p.find(m => m.u == k) : null;
}
function advUseItem(id, m){
  const a = advData(), it = ADV_ITEMS[id], M = advMax(m);
  a.bag[id]--;
  if (it.k === 'heal'){ const n = Math.min(it.hp, M - m.h); m.h += n; return `${advName(m)}喝了${it.n}，回了 ${n} 體力。`; }
  if (it.k === 'cure'){ m.st = ''; m.sl = 0; return `${advName(m)}吃了薄荷糖，精神都回來了。`; }
  if (it.k === 'revive'){ m.h = Math.floor(M / 2); return `${advName(m)}靠著小枕頭休息，又站起來了。`; }
  if (it.k === 'pp'){ m.p = m.m.map(x => ADV_MOVES[x].pp); return `${advName(m)}吃了能量棒，招式次數都回滿了。`; }
  return '';
}

/* ---------- 圖鑑 ---------- */
// 草叢裡遇不到的：誰長大變成的
const advDexFrom = id => { if (Object.values(ADV_AREAS).some(A => A.zones.some(z => z.mons[id] || (z.night || {})[id] || (z.xmas || {})[id]))) return '';
  const a = advData(), from = Object.keys(ADV_SP).filter(k => (ADV_SP[k].evo || []).some(e => e.to === id)); return from.map(k => (a.dex[k] ? ADV_SP[k].n : '某一種小怪') + '長大以後').join('、'); };
// 圖鑑最下面多的東西：徽章、相簿（js/advworld.js 包一層）
function advDexMore(){ return ''; }
function advDex(){
  const a = advData();
  const seen = ADV_DEX.filter(s => a.dex[s]).length, got = ADV_DEX.filter(s => a.dex[s] === 2).length;
  const cell = s => { const k = a.dex[s] || 0, sp = ADV_SP[s];
    return `<button type="button" class="adv-dx ${k ? '' : 'un'}${sp.winter ? ' w' : ''}" data-dx="${s}" ${k ? '' : 'disabled'}><small>${String(sp.no).padStart(3, '0')}</small>${advSvg(s, k ? '' : 'sil')}<b>${k ? sp.n : sp.winter ? '冬天才會出現' : '？？？'}</b>${k === 2 ? '<i class="adv-got">朋友</i>' : ''}</button>`; };
  const chart = Object.keys(ADV_TYPES).map(t => `<div class="adv-chr">${advChip(t)}<span>打 ${Object.keys(ADV_CHART[t]).filter(d => ADV_CHART[t][d] === 2).map(d => `${advChip(d)}<small>${ADV_WHY[t + '>' + d]}</small>`).join('')}</span></div>`).join('');
  const s = advSheet(`<h3>小怪圖鑑 <small>見過 ${seen}・朋友 ${got} / ${ADV_DEX.length}</small></h3><div class="adv-dexg">${ADV_DEX.map(cell).join('')}</div>
    <h3>屬性相剋 <small>很有效 ×2</small></h3><div class="adv-chart">${chart}</div>${advDexMore()}`);
  s.onclick = ev => {
    const b = ev.target.closest('[data-dx]'); if (!b) return;
    const sp = ADV_SP[b.dataset.dx], k = a.dex[b.dataset.dx];
    const id = b.dataset.dx, has = z => z.mons[id] || (z.night || {})[id] || (z.xmas || {})[id];
    const where = sp.boss ? (Object.values(ADV_AREAS).find(A => A.boss === id) || ADV_AREAS.path).n + '最上面' : Object.values(ADV_AREAS).flatMap(A => A.zones.map((z, i) => has(z) ? A.zn[i] : '')).filter(Boolean).join('、') + advDexFrom(id) + (sp.rare ? '（只有晚上）' : sp.winter ? '（只有冬天，聖誕市集的時候）' : b.dataset.dx === 'drop' ? '（下雨天很多）' : '');
    const s2 = advSheet(`<div class="adv-sum"><span class="adv-big">${advSvg(b.dataset.dx)}</span><div><h3>${sp.n}</h3>${sp.t.map(advChip).join('')}${k === 2 ? ' <i class="adv-got">朋友</i>' : ''}<p class="adv-note">在哪裡：${where}</p>${sp.evo ? `<p class="adv-note">長大：${advEvoText(id)}</p>` : ''}</div></div>
      <p class="adv-say">${sp.d}</p><button type="button" class="btn" data-back="1">回圖鑑</button>`);
    s2.onclick = e2 => { if (e2.target.closest('[data-back]')){ s2.onclick = null; advDex(); } };
  };
}

/* ---------- 遇到小怪 ---------- */
function advWild(row){
  const z = advArea().zones.find(z => row >= z.rows[0] && row <= z.rows[1]); if (!z) return;
  const t = Object.assign({}, z.mons, advNight() ? z.night || {} : {}, advXm() ? z.xmas || {} : {});
  if (advRain() && t.drop) t.drop *= 3;
  let r = Math.random() * Object.values(t).reduce((x, y) => x + y, 0), s = Object.keys(t)[0];
  for (const [k, w] of Object.entries(t)){ if ((r -= w) < 0){ s = k; break; } }
  const lv = ADV_SP[s].rare ? z.lv[1] : advR(z.lv[0], z.lv[1]);
  advBattle(advNew(s, lv), {});
}
const ADV_BOSS_SAY = {
  pillow: '枕頭山怪打了一個大哈欠：「要比賽嗎？比贏的話……我就跟你們一起走。」',
  stump: '樹墩爺爺慢慢睜開眼睛：「好久沒有人走到這裡了……比一場吧。比贏的話，我這把老骨頭也跟你們走。」',
};
async function advBossAsk(){
  const a = advData(), A = advArea(), sp = ADV_SP[A.boss];
  if (A.k === 'forest' && a.fb){ advGoArea('mud'); return; }
  const k = await advPick(`<div class="adv-big">${advSvg(A.boss)}</div><p class="adv-say">${ADV_BOSS_SAY[A.boss]}</p>
    <p class="adv-note">${sp.n} ${A.blv} 級，${sp.t.map(t => ADV_TYPES[t].n).join('・')}。這一場不能逃跑，輸了也什麼都不會少。</p>
    <div class="adv-btns"><button type="button" class="btn" data-pick="no">再等一下</button><button type="button" class="btn y" data-pick="go">比賽</button></div>`);
  if (k === 'go') advBattle(advNew(A.boss, A.blv), {boss: 1});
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

/* ---------- 薯餅（1203-124）：一張地圖遇到一隻娃娃。森林的樹上倒掛著薯餅，碰一下或第一次走到旁邊就會說話，加入隊伍 ---------- */
// 等級：隊伍最高的減 2，最少 12、最多 18（森林下面的小怪 11～14 級）
const advSlothLv = () => { const a = advData(); return Math.max(12, Math.min(18, Math.max(0, ...[...a.p, ...a.box].map(m => m.l)) - 2)); };
async function advSloth(){
  const a = advData(); if (a.sloth || advBt) return;
  a.sm = 1; save();
  const lv = advSlothLv(), full = a.p.length >= 6;
  const k = await advPick(`<div class="adv-big">${advPic('sloth')}</div>
    <p class="adv-say">樹枝上倒掛著一團咖啡色的……是薯餅！<br>「我想說慢慢走，走著走著就到森林了。走了三天喔。」<br>「這裡的樹很好掛。可是我比較想跟你們一起走。」</p>
    <p class="adv-note">薯餅 ${lv} 級，${ADV_TYPES.soft.n}屬性。很能撐，定力最高。${full ? '隊伍已經 6 隻了，薯餅會先去花園。' : ''}</p>
    <div class="adv-btns"><button type="button" class="btn" data-pick="no">再等一下</button><button type="button" class="btn y" data-pick="go">一起走</button></div>`);
  if (k !== 'go'){ advTip('薯餅又掛回樹上了。想帶牠走，再到那棵樹旁邊碰一下。', 2600); return; }
  if (a.sloth) return;
  const m = advNew('sloth', lv);
  (full ? a.box : a.p).push(m); a.sloth = 1;
  save(); advDraw();
  await advPick(`<h3>薯餅加入了</h3><div class="adv-big">${advPic('sloth')}</div>
    <p class="adv-say">薯餅慢慢爬下樹，${full ? '先去花園等你。要帶牠出門，回小窩後門、樹洞小屋或河邊的小船屋換。' : '跟在隊伍最後面。'}</p>
    ${full ? '' : '<p class="adv-note">想讓薯餅先上場，打開「隊伍」按「排第一」。</p>'}
    <button type="button" class="btn" data-pick="ok">好</button>`, true);
}

/* ---------- 對戰 ----------
   大改版（企劃 docs/出門冒險企劃_1219.md）：特性、帶著的東西、燙燙／凍凍／超黏、天氣、新的招式效果、
   打得特別準分四級、訓練家（對方好幾隻、會換人、會喝鮮奶）、長大。資料在 js/advdata2.js。
   js/advfx.js、js/advmud.js 會把 advBattle、advDmg、advAnim、advPaint、advSay、advLvPop、advBossWin、advEnd 包一層：名字和參數不要改。 */
const advStg = () => ({atk: 0, def: 0, spa: 0, spd: 0, spe: 0, acc: 0, eva: 0});
// 一邊場上的樣子：cf 分心、fl 嚇一跳、chg 兩回合招、inv 鑽地／飛天、hit 這回合被打過、pr 守住、prc 連續守住、
// bd 被纏住、sd 被黏上、fe 聚氣、yw 打哈欠、tx 超黏第幾回合、utp 打完要換、hc 這一場回過幾次血（AI 用）
const advSide = m => ({m, stg: advStg(), cf: 0, fl: 0, chg: null, inv: '', hit: 0, pr: 0, prc: 0, bd: 0, sd: 0, fe: 0, yw: 0, tx: 0, utp: 0, hc: 0});
/* o：{boss 不能逃跑、不能送點心（枕頭山怪那種）,
       tr 訓練家：{id, n 名字, self 自己是哪一種（館主、對手會自己上場）, team [小怪], ai 1～3, heal 有幾瓶鮮奶, prize 幣,
                  hi 開場那句, lose 輸給你說的, win 贏你說的, done(贏了沒)}}
   part 這一隻對手打到現在誰上過場（分經驗）、seen 整場誰上過場（娃娃的小心願） */
function advBattle(foe, o){
  const a = advData();
  const tr = o.tr || null, first = !a.dex[foe.s];
  a.dex[foe.s] = Math.max(a.dex[foe.s] || 0, 1);
  save();
  const lead = a.p.findIndex(m => m.h > 0);
  advBt = {foe: advSide(foe), me: advSide(a.p[lead]), boss: !!o.boss, tr, runs: 0, part: new Set([a.p[lead].u]), seen: new Set([a.p[lead].u]), end: false, wx: null, turn: 0, evq: []};
  // 小窩那邊在下雨，外面的比賽一開始就是下雨天（一直下）。館裡、山洞裡不會；大隻的不算，照原本調好的難度
  if (advRain() && !o.boss && !advArea().inside) advBt.wx = {k: 'rain', n: 0};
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
      await advSay(`${tr.n}想要比賽！\n${advSendOut(tr, foe)}`);
    } else await advSay(o.boss ? (foe.s === 'stump' ? '樹墩爺爺的樹根動起來了！' : `${advName(foe)}站起來了！`) : foe.sh ? `野生的${advName(foe)}跳出來了……咦，牠閃閃發亮！` : ADV_SP[foe.s].rare ? `是很少見的${advName(foe)}！` : `野生的${advName(foe)}跳出來了！`);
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
  return `${balls}<b>${sp.n}</b>${m.sh ? '<i class="adv-shn">閃</i>' : ''} <small>${m.l} 級</small> ${sp.t.map(advChip).join('')} ${advStChip(m)}${advHpBar(m)}${me ? `<small class="adv-hpn">${Math.max(0, m.h)} / ${advMax(m)}</small><span class="adv-exp"><i style="width:${(exp * 100).toFixed(1)}%"></i></span>` : ''}`;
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
  B.wx = {k, n}; advWxPaint();
  await advSay((pre ? pre + '\n' : '') + ADV_WX[k].on);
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
    return v.fix && e ? '' : e === 0 ? '<em class="bad">沒有效果</em>' : e > 1 ? '<em class="good">很有效</em>' : e < 1 ? '<em class="bad">不太有效</em>' : ''; };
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
      if (B.me.bd){ advRun(() => advSay(`${advName(m)}被纏住了，換不下來！`)); return; }   // 不算一回合
      const u = await advSwitchPick(false); if (u) advRun(() => advTurn({k: 'switch', u}));
      return;
    }
    if (k === 'bag'){
      const id = await advBagPick('bt');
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
// 自己這邊換一隻上場
function advComeIn(m){ const B = advBt; B.me = advSide(m); B.part.add(m.u); B.seen.add(m.u); }
async function advTurn(act){
  const B = advBt;
  B.turn++;
  for (const s of [B.me, B.foe]){ s.hit = 0; s.pr = 0; s.fl = 0; s.utp = 0; }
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
    advComeIn(act.u);
    await advEnter('me', B.me.m);
    await advSay(`去吧，${advName(B.me.m)}！`);
    if (typeof fedAdv === 'function') await fedAdv(B.me);
    await advOnEnter(B.me);
  } else if (act.k === 'item'){
    const t = advUseItem(act.id, act.m); if (act.m === B.me.m) B.me.tx = 0; save(); advPaint(false);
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
    if (s.m.ab === 'speedup' && s.stg.spe < 6){ s.stg.spe++; await advSay(`${who}越跑越快，速度升高了！`); }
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
  const pick = i => { m.p[i]--; const v = ADV_MOVES[m.m[i]]; if (v.heal || v.rest) B.foe.hc++; return m.m[i]; };
  if (!B.boss && !B.tr) return pick(ok[Math.floor(Math.random() * ok.length)]);
  const tgt = B.me.m, mine = advTypes(m.s);
  // 大隻的（枕頭山怪那些）：照原本調好的選法
  const boss = v => v.st ? (tgt.st ? 0 : 70) : !v.pw ? Math.max(0, 50 - 25 * Math.max(B.foe.stg.def, B.foe.stg.spd))
    : v.pw * advEff(v.t, advTypes(tgt.s)) * (mine.includes(v.t) ? 1.5 : 1);
  // 訓練家：打得痛的分數高；對方已經有狀態、天氣已經是那個就不用；體力少才回血，一隻最多回兩次
  const train = v => {
    if (v.heal || v.rest) return m.h * 2 < advMax(m) && B.foe.hc < 2 ? 120 : 0;
    if (v.pt) return B.foe.prc ? 0 : 20;
    if (v.wx) return B.wx && B.wx.k === v.wx ? 0 : 45;
    if (v.st && !v.pw) return tgt.st || (ADV_ST_IMMUNE[v.st[0]] || []).some(t => advTypes(tgt.s).includes(t)) ? 0 : 65;
    if (v.yawn) return tgt.st || B.me.yw ? 0 : 55;
    if (v.sd) return B.me.sd || advTypes(tgt.s).includes('sweet') ? 0 : 50;
    if (v.fe) return B.foe.fe ? 0 : 25;
    if (v.haze) return Object.values(B.me.stg).some(n => n > 1) ? 60 : 0;
    if (v.cf && !v.pw) return B.me.cf ? 0 : 45;
    if (!v.pw) return Math.max(0, 45 - 25 * Math.max(0, ...Object.keys(v.ss || {}).map(k => B.foe.stg[k]), ...Object.keys(v.fs || {}).map(k => -B.me.stg[k])));
    const e = advEffOn(v, B.foe, B.me); if (!e) return 0;
    if (v.fix) return (v.fix === 'lv' ? m.l : v.fix) * 1.5;
    return v.pw * (Array.isArray(v.hits) ? 3 : v.hits || 1) * e * (mine.includes(v.t) ? 1.5 : 1) * (v.bd && !B.me.bd ? 2 : 1); };
  const w = ok.map(i => { const v = ADV_MOVES[m.m[i]]; return Math.pow((B.tr ? train(v) : boss(v)) + 1, 2); });
  let r = Math.random() * w.reduce((x, y) => x + y, 0);
  for (let j = 0; j < ok.length; j++){ if ((r -= w[j]) < 0) return pick(ok[j]); }
  return pick(ok[0]);
}
// 館主、對手自己上場的時候，只叫名字
const advSelf = (tr, m) => !!tr && tr.self === m.s;
const advWho = s => (s === advBt.foe ? (advBt.tr ? (advSelf(advBt.tr, s.m) ? '' : advBt.tr.n + '的') : advBt.boss ? '' : '野生的') : '') + advName(s.m);
const advSendOut = (tr, m) => advSelf(tr, m) ? `${advName(m)}自己上場了！` : `${tr.n}派出了${advName(m)}！`;
// 上場的時候發動的特性
async function advOnEnter(s){
  const B = advBt; if (!B || B.end || s.m.h <= 0) return;
  const o = s === B.me ? B.foe : B.me, ab = s.m.ab, who = advWho(s);
  if (ab === 'scary' && o.m.h > 0 && o.stg.atk > -6){ o.stg.atk--; await advSay(`${who}的「兇巴巴」！\n${advWho(o)}的力氣降低了！`); }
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
    advComeIn(n);
    await advEnter('me', B.me.m); await advSay(`去吧，${advName(B.me.m)}！`);
    await advOnEnter(B.me);
  } else if (B.tr && advBench(u).length){
    const left = advBench(u); await advFoeSwitch(left[Math.floor(Math.random() * left.length)], false);
  }
}
// 給狀態：屬性不會得的、特性擋住的、已經有狀態的都失敗（回傳 false）
const ADV_ST_ON = {slp: '睡著了！', wet: '變得濕答答！', stk: '被糖黏住了！', brn: '燙到了！', frz: '凍住了！', tox: '被黏得緊緊的！'};
async function advSetSt(t, st, loud, pre = ''){
  const m = t.m;
  if (m.h <= 0 || m.st || (st === 'slp' && m.ab === 'awake') || (ADV_ST_IMMUNE[st] || []).some(x => advTypes(m.s).includes(x))){
    if (loud) await advSay(st === 'slp' && m.ab === 'awake' ? `${advWho(t)}的「睡不著」！一點都不想睡。` : '沒有用。');
    return false;
  }
  m.st = st; t.tx = 0;
  if (st === 'slp') m.sl = advR(2, 4);
  if (st === 'slp' || st === 'frz') advStop(t);
  advPaint(false);
  await advSay(`${pre}${advWho(t)}${ADV_ST_ON[st]}`);
  await advBerry(t);
  return true;
}
async function advUse(u, t, x){
  const B = advBt, v = ADV_MOVES[x.id] || ADV_MOVES.flail, m = u.m, who = advWho(u), k = u === B.me ? 'me' : 'foe', tk = k === 'me' ? 'foe' : 'me';
  const luck = m.ab === 'luck' ? 2 : 1;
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
  if (onFoe && (t.inv || v.ac)){
    const p = t.inv ? 0 : v.ac / 100 * advMulA(Math.max(-6, Math.min(6, u.stg.acc - t.stg.eva)));
    if (Math.random() >= p){ await advSay(t.inv ? `${advWho(t)}不在那裡，沒打中！` : '沒打中！'); return; }
  }
  if (v.pw){
    const e0 = advEffOn(v, u, t), e = v.fix && e0 ? 1 : e0;   // 固定傷害不看相剋（打不到的還是打不到）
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
    if (e >= 4) await advSay('超級有效！！'); else if (e > 1) await advSay('很有效！'); else if (e < 1) await advSay('好像沒什麼用……');
    if (hits > 1) await advSay(`打了 ${n} 下！`);
    if (held) await advSay(`${advWho(t)}的「很硬」！撐住了！`);
    if (v.dr && total > 0 && m.h > 0){ const h = Math.min(advMax(m) - m.h, Math.max(1, Math.floor(total * v.dr))); if (h > 0){ m.h += h; advPaint(false); await advSay(`${who}吸回了一點體力。`); } }
    if (v.rc && total > 0 && m.h > 0){ m.h = Math.max(0, m.h - Math.max(1, Math.floor(total * v.rc))); await advAnim(k, 'hit', 300); advPaint(false); await advSay(`${who}也撞得好痛！`); }
    // 黏手、濕身體：被力氣招打到
    if (v.c === 'p' && m.h > 0 && !m.st && Math.random() < .3){
      if (t.m.ab === 'sticky') await advSetSt(u, 'stk', 0, `${advWho(t)}的「黏手」！\n`);
      else if (t.m.ab === 'wetbody') await advSetSt(u, 'wet', 0, `${advWho(t)}的「濕身體」！\n`);
    }
    if (t.m.h > 0) await advBerry(t);
    if (m.h > 0) await advBerry(u);
    if (t.m.h <= 0){ if (v.ss && (!v.ssc || Math.random() * 100 < v.ssc * luck)) await advStages(u, v.ss); return; }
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
    else if (m.ab === 'awake') await advSay(`${who}的「睡不著」！一點都不想睡。`);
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
// 贏了，可是自己這邊也全部累倒（撞得太用力那種）
async function advAllDown(){ if (!advData().p.some(m => m.h > 0)) await advSay(`打贏了……可是大家也都累倒了。\n一起回${advBackTo().n}休息。`, 2200); }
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
      B.part = new Set(B.me.m.h > 0 ? [B.me.m.u] : []);   // 下一隻對手重新算誰上過場
      if (!left.length){ await advTrWin(); await advAllDown(); advEnd('win'); return true; }
      if (B.me.m.h > 0) await advFoeSwitch(advFoeNext(), true);
      r = true;
    } else {
      if (B.boss){ await advExp(B.foe.m, `拿到 ${advArea().bc} 枚幣！`); await advBossWin(); }
      else { await advExp(B.foe.m, advCoinWin()); await advPickup(); }
      await advAllDown(); advEnd('win'); return true;
    }
  }
  if (B.me.m.h <= 0){
    advStop(B.me);
    await advAnim('me', 'ko', 500);
    await advSay(`${advName(B.me.m)}累倒了！`);
    if (!a.p.some(m => m.h > 0)){
      if (B.tr && B.tr.win) await advSay(`${B.tr.n}：「${B.tr.win}」`);
      await advSay('大家都累倒了……');
      await advSay(`一起回${advBackTo().n}休息。東西都還在，什麼都沒有少。`);
      advEnd('lose'); return true;
    }
    const n = await advSwitchPick(true);
    advComeIn(n);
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
  await advSay(`打贏${tr.n}了！${tr.lose ? `\n${tr.n}：「${tr.lose}」` : ''}`, 2200);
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
  const a = advData(), B = advBt, A = advArea(), id = B.foe.m.s;
  if (id === 'stump') a.fb = Date.now(); else a.boss = Date.now();
  a.dex[id] = 2;
  S.coins += A.bc; advCoins();
  const m = advNew(id, B.foe.m.l); m.t = todayStr();
  if (a.p.length < 6) a.p.push(m); else a.box.push(m);
  // 樹墩爺爺送冒險限定的家具「樹墩小桌」（js/advfurn.js；小店、扭蛋都沒有）
  let gift = false;
  if (id === 'stump' && typeof FURN !== 'undefined' && FURN.stumptable && typeof FURN_OWN !== 'undefined' && !FURN_OWN.stumptable){
    FURN_OWN.stumptable = 1; a.ft = 1; gift = true;
    if (typeof newFurnAdd === 'function') try { newFurnAdd('stumptable'); } catch (e) {}
    if (typeof renderTray === 'function') try { renderTray(); } catch (e) {}   // 回家打開收納架就看得到（12/20 除錯）
  }
  save();
  if (id === 'stump'){
    await advSay('樹墩爺爺伸了伸樹根：「好久沒有這麼有精神了……我也跟你們走。」');
    await advSay(`樹墩爺爺變成朋友了！${a.p.includes(m) ? '牠加入隊伍。' : '隊伍滿了，牠先去花園。'}`);
    if (gift) await advSay('樹墩爺爺從頭上拿下一塊木頭：「拿回去當桌子吧。」\n拿到家具「樹墩小桌」，在小窩的收納架裡。', 2600);
    return;
  }
  await advSay('枕頭山怪伸了一個懶腰：「好好玩……我跟你們走。」');
  await advSay(`枕頭山怪變成朋友了！${a.p.includes(m) ? '牠加入隊伍。' : '隊伍滿了，牠先去花園。'}`);
}
async function advTryFriend(id){
  const B = advBt, a = advData(), it = ADV_ITEMS[id], f = B.foe.m;
  if (B.boss || B.tr){ await advSay(`${advName(B.foe.m)}搖搖頭：「先比完再說。」`); return false; }
  a.bag[id]--; save();
  await advSay(`送出了${it.n}！`);
  const fx = advQ('.adv-field'); fx.insertAdjacentHTML('beforeend', `<span class="adv-throw">${advItemIcon(id)}</span>`);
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
// 輸了回哪裡：這張地圖的起點。鎮、館、山洞這些新地圖是最後休息的地方（js/advworld.js 包一層）
function advBackTo(){ const A = advArea(); return {at: A.k, pos: A.start.slice(), n: A.rest}; }
function advEnd(k){
  const B = advBt; if (!B) return;
  B.end = true;
  const a = advData();
  if (typeof hopeHit === 'function') hopeHit('adv', [...a.p, ...a.box].filter(m => m && B.seen.has(m.u)).map(m => m.s));   // 娃娃的小心願（js/hope.js）：上過場的，輸贏、跑走都算
  if (k === 'lose' || !a.p.some(m => m.h > 0)){ const t = advBackTo(); advHealAll(); a.at = t.at; a.pos = t.pos; }
  save();
  setTimeout(async () => {
    advBt = null; const el = advQ('.adv-bt'); el.hidden = true; el.innerHTML = '';
    advDraw(); advCoins();
    if (k === 'win' && B.boss) advTip(B.foe.m.s === 'stump' ? '樹墩爺爺後面的路通到溪邊的泥巴地了。往最上面走就會到。' : '枕頭山怪後面的路通到森林了。往最上面走就會到。', 3200);
    // 升級到了的，比完才長大
    for (const q of B.evq) if (advEvoTo(q.m) === q.to) await advEvolve(q.m, q.to);
    if (B.tr && B.tr.done) B.tr.done(k === 'win');
  }, 250);
}

/* ---------- 長大（進化） ----------
   ADV_SP[種類].evo：[{lv 等級, to 長成什麼}] 或 [{it 用什麼東西, to}]（js/advmons.js）
   帶著不長大石的不會長；長的時候可以按「先不要」，下次升級再問 */
function advEvoTo(m, item){
  const sp = ADV_SP[m.s]; if (!sp || !sp.evo || m.it === 'ever') return null;
  for (const e of sp.evo){
    if (item){ if (e.it === item) return e.to; continue; }
    if (e.lv && m.l >= e.lv) return e.to;
  }
  return null;
}
async function advEvolve(m, to){
  const a = advData();
  const k = await advPick(`<h3>咦？${advName(m)}的樣子……</h3><div class="adv-big adv-evo">${advPicM(m)}<span class="adv-evo2">${advPic(to, m.sh ? 'adv-shiny' : '')}</span></div>
    <p class="adv-say">${advName(m)}好像要長大了！</p>
    <div class="adv-btns"><button type="button" class="btn" data-pick="no">先不要</button><button type="button" class="btn y" data-pick="go">讓牠長大</button></div>`, true);
  if (k !== 'go') return false;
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
