/* 夢獸：畫面外殼。像 DS 一樣分兩個螢幕：A（上面／左邊）是遊戲和展示，B（下面／右邊）是十字鍵、選單、招式。
   這裡管：版面、對話框、選項、鍵盤、十字鍵、跳出的小字、淡入淡出。遊戲內容不寫在這裡。 */
(function(M){
'use strict';
const U = M.ui = {}, $q = (s, r) => (r || U.root).querySelector(s), $a = (s, r) => [...(r || U.root).querySelectorAll(s)];
const RM = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)');
M.calm = () => !!(RM && RM.matches);
M.wait = ms => new Promise(r => setTimeout(r, M.FAST ? Math.min(ms, 1) : ms));
const esc = U.esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
M.sfx = M.sfx || (() => {}); M.bgm = M.bgm || (() => {});
M.hold = {d: null, b: false, ds: []};                 // 現在按著的方向、B

/* ---------- 小圖示（線條圓、單色） ---------- */
const I = U.I = {
  team: '<circle cx="12" cy="12" r="8.500"/><path d="M3.500 12c3 2 14 2 17 0"/><circle cx="12" cy="13.200" r="2.300" fill="currentColor"/>',
  dex: '<path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z"/><path d="M5 17a3 3 0 0 1 3-3h11"/><circle cx="12" cy="9" r="2.200"/>',
  bag: '<path d="M6 8h12l1.500 11.500h-15z"/><path d="M9 8V6.500a3 3 0 0 1 6 0V8"/><path d="M9 13h6"/>',
  map: '<path d="M4 6l5-2 6 2 5-2v14l-5 2-6-2-5 2z"/><path d="M9 4v14M15 6v14"/>',
  card: '<rect x="3.500" y="5.500" width="17" height="13" rx="2.500"/><circle cx="8.500" cy="11" r="2"/><path d="M5.800 15.500c.6-1.700 4.800-1.700 5.400 0M14 10h4M14 13.500h3"/>',
  save: '<path d="M6 4h9l4 4v11a1.500 1.500 0 0 1-1.500 1.500h-11A1.500 1.500 0 0 1 5 19V5.500"/><path d="M8.500 4v4.500h6V4M8.500 20v-6h7v6"/>',
  set: '<circle cx="12" cy="12" r="3"/><path d="M12 3.500v2.600M12 17.900v2.600M3.500 12h2.600M17.900 12h2.600M6 6l1.800 1.800M16.200 16.200L18 18M18 6l-1.800 1.800M7.800 16.200L6 18"/>',
  home: '<path d="M4 11l8-7 8 7"/><path d="M6 10v9.500h12V10"/><path d="M10 19.500V14h4v5.500"/>',
  back: '<path d="M10 6l-6 6 6 6"/><path d="M4.500 12H20"/>', run: '<path d="M4 16l5-8 4 3 3-5M4 20h16"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>',
  fight: '<path d="M5 19l9-9M14 10l5-5-1 4-3 3zM5 15l4 4M4 20l2-2"/>', flee: '<path d="M4 7h7M3 12h7M5 17h6"/><path d="M13 5l7 7-7 7"/>', swap: '<path d="M4 8h13l-3.500-3.500M20 16H7l3.500 3.500"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2.500M12 18.500V21M3 12h2.500M18.500 12H21M5.600 5.600l1.800 1.800M16.600 16.600l1.800 1.800M18.400 5.600l-1.800 1.800M7.400 16.600l-1.800 1.800"/>', moon: '<path d="M19 14.500A8 8 0 0 1 9.500 5a8 8 0 1 0 9.500 9.500z"/>',
  star: '<path d="M12 3.500l2.600 5.500 6 .8-4.400 4.200 1.100 6-5.300-2.900L6.700 20l1.100-6L3.400 9.800l6-.8z"/>', ok: '<path d="M5 12.500l5 5 9.500-11"/>', plus: '<path d="M12 5.500v13M5.500 12h13"/>', fly: '<path d="M3 11.500L21 4l-6 16-3.500-6.500z"/><path d="M11.500 13.500L21 4"/>', info: '<circle cx="12" cy="12" r="8.500"/><path d="M12 11v5M12 7.600v.2"/>',
};
U.ic = (k, c) => `<svg class="m-i ${c || ''}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[k] || ''}</svg>`;
U.coin = '<i class="m-coin" aria-hidden="true"></i>';
U.type = (t, s) => `<span class="m-ty${s ? ' s' : ''}" style="--c:${M.TYPES[t].c};--d:${M.TYPES[t].d}">${M.TYPES[t].n}</span>`;
U.sex = s => s === 'm' ? '<b class="m-sx m">♂</b>' : s === 'f' ? '<b class="m-sx f">♀</b>' : '';
U.hpc = (h, m) => h * 5 <= m ? 'r' : h * 2 <= m ? 'y' : 'g';
U.st = s => s && M.STATUS[s] ? `<span class="m-st" style="--c:${M.STATUS[s].c || '#a07ab8'}">${M.STATUS[s].n}</span>` : '';
U.hpBar = (h, m) => `<span class="m-hp ${U.hpc(h, m)}"><i style="width:${Math.max(0, h / m * 100)}%"></i></span>`;

/* ---------- 打開、關掉 ---------- */
U.mount = () => {
  if (U.root) return;
  const r = U.root = document.createElement('div'); r.id = 'adv'; r.className = 'mon'; r.setAttribute('role', 'dialog'); r.setAttribute('aria-label', '出門冒險'); r.tabIndex = -1;
  r.innerHTML = `<div class="m-A"><canvas class="m-cv" aria-hidden="true"></canvas><div class="m-ov"></div><div class="m-stage" hidden></div><div class="m-bn" aria-hidden="true"></div><div class="m-fade"></div>
    <div class="m-box" hidden aria-live="polite"><div class="m-pf"></div><b class="m-nm"></b><p class="m-tx"></p><i class="m-nx"></i></div><div class="m-ts" aria-live="polite"></div></div><div class="m-B"></div>`;
  (document.getElementById('screen') || document.body).appendChild(r);
  U.A = $q('.m-A'); U.B = $q('.m-B'); U.cv = $q('.m-cv'); U.ov = $q('.m-ov'); U.box = $q('.m-box'); panes.length = 0;
  U.A.addEventListener('click', tapA); r.addEventListener('click', clickB, true);
  document.addEventListener('keydown', kd, true); document.addEventListener('keyup', ku, true); addEventListener('blur', letGo); document.addEventListener('visibilitychange', letGo);
  U.w = U.h = 0;   // 畫布是新的，一樣大也要重新設（不然回小窩再進來，地圖會被拉長）
  ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => fit()) : null; if (ro) ro.observe(U.A); fit(); try { r.focus({preventScroll: true}); } catch (e) {}
};
let ro;
U.unmount = () => { if (!U.root) return; document.removeEventListener('keydown', kd, true); document.removeEventListener('keyup', ku, true); removeEventListener('blur', letGo); document.removeEventListener('visibilitychange', letGo); if (ro) ro.disconnect(); U.root.remove(); U.root = null; letGo(); };
function fit(){
  if (!U.A) return; const w = U.A.clientWidth, h = U.A.clientHeight; if (!w || !h) return; const dpr = Math.min(2, window.devicePixelRatio || 1);
  if (U.w === w && U.h === h && U.dpr === dpr) return; U.w = w; U.h = h; U.dpr = dpr; U.cv.width = Math.round(w * dpr); U.cv.height = Math.round(h * dpr); U.root.classList.toggle('wide', U.root.clientWidth > U.root.clientHeight * .98); if (M.onFit) M.onFit();
}
U.fit = fit;

