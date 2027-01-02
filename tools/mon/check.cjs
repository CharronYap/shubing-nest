/* 夢獸：檢查地圖、訓練家、道具、劇情有沒有寫錯。node tools/mon/check.cjs [--map 區或房間]
   照劇情一步一步加旗標和道具，用走路規則（跳台、冰、水、剪毛線、門、開關、彈跳墊）算「現在走得到哪裡」，看該到的到得了、不該到的到不了。 */
const path = require('path'), fs = require('fs'), dir = path.join(__dirname, '..', '..', 'js', 'mon');
global.document = {}; global.addEventListener = () => {}; const warn = []; console.warn = (...a) => warn.push(a.join(' '));
const M = require('./load.cjs')('pics', 'art', 'obj', 'icons', 'people', 'tiles'); M.ui = {};
for (const f of ['world', 'extra', 'map1', 'map2', 'map3', 'map4', 'map5', 'map6', 'map7', 'story', 'story2', 'story3', 'story4', 'story5', 'story6', 'story7', 'pins', 'picnic', 'tape', 'roam', 'dig', 'story8']) if (fs.existsSync(path.join(dir, f + '.js'))) require(path.join(dir, f + '.js'));
M.G = {fl: {}, badge: [], lead: 'sloth', opt: {}, party: [], bag: {}, been: {}, got: {}, seen: {}}; M.phase = 'day';
const err = [], note = [], ROLLS = [], bad = s => err.push(s);
const src = fs.readdirSync(dir).filter(f => /^(map|story|world|fight|menu|extra|picnic|pins)/.test(f)).map(f => fs.readFileSync(path.join(dir, f), 'utf8')).join('\n');
const D = {u: [0, -1], d: [0, 1], l: [-1, 0], r: [1, 0]};
const maps = ['out', ...Object.keys(M.ROOM)], get = id => M.mapOf(id); maps.forEach(get); M.applySw(get('out'));

