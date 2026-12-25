/* 每月回顧、回憶牆貼照片（1224 第四批）
   一、這個月的小窩：從小屋地圖最下面打開。把原本就記著日期的事按月份排出來，不另外存任何東西：
       來到小窩的娃娃（S.album.met）、做完的小事（S.album.cards）、一起拍照的日子（S.album.photos）、第一次吃到的東西（S.album.ate）、
       小發現和花園裡看到的（S.album.life.eggs、yseen）、店裡做的（life.mk）、手作（life.diy）、做給娃娃的（life.gift）。
       可以往前翻到第一隻娃娃來的那個月。沒有獎勵、沒有比較、沒有「達成幾項」，空的月份只寫一句慢慢來。
   二、回憶牆貼照片：拍照預覽多一顆「貼到回憶牆」。照片縮成小張，只存在這台裝置（localStorage 的 shubingNest.wallph，最多 RC_PH_MAX 張），
       不進存檔、不上傳雲端（跟拍立得本來就不上傳一樣）。牆上只記是哪一張；換一台裝置時那張小卡先不畫，回到原本的裝置還在原位。
   排在 js/diy.js 後面。 */
const RC_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"><rect x="3.500" y="5" width="17" height="15" rx="2.500"/><path d="M3.500 10h17M8 3v4M16 3v4M8 14h3M8 17h6"/></svg>';
const rcYm = d => { const m = /^(\d{4})-(\d\d)/.exec(String(d || '')); return m ? m[1] + '-' + m[2] : ''; };
const rcMd = d => { const m = /^\d{4}-(\d\d)-(\d\d)/.exec(String(d || '')); return m ? `${+m[1]}月${+m[2]}日` : ''; };
const rcLife = () => (S.album && S.album.life && typeof S.album.life === 'object' ? S.album.life : {});
// 一個月裡的每一類：[標題, [{t 文字, d 日期}]]
const rcMonth = ym => rcGroups(d => rcYm(d) === ym);
// inM(日期) 說要不要這一天的。js/timeline.js 的時間軸、那年今天也用這一份
function rcGroups(inM){
  const A = S.album || {}, L = rcLife(), out = [];
  const add = (ttl, rows) => { rows = rows.filter(r => r && inM(r.d)).sort((a, b) => (a.d < b.d ? -1 : 1)); if (rows.length) out.push([ttl, rows]); };
  add('來到小窩', Object.entries(A.met || {}).filter(([d]) => DOLL_NAME[d]).map(([d, t]) => ({t: `${DOLL_NAME[d]}來了`, d: t, who: [d]})));
  add('做完的小事', Object.entries(A.cards || {}).map(([id, t]) => { const e = typeof EVENTS !== 'undefined' && EVENTS.find(x => x.id === id); return e && e.end ? {t: e.end, d: t, who: e.d || []} : null; }));
  { const days = {}; Object.entries(A.photos || {}).forEach(([d, a]) => { if (DOLL_NAME[d] && Array.isArray(a)) a.forEach(t => { if (typeof t === 'string') (days[t] = days[t] || []).push(d); }); });
    add('一起拍照', Object.entries(days).map(([t, ds]) => ({t: `和${typeof andJoin === 'function' ? andJoin(ds.map(d => DOLL_NAME[d])) : ds.map(d => DOLL_NAME[d]).join('、')}拍了照`, d: t, who: ds}))); }
  // 旅行：同一趟（第八格的 id 一樣）的娃娃寫在同一筆。更早的在旅行相簿（js/keep.js 搬到雲端），這裡只列主存檔有的
  if (typeof TV_PLACES !== 'undefined'){
    const trips = {};
    Object.entries((A.tv && A.tv.log) || {}).forEach(([d, l]) => { if (DOLL_NAME[d] && Array.isArray(l)) l.forEach((x, i) => { if (typeof x !== 'string') return; const c = x.split('|'); if (!TV_PLACES[c[1]]) return; const k = c[7] || d + i; (trips[k] = trips[k] || {d: c[0], p: c[1], who: []}).who.push(d); }); });
    add('旅行回來', Object.values(trips).map(t => ({t: `${andJoin(t.who.map(d => DOLL_NAME[d]))}從${TV_PLACES[t.p].name}回來`, d: t.d, who: t.who})));
  }
  add('去朋友家過夜', Object.entries(A.trips || {}).flatMap(([d, l]) => (DOLL_NAME[d] && Array.isArray(l) ? l : []).filter(x => typeof x === 'string').map(x => ({t: `${DOLL_NAME[d]}去朋友家過夜`, d: x.split('|')[0], who: [d]}))));
  add('第一次吃到', Object.entries(A.ate || {}).map(([k, v]) => { const x = typeof v === 'string' ? v.split('|') : []; const nm = typeof fedName === 'function' ? fedName(k) : ''; return nm && x[1] ? {t: `${DOLL_NAME[x[0]] ? DOLL_NAME[x[0]] : '你'}第一次吃${nm}`, d: x[1], who: DOLL_NAME[x[0]] ? [x[0]] : []} : null; }));
  add('小發現', [...(typeof SC_EGGS !== 'undefined' ? Object.entries(L.eggs || {}).map(([k, t]) => (SC_EGGS[k] ? {t: SC_EGGS[k][0], d: t} : null)) : []), ...(typeof GD_SEEN !== 'undefined' ? Object.entries(L.yseen || {}).map(([k, t]) => (GD_SEEN[k] ? {t: GD_SEEN[k][0], d: t} : null)) : [])]);
  add('店裡做的', typeof spCard === 'function' ? Object.entries(L.mk || {}).map(([k, v]) => { const c = spCard(k); return c && typeof v === 'string' ? {t: c.t.replace(/。$/, ''), d: v.split('|')[0]} : null; }) : []);
  add('手作', typeof diyItem === 'function' ? (Array.isArray(L.diy) ? L.diy : []).map(x => { const it = diyItem(x); return it ? {t: it.t.replace(/。$/, ''), d: it.d} : null; }) : []);
  add('做給娃娃的', typeof DIY_GIFT !== 'undefined' ? Object.entries(L.gift || {}).map(([d, v]) => (DIY_GIFT[d] && DOLL_NAME[d] && typeof v === 'string' ? {t: `做給${DOLL_NAME[d]}的${diyGiftName(d, v)}`, d: v.split('|')[2], who: [d]} : null)) : []);
  return out;
}
// 可以翻的月份：第一隻娃娃來的那個月到這個月
function rcMonths(){
  const now = rcYm(todayStr()), first = Object.values((S.album && S.album.met) || {}).map(rcYm).filter(Boolean).sort()[0] || now, L = [];
  let [y, m] = (first < now ? first : now).split('-').map(Number);
  for (let i = 0; i < 240; i++){ const k = y + '-' + String(m).padStart(2, '0'); L.push(k); if (k >= now) break; if (++m > 12){ m = 1; y++; } }
  return L;
}
let rcCur = '', rcAll = new Set();   // rcAll：按了「看全部」的那幾類，換月份就收回去
function rcOpen(ym){
  if (VISIT) return;
  const M = rcMonths(), now = M[M.length - 1];
  rcCur = ym && M.includes(ym) ? ym : now;
  const i = M.indexOf(rcCur), G = rcMonth(rcCur), n = G.reduce((a, g) => a + g[1].length, 0), [y, m] = rcCur.split('-');
  const body = G.length ? G.map(([ttl, rows]) => `<div class="al-sec">${ttl}　${rows.length}</div>` + rows.slice(0, rcAll.has(ttl) ? rows.length : 6).map(r => `<div class="al-cd rc-cd">${r.who && r.who.length ? `<span class="fa">${r.who.slice(0, 3).filter(d => SPR[d]).map(d => `<img src="${SPR[d]}" alt="">`).join('')}</span>` : '<span class="fa rc-dot"></span>'}<p>${r.t}</p><small>${rcMd(r.d)}</small></div>`).join('') + (rows.length > 6 ? `<button type="button" class="btn sm rc-allb" data-rcall="${ttl}">${rcAll.has(ttl) ? '收起來' : `看全部 ${rows.length} 件`}</button>` : '')).join('')
    : `<p class="al-em">${rcCur === now ? '這個月還沒有記下什麼。慢慢來，想到再來看。' : '這個月沒有記下什麼。'}</p>`;
  openSheet(`<div class="hd">${RC_ICON}<span>${rcCur === now ? '這個月的小窩' : '那個月的小窩'}</span></div>
    <div class="rc-nav"><button type="button" class="btn sm" data-rc="${i > 0 ? M[i - 1] : ''}" ${i > 0 ? '' : 'disabled'} aria-label="上個月">‹</button><b>${+y} 年 ${+m} 月</b><button type="button" class="btn sm" data-rc="${i < M.length - 1 ? M[i + 1] : ''}" ${i < M.length - 1 ? '' : 'disabled'} aria-label="下個月">›</button></div>
    <div class="rc-bd">${typeof tlTop === 'function' ? tlTop(rcCur === now) : ''}${n ? `<p class="rc-sum">這個月記下了 ${n} 件事。</p>` : ''}${body}</div>`);
  if (typeof evOpen !== 'undefined') evOpen = false; if (typeof alOpen !== 'undefined') alOpen = false;
}
if (typeof mapOpen === 'function'){
  const prev = mapOpen;
  mapOpen = function(){
    const r = prev.apply(this, arguments);
    const hm = document.querySelector('#sheet .hm');
    if (hm && !VISIT && !hm.querySelector('[data-rcopen]')){
      const h = `<button type="button" class="btn gd-in" data-rcopen="1">${RC_ICON}<span>這個月的小窩</span></button>`, g = hm.querySelector('[data-dyopen]') || hm.querySelector('[data-wlopen]') || hm.querySelector('[data-setopen]');
      if (g) g.insertAdjacentHTML('afterend', h); else hm.insertAdjacentHTML('beforeend', h);
      // 地圖最下面的鈕變多了：回憶牆、手作桌、這個月、小發現四顆收成兩排（這個檔最後載入，前面幾個檔的鈕都已經插好）
      const four = ['[data-wlopen]', '[data-dyopen]', '[data-rcopen]', '[data-scopen]'].map(s => hm.querySelector(s)).filter(Boolean);
      if (four.length > 1 && !hm.querySelector('.hm-two')){ const box = document.createElement('div'); box.className = 'hm-two'; four[0].before(box); four.forEach(b => box.appendChild(b)); }
    }
    return r;
  };
  document.getElementById('sheet').addEventListener('click', e => {
    if (e.target.closest('[data-rcopen]')){ rcAll.clear(); rcOpen(); return; }
    const al = e.target.closest('[data-rcall]'); if (al){ const k = al.dataset.rcall; if (!rcAll.delete(k)) rcAll.add(k); rcOpen(rcCur); const n = [...document.querySelectorAll('#sheet [data-rcall]')].find(x => x.dataset.rcall === k); if (n) n.focus({preventScroll: true}); return; }
    const b = e.target.closest('[data-rc]'); if (b && !b.disabled && b.dataset.rc){ rcAll.clear(); rcOpen(b.dataset.rc); const f = document.querySelector('#sheet [data-rc]:not([disabled])'); if (f) f.focus({preventScroll: true}); }
  });
}

