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
// 攤子的聖誕背景：站在熱可可攤裡面往外看。上面是攤子的紅白條紋雨棚（頂上積雪、下緣掛一串燈），
// 中間是外面晚上的聖誕市集（深藍天空、遠處攤子的剪影和暖色光點、飄雪），下面是木頭櫃台，前緣垂一條松枝、掛燈、中間綁紅色蝴蝶結。
// 排隊的娃娃站在櫃台上。寬 640、高 300，畫面只看得到中間 310～340 左右。
function xgcBg(){
  const f = v => +v.toFixed(1), C = ['#ffd36b', '#ff8a7a', '#9fd3ff', '#a8e6a1', '#ffb3d1'];
  const R = (a => () => (a = (a * 9301 + 49297) % 233280) / 233280)(7);
  let g = '<defs><linearGradient id="xgcSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1d2b52"/><stop offset="1" stop-color="#3a4f86"/></linearGradient>'
    + '<clipPath id="xgcOut"><rect y="30" width="640" height="152"/></clipPath></defs>';
  // 外面：夜空、遠處的光點、攤子的剪影（屋頂有雪、窗透出暖光）
  g += '<rect width="640" height="300" fill="url(#xgcSky)"/><g clip-path="url(#xgcOut)">';
  for (let k = 0; k < 22; k++) g += `<circle cx="${f(R() * 640)}" cy="${f(112 + R() * 52)}" r="${f(3 + R() * 6)}" fill="${C[k % 2 ? 0 : k % 5]}" opacity="${f(.35 + R() * .3)}"/>`;
  for (let x = -20, k = 0; x < 660; x += 74 + (k % 3) * 10, k++){
    const w = 52 + (k % 2) * 14, h = 26 + (k % 3) * 8, y = 182 - h;
    g += `<path d="M${x} ${y}l${w / 2} -16l${w / 2} 16v${h}h-${w}z" fill="#27365f"/><path d="M${x - 2} ${y + 1}l${w / 2 + 2} -17l${w / 2 + 2} 17" fill="none" stroke="#eef3fb" stroke-width="3" stroke-linejoin="round" opacity=".8"/>`
      + `<rect x="${x + w * .3}" y="${y + 7}" width="${f(w * .4)}" height="9" rx="2" fill="#ffcf7a" opacity=".75"/>`;
  }
  for (let k = 0; k < 30; k++){
    const r = k % 4 ? 1.3 : 2;
    g += `<circle class="xgc-fl" cx="${f(R() * 640)}" cy="${f(40 + R() * 120)}" r="${r}" fill="#fff" opacity="${k % 3 ? .75 : .95}" style="--t:${f(9 + R() * 7)}s;--d:-${f(R() * 14)}s;--x:${f(R() * 30 - 15)}px"/>`;
  }
  g += '</g>';
  // 上面：雨棚（紅白直條、下緣一個個半圓、頂上一層雪），下面垂一串燈
  for (let x = 0, k = 0; x < 640; x += 32, k++){
    const c = k % 2 ? '#fff4e6' : '#d9454f';
    g += `<path d="M${x} 0h32v28a16 9 0 0 1 -32 0z" fill="${c}"/>`;
  }
  g += '<path d="M0 0h640v7q-20 6-40 1t-40 2-40-1-40 3-40-2-40 2-40-1-40 3-40-2-40 1-40 2-40-1-40 3-40-2-40 1-40 1z" fill="#fff"/>';
  g += '<path d="M0 34q40 18 80 0t80 0 80 0 80 0 80 0 80 0 80 0 80 0" fill="none" stroke="#3b3b3b" stroke-width="1.3" opacity=".6"/>';
  for (let x = 20, j = 0; x < 640; x += 40, j++){ const y = 34 + 9 * Math.sin(Math.PI * ((x % 80) / 80)) + 4; g += `<ellipse class="xgc-b${j % 2}" cx="${x}" cy="${f(y)}" rx="3.2" ry="4.4" fill="${C[j % 5]}"/>`; }
  // 下面：木頭櫃台（檯面、前板橫木條），前緣垂一條松枝，掛燈，中間綁蝴蝶結
  g += '<rect y="180" width="640" height="120" fill="#a8693f"/><rect y="180" width="640" height="13" fill="#7f4c2c"/><rect y="180" width="640" height="4" fill="#9c6640"/>';
  for (let y = 214; y < 300; y += 22) g += `<rect y="${y}" width="640" height="2" fill="#93592f"/>`;
  for (let x = 0; x <= 640; x += 7){ const y = 196 + 9 * Math.sin(Math.PI * ((x % 160) / 160)); g += `<circle cx="${x}" cy="${f(y)}" r="7" fill="${x % 14 ? '#3f7d58' : '#4f9166'}"/>`; }
  for (let x = 20, j = 0; x < 640; x += 40, j++){ const y = 196 + 9 * Math.sin(Math.PI * ((x % 160) / 160)) + 3; g += `<circle class="xgc-b${j % 2}" cx="${x}" cy="${f(y)}" r="3" fill="${C[(j + 2) % 5]}"/>`; }
  [160, 320, 480].forEach(x => g += `<g transform="translate(${x} 196)"><path d="M0 0l-11-6v12zM0 0l11-6v12z" fill="#d43c45"/><path d="M0 0l-5 14M0 0l5 14" stroke="#d43c45" stroke-width="3" stroke-linecap="round"/><circle r="3.4" fill="#b92f38"/></g>`);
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
