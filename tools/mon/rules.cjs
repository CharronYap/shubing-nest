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
// 訓練家不能逃、不能抓
{ const {b} = bt(mk('youzi', 50, ['splash']), mk('youzi', 50, ['splash'])); b.go({a: 'run'}); T('訓練家對戰不能逃', b.over === ''); b.go({a: 'ball', id: 'ball'}); T('不能抓別人的', b.over === ''); }
// 種子、吸血
{ const a = mk('songya', 50, ['leech', 'splash']), d = mk('youzi', 50, ['splash']); const {b} = bt(a, d); a.hp = 10; for (let k = 0; k < 6 && !b.S[1].b.v.seed; k++) b.go({a: 'move', i: 0}); T('種子會回體力', a.hp > 10 && d.hp < M.maxHp(d)); }
// 一起睡
{ const a = mk('beidan', 5, ['bond']), a2 = mk('youzi', 50, ['splash']), d = mk('leixian', 60, ['bolt']), d2 = mk('youzi', 50, ['splash']); a.iv[5] = 31; const {b} = bt([a, a2], [d, d2]); b.S[0].b.base.spe = 999; const r = b.go({a: 'move', i: 0}); T('一起睡：兩邊都倒', a.hp === 0 && d.hp === 0, says(r)); T('要選下一隻', r.need === 'sw'); const r2 = b.go(1); T('兩邊都換上來', r2.need === 'act' && b.S[0].b.i === 1 && b.S[1].b.i === 1); }
console.log(no ? `✗ ${no} 條不對，${ok} 條對` : `✓ ${ok} 條規則都對`); process.exit(no ? 1 : 0);
