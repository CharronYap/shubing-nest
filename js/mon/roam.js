/* 夢獸：看得到的夢獸（2027-01-02）。新的寶可夢在地圖上就看得到怪獸走來走去，碰到才打。
   草叢、山洞、水上，附近隨時有一兩隻那一區的夢獸在過自己的日子，照個性（TEMPER，看圖鑑的文字分的）：
     z 愛睡的：躺著。用走的靠近不會醒，碰到的時候牠還在睡；用跑的、騎車靠近會醒
     s 膽小的：看到人就跑，跑幾步鑽回去
     b 勇敢的：跟牠站在同一片草叢裡，看到人會衝過來
     c 好奇的：慢慢走過來，在旁邊跳
     x 不動的：站著發呆
     沒寫的：自己走來走去
   晚上大部分都在睡，夜貓子（NIGHT）反過來。顏色不一樣的遠遠就看得到，會一閃一閃。
   W.ents 裡 wild:1 的就是（m＝那一隻、tk＝g 草叢 c 山洞 w 水上、sl＝睡著）。走過去碰到、按 A、點牠都會開始對戰（M.roamHit）；草叢裡原本那種突然跳出來的還是有，少一點。
   畫的地方在 world.js 的 drawOne。自動玩家（M.FAST）和 M.noRoam 的時候不出現。 */
