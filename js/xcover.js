/* 聖誕版封面（1203-81）：12/11～1/1 跟市集一樣的日子（js/xmas.js 的 xmOn），過了自動回原本的封面。
   企劃：聖誕市集企劃_1209.md 第十一節最後一段；草圖 聖誕小遊戲_1210/聖誕封面草圖.png。
   加的：標題五間小屋屋頂積雪、標題上方一串彩色小燈（慢慢閃）、拱形窗一圈松枝和小燈、窗中間花圈加紅蝴蝶結、窗外慢慢飄小雪、
   沙發左邊一疊禮物、右邊小聖誕樹、開始鈕上一層積雪、地毯換紅色加白色虛線。
   不動的：娃娃、按鈕位置、標語、去蛋蛋島。減少動態（REDUCE）時燈不閃、雪不飄。
   座標都是封面 375×780 畫布上的（css/cover.css 的 .cv-cvs），樣式在 css/style.css 的 cvx- 開頭。 */
(() => {
  const cover = $('#cover');
  if (!cover || typeof xmOn !== 'function' || !xmOn()) return;
  const cvs = cover.querySelector('.cv-cvs'); if (!cvs) return;
  cover.classList.add('cv-xm');
  const f = v => +v.toFixed(1);
  const COL = ['#e2483d', '#f6c945', '#4fa35a', '#5aa0e0'];
  // 一塊軟軟的雪（屋頂用）：px, py 是屋頂尖端，s 是往下蓋多深（斜面 45°），seed 讓每一塊長得不一樣
  const xcvCap = (px, py, s, seed) => {
    const R = (a => () => (a = (a * 9301 + 49297) % 233280) / 233280)(seed), o = 2.5, L = [px - s - o, py + s + .5], Rr = [px + s + o, py + s + .5];
    let d = `M${f(L[0])} ${f(L[1])}Q${f(px - s * .55 - o)} ${f(py + s * .45 - o)} ${px - 5} ${py - 2}Q${px} ${f(py - 6.5)} ${px + 5} ${py - 2}Q${f(px + s * .55 + o)} ${f(py + s * .45 - o)} ${f(Rr[0])} ${f(Rr[1])}`;
    const n = 6, w = (Rr[0] - L[0]) / n, drips = [1, 4]; let x = Rr[0], y = Rr[1];
    for (let i = 0; i < n; i++){
      const nx = x - w, dep = drips.includes(i) ? 7.5 + R() * 3.5 : 2.5 + R() * 2.5, ny = py + s + .5 - (i === n - 1 ? 0 : R() * 1.5);
      d += drips.includes(i) ? `C${f(x - w * .15)} ${f(y + dep * .9)} ${f(nx + w * .35)} ${f(ny + dep * 1.25)} ${f(nx + w * .2)} ${f(ny + dep * .35)}Q${f(nx + w * .1)} ${f(ny + 1)} ${f(nx)} ${f(ny)}`
        : `Q${f(x - w / 2)} ${f(y + dep * 1.6)} ${f(nx)} ${f(ny)}`;
      x = nx; y = ny;
    }
    d += 'z';
    return `<path d="${d}" fill="#c9d6e6" transform="translate(0 1.5)"/><path d="${d}" fill="#fff"/>`
      + `<path d="M${f(px - s * .62)} ${f(py + s * .5)}Q${f(px - s * .3)} ${f(py + s * .12)} ${px - 3.5} ${py + .5}" fill="none" stroke="#e6eef7" stroke-width="2" stroke-linecap="round"/>`
      + `<circle cx="${f(px + s * .35)}" cy="${f(py + s * .55)}" r="1.1" fill="#e3ecf6"/>`;
  };
  const ins = (html, after) => { const t = document.createElement('template'); t.innerHTML = html.trim(); const el = t.content.firstChild; after.after(el); return el; };

  // 地毯：整塊紅色、白色虛線一圈（畫在原本那塊地毯裡面，原本的顏色拿掉）
  const rug = cvs.querySelector('.cv-rug');
  if (rug) rug.innerHTML = '<svg viewBox="0 0 300 140" aria-hidden="true"><ellipse cx="150" cy="70" rx="152" ry="64" fill="#c25a68"/>'
    + '<ellipse cx="150" cy="69" rx="135" ry="52" fill="none" stroke="#fff" stroke-width="2.5" stroke-dasharray="7 6" opacity=".8"/></svg>';

  // 窗戶：外面飄雪（裁成窗戶的形狀）、窗框一圈松枝和小燈、中間花圈
  const win = cvs.querySelector('.cv-win');
  if (win){
    const cx = 188, cy = 330, R = 120, bot = 446;   // 窗戶拱形的圓心、半徑；窗框底
    let flakes = '';
    const rnd = (a => () => (a = (a * 9301 + 49297) % 233280) / 233280)(11);
    for (let i = 0; i < 26; i++){
      const x = 76 + rnd() * 224, y = 212 + rnd() * 228, r = 1.2 + rnd() * 2.2;
      flakes += `<circle class="cvx-fl" cx="${f(x)}" cy="${f(y)}" r="${f(r)}" style="--t:${f(14 + rnd() * 8)}s;--d:${f(-rnd() * 16)}s;--x:${f(rnd() * 10 - 5)}px" fill="#fff" opacity="${(.7 + rnd() * .3).toFixed(2)}"/>`;
    }
    let pine = '', lit = '';
    const pts = [];
    for (let y = bot - 92; y > cy; y -= 12) pts.push([cx - R, y]);
    for (let a = 180; a <= 360; a += 9){ const t = a * Math.PI / 180; pts.push([cx + R * Math.cos(t), cy + R * Math.sin(t)]); }
    for (let y = cy + 12; y <= bot - 92; y += 12) pts.push([cx + R, y]);
    pts.forEach(([x, y], i) => { pine += `<circle cx="${f(x)}" cy="${f(y)}" r="8.5" fill="${i % 2 ? '#3f8a3a' : '#2f6e2c'}"/>`; });
    pts.forEach(([x, y], i) => { if (i % 2) lit += `<circle class="cvx-b${(i >> 1) % 2}" cx="${f(x + (i % 4 === 1 ? 2 : -2))}" cy="${f(y + 2)}" r="3.2" fill="${COL[(i >> 1) % 4]}"/>`; });
    const wr = `<g transform="translate(${cx} 262)"><circle r="21" fill="none" stroke="#2f6e2c" stroke-width="10"/><circle r="21" fill="none" stroke="#3f8a3a" stroke-width="5" stroke-dasharray="3 4"/>`
      + [0, 60, 120, 180, 240, 300].map(d => { const t = d * Math.PI / 180; return `<circle cx="${f(21 * Math.cos(t))}" cy="${f(21 * Math.sin(t))}" r="2.6" fill="#e2483d"/>`; }).join('')
      + `<path d="M-8 19q-6 11-2 17l7-7zM8 19q6 11 2 17l-7-7z" fill="#d23a44"/><path d="M0 19q-13-9-11 0 2 7 11 0zM0 19q13-9 11 0-2 7-11 0z" fill="#e2483d" stroke="#b02a34" stroke-width="1.2" stroke-linejoin="round"/><circle cy="19" r="3.4" fill="#b02a34"/></g>`;
    ins(`<svg class="cvx-win" viewBox="0 0 375 780" aria-hidden="true"><defs><clipPath id="cvxIn"><path d="M${cx - R + 9} ${cy}A${R - 9} ${R - 9} 0 0 1 ${cx + R - 9} ${cy}V${bot}H${cx - R + 9}z"/></clipPath></defs>`
      + `<g clip-path="url(#cvxIn)">${flakes}</g>${pine}${lit}${wr}</svg>`, rug || win);
  }

  // 沙發旁邊：左邊一疊禮物、右邊小聖誕樹（在娃娃旁邊，不擋娃娃）
  const gift = (x, y, w, h, c, rb) => `<g transform="translate(${x} ${y})"><rect width="${w}" height="${h}" rx="2.5" fill="${c}" stroke="rgba(0,0,0,.18)" stroke-width="1"/><rect x="${w / 2 - 2.5}" width="5" height="${h}" fill="${rb}"/>`
    + `<rect x="-1.5" y="-4" width="${w + 3}" height="7" rx="2" fill="${c}" stroke="rgba(0,0,0,.18)" stroke-width="1"/><rect x="${w / 2 - 2.5}" y="-4" width="5" height="7" fill="${rb}"/>`
    + `<path d="M${w / 2} -4q-7-8-9-2 2 4 9 2zM${w / 2} -4q7-8 9-2-2 4-9 2z" fill="${rb}" stroke="rgba(0,0,0,.15)" stroke-width=".8"/></g>`;
  // 右邊：遊戲裡的小松樹（js/season.js 的 FURN.pine，粉紅盆、圓瓣枝葉、黃星），放在沙發右邊扶手外側
  const tree = typeof FURN !== 'undefined' && FURN.pine && FURN.pine.svg ? `<g transform="translate(318 470) scale(1.2)">${FURN.pine.svg()}</g>` : '';
  const stg = cvs.querySelector('.cv-stg');
  if (stg) ins(`<svg class="cvx-side" viewBox="0 0 375 780" aria-hidden="true">${gift(9, 538, 32, 28, '#e2483d', '#f6c945')}${gift(35, 551, 24, 20, '#4fa35a', '#fff')}${gift(13, 520, 20, 17, '#5aa0e0', '#fff')}${tree}</svg>`, stg);

  // 標題上面一串小燈
  const ttl = $('#coverTitle');
  if (ttl){
    let L = `<path d="M0 50Q47 68 94 52Q141 68 188 52Q234 68 281 52Q328 68 375 50" fill="none" stroke="#3f6b3a" stroke-width="2" stroke-linecap="round"/>`;
    for (let i = 0; i < 16; i++){
      const x = 12 + i * 23.25, seg = Math.floor(x / 93.75), t = (x - seg * 93.75) / 93.75, y = 51 + 14 * 4 * t * (1 - t) + 2;
      L += `<g transform="translate(${f(x)} ${f(y)})"><rect x="-2" y="-2" width="4" height="3" rx="1" fill="#3f6b3a"/><ellipse class="cvx-b${i % 2}" cy="4.5" rx="3.5" ry="5" fill="${COL[i % 4]}"/></g>`;
    }
    ins(`<svg class="cvx-top" viewBox="0 0 375 780" aria-hidden="true">${L}</svg>`, ttl);
    // 屋頂積雪：放進每一間小屋裡，跟著小屋一起晃。軟軟一塊雪蓋在屋頂上半部：上緣沿著斜面稍微凸出、頂端圓鼓，
    // 下緣不規則、兩個地方有一滴往下垂；底下一層淡藍灰的影子，沒有外框線（草圖 聖誕封面畫法.mjs 的 snowCap，縮成一半）
    ttl.querySelectorAll('.cv-t').forEach((t, k) => t.insertAdjacentHTML('beforeend',
      `<svg class="cvx-roof" viewBox="0 -12 64 44" aria-hidden="true">${xcvCap(32, -1.5, 16.5, 11 + k * 7)}</svg>`));
  }

  // 開始鈕上一層積雪：放進按鈕裡，跟著按鈕一起彈。蓬蓬的一層蓋在上緣，兩邊順著圓角往下包，下緣幾滴垂下來（按鈕圓角保留）
  const go = cover.querySelector('.cv-go>span');
  if (go){
    const X = x => f(x / 2 - 99.5), Y = y => f(y / 2 - 645);   // 草圖（750 寬、1624 高的截圖）換成按鈕裡的座標
    let d = `M${X(204)} ${Y(1318)}Q${X(196)} ${Y(1290)} ${X(222)} ${Y(1282)}Q${X(236)} ${Y(1268)} ${X(262)} ${Y(1274)}Q${X(284)} ${Y(1262)} ${X(312)} ${Y(1272)}Q${X(338)} ${Y(1262)} ${X(362)} ${Y(1271)}`
      + `Q${X(392)} ${Y(1261)} ${X(416)} ${Y(1272)}Q${X(444)} ${Y(1262)} ${X(468)} ${Y(1273)}Q${X(496)} ${Y(1264)} ${X(516)} ${Y(1276)}Q${X(550)} ${Y(1282)} ${X(546)} ${Y(1318)}`;
    const xs = [546, 516, 486, 452, 420, 390, 356, 326, 294, 262, 232, 204], dep = [8, 22, 7, 9, 18, 6, 9, 7, 24, 8, 9, 0];
    for (let i = 1; i < xs.length; i++){
      const x0 = xs[i - 1], x1 = xs[i], dd = dep[i - 1];
      d += dd > 15 ? `C${X(x0 - 4)} ${Y(1318 + dd)} ${X(x1 + 8)} ${Y(1318 + dd * 1.2)} ${X(x1 + 6)} ${Y(1318 + dd * .3)}Q${X(x1 + 3)} ${Y(1320)} ${X(x1)} ${Y(1318)}` : `Q${X((x0 + x1) / 2)} ${Y(1318 + dd)} ${X(x1)} ${Y(1318)}`;
    }
    d += 'z';
    go.insertAdjacentHTML('afterbegin', `<svg class="cvx-cap" viewBox="0 -20 176 50" aria-hidden="true"><path d="${d}" fill="#c9d6e6" transform="translate(0 2)"/><path d="${d}" fill="#fff"/></svg>`);
  }
})();
