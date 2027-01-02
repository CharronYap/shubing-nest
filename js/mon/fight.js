/* 夢獸：對戰流程。把 js/mon/battle.js 吐出來的事情照順序演出來，B 螢幕放「戰鬥／包包／夢獸／逃跑」。
   M.fight({wild:[編號,等級]|夢獸, tr:訓練家 id, …}) → 'win'|'lose'|'run'|'catch'|'flee'；M.wild(…)、M.trainer(…) 是地圖上用的（含給錢、輸了回休息站、進化）。 */
(function(M){
'use strict';
const U = M.ui, C = M.scene, esc = U.esc;
let B = null, O = null, rushT = 0;
const HB = [[null, null], [null, null]], VS = [[null, null], [null, null]], hb = C.pair(HB), vis = C.pair(VS), clr = () => { for (const a of [...HB, ...VS]) a.fill(null); };   // 跟舞台一樣照「現在那一格」拿
const nm = m => M.nameOf(m);

/* ---------- 訊息：會自己往下，點一下馬上往下 ---------- */
const SP = () => [1.45, 1, .6][M.G && M.G.opt.txt != null ? M.G.opt.txt : 1];
const msg = (s, ms) => U.say(s, {bt: 1, auto: (ms || 620) * SP(), fast: M.G && M.G.opt.txt === 2});
const tell = s => U.say(s, {bt: 1});                  // 重要的：要點一下
// 不等的訊息：動畫一邊演
const show = s => { U.say(s, {bt: 1, hold: 1, fast: 1}); };

/* ---------- 血條 ---------- */
function mkBox(s){
  const d = document.createElement('div'), p = C.pos(s); d.className = 'm-hb ' + (s ? 'foe' : 'me') + (C.dbl ? ` d d${p}` : ''); if (C.dbl){ d.innerHTML = `<div class="r1"><b class="n"></b><span class="x"></span><span class="lv"></span></div><div class="r2"><span class="s"></span><span class="m-hp"><i></i></span>${s ? '' : '<span class="hn"></span>'}</div>`; U.ov.appendChild(d); return hb[s] = d; } d.innerHTML = `<div class="r1"><b class="n"></b><span class="x"></span><span class="lv"></span></div><div class="r2"><span class="s"></span><span class="m-hp"><i></i></span></div>${s ? '' : '<div class="r3"><span class="hn"></span></div><div class="xp"><i></i></div>'}`; U.ov.appendChild(d); return hb[s] = d;
}
function fillBox(s, m, o = {}){
  const d = hb[s] || mkBox(s), hp = o.hp == null ? m.hp : o.hp, mx = o.max || M.maxHp(m), st = o.st == null ? m.st : o.st, lv = o.lv || m.lv, w = vis[s]; vis[s] = {m, hp, mx, st, lv, xp: o.xp == null ? m.xp : o.xp, sg: w && w.m === m && !o.in ? w.sg : {}};
  d.querySelector('.n').textContent = nm(m); d.querySelector('.x').innerHTML = `${m.sh ? '<i class="shy">★</i>' : ''}${s && M.G && M.G.got[m.no] && O.wild ? '<i class="gt" title="抓過了"></i>' : ''}`; d.querySelector('.lv').innerHTML = `<small>Lv.</small>${lv}`; d.querySelector('.s').innerHTML = U.st(st); setBar(s, hp, mx, 1); if (!s) setXp(vis[0].xp, lv, m, 1); d.classList.add('on'); tags();
}
function setBar(s, hp, mx, now){ const d = hb[s]; if (!d) return; const b = d.querySelector('.m-hp'), i = b.querySelector('i'); b.className = 'm-hp ' + U.hpc(hp, mx); i.style.transition = now ? 'none' : ''; i.style.width = Math.max(0, hp / mx * 100) + '%'; const n = d.querySelector('.hn'); if (n) n.textContent = `${Math.max(0, Math.round(hp))}${C.dbl ? '/' : ' / '}${mx}`; d.classList.toggle('low', hp > 0 && hp * 5 <= mx); }
function setXp(xp, lv, m, now){ const d = hb[0], i = d && d.querySelector('.xp i'); if (!i) return; const a = M.xpAt(m.no, lv), b = M.xpAt(m.no, Math.min(100, lv + 1)); i.style.transition = now ? 'none' : ''; i.style.width = (lv >= 100 ? 100 : Math.max(0, Math.min(100, (xp - a) / Math.max(1, b - a) * 100))) + '%'; }
async function runBar(s, to, mx){ const v = vis[s]; if (!v) return; const from = v.hp; v.hp = to; v.mx = mx || v.mx; if (M.FAST){ setBar(s, to, v.mx, 1); return; } const n = Math.max(220, Math.min(760, Math.abs(from - to) / v.mx * 1100)) * SP() / C.rate, t0 = performance.now(); await new Promise(ok => { const f = () => { const k = Math.min(1, (performance.now() - t0) / n), h = from + (to - from) * k; setBar(s, h, v.mx, 1); if (k < 1 && U.root) requestAnimationFrame(f); else { setBar(s, to, v.mx, 1); ok(); } }; f(); }); lowTune(); }
const lowTune = () => { if (M.lowHp) M.lowHp(VS[0].some((v, p) => v && v.hp > 0 && v.hp * 5 <= v.mx && !(p && O && O.ally))); };
const hideBox = s => { if (hb[s]) hb[s].classList.remove('on'); };
/* 血條旁邊的小標籤：能力升降幾級、牆和順風還有幾回合、地上幾層積木；角落是天氣還有幾回合。
   演的時候跟著事件改（vis 的 sg、SD、WT），輪到我選的時候 sync() 對一次引擎 */
const BST = {atk: '攻', def: '防', spa: '特攻', spd: '特防', spe: '速', acc: '命中', eva: '閃避'}, SDN = {reflect: '棉被牆', lscreen: '窗簾牆', tail: '順風', spikes: '積木'};
let SD = [{}, {}], WT = ['', 0];
function tags(){
  if (M.FAST) return; for (const s of [0, 1]){ let own = 1; HB[s].forEach((d, p) => { const v = VS[s][p]; if (!d) return; let e = d.querySelector('.m-cps'); if (!e){ e = document.createElement('div'); e.className = 'm-cps'; d.appendChild(e); } const l = v ? Object.keys(BST).filter(k => v.sg[k]).map(k => `<i class="${v.sg[k] > 0 ? 'up' : 'dn'}">${BST[k]}${v.sg[k] > 0 ? '↑' : '↓'}${Math.abs(v.sg[k])}</i>`) : []; if (v && own && d.classList.contains('on')){ own = 0; for (const k in SDN) if (SD[s][k]) l.push(`<i>${SDN[k]} ${SD[s][k]}</i>`); } const h = l.join(''); if (e._h !== h) e.innerHTML = e._h = h; }); }
  let w = U.ov.querySelector('.m-wxc'); if (!WT[0]){ if (w) w.remove(); return; } if (!w){ w = document.createElement('div'); w.className = 'm-wxc' + (C.dbl ? ' d' : ''); U.ov.appendChild(w); } w.textContent = M.WX[WT[0]].n + (WT[1] > 0 ? ` ${WT[1]}` : '');
}
function sync(){ B.S.forEach((S, s) => { SD[s] = {reflect: S.reflect, lscreen: S.lscreen, tail: S.tail, spikes: S.spikes}; }); WT = [B.wx, B.wxN]; for (const b of B.on()){ const v = VS[b.side][b.p]; if (v && v.m === b.m) v.sg = Object.assign({}, b.sg); } tags(); }

/* ---------- 把事情一件一件演出來 ---------- */
const foc = e => { if (e.t === 'xp' || e.t === 'lv') C.foc(0, e.p); else if (e.side != null){ C.foc(e.side, e.p); if (e.q != null) C.foc(1 - e.side, e.q); } };
async function play(ev){
  for (let i = 0; i < ev.length; i++){
    if (!U.root) return; const e = ev[i], nx = ev[i + 1] || {}, S = B.S; if (C.dbl) foc(e);
    switch (e.t){
      case 'begin': break;
      case 'wildin': { const m = S[1].mons[e.i]; M.see(m.no); await C.wildIn(m); fillBox(1, m, {in: 1}); break; }
      case 'out': { const m = S[e.side].mons[e.i], k = nx.t === 'msg' && nx.k === 'quick' ? nx.s : ''; if (k){ show(k); i++; } if (e.side && !O.fair) M.see(m.no); const T = C.tr[e.side]; if (T) C.tw(T, {ox: e.side ? C.dbl ? 340 : 230 : C.dbl ? -330 : -260}, 330, 'in').then(() => C.trOff(T)); balls(); await C.sendOut(e.side, m); fillBox(e.side, m, {hp: e.hp, max: e.max, in: 1}); await C.sleep(120); break; }
      case 'back': hideBox(e.side); await C.recall(e.side); break;
      case 'msg': if (e.k === 'quick'){ show(e.s); await C.sleep(260); } else if (e.k === 'move'){ show(e.s); await C.sleep(330); } else await msg(e.s, e.k === 'eff' ? 560 : 640); break;
      case 'use': break;
      case 'anim': { const mv = M.MOVES[e.id]; if (!mv) break; if (e.late){ await C.play(e.side, mv, e); break; } if (e.miss){ if (mv.k !== 'x') await C.play(e.side, Object.assign({}, mv, {an: 'eye0'}), e); break; } if (e.n > 1 || !e.i) await C.play(e.side, mv, e); break; }
      case 'hit': await C.hit(e.side, e); break;
      case 'hp': { if (e.why === 'heal' || e.hp > e.old) C.heal(e.side); await runBar(e.side, e.hp, e.max); break; }
      case 'stat': { const v = vis[e.side]; if (v){ v.sg[e.k] = (v.sg[e.k] || 0) + e.n; tags(); } await C.stat(e.side, e.n); break; }
      case 'st': { const v = vis[e.side]; if (v) v.st = e.st; if (hb[e.side]) hb[e.side].querySelector('.s').innerHTML = U.st(e.st); if (e.st) await C.status(e.side, e.st); break; }
      case 'cnf': await C.conf(e.side); break; case 'zzz': await C.status(e.side, 'slp'); break; case 'par': await C.status(e.side, 'par'); break;
      case 'miss': await dodge(e.side); break; case 'block': await C.AN.shield[1](e.side); break;
      case 'chg': { const m = C.m[e.side]; if (e.k === 'air' && m){ await C.tw(m, {oy: -340}, 260, 'in'); m.gone = 1; m.nosh = 1; } else if (e.k === 'dig' && m){ m.nosh = 1; await C.tw(m, {oy: 90, al: 0}, 240, 'in'); m.gone = 1; } else if (!e.k && m && m.gone){ m.gone = 0; m.al = 1; m.oy = 0; m.nosh = 0; } break; }
      case 'sub': await C.sub(e.side, e.on); break; case 'side': { const q = SD[e.side]; if (e.k === 'break') q.reflect = q.lscreen = 0; else if (e.k.endsWith('0')) q[e.k.slice(0, -1)] = 0; else q[e.k] = e.n || (e.k === 'tail' ? 4 : 5); tags(); break; }
      case 'wx': C.setWx(e.w); WT = [e.w, 0]; tags(); break; case 'abil': abil(e); await C.sleep(420); break;
      case 'eat': M.sfx('eat'); await C.sleep(160); break; case 'item': M.sfx('item2'); await C.sleep(120); break;
      case 'xp': await xpEv(e, nx); break; case 'lv': await lvEv(e); break; case 'learn': await M.learnAsk(S[0].mons[e.i], e.id, {bt: 1}); break;
      case 'faint': hideBox(e.side); await C.faint(e.side); balls(); if (!e.side && M.lowHp){ if (C.dbl){ vis[0] = null; lowTune(); } else M.lowHp(false); } break;
      case 'ball': U.hideBox(); if (e.no) await C.block(e.id); else { if (e.ok){ hideBox(1); if (M.lowHp) M.lowHp(false); } await C.capture(e.id, e.n, e.ok, e.cc); } break;
      case 'say': { const T = O.tr; const t = C.trainer(1, O.trk); hideBox(1); const mm = C.m[1]; if (mm) mm.al = 0; t.ox = 200; await C.tw(t, {ox: 0}, 260, 'out'); await U.say(e.s, {bt: 1, n: O.trn, who: O.trk}); await C.tw(t, {ox: 230}, 240, 'in'); C.trainer(1, null); if (mm) mm.al = 1; if (hb[1]) hb[1].classList.add('on'); break; }
      case 'end': break;
    }
  }
}
async function dodge(s){ const m = C.m[s]; if (!m || M.FAST) return; M.sfx('dodge'); await C.tw(m, {ox: s ? 34 : -34}, 110, 'out'); await C.tw(m, {ox: 0}, 160); }
function abil(e){ const d = document.createElement('div'); d.className = 'm-abl ' + (e.side ? 'foe' : 'me'); d.innerHTML = `<small>${esc(e.n || '')}的特性</small><b>${(M.ABIL[e.ab] || [''])[0]}</b>`; U.ov.appendChild(d); M.sfx('abil'); setTimeout(() => d.remove(), 1500); }
/* 對手還有幾隻（訓練家） */
function balls(){ let d = U.ov.querySelector('.m-bls'); if (!O || O.wild) return; if (!d){ d = document.createElement('div'); d.className = 'm-bls' + (C.dbl ? ' d' : ''); U.ov.appendChild(d); } d.innerHTML = B.S[1].mons.map(m => `<i class="${m.hp > 0 ? '' : 'no'}"></i>`).join(''); }
async function xpEv(e, nx){ const m = B.S[0].mons[e.i]; if (e.on) await msg(`${nm(m)}拿到 ${e.n} 點經驗值！`, 420); else if (!xpEv.said){ xpEv.said = 1; await msg('隊伍裡其他夢獸也拿到一些經驗值！', 420); } if (e.act && hb[0] && vis[0]){ const lv = e.from.lv; M.sfx('xp'); if (e.lv > lv){ setXp(M.xpAt(m.no, lv + 1), lv, m); await C.sleep(430); } else { setXp(e.xp, lv, m); await C.sleep(430); } } }
async function lvEv(e){ const m = B.S[0].mons[e.i]; if (e.act){ await C.xpup(0); if (vis[0]) fillBox(0, m, {lv: e.lv, hp: Math.min(e.hp, e.now.hp), max: e.now.hp, xp: M.xpAt(m.no, e.lv)}); } else M.sfx('lvup'); if (e.act) setTimeout(() => { if (hb[0] && vis[0] && vis[0].m === m) setXp(m.lv === e.lv ? m.xp : M.xpAt(m.no, e.lv + 1), e.lv, m); }, 60); lvCard(e); await tell(`${nm(m)}升到 ${e.lv} 級了！`); const d = U.ov.querySelector('.m-lvc'); if (d) d.remove(); }
function lvCard(e){ const old = U.ov.querySelector('.m-lvc'); if (old) old.remove(); const d = document.createElement('div'); d.className = 'm-lvc'; d.innerHTML = M.STATS.map(k => `<div><span>${M.STAT_N[k]}</span><b>${e.now[k]}</b><em>＋${e.now[k] - e.old[k]}</em></div>`).join(''); U.ov.appendChild(d); }

/* ---------- 學招（對戰裡外都用） ---------- */
M.learnAsk = async (m, id, o = {}) => {
  const mv = M.MOVES[id], n = nm(m); if (m.mv.some(q => q.id === id)) return false; if (m.mv.length < 4){ M.teach(m, id); M.sfx('learn'); await U.say(`${n}學會了【${mv.n}】！`, {bt: o.bt}); return true; }
  await U.say(`${n}想學【${mv.n}】，可是已經會四招了。`, {bt: o.bt});
  for (;;){ const i = await pickMove(m, id); if (i >= 0){ const old = M.MOVES[m.mv[i].id].n; M.teach(m, id, i); M.sfx('learn'); await U.say(`${n}把「${old}」忘掉了。`, {bt: o.bt}); await U.say(`然後學會了【${mv.n}】！`, {bt: o.bt}); return true; } if (await U.ask(`不學【${mv.n}】了嗎？`, {yes: '不學了', no: '再想想', bt: o.bt})) { await U.say(`${n}沒有學【${mv.n}】。`, {bt: o.bt}); return false; } }
};
const mvRow = (q, extra) => { const mv = M.MOVES[q.id]; return `<span class="mr">${U.type(mv.t, 1)}<b>${mv.n}</b><small>${mv.k === 'x' ? '變化' : `威力 ${mv.pw > 1 ? mv.pw : '—'}`}・命中 ${mv.ac || '—'}・PP ${q.pp == null ? mv.pp : q.pp + '/' + M.ppMax(q)}</small>${extra || ''}</span>`; };
M.mvRow = mvRow;
const pickMove = (m, id) => new Promise(ok => { let p = null; const N = M.MOVES[id], f = p => { const k = p && p.dataset.f ? p.dataset.f.split(':')[1] : ''; const mv = k === 'n' ? N : M.MOVES[(m.mv[+k] || {}).id] || N; return `${mv.n}：${mv.ds}`; }; if (M.FAST){ setTimeout(() => ok(M.pickForget ? M.pickForget(m, id) : -1), 0); return; }
  p = U.push(`<div class="m-hd"><b>要忘掉哪一招？</b></div><div class="m-ch m-sc mvs">${m.mv.map((q, i) => `<button type="button" data-f="f:${i}">${mvRow(q)}</button>`).join('')}<button type="button" class="go" data-f="f:n" data-1>${mvRow({id}, '<em>新的</em>')}</button><button type="button" class="bk" data-f="back">${U.ic('back')}<span>不學新的</span></button></div><p class="m-dsc"></p>`, {cls: 'm-choose', back: () => { U.pop(p); ok(-1); }, move: t => { const d = p && p.el.querySelector('.m-dsc'); if (d) d.textContent = f(t); }, click: async (t, k, v) => { if (v === 'n'){ p.el.querySelector('.m-dsc').textContent = f(t); return; } if (p.sel === v){ U.pop(p); ok(+v); return; } p.sel = v; p.el.querySelectorAll('.m-ch button').forEach(b => b.classList.toggle('on', b === t)); p.el.querySelector('.m-dsc').innerHTML = `${esc(f(t))}<br><em>再點一次就忘掉「${M.MOVES[m.mv[+v].id].n}」</em>`; }}); p.el.querySelector('.m-dsc').textContent = `${N.n}：${N.ds}`; });

/* ---------- B 螢幕：四個大按鈕 ---------- */
const lastBall = () => { const b = M.G.bag, l = Object.keys(b).filter(id => M.ITEMS[id] && M.ITEMS[id].g === 'ball'); return M.G.lball && b[M.G.lball] ? M.G.lball : l[0] || ''; };
// A＝問哪一隻；雙打問第二隻的時候 j＝1、xs＝第一隻選好的（可以按返回重選）
const askAct = (A = B.S[0].b, j = 0, xs = []) => new Promise(ok => {
  B.who = A; const lb = O.wild && !O.noCatch ? lastBall() : '', P = G0(), n = P.filter(M.alive).length, tk = xs.filter(x => x.a === 'sw').map(x => x.i); point(A); show(`${nm(A.m)}要做什麼？`); sync(); if (M.FAST){ setTimeout(() => ok(M.auto ? M.auto(B, O, A, xs) : {a: 'move', i: Math.max(0, A.m.mv.findIndex((_, i) => !B.usable(A, i))), t: 0}), 0); return; }
  const p = U.push(`<div class="m-fg"><button type="button" class="f1" data-f="f" data-1>${U.ic('fight')}<b>戰鬥</b></button><div class="rw"><button type="button" class="f2" data-f="b" ${O.noBag ? 'disabled' : ''}>${U.ic('bag')}<b>包包</b></button><button type="button" class="f3" data-f="p">${U.ic('team')}<b>夢獸</b><small>${n}/${P.length}</small></button>${j ? `<button type="button" class="f4" data-f="back">${U.ic('back')}<b>重選</b></button>` : `<button type="button" class="f4" data-f="r">${U.ic('flee')}<b>${O.wild ? '逃跑' : O.give ? '先醒來' : '不能跑'}</b></button>`}</div>${lb ? `<button type="button" class="qb" data-f="q">${M.icon(lb)}<b>丟${M.ITEMS[lb].n}</b><small>${M.G.bag[lb]} 個</small></button>` : ''}</div>`, {cls: 'm-fgp', back: j ? () => end('back') : null, click: async (t, k) => {
    if (k === 'f'){ if (B.locked(A)){ end({a: 'move', i: 0}); return; } if (!B.anyMove(A)){ const q = await pickTg(A, M.MOVES.struggle); if (q >= 0) end({a: 'move', i: 0, t: q}); return; } for (;;){ const i = await pickFight(A); if (i < 0) return; const q = await pickTg(A, M.MOVES[A.m.mv[i].id]); if (q >= 0){ end({a: 'move', i, t: q}); return; } } }
    else if (k === 'q'){ if (M.boxFull()){ U.toast('收納箱滿了，先讓幾隻回去自由生活吧。'); M.sfx('no'); return; } M.G.lball = lb; M.addItem(lb, -1); end({a: 'ball', id: lb}); }
    else if (k === 'p'){ if (B.locked(A)){ U.toast('現在還不能換。'); return; } const i = await M.pickMon({title: '要換誰上場？', b: B, verb: '換上場', act: B.dbl ? B.on(0).map(x => x.i).concat(tk) : A.i}); if (i >= 0){ if (B.trapped(A)){ U.toast(`${esc(nm(A.m))}被纏住了，走不開！`); return; } end({a: 'sw', i}); } }
    else if (k === 'b'){ const x = await M.bagFight(B, O); if (x) end(x); }
    else if (k === 'r'){ if (O.give){ if (await U.ask('要先醒來嗎？\n（這一場就不算了。）', {bt: 1, yes: '先醒來', no: '繼續做夢'})) end({a: 'quit'}); else show(`${nm(A.m)}要做什麼？`); return; } if (!O.wild){ show('訓練家對戰，不能逃跑！'); M.sfx('no'); return; } if (O.noRun){ show('現在不能逃！'); M.sfx('no'); return; } end({a: 'run'}); } }}), end = x => { U.pop(p); ok(x); };
});
const G0 = () => B.split ? B.S[0].mons.slice(0, B.split) : B.S[0].mons;   // 我自己的（不算搭檔的）
/* 雙打：現在問誰，那隻的血條亮起來、頭上有箭頭 */
const point = A => { if (!C.dbl) return; C.ptr = A ? [A.side, A.p] : null; HB.forEach((l, s) => l.forEach((d, p) => { if (d) d.classList.toggle('cur', !!A && A.side === s && A.p === p); })); };
/* 一隻一隻問。第二隻按「重選」就回到第一隻，用掉的道具放回包包 */
const askDuo = async () => { const l = B.cmd(), xs = []; while (xs.length < l.length){ const x = await askAct(l[xs.length], xs.length, xs); if (x === 'back'){ const y = xs.pop(); if (y && y.a === 'item') M.addItem(y.id, 1); continue; } xs.push(x); } point(null); return xs; };
/* 雙打：打哪一隻。範圍招、只對自己用的、對面只剩一隻就不用問 */
const pickTg = (A, mv) => new Promise(ok => {
  const F = B.dbl ? B.on(1) : []; if (!B.dbl){ ok(0); return; } if (F.length < 2 || M.toSelf(mv) || M.spread(mv.id) || (mv.sp || '').includes('rampage')){ ok(F[0] ? F[0].p : 0); return; }
  const kn = f => M.G.got[f.m.no] || M.G.seen[f.m.no] > 1 || !O.wild, end = v => { U.pop(p); point(v < 0 ? A : null); ok(v); };
  const p = U.push(`<div class="m-tgs">${F.map((f, i) => { const [et, ec] = mv.k !== 'x' && mv.t && kn(f) ? EFT(M.eff(mv.t, f.t)) : ['', '']; return `<button type="button" data-f="t:${f.p}" ${i === (A.v.lastT || 0) ? 'data-1' : ''}><i>${M.imgTag(f.m.no, {sh: f.m.sh})}</i><b>${esc(nm(f.m))}</b><span class="m-hp ${U.hpc(f.m.hp, f.base.hp)}"><i style="width:${f.m.hp / f.base.hp * 100}%"></i></span>${et ? `<em class="${ec}">${et}</em>` : ''}</button>`; }).join('')}</div><div class="m-mvb"><button type="button" class="bk" data-f="back">${U.ic('back')}<span>返回</span></button></div>`, {cls: 'm-mvp', back: () => end(-1), move: t => { const v = t.dataset.f.split(':'); if (v[0] === 't') point(B.S[1].bs[+v[1]]); }, click: (t, k, v) => { A.v.lastT = F.findIndex(f => f.p === +v); end(+v); }}); show(`「${mv.n}」要打哪一隻？`); point(F[A.v.lastT || 0] || F[0]);
});
const EFT = e => e === 0 ? ['沒有效果', 'n'] : e > 1 ? ['效果絕佳', 'g'] : e < 1 ? ['不太好', 'b'] : ['', ''];
const pickFight = A => new Promise(ok => {
  const fs = B.dbl ? B.on(1) : [], F = B.dbl ? fs.length === 1 ? fs[0] : null : B.S[1].b, known = F && (M.G.seen[F.m.no] || 0) && (M.G.got[F.m.no] || M.G.seen[F.m.no] > 1 || !O.wild || M.G.win > 0); let p;
  const html = `<div class="m-mvs">${[0, 1, 2, 3].map(i => { const q = A.m.mv[i]; if (!q) return '<span class="mv no"></span>'; const mv = M.MOVES[q.id], why = B.usable(A, i), e = F && mv.k !== 'x' && known ? M.eff(mv.t, F.t) : 1, [et, ec] = mv.k !== 'x' && known ? EFT(e) : ['', '']; return `<button type="button" class="mv ${why ? 'off' : ''}" data-f="m:${i}" ${i === (A.v.lastI || 0) ? 'data-1' : ''} style="--c:${M.TYPES[mv.t].c};--d:${M.TYPES[mv.t].d}"><b>${mv.n}</b><span class="t">${M.TYPES[mv.t].n}</span><small>${mv.k === 'x' ? '變化' : '威力 ' + (mv.pw > 1 ? mv.pw : '—')}</small><span class="pp ${q.pp * 4 <= M.ppMax(q) ? 'lo' : ''}">PP ${q.pp}/${M.ppMax(q)}</span>${et ? `<em class="${ec}">${et}</em>` : B.dbl && M.spread(q.id) ? `<em class="s">${M.spread(q.id) === 2 ? '全部' : '兩隻'}</em>` : ''}</button>`; }).join('')}</div><div class="m-mvb"><button type="button" class="in" data-f="i">${U.ic('info')}<span>招式說明</span></button><button type="button" class="bk" data-f="back">${U.ic('back')}<span>返回</span></button></div>`;
  p = U.push(html, {cls: 'm-mvp', back: () => { U.pop(p); ok(-1); }, click: async (t, k, v) => { if (k === 'i'){ p.info = !p.info; p.el.classList.toggle('inf', !!p.info); show(p.info ? '點一招，看牠的說明。' : `${nm(A.m)}要用哪一招？`); return; } if (p.info){ const mv = M.MOVES[A.m.mv[+v].id]; show(`${mv.n}（${M.TYPES[mv.t].n}・${M.K_N[mv.k]}）${mv.ds}${B.dbl && M.spread(mv.id) ? M.spread(mv.id) === 2 ? '旁邊的夥伴也會被打到！' : '對面兩隻都會打到。' : ''}`); return; } const why = B.usable(A, +v); if (why){ show(why); M.sfx('no'); return; } A.v.lastI = +v; U.pop(p); ok(+v); }}); show(`${nm(A.m)}要用哪一招？`);
});

/* ---------- 過場：進對戰 ---------- */
async function wipe(big, vs){
  U.noBanner(); if (M.FAST) return; if (M.calm()){ await U.fade(true, '#2b2440', 260); return; } for (let i = 0; i < (big && !vs ? 3 : 2); i++){ U.flash('#fff', 130); await M.wait(150); } const v = vs && await vs(), d = document.createElement('div'); d.className = 'm-wp' + (big ? ' big' : ''); d.innerHTML = big ? '<i></i>' : Array.from({length: 10}, (_, i) => `<i style="--i:${i}"></i>`).join(''); U.A.appendChild(d); await M.wait(big ? 520 : 460); wipe.el = d; if (v) v.remove();
}
async function unwipe(){ const d = wipe.el; wipe.el = null; if (M.calm()){ await U.fade(false, null, 220); return; } if (!d) return; d.classList.add('out'); setTimeout(() => d.remove(), 460); await M.wait(200); }
/* ---------- 登場：館主、皮蛋、早睡團、四天王、冠軍。兩塊布從兩邊縫起來，點一下就跳過 ----------
   [底色, 條紋, 名字前面的頭銜]：先看訓練家 id，沒有再看是誰 */
const BIGT = {
  egg: ['#ffe48c', '#ffd35a', '枕頭鎮道館　館主'], platy: ['#8fe0e6', '#62c9d4', '泡泡港道館　館主'], moodeng: ['#e5bd94', '#d4a172', '泥巴村道館　館主'], snoopy: ['#a9d2fb', '#82b9f2', '雲朵市道館　館主'],
  dog: ['#ffc07a', '#ffa64d', '勁敵'], amer: ['#c6a48c', '#ad866b', '失眠團　幹部'], espr: ['#b59bb0', '#9a7d96', '失眠團　幹部'], piggy: ['#ffb0c0', '#fb8fa6', '失眠團　老大'], re_piggy: ['#ffb0c0', '#fb8fa6', '早睡團　老大'],
  mochi: ['#ffd0e0', '#fbb2cb', '四天王'], chestnut: ['#d8b48a', '#c2986a', '四天王'], snowball: ['#c4ecfa', '#9fdcf3', '四天王'], maple: ['#ffae86', '#fb8c5e', '四天王'], dino: ['#a8dc9a', '#84c874', '冠軍'], nyanko: ['#ffe9c4', '#fbd79e', '保鑣（自己說的）'],
  sail_moo: ['#8fe0e6', '#62c9d4', '地毯海最大的浪'], sail_dog: ['#ffc07a', '#ffa64d', '勁敵'],
};
const VA = {dino: [1, 23], dog: [4, 22]};   // 側多少才看得到臉：[在我這邊, 在對面]
const vsPic = (k, s) => M.isDoll(k) ? M.dollSrc(k, 0, (VA[k] || [2, 22])[s]) : 'data:image/svg+xml;utf8,' + encodeURIComponent(M.who(k, 'f', 0, 5));
const versus = async (T, id, al) => {
  const [c, s, t] = BIGT[id] || BIGT[T.k] || BIGT.dog, im = (l, s) => l.map((k, i) => `<img class="i${i}${M.isDoll(k) ? '' : ' wh'}" src="${vsPic(k, s)}" alt="">`).join(''), me = M.G.lead, d = document.createElement('div'); let go = () => {}; await Promise.race([Promise.all([O.trk, T.k2, me, al && al.k].filter(k => k && M.isDoll(k)).map(M.dollLoad)), M.wait(900)]);
  d.className = 'm-vs' + (al || T.k2 ? ' two' : ''); d.style.cssText = `--c:${c};--s:${s}`;
  d.innerHTML = `<div class="h f">${im([O.trk].concat(T.k2 ? [T.k2] : []), 1)}</div><div class="h p">${im([me].concat(al ? [al.k] : []), 0)}</div><svg viewBox="0 0 100 100" preserveAspectRatio="none"><g class="tl"><path d="M0 62L100 38"/><path d="M0 62L100 38"/></g><g class="wd"><path d="M58 0L42 100"/><path d="M58 0L42 100"/></g></svg><div class="n f"><small>${T.tag || t}</small><b>${esc(T.full || (M.isDoll(O.trk) ? M.DOLL[O.trk].n : T.n))}${T.k2 ? `、${esc(M.isDoll(T.k2) ? M.DOLL[T.k2].n : T.n2)}` : ''}</b></div><div class="n p"><b>${M.DOLL[me].n}${al ? `、${esc(al.n)}` : ''}</b></div><b class="v"><i>V</i><i>S</i></b>`;
  const hold = U.push('<div class="m-wt"></div>', {cls: 'm-waitp', key: () => { go(); return true; }, click: () => go()}); d.onpointerdown = () => go(); U.A.appendChild(d); M.sfx('vs'); await Promise.race([M.wait(1750), new Promise(ok => { go = ok; })]); U.pop(hold); return d;
};
/* 現在的地方 → 對戰背景 */
M.battlePlace = o => {
  const a = M.areaNow() || {}, W = M.W, ph = M.sky(); if (o.place) return o.place; if (a.bp) return Object.assign({ph}, a.bp); if (o.where === 'w' || W.p && W.p.surf) return W.map && W.map.cave ? {k: 'cave', th: W.map.o.th || 'cave'} : {k: 'water', ph, th: 'beach'};
  if (W.map && W.map.out) return {k: 'field', th: a.th || 'grass', ph: W.weather && W.weather() === 'rain' ? 'rain' : ph, grass: o.where === 'g'}; if (W.map && W.map.cave) return W.map.o.sea ? {k: 'field', th: W.map.o.th, ph, grass: o.where === 'g'} : {k: 'cave', th: W.map.o.th || 'cave'}; const r = W.map && W.map.o || {}; return {k: 'room', fl: 'wood', wl: r.wl || '#fff0d8', deco: r.bdeco};
};

/* ================= 打一場 ================= */
/* o: wild:[no,lv] 或夢獸物件；tr:訓練家；demo 示範；legend；place；bgm；noRun；noCatch；where 'g|w|c'；wx
   mine 用這一隊打，不用真的隊伍（tape.js 的夢話）；fair 公平：沒有經驗、沒有包包、沒有吃飽的加成、不登記圖鑑；give 可以中途不打了（res 是 'quit'） */
M.fight = async o => {
  const G = M.G, T = o.tr ? (typeof o.tr === 'string' ? M.TR[o.tr] : o.tr) : null; O = Object.assign({}, o, {wild: !!o.wild}); if (o.fair) O.noBag = 1; let foe, wm = null;
  if (o.wild){ wm = o.wild.lv ? o.wild : M.make(o.wild[0], o.wild[1], o.mk); if (o.where !== 'gift' && !o.wild.lv) wm.it = wm.it || wildItem(wm.no); foe = {mons: [wm], ai: o.legend ? 2 : 0}; }
  else { const cl = M.TCLASS[T.k] || ''; O.trk = o.k || T.k; O.trn = T.full || (M.isDoll(O.trk) ? M.DOLL[O.trk].n : (T.cl != null ? T.cl : cl) + T.n); foe = {mons: T.m.map(q => mkFoe(q, T)), name: O.trn + (T.n2 && !T.m2 ? `和${T.n2}` : ''), ai: T.ai == null ? 1 : T.ai, items: T.items || [], last: T.last || ''}; }
  const dbl = !!(T && T.dbl), al = o.ally ? Object.assign({}, o.ally) : null; if (al && M.isDoll(al.k)){ al.k = M.swapDoll(al.k); al.n = M.DOLL[al.k].n; } O.dbl = dbl; if (dbl && T.m2){ foe.split = foe.mons.length; foe.names = [O.trn, name2(T)]; foe.mons = foe.mons.concat(T.m2.map(q => mkFoe(q, T))); }
  const demo = o.demo, party = (demoN = 0, demo) ? [M.make(25, 15, {iv: [20, 20, 20, 20, 20, 20]})] : o.mine || G.party, was = M.mode, me = demo ? 'nyanko' : G.lead;
  const fed = !demo && !o.fair && T && typeof fedAdv === 'function' ? (() => { try { return fedAdv(G.lead); } catch (e) { return null; } })() : null;   // 主角今天在小窩吃飽飽（js/food.js）：跟人對戰才有
  const big = o.legend || T && (T.big || M.isDoll(O.trk)); if (T || o.legend) party.forEach(() => 0);
  M.bgm(o.bgm || T && T.bgm || (o.legend ? 'legend' : T ? (T.team ? 'grunt' : 'trainer') : 'wild')); await wipe(big, T && big && G.opt.anim !== 0 ? () => versus(T, typeof o.tr === 'string' ? o.tr : '', al) : null);
  M.mode = 'battle'; C.reset(); C.dbl = dbl ? 1 : 0; U.ov.innerHTML = ''; clr(); SD = [{}, {}]; WT = ['', 0]; xpEv.said = 0; U.keep(1); await C.setBg(M.battlePlace(o)); if (U.root) U.root.classList.add('bat'); const hold = U.push('<div class="m-wt"></div>', {cls: 'm-waitp'});
  const mine = al ? {mons: party.concat(al.m.map(q => mkFoe(q, {iv: al.iv == null ? 22 : al.iv}))), split: party.length, names: [M.DOLL[me].n, al.n], name: M.DOLL[me].n, ai2: al.ai} : {mons: party, name: M.DOLL[me].n};
  B = new (dbl ? M.Duo : M.Battle)({me: mine, foe, wild: O.wild, night: M.night(), wx: o.wx || (M.W.weather && M.W.map && M.W.map.out && M.W.weather() === 'rain' ? 'rain' : M.areaNow() && M.areaNow().bwx || ''), place: o.where === 'w' ? 'water' : M.W.map && M.W.map.cave ? 'cave' : 'grass', shift: G.opt.shift !== 0, fed, fedWho: M.DOLL[me].n, noRun: o.noRun, noCatch: o.noCatch, demo: demo ? {mon: 1} : 0, legend: o.legend, sneak: o.sneak, easy: o.easy, help: o.help || 0, sure: demo ? 1 : 0, noXp: demo || o.fair ? 1 : 0, dex: demo || o.fair ? 0 : (n => n >= 45 ? 2.5 : n >= 30 ? 2 : n >= 20 ? 1.5 : n >= 10 ? 1 : 0)(M.dexN())});
  const ts = [C.trainer(0, me)]; if (T) ts.push(C.trainer(1, O.trk)); if (dbl){ if (al){ C.foc(0, 1); ts.push(C.trainer(0, al.k)); C.foc(0, 0); } if (T.k2){ C.foc(1, 1); ts.push(C.trainer(1, T.k2)); C.foc(1, 0); } } await unwipe(); if (!M.FAST){ const l = ts.map(t => C.tw(t, {ox: 0}, 420, 'out')); if (T){ await Promise.all(l); await C.sleep(120); } }
  let r = B.go(); await play(r.ev); let steps = 0;
  while (r.need !== 'end' && U.root && steps++ < 900){
    let x; if (r.need === 'act'){ if (demo){ x = await demoAct(); } else { x = dbl ? await askDuo() : await askAct(); if ([].concat(x).some(q => q.a === 'item' || q.a === 'ball')) U.hideBox(); } }
    else if (r.need === 'sw') x = await mustSwitch(); else if (r.need === 'ask') x = await wantSwitch(); if (x && x.a === 'quit'){ r = {need: 'end', res: 'quit', ev: []}; break; } r = B.go(x); await play(r.ev);
  }
  const res = r.res; for (const [m, id] of B.lost || []) if (m && !m.it) m.it = id; // 被拍掉的道具還給牠
  if (M.lowHp) M.lowHp(false); const cm = B.caught; const ups = [...B.up].map(i => party[i]);
  if (res === 'win' && T){ M.bgm(T.big || M.isDoll(O.trk) ? 'winbig' : 'win'); if (!T.quiet){ const in2 = [0, 1].slice(0, dbl && T.k2 ? 2 : 1).map(p => { C.foc(1, p); C.m[1] = null; const t = C.trainer(1, p ? T.k2 : O.trk); t.ox = 230 + p * 60; return C.tw(t, {ox: 0}, 300, 'out'); }); C.foc(1, 0); await Promise.all(in2); await U.say(`打贏${dbl && T.n2 ? `${O.trn}和${name2(T)}` : O.trn}了！`, {bt: 1}); for (const s of [].concat(T.end || [])) await trSay(s, T, O.trn, O.trk, (t, n, w) => U.say(t, {bt: 1, n, who: w})); } }
  else if (res === 'win' && !demo) M.bgm('winw');
  U.keep(0); const back = async () => { await U.fade(true, null, 240); M.mode = was || 'field'; C.reset(); U.ov.innerHTML = ''; clr(); if (U.root) U.root.classList.remove('bat'); U.hideBox(); while (U.panes.includes(hold)) U.pop(hold); };
  return {res, T, cm, ups, back, demo};
};
/* 兩個人一起的訓練家：k2／n2＝第二個人，m2＝第二個人自己的隊伍（沒有就是兩個人共用 m）。說的話前面寫「2:」＝第二個人說的 */
const name2 = T => T.n2 ? (M.isDoll(T.k2) ? M.DOLL[T.k2].n : (T.cl2 != null ? T.cl2 : M.TCLASS[T.k2] || '') + T.n2) : '';
const trSay = (s, T, n, w, f) => s.startsWith('2:') ? f(s.slice(2), M.isDoll(T.k2) ? T.k2 : name2(T) || n, T.k2) : f(s, n, w);
M.trSay = trSay;
const wildItem = M.wildItem = no => { const r = Math.random(), t = M.DEX[no].t[0]; return r < .04 ? 'nut' : r < .055 ? 'pil_' + t : r < .07 ? 'sequin' : ''; };
function mkFoe(q, T){ if (!Array.isArray(q)) return q; const [no, lv, x = {}] = q; const iv = T.iv == null ? (T.big ? 22 : 9) : T.iv; const m = M.make(no, lv, {iv: M.STATS.map(() => iv), mv: x.mv, it: x.it || '', sh: 0, na: x.na == null ? undefined : x.na, ab: x.ab || 0, ev: T.big ? M.STATS.map(k => Math.min(60, lv)) : undefined}); return m; }
let demoN = 0;
async function demoAct(){ demoN++; const A = B.S[0].b; if (demoN === 1){ await U.say('先出招，把牠打累一點。不要打倒，倒了就抓不到了。', {bt: 1, n: '貓咪老師', who: 'nyanko'}); return {a: 'move', i: gentle(A)}; } await U.say('體力變少了。這時候丟捕夢球。', {bt: 1, n: '貓咪老師', who: 'nyanko'}); demoN = 0; return {a: 'ball', id: 'ball'}; }
const gentle = A => { let k = 0, p = 1e9; A.m.mv.forEach((q, i) => { const m = M.MOVES[q.id], w = m.pw * M.eff(m.t, B.S[1].b.t) * (A.t.includes(m.t) ? 1.5 : 1); if (m.k !== 'x' && w > 0 && w < p){ p = w; k = i; } }); return k; };
const mustSwitch = async () => { if (B.dbl) return duoSwitch(); if (M.FAST) return M.autoSw ? M.autoSw(B) : B.S[0].mons.findIndex((m, i) => m.hp > 0 && i !== (B.why === 'uturn' ? B.S[0].b.i : -1)); if (B.why !== 'uturn' && O.wild && !O.noRun && !O.legend){ } show(B.why === 'uturn' ? '要換誰上來？' : '下一隻派誰？'); return M.pickMon({title: '派誰上場？', b: B, verb: '上場', act: B.why === 'uturn' ? B.S[0].b.i : -1, must: 1}); };
const duoSwitch = async () => { const u = B.why === 'uturn', l = B.free(0, u ? B.S[0].f : B.slot); if (M.FAST) return M.autoSw ? M.autoSw(B, l) : l[0]; show(u ? '要換誰上來？' : '下一隻派誰？'); return M.pickMon({title: '派誰上場？', b: B, verb: '上場', act: B.S[0].mons.map((_, i) => i).filter(i => !l.includes(i) && B.S[0].mons[i].hp > 0), must: 1}); };
const wantSwitch = async () => { if (M.FAST) return -1; await U.say(`${O.trn}接下來要派出${B.nextName}。\n要換夢獸嗎？`, {bt: 1, hold: 1}); const i = await U.choose(['不換，繼續', '換一隻'], {cancel: false, keep: 1}); if (i !== 1) return -1; return M.pickMon({title: '要換誰？', b: B, verb: '換上場', act: B.S[0].b.i}); };

/* 特性「撿東西」：打完以後，沒有帶東西的有一成機會撿一個回來。[到幾級, 常撿到的, 難得撿到的] */
const PICK = [[20, ['candy', 'ball', 'berry', 'tea'], ['good', 'nut', 'sequin']], [40, ['cocoa', 'good', 'berry', 'nut'], ['honey', 'sequin', 'peach']], [60, ['cake', 'sweet', 'honey', 'peach'], ['pearl', 'ppup', 'dream']], [101, ['feast', 'sweet', 'honeypot', 'peach'], ['gold', 'dream', 'ppup']]];
M.pickup = P => { const l = []; for (const m of P) if (M.abOf(m) === 'pickup' && !m.it && Math.random() < .1){ const q = PICK.find(q => m.lv <= q[0]), k = Math.random() < .2 ? q[2] : q[1], id = k[Math.floor(Math.random() * k.length)]; M.addItem(id, 1); l.push([m, id]); } return l; };
/* 打完之後：抓到的登記、進化、回到地圖 */
async function after(x){
  const G = M.G; if (x.res === 'catch' && x.cm && !x.demo) await M.caught(x.cm); await x.back(); if (x.res !== 'lose' && !x.demo && G.party.length && !G.party.some(M.alive)){ const m = G.party[0]; m.hp = 1; await U.fade(false, null, 200); await U.say(`${nm(m)}聽到打贏了，又慢慢站了起來。`, {bt: 1}); U.hideBox(); } if (x.res !== 'lose') for (const m of x.ups) await M.tryEvo(m); if (x.res === 'win' || x.res === 'catch'){ const l = x.demo ? [] : M.pickup(G.party); if (l.length) U.toast(l.map(([m, id]) => `${esc(nm(m))}不知道從哪裡撿來一個【${M.ITEMS[id].n}】。`).join('<br>'), 2600); } if (M.lowHp) M.lowHp(false);
}
/* 進化：可以按 B 停 */
M.tryEvo = async (m, item) => { const to = item || (m.hp > 0 ? M.evoTo(m, 'lv', M.night() ? 'night' : 'day') : 0); if (!to) return false; const was = M.mode, S = M.scene, G = M.G; let stop = false; await U.fade(true, null, 200); M.bgm('evo'); S.reset(); S.big = {a: m.no, b: to, ka: 1, kb: 0, w: 0, sh: m.sh}; M.mode = 'battle'; U.keep(1); const pn = U.push(item ? '<div class="m-wt"></div>' : `<div class="m-evb"><button type="button" data-f="stop">${U.ic('x')}<span>先不要進化</span></button></div>`, {cls: 'm-waitp', key: k => { if (!item && k === 'b'){ stop = true; return true; } }, click: () => { stop = true; }}); await U.fade(false, null, 200); const old = nm(m); await U.say(`咦……${old}的樣子怪怪的……`, {bt: 1, auto: 900}); U.hideBox(); const ok = await S.evolve(m, to, () => stop); U.set(pn, '<div class="m-wt"></div>');
  if (ok){ const learn = M.evolve(m, to); M.see(to); G.got[to] = 1; M.bgm('win'); await U.say(`恭喜！${old}進化成【${M.DEX[to].n}】了！`, {bt: 1}); for (const id of learn) await M.learnAsk(m, id, {bt: 1}); } else { M.bgm(null); await U.say(`${old}停下來了。維持現在的樣子也很好。`, {bt: 1}); }
  await U.fade(true, null, 240); U.pop(pn); S.reset(); M.mode = was || 'field'; U.keep(0); U.hideBox(); if (M.W.map) M.W.music(); await U.fade(false, null, 240); return ok; };
/* 抓到了 */
/* 隊伍滿了，新的已經在收納箱最後一格：問要不要換一隻下來 */
M.boxed = async (m, o = {}) => {
  const G = M.G, P = G.party, n = nm(m), i = G.box.indexOf(m); if (M.FAST || i < 0) return U.say(`隊伍滿了，${n}先住到收納箱。`, o);
  await U.say(`隊伍已經六隻了。${n}要住哪裡？`, Object.assign({hold: 1}, o)); let j = -1; while (await U.choose(['先住到收納箱', '換一隻下來，帶著牠走'], {cancel: false, keep: 1}) === 1){ j = await M.pickMon({title: '換誰去收納箱休息？'}); if (j >= 0) break; }
  if (j < 0) return U.say(`${n}先住到收納箱。之後可以在休息站換。`, o); const q = P[j]; P[j] = m; M.heal(q); G.box[i] = q; M.sfx('swap'); await U.say(`${nm(q)}去收納箱休息。${n}跟在你後面了！`, o);
};
M.caught = async (m, t) => {
  M.bgm('caught'); await U.say(t || `抓到了！【${M.DEX[m.no].n}】是朋友了！`, {bt: 1}); const r = M.catchMon(m); coins(); if (r.first && M.F('dex')){ U.stage(M.dexCard ? M.dexCard(m.no) : '', 'dexn'); await U.say(`${M.DEX[m.no].n}記到圖鑑裡了！`, {bt: 1}); } if (!r.first) U.stage(`<div class="m-one"><div class="pc">${M.imgTag(m.no, {sh: m.sh})}</div><b>${M.DEX[m.no].n}</b></div>`, 'pick');
  await M.ST.nick(M.g, m); if (r.box) await M.boxed(m, {bt: 1}); U.stage(null);
};
/* 小窩的幣：每天前五場打贏或抓到，各 2 枚 */
function coins(){ const G = M.G, d = typeof todayStr === 'function' ? todayStr() : new Date().toISOString().slice(0, 10); if (G.day !== d){ G.day = d; G.n = 0; } G.win++; if (G.n >= 5 || typeof S === 'undefined' || S.coins == null) return; G.n++; S.coins += 2; G.cn = (G.cn || 0) + 2; if (typeof save === 'function') save(); }
/* 小窩的小心願：用這隻娃娃當主角打完一場 */
const hope = () => { if (typeof hopeHit === 'function') try { hopeHit('adv', [M.G.lead]); } catch (e) {} };

/* 野生 */
M.wild = async (no, lv, o = {}) => { const x = await M.fight(Object.assign({wild: typeof no === 'object' ? no : [no, lv]}, o)); if (x.res === 'win') { coins(); if (!M.FAST) await M.wait(420); } hope(); await after(x); if (x.res === 'lose') await M.lost(); else { M.W.music(); M.W.follow(1); await U.fade(false, null, 240); } M.save(1); return x.res; };
/* 訓練家：贏了給錢、立旗標。o.again＝再比一次（extra.js），不動第一次的旗標，只記今天比過了 */
M.trainer = async (id, e, o = {}) => {
  const T = M.TR[id], G = M.G, g = M.g, n = M.isDoll(T.k) ? T.k : (T.cl2 === '' ? '' : T.cl != null ? T.cl : M.TCLASS[T.k] || '') + T.n; if (T.dbl && !o.ally && G.party.filter(m => m.hp > 0).length < 2){ for (const s of [].concat(T.one || '我們是兩個人一起打的！你也要帶兩隻有精神的夢獸來喔。')) await trSay(s, T, n, T.k, (t, a, w) => g.say(t, a, {who: w})); return 'no'; } for (const s of [].concat(T.pre || [])) await trSay(s, T, n, T.k, (t, a, w) => g.say(t, a, {who: w})); if (T.dbl){ const k = o.ally ? 'dbla' : 'dblt'; if (!M.F(k)){ M.setF(k); await g.say(o.ally ? '【雙打】：你派一隻，旁邊的夥伴也派一隻。\n夥伴的夢獸會自己想要做什麼。' : '【雙打】：兩隻夢獸一起上場。\n先幫左邊的選，再幫右邊的選。'); } } U.hideBox(); const ag = typeof o.again === 'string' ? o.again : '', lost = ag ? 0 : M.F('x_' + id), x = await M.fight(Object.assign({tr: id, k: e && typeof e.k === 'string' ? e.k : T.k, help: lost > 1 ? Math.min(4, lost - 1) : 0}, o)); if (!ag) M.setF('x_' + id, x.res === 'win' ? 0 : x.res === 'lose' ? lost + 1 : lost);
  if (x.res === 'win'){ const p = M.prize(x.T.m.concat(x.T.m2 || []).map(q => ({lv: q[1]})), T.p) * (G.party.some(m => m.it === 'purse') ? 2 : 1); if (p){ G.money += p; M.sfx('coin'); U.keep(1); await U.say(`拿到 ${p.toLocaleString()} 顆鈕扣！`, {bt: 1}); U.keep(0); } if (!ag) M.setF('t_' + id); M.done('t_' + (ag || id)); coins(); }
  hope(); await after(x); if (x.res === 'lose' && !o.noLose) await M.lost(); else { M.W.music(); M.W.follow(1); await U.fade(false, null, 240); } M.save(1); return x.res;
};
/* ================= 咕嚕嚕秘密花園：不對戰，丟花園球（地方在 map6.js） =================
   fl.gb 還有幾顆球。丟點心：牠會多留一陣子，可是沒那麼好抓；輕輕靠近：比較好抓，可是容易嚇跑 */
const shakes = a => { if (a >= 255) return 4; const b = Math.pow(a / 255, .1875); let n = 0; while (n < 4 && Math.random() < b) n++; return n; };
const askSaf = () => new Promise(ok => {
  show(`要怎麼做？（花園球還有 ${M.F('gb')} 顆）`); if (M.FAST){ setTimeout(() => ok(Math.random() < .3 ? 'near' : 'ball'), 0); return; }
  const p = U.push(`<div class="m-fg saf"><button type="button" class="f1" data-f="ball" data-1>${M.icon('gball')}<b>丟花園球</b></button><div class="rw"><button type="button" class="f2" data-f="eat">${M.icon('candy')}<b>丟點心</b></button><button type="button" class="f3" data-f="near">${M.icon('shoes')}<b>靠近</b></button><button type="button" class="f4" data-f="run">${U.ic('flee')}<b>先走了</b></button></div></div>`, {cls: 'm-fgp', click: (t, k) => { U.pop(p); ok(k); }});
});
M.safari = async (no, lv, o = {}) => {
  const G = M.G, m = o.m || M.make(no, lv, o.mk), D = M.DEX[no], N = D.n, was = M.mode; O = {wild: 1}; B = null; M.bgm('wild'); await wipe(0); M.mode = 'battle'; C.reset(); U.ov.innerHTML = ''; clr(); U.keep(1); await C.setBg(M.battlePlace({where: 'g'})); if (U.root) U.root.classList.add('bat');
  const hold = U.push('<div class="m-wt"></div>', {cls: 'm-waitp'}), tm = C.trainer(0, G.lead); await unwipe(); if (!M.FAST) C.tw(tm, {ox: 0}, 420, 'out'); else tm.ox = 0; M.see(no); await C.wildIn(m); fillBox(1, m); await msg(`野生的${N}從草叢裡探出頭來！`);
  let eat = 0, near = 0, res = '', n = 0;
  while (!res && U.root && n++ < 80){
    const k = await askSaf(); let scare = 0; if (k === 'run'){ res = 'run'; await msg('先走了。下次再來看牠。'); break; }
    if (k === 'eat'){ M.sfx('eat'); eat = 3; near = Math.max(0, near - 1); show(`丟了一塊點心。${N}跑過來吃了。`); await C.sleep(700); }
    else if (k === 'near'){ near = Math.min(3, near + 1); scare = .09; M.sfx('grass'); if (!M.FAST) await C.tw(tm, {ox: near * 14}, 260); show(['', '輕輕地靠近了一步。', '又靠近了一步。', '已經很近了。聽得到牠在呼吸。'][near]); await C.sleep(700); }
    else { M.setF('gb', Math.max(0, M.F('gb') - 1)); const q = shakes(D.c * .5 * [1, 1.5, 2.1, 2.8][near] * (eat ? .75 : 1)); U.hideBox(); if (q === 4) hideBox(1); await C.capture('gball', Math.min(3, q), q === 4); if (q === 4){ res = 'catch'; m.ball = 'gball'; break; } await msg(['啊，馬上就跳出來了！', '差一點點！以為抓到了說。', '好可惜！剛剛明明很有感覺。', '啊～就只差那麼一下下！'][q]); if (!M.F('gb')){ await tell('花園球丟完了。'); res = 'run'; break; } }
    if (Math.random() < (eat ? .02 : .07 + D.bs.spe / 1400) + near * .035 + scare){ res = 'flee'; M.sfx('dodge'); hideBox(1); if (C.m[1]) await C.tw(C.m[1], {ox: 200, al: 0}, 320, 'in'); await msg(`${N}躲回草叢裡去了。`); break; }
    await msg(eat ? `${N}還在吃。` : near > 1 ? `${N}有點緊張，一直看著你。` : near ? `${N}偷偷看著你。` : [`${N}歪著頭。`, `${N}打了一個哈欠。`, `${N}在聞花。`][Math.random() * 3 | 0]); if (eat) eat--;
  }
  U.keep(0); const back = async () => { await U.fade(true, null, 240); M.mode = was || 'field'; C.reset(); U.ov.innerHTML = ''; clr(); if (U.root) U.root.classList.remove('bat'); U.hideBox(); while (U.panes.includes(hold)) U.pop(hold); };
  await after({res, cm: m, ups: [], back}); M.W.music(); M.W.follow(1); await U.fade(false, null, 240); M.save(1); return res;
};
/* 輸了：不扣東西，回最後的休息站睡一覺 */
M.lost = async () => { const G = M.G, r = G.rest || {map: 'home1', x: 5, y: 6}; G.party.forEach(M.heal); U.hideBox(); await U.fade(true, null, 200); if (r.b){ const [x, y] = r.b.split(',').map(Number); G.back = {map: 'out', x, y}; } M.W.enter(r.map, r.x, r.y, 'u', {quiet: 1}); await Promise.race([M.W.wait, M.wait(1200)]); await U.fade(false, null, 300); await M.g.say(r.map.startsWith('home') ? '回到家，大家一起睡了一覺。' : '大家累壞了，回休息站睡了一覺。'); await M.g.say('睡飽了，全部都有精神了！東西也都還在。'); M.save(1); throw 'quit'; };
M.vis = () => ({hb, vis, B, O});
})(globalThis.MON = globalThis.MON || {});