(function(M){
'use strict';
const U = M.ui, W = M.W, G = () => M.G, DV = M.DV, ri = n => Math.floor(Math.random() * n), P = () => W.p;
const TEMPER = {}; 'z:28,30,31,42,43,56;s:13,14,15,22,48,54;b:11,23,25,32,33,34,41,49,50,51;c:10,19,24,26,44,46,52,57;x:16,18,20,36,37'.split(';').forEach(l => l.slice(2).split(',').forEach(n => { TEMPER[n] = l[0]; }));
const NIGHT = [21, 38, 39, 40, 41, 52, 53, 55], list = () => W.ents.filter(e => e.wild), ter = (x, y) => (M.TER[W.map.get(x, y)] || {}).e, near = e => Math.abs(P().x - e.x) + Math.abs(P().y - e.y), N8 = [-1, 0, 1].flatMap(y => [-1, 0, 1].map(x => [x, y])).filter(q => q[0] || q[1]);
const free = (x, y, k) => ter(x, y) === k && !M.solidAt(W.map, x, y) && !W.entAt(x, y) && !N8.some(q => W.map.warp[(x + q[0]) + ',' + (y + q[1])]);
M.roamOn = () => !M.FAST && !M.noRoam && !!W.map && !!M.F('mine') && G().party.some(q => q.hp > 0);

/* ---------- 冒出來、走掉 ---------- */
function spot(){                                        // 先在看得到的範圍裡挑一格（沒有再找邊邊外面一點的），四周要寬一點，不擋路
  const p = P(), v0 = Math.floor(U.w / W.T / 2 - .4), h0 = Math.floor(U.h / W.T / 2 - .4);
  for (let i = 0; i < 44; i++){ const o = i < 30 ? 0 : 3, vw = v0 + o, vh = h0 + o, x = p.x + ri(vw * 2 + 1) - vw, y = p.y + ri(vh * 2 + 1) - vh; if (Math.hypot(x - p.x, y - p.y) < 3.2) continue; const k = ter(x, y); if (!k || !free(x, y, k) || N8.filter(q => ter(x + q[0], y + q[1]) === k).length < (k === 'w' ? 6 : 4)) continue; const a = W.map.area(x, y); if (!a || !a.enc || a.safari && !M.F('gb')) continue; const l = M.encTable(a, k); if (l.length) return {x, y, k, a, l}; }
  return null;
}
let wait = 900, load = 0;
const leaf = (x, y) => W.fx.push({k: 'leaf', x: x + .5, y: y + .8, t: W.t});
// o：測試用，{no, lv, x, y, k, tm, sl, sh} 直接放一隻
M.roamPut = async o => {
  const s = o || spot(); if (!s) return null; const r = o ? o : M.swRoll && M.swRoll(s.k, s.a, s.l) || M.rollEnc(s.l), hi = G().party.find(q => q.hp > 0); if (!o && G().spray > 0 && r.lv < hi.lv && !s.a.safari) return null;
  const m = M.make(r.no, r.lv, o && o.sh ? {sh: 1} : r.mk), map = W.map, owl = NIGHT.includes(r.no), tm = o && o.tm || TEMPER[r.no] || 'n', sl = o && o.sl != null ? o.sl : tm === 'z' || Math.random() < (M.night() ? owl ? 0 : .5 : owl ? .7 : .07) ? 1 : 0;
  load = 1; await Promise.race([Promise.all([false, true].map(b => new Promise(ok => M.img(r.no, b, m.sh, ok)))), M.wait(4000)]); load = 0; if (W.map !== map || !M.roamOn() || !free(s.x, s.y, s.k) || !o && Math.hypot(s.x - P().x, s.y - P().y) < 2.4) return null;
  const e = W.mkEnt({wild: 1, k: r.no, sh: m.sh, m, tm, sl, tk: s.k, x: s.x, y: s.y, d: 'dlr'[ri(3)], soak: s.k === 'w' ? 1 : 0, z: s.k === 'w' ? 0 : .13, up: s.k === 'w' ? 0 : .1, life: 38e3 + ri(4e4), nx: 700 + ri(1500)}); e.pop = W.t; W.ents.push(e); if (s.k !== 'w'){ leaf(e.x, e.y); if (near(e) < 7) M.sfx('rustle'); } if (m.sh) M.sfx('sparkle'); return e;
};
const leave = e => { if (e.gone) return; e.gone = W.t; e.em = null; if (e.tk !== 'w'){ leaf(e.x, e.y); if (near(e) < 7) M.sfx('rustle'); } };
const say = (e, k) => { e.em = {k, t: W.t}; };

/* ---------- 每一隻自己的日子 ---------- */
const open = (e, d) => { const x = e.x + DV[d][0], y = e.y + DV[d][1]; return free(x, y, e.tk) ? [x, y] : null; };
const step = (e, d, ms) => { const q = open(e, d); if (!q){ e.d = d; return 0; } W.step(e, d, {tx: q[0], ty: q[1]}, ms); return 1; };
const face = (e, p) => { const dx = p.x - e.x, dy = p.y - e.y; return Math.abs(dx) > Math.abs(dy) ? dx < 0 ? 'l' : 'r' : dy < 0 ? 'u' : 'd'; };
// 往主角那邊（w＝1）或離開主角（w＝-1）最好的一步
const best = (e, w) => { const p = P(); let b = null, bs = -1e9; for (const d of 'udlr'){ const q = open(e, d); if (!q) continue; const s = -w * (Math.abs(q[0] - p.x) + Math.abs(q[1] - p.y)) + Math.random() * .6; if (s > bs){ bs = s; b = d; } } return b; };
// 吵醒了：前兩次說一下怎麼放輕腳步
const woke = () => { const n = M.F('rwk'); if (n > 1) return; M.setF('rwk', n + 1); U.toast('腳步聲把牠吵醒了。' + (W.riding() ? '先下車' : G().opt.run === 0 ? '放開 B' : '按著 B') + '用走的，就不會吵到牠。'); };
function think(e, dt){
  if (e.em && W.t - e.em.t > 720) e.em = null; if (e.gone){ if (W.t - e.gone > 190) W.ents = W.ents.filter(q => q !== e); return; } if (e.mv || e.hit) return;
  const p = P(), d = near(e), spr = G().spray > 0; e.life -= dt; if (d > 15 || e.life < 0 && d > 2) return leave(e);
  if (e.sl){ if (d <= 2 && p.mv && W.rush()){ e.sl = 0; e.tm = 's'; e.run = 5; e.nx = 420; e.hop = W.t; say(e, '!'); M.sfx('em'); woke(); } return; }
  const tm = e.tm, see = tm === 'b' && ter(p.x, p.y) === e.tk && d <= 5 && !(W.t < e.tired) && !spr; if (!e.al && !e.run && W.t - e.pop > 700 && (see || (tm === 's' || spr) && d <= 3)) e.nx = Math.min(e.nx, 110);   // 看到人了，反應快一點
  if ((e.nx -= dt) > 0) return; e.nx = 900 + ri(2400);
  if (tm === 's' || spr){                               // 膽小的：先嚇一跳，再跑
    if (!e.run && d <= 3){ e.run = 5; e.nx = 360; e.d = face(e, p); say(e, 'sweat'); return; }
    if (e.run){ const q = best(e, -1); if (--e.run <= 0 || !q || d > 7) return leave(e); step(e, q, 205); e.nx = 0; return; }
  } else if (see){
    if (!e.al){ e.al = 9; e.d = face(e, p); say(e, '!'); M.sfx('em'); e.hop = W.t; e.nx = 520; return; }
    if (d === 1 && !p.mv) return M.roamHit(e, 1); const q = best(e, 1); if (--e.al <= 0 || !q){ e.al = 0; e.tired = W.t + 9e3; say(e, 'dots'); return; } if (d > 1) step(e, q, 190); e.nx = d > 1 ? 0 : 120; return;
  } else if (tm === 'c' && d <= 6 && (e.fun = e.fun || 0) < 6){
    if (d > 2){ const q = best(e, 1); if (q) step(e, q, 310); e.nx = 140 + ri(420); return; } e.fun++; e.d = face(e, p); e.hop = W.t; if (e.fun % 2) say(e, e.k === 46 ? 'heart' : 'note'); e.nx = 800 + ri(900); return;
  }
  e.al = 0; if (tm === 'x'){ e.d = 'dlr'[ri(3)]; e.nx += 2400; return; } const q = 'udlr'[ri(4)]; if (Math.random() < .35 || Math.abs(e.x + DV[q][0] - e.home[0]) > 4 || Math.abs(e.y + DV[q][1] - e.home[1]) > 4) e.d = q; else step(e, q, 330);
}
M.roamTick = dt => {
  const l = list(); if (!M.roamOn()){ if (l.length) W.ents = W.ents.filter(e => !e.wild); return; }
  if (!load && (wait -= dt) <= 0){ wait = 1500 + ri(2600); if (l.length < (U.w / W.T > 12 ? 4 : 2)) M.roamPut(); } for (const e of l) think(e, dt);
};

/* ---------- 碰到了 ---------- */
// by＝牠衝過來的
M.roamHit = (e, by) => {
  if (W.busy || e.gone || e.hit || !M.roamOn()) return; const p = W.p, a = W.map.area(e.x, e.y) || {}, m = e.m, sl = e.sl; W.path = null; W.goal = null; e.hit = 1; p.d = face(p, e); if (!sl) e.d = face(e, p); W.since = 0;
  return M.run(async g => {
    if (!sl){ e.hop = W.t; say(e, '!'); M.sfx('em'); await g.wait(by ? 240 : 320); e.em = null; } else await g.wait(140);
    try { if (a.safari) await M.safari(m.no, m.lv, {m}); else { if (sl){ m.st = 'slp'; m.sl = 2 + ri(2); } m.it = m.it || M.wildItem(m.no); await M.wild(m, 0, {where: e.tk, sneak: sl}); } } finally { W.ents = W.ents.filter(q => q !== e); wait = Math.max(wait, 2200); }
  });
};
// 點了牠：走到旁邊；牠走開了就再跟過去（跟幾次沒跟到就算了）
M.roamChase = q => {
  const e = q.w, p = P(); if (!W.ents.includes(e) || e.gone) return; if (near(e) === 1){ p.d = face(p, e); M.roamHit(e); return; } if (++q.n > 9) return; const r = W.find(p, e.x, e.y, 1); if (r && r.dirs.length){ W.path = r.dirs; W.goal = q; }
};
})(globalThis.MON = globalThis.MON || {});
