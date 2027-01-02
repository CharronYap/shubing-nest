/* 夢獸：生一隻夢獸、算能力、經驗、學招、進化、道具、存檔轉換。純邏輯，不碰畫面（node 也能跑）。 */
(function(M){
'use strict';
M.R = Math.random;                                   // 測試時可以換成固定的亂數
const ri = M.ri = n => Math.floor(M.R() * n);        // 0 到 n-1
M.pick = a => a[ri(a.length)];
M.clamp = (v, a, b) => v < a ? a : v > b ? b : v;
M.seed = s => { let a = s >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };

/* ---------- 經驗 ---------- */
M.xpAt = (no, lv) => { if (lv <= 1) return 0; const n = lv * lv * lv, g = M.DEX[no].g; return Math.floor(g === 'f' ? n * .8 : g === 's' ? n * 1.25 : n); };
M.lvAt = (no, xp) => { let l = 1; while (l < 100 && M.xpAt(no, l + 1) <= xp) l++; return l; };
// 打倒 foe 拿到的經驗：等級高打等級低的拿得少（第五代以後的算法）
M.xpGain = (foe, lv, trainer, bench) => {
  const L = foe.lv, k = Math.pow((2 * L + 10) / (L + lv + 10), 2.5);
  return Math.max(1, Math.floor((M.DEX[foe.no].xp * L / 5 * (trainer ? 1.5 : 1) * (bench ? .5 : 1)) * k) + 1);
};

/* ---------- 一隻夢獸 ----------
   {u 編號, no, nick, lv, xp, iv[6], ev[6], na 性格, ab 特性(第幾個), it 帶的東西, mv[{id,pp,up}], hp, st 異常, sl 還要睡幾回合, fr 親密度, sh 閃亮, ball, at 在哪抓到, al 抓到時等級, d 日期} */
M.uid = () => Math.floor(M.R() * 2176782336).toString(36).padStart(6, '0');
M.ppMax = q => Math.floor(M.MOVES[q.id].pp * (1 + .2 * (q.up || 0)));
M.mkMove = id => ({id, pp: M.MOVES[id].pp, up: 0});
M.movesAt = (no, lv) => { const out = []; const s = M.DEX[no];
  for (const id of s.evo) if (!out.includes(id)) out.push(id);
  for (const [l, id] of s.ls) if (l <= lv && !out.includes(id)) out.push(id);
  return out.slice(-4); };
M.make = (no, lv, o = {}) => {
  const s = M.DEX[no], iv = o.iv || M.STATS.map(() => ri(32));
  if (s.leg && !o.iv) for (let k = 0; k < 3; k++) iv[ri(6)] = 31;
  const m = {u: M.uid(), no, nick: '', lv, xp: M.xpAt(no, lv), iv: iv.slice(), ev: (o.ev || [0, 0, 0, 0, 0, 0]).slice(), na: o.na == null ? ri(25) : o.na, ab: o.ab == null ? ri(s.ab.length) : o.ab,
    it: o.it || '', mv: (o.mv || M.movesAt(no, lv)).map(M.mkMove), hp: 0, st: '', sl: 0, fr: o.fr == null ? s.fr : o.fr, sh: o.sh == null ? (M.R() < (M.shk ? M.shk() : 1) / 400 ? 1 : 0) : o.sh, ball: 'ball', at: o.at || '', al: lv, d: ''};
  m.hp = M.stat(m, 'hp'); return m;
};
M.natK = (na, k) => { const n = M.NATURES[na]; return n.up === k ? 1.1 : n.dn === k ? .9 : 1; };
M.stat = (m, k) => { const i = M.STATS.indexOf(k), b = M.DEX[m.no].bs[k], v = Math.floor((2 * b + m.iv[i] + Math.floor(m.ev[i] / 4)) * m.lv / 100);
  return k === 'hp' ? v + m.lv + 10 : Math.floor((v + 5) * M.natK(m.na, k)); };
M.stats = m => { const o = {}; for (const k of M.STATS) o[k] = M.stat(m, k); return o; };
M.maxHp = m => M.stat(m, 'hp');
M.nameOf = m => m.nick || M.DEX[m.no].n;
M.abOf = m => { const a = M.DEX[m.no].ab; return a[m.ab] || a[0]; };
M.heal = m => { m.hp = M.maxHp(m); m.st = ''; m.sl = 0; for (const q of m.mv) q.pp = M.ppMax(q); };
M.alive = m => m && m.hp > 0;
M.addFr = (m, n) => { if (n > 0 && M.ITEMS[m.it] && M.ITEMS[m.it].h === 'soothe') n = Math.ceil(n * 1.5); if (n > 0 && m.ball === 'sweet') n++; m.fr = M.clamp(m.fr + n, 0, 255); };
M.addEv = (m, k, n) => { const i = M.STATS.indexOf(k), sum = m.ev.reduce((a, b) => a + b, 0), add = Math.min(n, 252 - m.ev[i], 510 - sum); if (add <= 0) return 0; const h0 = M.maxHp(m); m.ev[i] += add; if (k === 'hp' && m.hp > 0) m.hp += M.maxHp(m) - h0; return add; };

/* 拿經驗：回傳發生了什麼 [{t:'lv',lv,old,now},{t:'learn',id}]。學招的部分由畫面問 */
M.gainXp = (m, n) => {
  const out = []; if (m.lv >= 100) return out;
  m.xp += n; const cap = M.xpAt(m.no, 100); if (m.xp > cap) m.xp = cap;
  while (m.lv < 100 && m.xp >= M.xpAt(m.no, m.lv + 1)){
    const old = M.stats(m); m.lv++; const now = M.stats(m);
    if (m.hp > 0) m.hp += now.hp - old.hp;
    M.addFr(m, m.fr < 100 ? 5 : m.fr < 200 ? 4 : 2);
    out.push({t: 'lv', lv: m.lv, old, now});
    for (const [l, id] of M.DEX[m.no].ls) if (l === m.lv && !m.mv.some(q => q.id === id)) out.push({t: 'learn', id});
  }
  return out;
};
M.teach = (m, id, at) => { if (at == null){ if (m.mv.length < 4){ m.mv.push(M.mkMove(id)); return true; } return false; } m.mv[at] = M.mkMove(id); return true; };
M.canTm = (m, id) => M.DEX[m.no].tms.includes(id) && !m.mv.some(q => q.id === id);
// 以前學過、可以想起來的招式（研究所的「想起來」）
M.recall = m => { const s = M.DEX[m.no], out = []; const add = id => { if (!out.includes(id) && !m.mv.some(q => q.id === id)) out.push(id); };
  let p = m.no; while (p){ const q = M.DEX[p]; q.evo.forEach(add); q.ls.forEach(([l, id]) => l <= m.lv && add(id)); p = q.from; } return out; };

/* ---------- 進化 ---------- */
M.evoTo = (m, how, x) => { const to = M.DEX[m.no].to; if (!to) return 0; const h = M.ITEMS[m.it]; if (h && h.h === 'ever' && how !== 'it') return 0;
  if (to[1] === 'lv') return how === 'lv' && m.lv >= to[2] ? to[0] : 0;
  if (to[1] === 'it') return how === 'it' && x === to[2] ? to[0] : 0;
  if (to[1] === 'fr') return how === 'lv' && m.fr >= to[2] && x === 'night' ? to[0] : 0;
  return 0; };
M.evolve = (m, to) => { const h0 = M.maxHp(m), up = m.hp > 0; m.no = to; m.xp = Math.max(m.xp, M.xpAt(to, m.lv)); if (m.xp >= M.xpAt(to, m.lv + 1) && m.lv < 100) m.xp = M.xpAt(to, m.lv + 1) - 1; if (m.ab >= M.DEX[to].ab.length) m.ab = 0; if (up) m.hp = Math.max(1, m.hp + M.maxHp(m) - h0);
  const s = M.DEX[to], out = []; for (const id of s.evo) if (!m.mv.some(q => q.id === id)) out.push(id); for (const [l, id] of s.ls) if (l === m.lv && !out.includes(id) && !m.mv.some(q => q.id === id)) out.push(id); return out; };
// 進化條件寫成一句話（圖鑑，抓到以後才看得到）
M.evoText = no => { const to = M.DEX[no].to; if (!to) return ''; return to[1] === 'lv' ? `${to[2]} 級進化` : to[1] === 'it' ? `用「${M.ITEMS[to[2]].n}」進化` : '跟你很要好的時候，在晚上升級'; };

/* ---------- 道具用在夢獸身上 ----------
   回傳 {ok, msg, …}。mi＝第幾招（PP 類）。只管效果，扣數量由外面做 */
M.useOn = (id, m, mi) => {
  const it = M.ITEMS[id], n = M.nameOf(m), no = {ok: false, msg: '用了也沒有效果。'}, max = M.maxHp(m);
  if (it.rev){ if (m.hp > 0) return no; m.hp = Math.max(1, Math.floor(max * it.rev / 100)); m.st = ''; m.sl = 0; return {ok: true, msg: `${n}醒過來了！`, hp: 1}; }
  if (it.hp || it.cure && it.g === 'med'){
    if (m.hp <= 0) return no;
    const h = it.hp ? Math.min(it.hp, max - m.hp) : 0, c = it.cure && m.st && (it.cure === 'all' || it.cure === m.st || it.cure === 'psn' && m.st === 'tox');
    if (!h && !c) return no;
    m.hp += h; if (c){ m.st = ''; m.sl = 0; }
    return {ok: true, msg: h ? `${n}回了 ${h} 點體力。` + (c ? '異常狀態也好了。' : '') : `${n}舒服多了！`, hp: h, cure: c};
  }
  if (it.pp){ const f = it.all ? m.mv : [m.mv[mi]]; let k = 0; for (const q of f){ if (!q) continue; const a = Math.min(it.pp, M.ppMax(q) - q.pp); q.pp += a; k += a; } return k ? {ok: true, msg: 'PP 回來了。'} : no; }
  if (it.ppup){ const q = m.mv[mi]; if (!q || q.up >= 3) return no; const a = M.ppMax(q); q.up = (q.up || 0) + 1; q.pp += M.ppMax(q) - a; return {ok: true, msg: `「${M.MOVES[q.id].n}」的 PP 上限變多了。`}; }
  if (it.ev){ const a = m.ev[M.STATS.indexOf(it.ev)] >= 100 ? 0 : M.addEv(m, it.ev, 10); if (!a) return {ok: false, msg: `${n}吃不下了。`}; M.addFr(m, 3); return {ok: true, msg: `${n}的${M.STAT_N[it.ev]}底子變好了。`}; }
  if (it.lvup){ if (m.lv >= 100) return no; const ev = M.gainXp(m, M.xpAt(m.no, m.lv + 1) - m.xp); if (m.hp <= 0) m.hp = 1; return {ok: true, msg: `${n}升到 ${m.lv} 級了！`, lv: ev}; }
  if (it.evo){ const to = M.evoTo(m, 'it', id); return to ? {ok: true, evo: to, msg: ''} : no; }
  if (it.tm) return m.mv.some(q => q.id === it.tm) ? {ok: false, msg: `${n}已經會了。`} : M.canTm(m, it.tm) ? {ok: true, learn: it.tm, msg: ''} : {ok: false, msg: `${n}學不會這一招。`};
  return no;
};

/* ---------- 別針 ---------- m.pn 有哪些（一枚一個字）、m.tt 哪一枚當稱呼。發的人在 pins.js */
M.hasPin = (m, c) => (m.pn || '').includes(c);
M.addPin = (m, c) => { if (!M.PINS[c] || M.hasPin(m, c)) return false; m.pn = (m.pn || '') + c; return true; };
M.pinT = m => m.tt && M.PINS[m.tt] && M.hasPin(m, m.tt) ? M.PINS[m.tt].t : '';
/* ---------- 一次補滿 ----------
   只先算：P 這一隊用包包 bag 裡的東西補到最好，要用哪些（use）、補完的樣子（team，照隊伍順序）、還差幾隻（left）。布丁是娃娃給的，不拿來用 */
const MED = () => Object.keys(M.ITEMS).filter(id => M.ITEMS[id].g === 'med' && id !== 'pudding');
M.healPlan = (P, bag) => {
  const B = Object.assign({}, bag), use = {}, team = P.map(m => M.unpack(M.pack(m))), L = MED(), hurt = m => m.hp < M.maxHp(m) || !!m.st, go = (id, m) => { B[id]--; use[id] = (use[id] || 0) + 1; M.useOn(id, m, 0); };
  // 先叫醒倒下的，再治狀態，最後才補體力
  for (const m of team) if (m.hp <= 0){ const id = L.find(q => M.ITEMS[q].rev && B[q] > 0); if (id) go(id, m); }
  for (const m of team) if (m.st && m.hp > 0){ const id = L.find(q => B[q] > 0 && M.ITEMS[q].cure && !M.ITEMS[q].hp && (M.ITEMS[q].cure === m.st || M.ITEMS[q].cure === 'psn' && m.st === 'tox')) || L.find(q => B[q] > 0 && M.ITEMS[q].cure === 'all'); if (id) go(id, m); }
  for (const m of team) for (let k = 0; k < 40 && m.hp > 0; k++){
    const need = M.maxHp(m) - m.hp, l = L.filter(q => B[q] > 0 && M.ITEMS[q].hp); if (need <= 0 || !l.length) break;
    const a = l.filter(q => !M.ITEMS[q].cure || l.length < 2).map(q => { const h = M.ITEMS[q].hp, n = Math.ceil(need / Math.min(h, need)); return {q, h, n, v: n * (M.ITEMS[q].p + 200)}; });   // 用幾個、多少錢，挑最划算的；都不夠就先用大的
    go((a.filter(x => B[x.q] >= x.n).sort((x, y) => x.v - y.v)[0] || a.sort((x, y) => y.h - x.h)[0]).q, m);
  }
  return {use, team, left: team.filter(hurt).length};
};

/* ---------- 存檔用的短字串 ---------- */
const enc = s => String(s == null ? '' : s).replace(/[|~,]/g, '');
M.pack = m => [m.u, m.no, enc(m.nick), m.lv, m.xp, m.iv.map(v => v.toString(32)).join(''), m.ev.some(Boolean) ? m.ev.join('.') : '', m.na, m.ab, m.it || '', m.mv.map(q => `${q.id}.${q.pp}${q.up ? '.' + q.up : ''}`).join(','),
  m.hp, m.st + (m.sl ? m.sl : ''), m.fr, m.sh ? 1 : '', m.ball === 'ball' ? '' : m.ball, m.at, m.al, m.d, m.pn || '', m.tt || ''].join('|').replace(/\|+$/, '');
M.unpack = s => {
  if (typeof s !== 'string') return null;
  const f = s.split('|'), no = +f[1]; if (!M.DEX[no]) return null;
  const st = /^([a-z]*)(\d*)$/.exec(f[12] || '') || [];
  const m = {u: f[0] || M.uid(), no, nick: f[2] || '', lv: M.clamp(+f[3] || 1, 1, 100), xp: +f[4] || 0, iv: M.STATS.map((_, i) => { const v = parseInt((f[5] || '')[i], 32); return v >= 0 ? v : 0; }), ev: (() => { const e = (f[6] || '').split('.').map(Number); return M.STATS.map((_, i) => e[i] || 0); })(),
    na: M.clamp(+f[7] || 0, 0, 24), ab: +f[8] || 0, it: M.ITEMS[f[9]] ? f[9] : '', mv: (f[10] || '').split(',').map(x => { const [id, pp, up] = x.split('.'); return M.MOVES[id] ? {id, pp: +pp || 0, up: +up || 0} : null; }).filter(Boolean).slice(0, 4),
    hp: +f[11] || 0, st: M.STATUS[st[1]] ? st[1] : '', sl: +st[2] || 0, fr: +f[13] || 0, sh: +f[14] || 0, ball: M.ITEMS[f[15]] ? f[15] : 'ball', at: f[16] || '', al: +f[17] || 1, d: f[18] || '', pn: [...new Set(f[19] || '')].filter(c => M.PINS[c]).join(''), tt: M.PINS[f[20]] ? f[20] : ''};
  if (!m.mv.length) m.mv = M.movesAt(no, m.lv).map(M.mkMove);
  const lo = M.xpAt(no, m.lv); if (m.xp < lo) m.xp = lo;
  m.hp = M.clamp(m.hp, 0, M.maxHp(m)); return m;
};
/* 能力寫成分數給六角圖用（跟別人比：種族值 150 當滿） */
M.hexOf = m => M.STATS.map(k => Math.min(1, M.stat(m, k) / (k === 'hp' ? (2 * 130 + 31 + 63) * m.lv / 100 + m.lv + 10 : (2 * 130 + 31 + 63) * m.lv / 100 + 5)));
})(globalThis.MON = globalThis.MON || {});
