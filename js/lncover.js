/* ================= 新年版封面（2026-12-25；規格：年貨大街第一批_規格_1222.md 7-2） =================
   日子跟年貨大街一樣（js/lnmkt.js 的 lnOn），過了自動回原本的封面。草圖 新年服裝_1222/新年封面草圖.png，12/22 使用者定案；
   這裡照草圖的畫法和座標（草圖的底圖寬 500，換成封面畫布 375×780 是 x 減 62.5）。
   加的：標題上面一串小燈籠、窗戶兩邊春聯、拱頂倒著貼的春字、玻璃上兩朵窗花、沙發左邊一盆金桔、右邊兩個年貨禮盒、地毯換紅色加金色虛線、
   開始鈕上緣一排紅色小布幔。不動的：娃娃、按鈕位置、標語、去蛋蛋島。沒有會動的東西。
   三張裝飾的位置沿用 css/style.css 的 .cvx-win、.cvx-side、.cvx-top。 */
(() => {
  const cover = $('#cover');
  if (!cover || typeof lnOn !== 'function' || !lnOn()) return;
  const cvs = cover.querySelector('.cv-cvs'); if (!cvs) return;
  cover.classList.add('cv-ln');
  const f = v => +v.toFixed(1), RED = '#d8433b', RED_D = '#a82a26', GOLD = '#f2c14e', GOLD_D = '#c9952a', SH = 'rgba(60,30,30,.22)';
  const ins = (html, after) => { const t = document.createElement('template'); t.innerHTML = html.trim(); const el = t.content.firstChild; after.after(el); return el; };
  const layer = (cls, body) => `<svg class="${cls}" viewBox="0 0 375 780" aria-hidden="true"><g transform="translate(-62.5 0)">${body}</g></svg>`;   // 裡面照草圖的座標寫

  const rug = cvs.querySelector('.cv-rug');
  if (rug) rug.innerHTML = '<svg viewBox="0 0 300 140" aria-hidden="true"><ellipse cx="150" cy="70" rx="149" ry="63" fill="#c8484a"/>'
    + `<ellipse cx="150" cy="69" rx="133" ry="52" fill="none" stroke="${GOLD}" stroke-width="2.5" stroke-dasharray="7 6" opacity=".9"/></svg>`;

  const win = cvs.querySelector('.cv-win');
  if (win){
    const cx = 250.5, R = 120;
    const strip = x => `<rect x="${x - 10}" y="254" width="20" height="176" rx="2" fill="${SH}"/><rect x="${x - 10}" y="252" width="20" height="176" rx="2" fill="${RED}"/><rect x="${x - 7.5}" y="254.5" width="15" height="171" rx="1" fill="none" stroke="${GOLD}" stroke-width="1"/>`
      + [276, 310, 344, 378, 412].map(y => `<path d="M${x} ${y - 7}l7 7l-7 7l-7 -7z" fill="${GOLD}"/><circle cx="${x}" cy="${y}" r="2.2" fill="${RED}"/>`).join('');
    const flower = (x, y, r) => `<g transform="translate(${x} ${y})" opacity=".92"><circle r="${r}" fill="none" stroke="${RED}" stroke-width="1.6"/>`
      + Array.from({length: 8}, (_, i) => `<ellipse cy="${f(-r * .58)}" rx="${f(r * .2)}" ry="${f(r * .42)}" fill="${RED}" transform="rotate(${i * 45})"/><circle cy="${f(-r * .95)}" r="${f(r * .1)}" fill="${RED}" transform="rotate(${i * 45 + 22.5})"/>`).join('')
      + `<circle r="${f(r * .2)}" fill="${RED}"/><circle r="${f(r * .08)}" fill="#a9c8ea"/></g>`;
    const spring = `<g transform="translate(${cx} 240) scale(.86)"><rect x="-21" y="-21" width="42" height="42" rx="3" fill="${SH}" transform="translate(0 2) rotate(45)"/><rect x="-21" y="-21" width="42" height="42" rx="3" fill="${RED}" transform="rotate(45)"/><rect x="-17" y="-17" width="34" height="34" rx="2" fill="none" stroke="${GOLD}" stroke-width="1.2" transform="rotate(45)"/>`
      + `<text class="cvl-t" y="10" transform="rotate(180 0 .5)" text-anchor="middle" font-size="27" fill="${GOLD}">春</text></g>`;
    ins(layer('cvx-win', strip(cx - R - 22) + strip(cx + R + 22) + flower(204, 286, 21) + flower(297, 286, 21) + spring), rug || win);
  }

  const stg = cvs.querySelector('.cv-stg');
  if (stg){
    const leaves = [[0, -34, 22], [-17, -24, 17], [17, -24, 17], [-9, -48, 15], [10, -50, 14], [0, -62, 11]], fr = [[-12, -30], [8, -22], [-2, -44], [16, -38], [-18, -18], [4, -58], [-10, -52], [18, -16]];
    const kum = `<g transform="translate(84 548)"><ellipse cy="24" rx="22" ry="4" fill="${SH}"/><path d="M-17 0h34l-4.5 23h-25z" fill="${RED}"/><rect x="-19" y="-3" width="38" height="6.5" rx="2" fill="${RED_D}"/><path d="M-14.5 11h29" stroke="${GOLD}" stroke-width="2.2"/>`
      + leaves.map(([a, b, r]) => `<circle cx="${a}" cy="${b + 2}" r="${r}" fill="#2f6e2c"/>`).join('') + leaves.map(([a, b, r]) => `<circle cx="${a}" cy="${b}" r="${r}" fill="#4a9a44"/>`).join('')
      + fr.map(([a, b]) => `<circle cx="${a}" cy="${b}" r="4.2" fill="#f59a23"/><circle cx="${f(a - 1.2)}" cy="${f(b - 1.2)}" r="1.2" fill="#ffd08a"/>`).join('') + '</g>';
    const box = (x, y, w, h, c) => `<g transform="translate(${x} ${y})"><rect y="2" width="${w}" height="${h}" rx="2.5" fill="${SH}"/><rect width="${w}" height="${h}" rx="2.5" fill="${c}"/><rect x="${w / 2 - 2.5}" width="5" height="${h}" fill="${GOLD}"/><rect y="${h / 2 - 2.5}" width="${w}" height="5" fill="${GOLD}"/><circle cx="${w / 2}" cy="${h / 2}" r="5.5" fill="${GOLD}" stroke="${GOLD_D}" stroke-width="1"/></g>`;
    ins(layer('cvx-side', kum + box(392, 540, 48, 32, RED) + box(400, 514, 34, 26, '#e8693a')), stg);
  }

  const ttl = $('#coverTitle');
  if (ttl){
    const lant = (x, y, s, col, dk) => `<g transform="translate(${f(x)} ${f(y)}) scale(${s})"><path d="M0 0v4" stroke="${GOLD_D}" stroke-width="1.2"/><ellipse cy="15.1" rx="8.2" ry="9" fill="${SH}"/><ellipse cy="13" rx="8.2" ry="9" fill="${col}"/>`
      + `<path d="M-3 5.2q-3.4 7.8 0 15.6M3 5.2q3.4 7.8 0 15.6" fill="none" stroke="${dk}" stroke-width=".9" opacity=".6"/><rect x="-4.2" y="3" width="8.4" height="2.6" rx="1" fill="${GOLD}"/><rect x="-4.2" y="20.4" width="8.4" height="2.6" rx="1" fill="${GOLD}"/><path d="M-2 23v6M0 23v7.5M2 23v6" stroke="${GOLD_D}" stroke-width="1" stroke-linecap="round"/></g>`;
    let s = '<path d="M62 66Q109 78 156 68Q203 78 250 68Q297 78 344 68Q391 78 438 66" fill="none" stroke="#7a4a3a" stroke-width="1.8" stroke-linecap="round"/>';
    for (let i = 0; i < 12; i++){ const x = 78 + i * 31.3, seg = Math.floor((x - 62) / 94), t = ((x - 62) - seg * 94) / 94, y = 67.5 + 20 * t * (1 - t); s += lant(x, y, .74, i % 3 === 1 ? '#f0a53a' : RED, i % 3 === 1 ? '#c9781e' : RED_D); }
    ins(layer('cvx-top', s), ttl);
  }

  // 開始鈕上緣一排小布幔：放進按鈕裡，跟著按鈕一起彈（按鈕寬 176，布幔 7 片、一片 24）
  const go = cover.querySelector('.cv-go>span');
  if (go){
    let d = 'M4 3', g = '';
    for (let i = 0; i < 7; i++){ const x0 = 4 + i * 24, x1 = x0 + 24; d += `Q${x0 + 12} 22 ${x1} 3`; g += `<path d="M${x0} 3Q${x0 + 12} 22 ${x1} 3" fill="none" stroke="${GOLD}" stroke-width="1.8"/><circle cx="${x0 + 12}" cy="15.5" r="2" fill="${GOLD}"/>`; }
    go.insertAdjacentHTML('afterbegin', `<svg class="cvx-cap" viewBox="0 -20 176 50" aria-hidden="true"><path d="M4 -3h168v6H4z" fill="${RED_D}"/><path d="${d}z" fill="${RED}"/>${g}</svg>`);
  }
})();
