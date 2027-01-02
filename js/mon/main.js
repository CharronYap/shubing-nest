/* 夢獸：打開、關掉、存檔、走路時的 B 螢幕、主迴圈。
   存檔在 S.album.mon（字串和一層的物件，沒有陣列裡放陣列）。舊冒險的 S.album.adv 不動。 */
(function(M){
'use strict';
const U = M.ui;
const has = typeof S !== 'undefined';

/* ---------- 存檔 ---------- */
M.VER = 1;
M.newG = () => ({t0: Date.now(), sec: 0, lead: 'sloth', map: 'home2', x: 4, y: 4, d: 'd', back: null, rest: null, party: [], box: [], bag: {}, money: 1000, fl: {}, seen: {}, got: {}, badge: [], opt: {txt: 1, run: 1, fol: 1, anim: 1, shift: 1, bgm: 1}, spray: 0, steps: 0, been: {}, day: '', n: 0, win: 0, hof: 0, hofT: '', care: [], cs: 0, ew: null, egg: null, rv: []});
const kv = o => Object.entries(o).filter(e => e[1]).map(([k, v]) => v === 1 || v === true ? k : k + '=' + v).join(','), vk = s => { const o = {}; String(s || '').split(',').forEach(p => { if (!p) return; const i = p.indexOf('='); if (i < 0) o[p] = 1; else { const v = p.slice(i + 1); o[p.slice(0, i)] = /^-?\d+(\.\d+)?$/.test(v) ? +v : v; } }); return o; };
const lst = o => Object.keys(o).filter(k => o[k]).map(Number).sort((a, b) => a - b).join(','), unl = s => { const o = {}; String(s || '').split(',').forEach(n => { if (n) o[+n] = 1; }); return o; };
M.packG = G => ({v: M.VER, t0: G.t0, at: Date.now(), sec: Math.round(G.sec), lead: G.lead, pos: [G.map, G.x, G.y, G.d].join('|'), back: G.back ? [G.back.map, G.back.x, G.back.y].join('|') : '', rest: G.rest ? [G.rest.map, G.rest.x, G.rest.y, G.rest.b || ''].join('|') : '', nm: G.party[0] ? M.nameOf(G.party[0]) : '', party: G.party.map(M.pack), box: G.box.map(M.pack), bag: kv(G.bag), money: G.money, fl: kv(G.fl), seen: lst(G.seen), got: lst(G.got), badge: G.badge.slice(), opt: kv(Object.fromEntries(Object.entries(G.opt).map(([k, v]) => [k, v === 0 ? '0' : v]))), spray: G.spray, steps: G.steps, been: kv(G.been), day: G.day, n: G.n, win: G.win, hof: G.hof, hofT: G.hofT || '', care: G.care.map(M.pack), cs: G.cs, ew: G.ew ? M.pack(G.ew) : '', egg: G.egg ? G.egg.n + '/' + M.pack(G.egg.m) : '', rv: (G.rv || []).slice(0, 5)});
M.unpackG = o => { const G = M.newG(), p = String(o.pos || '').split('|'), b = String(o.back || '').split('|'), r = String(o.rest || '').split('|'); Object.assign(G, {t0: o.t0 || Date.now(), sec: o.sec || 0, lead: M.DOLL[o.lead] ? o.lead : 'sloth', money: o.money || 0, spray: o.spray || 0, steps: o.steps || 0, day: o.day || '', n: o.n || 0, win: o.win || 0, hof: o.hof || 0, hofT: o.hofT || '', cs: o.cs || 0, care: (o.care || []).map(M.unpack).filter(Boolean), ew: o.ew ? M.unpack(o.ew) : null}); if (o.egg){ const i = o.egg.indexOf('/'), m = M.unpack(o.egg.slice(i + 1)); if (m) G.egg = {n: +o.egg.slice(0, i) || 1, m}; }
  if (p[0]){ G.map = p[0]; G.x = +p[1]; G.y = +p[2]; G.d = p[3] || 'd'; } G.back = b[0] ? {map: b[0], x: +b[1], y: +b[2]} : null; G.rest = r[0] ? {map: r[0], x: +r[1], y: +r[2], b: r[3] || ''} : null; G.party = (o.party || []).map(M.unpack).filter(Boolean); G.box = (o.box || []).map(M.unpack).filter(Boolean); G.bag = vk(o.bag); G.fl = vk(o.fl); G.seen = unl(o.seen); G.got = unl(o.got); G.badge = (o.badge || []).slice(); G.rv = (Array.isArray(o.rv) ? o.rv : []).filter(x => typeof x === 'string').slice(0, 5); Object.assign(G.opt, vk(o.opt)); G.been = vk(o.been); for (const k in G.bag) if (!M.ITEMS[k]) delete G.bag[k]; return G; };
M.store = {get: () => has ? (S.album || (S.album = {})).mon : (() => { try { return JSON.parse(localStorage.getItem('mon_test') || 'null'); } catch (e) { return null; } })(), set: o => { if (has){ (S.album || (S.album = {})).mon = o; if (typeof save === 'function') save(); } else localStorage.setItem('mon_test', JSON.stringify(o)); }};
M.save = quiet => { if (!M.G || M.noSave || !M.G.fl.begun) return false; const G = M.G; if (M.W.p && M.W.map){ const q = M.W.map.id === 'picnic' && M.pcn || Object.assign({}, M.W.p, {map: M.W.map.id}); G.map = q.map; G.x = q.x; G.y = q.y; G.d = q.d; } M.store.set(M.packG(G)); if (!quiet) M.sfx('save'); return true; };

/* ---------- 包包、收藏、圖鑑 ---------- */
M.addItem = (id, n = 1) => { const b = M.G.bag; b[id] = Math.min(999, (b[id] || 0) + n); if (b[id] <= 0) delete b[id]; if (id === 'shoes') M.setF('shoes'); if (id === 'lamp') M.setF('lamp'); };
M.hasItem = id => (M.G.bag[id] || 0) > 0;
M.see = no => { M.G.seen[no] = 1; };
M.catchMon = (m) => { const G = M.G; M.see(m.no); const first = !G.got[m.no]; G.got[m.no] = 1; if (!m.at){ const a = M.areaNow(); m.at = a && a.n || ''; } m.d = m.d || new Date().toISOString().slice(2, 10).replace(/-/g, '/'); if (G.party.length < 6){ G.party.push(m); return {first, box: false}; } M.heal(m); G.box.push(m); return {first, box: true}; };
M.BOX = 300;                                          // 收納箱最多幾隻（一隻存檔約 100 個字，雲端一份存檔有大小限制）
M.boxFull = () => M.G.party.length >= 6 && M.G.box.length >= M.BOX;
M.dexN = () => Object.keys(M.G.got).length; M.seenN = () => Object.keys(M.G.seen).length;
M.fmtT = s => `${Math.floor(s / 3600)}:${String(Math.floor(s / 60) % 60).padStart(2, '0')}`;

/* ---------- 走路時的 B 螢幕 ---------- */
let fieldP = null;
const MN = [['team', '夢獸', '#e0557f'], ['dex', '圖鑑', '#e0705a'], ['bag', '包包', '#d9962a'], ['map', '地圖', '#4ba05a'], ['card', '徽章', '#4a86d0'], ['save', '記錄', '#8a6fd0'], ['set', '設定', '#7a6a86']];
const can = k => k === 'team' ? M.G.party.length > 0 : k === 'dex' ? M.F('dex') : k === 'map' ? M.F('begun') : true;
// 隊伍小條和按鍵提示：只有寬螢幕、右邊那一欄夠高才會出現（css 決定）
const ptyHtml = () => [0, 1, 2, 3, 4, 5].map(i => { const m = M.G.party[i]; return m ? `<span class="${m.hp <= 0 ? 'dn' : ''}">${M.imgTag(m.no, {sh: m.sh})}<small>${m.lv}</small>${U.hpBar(m.hp, M.maxHp(m))}</span>` : '<span class="no"></span>'; }).join('');
M.fieldPane = () => { const ph = M.night() ? 'moon' : 'sun', a = M.areaNow(), T = new Date(); return `<div class="m-bar">${U.ic(ph)}<span>${String(T.getHours()).padStart(2, '0')}:${String(T.getMinutes()).padStart(2, '0')}</span><span class="sp">${a && a.n ? U.esc(a.n) : ''}</span><span>${U.coin} ${M.G.money.toLocaleString()}</span></div><div class="m-mn">${MN.map(([k, n, c]) => `<button type="button" data-f="m:${k}" style="--c:${c}" ${can(k) ? '' : 'disabled'}>${U.ic(k)}<span>${n}</span></button>`).join('')}<button type="button" class="hm" data-f="m:home" style="--c:#b0703a">${U.ic('home')}<span>回小窩</span></button></div><button type="button" class="m-pty" data-f="m:team" aria-label="看隊伍">${ptyHtml()}</button><div class="m-kh" aria-hidden="true">${[['W A S D', '走路'], ['Shift', '跑步'], ['Z', '說話、確定'], ['X', '返回'], ['C', '選單'], ['Q', '快捷']].map(([k, n]) => `<span><kbd>${k}</kbd>${n}</span>`).join('')}</div>${U.padHtml}`; };
M.showField = () => { fieldP = U.push(M.fieldPane(), {cls: 'm-fd', pad: 1, init: el => U.bindPad(el), show: () => refresh(1), click: (t, k, v) => menu(v)}); };
// 快捷鍵上的小圖：放了一樣就畫那一樣，放很多樣畫第一樣加點點
const regBtn = el => { const b = el.querySelector('.m-ab .s'); if (!b) return; const l = M.regs ? M.regs() : []; b.hidden = !l.length && !(M.regCan && M.regCan().length); b.innerHTML = l.length ? M.icon(l[0]) + (l.length > 1 ? '<i></i>' : '') : U.ic('plus'); b.classList.toggle('no', !l.length); };
let sig = '';
function refresh(f){ if (!fieldP || !M.G) return; const a = M.areaNow(), T = new Date(), s = [M.night(), a && a.n, M.G.money, T.getMinutes(), M.G.party.map(m => `${m.no}/${m.sh ? 1 : 0}/${m.lv}/${m.hp}`), M.F('dex'), M.G.opt.reg].join(); if (!f && s === sig) return; sig = s; const t = document.createElement('div'); t.innerHTML = M.fieldPane(); const el = fieldP.el; regBtn(el); el.querySelector('.m-bar').innerHTML = t.querySelector('.m-bar').innerHTML; [...t.querySelectorAll('.m-mn button')].forEach((b, i) => { el.querySelectorAll('.m-mn button')[i].disabled = b.disabled; }); el.querySelector('.m-pty').innerHTML = t.querySelector('.m-pty').innerHTML; }
function menu(k){ const w = M.W; if (w.busy || U.talking() || w.p && w.p.mv && w.p.slide) return; w.path = null; if (k === 'home'){ M.leave(); return; } if (k === 'save'){ M.run(async g => { if (M.save()){ U.toast('記錄好了！'); await g.wait(500); } else await g.say('現在還沒有東西可以記錄。'); }); return; } if (M.menu) M.menu(k); }
M.onMenu = () => { const w = M.W; if (w.busy || U.talking()) return; if (M.menu) M.menu('main'); };
M.leave = async () => { M.save(1); await U.fade(true); M.close(); };

/* ---------- 主迴圈 ---------- */
let raf = 0, last = 0, acc = 0;
M.mode = '';
function loop(now){ raf = requestAnimationFrame(loop); if (!U.root) return; const dt = Math.min(50, now - last || 16); last = now; if (document.hidden) return; if (M.G && M.mode !== 'title') M.G.sec += dt / 1000; if (M.mode === 'field'){ M.W.tick(dt); if (!M.W.hideDraw) M.W.draw(); acc += dt; if (acc > 500){ acc = 0; refresh(); } } else if (M.mode === 'battle' && M.fightDraw) M.fightDraw(now, dt); else if (M.mode === 'title' && M.titleDraw) M.titleDraw(now, dt); }

/* ---------- 小窩的提示 ----------
   小窩自己的提示（皮蛋出門走走了、送你一個音樂盒……）不要蓋在冒險上面：先收著，回小窩再一則一則給，最多三則 */
let held = null;
const holdT = () => { const f = window.toast; if (held || typeof f !== 'function') return; held = {f, l: []}; window.toast = m => { if (!held.l.includes(m)) held.l.push(m); }; const el = document.querySelector('#toast'); if (el){ if (el.classList.contains('on')) held.l.push(el.textContent); el.style.visibility = 'hidden'; } };
const freeT = () => { if (!held) return; const {f, l} = held; held = null; window.toast = f; const el = document.querySelector('#toast'); if (el){ el.classList.remove('on'); el.style.visibility = ''; } l.slice(-3).forEach((m, i) => setTimeout(() => window.toast(m), 900 + i * 1900)); };
/* ---------- 打開 ---------- */
M.open = async o => {
  o = o || {}; if (U.root) return; U.mount(); holdT(); if (typeof music !== 'undefined' && music.hush) try { music.hush(true); } catch (e) {} M.mode = ''; last = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(loop); if (M.soundOn) M.soundOn();
  const s = M.store.get(); if (o.skip){ await M.start(s ? M.unpackG(s) : M.newG(), !s); return; } M.title(s);
};
M.close = () => { cancelAnimationFrame(raf); raf = 0; M.mode = ''; M.pcn = null; M.bgm(null); if (M.soundOff) M.soundOff(); U.unmount(); freeT(); fieldP = null; M.W.map = null; M.W.p = null; M.W.busy = 0; if (typeof music !== 'undefined' && music.hush) try { music.hush(false); } catch (e) {} if (typeof renderHud === 'function') try { renderHud(); } catch (e) {} };
M.start = async (G, fresh) => {
  M.G = G; M.mode = 'field'; M.pcn = null; U.stage(null); while (U.panes.length) U.pop(U.panes[0]); M.W.map = null; M.W.p = null; M.W.busy = 0; U.fade(true, null, 0); M.showField();
  if (G.map === 'picnic' || !M.mapOf(G.map) || M.solidAt(M.mapOf(G.map), G.x, G.y)){ const r = G.rest || {map: 'home1', x: 5, y: 5}; if (M.mapOf(r.map)){ G.map = r.map; G.x = r.x; G.y = r.y; } }
  M.W.enter(G.map, G.x, G.y, G.d, {quiet: fresh}); await Promise.race([M.W.wait, M.wait(2500)]); if (fresh && M.intro){ M.setF('begun'); await M.run(M.intro); } else { await U.fade(false, null, 380); refresh(1); if (M.resume) M.resume(); }
};
/* 封面 */
M.title = s => {
  M.mode = 'title'; const G = s ? M.unpackG(s) : null; M.bgm('title'); for (const d of G ? [G.lead] : ['nyanko', 'sloth']) M.dollLoad(d);   // 等一下就會用到的娃娃圖先抓
  U.stage(`<div class="m-tt"><div class="q"></div><div class="mons">${[4, 1, 7].map((n, i) => `<i class="p${i}">${M.imgTag(n)}</i>`).join('')}</div><h1><span>夢</span><span>獸</span></h1><p>被窩地方的冒險</p></div>`, 'title');
  const p = U.push(`<div class="m-ch m-sc m-tl">${G ? `<button type="button" data-f="go" data-1 class="go big"><span>繼續冒險<small>${U.esc((M.mapOf(G.map) && (G.map === 'out' ? (M.out().area(G.x, G.y) || {}).n : M.ROOM[G.map].n)) || '')}　徽章 ${G.badge.length}　圖鑑 ${Object.keys(G.got).length}　${M.fmtT(G.sec)}</small></span></button>` : ''}<button type="button" data-f="new" ${G ? '' : 'data-1 class="go big"'}><span>${G ? '從頭開始' : '出門去'}</span></button><button type="button" class="bk" data-f="back">${U.ic('home')}<span>回小窩</span></button></div>`, {cls: 'm-choose', back: () => { M.close(); }, click: async (t, k) => { if (k === 'go'){ await U.fade(true); M.start(G); } else { if (G){ const i = await U.choose(['真的要從頭開始', '還是繼續就好'], {title: '現在的進度會不見喔', def: 1, cancel: false}); if (i !== 0) return; } await U.fade(true); M.start(M.newG(), true); } }});
};
})(globalThis.MON = globalThis.MON || {});
if (typeof window !== 'undefined') window.advOpen = () => MON.open();
