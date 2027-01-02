/* 對戰規則的檢查：一條一條對答案。node tools/mon/rules.cjs */
const M = require('./load.cjs')();
let ok = 0, no = 0; const T = (n, c, x) => { if (c) ok++; else { no++; console.log('✗', n, x === undefined ? '' : x); } };
const seq = (...a) => { let i = 0; return () => a[Math.min(i++, a.length - 1)]; };
const IV = [15, 15, 15, 15, 15, 15];
const mk = (id, lv, mv, o = {}) => M.make(M.byId[id], lv, Object.assign({iv: IV, na: 0, ab: 0, sh: 0, mv}, o));
const bt = (a, c, o = {}) => { const b = new M.Battle(Object.assign({me: {mons: [].concat(a), name: '薯餅'}, foe: {mons: [].concat(c), name: '對手', ai: 0}, wild: false, shift: false}, o)); const r = b.go(); return {b, r}; };
const evs = (r, t) => r.ev.filter(e => e.t === t), says = r => evs(r, 'msg').map(e => e.s).join('/');
// 屬性
T('火打草兩倍', M.eff('fi', ['gr']) === 2); T('冰打龍飛行四倍', M.eff('ic', ['dr', 'fl']) === 4); T('電打地面沒效', M.eff('el', ['wa', 'gd']) === 0);
T('一般打幽靈沒效', M.eff('no', ['gh']) === 0); T('龍打妖精沒效', M.eff('dr', ['fa']) === 0); T('格鬥打一般飛行一倍', M.eff('fg', ['no', 'fl']) === 1); T('鋼打冰兩倍', M.eff('st', ['ic']) === 2);
let two = 0, half = 0, zero = 0; for (const a in M.CHART) for (const d in M.CHART[a]){ const v = M.CHART[a][d]; if (v === 2) two++; if (v === .5) half++; if (v === 0) zero++; }
T('相剋表的格數（51 個兩倍、61 個一半、8 個沒效）', two === 51 && half === 61 && zero === 8, [two, half, zero]);
// 傷害公式：等級 50、威力 90、攻防一樣 → 41 上下，屬性一致 1.5 倍
{ const a = mk('tanzai', 50, ['flame']), d = mk('jiajia', 50, ['splash']); const {b} = bt(a, d), A = b.S[0].b, D = b.S[1].b; A.base.spa = 100; D.base.spd = 100; M.R = seq(.99);
  const r = b.calc(A, D, M.MOVES.flame); T('傷害公式', r.n === Math.floor(41 * 1.5) && r.k === 1, r.n); D.base.spd = 200; T('防禦兩倍傷害約一半', Math.abs(b.calc(A, D, M.MOVES.flame).n - 31.5) <= 2);
  M.R = Math.random; A.sg.spa = 2; D.base.spd = 100; T('特攻升兩階兩倍', Math.abs(b.calc(A, D, M.MOVES.flame, {max: 1}).n / (41 * 1.5 * .925) - 2) < .1); }
