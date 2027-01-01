/* ================= 跨年短片〈今年最後一張照片〉（1203-164，2026-12-26） =================
   劇情是使用者定稿的，台詞一個字都不改。引擎用聖誕短片那一套（js/x25.js 的 play({film})），這一檔是在家裡的四幕：鏡頭、站位、三次互動、翻小書。外面的兩段（買相機回家、去山坡上看煙火）在 js/ny26out.js。
   道具在 js/ny26set.js、聲音在 js/ny26snd.js、接進遊戲（入口、家具、存檔）在 js/ny26in.js。
   - 照片是真的：第二幕每「喀嚓」一次，就從紙雕相機的位置把那一格另外畫一張存成貼圖（snap），第三幕桌上的照片、手翻小書的每一頁都是這些。
     沒有存檔，也不讀任何真的照片。直接從看照片那一幕開始、或在家裡點小書的時候，把第二幕快轉跑一次（build）重新拍，所以每次都跟短片一樣。
   - 鏡頭用「要看到多寬、多高」來定（rig），直的橫的都放得下，轉手機也不用重算。
   - 泡泡會避開別人的臉（dodge）。
   - 四次互動一定等你動手；等 9 秒開始輪流講悄悄話，三組順序每次不一樣，講過的不重複，講完就安靜陪你等。 */
