/* 回憶牆（1224 第三批）：一面可以自己貼、自己排的軟木板
   使用者 12/24：「新增可以自由佈置的回憶牆或紀念板，串接現有的照片、相簿……節慶紀念及花園訪客照片。支援拖曳排列、替換、移除及收藏」。
   - 從小屋地圖最下面打開。最多貼 WALL_MAX 張小卡，拖著排位置，點一張可以「換一張」或「拿下來」。
   - 小卡的內容都來自原本就記著的東西，不另外存一份：娃娃來小窩的那一天（S.album.met）、做完的小事（S.album.cards）、
     看過的小劇場和選的結局（S.album.skit.s）、花園的小客人（S.yard.gs）、收過的花（S.yard.fl）、小發現和花園裡看到的（S.album.life.eggs、yseen）。
     牆上只記「哪一種的哪一個、貼在哪裡」：S.album.life.wall = [{k, id, x, y, r}]（album 在雲端規則的白名單裡）。
   - 拍立得照片沒有存在小窩裡（只存到手機相簿，js/photo.js），朋友的明信片在信箱裡會自己收掉，所以第三批不貼這兩種。
     第四批起：拍照預覽可以把那一張縮小貼上來（js/recap.js，只存在這台裝置）；另外多了「店裡做的」「手作」「做給娃娃的」三種來源（js/shopplay.js、js/diy.js）。
   - 兩台合併：牆上有東西的那一邊為準；兩邊都有就合在一起：帳號裡的位置照舊，這台多的補在後面，最多 WALL_MAX 張（wallMerge，js/life.js 的 lifeMerge 會叫）。
   沒有幣、沒有任務。去朋友家時不能開。排在 js/garden.js 後面。 */
