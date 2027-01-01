/* ================= 跨年短片的外景（1203-167，2026-12-26） =================
   使用者 12/26：「劇情太短了 聖誕節還有外景欸你怎麼沒有做」。原本四幕都在客廳，這一檔加兩段在外面的：
     序幕（買相機回家）　街上 → 山坡頂（星星從掛旗上掉下來）→ 坐雪橇滑下去 → 撞進家門口的雪堆
     第五幕（看煙火）　　窗外被山擋住，大家改去山坡上；火腿陪薯餅走夜路（互動四：把路燈一盞一盞點亮）→ 拉上山坡 → 倒數、煙火、「……一。」
   定稿的台詞都在、順序沒有動，只是最後看煙火的地方從窗邊換成山坡上。多的台詞都在這一檔。
   - 山坡頂那條掛旗少的那一顆，就是薯餅撿到的星星；最後牠抱著貼了那顆星星的小書回到同一個地方，第一發煙火開在缺的那一格。
   - 景：js/ny26town.js（street、lookout）、js/ny26way.js（ride、sled、home），到了才蓋。燈和雪各自的 tick 管。
   - 滑雪橇那段（RIDE）跟著配樂的秒數走，不能點快，所以裡面的台詞都用 keep。
   H：js/ny26.js 給的工具（鏡頭、站位、表情），setup 的時候才到齊。 */