/* ---------- B 螢幕：一層一層疊的面板 ---------- */
const panes = U.panes = [];
/* html：內容。o.back：按 B 要做什麼；o.cls；o.key(k)：自己處理按鍵（回 true 就不往下）；o.click(el, 名字, 值)：點到 data-f="名字:值" */
// 清單下面還有東西的時候，放一個小箭頭
const more = el => el.querySelectorAll('.m-sc').forEach(s => { const f = () => s.classList.toggle('more', s.scrollHeight - s.clientHeight - s.scrollTop > 14); if (!s._mo){ s._mo = 1; s.addEventListener('scroll', f, {passive: true}); } f(); });
U.push = (html, o = {}) => {
  const el = document.createElement('div'); el.className = 'm-pane ' + (o.cls || ''); el.innerHTML = html; const top = panes[panes.length - 1]; if (top) top.el.hidden = true;
  const p = Object.assign({el}, o); panes.push(p); U.B.appendChild(el); if (o.init) o.init(el, p); U.refocus(); more(el); return p;
};
U.set = (p, html) => { const y = [...p.el.querySelectorAll('.m-sc')].map(e => e.scrollTop), k = p.foc && p.foc.isConnected ? p.foc.dataset.f : null; p.el.innerHTML = html; p.el.querySelectorAll('.m-sc').forEach((e, i) => { e.scrollTop = y[i] || 0; }); if (p.init) p.init(p.el, p); p.foc = k ? [...p.el.querySelectorAll('[data-f]')].find(e => e.dataset.f === k) : null; U.refocus(); more(p.el); };
U.pop = p => { const i = p ? panes.indexOf(p) : panes.length - 1; if (i < 0) return; panes.splice(i).forEach(q => { q.el.remove(); if (q.bye) q.bye(); }); const t = panes[panes.length - 1]; if (t){ t.el.hidden = false; if (t.show) t.show(t); U.refocus(); } };
U.top = () => panes[panes.length - 1];
U.stage = (html, cls) => { const s = $q('.m-stage'); if (html != null) U.noBanner(); if (html == null){ s.hidden = true; s.innerHTML = ''; s.className = 'm-stage'; return s; } s.hidden = false; s.className = 'm-stage ' + (cls || ''); s.innerHTML = html; return s; };
const vis = e => e.offsetWidth > 0 && !e.disabled && !e.closest('[hidden]');
const foc = () => { const p = U.top(); return p ? [...p.el.querySelectorAll('[data-f]')].filter(vis) : []; };
const first = l => l.find(e => e.hasAttribute('data-1')) || l.find(e => !e.closest('.m-hd')) || l[0];   // 一打開停在內容的第一個，不要停在返回鍵
U.refocus = () => { const p = U.top(); if (!p || p.pad) return; const l = foc(); if (!l.length) return; if (!p.foc || !l.includes(p.foc)) p.foc = first(l); mark(p, 1); };
function mark(p, quiet){ p.el.querySelectorAll('.foc').forEach(e => e.classList.remove('foc')); if (p.foc){ p.foc.classList.add('foc'); if (!quiet || U.kb) p.foc.scrollIntoView({block: 'nearest', inline: 'nearest'}); if (p.move && p.last !== p.foc.dataset.f){ p.last = p.foc.dataset.f; p.move(p.foc); } } }
U.focus = el => { const p = U.top(); if (p && el){ p.foc = el; mark(p); } };
// 方向鍵：照畫面上的位置找最近的那一個
function nav(k){
  const p = U.top(), l = foc(); if (!p || !l.length) return; if (!p.foc || !l.includes(p.foc)){ p.foc = first(l); mark(p); return; }
  const a = p.foc.getBoundingClientRect(), ax = a.left + a.width / 2, ay = a.top + a.height / 2; let best = null, bs = 1e9;
  for (const e of l){ if (e === p.foc) continue; const r = e.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2; let m, s;
    if (k === 'l' || k === 'r'){ m = k === 'l' ? a.left - r.right : r.left - a.right; if ((k === 'l' ? x >= ax - 4 : x <= ax + 4) || m < -a.width * .5) continue; const ov = Math.min(a.bottom, r.bottom) - Math.max(a.top, r.top); s = Math.max(0, m) + (ov > 4 ? 0 : 1000) + Math.abs(y - ay) * 2; if (ov <= 4) continue; }
    else { m = k === 'u' ? a.top - r.bottom : r.top - a.bottom; if ((k === 'u' ? y >= ay - 4 : y <= ay + 4) || m < -a.height * .5) continue; s = Math.max(0, m) * 2 + Math.abs(x - ax); }
    if (s < bs){ bs = s; best = e; } }
  if (best){ p.foc = best; mark(p); M.sfx('blip'); }
}
function clickB(e){
  if (!U.root) return; const tp = U.top(); if (talking && !choosing && res && U.B.contains(e.target) && tp && !tp.pad){ e.stopPropagation(); advance(); return; } // 有話還沒看完：點哪裡都是往下
  const t = e.target.closest('[data-f]'); if (!t || t.disabled) return; U.kb = false; U.root.classList.remove('kb');
  const p = panes.find(q => q.el.contains(t)) || (t.closest('.m-stage') ? U.top() : null); if (!p || p !== U.top()) return; e.stopPropagation(); if (p.el.contains(t)){ p.foc = t; mark(p, 1); } act(p, t);
}
function act(p, t){ const [k, ...v] = t.dataset.f.split(':'); if (k === 'back'){ if (p.back){ M.sfx('back'); p.back(); } return; } if (!t.dataset.q) M.sfx('click'); if (p.click) p.click(t, k, v.join(':')); }

