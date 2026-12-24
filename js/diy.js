/* 手作桌（1224 第四批）：自己動手做小東西，還有做給每一隻娃娃的專屬小物
   使用者 12/24 的計畫：「DIY 製作」「娃娃專屬物品」。娃娃已經有兩件專屬家具（原本的、陪伴滿 14 天的 js/buddy.js），
   所以這裡的專屬物品不是再送一件家具，是「你親手做給牠的小東西」：不用等天數、不用幣，想做就做，想換花色就再做一次。
   - 從小屋地圖最下面打開「手作桌」。三種：
       押花書籤：從花園收過的花裡挑一到三朵（S.yard.fl，花不會被用掉）＋紙的顏色。還沒收過花的時候會說去哪裡收。
       小旗子：挑三個顏色和花樣，串成一串。隨時可以做。
       給娃娃的小東西：來過小窩的娃娃各有一樣（薯餅的小抱枕、蛋黃哥的眼罩……），挑顏色和花樣。
   - 做好的書籤、旗子收在「做好的」，最多 DIY_MAX 件，可以丟掉；都可以貼到回憶牆（js/wall.js 的「手作」「做給娃娃的」）。
   - 做給娃娃的：相簿那一隻的頁面多一行；牠在房間裡醒著的時候，偶爾會把它拿出來看一下、說一句（一次一隻，隔很久）。
   - 存檔：S.album.life.diy = ['mark|rose+daisy|1|2026-12-24', …]（種類|材料|樣式|日期）、S.album.life.gift = {娃娃: '顏色|花樣|日期'}。
     都是字串，album 在雲端規則的白名單裡。兩台合併：diy 兩邊都留（去掉一樣的、最多 DIY_MAX）；gift 留日期新的。
   去朋友家不能開。排在 js/shopplay.js 後面。 */
const DIY_MAX = 12;
const DIY_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3.500l3 3-2.500 2.500-3-3zM9 6.500l9.500 9.500a2.100 2.100 0 0 1-3 3L6 9.500"/><path d="M14 4.500h6.500v6.500"/></svg>';
const DIY_COL = [['#f08aa8', '粉紅'], ['#ffd34d', '黃'], ['#7ec8a4', '綠'], ['#8fb8ea', '藍'], ['#b9a2e0', '紫'], ['#ff9e6a', '橘']];
const DIY_PAT = ['素色', '條紋', '點點'];
const DIY_PAPER = [['#fffaf0', '米白'], ['#fde3dc', '淡粉'], ['#e4f0e2', '淡綠'], ['#e3ecf8', '淡藍']];
// 每一隻的小東西：[名字, 形狀, 收到時說的, 平常拿出來時說的]
const DIY_GIFT = {
  sloth: ['小抱枕', '<rect x="6" y="10" width="28" height="20" rx="7"/>', '軟軟的，我要抱著發呆。', '抱著它，可以發呆更久。'],
  egg: ['眼罩', '<path d="M4 20c0-8 8-9 16-5c8-4 16-3 16 5s-8 9-16 5c-8 4-16 3-16-5z"/>', '戴上去就看不到要做的事了。', '眼罩戴好，誰都不要叫我。'],
  dog: ['小領巾', '<path d="M5 10h30L20 34z"/>', '我要戴著去巡邏。', '領巾有沒有歪？幫我看一下。'],
  moodeng: ['小球', '<circle cx="20" cy="20" r="13"/>', '這顆是我的，誰都不准搶。', '球呢？喔，在這裡。'],
  nyanko: ['小魚布偶', '<path d="M5 20c6-10 18-10 24 0l7-6v12l-7-6c-6 10-18 10-24 0z"/>', '布做的啊。不能吃，但是還可以。', '這條魚我先保管。'],
  dino: ['小披風', '<path d="M12 6h16l8 28H4z"/>', '穿上去就會飛了吧！', '披風借我飛一下。'],
  snoopy: ['小圍巾', '<path d="M4 12h32v8h-4v14h-8V20H4z"/>', '圍上它，很適合站在屋頂上。', '圍巾要讓風吹起來才好看。'],
  piggy: ['小錢包', '<path d="M6 13h28v17a4 4 0 0 1-4 4H10a4 4 0 0 1-4-4zM6 13l14 9 14-9"/>', '裡面是空的。算了，手工的比較值錢。', '錢包我有收好，不用擔心。'],
  platy: ['小帽子', '<path d="M10 25a10 10 0 0 1 20 0h6v4H4v-4z"/>', '戴……好了嗎？有戴好嗎？', '帽子好像戴反了，沒關係。'],
};
const diyLife = () => { const a = S.album = S.album || {}; return (a.life && typeof a.life === 'object' && !Array.isArray(a.life)) ? a.life : (a.life = {}); };
const diyList = () => { const d = diyLife(); if (!Array.isArray(d.diy)) d.diy = []; d.diy = d.diy.filter(x => typeof x === 'string'); return d.diy; };
const diyGifts = () => { const d = diyLife(); if (!d.gift || typeof d.gift !== 'object' || Array.isArray(d.gift)) d.gift = {}; return d.gift; };
function diyMerge(m, g){
  if (Array.isArray(g.diy)){ const a = Array.isArray(m.diy) ? m.diy : []; m.diy = [...new Set([...a, ...g.diy].filter(x => typeof x === 'string'))].slice(-DIY_MAX); }
  if (g.gift && typeof g.gift === 'object' && !Array.isArray(g.gift)){
    if (!m.gift || typeof m.gift !== 'object' || Array.isArray(m.gift)) m.gift = {};
    Object.entries(g.gift).forEach(([d, v]) => { if (typeof v === 'string' && (typeof m.gift[d] !== 'string' || v.split('|')[2] > m.gift[d].split('|')[2])) m.gift[d] = v; });
  }
}

