/* ================= 聖誕彩蛋：定格短片〈今年換我們去找你〉（1203-160；1203-162 九隻全部到齊；1203-163 每個要你動手的地方都一直等你，2026-12-25） =================
   使用者 12/25：「今天是聖誕節我想要一個很屌很屌的彩蛋 你給我想然後找 看下可以做什麼劇情或者漂亮好看的東西 不要敷衍我」。
   看完以後：「可是沒有史努比 貓咪老師和火腿」「他們的個性也有寫在裏面了可以參考」→ 三隻加上蛋黃哥都寫進來，九隻都有戲、有台詞（個性照 docs/gpt/）。
   大聖誕樹上有 24 個掛吊飾的位置；聖誕節那天多一個：樹頂的星星。點它三下，它掉下來，短片就開始（觸發、線索、紀念品在 js/x25in.js）。
   七隻是真的娃娃的 3D 掃描（models/wash），彈跳豬和史努比沒有掃描，用照片做成紙立牌（FLAT）。九隻一定都出場，不看家裡有沒有。大小照小窩裡的比例（WIDE）。
   四幕：
     一 半夜的客廳：牠們偷偷包禮物。你開燈，大家倒地裝睡；關燈又爬起來。第三次開燈，房間空了，門開著，地上一張紙條。
     二 坐著禮物盒，被星星拉著飛過小鎮，穿過雲、極光。拖著走可以撿路上的小星星（撿不到也不會怎樣）。
     三 咚，天空是硬的。畫面起霧（玻璃就是你的螢幕），要你用手指擦；擦開是牠們的臉。把手指放在玻璃上，牠們湊過來。
     四 鏡頭拉遠：整個小窩在一顆水晶球裡；星星是你掛的燈串、極光是窗簾、月亮是檯燈。搖一搖，禮物盒掉下來；打開，牠們跳出來，樹上的燈從下面一路亮到星星。
   從頭串到尾的幾條線：火腿的「三個漏洞」（沒有人會開 → 天空是硬的 → 盒子裡只有我們，所以把我們送給你）；貓咪老師偷吃餅乾，最後一塊當伴手禮送你；
     史努比每次都等人鼓掌，最後第一個拍手的是蛋黃哥；蛋黃哥從頭到尾沒有自己動過（在裝睡的那一段，牠是真的在睡）；史努比是紙做的，轉成側面就看不到。
   - 定格動畫：娃娃一秒只動 12 格（鏡頭照常滑順），每格有一點點抖，像真的一張一張拍的。
   - 畫面在 js/x25gl.js、場景在 js/x25set.js、聲音在 js/x25snd.js。這一檔：演員、台詞、鏡頭、互動、結束的面板、水晶球模式。
   - 台詞是初稿，使用者可以改。右上角可以跳過；減少動態效果時鏡頭不晃、飛得慢一點。 */