/* ---------- 按鍵 ---------- */
const KEY = {ArrowUp: 'u', KeyW: 'u', ArrowDown: 'd', KeyS: 'd', ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r', KeyZ: 'a', Space: 'a', Enter: 'a', NumpadEnter: 'a', KeyX: 'b', Escape: 'b', Backspace: 'b', KeyC: 'm', KeyM: 'm', KeyE: 'm', Tab: 'm', KeyQ: 'q', ShiftLeft: 'run', ShiftRight: 'run'};
function kd(e){
  if (!U.root || e.isComposing || e.ctrlKey || e.metaKey || e.altKey) return; const ip = /^(INPUT|TEXTAREA)$/.test(e.target.tagName || ''); const k = KEY[e.code] || (e.code ? '' : {ArrowUp: 'u', ArrowDown: 'd', ArrowLeft: 'l', ArrowRight: 'r', Enter: 'a', Escape: 'b'}[e.key]); if (!k) return;
  if (ip){ if (e.code === 'Escape' || e.code === 'Enter') e.target.blur(); else return; }
  if (document.querySelector('.sheet:not([hidden])') && !U.root.contains(document.activeElement) && U.root.hidden) return;
  e.preventDefault(); e.stopPropagation(); if (!U.kb){ U.kb = true; U.root.classList.add('kb'); }
  if (k === 'run'){ M.hold.b = true; return; }
  if ('udlr'.includes(k)){ if (!e.repeat) press(k); if (!fieldPad() && !(e.repeat && Date.now() - rep < 90)){ rep = Date.now(); U.key(k); } return; }
  if (k === 'b' && !e.repeat) M.hold.b = true;
  if (e.repeat && !(k === 'a' && reading())) return; U.key(k);
}
let rep = 0;
function ku(e){ if (!U.root) return; const k = KEY[e.code]; if (!k) return; if ('udlr'.includes(k)) release(k); if (k === 'b' || k === 'run') M.hold.b = false; }
function press(k){ const h = M.hold; h.ds = h.ds.filter(x => x !== k); h.ds.push(k); h.d = k; h.t = performance.now(); if (fieldPad() && M.onDir) M.onDir(k); }
function release(k){ const h = M.hold; h.ds = h.ds.filter(x => x !== k); h.d = h.ds[h.ds.length - 1] || null; }
function letGo(){ M.hold.ds = []; M.hold.d = null; M.hold.b = false; }
U.press = press; U.release = release; U.letGo = letGo;
const fieldPad = () => { const p = U.top(); return !!(p && p.pad) && !talking; };
// 有話還沒看完（字還在跑，或等人按）。「要做什麼？」那種一直放著的話不算，不然底下的選單按鍵會沒反應
const reading = () => talking && !choosing && !!(res || !done);
U.key = k => {
  const p = U.top(); if (reading() || talking && !choosing && (!p || p.pad)){ if (k === 'a' || k === 'b') advance(); return; }
  if (!p) return; if (p.key && p.key(k)) return;
  if (p.pad){ if (k === 'a' && M.onA) M.onA(); else if (k === 'm' && M.onMenu) M.onMenu(); else if (k === 'b' && M.onB) M.onB(); else if (k === 'q' && M.onReg) M.onReg(); return; }
  if ('udlr'.includes(k)) nav(k); else if (k === 'a'){ if (p.foc && vis(p.foc)) act(p, p.foc); } else if (k === 'b' && p.back){ M.sfx('back'); p.back(); }
};
function tapA(e){ if (e.target.closest('[data-f]')) return; if (talking && !choosing){ advance(); return; } const p = U.top(); if (p && p.pad && M.onTap){ const r = U.cv.getBoundingClientRect(); M.onTap(e.clientX - r.left, e.clientY - r.top); } }

/* ---------- 十字鍵（按著可以滑） ---------- */
U.bindPad = el => {
  const pad = el.querySelector('.m-dp'); if (pad){ let id = null, cur = null; const rd = () => { const r = pad.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2, r.width / 2]; };
    const go = e => { const [cx, cy, w] = rd(), dx = e.clientX - cx, dy = e.clientY - cy; if (Math.hypot(dx, dy) < w * .16) return; const k = Math.abs(dx) > Math.abs(dy) * (cur && 'ud'.includes(cur) ? 1.25 : .8) ? (dx < 0 ? 'l' : 'r') : (dy < 0 ? 'u' : 'd'); if (k !== cur){ if (cur) release(cur); cur = k; pad.dataset.d = k; press(k); } };
    const end = () => { if (cur) release(cur); cur = null; id = null; pad.dataset.d = ''; };
    pad.addEventListener('pointerdown', e => { e.preventDefault(); id = e.pointerId; try { pad.setPointerCapture(id); } catch (x) {} U.kb = false; U.root.classList.remove('kb'); if (talking && !choosing){ return; } go(e); }); pad.addEventListener('pointermove', e => { if (e.pointerId === id && !(talking && !choosing)) go(e); }); ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(t => pad.addEventListener(t, end)); }
  el.querySelectorAll('[data-k]').forEach(b => { const k = b.dataset.k; b.addEventListener('pointerdown', e => { e.preventDefault(); b.classList.add('on'); if (k === 'b') M.hold.b = true; U.key(k); }); ['pointerup', 'pointercancel', 'pointerleave'].forEach(t => b.addEventListener(t, () => { b.classList.remove('on'); if (k === 'b') M.hold.b = false; })); });
  el.addEventListener('contextmenu', e => e.preventDefault());
};
U.padHtml = `<div class="m-pad"><div class="m-dp" data-d="" aria-label="方向鍵"><i class="u"></i><i class="d"></i><i class="l"></i><i class="r"></i><b></b></div><div class="m-ab"><button type="button" class="b" data-k="b" aria-label="B：跑、返回"><span>B</span></button><button type="button" class="a" data-k="a" aria-label="A：說話、確定"><span>A</span></button><button type="button" class="s" data-k="q" aria-label="快捷：用放在這裡的重要道具"></button></div></div>`;

