/* 夢獸：對戰引擎。純邏輯，把發生的事一件一件放進 ev，畫面照順序播（js/mon/fight.js）。node 也能跑（tools/mon/sim.cjs）。
   用法：const b = new MON.Battle({…}); let r = b.go(); // r = {ev:[…], need:'act'|'sw'|'ask'|'end'}
        r = b.go({a:'move', i:0}) / {a:'sw', i} / {a:'item', id, i, mi} / {a:'ball', id} / {a:'run'}
        need 'sw'（要換一隻上場：倒下或繞一圈回來）→ b.go(第幾隻)；need 'ask'（對手要換下一隻，問你要不要換）→ b.go(第幾隻或 -1)
   傷害、命中、要害、捕捉的算法照第六代以後。 */
(function(M){
'use strict';
const SG = n => n >= 0 ? (2 + n) / 2 : 2 / (2 - n);
const SGA = n => n >= 0 ? (3 + n) / 3 : 3 / (3 - n);
const UPN = ['', '提高了', '大幅提高了', '提高很多'], DNN = ['', '降低了', '大幅降低了', '降低很多'];

class Battle {
  /* o: {me:{mons, bag, name}, foe:{mons, name, ai, items:[id], last:'剩最後一隻時說的話'}, wild, place:'grass|cave|water|city|snow|gym…', night, wx 地圖本來的天氣, shift 要不要問換人, fed:{stat,n,name}, noRun, noCatch, demo} */
  constructor(o){
    this.o = o; this.wild = !!o.wild; this.ev = []; this.turnN = 0; this.runN = 0; this.over = ''; this.wx = ''; this.wxN = 0;
    this.S = [this.side(0, o.me), this.side(1, o.foe)]; this.up = new Set(); this.payday = 0; this.caught = null; this.used = new Set();
    this.g = this.main();
  }
  side(i, s){ return {i, mons: s.mons, name: s.name || '', ai: s.ai || 0, items: (s.items || []).slice(), last: s.last || '', f: 0, b: null, reflect: 0, lscreen: 0, tail: 0, spikes: 0, wish: null, future: null, said: 0}; }
  go(x){ const r = this.g.next(x); const ev = this.ev; this.ev = []; return {ev, need: r.done ? 'end' : r.value, res: this.over}; }
  R(){ return M.R(); }
  chance(p){ return M.R() * 100 < p; }
  pal(b){ return b.side === 0 && !this.o.nofr ? b.m.fr >= 220 ? 2 : b.m.fr >= 160 ? 1 : 0 : 0; }   // 感情有多好：很好的會硬撐、會自己好起來
  e(t, x){ this.ev.push(Object.assign({t}, x)); }
  msg(s, k){ this.ev.push({t: 'msg', s, k}); }
  to(b){ const n = this.N(b); return (n.startsWith('對手') ? '對於' : '對') + n; }   // 對手的…前面用「對於」，才不會變成「對對手的」
  N(b){ return b.side ? (this.wild ? '野生的' : '對手的') + M.nameOf(b.m) : M.nameOf(b.m); }

  /* ---------- 上場 ---------- */
  mk(side, i){
    const m = this.S[side].mons[i], s = M.DEX[m.no];
    return {m, i, side, p: this.S[side].f, t: s.t.slice(), ab: M.abOf(m), base: M.stats(m), sg: {atk: 0, def: 0, spa: 0, spd: 0, spe: 0, acc: 0, eva: 0}, v: {}, n: 0, seen: new Set()};
  }
  other(b){ return this.S[1 - b.side].b; }
  /* 雙打會換掉的（js/mon/duo.js）：場上還站著的、現在看哪一格、可以派誰、這回合要我選的、訊息前面要不要先說是誰 */
  on(side){ return (side == null ? this.S : [this.S[side]]).map(S => S.b).filter(b => b && b.m.hp > 0); }
  isOn(b){ return this.S[b.side].b === b; }
  foc(){}
  free(side){ const S = this.S[side]; return S.mons.map((_, i) => i).filter(i => (!S.b || i !== S.b.i) && M.alive(S.mons[i])); }
  cmd(){ return [this.S[0].b]; }
  isAI(b){ return b.side === 1; }
  lastUp(b, o){ return !!(o && o.mvd); }
  who2(){ return ''; }
  outMsg(b, how){ return b.side ? (this.wild ? '' : `${this.S[1].name}派出了${M.nameOf(b.m)}！`) : how === 'start' || how === 'next' ? `就決定是你了，${M.pinT(b.m)}${M.nameOf(b.m)}！` : `上吧，${M.pinT(b.m)}${M.nameOf(b.m)}！`; }
  sendOut(side, i, how){
    const S = this.S[side], b = S.b = this.mk(side, i); b.n = 0; b.late = how === 'next';   // late：有人倒下才補上來的，這回合剩下的沙塵暴那些不算牠
    if (side === 0) this.used.add(i);
    this.S[1].b && this.S[0].b && this.S[1].b.seen.add(this.S[0].b.i);
    this.e('out', {side, p: b.p, i, how: how || '', hp: b.m.hp, max: b.base.hp});
    const t = this.outMsg(b, how || ''); if (t) this.msg(t, 'quick');
  }
  entry(b){                                           // 積木、上場的特性
    const S = this.S[b.side];
    if (S.spikes && this.grounded(b) && this.item(b) !== 'boots'){ this.msg(`${this.N(b)}踩到地上的積木了！`); this.hurt(b, Math.max(1, Math.floor(b.base.hp / [0, 8, 6, 4][S.spikes])), 'haz'); if (b.m.hp <= 0){ this.faint(b); return; } }
    this.onIn(b);
  }
  onIn(b){
    const o = this.other(b), a = b.ab;
    if (this.item(b) === 'balloon') this.msg(`${this.N(b)}綁著氣球，飄起來了！`, 'quick');
    if (a === 'scare' && o && o.m.hp > 0){ this.abil(b); this.boost(o, 'atk', -1, b); }
    else if (a === 'callsnow') { this.abil(b); this.setWx('snow'); }
    else if (a === 'callrain') { this.abil(b); this.setWx('rain'); }
    else if (a === 'callsun') { this.abil(b); this.setWx('sun'); }
    else if (a === 'callsand') { this.abil(b); this.setWx('sand'); }
    else if (a === 'press') { this.abil(b); this.msg(`${this.N(b)}散發出壓迫感！`); }
  }
  abil(b){ this.e('abil', {side: b.side, p: b.p, ab: b.ab, n: M.nameOf(b.m)}); }
  grounded(b){ return !(b.t.includes('fl') || b.ab === 'float' || this.item(b) === 'balloon'); }
  setWx(w, n){ if (this.wx === w){ return false; } this.wx = w; this.wxN = n || 5; this.e('wx', {w}); this.msg(M.WX[w].on); return true; }
  item(b){ return b.m.it && M.ITEMS[b.m.it] ? M.ITEMS[b.m.it].h || '' : ''; }

  /* ---------- 能力值 ---------- */
  st(b, k, o = {}){
    let v = b.base[k], n = b.sg[k];
    if (o.crit && (k === 'atk' || k === 'spa')) n = Math.max(0, n);
    if (o.crit && (k === 'def' || k === 'spd')) n = Math.min(0, n);
    if (o.plain) n = 0;
    v = v * SG(n);
    const a = b.ab, w = this.wx, it = this.item(b);
    if (k === 'atk'){ if (a === 'guts' && b.m.st) v *= 1.5; }
    if (k === 'def'){ if (w === 'snow' && b.t.includes('ic')) v *= 1.5; }
    if (k === 'spd'){ if (w === 'sand' && b.t.includes('ro')) v *= 1.5; if (it === 'vest') v *= 1.5; }
    if ((k === 'def' || k === 'spd') && it === 'evio' && M.DEX[b.no || b.m.no].to) v *= 1.5;
    if (k === 'atk' && it === 'cband' || k === 'spa' && it === 'cspec' || k === 'spe' && it === 'cscarf') v *= 1.5;
    if (k === 'spe'){
      if (a === 'swim' && w === 'rain' || a === 'sunrun' && w === 'sun' || a === 'sandrun' && w === 'sand' || a === 'slush' && w === 'snow') v *= 2;
      if (b.m.st === 'par') v *= .5;
      if (this.S[b.side].tail) v *= 2;
    }
    return Math.max(1, Math.floor(v));
  }
  // 能力升降
  boost(b, k, n, by, quiet){
    if (k === 'all'){ for (const x of ['atk', 'def', 'spa', 'spd', 'spe']) this.boost(b, x, n, by, quiet); return true; }
    if (b.m.hp <= 0) return false;
    const foe = by && by !== b;
    if (n < 0 && foe){
      if (b.v.sub && !this.snd){ if (!quiet) this.msg(`枕頭替身擋住了！`); return false; }
      if (b.ab === 'shiny'){ this.abil(b); this.msg(`${this.N(b)}的能力不會降低！`); return false; }
      if (k === 'acc' && b.ab === 'goodeye'){ this.abil(b); this.msg(`${this.N(b)}的命中率不會降低！`); return false; }
    }
    const old = b.sg[k], nw = M.clamp(old + n, -6, 6);
    if (nw === old){ if (!quiet) this.msg(`${this.N(b)}的${M.STAT_N[k]}已經不能再${n > 0 ? '提高' : '降低'}了！`); return false; }
    b.sg[k] = nw; const d = Math.min(3, Math.abs(nw - old));
    this.e('stat', {side: b.side, p: b.p, k, n: nw - old}); this.msg(`${this.N(b)}的${M.STAT_N[k]}${n > 0 ? UPN[d] : DNN[d]}！`, 'quick');
    return true;
  }
  /* ---------- 體力 ---------- */
  setHp(b, hp, why){ hp = M.clamp(Math.round(hp), 0, b.base.hp); const old = b.m.hp; b.m.hp = hp; this.e('hp', {side: b.side, p: b.p, hp, old, max: b.base.hp, why: why || ''}); return hp - old; }
  hurt(b, n, why){ if (b.m.hp <= 0) return 0; return -this.setHp(b, b.m.hp - Math.max(1, Math.floor(n)), why); }
  heal(b, n, why){ if (b.m.hp <= 0 || b.m.hp >= b.base.hp) return 0; return this.setHp(b, b.m.hp + Math.max(1, Math.floor(n)), why || 'heal'); }
  checkBerry(b){
    if (b.m.hp <= 0) return; const h = this.item(b);
    if (h === 'nut' && b.m.hp <= b.base.hp / 2){ b.m.it = ''; this.e('eat', {side: b.side, p: b.p, id: 'nut'}); this.msg(`${this.N(b)}吃了開心果！`); this.heal(b, b.base.hp / 4); }
    if (h === 'lum' && (b.m.st || b.v.cnf)){ b.m.it = ''; this.e('eat', {side: b.side, p: b.p, id: 'lemon'}); b.v.cnf = 0; this.cure(b, `${this.N(b)}吃了檸檬，酸到什麼都好了！`); }
  }
  /* ---------- 異常狀態 ---------- */
  cure(b, s){ b.m.st = ''; b.m.sl = 0; b.v.tox = 0; b.v.nmare = 0; this.e('st', {side: b.side, p: b.p, st: ''}); if (s) this.msg(s); }
  canSt(b, st, by){
    if (b.m.hp <= 0) return false;
    if (st === 'cnf') return !b.v.cnf && b.ab !== 'mypace';
    if (b.m.st) return false;
    const t = b.t, a = b.ab;
    if (st === 'brn') return !t.includes('fi') && a !== 'wet';
    if (st === 'par') return !t.includes('el') && a !== 'limber';
    if (st === 'psn' || st === 'tox') return !(t.includes('po') || t.includes('st')) && a !== 'iron';
    if (st === 'frz') return !t.includes('ic') && this.wx !== 'sun';
    if (st === 'slp') return a !== 'nosleep';
    return true;
  }
  give(b, st, by, loud){
    if (b.v.sub && by && by !== b && !(loud === 'snd')){ if (loud) this.msg('枕頭替身擋住了！'); return false; }
    if (!this.canSt(b, st, by)){ if (loud) this.msg(b.m.st && st !== 'cnf' ? `${this.N(b)}已經有異常狀態了！` : st === 'slp' && b.ab === 'nosleep' ? `${this.N(b)}根本睡不著！` : `${this.to(b)}沒有用！`); return false; }
    const N = this.N(b);
    if (st === 'cnf'){ b.v.cnf = 2 + M.ri(4); this.e('cnf', {side: b.side, p: b.p}); this.msg(`${N}混亂了！`); }
    else {
      b.m.st = st; b.m.sl = st === 'slp' ? 1 + M.ri(3) : 0; if (st === 'tox') b.v.tox = 0;
      this.e('st', {side: b.side, p: b.p, st});
      this.msg({brn: `${N}燙傷了！`, psn: `${N}中毒了！`, tox: `${N}中了劇毒！`, par: `${N}麻痺了，有時候會動不了！`, slp: `${N}睡著了！`, frz: `${N}結冰了！`}[st]);
      if (b.ab === 'mirror' && by && by !== b && ['brn', 'psn', 'tox', 'par'].includes(st) && this.canSt(by, st)){ this.abil(b); by.m.st = st; this.e('st', {side: by.side, p: by.p, st}); this.msg(`${this.N(by)}也變得一樣了！`); }
    }
    this.checkBerry(b); return true;
  }

  /* ---------- 招式的威力、傷害 ---------- */
  power(b, d, mv){
    const m = b.m; let p = mv.pw;
    switch (mv.vp){
      case 'lowhp': { const r = m.hp / b.base.hp * 48; p = r < 2 ? 200 : r < 5 ? 150 : r < 10 ? 100 : r < 17 ? 80 : r < 33 ? 40 : 20; break; }
      case 'friend': p = Math.max(1, Math.floor(m.fr / 2.5)); break;
      case 'status': if (m.st) p *= 2; break;
      case 'foest': if (d.m.st) p *= 2; break;
      case 'foepsn': if (d.m.st === 'psn' || d.m.st === 'tox') p *= 2; break;
      case 'slow': p = Math.min(150, Math.floor(25 * this.st(d, 'spe') / this.st(b, 'spe')) + 1); break;
      case 'ramp': p = Math.min(160, p * Math.pow(2, Math.min(4, b.v.ramp && b.v.ramp.id === mv.id ? b.v.ramp.n : 0))); break;
    }
    if (mv.sp === 'knock' && d.m.it) p *= 1.5;
    return p;
  }
  typeOf(mv, d){                                     // 相剋（含特性擋掉）
    if (!mv.t) return 1;
    let k = M.eff(mv.t, d.t);
    if (mv.t === 'gd' && (d.ab === 'float' || this.item(d) === 'balloon')) return 0;
    return k;
  }
  // 算一次傷害。o.max 估計用（不擲骰子）
  calc(b, d, mv, o = {}){
    const m = b.m, L = m.lv;
    if (mv.fix){ const k = this.typeOf(mv, d); if (!k) return {n: 0, k: 0}; return {n: mv.fix === 'level' ? L : Math.max(1, Math.floor(d.m.hp / 2)), k: 1}; }
    const phys = mv.k === 'p', k = this.typeOf(mv, d); if (!k) return {n: 0, k: 0};
    const crit = o.max ? false : this.isCrit(b, d, mv);
    let pw = this.power(b, d, mv);
    const an = b.ab, dn = d.ab, it = this.item(b), low = m.hp <= b.base.hp / 3;
    if (an === 'tricky' && pw <= 60) pw *= 1.5;
    if (an === 'fist' && mv.fl.pun) pw *= 1.2;
    if (an === 'jaw' && mv.fl.bit) pw *= 1.5;
    if (b.v.chg2 && mv.t === 'el') pw *= 2;
    if (mv.charge === 'sun' && this.wx && this.wx !== 'sun') pw *= .5;   // 沒有太陽的天氣曬不太到
    if (d.v.semi === 'dig' && mv.id === 'quake' || d.v.semi === 'fly' && (mv.id === 'gust' || mv.id === 'twist')) pw *= 2;
    let A = mv.sp === 'foulplay' ? this.st(d, 'atk', {crit, plain: dn === 'dull'}) : this.st(b, phys ? 'atk' : 'spa', {crit, plain: dn === 'dull'}), D = this.st(d, phys ? 'def' : 'spd', {crit, plain: an === 'dull'});
    if (low && (an === 'grow' && mv.t === 'gr' || an === 'blaze' && mv.t === 'fi' || an === 'torrent' && mv.t === 'wa' || an === 'swarm' && mv.t === 'bu')) A *= 1.5;
    if (b.v.hot && mv.t === 'fi') A *= 1.5;
    if (it === 'muscle' && phys || it === 'wise' && !phys) pw *= 1.1;
    if (it === 'type' && M.ITEMS[m.it].ty === mv.t) pw *= 1.2;
    let n = Math.floor(Math.floor((Math.floor(2 * L / 5) + 2) * pw * A / D) / 50) + 2;
    if (this.wx === 'sun') n *= mv.t === 'fi' ? 1.5 : mv.t === 'wa' ? .5 : 1;
    if (this.wx === 'rain') n *= mv.t === 'wa' ? 1.5 : mv.t === 'fi' ? .5 : 1;
    if (crit) n *= 1.5;
    n *= o.max ? .925 : (85 + M.ri(16)) / 100;
    if (this.o.help) n *= b.side ? 1 - .06 * this.o.help : 1 + .07 * this.o.help;   // 輸過幾次的對手：大家比較有默契，打得比較痛、比較耐打
    if (mv.t && b.t.includes(mv.t)) n *= an === 'expert' ? 2 : 1.5;
    n *= k;
    if (phys && m.st === 'brn' && an !== 'guts' && mv.id !== 'facade') n *= .5;
    const DS = this.S[d.side];
    if (!crit && mv.sp !== 'brick' && (phys && DS.reflect || !phys && DS.lscreen)) n *= this.dbl ? 2 / 3 : .5;
    if (this.spr) n *= .75;
    if (dn === 'fluffy' && (mv.t === 'fi' || mv.t === 'ic')) n *= .5;
    if (dn === 'softscale' && d.m.hp >= d.base.hp) n *= .5;
    if (dn === 'thick' && k > 1) n *= .75;
    if (it === 'belt' && k > 1) n *= 1.2;
    if (it === 'orb') n *= 1.3;
    return {n: Math.max(1, Math.floor(n)), k, crit};
  }
  isCrit(b, d, mv){ let n = (mv.crit || 0) + (b.v.focus ? 2 : 0) + (b.ab === 'luck2' ? 1 : 0) + (this.item(b) === 'scope' ? 1 : 0); return n >= 3 || M.R() < [1 / 24, 1 / 8, 1 / 2][n]; }

  /* ---------- 命中 ---------- */
  hits(b, d, mv){
    if (mv.ac === 0) return true;
    if (mv.sp && mv.sp.includes('rainacc') && this.wx === 'rain' || mv.sp && mv.sp.includes('snowacc') && this.wx === 'snow') return true;
    if (mv.id === 'toxic' && b.t.includes('po')) return true;
    let a = mv.ac; if (mv.sp && mv.sp.includes('rainacc') && this.wx === 'sun') a = 50;
    const n = M.clamp((d.ab === 'dull' ? 0 : b.sg.acc) - (b.ab === 'dull' ? 0 : d.sg.eva), -6, 6);
    a *= SGA(n); if (b.ab === 'eyes') a *= 1.3; if (this.item(d) === 'leaf') a *= .9;
    return M.R() * 100 < a;
  }

  /* ---------- 可不可以用 ---------- */
  usable(b, i){
    const q = b.m.mv[i]; if (!q || q.pp <= 0) return '這一招的 PP 用完了！';
    const mv = M.MOVES[q.id];
    if (b.v.taunt && mv.k === 'x') return `${M.nameOf(b.m)}被挑釁了，用不出「${mv.n}」！`;
    if (b.v.encore && b.v.encore.id !== q.id) return `${M.nameOf(b.m)}只能一直用「${M.MOVES[b.v.encore.id].n}」！`;
    const c = this.only(b); if (c && c !== q.id) return `${M.nameOf(b.m)}帶著${M.ITEMS[b.m.it].n}，只能一直用「${M.MOVES[c].n}」！`;
    if (this.item(b) === 'vest' && mv.k === 'x') return '穿著厚背心，只能用會打人的招式！';
    return '';
  }
  only(b){ const c = b.v.cho; return c && /^c(band|spec|scarf)$/.test(this.item(b)) && b.m.mv.some(q => q.id === c && q.pp > 0) ? c : ''; }   // 加班三件組：第一招用了以後就只能用那一招，換下來才會忘記
  locked(b){ return b.v.charge ? b.v.charge.id : b.v.rech ? 'rech' : b.v.rampage ? b.v.rampage.id : ''; }   // 這回合不能自己選
  anyMove(b){ return b.m.mv.some((_, i) => !this.usable(b, i)); }
  binder(b){ const by = b.v.bind && b.v.bind.by; return by && this.isOn(by) ? by : null; }   // 困住牠的那隻還在不在
  trapped(b){ const o = this.binder(b); return !!(b.v.bind && o && o.m.hp > 0) && !b.t.includes('gh'); }

  /* ================= 主流程 ================= */
  *main(){
    const o = this.o;
    this.e('begin', {wild: this.wild});
    const f = this.S[1].mons.findIndex(M.alive), m = this.S[0].mons.findIndex(M.alive);
    if (this.wild){ this.S[1].b = this.mk(1, f); this.e('wildin', {i: f}); this.msg(o.legend ? `${M.nameOf(this.S[1].b.m)}出現了！` : o.sneak ? `野生的${M.nameOf(this.S[1].b.m)}睡得正熟，沒有發現你！` : `野生的${M.nameOf(this.S[1].b.m)}跳出來了！`); }
    else { this.msg(`${this.S[1].name}要跟你對戰！`); if (o.help) this.msg('大家記得上次的事，這次比較有默契了！'); this.sendOut(1, f, 'start'); }
    if (!o.demo || o.demo.mon) this.sendOut(0, m, 'start');
    if (o.wx && o.wx !== this.wx){ this.wx = o.wx; this.wxN = -1; this.e('wx', {w: o.wx}); }
    this.S[1].b.seen.add(m);
    const A = this.S[0].b, B = this.S[1].b;
    if (A){ for (const b of [A, B].sort((x, y) => this.st(y, 'spe') - this.st(x, 'spe'))) this.entry(b);
      if (o.fed){ const F = o.fed, w = `${o.fedWho}${F.verb || '吃了'}${F.name}，`; if (F.stat === 'hp'){ A.v.guard = F.hp || 10; this.msg(`${w}${M.nameOf(A.m)}多了 ${A.v.guard} 點體力可以擋！`); } else { this.msg(`${w}今天很有精神！`); this.boost(A, F.stat, F.n); } } }
    while (!this.over){
      const act = yield 'act';
      yield* this.turn(act || {a: 'run'});
    }
    this.finish();
  }
  finish(){
    for (const b of this.on()) if (b.ab === 'curein') b.m.st = '';
    for (const i of this.used){ const m = this.S[0].mons[i]; if (m && this.over === 'win') M.addFr(m, m.lv > 0 ? 1 : 0); }
    this.e('end', {r: this.over});
  }
  fresh(b){ b.late = false; b.v.prot = 0; b.v.fln = 0; b.v.took = 0; b.n++; b.mvd = 0; b.pl = ''; }
  *turn(act){
    const A = this.S[0].b, B = this.S[1].b; this.turnN++;
    for (const b of [A, B]) this.fresh(b);
    // 對手跟你同時決定：牠不會先看到你這回合換了誰、吃了什麼（所以換一隻不怕的上去擋才有用）
    const plan = this.locked(B) ? {a: 'move', id: this.locked(B)} : this.o.demo ? {a: 'move', id: B.m.mv[0].id} : this.ai(B);
    // 我方這回合要做的事
    let mine = null;
    if (act.a === 'run'){ this.S[0].acted = 1; if (yield* this.tryRun()) return; }
    else if (act.a === 'ball'){ if (this.throwBall(act.id)) return; }
    else if (act.a === 'item') this.useItem(act);
    else if (act.a === 'sw') { yield* this.swap(0, act.i, ''); }
    else mine = this.locked(A) || (this.anyMove(A) ? (A.v.encore ? A.v.encore.id : (A.m.mv[act.i] || {}).id) : 'struggle') || 'struggle';
    if (this.over) return;
    // 對手
    let foe = this.S[1].b === B ? plan : null;
    if (foe && foe.a === 'sw'){ yield* this.swap(1, foe.i, 'ai'); foe = null; }
    else if (foe && foe.a === 'item'){ this.foeItem(foe.id); foe = null; }
    if (mine) this.S[0].b.pl = mine; if (foe) this.S[1].b.pl = foe.id;
    const q = [];
    if (mine) q.push({b: this.S[0].b, id: mine}); if (foe) q.push({b: this.S[1].b, id: foe.id});
    for (const x of q){ const mv = M.MOVES[x.id] || {pri: 0, k: ''}; x.p = mv.pri + (x.b.ab === 'prank' && mv.k === 'x' ? 1 : 0); x.s = this.st(x.b, 'spe') + M.R() * .5; if (this.item(x.b) === 'claw' && this.chance(20)){ x.s += 1e6; x.claw = 1; } }
    q.sort((x, y) => y.p - x.p || y.s - x.s);
    if (q.length > 1 && q[0].claw && q[0].p === q[1].p) this.msg(`${this.N(q[0].b)}的快手手套讓牠搶先出手！`);
    for (const x of q){
      if (this.over) return;
      const b = x.b; if (b.m.hp <= 0 || this.S[b.side].b !== b) continue;
      yield* this.act(b, x.id); b.mvd = this.S[b.side].b.mvd = 1;
      if (this.over) return;
      yield* this.fallen();
      if (this.over) return;
    }
    yield* this.endTurn();
  }
  /* 倒下的處理：給經驗、換下一隻。對手先倒的先處理 */
  *fallen(){
    const F = this.S[1], P = this.S[0]; let foeDown = F.b && F.b.m.hp <= 0 && !F.b.gone, meDown = P.b && P.b.m.hp <= 0 && !P.b.gone;
    if (!foeDown && !meDown) return;
    if (foeDown){ F.b.gone = 1; this.giveXp(F.b); }
    if (meDown){ P.b.gone = 1; }
    const foeLeft = F.mons.some(M.alive), meLeft = P.mons.some(M.alive);
    if (!meLeft || !foeLeft){ if (meLeft || !foeLeft && F.b.fo < P.b.fo) this.win(); else this.lose(); return; }   // 兩邊最後一隻一起倒：先倒的那邊輸
    let nf = -1;
    if (foeDown) nf = this.aiNext();
    if (meDown){ let i = yield 'sw'; if (!M.alive(P.mons[i])) i = P.mons.findIndex(M.alive); if (foeDown) this.sendOut(1, nf, 'next'); this.sendOut(0, i, 'next'); if (foeDown) this.entry(F.b); this.entry(P.b); }
    else if (foeDown){
      if (this.o.shift !== false && P.mons.filter(M.alive).length > 1){
        this.nextName = M.nameOf(F.mons[nf]); this.nextNo = F.mons[nf].no;
        const i = yield 'ask';
        if (i >= 0 && i !== P.b.i && M.alive(P.mons[i])){ this.back(0); this.sendOut(0, i, 'sw'); P.b.late = true; this.sendOut(1, nf, 'next'); this.entry(P.b); this.entry(F.b); }
        else { this.sendOut(1, nf, 'next'); this.entry(F.b); }
      } else { this.sendOut(1, nf, 'next'); this.entry(F.b); }
      if (!F.said && F.last && F.mons.filter(M.alive).length === 1){ F.said = 1; this.e('say', {s: F.last}); }
    }
    F.b.seen.add(P.b.i);
    if (P.b.m.hp <= 0 || F.b.m.hp <= 0) yield* this.fallen();
  }
  back(side){
    const b = this.S[side].b; if (!b) return;
    if (b.m.hp > 0){ if (b.ab === 'curein' && b.m.st) { b.m.st = ''; b.m.sl = 0; } if (b.ab === 'sneakrest') b.m.hp = Math.min(b.base.hp, b.m.hp + Math.floor(b.base.hp / 3)); }
    for (const o of this.S[1 - side].bs || [this.other(b)]) if (o && o.v.bind && (!this.dbl || o.v.bind.by === b)) o.v.bind = null;
    this.e('back', {side, p: b.p, i: b.i});
  }
  *swap(side, i, how){
    const S = this.S[side], b = S.b;
    if (side === 0) this.msg(`${M.nameOf(b.m)}，回來休息！`, 'quick'); else this.msg(`${S.name}把${M.nameOf(b.m)}收回來了！`, 'quick');
    this.back(side); this.sendOut(side, i, 'sw'); this.entry(S.b);
    if (S.b.m.hp <= 0) yield* this.fallen();
  }
  win(){ this.over = 'win'; }
  lose(){ this.over = 'lose'; }
  // 經驗：打過這隻的拿全部，其他的拿一半
  giveXp(foe){
    const P = this.S[0]; if (this.o.noXp) return;
    P.mons.forEach((m, i) => {
      if (!M.alive(m) || P.split && i >= P.split) return;
      const on = foe.seen.has(i), me = this.on(0).find(b => b.i === i), act = !!me, p = me ? me.p : 0; if (m.lv < 100){
        let n = M.xpGain(foe.m, m.lv, !this.wild, !on); if (M.ITEMS[m.it] && M.ITEMS[m.it].h === 'lucky') n = Math.floor(n * 1.5);
        const [k, c] = M.DEX[foe.m.no].ev; if (M.addEv(m, k, c) && me) this.refresh(me); const from = {lv: m.lv, xp: m.xp}, ups = M.gainXp(m, n);
        this.e('xp', {i, n, on, from, lv: m.lv, xp: m.xp, act, p});
        for (const u of ups){ if (u.t === 'lv'){ this.up.add(i); this.e('lv', {i, lv: u.lv, old: u.old, now: u.now, act, p, hp: m.hp}); if (me) this.refresh(me); } else this.e('learn', {i, id: u.id}); }
      }
    });
  }
  refresh(b){ b.base = M.stats(b.m); }
  faint(b){
    if (b.fell) return; b.fell = 1; b.fo = this.fq = (this.fq || 0) + 1; b.m.st = ''; b.m.sl = 0;
    this.e('faint', {side: b.side, p: b.p, i: b.i}); this.msg(`${this.N(b)}倒下了！`);
    if (b.side === 0) M.addFr(b.m, -1);
  }

  /* ================= 出招 ================= */
  *act(b, id){
    const m = b.m, v = b.v, N = this.N(b); v.bond = 0;   // 拉著一起睡：撐到自己下一次出手為止
    if (v.rech){ v.rech = 0; this.msg(`${N}還在喘，動不了！`); return; }
    // 睡著、結冰
    if (m.st === 'slp'){ if (m.sl > 0){ m.sl--; this.e('zzz', {side: b.side, p: b.p}); this.msg(`${N}睡得很熟。`); this.cancel(b); return; } this.cure(b, `${N}醒來了！`); }
    if (m.st === 'frz'){ const mv0 = M.MOVES[id]; if (this.chance(20) || mv0 && mv0.sp && mv0.sp.includes('thaw')) this.cure(b, `${N}的冰融化了！`); else { this.msg(`${N}結冰了，動不了！`); this.cancel(b); return; } }
    if (v.fln){ this.msg(`${N}嚇到了，動不了！`); this.cancel(b); return; }
    if (v.cnf){
      v.cnf--; if (v.cnf <= 0){ v.cnf = 0; this.msg(`${N}清醒過來了！`); }
      else { this.e('cnf', {side: b.side, p: b.p}); this.msg(`${N}混亂中……`, 'quick'); if (this.chance(33)){ const n = Math.floor(Math.floor((Math.floor(2 * m.lv / 5) + 2) * 40 * this.st(b, 'atk') / this.st(b, 'def')) / 50) + 2; this.msg('搞不清楚狀況，打到自己了！'); this.hurt(b, n, 'self'); this.cancel(b); if (m.hp <= 0) this.faint(b); return; } }
    }
    if (m.st === 'par' && this.chance(25)){ this.e('par', {side: b.side, p: b.p}); this.msg(`${N}身體麻麻的，動不了！`); this.cancel(b); return; }
    let mv = M.MOVES[id]; const o = this.other(b);
    if (v.encore && id !== 'struggle' && v.encore.id !== id && m.mv.some(q => q.id === v.encore.id && q.pp > 0) && !v.charge && !v.rampage) mv = M.MOVES[id = v.encore.id];
    if (v.taunt && mv.k === 'x' && !v.charge){ this.msg(`${N}被挑釁了，用不出「${mv.n}」！`); return; }
    // 蓄力：第二回合
    const second = v.charge && v.charge.id === id; const q = m.mv.find(x => x.id === id);
    if (!second && !(v.rampage && v.rampage.id === id) && q){ q.pp = Math.max(0, q.pp - (o && o.ab === 'press' && mv.k !== 'x' ? 2 : 1)); }
    if (id === 'struggle') this.msg(`${N}沒有招式可以用了！`);
    v.last = id; if (!v.cho && q && /^c(band|spec|scarf)$/.test(this.item(b))) v.cho = id;
    if (mv.charge && !second && !(mv.charge === 'sun' && this.wx === 'sun')){
      v.charge = {id}; v.semi = mv.charge === 'fly' || mv.charge === 'dig' ? mv.charge : '';
      this.e('use', {side: b.side, p: b.p, id}); this.msg(`${N}使出了${mv.n}！`, 'move'); this.e('chg', {side: b.side, p: b.p, k: mv.charge}); this.msg({sun: `${N}開始曬太陽！`, fly: `${N}飛到很高的地方了！`, dig: `${N}鑽進地底下了！`}[mv.charge]); return;
    }
    if (second){ v.charge = null; if (v.semi){ v.semi = ''; this.e('chg', {side: b.side, p: b.p, k: ''}); } }
    this.e('use', {side: b.side, p: b.p, id}); this.msg(`${N}使出了${mv.n}！`, 'move');
    this.snd = !!mv.fl.snd; yield* this.doMove(b, o, mv); this.snd = false;
    if (b.m.hp > 0) this.checkBerry(b); if (o && o.m.hp > 0) this.checkBerry(o);
  }
  cancel(b){ if (b.v.charge){ b.v.charge = null; if (b.v.semi){ b.v.semi = ''; this.e('chg', {side: b.side, p: b.p, k: ''}); } } b.v.rampage = null; b.v.ramp = null; }
  fail(s){ this.msg(s || '可是失敗了！'); }
  *doMove(b, o, mv){
    const v = b.v, sp = (mv.sp || '').split(' ');
    if (mv.k === 'x'){ yield* this.doStatus(b, o, mv, sp); return; }
    /* 會打人的招式 */
    if (!o || o.m.hp <= 0){ this.fail(); return; }
    if (sp.includes('sleepfoe') && o.m.st !== 'slp'){ this.fail(`${this.N(o)}沒有睡著，吃不到夢！`); return; }
    if (sp.includes('sucker')){ const pl = M.MOVES[o.pl]; if (o.mvd || !pl || pl.k === 'x'){ this.fail(); return; } }
    if (sp.includes('counter')){ if (!v.took){ this.fail(); return; } this.e('anim', {side: b.side, p: b.p, id: mv.id}); if (!this.typeOf(mv, o)){ this.msg(`${this.to(o)}沒有效果……`); return; } this.dealt(b, o, mv, v.took * 2, 1); return; }
    if (sp.includes('delay')){ const S = this.S[o.side]; if (S.future){ this.fail(); return; } S.future = {n: 3, by: b, mv}; this.e('anim', {side: b.side, p: b.p, id: mv.id}); this.msg(`${this.N(b)}夢到了等一下會發生的事！`); return; }
    if (sp.includes('rampage') && !v.rampage) v.rampage = {id: mv.id, n: 2 + M.ri(2)};
    if (o.v.semi && !(o.v.semi === 'fly' && ['gust', 'twist', 'thunder', 'hurri'].includes(mv.id)) && !(o.v.semi === 'dig' && mv.id === 'quake')){ this.miss(b, o, mv); return; }
    if (o.v.prot){ this.e('anim', {side: b.side, p: b.p, id: mv.id, miss: 1}); this.e('block', {side: o.side, p: o.p}); this.msg(`${this.N(o)}躲在被窩裡，沒有打到！`); this.after(b, mv, false); return; }
    // 吸收類特性
    const eat = o.ab === 'sponge' && mv.t === 'wa' || o.ab === 'battery' && mv.t === 'el' || o.ab === 'oven' && mv.t === 'fi' || o.ab === 'veggie' && mv.t === 'gr';
    if (eat){ this.e('anim', {side: b.side, p: b.p, id: mv.id}); this.abil(o);
      if (o.ab === 'oven'){ o.v.hot = 1; this.msg(`${this.N(o)}暖起來了，火屬性變強！`); }
      else if (o.ab === 'veggie') this.boost(o, 'atk', 1); else if (!this.heal(o, o.base.hp / 4)) this.msg(`${this.N(o)}一點都不痛！`); else this.msg(`${this.N(o)}吸進去，回了體力！`);
      this.after(b, mv, false); return; }
    if (!this.typeOf(mv, o)){ this.e('anim', {side: b.side, p: b.p, id: mv.id, miss: 1}); if (mv.t === 'gd' && o.ab === 'float') this.abil(o); this.msg(`${this.to(o)}沒有效果……`); this.after(b, mv, false); return; }
    if (!this.hits(b, o, mv)){ this.miss(b, o, mv); return; }
    if (sp.includes('brick')){ const S = this.S[o.side]; if (S.reflect || S.lscreen){ S.reflect = S.lscreen = 0; this.e('side', {side: o.side, p: o.p, k: 'break'}); this.msg('把牆劈開了！'); } }
    // 打幾下
    let times = 1; if (mv.hits){ const [a, c] = mv.hits; times = a === c ? a : [2, 2, 2, 3, 3, 3, 4, 5][M.ri(8)]; }
    let sum = 0, cnt = 0, last = null, subbed = false;
    for (let i = 0; i < times && o.m.hp > 0 && b.m.hp > 0; i++){
      const r = last = this.calc(b, o, mv); this.e('anim', {side: b.side, p: b.p, id: mv.id, i, n: times});
      let n = r.n;
      if (o.v.sub && !mv.fl.snd){ subbed = true; const d = Math.min(o.v.sub, n); o.v.sub -= d; sum += d; cnt++; this.e('hit', {side: o.side, p: o.p, k: r.k, crit: r.crit, sub: 1}); if (o.v.sub <= 0){ o.v.sub = 0; this.e('sub', {side: o.side, p: o.p, on: 0}); this.msg('枕頭替身破掉了！'); } else if (i === 0) this.msg('枕頭替身幫忙擋了！'); if (r.crit) this.msg(this.dbl ? `打中${this.N(o)}的要害了！` : '打中要害了！'); continue; }
      subbed = false;
      if (o.v.guard){ const g = Math.min(o.v.guard, n); o.v.guard -= g; n -= g; if (n <= 0){ this.e('hit', {side: o.side, p: o.p, k: r.k, crit: r.crit}); this.msg(`${this.N(o)}吃得很飽，擋下來了！`); cnt++; continue; } }
      if (sp.includes('keep1') && n >= o.m.hp) n = o.m.hp - 1;
      let save = '';
      if (this.o.demo && o.side === 1) n = Math.min(n, Math.max(1, o.m.hp - Math.ceil(o.base.hp * .3)));   // 示範怎麼抓：不會不小心打倒
      if (n >= o.m.hp && o.m.hp >= o.base.hp && o.base.hp > 1){ if (o.ab === 'sturdy') save = 'ab'; else if (this.item(o) === 'sash') save = 'it'; if (save) n = o.m.hp - 1; }
      if (!save && n >= o.m.hp && o.m.hp > 1 && this.pal(o) && this.chance(this.pal(o) * 10)){ save = 'pal'; n = o.m.hp - 1; }
      this.e('hit', {side: o.side, p: o.p, k: r.k, crit: r.crit, big: n >= o.base.hp / 3});
      if (n > 0) n = -this.setHp(o, o.m.hp - n, 'hit'); sum += n; cnt++;   // 吸血、反傷照真的少掉的體力算，打倒弱的不會多痛
      if (mv.k === 'p'){ o.v.took = n; o.v.tby = b; }
      if (r.crit) this.msg(this.dbl ? `打中${this.N(o)}的要害了！` : '打中要害了！');
      if (save === 'ab'){ this.abil(o); this.msg(`${this.N(o)}很耐摔，撐住了！`); }
      if (save === 'it'){ o.m.it = ''; this.msg(`${this.N(o)}靠不服輸頭帶撐住了！`); }
      if (save === 'pal') this.msg(`${this.N(o)}不想讓你難過，硬撐住了！`);
    }
    if (last && !mv.fix){ if (last.k > 1) this.msg(this.who2(o) + (last.k > 2 ? '效果超級絕佳！' : '效果絕佳！'), 'eff'); else if (last.k < 1) this.msg(this.who2(o) + '好像沒什麼效果……', 'eff'); }
    if (mv.hits && cnt > 0) this.msg(`打中了 ${cnt} 下！`);
    yield* this.afterHit(b, o, mv, sum, subbed, sp);
  }
  dealt(b, o, mv, n, k){ this.e('hit', {side: o.side, p: o.p, k: k || 1}); this.setHp(o, o.m.hp - n, 'hit'); if (o.m.hp <= 0) this.faint(o); }
  miss(b, o, mv){ this.e('anim', {side: b.side, p: b.p, id: mv.id, miss: 1}); this.e('miss', {side: o.side, p: o.p}); this.msg(`沒有打中${this.N(o)}！`); this.after(b, mv, false); }
  after(b, mv, ok){                                   // 不管有沒有打中都要算的
    if (this.hold){ this.hold.push(ok); return; }      // 範圍招：全部打完再算一次
    const v = b.v, sp = mv.sp || '';
    if (mv.vp === 'ramp'){ if (ok) v.ramp = {id: mv.id, n: (v.ramp && v.ramp.id === mv.id ? v.ramp.n : 0) + 1}; else v.ramp = null; } else v.ramp = null;
    if (v.rampage){ if (!ok) v.rampage = null; else if (--v.rampage.n <= 0){ v.rampage = null; if (this.canSt(b, 'cnf')){ this.msg(`${this.N(b)}鬧到自己也頭暈了！`); this.give(b, 'cnf', b); } } }
    if (mv.t === 'el' && v.chg2 && mv.k !== 'x') v.chg2 = 0;
    if (sp.includes('recharge') && ok) v.rech = 1;
  }
  *afterHit(b, o, mv, sum, subbed, sp){
    const N = this.N(b), it = this.item(b);
    // 吸血、反作用力
    if (mv.drain && sum > 0 && b.m.hp > 0){ if (this.heal(b, sum * mv.drain / 100 * (it === 'bigroot' ? 1.3 : 1), 'drain')) this.msg(`吸走了${this.N(o)}的體力！`, 'quick'); }
    if (it === 'shell' && sum > 0 && b.m.hp > 0) this.heal(b, sum / 8, 'heal');
    if (mv.recoil && sum > 0){ this.hurt(b, sum * mv.recoil / 100, 'recoil'); this.msg(`${N}自己也撞痛了！`, 'quick'); }
    if (mv.struggle){ this.hurt(b, b.base.hp / 4, 'recoil'); this.msg(`${N}自己也撞痛了！`, 'quick'); }
    if (it === 'orb' && sum > 0 && b.m.hp > 0){ this.hurt(b, b.base.hp / 10, 'recoil'); this.msg(`發燙彈珠燙到${N}了！`, 'quick'); }
    // 附加效果
    const alive = o.m.hp > 0, sec = !subbed && alive && o.ab !== 'noguard', lk = b.ab === 'lucky' ? 2 : 1;
    if (alive && !subbed && mv.t === 'fi' && o.m.st === 'frz') this.cure(o, `${this.N(o)}的冰融化了！`);
    if (sec) for (const [s, p] of mv.st){ if (!this.chance(p * lk)) continue; if (s === 'fln'){ if (!o.mvd && o.ab !== 'focused') o.v.fln = 1; } else if (this.canSt(o, s, b)) this.give(o, s, b); }
    for (const [who, k, n, p] of mv.ch){ if (who === 'foe' ? !sec : b.m.hp <= 0) continue; if (this.chance(p * (p < 100 ? lk : 1))) this.boost(who === 'foe' ? o : b, k, n, b, who === 'foe'); }
    if (sp.includes('bind') && sec && !o.v.bind){ o.v.bind = {n: 4 + M.ri(2), id: mv.id, by: b}; this.msg(`${this.N(o)}被${mv.n}困住了！`); }
    if (sp.includes('knock') && !subbed && o.m.it && alive){ const x = M.ITEMS[o.m.it]; this.msg(`${N}把${this.N(o)}的${x.n}拍掉了！`); if (o.side === 1 && !this.wild) o.m.it = ''; else { (this.lost = this.lost || []).push([o.m, o.m.it]); o.m.it = ''; } }
    if (sum > 0 && !subbed && this.item(o) === 'balloon'){ (this.lost = this.lost || []).push([o.m, o.m.it]); o.m.it = ''; this.msg(`啪！${this.N(o)}的氣球破了！`, 'quick'); }
    // 碰到身體的特性、蛋殼帽
    if (mv.fl.c && !subbed && b.m.hp > 0){
      if (sum > 0 && this.item(o) === 'rocky'){ this.hurt(b, b.base.hp / 6, 'recoil'); this.msg(`${N}撞到${this.N(o)}的蛋殼帽，好痛！`, 'quick'); }
      const a = b.m.hp > 0 ? o.ab : '';
      if (a === 'static' && this.chance(30) && this.canSt(b, 'par')){ this.abil(o); this.give(b, 'par', o); }
      else if (a === 'hotbody' && this.chance(30) && this.canSt(b, 'brn')){ this.abil(o); this.give(b, 'brn', o); }
      else if (a === 'stinky' && this.chance(30) && this.canSt(b, 'psn')){ this.abil(o); this.give(b, 'psn', o); }
      else if (a === 'spore' && this.chance(30) && !b.t.includes('gr')){ const s = M.pick(['psn', 'par', 'slp']); if (this.canSt(b, s)){ this.abil(o); this.give(b, s, o); } }
    }
    this.after(b, mv, true);
    if (o.m.hp <= 0){ this.faint(o);
      if (o.v.bond && b.m.hp > 0){ this.msg(`${this.N(o)}拉著${N}一起睡著了！`); this.setHp(b, 0, 'bond'); }
      if (b.ab === 'winner' && b.m.hp > 0 && this.S[o.side].mons.some(M.alive)){ this.abil(b); this.boost(b, 'atk', 1); } }
    if (b.m.hp <= 0) this.faint(b);
    if (sp.includes('uturn') && b.m.hp > 0) yield* this.pivot(b);
  }
  *pivot(b){                                          // 繞一圈回來換別隻
    const S = this.S[b.side], rest = this.free(b.side); if (!rest.length || this.wild && b.side === 1) return;
    if (!this.on(1 - b.side).length && !this.S[1 - b.side].mons.some(M.alive)) return;
    let i; if (b.side === 0 && !this.isAI(b)){ this.why = 'uturn'; i = yield 'sw'; this.why = ''; if (!rest.includes(i)) i = rest[0]; } else i = this.aiNext(false, b.side);
    this.msg(`${this.N(b)}繞回來了！`, 'quick'); this.back(b.side); this.sendOut(b.side, i, 'sw'); this.entry(S.b);
  }
  /* 變化招式 */
  *doStatus(b, o, mv, sp){
    const v = b.v, N = this.N(b), S = this.S[b.side], O = this.S[1 - b.side], A = () => this.e('anim', {side: b.side, p: b.p, id: mv.id});
    const self = !mv.st.length && !mv.ch.some(c => c[0] === 'foe') && !['yawn', 'roar', 'encore', 'leech', 'taunt', 'nightmare'].some(x => sp.includes(x));
    if (!self){
      if (!o || o.m.hp <= 0){ this.fail(); return; }
      if (o.v.semi){ this.miss(b, o, mv); return; }
      if (o.v.prot && !sp.includes('roar')){ this.e('block', {side: o.side, p: o.p}); this.msg(`${this.N(o)}躲在被窩裡，沒有打到！`); return; }
      if (b.ab === 'prank' && o.t.includes('da')){ A(); this.msg(`${this.to(o)}沒有效果……`); return; }
      if (mv.fl.pow && o.t.includes('gr')){ A(); this.msg(`${this.to(o)}沒有效果……`); return; }
      if (mv.id === 'twave' && !M.eff('el', o.t)){ A(); this.msg(`${this.to(o)}沒有效果……`); return; }
      if (!this.hits(b, o, mv)){ this.miss(b, o, mv); return; }
    }
    if (mv.wx){ A(); if (!this.setWx(mv.wx)) this.fail(); return; }
    if (mv.side){
      const k = mv.side === 'tailwind' ? 'tail' : mv.side; if (S[k]){ this.fail(); return; }
      A(); S[k] = k === 'tail' ? 4 : 5; this.e('side', {side: b.side, p: b.p, k}); this.msg({reflect: '掛起棉被牆，物理招式變得不太痛！', lscreen: '拉上窗簾牆，特殊招式變得不太痛！', tail: '吹起順風，速度變快了！'}[k]); return;
    }
    if (mv.haz){ if (O.spikes >= 3){ this.fail(); return; } A(); O.spikes++; this.e('side', {side: 1 - b.side, p: 0, k: 'spikes', n: O.spikes}); this.msg(`${b.side ? '我方' : '對手'}的腳邊撒滿了積木！`); return; }
    if (mv.heal || sp.includes('weatherheal')){ if (b.m.hp >= b.base.hp){ this.fail(`${N}的體力已經是滿的！`); return; } A(); const k = mv.heal ? mv.heal / 100 : this.wx === 'sun' ? 2 / 3 : this.wx ? 1 / 4 : 1 / 2; this.heal(b, b.base.hp * k); this.msg(`${N}回了體力！`); return; }
    for (const s of sp) switch (s){
      case 'protect': if (this.lastUp(b, o) || M.R() > Math.pow(1 / 3, v.protN || 0)){ v.protN = 0; this.fail(); } else { v.prot = 1; v.protN = (v.protN || 0) + 1; A(); this.msg(`${N}躲進被窩了！`); } return;
      case 'sub': { const c = Math.floor(b.base.hp / 4); if (v.sub || b.m.hp <= c){ this.fail(); return; } A(); this.hurt(b, c, 'cost'); v.sub = c; v.bind = null; this.e('sub', {side: b.side, p: b.p, on: 1}); this.msg(`${N}做了一個枕頭替身！`); return; }
      case 'focus': if (v.focus){ this.fail(); return; } A(); v.focus = 1; this.msg(`${N}很專心！`); return;
      case 'yawn': if (o.v.yawn || !this.canSt(o, 'slp') || o.v.sub){ this.fail(); return; } A(); o.v.yawn = 2; this.msg(`${this.N(o)}開始想睡了……`); return;
      case 'roar': {
        if (this.wild){ if (b.m.lv < o.m.lv || this.o.noRun){ this.fail(); return; } A(); this.msg(b.side ? `${M.nameOf(o.m)}被嚇跑了！` : `${this.N(o)}嚇得跑走了！`); this.over = 'flee'; return; }
        const c = this.free(o.side); if (!c.length){ this.fail(); return; }
        A(); this.back(o.side); const i = M.pick(c); this.sendOut(o.side, i, 'roar'); this.entry(O.b); return; }
      case 'encore': if (o.v.encore || !o.v.last || o.v.last === 'struggle' || !o.m.mv.some(q => q.id === o.v.last && q.pp > 0)){ this.fail(); return; } A(); o.v.encore = {id: o.v.last, n: 3}; this.msg(`${this.N(o)}被拱著一直用「${M.MOVES[o.v.last].n}」！`); return;
      case 'taunt': if (o.v.taunt){ this.fail(); return; } A(); o.v.taunt = 3; this.msg(`${this.N(o)}被挑釁，生氣了！`); return;
      case 'bell': A(); for (const m of S.mons) if (m !== b.m){ m.st = ''; m.sl = 0; } for (const x of this.on(b.side)) if (x !== b) this.cure(x); if (b.m.st) this.cure(b); this.msg('清脆的鈴聲響起來，大家的異常狀態都好了！'); return;
      case 'wish': if (S.wish){ this.fail(); return; } A(); S.wish = {n: 2, hp: Math.floor(b.base.hp / 2), by: M.nameOf(b.m)}; this.msg(`${N}對星星許了一個願！`); return;
      case 'splash': A(); this.msg('什麼事都沒有發生……'); return;
      case 'aqua': if (v.aqua){ this.fail(); return; } A(); v.aqua = 1; this.msg(`${N}泡在水裡，好舒服！`); return;
      case 'charge2': A(); v.chg2 = 1; this.msg(`${N}充飽電了！`); break;
      case 'leech': if (o.t.includes('gr')){ A(); this.msg(`${this.to(o)}沒有效果……`); return; } if (o.v.seed || o.v.sub){ this.fail(); return; } A(); o.v.seed = 1 + b.p; this.msg(`種子種在${this.N(o)}身上了！`); return;
      case 'rest': if (b.m.hp >= b.base.hp || b.ab === 'nosleep' || b.m.st === 'slp'){ this.fail(b.ab === 'nosleep' ? `${N}根本睡不著！` : ''); return; } A(); this.heal(b, b.base.hp); b.m.st = 'slp'; b.m.sl = 2; v.tox = 0; this.e('st', {side: b.side, p: b.p, st: 'slp'}); this.msg(`${N}睡了一個大覺，什麼都好了！`); this.checkBerry(b); return;
      case 'nightmare': if (o.m.st !== 'slp' || o.v.nmare){ this.fail(); return; } A(); o.v.nmare = 1; this.msg(`${this.N(o)}開始做惡夢！`); return;
      case 'bond': A(); v.bond = 1; this.msg(`${N}想拉著對手一起睡！`); return;
    }
    if (mv.st.length){ const [s] = mv.st[0]; A(); if (o.ab === 'nosleep' && s === 'slp') this.abil(o); this.give(o, s, b, mv.fl.snd ? 'snd' : 1); return; }
    if (mv.ch.length){ A(); let any = false; for (const [who, k, n] of mv.ch) any = this.boost(who === 'foe' ? o : b, k, n, b) || any; return; }
  }

  /* ================= 回合結束 ================= */
  *endTurn(){
    const live = () => this.on().filter(b => !b.late).sort((x, y) => this.st(y, 'spe') - this.st(x, 'spe'));
    // 天氣
    if (this.wx && this.wxN > 0 && --this.wxN === 0){ this.msg(M.WX[this.wx].off); this.wx = this.o.wx || ''; if (this.wx) this.wxN = -1; this.e('wx', {w: this.wx}); }
    if (this.wx === 'sand') for (const b of live()){ if (b.t.some(t => t === 'ro' || t === 'gd' || t === 'st') || b.ab === 'sandrun' || b.ab === 'callsand' || b.v.semi === 'dig') continue; this.hurt(b, b.base.hp / 16, 'sand'); this.msg(`沙塵暴吹得${this.N(b)}好痛！`, 'quick'); if (b.m.hp <= 0) this.faint(b); }
    // 預知夢、許願
    for (const S of this.S) for (const p of S.bs ? [0, 1] : [0]){ this.foc(S.i, p);
      if (S.future && --S.future.n <= 0){ const f = S.future; S.future = null; if (S.b && S.b.m.hp > 0){ this.msg(`${this.N(S.b)}碰上了預知夢！`); const r = this.calc(f.by, S.b, f.mv); if (r.k){ this.e('anim', {side: 1 - S.i, p: f.by.p, id: 'future', late: 1}); this.dealt(f.by, S.b, f.mv, r.n, r.k); } else this.msg('可是沒有效果……'); } }
      if (S.wish && --S.wish.n <= 0){ const w = S.wish; S.wish = null; if (S.b && S.b.m.hp > 0 && S.b.m.hp < S.b.base.hp){ this.msg(`${w.by}許的願實現了！`); this.heal(S.b, w.hp); } }
    }
    for (const b of live()){
      this.foc(b.side, b.p); if (b.v.seed) this.foc(1 - b.side, b.v.seed - 1); const v = b.v, N = this.N(b), max = b.base.hp, o = this.other(b), ok = () => b.m.hp > 0, bd = b.m.st === 'slp' && this.on(1 - b.side).find(x => x.ab === 'baddream');
      if (b.ab === 'rainbody' && this.wx === 'rain' || b.ab === 'icebody' && this.wx === 'snow'){ if (this.heal(b, max / 16)){ this.abil(b); this.msg(`${N}覺得很舒服，回了一點體力！`, 'quick'); } }
      if (this.item(b) === 'left' && this.heal(b, max / 16)) this.msg(`${N}啃了一口餅乾。`, 'quick');
      if (v.aqua && this.heal(b, max / 16)) this.msg(`${N}泡著澡，回了一點體力。`, 'quick');
      if (v.seed && o && o.m.hp > 0){ const n = this.hurt(b, max / 8, 'seed'); this.heal(o, n * (this.item(o) === 'bigroot' ? 1.3 : 1), 'drain'); this.msg(`種子吸走了${N}的體力！`, 'quick'); if (!ok()){ this.faint(b); continue; } }
      if (b.m.st === 'psn'){ this.hurt(b, max / 8, 'psn'); this.msg(`${N}因為中毒很不舒服！`, 'quick'); }
      else if (b.m.st === 'tox'){ v.tox = Math.min(15, (v.tox || 0) + 1); this.hurt(b, max * v.tox / 16, 'psn'); this.msg(`${N}的毒越來越嚴重！`, 'quick'); }
      else if (b.m.st === 'brn'){ this.hurt(b, max / 16, 'brn'); this.msg(`${N}的燙傷好痛！`, 'quick'); }
      if (!ok()){ this.faint(b); continue; }
      if (b.m.st === 'slp'){ if (v.nmare){ this.hurt(b, max / 4, 'dream'); this.msg(`${N}正在做惡夢！`, 'quick'); } if (ok() && bd){ this.abil(bd); this.hurt(b, max / 8, 'dream'); this.msg(`${N}睡得很不安穩！`, 'quick'); } if (!ok()){ this.faint(b); continue; } }
      if (v.bind){ const q = this.binder(b); if (--v.bind.n <= 0 || !q || q.m.hp <= 0){ this.msg(`${N}從${M.MOVES[v.bind.id].n}裡逃出來了！`); v.bind = null; } else { this.hurt(b, max / 8, 'bind'); this.msg(`${N}被${M.MOVES[v.bind.id].n}困住，很難受！`, 'quick'); if (!ok()){ this.faint(b); continue; } } }
      if (v.yawn && --v.yawn <= 0){ v.yawn = 0; if (this.canSt(b, 'slp')) this.give(b, 'slp', null); }
      if (v.encore && (--v.encore.n <= 0 || !b.m.mv.some(q => q.id === v.encore.id && q.pp > 0))){ v.encore = null; this.msg(`${N}不用再一直用同一招了。`, 'quick'); }
      if (v.taunt && --v.taunt <= 0){ v.taunt = 0; this.msg(`${N}氣消了。`, 'quick'); }
      if (b.m.st && this.pal(b) && this.chance(this.pal(b) * 10)) this.cure(b, `${N}不想讓你擔心，自己好起來了！`);
      if (b.ab === 'shed' && b.m.st && this.chance(33)){ this.abil(b); this.cure(b, `${N}脫了一層皮，舒服了！`); }
      if (b.ab === 'faster' && b.n > 0 && b.sg.spe < 6){ this.abil(b); this.boost(b, 'spe', 1); }
      if (v.prot === 0) v.protN = 0;
      this.checkBerry(b);
    }
    for (const S of this.S){
      for (const [k, s] of [['reflect', '棉被牆不見了。'], ['lscreen', '窗簾牆不見了。'], ['tail', '順風停了。']]) if (S[k] && --S[k] <= 0){ S[k] = 0; this.e('side', {side: S.i, k: k + '0'}); this.msg((S.i ? '對手的' : '我方的') + s, 'quick'); }
    }
    yield* this.fallen();
  }

  /* ================= 道具、逃跑、丟球 ================= */
  useItem(a){
    const it = M.ITEMS[a.id], P = this.S[0], b = P.b;
    if (it.x){ this.e('item', {id: a.id, i: b.i}); this.msg(`你把${it.n}貼在${M.nameOf(b.m)}身上！`); this.boost(b, it.x, 2); return; }
    const m = P.mons[a.i], hp0 = m.hp, r = M.useOn(a.id, m, a.mi);
    this.e('item', {id: a.id, i: a.i}); this.msg(`你用了${it.n}。`, 'quick');
    const on = this.on(0).find(x => x.m === m); if (on){ if (it.cure === 'all' && on.v.cnf) on.v.cnf = 0; on.v.tox = 0; if (m.hp !== hp0) this.e('hp', {side: 0, p: on.p, hp: m.hp, old: hp0, max: on.base.hp, why: 'heal'}); this.e('st', {side: 0, p: on.p, st: m.st}); }
    this.msg(r.msg);
  }
  foeItem(id){
    const S = this.S[1], b = S.b, it = M.ITEMS[id]; S.items.splice(S.items.indexOf(id), 1);
    this.e('item', {side: 1, p: b.p, id}); this.msg(`${S.name}拿出${it.n}給${M.nameOf(b.m)}吃！`);
    if (it.hp) this.heal(b, it.hp); if (it.cure && b.m.st) this.cure(b); this.msg(`${this.N(b)}回了體力！`);
  }
  *tryRun(){
    const A = this.S[0].b, B = this.S[1].b;
    if (!this.wild){ this.msg('訓練家對戰不能逃跑！'); return false; }
    if (this.o.noRun){ this.msg('逃不掉！'); return false; }
    if (A.ab === 'runaway' || this.item(A) === 'smoke' || A.t.includes('gh')){ this.msg('輕輕鬆鬆跑掉了！'); this.over = 'run'; return true; }
    if (this.trapped(A)){ this.msg('被困住了，跑不掉！'); return false; }
    this.runN++; const a = this.st(A, 'spe', {plain: 1}), c = this.st(B, 'spe', {plain: 1}), odds = Math.floor(a * 128 / c) + 30 * this.runN;
    if (a >= c || M.ri(256) < odds){ this.msg('成功跑掉了！'); this.over = 'run'; return true; }
    this.msg('跑不掉！'); return false;
  }
  ballRate(id){
    const it = M.ITEMS[id], f = this.S[1].b, t = f.t;
    if (it.by === 'night') return this.o.night || this.o.place === 'cave' ? 3 : 1;
    if (it.by === 'water') return t.includes('wa') || t.includes('bu') ? 3.5 : 1;
    if (it.by === 'fast') return this.turnN <= 1 ? 5 : 1;
    if (it.by === 'slow') return Math.min(4, 1 + this.turnN * .3);
    return it.rate || 1;
  }
  throwBall(id){
    const f = this.S[1].b, m = f.m, it = M.ITEMS[id];
    if (!this.wild){ this.e('ball', {id, no: 1}); this.msg('不可以拿別人的夢獸！'); return false; }
    this.msg(`${this.o.me.name || ''}丟出了${it.n}！`, 'move');
    const k = this.ballRate(id), max = f.base.hp, a = (3 * max - 2 * m.hp) / (3 * max) * M.DEX[m.no].c * k * (m.st === 'slp' || m.st === 'frz' ? 2.5 : m.st ? 1.5 : 1) * (this.o.easy || 1);
    const cc = k < 255 && !this.o.sure && M.ri(256) < Math.min(255, a) * (this.o.dex || 0) / 6;      // 會心捕捉：圖鑑抓得越多越常出現，只搖一下
    let n = 0; if (k >= 255 || a >= 255 || this.o.sure) n = 4; else { const p = 65536 / Math.pow(255 / a, .1875); if (cc) n = M.R() * 65536 < p ? 4 : 1; else while (n < 4 && M.R() * 65536 < p) n++; }
    this.e('ball', {id, n: cc ? 1 : Math.min(3, n), ok: n === 4, cc});
    if (n === 4){
      this.over = 'catch'; this.caught = m; m.ball = id; if (it.cure) M.heal(m);
      this.msg(`太好了！抓到${M.nameOf(m)}了！`, 'got'); this.giveXp(f); return true;
    }
    this.msg(['啊，馬上就跳出來了！', '差一點點！以為抓到了說。', '好可惜！剛剛明明很有感覺。', '啊～就只差那麼一下下！'][n]);
    return false;
  }

  /* ================= 對手怎麼選 ================= */
  est(b, o, mv){                                      // 估這一招大概扣幾成（1＝打倒）
    if (mv.k === 'x') return 0;
    if (o.ab === 'sponge' && mv.t === 'wa' || o.ab === 'battery' && mv.t === 'el' || o.ab === 'oven' && mv.t === 'fi' || o.ab === 'veggie' && mv.t === 'gr') return 0;
    if (mv.sp && mv.sp.includes('sleepfoe') && o.m.st !== 'slp') return 0;
    if (mv.sp === 'counter') return .1;
    const r = this.calc(b, o, mv, {max: 1}); if (!r.k) return 0;
    let n = r.n * (mv.hits ? (mv.hits[0] === mv.hits[1] ? mv.hits[0] : 3) : 1) / Math.max(1, o.m.hp);
    if (mv.charge && !(mv.charge === 'sun' && this.wx === 'sun') || mv.sp === 'recharge') n *= .55; if (mv.sp === 'delay') n *= .5;
    return n * (mv.ac ? Math.min(100, mv.ac) / 100 : 1);
  }
  ai(b){
    const S = this.S[b.side], lv = S.ai, o = this.other(b), list = b.m.mv.map((q, i) => i).filter(i => !this.usable(b, i));
    if (!list.length) return {a: 'move', id: 'struggle'};
    if (lv <= 0) return {a: 'move', id: b.m.mv[M.pick(list)].id};
    // 用藥：館主那種
    if (S.items.length && b.m.hp > 0 && b.m.hp < b.base.hp * .28 && this.chance(75)){ const id = S.items.find(x => M.ITEMS[x].hp); if (id) return {a: 'item', id}; }
    const sc = list.map(i => { const mv = M.MOVES[b.m.mv[i].id]; return {id: mv.id, s: this.score(b, o, mv, lv)}; });
    const best = Math.max(...sc.map(x => x.s));
    // 換隻：打不動又很怕對手的時候
    if (lv >= 3 && best < .28 && !this.trapped(b) && b.n > 0 && this.chance(45)){
      const bad = Math.max(...o.t.map(t => M.eff(t, b.t))); if (bad >= 2){ const i = this.aiNext(true); if (i >= 0 && Math.max(...o.t.map(t => M.eff(t, M.DEX[S.mons[i].no].t))) < bad) return {a: 'sw', i}; } }
    if (lv === 1){ const ok = sc.filter(x => x.s > 0); if (!ok.length) return {a: 'move', id: M.pick(sc).id}; let sum = 0; for (const x of ok) sum += x.s + .15; let r = M.R() * sum; for (const x of ok){ r -= x.s + .15; if (r <= 0) return {a: 'move', id: x.id}; } return {a: 'move', id: ok[0].id}; }
    const top = sc.filter(x => x.s >= best - (lv === 2 ? .12 : .04)); return {a: 'move', id: M.pick(top).id};
  }
  score(b, o, mv, lv){
    if (mv.k !== 'x'){
      const e = this.est(b, o, mv); let s = Math.min(1.05, e);
      if (e >= 1) s += .5 + (mv.pri > 0 ? .3 : 0) - (mv.recoil ? .1 : 0) - (mv.sp === 'recharge' ? .3 : 0);
      else { for (const [, p] of mv.st) s += p / 100 * .15; for (const [w, , n, p] of mv.ch) s += (w === 'foe' ? -n : n) * p / 100 * .06; if (mv.drain) s += .06; }
      if (o.v.semi || mv.sp === 'sucker' && this.chance(40)) s *= .4;
      return s;
    }
    const hp = b.m.hp / b.base.hp, oh = o.m.hp / o.base.hp, sp = mv.sp || ''; if (b.ab === 'prank' && o.t.includes('da') && !M.toSelf(mv)) return 0;
    if (mv.st.length){ const st = mv.st[0][0]; if (!this.canSt(o, st, b) || o.v.sub || mv.fl.pow && o.t.includes('gr') || st === 'par' && !M.eff('el', o.t) && mv.id === 'twave') return 0; return (st === 'slp' ? .62 : st === 'cnf' ? .32 : .45) * mv.ac / 100 * (oh > .4 ? 1 : .4); }
    if (mv.heal || sp === 'weatherheal') return hp < .5 ? .75 : 0;
    if (sp === 'rest') return hp < .35 && !b.m.st ? .6 : 0;
    if (mv.ch.length){ let s = 0; for (const [w, k, n] of mv.ch){ const t = w === 'foe' ? o : b; if (w === 'foe' && (o.v.sub || o.ab === 'shiny')) continue; const left = n > 0 ? t.sg[k] < 2 : t.sg[k] > -2; if (left) s += Math.abs(n) * (k === 'acc' ? .12 : .16); } return hp > .55 && oh > .35 ? Math.min(.55, s) * (b.n <= 2 ? 1.1 : .5) : s * .15; }
    if (mv.wx) return this.wx === mv.wx ? 0 : b.m.mv.some(q => M.MOVES[q.id].t === {sun: 'fi', rain: 'wa', snow: 'ic', sand: 'ro'}[mv.wx]) || b.n <= 1 ? .42 : .15;
    if (mv.side) return this.S[b.side][mv.side === 'tailwind' ? 'tail' : mv.side] ? 0 : .42;
    if (mv.haz) return this.S[o.side].spikes || this.S[o.side].mons.filter(M.alive).length < 3 ? 0 : .42;
    if (sp.includes('leech')) return o.v.seed || o.t.includes('gr') || o.v.sub ? 0 : oh > .5 ? .5 : .1;
    if (sp === 'yawn') return this.canSt(o, 'slp') && !o.v.yawn ? .45 : 0;
    if (sp === 'sub') return !b.v.sub && hp > .6 ? .3 : 0;
    if (sp === 'protect') return b.v.protN ? 0 : (o.m.st === 'tox' || o.v.seed || o.v.charge) ? .5 : .12;
    if (sp === 'taunt') return o.v.taunt ? 0 : .22; if (sp === 'encore') return o.v.last && M.MOVES[o.v.last] && M.MOVES[o.v.last].k === 'x' ? .5 : .05;
    if (sp === 'wish') return hp < .7 && !this.S[b.side].wish ? .5 : .1; if (sp === 'aqua') return b.v.aqua ? 0 : .3; if (sp === 'focus') return b.v.focus ? 0 : .2;
    if (sp === 'nightmare') return o.m.st === 'slp' && !o.v.nmare ? .6 : 0; if (sp === 'bond') return hp < .25 ? .5 : .02; if (sp === 'bell') return b.m.st ? .5 : 0; if (sp === 'roar') return .06;
    return .05;
  }
  aiNext(mayNone, side = 1){                          // 對手下一隻：聰明的會挑
    const S = this.S[side], c = this.free(side); if (!c.length) return mayNone ? -1 : S.mons.findIndex(M.alive);
    if (S.ai < 2) return c[0];
    const o = this.on(1 - side)[0] || this.S[1 - side].b, last = c[c.length - 1]; if (!o) return c[0];
    const f = i => { const m = S.mons[i], b = this.mk(side, i); let s = 0; for (const q of m.mv) s = Math.max(s, this.est(b, o, M.MOVES[q.id])); s -= Math.max(...o.t.map(t => M.eff(t, M.DEX[m.no].t))) * .15; return s - (i === last && c.length > 1 ? .5 : 0); };   // 王牌留到最後
    return c.slice().sort((x, y) => f(y) - f(x))[0];
  }
}
M.Battle = Battle;
/* 打贏拿多少鈕扣 */
M.prize = (mons, k) => Math.max(...mons.map(m => m.lv)) * (k || 24);
})(globalThis.MON = globalThis.MON || {});
