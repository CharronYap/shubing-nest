/* 自動對戰：隨機的隊伍、招式、特性、道具打很多場，抓當機、卡住、怪數字。
   node tools/mon/sim.cjs [場數] [亂數種子] */
const M = require('./load.cjs')();
const N = +process.argv[2] || 3000, seed = +process.argv[3] || 7;
const HOLD = Object.keys(M.ITEMS).filter(x => M.ITEMS[x].h), BALLS = Object.keys(M.ITEMS).filter(x => M.ITEMS[x].g === 'ball' && x !== 'sugar');
let bad = 0, turns = 0, res = {}, seen = new Set(), types = {}, why = {};
const fail = (s, k) => { bad++; if (bad < 12) console.log('✗', s, k || ''); };
for (let g = 0; g < N; g++){
  M.R = M.seed(seed * 100003 + g);
  const mk = lv => { const no = M.pick(M.DEX_IDS), m = M.make(no, lv + M.ri(5), {it: M.R() < .5 ? M.pick(HOLD) : ''});
    m.ab = M.ri(M.DEX[no].ab.length); if (M.R() < .6) m.mv = Array.from({length: 4}, () => M.mkMove(M.pick(M.MOVE_IDS))).filter((q, i, a) => a.findIndex(z => z.id === q.id) === i); return m; };
  const lv = 3 + M.ri(70), wild = M.R() < .4, me = Array.from({length: 1 + M.ri(4)}, () => mk(lv)), foe = Array.from({length: wild ? 1 : 1 + M.ri(5)}, () => mk(lv));
  const b = new M.Battle({me: {mons: me, name: '薯餅'}, foe: {mons: foe, name: '對手', ai: wild ? 0 : 1 + M.ri(3), items: wild ? [] : ['cake', 'fullset'], last: '最後一隻！'}, wild, shift: M.R() < .5, wx: M.R() < .1 ? M.pick(Object.keys(M.WX)) : '', night: M.R() < .5, place: 'grass', fed: M.R() < .2 ? {stat: M.pick([...M.STATS]), n: 1, name: '布丁'} : null, fedWho: '薯餅'});
  let r, n = 0;
  try {
    r = b.go();
    for (;;){
      for (const e of r.ev){ seen.add(e.t); types[e.t] = (types[e.t] || 0) + 1; if (e.t === 'hp' && (!(e.hp >= 0) || e.hp > e.max || !Number.isFinite(e.hp))) fail(`第 ${g} 場體力怪怪的`, JSON.stringify(e)); if (e.t === 'msg' && /undefined|NaN|null|\[object/.test(e.s)) fail(`第 ${g} 場文字怪怪的`, e.s); }
      if (r.need === 'end') break; if (++n > 600){ fail(`第 ${g} 場打不完`, me.map(m => M.nameOf(m)) + ' vs ' + foe.map(m => M.nameOf(m))); break; }
      const A = b.S[0].b;
      if (r.need === 'act'){ turns++; const x = M.R(); if (A.m.hp <= 0) fail(`第 ${g} 場倒下的還在選招`);
        const alive = me.map((_, i) => i).filter(i => i !== A.i && me[i].hp > 0);
        if (x < .07 && alive.length && !b.trapped(A)) r = b.go({a: 'sw', i: M.pick(alive)}); else if (x < .1 && wild) r = b.go({a: 'ball', id: M.pick(BALLS)}); else if (x < .12 && wild) r = b.go({a: 'run'});
        else if (x < .16){ const it = M.pick(['candy', 'cake', 'mint', 'xatk', 'xspe', 'blanket']); const i = it === 'blanket' ? me.findIndex(m => m.hp <= 0) : A.i; r = i >= 0 ? b.go({a: 'item', id: it, i}) : b.go({a: 'move', i: 0}); }
        else { const ok = A.m.mv.map((_, i) => i).filter(i => !b.usable(A, i)); r = b.go({a: 'move', i: ok.length ? M.pick(ok) : 0}); } }
      else if (r.need === 'sw'){ const alive = me.map((_, i) => i).filter(i => (i !== A.i || A.m.hp <= 0) && me[i].hp > 0); if (!alive.length) fail(`第 ${g} 場沒有人可以換卻要換`); r = b.go(M.pick(alive)); }
      else if (r.need === 'ask') r = b.go(M.R() < .5 ? -1 : M.pick(me.map((_, i) => i)));
      else { fail('不知道的 need', r.need); break; }
    }
    res[r.res] = (res[r.res] || 0) + 1;
    if (r.res === 'win' && foe.some(M.alive) || r.res === 'lose' && me.some(M.alive)) fail(`第 ${g} 場結果不對`, r.res);
    for (const m of [...me, ...foe]){ const s = M.pack(m); if (M.pack(M.unpack(s)) !== s) fail(`第 ${g} 場存檔轉換不一樣`, s + ' / ' + M.pack(M.unpack(s))); }
  } catch (e){ fail(`第 ${g} 場當掉`, e.stack.split('\n').slice(0, 4).join(' | ')); }
}
/* 雙打：一邊兩隻，有時候有搭檔、有時候對面是兩個人 */
const D = Math.round(N * .6), dr = {}; let dt = 0;
for (let g = 0; g < D; g++){
  M.R = M.seed(seed * 70001 + g); const lv = 5 + M.ri(65), mk = l => { const m = M.make(M.pick(M.DEX_IDS), l + M.ri(5), {it: M.R() < .5 ? M.pick(HOLD) : ''}); m.ab = M.ri(M.DEX[m.no].ab.length); if (M.R() < .7) m.mv = Array.from({length: 4}, () => M.mkMove(M.R() < .25 ? M.pick(M.MOVE_IDS.filter(M.spread)) : M.pick(M.MOVE_IDS))).filter((q, i, a) => a.findIndex(z => z.id === q.id) === i); return m; }, L = n => Array.from({length: n}, () => mk(lv));
  const pa = M.R() < .35, pb = M.R() < .4, mine = L(1 + M.ri(4)), al = pa ? L(1 + M.ri(3)) : [], f1 = L(1 + M.ri(3)), f2 = pb ? L(1 + M.ri(2)) : L(1 + M.ri(2)), me = [...mine, ...al], foe = [...f1, ...f2], xp0 = al.map(m => m.xp);
  const b = new M.Duo({me: {mons: me, name: '薯餅', split: pa ? mine.length : 0, names: ['薯餅', '皮蛋']}, foe: {mons: foe, name: '對手', ai: M.ri(4), items: ['cake'], split: pb ? f1.length : 0, names: ['甲', '乙']}, wx: M.R() < .1 ? M.pick(Object.keys(M.WX)) : '', place: 'grass', fed: M.R() < .2 ? {stat: M.pick([...M.STATS]), n: 1, name: '布丁'} : null, fedWho: '薯餅'}); let r, n = 0;
  try {
    r = b.go(); for (;;){
      for (const e of r.ev){ if (e.t === 'hp' && (!(e.hp >= 0) || e.hp > e.max || !Number.isFinite(e.hp))) fail(`雙打 ${g} 體力怪怪的`, JSON.stringify(e)); if (e.t === 'msg' && /undefined|NaN|null|\[object/.test(e.s)) fail(`雙打 ${g} 文字怪怪的`, e.s); if (e.side != null && !/item|side/.test(e.t) && e.p == null) fail(`雙打 ${g} 沒有說第幾格`, JSON.stringify(e)); if (e.t === 'anim' && ![0, 1, 2].includes(e.q)) fail(`雙打 ${g} 沒有說打誰`, JSON.stringify(e)); }
      if (r.need === 'end') break; if (++n > 700){ fail(`雙打 ${g} 打不完`, me.map(m => M.nameOf(m)) + ' vs ' + foe.map(m => M.nameOf(m))); break; }
      for (const S of b.S){ const up = S.bs.filter(x => x && !x.gone); if (up.length === 2 && up[0].i === up[1].i) fail(`雙打 ${g} 同一隻站兩格`); for (const x of up) if (S.split && (x.i < S.split) !== (x.p === 0)) fail(`雙打 ${g} 站錯邊`); }
      if (r.need === 'act'){ dt++; const c = b.cmd(); if (!c.length || c.some(x => x.m.hp <= 0)) fail(`雙打 ${g} 倒下的還在選招`); const tk = [];
        r = b.go(c.map(A => { const x = M.R(), al = b.free(0, A.p).filter(i => !tk.includes(i)); if (x < .08 && al.length && !b.trapped(A)){ const i = M.pick(al); tk.push(i); return {a: 'sw', i}; } if (x < .14) return {a: 'item', id: M.pick(['candy', 'cake', 'mint', 'xatk', 'xspe']), i: A.i}; const ok = A.m.mv.map((_, i) => i).filter(i => !b.usable(A, i)); return {a: 'move', i: ok.length ? M.pick(ok) : 0, t: M.ri(2)}; })); }
      else if (r.need === 'sw'){ const l = b.why === 'uturn' ? b.free(0) : b.free(0, b.slot); if (!l.length) fail(`雙打 ${g} 沒有人可以換卻要換`); r = b.go(M.pick(l)); } else { fail('雙打不知道的 need', r.need); break; }
    }
    dr[r.res] = (dr[r.res] || 0) + 1; if (r.res === 'win' && foe.some(M.alive) || r.res === 'lose' && me.some(M.alive) || !/win|lose/.test(r.res)) fail(`雙打 ${g} 結果不對`, r.res); if (al.some((m, i) => m.xp !== xp0[i])) fail(`雙打 ${g} 搭檔的夢獸拿到經驗了`);
  } catch (e){ fail(`雙打 ${g} 當掉`, e.stack.split('\n').slice(0, 4).join(' | ')); }
}
console.log(`雙打 ${D} 場，平均 ${(dt / D).toFixed(1)} 回合，結果`, dr);
console.log(`${N} 場，平均 ${(turns / N).toFixed(1)} 回合，結果`, res, bad ? `✗ ${bad} 個問題` : '✓ 沒有問題'); console.log(JSON.stringify(types));
process.exit(bad ? 1 : 0);