// 能力值：等級 100、種族值 100、個體 31、努力 252、性格加成 → 328；體力 → 404
{ const m = M.make(M.byId.mianyue, 100, {iv: [31, 31, 31, 31, 31, 31], ev: [252, 0, 0, 0, 0, 0], na: 0}); T('體力公式', M.stat(m, 'hp') === 404, M.stat(m, 'hp')); const w = M.make(M.byId.leixian, 100, {iv: [31, 31, 31, 31, 31, 31], ev: [0, 0, 0, 0, 0, 252], na: 13}); T('速度公式', M.stat(w, 'spe') === Math.floor((112 * 2 + 31 + 63 + 5) * 1.1), M.stat(w, 'spe')); }
// 先出手
{ M.R = Math.random; const a = mk('youzi', 30, ['ajet']), d = mk('leixian', 30, ['scratch']); const {b} = bt(a, d); const r = b.go({a: 'move', i: 0}); T('先制招式先出手', evs(r, 'use')[0].side === 0); const r2 = bt(mk('youzi', 30, ['tackle']), mk('leixian', 30, ['scratch'])).b.go({a: 'move', i: 0}); T('快的先出手', evs(r2, 'use')[0].side === 1); }
// 睡著 1～3 回合
{ const c = {}; for (let k = 0; k < 600; k++){ const a = mk('youzi', 50, ['splash']), d = mk('youzi', 50, ['splash']); const {b} = bt(a, d); b.give(b.S[1].b, 'slp', b.S[0].b); let n = 0; while (d.st === 'slp' && n < 9){ b.go({a: 'move', i: 0}); n++; } c[n] = (c[n] || 0) + 1; } T('睡 1～3 回合（第 2～4 回合醒來）', Object.keys(c).sort().join() === '2,3,4', JSON.stringify(c)); }
// 打哈欠：下一回合結束才睡
{ const d = mk('youzi', 50, ['splash']); const {b} = bt(mk('youzi', 50, ['yawn', 'splash']), d); b.go({a: 'move', i: 0}); T('打哈欠當下不會睡', d.st === ''); b.go({a: 'move', i: 1}); T('下一回合結束睡著', d.st === 'slp'); }
// 躲進被窩
{ const a = mk('youzi', 50, ['protect']), d = mk('leixian', 50, ['bolt']); const {b} = bt(a, d); const h = a.hp; b.go({a: 'move', i: 0}); T('躲進被窩打不到', a.hp === h); }
// 挖地洞、飛高高
{ const a = mk('tanzai', 50, ['dig']), d = mk('youzi', 50, ['tackle']); const {b} = bt(a, d); const h = a.hp, p = d.hp; const r = b.go({a: 'move', i: 0}); T('挖地洞第一回合不攻擊', d.hp === p); T('在地底下打不到', a.hp === h, says(r)); b.go({a: 'move', i: 0}); T('第二回合攻擊', d.hp < p); T('PP 只扣一次', a.mv[0].pp === 9, a.mv[0].pp); }
// 替身
{ const a = mk('wenquan', 50, ['sub', 'splash']), d = mk('youzi', 50, ['scratch']); const {b} = bt(a, d); b.go({a: 'move', i: 0}); const h = a.hp; T('替身扣四分之一', h <= Math.ceil(M.maxHp(a) * .75)); b.go({a: 'move', i: 1}); T('替身擋傷害', a.hp === h); }
// 繞一圈回來
{ const a = mk('niukou', 50, ['uturn']), a2 = mk('youzi', 50, ['splash']), d = mk('wenquan', 60, ['splash']); const {b} = bt([a, a2], d); let r = b.go({a: 'move', i: 0}); T('繞一圈要選人', r.need === 'sw'); r = b.go(1); T('換上第二隻', b.S[0].b.i === 1 && r.need === 'act'); }
// 特性
{ const {b} = bt(mk('youzi', 50, ['quake']), mk('beidan', 50, ['splash'])); const h = b.S[1].b.m.hp; b.go({a: 'move', i: 0}); T('飄在空中不怕地面', b.S[1].b.m.hp === h); }
{ const {b} = bt(mk('youzi', 50, ['splash']), mk('fanshen', 50, ['splash'])); T('兇巴巴降攻擊', b.S[0].b.sg.atk === -1); }
{ const d = mk('paozao', 50, ['splash'], {ab: 0}); const {b} = bt(mk('tanzai', 50, ['wisp']), d); for (let k = 0; k < 8; k++) b.go({a: 'move', i: 0}); T('濕答答不會燙傷', d.st === ''); }
{ const d = mk('aoye', 50, ['splash']); const {b} = bt(mk('shushu', 50, ['hypno']), d); for (let k = 0; k < 8; k++) b.go({a: 'move', i: 0}); T('睡不著的不會睡著', d.st === ''); }
{ const d = mk('niukou', 5, ['splash'], {ab: 1}); const {b} = bt(mk('huwei', 60, ['close']), d); b.go({a: 'move', i: 0}); T('很耐摔撐住一下', d.hp === 1, d.hp); }
// 天氣
{ const {b} = bt(mk('youzi', 50, ['rain', 'splash']), mk('youzi', 50, ['splash'])); b.go({a: 'move', i: 0}); T('下雨', b.wx === 'rain'); for (let k = 0; k < 4; k++) b.go({a: 'move', i: 1}); T('五回合後停', b.wx === ''); }
{ const a = mk('youzi', 50, ['splash']), d = mk('nuonuo', 50, ['splash']); const {b} = bt(a, d, {wx: 'sand'}); b.go({a: 'move', i: 0}); T('沙塵暴地面不痛、飛行會痛', a.hp === M.maxHp(a) && d.hp < M.maxHp(d)); }
// 牆
{ const a = mk('youzi', 50, ['tackle']), d = mk('wenquan', 50, ['splash']); const {b} = bt(a, d); const A = b.S[0].b, D = b.S[1].b, n = b.calc(A, D, M.MOVES.tackle, {max: 1}).n; b.S[1].reflect = 5; T('棉被牆一半', Math.abs(b.calc(A, D, M.MOVES.tackle, {max: 1}).n - n / 2) <= 1); }
// 沒 PP 會亂揮
{ const a = mk('youzi', 50, ['tackle']); a.mv[0].pp = 0; const {b} = bt(a, mk('wenquan', 50, ['splash'])); const r = b.go({a: 'move', i: 0}); T('沒 PP 會亂揮', /亂揮/.test(says(r))); }
// 混亂、中毒、燙傷扣的量
{ const a = mk('youzi', 50, ['splash']); const {b} = bt(a, mk('youzi', 50, ['splash'])); a.st = 'tox'; const m = M.maxHp(a); b.go({a: 'move', i: 0}); const d1 = m - a.hp; b.go({a: 'move', i: 0}); const d2 = m - d1 - a.hp; T('劇毒越扣越多', Math.abs(d1 - m / 16) <= 1 && Math.abs(d2 - m / 8) <= 1, [m, d1, d2]); }
// 經驗、進化、學招
{ const a = mk('tanzai', 15, ['ember']); a.xp = M.xpAt(4, 16) - 1; const {b} = bt(a, mk('wawa', 14, ['splash'])); b.S[1].b.m.hp = 1; const r = b.go({a: 'move', i: 0}); T('打倒升級', a.lv === 16 && r.res === 'win', a.lv); T('可以進化', M.evoTo(a, 'lv', 'day') === 5); M.evolve(a, 5); T('進化後名字', M.nameOf(a) === '焰環熊'); }
{ const s = mk('shushu', 30, ['confu']); s.fr = 200; T('白天不進化、晚上進化', M.evoTo(s, 'lv', 'day') === 0 && M.evoTo(s, 'lv', 'night') === 43); T('粉圓用奶茶', M.evoTo(mk('fenyuan', 10, ['roll']), 'it', 'milktea') === 47); T('用錯道具不進化', M.evoTo(mk('fenyuan', 10, ['roll']), 'it', 'mango') === 0); }
// 捕捉機率：糯糯雀等級 3 滿血用捕夢球應該要很好抓；傳說的很難
{ const rate = (id, lv, ball, hp, st) => { let n = 0; for (let k = 0; k < 4000; k++){ const d = mk(id, lv, ['splash']); d.hp = Math.max(1, Math.round(M.maxHp(d) * hp)); d.st = st || ''; const {b} = bt(mk('youzi', 20, ['splash']), d, {wild: true}); b.throwBall(ball); if (b.over === 'catch') n++; } return n / 4000; };
  const a = rate('nuonuo', 3, 'ball', 1), c = rate('nuonuo', 3, 'ball', .2), l = rate('mianyue', 60, 'sweet', .05, 'slp'), l0 = rate('mianyue', 60, 'ball', 1), s = rate('mianyue', 60, 'sugar', 1), w = rate('wumian', 45, 'sweet', .1, 'slp');
  console.log('  捕捉率：糯糯雀滿血', a, '殘血', c, '｜眠月麟滿血捕夢球', l0, '殘血睡著美夢球', l, '｜無眠獸殘血睡著美夢球', w, '｜甜夢球', s); T('小鳥滿血三到五成、殘血七成以上', a > .3 && a < .55 && c > .7, [a, c]); T('甜夢球必中', s === 1); }
