/* 聖誕小遊戲：熱可可攤（1203-83，12/13 解鎖；關卡、蓋章、給幣的規矩在 js/xgame.js）
   娃娃排隊點熱可可，泡泡裡畫牠要的：幾杯、加什麼。按住「倒可可」杯子慢慢滿，倒到杯子上那一圈虛線之間放開；點配料加上去；按「端給牠」。
   做對了那隻開心講一句（XGC_YES）；倒太多、太少、配料不一樣，只會說「這樣也不錯」，照樣收下。不扣東西、不限時間，排隊的都端完就過關。
   給幣（3～5）看做對幾杯。
   - 第一關：2 隻娃娃，只要可可
   - 第二關：加棉花糖（貓咪老師一定要棉花糖）
   - 第三關：加鮮奶油；鴨比要兩杯
   - 第四關：5 隻排隊，每隻要的都不一樣；配料多一種「小薑餅人」（插在杯子邊緣）
   排隊的是家裡有的娃娃（不夠就用全部的）。樣式在 css/style.css 的 xgc- 開頭。 */
const XGC_TOP = {m: '棉花糖', c: '鮮奶油', g: '小薑餅人'};
const XGC_LV = [
  {n: 2, tops: ''}, {n: 3, tops: 'm'}, {n: 3, tops: 'mc'}, {n: 5, tops: 'mcg'},
];
// 做對了那隻說的（使用者還沒看過）
const XGC_YES = {sloth: '暖暖的，謝謝你。', egg: '好喝。可以躺著喝嗎。', dog: '汪！好好喝！', moodeng: '熱可可！還要一杯！', nyanko: '哼，棉花糖放得不錯。',
  dino: '吼～好甜！', snoopy: '這杯適合配小說。', piggy: '這杯值兩枚，我記下了。', platy: '兩杯都是我的嗎？謝謝你。'};
