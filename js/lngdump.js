/* 過年小遊戲：包水餃（2026-12-25；規格 7-6。關卡、蓋章、給幣的規矩在 js/lngame.js）
   玩法照熱可可攤（js/xgcocoa.js），畫面重畫。娃娃排隊點水餃，泡泡裡畫牠要的：幾顆、什麼餡。
   點餡料放到皮上；按住「按住捏」，皮慢慢合起來，合到兩條虛線中間放開；按「端給牠」。
   做對了那隻開心講一句（T11）；餡不對、捏太久或太短，牠說「沒關係，這樣我也喜歡。」照樣收下。不扣東西、不限時間，排隊的都端完就過關。
   給幣（3～5）看包對幾顆。
   - 第一關：2 隻，只有高麗菜，一隻一顆　- 第二關：多玉米　- 第三關：有的要 2～3 顆，鴨比要的最多　- 第四關：5 隻，每隻都不一樣，多蝦仁
   排隊的是家裡有的娃娃（不夠就用全部的）。版面沿用 css/style.css 的 .xgc-*，自己的在 .lgd-*。 */
const LGD_FILL = {c: '高麗菜', n: '玉米', s: '蝦仁'};
const LGD_LV = [{n: 2, fills: 'c', max: 1}, {n: 3, fills: 'cn', max: 1}, {n: 3, fills: 'cn', max: 3}, {n: 5, fills: 'cns', max: 3}];
// 包對了那隻說的（T11，12/22 定案）
const LGD_YES = {
  sloth: '熱熱的好好吃～謝謝你幫我包 (´▽`)', egg: '皮軟軟的跟我好像，有點捨不得吃。', dog: '汪！就是這個餡！你怎麼都記得！', moodeng: '哼！算你包對了！再來一盤！！', nyanko: '本大爺只是剛好餓了，才不是因為你包得好。',
  dino: '嘿嘿，我有偷看你包，最胖的那顆是我的！', snoopy: '這個味道值得寫進小說，章名就叫〈水餃〉。', piggy: '這個我知道，餡跟我點的一模一樣，一顆都沒少。', platy: '好多顆喔，都是我的嗎？謝謝你～ (・ω・)',
};
const LGD_OK = '沒關係，這樣我也喜歡。', LGD_NOFILL = '還沒放餡喔';
const LGD_TMP = {num: ['', '一顆', '兩顆', '三顆'], more: n => `還有${LGD_TMP.num[n]}喔`, noPinch: '還沒捏喔'};   // 規格沒列到的字，使用者 12/25 定案
const LGD_LO = .62, LGD_HI = .9;   // 捏到幾成算剛好
const lgdGood = p => p >= LGD_LO - .02 && p <= LGD_HI + .03;