// 會心捕捉：圖鑑抓到 45 種以上，好抓的大約四成會出現；沒抓過幾種的不會出現；出現的時候只搖一下
{ const run = dex => { let cc = 0, ok = 0, bad = 0; for (let k = 0; k < 3000; k++){ const d = mk('nuonuo', 3, ['splash']); d.hp = 1; const {b} = bt(mk('youzi', 20, ['splash']), d, {wild: true, dex}), at = b.ev.length; b.throwBall('ball'); const e = b.ev.slice(at).find(q => q.t === 'ball') || b.ev.find(q => q.t === 'ball'); if (e.cc){ cc++; if (e.n !== 1) bad++; } if (e.ok) ok++; } return [cc / 3000, ok / 3000, bad]; }; const a = run(2.5), z = run(0); T('會心捕捉', a[0] > .3 && a[0] < .5 && !a[2] && z[0] === 0 && a[1] > z[1], [a, z]); }
// 訓練家不能逃、不能抓
{ const {b} = bt(mk('youzi', 50, ['splash']), mk('youzi', 50, ['splash'])); b.go({a: 'run'}); T('訓練家對戰不能逃', b.over === ''); b.go({a: 'ball', id: 'ball'}); T('不能抓別人的', b.over === ''); }
// 種子、吸血
{ const a = mk('songya', 50, ['leech', 'splash']), d = mk('youzi', 50, ['splash']); const {b} = bt(a, d); a.hp = 10; for (let k = 0; k < 6 && !b.S[1].b.v.seed; k++) b.go({a: 'move', i: 0}); T('種子會回體力', a.hp > 10 && d.hp < M.maxHp(d)); }
// 一起睡
{ const a = mk('beidan', 5, ['bond']), a2 = mk('youzi', 50, ['splash']), d = mk('leixian', 60, ['bolt']), d2 = mk('youzi', 50, ['splash']); a.iv[5] = 31; const {b} = bt([a, a2], [d, d2]); b.S[0].b.base.spe = 999; const r = b.go({a: 'move', i: 0}); T('一起睡：兩邊都倒', a.hp === 0 && d.hp === 0, says(r)); T('要選下一隻', r.need === 'sw'); const r2 = b.go(1); T('兩邊都換上來', r2.need === 'act' && b.S[0].b.i === 1 && b.S[1].b.i === 1); }
/* ---------- 雙打 ---------- */
const du = (a, c, o = {}) => { const b = new M.Duo(Object.assign({me: Object.assign({mons: a, name: '薯餅'}, o.me), foe: Object.assign({mons: c, name: '對手', ai: 0}, o.foe)}, o.o)); const r = b.go(); return {b, r, go: (...l) => b.go(l.map(([i, t]) => ({a: 'move', i, t: t || 0})))}; }, sp = (id, lv, ...mv) => mk(id, lv, mv.length ? mv : ['splash']), R0 = M.R, still = f => { M.R = () => .5; try { f(); } finally { M.R = R0; } };
still(() => { const d1 = sp('wenquan', 60), d2 = sp('wenquan', 60), {b, go} = du([sp('youzi', 90, 'swift'), sp('youzi', 50)], [d1, d2]); const m = M.maxHp(d1); go([0], [0]); const h1 = m - d1.hp, h2 = m - d2.hp; T('星星雨兩隻都打到', h1 > 0 && h1 === h2, h1 + '/' + h2); d2.hp = 0; b.S[1].bs[1].gone = 1; const q = d1.hp; go([0], [0]); const h3 = q - d1.hp; T('兩隻的時候威力 0.75 倍', Math.abs(h1 / h3 - .75) < .03, h1 + '/' + h3); });
still(() => { const a2 = sp('wenquan', 50), a3 = sp('nuonuo', 50), d = [sp('wenquan', 60), sp('wenquan', 60)]; let x = du([sp('youzi', 50, 'quake'), a2], d); x.go([0], [0]); T('大地震會打到夥伴', a2.hp < M.maxHp(a2) && d.every(m => m.hp < M.maxHp(m))); x = du([sp('youzi', 50, 'quake'), a3], [sp('wenquan', 60), sp('wenquan', 60)]); x.go([0], [0]); T('夥伴會飛就沒事', a3.hp === M.maxHp(a3)); x = du([sp('youzi', 50, 'quake'), sp('wenquan', 50, 'protect')], [sp('wenquan', 60), sp('wenquan', 60)]); x.b.S[0].bs[1].base.spe = 999; x.go([0], [0]); T('躲進被窩擋得住夥伴的大地震', x.b.S[0].bs[1].m.hp === x.b.S[0].bs[1].base.hp); });
{ const {b} = du([sp('youzi', 50), sp('youzi', 50)], [sp('fanshen', 50), sp('youzi', 50)]); T('兇巴巴兩隻都嚇到', b.S[0].bs.every(x => x.sg.atk === -1)); }
still(() => { const d1 = sp('youzi', 5), d2 = sp('wenquan', 60), {b, go} = du([sp('huwei', 60, 'tackle'), sp('huwei', 50, 'tackle')], [d1, d2, sp('youzi', 50)]); const r = go([0, 0], [0, 0]); T('要打的倒了，就打另一隻', d1.hp === 0 && d2.hp < M.maxHp(d2)); const k = r.ev.findIndex(e => e.t === 'faint'), q = r.ev.findIndex((e, i) => i > k && e.t === 'out'), n = r.ev.findIndex((e, i) => i > k && e.t === 'use'); T('這回合打完才補人', k >= 0 && n > k && q > n, [k, n, q]); T('補在同一格', b.S[1].bs[0].i === 2 && b.S[1].bs[1].i === 1); });
still(() => { const a = [sp('youzi', 5), sp('youzi', 50), sp('wawa', 50)], {b, go} = du(a, [sp('huwei', 90, 'tackle'), sp('youzi', 50)]); b.S[1].bs[0].tg = 0; const ai = b.ai; b.ai = x => x.p === 0 ? {a: 'move', id: 'tackle', t: 0} : ai.call(b, x); const r = go([0], [0]); T('我的倒了要選人，說得出是哪一格', r.need === 'sw' && b.slot === 0 && b.free(0, 0).join() === '2', r.need); const q = b.go(2); T('選完就繼續', q.need === 'act' && b.S[0].bs[0].i === 2); });
still(() => { const al = [sp('youzi', 50, 'tackle'), sp('wawa', 50)], me = [sp('huwei', 60, 'tackle')], x0 = al[0].xp, {b, r, go} = du([...me, ...al], [sp('youzi', 5), sp('youzi', 5)], {me: {split: 1, names: ['薯餅', '皮蛋']}}); T('有搭檔只要選自己那隻', b.cmd().length === 1 && b.cmd()[0].p === 0); T('搭檔的夢獸前面有名字', /皮蛋派出了/.test(says(r)) && b.N(b.S[0].bs[1]).startsWith('皮蛋的')); const q = go([0, 0]), q2 = q.need === 'end' ? q : go([0, 1]); T('搭檔自己會打、不拿經驗', q2.res === 'win' && al[0].xp === x0 && me[0].xp > M.xpAt(me[0].no, 60)); });
still(() => { const {b, go} = du([sp('youzi', 5), sp('huwei', 90, 'tackle')], [sp('huwei', 90, 'tackle'), sp('youzi', 50)], {me: {split: 1, names: ['薯餅', '皮蛋']}}); b.ai = x => x.side ? {a: 'move', id: x.p ? 'splash' : 'tackle', t: 0} : {a: 'move', id: 'tackle', t: 0}; const r = go([0]); T('我的全倒了，搭檔會打完', r.need === 'end' && r.res === 'win', r.need + r.res); });
{ const {b} = du([sp('youzi', 50, 'tackle'), sp('youzi', 50)], [sp('wenquan', 50), sp('wenquan', 50)]); const A = b.S[0].bs[0], D = b.S[1].bs[0], n = b.calc(A, D, M.MOVES.tackle, {max: 1}).n; b.S[1].reflect = 5; const k = b.calc(A, D, M.MOVES.tackle, {max: 1}).n / n; T('雙打的棉被牆擋三分之一', Math.abs(k - 2 / 3) < .05, k); }
still(() => { const a = sp('wenquan', 60, 'counter'), {b, go} = du([a, sp('youzi', 50)], [sp('wenquan', 60), sp('huwei', 50, 'tackle')]); b.ai = x => ({a: 'move', id: x.p ? 'tackle' : 'splash', t: 0}); go([0, 0], [0]); T('還你一拳打回打牠的那隻', b.S[1].bs[1].m.hp < b.S[1].bs[1].base.hp && b.S[1].bs[0].m.hp === b.S[1].bs[0].base.hp); });
still(() => { const a = sp('songya', 50), a2 = sp('songya', 50, 'leech', 'splash'), {b, go} = du([a, a2], [sp('youzi', 50), sp('youzi', 50)]); a.hp = a2.hp = 20; go([0], [0, 1]); T('種子回的是種的那隻', a.hp === 20 && a2.hp > 20 && b.S[1].bs[1].v.seed === 2, a.hp + '/' + a2.hp); });
still(() => { const a = [sp('huwei', 90, 'swift'), sp('youzi', 50)], {go} = du(a, [sp('youzi', 5), sp('youzi', 5)]); const r = go([0], [0]); T('一招打倒兩隻就贏了，兩隻都有經驗', r.need === 'end' && r.res === 'win' && evs(r, 'faint').length === 2 && evs(r, 'xp').length === 4, r.need + evs(r, 'xp').length); });
{ const a = sp('youzi', 50, 'wish', 'splash'), a2 = sp('youzi', 50), {b, go} = du([a, a2], [sp('youzi', 50), sp('youzi', 50)]); a.hp = a2.hp = 30; go([0], [0]); go([1], [0]); T('許願只有許的那一格實現', a.hp > 30 && a2.hp === 30, a.hp + '/' + a2.hp); }
{ const {b, go} = du([sp('songlin', 50, 'wrap'), sp('youzi', 50)], [sp('huwei', 50), sp('youzi', 50)]); for (let k = 0; k < 6 && !b.S[1].bs[1].v.bind; k++) go([0, 1], [0]); T('困住的是選的那一隻', !!b.S[1].bs[1].v.bind && !b.S[1].bs[0].v.bind && b.trapped(b.S[1].bs[1])); }
// 吸血、反傷、叮噹貝殼：照對手真的少掉的體力算（打倒很弱的，不會多痛、也不會多吸）
still(() => { const hit = (id, mv, o = {}) => { const a = sp(id, 75, mv), d = mk('youzi', 20, ['splash']), m = d.hp; if (o.it) a.it = o.it; if (o.hp) a.hp = o.hp; const h = a.hp; bt(a, d).b.go({a: 'move', i: 0}); return [a.hp - h, m, d.hp]; };
  const r = hit('leixian', 'flare'); T('反傷是對手少掉的三分之一', r[2] === 0 && -r[0] === Math.floor(r[1] * M.MOVES.flare.recoil / 100), r); const g = hit('songya', 'giga', {hp: 40}); T('吸的是對手少掉的一半', g[2] === 0 && g[0] === Math.floor(g[1] * M.MOVES.giga.drain / 100), g); const l = hit('songya', 'tackle', {hp: 40, it: 'shell'}); T('叮噹貝殼也是', l[2] === 0 && l[0] === Math.floor(l[1] / 8), l); });