/* ---------- 畫 ---------- */
let diyN = 0;
function diyFill(c, p){
  const id = 'dyp' + (diyN++);
  if (p === 1) return [`<defs><pattern id="${id}" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><rect width="8" height="8" fill="${c}"/><rect width="3.2" height="8" fill="rgba(255,255,255,.6)"/></pattern></defs>`, `url(#${id})`];
  if (p === 2) return [`<defs><pattern id="${id}" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="8" height="8" fill="${c}"/><circle cx="4" cy="4" r="1.7" fill="rgba(255,255,255,.75)"/></pattern></defs>`, `url(#${id})`];
  return ['', c];
}
const diyCol = i => (DIY_COL[+i] || DIY_COL[0])[0];
function diyGiftSVG(d, c, p){
  const g = DIY_GIFT[d]; if (!g) return '';
  const [defs, fill] = diyFill(diyCol(c), +p || 0);
  return `<svg viewBox="0 0 40 40" aria-hidden="true">${defs}<g transform="translate(1.2 1.6)" fill="rgba(60,40,30,.16)">${g[1]}</g><g fill="${fill}" stroke="rgba(60,40,30,.28)" stroke-width="1" stroke-linejoin="round">${g[1]}</g></svg>`;
}
const diyGiftName = (d, v) => { const [, p] = String(v).split('|'); return `${+p ? DIY_PAT[+p] + '的' : ''}${DIY_GIFT[d][0]}`; };
function diyFlagSVG(cols, p){
  const n = 5, parts = [];
  let defs = '';
  for (let i = 0; i < n; i++){ const [d, f] = diyFill(diyCol(cols[i % cols.length]), +p || 0); defs += d; const x = 8 + i * 17, y = 14 + Math.sin((i + .5) / n * Math.PI) * 9; parts.push(`<path d="M${x} ${y.toFixed(1)}h14l-7 17z" fill="${f}" stroke="rgba(60,40,30,.2)" stroke-width=".8"/>`); }
  return `<svg viewBox="0 0 100 50" aria-hidden="true">${defs}<path d="M3 10Q50 34 97 10" fill="none" stroke="#9a6431" stroke-width="1.6" stroke-linecap="round"/>${parts.join('')}</svg>`;
}
const diyFlowers = () => (typeof YD_FLOWERS === 'undefined' || !S.yard || !S.yard.fl ? [] : Object.keys(YD_FLOWERS).filter(k => S.yard.fl[k] > 0));
const diyMarkHTML = (fl, paper) => `<span class="dy-mark" style="background:${(DIY_PAPER[+paper] || DIY_PAPER[0])[0]}"><i></i>${fl.filter(k => typeof YD_FLOWERS !== 'undefined' && YD_FLOWERS[k]).map(k => `<span>${ydFlowerSVG(k, 3)}</span>`).join('')}</span>`;
// 一件做好的東西：{k, art, t, d}
function diyItem(s){
  const [k, parts, style, d] = String(s).split('|'), ps = (parts || '').split('+').filter(Boolean);
  try {
    if (k === 'mark'){ const fl = ps.filter(x => typeof YD_FLOWERS !== 'undefined' && YD_FLOWERS[x]).slice(0, 3); if (fl.length) return {k, art: diyMarkHTML(fl, style), t: `${[...new Set(fl)].map(x => YD_FLOWERS[x].name).join('、')}的押花書籤。`, d}; }
    if (k === 'flag' && ps.length) return {k, art: diyFlagSVG(ps.slice(0, 3), style), t: `${+style ? DIY_PAT[+style] + '的' : ''}小旗子，${[...new Set(ps.slice(0, 3))].map(i => (DIY_COL[+i] || DIY_COL[0])[1]).join('、')}色。`, d};
  } catch (e) {}
  return null;
}

