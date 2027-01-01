/* 店裡的小互動（1224 第四批）：每間店一件可以自己動手的小事
   使用者 12/24 的計畫：「商店特色互動（咖啡拉花、烘焙、花束、冰淇淋、整理貨架、夜市）」。
   - 走進店裡，左下角多一顆小鈕：咖啡店「拉花」、麵包店「烤麵包」、花店「包花束」、冰淇淋店「疊冰淇淋」、書店「整理書架」、夜市「套圈圈」。
   - 每一件十幾秒做完，沒有分數、沒有失敗（烤焦、沒套中都只是一句話），不花幣、不給幣、不限次數。
   - 做出來的樣子記一筆，可以貼到回憶牆（js/wall.js 的「店裡做的」）：S.album.life.mk = {'cafe.heart': '第一次的日期|做過幾次'}，最多留 SP_MAX 種，滿了丟最舊的。
     album 在雲端規則的白名單裡；兩台合併留早的日期、多的次數（js/life.js 的 lifeMerge）。
   - 去朋友家沒有街，不會出現。離開店、關掉畫面時計時器都會停。排在 js/wall.js 後面。 */
const SP_MAX = 40;
const spLife = () => { const a = S.album = S.album || {}; return (a.life && typeof a.life === 'object' && !Array.isArray(a.life)) ? a.life : (a.life = {}); };
const spData = () => { const d = spLife(); if (!d.mk || typeof d.mk !== 'object' || Array.isArray(d.mk)) d.mk = {}; return d.mk; };
function spMade(key){
  const m = spData(), o = typeof m[key] === 'string' ? m[key].split('|') : null;
  m[key] = `${o ? o[0] : todayStr()}|${(o ? +o[1] || 1 : 0) + 1}`;
  const ks = Object.keys(m);
  if (ks.length > SP_MAX){ ks.sort((a, b) => String(m[a]).localeCompare(String(m[b]))); delete m[ks[0] === key ? ks[1] : ks[0]]; }
  save();
}
function spMerge(m, g){
  if (!g.mk || typeof g.mk !== 'object' || Array.isArray(g.mk)) return;
  if (!m.mk || typeof m.mk !== 'object' || Array.isArray(m.mk)) m.mk = {};
  Object.entries(g.mk).forEach(([k, v]) => {
    if (typeof v !== 'string') return;
    const a = typeof m.mk[k] === 'string' ? m.mk[k].split('|') : null, b = v.split('|');
    m.mk[k] = a ? `${a[0] < b[0] ? a[0] : b[0]}|${Math.max(+a[1] || 1, +b[1] || 1)}` : v;
  });
}