// 小小圍巾：還會再進化的才有用
{ const r0 = M.R; M.R = () => .5; const hit = (id, it, mv) => { const a = mk('leixian', 40, [mv]), d = mk(id, 50, ['splash'], it ? {it} : {}), h = d.hp; bt(a, d).b.go({a: 'move', i: 0}); return h - d.hp; }, x = Object.values(M.DEX).find(q => q.from && !q.to && q.id !== 'leixian').id, ev = Object.values(M.DEX).find(q => q.to && !q.from && q.id !== 'leixian').id; const [p0, p1] = [hit(ev, '', 'tackle'), hit(ev, 'scarf', 'tackle')], [q0, q1] = [hit(x, '', 'tackle'), hit(x, 'scarf', 'tackle')]; M.R = r0; T('小小圍巾：還會進化的少受傷', p1 < p0 * .8 && p1 > 0, p0 + '→' + p1); T('小小圍巾：不會再進化的沒有差', q0 === q1 && q0 > 0, q0 + '→' + q1); }
// 對手跟你同時決定：看到的是換人之前的那一隻
{ let hit = 0, n = 0; for (let k = 0; k < 20; k++){ M.R = M.seed(900 + k); const d = mk('leixian', 50, ['bolt', 'tackle']), w = Object.values(M.DEX).find(q => q.t.includes('wa') && !q.t.includes('gd')).id, g = Object.values(M.DEX).find(q => q.t.includes('gd')).id; const A = mk(w, 50, ['splash']), C = mk(g, 50, ['splash']); const {b} = bt([A, C], d, {foe: {mons: [d], name: '對手', ai: 3}}); const r = b.go({a: 'sw', i: 1}); n++; if (evs(r, 'use').some(e => e.side === 1 && e.id === 'bolt')) hit++; } T('換上去擋：對手照樣出原本想好的招', hit === n, hit + '/' + n); }
still(() => { const g = Object.values(M.DEX).find(q => q.t.includes('gd')).id, w = Object.values(M.DEX).find(q => q.t.includes('wa') && !q.t.includes('gd')).id, d = mk('leixian', 50, ['bolt', 'tackle']), {b} = du([sp(w, 50), sp(g, 50), sp(g, 50)], [d, sp('youzi', 50)], {foe: {ai: 3}}); const r = b.go([{a: 'sw', i: 2}, {a: 'move', i: 0, t: 0}]); T('雙打：對手也看不到你換了誰', evs(r, 'use').some(e => e.side === 1 && e.id === 'bolt')); });
// 有人倒下才補上來的：這回合的沙塵暴不算牠；站著的照算
still(() => { const a = sp('huwei', 60, 'swift'), d = [sp('songya', 5), sp('songya', 50)], {b} = bt(a, d, {wx: 'sand'}); const r = b.go({a: 'move', i: 0}), h = evs(r, 'hp').filter(e => e.why === 'sand'); T('剛補上來的不會馬上被沙子吹', b.S[1].b.i === 1 && !h.some(e => e.side === 1) && d[1].hp === M.maxHp(d[1]) && h.some(e => e.side === 0), JSON.stringify(h)); const r2 = b.go({a: 'move', i: 0}); T('下一回合就會了', evs(r2, 'hp').some(e => e.why === 'sand' && e.side === 1)); });
// 拉著一起睡：用完以後撐到自己下一次出手
still(() => { const a = sp('youzi', 50, 'bond'), d = sp('huwei', 50, 'splash'); a.hp = 1; a.mv.push(M.mkMove('splash')); const {b} = bt(a, d); b.go({a: 'move', i: 0}); const on = b.S[0].b.v.bond; b.S[1].b.m.mv = [M.mkMove('swift')]; const r = b.go({a: 'move', i: 1}); T('拉著一起睡：下一回合對手先打倒牠也算', on === 1 && a.hp === 0 && d.hp === 0, [on, a.hp, d.hp]); T('先倒的那邊輸', r.res === 'lose', r.res); });
// 兩邊最後一隻一起倒：對手先倒＝我贏
still(() => { const a = sp('leixian', 50, 'flare'), d = sp('youzi', 50); a.hp = 1; d.hp = 5; const r = bt(a, d).b.go({a: 'move', i: 0}); T('用撞的同歸於盡，對手先倒算我贏', a.hp === 0 && d.hp === 0 && r.res === 'win', [a.hp, d.hp, r.res]); });
// 曬太陽光束在下雨天只有一半；公式的等級要取整數
still(() => { const hit = (wx, mv, lv) => { const a = mk('songya', lv || 50, [mv]), d = mk('youzi', 60, ['splash']), {b} = bt(a, d, {wx}); return b.calc(b.S[0].b, b.S[1].b, M.MOVES[mv], {max: 1}).n; }; const [x, y] = [hit('', 'solar'), hit('sand', 'solar')]; T('曬太陽光束在壞天氣只剩一半', Math.abs(y / x - .5) < .05, x + '→' + y);
  const a = mk('youzi', 9, ['tackle']), d = mk('youzi', 9, ['splash']), {b} = bt(a, d), A = b.S[0].b, D = b.S[1].b, mv = M.MOVES.tackle, n = Math.floor(Math.floor(5 * mv.pw * A.base.atk / D.base.def) / 50) + 2; T('9 級算 5，不是 5.6', b.calc(A, D, mv, {max: 1}).n === Math.max(1, Math.floor(n * .925 * (A.t.includes(mv.t) ? 1.5 : 1) * M.eff(mv.t, D.t))), [b.calc(A, D, mv, {max: 1}).n, n]); });