/* ---------- 對話框 ---------- */
let talking = false, choosing = false, typer = 0, full = '', done = true, res = null, autoT = 0;
U.talking = () => talking;
const SPD = [34, 17, 0];
/* t 文字（\n 換行）；o.n 名字；o.who 頭像（娃娃 id 或路人 id 或夢獸編號）；o.hold 不等點（後面接選項）；o.auto 過幾毫秒自己往下 */
U.say = (t, o = {}) => new Promise(ok => {
  if (!U.root){ ok(); return; } clearTimeout(autoT); const b = U.box; b.hidden = false; talking = true; b.classList.toggle('bt', !!o.bt); b.classList.toggle('pl', !o.n && !o.who && !o.ic && !o.im); b.classList.toggle('hd', !!o.hold);
  $q('.m-nm', b).textContent = o.n || ''; $q('.m-nm', b).hidden = !o.n; const pf = $q('.m-pf', b), pk = o.who || (o.ic ? 'i:' + o.ic : o.im ? 'u:' + o.im.length + o.im.slice(-60) : ''); if (pf.dataset.k !== String(pk)){ pf.dataset.k = pk; pf.innerHTML = o.who ? U.face(o.who) : o.ic ? M.icon(o.ic) : o.im ? `<img class="m-ic" src="${o.im}" alt="">` : ''; } pf.hidden = !pk; pf.classList.toggle('im', !o.who && !!(o.ic || o.im));
  full = t; res = o.hold ? null : ok; done = false; b.classList.remove('nx'); const tx = $q('.m-tx', b), sp = M.FAST ? 0 : o.fast ? 0 : SPD[(M.G && M.G.opt && M.G.opt.txt) == null ? 1 : M.G.opt.txt]; clearInterval(typer);
  const fin = () => { clearInterval(typer); done = true; tx.innerHTML = fmt(full); if (!o.hold) b.classList.add('nx'); if (o.hold) ok(); if (o.auto && res) autoT = setTimeout(advance, M.FAST ? 1 : o.auto); if (M.FAST && res) setTimeout(advance, 0); };
  U._fin = fin; if (!sp){ fin(); return; } let i = 0; const ch = [...t]; tx.innerHTML = ''; typer = setInterval(() => { i += 1; if (i >= ch.length){ fin(); return; } tx.innerHTML = fmt(ch.slice(0, i).join('')) + `<span class="gh">${fmt(ch.slice(i).join(''))}</span>`; if (i % 3 === 1) M.sfx('talk'); }, sp);
});
const fmt = s => esc(s).replace(/\n/g, '<br>').replace(/【(.+?)】/g, '<em>$1</em>');
function advance(){ if (!talking) return; if (!done){ U._fin(); return; } clearTimeout(autoT); const r = res; if (!r) return; res = null; M.sfx('next'); r(); setTimeout(() => { if (!res && done && !choosing && !U._keep) U.hideBox(); }, 0); }
U.advance = advance;
U.hideBox = () => { if (!U.box) return; U.box.hidden = true; talking = false; };
U.keep = v => { U._keep = v; };                       // 對戰中對話框一直留著
// 頭像：娃娃用小窩的照片、路人用正面、數字是夢獸
U.face = k => { if (typeof k === 'number' || /^\d+$/.test(k)) return M.imgTag(+k); if (M.isDoll(k)) return `<img src="${M.dollSrc(k, 1)}" alt="">`; const L = M.LOOK[k]; return L ? `<img class="wh" src="data:image/svg+xml;utf8,${encodeURIComponent(M.mkSvg(76, 62, M.who(k, 'f', 0).replace(/^<svg[^>]*>|<\/svg>$/g, ''), 2, -2, -8)).replace(/'/g, '%27')}" alt="">` : ''; };