const NY26 = (() => {
  'use strict';
  if (typeof X25 === 'undefined' || !X25 || typeof NY26Set === 'undefined' || !NY26Set) return null;
  const {M4, V, lin} = X3, S26 = NY26Set, PI = Math.PI, {TB, CAM, PW, PH, PT} = S26, Y = .07, GOLD = [1, .84, .42];
  const IDS = ['sloth', 'dog', 'dino', 'platy', 'moodeng', 'snoopy', 'egg', 'piggy', 'nyanko'], FLAT = ['moodeng', 'snoopy'];
  // 臉在哪、多大（娃娃自己的座標）：泡泡讓位用
  const FACE = {sloth: [0, 1.02, .4, .46], dog: [0, .48, .8, .4], dino: [0, .95, 1.25, .72], platy: [0, .5, 1.3, .6], moodeng: [0, .62, .05, .62], snoopy: [0, .72, .05, .48], egg: [0, .72, .3, .34], piggy: [0, .28, .36, .26], nyanko: [0, .42, .2, .26]};
  const SHOTS = 20;                                                      // 第二幕一共按了幾次快門
  let K, f, clamp, mix, sm, E, CALM;                                     // 工具（js/x25.js 的 KIT）、正在放的這一部
  const A = id => f.act[id], ev = g => K.every(g), wait = s => K.wait(s), tw = (...a) => K.tw(...a), pose = (...a) => K.pose(...a), say = (...a) => K.say(...a), hop = (a, to, d, o) => K.hop(a, to, d, o), jump = (...a) => K.jump(...a), all = L => Promise.all(L);

  /* ---------- 樣式 ---------- */
  const CSS = `
.ny-fl{position:absolute;inset:0;pointer-events:none;z-index:1;opacity:0;background:radial-gradient(ellipse at 50% 46%,rgba(255,244,214,.55),rgba(255,236,196,.16) 58%,rgba(255,236,196,0) 80%)}
.ny-fl.on{animation:nyfl .34s ease-out}@keyframes nyfl{0%{opacity:0}18%{opacity:1}100%{opacity:0}}
.ny-fr{position:absolute;left:0;right:0;margin:auto;pointer-events:none;z-index:1;opacity:0;border:9px solid rgba(255,250,240,.92);border-radius:7px;box-shadow:0 0 0 1.5px rgba(58,47,63,.16),0 5px 16px rgba(20,16,30,.2)}
.ny-fr.on{animation:nyfr .4s cubic-bezier(.2,.8,.3,1)}@keyframes nyfr{0%{opacity:0;transform:scale(1.07)}22%{opacity:1;transform:scale(1)}60%{opacity:1}100%{opacity:0}}
.ny-q{position:absolute;left:12px;top:calc(12px + var(--sat,env(safe-area-inset-top,0px)));padding:7px 14px;border:0;border-radius:999px;background:rgba(255,250,240,.18);color:#fffaf0;font:800 13.5px/1.2 var(--f-body,inherit);cursor:pointer;z-index:3;-webkit-backdrop-filter:blur(3px);backdrop-filter:blur(3px)}
.ny-ttl{position:absolute;left:0;right:0;top:calc(13% + var(--sat,env(safe-area-inset-top,0px)));text-align:center;color:#fff3d6;pointer-events:none;font-family:var(--f-head,inherit);z-index:2;text-shadow:0 2px 12px rgba(20,12,8,.7)}
.ny-ttl b{display:block;font-size:clamp(23px,6.9vmin,36px);font-weight:900;letter-spacing:.06em;line-height:1.4;animation:nyup 1.5s ease-out backwards}
.ny-ttl i{display:block;font-style:normal;margin-top:10px;font-size:clamp(17px,4.8vmin,24px);font-weight:800;letter-spacing:.24em;text-indent:.24em;animation:nyup 1.5s 1.1s ease-out backwards}
.ny-ttl small{display:block;margin-top:9px;font-size:14px;font-weight:800;letter-spacing:.12em;opacity:.86;animation:nyup 1.5s 2s ease-out backwards}
.ny-op{transition:opacity 1s}.ny-op.off{opacity:0}
@keyframes nyup{0%{opacity:0;transform:translateY(12px)}100%{opacity:1;transform:none}}
.x25.ny .x25-b::after{left:var(--bx,50%);top:var(--by,100%);bottom:auto;width:15px;height:var(--tl,12px);margin:0 0 0 -7.5px;transform-origin:50% 0;transform:rotate(var(--ta,0deg));clip-path:polygon(0 0,100% 0,50% 100%);border-radius:0;box-shadow:none;z-index:-1} /* 牠跑到泡泡後面的時候，尾巴在字的下面 */
.x25.ny.nybk .x25-hint{bottom:calc(6.5% + 62px + var(--sab,0px))}
.ny-say{position:absolute;left:0;right:0;top:calc(9% + var(--sat,env(safe-area-inset-top,0px)));text-align:center;color:#fff3d6;font-family:var(--f-body,inherit);font-size:15.5px;font-weight:700;line-height:1.95;letter-spacing:.03em;white-space:pre-line;text-shadow:0 1px 2px rgba(20,12,8,.75),0 2px 14px rgba(20,12,8,.8);pointer-events:none;z-index:2;opacity:0;transition:opacity .7s}.ny-say.on{opacity:1}
@media (max-height:520px){.ny-ttl{top:7%}.ny-say{left:16px;right:auto;top:20%;text-align:left;font-size:13.5px}.ny-ttl i,.ny-ttl small{display:inline-block;margin:4px 12px 0}}
/* 電腦的大畫面：字跟著畫面放大，坐遠一點也看得到 */
@media (min-width:900px) and (min-height:560px){.x25.ny .x25-b{font-size:clamp(17px,2.6vmin,32px);padding:.42em .85em .5em;border-radius:1em}.x25.ny .x25-b.sm{font-size:clamp(15px,2.2vmin,27px)}.x25.ny .x25-b.big{font-size:clamp(20px,3.1vmin,38px)}.x25.ny .x25-hint{font-size:clamp(16px,2.2vmin,26px)}.x25.ny .ny-say{font-size:clamp(17px,2.4vmin,30px)}.x25.ny .x25-skip,.ny-q{font-size:clamp(14px,1.8vmin,20px)}.x25.ny .x25-end button{font-size:clamp(15px,2vmin,22px)}.ny-ttl b{font-size:clamp(34px,6.4vmin,76px)}.ny-ttl i{font-size:clamp(22px,4vmin,46px)}.ny-ttl small{font-size:clamp(14px,2vmin,24px)}}
@media (prefers-reduced-motion:reduce){.ny-fl.on{animation:none}.ny-ttl b,.ny-ttl i,.ny-ttl small{animation:none}.ny-fr.on{animation:nyfr2 .4s}@keyframes nyfr2{0%,100%{opacity:0}40%{opacity:1}}}`;

  /* ---------- 鏡頭 ----------
     C＝{at 看哪裡, yaw 從旁邊多少, pit 從上面多少, w 至少看到多寬, h 至少看到多高, sy 看的那一點放在畫面上下的哪裡（0 上、1 下，沒給是中間）, r 清楚的範圍} */
  const FOV = 36;
  function rigCam(C){
    const asp = f.W / f.H, tx = Math.tan(FOV * PI / 360), hh = tx / Math.min(asp, .8), hw = hh * asp, d = Math.max(C.w / 2 / hw, C.h / 2 / hh), cp = Math.cos(C.pit), dir = [Math.sin(C.yaw) * cp, Math.sin(C.pit), Math.cos(C.yaw) * cp], up = [-Math.sin(C.yaw) * Math.sin(C.pit), cp, -Math.cos(C.yaw) * Math.sin(C.pit)], at = V.add(C.at, V.mul(up, (C.sy + (asp < .7 && !C.top ? .065 : 0) - .5) * 2 * hh * d));   // 直的手機：往下放一點，下面才不會空一大塊地板
    return {eye: V.add(at, V.mul(dir, d)), at, d};
  }
  const DEF = {at: [0, 1.2, 0], yaw: 0, pit: .1, w: 6, h: 3, sy: .5, r: 0, blur: .6, roll: 0};
  // d＝0 直接切過去；有秒數就慢慢移。push：切過去以後每秒再靠近多少（很慢，畫面才不會是死的）
  function cut(C, d = 0, e){ f.tabOff = C.nt === undefined ? f.nt : C.nt; f.follow = null; const R = f.rig, k = ++R.k, a = Object.assign({}, R.C), b = Object.assign({}, DEF, C); R.push = CALM ? 0 : C.push === undefined ? .012 : C.push; if (!d){ R.C = b; f.cutN = (f.cutN || 0) + 1; f.stepK = -1; return Promise.resolve(); } return tw(d, t => { if (k !== R.k) return; const o = {}; Object.keys(b).forEach(q => { o[q] = q === 'at' ? V.mix(a.at, b.at, t) : typeof b[q] === 'number' ? mix(a[q] === undefined ? b[q] : a[q], b[q], t) : b[q]; }); if (b.fit) o.fw = a.fit ? 1 : t; R.C = o; }, e || E.io); }
  // fit：這個鏡頭裡一定要整隻看得到的娃娃。哪一邊超出畫面就往那邊挪，太大就退後；都在畫面裡就完全不動。
  // 橫的畫面比較矮，照直的排好的鏡頭常常切到腳，靠這個收進來。跳起來、壓扁不算，鏡頭才不會跟著抖
  const FIT = {x: .03, t: .09, b: .035}, fit = (...a) => { f.rig.C.fit = a.length ? a : null; };   // fit(…)：鏡頭不換，換要顧到誰
  function corners(id){ if (id === 'star'){ const p = f.star2 && f.star2.p; return p ? [[-.42, -.4], [.42, -.4], [-.42, .42], [.42, .42]].map(q => [p[0] + q[0], p[1] + q[1], p[2]]) : []; }
    const a = A(id), D = a.d; if (!a.vis) return []; const egg = id === 'egg', M = a.par || egg ? a.n.M : M4.trs(a.p, a.yaw, 0, 0, a.s), x = D.w * .44, z = D.d * .42, L = []; for (const i of [-x, x]) for (const j of [D.h * .02, D.h * .95]) for (const k of [-z, z]) L.push(M4.pt(M, [i, j, k])); return L; }
  function fitTo(C, q){
    const P = C.fit.flatMap(corners), asp = f.W / f.H, hh = Math.tan(FOV * PI / 360) / Math.min(asp, .8), hw = hh * asp, cp = Math.cos(C.pit), dir = [Math.sin(C.yaw) * cp, Math.sin(C.pit), Math.cos(C.yaw) * cp], up = [-Math.sin(C.yaw) * Math.sin(C.pit), cp, -Math.cos(C.yaw) * Math.sin(C.pit)], rt = [Math.cos(C.yaw), 0, -Math.sin(C.yaw)], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; let k = 1, sx = 0, sy = 0; if (!P.length) return [1, 0, 0];
    const X1 = 1 - FIT.x * 2, T1 = 1 - (C.ft === undefined ? FIT.t : C.ft) * 2, B1 = 1 - FIT.b * 2;
    for (let n = 0; n < 9; n++){
      const d = q.d * k, e = [[9, 1], [-9, 1], [9, 1], [-9, 1]]; P.forEach(p => { const v = [p[0] - q.at[0], p[1] - q.at[1], p[2] - q.at[2]], z = Math.max(.6, d - dot(v, dir)), x = (dot(v, rt) - sx) / (hw * z), y = (dot(v, up) - sy) / (hh * z); if (x < e[0][0]) e[0] = [x, z]; if (x > e[1][0]) e[1] = [x, z]; if (y < e[2][0]) e[2] = [y, z]; if (y > e[3][0]) e[3] = [y, z]; });
      const [[l, lz], [r, rz], [b, bz], [t, tz]] = e; k = Math.min(C.fk || 1.7, k * Math.max(1, (r - l) / (2 * X1), (t - b) / (T1 + B1)));
      sx += r - l > 2 * X1 ? (l + r) / 2 * hw * (lz + rz) / 2 : l < -X1 ? (l + X1) * hw * lz : r > X1 ? (r - X1) * hw * rz : 0; sy += b < -B1 ? (b + B1) * hh * bz : t > T1 ? (t - T1) * hh * tz : 0;
    } return [k, sx, sy];
  }
  function rigTick(dt){ const R = f.rig, C = R.C; if (f.follow){ const q = f.follow(); if (R.ff !== f.follow){ R.fo = R.fn === f.cutN ? V.sub(C.at, q) : null; R.ft = 0; R.ff = f.follow; } R.ft += dt; if (R.fo && R.ft > 1.6) R.fo = null; C.at = R.fo ? V.add(q, V.mul(R.fo, 1 - E.io(R.ft / 1.6))) : q; } else R.ff = null; R.fn = f.cutN; if (R.push && !f.fast){ C.w *= 1 - R.push * dt; C.h *= 1 - R.push * dt; } const q = rigCam(C);
    { const W = C.fw === undefined ? 1 : C.fw, g = (C.fit ? fitTo(C, q) : [1, 0, 0]).map((v, i) => mix(i ? 0 : 1, v, W)); if (!R.o || R.on !== f.cutN){ R.o = g; R.ov = [0, 0, 0]; } else { const n = Math.max(1, Math.ceil(dt * 60)), h = dt / n; for (let j = 0; j < n; j++) R.ov = R.ov.map((v, i) => { v += (16 * (g[i] - R.o[i]) - 8 * v) * h; R.o[i] += v * h; return v; }); } R.on = f.cutN; const [k, sx, sy] = R.o; if (Math.abs(k - 1) + Math.abs(sx) + Math.abs(sy) > 1e-4){ const cp = Math.cos(C.pit), dir = [Math.sin(C.yaw) * cp, Math.sin(C.pit), Math.cos(C.yaw) * cp], up = [-Math.sin(C.yaw) * Math.sin(C.pit), cp, -Math.cos(C.yaw) * Math.sin(C.pit)], rt = [Math.cos(C.yaw), 0, -Math.sin(C.yaw)]; q.at = V.add(q.at, V.add(V.mul(rt, sx), V.mul(up, sy))); q.d *= k; q.eye = V.add(q.at, V.mul(dir, q.d)); } }
    f.cam = {eye: q.eye, at: q.at, fov: FOV, roll: C.roll || 0}; f.S.dof = [q.d, C.r || C.w * .34 + .35, C.w * .9 + 2.2, C.blur, C.blur]; }

  /* ---------- 光 ---------- */
  const ENV = {
    eve: {key: [.22, 1, .55], keyC: [1.30, 1.0, .68], a0: [.42, .35, .29], a1: [.27, .20, .16], shC: [0, .6, 1.4], shR: 8.6, em: 2, fogC: [0, 0, 0], fogP: [0, 0, 0, 0]},
    // 靠窗：燈光留在後面，窗外亮起來的時候才看得到
    win: {key: [.10, .85, .9], keyC: [.66, .47, .30], a0: [.235, .205, .215], a1: [.16, .125, .12], shC: [0, .6, -1.2], shR: 7.6, em: 2, fogC: [0, 0, 0], fogP: [0, 0, 0, 0]},
  };
  function light(dt){
    const v = f.S.env, L = f.lamp, w = f.sky; w.v += (w.to - w.v) * Math.min(1, dt * 5); w.to *= Math.exp(-dt * 1.5); const q = w.v, c = w.c;
    v.pl = [[0, 5.6, .8, 11, [1.15 * L, .80 * L, .44 * L]], [0, 4.7, -3.1 + (f.dz || 0), 9.5, [.20 + c[0] * q * 2.1, .30 + c[1] * q * 2.1, .56 + c[2] * q * 2.1]], [4.1, 2.2, -2.6, 5, [.10, .15, .3]], [0, 4.2, 9, 12, [.30 * L, .21 * L, .13 * L]]];
    if (q > .02) v.pl.push([0, 3.2, 2.6 + (f.dz || 0), 9, [c[0] * q * .62 + .10 * q, c[1] * q * .5 + .05 * q, c[2] * q * .42]]);
    if (f.glow) v.pl.push([...f.glow, 2.4, [.95, .66, .24]]);
    const m = f.moon; f.moonCard.tint = [m, m, m * 1.06, (.85 + q * .25) * m];
  }

  /* ---------- 娃娃 ---------- */
  // 每一格畫面都重新算位置（引擎原本一秒 12 格，像停格動畫；鏡頭跟著走的時候會一頓一頓）。手抖的小晃動拿掉，壓扁、彈起來慢慢變
  function smooth(a, dt){ const q = a.sq, j = a.jit; a.sqs = a.sqs === undefined || Math.abs(q - a.sqs) > .5 ? q : mix(a.sqs, q, 1 - Math.exp(-dt * 26)); a.sq = a.sqs; a.jit = 0; a.pose(f.t * 12); a.sq = q; a.jit = j; }
  const clear = () => (f.arm && hugArms(f, 0), IDS).forEach(id => { const a = A(id); Object.assign(a, {par: null, s: 1, sq: 1, up: 0, pit: K.PIT[id] || 0, rol: 0, yaw: 0, spin: 0, vis: true, hat: id === 'snoopy' ? 1 : 0, sway: 1, jit: 1, live: 0}); a.on.forEach(q => { q.k = q.keep ? 1 : 0; }); });
  const put = (id, p, yaw = 0, o) => { const a = A(id); a.p = p.slice(); a.yaw = yaw; if (o) Object.assign(a, o); return a; };
  const lie = (id, p, yaw = 0) => put(id, [p[0], p[1] + .38, p[2]], yaw, {rol: 1.38, sway: .5, jit: .35});   // 蛋黃哥躺下
  // 蛋黃哥是用滾的：躺著往旁邊翻，貼著地、轉多少走多少。to：最後腳在哪；rol：最後往哪邊躺（1.38 頭在左邊、-1.38 頭在右邊）
  const ERB = () => A('egg').d.h / 2, ERH = r => Math.hypot(.475 * Math.sin(r), ERB() * Math.cos(r));   // 轉到這個角度，中心離地多高
  function roll(to, rol = 1.38, d = 1.6, o = {}){
    const a = A('egg'), b = ERB(), p0 = a.p.slice(), r0 = a.rol, y0 = a.yaw, yw = o.yaw === undefined ? y0 : o.yaw, g0 = p0[1] + Math.cos(r0) * b - ERH(r0), x0 = p0[0] - Math.sin(r0) * b, x1 = to[0] - Math.sin(rol) * b, dir = x1 > x0 ? -1 : 1; let dr = rol - r0; const want = Math.abs(x1 - x0) / .5; while (dr * dir < .5 || want - dr * dir > PI) dr += dir * 2 * PI; let last = Math.floor((r0 - PI / 2) / PI);
    return tw(d, t => { const q = r0 + dr * t, x = mix(x0, x1, t), g = mix(g0, to[1] - .38, sm(t)), n = Math.floor((q - PI / 2) / PI); if (n !== last){ last = n; f.snd.thud(.2); f.snd.slide(.18); } a.rol = t >= 1 ? rol : q; a.p = [x + Math.sin(q) * b, g + ERH(q) - Math.cos(q) * b, mix(p0[2], to[2], clamp((t - .35) / .65))]; a.yaw = mix(y0, yw, t); a.sway = .5; }, o.e || E.out).then(() => { if (!o.quick) return tw(.7, t => { a.rol = rol + dir * Math.sin(t * PI * 3) * .13 * (1 - t); if (t >= 1) a.rol = rol; }, E.lin); });
  }
  // 被撞到、被風帶到：滾到中心在 x 的地方
  const bump = (x, z, rol, d = .7, o = {}) => roll([x + Math.sin(rol) * ERB(), Y + .38, z], rol, d, Object.assign({quick: 1}, o));
  // 轉過去看：立牌只能轉一點點，不然會變成一條線
  const face = (id, to, d = .28) => { const a = A(id), q = Array.isArray(to) ? to : A(to).p; let y = Math.atan2(q[0] - a.p[0], q[2] - a.p[2]); if (FLAT.includes(id)) y = clamp(y > PI / 2 || y < -PI / 2 ? Math.sign(y) * .4 : y, -.45, .45); while (y - a.yaw > PI) y -= 2 * PI; while (y - a.yaw < -PI) y += 2 * PI; return pose(a, {yaw: y}, d); };
  const nod = (id, d = .4, k = .16) => { const a = A(id), p = a.pit; return tw(d, t => { a.pit = t >= 1 ? p : p + Math.sin(t * PI) * k; }, E.lin); };
  // 扶額：頭低下去，停一下，左右搖
  const palm = (id = 'piggy') => { const a = A(id), p = a.pit, y = a.yaw; f.snd.coin(.35); return tw(1.5, t => { const k = Math.min(1, t * 5) * Math.min(1, (1 - t) * 5); a.pit = p + .34 * k; a.yaw = y + Math.sin(t * PI * 5) * .2 * k; if (t >= 1){ a.pit = p; a.yaw = y; } }, E.lin); };
  // 九隻笑起來都不一樣
  function laugh(d = 2.2, k = 1, who = IDS){
    f.snd.giggle(9); return all(who.map((id, i) => { const a = A(id), b = {p: a.p.slice(), yaw: a.yaw, pit: a.pit, rol: a.rol, sq: 1}, q = K.hs(i + 3); return tw(d, t => {
      const s = t >= 1 ? 0 : Math.min(1, t * 6) * Math.min(1, (1 - t) * 4) * k, T = t * d;
      if (id === 'sloth'){ a.rol = b.rol + Math.sin(T * 3.1) * .10 * s; a.sq = 1 + Math.sin(T * 6.2) * .025 * s; }                      // 慢慢搖
      else if (id === 'dog'){ a.up = Math.abs(Math.sin(T * 9)) * .16 * s; a.yaw = b.yaw + Math.sin(T * 9) * .18 * s; }               // 跳來跳去
      else if (id === 'dino'){ a.pit = b.pit - .20 * s + Math.sin(T * 8) * .05 * s; a.sq = 1 + Math.sin(T * 16) * .03 * s; }          // 抬頭大笑
      else if (id === 'platy'){ a.pit = b.pit + (.07 + Math.sin(T * 5) * .05) * s; }                                                   // 點頭
      else if (id === 'moodeng'){ a.up = Math.abs(Math.sin(T * 11 + 1)) * .22 * s; a.sq = 1 + Math.sin(T * 22) * .05 * s; }           // 原地彈
      else if (id === 'snoopy'){ a.rol = b.rol + Math.sin(T * 7) * .09 * s; }
      else if (id === 'egg'){ a.rol = b.rol + Math.sin(T * 5) * .05 * s; a.sq = 1 + Math.sin(T * 10) * .03 * s; }                      // 躺著抖
      else if (id === 'piggy'){ a.pit = b.pit + .16 * s + Math.sin(T * 13) * .06 * s; }                                               // 低頭忍著
      else { a.pit = b.pit - .12 * s; a.rol = b.rol + Math.sin(T * 9 + q) * .10 * s; }
      if (t >= 1) Object.assign(a, {yaw: b.yaw, pit: b.pit, rol: b.rol, sq: 1, up: 0});
    }, E.lin); }));
  }

  /* ---------- 泡泡讓位 ----------
     一出來先算哪裡不會蓋到別人的臉，又離講話的那一隻最近；之後跟著牠走，鏡頭動了蓋到才再挪。
     尾巴從泡泡邊邊伸出去，轉向、伸長到牠頭上，看得出是誰在講；人在畫面外的時候，泡泡貼著那一邊、尾巴朝外 */
  // 穩住：走路的上下彈、雪橇的震動不傳到字上。離開一小圈（dz）才跟，跟的時候慢慢加速、慢慢停；換鏡頭直接到新的地方
  function steady(b, key, x, y, dz, w, dt){
    const m = Math.min(f.W, f.H), q = b[key]; if (!q || b.snap || Math.hypot(x - q.rx, y - q.ry) > m * .3) return b[key] = {x, y, vx: 0, vy: 0, rx: x, ry: y}; q.rx = x; q.ry = y;
    const ex = x - q.x, ey = y - q.y, d = Math.hypot(ex, ey), k = d > dz * m ? 1 - dz * m / d : 0; for (let i = 0; i < 2; i++){ const h = dt / 2; q.vx += (w * w * (x - q.x) * k - 2 * w * q.vx) * h; q.vy += (w * w * (y - q.y) * k - 2 * w * q.vy) * h; q.x += q.vx * h; q.y += q.vy * h; } return q;
  }
  function dodge(b, x, top, cx){
    const S = f.S, W = f.W, H = f.H, q0 = f.G.proj(S, b.pos()), HW = Math.tan(FOV * PI / 360) / Math.min(W / H, .8) * W / H, me = A(b.id), fc = FACE[b.id], fp = M4.pt(me.n.M, fc), fq = f.G.proj(S, [fp[0], fp[1], fp[2]]), low = b.id === 'egg' && Math.abs(Math.sin(me.rol)) > .7 || !!q0 && !!fq && (q0[0] < .02 || q0[0] > .98) && fq[0] > 0 && fq[0] < 1;   // 躺著的蛋黃哥、身體長到畫面外的鴨比：指臉
    const dt = clamp(f.t - (b.lt === undefined ? f.t : b.lt), 0, .05); b.lt = f.t; b.cnt = (b.cnt || 0) + 1; if (b.cutN !== f.cutN) b.cnt = 1; b.cutN = f.cutN; b.snap = b.cnt < 4; b.el.style.opacity = b.snap && b.cnt < 3 ? 0 : ''; if (b.snap){ b.nx = undefined; b.mv = 0; }   // 剛出現、剛換鏡頭的前三格畫面還沒定，位置重新算
    if (q0){ const s = steady(b, 's0', q0[0] * W, q0[1] * H, f.sway || .07, f.sway ? 2.6 : 4, dt); x = s.x; top = clamp(s.y - 12 + b.dy - b.h, 54, (f.ask && f.hy ? f.hy - 8 : H - 18) - b.h); cx = clamp(x, b.w / 2 + 10, W - b.w / 2 - 10); }
    const sa = steady(b, 'sa', q0 ? q0[0] * W : x, q0 ? q0[1] * H - 4 : top + b.h + 8, .03, 6, dt), ax = sa.x, ay = sa.y, sm0 = fq ? steady(b, 'sm', fq[0] * W, fq[1] * H, .03, 6, dt) : sa, mx = sm0.x, my = sm0.y, mr = fq ? fc[3] * me.s / (fq[2] * HW) * W / 2 : 0;
    // 回傳 [尾巴從泡泡哪裡出來 x, y, 尖端 x, y]：泡泡在上面就指頭頂，在旁邊、下面就指臉的邊邊（躺著的蛋黃哥一律指臉）
    const base = (X, T) => { const l = X - b.w / 2, r = X + b.w / 2, B = T + b.h, up = !low && B <= ay + 2, tx = up ? ax : mx, ty = up ? ay : my, px = ty > B - 2 || ty < T + 2 ? clamp(tx, l + 18, r - 18) : tx < X ? l + 2 : r - 2, py = ty > B - 2 ? B - 2 : ty < T + 2 ? T + 2 : clamp(ty, T + 13, B - 13); if (up) return [px, py, tx, ty]; const d = Math.hypot(px - tx, py - ty) || 1, k = Math.min(1, mr * .8 / d); return [px, py, tx + (px - tx) * k, ty + (py - ty) * k]; };
    if (b.nx === undefined || f.t > b.chk){
      b.chk = f.t + .5; const C = f.cam, asp = W / H, hw = Math.tan(FOV * PI / 360) / Math.min(asp, .8) * asp, R = []; IDS.forEach(id => { const a = A(id); if (!a.n.vis) return; const q = FACE[id], p = M4.pt(a.n.M, q), s = f.G.proj(S, [p[0], p[1], p[2]]); if (!s) return; const r = q[3] * a.s / (s[2] * hw) * W / 2; if (r > W * .6) return; R.push([s[0] * W, s[1] * H, r, id === b.id ? 1.6 : 1, id === b.id]); });
      const faces = R.slice(); if (f.keepOut) f.keepOut().forEach(q => R.push(q)); if (f.T.plan.vis){ const p = M4.pt(f.T.plan.M, [0, 0, 0]), q = f.G.proj(S, [p[0], p[1], p[2]]); if (q) R.push([q[0] * W, q[1] * H, .5 / (q[2] * hw) * W / 2, .8]); }
      const lo = 54, hi = (f.ask && f.hy ? f.hy - 8 : H - 18) - b.h, cost = (dx, dy) => { const X = clamp(cx + dx, b.w / 2 + 8, W - b.w / 2 - 8), T = clamp(top + dy, lo, hi), [px, py, qx, qy] = base(X, T), tl = Math.hypot(qx - px, qy - py); let c = Math.abs(X - cx) * .5 + Math.abs(T - top) * .8 + Math.max(0, tl - 72) * 1.5;
        R.forEach(([rx, ry, r, w]) => { const ox = Math.max(0, Math.abs(rx - X) - b.w / 2), oy = Math.max(0, Math.max(T - ry, ry - T - b.h)), g = r + 3 - Math.hypot(ox, oy); if (g > 0) c += (60 + g * 9) * w; });
        faces.forEach(([rx, ry, r, , me]) => { if (me) return; for (let k = 1; k <= 3; k++){ const u = k / 3.4, g = r * .8 - Math.hypot(rx - mix(px, qx, u), ry - mix(py, qy, u)); if (g > 0) c += 26 + g * 2; } });   // 尾巴不要劃過別人的臉
        f.b.forEach(o => { if (o !== b && o.box){ const [a0, b0, a1, b1] = o.box; if (X - b.w / 2 < a1 + 4 && X + b.w / 2 > a0 - 4 && T < b1 + 4 && T + b.h > b0 - 4) c += 500; } }); return c; };
      let best = null, bc = 1e9; const cur = b.nx === undefined ? null : cost(b.nx, b.ny); for (let i = -5; i <= 5; i++) for (let j = -7; j <= 7; j++){ const dx = i * W * .07, dy = j * 18, c = cost(dx, dy); if (c < bc - .5){ bc = c; best = [dx, dy]; } }
      if (b.nx === undefined){ [b.nx, b.ny] = best; b.dx = b.nx; b.d2 = b.ny; } else if (cur > bc + 200 && !b.mv && !f.sway){ b.mv = 1; [b.nx, b.ny] = best; }   // 真的蓋到臉才讓，一句話最多讓一次
    }
    { const k = 1 - Math.exp(-dt * 3.5); b.dx += (b.nx - b.dx) * k; b.d2 += (b.ny - b.d2) * k; } const X = clamp(cx + b.dx, b.w / 2 + 8, W - b.w / 2 - 8), T = clamp(top + b.d2, 54, (f.ask && f.hy ? f.hy - 8 : H - 18) - b.h); b.box = [X - b.w / 2, T, X + b.w / 2, T + b.h];
    const q9 = base(X, T); q9[0] -= X; q9[1] -= T; if (!b.q9 || b.snap) b.q9 = q9; else { const k = 1 - Math.exp(-dt * 9); b.q9 = b.q9.map((v, i) => mix(v, q9[i], k)); }   // 尾巴換邊、換指頭頂或臉的時候也慢慢轉過去
    const px = b.q9[0] + X, py = b.q9[1] + T, [, , qx, qy] = b.q9, vx = qx - px, vy = qy - py, st = b.el.style; b.tip = [qx, qy]; st.setProperty('--bx', (px - X + b.w / 2).toFixed(1) + 'px'); st.setProperty('--by', (py - T).toFixed(1) + 'px'); st.setProperty('--tl', clamp(Math.hypot(vx, vy), 11, 92).toFixed(1) + 'px'); st.setProperty('--ta', (Math.atan2(-vx, vy) * 180 / PI).toFixed(1) + 'deg'); return [X, T];
  }

  /* ---------- 拍照 ----------
     從紙雕相機的位置，把這一格另外畫一張。桌子、相機、桌上的東西先藏起來（牠們在鏡頭後面）。tweak：只在照片裡挪一下（貓咪老師湊到鏡頭前面） */
  const PCAM = {eye: [.05, 1.95, 6.3], at: [.0, 1.22, .6], fov: 57, roll: 0, near: .2, far: 60}, TW = 576, TH = 432;
  function shoot(i, tweak){
    const S = f.S, G = f.G, back = {cam: S.cam, dof: S.dof, post: S.post, sh: S.env}, hid = f.behind.filter(n => n.vis !== false); hid.forEach(n => { n.vis = false; }); const undo = tweak && tweak(); if (undo) IDS.forEach(id => A(id).pose(Math.floor(f.t * 12)));
    S.cam = PCAM; S.dof = [5.6, 3.4, 9, .5, .5]; S.post = {bloom: .3, th: .85, vig: .34, grain: .03, exp: 1.12, sat: 1.04}; const n = G.sprites.n; G.sprites.n = 0; G.draw(S); G.sprites.n = n;
    const W = f.cv.width, H = f.cv.height, asp = W / H, cw = asp < .8 ? W : W * .8 / asp, ch = cw * .75, c = document.createElement('canvas'); c.width = Math.round(TW * PW / 1); c.height = Math.round(c.width * PH / PW); const x = c.getContext('2d'), m = c.width * .034, iw = c.width - m * 2, ih = iw * .75; x.fillStyle = '#fffaf0'; x.fillRect(0, 0, c.width, c.height); x.imageSmoothingQuality = 'high'; x.drawImage(f.cv, (W - cw) / 2, (H - ch) / 2, cw, ch, m, m, iw, Math.min(ih, c.height - m * 2)); x.strokeStyle = 'rgba(58,47,63,.18)'; x.lineWidth = 1; x.strokeRect(m, m, iw, Math.min(ih, c.height - m * 2));
    if (f.tx[i]) f.G.tex(c, {t: f.tx[i]}); else f.tx[i] = G.tex(c); if (f.keepShots) f.keepShots[i] = c;
    if (undo){ undo(); IDS.forEach(id => smooth(A(id), 0)); } hid.forEach(n => { n.vis = true; }); S.cam = back.cam; S.dof = back.dof; S.post = back.post; f.got = Math.max(f.got, i + 1);
  }
  // 按下去那一瞬間每一隻在做什麼（只有照片裡這樣擺；鏡頭裡牠們正要做、或剛做完）
  const ph = o => () => { const b = Object.keys(o).map(id => { const a = A(id), v = {}; Object.keys(o[id]).forEach(k => { v[k] = a[k]; }); Object.assign(a, o[id]); return [a, v]; }); return () => b.forEach(([a, v]) => Object.assign(a, v)); };
  // 喀嚓：聲音、一圈柔光、白色的相框閃一下。照片在下一次畫圖之前拍
  function snap(tweak){ const i = f.shots++; f.snd.shutter(1); f.press = 1; f.want.push([i, tweak]); if (!f.fast){ const a = f.el.querySelector('.ny-fl'), b = f.el.querySelector('.ny-fr'); [a, b].forEach(e => { e.classList.remove('on'); }); const w = Math.min(f.W - 22, (f.H - 40) * 4 / 3), h = w * .75; b.style.width = w + 'px'; b.style.height = h + 'px'; b.style.top = clamp(f.H * .5 - h / 2, 8, f.H) + 'px'; void a.offsetWidth; [a, b].forEach(e => e.classList.add('on')); f.buzz(8); } return wait(.05); }

  /* ---------- 準備 ---------- */
  async function setup(kit, ff, step){
    K = kit; f = ff; ({clamp, mix, sm, E, CALM} = K); if (!document.getElementById('ny26-css')){ const s = document.createElement('style'); s.id = 'ny26-css'; s.textContent = CSS; document.head.appendChild(s); }
    const G = f.G, S = f.S, me = f, beat = () => new Promise(r => setTimeout(r, f.o.now ? 0 : 12)); f.snd = NY26Snd.attach(f.snd);
    f.el.classList.add('ny'); ['ny-fl', 'ny-fr'].forEach(c => { const d = document.createElement('div'); d.className = c; f.el.insertBefore(d, f.el.querySelector('.x25-bs')); });
    // 左上角「離開」：下次進來可以從這一幕繼續（右上角的「跳過」是直接看片尾）
    if (!f.o.book){ const q = document.createElement('button'); q.type = 'button'; q.className = 'ny-q'; q.textContent = '離開'; q.onclick = e => { e.stopPropagation(); K.leave(); }; f.el.appendChild(q); }
    f.rig = {C: Object.assign({}, DEF), k: 0, push: 0}; f.lamp = 1; f.moon = 1; f.dz = 0; f.sky = {v: 0, to: 0, c: [1, .8, .5]}; f.tx = []; f.want = []; f.shots = f.got = 0; f.press = 0; f.dialA = 0; f.fw = []; f.glow = null; f.cs = null; f.dodge = dodge;
    f.R = X3Set.room(G, {ny: 1}); f.moonCard = f.R.nodes.find(n => n.fuzz === 0 && n.tint && Math.abs(n.tint[3] - .85) < .001) || {}; step(.76); await beat(); if (me.dead) return;
    const T = f.T = {table: S26.table(G), bench: S26.bench(G), stool: S26.stool(G), books: S26.books(G), cam: S26.camera(G), star: S26.star(G), plan: S26.plan(G), wall: S26.wall(G), clock: S26.clock(G), far: S26.far(G)}; step(.84); await T.plan.ready; await beat(); if (me.dead) return;
    const hm = S26.hat(G); IDS.forEach(id => { A(id).hn = {m: hm, M: M4.id(), vis: false}; }); A('snoopy').on[0].keep = 1; f.arm = armRig(A('sloth').d);
    const bk = await all([S26.backs(G, A('snoopy').d, x => { x.fillStyle = '#f7f3ea'; x.fillRect(0, 0, 512, 512); x.fillStyle = '#3c3640'; x.beginPath(); x.ellipse(70, 190, 74, 130, .12, 0, 7); x.ellipse(442, 190, 74, 130, -.12, 0, 7); x.fill(); }), S26.backs(G, A('moodeng').d, x => { const g = x.createLinearGradient(0, 60, 0, 472); g.addColorStop(0, '#a08074'); g.addColorStop(.55, '#b8978a'); g.addColorStop(1, '#dcb5a6'); x.fillStyle = g; x.fillRect(0, 0, 512, 512); })]); A('snoopy').on.push(bk[0]); A('moodeng').on.push(bk[1]);
    f.ck = S26.TB; f.cookie = A('nyanko').on[0]; f.S.post = post(); f.S.env = Object.assign({}, ENV.eve);
    f.blank = (() => { const c = document.createElement('canvas'); c.width = c.height = 4; const x = c.getContext('2d'); x.fillStyle = '#f3ead6'; x.fillRect(0, 0, 4, 4); return G.tex(c); })(); for (let i = 0; i < SHOTS; i++) f.tx[i] = null;
    T.far.vis = false; T.star.on = 'sloth'; f.lift = 0; f.camAt = [...CAM.p]; f.camYaw = 0; T.plan.vis = false; T.books.forEach(b => { b.vis = false; });
    const cn = T.cam.nodes, stars = [T.star.s, T.star.stick]; f.behind = [T.table, ...cn, T.plan, ...f.C.nodes];
    f.cast2 = () => IDS.flatMap(id => { const a = A(id); return [a.n, a.hn, ...a.on.map(q => q.n)]; });
    f.base = [...f.R.nodes, T.table, T.bench, T.stool, ...T.books, ...cn, ...stars, T.plan, ...T.wall, ...T.clock.nodes, T.far, ...f.C.nodes, ...f.cast2()]; S.nodes = f.base.slice(); f.R.door.M = M4.trs(f.R.door.at); f.R.lamp.M = M4.trs(f.R.lamp.at); f.R.bulb.M = M4.trs(f.R.bulb.at); f.R.bulb.vis = true; f.R.note.vis = false; stoolAt(SP.sloth);
    plate([1.55, TB.y + .02, 5.2]); clear();
    // 每一格畫之前：相機、星星、鏡頭、燈光；再來才拍照（位置都定了）
    f.pre = dt => { if (f.dead) return; if (f.out) OUT.pre(dt); if (!f.fast) IDS.forEach(id => smooth(A(id), dt)); f.press *= Math.exp(-dt * 14); T.cam.set(M4.trs(f.camAt, f.camYaw, 0, 0, CAM.s), {press: Math.min(1, f.press * 1.6), dial: f.dialA}); starTick(dt); tabVis(); if (f.onPre) f.onPre(dt); rigTick(dt); if (f.out){ OUT.tick(dt); f.S.cam = Object.assign({}, f.cam, {near: .3, far: 420}); } else { light(dt); f.S.cam = Object.assign({}, f.cam, {near: .15, far: 60}); fire(dt); } shake(); while (f.want.length) shoot(...f.want.shift()); };
    OUT.init(kit, ff); { const L = [['town', 'star', 'sled'], ['photo', 'rush'], ['rush', 'look'], ['look', 'flip'], ['cozy', 'dash', 'ask', 'carry'], ['carry', 'hill', 'sky', 'tag', 'last']], k = f.o.from || 0, sc = f.snd.score; await sc.ready(f.o.book ? ['last'] : L[k].slice(0, 1), 2500); if (me.dead) return; if (!f.o.book) sc.ready([...new Set(L.slice(k).flat())]); }
    if (f.o.from >= 3 || f.o.book) await build(); step(.95);
  }
  // 拍娃娃的近景：桌子和桌上的東西會擋在前面，先收起來（nt＝1）
  function tabVis(){ const h = !!f.tabOff, T = f.T; if (h === f.tabH) return; f.tabH = h; [T.table, ...T.cam.nodes].forEach(n => { n.vis = !h; }); f.C.plate.vis = !h && !f.noPlate; f.C.cs.forEach((q, i) => { q.vis = !h && !f.noPlate && !(f.eaten && i === 3); }); }
  const post = () => ({bloom: .5, vig: .38, th: .86, sat: 1.05, grain: .028, fade: [0, 0, 0, 0]});
  const shake = () => { const s = f.shk; if (!s || f.t > s.t || CALM) return; const q = (s.t - f.t) / s.d * s.a; f.S.cam.eye = [f.S.cam.eye[0] + Math.sin(f.t * 61) * q, f.S.cam.eye[1] + Math.sin(f.t * 73) * q, f.S.cam.eye[2]]; };
  function plate(p){ const M = f.plateM = M4.trs(p, .3, 0, 0, .78); f.C.plate.M = f.C.crumbs.M = M; f.C.cs.forEach(q => { q.M = M4.mul(M, q.loc); q.vis = true; }); f.C.plate.vis = true; f.C.crumbs.vis = false; }
  // 星星在誰手上：hug（抱著）、sloth（lift 0 在身前、1 舉過頭頂）、air（自己飛）、egg（蛋黃哥肚子上）、book（封面上）、off
  const LIFT = [[0, -.30, .50, 1.02], [.34, -.44, .86, .92], [.62, -.50, 1.30, .74], [1, -.22, 1.86, .30]];
  function starTick(){
    const T = f.T.star, s = f.star2 || (f.star2 = {p: [0, 0, 0], r: 0, y: 0, k: 1}); let M = null, st = false;
    if (T.on === 'sloth'){ const n = A('sloth').n.M, u = clamp(f.lift), i = Math.max(1, LIFT.findIndex(q => q[0] >= u)), a = LIFT[i - 1], b = LIFT[i], t = sm((u - a[0]) / (b[0] - a[0])), q = [1, 2, 3].map(j => mix(a[j], b[j], t)), w = M4.pt(n, q).slice(0, 3), h = M4.pt(n, [-.60, .46, .42]).slice(0, 3), sw = Math.sin(f.t * 1.7) * .05; s.p = w; M = M4.mul(M4.trs(w, 0, 0, 0), M4.mul(rot(n), M4.trs([0, 0, .03], 0, -.05, sw))); T.stick.M = S26.stickM(w, h); st = true; }
    else if (T.on === 'air') M = M4.trs(s.p, s.y, s.x || 0, s.r);
    else if (T.on === 'egg'){ const n = A('egg').n.M, w = M4.pt(n, [.02, .30, .42]).slice(0, 3); s.p = [w[0], w[1] + .02, w[2]]; M = M4.trs([w[0], w[1] + .16, w[2] - .04], 0, -.75, .14 + Math.sin(f.t * 2.1) * .03); }
    else if (T.on === 'hug') M = OUT.starHug();                             // 抱在懷裡（序幕）
    else if (T.on === 'book') M = f.book && f.book.st.open > .9 ? null : f.bookStar();   // 封面攤開朝下的時候星星壓在桌上，看不到
    T.s.vis = !!M && T.on !== 'off'; if (M) T.s.M = M; T.stick.vis = st || !!T.keepStick; if (!st && T.keepStick){ const h = M4.pt(A('sloth').n.M, [-.60, .46, .42]).slice(0, 3); T.stick.M = S26.stickM([h[0] + .14, h[1] + .52, h[2] + .34], h); }
  }
  const rot = m => { const r = m.slice(); r[12] = r[13] = r[14] = 0; const s = Math.hypot(r[0], r[1], r[2]) || 1; for (let i = 0; i < 11; i++) r[i] /= s; return r; };

  /* ---------- 煙火 ----------
     畫在窗框和窗外那張紙中間，超出窗戶的不畫。每一發：升上去、散開、慢慢掉、變淡。亮的時候房間跟著亮一下 */
  const FC = [[1, .80, .40], [1, .52, .42], [.45, .86, .92], [1, .94, .78], [.98, .62, .80], [.62, .92, .58]];
  function firework(o = {}){ const W = f.R.win, c = FC[o.c === undefined ? Math.floor(Math.random() * FC.length) : o.c], x = o.x === undefined ? mix(W.x[0] + .5, W.x[1] - .5, Math.random()) : o.x, y = o.y === undefined ? mix(4.55, 5.75, Math.random()) : o.y, n = o.n || 62; f.fw.push({a: f.t, x, y, x0: x + (Math.random() - .5) * .3, R: o.R || .85 + Math.random() * .5, c, c2: FC[Math.floor(Math.random() * FC.length)], n, up: o.up === undefined ? .7 : o.up, s: Math.random() * 9, near: o.near === undefined ? .6 : o.near, bang: false}); if (f.fw.length > 7) f.fw.shift(); if (o.near > .5) f.snd.whistle(.6); }
  function fire(){
    const W = f.R.win, z = W.z - .015, X = f.G.sprites; f.fw = f.fw.filter(q => { const t = f.t - q.a; if (t < q.up){ const u = E.out(t / q.up); for (let i = 0; i < 5; i++){ const v = Math.max(0, u - i * .035), y = mix(W.y[0], q.y, v); if (y > W.y[0]) X.add(mix(q.x0, q.x, v), y, z, .045 - i * .006, [1, .9, .66], .8 - i * .15, 0, 1); } return true; }
      if (!q.bang){ q.bang = true; f.snd.boom(q.near); f.sky.to = Math.min(1.3, f.sky.to + .5 + q.near * .5); f.sky.c = q.c; } const u = (t - q.up) / 2.1; if (u >= 1) return false; const r = q.R * (1 - Math.exp(-u * 4.2)), al = Math.pow(1 - u, 1.3), dn = u * u * .42;
      if (u < .16) X.add(q.x, q.y, z, q.R * 1.1, [1, .97, .88], .42 * (1 - u / .16), 0, 1); X.add(q.x, q.y, z, q.R * 2 * (1 - u * .3), q.c, .28 * al, 0, 1);
      for (let i = 0; i < q.n; i++){ const a = K.hs(i + q.s) * PI * 2, ph = Math.acos(1 - 2 * K.hs(i * 3.1 + q.s)), k = r * (.86 + .14 * K.hs(i + 5)), x = q.x + Math.cos(a) * Math.sin(ph) * k, y = q.y + Math.cos(ph) * k - dn; if (x < W.x[0] || x > W.x[1] || y < W.y[0] || y > W.y[1]) continue; const tk = u > .45 ? .5 + .5 * Math.sin(f.t * 22 + i * 7) : 1; const co = i % 3 ? q.c : q.c2; X.add(x, y, z, .115, co, al * tk, 0, 1); X.add(x, y, z, .036, [1, .98, .9], .9 * al * tk, 0, 1); for (let j = 1; j < 4; j++){ const w = 1 - j * .09 * (1 - u * .5), tx = q.x + (x - q.x) * w, ty = q.y + (y + dn - q.y) * w - dn * .8; if (ty > W.y[0] && ty < W.y[1] && tx > W.x[0] && tx < W.x[1]) X.add(tx, ty, z, .075 - j * .012, co, al * tk * (.42 - j * .10), 0, 1); } }
      return true; });
  }
  // 連著放：gap 平均隔幾秒，回傳收掉的函式
  function show(gap = .8, o = {}){ let n = f.t + .1; const off = ev(() => { if (f.t < n) return; n = f.t + gap * (.6 + Math.random() * .8); firework(o); }); return off; }

  /* ================= 站位 ================= */
  const SP = {dino: [-2.2, Y, -1.0], sloth: [.72, Y + .45, -.75], platy: [2.8, Y, .5], moodeng: [-.7, Y, .62], snoopy: [1.72, Y, 1.2], dog: [-1.95, Y, 1.95], nyanko: [-.86, Y, 2.1], piggy: [1.12, Y, 2.8], egg: [.32, Y, 3.12]}, SY = {dino: .12, sloth: -.04, platy: -.12, moodeng: .02, snoopy: -.12, dog: .4, nyanko: .04, piggy: -.25, egg: .1};
  const BKH = .57;                                                       // 兩本書疊起來多高
  const bookPut = (dx = 0, r = 0, dz = 0) => { const p = SP.moodeng; f.T.books[0].M = M4.trs([p[0] + dx * .5, Y - .02, p[2] + dz], .04 + r * .5); f.T.books[1].M = M4.trs([p[0] + dx, Y + .285, p[2] + dz], -.07 + r); f.T.books.forEach(b => { b.vis = true; }); };
  const stoolAt = p => { f.T.stool.M = M4.trs([p[0], Y - .02, p[2]]); };
  const group = () => { clear(); stoolAt(SP.sloth); IDS.forEach(id => { if (id === 'egg') lie('egg', SP.egg, SY.egg); else put(id, SP[id], SY[id]); }); A('moodeng').p[1] = Y + BKH - .02; bookPut(); };
  const WIDE = {at: [0, 1.1, 1.2], pit: .27, w: 6.9, h: 4.2, sy: .53, r: 4.4, blur: .4, nt: 0};
  // 等你動手的小段子：順序每次不一樣，講過的不重複；最後一段是空的，講完就安靜等
  const shuffle = L => { const a = L.slice(); for (let i = a.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const back = id => { if (FLAT.includes(id)){ const a = A(id); a.on[a.on.length - 1].k = 1; a.yaw = PI; } };   // 立牌的背面
  const bits = L => [...shuffle(L), [1]], ASK = {loop: 3, first: 9, gap: 6};

  /* ================= 第一幕：拍一張全家福 ================= */
  async function act1(){
    const {T, S, snd} = f; indoor(); clear(); f.nt = 1; f.lamp = f.moon = 1; f.noPlate = 0; f.eaten = 0; f.tabH = null; f.camAt = [-1.35, TB.y, 5.0]; f.camYaw = .35; stoolAt(SP.sloth); f.S.env = Object.assign({}, ENV.eve); f.S.post = post(); f.S.post.fade = [.03, .02, .03, 1]; T.clock.set(-28); f.dialA = 0; f.lift = 0; T.star.on = 'sloth'; T.books.forEach(b => { b.vis = false; }); T.plan.vis = false;
    put('snoopy', [.3, TB.y + .01, 5.0], .05); put('dino', [-2.35, Y, .15], .3); put('piggy', [-1.05, Y, 2.35], .35); put('sloth', SP.sloth, SY.sloth); put('platy', [2.95, Y, 1.2], -.35); put('moodeng', [-.75, Y, .7], .1); put('dog', [-2.6, Y, 2.95], .8); put('nyanko', [3.3, Y, 2.0], -.6); lie('egg', [2.35, Y, 2.95], -.2);
    // 構圖的紙：史努比拿在旁邊
    const pl = {k: 0}; const planOff = ev(() => { T.plan.vis = pl.k > .02; if (T.plan.vis) T.plan.M = M4.mul(A('snoopy').n.M, M4.trs([1.12, .62 + Math.sin(f.t * 1.6) * .015, .14], -.12, -.06, .05 - (1 - pl.k) * .8, Math.max(.05, pl.k))); });
    cut({at: [0, 1.7, 1.2], pit: .2, w: 8.2, h: 5.2, sy: .53, r: 6, blur: .3, nt: 0}); snd.score.play('photo', {at: .5}); tw(1.5, t => { S.post.fade = [.03, .02, .03, 1 - t]; });
    // 開場：各忙各的，鏡頭慢慢靠過去
    hop(A('dog'), [-2.05, Y, 2.5], 1.3, {n: 3, h: .22, v: .3, yaw: .5}); wait(1.6).then(() => jump(A('moodeng'), .22, .3, 2)); await wait(1.4); cut({at: [.55, 1.5, 5.0], pit: .12, w: 3.3, h: 2.5, sy: .53, r: 1.6, nt: 0}, 3.4); await wait(2.3); jump(A('snoopy'), .16, .3); await wait(1.0);
    await say('snoopy', '各位，今晚有一個重要任務。'); ['dog', 'piggy', 'moodeng'].forEach(k => face(k, 'snoopy'));
    cut({at: [-1.7, .95, 1.1], pit: .1, yaw: -.08, w: 4.1, h: 2.6, sy: .54, fit: ['dino', 'piggy']}); await jump(A('dino'), .2, .32); await say('dino', '要炸東西嗎？吼！'); await face('piggy', 'dino', .2); await say('piggy', '你先不要。'); face('piggy', [0, 0, 9], .3);
    cut({at: [.72, 1.42, 5.0], pit: .1, w: 3.2, h: 2.4, sy: .53, r: 1.6, nt: 0}); snd.paper(); tw(.45, t => { pl.k = t; }, E.back); await wait(.55); await say('snoopy', '拍一張今年最後的全家福。'); cut({at: [1.3, 1.36, 5.1], pit: .06, w: 2.1, h: 1.8, sy: .5, r: 1.2, nt: 0}, 1.1); await wait(1.7);
    cut({at: [.6, 1.42, 5.1], pit: .06, w: 3.0, h: 2.3, sy: .53, r: 1.6, nt: 0}, .7); await wait(.5); hop(A('snoopy'), [.3, TB.y + .01, 5.4], .4, {n: 1, h: .2, yaw: .02}); await wait(.45); await say('snoopy', '讀者，攝影師就交給你了。'); nod('snoopy'); await wait(.4); tw(.3, t => { pl.k = 1 - t; });
    // 大家去站好
    cut(WIDE); f.camAt = [...CAM.p]; f.camYaw = 0; put('snoopy', [.9, Y, 3.4], .1); hop(A('snoopy'), SP.snoopy, 1.0, {n: 3, h: .25, yaw: SY.snoopy, v: .5}); hop(A('dino'), SP.dino, .9, {n: 2, h: .25, yaw: SY.dino}); hop(A('dog'), SP.dog, .7, {n: 2, h: .25, yaw: SY.dog, v: .5}); hop(A('piggy'), SP.piggy, 1.3, {n: 6, h: .16, yaw: SY.piggy, v: .35}); hop(A('moodeng'), SP.moodeng, .5, {n: 1, h: .3, yaw: 0}); await wait(1.1);
    { const n = A('nyanko'); await hop(n, SP.nyanko, 1.0, {n: 4, h: .2, v: .4, yaw: SY.nyanko}); }
    cut({at: [-.5, .85, 1.4], pit: .1, w: 3.3, h: 2.5, sy: .56, fit: ['nyanko', 'moodeng']}); await say('nyanko', '本大爺站這裡。'); await jump(A('moodeng'), .3, .3); await say('moodeng', '你擋到我了！！'); await say('nyanko', '那你站高一點。'); face('moodeng', [3, 0, 1], .16);
    // 搬兩本書，站上去
    cut({at: [-.55, 1.15, .9], pit: .1, w: 4.6, h: 3.2, sy: .55}, .5); { const m = A('moodeng'), q = SP.moodeng; await hop(m, [-3.0, Y, .55], .7, {n: 4, h: .3, v: .8, yaw: -.3}); await wait(.22); const B = T.books; let bx = -3.9; const mv = ev(() => { B[0].vis = B[1].vis = true; B[0].M = M4.trs([bx, Y - .02, q[2]], .04); B[1].M = M4.trs([bx + .06, Y + .285, q[2]], -.07); }); m.p = [-4.9, Y, q[2]]; await all([tw(.95, t => { bx = mix(-3.9, q[0], t); m.p = [bx - .9 * (1 - Math.max(0, t - .8) * 5) - .9 * Math.max(0, t - .8) * 5, Y, q[2] - .02]; m.rol = Math.sin(t * PI * 6) * .05; }, E.io), (async () => { for (let i = 0; i < 4; i++){ snd.slide(.8); await wait(.22); } })()]); mv(); bookPut(); m.rol = 0; m.yaw = .02;
      const a = m.p.slice(); snd.hop(1); await tw(.42, t => { m.p = V.mix(a, [q[0], Y + BKH - .02, q[2]], t); m.up = Math.sin(t * PI) * .8; m.sq = 1.05; }, E.lin); m.up = 0; m.sq = .84; snd.thud(.6); pose(m, {sq: 1}, .16); }
    await say('moodeng', '這樣夠高了吧！！'); cut(GRP); face('dino', 'moodeng'); face('piggy', 'moodeng', .2); nod('sloth', .7, .1); await wait(.35); await say('piggy', '你現在擋到全部的人了。');
    // 蛋黃哥從旁邊咕嚕咕嚕滾到最前面，躺下
    face('piggy', [0, 0, 9], .3); cut({at: [.75, .62, 2.85], pit: .1, w: 3.2, h: 2.2, sy: .55}, .9); A('egg').p = [4.6, Y + .38, 3.75]; await wait(.45); wait(.9).then(() => cut({at: [.3, .62, 2.85], pit: .1, w: 3.3, h: 2.2, sy: .55}, 1.5)); await roll([SP.egg[0], SP.egg[1] + .38, SP.egg[2]], 1.38, 2.6, {yaw: SY.egg}); await pose(A('egg'), {sq: .93}, .16); pose(A('egg'), {sq: 1}, .3); face('piggy', 'egg', .25); await wait(.35);
    await say('piggy', '蛋黃哥，你可以坐起來嗎？'); await wait(.4); await say('egg', '我有入鏡。'); await say('piggy', '你看起來像地毯。'); await wait(.25); await say('egg', '那也有入鏡。'); palm();
    // 薯餅的星星
    await wait(.55); A('snoopy').p = [3.5, Y, 1.2]; A('platy').p = [3.6, Y, 2]; A('piggy').p = [3.4, Y, 3]; cut({at: [.75, 1.4, -.5], yaw: .1, pit: .12, w: 3.4, h: 2.7, sy: .54, r: 1.7, fit: ['sloth']}); snd.score.dim(.55, .6); await wait(.7); await say('sloth', '我想把這個舉起來。'); { const d = A('dog'); await hop(d, [-.55, Y, 1.7 - .2], .01, {n: 1}); d.vis = true; d.p = [3.0, Y, .5]; d.yaw = -1; fit('sloth', 'dog'); await hop(d, [1.95, Y, .25], .4, {n: 2, h: .35, yaw: -.75}); await say('dog', '汪！我幫你！'); await say('sloth', '我自己來就好了。'); fit('sloth'); hop(d, [3.2, Y, 1.0], .5, {n: 2, h: .25, yaw: .3, v: .5}); }
    await tw(2.2, t => { f.lift = .07 * t; }, E.io); await wait(.5);
    // 旋鈕：鴨比看了一下相機
    snd.score.dim(1, .6); put('dog', SP.dog, SY.dog); face('piggy', [0, 0, 9], .01); { A('snoopy').p = SP.snoopy.slice(); A('piggy').p = SP.piggy.slice(); const p = A('platy'); p.p = [-3.1, TB.y + .01, 4.62]; p.yaw = 1.42; cut({at: [-.62, 1.22, 4.75], yaw: -.12, pit: .36, w: 3.1, h: 2.2, sy: .53, r: 1.5, nt: 0}); await wait(.5); await hop(p, [-2.28, TB.y + .01, 4.66], .45, {n: 2, h: .12, yaw: 1.42, v: .4}); await wait(.35); pose(p, {pit: .10}, .2); await wait(.16); snd.dial(); await tw(.62, t => { f.dialA = PI * t; }, E.io); pose(p, {pit: 0}, .3); await wait(.45); await say('platy', '咦，這個好像比較厲害。'); await wait(.2); cut(WIDE); p.p = [3.2, Y, 2.2]; p.yaw = -.6; await hop(p, SP.platy, .7, {n: 2, h: .2, yaw: SY.platy, v: .5}); }
    planOff(); T.plan.vis = false; await pressIt();
  }

  /* ---------- 互動一：按快門 ---------- */
  async function pressIt(){
    const {T, snd} = f; group(); f.dialA = PI; f.held = 0; const bp = () => M4.pt(M4.trs(f.camAt, f.camYaw), [T.cam.top[0], T.cam.top[1] + .02, 0]).slice(0, 3);
    await wait(.2); cut({at: [.14, 1.28, 4.5], pit: .36, w: 2.5, h: 2.0, sy: .66, r: 1.3, blur: .5, push: 0, nt: 0}, 1.0); await wait(.9); IDS.forEach(id => { A(id).jit = .6; });
    let hit = 0, no = 0; f.onTap = (x, y) => { const s = f.G.proj(f.S, bp()); if (!s) return; const d = Math.hypot(s[0] * f.W - x, s[1] * f.H - y); if (d < Math.max(74, Math.min(f.W, f.H) * .24)) hit = 1; else no = f.t; };
    const off = ev(() => { const p = bp(), t = f.t, X = f.G.sprites, k = .5 + .5 * Math.sin(t * 2.4), b = f.t - no < .7 ? 1.6 : 1; X.add(p[0], p[1] + .03, p[2] + .02, .30 + .05 * k, [1, .74, .42], (.26 + .16 * k) * b, 0, 1); X.add(p[0], p[1] + .02, p[2] + .02, .17 + .10 * ((t * .55) % 1), [1, .9, .7], .55 * (1 - (t * .55) % 1) * b, 5, 1); });
    f.held = 0; await K.ask('按下相機的快門', Object.assign({}, ASK, {ok: () => hit || f.held, bits: bits([
      [() => jump(A('moodeng'), .2, .28), () => say('moodeng', '我這邊比較好看！！'), () => pose(A('moodeng'), {yaw: .4}, .2), .5, () => pose(A('moodeng'), {yaw: -.4}, .3), () => face('piggy', 'moodeng'), () => say('piggy', '你兩邊長得一樣。'), () => jump(A('moodeng'), .25, .26, 2), () => say('moodeng', '你不懂！！')],
      [() => face('dog', 'nyanko'), () => say('dog', '汪！拍照要露牙齒嗎？'), () => face('nyanko', 'dog'), () => say('nyanko', '本大爺露牙是要吃東西。'), () => pose(A('dog'), {rol: .3}, .25), () => say('dog', '汪？'), .6],
      [() => nod('snoopy'), () => say('snoopy', '這張照片將成為歷史。'), .5, () => say('egg', '我躺得很有歷史感。'), .4]])}));
    off(); f.onTap = null; f.held = 0; f.press = 1; f.buzz(14); IDS.forEach(id => { A(id).jit = 1; });
  }

  /* ================= 第二幕：相機停不下來 ================= */
  const GRP = {at: [0, 1.0, .9], pit: .22, w: 6.7, h: 3.9, sy: .53, r: 4.6, blur: .4, fit: ['dog', 'nyanko', 'piggy', 'dino', 'platy']};
  async function act2(){
    const {T, snd} = f; group(); f.nt = 1; f.noPlate = 0; f.eaten = 0; f.tabH = null; f.shots = f.got = 0; f.want = []; f.dialA = PI; f.lift = .07; T.star.on = 'sloth'; T.star.keepStick = false; T.clock.set(-24); f.S.env = Object.assign({}, ENV.eve); f.S.post = post(); T.plan.vis = false; f.camAt = [...CAM.p]; f.camYaw = 0; plate([1.55, TB.y + .02, 5.2]); f.S.nodes = f.base.slice();
    const D = A('dino'), M = A('moodeng'), G = A('dog'), N = A('nyanko'), L = A('sloth'), P = A('piggy'), W = A('platy'), e = A('egg'), y = A('snoopy'), mY = Y + BKH - .02;
    // 1 大家憋著氣，努力微笑
    IDS.forEach(id => { A(id).sq = 1.03; A(id).jit = .2; }); await wait(.12); await snap(); cut(GRP); snd.score.play('rush', {at: .45}); await wait(1.0); IDS.forEach(id => { pose(A(id), {sq: 1}, .2); A(id).jit = 1; }); await wait(.26); jump(M, .55, .46); pose(G, {rol: .34}, .18); face('piggy', 'dino', .18); await wait(.24);
    // 2、3 還在拍：彈跳豬在跳、龍龍往前探
    await snap(ph({moodeng: {up: .6, rol: -.08}, piggy: {yaw: -1.9}, snoopy: {rol: -.16}, dog: {rol: .36, yaw: .9}, sloth: {rol: .08}})); face('dino', 'snoopy', .2); await wait(.3); hop(D, [-1.85, Y, .55], .34, {n: 1, h: .3, yaw: .3}); pose(N, {yaw: 2.6}, .2); jump(G, .5, .42); bump(.1, 3.2, 2.5, .5, {yaw: -.1}); pose(M, {rol: .14}, .2); pose(W, {pit: .14}, .2); await wait(.24); await snap(ph({dino: {p: [-1.8, Y, .8], yaw: .42, rol: .1}, dog: {up: .75, rol: -.2, yaw: .5}, moodeng: {rol: .2, up: 0}, nyanko: {yaw: 2.7, p: [-.6, Y, 2.5]}, snoopy: {rol: .14, up: .25}, piggy: {yaw: .9, p: [1.5, Y, 3.0]}, platy: {pit: .2, yaw: .3}})); pose(W, {pit: 0}, .2); pose(M, {rol: 0}, .2); await wait(.3); await say('dino', '咦？還在拍？'); pose(G, {rol: 0}, .2);
    // 4 龍龍衝到鏡頭前面
    cut({at: [-1.45, .95, 2.3], pit: .1, yaw: .05, w: 4.6, h: 3, sy: .54}); hop(G, [-3.3, Y, 2.35], .4, {n: 1, h: .4, yaw: .9}); wait(.3).then(() => bump(.98, 3.3, -1.38, .7, {yaw: -.12})); await hop(D, [-1.62, Y, 2.35], .62, {n: 2, h: .4, yaw: .24}); pose(D, {rol: .13, pit: -.1}, .22); await say('dino', '這張拍我！吼！'); await snap(ph({moodeng: {rol: -.24}, nyanko: {p: [.55, Y, 2.3], up: .35, yaw: .9}, piggy: {p: [1.75, Y, 2.7], up: .5, yaw: 1.1}, snoopy: {rol: -.24, p: [2.0, Y, 1.1]}, sloth: {rol: -.14}})); await wait(.4);
    // 5 轉身擺姿勢，屁股掃到書
    cut({at: [-1.05, 1.05, 1.2], pit: .12, yaw: .1, w: 4.4, h: 3.2, sy: .55, fit: ['dino'], ft: .2}); face('nyanko', 'dino', .2); await all([pose(D, {yaw: 2.35, rol: -.06, pit: 0}, .5), pose(D, {p: [-1.75, Y, 1.75]}, .5)]); snd.thud(.9); bump(1.6, 3.35, -3.5, .45); f.shk = {a: .05, d: .3, t: f.t + .3};
    let bw = 0, br = 0; const bk = ev(() => bookPut(bw, br)); tw(.3, t => { bw = .26 * t; br = .3 * t; }, E.out3); pose(M, {rol: -.16}, .16); await wait(.1); await snap(ph({nyanko: {p: [.5, Y, 2.5], up: .95, rol: -.55, yaw: .4}, piggy: {yaw: 2.7, p: [1.35, Y, 2.7]}, snoopy: {rol: .2, up: .2}, moodeng: {rol: -.26, p: [-.5, mY, .62]}, platy: {yaw: .45}, sloth: {rol: .12}})); await tw(.55, t => { M.rol = -.16 + Math.sin(t * PI * 3) * .17; }, E.lin); await say('moodeng', '你踩到我的台子了！！'); pose(D, {yaw: .5}, .34); await wait(.6); await say('dino', '不是我做的！'); fit(); hop(D, [-2.75, Y, .1], .7, {n: 2, h: .25, yaw: .35});
    // 6、7 要倒了，旁邊的先閃開，皮蛋衝過來頂住
    cut({at: [-.8, 1.0, 1.1], pit: .1, w: 4.4, h: 3.1, sy: .55}); hop(N, [.15, Y, 2.2], .4, {n: 2, h: .25, v: .5}); hop(P, [1.2, Y, 2.95], .4, {n: 2, h: .18, v: .4, yaw: -.6}); snd.squish(); bump(.15, 3.35, 3.5, .7, {yaw: .1}); const fall = tw(.75, t => { M.rol = .5 * t; M.p[0] = SP.moodeng[0] - .12 * t; }, E.in); await wait(.5); await snap(ph({moodeng: {rol: .52, p: [-.85, mY, .62]}, nyanko: {p: [.55, Y, 2.55], up: .55, rol: -.4, yaw: 1.2}, piggy: {p: [2.0, Y, 3.0], up: .4, yaw: 1.3}, snoopy: {rol: -.18, p: [2.1, Y, 1.3]}, dog: {p: [-2.5, Y, 2.3], up: .55, yaw: 1.2, pit: -.2}, dino: {yaw: 1.0}}));
    await hop(G, [-1.72, Y, .92], .34, {n: 1, h: .3, yaw: 1.3}); await fall; bump(-.45, 3.1, 4.7, .5, {yaw: .1}); pose(M, {rol: .2}, .14, E.back); snd.thud(.4); f.burst && f.burst([-1.3, .9, 1.1], 6, [1, .9, .6], .5, .5); await wait(.1); await snap(ph({nyanko: {p: [.0, Y, 2.35], yaw: -1.3}, piggy: {p: [.75, Y, 3.35], yaw: -1.7}, snoopy: {p: [1.2, Y, 1.5], rol: .12}, dino: {p: [-2.6, Y, .3], pit: -.12, yaw: .3}, platy: {yaw: -.45}})); await say('dog', '汪！'); await say('moodeng', '我自己站得住！！'); await wait(.2);
    // 8 皮蛋走了，只剩尾巴
    face('dog', [-4, 0, 3], .12); bump(.7, 3.2, 1.2 - PI, .9, {yaw: -.1}); hop(G, [-2.3, Y, 2.9], .8, {n: 3, h: .28, yaw: -1.5}).then(() => hop(G, [-3.7, Y, 3.0], .3, {n: 1, h: .2})); await wait(.95); await snap(ph({dog: {p: [-2.62, Y, 2.9], yaw: -1.5}, moodeng: {rol: .34, up: .1}, nyanko: {p: [-1.2, Y, 2.3], yaw: -1.2, up: .3}, piggy: {p: [2.0, Y, 2.4], yaw: -1.0}, snoopy: {up: .4, rol: -.1}, dino: {p: [-2.9, Y, -.3], yaw: .9}})); await pose(M, {rol: .30}, .4, E.in); await tw(.5, t => { M.rol = .30 + Math.sin(t * PI * 4) * .10; }, E.lin); await say('moodeng', '你回來！！', {gap: 0}); 
    // 9 又頂住了
    G.p = [-3.6, Y, 1.9]; bump(-.1, 3.45, .35, .55, {yaw: .1}); await hop(G, [-1.72, Y, .92], .4, {n: 2, h: .35, yaw: 1.3}); pose(M, {rol: .06}, .16, E.back); snd.thud(.35); tw(.3, t => { bw = .26 * (1 - t); br = .3 * (1 - t); }); await snap(ph({dog: {p: [-1.95, Y, 1.3], up: .8, rol: .4, yaw: 1.1}, moodeng: {rol: .4}, nyanko: {p: [.35, Y, 2.2], rol: .3}, piggy: {p: [1.1, Y, 3.0], up: .45, yaw: -.9}, snoopy: {rol: .24}, dino: {pit: -.22, up: .2}, sloth: {rol: .16}})); await wait(.5);
    // 10、11 貓咪老師的餅乾
    e.p = [1.15 - ERB() * .98, Y + .38, 3.25]; e.rol = -1.38;     N.p = [.95, TB.y + .01, 4.95]; N.yaw = -.5;  const ck = f.cookie; ck.k = 0; cut({at: [.52, 1.0, 5.0], pit: .22, yaw: .12, w: 2.7, h: 2.0, sy: .55, r: 1.1, nt: 0}); await wait(.25); f.eaten = 1; f.tabH = null; ck.k = 1; snd.pop(.5); pose(N, {yaw: 0}, .2); P.p = [-.7, TB.y - .5, 5.3]; P.yaw = 1.2; await wait(.3); hop(P, [.02, TB.y + .01, 5.3], .3, {n: 1, h: .35, yaw: 1.55, v: .4}); await wait(.42); await say('piggy', '你現在吃什麼餅乾啦。'); const near = (x, y, z, o = {}, w = {}) => ph(Object.assign({nyanko: Object.assign({p: [x, y, z], yaw: 0}, o), piggy: {vis: false}}, w));
    await snap(near(.28, 1.5, 5.2, {}, {dog: {p: [-1.9, Y, 2.2], yaw: .9}, moodeng: {rol: -.1}})); await say('nyanko', '本大爺只吃一口。'); await pose(N, {pit: .18}, .1); snd.crunch(1); ck.k = 0; pose(N, {pit: 0, sq: .86}, .12); f.burst && f.burst([.95, 1.0, 5.15], 5, [.86, .64, .38], .35, .4); await wait(.12); await snap(near(-.24, 1.36, 5.2, {rol: .2, yaw: .25, sq: .9}, {dog: {p: [-2.1, Y, 1.0], up: .5, yaw: .8}, moodeng: {rol: .12, up: .3}, snoopy: {rol: -.2, up: .2}})); tw(1.0, t => { N.sq = .9 + Math.sin(t * PI * 8) * .045; if (t >= 1) N.sq = 1; }, E.lin); snd.crunch(.7); await wait(.55); nod('piggy', .5, .2); await wait(.5);
    // 12 星星升到胸口
    N.p = SP.nyanko.slice(); e.p = [SP.egg[0], SP.egg[1] + .38, SP.egg[2]]; e.rol = 1.38; e.yaw = SY.egg; P.p = SP.piggy.slice(); P.yaw = SY.piggy; cut({at: [.5, 1.5, .0], yaw: .1, pit: .12, w: 3.7, h: 2.9, sy: .55, r: 2}); await tw(2.0, t => { f.lift = mix(.07, .36, t); }, E.io); await snap(ph({dog: {p: [-1.6, Y, 2.1], yaw: .7, rol: -.12}, nyanko: {p: [-.55, Y, 2.5], yaw: .3}, piggy: {p: [1.2, Y, 2.6]}, dino: {p: [-2.3, Y, -.5], yaw: .4}, snoopy: {rol: .08}})); await wait(.3);
    // 13、14 龍龍想把屁股收起來，往後退，撞到星星
    D.p = [-1.75, Y, -.75]; D.yaw = .4; pose(D, {yaw: 1.1}, .5); await wait(.35); await tw(.4, t => { D.p[0] = mix(-1.75, -1.2, t); }, E.in); pose(L, {rol: -.08}, .1).then(() => pose(L, {rol: 0}, .3)); snd.thud(.6); snd.score.dim(.12, .25); T.star.on = 'air'; T.star.keepStick = true; const s = f.star2, s0 = s.p.slice(), e1 = [.72, Y + .95, 3.0]; let ft = 0;
    const fly = tw(2.0, t => { ft = t; const q = V.mix(s0, e1, t); s.p = [q[0], q[1] + Math.sin(t * PI) * 1.35, q[2]]; s.r = t * PI * 3.1; s.y = Math.sin(t * PI * 2) * .5; }, E.lin); await wait(.12); say('sloth', '啊……', {keep: .1, d: 1.5}); cut({at: [.1, 1.35, 1.2], pit: .1, w: 5.6, h: 3.6, sy: .54, r: 3.4, push: .05});
    pose(D, {yaw: .3, p: [-2.5, Y, -.8]}, .6); hop(G, [-.95, Y, 2.55], .8, {n: 1, h: .5, yaw: .8, quiet: 1}); pose(M, {rol: -.26, pit: .1}, .7); hop(P, [2.0, Y, 2.85], .8, {n: 1, h: .3, yaw: -.4, quiet: 1}); pose(N, {pit: -.3}, .5); await wait(.5); await snap(ph({sloth: {rol: -.24}, dog: {p: [-1.35, Y, 2.0], up: 1.15, yaw: .9, pit: -.3}, piggy: {p: [1.6, Y, 2.8], up: .65, pit: -.3}, moodeng: {rol: -.34}, nyanko: {up: .5, pit: -.3}, snoopy: {rol: .24, up: .2}, dino: {p: [-1.7, Y, -.5], yaw: .95, rol: -.1}, platy: {pit: -.2}})); await wait(.4);
    // 蛋黃哥翻一圈滾過去，剛好在下面
    roll([.18, Y + .38, 3.05], -1.38, .75, {yaw: -.05, quick: 1}); snd.whoosh(.4, .1); cut({at: [.6, .8, 2.9], pit: .16, w: 3.0, h: 2.3, sy: .55, r: 1.6, fit: ['egg', 'piggy']}, .45); await wait(.22); await snap(ph({dog: {p: [-1.1, Y, 2.7], rol: -.7, up: .12, yaw: .5}, piggy: {p: [2.05, Y, 2.7], yaw: -1.4, pit: -.2}, moodeng: {rol: .3, up: .25}, nyanko: {p: [-.35, Y, 2.0], up: .7, rol: .3}, snoopy: {rol: -.22}, platy: {pit: -.24, yaw: .1}, dino: {p: [-2.6, Y, -.6], pit: -.2}})); await fly; T.star.on = 'egg'; pose(e, {sq: .82}, .08).then(() => pose(e, {sq: 1}, .3, E.back)); snd.ding(1046, .12); await wait(.9); await snap(ph({dog: {p: [-.75, Y, 3.0], yaw: 1.3}, piggy: {p: [1.95, Y, 3.15], yaw: -1.5}, nyanko: {p: [-.1, Y, 2.1], yaw: .8}, snoopy: {p: [1.45, Y, 1.7], rol: -.16}, moodeng: {rol: -.2, up: .15}, dino: {p: [-1.95, Y, .4], yaw: .7}})); await wait(.5);
    await say('egg', '好重。'); face('piggy', 'egg', .2); await say('piggy', '那是紙。'); await wait(.2); await say('egg', '也是重。'); 
    // 還給薯餅
    pose(M, {rol: 0, pit: 0}, .3); { snd.paper(); const a = s.p.slice(); T.star.on = 'air'; const to = () => { const n = L.n.M; return M4.pt(n, [-.44, .86, .92]).slice(0, 3); }; cut({at: [.55, 1.5, .5], yaw: .08, pit: .1, w: 4.4, h: 3.3, sy: .55, r: 2.8}, .7); hop(G, [-.35, Y, 1.75], .6, {n: 2, h: .3, yaw: .7}); await tw(.8, t => { const q = V.mix(a, to(), t); s.p = [q[0], q[1] + Math.sin(t * PI) * .7, q[2]]; s.r = (1 - t) * 2.4; }, E.io); T.star.on = 'sloth'; T.star.keepStick = false; f.lift = .34; snd.ding(1318, .12); } snd.score.dim(.7, 1); await snap(ph({nyanko: {p: [-1.35, Y, 2.7], yaw: 2.3}, piggy: {p: [1.75, Y, 2.3], yaw: -2.7}, snoopy: {p: [1.95, Y, .9], up: .35}, moodeng: {rol: -.16}, dog: {up: .4}, dino: {p: [-2.0, Y, -.9], yaw: .9}})); await wait(.4);
    // 慢慢舉過頭頂
    hop(G, SP.dog, .9, {n: 3, h: .2, yaw: .75, v: .4}); IDS.forEach(id => { if (id !== 'sloth' && id !== 'egg') face(id, 'sloth', .5); }); await tw(1.9, t => { f.lift = mix(.34, .72, t); }, E.io); await snap(ph({nyanko: {p: [-.3, Y, 2.3], up: .35}, piggy: {p: [1.15, Y, 2.5]}, snoopy: {rol: -.1}, moodeng: {up: .2}})); await tw(1.4, t => { f.lift = mix(.72, 1, t); }, E.io); snd.ding(1568, .16); snd.score.dim(1, .3); f.burst && f.burst(s.p, 8, GOLD, .6, .6); cut(GRP, .5); IDS.forEach(id => { const a = A(id); if (id !== 'egg') pose(a, {yaw: SY[id] * .6 + (FLAT.includes(id) ? 0 : .1)}, .3); }); await wait(.3);
    // 笑成一團：全部擠到薯餅旁邊，沒有一隻還在原本的位置
    const ha = laugh(4.3, 1, IDS.filter(k => k !== 'egg')); await wait(.6); await snap(ph({moodeng: {up: .7, rol: .12}, dog: {up: .8, rol: .2}, dino: {pit: -.3}, snoopy: {rol: -.26}, nyanko: {rol: .3}, piggy: {rol: -.2, up: .2}})); await wait(.15); bk();
    { const b0 = T.books.map(q => q.M.slice()), b1 = [M4.trs([-1.75, Y - .02, 2.0], .5), M4.trs([-1.68, Y + .285, 2.03], .2)], q = {quiet: 1, v: .3}; hop(M, [-.9, Y, 1.05], .5, Object.assign({}, q, {n: 1, h: .35})); await wait(.12); tw(.5, t => T.books.forEach((k, i) => { k.M = b0[i].map((v, j) => mix(v, b1[i][j], t)); }), E.io); hop(D, [-1.45, Y, -.6], .7, Object.assign({}, q, {n: 2, h: .25, yaw: .75})); hop(W, [2.4, Y, -.1], .7, Object.assign({}, q, {n: 2, h: .15, yaw: -.8})); hop(y, [1.12, Y, .75], .55, Object.assign({}, q, {n: 2, h: .25})); hop(G, [1.72, Y, 2.5], .7, Object.assign({}, q, {n: 2, h: .4, yaw: -.35})); hop(P, [.55, Y, 2.5], .5, Object.assign({}, q, {n: 3, h: .2, yaw: -.4})); hop(L, [.3, Y, .3], .8, Object.assign({}, q, {n: 1, h: .12})); roll([.1, Y + .38, 3.1], 1.38, .9, {quick: 1, yaw: .12}).then(() => tw(1.6, t => { e.sq = t >= 1 ? 1 : 1 + Math.sin(t * PI * 16) * .03; e.rol = 1.38 + Math.sin(t * PI * 8) * .05 * (1 - t); }, E.lin)); wait(.35).then(() => hop(N, [-1.72, Y + .57, 2.02], .5, Object.assign({}, q, {n: 2, h: .5, yaw: .2}))); }
    await wait(.42); await snap(); await wait(.95); await snap(ph({snoopy: {rol: .3}, moodeng: {rol: .24, up: .25}, dog: {up: .45, rol: -.15}, dino: {rol: -.1, pit: -.26}, sloth: {rol: -.16}, piggy: {pit: .2, rol: .14}, nyanko: {rol: -.28}, platy: {pit: -.12}})); await wait(1.0); await ha; snd.score.stop(); f.snapDone = true; if (f.fast) return;
    await spit();
  }
  // 相機吐出一疊照片
  async function spit(){
    const {snd, T} = f; const cs = f.cs = S26.photos(f.G, f.tx); cs.forEach(c => c.vis(false)); f.S.nodes = [...f.base, ...cs.flatMap(c => [c.b, c.a])]; f.behind = [...f.behind.filter(n => !f.csN || !f.csN.has(n)), ...cs.flatMap(c => [c.a, c.b])]; f.csN = new Set(cs.flatMap(c => [c.a, c.b]));
    put('platy', [1.95, Y, 2.0], .06); put('dog', [.15, Y, 2.3], .1); put('piggy', [-1.22, TB.y + .01, 4.85], .5); cut({at: [.1, 1.02, 5.15], pit: .5, w: 3.5, h: 2.5, sy: .53, r: 1.6, nt: 0}); await wait(.4); const o = M4.trs(CAM.p, 0), sl = M4.pt(o, T.cam.slot);
    const go = (c, i) => { const h = K.hs(i * 3.7), g = K.hs(i * 5.3 + 1), to = [.12 + (h - .5) * 2.2, TB.y + .024 + i * .006, 5.92 + (g - .5) * .85], r = (h - .5) * 1.1; c.vis(true); snd.eject(); return tw(.34, t => { const u = E.out(t); c.set(M4.trs([mix(sl[0], to[0], u), mix(sl[1], to[1], t * t), mix(sl[2] - .2, to[2], u)], 0, mix(-.12, -PI / 2, sm(t * 1.3)), r * u)); }, E.lin); };
    for (let i = 0; i < cs.length; i++){ go(cs[i], i); f.press = .4; await wait(i < 3 ? .3 : i > cs.length - 3 ? .22 : .1); } await wait(.8);
    fit('platy', 'piggy'); pose(A('platy'), {pit: .06}, .2); await say('platy', '咦，怎麼有這麼多張？'); face('piggy', 'platy'); await say('piggy', '你剛剛按了連拍啦。'); await wait(.3); await say('platy', '喔，難怪它停不下來。');
    // 全體沉默
    group(); put('platy', [2.55, Y, 3.0], -.2); put('piggy', [-.95, TB.y + .01, 4.75], .9); f.lift = 1; cut({at: [0, 1.0, 1.9], pit: .26, w: 7.0, h: 4.2, sy: .53, r: 6, blur: .3, push: 0, nt: 0}); ['dog', 'dino', 'snoopy', 'moodeng', 'sloth', 'nyanko'].forEach(k => face(k, 'platy', .3)); await wait(1.9);
  }

  /* ================= 第三幕：沒有一張是完美的 ================= */
  const S3 = {dino: [-2.5, Y + .1, 2.7], sloth: [-.72, Y + .45, 3.1], snoopy: [.74, Y + .3, 3.35], moodeng: [2.15, Y + .72, 3.1], platy: [3.45, .6, 5.2], dog: [-2.8, .52, 5.55]}, S3Y = {dino: .35, sloth: .08, snoopy: 0, moodeng: -.12, platy: -1.5, dog: 1.35};
  const TOP = TB.y + .024, flat = (x, z, y = TOP, r = 0) => M4.trs([x, y, z], 0, -PI / 2, r), BK = [-.42, TB.y + .018, 5.95];
  const round = () => { clear(); Object.keys(S3).forEach(k => put(k, S3[k], S3Y[k])); stoolAt(S3.sloth); lie('egg', [-1.72, TB.y, 4.6], .06); put('piggy', [.02, TB.y + .01, 4.62], .05); put('nyanko', [1.0, TB.y + .01, 4.66], -.2); f.camAt = [1.85, TB.y, 4.42]; f.camYaw = -.35; f.nt = 0; f.noPlate = 1; f.tabH = null; f.T.books.forEach(b => { b.vis = false; }); f.lift = 0; f.T.star.on = 'sloth'; f.T.star.keepStick = false; };
  const TAB = {at: [0, .95, 4.7], pit: .46, w: 5.7, h: 3.5, sy: .52, r: 3.6, blur: .4};
  // 四張放在前面：太高的彈跳豬、只有半張臉的龍龍、塞滿餅乾的貓咪老師、只剩尾巴的皮蛋
  const FOUR = [[0, -1.0, 5.52, .06], [3, .14, 5.5, -.07], [9, -.94, 6.34, -.05], [7, .2, 6.36, .08]], PAIR = [11, 16], TAIL = 4;
  async function act3(){
    const {T, snd, S} = f; f.nt = 0; f.S.env = Object.assign({}, ENV.eve); f.S.post = post(); T.clock.set(-13); round();
    const cs = f.cs = S26.photos(f.G, f.tx), book = f.book = S26.book(f.G, f.tx); f.S.nodes = [...f.base, ...cs.flatMap(c => [c.b, c.a]), ...book.nodes]; book.vis(false);
    const home = cs.map((c, i) => { const h = K.hs(i * 2.3 + 4), g = K.hs(i * 7.1), q = FOUR.find(z => z[0] === i); return q ? [q[1], q[2], TOP + .05, q[3]] : [1.3 + (h - .5) * 1.1, 6.05 + (g - .5) * .7, TOP + i * .003, (h - .5) * 1.4]; }); cs.forEach((c, i) => c.set(flat(home[i][0], home[i][1], home[i][2], home[i][3])));
    T.plan.vis = false; cut(TAB); snd.score.play('look', {at: .3}); await wait(1.9);
    // 一張一張看
    const look = (i, w = 1.5) => ({at: [home[i][0], TOP, home[i][1]], pit: 1.18, w, h: w * .86, sy: .5, r: .9, blur: .4, push: .02, top: 1}); cut(look(FOUR[0][0])); await wait(1.75); for (let k = 1; k < 4; k++){ cut(look(FOUR[k][0]), .5); snd.slide(.25); await wait(1.75); }
    // 史努比拿構圖來比
    const pl = {k: 0, x: 1.12}, planOff = ev(() => { T.plan.vis = pl.k > .02; if (T.plan.vis && !pl.free) T.plan.M = M4.mul(A('snoopy').n.M, M4.trs([-1.08, .98, .16], .1, -.06, -.05, Math.max(.05, pl.k))); }); f.plan3 = pl; f.planOff = planOff; A('snoopy').p = [1.05, Y + .55, 3.6]; A('sloth').p = [-2.0, Y + .45, 2.6]; stoolAt(A('sloth').p); A('dino').p = [-3.9, Y, 2.0]; A('piggy').p = [.1, TB.y + .01, 4.85]; A('nyanko').p = [1.5, TB.y + .01, 5.0];
    cut({at: [.55, 1.42, 4.0], pit: .16, w: 3.1, h: 2.4, sy: .53, r: 1.7, fit: ['snoopy', 'piggy']}); snd.paper(); await tw(.4, t => { pl.k = t; }, E.back); face('piggy', [0, 0, 9], .01); await wait(.4); await say('snoopy', '這和我的構圖不太一樣。'); face('piggy', 'snoopy', .3); await wait(.25); await say('piggy', '差得滿遠的。'); tw(.3, t => { pl.k = 1 - t; }); 
    // 龍龍
    cs[TAIL].set(flat(-.96, 5.52, TOP + .09, -.04)); home[TAIL] = [-.96, 5.52, TOP + .09, -.04]; round(); cut({at: [-1.75, 1.15, 3.9], pit: .28, yaw: .1, w: 3.7, h: 2.6, sy: .53, r: 2.4}); jump(A('dino'), .16, .3); await say('dino', '這張我覺得很帥啊！'); cut(look(TAIL, 1.42)); await wait(.9); await say('piggy', '那是你的屁股。'); cut({at: [-1.75, 1.15, 3.9], pit: .28, yaw: .1, w: 3.7, h: 2.6, sy: .53, r: 2.4}); pose(A('dino'), {yaw: .9}, .3); await say('dino', '我的屁股也很帥啊！吼！'); pose(A('dino'), {yaw: S3Y.dino}, .3);
    cs[TAIL].set(flat(-1.0, 5.52, TOP + .02, .06)); cut({at: [.35, .95, 5.2], pit: .42, w: 2.7, h: 2.3, sy: .55, r: 1.6}); hop(A('nyanko'), [.55, TB.y + .01, 5.05], .3, {n: 1, h: .15, yaw: -.5, v: .3}); cs[9].set(flat(.35, 5.78, TOP + .12, .03)); await wait(.5); await say('nyanko', '這張餅乾拍得不錯。'); 
    // 皮蛋：兩張換來換去
    { const [a, b] = PAIR, q = [-.95, 5.75]; let sw = 0, tp = 0, per = .62, nx = 0; const h = [0, 0]; hop(A('dog'), [-2.55, .56, 5.65], .3, {n: 1, h: .2, yaw: 1.35}); cs[0].set(flat(-.5, 6.55, TOP + .01, .3)); cs[9].set(flat(.72, 6.34, TOP + .01, -.05));
      const off = ev(() => { if (f.t > nx){ nx = f.t + per; tp = 1 - tp; sw = f.t; snd.slide(.5); pose(A('dog'), {rol: tp ? .1 : -.1}, .1); } const u = clamp((f.t - sw) / Math.min(.16, per * .6)), top = tp ? a : b, bot = tp ? b : a, dx = Math.sin(u * PI) * .34; cs[bot].set(flat(q[0], q[1], TOP + .14, 0)); cs[top].set(flat(q[0] - dx, q[1], TOP + .14 + (u >= 1 ? .016 : .02 + Math.sin(u * PI) * .06), Math.sin(u * PI) * .12)); });
      cut({at: [-1.35, .95, 5.6], pit: .6, w: 2.7, h: 2.2, sy: .54, r: 1.7}); await wait(1.5); await say('dog', '汪？'); per = .34; await wait(.7); await jump(A('dog'), .2, .24); await say('dog', '汪！它在動！'); face('piggy', [-1, 0, 6], .3); cut({at: [-.55, .95, 5.2], pit: .5, w: 3.3, h: 2.4, sy: .54, r: 2}); await say('piggy', '照片怎麼可能會動？'); hop(A('piggy'), [-.18, TB.y + .01, 5.1], .3, {n: 1, h: .14, yaw: -.9, v: .3}); per = .14; cut({at: [q[0], TOP + .1, q[1]], pit: 1.15, w: 1.5, h: 1.3, sy: .5, r: .8, push: .03, top: 1}); await wait(2.3); cut({at: [-.2, .92, 5.05], pit: .3, w: 2.2, h: 1.7, sy: .55, r: 1.2}); pose(A('piggy'), {sq: 1.06}, .12); await wait(1.2); pose(A('piggy'), {sq: 1}, .2); off(); cs[a].set(flat(q[0], q[1], TOP + .05)); cs[b].set(flat(q[0] + .05, q[1] - .03, TOP + .03, .05)); home[a] = [q[0], q[1], TOP + .05, 0]; home[b] = [q[0] + .05, q[1] - .03, TOP + .03, .05]; }
    round(); cut({at: [.6, 1.25, 3.8], pit: .18, w: 3.1, h: 2.3, sy: .54, r: 1.6}); await jump(A('snoopy'), .2, .3); await say('snoopy', '等一下，我有個想法。');
    // 兩張厚紙板：封面、封底
    { const s = A('snoopy'); await hop(s, [.74, Y, 2.3], .3, {n: 1, h: .2}); book.vis(false); book.front.vis = book.back.vis = true; const o = {k: 0}; const ov = ev(() => { const M = M4.mul(s.n.M, M4.trs([-.52, .52, .24], 0, PI / 2 - .1, 0)); book.back.M = M; book.front.M = M4.mul(M, M4.trs([.12, .06, .05])); }); await hop(s, S3.snoopy, .35, {n: 1, h: .25}); snd.tap(.8); await wait(.5); ov(); }
    await gather(cs, home, book); await bind(cs, book); await flipIt(book);
    planOff();
  }

  /* ---------- 互動二：把照片滑到一起 ----------
     手指經過的照片會跟著走，靠近中間就自己排進去（照拍的順序）。點一張也可以，沒有失敗、沒有時間 */
  const ray = (x, y, py) => { const c = f.S.cam, asp = f.W / f.H, hh = Math.tan(FOV * PI / 360) / Math.min(asp, .8), z = V.nrm(V.sub(c.eye, c.at)), r = V.nrm(V.crs([0, 1, 0], z)), u = V.crs(z, r), d = V.add(V.add(V.mul(z, -1), V.mul(r, (x / f.W * 2 - 1) * hh * asp)), V.mul(u, (1 - y / f.H * 2) * hh)), k = (py - c.eye[1]) / d[1]; return [c.eye[0] + d[0] * k, c.eye[2] + d[2] * k]; };
  async function gather(cs, home, book){
    const {snd} = f, n = cs.length, C = [-.02, 5.92]; book.back.M = M4.trs([1.35, TB.y + .03, 4.98 + .1], .3); book.front.M = M4.trs([1.42, TB.y + .075, 5.0 + .1], .42); book.front.vis = book.back.vis = false; f.held = 0;
    // 先散開一點，每一張都碰得到
    const st = cs.map((c, i) => { const a = i * 2.399 + .4, r = .66 + .5 * Math.sqrt((i + 1) / n); return {c, i, x: C[0] + Math.cos(a) * r * 1.52, z: C[1] - .06 + Math.sin(a) * r * .58, r: (K.hs(i * 4.4) - .5) * 1.3, y: TOP + .006 * i, in: 0, go: 0, vx: 0, vz: 0}; }); const from = home.map(h => h.slice()); cut({at: [0, TB.y, 5.62], pit: .98, w: 4.0, h: 2.9, sy: .52, r: 3, blur: .3, push: 0}, .8); snd.slide(.6);
    await all(st.map((s, i) => wait(i * .025).then(() => tw(.5, t => { s.c.set(flat(mix(from[i][0], s.x, t), mix(from[i][1], s.z, t), mix(from[i][2], s.y, t) + Math.sin(t * PI) * .05, mix(from[i][3], s.r, t))); }))));
    const inN = () => st.filter(s => s.in).length, take = (s, q = 1) => { if (s.in) return; s.in = 1; const x0 = s.x, z0 = s.z, r0 = s.r, y0 = s.y; snd.slide(.7 * q); tw(.36, t => { s.x = mix(x0, C[0], t); s.z = mix(z0, C[1], t); s.r = mix(r0, (K.hs(s.i) - .5) * .05, t); s.y = mix(y0, TOP + s.i * (PT + .001), t) + Math.sin(t * PI) * .16; s.lit = 1 - t; if (t >= 1) snd.tap(.35); }, E.io); };
    let px = null, seen = 0, last = 0; f.onTap = (x, y) => { const [wx, wz] = ray(x, y, TOP); const b = st.filter(s => !s.in).map(s => [Math.hypot(s.x - wx, s.z - wz), s]).sort((a, b) => a[0] - b[0]); if (b[0] && b[0][0] < 1.1) { take(b[0][1]); seen = 1; } };
    const off = ev(dt => { if (f.held){ f.held = 0; const s = st.find(s => !s.in); if (s) take(s); }
      if (f.pt.down){ const q = ray(f.pt.x, f.pt.y, TOP); if (px){ const dx = q[0] - px[0], dz = q[1] - px[1], sp = Math.hypot(dx, dz); if (sp > .002){ seen = 1; if (f.t - last > .14 && sp > .02){ last = f.t; snd.slide(clamp(sp * 4, .15, .6)); } const m = Math.max(1, Math.ceil(sp / .15)); st.forEach(s => { if (s.in) return; for (let k = 0; k <= m; k++){ const X = mix(px[0], q[0], k / m), Z = mix(px[1], q[1], k / m); if (Math.hypot(s.x - X, (s.z - Z) * 1.1) < .52){ s.x += dx * .9; s.z += dz * .9; s.r += (dx * (s.z - Z) - dz * (s.x - X)) * .5; s.go += sp; break; } } }); } } px = q; } else px = null;
      st.forEach(s => { if (!s.in){ s.x = clamp(s.x, -2.0, 2.0); s.z = clamp(s.z, 5.1, 6.7); const d = Math.hypot(s.x - C[0], s.z - C[1]); if (s.go > .1 && (d < .75 || s.go > .85)) take(s); } s.c.set(flat(s.x, s.z, s.y, s.r)); }); if (n - inN() <= 2 && inN() > 0) st.forEach((s, i) => { if (!s.in) take(s, .6); });
      const g = .5 + .5 * Math.sin(f.t * 2.2); if (!seen) f.G.sprites.add(C[0], TOP + .15, C[1], .9, [1, .86, .5], .10 + .08 * g, 0, 1); });
    f.held = 0; await K.ask('把照片滑到一起', Object.assign({kind: 'drag'}, ASK, {ok: () => inN() >= n, bits: bits([
      [() => say('nyanko', '本大爺那張要放第一頁。'), () => face('piggy', 'nyanko'), () => say('piggy', '你那張在吃餅乾。'), () => pose(A('nyanko'), {pit: -.16}, .2), () => say('nyanko', '所以才有收藏價值。')],
      [() => jump(A('dog'), .16, .26), () => say('dog', '汪！我可以收起來嗎？'), () => face('dino', 'dog'), () => say('dino', '那你要藏在哪裡？'), () => pose(A('dog'), {rol: .24}, .3), 2.2, () => say('dog', '汪……忘記了。')],
      [() => jump(A('moodeng'), .22, .28), () => say('moodeng', '我要最大張的！！'), () => face('piggy', 'moodeng'), () => say('piggy', '每一張都一樣大。'), () => jump(A('moodeng'), .22, .26, 2), () => say('moodeng', '那我要最厚的！！')]])}));
    f.onTap = null; await wait(.55); off(); f.pile = C;
  }

  /* ---------- 裝封面、夾起來 ---------- */
  async function bind(cs, book){
    const {snd, T} = f, C = f.pile, y0 = A('snoopy'); cut({at: [.05, .86, 5.35], pit: .56, w: 3.3, h: 2.4, sy: .55, r: 2.2}, .7); const at = [C[0] - PW / 2 - .02, TB.y + .02, C[1]], M = M4.trs(at); book.st.open = 0; book.st.turn.fill(0); book.lay(M); book.vis(false); await wait(.5);
    // 封底從下面滑進去，封面蓋上來
    const bm = book.back.M.slice(), fm = book.front.M.slice(), up = (k, m, dx, dy, dz) => { const q = m.slice(); q[12] += dx * k; q[13] += dy * k; q[14] += dz * k; return q; }; hop(y0, S3.snoopy, .4, {n: 1, h: .2}); book.back.vis = true; snd.slide(1); await all([tw(.5, t => { book.back.M = up(1 - t, bm, 1.9, 0, -.5); }, E.io), tw(.4, t => cs.forEach(c => { c.set(flat(C[0], C[1], TOP + book.ct * t + c.i * (PT + .001), (K.hs(c.i) - .5) * .05 * (1 - t))); }))]); book.front.vis = true; snd.paper(); await tw(.6, t => { book.front.M = up(1 - t, fm, 1.4, .9, -.7); }, E.io); snd.tap(1); cs.forEach(c => c.vis(false)); book.right.vis = true; f.shk = {a: .012, d: .14, t: f.t + .14}; await wait(.35);
    // 火腿把夾子推過去
    { const p = A('piggy'), cm = book.clip.M.slice(); cut({at: [-.72, .84, 5.75], pit: .5, w: 2.5, h: 1.8, sy: .54, r: 1.4}); p.p = [-1.95, TB.y + .01, 5.92]; p.yaw = 1.5; book.clip.vis = true; book.clip.M = up(1, cm, -.62, 0, 0); await wait(.25); snd.slide(.5); hop(p, [-1.32, TB.y + .01, 5.92], .75, {n: 3, h: .06, v: .25, yaw: 1.5}); await tw(.75, t => { book.clip.M = up(1 - t, cm, -.62, 0, 0); }, E.io); snd.snap(); pose(p, {sq: .9}, .08).then(() => pose(p, {sq: 1}, .2, E.back)); await wait(.5); }
    // 薯餅那顆星星，貼在封面中間
    { cut({at: [-.2, .92, 5.05], pit: .5, w: 3.0, h: 2.3, sy: .55, r: 2.1}, .5); const s = f.star2, a = s.p.slice(), F0 = M4.pt(book.front.M, book.starAt); T.star.on = 'air'; nod('sloth', .8, .14); await tw(1.15, t => { const q = V.mix(a, [F0[0], F0[1] + .03, F0[2]], t); s.p = [q[0], q[1] + Math.sin(t * PI) * .3, q[2]]; s.x = -PI / 2 * sm(t * 1.2); s.r = mix(0, 0, t); s.y = 0; }, E.io); f.bookStar = () => M4.mul(book.front.M, M4.mul(M4.trs(book.starAt, 0, 0, 0, .78), M4.trs([0, 0, 0], 0, -PI / 2))); T.star.on = 'book'; s.x = 0; snd.ding(1318, .14); await wait(.6); }
    f.bookM = M; hop(A('piggy'), [.18, TB.y + .01, 4.62], .6, {n: 3, h: .16, yaw: .05, v: .3}); await say('snoopy', '讀者，這次是一本新書。');
  }

  /* ---------- 翻書 ----------
     p：翻到第幾頁。手指往左滑就往後翻，滑多快翻多快；放開還會順著翻一點，再自己停在整頁。家裡的小書也用這一個（可以往回翻） */
  const BOOKC = (b, w = 2.35) => ({at: [b[12] + PW * .2, TB.y + .06, b[14] - .06], pit: .92, w, h: 1.55, sy: .53, r: .9, blur: .42, push: 0});
  function flipper(book, M){
    const n = book.n, st = book.st, o = {p: 0, v: 0, use: 0, last: 0, auto: null, moved: 0, on: 1, idle: 0, end: null}; let lx = null, snd = 0, pi = 0;
    o.off = ev(dt => {
      if (o.auto){ const a = o.auto; o.p = Math.min(a.to, o.p + a.rate(o.p) * dt); if (a.back) o.p = Math.max(a.to, o.p0 = o.p - 0); if (o.p >= a.to - 1e-4){ o.p = a.to; o.auto = null; a.r(); } }
      else if (o.on){ if (f.pt.down){ if (lx !== null){ const dx = -(f.pt.x - lx) / f.W, sp = Math.abs(dx) / Math.max(.004, dt); const d = dx * (3.4 + Math.min(16, sp * 7)); o.p = clamp(o.p + d, 0, n - 1); o.v = mix(o.v, d / Math.max(.004, dt), .35); if (Math.abs(dx) > .0008){ o.use += Math.abs(d); o.last = f.t; } } lx = f.pt.x; } else { lx = null; o.v *= Math.exp(-dt * 2.6); if (Math.abs(o.v) > 1.2) o.p = clamp(o.p + o.v * dt, 0, n - 1); else { o.v = 0; const q = Math.round(o.p); o.p += clamp(q - o.p, -dt * 2.2, dt * 2.2); } } }
      const k = Math.min(8, 5.2 + Math.abs(o.v) * .2 + (o.quick ? 6 : 0)); let mv = false; for (let i = 0; i < n - 1; i++){ const g = clamp(o.p - i), u = st.turn[i]; if (Math.abs(g - u) > 1e-4){ st.turn[i] = u + clamp(g - u, -dt * k, dt * k); mv = true; } }
      const q = Math.floor(o.p + .55); if (q !== pi){ pi = q; if (f.t - snd > .065){ snd = f.t; f.snd.page(o.quick ? .5 : .85); if (o.turn) o.turn(q); } }
      book.lay(M);
    });
    o.play = (to, rate) => new Promise(r => { o.v = 0; o.auto = {to, rate, r}; });
    o.rewind = async (d = 1) => { const a = o.p; o.v = 0; o.on = 0; o.quick = 1; await tw(d, t => { o.p = a * (1 - t); }, E.io); await wait(.25); o.quick = 0; o.on = 1; };
    return o;
  }
  const RATE = p => (p < 2 ? 1.25 : p < 6 ? 2.2 : p < 11 ? 3.4 : p < 14.5 ? 1.45 : .72);   // 自己翻的速度：前面快，星星那幾頁慢下來
  const onSay = (x, y) => f.b.some(b => b.box && x > b.box[0] - 6 && x < b.box[2] + 6 && y > b.box[1] - 6 && y < b.box[3] + 10);
  async function flipIt(book){
    const M = f.bookM, st = book.st, {snd} = f; f.keepOut = () => { const c = f.G.proj(f.S, [M[12] + PW / 2, TB.y + .1, M[14]]); return c ? [[c[0] * f.W, c[1] * f.H, Math.min(f.W * .34, f.H * .2), .8]] : []; };
    snd.score.dim(0, .8); cut(BOOKC(M), 1.1); await wait(1.0); snd.score.play('flip'); snd.paper(); await tw(.8, t => { st.open = t; book.lay(M); }, E.io); const o = f.flip = flipper(book, M); f.held = 0; let tapd = 0; f.onTap = (x, y) => { if (!onSay(x, y)) tapd = 1; };   // 點對話框只是看下一句，不算翻書
    await K.ask('往左滑，翻翻看', Object.assign({kind: 'drag'}, ASK, {ok: () => tapd || f.held || o.p >= book.n - 1.05 || (o.use > .7 && !f.pt.down && f.t - o.last > 1.1), bits: bits([
      [() => nod('snoopy'), () => say('snoopy', '這是本作家最新的作品。'), () => face('piggy', 'snoopy'), () => say('piggy', '裡面一個字都沒有。'), .4, () => say('snoopy', '這叫無字文學。')],
      [() => say('platy', '這本可以拿來墊碗嗎？'), () => face('piggy', 'platy'), () => say('piggy', '不可以。'), .5, () => say('platy', '那墊杯子呢？'), () => say('piggy', '也不可以。')],
      [() => jump(A('dino'), .2, .3), () => say('dino', '我知道了！這是動畫！'), () => jump(A('dog'), .2, .26), () => say('dog', '汪！'), () => say('dino', '我可以當導演！吼！'), .4, () => say('egg', '你先當安靜的。')]])}));
    f.onTap = null; f.held = 0; const seen = o.p;
    // 滑得多慢都會接到這裡：從停下來的那一頁一路翻完；中間跳過很多就從頭再翻一次
    if (o.p > book.n - 2 || seen > 6){ if (o.p >= book.n - 1.05) await wait(1.2); await o.rewind(.9); }
    // 配樂跳到越翻越快的那一段：7.3 秒後最高點，正好是薯餅把星星舉起來的那幾頁
    await wait(snd.score.jump(30.6)); const t0 = f.t; cut(BOOKC(M, 2.15), 6); await o.play(book.n - 1, RATE); await wait(Math.max(.4, 14.5 - (f.t - t0))); snd.ding(1046, .1); cut(BOOKC(M, 1.95), 3); await wait(2.6);
    cut({at: [0, 1.05, 4.5], pit: .34, w: 5.2, h: 3.4, sy: .54, r: 3.2, blur: .4, push: .01}); await wait(.5); nod('sloth', 1.2, .08); await wait(Math.max(2, 22.6 - (f.t - t0)));
  }

  /* ================= 第四幕：把今天帶到明年 ================= */
  const WN = {dino: [-2.7, Y, -1.7], platy: [2.35, Y, -1.45], dog: [-1.4, Y, -1.15], moodeng: [-1.7, .85, -3.12], snoopy: [1.80, .85, -3.12], nyanko: [-.36, .85, -3.0], egg: [.13, .80, -3.05]}, LOOK = PI;
  async function act4(){
    const {T, snd, S} = f; f.nt = 0; f.S.env = Object.assign({}, ENV.eve); f.S.post = post(); T.clock.set(-2.2); f.keepOut = null; f.fw = []; const fresh = !f.book || !f.flip;
    if (fresh){ round(); f.book = S26.book(f.G, f.tx); f.bookM = M4.trs([-.02 - PW / 2 - .02, TB.y + .02, 5.92]); f.S.nodes = [...f.base, ...f.book.nodes]; f.book.st.open = 1; for (let i = 0; i < f.book.n - 1; i++) f.book.st.turn[i] = 1; f.bookStar = () => M4.mul(f.book.front.M, M4.mul(M4.trs(f.book.starAt, 0, 0, 0, .78), M4.trs([0, 0, 0], 0, -PI / 2))); T.star.on = 'book'; f.flip = flipper(f.book, f.bookM); f.flip.p = f.book.n - 1; f.flip.on = 0; }
    const book = f.book, o = f.flip, st = book.st; o.on = 0; snd.score.play('cozy', {at: .3}); IDS.forEach(id => { const a = A(id); a.rol = id === 'egg' ? 1.38 : 0; });
    cut(TAB); ['dino', 'moodeng', 'snoopy', 'sloth'].forEach(k => nod(k, 1.4, .09)); await wait(2.4);
    // 史努比：原本的構圖，跟這一本
    { const pl = {k: 0}, off = ev(() => { T.plan.vis = pl.k > .02; if (T.plan.vis) T.plan.M = M4.mul(A('snoopy').n.M, M4.trs([-1.08, .98, .16], .1, -.06, -.05, Math.max(.05, pl.k))); }); A('snoopy').p = [1.05, Y + .55, 3.6]; A('moodeng').p[0] = 2.75; A('sloth').p = [-2.0, Y + .45, 2.6]; stoolAt(A('sloth').p); A('dino').p = [-3.9, Y, 2]; A('piggy').p = [-.2, TB.y + .01, 4.85]; A('nyanko').p = [1.6, TB.y + .01, 5.0]; cut({at: [.55, 1.42, 4.0], pit: .16, w: 3.1, h: 2.4, sy: .54, r: 1.7}); snd.paper(); await tw(.4, t => { pl.k = t; }, E.back); pose(A('snoopy'), {yaw: .3}, .3); await wait(.9); pose(A('snoopy'), {yaw: -.3}, .4); await wait(.9); await say('snoopy', '嗯……'); await wait(.4); await say('snoopy', '我比較喜歡這一本。'); snd.paper(); await tw(.45, t => { pl.k = 1 - t; }); off(); T.plan.vis = false; ['snoopy', 'moodeng', 'sloth', 'dino'].forEach(k => { A(k).p = S3[k].slice(); }); stoolAt(S3.sloth); }
    // 蛋黃哥指著接到星星的那一頁
    { cut({at: [-.35, .8, 5.35], pit: .62, w: 2.9, h: 2.2, sy: .53, r: 2}); o.quick = 1; await tw(.9, t => { o.p = mix(book.n - 1, 14, t); }, E.io); o.quick = 0; await roll([-1.66, A('egg').p[1], 5.05], -1.38, 1.1, {yaw: 0}); await wait(.1); await say('egg', '這張也留。'); hop(A('piggy'), [.42, TB.y + .01, 5.0], .3, {n: 1, h: .14, yaw: -.7, v: .3}); await wait(.3); await say('piggy', '喔？你喜歡這張喔？'); await wait(.7); await say('egg', '懶得抽掉。'); { const p = A('piggy'); snd.giggle(2); tw(1.1, t => { p.sq = t >= 1 ? 1 : 1 + Math.sin(t * PI * 9) * .06 * (1 - t); p.pit = Math.sin(t * PI) * .12; }, E.lin); } await wait(1.0); }
    // 遠遠的聲音
    snd.boom(.12); f.sky.c = [1, .7, .45]; f.sky.to = .35; await wait(.5); cut({at: [-.5, 1.6, 2.4], pit: .2, yaw: .34, w: 6.6, h: 4.0, sy: .55, r: 6, blur: .3, fit: ['dino', 'sloth', 'snoopy'], fk: 1.25}); ['dino', 'moodeng', 'dog', 'nyanko', 'snoopy', 'piggy', 'platy'].forEach((k, i) => wait(i * .05).then(() => FLAT.includes(k) ? jump(A(k), .2, .26) : pose(A(k), {yaw: LOOK * (A(k).p[0] < 0 ? -1 : 1) * .8}, .3))); await wait(.7); snd.boom(.18); f.sky.to = .4; snd.score.play('dash', {at: .05}); await say('dino', '要跨年了！吼！');
    // 跑到窗邊
    const run = (id, d, dl = 0, n = 5) => wait(dl).then(() => { const to = WN[id], a = A(id); back(id); if (id === 'egg') return; return hop(a, [to[0], Y, Math.max(to[2], -1.6)], d, {n, h: .3, yaw: FLAT.includes(id) ? LOOK : LOOK + (id === 'dino' ? -.3 : id === 'platy' ? .3 : id === 'dog' ? -.12 : 0), v: .55}).then(() => to[1] > .5 ? hop(a, to, .34, {n: 1, h: .5, v: .7}) : null); });
    ENVto(ENV.win, 2.5); f.camAt = [1.72, TB.y, 4.72]; run('dino', 1.4, .1, 4); const mr = run('moodeng', 1.25, 0, 6); run('nyanko', 1.05, .1, 7); run('dog', 1.2, .25, 6); run('snoopy', 1.4, .35, 5); await wait(1.0); cut({at: [-.6, 1.85, -2.4], pit: .08, w: 4.4, h: 3.2, sy: .58, r: 3}); await mr; await say('moodeng', '我要站最前面！！'); face('nyanko', [-1.5, 0, -3.1], .2); await say('nyanko', '本大爺先來的。'); pose(A('nyanko'), {yaw: LOOK}, .3);
    cut({at: [2.6, .8, 3.7], pit: .2, w: 4.6, h: 2.8, sy: .54, r: 2.8, fit: ['platy']}); { const p = A('platy'); p.p = [4.35, Y, 3.0]; p.yaw = -.75; await wait(.4); await say('platy', '咦，已經要明年了嗎？'); fit(); run('platy', 1.9, 0, 5); } { const e = A('egg'); e.p = [WN.egg[0], WN.egg[1] + .38, WN.egg[2]]; e.yaw = LOOK; e.rol = 1.38; e.spin = 0; }
    // 被山擋住了：大家改去山坡上看（薯餅還在桌邊，沒有人發現）
    { const D = A('dino'), y = A('snoopy'), m = A('moodeng'); await wait(.5); snd.boom(.2); f.sky.c = [1, .6, .4]; f.sky.to = .5; cut({at: [.3, 1.55, -2.5], pit: .08, w: 5.6, h: 3.8, sy: .60, r: 4}); await wait(.7); await say('snoopy', '報告，煙火在山的另一邊。'); jump(m, .3, .3, 2); await say('moodeng', '只看得到一點點！！');
      cut({at: [-1.5, 1.35, -1.2], pit: .1, w: 4.8, h: 3.4, sy: .56, r: 3, fit: ['dino', 'dog']}); await pose(D, {yaw: .25}, .3); jump(D, .22, .3); await say('dino', '我有一個計畫！去山坡上看！吼！'); cut({at: [0, 1.6, .8], pit: .12, w: 7.6, h: 4.8, sy: .56, r: 7, blur: .25, fit: ['sloth']}); snd.score.dim(1, .2);
      const out = (id, dl, d, n) => wait(dl).then(() => { const q = A(id); if (FLAT.includes(id)) q.on[q.on.length - 1].k = 0; return hop(q, [6.6, Y, .6 + (n % 3) * .5], d, {n, h: .3, yaw: FLAT.includes(id) ? .3 : 1.3, v: .5}); }).then(() => { A(id).vis = false; }); [['moodeng', 0, 1.7, 8], ['dog', .15, 1.6, 8], ['dino', .3, 1.9, 6], ['nyanko', .35, 1.6, 9], ['snoopy', .5, 1.9, 7], ['platy', .4, 1.7, 5]].forEach(q => out(...q)); roll([5.9, Y + .38, 1.9], 1.38, 2.2, {quick: 1}); await wait(.25); say('dog', '汪！走！', {keep: .1, d: 1.2}); await wait(2.45); snd.door && snd.door(); A('egg').vis = false; await wait(.9); }
    // 薯餅坐在桌邊，看時鐘，又看小書
    const s = A('sloth'), p = A('piggy'); s.p = [-.62, Y + .45, 3.35]; stoolAt(s.p); s.yaw = .08; o.quick = 1; o.p = book.n - 1; p.p = [.42, TB.y + .01, 5.0]; p.yaw = .4; snd.score.play('ask', {at: .3}); await wait(.3); cut({at: [3.55, 5.35, -3.9], pit: 0, w: 2.6, h: 2.0, sy: .5, r: 1.5}); await wait(1.9);
    const DUO = {at: [.27, 1.3, 4.0], pit: .17, yaw: .02, w: 3.0, h: 2.3, sy: .55, r: 1.5, blur: .75, fit: ['sloth', 'piggy']}; p.p = [.62, TB.y + .01, 4.5]; f.camAt = [-2.05, TB.y, 5.0]; f.camYaw = .4; cut(DUO); pose(s, {yaw: .5, pit: -.12}, .9); await wait(1.4); await pose(s, {yaw: .12, pit: .16}, 1.1); hop(p, [.98, TB.y + .01, 4.42], .6, {n: 2, h: .12, yaw: 2.4, v: .25}); await wait(1.2); pose(s, {pit: .02}, .6); await wait(.3); await say('sloth', '明年是從零開始嗎？'); await wait(.35); await pose(p, {yaw: -.75}, .45); await wait(.3); await say('piggy', '什麼從零開始？'); await say('sloth', '那我們今天玩的呢？'); await wait(.5); await say('piggy', '當然還在啊。'); await wait(1.3);
    // 慢慢把小書闔起來，抱進懷裡
    cut({at: [-.35, .86, 5.25], pit: .5, w: 2.7, h: 2.1, sy: .54, r: 2}); o.off(); book.st.turn.fill(0); st.open = 1; await wait(.35); const M0 = f.bookM; snd.paper(); await tw(1.5, t => { st.open = 1 - t; book.lay(M0); }, E.io); snd.tap(.5); await wait(.35);
    const hug = HUGM(book), hold = k => { const h = M4.mul(s.n.M, hug), q = new Float32Array(16); for (let i = 0; i < 16; i++) q[i] = mix(M0[i], h[i], k); return q; }; let hk = 0; drop(); f.carry = ev(() => { const q = hk >= 1 ? M4.mul(s.n.M, hug) : hold(hk); if (hk > 0 && hk < 1) q[13] += Math.sin(hk * PI) * .35; book.lay(q); f.holdM = q; }); cut({at: [.27, 1.22, 3.95], pit: .14, w: 2.85, h: 2.2, sy: .55, r: 1.4, blur: .75, push: .02, fit: ['sloth']}, 1.2); tw(1.1, t => { hugArms(f, .5 * t); }, E.io); await tw(1.5, t => { hk = t; }, E.io); hk = 1; snd.tap(.3); await tw(.7, t => { hugArms(f, .5 + .5 * t); }, E.io); pose(s, {rol: .05, pit: .06}, .5);   // 先把手伸出來等，書到了再抱緊
     snd.score.stop(); await wait(.9);
    await say('sloth', '那我要一起帶過去。', {d: 3.0}); pose(p, {pit: -.06, rol: .08}, .5); await wait(.7); snd.score.play('carry', {at: .15}); await wait(1.9); await tw(1.0, t => { S.post.fade = [.03, .03, .07, t]; });
  }
  /* ---------- 抱著小書走（外面那一幕）---------- */
  const HUGM = book => M4.mul(M4.trs([-book.cw / 2 * .56, .19, .28], 0, 0, 0, .56), M4.mul(M4.trs([0, PH / 2, 0], 0, -.06), M4.trs([0, 0, 0], 0, PI / 2)));
  const drop = () => { if (f.carry) f.carry(); f.carry = null; };
  function hold(){
    drop(); const s = A('sloth'); if (!f.book) f.book = S26.book(f.G, f.tx); const b = f.book; if (!f.S.nodes.includes(b.front)) f.S.nodes = [...f.S.nodes, ...b.nodes]; b.vis(true); b.st.open = 0; b.st.turn.fill(0); f.bookStar = () => M4.mul(b.front.M, M4.mul(M4.trs(b.starAt, 0, 0, 0, .78), M4.trs([0, 0, 0], 0, -PI / 2))); f.T.star.on = 'book'; f.T.star.keepStick = false; hugArms(f, 1); const m = HUGM(b), lay = () => b.lay(M4.mul(s.n.M, m)); lay(); f.carry = ev(lay);
  }
  // 從外面回到客廳
  function indoor(){ if (f.out) OUT.leave(); drop(); const T = f.T; f.S.nodes = f.base.slice(); f.follow = null; f.fw = []; f.sky.v = f.sky.to = 0; T.far.vis = false; T.bench.vis = true; T.star.keepStick = false; f.glow = null; f.dz = 0; }
  /* ---------- 薯餅抱東西：只動手那一塊的點，樣子（貼圖、大小、臉）都不變 ----------
     每個點離手尖多遠（沿著表面走）→ 夠近的才算手，靠肩膀慢慢變成身體。手原本是一條直線，抱的時候一樣長，改成往前、往內彎 */
  const ARM = [{s: -1, a: [-.50, .53, .14], b: [-.91, .28, .29]}, {s: 1, a: [.50, .57, .11], b: [.91, .36, .23]}], HUG = [[-.05, -.24, 1], [-.9, -.24, .6]];   // 抱著的時候，肩膀這頭、手掌那頭各朝哪裡（右手；左手左右相反）。手長度不變，只轉方向
  const armRig = d => {
    const P = d.P, n = P.length / 3, id = new Map(), W = new Int32Array(n), adj = []; for (let i = 0; i < n; i++){ const k = Math.round(P[i * 3] * 2000) + ',' + Math.round(P[i * 3 + 1] * 2000) + ',' + Math.round(P[i * 3 + 2] * 2000); if (!id.has(k)) id.set(k, i); W[i] = id.get(k); }
    const len = (a, b) => Math.hypot(P[a * 3] - P[b * 3], P[a * 3 + 1] - P[b * 3 + 1], P[a * 3 + 2] - P[b * 3 + 2]), link = (a, b) => { if (a === b || Math.abs(P[a * 3]) < .2) return; const l = len(a, b); (adj[a] = adj[a] || []).push(b, l); (adj[b] = adj[b] || []).push(a, l); };
    for (let t = 0; t < d.I.length; t += 3){ const a = W[d.I[t]], b = W[d.I[t + 1]], c = W[d.I[t + 2]]; link(a, b); link(b, c); link(c, a); }
    const FAR = .62, st = .004, V0 = []; ARM.forEach(A0 => {
      let tip = 0; for (let i = 0; i < n; i++) if (P[i * 3] * A0.s > P[tip * 3] * A0.s) tip = i; tip = W[tip]; const D = new Map([[tip, 0]]), Q = [[tip]];
      for (let q = 0; q <= FAR / st; q++) for (let j = 0; Q[q] && j < Q[q].length; j++){ const a = Q[q][j], da = D.get(a), L = adj[a] || []; if (da < q * st - 1e-9) continue; for (let e = 0; e < L.length; e += 2){ const v = da + L[e + 1]; if (v < FAR && v < (D.has(L[e]) ? D.get(L[e]) : 9)){ D.set(L[e], v); const k = Math.floor(v / st); (Q[k] = Q[k] || []).push(L[e]); } } }
      const ax = V.sub(A0.b, A0.a), L = V.len(ax), u = ax.map(v => v / L); for (let i = 0; i < n; i++) if (D.has(W[i])){ const g = D.get(W[i]), w = sm(clamp((.60 - g) / .20)); if (w <= 0) continue; const q = [0, 1, 2].map(k => P[i * 3 + k] - A0.a[k]), s = q[0] * u[0] + q[1] * u[1] + q[2] * u[2], c = clamp(s / L); V0.push({i, w, c, A: A0, u, o: q.map((v, k) => v - u[k] * c * L)}); }
    });
    const N0 = new Int8Array(n * 4); for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) N0[i * 4 + k] = Math.round(clamp(d.N[i * 3 + k], -1, 1) * 127); return {V0, N0, P1: P.slice(), N1: N0.slice(), h: 0};
  };
  const hugArms = (f, h) => {   // h：0 平常、1 抱緊
    const d = A('sloth').d, R = f.arm || (f.arm = armRig(d)); if (Math.abs(R.h - h) < 1e-4) return; R.h = h; const C = ARM.map(A0 => { const ax = V.sub(A0.b, A0.a), L = V.len(ax), u = V.nrm(ax), D = HUG.map(p => V.nrm(V.mix(u, V.nrm([p[0] * A0.s, p[1], p[2]]), h))), K = 20, Q = [[A0.a, D[0]]]; let p = A0.a; for (let i = 1; i <= K; i++){ p = V.add(p, V.mul(V.nrm(V.mix(D[0], D[1], (i - .5) / K)), L / K)); Q.push([p, V.nrm(V.mix(D[0], D[1], i / K))]); } return t => { const x = t * K, i = Math.min(K - 1, Math.floor(x)); return [V.mix(Q[i][0], Q[i + 1][0], x - i), V.nrm(V.mix(Q[i][1], Q[i + 1][1], x - i))]; }; });
    R.V0.forEach(v => {
      const [c, z] = C[v.A.s < 0 ? 0 : 1](v.c), u = v.u, X = V.crs(u, z), g = 1 / (1 + V.dot(u, z));
      const rot = q => { const e = V.crs(X, q), e2 = V.crs(X, e); return [0, 1, 2].map(k => q[k] + e[k] + e2[k] * g); }, o = rot(v.o), nn = rot([0, 1, 2].map(k => R.N0[v.i * 4 + k])); for (let k = 0; k < 3; k++){ const to = c[k] + o[k]; R.P1[v.i * 3 + k] = mix(d.P[v.i * 3 + k], to, v.w); }
      const q = [0, 1, 2].map(k => mix(R.N0[v.i * 4 + k], nn[k], v.w)), ql = V.len(q) || 1; for (let k = 0; k < 3; k++) R.N1[v.i * 4 + k] = Math.round(q[k] / ql * 127);
    }); f.G.move(d.m, R.P1, R.N1);
  };
  const ENVto = (e, d) => { const a = Object.assign({}, f.S.env); delete a.pl; return tw(d, t => { const pl = f.S.env.pl; f.S.env = K.mixE(a, e, t); f.S.env.pl = pl; }); };

  /* ---------- 片尾：桌上的小書 ---------- */
  function still(){   // 小書闔著放在桌上，旁邊沒有人；家裡打開小書也是這個畫面
    const {T} = f; clear(); IDS.forEach(id => { A(id).vis = false; }); T.plan.vis = false; T.far.vis = false; T.bench.vis = true; f.nt = f.tabOff = 0; f.noPlate = 1; f.tabH = null; f.C.crumbs.vis = false; T.books.forEach(b => { b.vis = false; }); f.keepOut = null; f.dialA = PI; stoolAt([-3.4, 0, 1.5]); f.dz = 0; f.moon = 1; f.camAt = [1.25, TB.y, 4.72]; f.camYaw = -.35; f.lamp = .85; f.S.env = Object.assign({}, ENV.eve); f.S.post = post(); f.fw = []; f.b.length = 0;
    if (!f.book) f.book = S26.book(f.G, f.tx); f.book.vis(true); f.S.nodes = [...f.base, ...f.book.nodes]; f.book.st.open = 0; f.book.st.turn.fill(0); f.bookM = M4.trs([-PW / 2, TB.y + .02, 5.92]); f.book.lay(f.bookM); f.bookStar = () => M4.mul(f.book.front.M, M4.mul(M4.trs(f.book.starAt, 0, 0, 0, .78), M4.trs([0, 0, 0], 0, -PI / 2))); T.star.on = 'book'; T.star.keepStick = false;
  }
  async function ending(){
    const {snd, S} = f; if (f.watched) return; f.skipped = 1; still(); f.watched = true; S.post.fade = [.05, .03, .04, 1]; S.post.vig = .7; f.lamp = .62; f.S.env.keyC = ENV.eve.keyC.map(v => v * .62); cut({at: [0, TB.y + .05, 5.75], pit: .66, w: 2.5, h: 2.2, sy: .62, r: 1.1, blur: .6, push: 0}); if (snd.score.mode !== 'last') snd.score.play('last');
    ev(() => { const q = M4.pt(f.T.star.s.M, [0, 0, .1]), k = .5 + .5 * Math.sin(f.t * 1.3); f.G.sprites.add(q[0], q[1] + .05, q[2], .5, GOLD, .05 + .07 * k, 0, 1); f.G.sprites.add(q[0] + .13, q[1] + .06, q[2] - .12, .12 + .05 * k, [1, .95, .8], .1 + .3 * k, 2, 1, f.t * .12); });
    if (f.o.end) try { f.o.end(); } catch (e) { console.info('[ny26]', e); }
    const k = f.el.querySelector('.x25-skip'); if (k) k.remove(); const lv = f.el.querySelector('.ny-q'); if (lv) lv.remove(); await tw(1.6, t => { f.cv.style.visibility = ''; S.post.fade = [.05, .03, .04, 1 - t]; }); if (f.dead) return; const t = document.createElement('div'); t.className = 'ny-ttl'; t.innerHTML = '<b>《今年最後一張照片》</b><i>新年快樂</i><small>薯餅的小窩</small>'; f.el.appendChild(t); await wait(2.6); f.free1 = 1; f.free();
  }
  function skip(){
    f.onTap = null; f.held = 0; f.shk = null; f.want = []; f.fast = 0; indoor(); if (f.flip) f.flip = null; f.el.querySelectorAll('.ny-op').forEach(e => e.remove()); const m = f, b = f.el.querySelector('.x25-skip'); if (b) b.remove(); if (f.got >= SHOTS){ ending(); return; }
    // 照片還沒拍完：先把畫面蓋住，重拍一次再到片尾（重拍是直接畫在畫布上的）
    f.cv.style.visibility = 'hidden'; Promise.resolve().then(() => build()).catch(e => console.warn('[ny26] 重拍', e)).then(() => { if (!m.dead && f === m) ending(); });
  }

  /* ---------- 快轉第二幕，把照片重新拍一次 ----------
     不畫、不出聲、不出對話框，只走時間；要拍照的那幾格才畫 */
  async function build(){
    const me = f, D = X25.debug, was = D.still, snd = f.snd, wait0 = new MessageChannel(); let go = null; wait0.port1.onmessage = () => { const g = go; go = null; if (g) g(); }; const yieldT = () => new Promise(r => { go = r; wait0.port2.postMessage(0); });
    const keep = [f.q, f.w, f.u, f.k, f.t]; f.q = []; f.w = []; f.u = []; f.k = []; f.fast = 1; f.building = 1; D.still = true; f.snd = new Proxy({}, {get: (t, k) => (k === 'score' ? {play(){}, stop(){}, dim(){}, jump(){ return 0; }, mode: null} : () => {})}); let end = false, err = null; act2().then(() => { end = true; }, e => { end = true; err = e; });
    try { for (let i = 0; i < 4200 && !end && !me.dead; i++){ K.tick(1 / 20); await yieldT(); } } finally { wait0.port1.close(); D.still = was; if (!me.dead){ f.fast = 0; f.building = 0; f.snd = snd; f.q = keep[0]; f.w = keep[1]; f.u = keep[2]; f.k = keep[3]; f.want = []; f.stepK = -1; f.cs = null; clear(); } }
    if (err) throw err;
  }

  /* ---------- 家裡的小書：打開就可以翻 ---------- */
  const LINES = {sloth: '啊……是那天的星星。', dog: '汪！這裡有我！', dino: '我的屁股還是很帥！吼！', platy: '這台相機可以拍吃的嗎？', moodeng: '這次我沒有站歪！！', snoopy: '本作家的第一本無字小說。', egg: '躺得不錯。', piggy: '我跟你講，這本可是連拍的。', nyanko: '本大爺的餅乾呢？'};
  async function bookMode(){
    const {snd} = f; still(); f.el.classList.add('nybk'); f.camAt = [2.55, TB.y, 4.35]; f.free1 = 1; f.free(); const M = f.bookM, st = f.book.st; f.S.post.fade = [.05, .03, .04, 1]; tw(.6, t => { f.S.post.fade = [.05, .03, .04, 1 - t]; }); cut({at: [0, TB.y + .05, 5.8], pit: .8, w: 2.3, h: 1.9, sy: .52, r: 1, blur: .5, push: 0}); snd.score.play('last', {at: .4}); snd.score.dim(.6, .1);
    // 誰在旁邊看：桌子對面三隻，每次不一樣
    const near = shuffle(IDS).slice(0, 3), spot = [[-1.25, 3.2], [.05, 3.1], [1.35, 3.2]]; near.forEach((id, i) => { const a = A(id); a.vis = true; const low = a.d.h < 1.1; put(id, [spot[i][0], low ? TB.y - .02 : Y, low ? 4.55 : spot[i][1]], 0); if (low && a.d.d > 1.5) a.p = [spot[i][0], TB.y - .45, 2.9]; if (id === 'dino') a.p[2] = 2.5; });
    const nt = document.createElement('div'); nt.className = 'ny-say'; nt.textContent = '原本只想拍一張照片。\n後來發現，每一張都捨不得丟。\n薯餅說，要把它一起帶到明年。'; f.el.appendChild(nt); wait(.5).then(() => nt.classList.add('on')); wait(9).then(() => nt.classList.remove('on')); const seen = () => nt.classList.remove('on');
    await wait(.9); snd.paper(); cut(Object.assign(BOOKC(M), {sy: .56}), .9); await tw(.8, t => { st.open = t; f.book.lay(M); }, E.io); if (f.dead) return; const o = f.flip = flipper(f.book, M); let said = 0, used = 0; f.keepOut = () => { const c = f.G.proj(f.S, [M[12] + PW / 2, TB.y + .1, M[14]]); return c ? [[c[0] * f.W, c[1] * f.H, Math.min(f.W * .34, f.H * .2), .8]] : []; };
    const play = async top => { if (o.auto || o.busy) return; o.busy = 1; K.hint(''); seen(); used = 1; if (o.p > (top ? .4 : f.book.n - 2)) await o.rewind(.8); await o.play(f.book.n - 1, RATE); o.busy = 0; }; f.bookPlay = () => play(1); f.onTap = (x, y) => { if (!onSay(x, y)) play(); }; K.hint('往左滑，翻翻看', 'drag');
    ev(() => { if (f.held){ f.held = 0; play(); } if (!used && o.use > .5){ used = 1; K.hint(''); seen(); } if (said < near.length && !f.b.length && o.p > [5, 11, f.book.n - 1.1][said]){ const id = near[said++]; say(id, LINES[id], {keep: .1}); } if (said >= near.length && o.p < 1) said = 0; });
  }

  /* ---------- 對外 ---------- */
  const OUT = typeof NY26Out === 'undefined' ? null : NY26Out({Y, IDS, FLAT, GOLD, cut, put, lie, face, nod, palm, laugh, clear, shuffle, back, hugArms: (...a) => hugArms(...a), fit, hold, drop, eye: () => f.cam.eye}); if (!OUT) return null;
  // 照片在第 2 幕拍，所以從第 3 幕以後開始看，要先把照片重拍一次（setup 的 from >= 3）
  const film = {dolls: {piggy: 'piggy_full'}, name: '今年最後一張照片', load: '出門中……', fonts: ['31日月12', '今年最後一張照片新年快樂薯餅的小窩', '相館熱湯書店'], setup, acts: [OUT.acts.street, act1, act2, act3, act4, async () => { await OUT.acts.outdoors(); await ending(); }].map((a, i) => async (k, ff) => { if (ff.o.at) try { ff.o.at(i); } catch (e) {} await a(); }), skip, close: ff => setTimeout(() => { if (f === ff) f = null; }, 900)};
  return {LINES, SHOTS, film, play: (o = {}) => X25.play(Object.assign({}, o, {film})), book: (o = {}) => X25.play(Object.assign({}, o, {film: Object.assign({}, film, {load: '翻開小書……', acts: [bookMode]}), book: 1, from: 0})), get f(){ return f; }, dbg: {build, cut, shoot}};
})();