// 被拱著用的那招 PP 用完就不用再用了；惡作劇對惡屬性沒有用；替身剛好四分之一
still(() => { const a = sp('youzi', 50, 'encore', 'splash'), d = sp('huwei', 50, 'splash'); d.mv[0].pp = 2; const {b} = bt(a, d); b.go({a: 'move', i: 0}); const on = !!b.S[1].b.v.encore; b.go({a: 'move', i: 1}); T('拱的那招沒有 PP 就停', on && d.mv[0].pp === 0 && !b.S[1].b.v.encore, [on, d.mv[0].pp]); });
still(() => { const gh = Object.values(M.DEX).find(q => q.ab.includes('prank')), da = Object.values(M.DEX).find(q => q.t.includes('da')); const a = mk(gh.id, 50, ['toxic'], {ab: gh.ab.indexOf('prank')}), d = mk(da.id, 50, ['splash']); bt(a, d).b.go({a: 'move', i: 0}); T('惡作劇的變化招式對惡屬性沒用', !d.st, d.st); const q = mk('youzi', 50, ['sub']), {b} = bt(q, sp('youzi', 50)); b.go({a: 'move', i: 0}); T('替身是四分之一', b.S[0].b.v.sub === Math.floor(M.maxHp(q) / 4), b.S[0].b.v.sub); });
// 小小圍裙：效果很好的招式再變強 1.2 倍，普通的不變
{ const a = mk('tanzai', 50, ['flame']), hit = id => { const {b} = bt(a, mk(id, 50, ['splash'])); return b.calc(b.S[0].b, b.S[1].b, M.MOVES.flame, {max: 1}); }, s0 = hit('songya'), n0 = hit('jiajia'); a.it = 'apron'; const s1 = hit('songya'), n1 = hit('jiajia'); T('小小圍裙只加在效果很好的招式', s0.k > 1 && Math.abs(s1.n / s0.n - 1.2) < .03 && n0.k === 1 && n1.n === n0.n, [s0, s1, n0, n1].map(q => q.n + '×' + q.k).join()); }
// 感情很好：會倒的那一下有機會撐住、異常有機會自己好；普通交情和對手不會
{ const go = (fr, r) => { const a = mk('mieyan', 20, ['splash'], {fr, ab: 1}), d = mk('leixian', 60, ['bolt'], {fr: 255}), {b} = bt(a, d); M.R = seq(r); const h0 = a.hp = a.hp - 1; const x = b.go({a: 'move', i: 0}); M.R = Math.random; return [a.hp, says(x), h0]; };
  const hi = go(255, .05), lo = go(70, .05), no2 = go(255, .5); T('感情很好會硬撐住', hi[0] === 1 && hi[1].includes('硬撐住'), hi); T('普通交情不會硬撐', lo[0] === 0, lo); T('很好也不是每次', no2[0] === 0, no2);
  const c = fr => { const a = mk('youzi', 50, ['splash'], {fr}), d = mk('youzi', 50, ['splash'], {fr: 255}); const {b} = bt(a, d); b.give(b.S[0].b, 'par', b.S[1].b); b.give(b.S[1].b, 'par', b.S[0].b); let k = 0; while (a.st && k++ < 39) b.go({a: 'move', i: 0}); return [a.st, d.st, k]; }; const q = c(255), w = c(70); T('感情很好會自己好起來，對手不會', q[0] === '' && q[1] === 'par', q); T('普通交情不會自己好', w[0] === 'par', w); }