const X25 = (() => {
  'use strict';
  if (typeof X3 === 'undefined') return null;
  const {M4, V, lin, hex} = X3, PI = Math.PI, K = 4.6;   // K：飛行和水晶球裡，小鎮放大幾倍（娃娃是原本的大小）
  const LEAD = ['sloth', 'dog', 'dino', 'platy', 'moodeng', 'snoopy', 'egg', 'piggy', 'nyanko'], FLAT = ['moodeng', 'snoopy'];   // FLAT：沒有掃描的
  const WIDE = {dino: 2.1, platy: 1.95, moodeng: 1.9, sloth: 1.87, snoopy: 1.24, dog: 1.1, egg: .87, piggy: .54, nyanko: .48};   // 從正面看多寬：跟小窩裡看起來的比例一樣（js/data.js 的 DOLL_FIT × 照片裡佔多少）
  const CALM = typeof REDUCE !== 'undefined' && REDUCE, FPS = 12;
  const NAME = id => (typeof DOLL_NAME !== 'undefined' && DOLL_NAME[id]) || id;
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t, sm = t => { t = clamp(t); return t * t * (3 - 2 * t); };
  const E = {lin: t => t, io: sm, in: t => t * t, out: t => 1 - (1 - t) * (1 - t), out3: t => 1 - (1 - t) ** 3, back: t => 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2, io3: t => (t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2)};
  const hs = n => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };
  const LC = [[1, .38, .32], [1, .82, .38], [.46, .78, 1], [1, .52, .74], [.6, .95, .52]];   // 燈串的五種顏色
  let F = null, quit = false, why = '';                            // F：正在放的這一部。why：沒開成的原因（gl 這台畫不出來、net 檔案沒抓到）
  const DBG = {still: false};                                      // 測試用：只走時間、不畫（快轉）

  /* ---------- 樣式 ---------- */
  const CSS = `
.x25{position:absolute;inset:0;z-index:1200;background:#070914;overflow:hidden;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent;opacity:0;transition:opacity .5s}
.x25-on>*:not(.x25):not(.phov):not(#toast){visibility:hidden!important}.x25-on>.phov{z-index:1300}.x25-on>#toast{visibility:hidden}.x25-on:has(>.phov)>#toast{visibility:visible;z-index:1310}
.x25.on{opacity:1}.x25.bye{opacity:0;transition:opacity .7s}
.x25 canvas.x25-cv{position:absolute;inset:0;width:100%;height:100%;display:block}
.x25-b{position:absolute;left:0;top:0;max-width:74%;width:max-content;padding:7px 13px 8px;border-radius:16px;background:#fffaf0;color:#23264a;font-family:var(--f-say,inherit);font-size:16px;line-height:1.45;font-weight:700;text-align:center;box-shadow:0 3px 0 rgba(12,14,34,.28);pointer-events:none;will-change:transform;transform-origin:calc(50% + var(--ax,0px)) 100%;animation:x25pop .16s ease-out;white-space:pre-line}
.x25-b::after{content:"";position:absolute;left:calc(50% + var(--ax,0px));bottom:-6px;width:12px;height:12px;background:inherit;transform:translateX(-50%) rotate(45deg);border-radius:2px;box-shadow:3px 3px 0 rgba(12,14,34,.18)}
.x25-b.up{transform-origin:calc(50% + var(--ax,0px)) 0}.x25-b.up::after{bottom:auto;top:-6px;box-shadow:none}.x25-b.no{transform-origin:50% 50%}.x25-b.no::after{display:none}
.x25-b.dk{background:#232a55;color:#e9edff;box-shadow:0 3px 0 rgba(0,0,0,.35)}.x25-b.big{font-size:19px;padding:9px 16px 10px}.x25-b.sm{font-size:13.5px;padding:5px 10px 6px}
.x25-b.wh{font-size:14.5px;padding:8px 14px 9px}.x25-b.wh::before{content:"";position:absolute;inset:3.5px;border:1.5px dashed rgba(112,98,158,.5);border-radius:12.5px}.x25-b.dk.wh::before{border-color:rgba(172,184,244,.5)}.x25-b.wh.sm{font-size:12.5px;padding:7px 12px 8px}
.x25-b.out{opacity:0;transition:opacity .22s}
@keyframes x25pop{0%{opacity:0}100%{opacity:1}}
.x25-cap{position:absolute;left:8%;right:8%;bottom:calc(15% + var(--sab,0px));text-align:center;color:#fff6e2;font-family:var(--f-say,inherit);font-size:19px;line-height:1.7;font-weight:700;text-shadow:0 2px 10px rgba(6,8,22,.75),0 1px 2px rgba(6,8,22,.8);pointer-events:none;opacity:0;transition:opacity .6s;white-space:pre-line}
.x25-cap.on{opacity:1}.x25-cap.mid{bottom:auto;top:44%}
.x25-hint{position:absolute;left:50%;bottom:calc(6.5% + var(--sab,0px));transform:translateX(-50%);display:flex;align-items:center;gap:8px;padding:9px 17px 9px 13px;border-radius:999px;background:rgba(255,250,240,.94);color:#23264a;font-family:var(--f-body,inherit);font-size:15px;font-weight:800;box-shadow:0 4px 0 rgba(12,14,34,.3);pointer-events:none;opacity:0;transition:opacity .35s;white-space:nowrap}
.x25-hint.on{opacity:1}.x25-hint svg{width:22px;height:22px;flex:none;animation:x25tap 1.25s ease-in-out infinite}
.x25-hint.drag svg{animation-name:x25drag}.x25-hint.nd{animation:x25nd .8s ease-out}@keyframes x25nd{0%,100%{transform:translateX(-50%)}30%{transform:translateX(-50%) scale(1.075)}60%{transform:translateX(-50%) scale(.985)}}
@keyframes x25tap{0%,100%{transform:translateY(-2px)}45%{transform:translateY(3px) scale(.9)}}
@keyframes x25drag{0%,100%{transform:translateX(-5px)}50%{transform:translateX(5px)}}
.x25-skip{position:absolute;right:12px;top:calc(12px + var(--sat,env(safe-area-inset-top,0px)));padding:7px 14px;border:0;border-radius:999px;background:rgba(255,250,240,.18);color:#fffaf0;font:800 13.5px/1.2 var(--f-body,inherit);cursor:pointer;z-index:3;-webkit-backdrop-filter:blur(3px);backdrop-filter:blur(3px)}
.x25-load{position:absolute;inset:0;display:grid;place-content:center;justify-items:center;gap:16px;color:#ffeec4;font-family:var(--f-say,inherit);font-size:16px;background:#070914;transition:opacity .6s;z-index:2}
.x25-load.off{opacity:0;pointer-events:none}.x25-load svg{width:58px;height:58px;animation:x25spin 2.6s ease-in-out infinite;filter:drop-shadow(0 0 14px rgba(255,214,110,.75))}
@keyframes x25spin{0%,100%{transform:rotateY(0) rotate(-8deg)}50%{transform:rotateY(180deg) rotate(8deg)}}
.x25-bar{width:132px;height:6px;border-radius:3px;background:rgba(255,238,196,.2);overflow:hidden}.x25-bar i{display:block;height:100%;width:0;background:#ffd75e;border-radius:3px;transition:width .3s}
.x25-note{position:absolute;inset:0;display:grid;place-items:center;background:rgba(8,10,26,.52);z-index:4;animation:x25fade .4s}
@keyframes x25fade{0%{opacity:0}100%{opacity:1}}
.x25-note>div{width:min(80%,330px);padding:30px 26px 22px;background:#fff6d8;color:#4a2f2a;border-radius:6px;box-shadow:0 10px 0 rgba(8,10,26,.28),0 18px 40px rgba(8,10,26,.45);font-family:var(--f-say,inherit);font-size:20px;line-height:2;font-weight:700;rotate:-2.2deg;animation:x25note .7s cubic-bezier(.2,1.2,.4,1);background-image:repeating-linear-gradient(transparent 0 39px,rgba(185,144,90,.28) 39px 40px)}
@keyframes x25note{0%{transform:translateY(70px) rotate(9deg) scale(.55);opacity:0}100%{transform:none;opacity:1}}
.x25.rd .x25-bs{position:absolute;inset:0;z-index:5;pointer-events:none}.x25.rd .x25-hint{z-index:5}@media (max-height:520px) and (min-width:640px){.x25.rd .x25-hint{left:calc(50% + 252px);bottom:42%}}
.x25-note p{margin:0}.x25-note .s{margin-top:8px;font-size:15px;text-align:right;line-height:1.7}.x25-note .ps{margin-top:12px;font-size:14px;color:#8a6a52;line-height:1.6}
.x25-ttl{position:absolute;left:0;right:0;top:calc(7.5% + var(--sat,env(safe-area-inset-top,0px)));text-align:center;color:#fff3d0;pointer-events:none;font-family:var(--f-head,inherit)}
.x25-ttl b{display:block;font-size:clamp(34px,11.4vmin,54px);font-weight:900;letter-spacing:.12em;text-indent:.12em;line-height:1.25;text-shadow:0 0 22px rgba(255,206,110,.75),0 3px 0 rgba(120,60,20,.5)}
.x25-ttl b i{display:inline-block;font-style:normal;animation:x25drop .8s cubic-bezier(.2,1.5,.4,1) backwards}
@keyframes x25drop{0%{opacity:0;transform:translateY(-46px) rotate(-16deg) scale(.6)}100%{opacity:1;transform:none}}
.x25-ttl small{display:block;margin-top:7px;font-size:14.5px;font-weight:800;letter-spacing:.06em;opacity:.92;text-shadow:0 1px 6px rgba(8,10,26,.8);animation:x25fade 1.4s 1s backwards}
.x25-end{position:absolute;left:0;right:0;bottom:calc(16px + var(--sab,0px));display:flex;flex-wrap:wrap;justify-content:center;gap:10px;padding:0 14px;animation:x25fade .8s}
.x25-end button,.x25-sk{border:0;border-radius:999px;padding:12px 20px 13px;background:#fffaf0;color:#23264a;font:800 15px/1.2 var(--f-body,inherit);box-shadow:0 4px 0 rgba(12,14,34,.32);cursor:pointer}
.x25-end button.y{background:#ffd75e}.x25-end button:active,.x25-sk:active{transform:translateY(2px);box-shadow:0 2px 0 rgba(12,14,34,.32)}
.x25-sk{position:absolute;right:14px;bottom:calc(138px + var(--sab,0px));padding:0;width:54px;height:54px;display:grid;place-items:center}.x25-sk svg{width:32px;height:32px}
.x25-x{position:absolute;right:12px;top:calc(12px + var(--sat,env(safe-area-inset-top,0px)));width:40px;height:40px;border:0;border-radius:50%;background:rgba(255,250,240,.92);color:#23264a;display:grid;place-items:center;cursor:pointer;z-index:3;box-shadow:0 3px 0 rgba(12,14,34,.3)}
@media (prefers-reduced-motion:reduce){.x25-b,.x25-note>div,.x25-ttl b i,.x25-hint,.x25-hint svg{animation:none}}`;
  const IC = {tap: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 11.500V5.200a1.700 1.700 0 0 1 3.400 0v5.300l4.300.900a2.600 2.600 0 0 1 2 2.900l-.6 3.700A3.600 3.600 0 0 1 14.500 21h-2.700a4 4 0 0 1-3-1.400L5 15.200a1.600 1.600 0 0 1 2.400-2.100z" fill="#ffd75e"/></svg>',
    star: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.800l3 6.600 7.200.800-5.400 4.800 1.600 7.100L12 17.400l-6.400 3.700 1.600-7.100L1.800 9.200 9 8.400z" fill="#ffd75e"/><path d="M12 1.800V17.400l-6.400 3.700 1.600-7.100L1.800 9.200 9 8.400z" fill="#f4bd3a" opacity=".55"/></svg>',
    shake: '<svg viewBox="0 0 32 32" fill="none" stroke="#23264a" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="16" cy="13.500" r="8.500" fill="#cfe6f7"/><path d="M10.500 23.500h11l1.800 4H8.700z" fill="#c98f56" stroke-linejoin="round"/><path d="M4 9q-2 4.500 0 9M28 9q2 4.500 0 9"/><path d="M16 8.500l3 6h-6z" fill="#4c9a78" stroke="none"/><path d="M11 17.500q5-2 10 0" stroke="#fff"/></svg>'};

  /* ---------- 時間：等幾秒、慢慢變、等到某件事 ---------- */
  // z：是哪一段「等你動手」的小段子排的（見 idle），動手的時候整批拿掉；平常是空的
  const wait = s => new Promise(r => F.q.push({t: F.t + s, r, z: F.z}));
  const until = (f, max) => new Promise(r => F.u.push({f, r, t: max ? F.t + max : 1e9, z: F.z}));
  const tw = (d, f, e = E.io) => new Promise(r => { if (d <= 0){ f(1); r(); return; } F.w.push({a: F.t, d, f, e, r, z: F.z}); });
  const every = f => { F.k.push(f); return () => { const i = F.k.indexOf(f); if (i >= 0) F.k.splice(i, 1); }; };

  /* ---------- 演員 ---------- */
  class Actor {
    constructor(d){ Object.assign(this, {d, id: d.id, p: [0, 0, 0], yaw: 0, pit: 0, rol: 0, s: 1, sq: 1, up: 0, vis: true, par: null, hat: 0, sway: 1, jit: 1, seed: Math.random() * 99}); this.n = {m: d.m, tex: d.tex, mode: d.mode, gm: d.gm, M: M4.id(), fuzz: d.id === 'dog' ? 2.2 : 1.25, tint: d.id === 'dog' ? [1.55, 1.5, 1.5, 0] : d.id === 'moodeng' ? [1.3, 1.26, 1.24, 0] : null}; this.hn = null; this.on = []; this.head = [0, d.h, 0]; }   // on：帶在身上的東西（貓咪老師的餅乾、史努比的圍巾）[{n, loc, k}]
    // 一秒 12 格才重新算一次姿勢；中間停著不動
    pose(k){
      const j = CALM ? 0 : this.jit, n = this.seed + k, b = Math.sin(k / FPS * 2.1 + this.seed) * .012 * this.sway, y = this.p[1] + this.up;
      const M = M4.trs([this.p[0] + (hs(n) - .5) * .012 * j, y, this.p[2] + (hs(n + 7) - .5) * .012 * j], this.yaw + (hs(n + 3) - .5) * .02 * j, this.pit + (hs(n + 5) - .5) * .014 * j, this.rol + (hs(n + 9) - .5) * .016 * j, this.s * (1 + (1 - this.sq) * .5), this.s * (this.sq + b), this.s * (1 + (1 - this.sq) * .5));
      if (this.spin) M.set(M4.mul(M, M4.trs([0, 0, 0], this.spin)));   // 躺著翻身：繞自己的身體轉（跨年短片的蛋黃哥）
      this.n.M = this.par ? M4.mul(this.par(), M) : M; this.n.vis = this.vis && this.s > .01;
      this.on.forEach(q => { q.n.vis = this.n.vis && q.k > .02; if (q.n.vis) q.n.M = q.loc ? M4.mul(this.n.M, q.loc) : this.n.M; });
      if (this.hn){ this.hn.vis = this.n.vis && this.hat > .02; if (this.hn.vis){ const h = HAT[this.id]; this.hn.M = M4.mul(this.n.M, M4.trs(h.p, h.y || 0, h.x || 0, h.r || 0, h.s * this.hat)); } }
    }
    top(o = .12){ const q = M4.pt(this.n.M, [this.head[0], this.head[1] + o / this.s, this.head[2]]); return [q[0], q[1], q[2]]; }
  }
  // 聖誕帽戴在哪（娃娃自己的座標，沒縮放前）
  const HAT = {sloth: {p: [-.02, 1.27, -.08], s: .88, r: .1}, dog: {p: [.02, .90, .30], s: .56, x: .1, r: -.12}, dino: {p: [.42, 1.52, -.02], s: .86, x: -.04, r: -.24}, platy: {p: [.02, .93, .66], s: .68, x: .02, r: .16}, moodeng: {p: [.05, 1.13, 0], s: .70, r: -.06}, snoopy: {p: [-.02, 1.20, 0], s: .58, r: .06}, egg: {p: [0, .93, 0], s: .47, r: -.12}, nyanko: {p: [0, .615, 0], s: .30, r: .1}, piggy: {p: [0, .50, .06], s: .30, r: -.1}};
  const CHIN = {sloth: [0, .60, .5], dog: [0, .1, .9], dino: [0, .35, 1.4], platy: [0, .1, 1.7], moodeng: [0, .2, .1], snoopy: [0, .1, .1], egg: [0, .2, .4], nyanko: [0, .05, .3], piggy: [0, .05, .5]};   // 下巴（泡泡放在臉下面時用）
  const PIT = {dog: -.26, egg: -.3};                                        // 皮蛋是趴著的，臉朝下：平常就把頭抬起來一點
  const A = id => F.act[id];
  const bk = (p, d) => { const e = F.S.cam.eye; return V.add(p, V.mul(V.nrm([p[0] - e[0], p[1] - e[1], p[2] - e[2]]), d)); };   // 往鏡頭的反方向推 d：星星的光要在星星後面，不然光片插在星星中間，一半被擋住
  // 跳著走過去：一共 n 下，落地壓扁一點
  const hop = (a, to, d = .8, o = {}) => { const p0 = a.p.slice(), y0 = a.yaw, n = o.n || Math.max(1, Math.round(Math.hypot(to[0] - p0[0], to[2] - p0[2]) / .9)), h = o.h === undefined ? .42 : o.h, y1 = o.yaw === undefined ? y0 : o.yaw; let last = -1; return tw(d, t => { a.p = V.mix(p0, to, o.ease ? o.ease(t) : t); a.yaw = mix(y0, y1, Math.min(1, t * 2.2)); const u = t * n, f = u % 1, k = Math.floor(u); a.up = t >= 1 ? 0 : Math.sin(f * PI) * h; a.sq = t >= 1 ? 1 : f < .14 || f > .88 ? .86 : 1.05; if (o.lean) a.pit = t >= 1 ? 0 : Math.sin(f * PI) * o.lean; if (k !== last && t < 1){ last = k; if (k > 0 || !o.quiet) F.snd.hop(o.v || .8); } }, E.lin); };
  const pose = (a, o, d = .3, e = E.io) => { const f = {}; Object.keys(o).forEach(k => { f[k] = k === 'p' ? a.p.slice() : a[k]; }); return tw(d, t => Object.keys(o).forEach(k => { if (k === 'p') a.p = V.mix(f.p, o.p, t); else a[k] = mix(f[k], o[k], t); }), e); };
  const jump = (a, h = .5, d = .36, n = 1) => tw(d * n, t => { const f = (t * n) % 1; a.up = t >= 1 ? 0 : Math.sin(f * PI) * h; a.sq = t >= 1 ? 1 : f < .16 || f > .86 ? .84 : 1.07; }, E.lin);
  const chat = (a, d, k = .04) => tw(d, t => { a.sq = t >= 1 ? 1 : 1 + Math.sin(t * d * 27) * k * (1 - t * .6); }, E.lin);
  const shiver = (a, d = .5, k = .09) => { const r = a.rol; return tw(d, t => { a.rol = t >= 1 ? r : r + Math.sin(t * d * 46) * k * (1 - t * .5); }, E.lin); };

  const camTo = (eye, at, d, f, e) => { const k = F.ck = (F.ck || 0) + 1, e0 = F.cam.eye.slice(), a0 = F.cam.at.slice(); return tw(d, t => { if (k !== F.ck) return; F.cam.eye = V.mix(e0, eye, t); F.cam.at = V.mix(a0, at, t); if (f) f(t); }, e || E.io); };

  /* ---------- 講話、字幕、提示 ---------- */
  const readT = s => .75 + s.replace(/[\s…。！？，]/g, '').length * .13 + (s.match(/[。！？…]/g) || []).length * .08;
  // at：娃娃的名字，或 () => 立體的位置，或 {x, y}（畫面上的比例，聲音從看不到的地方來）。wh：悄悄話（虛線框、氣音）
  async function say(at, text, o = {}){
    if (F.fast) return wait(o.keep || (o.d || readT(text)) + (o.gap === undefined ? .12 : o.gap));
    const a = typeof at === 'string' ? A(at) : null, el = document.createElement('div'); el.className = 'x25-b' + (o.wh ? ' wh' : '') + (o.dk ? ' dk' : '') + (o.big ? ' big' : '') + (o.sm ? ' sm' : '') + (at && at.x !== undefined ? ' no' : ''); el.textContent = text; F.el.querySelector('.x25-bs').appendChild(el); try { if (window.fontFix) fontFix(el); } catch (e) {}
    const b = {el, a: F.t, w: 0, h: 0, under: !!o.under, pos: typeof at === 'function' ? at : a ? () => (o.under ? M4.pt(a.n.M, CHIN[a.id]) : a.top(o.o)).slice(0, 3) : null, fix: at && at.x !== undefined ? at : null, dy: o.dy || 0, id: a && a.id, up: !!o.up}; F.b.push(b); place(b);
    const who = o.who || (a && a.id); if (who && !o.mute) F.snd.talk(who, text.replace(/[^\u4e00-\u9fff]/g, '').length || 2, o.wh ? 2 : o.dk);
    if (a && !o.still && !CALM) chat(a, Math.min(1.1, .25 + text.length * .06), o.wh ? .022 : .04);
    const bye = () => { const i = F ? F.b.indexOf(b) : -1; if (i >= 0) F.b.splice(i, 1); el.classList.add('out'); setTimeout(() => el.remove(), 260); };
    const T = o.d || readT(text); if (o.keep){ wait(T).then(bye); return wait(o.keep); } const t0 = F.t; F.tap = 0; await until(() => F.tap && F.t > t0 + .35, T); F.tap = 0; bye(); await wait(o.gap === undefined ? .12 : o.gap);
  }
  function place(b){
    const W = F.W, H = F.H; if (!b.w){ b.w = b.el.offsetWidth; b.h = b.el.offsetHeight; }
    let x, top;
    if (b.fix){ x = b.fix.x * W; top = b.fix.y * H - b.h / 2; } else { const q = b.pos && F.G.w ? F.G.proj(F.S, b.pos()) : null; if (!q){ b.el.style.visibility = 'hidden'; return; } b.el.style.visibility = ''; x = q[0] * W; top = b.under ? q[1] * H + 12 + b.dy : q[1] * H - 12 + b.dy - b.h; }
    top = clamp(top, 54, (F.ask && F.hy ? F.hy - 8 : H - 18) - b.h); let cx = clamp(x, b.w / 2 + 10, W - b.w / 2 - 10);
    if (F.dodge && !b.fix && !b.under){ [cx, top] = F.dodge(b, x, top, cx); }
    const u = CALM ? 1 : clamp((F.t - b.a) / .24); b.el.style.transform = `translate(${(cx - b.w / 2).toFixed(1)}px,${top.toFixed(1)}px)` + (u < 1 ? ` scale(${(.45 + .55 * E.back(u)).toFixed(3)})` : ''); b.el.style.setProperty('--ax', clamp(x - cx, -b.w / 2 + 16, b.w / 2 - 16).toFixed(1) + 'px'); b.el.classList.toggle('up', b.under);
  }
  let capT = 0;
  function cap(text, mid){ if (F.fast) return; const e = F.el.querySelector('.x25-cap'); clearTimeout(capT); if (!text){ e.classList.remove('on'); return; } e.textContent = text; e.classList.toggle('mid', !!mid); try { if (window.fontFix) fontFix(e); } catch (x) {} void e.offsetWidth; e.classList.add('on'); }
  function hint(text, kind){ const e = F.el.querySelector('.x25-hint'); if (!text){ e.classList.remove('on'); return; } e.innerHTML = IC[kind === 'star' ? 'star' : 'tap'] + `<span>${text}</span>`; e.classList.toggle('drag', kind === 'drag' || kind === 'star'); e.classList.add('on'); F.hy = e.offsetTop; }
  /* ---------- 等你動手（1203-163） ----------
     使用者 12/25：「開燈關燈要等我自己操作不然我會錯過劇情 然後等太久的時候可以有一些小互動 比如說他們講悄悄話這樣」。
     提示出來以後一直等，不會自己往下。等一陣子沒動手，輪流演 bits 裡的小段子；一動手，段子馬上停、大家回到原位，劇情照原本的接下去。
     ok：怎樣算動手了（沒給就是點一下畫面；提示剛出來那一下不算，多半是在點掉上一句）。
     bits：一段是一串步驟，數字＝停幾秒，函式＝做一件事（回傳 Promise 就等它做完）。loop：從第幾段開始重複，前面的只演一次。
     amb：等的時候一直在的東西（時鐘、窗外的星星），回傳收掉的函式。end：動手的時候要順便收的。fit：等到一半轉手機，重新對鏡頭。 */
  async function ask(text, o = {}){
    const f = F, t0 = f.t; let r0 = f.W / f.H; f.tap = 0; f.ask = f.at = t0; hint(text, o.kind); const stop = idle(o.bits, o), amb = o.amb && o.amb(), fit = o.fit && every(() => { const r = f.W / f.H; if (Math.abs(r - r0) > .02){ r0 = r; o.fit(); } });
    await until(o.ok || (() => { if (f.tap && f.t < t0 + .4) f.tap = 0; return f.tap; }));
    f.tap = f.ask = 0; if (!f.lock) awake(); stop(); if (amb) amb(); if (fit) fit(); if (o.end) o.end(); hint('');
  }
  const KEEP = ['p', 'yaw', 'pit', 'rol', 'sq', 'up', 's', 'vis', 'par', 'jit', 'sway', 'live'], copy = v => (Array.isArray(v) ? v.slice() : v);
  // 回傳「停下來」：把這些段子排的東西整批拿掉、每一隻放回開始等的時候的樣子
  function idle(bits, {loop = 0, first = 6, gap = 4.5, ok} = {}){
    const f = F, z = {}, was = Object.values(f.act).map(a => [a, KEEP.map(k => copy(a[k]))]); let on = !!(bits && bits.length);
    const put = () => was.forEach(([a, v]) => KEEP.forEach((k, i) => { a[k] = copy(v[i]); })), run = g => { f.z = z; try { return typeof g === 'number' ? wait(g) : g(); } finally { f.z = null; } }, off = () => !on || F !== f || !ok && f.tap;
    const home = () => Promise.all(was.map(([a, v]) => a.vis ? pose(a, {p: v[0], yaw: v[1], pit: v[2], rol: v[3]}, .28) : null));
    const go = async () => { await run(first); for (let i = 0, n = 0;;){ await run(() => until(() => !f.pt.down && f.t - f.at > 3)); for (const g of [...bits[i], home]){ if (off()) return; await run(g); } if (off()) return; put(); nudge(); if (++i >= bits.length){ i = Math.min(loop, bits.length - 1); n++; } await run(gap + Math.min(n, 3) * 2.5); } };   // 越等越久，段子就隔越開
    if (on) go().catch(e => console.warn('[x25] 小段子', e)); return () => { if (!on) return; on = false; ['q', 'w', 'u'].forEach(k => { f[k] = f[k].filter(e => e.z !== z); }); put(); hushAll(); };
  }
  const nudge = () => { const e = F.el.querySelector('.x25-hint'); e.classList.remove('nd'); void e.offsetWidth; e.classList.add('nd'); };   // 講完一段，提示輕輕跳一下
  const Wh = (k, t, o) => () => say(k, t, Object.assign({wh: 1, still: 1}, o)), Wd = (k, t, o) => () => say(k, t, Object.assign({wh: 1, dk: 1}, o));   // 悄悄話：開著燈（裝睡，身體不能動）、關著燈

  const hushAll = () => { F.b.splice(0).forEach(b => { b.el.classList.add('out'); setTimeout(() => b.el.remove(), 260); }); };

  /* ---------- 燈光：幾組設定，可以慢慢換 ---------- */
  const mixE = (a, b, t) => { const o = {}; Object.keys(b).forEach(k => { const x = a[k], y = b[k]; o[k] = typeof y === 'number' ? mix(x === undefined ? y : x, y, t) : Array.isArray(y) && typeof y[0] === 'number' && Array.isArray(x) ? y.map((v, i) => mix(x[i], v, t)) : t < .5 && x !== undefined ? x : y; }); return o; };
  const ROOM = {
    dark: {key: [-.2, .62, -.5], keyC: [.20, .32, .92], a0: [.040, .066, .185], a1: [.028, .036, .088], shC: [0, 1, 1], shR: 9, em: 2.4, fogC: [0, 0, 0], fogP: [0, 0, 0, 0]},
    lit: {key: [.10, 1, .42], keyC: [1.55, 1.16, .74], a0: [.42, .34, .28], a1: [.28, .20, .15], shC: [0, 1, 1], shR: 9, em: 2.1, fogC: [0, 0, 0], fogP: [0, 0, 0, 0]},
    door: {key: [.12, .42, -.9], keyC: [.07, .11, .30], a0: [.012, .019, .052], a1: [.007, .009, .024], shC: [3, 2, -2], shR: 8, em: 1.0, fogC: [0, 0, 0], fogP: [0, 0, 0, 0]},   // 門打開，光從門外面來
    black: {key: [-.2, .62, -.5], keyC: [.004, .006, .014], a0: [.003, .004, .010], a1: [.002, .002, .005], shC: [0, 1, 1], shR: 9, em: .5, fogC: [0, 0, 0], fogP: [0, 0, 0, 0]},
  };

  /* ---------- 第一幕：半夜的客廳 ---------- */
  // 九隻的位置：薯餅坐中間，火腿站在牠頭上監工（跟使用者拍的照片一樣）；史努比站在紅盒子上面，當成牠的屋頂；蛋黃哥躺在地毯上，從頭到尾沒有動過；
  // 貓咪老師坐在最前面，旁邊是留給聖誕老人的一盤餅乾。每關一次燈，餅乾就少一點。
  async function act1(){
    const {S, R, B, C, snd} = F, st = F.star; S.nodes = [...R.nodes, B.body, B.lid, B.lidBow, st, F.rib, ...C.nodes, ...F.cast()]; B.tag.vis = false; F.rib.vis = false; S.glass = null; S.env = Object.assign({}, ROOM.dark); S.post = {ts: [.42, .3, .85, 0], bloom: .85, vig: .72, th: .5, fade: [0, 0, 0, 1]};
    const bx = M4.trs([0, .04, -1.0], -.05); B.body.M = bx; let lid = .02, lidT = .30, hid = 0; R.note.vis = false; R.bulb.vis = false; R.door.M = M4.trs(R.door.at, 0); R.lamp.M = M4.trs(R.lamp.at); R.bulb.M = M4.trs(R.bulb.at); [B.body, B.lid, B.lidBow].forEach(n => { n.vis = true; n.kill = 0; });
    // 鏡頭：直的畫面，地板前面有一大塊空的（放餅乾）；比較短或橫的畫面就往下看一點，前面那幾隻才不會被切掉。ZF：最前面那一排站多前面
    const asp = () => clamp((F.W / F.H - .47) / .33), ak = asp(), ZF = mix(5.85, 4.6, ak); let AY = 0; const wide = (z = 11.4) => { AY = mix(2.72, 1.6, asp()); F.ck = (F.ck || 0) + 1; F.cam = {eye: [0, 3.0, z], at: [0, AY, -.6], fov: 38, roll: 0}; S.dof = [z + .1, 3.4, 9, .45, .45]; }, foc = (d, r = 1.6, far = .8) => { S.dof = [d, r, 6, .8, far]; };
    wide(12.6);
    const s = A('sloth'), d = A('dog'), n = A('dino'), p = A('platy'), m = A('moodeng'), y = A('snoopy'), e = A('egg'), g = A('piggy'), c = A('nyanko'); Object.values(F.act).forEach(a => { a.par = null; a.s = 1; a.sq = 1; a.up = 0; a.pit = a.rol = 0; a.vis = true; a.hat = 0; a.sway = 1; a.jit = 1; }); F.wind = .06;
    const Y = .07, HOME = {sloth: [[-.12, Y, 1.85], .06], dino: [[-2.3, Y, 1.25], .62], platy: [[2.3, Y, 1.15], -.62], dog: [[.95, Y, 3.25], -.82]}; Object.keys(HOME).forEach(k => { A(k).p = HOME[k][0].slice(); A(k).yaw = HOME[k][1]; });
    d.p = [6.4, 0, 3.0]; d.yaw = -1.25; d.pit = PIT.dog; m.par = () => bx; m.p = [.1, 1.62, 1.55]; m.yaw = 0;
    y.par = () => B.lid.M; y.p = [-1.42, .37, 3.3]; y.yaw = .16;
    e.p = [mix(-1.15, -1.7, ak), .45, ZF - 1.2]; e.rol = 1.38; e.yaw = .12; e.sway = .5; e.jit = .35;   // 蛋黃哥：真的在睡，開燈、關燈都是這個姿勢
    // 餅乾：火腿在左邊顧著，貓咪老師在右邊看著
    const HEAD = [-.02, 1.33, .02], GP = [-.62, 0, ZF - .2]; g.p = GP.slice(); g.yaw = 1.15;
    const pl = M4.trs([.36, 0, ZF], .3, 0, 0, .85), CP = [1.2, 0, ZF - .1]; C.plate.M = C.crumbs.M = pl; C.cs.forEach(q => { q.M = M4.mul(pl, q.loc); q.vis = true; }); C.plate.vis = true; C.crumbs.vis = false; c.p = CP.slice(); c.yaw = -.75; const mouth = c.on[0]; mouth.k = 0; let left = 4;
    const nib = async (o = {}) => { snd.hop(.3); await pose(c, {yaw: -1.25, pit: .34, p: [CP[0] - .16, 0, CP[2]]}, .22); C.cs[--left].vis = false; C.crumbs.vis = true; if (o.hold){ mouth.k = 1; pose(c, {yaw: -.1, pit: 0, p: CP}, .2); return; } pose(c, {yaw: -.75, pit: 0, p: CP}, .2); for (let i = 0; i < 2; i++){ snd.crunch(.8); tw(.3, t => { c.sq = t >= 1 ? 1 : 1 + Math.sin(t * PI * 4) * .06; }, E.lin); if (!i) say('nyanko', '喀滋。', {dk: 1, sm: 1, d: .9, keep: .01, mute: 1, still: 1}); await wait(.42); } };
    // 星星：皮蛋叼著跑進來；放在地毯上會發光
    st.vis = true; st.par = null; let sp = null, sg = 1, bulbK = 0, snowIn = 0, lampSw = 0, tilt = 1; const starAt = () => (sp ? sp : [d.p[0] + Math.sin(d.yaw) * 1.25, d.p[1] + d.up + .72, d.p[2] + Math.cos(d.yaw) * 1.25]);
    const off = every(() => {
      const t = F.t, q = starAt(), v = S.env; st.M = M4.trs(q, Math.sin(t * .9) * .5, 0, .16 + Math.sin(t * 1.3) * .1, .9); st.vis = sg > .02 && !hid;
      lid += (lidT - lid) * .35 * (F.stepped ? 1 : 0); B.lid.M = M4.mul(bx, M4.trs([0, 2.3, -1.95], 0, -lid)); B.lidBow.M = B.lid.M; m.vis = lid > .06; m.p[1] = 1.62 + (lid - .30) * 2.6; if (tilt) y.pit = lid * .8;
      const fl = CALM ? 1 : .94 + .06 * hs(Math.floor(t * 12)); lampSw *= .97; R.lamp.M = M4.trs(R.lamp.at, 0, 0, Math.sin(t * 2.4) * lampSw); R.bulb.M = R.lamp.M;
      v.pl = [[q[0], q[1] + .25, q[2] + .35, 5.2, [2.1 * sg * fl, 1.45 * sg * fl, .55 * sg * fl]], [0, 5.5, .8, 10, [1.25 * bulbK, .86 * bulbK, .46 * bulbK]], [0, 4.7, -2.5, 7, [.26, .38, .85].map(v => v * (1 - bulbK * .7) * F.moon)], [-2.95, 2.1, -1.7, 3.6, [.9, .48, .2].map(v => v * (.5 + .5 * F.moon))], [4.1, 2.2, -2.6, 6, [.4, .62, 1.2].map(v => v * snowIn)], [0, 3.4, 9, 13, [.10, .13, .26].map(v => v * F.moon)]];
      const X = F.G.sprites; X.add(q[0], q[1], q[2], 1.5 * sg, [1, .84, .42], .55 * sg, 0, 1); if (!hid) X.add(q[0], q[1], q[2], .95 * sg * (1 + .15 * Math.sin(t * 5)), [1, .95, .7], .5 * sg, 2, 1, t * .3); else for (let i = 0; i < 7; i++){ const a = -.5 + i * .69 + Math.sin(t * .7 + i) * .1; X.add(q[0] + Math.cos(a) * .8, q[1] + .04 + Math.max(0, Math.sin(a)) * .16, q[2] + .5, .62, [1, .82, .36], .34 + .14 * Math.sin(t * 3 + i * 2), 0, 1, 0, .16); }   // 被坐住的星星：光從屁股底下漏出來
      R.lights.forEach((l, i) => { const k = (.45 + .55 * Math.sin(t * 1.9 + i * 1.7) ** 2) * F.moon; X.add(...l, .30, LC[i % 5], .55 * k, 0, 1); X.add(...l, .075, [1, .95, .86], .3 + .7 * k, 0, 1); }); R.tree.forEach((l, i) => { const k = (.4 + .6 * Math.sin(t * 1.5 + i * 2.3) ** 2) * F.moon; X.add(...l, .19, LC[(i + 2) % 5], .6 * k, 0, 1); X.add(...l, .05, [1, .95, .86], .3 + .7 * k, 0, 1); });
      for (let i = 0; i < 26; i++){ const u = (hs(i) + t * (.045 + hs(i + 9) * .03)) % 1, x = mix(R.win.x[0], R.win.x[1], (hs(i + 31) + Math.sin(t * .7 + i) * .03 + 1) % 1), y = mix(R.win.y[1], R.win.y[0], u); X.add(x, y, R.win.z, .035 + hs(i + 3) * .03, [.92, .96, 1], .8 * Math.sin(u * PI), 0, 0); }   // 窗外的雪
      if (snowIn > 0) for (let i = 0; i < 90; i++){ const u = (hs(i + 60) + t * (.10 + hs(i + 70) * .10)) % 1, r = hs(i + 80), x = 4.1 - u * (2 + r * 8), y = 3.9 * hs(i + 90) * (1 - u * .8) + .15 + Math.sin(t * 2 + i) * .15, z = -3.6 + u * (2 + 7 * hs(i + 100)); X.add(x, y, z, .04 + r * .05, [.94, .97, 1], .85 * snowIn * Math.sin(Math.min(1, u * 1.4) * PI), 0, 0); }
    });
    // 開燈、關燈
    const drop = (a, o, dl = 0) => wait(dl).then(() => { a.up = 0; a.sq = 1; return pose(a, o, .2, E.in).then(() => { snd.thud(.7); return pose(a, {sq: .84}, .07).then(() => pose(a, {sq: 1}, .12)); }); });
    const lamp = async on => { hushAll(); snd.click(on ? 1 : 0); F.buzz(12); const a = Object.assign({}, S.env), b = Object.assign({}, on ? ROOM.lit : ROOM.dark); delete a.pl; delete b.pl; R.bulb.vis = !!on; lampSw = on ? .05 : lampSw; if (on){ snd.score.stop(); S.env = mixE(a, b, .8); bulbK = .8; await wait(.05); S.env = mixE(a, b, .25); bulbK = .3; await wait(.06); } S.env = Object.assign({}, b); bulbK = on ? 1 : 0; S.post.bloom = on ? .5 : .85; S.post.vig = on ? .42 : .72; S.post.th = on ? .85 : .5; };
    // 開著燈、大家都不敢動的時候，只聽得到時鐘
    const clock = () => { let n = F.t + 2.2, k = 0; return every(() => { if (F.t > n){ n += 1; snd.tick(k++ % 2); } }); };
    const all = (L, t, o) => () => Promise.all(L.map((k, i) => say(k, t, Object.assign({still: 1, mute: i > 0, d: 1, gap: 0}, o))));
    const wake = () => { snd.score.play('sneak'); Object.keys(HOME).forEach(k => { const a = A(k); pose(a, {pit: PIT[k] || 0, rol: 0, sq: 1}, .22); }); lidT = .30; };
    // 史努比：轉成側面，從正面看只剩一條線；轉回來
    const thin = (on, t = .2) => { snd.paper(); return pose(y, {yaw: on ? PI / 2 : .16}, t, E.out); };
    // 火腿從薯餅頭上飛出去，掉在餅乾旁邊；肚子裡的錢響一下
    const fly = () => { const q = M4.pt(g.n.M, [0, 0, 0]), a = [q[0], q[1], q[2]], b = [GP[0], .25, GP[2]]; g.par = null; g.live = 1; return tw(.52, t => { g.p = V.mix(a, b, t); g.p[1] += Math.sin(t * PI) * .75; g.rol = mix(0, 1.5 + PI * 2, t); g.yaw = mix(.25, .3, t); }, E.lin).then(() => { g.live = 0; g.rol = 1.5; snd.thud(.6); snd.coin(1); return jump(g, .16, .2); }); };

    /* 開場 */
    tw(1.6, t => { S.post.fade = [0, 0, 0, 1 - t]; }); camTo([0, 3.0, 11.4], [0, AY, -.6], 9, () => { S.dof[0] = F.cam.eye[2] + .1; }, E.lin); await wait(.7); cap('聖誕節的半夜'); await wait(2.2); cap(''); snd.score.play('sneak');
    await hop(d, [.95, Y, 3.25], 2.1, {n: 6, h: .5}); { const q = starAt(); sp = q; await tw(.22, t => { sp = V.mix(q, [-.5, .5, 3.75], t); sp[1] += Math.sin(t * PI) * .35; }, E.lin); } snd.ding(1568); pose(d, {yaw: -.82}, .2);
    await say('dog', '汪！我撿到了！\n是樹上最上面那顆！'); await say('sloth', '噓……小聲一點，會被聽到。', {dk: 1}); await say('dino', '吼。', {big: 1}); await say('sloth', '吼也要小聲。', {dk: 1}); await say('dino', '……吼。', {sm: 1, dk: 1});
    // 火腿去找薯餅講話，跳到牠頭上；牠一走開，貓咪老師就咬了一塊
    hop(g, [-.55, Y, 3.05], .9, {n: 4, h: .2, yaw: 2.8, v: .4}).then(() => { const q = g.p.slice(), to = M4.pt(s.n.M, HEAD); snd.hop(.7); return tw(.4, t => { g.p = V.mix(q, [to[0], to[1], to[2]], t); g.up = Math.sin(t * PI) * .7; g.yaw = mix(2.8, .2, t); }, E.lin); }).then(() => { g.up = 0; g.par = () => s.n.M; g.p = HEAD.slice(); snd.coin(.7); pose(s, {sq: .9}, .07).then(() => pose(s, {sq: 1}, .2, E.back)); }); await wait(.5); await nib();
    camTo([-.1, 2.45, 7.7], [-.12, 1.5, 1.8], 1.5, t => foc(mix(11.4, 5.9, t), 2.2)); await wait(.6); await say('piggy', '我跟你講，\n這個計畫有三個漏洞。'); say('piggy', '第一個漏洞，就是……', {d: 9, keep: .01}); await wait(.9);
    await ask('有聲音……點一下，開燈看看', {loop: 1, bits: [
      [Wd('sloth', '……就是？', {under: 1}), .5, Wd('piggy', '等一下，我在想要怎麼講，\n你才不會難過。'), .3, Wd('sloth', '好。慢慢來。', {under: 1})],
      // 小聲的汪
      [Wd('sloth', '皮蛋，你汪一個，\n要很小聲喔。', {under: 1}), () => { jump(d, .3, .26); return say('dog', '汪！！', {big: 1}); }, .3, Wd('sloth', '……再小一點。', {under: 1}), Wd('dog', '汪。'), Wd('sloth', '再小一點點。', {under: 1}), () => { shiver(d, 1.1, .07); return say('dog', '……（搖尾巴）', {wh: 1, dk: 1, sm: 1, still: 1, mute: 1}); }, .2, Wd('sloth', '對，就是這樣。', {under: 1})],
      // 有人在聽：全部轉過來看你
      [Wd('dino', '欸欸，你們有沒有覺得，\n有人在聽？'), Wd('piggy', '我跟你講，\n就在那邊。'), .25, () => { snd.hop(.35); pose(s, {yaw: -.02, pit: .05}, .22); pose(g, {yaw: -.05}, .22); pose(n, {yaw: .26, pit: .04}, .25); return pose(d, {yaw: -.12, pit: -.38}, .25); }, 1.5, Wd('sloth', '……太暗了，看不到。', {under: 1}), .3],
      // 貓咪老師又在偷吃（在畫面下面，看不到）
      [() => { snd.crunch(.7); return say({x: .70, y: .80}, '喀滋。', {wh: 1, dk: 1, sm: 1, mute: 1, d: 1}); }, .3, Wd('sloth', '什麼聲音？', {under: 1}), .2, () => say({x: .70, y: .80}, '……風啦。', {who: 'nyanko', wh: 1, dk: 1}), Wd('piggy', '風會喀滋喔。')],
    ]});

    /* 第一次開燈：大家倒地裝睡，星星被薯餅坐在屁股下面 */
    lamp(1); wide(); fly(); s.p = [-.35, .30, 3.0]; s.yaw = .06; sg = 1; hid = 1; sp = [-.35, .16, 3.0]; lidT = .0; c.jit = 0; c.sway = 0; pose(c, {yaw: -.12, pit: 0, p: CP}, .12); wait(.34).then(() => thin(1));
    drop(s, {rol: -.30, pit: -.10}); drop(n, {rol: .36, p: [-2.12, .18, 1.4], yaw: .24}, .06); drop(p, {yaw: -.22, pit: .05}, .03); drop(d, {rol: PI * .98, pit: 0, p: [1.6, .98, 3.2], yaw: -.62}, .1); await wait(1.7);
    snd.snore(1); await say('sloth', '呼……', {still: 1, d: 1.0}); snd.snore(1.3); await say('platy', '呼……', {still: 1, d: .9}); await say('dino', '我睡著了。', {still: 1}); await wait(.3); await say('snoopy', '報告，\n沒有人看得到我。', {still: 1}); await wait(.45);
    // 蓋子彈起來，史努比飛上去轉一圈
    lidT = .32; tilt = 0; snd.pop(.5); snd.whoosh(.4, .12); y.live = 1; tw(.74, t => { y.up = Math.sin(t * PI) * 1.25; y.yaw = PI / 2 + t * PI * 2; y.pit = lid * .8 + Math.sin(t * PI * 2) * .2; }, E.lin).then(() => { y.up = 0; y.yaw = PI / 2; y.live = 0; tilt = 1; snd.paper(.1); });
    await say('moodeng', '喂！！\n睡著的不會講話！！', {big: 1}); await say('moodeng', '看不到的也不會！！', {big: 1}); lidT = 0; snd.thud(.6); await wait(.35); await say('dino', '喔。', {still: 1, d: .8}); snd.snore(.8); say('dino', '呼。', {still: 1, d: 1.1}); await wait(.5);
    pose(F.dum, {}, 0); await say('platy', '薯餅，你的屁股在發光……', {still: 1, sm: 1}); await say('sloth', '……那是月亮。', {still: 1, sm: 1}); 
    // 站在那邊一直看：牠們裝睡裝到真的睡著
    const zz = (k, f, t, o) => () => { snd.snore(f); return say(k, t, Object.assign({wh: 1, still: 1, mute: 1}, o)); };
    await ask('……把燈關掉', {loop: 7, amb: clock, fit: wide, bits: [
      [Wh('platy', '……還在看嗎？'), .3, Wh('dino', '不知道，我在睡覺。')],
      [() => { shiver(s, .7, .05); return Wh('sloth', '……屁股有點燙。')(); }, .2, Wh('platy', '月亮會燙喔？'), .4, Wh('sloth', '今天的會。')],
      [() => say('egg', '……好亮喔。', {still: 1, sm: 1}), .9, () => say('egg', '有人可以幫我關一下嗎。', {still: 1, sm: 1})],
      [() => { lidT = .25; snd.pop(.5); return say('moodeng', '走了沒！！！', {big: 1}); }, all(['dino', 'sloth', 'platy'], '噓！！'), () => { lidT = 0; snd.thud(.4); }, 1.1, Wh('moodeng', '……喔！！', {sm: 1})],
      [Wh('piggy', '不是我要講啦，\n燈一直開著很貴欸。'), Wh('sloth', '噓，你在睡覺。'), .2, Wh('piggy', '我在說夢話啦。')],
      [() => { snd.paper(.12); pose(y, {yaw: 1.12}, .3); return Wh('snoopy', '欸，側面演久了，\n脖子好痠。')(); }, .3, () => { snd.paper(.12); return pose(y, {yaw: PI / 2}, .22, E.out); }, Wh('snoopy', '好啦，\n再演一下下。')],
      // 真的睡著了：之後都是夢話
      [zz('dino', .8, '呼……'), zz('platy', 1.3, '呼……嚕……'), zz('sloth', 1, '……Zzz'), 1.2, () => { F.nap = 1; return Wh('egg', '……牠們真的睡著了。')(); }, .7, Wh('egg', '那我也繼續。')],
      [zz('dino', .8, '呼……'), .6, Wh('dino', '……不是我做的……')], [zz('sloth', 1, '呼……'), .6, Wh('sloth', '……那朵雲……\n好像吐司……')], [zz('piggy', 1.6, '嚕……'), .5, () => { snd.coin(.3); return Wh('piggy', '……錢……\n要存起來……')(); }], [zz('platy', 1.3, '咕嚕……咕嚕……')],
      [() => { shiver(d, .6, .05); return Wh('dog', '……拖鞋……汪……')(); }], [zz('nyanko', 1.5, '呼……'), .5, Wh('nyanko', '……饅頭……')],
    ]});

    /* 關燈：爬起來，把緞帶綁上星星 */
    lamp(0); await wait(.5); wake(); hid = 0; sp = [-.5, .5, 3.75]; c.jit = c.sway = 1; hop(s, HOME.sloth[0], .6, {n: 2, yaw: .06}); hop(n, HOME.dino[0], .5, {n: 1, yaw: .62}); hop(p, HOME.platy[0], .5, {n: 1, yaw: -.62}); d.p[1] = Y; hop(d, HOME.dog[0], .5, {n: 1, yaw: -.82}); thin(0); pose(g, {rol: 0, yaw: 2.6, p: GP}, .25).then(() => snd.coin(.4)); await wait(.8); if (F.nap){ F.nap = 0; await say('sloth', '……啊，我剛剛\n真的睡著了。', {dk: 1, under: 1}); await say('dino', '吼，我也是。', {dk: 1}); await wait(.2); }
    await say('platy', '走了嗎？', {dk: 1}); await say('sloth', '好險。差一點就被發現了。', {dk: 1, under: 1}); await say('piggy', '不是我要講啦，\n剛剛那個叫差一點喔。', {dk: 1}); await say('snoopy', '演得真好。\n沒有人鼓掌嗎。', {dk: 1}); await wait(.7); nib(); await say('platy', '蛋黃哥，可以起來了喔。', {dk: 1}); await say('egg', '我沒有在裝。', {dk: 1, still: 1}); await say('moodeng', '快點！！緞帶綁上去！！');
    F.rib.vis = true; let rb = 0; const rOff = every(() => { const q = starAt(), a = M4.pt(bx, [0, 1.5, 2.1]); F.ribbon([[a[0], a[1], a[2]], [mix(a[0], q[0], .4), Math.max(.12, mix(a[1], q[1], .4) - .7 * (1 - rb)), mix(a[2], q[2], .4) + .2], q], null, .05); });
    await hop(d, [.75, Y, 1.75], .5, {n: 2, yaw: -2.4}); snd.paper(); nib({hold: 1}); await hop(d, [.55, Y, 3.3], .5, {n: 2, yaw: -.75}); snd.paper(.2); snd.spark(5); F.burst([-.5, .6, 3.75], 14, [1, .86, .45], .7);
    // 星星往上飄，皮蛋咬著緞帶一起上去
    const sway = {a: 0}; tw(2.6, t => { sp = [mix(-.5, .35, t), mix(.5, 5.2, t), mix(3.75, 2.9, t)]; rb = t; }, E.io); await wait(.62); d.jit = .5; const hang = every(() => { d.p = [sp[0] + .24 + Math.sin(F.t * 2.3) * sway.a * .9, sp[1] - 1.72, sp[2] + .12]; d.pit = -.78; d.yaw = -1.0 + Math.sin(F.t * .8) * .12; d.rol = Math.sin(F.t * 2.3) * sway.a; }); tw(1.5, t => { sway.a = t * .2; }); await wait(.5); await say('dog', '汪？'); await say('dog', '汪、汪汪？'); 
    await ask('又有聲音了！開燈看看', {fit: wide, bits: [
      [Wd('sloth', '皮蛋，你先下來。', {under: 1}), Wd('dog', '嗚汪……\n（翻譯：放不開。）'), Wd('platy', '不要放喔，\n放了會掉下來。')],
      // 剪刀石頭布：布娃娃的手只有一種
      [Wd('dino', '我有一個計畫。\n剪刀石頭布，輸的上去接牠。'), .2, Wd('sloth', '剪刀、石頭、布。', {under: 1, gap: 0}), () => { snd.hop(.6); jump(s, .26, .26); jump(n, .26, .26); return jump(p, .26, .26); }, .7, Wd('platy', '……又平手。'), .2, Wd('sloth', '我們都只有石頭。', {under: 1})],
      [Wd('platy', '我們不是有梯子嗎？'), Wd('piggy', '有啊，我拿去退錢了。'), () => snd.coin(.7), .8, Wd('sloth', '……喔。', {under: 1})],
      [Wd('egg', '掛著……\n也算躺著吧。', {still: 1})],
      [Wd('snoopy', '欸，那個位子\n本來是我的。'), Wd('piggy', '那換你上去啊。'), .5, () => { snd.paper(.1); return pose(y, {yaw: .5}, .25); }, Wd('snoopy', '……好啦其實，\n作家有點怕高。')],
    ]});

    /* 第二次開燈：皮蛋掛在半空中，貓咪老師咬著餅乾 */
    lamp(1); lidT = 0; c.jit = c.sway = 0; c.yaw = -.1; tilt = 0; snd.paper(.1); pose(y, {pit: -PI / 2, yaw: 0}, .2, E.in); drop(s, {rol: 1.42, p: [.5, .78, 2.3], yaw: 0}); drop(n, {rol: -.4, p: [-2.25, .16, 1.4], yaw: .3}, .05); drop(p, {pit: .04, yaw: -.3}, .08); g.yaw = .3; drop(g, {rol: 1.5, p: [GP[0], .25, GP[2]]}, .1).then(() => snd.coin(.7));
    await wait(2.2); await say('sloth', '……牠在夢遊。', {still: 1}); await say('dino', '對，夢遊。', {still: 1}); await wait(.3); await say('dog', '汪……呼……', {still: 1, sm: 1}); await wait(.4);
    // 鏡頭慢慢低下去：餅乾旁邊那一隻
    snd.crunch(.8); await camTo([.40, .92, ZF + 4.15], [.30, mix(1.28, .86, ak), ZF - .1], 1.8, t => foc(mix(11.5, 4.25, t), mix(3.4, 1.0, t))); await wait(.7); await say('nyanko', '看什麼。\n本大爺是擺飾。', {still: 1}); await wait(.25); await say('piggy', '擺飾不會吃餅乾啦。', {still: 1}); await wait(.6); await say('nyanko', '……本大爺在試毒。', {still: 1}); snd.crunch(1); tw(.5, t => { c.sq = t >= 1 ? 1 : 1 + Math.sin(t * PI * 6) * .06; }, E.lin); mouth.k = 0; await wait(.75);
    hang(); d.jit = 1; wide(); const y0 = d.p[1]; await tw(.42, t => { d.p[1] = mix(y0, .1, t * t); d.pit = mix(-.78, 0, t); d.yaw = mix(-1.0, -.6, t); d.rol = mix(0, PI * .98, t); d.p[0] = mix(sp[0] + .24, .7, t); d.p[2] = 3.2; }, E.lin); d.p[1] = .98; snd.thud(1.2); F.shakeCam(.1, .3); F.buzz(20); jump(g, .3, .24).then(() => snd.coin(.8)); jump(c, .22, .24); await jump(d, .3, .24); await wait(.7); snd.snore(.9); snd.snore(1.2); say('platy', '呼——', {still: 1, d: 1.2, keep: .12}); say('dino', '呼——', {still: 1, d: 1.2, keep: .12}); await say('sloth', '呼——', {still: 1, d: 1.3}); 
    await ask('……當作沒看到，關燈', {amb: clock, fit: wide, bits: [
      [Wh('dino', '欸欸，星星還在上面。'), Wh('platy', '快點，說那是燈。'), .4, () => say('sloth', '……那是燈。', {still: 1}), () => say('dino', '對，燈。', {still: 1})],
      [() => say('dog', '汪……汪汪……', {still: 1, sm: 1}), .2, () => say('platy', '牠在說夢話。', {still: 1}), () => say('dog', '汪。\n（翻譯：對。）', {still: 1, sm: 1})],
      // 只剩一塊餅乾，忍不住一直看
      [() => pose(c, {yaw: -.72}, 1.5, E.lin), .5, Wh('piggy', '擺飾會自己\n轉過去喔。'), () => { snd.hop(.25); return pose(c, {yaw: -.1}, .12); }, .5, Wh('nyanko', '……風吹的。')],
      [Wh('piggy', '我跟你講，\n剛剛一定被看到了。'), .2, Wh('sloth', '可是上次，\n燈有幫我們關掉耶。'), .4, Wh('sloth', '所以是好人。')],
      [() => { snd.knock(); return say('moodeng', '我腳麻了！！！', {big: 1}); }, 1.3, Wh('snoopy', '……剛剛那是旁白。')],
      // 三拍子的打呼
      [...[0, 1, 2, 3].flatMap(i => [() => { snd.snore(.8); tw(.4, t => { n.sq = 1 + Math.sin(t * PI) * .05; }); say('dino', '呼', {still: 1, sm: 1, mute: 1, d: .42, keep: .01}); }, .5, () => { snd.snore(1.5); say('platy', '嚕', {still: 1, sm: 1, mute: 1, d: .3, keep: .01}); }, .42, () => { snd.snore(1.2); say('sloth', '嚕', {still: 1, sm: 1, mute: 1, d: .3, keep: .01}); }, .46]), .3, Wh('piggy', '打呼打得\n也太整齊了吧。')],
    ]});

    /* 關燈：門打開，月光照進來，大家的影子一隻一隻從門口溜出去（沙發背就是布偶戲的舞台） */
    hushAll(); snd.click(0); R.bulb.vis = false; bulbK = 0; S.env = Object.assign({}, ROOM.black); S.post.bloom = .4; S.post.vig = .9; tw(.2, t => { F.moon = 1 - t; sg = 1 - t; }); await wait(1.0);
    await say({x: .42, y: .62}, '好了，走囉。', {who: 'sloth', dk: 1}); await say({x: .60, y: .54}, '門！！先開門！！', {who: 'moodeng', dk: 1, gap: 0});
    rOff(); [B.body, B.lid, B.lidBow, ...C.nodes].forEach(q => { q.vis = false; }); left = 0; F.rib.vis = false; tilt = 0; Object.values(F.act).forEach(a => { a.vis = false; a.par = null; a.jit = a.sway = 1; a.live = 0; }); let mOn = false, os = 0, sk = 0, blk = 0, dl = 0, sq = [4.1, 3, -3.8]; const DY = 2.06, DZ = -3.5;
    const mv = every(() => {
      m.vis = mOn; if (!(dl > 0)) return; const v = S.env.pl, X = F.G.sprites; v[0] = [3.5, 4.3, -2.1, 3.6, [.17, .22, .38].map(v => v * dl)]; v[4] = [4.1, 2.9, -4.7, 5.4, [.62, .92, 1.75].map(v => v * dl * (1 - blk * .7))]; v[5] = [sq[0], sq[1], -3.4, 4, [1.5, .95, .38].map(v => v * os)]; X.add(4.1, 3.0, -4.06, 3.0, [.40, .58, 1], .26 * dl * (1 - blk * .6), 0, 1);
      // 盒子載著大家飛走：在門外面的天空越飛越小，最後變成一顆星星
      if (sk > 0){ const c = [sq[0], sq[1] - sk * 7.6, sq[2]]; F.BM = M4.trs(c, .5 + Math.sin(F.t * 1.6) * .12, -.05, Math.sin(F.t * 2.2) * .06 + .10, sk); B.body.M = F.BM; B.lid.M = M4.mul(F.BM, M4.trs([0, -.06, 1.95], 0, PI)); st.vis = true; st.M = M4.trs(sq, Math.sin(F.t) * .4, 0, Math.sin(F.t * 1.3) * .15, 1.9 * sk); const g = k => { const q = M4.pt(F.BM, [k * 1.95, 2.3, 1.7]); return [[q[0], q[1], q[2]], [mix(q[0], sq[0], .5) + k * sk * .5, mix(q[1], sq[1], .5) - sk * .5, mix(q[2], sq[2], .5)], sq]; }; F.ribbon(g(-1), g(1), .10 * sk); }
      if (os > .01){ X.add(...sq, .30 + sk * 5.5, [1, .80, .40], .55 * os, 0, 1); X.add(...sq, .34 + sk * 3.4, [1, .95, .72], .8 * os, 2, 1, F.t * .4); }
    });
    F.ck++; F.cam = {eye: [3.1, 3.3, 1.0], at: [4.08, 2.96, -4], fov: 38, roll: 0}; S.env = Object.assign({}, ROOM.door); S.dof = [4.4, 1.75, 1.0, .95, .95]; S.post.bloom = .6; S.post.vig = .85;
    const sil = (a, x, yaw) => { Object.assign(a, {vis: true, p: [x, DY, DZ], yaw, pit: 0, rol: 0, sq: 1, up: 0, s: 1, jit: 1}); }, leap = (a, d = .42, h = .75) => { snd.hop(.9); return tw(d, t => { a.up = Math.sin(Math.min(1, t * 1.25) * PI) * h - t * t * 2.0; a.s = 1 - t * .28; if (t >= 1){ a.vis = false; if (a === m) mOn = false; } }, E.lin); };
    snd.door(); camTo([3.35, 3.3, .5], [4.08, 2.96, -4], 24, null, E.lin); await tw(1.0, t => { R.door.M = M4.trs(R.door.at, -1.9 * t); snowIn = .5 * t; dl = t; F.wind = .06 + .4 * t; }, E.io); await wait(.2);
    // 王牌飛行員：架式十足，在半空中停了一下，然後直直掉下去
    sil(y, 2.2, .22); await hop(y, [4.05, DY, DZ], .75, {n: 3, h: .3, yaw: .05}); snd.paper(); await say('snoopy', '王牌飛行員，\n準備起飛。', {dk: 1, under: 1}); snd.whoosh(.45, .2); await tw(.34, t => { y.up = t * .62; y.rol = -t * .16; }, E.out3); await wait(.42); await tw(.3, t => { y.up = .62 - t * 3.4; if (t >= 1) y.vis = false; }, E.in); snd.thud(.9); snd.paper(.05); F.shakeCam(.03, .2); await wait(.35); await say({x: .60, y: .66}, '……沒事。', {who: 'snoopy', dk: 1, sm: 1});
    sil(d, 2.1, 1.35); d.pit = -.12; hop(d, [4.05, DY, DZ], .55, {n: 3, h: .38}).then(() => leap(d)); await wait(.42); sil(m, 2.0, .15); mOn = true; await hop(m, [4.0, DY, DZ], .7, {n: 2, h: .45}); await wait(.18); await leap(m, .46, 1.0);
    // 蛋黃哥不想動：鴨比用滾的
    const egg = (x, r, k = 0) => { const R = .43 + .07 * Math.cos(r) ** 2, h = e.d.h / 2; e.p = [x + Math.sin(r) * h, DY + R + k - Math.cos(r) * h, DZ]; e.rol = r; }; sil(e, 3.2, .1); e.jit = .3; e.vis = false; await wait(.1); e.vis = true; sil(p, .3, 1.3); hop(p, [1.66, DY, DZ + .1], .6, {n: 2, h: .16}); await tw(.6, t => egg(mix(2.1, 3.78, t), 0), E.out); snd.squish(); await say('egg', '……不想動。', {dk: 1, still: 1}); await say({x: .24, y: .62}, '那用滾的喔。', {who: 'platy', dk: 1}); snd.squish(); tw(.3, t => { p.p[0] = 1.66 + Math.sin(t * PI) * .5; }, E.lin); await wait(.12);
    e.live = 1; await tw(.95, t => egg(mix(3.78, 4.62, t), -(4.62 - 3.78) * t / .46), E.in); await tw(.34, t => egg(4.62 + t * .25, -1.83 - t * 1.6, -t * t * 2.4), E.lin); e.vis = false; e.live = 0; snd.thud(.6); hop(p, [.3, DY, DZ + .1], .5, {n: 1, h: .16}).then(() => { p.vis = false; }); await wait(.3);
    // 龍龍卡住
    sil(n, 1.9, .5); await hop(n, [4.1, DY - .06, DZ - .12], .85, {n: 2, h: .22, yaw: 0}); snd.squish(); F.buzz(15); tw(.16, t => { n.sq = 1 + .10 * t; n.s = 1 + .06 * t; blk = t; }); await wait(.3); await say('dino', '吼……我卡住了。', {dk: 1, under: 1}); shiver(n, .5, .05); snd.squish();
    sil(p, 1.7, 1.2); hop(p, [2.62, DY, DZ + .55], .4, {n: 1, h: .25}); await wait(.45); await say({x: .30, y: .70}, '我推你喔。', {who: 'platy', dk: 1}); const push = k => { snd.squish(); return tw(.3, t => { const q = Math.sin(t * PI); p.p[0] = 2.62 + q * .5; n.rol = q * .06 * k; n.sq = 1.10 + q * .07; }, E.lin); }; await push(1); await wait(.1); await push(-1); await wait(.14);
    snd.pop(1); F.buzz(25); F.shakeCam(.09, .25); tw(.12, t => { blk = 1 - t; }); hop(p, [4.05, DY, DZ], .42, {n: 1, h: .5}).then(() => leap(p, .4, .4)); await tw(.5, t => { n.s = 1.06 - t * .74; n.rol = t * 3.6; n.p = [4.1 + t * .3, DY + .3 + Math.sin(t * PI) * .7 - t * .5, DZ - .3]; n.sq = 1; if (t >= 1) n.vis = false; }, E.lin); snd.thud(.5); await wait(.35);
    // 最後一塊餅乾
    sil(c, 2.2, 1.35); mouth.k = 1; sil(g, 1.9, 1.3); hop(g, [3.05, DY, DZ], 1.0, {n: 4, h: .14, v: .4}); wait(.5).then(() => snd.coin(.4)); await hop(c, [3.95, DY, DZ], 1.0, {n: 5, h: .16, v: .4}); await say('piggy', '欸，那塊餅乾放回去啦。', {dk: 1}); await pose(c, {yaw: -1.15}, .16); await say('nyanko', '這是伴手禮。', {dk: 1}); await pose(c, {yaw: 1.35}, .16); await leap(c, .36, .4); await wait(.35); hop(g, [4.0, DY, DZ], .5, {n: 2, h: .16, v: .4}).then(() => leap(g, .36, .4)).then(() => snd.coin(.7)); await wait(.75);
    sil(s, 2.15, 1.0); await hop(s, [4.1, DY, DZ], 1.5, {n: 3, h: .13, v: .5}); await pose(s, {yaw: -.12}, .35); await say('sloth', '紙條放好了嗎？', {dk: 1, under: 1}); sil(d, 4.78, -.62); d.pit = -.2; d.p[1] = .9; await tw(.16, t => { d.p[1] = mix(.9, DY - .18, t); }, E.out); await say('dog', '汪！', {dk: 1, sm: 1}); tw(.2, t => { d.p[1] = mix(DY - .18, .7, t); if (t >= 1) d.vis = false; }, E.in); await pose(s, {yaw: 1.2}, .3); await leap(s, .6, .3); await wait(.25);
    // 門外面：星星亮起來，拉著盒子和大家飛上去
    seat(); mOn = true; [B.body, B.lid, F.rib].forEach(q => { q.vis = true; }); snd.whoosh(1.7, .22); snd.jingle(6); { const P = X3.Geo.curve([[4.9, 1.7, -3.72], [4.35, 2.65, -3.74], [3.75, 3.15, -3.78], [3.95, 3.52, -3.84], [4.45, 3.62, -3.9]], 12); let lb = 0; await tw(3.0, t => { const x = t * (P.length - 1), i = Math.min(P.length - 2, Math.floor(x)); sq = V.mix(P[i], P[i + 1], x - i); sk = mix(.185, .012, 1 - (1 - t) ** 1.25); os = Math.min(1, t * 5); if (F.t > lb){ lb = F.t + .05; F.burst(sq, 1, [1, .86, .45], .12, .30); } }, t => 1 - (1 - t) ** 1.5); }
    LEAD.forEach(k => { A(k).vis = false; }); mOn = false; [B.body, B.lid, F.rib].forEach(q => { q.vis = false; }); sk = 0; snd.ding(2093, .16); snd.wind(3, .14); await tw(.9, t => { os = 1 - t * .45; });
    Object.values(F.act).forEach(a => { a.vis = false; }); mOn = false; dl = os = sk = 0; snowIn = .16; sg = 0; R.note.vis = true; S.env = Object.assign({}, ROOM.black); S.dof = [11.5, 3.4, 9, .45, .45]; F.ck++; F.cam = {eye: [0, 3.2, 12.2], at: [.25, AY + .08, -.6], fov: 40, roll: 0}; C.plate.vis = C.crumbs.vis = true;
    // 還沒開燈：飛走的又繞回來，在窗戶外面看。鏡頭慢慢走到窗邊；只看得到剪影：壓扁了夾在窗外的夜景和窗框中間，腳被窗台擋住（SILL 再低就會露在牆上）
    const pane = M4.trs([0, 0, R.wz + .035], 0, 0, 0, 1, 1, .012), SILL = 2.9, cam5 = () => { F.ck++; F.cam = {eye: [0, 3.2, 12.2], at: [.25, mix(2.72, 1.6, asp()) + .08, -.6], fov: 40, roll: 0}; S.dof = [11.5, 3.4, 9, .45, .45]; }; let gw = 0, gx = -1.3, gy = 5.9, at5 = 0;
    const star5 = (x, y, d) => { const g0 = gw, x0 = gx, y0 = gy; if (!at5){ at5 = 1; camTo([0, 4.0, 4.6], [0, mix(4.25, 3.65, asp()), R.wz], 4, t => { S.dof = [mix(11.5, 8.8, t), 3.4, 9, .45, .45]; }); } return tw(d, t => { gw = mix(g0, 1, t); gx = mix(x0, x, t); gy = mix(y0, y, t); }); };
    const pop = (a, x, o = {}) => { const y1 = SILL + (o.y || 0); Object.assign(a, {par: a === m ? () => M4.mul(M4.trs([0, y1 - m.p[1], 0]), pane) : () => pane, p: [x, y1, 0], yaw: o.yaw || 0, pit: 0, rol: o.rol || 0, sq: .05, up: 0, s: o.s || 1, jit: .8, sway: 1, vis: true}); if (a === m) mOn = true; snd.hop(.4); return tw(.28, t => { a.sq = Math.max(.05, t); }, E.back); }, duck = (...L) => { snd.hop(.3); return Promise.all(L.map(a => tw(.16, t => { a.sq = 1 - .95 * t; if (t >= 1){ a.vis = false; if (a === m) mOn = false; } }, E.in))); };
    const Win = (a, t, o) => () => say(() => [a.p[0], SILL, R.wz + .6], t, Object.assign({who: a.id, dk: 1, wh: 1, under: 1}, o));
    await ask('……好安靜。開燈看看', {gap: 4, end: () => { mOn = false; cam5(); }, fit: () => { if (!at5) cam5(); }, amb: () => every(() => { if (gw < .01) return; const x = gx + Math.sin(F.t * .9) * .1, y = gy + Math.sin(F.t * 1.4) * .08, X = F.G.sprites; X.add(x, y, R.wz + .5, 1.7, [1, .80, .40], .5 * gw, 0, 1); X.add(x, y, R.wz + .5, 1.0 * (1 + .1 * Math.sin(F.t * 5)), [1, .95, .72], .8 * gw, 2, 1, F.t * .4); S.env.pl[1] = [x, y, R.wz + .9, 3.0, [.42 * gw, .28 * gw, .11 * gw]]; }), bits: [
      [() => star5(-.7, 5.55, 2.4), () => pop(s, -.72), .15, () => pop(p, .74, {y: .3}), .4, Win(p, '怎麼還沒有人開燈？'), .2, Win(s, '可能還在找開關。'), .6, () => duck(s, p), .2],
      [() => star5(-1.0, 5.7, .8), () => pop(m, .5, {y: .3}), .1, Win(m, '喂！！開燈啦！！', {wh: 0, big: 1}), () => pop(s, -.9, {s: .9}), Win(s, '噓，我們現在不在家。'), .15, () => duck(s, m), .2],
      [() => star5(-.8, 5.6, .8), () => pop(n, .55, {s: .95}), .2, Win(n, '裡面好暗喔。'), () => pop(d, -.95, {yaw: .3, y: .4}), Win(d, '汪？'), .4, () => duck(n, d), .2],
      [() => star5(.1, 5.7, .8), () => pop(y, .75, {y: .25}), .3, Win(y, '這一章，\n怎麼都是黑的。'), .3, () => duck(y), .2],
    ]});

    /* 第三次開燈：空的，餅乾也空了 */
    lamp(1); F.moon = 1; snowIn = 1; tw(1, () => 0); const wd = every(() => { if (F.t > (wd.n || 0)){ wd.n = F.t + 2.4; snd.wind(3, .09); } }); await wait(1.9); cap('……咦？'); await wait(1.5); cap('');
    const e0 = F.cam.eye.slice(), a0 = F.cam.at.slice(); await tw(2.4, t => { F.cam.eye = V.mix(e0, [0, 4.6, 6.4], t); F.cam.at = V.mix(a0, [0, .1, 1.5], t); S.dof = [mix(11.5, 6.6, t), 2.2, 9, .6, .6]; }, E.io); 
    // 風把紙條掀了一下；聲音從門外面來
    const flap = () => { const at = R.note.at; snd.paper(.25); snd.wind(1.2, .1); return tw(1.1, t => { const k = Math.sin(t * PI) * (.7 + .3 * Math.sin(t * 21)); R.note.M = M4.trs([at[0] + k * .10, at[1] + k * .16, at[2]], .16 + k * .10, -PI / 2 + k * .30, k * .12); }, E.lin); }, Out = (k, y, t) => () => say({x: .70, y}, t, {who: k, wh: 1});
    await ask('看看地上那張紙', {end: () => { R.note.M = M4.trs(R.note.at, .16, -PI / 2); }, bits: [
      [flap, Out('sloth', .17, '有看到嗎？'), Out('platy', .17, '在地上，在地上。'), Out('sloth', .17, '噓，不可以提示。')],
      [Out('dino', .17, '早知道就貼牆上。'), Out('piggy', .17, '膠帶很貴欸。')],
      [flap, Out('nyanko', .17, '盤子上，\n還有沒有剩。'), Out('piggy', .17, '你自己吃光的啦。')],
    ]});
    snd.paper(.3); await F.note(); snd.whoosh(1.1, .24); await tw(.9, t => { S.post.flash = [.82, .9, 1, t]; F.cam.eye = V.mix([0, 4.6, 6.4], [2.6, 3.2, 1.0], t); F.cam.at = V.mix([0, .1, 1.5], [4.1, 2.4, -4], t); }, E.in);
    off(); mv(); wd(); C.nodes.forEach(q => { q.vis = false; }); mouth.k = 0; S.post.flash = [.82, .9, 1, 1];
  }

  /* ---------- 小鎮和水晶球共用：樹燈、窗戶、天空、雪 ---------- */
  const NIGHT = {key: [-.42, .72, .5], keyC: [.34, .42, .74], a0: [.115, .15, .30], a1: [.075, .075, .14], shR: 24, em: 2.6, fogC: lin(hex('#222b58')), fogP: [34, .0105, .004, .88]};
  const SKY = {c0: lin(hex('#0c112c')), c1: lin(hex('#222b58')), c2: lin(hex('#2b3362')), aur: 1.05};
  // GM：整顆水晶球（小鎮、娃娃、盒子）一起轉的矩陣
  const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
  // 雲：正面最多偏鏡頭 .6（三十幾度），慢慢轉過去
  function cloudTurn(dt){ const e = F.cam.eye; F.T.nodes.forEach(n => { if (!n.at) return; const a = Math.atan2(e[0] - n.at[0] * K, e[2] - n.at[2] * K), g = a + clamp(wrap(n.r0 - a), -.6, .6); n.ry = n.ry === undefined ? g : n.ry + wrap(g - n.ry) * Math.min(1, dt * 2.5); }); }
  function townTick(o = {}){
    const X = F.G.sprites, M = F.GM, t = F.t, lit = F.treeLit, W = (p, y = 0) => { const q = M4.pt(M, [p[0], p[1] + y, p[2]]); return [q[0], q[1], q[2]]; }; F.T.nodes.forEach(n => { n.M = n.at ? M4.mul(M, M4.trs(n.at, n.ry === undefined ? n.r0 : n.ry, 0, 0, n.sc)) : M; }); const s = o.s || 1;
    F.T.bulbs.forEach((b, i) => { const h = i / 96, on = clamp((lit * 1.15 - h) * 14), k = on * (.55 + .45 * Math.sin(t * 2.3 + i * 1.9) ** 2), q = W(b); if (on > .02) X.add(...q, .40 * K * s, LC[b[3]], .5 * k, 0, 1); X.add(...q, .10 * K, on > .3 ? [1, .95, .86] : [.5, .54, .66], on > .3 ? 1 : .5, 0, 1); });
    F.T.glow.forEach(g => X.add(...W(g), 1.35 * K * s, [1, .72, .36], .22, 0, 1)); F.T.win.forEach(g => X.add(...W(g), .85 * K * s, [1, .8, .46], .30, 0, 1));
  }
  const near = (p, n) => F.T.glow.map(g => { const q = M4.pt(F.GM, g); return [q[0], q[1], q[2], g[3] * K, g[4], Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2])]; }).sort((a, b) => a[5] - b[5]).slice(0, n).map(g => g.slice(0, 5));
  // 天上的光點：燈串（從裡面看是一串一串的星星）和零散的小星星
  function skyTick(o){ const X = F.G.sprites, t = F.t; F.GA.forEach((g, i) => { const tw1 = .6 + .4 * Math.sin(t * (1 + g.r) + g.r * 40); X.add(g.p[0] * K, g.p[1] * K, g.p[2] * K, (o.star ? .85 : 1.0) * K, g.c, (o.star ? .95 : g.w > 7 ? .3 : .85) * tw1 * o.a, o.star ? 0 : 1, 1); X.add(g.p[0] * K, g.p[1] * K, g.p[2] * K, (o.star ? 2.6 : 3.4) * K, g.c, (o.star ? .22 : g.w > 7 ? .1 : .32) * tw1 * o.a, 0, 1); }); if (o.dust > .01) for (let i = 0; i < 230; i++){ const a = hs(i) * PI * 2, e = .06 + hs(i + 50) * 1.3, R = 420, k = .35 + .65 * Math.sin(t * (.6 + hs(i + 9) * 1.4) + i) ** 2; X.add(Math.sin(a) * Math.cos(e) * R, Math.sin(e) * R, Math.cos(a) * Math.cos(e) * R, .8 + hs(i + 20) * 1.5, [.85, .9, 1], k * o.dust * .8, 0, 1); } }
  // 鏡頭附近的雪：跟著鏡頭走，超出去就從另一邊進來
  function snowTick(vx = 0, n = 300, a = .9){ const X = F.G.sprites, e = F.S.cam.eye, t = F.t, L = 34; for (let i = 0; i < n; i++){ const f = 1 + hs(i + 11) * .9, w = (v, k) => ((v % L) + L) % L - L / 2 + k, x = w(hs(i) * L + Math.sin(t * .5 + i) * 1.4 + t * vx - e[0], e[0]), y = w(hs(i + 77) * L - t * f * 1.7 - e[1], e[1]), z = w(hs(i + 154) * L - e[2], e[2]), d = Math.hypot(x - e[0], y - e[1], z - e[2]); if (d < 1.2) continue; X.add(x, y, z, .05 + hs(i + 5) * .085, [.93, .96, 1], a * clamp((L / 2 - d) / 6) * clamp((d - 1.2) / 2), i % 9 ? 0 : 3, 0, t * .4 + i); } }

  /* ---------- 第二幕：坐著禮物盒飛 ---------- */
  const SEAT = {dino: [[.08, 2.05, -.72], -.05, -.04, 0], dog: [[-.58, 3.54, -.29], .45, -.26, 0], sloth: [[-1.03, 1.92, 1.28], .10, -.02, .05], platy: [[1.14, 2.34, .34], -.12, .03, -.05], moodeng: [[-1.74, 3.10, -.75], .12, 0, .12],
    snoopy: [[1.05, 3.32, .30], -.06, 0, -.05], egg: [[1.50, 3.02, 1.30], -.28, -.30, -.14], nyanko: [[.13, 2.30, 1.86], -.04, 0, 0], piggy: [[-.02, 1.33, .02], .12, 0, 0]};   // 史努比站在鴨比背上，最高的地方（機長）；蛋黃哥癱在鴨比頭上；貓咪老師抱著餅乾坐在盒子前緣；火腿站在薯餅頭上（位置是薯餅身上的）。鏡頭一直在盒子的左前方，站後面的會往左跑：史努比和皮蛋要一樣前面，才不會被皮蛋擋住
  const seat = () => { LEAD.forEach(k => { const a = A(k), q = SEAT[k]; a.par = k === 'piggy' ? () => A('sloth').n.M : () => F.BM; a.p = q[0].slice(); a.yaw = q[1]; a.pit = q[2]; a.rol = q[3]; a.s = 1; a.sq = 1; a.up = 0; a.vis = true; a.jit = 1; a.live = 0; a.sway = k === 'piggy' ? .6 : 1.6; }); A('nyanko').on[0].k = 1; };
  const PATH = [[-19, 5, -13], [-18.5, 15, -9], [-15, 25, 3], [-3, 27, 19], [13, 26, 21], [27, 30, 4], [18, 38, -22], [-6, 46, -27], [-26, 53, -8], [-17, 60, 15], [2, 65, 19], [4, 69.5, 11]];
  async function act2(){
    const {S, B, T, snd} = F, st = F.star; F.GM = M4.trs([0, 0, 0], 0, 0, 0, K); F.treeLit = 1; S.nodes = [...T.nodes, B.body, B.lid, B.tag, st, F.rib, ...F.cast()]; S.glass = null; B.body.vis = B.lid.vis = B.tag.vis = true; B.lidBow.vis = false; st.vis = true; F.rib.vis = true; T.nodes.forEach(n => { n.vis = true; }); F.moon = 1;
    S.env = Object.assign({}, NIGHT, {sky: Object.assign({}, SKY)}); S.dof = [16, 11, 70, .6, .15]; S.post = {ts: [.5, .3, .8, 0], bloom: .95, vig: .55, th: .5, flash: [.82, .9, 1, 1]};
    const cur = X3.Geo.curve(PATH, 14), at = u => { const x = clamp(u) * (cur.length - 1), i = Math.min(cur.length - 2, Math.floor(x)); return V.mix(cur[i], cur[i + 1], x - i); }; seat();
    let u = 0, ox = 0, oy = 0, vx = 0, tx = 0, ty = 0, yaw = 2.6, roll = 0, sp = 0; const DUR = CALM ? 52 : 45, pos = at(0); F.wind = 1; F.BM = M4.trs(pos, 0); const cam = {az: .5, el: -.1, d: 15}; let camK = 0, starP = V.add(pos, [0, 8, 0]), got = 0; const trail = [];
    // 路上的小星星：24 顆，跟樹上的位置一樣多
    const P24 = Array.from({length: 24}, (_, i) => { const v = .20 + i * .0245, c = at(v), n = at(v + .01), f = V.nrm(V.sub(n, c)), r = V.nrm(V.crs(f, [0, 1, 0])); return {v, p: V.add(V.add(c, V.mul(r, Math.sin(i * .62) * 2.7)), [0, Math.cos(i * .47) * 1.5 + 1.6, 0]), on: 1, n: {m: F.slet, M: M4.id(), cast: false}}; }); S.nodes.push(...P24.map(q => q.n));
const CAM = [[0, .5, -.1, 13, 0], [.17, .4, .08, 10.5, .2], [.27, -.3, .16, 8.8, .45], [.38, -.4, .36, 9.6, .62], [.49, 0, .52, 12.5, .7], [.58, .45, .12, 9, .4], [.68, .5, -.08, 9.2, .2], [.79, .2, .60, 13, .6], [.89, -.35, -.06, 8.8, .1], [1, 0, -.15, 9.8, 0]], ck = v => { let i = 0; while (i < CAM.length - 2 && CAM[i + 1][0] < v) i++; const a = CAM[i], b = CAM[i + 1], t = sm((v - a[0]) / (b[0] - a[0])); return [1, 2, 3, 4].map(k => mix(a[k], b[k], t)); };
    let c3 = ck(0); const EY = [-7.5, 3.6, 24];
    F.steer = true;
    const off = every(dt => {
      const t = F.t, du = dt / DUR * (u < .085 ? 2 : u < .16 ? 1.25 : .94) * F.go; u = Math.min(1, u + du); const c = at(u), n = at(Math.min(1, u + .012)), f = V.nrm(V.sub(n, V.sub(c, [1e-4, 0, 0]))), r = V.nrm(V.crs(f, [0, 1, 0]));
      // 你拖著走：盒子左右上下偏一點
      const side = V.dot(V.sub(F.S.cam.at, F.S.cam.eye), f) > 0 ? 1 : -1; tx = clamp(F.st.x, -1, 1) * 2.7 * side; ty = clamp(F.st.y, -1, 1) * 1.9; ox += (tx - ox) * Math.min(1, dt * 3.4); oy += (ty - oy) * Math.min(1, dt * 3.4);
      const y1 = Math.atan2(f[0], f[2]); let dy = y1 - yaw; while (dy > PI) dy -= 2 * PI; while (dy < -PI) dy += 2 * PI; yaw += dy * Math.min(1, dt * 1.6); roll += ((-dy * .55 + (tx - ox) * .06 * side) - roll) * Math.min(1, dt * 2.5);
      const p = V.add(V.add(c, V.mul(r, ox)), [0, oy + Math.sin(t * 1.7) * .22, 0]); F.bp = p; F.BM = M4.trs(p, yaw, -.05 - f[1] * .14 + Math.sin(t * 1.3) * .03 + F.kick.p, clamp(roll, -.42, .42) + Math.sin(t * 1.1) * .035 + F.kick.r); B.body.M = F.BM; B.lid.M = M4.mul(F.BM, M4.trs([0, -.06, 1.95], 0, PI)); B.tag.M = M4.mul(F.BM, B.tag.loc);
      // 星星在前上方，緞帶拉著
      const sw = V.add(V.add(p, V.mul(f, 3.4)), [Math.sin(t * .9) * .6, 8.4 + Math.sin(t * 1.5) * .3, 0]); starP = V.mix(starP, sw, Math.min(1, dt * 3)); st.M = M4.trs(starP, (F.camAz || 0) + Math.sin(t * .8) * .5, 0, Math.sin(t * 1.1) * .2, 1.5); F.starP = starP; F.towRibbon(starP);
      if (F.t > sp && u < .995){ sp = F.t + .035; trail.push({p: V.add(starP, [(Math.random() - .5) * .8, (Math.random() - .5) * .8, (Math.random() - .5) * .8]), v: [(Math.random() - .5) * .9, -.5 - Math.random() * .8, (Math.random() - .5) * .9], a: F.t}); if (trail.length > 170) trail.shift(); }
      const X = F.G.sprites; trail.forEach(q => { const k = (t - q.a) / 2.6; if (k > 1) return; X.add(q.p[0] + q.v[0] * k * 2.6, q.p[1] + q.v[1] * k * 2.6, q.p[2] + q.v[2] * k * 2.6, .30 * (1 - k * .6), [1, .85, .45], (1 - k) * .95, 2, 1, k * 3); });
      const sb = bk(starP, .8); X.add(...sb, 4.6, [1, .82, .42], .62, 0, 1); X.add(...sb, 3.0 * (1 + .1 * Math.sin(t * 6)), [1, .95, .72], .7, 2, 1, t * .25);
      // 撿小星星：靠近會吸過來
      P24.forEach((q, i) => { if (!q.on){ q.n.vis = false; return; } const c0 = V.add(p, [0, 2, 0]), d = V.sub(c0, q.p), l = V.len(d); if (l < 6) q.p = V.add(q.p, V.mul(d, Math.min(1, dt * (6.3 - l) * 1.35))); const nr = sm((V.len(V.sub(q.p, F.cam.eye)) - 3.6) / 4); q.n.vis = Math.abs(q.v - u) < .22 && nr > .03; q.n.M = M4.trs(q.p, (F.camAz || 0) + Math.sin(t * 2 + i) * .7, 0, .2, .82 * nr); if (q.n.vis) X.add(...q.p, 1.5 * nr, [1, .85, .45], .5 * nr, 0, 1);   /* nr：貼著鏡頭飛過的先縮小變淡，不要一瞬間把畫面塞滿 */ if (l < 2.5){ q.on = 0; snd.chime(got++); F.buzz(6); F.burst(q.p, 9, [1, .88, .5], 1.4); } });
      F.got = got;
      // 鏡頭：在盒子前面回頭看，慢慢繞
      const g = ck(u); c3 = c3.map((v, i) => v + (g[i] - v) * Math.min(1, dt * 1.7)); // 站在小鎮外側往裡拍：背後才有整個小鎮
      const az = yaw + c3[0] + wrap(Math.atan2(c[0], c[2]) - yaw - c3[0]) * c3[3], ce = Math.cos(c3[1]), pc = V.mix(V.add(c, [0, Math.sin(t * 1.7) * .22, 0]), p, .42), te = V.add(pc, [Math.sin(az) * ce * c3[2], Math.sin(c3[1]) * c3[2] + 2.7, Math.cos(az) * ce * c3[2]]); camK = sm((u - .10) / .10); F.cam.eye = V.mix(EY, te, camK); F.cam.at = V.add(pc, [0, mix(1.2, 3.1, camK), 0]); F.cam.fov = mix(58, 52, camK); F.camAz = Math.atan2(F.cam.eye[0] - p[0], F.cam.eye[2] - p[2]);
      S.env.shC = V.add(p, [0, -3, 0]); S.env.pl = [[starP[0], starP[1] - 1, starP[2], 15, [2.3, 1.6, .7]], [F.S.cam.eye[0], F.S.cam.eye[1] + 1.5, F.S.cam.eye[2], 24, [.80, .80, .96]], ...near(p, 4)]; S.dof[0] = V.len(V.sub(p, F.S.cam.eye));
      S.env.fogP = [34, mix(.0085, .0042, sm((u - .25) / .3)), .004, .86]; S.env.sky.aur = mix(.35, 1.5, sm((u - .3) / .45));
      cloudTurn(dt); townTick(); skyTick({star: 1, a: 1, dust: 1}); snowTick(-f[0] * 2, 300, mix(.95, .5, sm((u - .55) / .3)));
    });
    snd.score.play('waltz', {L: {mel: 0, arp: .8, bass: .8, pad: .5}}); tw(1.3, t => { S.post.flash = [.82, .9, 1, 1 - t]; }); snd.whoosh(1.4, .3); snd.jingle(5);
    F.go = 1; await until(() => u > .11); say('moodeng', '飛起來了！！！', {big: 1}); snd.score.layer({mel: 1}); await until(() => u > .155);
    await say('piggy', '我剛剛講到一半。\n第一個漏洞，沒有人會開。'); await say('snoopy', '咳咳，這裡是機長。\n本班機的目的地，是你。', {d: 3.2}); hint('拖著走，撿星星', 'star'); wait(5).then(() => hint('')); await say('piggy', '是星星在拉啦。');
    await wait(.5); await say('dino', '吼……有一點擠。', {under: 1}); await say('egg', '到了再叫我。', {still: 1}); await wait(.4); say('platy', '下面的燈好小喔，\n好像撒了一地的糖。', {under: 1, d: 3.6, keep: .01}); snd.score.layer({bell: 1}); await wait(2.2); await say('nyanko', '糖？在哪裡。', {d: 1.6, under: 1, dy: 64});
    await until(() => u > .52); await say('sloth', '從上面看，\n我們家這麼小呀。', {d: 2.6, under: 1}); await until(() => u > .605); await say('dog', '汪！星星說往上！'); snd.score.layer({hi: 1, pad: .9}); await until(() => u > .675); await say('moodeng', '再快一點！！再高一點！！', {dy: -26}); await until(() => u > .745); await say('nyanko', '先講好，\n本大爺只是順路。', {under: 1}); await until(() => u > .825); await say('dog', got >= 24 ? '汪！二十四顆都撿到了！' : '汪！撿到好多顆！', {d: 2}); await until(() => u > .90); await say('sloth', '它說，你就在那邊。', {d: 2.6, under: 1});
    await until(() => u >= .999, 12);
    /* 咚 */
    F.steer = false; hint(''); snd.score.stop(); const s0 = starP.slice(); snd.whoosh(.5, .22); F.go = 0; await tw(.34, t => { F.starP = V.mix(s0, V.add(F.bp, [0, 11, -1]), t); }, E.in);
    snd.glass(1); F.buzz(40); F.shakeCam(.55, .7); F.ring = {p: V.add(F.bp, [0, 11, -1]), a: F.t}; S.post.flash = [1, .97, .86, .55]; tw(.5, t => { S.post.flash = [1, .97, .86, .55 * (1 - t)]; }); const rg = every(() => { const k = (F.t - F.ring.a) / 1.6; if (k > 1) return; [0, .18, .36].forEach(q => { const h = clamp(k - q); if (h > 0) F.G.sprites.add(...F.ring.p, 1 + h * 16, [.8, .92, 1], .55 * (1 - h), 5, 1); }); });
    tw(1.5, t => { F.kick.p = Math.sin(t * 15) * .24 * (1 - t); F.kick.r = Math.sin(t * 12 + 1) * .2 * (1 - t); }, E.lin); LEAD.forEach((k, i) => jump(A(k), k === 'piggy' ? .3 : .5 + (i % 5) * .06, .34)); wait(.4).then(() => snd.coin(.8)); await wait(1.9);
    await say('dog', '汪？'); await wait(.3); await say('dino', '……天空，是硬的。', {under: 1, dy: 30}); await say('piggy', '對啦，第二個漏洞。'); await say('platy', '涼涼的……滑滑的。', {under: 1, dy: 8}); await say('moodeng', '上面有東西！！\n亮亮的！！', {dy: -20}); await say('sloth', '……疊起來看看好了。', {under: 1}); await say('egg', '……蛤。', {still: 1, d: 1.2}); await tw(.8, t => { S.post.fade = [0, 0, 0, t]; }); off(); rg(); F.kick.p = F.kick.r = 0; S.nodes = [];
  }

  /* ---------- 第三幕：玻璃（就是你的螢幕） ---------- */
  const TOW = {dino: [[0, -5.0, 0], .10, 0], platy: [[-.1, -2.95, -.1], -.12, 0], sloth: [[.12, -1.72, .15], .06, 0], dog: [[.02, .02, .1], .58, 0], moodeng: [[-.02, 1.16, .12], -.05, -.03],   // 彈跳豬：等一下才從天上掉下來，疊在最上面
    snoopy: [[-1.36, -.92, -.55], .14, .07], egg: [[1.17, -.98, -.30], -.26, -.08], nyanko: [[-.50, -1.86, 1.35], .10, 0], piggy: [[.58, -1.86, 1.40], -.16, 0]}, UP = LEAD.filter(k => k !== 'moodeng');   // 史努比、蛋黃哥靠在薯餅兩邊；貓咪老師和火腿站在鴨比的頭上，離玻璃最近
  async function act3(){
    const {S, T, snd} = F, C = [0, X3Set.GL.y * K, 0], d = V.nrm([0, .60, .80]), R0 = X3Set.GL.R * K, c = V.add(C, V.mul(d, R0 * .90)), r = [1, 0, 0], up = V.crs(d, r); F.GS = new Float32Array([...r, 0, ...up, 0, ...d, 0, ...c, 1]); const L = p => { const q = M4.pt(F.GS, p); return [q[0], q[1], q[2]]; };
    F.GM = M4.trs([0, 0, 0], 0, 0, 0, K); F.treeLit = 1; const st = F.star; S.nodes = [...T.nodes, st, ...F.cast()]; T.nodes.forEach(n => { n.vis = !n.cloud; }); st.vis = true; st.M = M4.mul(F.GS, M4.trs([-1.9, 4.6, 1.5], .2, 0, .2, 1.15));
    LEAD.forEach(k => { const a = A(k), q = TOW[k]; a.par = () => F.GS; a.p = q[0].slice(); a.yaw = q[1] + .75; a.pit = k === 'dog' ? -.06 : -.08; a.rol = q[2]; a.s = 1.3; a.sq = 1; a.up = 0; a.vis = true; a.sway = 2; }); const mt = A('moodeng').n.tint; A('moodeng').n.tint = [.74, .72, .72, 0];
    S.env = Object.assign({}, NIGHT, {key: V.nrm(V.add(V.mul(d, .9), [-.55, .5, .2])), keyC: [.40, .44, .66], a0: [.17, .20, .34], a1: [.10, .10, .17], shC: L([0, -2, 0]), shR: 11, fogP: [22, .009, 0, .8], sky: Object.assign({}, SKY)}); S.dof = [9.6, 3, 26, .85, .85]; S.post = {ts: [.5, .5, 0, 0], bloom: .8, vig: .5, th: .6, fade: [0, 0, 0, 1], fog: 1, wipe: F.wipeTex, exp: 1.05};
    const cm = {z: 10.2, y: -1.7, x: 0}; let lean = {x: 0, y: 0, k: 0}, wob = 1, pig = 0; const dogH = () => L([lean.x, lean.y, 3]);
    const off = every(() => { const t = F.t, w = Math.sin(t * 1.25) * .035 * wob + (lean.k * clamp(lean.x / 4, -.25, .25)); A('moodeng').vis = pig > .01; A('moodeng').live = pig < 1; LEAD.forEach(k => { const a = A(k), q = TOW[k], h = q[0][1] + 5; if (k === 'moodeng') a.p[1] = q[0][1] + (1 - pig) * 5.5; a.p[0] = q[0][0] + h * w; a.rol = q[2] - w * .9; a.p[2] = q[0][2] + lean.k * h * .09; }); F.cam = {eye: L([cm.x, cm.y, cm.z]), at: L([cm.x, cm.y, 0]), fov: 40, roll: 0}; S.dof[0] = cm.z - .6; S.env.pl = [[...L([-1.9, 4.6, 2]), 9, [1.6, 1.1, .48]], [...L([.8, 1.2, 8.4]), 15, [1.75, 1.62, 1.6]], [...L([lean.x, lean.y, 3.2]), 6, [1.5 * lean.k, 1.02 * lean.k, .55 * lean.k]], ...near(c, 3)]; F.G.sprites.add(...bk(L([-1.9, 4.6, 1.5]), .6), 3, [1, .84, .45], .5, 0, 1); if (lean.k > .02) F.G.sprites.add(...dogH(), 1.5 + .25 * Math.sin(t * 6), [1, .8, .5], .42 * lean.k, 0, 1); townTick({s: .8}); snowTick(0, 90, .5); });
    // 寬的畫面鏡頭要退後一點，彈跳豬才不會被切掉（放到一半轉手機也算）
    let ct = 0; const FZ = () => Math.max(1, 1.64 * Math.min(.8, F.W / F.H)), cmTo = (z, y, d) => { const k = ++ct, z0 = cm.z, y0 = cm.y; tw(d, t => { if (k === ct){ cm.z = mix(z0, z * FZ(), t); cm.y = mix(y0, y, t); } }); };
    F.wipeClear(1); tw(1.2, t => { S.post.fade = [0, 0, 0, 1 - t]; }); snd.wind(3, .08); await wait(1.2);
    await say({x: .55, y: .34}, '汪！看得到光！', {who: 'dog'}); snd.squish(); await say({x: .42, y: .76}, '吼……好重。', {who: 'dino'}); await say({x: .40, y: .60}, '別看本大爺，\n是餅乾重。', {who: 'nyanko'}); await say({x: .6, y: .66}, '再高一點點……', {who: 'platy'}); snd.knock(); await wait(.7); await say({x: .5, y: .47}, '咦，玻璃起霧了。', {who: 'sloth'}); await say({x: .5, y: .47}, '外面如果有人的話……', {who: 'sloth'}); await say({x: .5, y: .47}, '可以幫我們擦一下嗎？', {who: 'sloth', d: 2.2});
    F.wiping = true; await ask('用手指擦擦看', {kind: 'drag', ok: () => F.clear > .34, bits: [
      [() => snd.knock(), .5, () => say({x: .55, y: .34}, '汪？有人在嗎？', {who: 'dog'})],
      [() => say({x: .5, y: .47}, '用手指頭擦，\n就可以了喔。', {who: 'sloth'})],
      [() => { snd.squish(); return say({x: .42, y: .76}, '吼……快一點，\n我的頭扁掉了。', {who: 'dino'}); }, () => say({x: .6, y: .66}, '再撐一下下。', {who: 'platy'})],
      [() => say({x: .40, y: .60}, '擦乾淨一點，\n本大爺要看清楚。', {who: 'nyanko'})],
    ]}); F.wiping = false; snd.wipe(0);
    /* 牠們一起轉過來 */
    tw(1.6, t => { S.post.fog = 1 - t; }); await wait(.35); wob = 0; UP.forEach((k, i) => wait(i * .08).then(() => { const a = A(k); if (k === 'egg'){ pose(a, {yaw: TOW[k][1]}, 1.6); return; } pose(a, {yaw: TOW[k][1]}, .16, E.out).then(() => jump(a, .16, .2)); snd.hop(.4); })); await wait(1.7); await say('dog', '……汪？', {still: 1}); await wait(.5); await say('sloth', '啊。', {still: 1, d: 1.1}); await wait(.3); snd.score.play('tender', {L: {mel: 1, bass: .5, pad: .5, arp: .35}}); wob = 1;
    cmTo(8.4, -1.35, 5.5); await say('sloth', '找到你了。', {big: 1, d: 2.4, under: 1}); jump(A('dog'), .3, .24, 3); await say('dog', '汪！是你！是你！'); await say('egg', '喔，是你喔。', {still: 1}); await say('snoopy', '報告，\n前方發現讀者。'); await wait(.3); snd.whoosh(.35, .16); await tw(.36, t => { pig = Math.max(.02, t); }, E.in); snd.thud(1); F.buzz(18); F.shakeCam(.07, .25); UP.forEach((k, i) => wait(i * .03).then(() => pose(A(k), {sq: .78}, .07).then(() => pose(A(k), {sq: 1}, .22, E.back)))); wait(.12).then(() => snd.coin(.5)); await pose(A('moodeng'), {sq: .82}, .07); pose(A('moodeng'), {sq: 1}, .2, E.back); await say('moodeng', '原來你這麼大！！！', {big: 1});
    cmTo(7.1, -1.2, 6.5); await say('sloth', '每次小窩亮起來，\n我們都在猜，是誰開的燈。', {d: 3.6, under: 1}); snd.coin(.55); await say('piggy', '每一次，\n我都有存起來喔。', {d: 2.6}); await wait(.2); await say('sloth', '原來是你呀。', {big: 1, d: 2.6, under: 1});
    /* 把手指放上來 */
    cmTo(7.4, -1.2, 2.6); let hold = 0; F.touch = true; F.held = 0; let hb = 0; const hd = every(dt => { const on = F.pt.down; if (on){ const q = F.pt, h = Math.tan(20 * PI / 180) * cm.z, asp = F.W / F.H; lean.x += ((q.x / F.W * 2 - 1) * h * Math.min(1, asp / .8 + 0) - lean.x) * .2; lean.y += (cm.y + (1 - q.y / F.H * 2) * h / asp * Math.min(1, asp / .8 + 0) - lean.y) * .2; hold += dt; if (F.t > hb){ hb = F.t + .95; snd.heart(); F.buzz(15); } } lean.k += ((on ? 1 : 0) - lean.k) * Math.min(1, dt * 3.2); }); await ask('把手指放在玻璃上', {ok: () => hold > 2.3 || F.held, bits: [
      [() => { jump(A('dog'), .3, .24, 2); return say(() => L([1.85, .95, .6]), '汪！手！手！', {who: 'dog'}); }], [() => say('platy', '會涼涼的喔。', {wh: 1, under: 1})], [() => say('nyanko', '……本大爺沒有在等喔。', {still: 1})], [() => say('sloth', '放一下下就好。', {wh: 1, under: 1})],
    ]}); lean.k = Math.max(lean.k, .6); say('platy', '……是溫的。', {d: 2.0, under: 1}); await wait(1.7); say('nyanko', '哼，還可以啦。', {d: 1.9, still: 1}); await wait(2.1); F.touch = false; hd();
    snd.spark(8, .13); snd.whoosh(1.6, .2); await tw(1.5, t => { S.post.flash = [1, .93, .74, t]; lean.k = 1; }, E.in); off(); A('moodeng').live = 0; A('moodeng').n.tint = mt; F.camFrom = {eye: F.S.cam.eye.slice(), at: F.S.cam.at.slice()}; Object.values(F.act).forEach(a => { a.sway = 1; });
  }

  /* ---------- 第四幕：水晶球 ---------- */
  const SPOT = {dino: [[-2.75, 4.35], .22, .56], sloth: [[-.98, 7.35], .06], dog: [[.74, 7.95], -.5], platy: [[2.8, 4.9], -.14, .56], moodeng: [[.36, 4.1], -.05, 1.72],
    snoopy: [[-3.13, .92], .16, 0, 3.86], egg: [[2.70, 4.45], -.26, 2.06], piggy: [[-2.25, 8.55], .34], nyanko: [[2.0, 8.75], -.30]}, DS = 1.52;   // 娃娃在水晶球裡站哪、多大。史努比在小窩的屋頂上（第四個數字：直接給高度），蛋黃哥還是癱在鴨比背上
  const GEYE = [0, 8.8, 35.5], GAT = [0, 3.4, 0], WIDE_ = [[0, 7.9, 31.5], [0, 3.7, 0]], NEAR = [[0, 4.5, 17.6], [0, 2.6, 5.0]];
  function globeOn(){   // 水晶球和你的房間
    const {S, T, O, B} = F; F.GM = M4.trs([0, 0, 0], 0, 0, 0, K); F.OM = M4.trs([0, 0, 0], 0, 0, 0, K); T.nodes.forEach(n => { n.vis = true; n.ry = undefined; }); F.pile = F.pile || {m: F.G.build(g => { const b = (x, y, z, r, ...a) => { g.push().tr(x, y, z).ry(r); X3Set.gift(g, ...a); g.pop(); }; b(.36, 0, 3.8, .1, 1.9, 1.05, 1.7, '#5b7fc4', '#fbf6ea'); b(.30, 1.05, 3.8, -.2, 1.45, .70, 1.3, '#f2c14e', '#e2574a'); const f = (x, z, r, w, d, c, q) => { g.push().tr(x, .28, z).ry(r); g.col(c).box(w, .56, d, {b: .04}); g.col(q).box(w * .14, .575, d * 1.01, {b: .01}).box(w * 1.01, .575, d * .12, {b: .01}); g.pop(); }; f(-2.75, 4.35, .22, 2.7, 2.9, '#e2574a', '#f2c14e'); f(2.8, 4.9, -.14, 2.4, 3.2, '#4c9a78', '#fbf6ea'); }), M: M4.id(), vis: false}; S.nodes = [...O.nodes, ...T.nodes, F.pile, B.body, B.lid, B.lidBow, B.tag, F.star, F.ck1, ...F.cast()]; F.gave = null; O.nodes.forEach(n => { n.bM = n.bM || n.M; n.vis = true; }); S.glass = {m: O.glass.m, M: M4.id(), a: 1, rim: [.42, .62, .95]}; F.rib.vis = false;
    S.env = {key: [-.42, .8, .6], keyC: [.64, .67, .88], a0: [.16, .19, .32], a1: [.085, .075, .12], shC: [0, 3 * K, 1.5 * K], shR: 14 * K, em: 2.5, fogC: [0, 0, 0], fogP: [0, 0, 0, 0], sky: {c0: lin(hex('#0c0e20')), c1: lin(hex('#151833')), c2: lin(hex('#110f1e')), aur: 0}}; S.dof = [37 * K, 15 * K, 60 * K, .62, .0]; S.post = {ts: [.5, .5, 0, 0], bloom: .55, vig: .6, th: .72}; T.nodes.forEach(n => { n.tint = n.cloud ? [.5, .55, .72, 0] : null; });
    const g = F.gl = {yaw: 0, vy: 0, tilt: 0, box: null, pile: 0, face: 0, focus: 1, snow: F.snow || snowNew(), burst: 0}; F.snow = g.snow; const rot = () => { F.GM = M4.trs([0, 0, 0], g.yaw, g.tilt * .6, g.tilt * .35, K); };
    return every(dt => {
      g.yaw += g.vy * dt; g.vy *= Math.exp(-dt * 1.5); if (!F.pt.down && Math.abs(g.vy) < .05 && g.home){ let y = g.yaw % (2 * PI); if (y > PI) y -= 2 * PI; if (y < -PI) y += 2 * PI; g.yaw = y * Math.exp(-dt * .9); } g.tilt *= Math.exp(-dt * 5); rot();
      const base = M4.trs([0, 0, 0], g.yaw, g.tilt * .6, g.tilt * .35, K); O.nodes.forEach((n, i) => { n.M = M4.mul(n.bk || n.cast === false && i < 3 && i > 0 ? F.OM : base, n.bM); }); S.glass.M = M4.mul(base, M4.trs([0, X3Set.GL.y, 0]));
      snowSim(g.snow, dt); const X = F.G.sprites, q = g.snow; for (let i = 0; i < q.n; i++){ const p = M4.pt(F.GM, [q.p[i * 3], q.p[i * 3 + 1], q.p[i * 3 + 2]]); X.add(p[0], p[1], p[2], q.s[i] * K, i % 7 === 0 ? [1, .88, .55] : [.95, .97, 1], q.a[i], i % 11 === 0 ? 3 : 0, i % 7 === 0 ? 1 : 0, F.t + i); }
      F.ck1.vis = !!F.gave; if (F.gave) F.ck1.M = M4.mul(F.GM, F.gave);   // 貓咪老師給你的那塊餅乾，放在最前面
      F.pile.vis = g.pile > .01; if (F.pile.vis) F.pile.M = M4.mul(F.GM, pileM(g.pile));
      const tp = M4.pt(F.GM, F.T.top); if (F.starOn){ F.star.vis = true; F.star.M = M4.mul(F.GM, M4.trs(F.T.top, Math.sin(F.t * .7) * .55, 0, Math.sin(F.t * 1.1) * .06, .95)); const tb = bk([tp[0], tp[1], tp[2]], .5 * K); X.add(...tb, 3.1 * K, [1, .84, .45], .55, 0, 1); X.add(...tb, 2.2 * K * (1 + .08 * Math.sin(F.t * 4)), [1, .95, .7], .6, 2, 1, F.t * .15); }
      S.env.pl = [[tp[0], tp[1], tp[2], 9 * K, (F.starOn ? [1.5, 1.05, .45] : [0, 0, 0])], [0, 5 * K, 13 * K, 17 * K, [.42, .40, .42]], [0, 4.4 * K, 11 * K, 7.5 * K, [.85 * g.face, .74 * g.face, .62 * g.face]], ...near([-1 * K, 2 * K, 5 * K], 3)]; townTick(); skyTick({star: 0, a: g.focus, dust: 0}); X.add(18 * K, 25 * K, -34 * K, 12 * K, [1, .74, .38], .20, 0, 1);
      if (g.box) g.box(dt);
    });
  }
  // 水晶球裡的雪：搖一搖會整個捲起來，慢慢落下
  function snowNew(){ const n = 560, o = {n, p: new Float32Array(n * 3), v: new Float32Array(n * 3), s: new Float32Array(n), a: new Float32Array(n), r: new Float32Array(n), e: 0, w: 1}; for (let i = 0; i < n; i++){ snowSpawn(o, i, 1); o.s[i] = .045 + Math.random() * .055; } return o; }
  function snowSpawn(o, i, any){ const a = Math.random() * PI * 2, r = Math.sqrt(Math.random()) * 9.2, y = any ? Math.random() * 13 : 11 + Math.random() * 3; o.p.set([Math.sin(a) * r * (y > 11 ? .6 : 1), y, Math.cos(a) * r * (y > 11 ? .6 : 1)], i * 3); o.v.set([0, 0, 0], i * 3); o.a[i] = any ? .85 : 0; o.r[i] = 0; }
  function snowSim(o, dt){
    const R = X3Set.GL.R - .25, cy = X3Set.GL.y, t = F.t, E1 = o.e; o.e *= Math.exp(-dt * .42); const TH = F.T.TH;
    for (let i = 0; i < o.n; i++){
      const k = i * 3; let x = o.p[k], y = o.p[k + 1], z = o.p[k + 2], a = o.v[k], b = o.v[k + 1], c = o.v[k + 2]; const q = hs(i) * 6.28;
      if (o.r[i] > 0){ o.r[i] -= dt; o.a[i] = Math.min(o.a[i], o.r[i] / 2.5); if (E1 > 2.2 && Math.random() < dt * E1 * .7){ o.r[i] = 0; b = 4 + Math.random() * E1 * 1.6; a = (Math.random() - .5) * E1; c = (Math.random() - .5) * E1; } else { if (o.r[i] <= 0) snowSpawn(o, i, 0); continue; } }
      o.a[i] = Math.min(.92, o.a[i] + dt * 1.2); const sw = E1 * .55 * o.w; a += (-z * sw * .22 + Math.sin(y * 1.3 + t * 2 + q) * E1 * 1.5 + Math.sin(t * .7 + q) * .25) * dt; c += (x * sw * .22 + Math.cos(x * 1.1 + t * 1.7 + q) * E1 * 1.5 + Math.cos(t * .6 + q) * .25) * dt; b += (-1.25 + Math.sin(x * .8 + z * .7 + t * 1.6 + q) * E1 * 1.7 + E1 * .22) * dt; const dr = Math.exp(-dt * 1.25); a *= dr; b *= dr; c *= dr;
      x += a * dt; y += b * dt; z += c * dt; const dx = x, dy = y - cy, dz = z, l = Math.hypot(dx, dy, dz); if (l > R){ const n = [dx / l, dy / l, dz / l], vn = a * n[0] + b * n[1] + c * n[2]; if (vn > 0){ a -= n[0] * vn * 1.4; b -= n[1] * vn * 1.4; c -= n[2] * vn * 1.4; } x = n[0] * R; y = cy + n[1] * R; z = n[2] * R; }
      const g = Math.hypot(x, z) < 9.9 ? TH(x, z) + .06 : 0; if (y < g){ y = g; if (E1 < 1.6){ o.r[i] = 1.5 + Math.random() * 3; a = b = c = 0; } else { b = Math.abs(b) * .5 + Math.random(); } }
      o.p[k] = x; o.p[k + 1] = y; o.p[k + 2] = z; o.v[k] = a; o.v[k + 1] = b; o.v[k + 2] = c;
    }
  }
  const at = (x, z) => [x, F.T.TH(x, z) - .03, z], LAST = {nyanko: [.46, 9.15], piggy: [-.82, 8.95]}, GAVE = () => { const q = at(-.04, 9.95); q[1] += .20; return q; };   // 片尾：貓咪老師和火腿走到最前面；那塊餅乾就放在那裡
  const spotP = k => { const q = SPOT[k], [x, z] = q[0]; return [x, q[3] !== undefined ? q[3] : F.T.TH(x, z) - .03 + (q[2] || 0), z]; };
  const pileM = s => M4.trs([0, F.T.TH(.3, 4) - .02, 0], 0, 0, 0, 1, s, 1);
  const stand = (k, on) => { const a = A(k); a.par = () => F.GM; a.p = spotP(k); a.yaw = SPOT[k][1]; a.pit = PIT[k] || 0; a.rol = 0; a.sq = 1; a.up = 0; a.s = DS; a.hat = 1; a.vis = on; a.sway = k === 'egg' ? .5 : 1; a.jit = k === 'egg' ? .4 : .8; a.live = 0; };
  async function act4(){
    const {S, B, snd} = F; F.starOn = false; F.wind = .22; const off = globeOn(), g = F.gl; F.globeOff = off; F.treeLit = 0; LEAD.forEach(k => stand(k, false)); F.star.vis = true; [B.body, B.lid, B.tag].forEach(n => { n.vis = true; }); B.lidBow.vis = false;
    // 禮物盒還在玻璃頂上飄著（很小），星星貼在旁邊
    const bs = {p: [0, 14.2, 2.2], s: .30, ry: .3, rx: 0, rz: 0, lid: 0}; const boxM = () => M4.mul(F.GM, M4.trs(bs.p, bs.ry, bs.rx, bs.rz, bs.s)); const stP = {p: [.6, 16.1, 2.6], s: .7};
    g.box = () => { const M = boxM(); B.body.M = M; F.BM = M; B.tag.M = M4.mul(M, B.tag.loc); if (bs.lid > .5){ B.lid.M = M4.mul(M, M4.trs([0, 2.3 + (bs.ly || 0), -1.95 + (bs.lz || 0)], 0, -(bs.la || 0), bs.lr || 0)); B.lidBow.M = B.lid.M; B.lidBow.vis = B.lid.vis; } else B.lid.M = M4.mul(M, M4.trs([0, -.06, 1.95], 0, PI)); if (!F.starOn){ F.star.M = M4.mul(F.GM, M4.trs(stP.p, F.t * .5, 0, .2, stP.s)); const q0 = M4.pt(F.GM, stP.p), q = bk([q0[0], q0[1], q0[2]], .5 * K * stP.s); F.G.sprites.add(...q, 2.4 * K * stP.s, [1, .84, .45], .6, 0, 1); } };
    seat(); LEAD.forEach(k => { A(k).hat = 0; });
    /* 拉遠 */
    const e0 = F.camFrom ? F.camFrom.eye : [0, 70, 70], a0 = F.camFrom ? F.camFrom.at : [0, 60, 0], e1 = V.mul(GEYE, K), a1 = V.mul(GAT, K); F.cam = {eye: e0.slice(), at: a0.slice(), fov: 40, roll: 0}; S.post.flash = [1, .93, .74, 1]; S.dof[4] = 0; O_dim(1);
    tw(1.8, t => { S.post.flash = [1, .93, .74, 1 - t]; }); snd.score.layer({hi: .5, pad: .8, arp: .6}); await tw(CALM ? 7 : 6.4, t => { const k = E.io3(t), z = Math.exp(mix(Math.log(V.len(V.sub(e0, a0))), Math.log(V.len(V.sub(e1, a1))), k)), dr = V.nrm(V.mix(V.nrm(V.sub(e0, a0)), V.nrm(V.sub(e1, a1)), k)), at = V.mix(a0, a1, k); F.cam.at = at; F.cam.eye = V.add(at, V.mul(dr, z)); F.cam.fov = mix(40, 38, k); O_dim(1 - sm(k * 1.5)); }, E.lin);
    const vo = () => { const q = M4.pt(F.BM, [0, 3.2, 0]); return [q[0], q[1], q[2]]; };   // 聲音從盒子那邊來
    await wait(.8); await say(vo, '原來星星，是你掛的燈。', {who: 'platy', d: 2.6}); await say(vo, '月亮是檯燈！！', {who: 'moodeng'}); await say(vo, '吼，極光是窗簾！', {who: 'dino'}); await say(vo, '……這個我早就知道了。', {who: 'piggy'}); await wait(.5); await say(vo, '原來一直都是你，\n捧著我們的小窩。', {who: 'sloth', d: 3.8, big: 1}); await wait(.9);
    await say(vo, '那你搖一下看看！！！', {who: 'moodeng'}); await say(vo, '欸，不要亂教啦——', {who: 'sloth', d: 1.6});
    F.spin = true; F.shook = 0; F.showShake(1); await ask('左右快速滑，搖一搖', {kind: 'drag', ok: () => F.shook > 0, first: 7, bits: [
      [() => say(vo, '搖嘛！！搖嘛！！', {who: 'moodeng'})], [() => say(vo, '先講好喔，\n錢掉出來算我的。', {who: 'piggy'})],
      [() => say(vo, '不搖也可以喔。', {who: 'sloth'}), () => say(vo, '要搖！！！', {who: 'moodeng', big: 1})], [() => say(vo, '……用看的就好。', {who: 'egg'})],
    ]}); F.showShake(0); F.shake(1.15);
    /* 盒子在裡面滾，掉下來 */
    snd.score.stop(); LEAD.forEach(k => { A(k).vis = false; }); bs.lid = 1; B.lidBow.vis = true; snd.thud(.7); snd.roll(); const rv = k => () => { const q = M4.pt(F.GM, [bs.p[0], bs.p[1] + k * (bs.s * 3.4 + .2), bs.p[2]]); return [q[0], q[1], q[2]]; };   // 盒子在滾：一句在上面、一句在下面，不要疊在一起
    say(rv(1), '哇啊啊啊啊——', {who: 'sloth', big: 1, d: 1.9, keep: .5}); wait(.5).then(() => say(rv(-1), '再一次！！！', {who: 'moodeng', d: 1.2, keep: .1, under: 1}));
    const RP = X3.Geo.curve([[0, 14.2, 2.2], [6.2, 10.5, 1.5], [3.5, 5.2, 6.8], [-5.8, 8.4, 4.4], [-3.0, 13.2, -1], [5.2, 11.6, 3.2], [1.6, 6.4, 8.2], [.1, F.T.TH(0, 6.0) + .02, 6.0]], 12); await tw(2.5, t => { const x = Math.min(RP.length - 1.001, t * (RP.length - 1)), i = Math.floor(x); bs.p = V.mix(RP[i], RP[i + 1], x - i); bs.s = mix(.30, .92, sm(t * 1.3)); bs.rx = t * PI * 4; bs.rz = Math.sin(t * PI * 3) * 1.4 * (1 - t); bs.ry = mix(.3, 0, t); }, t => t * t * .35 + t * .65); bs.rx = bs.rz = 0; snd.thud(1.4); F.shakeCam(.9, .4); F.buzz(35); F.puff([0, F.T.TH(0, 6) + .2, 7.4]); await tw(.5, t => { bs.p[1] = RP[RP.length - 1][1] + Math.abs(Math.sin(t * PI * 2)) * .5 * (1 - t); }, E.lin); bs.p[1] = RP[RP.length - 1][1];
    camTo([0, 6.6 * K, 27 * K], [0, 2.5 * K, 2 * K], 3.4); await wait(1.3); const mu = () => { const q = M4.pt(F.BM, [0, 3.1, 0]); return [q[0], q[1], q[2]]; }, rat = () => tw(.4, t => { bs.rz = Math.sin(t * 26) * .035 * (1 - t); });
    await say(mu, '咳咳，這裡是機長。\n我們已經安全降落。', {who: 'snoopy', dk: 1}); await say(mu, '這叫安全喔。', {who: 'piggy', dk: 1}); rat(); snd.coin(.4); await say(mu, '誰踩到我？', {who: 'dog', dk: 1}); await say(mu, '吼，對不起。', {who: 'dino', dk: 1}); await say(mu, '可以不要動嗎。', {who: 'egg', dk: 1}); rat(); snd.thud(.4); await say(mu, '有人在外面嗎！！開門！！', {who: 'moodeng', dk: 1}); const gl = every(() => { const q = M4.pt(F.BM, [1.1, 1.1, 2.3]); F.G.sprites.add(q[0], q[1], q[2], 1.5 * K * (1 + .25 * Math.sin(F.t * 5)), [1, .85, .5], .45, 0, 1); });
    const In = (k, t, o) => () => say(mu, t, Object.assign({who: k, dk: 1, wh: 1}, o));
    await ask('打開禮物', {end: () => { bs.rz = 0; }, bits: [
      [In('sloth', '是不是捨不得拆？'), In('piggy', '包裝紙不要撕破喔，\n明年還可以用。')],
      [() => { rat(); snd.thud(.5); return In('moodeng', '開門！！開門！！', {wh: 0})(); }, .2, In('egg', '……裡面滿舒服的。')],
      [In('snoopy', '各位旅客，\n請等艙門完全打開。', {wh: 0}), () => { rat(); snd.thud(.4); return In('dino', '我已經站起來了！')(); }],
    ]}); gl();
    /* 打開！ */
    snd.paper(.3); await tw(.5, t => { bs.rz = Math.sin(t * 40) * .05; bs.ly = Math.abs(Math.sin(t * 30)) * .15; }, E.lin); bs.rz = 0; snd.pop(1.4); snd.spark(8, .14); F.buzz(45); F.confetti(); F.shakeCam(.5, .35); S.post.flash = [1, .95, .8, .6]; tw(.7, t => { S.post.flash = [1, .95, .8, .6 * (1 - t)]; });
    tw(1.4, t => { bs.ly = t * 7 - t * t * 10.2 + .15; bs.lz = -t * 5.5; bs.la = t * 6.2; bs.lr = t * 2; if (t >= 1){ bs.ly = -2.15; bs.lz = -5.2; bs.la = .1; bs.lr = .4; } }, E.lin); B.tag.vis = false;
    LEAD.forEach((k, i) => wait(.05 + i * .14).then(() => { const a = A(k), to = spotP(k); stand(k, true); a.s = .2; snd.pop(.7); const fr = [bs.p[0], bs.p[1] + 1.6, bs.p[2]]; return tw(.72, t => { a.p = V.mix(fr, to, t); a.up = Math.sin(t * PI) * 3.4; a.s = mix(.5, DS, Math.min(1, t * 1.6)); a.pit = (PIT[k] || 0) + (1 - t) * -2.2 * (i % 2 ? 1 : -1); a.sq = 1; }, E.lin).then(() => { a.up = 0; a.pit = PIT[k] || 0; snd.thud(k === 'nyanko' || k === 'piggy' ? .25 : .6); if (k === 'piggy') snd.coin(1); if (k === 'egg'){ const b = A('platy'); pose(b, {sq: .84}, .07).then(() => pose(b, {sq: 1}, .2, E.back)); a.pit = PIT.egg; return; } F.puff([to[0], to[1] + .15, to[2] + .5], 8); return jump(a, .35, .26); }); }));
    wait(.5).then(() => camTo([0, 5.6 * K, 20.2 * K], [0, 3.0 * K, 3.6 * K], 2.4)); tw(2.4, t => { g.face = t; }); await wait(1.7); tw(.5, t => { g.pile = E.back(t); }, E.lin); tw(1.0, t => { bs.s = .92 * (1 - t); B.body.vis = t < 1; B.lid.vis = B.lidBow.vis = t < .2; }, E.in); await wait(.35); await F.all('聖誕快樂！！！');
    /* 第 25 顆：星星飛回樹頂，燈一圈一圈亮上去 */
    await say('dog', '汪！第二十五顆！', {d: 1.6}); snd.whoosh(1.4, .2); const s0 = stP.p.slice(), z0 = stP.s; await tw(1.7, t => { const a = t * PI * 2.6, r = (1 - t) * 3.4; stP.p = [mix(s0[0], F.T.top[0], t) + Math.sin(a) * r * (t > 0 ? 1 : 0) * Math.min(1, t * 4), mix(s0[1], F.T.top[1], t), mix(s0[2], F.T.top[2], t) + Math.cos(a) * r * Math.min(1, t * 4)]; stP.s = mix(z0, .95, t); const q = M4.pt(F.GM, stP.p); if (F.stepped) F.burst([q[0], q[1], q[2]], 3, [1, .86, .5], 1.6 * K * .4, 1.2); }, E.io); F.starOn = true; snd.ding(1976, .3); snd.finale(); F.buzz(30);
    // 路上撿到的 24 顆小星星，一顆一顆飛回樹上變成燈
    const fromP = M4.pt(F.GM, [1.1, 2.2, 7.2]).slice(0, 3), fly = Array.from({length: 24}, (_, i) => ({i, a: F.t + i * .085, b: M4.pt(F.GM, F.T.bulbs[Math.min(95, i * 4 + 1)]).slice(0, 3), s: hs(i + 4) * 2 - 1})), fo = every(() => fly.forEach(q => { const u = (F.t - q.a) / .95; if (u < 0 || q.done) return; if (u >= 1){ q.done = 1; snd.chime(q.i); F.burst(q.b, 3, [1, .9, .6], 1.6, 1.6); return; } const e = E.io(u), p = V.mix(fromP, q.b, e); p[0] += Math.sin(u * PI) * q.s * 4 * K; p[1] += Math.sin(u * PI) * (2.4 + q.s) * K; p[2] += Math.sin(u * PI) * 2.2 * K; F.G.sprites.add(...p, 1.15 * K, [1, .86, .45], .95, 2, 1, F.t * 3 + q.i); F.G.sprites.add(...p, .9 * K, [1, .82, .4], .5, 0, 1); }));
    wait(3.4).then(fo); await wait(.8); await tw(2.3, t => { F.treeLit = t; }, E.lin); F.gl.snow.e = Math.max(F.gl.snow.e, 1.4); F.confetti(1); snd.score.play('waltz', {q: .46, L: {mel: 1, arp: 1, bass: 1, pad: 1, bell: .8, hi: .8}});
    await wait(.9); camTo(V.mul(NEAR[0], K), V.mul(NEAR[1], K), 4); await wait(.6);
    await say('sloth', '想了好久，要送你什麼才好。', {d: 2.8, under: 1}); await say('piggy', '那個……第三個漏洞。', {d: 1.9}); await say('piggy', '盒子裡面，\n只有我們。', {d: 2.2});
    ['dino', 'platy', 'dog'].forEach((k, i) => wait(i * .12).then(() => pose(A(k), {yaw: SPOT[k][1] + (k === 'dino' ? .34 : -.30)}, .3))); await wait(1.1); await say('sloth', '……對耶。', {d: 1.4, under: 1}); await wait(.6); ['dino', 'platy', 'dog'].forEach(k => pose(A(k), {yaw: SPOT[k][1]}, .4)); await say('sloth', '那就把我們，送給你吧。', {d: 2.8, big: 1, under: 1}); await wait(.6); await say('dino', '吼，我們本來就是你的啊。', {d: 2.2}); await wait(.3); await say('moodeng', '那就再送一次！！！', {big: 1}); LEAD.forEach((k, i) => jump(A(k), .5, .3, k === 'egg' ? 1 : 2 + i % 2)); await wait(1.2);
    /* 最後一塊餅乾：貓咪老師自己走到最前面 */
    const c = A('nyanko'), pg = A('piggy'), ck = c.on[0]; camTo([.10 * K, 1.72 * K, 12.9 * K], [-.06 * K, 1.42 * K, 9.0 * K], 2.0, t => { S.dof[0] = V.len(V.sub(F.cam.eye, V.mul([.2, .8, 9.1], K))); S.dof[1] = mix(15, 1.3, t) * K; S.dof[2] = mix(60, 9, t) * K; S.dof[3] = mix(.62, .85, t); }); await hop(c, at(...LAST.nyanko), 1.9, {n: 6, h: .30, yaw: -.12, v: .4}); await wait(.5);
    await say('nyanko', '拿去啦。\n說好的伴手禮。', {d: 2.4, still: 1}); hop(pg, at(...LAST.piggy), .9, {n: 3, h: .28, yaw: .5, v: .4}).then(() => snd.coin(.6)); await wait(.7); await say('piggy', '真的有要送喔。', {d: 1.7}); await wait(.3); await say('nyanko', '……本大爺吃飽了而已。', {d: 2.0, still: 1});
    { ck.k = 0; const q0 = at(.36, 9.56), q1 = GAVE(); q0[1] += .43; await tw(.6, t => { const q = V.mix(q0, q1, t); q[1] += Math.sin(t * PI) * .55; F.gave = M4.trs(q, .12 * t, mix(PI / 2 - .12, 1.02, t), t * PI * 2, mix(1.19, 1.6, t)); }, E.lin); snd.ding(1568, .2); const w = M4.pt(F.GM, q1); F.burst([w[0], w[1], w[2]], 12, [1, .86, .5], 4, 2.2); } F.buzz(12); await say('piggy', '……不錯嘛。', {d: 1.5});
    /* 掌聲 */
    camTo(V.mul(NEAR[0], K), V.mul(NEAR[1], K), 1.8, t => { S.dof[0] = 37 * K; S.dof[1] = mix(1.3, 15, t) * K; S.dof[2] = mix(9, 60, t) * K; S.dof[3] = .62; }); await wait(1.3); await say('snoopy', '這一章寫完了。\n沒有人鼓掌嗎。', {d: 2.6}); await wait(.9); snd.clap(1); jump(A('egg'), .12, .2); await say('egg', '啪。', {d: 1.0, still: 1}); await wait(.25);
    LEAD.forEach((k, i) => { if (k !== 'egg') for (let q = 0; q < 6; q++) wait(q * .21 + hs(i * 9 + q) * .12).then(() => { snd.clap(.55); if (q < 3) jump(A(k), .26, .2); }); }); jump(A('snoopy'), .9, .4, 2); F.confetti(1); await wait(1.0);
    camTo(V.mul(WIDE_[0], K), V.mul(WIDE_[1], K), 4.5); await wait(2.2); F.finish();
  }
  const O_dim = k => { F.O.nodes.forEach(n => { n.kill = k; }); };

  /* ---------- 水晶球模式：從家具打開，或短片演完留在這裡 ---------- */
  const TALK = {sloth: ['搖得好慢喔，剛剛好。', '今天也有來看我們呀。', '你的臉好大。', '外面冷嗎？'], dog: ['汪！雪！雪！', '汪！我在這裡！', '汪？你在看我嗎？'], dino: ['吼～下雪了！', '吼，我站得最穩。', '吼。（打招呼）'], platy: ['從裡面看，你的手好大。', '雪掉在鼻子上，涼涼的。', '今天的月亮也是檯燈。'], moodeng: ['再搖！！再搖！！', '我站在禮物上面！！', '看我！！看我！！'],
    snoopy: ['屋頂上比較好寫稿。', '報告，前方發現讀者。', '這一章有下雪，很好寫。', '這裡是機長，風很大。'], egg: ['好冷……算了。', '你也躺一下。', '牠的背比較軟。', '這樣就好。'], piggy: ['要搖可以，\n不要把錢搖出來。', '這個雪是紙的，我知道。', '站這裡看，其實還不錯。', '我跟你講，那塊餅乾要趕快吃。'], nyanko: ['本大爺只是路過。', '有沒有熱的饅頭。', '帽子有點緊……哼，算了。', '那塊是你的。本大爺沒有在看。']};
  const SHK = [['sloth', '哇……頭暈暈的。'], ['dog', '汪汪汪！！'], ['dino', '吼吼吼——'], ['platy', '咕嚕咕嚕……'], ['moodeng', '再一次！！！'], ['snoopy', '報告，遇到亂流。'], ['egg', '可以不要動嗎。'], ['piggy', '錢，我的錢。'], ['nyanko', '喂，本大爺的帽子。']];
  const poke = k => { const L = TALK[k], f = F, i = f.ti = f.ti || {}; i[k] = ((i[k] === undefined ? Math.floor(Math.random() * L.length) : i[k]) + 1) % L.length; f.b.slice().forEach(b => { f.b.splice(f.b.indexOf(b), 1); b.el.remove(); }); f.next = f.t + 9 + Math.random() * 6; jump(A(k), .5, .32, 2); say(k, L[i[k]]); };
  function globeMode(){
    const f = F; f.spin = true; f.gl.home = 1; f.showShake(1); f.free1 = true; f.next = f.t + 6; f.zoom = 0; f.zt = 0; let on = 0;
    every(dt => {
      if (f.t > f.next && !f.b.length) poke(LEAD[Math.floor(Math.random() * LEAD.length)]);
      if (Math.abs(f.zt - f.zoom) > .001 || on){ on = 1; f.ck = (f.ck || 0) + 1; f.zoom += (f.zt - f.zoom) * Math.min(1, dt * 5); const z = f.zoom; f.cam.eye = V.mul(V.mix(WIDE_[0], NEAR[0], z), K); f.cam.at = V.mul(V.mix(WIDE_[1], NEAR[1], z), K); }
    });
    // 點娃娃：牠跳一下、講一句；連點兩下別的地方：放大、縮小
    let last = 0; f.onTap = (x, y) => {
      let best = null, bd = 1e9; LEAD.forEach(k => { const a = A(k), q = M4.pt(a.n.M, [0, a.d.h * .5, a.d.d * .3]), s = f.G.proj(f.S, [q[0], q[1], q[2]]); if (!s) return; const d = Math.hypot(s[0] * f.W - x, s[1] * f.H - y); if (d < bd){ bd = d; best = k; } });
      if (best && bd < f.W * (.085 + .055 * f.zoom)){ poke(best); f.buzz(8); return; } const now = performance.now(); if (now - last < 340){ f.zt = f.zt > .5 ? 0 : 1; last = 0; } else last = now;
    };
  }
  async function globeStart(){ const {S, B, snd} = F; F.starOn = true; F.treeLit = 1; F.wind = .22; globeOn(); A('nyanko').on[0].k = 0; F.gave = M4.trs(GAVE(), .12, 1.02, 0, 1.6); [B.body, B.lid, B.lidBow, B.tag].forEach(n => { n.vis = false; }); LEAD.forEach(k => stand(k, true)); F.gl.pile = F.gl.face = 1; F.cam = {eye: V.mul(WIDE_[0], K), at: V.mul(WIDE_[1], K), fov: 38, roll: 0}; S.post.fade = [0, 0, 0, 1]; tw(1.2, t => { S.post.fade = [0, 0, 0, 1 - t]; }); F.gl.snow.e = 1.6; snd.score.play('waltz', {q: .5, L: {mel: 1, arp: .6, bass: .7, pad: .6}}); globeMode(); F.free(); }

  /* ---------- 開、關 ---------- */
  async function open(o = {}){
    if (F) return null;
    const host = document.getElementById('screen') || document.body; if (!document.getElementById('x25-css')){ const s = document.createElement('style'); s.id = 'x25-css'; s.textContent = CSS; document.head.appendChild(s); }
    const el = document.createElement('div'); el.className = 'x25'; el.setAttribute('role', 'dialog'); const FM = o.film || null; el.setAttribute('aria-label', FM ? FM.name : o.globe ? '聖誕水晶球' : '今年換我們去找你');
    el.innerHTML = `<canvas class="x25-cv"></canvas><div class="x25-bs"></div><div class="x25-cap" role="status"></div><div class="x25-hint" role="status"></div><div class="x25-load">${IC.star}<span>${FM ? FM.load : o.globe ? '雪正在落下來……' : '噓……不要出聲'}</span><div class="x25-bar"><i></i></div></div><button type="button" class="x25-skip"${o.globe ? ' hidden' : ''}>跳過</button>`;
    host.appendChild(el); void el.offsetWidth; el.classList.add('on'); const cv = el.querySelector('canvas'), G = X3.create(cv, {gl1: o.gl1, noms: o.noms}); if (!G){ why = 'gl'; el.remove(); return null; }
    F = {G, el, cv, o, t: 0, k: [], q: [], w: [], u: [], b: [], act: {}, S: {t: 0, cam: {eye: [0, 3, 10], at: [0, 2, 0], fov: 40}, env: {}, nodes: [], post: {}}, cam: {eye: [0, 3, 10], at: [0, 2, 0], fov: 40, roll: 0}, pt: {x: 0, y: 0, down: false}, st: {x: 0, y: 0}, kick: {p: 0, r: 0}, moon: 1, go: 1, dum: {p: [0, 0, 0]}, fxs: [], shk: null, stepK: -1, tap: 0, at: 0, ask: 0, z: null, treeLit: 1, dead: false, GM: M4.trs([0, 0, 0], 0, 0, 0, K), BM: M4.id()}; const f = F;
    /* 聲音 */
    const hasM = typeof music !== 'undefined'; let ac = null, bgm = null, sfx = null; try { ac = o.ac || (hasM && music.ctx ? music.ctx() : null); if (ac){ if (o.ac){ bgm = ac.createGain(); bgm.gain.value = .9; bgm.connect(ac.destination); sfx = ac.createGain(); sfx.gain.value = .8; sfx.connect(ac.destination); } else { if (!hasM || music.isOn()){ bgm = ac.createGain(); bgm.gain.value = Math.min(2, 1.1 * (hasM && music.musicVol ? music.musicVol() / (music.volOk ? .5 : 1) : 1)); const lim = ac.createDynamicsCompressor(); lim.threshold.value = -12; lim.ratio.value = 8; lim.attack.value = .004; lim.release.value = .18; bgm.connect(lim); lim.connect(ac.destination); } if (!hasM || music.sfxOn()) sfx = music.sfxNode ? music.sfxNode(.75, 1.4) : null; } } } catch (e) { console.info('[x25] 沒有聲音', e); }
    F.snd = ac ? X25Snd.create(ac, bgm, sfx, o.now) : new Proxy({}, {get: (t, k) => (k === 'score' ? {play(){}, stop(){}, layer(){}, tempo(){}} : () => {})}); F.bgm = bgm; F.ac = ac;
    if (hasM && music.hush) music.hush(true);
    F.buzz = ms => { try { if (navigator.vibrate && !CALM) navigator.vibrate(ms); } catch (e) {} };
    wire(); size(); addEventListener('resize', size); document.addEventListener('visibilitychange', vis); document.addEventListener('keydown', key, true);
    /* 載入 */
    const bar = el.querySelector('.x25-bar i'), step = v => { bar.style.width = v * 100 + '%'; }; step(.08);
    try {
      try { if (typeof cvFonts === 'function') await cvFonts(FM ? FM.fonts : ['12月25給你薯餅的小窩', o.to || '', ...(o.plate || [])]); } catch (e) {}
      if (FM && FM.dolls) G.file = FM.dolls; G.fiber = G.tex(await G.img('img/paper/fiber.png'), {rep: 1}); let n = 0; const D = await Promise.all(LEAD.map(id => G.doll(id, WIDE[id]).then(d => { step(.1 + .6 * ++n / LEAD.length); return d; }))); if (f.dead) return null;
      const hatM = X3Set.hat(G); D.forEach(d => { const a = F.act[d.id] = new Actor(d); a.hn = {m: hatM, M: M4.id(), vis: false}; }); F.wind = 0; F.C = X3Set.cookies(G); F.ck1 = {m: F.C.m, M: M4.id(), vis: false}; F.act.nyanko.on.push({n: {m: F.C.m, M: M4.id(), vis: false}, loc: M4.trs([0, .28, .27], 0, PI / 2 - .12, 0, .78), k: 0}); F.scarf = {m: G.build(q => X3Set.scarf(q, 0, 0)), M: M4.id(), vis: false}; F.act.snoopy.on.push({n: F.scarf, loc: null, k: 1}); const idle = () => new Promise(r => setTimeout(r, o.now ? 0 : 16));
      if (FM){ await FM.setup(KIT, f, step); if (f.dead) return null; } else {
      F.T = X3Set.town(G, {orn: o.orn}); step(.82); await idle(); F.O = X3Set.outside(G, {plate: o.plate}); F.GA = X3Set.garland(); F.B = X3Set.box(G, o.to); F.star = X3Set.star(G); F.slet = X3Set.starlet(G); step(.92); await idle(); if (!o.globe) F.R = X3Set.room(G); const rib = g => { g.col('#f2c14e'); [0, 1].forEach(() => g.tube(Array.from({length: 15}, (_, i) => [0, i * .1, 0]), .07, 6, {flat: .4})); }; F.rib = {m: G.build(rib), M: M4.id(), vis: false}; }
      if (f.dead) return null; step(1);
    } catch (e) { console.info('[x25] 沒載到', e && e.message); why = 'net'; if (F === f) close(true); return null; }
    F.cast = () => Object.values(F.act).flatMap(a => [a.n, a.hn, ...a.on.map(q => q.n)]);
    tools(); const m = document.createElement('canvas'); m.width = 96; m.height = Math.round(96 * Math.min(2.4, F.H / F.W)); const x = m.getContext('2d', {willReadFrequently: true}); F.mask = {c: m, x}; x.fillStyle = '#000'; x.fillRect(0, 0, m.width, m.height); F.wipeTex = G.tex(m, {nomip: 1});
    const ld = el.querySelector('.x25-load'); ld.classList.add('off'); setTimeout(() => { ld.remove(); if (F === f) host.classList.add('x25-on'); }, 800); F.ready = true; awake(); if (!o.now) loop(); return F;
  }
  function close(fast){
    const f = F; if (!f) return; f.dead = true; F = null; cancelAnimationFrame(f.raf); removeEventListener('resize', size); document.removeEventListener('visibilitychange', vis); document.removeEventListener('keydown', key, true); removeEventListener('devicemotion', motion);
    try { f.snd.end(); if (f.bgm && f.ac){ f.bgm.gain.setTargetAtTime(0, f.ac.currentTime, .25); setTimeout(() => { try { f.bgm.disconnect(); } catch (e) {} }, 1500); } } catch (e) {} if (typeof music !== 'undefined' && music.hush) music.hush(false);
    f.el.parentNode && f.el.parentNode.classList.remove('x25-on'); try { if (f.lock) f.lock.release(); } catch (e) {} f.lock = null;
    if (f.o.film && f.o.film.close) f.o.film.close(f); f.el.classList.add('bye'); setTimeout(() => { f.G.free(); f.el.remove(); }, fast ? 60 : 720); if (f.o.done) try { f.o.done(f.watched); } catch (e) { console.info('[x25]', e); }
  }
  /* ---------- 每一格 ---------- */
  function size(){ const f = F; if (!f) return; const r = f.el.getBoundingClientRect(); f.W = Math.max(50, r.width || 390); f.H = Math.max(50, r.height || 844); const d = Math.min(2, f.o.dpr || devicePixelRatio || 1) * f.G.scale; f.cv.width = Math.round(f.W * d); f.cv.height = Math.round(f.H * d); f.G.size(f.cv.width, f.cv.height); f.hy = f.el.querySelector('.x25-hint').offsetTop; }
  function tick(dt){
    const f = F; f.t += dt; f.S.t = f.t; const k = Math.floor(f.t * FPS); f.stepped = k !== f.stepK; f.G.sprites.clear();
    for (let i = f.w.length - 1; i >= 0; i--){ const w = f.w[i], u = Math.min(1, (f.t - w.a) / w.d); w.f(w.e(u)); if (u >= 1){ f.w.splice(i, 1); w.r(); } if (F !== f) return; }
    for (let i = f.q.length - 1; i >= 0; i--) if (f.q[i].t <= f.t){ const q = f.q.splice(i, 1)[0]; q.r(); }
    for (let i = f.u.length - 1; i >= 0; i--) if (f.u[i].f() || f.t > f.u[i].t){ const q = f.u.splice(i, 1)[0]; q.r(); }
    f.k.slice().forEach(q => q(dt)); if (F !== f) return;
    if (f.stepped){ f.stepK = k; } Object.values(f.act).forEach(a => { if (f.stepped || a.live) a.pose(k); else if (a.par){ /* 盒子、水晶球在轉：姿勢停著，位置跟著 */ a.pose(f.stepK); } });
    if (f.stepped && f.scarf && f.act.snoopy && f.act.snoopy.n.vis) f.G.redo(f.scarf.m, g => X3Set.scarf(g, f.t, f.wind));
    f.fxs = f.fxs.filter(p => { const u = (f.t - p.a) / p.d; if (u >= 1) return false; if (u < 0) return true; const q = dt; p.v[1] -= p.g * q; p.v = p.v.map(v => v * (1 - p.dr * q)); p.p = [p.p[0] + p.v[0] * q, p.p[1] + p.v[1] * q, p.p[2] + p.v[2] * q]; f.G.sprites.add(...p.p, p.s * (1 - u * .4), p.c, (1 - u) * p.al, p.k, p.ad, p.r + u * p.vr); return true; });
    if (f.cam){ const c = f.cam, s = f.shk; let e = c.eye, at = c.at; if (s && f.t < s.t && !CALM){ const q = (s.t - f.t) / s.d * s.a; e = [e[0] + Math.sin(f.t * 61) * q, e[1] + Math.sin(f.t * 73) * q, e[2]]; at = [at[0] + Math.sin(f.t * 57) * q, at[1] + Math.sin(f.t * 67) * q, at[2]]; } f.S.cam = {eye: e, at, fov: c.fov, roll: c.roll || 0, near: .3, far: 1300}; }
    if (f.maskDirty){ f.G.tex(f.mask.c, {t: f.wipeTex, nomip: 1}); f.maskDirty = false; }
    if (f.pre) f.pre(dt); if (F !== f) return;
    if (!DBG.still) f.G.draw(f.S); f.snd.pump && f.snd.pump(); f.b.forEach(place);
  }
  // 每隔一兩秒看一次最近幾格的中位數（偶爾卡一下不算），太慢就請 G.tune 降解析度
  function loop(){ let last = 0, sum = 0, a = [], warm = 0; const f = F; const fr = now => { if (F !== f) return; f.raf = requestAnimationFrame(fr); if (document.hidden){ last = 0; return; } const ms = last ? now - last : 16; last = now; if (f.G.lost()){ close(true); if (typeof toast === 'function') toast('畫面被手機收走了，再打開一次就好'); return; } tick(Math.min(.05, ms / 1000)); if (F !== f) return; if (f.ask && f.lock && f.t - f.at > 150){ try { f.lock.release(); } catch (e) {} f.lock = null; } if (++warm > 12 && f.t > 1.2){ sum += ms; a.push(ms); if (a.length >= 45 || (sum > 2000 && a.length >= 9)){ a.sort((x, y) => x - y); if (f.G.tune(a[a.length >> 1])) size(); a = []; sum = 0; } } }; f.raf = requestAnimationFrame(fr); }
  function vis(){ if (F && F.ac && !F.o.ac && !document.hidden) try { F.ac.resume(); } catch (e) {} if (F && !document.hidden){ F.at = F.t; awake(); } }
  // 看的時候螢幕不要自己暗掉（飛行那一段有一分鐘左右不用碰）。等你動手等了兩分半都沒碰（可能睡著了）就放掉，讓手機照自己的設定關螢幕；動手再拿回來
  function awake(){ const f = F; try { if (f && !f.o.now && navigator.wakeLock) navigator.wakeLock.request('screen').then(l => { if (F === f) f.lock = l; else l.release(); }).catch(() => {}); } catch (e) {} }
  const leave = () => { quit = true; close(true); };
  function key(e){ if (!F) return; if (e.key === 'Escape'){ e.preventDefault(); e.stopPropagation(); F.free1 ? close() : F.ready ? F.skip() : leave(); } else if (e.key === ' ' || e.key === 'Enter'){ const bt = e.target && e.target.closest && e.target.closest('button'); if (bt && F.el.contains(bt)) return; e.preventDefault(); e.stopPropagation(); F.tap = 1; F.at = F.t; F.held = 1; F.clear = Math.max(F.clear || 0, .4); if (F.noteOk) F.noteOk(); if (F.spin) F.shook = 1; } }

  /* ---------- 手指 ---------- */
  function wire(){
    const f = F, el = f.el, at = e => { const r = el.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }; let lx = 0, ly = 0, sx = 0, sy = 0, bx = 0, by = 0, lt = 0, flips = [], dir = 0, moved = 0, multi = false, pd = 0; const P = new Map(), gap = () => { const [a, b] = [...P.values()]; return Math.hypot(a[0] - b[0], a[1] - b[1]); };
    ['pointerdown', 'pointerup', 'click'].forEach(t => el.addEventListener(t, () => { f.at = f.t; if (f.ac && !f.o.ac && f.ac.state !== 'running') try { f.ac.resume().catch(() => {}); } catch (e) {} }, true));   // 聲音睡著了（接電話、一開始沒叫醒）：碰一下畫面就回來
    el.addEventListener('wheel', e => { e.preventDefault(); if (f.free1) f.zt = clamp(f.zt - e.deltaY * .0016); }, {passive: false});
    el.querySelector('.x25-skip').onclick = e => { e.stopPropagation(); f.ready ? f.skip() : leave(); };
    el.addEventListener('pointerdown', e => { if (e.target.closest('button,.x25-note')) return; const [x, y] = at(e); P.set(e.pointerId, [x, y]); if (P.size > 1){ multi = true; pd = gap(); return; } multi = false; Object.assign(f.pt, {x, y, down: true}); lx = sx = x; ly = sy = y; bx = f.st.x; by = f.st.y; lt = performance.now(); moved = 0; dir = 0; try { el.setPointerCapture(e.pointerId); } catch (q) {} if (f.wiping) stroke(x, y, x, y, .3); });
    el.addEventListener('pointermove', e => { if (P.has(e.pointerId)) P.set(e.pointerId, at(e)); if (multi){ if (P.size > 1 && f.free1){ const g = gap(); f.zt = clamp(f.zt + (g - pd) / (f.W * .55)); pd = g; } return; } if (!f.pt.down) return; const [x, y] = at(e), now = performance.now(), dx = x - lx, dy = y - ly, dtm = Math.max(4, now - lt), sp = Math.hypot(dx, dy) / dtm; f.pt.x = x; f.pt.y = y; moved += Math.abs(dx) + Math.abs(dy); if (f.steer){ f.st.x = clamp(bx + (x - sx) / (f.W * .34), -1, 1); f.st.y = clamp(by - (y - sy) / (f.H * .2), -1, 1); } if (f.wiping) stroke(lx, ly, x, y, sp);
      if (f.spin && f.gl){ f.gl.vy = mix(f.gl.vy, clamp(dx / f.W * 3.2 / (dtm / 1000), -9, 9), .4); f.gl.yaw += dx / f.W * 2.4; const d2 = Math.sign(dx); if (Math.abs(dx) > 3 && d2 !== dir){ if (dir) flips.push(now); dir = d2; } flips = flips.filter(t => now - t < 900); if (flips.length >= 3 && sp > .35){ flips = []; hitShake(); } }
      lx = x; ly = y; lt = now; });
    const up = e => { P.delete(e.pointerId); if (!f.pt.down || P.size) return; f.pt.down = false; if (moved < 14){ f.tap = 1; if (f.onTap && !multi) f.onTap(f.pt.x, f.pt.y); } if (f.snd.wipe) f.snd.wipe(0); if (f.spin && f.gl && Math.abs(f.gl.vy) > 6.4 && !multi) hitShake(); }; el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
  }
  let lastSh = 0; function hitShake(){ const f = F; if (!f || !f.spin) return; f.shook = 1; if (f.free1 && f.t - lastSh > .7){ lastSh = f.t; f.shake(1); f.react(); } }
  let mLast = 0, mN = 0; function motion(e){ const a = e.acceleration && e.acceleration.x !== null ? e.acceleration : null; if (!a || !F || !F.spin) return; const v = Math.hypot(a.x || 0, a.y || 0, a.z || 0), now = performance.now(); if (v > 13){ if (now - mLast < 600) mN++; else mN = 1; mLast = now; if (mN >= 2){ mN = 0; hitShake(); } } }
  function askMotion(){ try { const D = window.DeviceMotionEvent; if (!D) return; const on = () => { removeEventListener('devicemotion', motion); addEventListener('devicemotion', motion); }; if (typeof D.requestPermission === 'function') D.requestPermission().then(r => { if (r === 'granted') on(); }).catch(() => {}); else on(); } catch (e) {} }
  // 擦玻璃
  function stroke(x0, y0, x1, y1, sp){ const f = F, m = f.mask, c = m.x, k = m.c.width / f.W, r = 25 * k; c.strokeStyle = c.fillStyle = 'rgba(255,255,255,.62)'; c.lineCap = 'round'; c.shadowColor = '#fff'; c.shadowBlur = r * .5; c.lineWidth = r * 2; c.beginPath(); c.moveTo(x0 * k, y0 * k); c.lineTo(x1 * k + .01, y1 * k); c.stroke(); c.shadowBlur = 0; f.maskDirty = true; f.snd.wipe && f.snd.wipe(sp * .9); f.n1 = (f.n1 || 0) + 1; if (f.n1 % 5 === 0) f.clear = cover(); }
  function cover(){ const m = F.mask, W = m.c.width, H = m.c.height, y0 = Math.floor(H * .2), d = m.x.getImageData(0, y0, W, Math.floor(H * .62)).data; let n = 0, a = 0; for (let i = 0; i < d.length; i += 28){ n++; if (d[i] > 90) a++; } return a / n; }

  /* ---------- 小工具：都掛在 F 上，演員和鏡頭用得到 ---------- */
  function tools(){
    const f = F, G = f.G, S = f.S;
    const add = o => { if (f.fxs.length < 420) f.fxs.push(Object.assign({a: f.t, d: 1, p: [0, 0, 0], v: [0, 0, 0], g: 0, dr: 1, s: .2, c: [1, 1, 1], al: 1, k: 2, ad: 1, r: Math.random() * 6, vr: 3}, o)); };
    f.burst = (p, n, c, v = 1, k = 1) => { for (let i = 0; i < n; i++){ const a = Math.random() * PI * 2, e = Math.random() * 2 - 1, q = v * (.5 + Math.random()); add({p: p.slice(), v: [Math.cos(a) * q * 1.6, (e * .8 + .6) * q * 1.6, Math.sin(a) * q * 1.6], g: v * 1.2, s: (.16 + Math.random() * .2) * Math.max(.6, v * .55) * k, c, d: .7 + Math.random() * .6}); } };
    f.puff = (p, n = 16) => { for (let i = 0; i < n; i++){ const a = Math.random() * PI * 2, q = M4.pt(f.GM, p); add({p: [q[0], q[1], q[2]], v: [Math.cos(a) * 9, 4 + Math.random() * 7, Math.sin(a) * 7], g: 12, dr: 1.6, s: (.24 + Math.random() * .3) * K * .8, c: [.93, .96, 1], k: 0, ad: 0, al: .8, d: .8 + Math.random() * .5}); } };
    // 打開禮物：紙片、星星、雪花一起噴出來
    f.confetti = m => { const C = [[1, .84, .38], [1, .45, .4], [.42, .82, .8], [1, .97, .9], [.6, .9, .55]]; for (let i = 0; i < (m ? 80 : 130); i++){ const a = Math.random() * PI * 2, q = m ? M4.pt(f.GM, [f.T.top[0], f.T.top[1], f.T.top[2]]) : M4.pt(f.BM, [0, 2.4, 0]), v = 10 + Math.random() * 26; add({a: f.t + Math.random() * .12, p: [q[0], q[1], q[2]], v: [Math.cos(a) * v * .62, (m ? .3 : 1.05) * (16 + Math.random() * 30), Math.sin(a) * v * .5], g: 19, dr: .9, s: (.13 + Math.random() * .16) * K, c: C[i % 5], k: i % 3 === 0 ? 3 : i % 3 === 1 ? 4 : 2, ad: i % 3 === 2 ? 1 : 0, d: 2.0 + Math.random() * 1.5, vr: 8}); } };
    f.shakeCam = (a, d) => { f.shk = {a, d, t: f.t + d}; };
    f.ribbon = (pts, pts2, w) => { const c = p => { const q = X3.Geo.curve(p, Math.ceil(28 / (p.length - 1))); return Array.from({length: 15}, (_, i) => q[Math.round(i * (q.length - 1) / 14)]); }, L = [c(pts), c(pts2 || pts)]; G.redo(f.rib.m, g => { g.col('#f2c14e'); L.forEach(q => g.tube(q, w || .07, 6, {flat: .4})); }); f.rib.M = M4.id(); };
    // 星星拉著盒子：緞帶綁在盒子外側前面的兩個角，先往上再收到星星（綁在裡面會穿過薯餅和鴨比）
    f.towRibbon = s => { const t = f.t, B = f.BM, at = (...p) => M4.pt(B, p).slice(0, 3), W = X3Set.BX.w / 2, D = X3Set.BX.d / 2, mk = k => { const a = at(k * (W + .1), 2.18, D - .32), u = at(k * (W + .34), 3.75, D + .12), m = V.mix(u, s, .46), r = at(k, 0, 0), o = at(0, 0, 0); return [a, u, [m[0] + (r[0] - o[0]) * .42 + Math.sin(t * 2.2 + k) * .3, m[1] - .4, m[2] + (r[2] - o[2]) * .42 + Math.cos(t * 1.8) * .3], s]; }; f.ribbon(mk(-1), mk(1), .085); };
    f.wipeClear = () => { const m = f.mask; m.x.fillStyle = '#000'; m.x.fillRect(0, 0, m.c.width, m.c.height); f.maskDirty = true; f.clear = 0; f.n1 = 0; };
    // 自己擦玻璃：只有錄預覽影片、跑測試的時候用，短片裡一定等你擦
    f.wipeAuto = t => { const y = .32 + .42 * t, x = .5 + .36 * Math.sin(t * PI * 5); if (f.wx !== undefined) stroke(f.wx * f.W, f.wy * f.H, x * f.W, y * f.H, .5); f.wx = x; f.wy = y; };
    f.shake = v => { const g = f.gl; g.snow.e = Math.min(9, g.snow.e + 6.5 * v); g.snow.w = Math.random() < .5 ? -1 : 1; g.tilt = .22 * (Math.random() < .5 ? -1 : 1); f.snd.shake(1); f.buzz([18, 40, 18]); f.shakeCam(.6, .5); };
    f.react = () => { LEAD.forEach((k, i) => { const a = A(k), r = a.rol; jump(a, 1.0 + Math.random() * .9, .5, 1); tw(1.1, t => { a.rol = r * (1 - t) + Math.sin(t * PI * 3 + i) * .34 * (1 - t); if (t >= 1) a.rol = 0; }, E.lin); }); if (!f.b.length){ const [k, s] = SHK[Math.floor(Math.random() * SHK.length)]; say(k, s); f.next = f.t + 9; } f.snd.thud(.4); };
    f.all = async text => { say({x: .5, y: .29}, text, {d: 2.4, keep: .01, big: 1, who: 'sloth'}); if (F.H > 480) ['dino', 'dog', 'platy'].forEach((k, i) => say(k, text, {d: 2.2, keep: .01, sm: 1, mute: i > 0, dy: k === 'dog' ? 4 : 0, still: 1})); LEAD.forEach(k => jump(A(k), .8, .34, 3)); await wait(2.4); };
    f.showShake = on => { let b = f.el.querySelector('.x25-sk'); if (!on){ if (b) b.remove(); return; } if (b) return; b = document.createElement('button'); b.type = 'button'; b.className = 'x25-sk'; b.setAttribute('aria-label', '搖一搖'); b.innerHTML = IC.shake; b.onclick = e => { e.stopPropagation(); askMotion(); if (f.free1) hitShake(); else f.shook = 1; }; f.el.appendChild(b); };
    const NOTE = [[['sloth', '慢慢看，沒關係。']], [['nyanko', '最下面那一行，\n有看到吧。'], ['piggy', '不用特別講啦。']], [['moodeng', '快點來找我們啦！！']]].map(b => b.map(([k, t]) => () => say({x: .5, y: .824}, t, {who: k, wh: 1})));
    f.note = () => new Promise(r => { const n = document.createElement('div'); n.className = 'x25-note'; n.innerHTML = `<div><p>每天都是你來小窩，<br>找我們玩。</p><p>今年，<br>換我們去找你。</p><p class="s">薯餅　皮蛋　龍龍　鴨比<br>彈跳豬　史努比　蛋黃哥<br>火腿　貓咪老師</p><p class="ps">P.S. 剛剛我們真的有在睡覺。<br>P.P.S. 餅乾不是本大爺吃的。</p></div>`; f.el.appendChild(n); f.el.classList.add('rd'); try { if (window.fontFix) fontFix(n); } catch (e) {} const ok = () => { if (!n.isConnected) return; f.el.classList.remove('rd'); n.style.transition = 'opacity .4s'; n.style.opacity = 0; setTimeout(() => n.remove(), 420); r(); }; let stop = null; wait(1.4).then(() => { hint('去找牠們'); f.ask = f.at = f.t; stop = f.H < 600 ? () => {} : idle(NOTE, {ok: 1, first: 15, gap: 8}); });   // 慢慢看，看完自己點掉
      n.onclick = f.noteOk = () => { if (!stop) return; stop(); stop = null; f.ask = 0; hint(''); ok(); }; });
    // 演完：大字、按鈕
    f.finish = () => { f.watched = true; if (f.o.end) try { f.o.end(); } catch (e) { console.info('[x25]', e); } const t = document.createElement('div'); t.className = 'x25-ttl'; const s = '聖誕快樂'; t.innerHTML = `<b>${[...s].map((c, i) => `<i style="animation-delay:${i * .14}s">${c}</i>`).join('')}</b><small></small>`; t.querySelector('small').textContent = f.o.sub || ''; f.el.appendChild(t); globeMode(); f.free(); };
    f.free = () => { const k = f.el.querySelector('.x25-skip'); if (k) k.remove(); if (f.el.querySelector('.x25-x')) return; const x = document.createElement('button'); x.type = 'button'; x.className = 'x25-x'; x.setAttribute('aria-label', '關閉'); x.innerHTML = '<svg viewBox="0 0 14 14" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M3 3l8 8M11 3l-8 8"/></svg>'; x.onclick = e => { e.stopPropagation(); close(); }; f.el.appendChild(x); const d = document.createElement('div'); d.className = 'x25-end'; (f.o.btns || []).forEach(([label, fn, y]) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = label; if (y) b.className = 'y'; b.onclick = e => { e.stopPropagation(); fn(X25); }; d.appendChild(b); }); if (d.children.length) f.el.appendChild(d); };
    // 跳過：直接到最後的水晶球
    f.skip = () => { if (f.free1 || f.dead || f.o.film && f.skipped) return; f.skipped = 1; f.q = []; f.w = []; f.u = []; f.k = []; f.fxs = []; f.b.slice().forEach(b => b.el.remove()); f.b = []; const n = f.el.querySelector('.x25-note'); if (n) n.remove(); f.el.classList.remove('rd'); cap(''); hint(''); f.showShake(0); f.ask = 0; f.steer = f.wiping = f.touch = false; f.kick.p = f.kick.r = 0; f.moon = 1; f.snd.wipe && f.snd.wipe(0); f.snd.score.stop(); S.post = {}; if (f.o.film){ f.o.film.skip(KIT, f); return; } globeStart(); f.watched = true; if (f.o.end) try { f.o.end(); } catch (e) {} };
  }

  /* ---------- 別部片（1203-164，跨年〈今年最後一張照片〉，js/ny26.js）共用的工具 ----------
     play({film}) 就放那一部：film = {name, load, fonts, setup(kit, f, step), acts: [(kit, f) => …], skip(kit, f)}。沒給 film 就是聖誕短片，走原本的路。
     kit 裡的工具跟聖誕短片用的是同一份；f 是正在放的這一部（跟這裡的 F 一樣）。f.pre：每一格畫之前；f.dodge：泡泡讓位；f.fast：快轉，不出對話框。 */
  const KIT = {leave: () => leave(), wait, until, tw, every, Actor, A, HAT, CHIN, PIT, hop, pose, jump, chat, shiver, camTo, say, cap, hint, ask, idle, hushAll, nudge, readT, mixE, clamp, mix, sm, hs, E, IC, LEAD, WIDE, CALM, FPS, close, size, tick, get F(){ return F; }};
  /* ---------- 對外 ---------- */
  async function play(o = {}){
    quit = false; why = ''; const f = await open(o); if (!f) return quit ? null : false; const run = async () => { const L = o.film ? o.film.acts : [act1, act2, act3, act4], i = o.from || 0; for (let k = i; k < L.length; k++){ f.nth = k + 1; await L[k](KIT, f); if (f.dead) return; } }; run().catch(e => { console.warn('[x25] 演到一半出錯，直接到水晶球', e); if (F !== f) return; if (o.film && f.skipped){ f.free1 = 1; f.free(); } else f.skip(); }); return true;
  }
  async function globe(o = {}){ quit = false; why = ''; const f = await open(Object.assign({globe: 1}, o)); if (!f) return quit ? null : false; globeStart(); return true; }
  // 先把娃娃的檔案抓好（點星星第一下就開始抓，掉下來的時候大概就好了）
  let pre = false; function preload(){ if (pre) return; pre = true; const v = typeof NEST_V !== 'undefined' ? '?v=' + NEST_V : ''; LEAD.filter(d => !FLAT.includes(d)).forEach(d => ['bin', 'jpg'].forEach(x => { try { fetch(`models/wash/${d}.${x}${v}`).then(r => r.blob()).catch(() => { pre = false; }); } catch (e) {} })); }
  // 存成照片：把現在這一格重新畫一張大的（w×h），跟螢幕多大沒有關係
  function shot(w = 1200, h = 1600){
    if (!F) return null; const f = F, c = document.createElement('canvas'), m = f.G.max || 4096, k = Math.min(1, m / Math.max(w, h)); c.width = f.cv.width = Math.round(w * k); c.height = f.cv.height = Math.round(h * k); f.G.size(c.width, c.height);
    f.G.sprites.clear(); f.k.slice().forEach(q => q(1e-4)); f.fxs.forEach(p => { const u = clamp((f.t - p.a) / p.d); f.G.sprites.add(...p.p, p.s * (1 - u * .4), p.c, (1 - u) * p.al, p.k, p.ad, p.r + u * p.vr); }); f.G.draw(f.S); c.getContext('2d').drawImage(f.cv, 0, 0); size(); tick(1e-4); return c;
  }
  return {play, globe, close, shot, preload, get why(){ return why; }, get on(){ return !!F; }, get f(){ return F; }, debug: Object.assign(DBG, {tick, size})};
})();