/* ---------- 選項（出現在 B 螢幕，大顆好按） ---------- */
U.choose = (list, o = {}) => new Promise(ok => {
  choosing = true; const it = list.map(x => typeof x === 'string' ? {t: x} : x), can = o.cancel !== false; let p; const end = i => { choosing = false; U.pop(p); if (!o.keep) U.hideBox(); ok(i); };
  p = U.push(`<div class="m-hd">${o.title ? `<b>${esc(o.title)}</b>` : ''}</div><div class="m-ch m-sc ${o.cls || ''}">${it.map((x, i) => `<button type="button" data-f="c:${i}" ${x.dis ? 'disabled' : ''} ${i === (o.def || 0) ? 'data-1' : ''}>${x.ic || ''}<span>${esc(x.t)}</span>${x.s ? `<small>${x.s}</small>` : ''}</button>`).join('')}${can ? `<button type="button" class="bk" data-f="back">${U.ic('back')}<span>${o.no || '先不要'}</span></button>` : ''}</div>`, {cls: 'm-choose', back: can ? () => end(-1) : null, click: (t, k, v) => end(+v)});
  if (M.FAST) setTimeout(() => end(M.pickAns ? M.pickAns(it, o) : Math.max(0, it.findIndex(x => !x.dis))), 0);
});
U.ask = async (t, o = {}) => { await U.say(t, Object.assign({hold: 1}, o)); return (await U.choose([o.yes || '好', o.no || '不要'], {cancel: false, title: o.title})) === 0; };
/* 數量：買賣用 */
U.count = o => new Promise(ok => {
  let n = 1; const mx = Math.max(1, o.max), f = () => `<div class="m-hd"><b>${esc(o.title)}</b></div><div class="m-cnt"><button type="button" data-f="a:-10">－10</button><button type="button" data-f="a:-1">－1</button><b class="n">${n}</b><button type="button" data-f="a:1">＋1</button><button type="button" data-f="a:10">＋10</button></div><p class="m-cp">${o.sub ? o.sub(n) : ''}</p><div class="m-ch two"><button type="button" data-f="ok" data-1 class="go">${U.ic('ok')}<span>${o.ok || '好'}</span></button><button type="button" class="bk" data-f="back">${U.ic('back')}<span>不要了</span></button></div>`;
  const add = d => { n = n + d > mx ? (n === mx ? 1 : mx) : n + d < 1 ? (n === 1 ? mx : 1) : n + d; U.set(p, f()); }, p = U.push(f(), {cls: 'm-choose', back: () => { U.pop(p); ok(0); }, key: k => { const d = {u: 1, d: -1, r: 10, l: -10}[k]; if (!d) return false; add(d); M.sfx('blip'); return true; }, click: (t, k, v) => { if (k === 'ok'){ U.pop(p); ok(n); } else add(+v); }});   // 鍵盤：上下一次 1 個、左右一次 10 個
  if (M.FAST) setTimeout(() => { U.pop(p); ok(1); }, 0);
});
/* 取名字 */
U.input = o => new Promise(ok => {
  if (M.FAST){ ok(o.def || ''); return; } const end = v => { U.pop(p); ok(v); };
  const p = U.push(`<div class="m-hd"><b>${esc(o.title)}</b></div><div class="m-inp"><input type="text" maxlength="${o.max || 8}" value="${esc(o.def || '')}" placeholder="${esc(o.ph || '')}" enterkeyhint="done" autocomplete="off" aria-label="${esc(o.title)}"></div><div class="m-ch two"><button type="button" data-f="ok" data-1 class="go">${U.ic('ok')}<span>就叫這個</span></button><button type="button" class="bk" data-f="back">${U.ic('back')}<span>不取了</span></button></div>`, {cls: 'm-choose', back: () => end(''), click: () => end(($q('input', p.el).value || '').trim().replace(/[|]/g, ''))});
});