// 加班三件組：變強 1.5 倍，用過一招以後只能一直用那一招，換下來才忘記；東西被拍掉就不用了
{ const a = mk('huwei', 50, ['slam', 'swift']), c = sp('youzi', 50), d = mk('youzi', 90, ['splash']), {b} = bt([a, c], d), A = () => b.S[0].b, n = k => b.st(A(), k), [p, q, r] = [n('atk'), n('spa'), n('spe')];
  for (const [it, k, v] of [['tie', 'atk', p], ['otglass', 'spa', q], ['otshoe', 'spe', r]]){ a.it = it; T(`${M.ITEMS[it].n}變強 1.5 倍`, n(k) === Math.floor(v * 1.5) || Math.abs(n(k) - v * 1.5) <= 1, [v, n(k)]); } a.it = 'tie'; T('還沒出手，兩招都能用', !b.usable(A(), 0) && !b.usable(A(), 1)); b.go({a: 'move', i: 0}); T('出手以後只剩那一招', !b.usable(A(), 0) && b.usable(A(), 1).includes('加班領帶'), b.usable(A(), 1)); a.it = ''; T('東西不見就不用一直用同一招', !b.usable(A(), 1)); a.it = 'tie';
  b.go({a: 'sw', i: 1}); b.go({a: 'sw', i: 0}); T('換下來再上場就忘記了', !b.usable(A(), 1)); a.mv[0].pp = 0; b.S[0].b.v.cho = a.mv[0].id; T('那一招沒有 PP 了，可以用別招', !b.usable(A(), 1)); }