/* ---------- 名字、編號有沒有寫錯 ---------- */
const okWho = k => M.LOOK[k] || M.isDoll(k);
for (const [id, t] of Object.entries(M.TR)){
  if (!okWho(t.k)) bad(`訓練家 ${id}：沒有這個長相 ${t.k}`); if (!t.m || !t.m.length) bad(`訓練家 ${id}：沒有隊伍`); if (t.p == null) bad(`訓練家 ${id}：沒寫給多少錢`);
  if (t.dbl && !t.k2) bad(`訓練家 ${id}：雙打沒有第二個人`); if (t.k2 && !okWho(t.k2)) bad(`訓練家 ${id}：沒有這個長相 ${t.k2}`); if (t.dbl && (t.m || []).length + (t.m2 || []).length < 2) bad(`訓練家 ${id}：雙打不到兩隻`);
  (t.m || []).concat(t.m2 || []).forEach(([n, l, x = {}]) => { if (!M.DEX[n]) bad(`訓練家 ${id}：沒有 ${n} 號`); if (!(l > 0 && l <= 100)) bad(`訓練家 ${id}：等級 ${l}`); (x.mv || []).forEach(q => { if (!M.MOVES[q]) bad(`訓練家 ${id}：沒有招式 ${q}`); }); if (x.it && !M.ITEMS[x.it]) bad(`訓練家 ${id}：沒有道具 ${x.it}`); const d = M.DEX[n]; if (d && d.from){ const p = M.DEX[d.from].to, need = p && p[1] === 'lv' ? p[2] : 0; if (typeof need === 'number' && l < need) note.push(`訓練家 ${id}：${d.n} ${l} 級，要 ${need} 級才會進化成牠`); } });
  if (!new RegExp(`tr: '${id}'|trainer\\('${id}'|'re_' \\+|trainer\\(d,`).test(src)) note.push(`訓練家 ${id} 沒有人用`); (t.items || []).forEach(q => { if (!M.ITEMS[q]) bad(`訓練家 ${id}：沒有道具 ${q}`); });
}
for (const id of maps){
  const m = get(id); if (!m) continue; const nm = (x, y) => { const a = m.area && m.area(x, y); return id === 'out' ? (a ? `${a.id}(${x - a.at[0]},${y - a.at[1]})` : `外面(${x},${y})`) : `${id}(${x},${y})`; };
  m.npc.forEach(n => { if (!okWho(n.k) && typeof n.k !== 'number') bad(`${nm(n.x, n.y)} 的人：沒有長相 ${n.k}`); if (n.tr && !M.TR[n.tr]) bad(`${nm(n.x, n.y)}：沒有訓練家 ${n.tr}`); if (M.solidAt(m, n.x, n.y)) bad(`${nm(n.x, n.y)} 的 ${n.k} 站在擋路的東西上（${m.get(n.x, n.y)}）`); if (m.warp[n.x + ',' + n.y]) bad(`${nm(n.x, n.y)} 的 ${n.k} 站在門上`); if (!n.t && !n.run && !n.act && !n.tr) bad(`${nm(n.x, n.y)} 的 ${n.k} 沒有話`); if (n.act === 'shop') (n.stock || []).forEach(q => { if (!M.ITEMS[q]) bad(`商店沒有道具 ${q}`); }); if (n.act && !M.ACT[n.act]) bad(`沒有功能 ${n.act}`); });
  for (let i = 0; i < m.npc.length; i++) for (let j = i + 1; j < m.npc.length; j++){ const a = m.npc[i], b = m.npc[j]; if (a.x === b.x && a.y === b.y && !(a.if && b.if)) bad(`${nm(a.x, a.y)}：兩個人站在同一格`); if (a.id === b.id && a.ar === b.ar && !(a.if && b.if)) bad(`${a.ar}：兩個人同一個 id ${a.id}`); }
  m.item.forEach(q => { if (!M.ITEMS[q.i]) bad(`${nm(q.x, q.y)}：沒有道具 ${q.i}`); const t = M.TER[m.get(q.x, q.y)]; if (!t || t.s || m.sol[m.ix(q.x, q.y)]) bad(`${nm(q.x, q.y)} 的 ${q.i} 放在擋路的東西上（${m.get(q.x, q.y)}）`); });
  Object.entries(m.warp).forEach(([k, w]) => { const [x, y] = k.split(',').map(Number); if (w.back || w.to === 'back') return; const t = M.AREA[w.to] ? 'out' : w.to, tm = get(t); if (!tm || t !== 'out' && !M.ROOM[t]){ bad(`${nm(x, y)} 的門通到不存在的 ${w.to}`); return; } let X = w.x, Y = w.y; if (M.AREA[w.to]) [X, Y] = M.loc(w.to, X, Y); else if (X == null){ const o = M.ROOM[t]; X = o.in ? o.in[0] : Array.isArray(o.ex) ? o.ex[0] : o.ex; Y = o.in ? o.in[1] : o.h - 2; } if (M.solidAt(tm, X, Y)) bad(`${nm(x, y)} 的門通到擋住的地方 ${w.to}(${w.x},${w.y})`); else if (tm.warp[X + ',' + Y]) bad(`${nm(x, y)} 的門直接通到另一扇門上 ${w.to}`); });
  for (const k in m.pad){ const [x, y] = m.pad[k]; if (M.solidAt(m, x, y)) bad(`${id} 的彈跳墊 ${k} 會掉到擋住的地方`); if (m.pad[x + ',' + y]) bad(`${id} 的彈跳墊 ${k} 掉到另一個墊子上`); }
}
Object.values(M.AREA).concat(Object.values(M.ROOM)).forEach(a => { for (const k in a.enc || {}) a.enc[k].forEach(r => { if (!M.DEX[r[0]]) bad(`${a.id || a.n}：遇敵沒有 ${r[0]} 號`); if (r[1] > r[2]) bad(`${a.id || a.n}：等級寫反了 ${r}`); }); if (a.fly){ const [x, y] = M.loc(a.id, a.fly[0], a.fly[1]); if (M.solidAt(get('out'), x, y)) bad(`${a.id} 的降落點擋住了`); } });
new Set([...src.matchAll(/M\.ST\.(\w+)/g)].map(q => q[1])).forEach(k => { if (!M.ST[k] && !/if \(M\.ST\.\w+\)/.test(src.match(new RegExp(`.{0,24}M\\.ST\\.${k}\\b.{0,3}`))[0])) bad(`劇情 M.ST.${k} 還沒寫`); });
[...src.matchAll(/give\('(\w+)'/g)].forEach(q => { if (!M.ITEMS[q[1]]) bad(`劇情給的道具 ${q[1]} 不存在`); });
[...src.matchAll(/\bit: '(\w+)'/g)].forEach(q => { if (!M.ITEMS[q[1]]) bad(`帶的道具 ${q[1]} 不存在`); });
{ // 每一樣道具都要有地方拿：只寫在對手身上、只拿來判斷的不算
  const menu = fs.readFileSync(path.join(dir, 'menu.js'), 'utf8'), use = (fs.readdirSync(dir).filter(f => /^(map|story|extra|picnic|pins)/.test(f)).map(f => fs.readFileSync(path.join(dir, f), 'utf8')).join('\n') + menu.match(/M\.stockOf = .*/)[0]).replace(/\bit: '\w+'|[=!]== '\w+'|(hasItem|addItem)\('\w+'\)/g, '');
  for (const k in M.ITEMS) if (!use.includes(`'${k}'`) && !(k.startsWith('pil_') && use.includes("'pil_' +"))) bad(`【${M.ITEMS[k].n}${M.ITEMS[k].tm ? '　' + M.MOVES[M.ITEMS[k].tm].n : ''}】哪裡都拿不到`);
  for (const k in M.TR) (M.TR[k].m || []).concat(M.TR[k].m2 || []).forEach(q => { if (q[2] && q[2].it && !M.ITEMS[q[2].it]) bad(`訓練家 ${k} 的夢獸帶著不存在的 ${q[2].it}`); });
}
const bgm = new Set([...src.matchAll(/bgm: '(\w+)'|bgm\('(\w+)'/g)].map(q => q[1] || q[2])); 

/* ---------- 推毛線球的房間：解不解得開 ---------- */
{ const {solve} = require('./roll.cjs'); for (const [id, o] of Object.entries(M.ROOM)) if (o.roll){ const m = get(id), open = (x, y) => { const t = M.TER[m.get(x, y)]; return !!t && !t.s && !t.w && !m.sol[m.ix(x, y)] && !m.warp[x + ',' + y]; }; if (!o.in || !open(o.in[0], o.in[1])) bad(`${id}：in 要寫一個站得住的地方`); [...o.balls, ...o.holes].forEach(([x, y]) => { if (!open(x, y)) bad(`${id}(${x},${y})：球或洞放在擋路的地方`); });
  const r = solve({w: m.w, h: m.h, open, balls: o.balls, holes: o.holes, at: o.in, first: 1}); if (!r.ok) bad(`${id}：毛線球推不完（${r.N} 種局面都試過了）`); else ROLLS.push(`${id} ${r.n} 下`); } }

/* ---------- 走得到哪裡 ---------- */
function reach(start, st){                              // st: {fl:{}, badge:[], tub, cut}
  M.G.fl = Object.assign({}, st.fl); M.G.badge = st.badge || []; if (st.lamp) M.G.fl.lamp = 1; const seen = new Set(), at = {}, all = {}; const TG = id => { const m = get(id); return [...new Set(m.obj.concat(m.flat).filter(o => o.tg).map(o => o.tg))]; };
  const tgs = {}; maps.forEach(id => { tgs[id] = TG(id); }); const q = []; const key = (id, x, y, s, f) => id + '|' + x + '|' + y + '|' + s + '|' + f;
  // 電梯、船：劇情裡搬過去的地方（map6.js 的 M.LINK）
  const LK = {}; (M.LINK || []).forEach(([a, x, y, to, X, Y, c]) => { if (!M.cond(c)) return; const out = !!M.AREA[a], [p, q] = out ? M.loc(a, x, y) : [x, y]; (LK[(out ? 'out' : a) + ',' + p + ',' + q] = LK[(out ? 'out' : a) + ',' + p + ',' + q] || []).push([to, X, Y]); });
  const push = (id, x, y, s, f) => { const k = key(id, x, y, s, f); if (seen.has(k)) return; seen.add(k); q.push([id, x, y, s, f]); (all[id] = all[id] || new Set()).add(x + ',' + y); };
  push(start[0], start[1], start[2], 0, ''); let cur = null;
  const setup = (id, f) => { const k = id + '/' + f; if (cur === k) return; cur = k; tgs[id].forEach(t => { delete M.G.fl[t]; }); f.split('.').filter(Boolean).forEach(t => { M.G.fl[t] = 1; }); M.applySw(get(id)); };
  const blocked = (m, x, y) => m.npc.some(n => n.x === x && n.y === y && n.mv !== 'w' && M.cond(n.if) && !(n.un && M.F(n.un)) && !(st.pass || []).includes(n.id));
  const solid = (m, x, y) => { const t = M.TER[m.get(x, y)]; if (t && t.cut && st.cut && !(m.sol[m.ix(x, y)])) return false; return M.solidAt(m, x, y) && !m.item.some(q => !q.hid && q.x === x && q.y === y); };
  const can = (m, x, y, d, s) => { const [dx, dy] = D[d], X = x + dx, Y = y + dy, t = M.TER[m.get(X, Y)]; if (!t) return null; if (t.j){ if (t.j !== d) return null; const X2 = X + dx, Y2 = Y + dy, t2 = M.TER[m.get(X2, Y2)]; return t2 && !t2.w && !solid(m, X2, Y2) && !blocked(m, X2, Y2) ? [X2, Y2] : null; } if (solid(m, X, Y) || blocked(m, X, Y)) return null; if (t.w && !st.tub) return null; if (t.w && m.out){ const q = m.area(X, Y); if (q && q.water) return null; } if (t.w && m.o && m.o.nowater) return null; return [X, Y]; };
  while (q.length){
    const [id, x, y, s, f] = q.shift(); (LK[id + ',' + x + ',' + y] || []).forEach(l => push(l[0], l[1], l[2], 0, '')); setup(id, f); const m = get(id);
    // 開關
    for (const o of m.obj) if (o.tg && M.cond(o.if)){ const d = M.OBJ[o.id]; let nx = 0; for (let j = 0; j < d.h; j++) for (let i = 0; i < d.w; i++) if (Math.abs(o.x + i - x) + Math.abs(o.y + j - y) === 1) nx = 1; if (nx){ const a = new Set(f.split('.').filter(Boolean)); a.has(o.tg) ? a.delete(o.tg) : a.add(o.tg); push(id, x, y, s, [...a].sort().join('.')); setup(id, f); } }
    for (const d of 'udlr'){
      let c = can(m, x, y, d, s); if (!c) continue; let n = 0; while (n++ < 60){
        const w = m.warp[c.join(',')]; if (w) break; if (m.get(c[0], c[1]) !== 'i') break; const c2 = can(m, c[0], c[1], d, s); if (!c2) break; c = c2; }
      const w = m.warp[c.join(',')];
      if (w){ if (w.if && !M.cond(w.if)) continue; (all[id] = all[id] || new Set()).add(c.join(',')); let to = w.to, X = w.x, Y = w.y; if (w.back || to === 'back'){ const b = at[id]; if (!b) continue; to = 'out'; [X, Y] = b; } else if (M.AREA[to]){ [X, Y] = M.loc(to, X, Y); to = 'out'; } else { if (id === 'out') at[to] = [c[0], c[1] + 1]; const o = M.ROOM[to]; if (!o) continue; if (X == null){ X = o.in ? o.in[0] : Array.isArray(o.ex) ? o.ex[0] : o.ex; Y = o.in ? o.in[1] : o.h - 2; } } push(to, X, Y, 0, to === id ? f : ''); setup(id, f); continue; }
      const pd = m.pad[c.join(',')]; if (pd){ (all[id] = all[id] || new Set()).add(c.join(',')); push(id, pd[0], pd[1], 0, f); continue; }
      const tr = m.trg.find(t => c[0] >= t.x && c[0] < t.x + t.w && c[1] >= t.y && c[1] < t.y + t.h && M.cond(t.if)); if (tr && tr.wall) continue; if (tr && tr.tg){ const a = new Set(f.split('.').filter(Boolean)); a.has(tr.tg) ? a.delete(tr.tg) : a.add(tr.tg); push(id, c[0], c[1], 0, [...a].sort().join('.')); setup(id, f); continue; }
      push(id, c[0], c[1], 0, f);
    }
  }
  const areas = new Set(); for (const k of all.out || []){ const [x, y] = k.split(',').map(Number), a = get('out').area(x, y); if (a) areas.add(a.id); } Object.keys(all).forEach(k => { if (k !== 'out') areas.add(k); });
  return {areas, all, near: (id, x, y) => { const s = all[id]; return !!s && [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => s.has((x + a) + ',' + (y + b))); }};
}
module.exports = {M, reach, err, note, warn, get, maps, bgm};
if (require.main === module){
  const S = require('./steps.cjs')(M), start = ['home2', 4, 4]; let last = null; const inAll = {}; let bag = {fl: {}, badge: []};
  for (const s of S){ Object.assign(bag.fl, s.fl || {}); if (s.del) s.del.forEach(k => delete bag.fl[k]); if (s.badge) bag.badge = s.badge; for (const k of ['tub', 'cut', 'lamp']) if (s[k]) bag[k] = 1; bag.pass = s.pass || []; const r = last = reach(start, bag); (s.yes || []).forEach(a => { if (!M.AREA[a] && !M.ROOM[a]) return note.push(`${a} 還沒做`); if (!r.areas.has(a)) bad(`【${s.n}】應該到得了 ${a}`); }); (s.no || []).forEach(a => { if (r.areas.has(a)) bad(`【${s.n}】不應該到得了 ${a}`); }); if (process.argv.includes('-v')) console.log(s.n, [...r.areas].join(' ')); }
  // 全部開通以後：人說得到話、道具拿得到、每個房間進得去
  const r = last; for (const id of maps){ const m = get(id), nm = (x, y) => { const a = m.area(x, y); return id === 'out' ? (a ? `${a.id}(${x - a.at[0]},${y - a.at[1]})` : `?`) : `${id}(${x},${y})`; }; if (!r.all[id]){ bad(`走不到 ${id}`); continue; } m.item.forEach(q => { if (!r.near(id, q.x, q.y)) bad(`拿不到 ${nm(q.x, q.y)} 的 ${q.i}`); }); m.npc.forEach(n => { if (r.near(id, n.x, n.y)) return; const over = m.obj.some(o => /count|healer|desk/.test(o.id) && [[0, 1], [0, -1], [1, 0], [-1, 0]].some(([a, b]) => { const d = M.OBJ[o.id]; return n.x + a >= o.x && n.x + a < o.x + d.w && n.y + b >= o.y && n.y + b < o.y + d.h && r.near(id, n.x + a * 2, n.y + b * 2); })); if (!over) (n.far ? note : err).push(`走不到 ${nm(n.x, n.y)} 的 ${n.k}${n.id ? ' ' + n.id : ''}`); }); m.trg.forEach(t => { let ok = 0; for (let j = 0; j < t.h; j++) for (let i = 0; i < t.w; i++) if (r.all[id].has((t.x + i) + ',' + (t.y + j))) ok = 1; if (!ok) note.push(`踩不到 ${nm(t.x, t.y)} 的觸發格`); }); }
  // 61 隻都有得抓
  const got = new Set(M.STATIC || M.STARTERS); Object.values(M.AREA).concat(Object.values(M.ROOM)).forEach(a => { for (const k in a.enc || {}) a.enc[k].forEach(q => got.add(q[0])); }); for (let i = 0; i < 4; i++) [...got].forEach(n => { const t = M.DEX[n] && M.DEX[n].to; if (t) got.add(t[0]); }); const miss = M.DEX_IDS.filter(n => !got.has(n)); if (miss.length) (M.AREA.tower ? err : note).push('抓不到：' + miss.map(n => n + M.DEX[n].n).join('、'));
  // 夢話的暗號（tape.js）：字不能重複，招式、道具的順序不能改，新的要加在最後面；每一種隊伍轉過去再轉回來要一樣
  { const T = M.TAPE, h = l => { let x = 7; for (const c of l.join()) x = (x * 31 + c.charCodeAt(0)) >>> 0; return x.toString(36); }; if (T.AB.length !== 64 || new Set(T.AB).size !== 64) bad('夢話的字要剛好 64 個，不能重複'); if (h(M.MOVE_IDS.slice(0, T.MV[0])) !== T.MV[1]) bad('招式的順序變了，以前的夢話會聽錯。新的招式要加在 data.js 的最後面（算出來是 ' + h(M.MOVE_IDS.slice(0, T.MV[0])) + '）');
    Object.keys(M.ITEMS).filter(x => M.ITEMS[x].h && !T.IT.includes(x)).forEach(x => bad(`攜帶道具 ${x} 沒有放進 tape.js 的 IT（加在最後面）`)); T.IT.forEach(x => { if (!M.ITEMS[x]) bad(`tape.js 的 IT：沒有道具 ${x}`); }); if (M.MOVE_IDS.length > 255 || T.IT.length > 127 || Math.max(...M.DEX_IDS) > 127) bad('夢話的格子放不下了');
    for (let i = 0; i < 400; i++){ const l = Array.from({length: 1 + i % 6}, () => M.make(M.pick(M.DEX_IDS), 1 + M.ri(99), {it: Math.random() < .6 ? M.pick(T.IT) : '', sh: Math.random() < .2 ? 1 : 0})), k = M.pick(T.DL), c = M.tapeEnc(l, k), r = M.tapeDec(c), f = m => [m.no, m.na, m.ab, m.sh ? 1 : 0, m.it || '', m.mv.map(q => q.id || q).join()].join('/'); if (!r.l || r.k !== k || r.l.map(f).join() !== l.map(f).join()){ bad(`夢話轉回來不一樣：${c}`); break; } }
    const l6 = Array.from({length: 6}, () => M.make(M.pick(M.DEX_IDS), 40)), c6 = M.tapeEnc(l6, 'egg'), is = (t, x, n) => { const r = M.tapeDec(x); if ((r.l ? 'ok' : r.e) !== t) bad(`夢話：${n} 應該是 ${t}，變成 ${r.l ? 'ok' : r.e}`); }; if (c6.length > 72) bad(`夢話太長了，聊天一則放不下：${c6.length}`);
    is('ok', '夢話：' + c6, '照著貼'); is('ok', `給你我的隊伍喔哈哈 ${c6} 快來比`, '前後有別的字'); is('ok', `夢話：${c6.slice(0, 20)}\n${c6.slice(20, 41)}  ${c6.slice(41)}`, '中間斷行'); is('ok', `哈喔${c6}喔哈`, '黏著別的字'); is('none', '', '空的'); is('none', 'https://example.com/abc', '貼錯東西'); is('short', c6.slice(0, 40), '少一段'); is('bad', c6.slice(0, 20) + (c6[20] === T.AB[9] ? T.AB[10] : T.AB[9]) + c6.slice(21), '錯一個字');
    { const a = [...c6].map(x => T.AB.indexOf(x)).slice(0, -2); a[0] = 2; let h = 5; for (const v of a) h = (h * 33 + v + 1) % 4096; is('new', a.concat(h >> 6, h & 63).map(i => T.AB[i]).join(''), '新版的'); } }
  warn.forEach(bad); console.log(`推毛線球最少：${ROLLS.join('、')}`); console.log(`區 ${Object.keys(M.AREA).length}、房間 ${Object.keys(M.ROOM).length}、訓練家 ${Object.keys(M.TR).length}`); note.forEach(s => console.log('・' + s)); err.forEach(s => console.log('✗ ' + s)); console.log(err.length ? `有 ${err.length} 個問題` : '都沒問題'); process.exitCode = err.length ? 1 : 0;
}
