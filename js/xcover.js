/* 聖誕版封面（1203-81）：12/12～1/1 跟市集一樣的日子（js/xmas.js 的 xmOn），過了自動回原本的封面。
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
  const ins = (html, after) => { const t = document.createElement('template'); t.innerHTML = html.trim(); const el = t.content.firstChild; after.after(el); return el; };

  // 地毯：紅色、白色虛線（畫在原本那塊地毯裡面）
  const rug = cvs.querySelector('.cv-rug');
  if (rug) rug.innerHTML = '<svg viewBox="0 0 300 140" aria-hidden="true"><ellipse cx="150" cy="70" rx="146" ry="68" fill="#c8434c" opacity=".78"/>'
    + '<ellipse cx="150" cy="70" rx="131" ry="57" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="9 7" opacity=".85"/></svg>';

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
  const tree = `<g transform="translate(344 560)"><rect x="-5" y="-6" width="10" height="13" fill="#8a5a3c"/>`
    + `<path d="M0 -96L-17 -64h7L-24 -36h8L-31 -5h62L16 -36h8L10 -64h7z" fill="#3f8a3a" stroke="#2c6e1e" stroke-width="1.6" stroke-linejoin="round"/>`
    + `<path d="M0 -104l2.6 5 5.4.6-4 4 1 5.5-5-2.6-5 2.6 1-5.5-4-4 5.4-.6z" fill="#f6c945" stroke="#d9a92a" stroke-width="1" stroke-linejoin="round"/>`
    + `<circle class="cvx-b0" cx="-7" cy="-55" r="3" fill="#e2483d"/><circle class="cvx-b1" cx="8" cy="-43" r="3" fill="#5aa0e0"/><circle class="cvx-b1" cx="-13" cy="-24" r="3" fill="#f6c945"/><circle class="cvx-b0" cx="11" cy="-18" r="3" fill="#e2483d"/><circle class="cvx-b0" cx="1" cy="-75" r="2.5" fill="#f6c945"/></g>`;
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
    // 屋頂積雪：放進每一間小屋裡，跟著小屋一起晃
    ttl.querySelectorAll('.cv-t').forEach(t => t.insertAdjacentHTML('beforeend',
      '<svg class="cvx-roof" viewBox="0 0 64 30" aria-hidden="true"><path d="M32 1.5L13.5 20q2 4 5 1.2 2.4 4.4 5.8.6 2.6 4 5.6.4 2.8 4.2 5.8.2 3 4 5.8.6 3.2 3.4 5.5-1.4z" fill="#fff" stroke="#dfe6ef" stroke-width="1.2" stroke-linejoin="round"/></svg>'));
  }

  // 開始鈕上一層積雪：放進按鈕裡，跟著按鈕一起彈
  const go = cover.querySelector('.cv-go>span');
  if (go) go.insertAdjacentHTML('afterbegin', '<svg class="cvx-cap" viewBox="0 0 180 26" preserveAspectRatio="none" aria-hidden="true"><path d="M3 13q0-10 15-10h144q15 0 15 10v3'
    + Array.from({length: 14}, (_, i) => `q-${i % 2 ? 5 : 6} ${i % 3 ? 7 : 9}-12.3 ${i % 2 ? 1 : -1}`).join('') + 'z" fill="#fff" stroke="#dfe6ef" stroke-width="1.4" stroke-linejoin="round"/></svg>');
})();