const XGC_OK = '這樣也不錯。';
const XGC_LO = .62, XGC_HI = .9;   // 倒到杯子的幾成算剛好
// 一杯熱可可（從側面看）：fill 0～1，tops 加了哪些配料
function xgcCup(fill, tops, small){
  const f = v => +v.toFixed(2), top = 30, bot = 92, h = (bot - top) * Math.min(1.08, fill), lvl = bot - h;
  let s = `<svg viewBox="0 0 100 100" aria-hidden="true"${small ? ' class="sm"' : ''}>`
    + `<defs><clipPath id="xgcIn${small ? 's' : ''}"><path d="M20 30h52l-5 58q-1 6-7 6H32q-6 0-7-6z"/></clipPath></defs>`
    + `<path d="M72 44q18 0 18 14t-20 16" fill="none" stroke="#c9b49a" stroke-width="7"/>`
    + `<path d="M20 30h52l-5 58q-1 6-7 6H32q-6 0-7-6z" fill="#fff" stroke="#c9b49a" stroke-width="3.4" stroke-linejoin="round"/>`
    + (fill > 0 ? `<g clip-path="url(#xgcIn${small ? 's' : ''})"><rect x="10" y="${f(lvl)}" width="70" height="${f(h + 10)}" fill="#7a4a2a"/><path d="M10 ${f(lvl)}q10 -2.4 20 0t20 0 20 0 20 0" fill="#946040"/></g>` : '')
    + `<path d="M24 42h44" stroke="#e2483d" stroke-width="4" opacity=".55"/>`;
  if (!small) s += `<path d="M19 ${f(bot - (bot - top) * XGC_HI)}h54M21 ${f(bot - (bot - top) * XGC_LO)}h50" stroke="#5a9fd6" stroke-width="1.6" stroke-dasharray="3 2.4" opacity=".85"/>`;
  const sy = Math.min(lvl, bot - 4);
  if (tops.includes('c')) s += `<path d="M28 ${f(sy)}q-4-9 8-9 0-9 10-9t10 9q12 0 8 9z" fill="#fffaf2" stroke="#eadfd0" stroke-width="1.6"/>`;
  if (tops.includes('m')) s += `<rect x="30" y="${f(sy - (tops.includes('c') ? 16 : 6))}" width="11" height="9" rx="3" fill="#fff" stroke="#f0c9d6" stroke-width="1.4"/><rect x="47" y="${f(sy - (tops.includes('c') ? 19 : 8))}" width="11" height="9" rx="3" fill="#ffe0ea" stroke="#f0c9d6" stroke-width="1.4"/>`;
  if (tops.includes('g')) s += xgGman(70, 22, .5, 18, 'up');
  return s + '</svg>';
}
// 牠要的：{cups, tops}。排隊先排家裡有的娃娃，不夠再找其他的
function xgcOrders(L){
  const sh = a => { for (let i = a.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const own = sh(DOLLS.filter(d => DOLL_N[d] > 0)), rest = sh(DOLLS.filter(d => !own.includes(d)));
  // 第二關以後一定排到貓咪老師（要棉花糖），第三關以後一定排到鴨比（要兩杯）；家裡沒有就不排
  const must = [['nyanko', 'm'], ['platy', 'c']].filter(([d, t]) => own.includes(d) && L.tops.includes(t)).map(([d]) => d);
  const q = sh([...must, ...own.filter(d => !must.includes(d)), ...rest].slice(0, L.n));
  const T = L.tops.split('').filter(Boolean), srt = t => [...t].sort().join('');
  let tops;
  if (!T.length) tops = q.map(() => '');
  else if (L.n >= 5) tops = sh(['', ...T, ...T.flatMap((a, i) => T.slice(i + 1).map(b => a + b))].map(srt)).slice(0, q.length);   // 每隻都不一樣（7 種挑 5 種，一定有棉花糖、也一定有小薑餅人）
  else { const opts = ['', ...T, ...(T.length > 1 ? [T.join('')] : [])].map(srt); tops = q.map(() => opts[Math.floor(Math.random() * opts.length)]); }
  const ni = q.indexOf('nyanko');   // 貓咪老師一定要棉花糖：跟有棉花糖的那杯換
  if (ni >= 0 && T.includes('m') && !tops[ni].includes('m')){ const j = tops.findIndex(t => t.includes('m')); if (j >= 0) [tops[ni], tops[j]] = [tops[j], tops[ni]]; else tops[ni] = srt(tops[ni] + 'm'); }
  return q.map((d, i) => ({d, cups: d === 'platy' && T.includes('c') ? 2 : 1, tops: tops[i]}));
}
// 攤子的聖誕背景：牆上松枝花圈和彩燈、紅色攤台（前板也有一串燈）、台上遊戲裡的小松樹；排隊的娃娃就站在台上。
// 寬 640、高 300，畫面只看得到中間 310～340 左右
function xgcBg(){
  const f = v => +v.toFixed(1), C = ['#e2483d', '#f2b632', '#4a9bd9', '#5bb36a', '#e86fa0'];
  let g = '';
  // 牆：淡奶油色，細細的直條紋、小星星
  g += '<rect width="640" height="300" fill="#f7e6cc"/>';
  for (let x = 6; x < 640; x += 36) g += `<rect x="${x}" width="14" height="186" fill="#f1dabb"/>`;
  for (let k = 0; k < 18; k++){ const x = 20 + (k * 137) % 600, y = 40 + (k * 59) % 130; g += `<path d="M${x} ${y - 4}l1.2 2.8 2.8 1.2-2.8 1.2-1.2 2.8-1.2-2.8-2.8-1.2 2.8-1.2z" fill="${k % 2 ? '#e9c48c' : '#f0b9b0'}"/>`; }
  // 上面一條松枝花圈，垂成四段，掛彩燈，接點綁紅色蝴蝶結
  const pins = [0, 160, 320, 480, 640], sag = 18;
  for (let p = 0; p < 4; p++) for (let t = 0; t <= 1.0001; t += 1 / 13){
    const x = pins[p] + 160 * t, y = 6 + sag * Math.sin(Math.PI * t);
    g += `<circle cx="${f(x)}" cy="${f(y)}" r="8" fill="#3f7d58"/><circle cx="${f(x + 3)}" cy="${f(y - 3)}" r="4.5" fill="#5a9a6a"/>`;
  }
  for (let p = 0; p < 4; p++) for (let j = 1; j < 6; j++){
    const t = j / 6, x = pins[p] + 160 * t, y = 6 + sag * Math.sin(Math.PI * t) + 9;
    g += `<ellipse class="xgc-b${j % 2}" cx="${f(x)}" cy="${f(y)}" rx="3.4" ry="4.6" fill="${C[(p * 5 + j) % 5]}"/>`;
  }
  pins.forEach(x => g += `<g transform="translate(${x} 8)"><path d="M0 0l-11-6v12zM0 0l11-6v12z" fill="#d43c45"/><path d="M0 0l-5 14M0 0l5 14" stroke="#d43c45" stroke-width="3" stroke-linecap="round"/><circle r="3.4" fill="#b92f38"/></g>`);
  // 攤台：木頭檯面、紅色前板（直木條）、前板上一串彩燈
  g += '<rect y="180" width="640" height="14" fill="#b97a4e"/><rect y="180" width="640" height="4" fill="#d39a6b"/><rect y="194" width="640" height="106" fill="#c0444f"/>';
  for (let x = 0; x < 640; x += 32) g += `<rect x="${x}" y="194" width="2" height="106" fill="#a83842"/>`;
  g += '<path d="M0 206q20 9 40 0t40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0" fill="none" stroke="#3f5a3a" stroke-width="1.6"/>';
  for (let x = 20, j = 0; x < 640; x += 40, j++) g += `<ellipse class="xgc-b${j % 2}" cx="${x}" cy="${213}" rx="3" ry="4.2" fill="${C[j % 5]}"/>`;
  // 台上右邊：遊戲裡的小松樹
  if (typeof FURN !== 'undefined' && FURN.pine && FURN.pine.svg) g += `<g transform="translate(424 116) scale(.82)">${FURN.pine.svg()}</g>`;
  return `<svg class="xgc-bg" viewBox="0 0 640 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${g}</svg>`;
}
function xgcPlay(k, done){
  const L = XGC_LV[k], orders = xgcOrders(L), tops = L.tops.split('').filter(Boolean);
  const o = gameShell(`熱可可攤・第 ${k + 1} 關`, `<div class="gm-body"><div class="xgc-field">${xgcBg()}
      <div class="xgc-q" aria-hidden="true"></div>
      <div class="xgc-who"><img alt=""><p class="xgc-ord" aria-live="polite"></p><i class="xgc-say"></i></div>
      <div class="xgc-bar"><div class="xgc-cup"></div><div class="xgc-done" aria-label="做好的杯子"></div></div>
    </div>
    <div class="xgc-ctl"><button class="btn xgc-pour" aria-label="按住倒可可">按住倒可可</button>
      ${tops.map(t => `<button class="btn sm xgc-t" data-t="${t}" aria-pressed="false">${XGC_TOP[t]}</button>`).join('')}
      <button class="btn y xgc-go">端給牠</button></div>
    <p class="gm-tip">按住倒可可，倒到兩條虛線中間放開；照泡泡加配料，再端給牠。做得不一樣也沒關係。</p></div>`);
  const who = o.querySelector('.xgc-who'), img = who.querySelector('img'), ord = o.querySelector('.xgc-ord'), say = o.querySelector('.xgc-say');
  const cupEl = o.querySelector('.xgc-cup'), made = o.querySelector('.xgc-done'), qEl = o.querySelector('.xgc-q'), st = o.querySelector('.gm-st');
  const pour = o.querySelector('.xgc-pour'), go = o.querySelector('.xgc-go');
  let i = 0, fill = 0, cur = '', cups = [], right = 0, total = 0, holding = false, busy = false, last = performance.now();
  const ordTxt = r => `${r.cups > 1 ? '兩杯' : '一杯'}熱可可${r.tops ? '，加' + r.tops.split('').map(t => XGC_TOP[t]).join('和') : ''}`;
  const paint = () => {
    cupEl.innerHTML = xgcCup(fill, cur);
    o.querySelectorAll('.xgc-t').forEach(b => { const on = cur.includes(b.dataset.t); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
  };
  const next = () => {
    const r = orders[i]; if (!r){ busy = true; setTimeout(() => { if (o.isConnected) done(right >= total ? 5 : right >= total - 1 ? 4 : 3, `熱可可端給 ${orders.length} 隻娃娃，做對 ${right}／${total} 杯`); }, REDUCE ? 400 : 1100); return; }
    img.src = SPR[r.d]; img.alt = DOLL_NAME[r.d];
    ord.innerHTML = `<b>${DOLL_NAME[r.d]}</b>：${ordTxt(r)}<span class="xgc-ic">${Array.from({length: r.cups}, () => xgcCup(.8, r.tops, true)).join('')}</span>`;
    qEl.innerHTML = orders.slice(i + 1).map(x => `<img src="${SPR[x.d]}" alt="">`).join('');
    cups = []; made.innerHTML = ''; fill = 0; cur = ''; busy = false; paint();
    who.classList.remove('in'); void who.offsetWidth; who.classList.add('in');
    st.textContent = `${i + 1}／${orders.length} 隻`;
  };
  const serve = () => {
    if (busy) return;
    const r = orders[i];
    if (fill <= .05){ say.textContent = '還沒倒可可喔'; say.className = 'xgc-say on soft'; setTimeout(() => say.classList.remove('on'), 1200); return; }
    cups.push({fill, tops: cur});
    if (cups.length < r.cups){   // 鴨比要兩杯：這杯先放旁邊，再做一杯
      made.innerHTML = cups.map(c => xgcCup(c.fill, c.tops, true)).join('');
      fill = 0; cur = ''; paint(); say.textContent = '還有一杯喔'; say.className = 'xgc-say on soft'; setTimeout(() => say.classList.remove('on'), 1200); return;
    }
    busy = true;
    const good = cups.every(c => c.fill >= XGC_LO && c.fill <= XGC_HI + .04 && c.tops === r.tops);
    total += r.cups; if (good) right += r.cups; else right += cups.filter(c => c.fill >= XGC_LO && c.fill <= XGC_HI + .04 && c.tops === r.tops).length;
    say.textContent = good ? XGC_YES[r.d] : XGC_OK; say.className = 'xgc-say on' + (good ? ' yes' : '');
    who.classList.remove('hop'); void who.offsetWidth; if (good && !REDUCE) who.classList.add('hop');
    setTimeout(() => { say.classList.remove('on'); i++; if (o.isConnected) next(); }, REDUCE ? 700 : 1500);
  };
  const down = e => { e.preventDefault(); if (!busy) holding = true; pour.classList.add('on'); };
  const up = () => { holding = false; pour.classList.remove('on'); };
  pour.addEventListener('pointerdown', down); ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => pour.addEventListener(ev, up));
  pour.addEventListener('keydown', e => { if (e.key === ' ' || e.key === 'Enter'){ e.preventDefault(); if (!e.repeat) down(e); } });
  pour.addEventListener('keyup', e => { if (e.key === ' ' || e.key === 'Enter') up(); });
  o.querySelectorAll('.xgc-t').forEach(b => b.addEventListener('click', () => { if (busy) return; const t = b.dataset.t; cur = cur.includes(t) ? cur.replace(t, '') : [...cur + t].sort().join(''); paint(); }));
  go.addEventListener('click', serve);
  const tick = now => {
    if (!o.isConnected) return;
    const dt = Math.min(50, now - last) / 1000; last = now;
    if (holding && !busy && fill < 1.08){ fill = Math.min(1.08, fill + dt * .42); paint(); }
    gmRaf = requestAnimationFrame(tick);
  };
  next();
  gmRaf = requestAnimationFrame(tick);
}
XG_PLAY.cocoa = xgcPlay;