const NY26Out = H => {
  'use strict';
  if (typeof NY26Town === 'undefined' || typeof NY26Way === 'undefined' || !NY26Town || !NY26Way) return null;
  const {M4, V} = X3, PI = Math.PI, {Y, IDS, FLAT, GOLD} = H, LOOK = PI;
  let K, f, clamp, mix, sm, E, CALM;
  const A = id => f.act[id], ev = g => K.every(g), wait = s => K.wait(s), tw = (...a) => K.tw(...a), pose = (...a) => K.pose(...a), say = (...a) => K.say(...a), hop = (...a) => K.hop(...a), jump = (...a) => K.jump(...a), all = L => Promise.all(L), hs = n => K.hs(n);
  const {cut, put, lie, face, nod, palm, laugh, clear, shuffle, back, hugArms, fit} = H;
  const init = (kit, ff) => { K = kit; f = ff; ({clamp, mix, sm, E, CALM} = K); f.outs = {}; f.out = null; f.walk = {}; };

  /* ---------- 換景 ---------- */
  const MAKE = {street: G => NY26Town.street(G), lookout: G => NY26Town.lookout(G), ride: G => NY26Way.ride(G), home: G => NY26Way.home(G)};
  const POST = () => ({bloom: .56, vig: .42, th: .74, sat: 1.06, grain: .028, fade: [0, 0, 0, 0]});
  // keep：不要把大家叫回來重站（接著上一個鏡頭）
  function go(k){
    const X = f.outs[k] || (f.outs[k] = MAKE[k](f.G)), {T, S} = f; f.out = X; f.walk = {}; f.fw = []; f.fwMax = 0; f.b.length && K.hushAll(); clear(); f.S.env = Object.assign({}, X.env); f.S.post = POST(); f.nt = f.tabOff = 0; f.tabH = null; f.keepOut = null; f.glow = null; f.boost = 0; X.snow = 1;
    if (!f.sled) f.sled = NY26Way.sled(f.G); S.nodes = [...X.nodes, ...f.sled.nodes, ...T.cam.nodes, T.star.s, T.star.stick, ...(f.book ? f.book.nodes : []), ...f.C.nodes, ...f.cast2()]; f.C.plate.vis = f.C.crumbs.vis = false; f.C.cs.forEach(q => { q.vis = false; }); f.noPlate = 1; T.plan.vis = false; f.sled.nodes.forEach(n => { n.vis = false; }); f.onSled = null; f.camOn = null; f.camAt = [0, -50, 0]; T.star.on = 'off'; T.star.keepStick = false; return X;
  }
  const leave = () => { f.out = null; f.walk = {}; f.fw = []; f.boost = 0; f.onSled = null; f.camOn = null; };
  // 每一格（js/ny26.js 的 f.pre 會叫）：走路、雪橇上的東西、場景自己的燈和雪、煙火
  function pre(dt){ if (!f.out) return; stroll(dt); if (f.camOn){ const [p, y] = f.camOn(); f.camAt = p; f.camYaw = y; } }
  function tick(dt){
    const X = f.out; if (!X) return; X.tick(f, dt); const w = f.sky; w.v += (w.to - w.v) * Math.min(1, dt * 5); w.to *= Math.exp(-dt * 1.4); const q = w.v, c = w.c, e = f.S.env;
    if (q > .01 && f.fwLight){ const b = X.env; e.a0 = b.a0.map((v, i) => v + c[i] * q * .20); e.a1 = b.a1.map((v, i) => v + c[i] * q * .06); e.pl = [[0, 5.5, -8.5, 17, c.map(v => v * q * 1.45)], ...(e.pl || [])].slice(0, 6); if (b.sky) e.sky = Object.assign({}, b.sky, {glow: [c[0], c[1], c[2], .10 * q]}); }
    fire();
  }

  /* ---------- 走路 ----------
     一直走，不用一步一步排。v 每秒走多遠（正的往右）、n 一單位跨幾步、h 跳多高 */
  const GAIT = {sloth: [1.0, .05], dog: [1.5, .13], dino: [.9, .14], platy: [1.25, .06], moodeng: [1.3, .20], snoopy: [1.2, .12], piggy: [2.6, .08], nyanko: [2.4, .09], egg: [1, 0]};
  const walk = (id, v, o = {}) => { const a = A(id); f.walk[id] = Object.assign({v, k: hs(IDS.indexOf(id)), ax: 0, r0: 0}, o); if (!o.noTurn) a.yaw = o.yaw !== undefined ? o.yaw : FLAT.includes(id) ? .22 * Math.sign(v) : (o.ax === 2 ? (v > 0 ? 0 : PI) : Math.sign(v) * (PI / 2 - .5)); };
  const stay = (...ids) => (ids.length ? ids : Object.keys(f.walk)).forEach(id => { const a = A(id); delete f.walk[id]; a.up = 0; a.sq = 1; a.rol = id === 'egg' ? a.rol : 0; });
  function stroll(dt){
    Object.keys(f.walk).forEach(id => { const w = f.walk[id], a = A(id), [n, h] = GAIT[id], k0 = Math.floor(w.k); a.p[w.ax] += w.v * dt; w.k += Math.abs(w.v) * dt * n; const u = w.k % 1; a.up = Math.sin(u * PI) * h; a.sq = u < .14 || u > .88 ? .95 : 1.02; a.rol = Math.sin(w.k * PI) * (id === 'sloth' ? .06 : id === 'platy' ? .07 : .035); if (Math.floor(w.k) !== k0 && !w.quiet) f.snd.step(id === 'sloth' || id === 'dino' || id === 'platy' ? .5 : .28); if (w.to !== undefined && (w.v > 0 ? a.p[w.ax] >= w.to : a.p[w.ax] <= w.to)){ a.p[w.ax] = w.to; stay(id); if (w.r) w.r(); } });
  }
  const walkTo = (id, to, v, o = {}) => new Promise(r => { const a = A(id), ax = o.ax || 0, d = to - a.p[ax]; if (Math.abs(d) < .01){ r(); return; } walk(id, Math.sign(d) * v, Object.assign({to, r}, o)); });
  const title = () => { if (f.fast) return; const t = document.createElement('div'); t.className = 'ny-ttl ny-op'; t.innerHTML = '<b>今年最後一張照片</b>'; f.el.appendChild(t); wait(3.6).then(() => { t.classList.add('off'); return wait(1.2); }).then(() => t.remove()); };
  const fade = (to, d, c = [.03, .03, .07]) => { const p = f.S.post, a = p.fade[3]; return tw(d, t => { f.S.post.fade = [...c, mix(a, to, t)]; }, E.io); };

  /* ---------- 雪橇 ---------- */
  const sledAt = (p, yaw = 0, pit = 0, rol = 0) => { const s = f.sled; s.at = {p: p.slice(), yaw, pit, rol}; s.nodes.forEach(n => { n.vis = true; }); s.set(M4.trs(p, yaw, pit, rol)); };
  const sledM = () => { const s = f.sled.at; return M4.trs(s.p, s.yaw, s.pit, s.rol); };
  // 雪橇上的座位（雪橇自己的座標，+z 是前面）：九隻擠在一起，越後面疊得越高，每一張臉都看得到
  const SEAT = {nyanko: [-.40, .0, 1.78], piggy: [.34, .0, 1.84], dog: [-.42, .02, 1.05], egg: [.62, .02, 1.16], moodeng: [-1.0, .55, .72], snoopy: [1.12, .34, .86], dino: [-1.2, 1.12, -.95], platy: [.92, 1.42, -.75], sloth: [-.12, 1.85, -1.2]};
  const sit = (ids = IDS) => { const top = f.sled.top; ids.forEach(id => { const a = A(id), q = SEAT[id]; a.par = sledM; a.p = [q[0], top + q[1], q[2]]; a.yaw = 0; a.rol = 0; a.live = 1; }); };
  const camSled = (dz = -1.2, yaw = PI) => { f.camOn = () => { const p = M4.pt(sledM(), [0, f.sled.top + .02, dz]); return [[p[0], p[1], p[2]], f.sled.at.yaw + yaw]; }; };
  const snowPuff = (p, n = 14, v = 1) => { if (f.fast) return; for (let i = 0; i < n; i++){ const a = Math.random() * PI * 2, q = v * (.5 + Math.random()); f.fxs.length < 380 && f.fxs.push({a: f.t, d: .6 + Math.random() * .7, p: [p[0] + Math.cos(a) * .3, p[1], p[2] + Math.sin(a) * .3], v: [Math.cos(a) * q * 1.8, q * (1.2 + Math.random() * 2), Math.sin(a) * q * 1.4], g: 5.5, dr: 1.4, s: (.12 + Math.random() * .22) * Math.sqrt(v), c: [.93, .96, 1], al: .85, k: 0, ad: 0, r: 0, vr: 0}); } };

  /* ================= 序幕：買相機回家 ================= */
  async function street(){
    const X = go('street'), {snd, S, T} = f; S.post.fade = [.03, .03, .07, 1];
    // 隊伍：史努比帶頭，皮蛋拉雪橇（相機和蛋黃哥在上面），其他的在旁邊；薯餅在很後面
    const L = {snoopy: [-6.3, -.1], dog: [-8.0, 1.0], moodeng: [-4.9, 1.0], piggy: [-7.3, 2.5], nyanko: [-6.0, 2.3], dino: [-12.9, .1], platy: [-13.6, 2.0], sloth: [-19, .8]}; Object.keys(L).forEach(id => put(id, [L[id][0], Y, L[id][1]], 0));
    const SV = 1.15, sx = {x: -10.7}; sledAt([sx.x, Y, 1.0], PI / 2); { const e = A('egg'); e.par = sledM; e.p = [.0, f.sled.top + .38, .55]; e.rol = 1.38; e.yaw = -PI / 2 + .1; e.live = 1; e.jit = .35; } camSled(-1.05, 0);
    const pull = ev(dt => { if (f.walk.dog) sx.x = A('dog').p[0] - 2.7; sledAt([sx.x, Y, 1.0], PI / 2); const d = A('dog').p; f.sled.pull([d[0] - .35, Y + .42 + A('dog').up, d[2] + .1]); });
    const march = (k = 1) => { ['snoopy', 'dog', 'moodeng', 'piggy', 'nyanko', 'dino', 'platy'].forEach(id => walk(id, SV * k)); };
    march(); walk('sloth', SV * .62);
    cut({at: [-7.5, 7.6, -3], pit: -.03, w: 8.4, h: 6, sy: .5, r: 9, blur: .25, push: 0}); fade(0, 1.8); snd.score.play('town', {at: .4}); title(); await wait(2.6);
    const C = {at: [-7.4, 1.5, 1], pit: .13, yaw: -.12, w: 7.6, h: 4.8, sy: .56, r: 5, blur: .35, push: 0, fit: ['snoopy', 'piggy', 'dog', 'nyanko']}; f.follow = null; await cut(Object.assign({}, C, {at: [-4.6, 1.6, 1]}), 3.0); f.follow = () => [A('dog').p[0] + .9, 1.55, 1]; await wait(1.1);
    await say('snoopy', '報告，相機順利買到。'); await say('piggy', '花了我八個硬幣。'); await wait(.4); await say('dog', '汪……好重。');
    // 重的原因
    f.follow = null; cut({at: [sx.x + .4, .95, 1], pit: .12, w: 3.5, h: 2.4, sy: .56, r: 2, push: 0, fit: ['egg', 'piggy']}); f.follow = () => [sx.x + .5, .95, 1]; walk('piggy', SV * .75); A('piggy').p = [sx.x + .3, Y, 1.95]; await wait(.6); face('piggy', [sx.x, 0, .6], .2); await say('piggy', '蛋黃哥，你怎麼在上面？'); await wait(.25); await say('egg', '我幫忙壓著。'); stay('piggy'); palm(); await wait(.9);
    // 湯攤：鴨比停下來
    f.follow = null; const st = X.marks.stall || [-1.5, Y, -1.6]; stay('platy', 'piggy'); { const p = A('platy'); p.p = [st[0] + .2, Y, -.1]; p.yaw = PI - .7; p.pit = .06; const g = A('piggy'); g.p = [st[0] + 4.3, Y, .8]; g.yaw = -1.1; }
    ['snoopy', 'dog', 'moodeng', 'nyanko', 'dino'].forEach(id => stay(id)); A('snoopy').p = [st[0] + 7, Y, .5]; A('dog').p = [st[0] + 6.2, Y, 1.6]; A('dino').p = [st[0] + 9, Y, 0]; sx.x = st[0] + 3.9; ['egg', 'sloth', 'dog', 'dino', 'snoopy'].forEach(id => { A(id).vis = false; }); f.camOn = null; f.camAt = [0, -50, 0]; f.sled.nodes.forEach(n => { n.vis = false; }); pull();
    cut({at: [st[0] + 1.0, .95, .1], pit: .05, yaw: .08, w: 4.4, h: 3.5, sy: .6, r: 3}); await wait(.7); await pose(A('platy'), {yaw: PI - .2, pit: .12}, .4); await pose(A('platy'), {yaw: .85, pit: -.2}, .5); await say('platy', '這個湯可以游泳嗎？'); await hop(A('piggy'), [st[0] + 2.25, Y, .7], .5, {n: 3, h: .14, yaw: -1.0, v: .3}); await say('piggy', '不可以。'); await wait(.3);
    // 貓咪老師的餅乾
    { const n = A('nyanko'), m = A('moodeng'), ck = f.cookie; n.p = [3.0, Y, 2.2]; n.yaw = -.35; m.p = [4.5, Y, 1.7]; ck.k = 1; walk('nyanko', .7, {yaw: .5}); walk('moodeng', .7); cut({at: [4.0, .85, 1.8], pit: .1, w: 3.4, h: 2.4, sy: .56, r: 1.8, push: 0}); f.follow = () => [n.p[0] + .9, .85, 1.8]; await wait(.5); face('moodeng', 'nyanko', .15); await say('moodeng', '你在吃什麼！！'); await say('nyanko', '這是拍照要用的。'); await say('moodeng', '拍照哪需要餅乾！！'); snd.crunch(.7); ck.k = 0; tw(.8, t => { n.sq = t >= 1 ? 1 : 1 + Math.sin(t * PI * 7) * .05; }, E.lin); await wait(.5); await say('nyanko', '本大爺需要。'); f.follow = null; }
    // 薯餅：還在很後面，慢慢走
    stay(); { const s = A('sloth'); s.vis = true; s.p = [-7.6, Y, 1.1]; ['snoopy', 'dog', 'moodeng', 'nyanko', 'dino', 'platy', 'piggy', 'egg'].forEach(id => { A(id).vis = false; }); walk('sloth', .62); cut({at: [-6.6, 2.6, .6], pit: .07, yaw: .16, w: 6.6, h: 5.2, sy: .6, r: 4, push: 0, fit: ['sloth']}, 0); await wait(1.4); pose(s, {pit: -.16}, .8); await wait(1.5); await say('sloth', '等我一下喔。', {d: 2.0}); }
    await fade(1, .7); stay(); snd.score.dim(.5, .6);
  }

  /* ---------- 山坡頂：星星掉下來，大家坐上雪橇 ---------- */
  async function hilltop(){
    const X = go('lookout'), {snd, S, T} = f, h = X.marks.hook, s2 = f.star2; S.post.fade = [.03, .03, .07, 1]; loose(X, 0);
    put('snoopy', [1.25, Y, -1.9], -.1); put('dino', [-3.1, Y, -1.9], .3); put('dog', [-1.0, Y, -2.2], LOOK); put('moodeng', [2.75, Y, -.8], -.1); put('piggy', [.55, Y, -.5], .3); put('nyanko', [-2.7, Y, .4], .4); put('platy', [4.3, Y, .6], -.5); put('sloth', [-8.6, Y, .8], 1); sledAt([0, Y, -.9], PI); { const e = A('egg'); e.par = sledM; e.p = [0, f.sled.top + .38, .6]; e.rol = 1.38; e.yaw = PI + .1; e.live = 1; e.jit = .35; } camSled(-1.3, PI); A('snoopy').p = [1.9, Y, -1.7]; A('piggy').p = [1.5, Y, .5]; A('dog').p = [-1.75, Y, -.7];
    // 先看風景：山谷下面就是家
    cut({at: [0, 3.4, -4], pit: .03, w: 9.6, h: 7, sy: .56, r: 12, blur: .2, push: .02, fit: ['dog', 'dino', 'snoopy', 'moodeng', 'piggy']}); snd.score.dim(1, .5); fade(0, .9); await wait(2.0); await say('dog', '汪！我們家在下面！');
    cut({at: [-.1, 1.35, -1.6], pit: .12, w: 7.9, h: 4.8, sy: .56, r: 4, fit: ['dino', 'dog', 'snoopy', 'moodeng', 'piggy', 'nyanko']}); pose(A('dog'), {yaw: .5}, .3); jump(A('dino'), .22, .3); await say('dino', '我有一個計畫！坐雪橇下去！吼！'); face('piggy', 'dino', .2); await wait(.3); await say('piggy', '旁邊就有樓梯。'); await jump(A('moodeng'), .22, .28); await say('moodeng', '你怕喔！！'); face('piggy', 'moodeng', .2); await say('piggy', '等一下叫最大聲的就是你。'); await wait(.3);
    pose(A('dog'), {yaw: -1.2}, .2); await say('dog', '汪？薯餅呢？'); ['dino', 'piggy', 'nyanko', 'moodeng'].forEach(k => face(k, [-8, 0, 1], .3)); await say('egg', '還在路上。');
    // 薯餅走到掛旗下面，最中間那一顆鬆了
    const s = A('sloth'); s.p = [-6.4, Y, 2.3]; ['dog', 'dino'].forEach(k => { A(k).p[2] = -2.6; }); A('nyanko').p = [4.6, Y, -1.4]; cut({at: [-2.6, 2.3, 1.4], pit: .05, yaw: .1, w: 6.6, h: 5.2, sy: .6, r: 4, push: 0, fit: ['sloth']}); f.follow = () => [Math.max(-3.4, s.p[0] + 1.6), 2.3, 1.4]; await walkTo('sloth', h[0] - .15, 1.35, {yaw: .9}).then(() => 0); f.follow = null; 
    snd.score.stop(); await pose(s, {yaw: 0, pit: 0}, .5); let sw = 1; const wob = ev(() => loose(X, Math.sin(f.t * 5) * .22 * sw)); cut({at: [h[0], h[1] - .5, h[2]], pit: -.12, w: 3.0, h: 2.6, sy: .5, r: 2, push: .02}); snd.ding(1568, .06); await wait(1.3); sw = 2.2; await wait(.35); wob(); X.loose.vis = false; snd.score.play('star', {at: .02}); T.star.on = 'air';
    // 慢慢飄下來
    pose(s, {pit: -.22}, .9); cut({at: [h[0], 1.9, 1.9], pit: .02, w: 4.2, h: 3.8, sy: .56, r: 2.4, push: .02, fit: ['sloth']}); const z1 = s.p[2] + 1.15, dn = tw(4.6, t => { const q = [h[0] + Math.sin(t * PI * 3.2) * .55 * (1 - t * .7) - .15 * t, mix(h[1] - .1, Y + .32, t), mix(h[2], z1, sm(t))]; s2.p = q; s2.r = Math.sin(t * PI * 3.2) * .5; s2.y = Math.sin(t * PI * 2) * .5; s2.x = 0; if (!f.fast && Math.random() < .25) f.G.sprites.add(q[0], q[1], q[2], .5, GOLD, .22, 0, 1); }, E.lin); await wait(1.6); fit('sloth', 'star'); pose(s, {pit: .1}, 2.6); await dn; snd.tap(.2); snowPuff([s2.p[0], Y, s2.p[2]], 6, .35); await wait(.9); await say('sloth', '……掉下來了。', {d: 2.2});
    // 撿起來抱著，抬頭看缺掉的那一格
    { hugArms(f, .01); const a = s2.p.slice(); tw(.9, t => { hugArms(f, .85 * t); }, E.io); await tw(1.1, t => { const g = M4.pt(s.n.M, STARH); s2.p = [mix(a[0], g[0], t), mix(a[1], g[1], t) + Math.sin(t * PI) * .2, mix(a[2], g[2], t)]; s2.r = 0; s2.y = mix(s2.y, 0, t); }, E.io); T.star.on = 'hug'; } snd.ding(1318, .10); await pose(s, {pit: -.24}, .7); cut({at: [h[0], 2.35, 1.0], pit: .0, w: 5.4, h: 4.6, sy: .55, r: 4, fit: ['sloth']}); await wait(.7); await say('sloth', '我想把它放回去。'); await pose(s, {sq: 1.09, pit: -.28}, .7); await wait(.5); await pose(s, {sq: 1, pit: 0}, .3);
    A('piggy').p = [h[0] + 3.4, Y, 2.5]; fit('sloth', 'piggy'); await hop(A('piggy'), [h[0] + 1.5, Y, 2.45], .7, {n: 4, h: .14, yaw: -.8, v: .3}); await wait(.7); await say('piggy', '太高了啦。先帶回家。'); pose(s, {yaw: .4, pit: .06}, .4); await wait(.4); await say('sloth', '那我要練習舉高高。', {d: 2.4}); nod('piggy'); await wait(.5);
    await ride(X);
  }
  const STARH = [0, .52, .74];                                            // 抱著星星：薯餅自己的座標
  const loose = (X, r) => { const h = X.marks.hook; X.loose.vis = true; X.loose.M = M4.trs([h[0] + Math.sin(r) * .3, h[1], h[2]], 0, 0, r); };
  // 抱著的星星（js/ny26.js 的 starTick 會叫）
  const starHug = () => M4.mul(A('sloth').n.M, M4.trs([STARH[0], STARH[1], STARH[2]], 0, -.10, Math.sin(f.t * 1.6) * .03, .86));

  /* ---------- 滑雪橇：0–4 秒往前倒、4–22 衝下去、22–26 飛起來、26 撞進雪堆（配樂 sled 的秒數） ---------- */
  async function ride(X){
    const {snd, S} = f, T0 = {}; clear(); X.loose.vis = false; f.T.star.on = 'hug'; hugArms(f, .85); sledAt([0, Y, -.6], PI); sit(IDS.filter(k => k !== 'sloth')); { const s = A('sloth'); s.par = null; s.p = [.25, Y, 2.9]; s.yaw = PI - .5; } camSled(-.2, PI); f.camOn = null; f.camAt = [0, -50, 0]; A('snoopy').hat = 1;
    // 從山谷那邊看牠們的臉
    const FR = {at: [0, 1.6, -1.6], yaw: PI, pit: .06, w: 5.6, h: 4.2, sy: .55, r: 3.8, push: .01}; cut(FR); await wait(.6); await say('platy', '我坐到誰了？'); await wait(.2); await say('egg', '我。'); await say('snoopy', '全體繫好安全帶。'); await say('piggy', '這個沒有安全帶。');
    { const s = A('sloth'); cut({at: [0, 1.9, -.2], yaw: PI - .35, pit: .12, w: 5.8, h: 3.8, sy: .56, r: 3.6}); await hop(s, [.12, f.sled.top + .5, .95], 1.1, {n: 1, h: .5, yaw: PI, v: .6}); snd.thud(.6); s.par = sledM; const q = SEAT.sloth; s.p = [q[0], f.sled.top + q[1], q[2]]; s.yaw = 0; s.live = 1; await wait(.3); await say('sloth', '我好了。'); }
    // ---- 從這裡開始跟著音樂 ----
    snd.score.play('sled', {at: .02}); const t0 = f.t, till = t => wait(Math.max(0, t0 + t - f.t)); cut({at: [0, 1.2, -2.4], yaw: PI - .5, pit: .14, w: 5.6, h: 3.8, sy: .55, r: 4, push: .03}); const cr = [0, 1, 2]; cr.forEach(i => till(.4 + i * .95).then(() => snd.creak && snd.creak(.5 + i * .2)));
    tw(4.0, t => { const u = t * t * t; sledAt([0, Y + .02 - u * .5, -.6 - 3.4 * u], PI, .42 * Math.max(0, (t - .45) / .55) ** 1.6, Math.sin(t * PI * 5) * .015); }, E.lin); till(1.0).then(() => say('piggy', '等一下，好像在動。', {keep: .1, d: 2.0})); await till(4.0);
    const R = go('ride'); f.sway = .17; f.T.star.on = 'hug'; hugArms(f, .85); sledAt([0, Y, 0], 0); sit(); A('snoopy').hat = 1; f.follow = null; R.v = 11; let lean = 0, lt = 0, air = 0;
    const phys = ev(dt => { lean += (lt - lean) * Math.min(1, dt * 4); const j = CALM ? 0 : (1 - Math.min(1, air * 9)) * R.v / 24; sledAt([lean * 1.1, Y + air + Math.abs(Math.sin(f.t * 13)) * .05 * j, 0], lean * .16, -air * .07 + Math.sin(f.t * 9) * .02 * j, -lean * .14 + Math.sin(f.t * 11) * .015 * j); IDS.forEach((id, i) => { const a = A(id), q = SEAT[id], w = Math.sin(f.t * (7 + i % 3) + i * 1.7); a.up = Math.max(0, w) * .09 * j + Math.max(0, air - .3) * .05 * (1 + (i % 3) * .5); a.rol = (id === 'egg' ? 0 : -lean * .22) + w * .045 * j; a.pit = (K.PIT[id] || 0) - .07 * j; }); if (air < .05 && !f.fast) for (let i = 0; i < 2; i++) f.fxs.length < 300 && f.fxs.push({a: f.t, d: .5 + Math.random() * .4, p: [(Math.random() < .5 ? -1 : 1) * (.8 + Math.random() * .4) + lean, Y + .05, -.6 - Math.random() * 1.4], v: [(Math.random() - .5) * 3, 1.5 + Math.random() * 2.4, -R.v * .55], g: 6, dr: .8, s: .14 + Math.random() * .2, c: [.93, .96, 1], al: .7, k: 0, ad: 0, r: 0, vr: 0}); });
    snd.whoosh(1.2, .3); tw(3.0, t => { R.v = mix(11, 23, t); }, E.out); const line = (t, id, s, d = 1.5, o) => till(t).then(() => { if (!f.dead) say(id, s, Object.assign({keep: .1, d}, o)); });
    line(4.5, 'moodeng', '啊啊啊啊！！', 2.0, {big: 1}); line(6.9, 'dino', '計畫很成功！吼！', 1.7); line(9.4, 'snoopy', '王牌飛行員，穩住。', 1.7); line(12.8, 'dog', '汪汪汪！', 1.2); line(14.5, 'piggy', '前面有樹！前面有樹！', 1.7); line(17.2, 'egg', '好涼。', 1.3); line(19.6, 'platy', '咦，飛起來了？', 1.8);
    cut({at: [0, 1.6, .4], pit: .13, w: 5.7, h: 4.2, sy: .55, r: 3.4, blur: .55, push: 0}); await till(8.9);
    lt = .6; cut({at: [0, 1.4, .2], yaw: 1.15, pit: .1, w: 6.6, h: 4.2, sy: .58, r: 4, blur: .5, push: 0, roll: .07}); await till(12.4);
    lt = -.7; cut({at: [0, 1.0, 1.2], pit: .1, yaw: -.16, w: 3.7, h: 2.7, sy: .55, r: 2.4, blur: .6, push: 0, fit: ['dog']}); await till(14.3); cut({at: [0, 1.9, 3], yaw: PI, pit: .34, w: 6.6, h: 5, sy: .5, r: 7, blur: .3, push: 0}); lt = 1; await till(15.5); lt = -1; await till(16.8); lt = .2;
    cut({at: [0, 1.05, .9], pit: .1, yaw: .2, w: 3.9, h: 2.9, sy: .55, r: 2.6, blur: .6, push: 0}); await till(19.2); lt = 0; cut({at: [0, 1.3, .2], yaw: .75, pit: .06, w: 6.0, h: 4.2, sy: .57, r: 4, blur: .5, push: 0}); await till(22);
    // 飛起來：一下子安靜，慢慢的
    f.sway = 0; snd.whoosh(.6, .1); tw(4.0, t => { air = Math.sin(Math.min(1, t * 1.02) * PI * .86) * 3.1; }, E.lin); tw(.5, t => { R.v = mix(23, 5.5, t); }); cut({at: [0, 3.3, 0], yaw: .5, pit: -.12, w: 6.4, h: 5, sy: .56, r: 5, blur: .4, push: 0}, .5); f.follow = () => [0, 1.4 + air * .92, 0]; await till(23.1); say('sloth', '好安靜喔。', {keep: .1, d: 2.0}); await till(25.6); fade(1, .38, [.93, .95, 1]); await till(26);
    phys(); f.sway = 0; f.follow = null; snd.thud(1.3); snd.snow && snd.snow(1.4); f.buzz && f.buzz(30); await crash();
  }

  /* ---------- 撞進家門口的雪堆，一隻一隻冒出來 ---------- */
  async function crash(){
    const X = go('home'), {snd, S, T} = f, P = X.marks.pile, up = (id, dx, y, dz, yaw = 0) => { const a = put(id, [P[0] + dx, Y - 2.4, P[2] + dz], yaw); a.y1 = y; return a; }; X.pileSet(1); X.lamps.forEach(l => { l.v = 1; }); X.door(0); hugArms(f, .85); T.star.on = 'hug'; S.post.fade = [.93, .95, 1, 1];
    const G = {moodeng: [-1.45, .95, .75], piggy: [.45, 1.42, 1.75], dino: [-2.3, .55, -.2], snoopy: [1.45, .95, .55], dog: [-.55, .95, 1.75], platy: [2.6, .45, .2], nyanko: [-.35, 1.75, .85]}; Object.keys(G).forEach(id => up(id, ...G[id])); up('sloth', .3, 1.0, -.1); IDS.forEach(id => { A(id).vis = id !== 'egg' ? true : false; }); sledAt([P[0] + 1.6, Y + 1.55, P[2] - .9], .5, -1.0, .3);
    const W = {at: [P[0], 1.45, P[2]], pit: .13, w: 7.0, h: 4.8, sy: .57, r: 5, blur: .3, push: .01}; cut(W); for (let i = 0; i < 5; i++) snowPuff([P[0] + (hs(i) - .5) * 4, 1.6, P[2] + .8], 12, 1.5); f.shk = {a: .09, d: .5, t: f.t + .5}; fade(0, .6, [.93, .95, 1]); await wait(2.6);
    const pop = async (id, o = {}) => { const a = A(id), y0 = a.p[1], y1 = Y + G[id][1]; snd.pop(.6); snowPuff([a.p[0], y1 + .5, a.p[2] + .3], 10, .8); await tw(.34, t => { a.p[1] = mix(y0, y1, t); a.sq = 1.08; }, E.back); a.sq = 1; };
    await pop('moodeng'); snd.score.play('pile', {at: .25}); await wait(.3); await say('moodeng', '我才沒有叫！！'); await pop('piggy'); face('piggy', 'moodeng', .15); await say('piggy', '整座山都聽到了。'); pop('dog'); await wait(.2); pop('nyanko'); await wait(.25); await pop('dino'); fit('dino', 'piggy'); await say('dino', '到家了！計畫成功！吼！'); face('piggy', 'dino', .2); await say('piggy', '你這個叫做撞到。');
    // 相機頂在史努比頭上
    pop('platy'); { const y = A('snoopy'); f.camOn = () => { const p = y.top(-.06); return [[p[0], p[1], p[2]], .15]; }; cut({at: [P[0] + 1.5, 1.9, P[2] + .5], pit: .1, w: 3.7, h: 2.8, sy: .56, r: 2}); await pop('snoopy'); await wait(.3); await say('snoopy', '相機平安。'); }
    { const e = lie('egg', [P[0] - .1, Y + 2.05, P[2] + .35], .1); e.vis = true; cut({at: [P[0], 2.0, P[2] + .6], pit: .12, w: 3.6, h: 2.8, sy: .58, r: 2}); await wait(.6); await say('egg', '雪很軟。'); }
    // 最後冒出來的是星星，下面才是薯餅
    cut({at: [P[0] + .2, 1.7, P[2] + .6], pit: .1, w: 4.2, h: 3.4, sy: .58, r: 2.6}); { const s = A('sloth'), sl = f.star2; e2(); function e2(){ const e = A('egg'); hop(e, [P[0] - 1.2, Y + 2.0, P[2] + .5], .5, {n: 1, h: .1, quiet: 1}); } s.p = [P[0] + .35, Y - 1.6, P[2] + .9]; T.star.on = 'air'; sl.r = sl.y = sl.x = 0; const sy = {y: .9}, hold = ev(() => { sl.p = [s.p[0] - .1, sy.y, s.p[2] + .5]; }); await tw(1.6, t => { sy.y = mix(1.0, 2.35, t); sl.r = Math.sin(t * PI * 3) * .12; }, E.io); snd.ding(1568, .1); await wait(.7); snowPuff([s.p[0], 1.8, s.p[2] + .4], 8, .5); await tw(1.4, t => { s.p[1] = mix(Y - 1.6, Y + 1.05, t); }, E.io); await wait(.4); hold(); { const a = sl.p.slice(); await tw(.6, t => { const g = M4.pt(s.n.M, STARH); sl.p = V.mix(a, g, t); }, E.io); } T.star.on = 'hug'; } await say('sloth', '星星也平安。', {d: 2.2}); ['piggy', 'dog'].forEach(k => face(k, 'sloth', .2)); await wait(.5);
    // 進門
    { f.camOn = null; const D = X.marks.door; clear(); IDS.forEach(id => { A(id).vis = false; }); X.pileSet(.35); hugArms(f, .85); T.star.on = 'hug'; f.sled.nodes.forEach(n => { n.vis = true; }); const Q = ['dog', 'dino', 'moodeng', 'nyanko', 'snoopy', 'platy', 'piggy']; Q.forEach((id, i) => { const a = put(id, [D[0] + 1.7 + i * 1.15, Y, D[2] + .9 + (i % 2) * .8], -1.2); if (FLAT.includes(id)) a.yaw = -.3; a.vis = true; }); const s = put('sloth', [D[0] + 9.3, Y, D[2] + 1.6], -1); s.vis = true; lie('egg', [D[0] + 4.2, Y, D[2] + 2.9]).vis = true;
      cut({at: [D[0] + 1.7, 1.75, D[2] + .6], pit: .1, yaw: .12, w: 6.6, h: 4.8, sy: .57, r: 5}); snd.open && snd.open(); tw(.8, t => X.door(t), E.io); await wait(.7); const inn = async (id, dl) => { await wait(dl); const a = A(id); await hop(a, [D[0], Y, D[2] + .5], .3 + Math.abs(a.p[0] - D[0]) * .16, {h: .22, v: .4, yaw: FLAT.includes(id) ? -.2 : -1.2}); if (!FLAT.includes(id)) pose(a, {yaw: PI}, .15); await hop(a, [D[0], Y, D[2] - 2.2], .5, {n: 2, h: .15, v: .3}); a.vis = false; }; Q.slice(0, 6).forEach((id, i) => inn(id, i * .3)); roll2(D); await wait(1.7); cut({at: [D[0] + 1.9, 1.5, D[2] + .8], pit: .1, w: 5.2, h: 3.8, sy: .57, r: 4, fit: ['piggy', 'sloth']}); { const g = A('piggy'); g.p = [D[0] + 1.0, Y, D[2] + .7]; g.yaw = .8; s.p = [D[0] + 4.6, Y, D[2] + 1.0]; s.yaw = -.9; walk('sloth', -.8, {yaw: -1}); } await wait(1.0); await say('piggy', '進來啦，要拍照了。'); await say('sloth', '好。', {d: 1.6}); }
    snd.score.stop(); await fade(1, .8); stay(); leave();
  }
  const roll2 = D => { const e = A('egg'); return tw(2.2, t => { e.p = [mix(D[0] + 4.2, D[0] + .2, t), Y + .43, mix(D[2] + 2.9, D[2] + .4, t)]; e.rol = 1.38 + t * PI * 2.6; }, E.io).then(() => { e.vis = false; }); };

  /* ================= 第五幕：把今天帶到明年（外面） ================= */
  async function outdoors(){ await lane(); await haul(); await fireworks(); }

  /* ---------- 互動四：把路燈點亮 ----------
     走到哪、點到哪。五盞都要你點，點路燈附近就可以；沒點就一直等，不會怎樣 */
  const CHIME = [587, 740, 880, 1175, 1480];
  async function lane(){
    const X = go('home'), {snd, S, T} = f, D = X.marks.door, s = A('sloth'), p = A('piggy'); H.hold(); X.pileSet(0); X.door(0); X.lamps.forEach(l => { l.v = 0; }); S.post.fade = [.03, .03, .07, 1]; IDS.forEach(id => { A(id).vis = id === 'sloth' || id === 'piggy'; }); put('sloth', [D[0], Y, D[2] - 1.9], 0); put('piggy', [D[0] + .1, Y, D[2] - 1.4], 0);
    if (snd.score.mode !== 'carry') snd.score.play('carry', {at: .2}); cut({at: [D[0] + .7, 1.6, D[2] + .4], pit: .1, w: 5.4, h: 4.2, sy: .57, r: 4, push: .01}); await fade(0, .9); snd.open && snd.open(); await tw(.9, t => X.door(t), E.io); await hop(p, [D[0] + 1.0, Y, D[2] + .9], .9, {n: 5, h: .12, v: .3, yaw: .2}); await walkTo('sloth', D[2] + .8, 1.5, {ax: 2, yaw: 0}); await pose(s, {yaw: .3}, .4); await wait(.3);
    cut({at: [D[0] + 1.0, 1.25, D[2] + .9], pit: .1, w: 3.5, h: 2.7, sy: .56, r: 1.8, blur: .7, fit: ['sloth', 'piggy']}); await say('sloth', '好暗喔。'); await say('piggy', '大家都關燈，等著看煙火。'); await wait(.4); pose(p, {yaw: 1.2}, .3); pose(s, {yaw: 1.0}, .5); await wait(.3);
    // 三組悄悄話，五盞燈共用，講過的不重複
    const pool = shuffle([
      [() => say('sloth', '火腿，你走好快。'), () => say('piggy', '我才走三步。'), .6],
      [() => face('piggy', 'sloth', .2), () => say('piggy', '書重不重？'), () => say('sloth', '不重。'), .7, () => say('sloth', '可是裡面有很多。'), .4],
      [() => say('sloth', '雪會講話。'), .3, () => say('piggy', '那是你踩到的聲音。'), .4, () => say('sloth', '喔。'), .3]]), used = [];
    const bits = () => [...pool.filter(q => !used.includes(q)).map(q => [() => { used.push(q); return wait(.05); }, ...q]), [1]];
    const TALK = {1: async () => { await say('sloth', '亮了。'); await say('piggy', '有人幫我們開燈。'); }, 2: async () => { pose(s, {yaw: 0, pit: -.08}, .4); await say('sloth', '謝謝。', {d: 1.9}); }, 3: async () => { await say('sloth', '明年也有燈嗎？'); await say('piggy', '有啊，一樣這幾盞。'); }};
    let zx = D[0] + 1.0; f.follow = null;
    for (let i = 0; i < 5; i++){
      const l = X.lamps[i], q = l.p; cut({at: [mix(zx, q[0], .62), 2.1, .2], pit: .1, yaw: -.10, w: Math.max(5.6, (q[0] - zx) * 1.18 + 2.2), h: 5.0, sy: .56, r: 5, blur: .35, push: 0}, i ? 1.0 : 1.2); await wait(i ? .7 : 1.0); f.held = 0; let hit = 0, no = -9;
      f.onTap = (x, y) => { const v = f.G.proj(S, q); if (!v) return; const d = Math.hypot(v[0] * f.W - x, v[1] * f.H - y); if (d < Math.max(96, Math.min(f.W, f.H) * .3)) hit = 1; else no = f.t; };
      const off = ev(() => { const t = f.t, g = .5 + .5 * Math.sin(t * 2.4), b = t - no < .7 ? 1.7 : 1, X3 = f.G.sprites; X3.add(q[0], q[1], q[2] + .15, .62 + .1 * g, [1, .80, .46], (.16 + .14 * g) * b, 0, 1); X3.add(q[0], q[1], q[2] + .15, .34 + .22 * ((t * .5) % 1), [1, .9, .7], .5 * (1 - (t * .5) % 1) * b, 5, 1); });
      await K.ask('點亮路燈', {loop: 3, first: 9, gap: 6, ok: () => hit || f.held, bits: bits()}); off(); f.onTap = null; f.held = 0; f.buzz && f.buzz(10); snd.ding(CHIME[i], .16); snd.tap(.4); tw(.7, t => { l.v = t; }, E.back); f.burst && f.burst([q[0], q[1], q[2] + .3], 7, [1, .86, .5], .5, .5);
      const to = q[0] - .2; await wait(.35); await all([walkTo('sloth', to - .55, 1.75, {yaw: .95}), walkTo('piggy', to + .55, 1.72, {yaw: 1.0})]); zx = to; if (TALK[i]){ await cut({at: [zx, 1.35, .6], pit: .1, w: 3.8, h: 3.0, sy: .57, r: 2, blur: .65}, .6); await TALK[i](); pose(s, {yaw: .9, pit: 0}, .3); }
    }
    // 回頭看：一整排都亮了
    cut({at: [X.lamps[2].p[0] + 1.5, 2.4, -.6], yaw: .62, pit: .10, w: 9.5, h: 6.4, sy: .56, r: 12, blur: .25, push: 0}); walk('sloth', 1.1, {yaw: 1}); walk('piggy', 1.1, {yaw: 1}); await wait(2.6); await fade(1, .6); stay();
  }

  /* ---------- 大家在山坡下等，一起拉上去 ---------- */
  async function haul(){
    const X = go('home'), {snd, S} = f, F0 = X.marks.foot, s = A('sloth'), p = A('piggy'), x = F0[0] - 2.6; H.hold(); X.lamps.forEach(l => { l.v = 1; }); X.pileSet(0); X.door(0); S.post.fade = [.03, .03, .07, 1];
    sledAt([x + .4, Y, .6], PI / 2 - .25); put('egg', [0, 0, 0]); { const e = A('egg'); e.par = sledM; e.p = [0, f.sled.top + .38, .9]; e.rol = 1.38; e.yaw = -PI / 2 + .3; e.live = 1; e.jit = .35; } put('dog', [x + 3.0, Y, 1.0], -.7); put('dino', [x + 2.7, Y, -1.0], -.4); put('moodeng', [x + .2, Y, -1.2], -.2); put('snoopy', [x + 1.6, Y, -1.4], -.2); put('platy', [x - 2.0, Y, -1.2], .5); put('nyanko', [x + 1.9, Y, 2.0], -.6); put('sloth', [x - 5.4, Y, 1.4], 1); put('piggy', [x - 4.3, Y, 1.6], 1); walkTo('sloth', x - 1.75, 1.6, {yaw: .9}); walkTo('piggy', x - .7, 1.6, {yaw: .9});
    cut({at: [x + .75, 1.6, .4], pit: .12, w: 8.0, h: 5.2, sy: .56, r: 5, fit: ['moodeng', 'dog', 'dino', 'nyanko']}); await fade(0, .6); await wait(1.5); await jump(A('moodeng'), .22, .28); await say('moodeng', '我才沒有在等你們！！'); jump(A('dog'), .22, .28, 2); await say('dog', '汪！上來！'); face('piggy', 'egg', .2); cut({at: [x + .1, 1.05, .9], pit: .12, w: 4.4, h: 3.0, sy: .56, r: 2.6, fit: ['piggy', 'egg', 'sloth']}); await say('piggy', '蛋黃哥，你又在上面。'); await say('egg', '我幫忙壓著。'); await wait(.5); await say('piggy', '……那我也壓一下。'); await hop(p, [x + .9, Y + f.sled.top, .75], .4, {n: 1, h: .4, yaw: .6, v: .4}); snd.coin(.4); await wait(.5); await fade(1, .5);
    // 往上拉：側面，月亮在後面
    const R = go('ride'); H.hold(); S.post.fade = [.03, .03, .07, 1]; R.v = -1.7; R.snow = .8; const roll = .16; sledAt([0, Y, .6], PI); { const q = f.sled.top; [['egg', [.1, q + .38, 1.2]], ['piggy', [-.35, q, .55]], ['sloth', [.05, q + .1, -.7]]].forEach(([id, c]) => { const a = A(id); a.par = sledM; a.p = c; a.yaw = 0; a.live = 1; }); A('egg').rol = 1.38; }
    const T = {dino: [-.9, -3.4], dog: [.75, -3.1], platy: [.2, -5.0], moodeng: [.9, 4.0], snoopy: [-1.0, 3.5], nyanko: [2.0, 2.0]}; Object.keys(T).forEach(id => { put(id, [T[id][0], Y, T[id][1]], FLAT.includes(id) ? -.42 : PI); f.walk[id] = {v: 0, k: hs(IDS.indexOf(id)), ax: 2}; }); const st = ev(dt => { Object.keys(T).forEach(id => { const w = f.walk[id]; if (w){ const k0 = Math.floor(w.k); w.k += dt * (id === 'nyanko' ? 3.2 : id === 'dog' ? 2.4 : 1.7); if (Math.floor(w.k) !== k0) snd.step(.3); } }); const d = A('dino').p; f.sled.pull([-.05, Y + .7, -2.6]); sledAt([0, Y + Math.abs(Math.sin(f.t * 2.2)) * .02, .6 + Math.sin(f.t * 3.4) * .05], PI, 0, Math.sin(f.t * 1.7) * .012); });
    cut({at: [0, 1.9, -.2], yaw: 1.25, pit: .06, w: 9.4, h: 6.4, sy: .60, r: 8, blur: .25, push: 0, roll, fit: ['dino', 'dog', 'sloth', 'egg', 'moodeng', 'snoopy', 'nyanko']}); await fade(0, .6); await wait(2.4); await say('dino', '一、二，拉！吼！'); cut({at: [1.2, 1.15, 1.2], yaw: 1.25, pit: .08, w: 5.4, h: 3.8, sy: .56, r: 5, blur: .3, push: 0, roll: roll * .6, fit: ['nyanko', 'piggy', 'sloth']}, 1.1); await wait(.7); hop(A('nyanko'), A('nyanko').p.slice(), .5, {n: 2, h: .22, v: .3, yaw: 1.35}); await say('nyanko', '本大爺負責加油。'); A('nyanko').p = [.2, Y, 4.8]; A('nyanko').yaw = PI; cut({at: [0, 1.3, .4], yaw: 2.05, pit: .12, w: 4.6, h: 3.4, sy: .56, r: 3, blur: .5, push: 0}); await wait(.6); await say('sloth', '好像在飛，慢慢的。', {d: 2.4}); await wait(.4); snd.score.dim(.25, 1.2); await fade(1, .7); st(); stay();
  }

  /* ---------- 煙火：山坡頂 ----------
     背影從後面拍；臉從山谷那邊拍。位置各一組，換鏡頭的時候才換 */
  const BK = {dino: [-3.05, -2.0], moodeng: [-1.62, -2.25], sloth: [.02, -1.7], snoopy: [1.72, -2.2], platy: [3.25, -1.75], dog: [-2.25, -.55], nyanko: [-.95, -.75], piggy: [1.02, -1.0], egg: [2.15, -.75]};
  const FT = {dino: [-2.75, -.2], moodeng: [-1.75, -1.2], sloth: [.02, -1.4], snoopy: [1.62, -1.2], platy: [2.95, -.5], dog: [-2.35, -2.1], nyanko: [-.92, -2.35], piggy: [1.0, -2.2], egg: [2.1, -2.2]};
  const seats = (Q, bk) => IDS.forEach(id => { const q = Q[id], a = A(id); a.vis = true; if (id === 'egg') lie('egg', [q[0], Y, q[1]], LOOK); else { a.p = [q[0], Y, q[1]]; a.yaw = FLAT.includes(id) ? LOOK : LOOK + (id === 'dino' ? -.15 : id === 'platy' ? .2 : 0); } if (FLAT.includes(id)) back(id); });
  async function fireworks(){
    const X = go('lookout'), {snd, S, T} = f, s = A('sloth'), p = A('piggy'), h = X.marks.hook; H.hold(); X.loose.vis = false; X.moon = 1; f.fwLight = 1; X.snow = .55; S.post.fade = [.03, .03, .07, 1]; f.sky.v = f.sky.to = 0; seats(BK); s.p = [-1.2, Y, 5.4]; p.p = [.2, Y, 5.2]; ['moodeng', 'snoopy', 'dog', 'nyanko', 'egg'].forEach(k => { A(k).p[0] *= .8; });
    snd.score.play('hill', {at: .3}); const WD = {at: [0, 3.15, -2.6], pit: .03, w: 8.6, h: 7, sy: .60, r: 12, blur: .22, push: .008, fit: IDS.filter(k => k !== 'sloth' && k !== 'piggy')}; cut(Object.assign({}, WD)); WD.fit = IDS; await fade(0, 1.1); await wait(1.2); await say('moodeng', '看得到了！！');
    // 薯餅和火腿走過來，抬頭看到缺的那一格
    await all([walkTo('sloth', 1.2, 1.6, {ax: 2, yaw: PI}), walkTo('piggy', .9, 1.6, {ax: 2, yaw: PI})]); s.yaw = PI; cut({at: [h[0] - .2, 2.6, .9], pit: -.03, yaw: .06, w: 6.0, h: 5.0, sy: .56, r: 4, fit: ['sloth', 'piggy']}); await pose(s, {pit: -.2}, .6); await wait(.4); await say('sloth', '這裡少一顆。'); face('piggy', 'sloth', .3); await wait(.2); await say('piggy', '在你書上啊。'); await pose(s, {pit: .12}, .5); await wait(.7); await say('sloth', '對喔。', {d: 1.7});
    // 其他的往旁邊挪，留出兩個位置
    cut({at: [0, 1.9, -1.2], pit: .12, w: 7.6, h: 5.2, sy: .57, r: 7, blur: .25, fit: IDS.filter(k => k !== 'sloth' && k !== 'piggy')}); ['moodeng', 'snoopy', 'dog', 'nyanko', 'egg'].forEach((k, i) => wait(i * .08).then(() => { const q = BK[k]; hop(A(k), [q[0], k === 'egg' ? A(k).p[1] : Y, q[1]], .4, {n: 1, h: .12, v: .3}); })); await wait(.5); p.yaw = PI; walkTo('piggy', BK.piggy[1], 1.5, {ax: 2, yaw: PI}); pose(p, {p: [BK.piggy[0], Y, .9]}, .4); s.pit = 0; pose(s, {p: [BK.sloth[0], Y, 1.2]}, .4); await wait(.42); await walkTo('sloth', BK.sloth[1], 1.45, {ax: 2, yaw: PI}); p.p = [BK.piggy[0], Y, BK.piggy[1]]; await wait(.3); pose(s, {sq: .93}, .2).then(() => pose(s, {sq: 1}, .3)); await wait(.6);
    // 看著下面的家
    seatsF(); cut({at: [1.0, 1.1, -1.6], yaw: PI + .06, pit: .06, w: 5.6, h: 3.6, sy: .55, r: 3, blur: .6, fit: ['platy', 'piggy', 'sloth', 'snoopy']}); A('platy').p = [2.35, Y, -1.0]; await wait(.7); await say('platy', '我們家變好小喔。'); await say('piggy', '有開燈的那間。'); await wait(.2); await say('sloth', '燈沒有關。'); await say('piggy', '留著啊，等一下要回去。'); await wait(1.3);
    // 倒數（這一段的台詞是定稿）
    seats(BK); cut(WD); f.sky.c = [.6, .7, 1]; f.sky.to = .4; snd.boom(.15); await wait(.9); await say('piggy', '來喔，三！', {big: 1}); const hey = (t, k) => { IDS.forEach(q => { if (q !== 'sloth' && q !== 'egg') jump(A(q), k, .3); }); return all(['dino', 'snoopy', 'platy'].map((q, i) => say(q, t, {big: 1, mute: i > 0, d: .95, gap: .05}))); }; await hey('二！', .14); snd.score.dim(.15, .5); await hey('一！', .22);
    // 第一發開在掛旗缺掉的那一格
    cut({at: [h[0], h[1] - .75, h[2]], pit: -.17, w: 5.6, h: 4.8, sy: .52, r: 5, blur: .12, push: .02}); await wait(.06);
    { const Z = X.marks.sky.z, e = H.eye(), k = (Z - e[2]) / (h[2] - e[2]); firework({x: e[0] + (h[0] - e[0]) * k, y: e[1] + (h[1] - .1 - e[1]) * k, R: 1.25, n: 130, c: 0, up: .5, near: .95, star: 1}); } await wait(.5); snd.score.play('sky', {at: .02}); await wait(1.7); cut(WD); let off = show(.5, {near: .5}); IDS.forEach((k, i) => { if (k !== 'sloth' && k !== 'egg') wait(i * .06).then(() => jump(A(k), .32, .34, 2)); }); const UP = Object.assign({}, WD, {at: [0, 5.2, -3], w: 10.4, h: 9.4, push: 0}), tall = f.W / f.H < .8, DF = (id, a, b, o) => dollFire(id, ...(tall ? b : a), o); cut(UP, 2.0); tw(2.0, t => { X.moon = 1 - t; }); await wait(1.7); off(); f.fwMax = 2;
    // 誰喊新年快樂，就開誰的樣子
    await wait(.5); wait(.7).then(() => { f.fwMax = 1; }); DF('dog', [.17, .17, .148], [.27, .31, .13], {life: 3}); await say('dog', '新年快樂！汪！'); DF('dino', [.83, .17, .148], [.73, .23, .13], {life: 3}); await say('dino', '新年快樂！吼！'); DF('moodeng', [.5, .17, .148], [.29, .15, .13], {life: 3.2}); jump(A('moodeng'), .35, .3, 2); await say('moodeng', '新年快樂！！'); await wait(2.0);
    // 臉被照亮
    f.fwMax = 4; off = show(.55, {near: .55}); seatsF(); cut({at: [0, 1.25, -1.4], yaw: PI, pit: .05, w: 7.0, h: 4.4, sy: .56, r: 5, blur: .4, push: .012, fit: IDS}); pose(s, {pit: -.14}, .8); ['dog', 'nyanko', 'piggy'].forEach(k => pose(A(k), {pit: (K.PIT[k] || 0) - .14}, .6)); await wait(3.4); cut({at: [.35, .95, -1.7], yaw: PI + .05, pit: .06, w: 3.2, h: 2.4, sy: .55, r: 2, blur: .7, push: .012}); await wait(3.2); off(); seats(BK); cut(UP); f.fw = []; f.fwMax = 2; await wait(.35);
    // 其他的一隻一隻開，最後是薯餅和火腿一起
    [['snoopy', [.2, .17, .148], [.27, .17, .13]], ['platy', [.68, .17, .148], [.73, .3, .13]], ['nyanko', [.36, .17, .148], [.27, .32, .13]], ['egg', [.82, .17, .148], [.73, .17, .13]]].forEach((q, i) => wait([0, .4, 2.75, 3.15][i]).then(() => DF(...q, {life: 3}))); await wait(5.7); DF('sloth', [.33, .175, .16], [.27, .22, .14], {life: 4.6, near: .8}); wait(.45).then(() => DF('piggy', [.67, .175, .16], [.74, .22, .14], {life: 4.6, near: .8})); await wait(3.4); snd.score.dim(.22, 1.4); await wait(2.4); f.fwMax = 0;
    // 「……一。」
    seatsF(); s.pit = -.05; cut({at: [.1, 1.05, -1.5], yaw: PI - .06, pit: .07, w: 3.2, h: 2.6, sy: .55, r: 2, blur: .75, push: .01, fit: ['sloth']}); snd.score.dim(.0, .3); await wait(.9); await say('sloth', '……一。', {d: 2.0}); snd.score.stop();
    ['piggy', 'nyanko', 'dog'].forEach(k => face(k, 'sloth', .22)); await wait(1.3); cut({at: [0, 1.2, -1.3], yaw: PI, pit: .09, w: 7.0, h: 4.3, sy: .55, r: 5, blur: .35, fit: IDS}); ['dino', 'platy'].forEach(k => face(k, 'sloth', .3)); FLAT.forEach(k => { pose(A(k), {yaw: LOOK + clamp((A(k).p[0] - s.p[0]) * .22, -.4, .4)}, .25); }); await wait(.6); snd.score.play('tag', {at: .02}); palm(); await wait(1.5); const ha = laugh(3.0, 1, IDS.filter(k => k !== 'sloth')); firework({c: 0, near: .5}); pose(s, {rol: .12}, .4); await wait(1.4); pose(s, {rol: -.06}, .5); await ha;
    // 最後：懷裡的小書，星星映著煙火
    s.rol = 0; const sh2 = show(1.1, {near: .28}), gl = ev(() => { const q = M4.pt(T.star.s.M, [0, 0, .1]), v = f.sky.v; f.G.sprites.add(q[0], q[1], q[2] - .06, .30 + .1 * v, f.sky.c.map(c => mix(1, c, .6)), .06 + .16 * v, 2, 1, f.t * .2); }); snd.score.play('last', {at: .4}); cut({at: [s.p[0], .92, s.p[2] - .2], yaw: PI + .05, pit: .09, w: 2.7, h: 2.2, sy: .55, r: 1.1, blur: .9, push: 0}); cut({at: [s.p[0], .52, s.p[2] - .35], yaw: PI + .02, pit: .09, w: 1.15, h: 1.0, sy: .5, r: .5, blur: 1, push: 0}, 6.2); await wait(5.2); await tw(1.9, t => { S.post.fade = [.05, .03, .04, t]; }); sh2(); gl(); f.fwLight = 0; H.drop(); leave();
  }
  const seatsF = () => { seats(FT); FLAT.forEach(k => { const a = A(k); a.on[a.on.length - 1].k = 0; a.yaw = LOOK; }); };

  /* ---------- 煙火 ----------
     開在山的前面、湖的上面；每一點在結冰的湖上有一條淡淡的倒影。亮的時候整個山坡跟著亮一下 */
  const FC = [[1, .80, .40], [1, .52, .42], [.45, .86, .92], [1, .94, .78], [.98, .62, .80], [.62, .92, .58]];
  // 橫的畫面比較矮：煙火會超出上緣的話往下放，整朵都看得到。直的不用動
  const inView = (x, y, z, R, lo) => { if (f.W / f.H < .8) return y; const ok = v => { const q = f.G.proj(f.S, [x, v + R * .8, z]); return !q || q[1] > .03; }; for (let i = 0; i < 24 && y > lo && !ok(y); i++) y = Math.max(lo, y - R * .12); return y; };
  function firework(o = {}){ const M = f.out && f.out.marks.sky; if (!M) return; const [x0, x1] = M.x, [y0, y1] = M.y, u = (x1 - x0) / 4.4, sc = o.sc || Math.max(1, u), x = o.x === undefined ? mix(x0, x1, Math.random()) : o.x, R = (o.R || .95 + Math.random() * .55) * sc, y = o.y === undefined ? inView(x, mix(y0, y1, Math.random()), M.z, R, y0 + R * .35) : o.y; f.fw.push({a: f.t, x, y, z: M.z, x0: x + (Math.random() - .5) * sc * .3, y0: y0 - (y1 - y0) * .6, R, sc, c: FC[o.c === undefined ? Math.floor(Math.random() * FC.length) : o.c], c2: FC[Math.floor(Math.random() * FC.length)], n: o.n || 88, up: o.up === undefined ? .8 : o.up, s: Math.random() * 9, near: o.near === undefined ? .6 : o.near, star: o.star, bang: false}); while (f.fw.filter(q => !q.doll).length > (f.fwMax || 6)) f.fw.splice(f.fw.findIndex(q => !q.doll), 1); if (o.near > .5) f.snd.whistle(.6); }
  // 五角星：第 i 點在星星的邊上哪裡
  const STAR = i => { const k = (i % 10 + hs(i) * .999) , a = Math.floor(k), r = [1, .42], p = j => { const q = j * PI / 5; return [Math.sin(q) * r[j % 2], Math.cos(q) * r[j % 2]]; }, A0 = p(a), B0 = p((a + 1) % 10), u = k - a; return [mix(A0[0], B0[0], u), mix(A0[1], B0[1], u)]; };
  // 娃娃煙火：炸開以後光點排成家裡的九隻。光點是從現成的照片轉的（js/ny26fire.js，tools/ny26_fire.py），每個點七個字：x 兩個、y 兩個、紅綠藍
  const DSKY = {sloth: [1, .55, .22], dog: [.62, .70, 1], dino: [.30, .95, .84], platy: [1, .72, .44], moodeng: [1, .60, .62], snoopy: [1, .97, .90], egg: [1, .82, .24], piggy: [1, .60, .82], nyanko: [1, .94, .84]}, DP = {};
  const dollPts = id => DP[id] || (DP[id] = (() => { const t = NY26Fire[id], o = {}, L = []; [...NY26Fire.AB].forEach((c, i) => { o[c] = i; }); for (let i = 0; i < t.length; i += 7){ const n = k => o[t[i + k]], p = k => (n(k) * 89 + n(k + 1)) / 7920 * 2.04 - 1.02; L.push([p(0), p(2), [n(4) / 88, n(5) / 88, n(6) / 88], hs(i)]); } return L; })());
  // u、v：開在畫面的哪裡（0～1），r：半徑佔畫面高的幾成。九隻都正對鏡頭，直的橫的手機、電腦都看得到整隻
  function dollFire(id, u, v, r, o = {}){
    const M = f.out && f.out.marks.sky; if (!M) return; const pr = (x, y) => f.G.proj({cam: f.cam}, [x, y, M.z]); let x = 0, y = mix(M.y[0], M.y[1], .5), k = 1;
    for (let i = 0; i < 4; i++){ const a = pr(x, y), b = pr(x + 1, y), c = pr(x, y + 1); if (!a || !b || !c) return; x += (u - a[0]) / (b[0] - a[0]); y += (v - a[1]) / (c[1] - a[1]); k = Math.abs(c[1] - a[1]); }
    const R = r / k, c = DSKY[id]; f.fw.push({a: f.t, x, y, z: M.z, x0: x + (hs(x) - .5) * R * .3, y0: M.y[0] - (M.y[1] - M.y[0]) * .6, R, sc: R / 1.4, c, c2: c, n: 0, up: o.up || .75, s: 0, near: o.near || .7, doll: dollPts(id), life: o.life || 3.6, bang: false}); f.snd.whistle(.5);
  }
  function dollDraw(q, t, wet){
    const X = f.G.sprites, L = q.life, R = q.R, k = 1 - Math.exp(-t * 5.2), al = clamp((L - t) / 1.1), dn = Math.pow(Math.max(0, t - L + 1.3), 2) * R * .10, hot = Math.max(0, 1 - t / .5);
    for (let i = 0; i < 2; i++) X.add(q.x, q.y, q.z - 1, R * 1.75 * k, [.05, .06, .17], .56 * al * k, 0, 0);   // 後面墊暗一點，臉才看得清楚
    if (t < .4) X.add(q.x, q.y, q.z, R * .7, [1, .97, .88], .26 * (1 - t / .4), 0, 1); X.add(q.x, q.y, q.z, R * 2.4, q.c, .05 * al, 0, 1); wet(q.x, q.y, q.z, R * 1.1, q.c, .34 * al);
    if (t < 1.1) for (let i = 0; i < 34; i++){ const a = (i + hs(i) * .6) / 34 * PI * 2, d = R * (1 - Math.exp(-t * 3.4)) * (1.25 + .22 * hs(i + 9)), g = Math.pow(1 - t / 1.1, 1.3); X.add(q.x + Math.cos(a) * d, q.y + Math.sin(a) * d - t * t * R * .1, q.z, R * .045, q.c, .75 * g, 0, 1); }   // 外圈先散開的火花
    // 散掉的時候一顆一顆熄，不是整張一起變淡
    const tw = f.t * 5, col = [0, 0, 0], end = clamp((t - L + 1.2) / 1.2), h = 1 + hot * .5, thin = Math.min(1, .10 + .90 * k * k);   // 還擠在一起的時候每顆淡一點，不要炸成一團白
    q.doll.forEach(([dx, dy, c, g], i) => { if (end > g * .8 + .2) return; const x = q.x + dx * R * k, y = q.y + dy * R * k - dn * (.6 + .8 * g), a = CALM ? 1 : (.90 + .10 * Math.sin(tw + i * 2.3)) * clamp((g * .8 + .2 - end) * 5); for (let n = 0; n < 3; n++) col[n] = mix(c[n] * (.85 + .5 * c[n]), 1, hot * .35); X.add(x, y, q.z, R * .059 * h, col, a * thin, 0, 1); if (i % 40 === 0) wet(x, y, q.z, R * .12, c, .5 * al); });
  }
  function fire(){
    if (!f.fw.length) return; const X = f.G.sprites, L = f.out.marks.lake, e = f.S.cam.eye, wet = (x, y, z, s, c, a) => { if (!L) return; const my = 2 * L.y - y, k = (L.y + .03 - e[1]) / (my - e[1]); if (k <= 0 || k >= 1) return; const px = e[0] + (x - e[0]) * k, pz = e[2] + (z - e[2]) * k; if (px < L.x0 || px > L.x1 || pz < Math.min(L.z0, L.z1) || pz > Math.max(L.z0, L.z1)) return; X.add(px, L.y + .06, pz, s * k * .8, c, a, 0, 1, 0, s * k * 1.7); };
    f.fw = f.fw.filter(q => { const t = f.t - q.a, S = q.sc; if (t < q.up){ const u = E.out(t / q.up); for (let i = 0; i < 6; i++){ const v = Math.max(0, u - i * .035); X.add(mix(q.x0, q.x, v), mix(q.y0, q.y, v), q.z, (.055 - i * .006) * S, [1, .9, .66], .85 - i * .14, 0, 1); } return true; }
      if (!q.bang){ q.bang = true; f.snd.boom(q.near); f.sky.to = Math.min(1.3, f.sky.to + .5 + q.near * .5); f.sky.c = q.c; } if (q.doll){ if (t - q.up >= q.life) return false; dollDraw(q, t - q.up, wet); return true; } const u = (t - q.up) / 2.5; if (u >= 1) return false; const r = q.R * (1 - Math.exp(-u * 4.4)), al = Math.pow(1 - u, 1.25), dn = u * u * .46 * S;
      if (u < .16) X.add(q.x, q.y, q.z, q.R * 1.1, [1, .97, .88], .42 * (1 - u / .16), 0, 1); X.add(q.x, q.y, q.z, q.R * 2 * (1 - u * .3), q.c, .24 * al, 0, 1); wet(q.x, q.y, q.z, q.R * 1.3, q.c, .34 * al);
      for (let i = 0; i < q.n; i++){ let dx, dy; if (q.star){ [dx, dy] = STAR(i); dx *= r * 1.06; dy *= r * 1.06; } else { const a = hs(i + q.s) * PI * 2, ph = Math.acos(1 - 2 * hs(i * 3.1 + q.s)), k = r * (.86 + .14 * hs(i + 5)); dx = Math.cos(a) * Math.sin(ph) * k; dy = Math.cos(ph) * k; } const x = q.x + dx, y = q.y + dy - dn, tk = u > .45 ? .5 + .5 * Math.sin(f.t * 22 + i * 7) : 1, co = i % 3 ? q.c : q.c2; X.add(x, y, q.z, .115 * S, co, al * tk, 0, 1); X.add(x, y, q.z, .038 * S, [1, .98, .9], .9 * al * tk, 0, 1); for (let j = 1; j < 4; j++){ const w = 1 - j * .09 * (1 - u * .5); X.add(q.x + dx * w, q.y + dy * w - dn * .8, q.z, (.075 - j * .012) * S, co, al * tk * (.42 - j * .10), 0, 1); } if (i % 4 === 0) wet(x, y, q.z, .16 * S, co, .5 * al * tk); }
      return true; });
  }
  const show = (gap = .8, o = {}) => { let n = f.t + .1; return ev(() => { if (f.t < n) return; n = f.t + gap * (.6 + Math.random() * .8); firework(o); }); };

  return {init, pre, tick, leave, starHug, acts: {street: async () => { await street(); await hilltop(); }, outdoors}, dbg: {go, street, hilltop, ride, crash, lane, haul, fireworks, firework, seats, seatsF, BK, FT}};
};