// 餡：中心 x,y、大小 k
function lgdFill(t, x, y, k = 1){
  const g = (s) => `<g transform="translate(${x} ${y}) scale(${k})">${s}</g>`;
  if (t === 'n') return g('<ellipse rx="13" ry="8" fill="#e2a51c"/>' + [[-8, -1], [-3, -4], [3, -4], [8, -1], [-5, 2.5], [0, .5], [5, 2.5]].map(([a, b]) => `<rect x="${a - 2.6}" y="${b - 2.4}" width="5.2" height="4.8" rx="1.8" fill="#ffd451" stroke="#d99a1c" stroke-width=".7"/>`).join(''));
  if (t === 's') return g('<ellipse rx="13" ry="8" fill="#f3d9c4"/><path d="M-8 3Q-9-6 0-6T7 1" fill="none" stroke="#f58a6a" stroke-width="5.6" stroke-linecap="round"/><path d="M-8.5-1l4 .8M-5.5-5l2.2 3M1-7.5v3.6M6-5l-2.6 2.4" stroke="#fff0e6" stroke-width="1.2" stroke-linecap="round"/><path d="M7 1l4.5 1.2M7 1l2.5 4" stroke="#e8704e" stroke-width="2.2" stroke-linecap="round"/>');
  return g('<ellipse rx="13" ry="8" fill="#a9cf86"/><path d="M-10 0q2-6 6-4 2-4 6-2 6-1 7 4 1 5-5 4-4 4-7 1-6 1-7-3z" fill="#cfe8a8" stroke="#86b562" stroke-width="1"/><path d="M-6 1q3-4 5-1M0 2q3-5 7-2M-2-3q2-1 4 0" fill="none" stroke="#86b562" stroke-width="1.1" stroke-linecap="round"/><rect x="-5" y="2" width="4" height="2.2" rx=".6" fill="#f39a4a"/><rect x="4" y="-3.5" width="3.6" height="2.2" rx=".6" fill="#f39a4a"/>');
}
// 皮（從上面看的圓皮）：p 0 攤開、1 完全合起來。前面那一半往上翻，翻到兩條虛線中間剛好
function lgdSkin(p, t){
  const f = v => +v.toFixed(2), X = 60, Y = 58, R = 40, q = Math.min(1.08, p), ry = R * (1 - 2 * Math.min(1, q)), e = v => (v >= 0 ? `A${R} ${f(Math.max(.1, v))} 0 0 0 ${X + R} ${Y}` : `A${R} ${f(-v)} 0 0 1 ${X + R} ${Y}`);
  const up = v => `M${X - R} ${Y}A${R} ${f(R * (2 * v - 1))} 0 0 1 ${X + R} ${Y}`;   // 虛線：合到幾成時邊邊會在的地方
  let s = `<svg viewBox="0 0 120 108" aria-hidden="true"><ellipse cx="${X}" cy="${Y + 5}" rx="52" ry="43" fill="#8a5a34" opacity=".25"/><ellipse cx="${X}" cy="${Y}" rx="53" ry="44" fill="#dcb583"/><ellipse cx="${X}" cy="${Y}" rx="53" ry="44" fill="none" stroke="#c2935c" stroke-width="2"/>`
    + `<path d="M${X - R} ${Y}A${R} ${R} 0 0 1 ${X + R} ${Y}z" fill="#fff6e4" stroke="#e3cba2" stroke-width="2.2" stroke-linejoin="round"/>`;   // 後面那一半不動
  const flap = `<path d="M${X - R} ${Y}${e(ry)}z" fill="${q > .5 ? '#fffaf0' : '#fdf0d8'}" stroke="#e3cba2" stroke-width="2.2" stroke-linejoin="round"/>`;
  const fill = t ? lgdFill(t, X, Y - 14, 1.3) : '';
  s += q < .5 ? flap + fill : fill + flap;
  if (q > .5){ const n = 7, h = R * (2 * Math.min(1, q) - 1);   // 合起來以後邊邊有摺子
    s += Array.from({length: n}, (_, i) => { const a = Math.PI * (i + 1) / (n + 1), cx = X - R * Math.cos(a), cy = Y - h * Math.sin(a); return `<path d="M${f(cx)} ${f(cy + 1)}q${f((X - cx) * .1)} ${f(h * .16 + 1)} ${f((X - cx) * .16)} ${f(h * .3 + 2)}" fill="none" stroke="#dcc095" stroke-width="2" stroke-linecap="round"/>`; }).join(''); }
  if (q > LGD_HI + .03 && t) s += lgdFill(t, X - 30, Y - 20, .42) + lgdFill(t, X + 31, Y - 18, .42);   // 捏太用力：餡從兩邊擠出來
  s += `<path d="${up(LGD_LO)}${up(LGD_HI)}" fill="none" stroke="#3f86c4" stroke-width="1.9" stroke-dasharray="4 3"/>`;
  return s + '</svg>';
}
// 包好的水餃（小圖）：旁邊一小撮餡，看得出是哪一種。bad：捏太久或太短，開了一點口
const lgdOne = (t, bad) => `<svg viewBox="0 0 60 46" class="sm" aria-hidden="true"><path d="M5 31Q5 8 30 8T55 31Q30 41 5 31z" fill="#fff6e4" stroke="#d9bf92" stroke-width="2.4" stroke-linejoin="round"/>${[[10, 22, 3, 6], [18, 14, 3, 7], [30, 11, 0, 8], [42, 14, -3, 7], [50, 22, -3, 6]].map(([x, y, a, b]) => `<path d="M${x} ${y}q${a} 2 ${a} ${b}" fill="none" stroke="#d9bf92" stroke-width="2" stroke-linecap="round"/>`).join('')}${bad ? '<path d="M22 12q8 6 16 0" fill="none" stroke="#c9a36a" stroke-width="3"/>' : ''}${lgdFill(t, 42, 34, .72)}</svg>`;