/* ---------- 畫 ---------- */
const SP_PAT = {heart: '愛心', leaf: '葉子', bear: '小熊', paw: '貓掌'};
const SP_SHAPE = {round: '圓麵包', star: '星星麵包', bear: '小熊麵包', heart: '愛心麵包'};
const SP_TOP = {sesame: '芝麻', choco: '巧克力豆', sugar: '糖霜', almond: '杏仁片'};
const SP_FL = {rose: ['玫瑰', '#f08aa8', '#ffd36e'], daisy: ['小雛菊', '#fff6ea', '#ffd36e'], tulip: ['鬱金香', '#ff8a66', '#ffd36e'], lav: ['薰衣草', '#b9a2e0', '#fff6ea'], sun: ['向日葵', '#ffd34d', '#9a6431'], blue: ['藍星花', '#9fb4ea', '#fff6ea']};
const SP_WRAP = {kraft: ['牛皮紙', '#d9b88a'], pink: ['粉紅紙', '#f9c6d4'], mint: ['薄荷綠紙', '#bfe3cf']};
const SP_ICE = {van: ['香草', '#fff3c9'], straw: ['草莓', '#f6a6c1'], choco: ['巧克力', '#8a5a45'], matcha: ['抹茶', '#a9cf8a'], mint: ['薄荷', '#a8e0d0'], mango: ['芒果', '#ffc64d']};
const SP_ICETOP = {none: '不加', sauce: '巧克力醬', rain: '彩色糖', cherry: '櫻桃'};
const SP_PRIZE = [['duck', '小鴨', '#ffd34d'], ['star', '星星', '#ff8a66'], ['candy', '糖果', '#f6a6c1']];
const spPatSVG = (p, r) => {
  const c = '#8a5a45', s = r / 16;
  const g = inner => `<g transform="translate(50 50) scale(${s.toFixed(2)})">${inner}</g>`;
  if (p === 'heart') return g(`<path d="M0 9C-14-1-9-12 0-5C9-12 14-1 0 9z" fill="none" stroke="${c}" stroke-width="2.2" stroke-linejoin="round"/><path d="M0 5C-7 0-5-6 0-2C5-6 7 0 0 5z" fill="${c}" opacity=".55"/>`);
  if (p === 'leaf') return g(`<path d="M0-12V12" stroke="${c}" stroke-width="2" stroke-linecap="round"/>${[-8, -3, 2, 7].map(y => `<path d="M0 ${y}C-7 ${y - 2}-9 ${y - 6}-8 ${y - 8}M0 ${y}C7 ${y - 2} 9 ${y - 6} 8 ${y - 8}" fill="none" stroke="${c}" stroke-width="1.8" stroke-linecap="round"/>`).join('')}`);
  if (p === 'bear') return g(`<circle cx="-8" cy="-8" r="4" fill="none" stroke="${c}" stroke-width="2"/><circle cx="8" cy="-8" r="4" fill="none" stroke="${c}" stroke-width="2"/><circle r="10" fill="none" stroke="${c}" stroke-width="2.2"/><circle cx="-3.5" cy="-2" r="1.3" fill="${c}"/><circle cx="3.5" cy="-2" r="1.3" fill="${c}"/><path d="M-2.5 3.5Q0 6 2.5 3.5" fill="none" stroke="${c}" stroke-width="1.6" stroke-linecap="round"/>`);
  return g(`<ellipse cx="0" cy="4" rx="7" ry="6" fill="${c}" opacity=".6"/>${[[-8, -4], [-3, -9], [3, -9], [8, -4]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.8" fill="${c}" opacity=".6"/>`).join('')}`);
};
const spCupSVG = (milk, pat) => { const r = 6 + milk * .22; return `<svg viewBox="0 0 100 100" aria-hidden="true"><ellipse cx="52" cy="56" rx="40" ry="40" fill="rgba(60,40,30,.14)"/><circle cx="50" cy="50" r="40" fill="#fffaf0"/><path d="M88 42a12 12 0 0 1 0 18" fill="none" stroke="#fffaf0" stroke-width="7" stroke-linecap="round"/><circle cx="50" cy="50" r="33" fill="#9a6a48"/><circle cx="50" cy="50" r="${r.toFixed(1)}" fill="#f6e6cf"/>${pat ? spPatSVG(pat, Math.max(8, r * .62)) : ''}</svg>`; };
const SP_BAKE = ['#f3e2bd', '#e2a85a', '#8a5a36'];   // 白白的、金黃、有點焦
const spBreadSVG = (shape, top, lv) => {
  const c = SP_BAKE[lv], d = lv === 2 ? '#5e3a22' : lv === 1 ? '#c98f56' : '#e0cda0';
  const body = shape === 'star' ? `<path d="M50 14l10 22 24 3-18 17 5 24-21-12-21 12 5-24-18-17 24-3z" fill="${c}" stroke="${d}" stroke-width="3" stroke-linejoin="round"/>`
    : shape === 'bear' ? `<circle cx="28" cy="26" r="11" fill="${c}" stroke="${d}" stroke-width="3"/><circle cx="72" cy="26" r="11" fill="${c}" stroke="${d}" stroke-width="3"/><circle cx="50" cy="54" r="32" fill="${c}" stroke="${d}" stroke-width="3"/><circle cx="40" cy="50" r="2.6" fill="#4a3a30"/><circle cx="60" cy="50" r="2.6" fill="#4a3a30"/><ellipse cx="50" cy="60" rx="5" ry="3.6" fill="${d}"/>`
    : shape === 'heart' ? `<path d="M50 84C12 56 22 20 50 38C78 20 88 56 50 84z" fill="${c}" stroke="${d}" stroke-width="3" stroke-linejoin="round"/>`
    : `<ellipse cx="50" cy="54" rx="36" ry="28" fill="${c}" stroke="${d}" stroke-width="3"/>`;
  const P = [[38, 40], [56, 36], [64, 52], [44, 58], [52, 70], [34, 54]];
  const t = top === 'sesame' ? P.map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="2.2" ry="1.2" fill="#fff6ea" transform="rotate(${x * 7} ${x} ${y})"/>`).join('')
    : top === 'choco' ? P.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.8" fill="#5e3a22"/>`).join('')
    : top === 'sugar' ? `<path d="M30 50q10-12 20-2t20-4" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".9"/>`
    : P.slice(0, 4).map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="4.4" ry="2.4" fill="#f6e6cf" stroke="#c98f56" stroke-width=".8" transform="rotate(${y * 5} ${x} ${y})"/>`).join('');
  return `<svg viewBox="0 0 100 100" aria-hidden="true"><ellipse cx="52" cy="88" rx="34" ry="5" fill="rgba(60,40,30,.14)"/>${body}${t}</svg>`;
};
const spFlower = (k, x, y, s) => { const [, c, m] = SP_FL[k]; const pet = k === 'tulip' ? `<path d="M-7-2C-8-12 0-14 0-6C0-14 8-12 7-2C6 6-6 6-7-2z" fill="${c}"/>` : k === 'lav' ? [-9, -5, -1, 3].map(v => `<ellipse cx="${v % 2 ? 2 : -2}" cy="${v}" rx="3.4" ry="2.6" fill="${c}"/>`).join('') : [0, 60, 120, 180, 240, 300].map(a => `<ellipse cx="0" cy="-6.5" rx="3.6" ry="5.6" fill="${c}" transform="rotate(${a})"/>`).join('') + `<circle r="3.4" fill="${m}"/>`; return `<g transform="translate(${x} ${y}) scale(${s})">${pet}</g>`; };
const spBouquetSVG = (fl, wrap) => {
  const w = (SP_WRAP[wrap] || SP_WRAP.kraft)[1], pos = [[50, 30, 1.5], [34, 38, 1.3], [66, 38, 1.3]];
  return `<svg viewBox="0 0 100 100" aria-hidden="true"><ellipse cx="52" cy="92" rx="26" ry="4" fill="rgba(60,40,30,.14)"/>${fl.map((k, i) => `<path d="M${pos[i][0]} ${pos[i][1]}L50 78" stroke="#6fae6a" stroke-width="2.4" stroke-linecap="round"/>`).join('')}<path d="M22 48L50 92L78 48L64 58L50 50L36 58z" fill="${w}"/><path d="M22 48L50 92L36 58z" fill="rgba(60,40,30,.1)"/><path d="M42 76q8 5 16 0" fill="none" stroke="#e5484d" stroke-width="3" stroke-linecap="round"/>${fl.map((k, i) => spFlower(k, pos[i][0], pos[i][1], pos[i][2])).join('')}</svg>`;
};
const spConeSVG = (sc, top) => {
  const n = sc.length, ys = [58, 42, 27];
  const scoops = sc.map((k, i) => `<circle cx="${50 + (i % 2 ? 2 : -1)}" cy="${ys[i]}" r="15" fill="${SP_ICE[k][1]}"/><path d="M${38 + (i % 2 ? 2 : -1)} ${ys[i] - 6}q5-6 12-5" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".5"/>`).join('');
  const ty = n ? ys[n - 1] - 13 : 60;
  const t = !n || top === 'none' ? '' : top === 'sauce' ? `<path d="M37 ${ty + 8}q4-10 13-10t13 10q-3 5-6 0t-7 2t-7-2t-6 0z" fill="#5e3a22"/>` : top === 'rain' ? [[42, 2, '#e5484d'], [50, -1, '#59b3b3'], [57, 3, '#ffd34d'], [46, 7, '#b9a2e0'], [54, 8, '#6fae6a']].map(([x, y, c]) => `<rect x="${x}" y="${ty + y}" width="5" height="2" rx="1" fill="${c}" transform="rotate(${x * 9} ${x} ${ty + y})"/>`).join('') : `<path d="M51 ${ty}q3-8 9-9" fill="none" stroke="#6fae6a" stroke-width="1.8" stroke-linecap="round"/><circle cx="50" cy="${ty + 1}" r="5" fill="#e5484d"/>`;
  return `<svg viewBox="0 0 100 110" aria-hidden="true"><path d="M33 66L50 106L67 66z" fill="#e2a85a"/><path d="M38 70l20 14M44 70l15 10M62 70L42 86M56 70L40 82" stroke="#c98f56" stroke-width="1.4"/>${scoops}${t}</svg>`;
};
const SP_BOOK_C = ['#e5786a', '#59b3b3', '#ffd34d', '#b9a2e0', '#6fae6a', '#f6a6c1'];
const spPrizeSVG = (k, c) => k === 'duck' ? `<ellipse cx="0" cy="2" rx="8" ry="6" fill="${c}"/><circle cx="5" cy="-5" r="4.6" fill="${c}"/><path d="M9-5l4 1.5-4 1.5z" fill="#ff8a66"/><circle cx="6" cy="-6" r=".9" fill="#4a3a30"/>` : k === 'star' ? `<path d="M0-9l2.6 5.6 6.2.8-4.6 4.2 1.2 6.2L0 3.800l-5.400 3L-4.200.600-8.800-3.600l6.200-.800z" fill="${c}"/>` : `<rect x="-6" y="-4" width="12" height="8" rx="4" fill="${c}"/><path d="M-6 0l-5-4v8zM6 0l5-4v8z" fill="${c}"/>`;

/* ---------- 每一件 ---------- */
let spK = '', spSt = null, spTm = 0;
const spStop = () => { clearInterval(spTm); spTm = 0; };
const spBtn = (a, v, label, on, dis) => `<button type="button" class="sp-b${on ? ' on' : ''}" data-sp="${a}" data-v="${v}" aria-pressed="${!!on}" ${dis ? 'disabled' : ''}>${label}</button>`;
const spWho = () => { try { const L = typeof stwInDolls === 'function' ? stwInDolls(stwIn) : []; return L.length ? L[Math.floor(Math.random() * L.length)] : ''; } catch (e) { return ''; } };
const spSay = (d, line, alone) => (d && DOLL_NAME[d] ? `${DOLL_NAME[d]}：「${line}」` : alone);
const SP = {
  cafe: {
    btn: '拉花', ttl: '咖啡拉花', init: () => ({step: 0, milk: 0, pat: ''}),
    view(s){
      if (s.step === 0) return {art: spCupSVG(s.milk, ''), msg: '按住「倒牛奶」，奶泡會慢慢變大，覺得夠了就放開。', ctl: `<button type="button" class="btn y sp-hold" data-sp="pour">倒牛奶</button>${s.milk >= 12 ? '<button type="button" class="btn" data-sp="next">夠了</button>' : ''}`};
      if (s.step === 1) return {art: spCupSVG(s.milk, s.pat), msg: '想拉什麼圖案？', ctl: Object.entries(SP_PAT).map(([k, n]) => spBtn('pat', k, n, s.pat === k)).join('') + (s.pat ? '<button type="button" class="btn y" data-sp="done">好了</button>' : '')};
      return {art: spCupSVG(s.milk, s.pat), msg: `${s.milk > 75 ? '奶泡滿滿的' : s.milk < 40 ? '小小一朵的' : ''}${SP_PAT[s.pat]}拉花做好了。<br>${spSay(s.who, s.milk > 75 ? '好大一朵，看起來好好喝' : '可以先拍照再喝嗎', '放在櫃台上，香香的。')}`, ctl: '<button type="button" class="btn y" data-sp="again">再做一杯</button>'};
    },
    on(a, v, s){
      if (a === 'pour'){ s.milk = Math.min(100, s.milk + 14); if (s.milk >= 100) s.step = 1; }
      else if (a === 'next' && s.milk >= 12) s.step = 1;
      else if (a === 'pat' && SP_PAT[v]) s.pat = v;
      else if (a === 'done' && s.pat){ s.step = 2; s.who = spWho(); spMade('cafe.' + s.pat); }
    },
    hold(s, draw){ spStop(); spTm = setInterval(() => { s.milk = Math.min(100, s.milk + 2.5); if (s.milk >= 100){ spStop(); s.step = 1; } draw(); }, 60); },
  },
  bakery: {
    btn: '烤麵包', ttl: '烤一個麵包', init: () => ({step: 0, shape: '', top: '', t: 0}),
    lv: t => (t < 22 ? 0 : t <= 42 ? 1 : 2),
    view(s){
      if (s.step === 0) return {art: spBreadSVG(s.shape || 'round', s.top || 'sesame', 0), msg: '先捏一個形狀，再撒上面的料。', ctl: `<div class="sp-grp">${Object.entries(SP_SHAPE).map(([k, n]) => spBtn('shape', k, n.replace('麵包', ''), s.shape === k)).join('')}</div><div class="sp-grp">${Object.entries(SP_TOP).map(([k, n]) => spBtn('top', k, n, s.top === k)).join('')}</div>${s.shape && s.top ? '<button type="button" class="btn y" data-sp="bake">送進烤箱</button>' : ''}`};
      if (s.step === 1) return {art: spBreadSVG(s.shape, s.top, this.lv(s.t)), msg: '烤箱裡的顏色慢慢變深，覺得可以了就拿出來。', ctl: `<div class="sp-bar" role="progressbar" aria-label="烤的程度" aria-valuemin="0" aria-valuemax="60" aria-valuenow="${Math.round(s.t)}"><i style="width:${(s.t / 60 * 100).toFixed(1)}%"></i></div><button type="button" class="btn y" data-sp="out">拿出來</button>`};
      const lv = this.lv(s.t);
      return {art: spBreadSVG(s.shape, s.top, lv), msg: `${['還白白的', '金黃金黃的', '邊邊有點焦的'][lv]}${SP_SHAPE[s.shape]}出爐了。<br>${spSay(s.who, ['軟軟的，我喜歡', '好香，可以吃一口嗎', '焦焦的地方最香'][lv], ['軟軟的，也很好吃。', '整間店都香香的。', '焦焦的地方最香。'][lv])}`, ctl: '<button type="button" class="btn y" data-sp="again">再烤一個</button>'};
    },
    on(a, v, s, draw){
      if (a === 'shape' && SP_SHAPE[v]) s.shape = v;
      else if (a === 'top' && SP_TOP[v]) s.top = v;
      else if (a === 'bake' && s.shape && s.top){ s.step = 1; s.t = 0; spStop(); spTm = setInterval(() => { s.t += 1; if (s.t >= 60){ s.t = 60; SP.bakery.on('out', '', s); } draw(); }, REDUCE ? 60 : 110); }
      else if (a === 'out' && s.step === 1){ spStop(); s.step = 2; s.who = spWho(); spMade('bakery.' + s.shape + '.' + this.lv(s.t)); }
    },
  },
  flower: {
    btn: '包花束', ttl: '包一束花', init: () => ({step: 0, fl: [], wrap: 'kraft'}),
    view(s){
      if (s.step === 0) return {art: spBouquetSVG(s.fl, s.wrap), msg: `挑三朵花（${s.fl.length}／3），再選包裝紙。`, ctl: `<div class="sp-grp">${Object.entries(SP_FL).map(([k, f]) => spBtn('fl', k, f[0], false, s.fl.length >= 3)).join('')}</div><div class="sp-grp">${Object.entries(SP_WRAP).map(([k, w]) => spBtn('wrap', k, w[0], s.wrap === k)).join('')}</div>${s.fl.length ? '<button type="button" class="btn" data-sp="undo">拿掉一朵</button>' : ''}${s.fl.length === 3 ? '<button type="button" class="btn y" data-sp="done">包起來</button>' : ''}`};
      return {art: spBouquetSVG(s.fl, s.wrap), msg: `${[...new Set(s.fl)].map(k => SP_FL[k][0]).join('、')}的花束包好了。<br>${spSay(s.who, '這束要送給誰？', '綁上紅色的緞帶，放在櫃台邊。')}`, ctl: '<button type="button" class="btn y" data-sp="again">再包一束</button>'};
    },
    on(a, v, s){
      if (a === 'fl' && SP_FL[v] && s.fl.length < 3) s.fl.push(v);
      else if (a === 'undo') s.fl.pop();
      else if (a === 'wrap' && SP_WRAP[v]) s.wrap = v;
      else if (a === 'done' && s.fl.length === 3){ s.step = 1; s.who = spWho(); spMade('flower.' + s.fl.join('+') + '.' + s.wrap); }
    },
  },
  ice: {
    btn: '疊冰淇淋', ttl: '疊一支冰淇淋', init: () => ({step: 0, sc: [], top: 'none'}),
    view(s){
      if (s.step === 0) return {art: spConeSVG(s.sc, s.top), msg: `一球一球疊上去，最多三球（${s.sc.length}／3）。`, ctl: `<div class="sp-grp">${Object.entries(SP_ICE).map(([k, f]) => spBtn('sc', k, f[0], false, s.sc.length >= 3)).join('')}</div><div class="sp-grp">${Object.entries(SP_ICETOP).map(([k, n]) => spBtn('top', k, n, s.top === k)).join('')}</div>${s.sc.length ? '<button type="button" class="btn" data-sp="undo">拿掉一球</button><button type="button" class="btn y" data-sp="done">好了</button>' : ''}`};
      return {art: spConeSVG(s.sc, s.top), msg: `${s.sc.map(k => SP_ICE[k][0]).join('、')}${s.sc.length > 1 ? `，${s.sc.length} 球疊在一起` : '一球'}${s.top !== 'none' ? `，上面加了${SP_ICETOP[s.top]}` : ''}。<br>${spSay(s.who, s.sc.length === 3 ? '疊這麼高，會不會倒？' : '看起來好好吃', '趁還沒融化，多看兩眼。')}`, ctl: '<button type="button" class="btn y" data-sp="again">再疊一支</button>'};
    },
    on(a, v, s){
      if (a === 'sc' && SP_ICE[v] && s.sc.length < 3) s.sc.push(v);
      else if (a === 'undo') s.sc.pop();
      else if (a === 'top' && SP_ICETOP[v]) s.top = v;
      else if (a === 'done' && s.sc.length){ s.step = 1; s.who = spWho(); spMade('ice.' + s.sc.join('+') + '.' + s.top); }
    },
  },
  book: {
    btn: '整理書架', ttl: '整理書架',
    init(){ let a = [0, 1, 2, 3, 4, 5]; do { a = a.map(x => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map(x => x[1]); } while (a.every((x, i) => x === i)); return {step: 0, a, sel: -1, n: 0}; },
    art(s){ return `<svg viewBox="0 0 100 100" aria-hidden="true"><rect x="6" y="80" width="88" height="6" rx="2" fill="#9a6431"/><rect x="6" y="14" width="88" height="4" rx="2" fill="#c98f56"/>${s.a.map((h, i) => { const hh = 26 + h * 7, x = 12 + i * 13; return `<rect x="${x}" y="${80 - hh}" width="11" height="${hh}" rx="1.6" fill="${SP_BOOK_C[h]}"${i === s.sel ? ' stroke="#23264a" stroke-width="2"' : ''}/><rect x="${x + 2}" y="${80 - hh + 5}" width="7" height="2.4" rx="1" fill="rgba(255,255,255,.7)"/>`; }).join('')}</svg>`; },
    view(s){
      if (s.step === 0) return {art: this.art(s), msg: '書被翻亂了。點兩本書交換位置，從矮排到高。', ctl: `<div class="sp-grp sp-books">${s.a.map((h, i) => spBtn('bk', i, `第 ${i + 1} 本`, s.sel === i)).join('')}</div>`};
      return {art: this.art(s), msg: `排好了，換了 ${s.n} 次。<br>${spSay(s.who, '這樣找書快多了', '書架整整齊齊的，看了很舒服。')}`, ctl: '<button type="button" class="btn y" data-sp="again">再弄亂一次</button>'};
    },
    on(a, v, s){
      if (a !== 'bk' || s.step) return;
      const i = +v; if (!(i >= 0 && i < 6)) return;
      if (s.sel < 0){ s.sel = i; return; }
      if (s.sel !== i){ [s.a[s.sel], s.a[i]] = [s.a[i], s.a[s.sel]]; s.n++; }
      s.sel = -1;
      if (s.a.every((x, k) => x === k)){ s.step = 1; s.who = spWho(); spMade('book.tidy'); }
    },
  },
  night: {
    btn: '套圈圈', ttl: '套圈圈', init: () => ({step: 0, x: 10, dir: 1, hit: -1, n: 0}),
    art(s){ return `<svg viewBox="0 0 100 100" aria-hidden="true"><rect x="4" y="74" width="92" height="8" rx="3" fill="#c94f4a"/><rect x="4" y="82" width="92" height="12" fill="#9a6431"/>${SP_PRIZE.map(([k, , c], i) => `<g transform="translate(${20 + i * 30} 62)"><rect x="-2" y="2" width="4" height="10" fill="#c98f56"/>${spPrizeSVG(k, c)}</g>`).join('')}<ellipse cx="${s.x.toFixed(1)}" cy="${s.step === 0 ? 22 : s.hit >= 0 ? 64 : 76}" rx="11" ry="${s.step === 0 ? 4 : 3.4}" fill="none" stroke="#ffd34d" stroke-width="3"/></svg>`; },
    view(s){
      if (s.step === 0) return {art: this.art(s), msg: '圈圈在上面來回，看準了按「丟」。丟幾次都可以。', ctl: '<button type="button" class="btn y" data-sp="toss">丟</button>'};
      return {art: this.art(s), msg: s.hit >= 0 ? `套中${SP_PRIZE[s.hit][1]}了。<br>${spSay(s.who, '好厲害，再一次', '攤子的小燈閃了一下。')}` : `差一點，圈圈滾到旁邊去了。<br>${spSay(s.who, '沒關係，再丟一次', '撿回來再丟一次。')}`, ctl: '<button type="button" class="btn y" data-sp="again">再丟一次</button>'};
    },
    start(s, draw){ spStop(); if (REDUCE){ s.x = 20 + Math.floor(Math.random() * 3) * 30 + (Math.random() < .5 ? 0 : 12); return; } spTm = setInterval(() => { s.x += s.dir * 2.2; if (s.x > 90){ s.x = 90; s.dir = -1; } if (s.x < 10){ s.x = 10; s.dir = 1; } draw(true); }, 40); },
    on(a, v, s){
      if (a !== 'toss' || s.step) return;
      spStop(); s.step = 1; s.n++; s.who = spWho();
      s.hit = [20, 50, 80].findIndex(c => Math.abs(c - s.x) <= 8);
      if (s.hit >= 0){ s.x = 20 + s.hit * 30; spMade('night.' + SP_PRIZE[s.hit][0]); }
    },
  },
};

/* ---------- 畫面 ---------- */
function spDraw(artOnly){
  const pg = document.getElementById('spPg'), g = SP[spK]; if (!pg || !g || !spSt) return;
  const v = g.view(spSt);
  pg.querySelector('.sp-art').innerHTML = v.art;
  if (artOnly === true) return;
  // 按住倒牛奶的時候只換圖，按鈕不重畫（重畫手指就放開了）
  if (pg.dataset.hold === '1' && spK === 'cafe' && spSt.step === 0) return;
  const foc = document.activeElement && pg.contains(document.activeElement) ? [document.activeElement.dataset.sp, document.activeElement.dataset.v] : null;
  pg.querySelector('.sp-msg').innerHTML = v.msg;
  pg.querySelector('.sp-ctl').innerHTML = v.ctl;
  const f = foc && [...pg.querySelectorAll('[data-sp]')].find(b => b.dataset.sp === foc[0] && (b.dataset.v || '') === (foc[1] || '') && !b.disabled);
  (f || pg.querySelector('.sp-ctl .btn.y') || pg.querySelector('[data-sp="close"]')).focus({preventScroll: true});
}
function spClose(){ spStop(); if (typeof spFreeStop === 'function') spFreeStop(); const pg = document.getElementById('spPg'); if (pg) pg.remove(); spK = ''; spSt = null; }
function spStart(){ const g = SP[spK]; spSt = g.init(); if (g.start) g.start(spSt, spDraw); spDraw(); }
function spOpen(k){
  if (VISIT || !SP[k]) return;
  spClose(); spK = k;
  const g = SP[k], pg = document.createElement('div');
  pg.id = 'spPg'; pg.className = 'sp'; pg.setAttribute('role', 'dialog'); pg.setAttribute('aria-modal', 'true'); pg.setAttribute('aria-label', g.ttl);
  pg.innerHTML = `<div class="sp-card"><div class="sp-hd"><b>${g.ttl}</b><button type="button" class="wl-x" data-sp="close" aria-label="關閉"><svg viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="2.400" stroke-linecap="round"><path d="M3 3l8 8M11 3l-8 8"/></svg></button></div>
    <div class="sp-art"></div><p class="sp-msg" aria-live="polite"></p><div class="sp-ctl"></div></div>`;
  screen.appendChild(pg);
  const endHold = () => { if (pg.dataset.hold === '1'){ pg.dataset.hold = ''; spStop(); spDraw(); } };
  pg.addEventListener('pointerdown', e => { const b = e.target.closest('.sp-hold'); if (b && spSt && spSt.step === 0 && g.hold){ pg.dataset.hold = '1'; pg.dataset.held = String(Date.now()); g.hold(spSt, spDraw); } });
  pg.addEventListener('pointerup', endHold); pg.addEventListener('pointercancel', endHold); pg.addEventListener('pointerleave', endHold);
  pg.addEventListener('click', e => {
    if (e.target === pg){ spClose(); return; }
    const b = e.target.closest('[data-sp]'); if (!b || b.disabled) return;
    const a = b.dataset.sp;
    if (a === 'close'){ spClose(); return; }
    if (g.free){ if (a === 'tool' && spFree) spFree.tool = b.dataset.v === 'pick' ? 'pick' : 'milk'; g.act(a === 'tool' ? 'toolset' : a, pg, b.dataset.v || ''); return; }
    if (a === 'again'){ spStart(); return; }
    if (a === 'pour' && pg.dataset.held){ const t0 = +pg.dataset.held; pg.dataset.held = ''; if (Date.now() - t0 > 260){ spDraw(); return; } }   // 剛剛是按住的：放開時的那一下不再多加
    g.on(a, b.dataset.v || '', spSt, spDraw); spDraw();
  });
  pg.addEventListener('keydown', e => { if (e.key === 'Escape'){ e.stopPropagation(); spClose(); } });
  if (g.free){ g.free(pg); return; }
  spStart();
}
// 店裡左下角的小鈕
if (typeof stwInPaint === 'function'){
  const prev = stwInPaint;
  stwInPaint = function(){
    const r = prev.apply(this, arguments);
    try {
      const box = document.querySelector('#stw .stw-in'), old = box && box.querySelector('.sp-go');
      if (old) old.remove();
      if (box && !box.hidden && !VISIT && SP[stwIn]) box.insertAdjacentHTML('beforeend', `<button type="button" class="btn sp-go" data-spgo="${stwIn}">${SP[stwIn].btn}</button>`);
    } catch (e) {}
    return r;
  };
  document.addEventListener('click', e => { const b = e.target.closest('[data-spgo]'); if (b) spOpen(b.dataset.spgo); });
}
{ const prev = typeof stwLeave === 'function' ? stwLeave : null; if (prev) stwLeave = function(){ spClose(); return prev.apply(this, arguments); }; }
{ const prev = typeof stwClose === 'function' ? stwClose : null; if (prev) stwClose = function(){ spClose(); return prev.apply(this, arguments); }; }

/* ---------- 拉花：真的用手指做（12/24 使用者：「都沒有互動感的很不療癒」，原本是選項按一按） ----------
   杯子就是畫布。手指按在咖啡上＝牛奶從那裡倒下去：按著不動奶泡慢慢變大，移動就拉出一條；倒的時候整杯的奶泡會慢慢往外流、杯子跟著手微微晃，有倒牛奶的聲音。
   換成牙籤：手指劃過去會把奶泡帶著走（把前一點的那一小塊抹到現在這一點），可以拉出愛心的尖、葉子的紋。
   沒有對錯、沒有步驟。牛奶倒到杯子滿就倒不下去了（還可以用牙籤），想重來就重來。鍵盤：方向鍵移動、空白鍵倒／劃。 */
let spFree = null;
function spFreeStop(){
  const f = spFree; if (!f) return; spFree = null;
  cancelAnimationFrame(f.raf); f.pourOff();
  try { if (f.snd){ f.snd.src.stop(); f.snd.g.disconnect(); } } catch (e) {}
}
SP.cafe.free = function(pg){
  spFreeStop();
  const N = 360, R = 150, C = N / 2;
  pg.classList.add('sp-freepg');
  pg.querySelector('.sp-art').innerHTML = `<div class="sp-cup"><i class="sp-handle"></i><canvas width="${N}" height="${N}" tabindex="0" role="img" aria-label="咖啡杯。手指按在咖啡上倒牛奶，換成牙籤可以拉線。鍵盤用方向鍵移動、空白鍵倒"></canvas><span class="sp-steam" aria-hidden="true"><i></i><i></i><i></i></span></div>`;
  const cv = pg.querySelector('canvas'), x = cv.getContext('2d');
  const foam = document.createElement('canvas'); foam.width = foam.height = N; const fx = foam.getContext('2d');
  const tmp = document.createElement('canvas'); tmp.width = tmp.height = N; const tx = tmp.getContext('2d');
  const f = spFree = {tool: 'milk', down: false, px: C, py: C, lx: C, ly: C, used: 0, max: 7.5, t: 0, raf: 0, done: false, snd: null, moved: 0, who: '', pourOff(){}};
  // 倒牛奶的聲音：細細的水聲，按著才有
  const pourOn = () => {
    try {
      if (typeof music === 'undefined' || !music.sfxOn || !music.sfxOn()) return;
      if (!f.snd){
        const ac = music.ctx(), out = music.sfxNode(.5, 1); if (!ac || !out) return;
        const n = Math.floor(ac.sampleRate * 2), b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
        const src = ac.createBufferSource(); src.buffer = b; src.loop = true;
        const bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1500; bp.Q.value = 1.4;
        const g = ac.createGain(); g.gain.value = 0; src.connect(bp); bp.connect(g); g.connect(out); src.start();
        f.snd = {ac, src, g, bp};
      }
      const s = f.snd; s.g.gain.cancelScheduledValues(s.ac.currentTime); s.g.gain.setTargetAtTime(f.tool === 'milk' ? .07 : 0, s.ac.currentTime, .06);
    } catch (e) {}
  };
  f.pourOff = () => { try { if (f.snd) f.snd.g.gain.setTargetAtTime(0, f.snd.ac.currentTime, .08); } catch (e) {} };
  const paint = () => {
    x.clearRect(0, 0, N, N);
    x.save(); x.beginPath(); x.arc(C, C, R, 0, 7); x.clip();
    const g = x.createRadialGradient(C - 30, C - 40, 20, C, C, R); g.addColorStop(0, '#a8744e'); g.addColorStop(.75, '#8a5a3a'); g.addColorStop(1, '#6e442a');
    x.fillStyle = g; x.fillRect(0, 0, N, N);
    x.drawImage(foam, 0, 0);
    x.globalAlpha = .16; x.fillStyle = '#fff'; x.beginPath(); x.ellipse(C - 54, C - 70, 46, 22, -.6, 0, 7); x.fill(); x.globalAlpha = 1;   // 一點反光
    x.restore();
    if (f.down && !f.done){ x.fillStyle = f.tool === 'milk' ? 'rgba(255,255,255,.9)' : '#5e3a22'; x.beginPath(); x.arc(f.px, f.py, f.tool === 'milk' ? 5 : 3, 0, 7); x.fill(); }
  };
  const clampIn = (px, py) => { const dx = px - C, dy = py - C, d = Math.hypot(dx, dy), m = R - 6; return d > m ? [C + dx / d * m, C + dy / d * m] : [px, py]; };
  const bar = () => { const b = pg.querySelector('.sp-milk i'); if (b) b.style.width = Math.max(0, (1 - f.used / f.max) * 100).toFixed(1) + '%'; const m = pg.querySelector('.sp-msg'); if (m && !f.done && f.used >= f.max && m.dataset.s !== 'full'){ m.dataset.s = 'full'; m.textContent = '牛奶倒完了，杯子滿滿的。可以用牙籤再拉一拉，或是按「好了」。'; } };
  let last = performance.now();
  const loop = now => {
    if (spFree !== f) return;
    const dt = Math.min(.05, (now - last) / 1000); last = now; f.t += dt;
    if (f.down && !f.done){
      if (f.tool === 'milk' && f.used < f.max){
        f.used += dt;
        // 整杯的奶泡慢慢往外流：把奶泡那一層放大一點點再蓋回去
        tx.clearRect(0, 0, N, N); tx.drawImage(foam, 0, 0);
        fx.clearRect(0, 0, N, N); const k = 1 + dt * .03; fx.drawImage(tmp, f.px - f.px * k, f.py - f.py * k, N * k, N * k);
        // 手指這裡倒下去：一圈圈疊上去，中間最白
        const steps = Math.max(1, Math.ceil(Math.hypot(f.px - f.lx, f.py - f.ly) / 5));
        for (let i = 1; i <= steps; i++){
          const sx = f.lx + (f.px - f.lx) * i / steps, sy = f.ly + (f.py - f.ly) * i / steps, r = 21 + Math.sin(f.t * 9) * 2;
          const gg = fx.createRadialGradient(sx, sy, 0, sx, sy, r); gg.addColorStop(0, 'rgba(255,250,240,.5)'); gg.addColorStop(.6, 'rgba(250,238,220,.26)'); gg.addColorStop(1, 'rgba(246,230,207,0)');
          fx.fillStyle = gg; fx.beginPath(); fx.arc(sx, sy, r, 0, 7); fx.fill();
        }
        bar();
      } else if (f.tool === 'pick'){
        // 牙籤：把前一點的奶泡（或咖啡）抹到現在這一點，一小步一小步帶過去
        const d = Math.hypot(f.px - f.lx, f.py - f.ly), steps = Math.ceil(d / 3);
        for (let i = 1; i <= steps; i++){
          const ax = f.lx + (f.px - f.lx) * (i - 1) / steps, ay = f.ly + (f.py - f.ly) * (i - 1) / steps, bx = f.lx + (f.px - f.lx) * i / steps, by = f.ly + (f.py - f.ly) * i / steps, w = 9;
          const soft = (c, cx, cy, op) => { const m = c.createRadialGradient(cx, cy, 0, cx, cy, w); m.addColorStop(0, 'rgba(0,0,0,.85)'); m.addColorStop(.55, 'rgba(0,0,0,.6)'); m.addColorStop(1, 'rgba(0,0,0,0)'); c.save(); c.globalCompositeOperation = op; c.fillStyle = m; c.beginPath(); c.arc(cx, cy, w, 0, 7); c.fill(); c.restore(); };
          tx.clearRect(0, 0, w * 2, w * 2); tx.drawImage(foam, ax - w, ay - w, w * 2, w * 2, 0, 0, w * 2, w * 2); soft(tx, w, w, 'destination-in');   // 前一點的那一小塊，邊緣淡掉
          soft(fx, bx, by, 'destination-out'); fx.drawImage(tmp, 0, 0, w * 2, w * 2, bx - w, by - w, w * 2, w * 2);
        }
        f.moved += d;
      }
      f.lx = f.px; f.ly = f.py;
      const cup = pg.querySelector('.sp-cup'); if (cup && !REDUCE) cup.style.transform = `translate(${((f.px - C) * .025).toFixed(2)}px,${((f.py - C) * .025).toFixed(2)}px) rotate(${((f.px - C) * .012).toFixed(2)}deg)`;
    }
    paint();
    f.raf = requestAnimationFrame(loop);
  };
  const at = e => { const r = cv.getBoundingClientRect(); return clampIn((e.clientX - r.left) / r.width * N, (e.clientY - r.top) / r.height * N); };
  cv.addEventListener('pointerdown', e => { if (f.done) return; e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch (err) {} [f.px, f.py] = at(e); f.lx = f.px; f.ly = f.py; f.down = true; pourOn(); { const m = pg.querySelector('.sp-msg'); if (m && m.dataset.s === 'hint'){ m.dataset.s = ''; m.textContent = '手指按在咖啡上，牛奶就從那裡倒下去。按著不動會變大，慢慢移動會拉出一條。'; } } if (f.tool === 'milk' && f.used < f.max && navigator.vibrate) try { navigator.vibrate(8); } catch (err) {} });
  cv.addEventListener('pointermove', e => { if (f.down) [f.px, f.py] = at(e); });
  const up = () => { if (!f.down) return; f.down = false; f.pourOff(); const cup = pg.querySelector('.sp-cup'); if (cup) cup.style.transform = ''; };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up); cv.addEventListener('lostpointercapture', up);
  cv.addEventListener('keydown', e => {
    const d = {ArrowLeft: [-12, 0], ArrowRight: [12, 0], ArrowUp: [0, -12], ArrowDown: [0, 12]}[e.key];
    if (d){ e.preventDefault(); [f.px, f.py] = clampIn(f.px + d[0], f.py + d[1]); if (!f.down){ f.lx = f.px; f.ly = f.py; } }
    else if (e.key === ' ' && !f.done){ e.preventDefault(); if (!f.down){ f.down = true; f.lx = f.px; f.ly = f.py; pourOn(); } }
  });
  cv.addEventListener('keyup', e => { if (e.key === ' ') up(); });
  f.ui = () => {
    const m = pg.querySelector('.sp-msg'); m.dataset.s = '';
    if (f.done){
      m.innerHTML = `你的拉花做好了。<br>${spSay(f.who, f.moved > 300 ? '這是你畫的嗎？好厲害' : '白白的一朵，看起來好好喝', '熱熱的，還在冒煙。')}`;
      pg.querySelector('.sp-ctl').innerHTML = '<button type="button" class="btn y" data-sp="again">再做一杯</button>';
    } else {
      m.textContent = f.tool === 'milk' ? '手指按在咖啡上，牛奶就從那裡倒下去。按著不動會變大，慢慢移動會拉出一條。' : '用牙籤劃過奶泡，可以把它拉出尖尖的角或紋路。';
      pg.querySelector('.sp-ctl').innerHTML = `<div class="sp-milk" role="progressbar" aria-label="還有多少牛奶"><i></i></div><div class="sp-grp">${spBtn('tool', 'milk', '牛奶', f.tool === 'milk')}${spBtn('tool', 'pick', '牙籤', f.tool === 'pick')}</div><button type="button" class="btn" data-sp="again">重來</button><button type="button" class="btn y" data-sp="done">好了</button>`;
      bar();
    }
    pg.classList.toggle('sp-done', f.done);
  };
  f.ui(); paint(); f.raf = requestAnimationFrame(loop);
};
SP.cafe.act = function(a, pg){
  const f = spFree; if (!f) return;
  if (a === 'again'){ SP.cafe.free(pg); return; }
  if (a === 'toolset'){ f.ui(); const n = pg.querySelector(`[data-sp="tool"][data-v="${f.tool}"]`); if (n) n.focus({preventScroll: true}); return; }
  if (a === 'done' && !f.done){
    if (f.used < .15){ const m = pg.querySelector('.sp-msg'); m.textContent = '杯子裡還只有咖啡。先用手指按在咖啡上，倒一點牛奶。'; m.dataset.s = 'hint'; return; }
    f.done = true; f.down = false; f.pourOff(); f.who = spWho(); spMade('cafe.free');
    try { if (typeof music !== 'undefined' && music.chime) music.chime(2); } catch (e) {}
    f.ui(); const n = pg.querySelector('[data-sp="again"]'); if (n) n.focus({preventScroll: true});
  }
};

/* ---------- 回憶牆：店裡做的 ---------- */
function spCard(key){
  const p = key.split('.'), ic = s => `<span class="wl-ic">${s}</span>`;
  try {
    if (p[0] === 'cafe' && p[1] === 'free') return {img: ic(spCupSVG(70, 'heart')), t: '在咖啡店自己拉了一杯花。'};
    if (p[0] === 'cafe' && SP_PAT[p[1]]) return {img: ic(spCupSVG(60, p[1])), t: `在咖啡店拉了一杯${SP_PAT[p[1]]}。`};
    if (p[0] === 'bakery' && SP_SHAPE[p[1]]) return {img: ic(spBreadSVG(p[1], 'sesame', +p[2] || 0)), t: `烤了一個${['白白的', '金黃的', '有點焦的'][+p[2] || 0]}${SP_SHAPE[p[1]]}。`};
    if (p[0] === 'flower'){ const fl = p[1].split('+').filter(k => SP_FL[k]).slice(0, 3); if (fl.length) return {img: ic(spBouquetSVG(fl, p[2])), t: `包了一束${[...new Set(fl)].map(k => SP_FL[k][0]).join('、')}。`}; }
    if (p[0] === 'ice'){ const sc = p[1].split('+').filter(k => SP_ICE[k]).slice(0, 3); if (sc.length) return {img: ic(spConeSVG(sc, p[2])), t: `疊了 ${sc.length} 球冰淇淋：${sc.map(k => SP_ICE[k][0]).join('、')}。`}; }
    if (p[0] === 'book') return {img: ic(SP.book.art({a: [0, 1, 2, 3, 4, 5], sel: -1})), t: '把書店的書架排整齊了。'};
    if (p[0] === 'night'){ const z = SP_PRIZE.find(x => x[0] === p[1]); if (z) return {img: ic(`<svg viewBox="-14 -14 28 28">${spPrizeSVG(z[0], z[2])}</svg>`), t: `在夜市套中了${z[1]}。`}; }
  } catch (e) {}
  return null;
}
if (typeof WALL_SRC !== 'undefined') WALL_SRC.mk = ['店裡做的', () => Object.entries(spData()).map(([k, v]) => { const c = spCard(k); return c && typeof v === 'string' ? {id: k, img: c.img, t: c.t, d: v.split('|')[0]} : null; }).filter(Boolean)];