// 蛋殼帽：身體撞過來的自己痛六分之一，沒碰到的不會
still(() => { const hit = (mv, it) => { const a = mk('huwei', 50, [mv]), d = mk('youzi', 80, ['splash'], it ? {it} : {}), h = a.hp; bt(a, d).b.go({a: 'move', i: 0}); return [h - a.hp, h]; }; const [x, h] = hit('tackle', 'eggcap'); T('撞到蛋殼帽痛六分之一', x === Math.floor(h / 6), [x, h]); T('沒碰到就不會痛', hit('swift', 'eggcap')[0] === 0); T('沒有帽子不會痛', hit('tackle')[0] === 0); });
// 跳跳氣球：地面的招式打不到，被打到一次就破，打完會還
still(() => { const a = mk('youzi', 50, ['quake', 'tackle']), d = mk('leixian', 90, ['splash'], {it: 'balloon'}), {b} = bt(a, d), h = d.hp; b.go({a: 'move', i: 0}); T('氣球：地震打不到', d.hp === h && d.it === 'balloon'); const r = b.go({a: 'move', i: 1}); T('氣球：打到就破', d.hp < h && !d.it && says(r).includes('氣球破了')); T('氣球：打完要還', (b.lost || []).some(q => q[0] === d && q[1] === 'balloon')); const h2 = d.hp; b.go({a: 'move', i: 0}); T('氣球破了，地震就打得到', d.hp < h2); });
// 防滑拖鞋：不會踩到積木
still(() => { const go = it => { const c = mk('leixian', 50, ['splash'], it ? {it} : {}), {b} = bt([sp('youzi', 50), c], sp('youzi', 50)); b.S[0].spikes = 1; const h = c.hp; b.go({a: 'sw', i: 1}); return h - c.hp; }; T('拖鞋：不會踩到積木', go('') > 0 && go('bathslip') === 0, [go(''), go('bathslip')]); });
// 一次補滿：挑划算的、狀態和倒下的也會好、布丁不會拿來用、不夠就先補一些；只是算，不會真的用掉
{ const P = () => { const l = [mk('youzi', 50, ['splash']), mk('huwei', 50, ['splash']), mk('leixian', 50, ['splash'])]; l[0].hp -= 30; l[1].st = 'par'; l[2].hp = 0; return l; }, bag = {candy: 9, cake: 2, patch: 1, mint: 1, blanket: 1, quilt: 1, cocoa: 9, feast: 1, pudding: 1}, l = P(), r = M.healPlan(l, bag);
  T('補滿：回 30 點用兩個牛奶糖', r.use.candy >= 2 && r.team[0].hp === M.maxHp(l[0]), r.use); T('補滿：麻痺用貼布，不用薄荷糖', r.use.patch === 1 && !r.use.mint && !r.team[1].st, r.use); T('補滿：倒下的用小毯子，再補到滿', r.use.blanket === 1 && !r.use.quilt && r.team[2].hp === M.maxHp(l[2]) && !r.left, r.use); T('補滿：不用布丁，也還沒真的用掉', !r.use.pudding && l[2].hp === 0 && bag.candy === 9, r.use);
  const q = M.healPlan(P(), {candy: 1, fullset: 1}); T('補滿：東西不夠先補一些，先治狀態', q.left === 2 && q.use.fullset === 1 && q.use.candy === 1 && !q.team[1].st && q.team[2].hp === 0, [q.left, q.use]); T('補滿：沒事就不用', !Object.keys(M.healPlan([mk('youzi', 50, ['splash'])], bag).use).length); }
// 對手的夢獸前面用「對於」
still(() => { const gh = Object.values(M.DEX).find(q => q.t.includes('gh') && !q.t.includes('no')).id, {b} = bt(mk('youzi', 50, ['tackle']), mk(gh, 50, ['splash'])), t = says(b.go({a: 'move', i: 0})); T('不會說「對對手的」', t.includes('對於對手的') && !t.includes('對對手'), t); });
console.log(no ? `✗ ${no} 條不對，${ok} 條對` : `✓ ${ok} 條規則都對`); process.exit(no ? 1 : 0);