const WALL_MAX = 16;
const WALL_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"><rect x="3.500" y="4.500" width="17" height="15" rx="2.500"/><path d="M7.500 9h4v4h-4zM14 10.500h3M14 14h3M7.500 16h4"/></svg>';
const wallLife = () => { const a = S.album = S.album || {}; return (a.life && typeof a.life === 'object' && !Array.isArray(a.life)) ? a.life : (a.life = {}); };
const wallList = () => { const d = wallLife(); if (!Array.isArray(d.wall)) d.wall = []; return d.wall; };
function wallMerge(m, g){
  if (!Array.isArray(g.wall) || !g.wall.length) return;
  const l = Array.isArray(m.wall) ? m.wall : [], has = new Set(l.map(n => n && n.k + '|' + n.id));
  m.wall = l.concat(JSON.parse(JSON.stringify(g.wall.filter(n => n && !has.has(n.k + '|' + n.id))))).slice(0, Math.max(WALL_MAX, l.length));
}
const wallDate = s => { const m = /^\d{4}-(\d\d)-(\d\d)/.exec(String(s || '')); return m ? `${+m[1]}月${+m[2]}日` : ''; };
const wallFace = L => `<span class="wl-fa">${L.slice(0, 3).map(d => `<img src="${SPR[d]}" alt="">`).join('')}</span>`;
const WALL_STAR = '<span class="wl-ic"><svg viewBox="0 0 24 24"><path d="M12 2.500l2.700 6 6.300.700-4.700 4.300 1.300 6.300L12 16.600l-5.600 3.200 1.300-6.300L3 9.200l6.300-.700z" fill="#ffd34d"/></svg></span>';
// 每一種怎麼列、怎麼畫。all() 回 [{id, img, t, d}]
const WALL_SRC = {
  dl: ['娃娃來的那一天', () => Object.entries((S.album && S.album.met) || {}).filter(([d]) => DOLL_NAME[d] && SPR[d]).map(([d, t]) => ({id: d, img: wallFace([d]), t: `${DOLL_NAME[d]}來小窩了。`, d: t}))],
  ev: ['做完的小事', () => Object.entries((S.album && S.album.cards) || {}).map(([id, t]) => { const e = EVENTS.find(x => x.id === id); return e && e.end ? {id, img: wallFace(e.d || []), t: e.end, d: t} : null; }).filter(Boolean)],
  sk: ['小劇場', () => { const a = (S.album && S.album.skit && S.album.skit.s) || {}; return Object.keys(a).map(id => { const sc = typeof SKITS !== 'undefined' && SKITS.find(x => x.id === id); const t = sc && typeof skitEndText === 'function' ? skitEndText(sc) : ''; return t ? {id, img: wallFace(sc.cast), t, d: ''} : null; }).filter(Boolean); }],
  yg: ['花園的小客人', () => Object.keys((S.yard && S.yard.gs) || {}).filter(g => typeof YD_GUESTS !== 'undefined' && YD_GUESTS[g]).map(g => ({id: g, img: `<span class="wl-ic">${YD_GUESTS[g].svg()}</span>`, t: `${YD_GUESTS[g].name}${YD_GUESTS[g].say}`, d: ''}))],
  fl: ['收過的花', () => Object.keys((S.yard && S.yard.fl) || {}).filter(k => typeof YD_FLOWERS !== 'undefined' && YD_FLOWERS[k] && S.yard.fl[k] > 0).map(k => ({id: k, img: `<span class="wl-ic">${ydFlowerSVG(k, 3)}</span>`, t: `花圃裡開過的${YD_FLOWERS[k].name}。`, d: ''}))],
  eg: ['小發現', () => [...(typeof SC_EGGS !== 'undefined' ? Object.entries(SC_EGGS).map(([k, e]) => [k, e, (wallLife().eggs || {})[k]]) : []), ...(typeof GD_SEEN !== 'undefined' ? Object.entries(GD_SEEN).map(([k, e]) => ['y_' + k, e, (wallLife().yseen || {})[k]]) : [])].filter(x => x[2]).map(([id, e, t]) => ({id, img: WALL_STAR, t: e[2], d: t}))],
};
const wallFind = (k, id) => { try { return WALL_SRC[k] ? WALL_SRC[k][1]().find(x => x.id === id) || null : null; } catch (e) { return null; } };
const WALL_GONE = '<span class="wl-ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.800" stroke-linecap="round" stroke-linejoin="round" opacity=".45"><rect x="4" y="5" width="16" height="14" rx="2.500" stroke-dasharray="3 3"/></svg></span>';
let wallSel = -1, wallSwap = -1;
function wallNoteHTML(n, i){
  // 來源不見了（照片在另一台裝置、資料被清掉）：留一張空的在原位，可以換一張或拿下來；來源回來了就照原本的畫
  const c = wallFind(n.k, n.id) || {img: WALL_GONE, t: n.k === 'ph' ? '照片不在這台裝置' : '這一張現在看不到', d: ''};
  return `<button type="button" class="wl-n c${i % 4}${i === wallSel ? ' on' : ''}" data-i="${i}" style="left:${n.x}%;top:${n.y}%;--r:${n.r || 0}deg" aria-label="${c.t.replace(/"/g, '')}，可以拖著移動"><i class="wl-pin"></i>${c.img}<span class="wl-t">${c.t}</span>${c.d ? `<small>${wallDate(c.d)}</small>` : ''}</button>`;
}
function wallDraw(){
  const pg = document.getElementById('wallPg'); if (!pg) return;
  const L = wallList(), bd = pg.querySelector('.wl-bd');
  const html = L.map(wallNoteHTML).join('');
  bd.innerHTML = html || '<p class="wl-em">還沒有貼東西。<br>按「加一張」，把喜歡的回憶貼上來。</p>';
  pg.querySelector('.wl-cnt').textContent = `${L.length} / ${WALL_MAX}`;
  const bar = pg.querySelector('.wl-act'); bar.hidden = !(wallSel >= 0 && L[wallSel]);
  pg.querySelector('[data-wl="add"]').disabled = L.length >= WALL_MAX;
}
function wallPick(){
  const pg = document.getElementById('wallPg'); if (!pg) return;
  const L = wallList(), has = (k, id) => L.some((n, i) => n.k === k && n.id === id && i !== wallSwap);
  const groups = Object.entries(WALL_SRC).map(([k, [name, all]]) => { let A = []; try { A = all(); } catch (e) {} return A.length ? `<div class="al-sec">${name}</div>` + A.map(c => `<button type="button" class="wl-row" data-k="${k}" data-id="${c.id}" ${has(k, c.id) ? 'disabled' : ''}>${c.img}<span class="wl-t">${c.t}</span><small>${has(k, c.id) ? '貼著了' : wallDate(c.d)}</small></button>`).join('') : ''; }).join('');
  const p = pg.querySelector('.wl-pick');
  p.innerHTML = `<div class="wl-ph"><b>${wallSwap >= 0 ? '換成哪一張' : '貼哪一張'}</b><button type="button" class="btn sm" data-wl="back">返回</button></div><div class="wl-pl">${groups || '<p class="wl-em">還沒有可以貼的回憶。跟娃娃做一件小事、看一段小劇場就有了。</p>'}</div>`;
  p.hidden = false; const b = p.querySelector('[data-wl="back"]'); if (b) b.focus({preventScroll: true});
}
function wallPut(k, id){
  const L = wallList();
  if (wallSwap >= 0 && L[wallSwap]){ L[wallSwap].k = k; L[wallSwap].id = id; wallSel = wallSwap; }
  else if (L.length < WALL_MAX){
    const i = L.length, x = 20 + (i % 3) * 30 + (i * 7 % 5 - 2), y = 13 + (Math.floor(i / 3) % 6) * 15 + (i * 5 % 3 - 1);
    L.push({k, id, x: Math.max(14, Math.min(86, x)), y: Math.max(12, Math.min(88, y)), r: (i * 37 % 9) - 4}); wallSel = L.length - 1;
  }
  wallSwap = -1; save();
  const pg = document.getElementById('wallPg'); if (pg) pg.querySelector('.wl-pick').hidden = true;
  wallDraw();
}
function wallClose(){ const pg = document.getElementById('wallPg'); if (pg) pg.remove(); wallSel = -1; wallSwap = -1; }
function wallOpen(){
  if (VISIT) return;
  wallClose(); $('#sheet').hidden = true;
  const pg = document.createElement('div'); pg.id = 'wallPg'; pg.className = 'wl'; pg.setAttribute('role', 'dialog'); pg.setAttribute('aria-modal', 'true'); pg.setAttribute('aria-label', '回憶牆');
  pg.innerHTML = `<div class="wl-hd">${WALL_ICON}<b>回憶牆</b><span class="wl-cnt"></span><button type="button" class="btn y sm" data-wl="add">加一張</button><button type="button" class="wl-x" data-wl="close" aria-label="關閉"><svg viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="2.400" stroke-linecap="round"><path d="M3 3l8 8M11 3l-8 8"/></svg></button></div>
    <div class="wl-bd"></div>
    <div class="wl-act" hidden><button type="button" class="btn sm" data-wl="swap">換一張</button><button type="button" class="btn sm" data-wl="off">拿下來</button></div>
    <div class="wl-pick" hidden></div>`;
  screen.appendChild(pg);
  const bd = pg.querySelector('.wl-bd');
  pg.addEventListener('click', e => {
    const b = e.target.closest('[data-wl]'), row = e.target.closest('.wl-row'), L = wallList();
    if (row && !row.disabled){ wallPut(row.dataset.k, row.dataset.id); return; }
    if (!b) return;
    const a = b.dataset.wl;
    if (a === 'close') wallClose();
    else if (a === 'add'){ wallSwap = -1; wallPick(); }
    else if (a === 'back'){ wallSwap = -1; pg.querySelector('.wl-pick').hidden = true; }
    else if (a === 'swap' && L[wallSel]){ wallSwap = wallSel; wallPick(); }
    else if (a === 'off' && L[wallSel]){ L.splice(wallSel, 1); wallSel = -1; save(); wallDraw(); }
  });
  pg.addEventListener('keydown', e => {
    if (e.key === 'Escape'){ e.stopPropagation(); const p = pg.querySelector('.wl-pick'); if (!p.hidden){ p.hidden = true; wallSwap = -1; } else wallClose(); return; }
    const n = wallList()[wallSel], d = {ArrowLeft: [-2, 0], ArrowRight: [2, 0], ArrowUp: [0, -2], ArrowDown: [0, 2]}[e.key];
    if (n && d && e.target.closest('.wl-n')){ e.preventDefault(); n.x = Math.max(8, Math.min(92, n.x + d[0])); n.y = Math.max(8, Math.min(92, n.y + d[1])); save(); wallDraw(); const el = bd.querySelector(`.wl-n[data-i="${wallSel}"]`); if (el) el.focus({preventScroll: true}); }
  });
  // 拖：按住一張移動；沒動就是選它
  let dr = null;
  bd.addEventListener('pointerdown', e => {
    const el = e.target.closest('.wl-n');
    if (!el){ if (wallSel >= 0){ wallSel = -1; wallDraw(); } return; }
    const i = +el.dataset.i, n = wallList()[i]; if (!n) return;
    dr = {i, el, x0: e.clientX, y0: e.clientY, nx: n.x, ny: n.y, moved: false, id: e.pointerId};
    try { el.setPointerCapture(e.pointerId); } catch (err) {}
  });
  bd.addEventListener('pointermove', e => {
    if (!dr || e.pointerId !== dr.id) return;
    const dx = e.clientX - dr.x0, dy = e.clientY - dr.y0;
    if (!dr.moved && Math.hypot(dx, dy) < 6) return;
    dr.moved = true; dr.el.classList.add('drag');
    const r = bd.getBoundingClientRect(), n = wallList()[dr.i];
    n.x = Math.max(8, Math.min(92, dr.nx + dx / r.width * 100)); n.y = Math.max(8, Math.min(92, dr.ny + dy / r.height * 100));
    dr.el.style.left = n.x + '%'; dr.el.style.top = n.y + '%';
  });
  const up = e => {
    if (!dr || (e.pointerId !== undefined && e.pointerId !== dr.id)) return;
    const d = dr; dr = null;
    if (d.moved){ const n = wallList()[d.i]; n.x = Math.round(n.x * 10) / 10; n.y = Math.round(n.y * 10) / 10; save(); }
    wallSel = d.i; wallDraw();
    const el = bd.querySelector(`.wl-n[data-i="${d.i}"]`); if (el) el.focus({preventScroll: true});
  };
  bd.addEventListener('pointerup', up); bd.addEventListener('pointercancel', up);
  wallDraw();
  pg.querySelector('[data-wl="close"]').focus({preventScroll: true});
}
if (typeof mapOpen === 'function'){
  const prev = mapOpen;
  mapOpen = function(){
    const r = prev.apply(this, arguments);
    const hm = document.querySelector('#sheet .hm');
    if (hm && !VISIT && !hm.querySelector('[data-wlopen]')){
      const h = `<button type="button" class="btn gd-in" data-wlopen="1">${WALL_ICON}<span>回憶牆</span></button>`, g = hm.querySelector('[data-scopen]') || hm.querySelector('[data-setopen]') || hm.querySelector('[data-gdopen]');
      if (g) g.insertAdjacentHTML('beforebegin', h); else hm.insertAdjacentHTML('beforeend', h);
    }
    return r;
  };
  document.getElementById('sheet').addEventListener('click', e => { if (e.target.closest('[data-wlopen]')) wallOpen(); });
}