/* ---------- 畫面 ---------- */
let diyTab = 'mark', diySt = null;
const diyReset = () => { diySt = {fl: [], paper: 0, cols: [0, 1, 3], pat: 0, doll: '', c: 0, p: 0, done: ''}; };
const diyB = (a, v, label, on, dis) => `<button type="button" class="sp-b${on ? ' on' : ''}" data-dy="${a}" data-v="${v}" aria-pressed="${!!on}" ${dis ? 'disabled' : ''}>${label}</button>`;
const diySw = (a, L, cur) => `<div class="sp-grp">${L.map(([c, n], i) => `<button type="button" class="dy-sw${cur === i ? ' on' : ''}" data-dy="${a}" data-v="${i}" aria-pressed="${cur === i}" aria-label="${n}" style="background:${c}"></button>`).join('')}</div>`;
function diyView(){
  const s = diySt, full = diyList().length >= DIY_MAX;
  const fullMsg = `做好的已經有 ${DIY_MAX} 件了，先到「做好的」丟掉一件。`;
  if (diyTab === 'mark'){
    const own = diyFlowers();
    if (!own.length) return {art: diyMarkHTML([], 0), msg: '押花要用花園收過的花。<br>去花園種一朵，開了以後收下來，再回來做。', ctl: ''};
    if (s.done) return {art: diyItem(s.done).art, msg: `做好了：${diyItem(s.done).t}<br>收在「做好的」，也可以貼到回憶牆。`, ctl: '<button type="button" class="btn y" data-dy="again">再做一個</button>'};
    return {art: diyMarkHTML(s.fl, s.paper), msg: full ? fullMsg : `挑一到三朵花（${s.fl.length}／3），再選紙的顏色。花不會被用掉。`, ctl: `<div class="sp-grp">${own.map(k => diyB('fl', k, YD_FLOWERS[k].name, false, s.fl.length >= 3)).join('')}</div>${diySw('paper', DIY_PAPER, s.paper)}${s.fl.length ? '<button type="button" class="btn" data-dy="undo">拿掉一朵</button>' : ''}${s.fl.length && !full ? '<button type="button" class="btn y" data-dy="make">壓好，做成書籤</button>' : ''}`};
  }
  if (diyTab === 'flag'){
    if (s.done) return {art: diyItem(s.done).art, msg: `做好了：${diyItem(s.done).t}<br>收在「做好的」，也可以貼到回憶牆。`, ctl: '<button type="button" class="btn y" data-dy="again">再做一串</button>'};
    return {art: diyFlagSVG(s.cols, s.pat), msg: full ? fullMsg : '三面旗子各挑一個顏色，再選花樣。', ctl: [0, 1, 2].map(i => `<div class="sp-grp dy-row"><span>第 ${i + 1} 面</span>${DIY_COL.map(([c, n], j) => `<button type="button" class="dy-sw${s.cols[i] === j ? ' on' : ''}" data-dy="col${i}" data-v="${j}" aria-pressed="${s.cols[i] === j}" aria-label="第 ${i + 1} 面：${n}" style="background:${c}"></button>`).join('')}</div>`).join('') + `<div class="sp-grp">${DIY_PAT.map((n, i) => diyB('pat', i, n, s.pat === i)).join('')}</div>${full ? '' : '<button type="button" class="btn y" data-dy="make">串起來</button>'}`};
  }
  if (diyTab === 'gift'){
    const L = DOLLS.filter(d => S.album.met && S.album.met[d] && DIY_GIFT[d]);
    if (!L.length) return {art: '', msg: '還沒有娃娃來小窩。等第一隻來了，再做東西給牠。', ctl: ''};
    if (!s.doll || !L.includes(s.doll)) s.doll = L[0];
    const g = DIY_GIFT[s.doll], had = diyGifts()[s.doll];
    if (s.done) return {art: `<span class="dy-give">${dollPic(s.doll)}${diyGiftSVG(s.doll, s.c, s.p)}</span>`, msg: `${diyGiftName(s.doll, s.done)}送給${DOLL_NAME[s.doll]}了。<br>${DOLL_NAME[s.doll]}：「${g[2]}」`, ctl: '<button type="button" class="btn y" data-dy="again">再做給別隻</button>'};
    return {art: diyGiftSVG(s.doll, s.c, s.p), msg: `做給${DOLL_NAME[s.doll]}的${g[0]}。${had ? `牠現在有一個${diyGiftName(s.doll, had)}，再做一次會換成新的。` : '挑顏色和花樣。'}`,
      ctl: `<div class="sp-grp dy-dolls">${L.map(d => `<button type="button" class="dy-d${s.doll === d ? ' on' : ''}" data-dy="doll" data-v="${d}" aria-pressed="${s.doll === d}" aria-label="${DOLL_NAME[d]}的${DIY_GIFT[d][0]}${diyGifts()[d] ? '，做過了' : ''}"><img src="${SPR[d]}" alt="">${diyGifts()[d] ? '<i></i>' : ''}</button>`).join('')}</div>${diySw('c', DIY_COL, s.c)}<div class="sp-grp">${DIY_PAT.map((n, i) => diyB('p', i, n, s.p === i)).join('')}</div><button type="button" class="btn y" data-dy="make">做好，送給${DOLL_NAME[s.doll]}</button>`};
  }
  const L = diyList().map((x, i) => [diyItem(x), i]).filter(x => x[0]);
  return {art: '', msg: L.length ? `做好的 ${L.length}／${DIY_MAX} 件。丟掉以後，回憶牆上貼的那一張也會跟著不見。` : '還沒有做好的東西。做一個書籤或一串小旗子，會收在這裡。', ctl: `<div class="dy-list">${L.map(([it, i]) => `<div class="dy-it"><span class="dy-th">${it.art}</span><span class="dy-tx">${it.t}</span><button type="button" class="btn sm" data-dy="del" data-v="${i}" aria-label="丟掉：${it.t}">丟掉</button></div>`).join('')}</div>`};
}
function diyDraw(){
  const pg = document.getElementById('diyPg'); if (!pg) return;
  const v = diyView(), foc = document.activeElement && pg.contains(document.activeElement) ? [document.activeElement.dataset.dy, document.activeElement.dataset.v] : null;
  pg.querySelectorAll('.dy-tabs button').forEach(b => { const on = b.dataset.v === diyTab; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
  const art = pg.querySelector('.sp-art'); art.innerHTML = v.art; art.hidden = !v.art;
  pg.querySelector('.sp-msg').innerHTML = v.msg;
  pg.querySelector('.sp-ctl').innerHTML = v.ctl;
  const f = foc && [...pg.querySelectorAll('[data-dy]')].find(b => b.dataset.dy === foc[0] && (b.dataset.v || '') === (foc[1] || '') && !b.disabled);
  if (f) f.focus({preventScroll: true});
}
function diyClose(){ const pg = document.getElementById('diyPg'); if (pg) pg.remove(); }
function diyOpen(tab){
  if (VISIT) return;
  diyClose(); $('#sheet').hidden = true; diyReset(); if (tab) diyTab = tab;
  const pg = document.createElement('div');
  pg.id = 'diyPg'; pg.className = 'sp dy'; pg.setAttribute('role', 'dialog'); pg.setAttribute('aria-modal', 'true'); pg.setAttribute('aria-label', '手作桌');
  pg.innerHTML = `<div class="sp-card"><div class="sp-hd">${DIY_ICON}<b>手作桌</b><button type="button" class="wl-x" data-dy="close" aria-label="關閉"><svg viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="2.400" stroke-linecap="round"><path d="M3 3l8 8M11 3l-8 8"/></svg></button></div>
    <div class="dy-tabs">${[['mark', '押花書籤'], ['flag', '小旗子'], ['gift', '給娃娃'], ['list', '做好的']].map(([k, n]) => `<button type="button" data-dy="tab" data-v="${k}">${n}</button>`).join('')}</div>
    <div class="sp-art"></div><p class="sp-msg" aria-live="polite"></p><div class="sp-ctl"></div></div>`;
  screen.appendChild(pg);
  pg.addEventListener('click', e => {
    if (e.target === pg){ diyClose(); return; }
    const b = e.target.closest('[data-dy]'); if (!b || b.disabled) return;
    const a = b.dataset.dy, v = b.dataset.v || '', s = diySt, t = todayStr();
    if (a === 'close'){ diyClose(); return; }
    if (a === 'tab'){ diyTab = v; diyReset(); }
    else if (a === 'again'){ const d = s.doll; diyReset(); diySt.doll = d; }
    else if (a === 'fl' && s.fl.length < 3 && diyFlowers().includes(v)) s.fl.push(v);
    else if (a === 'undo') s.fl.pop();
    else if (a === 'paper') s.paper = +v || 0;
    else if (/^col[012]$/.test(a)) s.cols[+a[3]] = +v || 0;
    else if (a === 'pat') s.pat = +v || 0;
    else if (a === 'doll' && DIY_GIFT[v]){ s.doll = v; const h = diyGifts()[v]; if (h){ const x = h.split('|'); s.c = +x[0] || 0; s.p = +x[1] || 0; } }
    else if (a === 'c') s.c = +v || 0;
    else if (a === 'p') s.p = +v || 0;
    else if (a === 'del'){ const L = diyList(); if (L[+v] !== undefined){ L.splice(+v, 1); save(); } }
    else if (a === 'make'){
      if (diyTab === 'gift' && DIY_GIFT[s.doll]){ s.done = `${s.c}|${s.p}|${t}`; diyGifts()[s.doll] = s.done; save(); }
      else if (diyList().length < DIY_MAX){
        const str = diyTab === 'mark' && s.fl.length ? `mark|${s.fl.join('+')}|${s.paper}|${t}` : diyTab === 'flag' ? `flag|${s.cols.join('+')}|${s.pat}|${t}` : '';
        if (str){ const L = diyList(); if (!L.includes(str)) L.push(str); s.done = str; save(); }
      }
    }
    diyDraw();
  });
  pg.addEventListener('keydown', e => { if (e.key === 'Escape'){ e.stopPropagation(); diyClose(); } });
  diyDraw();
  pg.querySelector('[data-dy="close"]').focus({preventScroll: true});
}
if (typeof mapOpen === 'function'){
  const prev = mapOpen;
  mapOpen = function(){
    const r = prev.apply(this, arguments);
    const hm = document.querySelector('#sheet .hm');
    if (hm && !VISIT && !hm.querySelector('[data-dyopen]')){
      const h = `<button type="button" class="btn gd-in" data-dyopen="1">${DIY_ICON}<span>手作桌</span></button>`, g = hm.querySelector('[data-wlopen]') || hm.querySelector('[data-scopen]') || hm.querySelector('[data-setopen]');
      if (g) g.insertAdjacentHTML('afterend', h); else hm.insertAdjacentHTML('beforeend', h);
    }
    return r;
  };
  document.getElementById('sheet').addEventListener('click', e => { if (e.target.closest('[data-dyopen]')) diyOpen(); });
}

/* ---------- 做給娃娃的：相簿多一行、偶爾拿出來看 ---------- */
if (typeof albumPage === 'function'){
  const prev = albumPage;
  albumPage = function(d){
    const h = prev.apply(this, arguments), v = DIY_GIFT[d] && S.album.met && S.album.met[d] ? diyGifts()[d] : '';
    if (typeof v !== 'string' || !v) return h;
    const [c, p, t] = v.split('|'), m = /^\d{4}-(\d\d)-(\d\d)/.exec(t || '');
    return h + `<div class="al-sec">你做給牠的</div><div class="al-cd dy-al"><span class="dy-th">${diyGiftSVG(d, c, p)}</span><p>${diyGiftName(d, v)}</p><small>${m ? `${+m[1]}月${+m[2]}日` : ''}</small></div>`;
  };
}
let diyShowAt = Date.now() + 40000;
function diyShow(force){
  try {
    if (VISIT || (typeof page !== 'undefined' && page !== 'room') || document.hidden) return false;
    if (!force && (Date.now() < diyShowAt || (typeof roamPaused === 'function' && roamPaused()) || (typeof skitOn !== 'undefined' && skitOn) || room.querySelector('.dy-hold'))) return false;
    const G = diyGifts(), L = (typeof roamDolls === 'function' ? roamDolls() : []).filter(i => items.includes(i) && !i.guest && typeof G[i.id] === 'string' && DIY_GIFT[i.id] && !(typeof asleep === 'function' && asleep(i.id)));
    diyShowAt = Date.now() + (90 + Math.random() * 120) * 1000;
    if (!L.length) return false;
    const it = L[Math.floor(Math.random() * L.length)], el = elFor(it); if (!el) return false;
    const [c, p] = G[it.id].split('|'), sp = document.createElement('span');
    sp.className = 'dy-hold'; sp.innerHTML = diyGiftSVG(it.id, c, p); el.appendChild(sp);
    setTimeout(() => sp.remove(), 6500);
    if (typeof roamSay === 'function') roamSay(it, DIY_GIFT[it.id][3]);
    return true;
  } catch (e) { return false; }
}
setInterval(() => { if (!document.hidden) diyShow(); }, 15000);

/* ---------- 回憶牆 ---------- */
if (typeof WALL_SRC !== 'undefined'){
  WALL_SRC.dy = ['手作', () => diyList().map(x => { const it = diyItem(x); return it ? {id: x, img: `<span class="wl-ic dy-wi">${it.art}</span>`, t: it.t, d: it.d} : null; }).filter(Boolean)];
  WALL_SRC.kp = ['做給娃娃的', () => Object.entries(diyGifts()).filter(([d, v]) => DIY_GIFT[d] && DOLL_NAME[d] && typeof v === 'string').map(([d, v]) => { const x = v.split('|'); return {id: d, img: `<span class="wl-ic">${diyGiftSVG(d, x[0], x[1])}</span>`, t: `做給${DOLL_NAME[d]}的${diyGiftName(d, v)}。`, d: x[2]}; })];
}