/* ---------- 回憶牆貼照片 ---------- */
// 12/25：以前這台裝置的帳號和訪客共用一包（RC_PH_K），滿了會把別人牆上的擠掉。現在一個帳號一包、訪客一包；
// 舊的那一包：自己牆上有貼的搬過來（rcPhMove），認不出是誰的原樣留著，不刪
const RC_PH_K = 'shubingNest.wallph', RC_PH_MAX = 8;
const rcPhKey = u => RC_PH_K + (u ? '.u.' + u : '.g');
const rcPhUid = () => (typeof acctUid === 'function' ? acctUid() : '');
function rcPhRead(k){ try { const o = JSON.parse(localStorage.getItem(k) || '{}'); return o && typeof o === 'object' && !Array.isArray(o) ? o : {}; } catch (e) { return {}; } }
function rcPhWrite(k, o){ try { if (Object.keys(o).length) localStorage.setItem(k, JSON.stringify(o)); else localStorage.removeItem(k); return true; } catch (e) { return false; } }
let rcPhMoved = false;
function rcPhMove(u){
  if (rcPhMoved || (typeof VISIT !== 'undefined' && VISIT)) return; rcPhMoved = true;
  const old = rcPhRead(RC_PH_K), mine = Object.keys(old).filter(id => rcPhOnWall(id)); if (!mine.length) return;
  const own = rcPhRead(rcPhKey(u)), rest = Object.assign({}, old);
  mine.forEach(id => { if (!own[id]) own[id] = old[id]; delete rest[id]; });
  // 先縮小舊的、再寫新的，空間才夠；新的寫不進去就把舊的放回去
  if (!rcPhWrite(RC_PH_K, rest)) return;
  if (!rcPhWrite(rcPhKey(u), own)) rcPhWrite(RC_PH_K, old);
}
function rcPhAll(){ const u = rcPhUid(); rcPhMove(u); return rcPhRead(rcPhKey(u)); }
function rcPhPut(o){ return rcPhWrite(rcPhKey(rcPhUid()), o); }
// 訪客的進度帶進帳號（js/account.js 的 adoptGuest）：訪客那一包的照片跟著過去
function rcPhAdopt(u){
  if (!u) return;
  rcPhMove('');
  const g = rcPhRead(rcPhKey('')); if (!Object.keys(g).length) return;
  if (rcPhWrite(rcPhKey(u), Object.assign({}, g, rcPhRead(rcPhKey(u))))) rcPhWrite(rcPhKey(''), {});
}
const rcPhOnWall = id => typeof wallList === 'function' && wallList().some(n => n.k === 'ph' && n.id === id);
// 把拍好的那張縮小、存起來、貼上牆。回 '' 成功，不然回原因
function rcPhPin(canvas){
  if (typeof wallList !== 'function') return '回憶牆還沒準備好';
  const W = wallList(); if (W.length >= WALL_MAX) return `回憶牆貼滿 ${WALL_MAX} 張了，先拿下一張`;
  const all = rcPhAll(), ids = Object.keys(all);
  if (ids.length >= RC_PH_MAX){
    const free = ids.filter(id => !rcPhOnWall(id)).sort()[0];
    if (!free) return `照片最多貼 ${RC_PH_MAX} 張，先從回憶牆拿下一張`;
    delete all[free];
  }
  let u = '';
  try { const w = 240, h = Math.round(w * canvas.height / canvas.width), c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(canvas, 0, 0, w, h); u = c.toDataURL('image/jpeg', .72); } catch (e) {}
  if (!/^data:image\/jpeg/.test(u)) return '這張照片存不下來';
  const id = 'p' + Date.now().toString(36);
  all[id] = {u, d: todayStr()};
  if (!rcPhPut(all)) return '這台裝置的空間不夠，存不下來';
  const i = W.length;
  W.push({k: 'ph', id, x: Math.max(14, Math.min(86, 20 + (i % 3) * 30)), y: Math.max(12, Math.min(88, 14 + (Math.floor(i / 3) % 6) * 15)), r: (i * 37 % 9) - 4}); save();
  return '';
}
if (typeof WALL_SRC !== 'undefined') WALL_SRC.ph = ['拍的照片（只在這台裝置）', () => Object.entries(rcPhAll()).filter(([, v]) => v && typeof v.u === 'string' && /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(v.u)).sort((a, b) => (a[0] < b[0] ? 1 : -1)).map(([id, v]) => ({id, img: `<span class="wl-pho"><img src="${v.u}" alt=""></span>`, t: '那天拍的照片', d: v.d}))];
if (typeof photoPreview === 'function'){
  const prev = photoPreview;
  photoPreview = async function(shot, opt){
    const o = await prev.apply(this, arguments);
    try {
      if (o && !VISIT && opt && opt.again && shot && shot.canvas && typeof wallList === 'function'){
        const row = o.querySelector('.row'), b = document.createElement('button');
        b.className = 'btn ph-wall'; b.textContent = '貼到回憶牆';
        b.onclick = () => { const why = rcPhPin(shot.canvas); if (why){ toast(why); return; } b.disabled = true; b.textContent = '貼上去了'; toast('貼到回憶牆了，在小屋地圖最下面'); };
        row.appendChild(b);
      }
    } catch (e) {}
    return o;
  };
}