/* ---------- 地名、小提示、淡入淡出 ---------- */
let bnT = 0, tsT = 0;
U.banner = (n, s) => { const b = $q('.m-bn'); b.innerHTML = `<span><b>${esc(n)}</b>${s ? `<small>${esc(s)}</small>` : ''}</span>`; b.classList.remove('on'); void b.offsetWidth; b.classList.add('on'); $q('.m-ts').classList.add('lo'); clearTimeout(bnT); bnT = setTimeout(() => b.classList.remove('on'), 2400); };
U.noBanner = () => { clearTimeout(bnT); if (U.root) $q('.m-bn').classList.remove('on'); };
U.toast = (h, ms) => { if (!U.root) return; const b = $q('.m-ts'); b.innerHTML = `<span>${h}</span>`; b.classList.toggle('lo', $q('.m-bn').classList.contains('on')); b.classList.add('on'); clearTimeout(tsT); tsT = setTimeout(() => b.classList.remove('on'), ms || 1900); };
U.fade = async (on, c, ms) => { if (!U.root) return; const f = $q('.m-fade'); ms = ms == null ? 260 : ms; f.style.background = c || '#2b2440'; f.style.transition = `opacity ${M.FAST ? 0 : ms}ms linear`; void f.offsetWidth; f.classList.toggle('on', on); await M.wait(ms + 20); };
U.flash = (c, ms) => { if (M.FAST) return; const e = document.createElement('i'); e.className = 'm-flash'; e.style.background = c || '#fff'; e.style.animationDuration = (ms || 260) + 'ms'; U.A.appendChild(e); setTimeout(() => e.remove(), ms || 260); };
U.shake = () => { if (M.calm() || M.FAST) return; U.A.classList.remove('shk'); void U.A.offsetWidth; U.A.classList.add('shk'); setTimeout(() => U.A && U.A.classList.remove('shk'), 420); };
U.$ = $q; U.$$ = $a;
})(globalThis.MON = globalThis.MON || {});