// 牠要的：{d, n 幾顆, t 餡}。排隊先排家裡有的娃娃，不夠再找其他的
function lgdOrders(L){
  const sh = a => { for (let i = a.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }, any = a => a[Math.floor(Math.random() * a.length)];
  const own = sh(DOLLS.filter(d => DOLL_N[d] > 0)), rest = sh(DOLLS.filter(d => !own.includes(d))), T = L.fills.split('');
  const must = L.max > 1 && own.includes('platy') ? ['platy'] : [];   // 要好幾顆的關卡一定排到鴨比（家裡有的話）
  const q = sh([...must, ...own.filter(d => !must.includes(d)), ...rest].slice(0, L.n)), pi = q.indexOf('platy');
  if (L.n >= 5){   // 第四關：每隻都不一樣（幾顆×什麼餡），三種餡都會出現；鴨比要三顆，其他人一顆或兩顆
    const out = [], left = sh(T.flatMap(t => [1, 2].map(n => ({n, t}))));
    T.forEach(t => { const i = left.findIndex(z => z.t === t); out.push(left.splice(i, 1)[0]); });
    while (out.length < q.length) out.push(left.pop());
    sh(out);
    if (pi >= 0) out[pi] = {n: 3, t: out[pi].t};
    return q.map((d, i) => ({d, n: out[i].n, t: out[i].t}));
  }
  const ts = sh([...T, ...Array.from({length: q.length}, () => any(T))].slice(0, q.length));   // 這一關有的餡都會出現
  if (L.max < 2) return q.map((d, i) => ({d, n: 1, t: ts[i]}));
  const big = pi >= 0 ? pi : Math.floor(Math.random() * q.length), two = (big + 1) % q.length;   // 第三關：最多的那隻三顆，再一隻兩顆，剩下的一顆或兩顆
  return q.map((d, i) => ({d, n: i === big ? 3 : i === two ? 2 : 1 + Math.floor(Math.random() * 2), t: ts[i]}));
}
// 攤子的背景：站在水餃攤裡往外看。上面紅金條紋雨棚掛一排燈籠，中間是傍晚的年貨大街（遠處的攤子和燈），下面是木頭檯子。沒有會動的東西
function lgdBg(){
  const f = v => +v.toFixed(1), c = lnC(LN_FLAT, false), R = (a => () => (a = (a * 9301 + 49297) % 233280) / 233280)(19);
  let g = '<rect width="640" height="300" fill="#f6c89a"/><path d="M0 96Q160 70 320 92T640 84V190H0z" fill="#eba77e"/><path d="M0 128Q120 108 260 126T640 118V190H0z" fill="#d98a6e"/>';
  for (let k = 0; k < 18; k++) g += `<circle cx="${f(R() * 640)}" cy="${f(116 + R() * 46)}" r="${f(3 + R() * 5)}" fill="${k % 2 ? '#ffe29a' : '#ffd0a0'}" opacity=".6"/>`;
  for (let x = -14, k = 0; x < 660; x += 82 + (k % 3) * 9, k++){
    const w = 56 + (k % 2) * 12, h = 30 + (k % 3) * 7, y = 184 - h;
    g += `<path d="M${x} ${y}h${w}v${h}h-${w}z" fill="#a85a48"/><path d="M${x - 5} ${y + 2}L${x + w / 2} ${y - 17}L${x + w + 5} ${y + 2}z" fill="#8f3f3a"/><rect x="${f(x + w * .22)}" y="${y + 9}" width="${f(w * .56)}" height="11" rx="2" fill="#ffe0a0"/><circle cx="${x + 3}" cy="${y + 8}" r="3.6" fill="#e8443a"/><circle cx="${x + w - 3}" cy="${y + 8}" r="3.6" fill="#e8443a"/>`;
  }
  for (let x = 0, k = 0; x < 640; x += 32, k++) g += `<path d="M${x} 0h32v22a16 9 0 0 1 -32 0z" fill="${k % 2 ? '#fff1d8' : '#d8433b'}"/>`;
  g += '<path d="M0 0h640v6H0z" fill="#f2c14e"/>';
  for (let x = 32; x < 640; x += 64) g += lnRound(x, 24, 4.2, c, (x / 64 | 0) % 2 ? '#ffb13c' : '#e8443a', false);
  g += '<rect y="180" width="640" height="120" fill="#b9774a"/><rect y="180" width="640" height="13" fill="#8f5532"/><rect y="180" width="640" height="4" fill="#a86a42"/>';
  for (let y = 214; y < 300; y += 22) g += `<rect y="${y}" width="640" height="2" fill="#a3653c"/>`;
  for (let k = 0; k < 40; k++) g += `<circle cx="${f(R() * 640)}" cy="${f(200 + R() * 94)}" r="${f(.8 + R() * 1.8)}" fill="#fff3e0" opacity=".5"/>`;   // 撒在檯子上的麵粉
  return `<svg class="xgc-bg" viewBox="0 0 640 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${g}</svg>`;
}
function lgdPlay(k, done){
  const L = LGD_LV[k], orders = lgdOrders(L), fills = L.fills.split('');
  const o = gameShell(`包水餃・第 ${k + 1} 關`, `<div class="gm-body"><div class="xgc-field lgd-field">${lgdBg()}
      <div class="xgc-q" aria-hidden="true"></div>
      <div class="xgc-who"><img alt=""><p class="xgc-ord" aria-live="polite"></p><i class="xgc-say"></i></div>
      <div class="xgc-bar"><div class="xgc-cup lgd-skin"></div><div class="xgc-done" aria-label="包好的水餃"></div></div>
    </div>
    <div class="xgc-ctl"><span class="lgd-fills" role="group" aria-label="餡料">${fills.map(t => `<button class="btn sm xgc-t lgd-t" data-t="${t}" aria-pressed="false"><svg viewBox="-15 -10 30 20" aria-hidden="true">${lgdFill(t, 0, 0)}</svg>${LGD_FILL[t]}</button>`).join('')}</span>
      <button class="btn xgc-pour lgd-pinch">按住捏</button><button class="btn y xgc-go">端給牠</button></div>
    <p class="gm-tip">${LG_BY.dump.tip}</p></div>`);
  const who = o.querySelector('.xgc-who'), img = who.querySelector('img'), ord = o.querySelector('.xgc-ord'), say = o.querySelector('.xgc-say');
  const skin = o.querySelector('.lgd-skin'), made = o.querySelector('.xgc-done'), qEl = o.querySelector('.xgc-q'), st = o.querySelector('.gm-st');
  const pinch = o.querySelector('.lgd-pinch'), go = o.querySelector('.xgc-go');
  let i = 0, p = 0, cur = '', plate = [], right = 0, total = 0, holding = false, busy = false, last = performance.now(), sayT = 0;
  const speak = (t, cls, ms) => { clearTimeout(sayT); say.textContent = t; hopeKaoSafe(say); say.className = 'xgc-say on ' + cls; if (ms) sayT = setTimeout(() => say.classList.remove('on'), ms); };
  const paint = () => {
    skin.innerHTML = lgdSkin(p, cur);
    o.querySelectorAll('.lgd-t').forEach(b => { const on = cur === b.dataset.t; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
  };
  const next = () => {
    const r = orders[i];
    if (!r){ busy = true; setTimeout(() => { if (o.isConnected) done(right >= total ? 5 : right >= total - Math.max(1, Math.round(total * .25)) ? 4 : 3, `水餃端給 ${orders.length} 隻娃娃，包對 ${right}／${total} 顆`); }, REDUCE ? 200 : 500); return; }
    img.src = SPR[r.d]; img.alt = DOLL_NAME[r.d];
    ord.innerHTML = `<b>${DOLL_NAME[r.d]}</b>：${LGD_TMP.num[r.n]}${LGD_FILL[r.t]}水餃<span class="xgc-ic">${lgdOne(r.t).repeat(r.n)}</span>`;
    qEl.innerHTML = orders.slice(i + 1).map(x => `<img src="${SPR[x.d]}" alt="">`).join('');
    plate = []; made.innerHTML = ''; p = 0; cur = ''; busy = false; paint();
    who.classList.remove('in'); void who.offsetWidth; who.classList.add('in');
    st.textContent = `${i + 1}／${orders.length} 隻`;
  };
  const serve = () => {
    if (busy) return;
    const r = orders[i];
    if (!cur){ speak(LGD_NOFILL, 'soft', 1200); return; }
    if (p < .3){ speak(LGD_TMP.noPinch, 'soft', 1200); return; }
    plate.push({t: cur, ok: cur === r.t && lgdGood(p), bad: !lgdGood(p)});
    made.innerHTML = plate.map(z => lgdOne(z.t, z.bad)).join('');
    p = 0; cur = ''; holding = false; paint();
    if (plate.length < r.n){ speak(LGD_TMP.more(r.n - plate.length), 'soft', 1200); return; }   // 還沒包夠：先放旁邊的盤子
    busy = true;
    const n = plate.filter(z => z.ok).length, good = n === r.n;
    total += r.n; right += n;
    speak(good ? LGD_YES[r.d] : LGD_OK, good ? 'yes' : '');
    who.classList.remove('hop'); void who.offsetWidth; if (good && !REDUCE) who.classList.add('hop');
    setTimeout(() => { say.classList.remove('on'); i++; if (o.isConnected) next(); }, 2200);
  };
  const down = e => { e.preventDefault(); if (busy) return; if (!cur){ speak(LGD_NOFILL, 'soft', 1200); return; } holding = true; pinch.classList.add('on'); };
  const up = () => { holding = false; pinch.classList.remove('on'); };
  pinch.addEventListener('pointerdown', down); ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => pinch.addEventListener(ev, up));
  pinch.addEventListener('contextmenu', e => e.preventDefault());
  pinch.addEventListener('keydown', e => { if (e.key === ' ' || e.key === 'Enter'){ e.preventDefault(); if (!e.repeat) down(e); } });
  pinch.addEventListener('keyup', e => { if (e.key === ' ' || e.key === 'Enter') up(); });
  // 換餡：皮重新攤開（捏過頭也是點一下餡料重來）
  o.querySelectorAll('.lgd-t').forEach(b => b.addEventListener('click', () => { if (busy) return; cur = b.dataset.t; p = 0; paint(); }));
  go.addEventListener('click', serve);
  const tick = now => {
    if (!o.isConnected) return;
    const dt = Math.min(50, now - last) / 1000; last = now;
    if (holding && !busy && p < 1.08){ p = Math.min(1.08, p + dt * .5); paint(); }
    gmRaf = requestAnimationFrame(tick);
  };
  next();
  gmRaf = requestAnimationFrame(tick);
}
const hopeKaoSafe = el => { if (typeof hopeKao === 'function') hopeKao(el); };
LG_PLAY.dump = lgdPlay;
