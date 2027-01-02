/* 夢獸：雙打。一邊兩隻的對戰引擎，接在 js/mon/battle.js 上面：規則都用同一套，這裡只管「哪一格」「打誰」「什麼時候補人」。
   每一邊的 bs＝場上兩格，f＝現在看的那一格；S.b、S.future、S.wish 都會照 f 拿，所以單打的程式幾乎不用改。
   用法跟單打一樣，差在：o.me／o.foe 可以寫 split（前幾隻是第一個人的，剩下是第二個人的）、names:[第一個人, 第二個人]。
   我這邊有 split＝有搭檔：第二格是搭檔，牠自己會出招；牠的夢獸不拿經驗。
   b.go([第一隻要做的, 第二隻要做的])，出招多寫 t＝打對面第幾格（0、1）；順序照 b.cmd() 給的那幾隻。
   倒下的那格：對手先打完、算完經驗，這回合結束才補人（跟寶可夢一樣）。雙打不問要不要換人、不能逃、不能丟球。 */
(function(M){
'use strict';
// 範圍招：1＝對面兩隻、2＝除了自己以外的全部（會打到旁邊的夥伴）
const SP = {swift: 1, growl: 1, leer: 1, bubble: 1, string: 1, leaf: 1, iwind: 1, blizz: 1, voice: 1, rslide: 1, dazz: 1, snarl: 1, twist: 1, acid: 1, surf: 2, quake: 2};
M.spread = id => SP[id] || 0;
// 只對自己或自己這邊用的招式，不用選對象
const TO_FOE = ['yawn', 'roar', 'encore', 'leech', 'taunt', 'nightmare'];
M.toSelf = mv => mv.k === 'x' && !mv.st.length && !mv.ch.some(c => c[0] === 'foe') && !(mv.sp || '').split(' ').some(x => TO_FOE.includes(x));

class Duo extends M.Battle {
  constructor(o){ super(o); this.dbl = true; this.wild = false; this.split = (o.me || {}).split || 0; }
  side(i, s){
    const o = super.side(i, s), bs = [null, null], fu = [null, null], wi = [null, null]; o.bs = bs; o.split = s.split || 0; o.names = s.names || [o.name, o.name]; o.ai2 = s.ai2 == null ? 2 : s.ai2;
    return Object.defineProperties(o, {b: {get: () => bs[o.f], set: v => { bs[o.f] = v; }}, future: {get: () => fu[o.f], set: v => { fu[o.f] = v; }}, wish: {get: () => wi[o.f], set: v => { wi[o.f] = v; }}});
  }
  e(t, x){ if (t === 'anim'){ if (this.mute) return; x = Object.assign({q: this.spr ? 2 : this.S[1 - x.side].f}, x); } super.e(t, x); }
  foc(side, p){ this.S[side].f = p; }
  on(side){ const l = []; for (const S of side == null ? this.S : [this.S[side]]) for (const b of S.bs) if (b && !b.gone && b.m.hp > 0) l.push(b); return l; }
  isOn(b){ return this.S[b.side].bs[b.p] === b && !b.gone; }
  free(side, p){ const S = this.S[side], q = p == null ? S.f : p, up = S.bs.map(b => b && !b.gone ? b.i : -1); return S.mons.map((_, i) => i).filter(i => !up.includes(i) && M.alive(S.mons[i]) && (!S.split || (i < S.split) === (q === 0))); }
  isAI(b){ return b.side === 1 || !!this.S[0].split && b.p === 1; }
  cmd(){ return this.on(0).filter(b => !this.isAI(b)); }
  mate(b){ return this.on(b.side).find(x => x !== b) || null; }
  lastUp(b){ return this.on().every(x => x === b || x.mvd); }
  who2(o){ return `對${M.nameOf(o.m)}`; }
  N(b){ return b.side ? '對手的' + M.nameOf(b.m) : this.S[0].split && b.p ? `${this.S[0].names[1]}的${M.nameOf(b.m)}` : M.nameOf(b.m); }
  outMsg(b, how){ const S = this.S[b.side], n = M.nameOf(b.m); if (b.side) return S.split || !b.p || how !== 'start' ? `${S.names[S.split ? b.p : 0]}派出了${n}！` : `還有${n}！`; if (S.split && b.p) return `${S.names[1]}派出了${n}！`; return how === 'start' && b.p ? `還有你，${n}！` : super.outMsg(b, how); }
  sendOut(side, i, how){ super.sendOut(side, i, how); for (const f of this.on(1)) for (const a of this.on(0)) f.seen.add(a.i); }

  /* ================= 主流程 ================= */
  *main(){
    const o = this.o, F = this.S[1], P = this.S[0]; this.e('begin', {wild: false}); this.msg(`${F.split ? `${F.names[0]}和${F.names[1]}` : F.name}要跟${P.split ? '你們' : '你'}對戰！`); if (o.help) this.msg('大家記得上次的事，這次比較有默契了！');
    for (const s of [1, 0]) for (const p of [0, 1]){ const l = this.free(s, p); if (l.length){ this.foc(s, p); this.sendOut(s, l[0], 'start'); } }
    if (o.wx && o.wx !== this.wx){ this.wx = o.wx; this.wxN = -1; this.e('wx', {w: o.wx}); }
    this.enter(this.on()); const A = P.bs[0];
    if (o.fed && A && A.m.hp > 0){ const q = o.fed, w = `${o.fedWho}${q.verb || '吃了'}${q.name}，`; if (q.stat === 'hp'){ A.v.guard = q.hp || 10; this.msg(`${w}${M.nameOf(A.m)}多了 ${A.v.guard} 點體力可以擋！`); } else { this.msg(`${w}今天很有精神！`); this.boost(A, q.stat, q.n); } }
    this.tally(); if (!this.over) yield* this.refill();
    while (!this.over){ const l = this.cmd(), x = l.length ? yield 'act' : []; yield* this.turn([].concat(x || []), l); }
    this.finish();
  }
  // 剛上場的：快的先發動特性、踩積木
  enter(l){ for (const b of l.slice().sort((x, y) => this.st(y, 'spe') - this.st(x, 'spe'))) if (b.m.hp > 0){ this.foc(b.side, b.p); this.entry(b); } }
  onIn(b){ if (b.ab !== 'scare') return super.onIn(b); const l = this.on(1 - b.side); if (l.length) this.abil(b); for (const o of l) this.boost(o, 'atk', -1, b); }

  *turn(acts, mine){
    this.turnN++; for (const b of this.on()) this.fresh(b); const q = [], plan = [];
    // 對手、搭檔跟你同時決定，不會先看到你這回合換了誰（要用的藥先拿在手上，兩個人才不會拿到同一瓶）
    for (const b of this.on()) if (this.isAI(b)){ const lk = this.locked(b), a = lk ? {a: 'move', id: lk} : this.ai(b), I = this.S[b.side].items; if (a.a === 'item') I.splice(I.indexOf(a.id), 1); else { if (a.t != null) b.tg = a.t; b.pl = a.id; } plan.push([b, a]); }
    // 我的：換人、用道具先做，出招等一下照速度排
    for (let j = 0; j < mine.length; j++){ const b = mine[j], x = acts[j] || {a: 'move', i: 0}; if (b.m.hp <= 0) continue; this.foc(0, b.p);
      if (x.a === 'item') this.useItem(x); else if (x.a === 'sw'){ if (this.free(0, b.p).includes(x.i) && !this.trapped(b)) yield* this.swap(0, x.i, ''); }
      else { const lk = this.locked(b), id = lk || (this.anyMove(b) ? (b.v.encore ? b.v.encore.id : (b.m.mv[x.i] || {}).id) : 'struggle') || 'struggle'; if (!lk) b.tg = x.t === 1 ? 1 : 0; q.push({b, id}); }
      if (this.over) return; }
    for (const [b, a] of plan){ if (a.a === 'item') this.S[b.side].items.push(a.id); if (!this.isOn(b)) continue; this.foc(b.side, b.p); if (a.a === 'item') this.foeItem(a.id); else q.push({b, id: a.id}); }
    for (const x of q){ const mv = M.MOVES[x.id] || {pri: 0, k: ''}; x.b.pl = x.id; x.p = mv.pri + (x.b.ab === 'prank' && mv.k === 'x' ? 1 : 0); x.s = this.st(x.b, 'spe') + M.R() * .5; if (this.item(x.b) === 'claw' && this.chance(20)){ x.s += 1e6; x.claw = 1; } }
    q.sort((x, y) => y.p - x.p || y.s - x.s); if (q.length > 1 && q[0].claw && q[0].p === q[1].p) this.msg(`${this.N(q[0].b)}的快手手套讓牠搶先出手！`);
    for (const x of q){ const b = x.b; if (b.m.hp <= 0 || !this.isOn(b) || !this.on(1 - b.side).length && !M.toSelf(M.MOVES[x.id] || {k: ''})) continue; yield* this.act(b, x.id); b.mvd = 1; const nb = this.S[b.side].bs[b.p]; if (nb) nb.mvd = 1; this.tally(); if (this.over) return; }
    yield* this.endTurn();
  }
  // 打誰：選好的那隻不在了就打另一隻；大鬧一場隨便打；還你一拳打回去
  aim(b, mv){ const l = this.on(1 - b.side); if (!l.length) return b.tg || 0; if (mv && mv.sp === 'counter' && b.v.tby && l.includes(b.v.tby)) return b.v.tby.p; if (b.v.rampage || mv && (mv.sp || '').includes('rampage')) return M.pick(l).p; return (l.find(o => o.p === b.tg) || l[0]).p; }
  *act(b, id){ this.foc(b.side, b.p); this.foc(1 - b.side, this.aim(b, M.MOVES[id])); yield* super.act(b, id); }
  /* 範圍招：動畫放一次，一隻一隻算；兩隻以上都打到的時候威力 0.75 倍 */
  *doMove(b, o, mv){
    const k = SP[mv.id]; if (!k){ yield* super.doMove(b, o, mv); return; }
    const l = this.on(1 - b.side), m = k === 2 ? this.mate(b) : null; if (m) l.push(m); if (l.length < 2){ yield* super.doMove(b, l[0] || o, mv); return; }
    const two = l.filter(x => x.side !== b.side).length > 1; this.spr = two; this.e('anim', {side: b.side, p: b.p, id: mv.id}); this.spr = mv.k !== 'x'; this.hold = []; this.mute = 1;
    for (const t of l){ if (b.m.hp <= 0) break; if (t.m.hp <= 0) continue; if (t.side !== b.side) this.foc(t.side, t.p); yield* super.doMove(b, t, mv); }
    const ok = this.hold.some(Boolean); this.hold = null; this.mute = 0; this.spr = false; this.after(b, mv, ok);
  }
  /* 倒下的：給經驗、看分出勝負了沒。補人等回合結束 */
  tally(){
    for (const S of [this.S[1], this.S[0]]) for (const b of S.bs) if (b && !b.gone && b.m.hp <= 0){ b.gone = 1; if (S.i) this.giveXp(b); }
    const [P, F] = this.S, me = P.mons.some(M.alive), fo = F.mons.some(M.alive), last = S => Math.max(...S.bs.map(b => b && b.fo || 0)); if (!me || !fo){ if (me || !fo && last(F) < last(P)) this.win(); else this.lose(); }
  }
  *fallen(){ this.tally(); }
  *endTurn(){ yield* super.endTurn(); if (!this.over) yield* this.refill(); }
  *refill(){
    for (let n = 0; n < 14 && !this.over; n++){
      const nw = []; for (const s of [1, 0]) for (const p of [0, 1]){ const b = this.S[s].bs[p]; if (b && !b.gone) continue; const l = this.free(s, p); if (!l.length) continue; this.foc(s, p); let i;
        if (s || this.S[0].split && p) i = this.aiNext(false, s); else { this.slot = p; i = yield 'sw'; this.foc(s, p); } if (!l.includes(i)) i = l[0]; this.sendOut(s, i, 'next'); nw.push(this.S[s].bs[p]); }
      if (!nw.length) return; this.enter(nw); this.tally();
    }
  }

  /* ================= 對手、搭檔怎麼選：每一招、每一個對象都估一次 ================= */
  ai(b){
    const S = this.S[b.side], lv = b.side ? S.ai : S.ai2, foes = this.on(1 - b.side), mt = this.mate(b), list = b.m.mv.map((q, i) => i).filter(i => !this.usable(b, i)); if (!foes.length) return {a: 'move', id: list.length ? b.m.mv[list[0]].id : 'struggle', t: 0};
    if (!list.length) return {a: 'move', id: 'struggle', t: M.pick(foes).p}; if (lv <= 0) return {a: 'move', id: b.m.mv[M.pick(list)].id, t: M.pick(foes).p};
    if (b.side && S.items.length && b.m.hp < b.base.hp * .28 && this.chance(75)){ const id = S.items.find(x => M.ITEMS[x].hp); if (id) return {a: 'item', id}; }
    const c = []; for (const i of list){ const mv = M.MOVES[b.m.mv[i].id], k = SP[mv.id], sc = o => { this.foc(1 - b.side, o.p); return this.score(b, o, mv, lv); };
      if (k && mv.k !== 'x'){ let s = 0; for (const o of foes) s += sc(o) * (foes.length > 1 ? .75 : 1); if (k === 2 && mt) s -= this.est(b, mt, mv) * 1.2; c.push({id: mv.id, t: foes[0].p, s}); } else if (M.toSelf(mv)) c.push({id: mv.id, t: foes[0].p, s: sc(foes[0])}); else for (const o of foes) c.push({id: mv.id, t: o.p, s: sc(o) + (mv.k !== 'x' && mt && mt.pl && mt.tg === o.p ? .04 : 0)}); }
    const best = Math.max(...c.map(x => x.s)), pk = x => ({a: 'move', id: x.id, t: x.t});
    if (lv === 1){ const ok = c.filter(x => x.s > 0); if (!ok.length) return pk(M.pick(c)); let sum = 0; for (const x of ok) sum += x.s + .15; let r = M.R() * sum; for (const x of ok){ r -= x.s + .15; if (r <= 0) return pk(x); } return pk(ok[0]); }
    return pk(M.pick(c.filter(x => x.s >= best - (lv === 2 ? .12 : .04))));
  }
}
M.Duo = Duo;
})(globalThis.MON = globalThis.MON || {});
