/* 自動玩家（在瀏覽器裡跑，tools/mon/play.cjs 會放進去）：自己找路、走路、講話、打架。
   走路用遊戲本身的 W.path，跟人點地圖一樣；事情發生（劇情、訓練家、遇敵）就處理完再繼續走。 */
window.GP = (M => {
  const U = M.ui, D = {u: [0, -1], d: [0, 1], l: [-1, 0], r: [1, 0]}, OP = {u: 'd', d: 'u', l: 'r', r: 'l'}, W = M.W;
  const P = {log: [], n: 14, dt: 26, lose: {}, fights: 0, wilds: 0, trainN: 0, said: 0, snap: null, every: 0, picks: {}, tr: []};
  const wait = ms => new Promise(r => setTimeout(r, ms)), log = s => { P.log.push(s); if (P.log.length > 4000) P.log.shift(); };
  P.fast = v => { M.FAST = !!v; };
  const say0 = U.say; U.say = (t, o) => { log((o && o.n ? o.n + '：' : '') + String(t).replace(/\n/g, ' ')); return say0(t, o); }; P.heard = s => P.log.slice(-60).some(q => q.includes(s));
  /* ---------- 一直跑的：推進世界、點對話、選選項 ---------- */
  let last = '', chN = 0, snapping = false;
  P.sig = () => `${M.mode}|${U.top() ? U.top().el.className : ''}|${U.box.hidden ? '' : U.box.querySelector('.m-tx').textContent}|${W.busy}|${W.p ? W.p.x + ',' + W.p.y : ''}`;
  const tick = () => {
    if (snapping) return; if (M.mode === 'field' && W.map && W.p) for (let i = 0; i < P.n; i++) W.tick(P.dt); if (M.FAST) return; if (M.scene) M.scene.rate = 14;
    const b = U.box, tp = U.top(), ask = tp && !tp.pad && tp.el.querySelector && /m-choose|m-mvp|m-fgp/.test(tp.el.className); if (U.talking() && b.classList.contains('nx') && !(ask && b.querySelector('.m-tx').textContent === last)){ const t = b.querySelector('.m-tx').textContent; if (t !== last){ last = t; P.said++; if (P.snap && P.every && P.said % P.every === 0){ snapping = true; P.snap().then(() => { snapping = false; U.advance(); }); return; } } U.advance(); return; }
    const p = U.top(); if (!p || p.pad || !p.el.querySelector) return; const c = p.el, fg = c.querySelector('[data-f="f:0"]'); if (/m-choose/.test(c.className) && fg){ fg.click(); return; }   // 忘掉哪一招：第一招，點兩次
    if (/m-choose/.test(c.className)){ const l = [...c.querySelectorAll('[data-f]')].filter(e => e.offsetWidth && !e.disabled); if (!l.length) return; const tt = c.querySelector('.m-hd b'), key = tt ? tt.textContent : ''; const w = P.pick ? P.pick(key, l) : null; if (w === false) return; (w || c.querySelector('[data-1]') || l[0]).click(); }
    else if (M.mode === 'battle' && c.querySelector('.tm[data-f]')){ const l = [...c.querySelectorAll('.tm[data-f]:not(.act):not(.dim)')]; if (l.length) l[0].click(); }   // 派誰上場：第一隻還醒著的
    else if (/m-fgp/.test(c.className)){ const f = c.querySelector('.f1'); if (f && f.offsetWidth) f.click(); }
    else if (/m-mvp/.test(c.className)){ const l = [...c.querySelectorAll('.mv:not(.no):not(.off), .m-tgs button')]; if (l.length) l[Math.random() * l.length | 0].click(); }
  };
  P.on = () => { if (!P.t) P.t = setInterval(() => { try { tick(); } catch (e){ console.error('BOT ' + e.stack); } }, 8); }; P.off = () => { clearInterval(P.t); P.t = 0; };
  P.free = () => M.mode === 'field' && W.map && W.p && !W.busy && !U.talking() && !W.p.mv && U.top() && U.top().pad;
  P.idle = async (ms = 60000) => { const t0 = performance.now(); let ok = 0, sig = '', at = t0; while (true){ if (P.free()){ if (++ok > 2) return true; } else ok = 0; await wait(10); const s = P.sig(), now = performance.now(); if (s !== sig){ sig = s; at = now; } if (now - at > (M.FAST ? 9000 : 20000)) throw new Error('卡住：' + s); if (now - t0 > ms) throw new Error('太久：' + s); } };
  /* ---------- 找路 ---------- */
  const terr = (m, x, y) => M.TER[m.get(x, y)];
  const isCut = (m, x, y) => { const t = terr(m, x, y); return t && t.cut && !M.F('cut_' + m.id + x + '_' + y) && !m.sol[m.ix(x, y)]; };
  const npcAt = (m, x, y) => m === W.map ? W.ents.some(e => e !== W.p && e !== W.fol && !e.hide && !e.ghost && (e.x === x && e.y === y || e.mv && e.mv.ox === x && e.mv.oy === y)) : m.npc.some(n => n.x === x && n.y === y && M.cond(n.if) && !(n.un && M.F(n.un)));
  const step = (m, x, y, d, s) => { const [dx, dy] = D[d], X = x + dx, Y = y + dy, t = terr(m, X, Y); if (!t) return null; if (t.j){ if (t.j !== d) return null; const X2 = X + dx, Y2 = Y + dy, t2 = terr(m, X2, Y2); return t2 && !t2.w && !M.solidAt(m, X2, Y2) && !npcAt(m, X2, Y2) ? [X2, Y2, 0] : null; } const cut = isCut(m, X, Y) && M.hasItem('scissors'); if (!cut && M.solidAt(m, X, Y) || npcAt(m, X, Y)) return null; if (t.w){ if (s) return [X, Y, 1]; const wa = m.out && m.area(X, Y); if (wa && wa.water) return null; if (!M.hasItem('tub') || P.noSea || m.o && m.o.nowater) return null; return [X, Y, 1, 'w']; } return [X, Y, 0, cut ? 'c' : '']; };
  P.route = (goal, o = {}) => {
    if (W.map && !W.map.out) M.applySw(M.mapOf('out'));   // 在屋子裡設的旗標（路通了），外面的地圖要走出去才會換，先換好再找路
    const p = W.p, q = [[W.map.id, p.x, p.y, p.surf ? 1 : 0]], from = {}, K = a => a.slice(0, 4).join('|'), at = {}; from[K(q[0])] = null; if (M.G.back) at[W.map.id] = [M.G.back.x, M.G.back.y]; let n = 0;
    const trail = k => { const out = []; while (from[k]){ out.unshift(from[k][1]); k = from[k][0]; } return out; };
    if (goal(...q[0])) return []; while (q.length && n++ < 90000){
      const [id, x, y, s] = q.shift(), m = M.mapOf(id), k0 = K([id, x, y, s]);
      for (const d of 'udlr'){ let c = step(m, x, y, d, s); if (!c) continue; const op = c[3] || ''; let g = 0; while (g++ < 60 && !m.warp[c[0] + ',' + c[1]] && m.get(c[0], c[1]) === 'i'){ const c2 = step(m, c[0], c[1], d, 0); if (!c2 || c2[3]) break; c = c2; }
        let to = [id, c[0], c[1], c[2]]; const w = m.warp[c[0] + ',' + c[1]], pd = m.pad[c[0] + ',' + c[1]]; let wp = 0;
        if (w){ if (w.if && !M.cond(w.if)) continue; wp = 1; let t = w.to, X = w.x, Y = w.y; if (w.back || t === 'back'){ const b = at[id] || M.G.back && [M.G.back.x, M.G.back.y]; if (!b) continue; to = ['out', b[0], b[1], 0]; } else if (M.AREA[t]){ [X, Y] = M.loc(t, X, Y); to = ['out', X, Y, 0]; } else { if (id === 'out') at[t] = [c[0], c[1] + 1]; const o2 = M.ROOM[t]; if (!o2) continue; M.room(t); if (X == null){ X = o2.in ? o2.in[0] : Array.isArray(o2.ex) ? o2.ex[0] : o2.ex; Y = o2.in ? o2.in[1] : o2.h - 2; } to = [t, X, Y, 0]; } } else if (pd) to = [id, pd[0], pd[1], 0];
        const bad = o.avoid && o.avoid(id, c[0], c[1]); if (bad) continue; const k = K(to); if (k in from) continue; from[k] = [k0, {d, op, wp, id}]; if (goal(...to)) return trail(k); q.push(to); } }
    return null;
  };
  /* 走到：一段一段走，路上有事就處理完再重新找路 */
  P.walk = async (goal, o = {}) => {
    for (let t = 0; t < 240; t++){
      await P.idle(o.ms || 90000); const p = W.p; if (goal(W.map.id, p.x, p.y, p.surf ? 1 : 0)) return true; if (o.until && o.until()) return true; const r = P.route(goal, o); if (!r) throw new Error(`沒有路：${o.name || ''} 現在在 ${P.here()}`);
      const op = r[0].op; if (op){ p.d = r[0].d; p.ang = {d: 0, r: 6, u: 12, l: 18}[p.d]; M.onA(); await wait(20); await P.idle(o.ms || 90000); const st = P.here(); if (op === 'w' && !W.p.surf && P.lw === st) throw new Error('下不了水 ' + st); P.lw = st; continue; }
      const seg = []; for (const s of r){ if (s.op) break; seg.push(s.d); if (s.wp) break; } W.path = seg.slice(); W.goal = null; await wait(12); let k = 0; const h0 = P.here(); while ((W.path || W.p.mv) && !W.busy && !U.talking() && k++ < 4000) await wait(8); if (P.here() === h0){ P.st0 = (P.st0 || 0) + 1; if (P.st0 > 60) throw new Error('走不動 ' + h0); await wait(30); } else P.st0 = 0;
    } throw new Error('走太多次 ' + (o.name || '') + ' ' + P.here());
  };
  P.here = () => { const p = W.p; if (!p || !W.map) return '-'; if (!W.map.out) return `${W.map.id}(${p.x},${p.y})`; const a = W.map.area(p.x, p.y); return a ? `${a.id}(${p.x - a.at[0]},${p.y - a.at[1]})` : `外(${p.x},${p.y})`; };
  const abs = (id, x, y) => M.AREA[id] ? ['out', ...M.loc(id, x, y)] : [id, x, y];
  P.go = (id, x, y, o = {}) => { const [m, X, Y] = abs(id, x, y); return P.walk((a, b, c) => a === m && b === X && c === Y, Object.assign({name: `${id}(${x},${y})`}, o)); };
  P.near = (id, x, y, o = {}) => { const [m, X, Y] = abs(id, x, y); return P.walk((a, b, c) => a === m && Math.abs(b - X) + Math.abs(c - Y) === 1, Object.assign({name: `${id}(${x},${y}) 旁邊`}, o)); };
  P.act = async (id, x, y, o = {}) => { await P.near(id, x, y, o); if (o.until && o.until()) return; const [, X, Y] = abs(id, x, y), p = W.p; p.d = X > p.x ? 'r' : X < p.x ? 'l' : Y > p.y ? 'd' : 'u'; M.onA(); await wait(20); await P.idle(o.ms || 120000); };
  // 推毛線球的房間：算出最少推幾下（roll.cjs），一下一下推
  P.roll = async id => {
    const o = M.ROOM[id]; if (W.map.id !== id) await P.go(id, o.in[0], o.in[1]); if (M.F(o.roll)) return; const m = W.map, r = ROLL.solve({w: m.w, h: m.h, open: (x, y) => { const t = terr(m, x, y); return !!t && !t.s && !t.w && !m.sol[m.ix(x, y)] && !m.warp[x + ',' + y]; }, balls: W.ents.filter(e => e.ball).map(e => [e.x, e.y]), holes: o.holes, at: [W.p.x, W.p.y], first: 1}); if (!r.ok) throw new Error('解不開 ' + id); P.pushes = (P.pushes || 0) + r.n;
    for (const [x, y, d] of r.path){ await P.go(id, x - D[d][0], y - D[d][1]); const b = W.ents.find(e => e.ball && !e.sink && e.x === x && e.y === y); if (!b) throw new Error(`球不見了 ${id}(${x},${y})`); W.p.d = d; for (let i = 0; i < 400 && b.x === x && b.y === y; i++){ M.onA(); await wait(8); } if (b.x === x && b.y === y) throw new Error(`推不動 ${id}(${x},${y}) ${d}`); await P.idle(); } if (!M.F(o.roll)) throw new Error('洞沒有填平 ' + id);
  };
  const find = (id, k) => { const m = M.mapOf(M.AREA[id] ? 'out' : id); return m.npc.find(n => n.id === k && (!M.AREA[id] || n.ar === id) && M.cond(n.if) && !(n.un && M.F(n.un))) || m.npc.find(n => n.id === k && (!M.AREA[id] || n.ar === id)); };
  P.talk = async (id, k, o = {}) => { const n = find(id, k); if (!n) throw new Error(`沒有這個人 ${id} ${k}`); const pos = () => { const e = n._e && W.ents.includes(n._e) ? n._e : n; return [e.x, e.y]; }; const m = M.AREA[id] ? 'out' : id;
    for (let i = 0; i < 12; i++){ await P.walk((a, b, c) => { const [x, y] = pos(); return a === m && Math.abs(b - x) + Math.abs(c - y) === 1; }, Object.assign({name: `${id} 的 ${k}`}, o)); if (o.until && o.until()) return; const [x, y] = pos(), p = W.p; if (Math.abs(p.x - x) + Math.abs(p.y - y) !== 1) continue; p.d = x > p.x ? 'r' : x < p.x ? 'l' : y > p.y ? 'd' : 'u'; M.onA(); await wait(20); await P.idle(o.ms || 120000); return; } throw new Error('追不到人 ' + k); };
  /* ---------- 打架：用引擎自己的 AI 出招 ---------- */
  // 雙打：每一隻、每一招、每一個對象都算一次，會打到自己人的扣分
  P.duo = (B, A, xs) => {
    const F = B.on(1), mt = B.mate(A); if (A.m.hp < A.base.hp * .34 && (P.used = P.used || 0) < 6){ const id = ['feast', 'cake', 'cocoa', 'candy'].find(q => M.G.bag[q] > 0); if (id && Math.random() < .7){ P.used++; M.addItem(id, -1); return {a: 'item', id, i: A.i}; } }
    let best = -1e9, r = {a: 'move', i: 0, t: F[0] ? F[0].p : 0}; A.m.mv.forEach((q, i) => { if (B.usable(A, i)) return; const mv = M.MOVES[q.id], k = M.spread(q.id); if (mv.k === 'x'){ if (best < .02){ best = .02; r = {a: 'move', i, t: F[0] ? F[0].p : 0}; } return; } const e = o => Math.min(1.1, B.est(A, o, mv)); if (k && F.length + (k === 2 && mt ? 1 : 0) > 1){ const s = F.reduce((n, o) => n + e(o) * .75, 0) - (k === 2 && mt ? e(mt) * 1.3 : 0); if (s > best){ best = s; r = {a: 'move', i, t: 0}; } } else for (const f of F){ const s = e(f) + (xs && xs.some(x => x.t === f.p) ? .05 : 0); if (s > best){ best = s; r = {a: 'move', i, t: f.p}; } } }); return r;
  };
  M.auto = (B, O, A, xs) => {
    if (B.dbl) return P.duo(B, A, xs); A = B.S[0].b; const G = M.G; if (O.wild && P.catch && !O.noCatch && !O.legend && P.catch(B, O)){ const id = ['good', 'ball'].find(q => G.bag[q] > 0); if (id){ M.addItem(id, -1); return {a: 'ball', id}; } } if (O.legend && !O.noCatch && P.catchL && G.bag.ball > 0 && B.S[1].b.m.hp < B.S[1].b.base.hp * .4){ M.addItem('ball', -1); return {a: 'ball', id: 'ball'}; }
    if (O.wild && P.run && !O.noRun) return {a: 'run'}; const mx = B.S[0].b.base.hp; if (!O.wild && !O.noBag && A.m.hp < mx * .34 && (P.used = P.used || 0) < 5){ const id = ['feast', 'cake', 'cocoa', 'candy'].find(q => G.bag[q] > 0); if (id && Math.random() < .7){ P.used++; return {a: 'item', id, i: A.i}; } }
    const a = P.ai(B, A); if (a.a === 'move') return {a: 'move', i: Math.max(0, A.m.mv.findIndex(q => q.id === a.id))}; return a;
  };
  P.ai = (B, A) => { const F = B.S[1].b; let best = -1, id = null; A.m.mv.forEach((q, i) => { if (B.usable(A, i)) return; const mv = M.MOVES[q.id]; let s = .1; if (mv.k !== 'x'){ const st = A.t.includes(mv.t) ? 1.5 : 1; s = (mv.pw > 1 ? mv.pw : 50) * (mv.ac ? Math.min(100, mv.ac) / 100 : 1) * M.eff(mv.t, F.t) * st * (mv.k === 'p' ? M.stat(A.m, 'atk') / M.stat(F.m, 'def') : M.stat(A.m, 'spa') / M.stat(F.m, 'spd')); } if (s > best){ best = s; id = q.id; } }); return {a: 'move', id}; };
  // 換誰上場：找剋對面的
  M.autoSw = (B, l) => { const F = B.dbl ? B.on(1)[0] : B.S[1].b, act = B.why === 'uturn' ? B.S[0].b.i : -1; let k = -1, b = -1; B.S[0].mons.forEach((m, i) => { if (m.hp <= 0 || (l ? !l.includes(i) : i === act)) return; let s = m.lv * .4; if (F) for (const q of m.mv){ const mv = M.MOVES[q.id]; if (mv.k !== 'x') s = Math.max(s, m.lv * .4 + M.eff(mv.t, F.t) * 20); } if (s > b){ b = s; k = i; } }); return k; };
  M.pickForget = (m, id) => { const V = q => { const mv = M.MOVES[q]; if (mv.k === 'x') return 18; return (mv.pw > 1 ? mv.pw : 50) * (mv.ac ? Math.min(100, mv.ac) / 100 : 1) * (M.DEX[m.no].t.includes(mv.t) ? 1.5 : 1); }; const l = m.mv.map((q, i) => [V(q.id), i]).sort((a, b) => a[0] - b[0]); return V(id) > l[0][0] ? l[0][1] : -1; };
  M.pickAns = (it, o) => { const k = P.ans ? P.ans(it, o) : null; return k != null ? k : it[0].t === '放鈕扣' ? -1 : Math.max(0, it.findIndex(x => !x.dis)); };   // 火腿的簿子：一直選第一個會放了又拿、拿了又放
  M.noRoam = 1;   // 看得到的夢獸會擋路、追人，先收起來（第 36 段自己打開）
  const F0 = M.fight; M.fight = async o => { const f = M.FAST; if (P.quick) M.FAST = true; try { return await F0(o); } finally { M.FAST = f; } };   // 截圖模式：對戰快轉，劇情照常演
  const T0 = M.trainer; M.trainer = async (id, e, o) => { P.used = 0; const lv0 = M.G.party.map(m => m.lv), t0 = performance.now(); P.fights++; try { const r = await T0(id, e, o); P.tr.push([id, r, lv0.join(' '), M.TR[id].m.map(q => q[1]).join(' '), P.lose[id] || 0]); return r; } catch (x){ if (x === 'quit'){ P.lose[id] = (P.lose[id] || 0) + 1; log(`✗ 輸給 ${id}（隊伍 ${lv0.join(' ')}，對面 ${M.TR[id].m.map(q => q[1]).join(' ')}）`); } throw x; } };
  const W0 = M.wild; M.wild = async (no, lv, o) => { P.wilds++; return W0(no, lv, o); };
  P.boost = n => { const G = M.G; if (n > 20) for (const no of [6, 9, 12, 25, 58]) if (G.party.length < 6 && !G.party.some(m => m.no === no)) M.catchMon(M.make(no, n)); for (const m of M.G.party) if (m.lv < n){ const q = M.make(m.no, n, {iv: m.iv, na: m.na, ab: m.ab}); m.lv = q.lv; m.xp = q.xp; m.mv = q.mv; m.hp = q.hp; m.st = ''; } M.G.party.forEach(M.heal); };
  return P;
})(MON);
