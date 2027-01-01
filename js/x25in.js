/* ================= 聖誕彩蛋接進遊戲（1203-160，1203-162 九隻到齊，2026-12-25） =================
   短片本身在 js/x25.js（畫面 x25gl、場景 x25set、聲音 x25snd），約 220 KB：要看的時候才抓（跟 js/advdoor.js 的冒險一樣），不放進 NEST_JS。這一檔：線索、觸發、紀念品。
   - 線索：12/25 薯餅寄一封信（js/mail.js 的 x25：樹上怎麼數都是二十五個）；「小發現」那一頁多一句；街上和大樹前面，樹頂的星星一直在眨眼睛。
   - 觸發：市集的大聖誕樹（12/25～1/1），點樹頂的星星三下：晃一下、歪掉、掉下來，皮蛋跑過來叼走 → 短片開始（皮蛋叼著星星跑進客廳）。
     那幾天看過的還可以再點，一樣會再演一次。
   - 看完（跳過也算）：記在小發現，送一顆「聖誕水晶球」（家具，不用幣、每個人一顆）。按「把水晶球帶回小窩」會直接擺在客廳；沒按就在收納架。
     點家裡的水晶球會打開立體的那一顆：轉、搖、放大、點娃娃，市集收了也可以玩，裡面也有「再看一次短片」。
   - 底座的牌子：自己的名字、看到短片的那一天、小窩第幾天（S.album.x25 = {d, n}）。
   - 這台畫不出立體畫面（沒有 WebGL）：改成看紙條，水晶球照樣送。網路不穩沒抓到檔案：星星回到樹頂，等一下再點。
   - 去朋友家、看明信片的時候都不出現。 */
const X5 = {n: 0, busy: false, play: false, geo: null, id: 0, first: false, put: false};
const X5_ID = 'xglobe';
const x5On = () => { const d = todayStr().slice(5); return !VISIT && typeof xmOn === 'function' && xmOn() && (d >= '12-25' || d <= '01-01'); };
const x5Has = () => typeof X25 !== 'undefined' && !!X25;
// 手機只准在點下去的那一刻叫醒聲音：短片的配樂和音效都走 AudioContext，音樂或音效有一個開著就先叫
const x5Wake = () => { try { if (music.isOn() || music.sfxOn()) music.ctx(); } catch (e) {} };
// 抓短片的四個檔：先一起抓，再照順序跑。沒抓到就回 false，下次再試（跑過的不重跑）
let x5P = null; const X5_JS = ['x25gl', 'x25set', 'x25snd', 'x25'], x5Ran = new Set();
function x5Load(){
  if (x5Has()) return Promise.resolve(true); if (x5P) return x5P;
  const url = n => `js/${n}.js` + (typeof NEST_V !== 'undefined' ? '?v=' + NEST_V : ''), run = n => (x5Ran.has(n) ? Promise.resolve() : new Promise((res, rej) => { const s = document.createElement('script'); s.src = url(n); s.onload = () => { x5Ran.add(n); res(); }; s.onerror = () => { s.remove(); rej(new Error(n)); }; document.body.appendChild(s); }));
  X5_JS.forEach(n => { if (x5Ran.has(n)) return; const l = document.createElement('link'); l.rel = 'preload'; l.as = 'script'; l.href = url(n); document.head.appendChild(l); });
  return x5P = X5_JS.reduce((q, n) => q.then(() => run(n)), Promise.resolve()).then(() => { x5P = null; return x5Has(); }, e => { x5P = null; console.info('[x25in] 短片的檔案沒抓到', e && e.message); return null; });   // null：網路；false：這台不行
}
// 抓檔案超過一下下才講一聲
const x5Slow = text => { const t = setTimeout(() => toast(text), 450); return () => clearTimeout(t); };
const x5Rec = () => { const r = S.album && S.album.x25; return r && typeof r === 'object' && !Array.isArray(r) && /^\d{4}-\d\d-\d\d$/.test(r.d || '') ? r : null; };
// 兩台合併（js/account.js 的 mergeSave 會叫）：留比較早看到的那一天
function x5Merge(m, g){ const ok = r => r && typeof r === 'object' && /^\d{4}-\d\d-\d\d$/.test(r.d || ''); if (ok(g.x25) && (!ok(m.x25) || g.x25.d < m.x25.d)) m.x25 = {d: g.x25.d, n: Math.max(1, Math.floor(+g.x25.n) || 1)}; }
const x5DayN = () => { const a = typeof calFirst === 'function' ? calFirst() : '', t = todayStr(); if (!a) return 1; const n = Math.round((Date.parse(t) - Date.parse(a)) / 864e5) + 1; return n > 0 ? n : 1; };
const x5Name = () => { const n = window.nestNet && window.nestNet.me && window.nestNet.me.name; return typeof n === 'string' ? n.replace(/\s+/g, ' ').trim().slice(0, 14) : ''; };
const x5Date = () => { const r = x5Rec(), d = r ? r.d : todayStr(), n = r ? r.n : x5DayN(); return d.replace(/-/g, '.') + (n > 1 ? `・第 ${n} 天` : ''); };

/* ---------- 小發現、線索 ---------- */
SC_EGGS.xstar = ['第二十五個', '聖誕節那幾天，市集的大聖誕樹上有二十五個。二十四個是大家掛上去的，還有一個呢？', '大家坐著禮物盒，一路飛到玻璃旁邊來找你。原來小窩在你手上。'];
// 日子還沒到、也還沒找到過：那一頁先不列（不然會一直少一件）
{ const prev = scOpen; scOpen = function(){
    const e = SC_EGGS.xstar, hide = !scHas('xstar') && !x5On(); if (hide) delete SC_EGGS.xstar;
    try { return prev.apply(this, arguments); } finally { if (hide) SC_EGGS.xstar = e; }
  }; }

/* ---------- 樣子 ---------- */
{ const s = document.createElement('style'); s.textContent = `
.x5-star{position:absolute;z-index:3;aspect-ratio:1;padding:0;border:0;background:none;cursor:pointer;transform:translate(-50%,-50%);-webkit-tap-highlight-color:transparent;touch-action:manipulation}
.x5-star svg,.x5-fs svg{display:block;width:100%;height:100%;overflow:visible}
.x5-star .w{transform-box:view-box;transform-origin:50% 50%;animation:x5wig 4.6s ease-in-out infinite}
.x5-h{transform-box:view-box;transform-origin:50% 50%;animation:x5glow 2.3s ease-in-out infinite}
.x5-t{transform-box:fill-box;transform-origin:50% 50%;animation:x5tw 2.3s ease-in-out infinite}.x5-t.b{animation-delay:-1.1s}
.x5-star.n1 .w{animation:x5jig .7s ease-out,x5wig 3.2s ease-in-out .7s infinite}
.x5-star.n2 .w{animation:x5tilt .5s cubic-bezier(.3,1.6,.5,1) forwards,x5hang 1.7s ease-in-out .5s infinite}
@keyframes x5wig{0%,70%,100%{transform:rotate(0)}75%{transform:rotate(-15deg)}81%{transform:rotate(12deg)}87%{transform:rotate(-7deg)}93%{transform:rotate(4deg)}}
@keyframes x5glow{0%,100%{opacity:.55;transform:scale(.92)}50%{opacity:1;transform:scale(1.12)}}
@keyframes x5tw{0%,100%{opacity:0;transform:scale(.2) rotate(0)}50%{opacity:1;transform:scale(1) rotate(45deg)}}
@keyframes x5jig{0%{transform:rotate(0) scale(1)}15%{transform:rotate(-24deg) scale(1.14)}40%{transform:rotate(20deg) scale(1.08)}65%{transform:rotate(-11deg)}85%{transform:rotate(6deg)}100%{transform:rotate(0)}}
@keyframes x5tilt{from{transform:rotate(0)}to{transform:rotate(38deg) translate(1px,2px)}}
@keyframes x5hang{0%,100%{transform:rotate(38deg) translate(1px,2px)}50%{transform:rotate(27deg) translate(1px,2px)}}
.x5-lay{position:absolute;z-index:30;overflow:hidden;pointer-events:none}
.x5-fs{position:absolute;aspect-ratio:1}
.x5-dog.run>*{animation:x5hop .24s ease-in-out infinite alternate}
@keyframes x5hop{from{transform:translateY(0) rotate(-3deg)}to{transform:translateY(-13%) rotate(4deg)}}
.x5-say{position:absolute;transform:translate(-50%,-100%);padding:6px 12px 7px;border-radius:12px;background:#fff;color:#23264a;font-size:14px;font-weight:800;white-space:nowrap}
.x5-cap{position:absolute;left:50%;z-index:4;transform:translateX(-50%);width:max-content;max-width:78%;padding:8px 14px 9px;border-radius:14px;background:#fffaf0;color:#23264a;font-size:14px;font-weight:800;line-height:1.5;text-align:center;box-shadow:0 3px 0 rgba(12,14,34,.3);animation:x5cap .3s cubic-bezier(.3,1.5,.5,1)}
.x5-cap::before{content:'';position:absolute;left:50%;top:-7px;margin-left:-8px;border:8px solid transparent;border-top:0;border-bottom-color:#fffaf0}
@keyframes x5cap{from{opacity:0;transform:translateX(-50%) translateY(-6px) scale(.9)}}
.x5-pf{position:absolute;width:3.4%;aspect-ratio:1;border-radius:50%;background:#fff}
.x5-new{animation:x5new 1.1s cubic-bezier(.3,1.5,.5,1) 2}
@keyframes x5new{0%{filter:drop-shadow(0 0 0 #ffd75e)}45%{filter:drop-shadow(0 0 16px #ffd75e) brightness(1.12)}100%{filter:drop-shadow(0 0 0 #ffd75e)}}
.x5f-s{animation:x5snow 5s linear infinite}
@keyframes x5snow{0%{transform:translate(0,-7px);opacity:0}12%{opacity:1}50%{transform:translate(2px,5px)}88%{opacity:1}100%{transform:translate(-1px,17px);opacity:0}}
@keyframes x5soft{0%,100%{opacity:.62}50%{opacity:1}}
.x5f-g{animation:x5soft 3.4s ease-in-out infinite}
.x5-lit{position:absolute;transform:translate(-50%,-100%);pointer-events:none;z-index:402;mix-blend-mode:screen;opacity:0;transition:opacity .6s}.x5-lit svg{display:block;width:100%;height:auto;overflow:visible}
.room.off .x5-lit{opacity:.86}.room:not(.off) .x5-lit .x5f-s,.room:not(.off) .x5-lit .x5f-g{animation:none}
.glow.x5-gl{width:34%}.room.off .glow.x5-gl{opacity:.6}.screen.ppon.night .room:not(.off) .glow.x5-gl{opacity:.34;width:27%}
.fmv-off .x5f-s,.fmv-off .x5f-g,.tile .x5f-s{animation:none}
.x5-st .x5-h{transform-box:fill-box}
.x5-note{white-space:pre-line;line-height:1.9;font-size:16px;margin:6px 4px 14px}
@media (prefers-reduced-motion:reduce){.x5-cap,.x5-star .w,.x5-h,.x5-t,.x5-star.n1 .w,.x5f-s,.x5f-g,.x5-new{animation:none}.x5-star.n2 .w{animation:none;transform:rotate(34deg)}}`; document.head.appendChild(s); }
// 一顆剪紙星星：影子、本體、右下角深一點的摺面；四周幾個小亮點
const x5StarD = R => xmStarD(0, 0, R);
const x5Fold = R => { const p = i => { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? R * .45 : R; return `${(Math.cos(a) * r).toFixed(2)} ${(Math.sin(a) * r).toFixed(2)}`; }; return [1, 3, 5, 7, 9].map(i => `M0 0L${p(i - 1)}L${p(i)}z`).join(''); };
const x5Spk = (x, y, r, b) => `<path class="x5-t${b ? ' b' : ''}" d="M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}z" fill="#fff6cf"/>`;
const x5Star = () => { const g = 'x5g' + (++X5.id); return `<svg viewBox="-17 -17 34 34" aria-hidden="true"><defs><radialGradient id="${g}"><stop offset="0" stop-color="#ffe89a" stop-opacity=".95"/><stop offset=".45" stop-color="#ffd75e" stop-opacity=".42"/><stop offset="1" stop-color="#ffd75e" stop-opacity="0"/></radialGradient></defs><circle class="x5-h" r="17" fill="url(#${g})"/><g class="w"><path d="${x5StarD(10)}" transform="translate(.5 1)" fill="#23264a" opacity=".24"/><path d="${x5StarD(10)}" fill="#ffd75e" stroke="#e0a020" stroke-width=".7" stroke-linejoin="round"/><path d="${x5Fold(10)}" fill="#f4bd3a" opacity=".62"/></g>${x5Spk(9.500, -8, 3.6)}${x5Spk(-10, 4.500, 2.8, 1)}</svg>`; };

/* ---------- 大樹那一站：樹頂的星星 ---------- */
{ const prev = xmScene; xmScene = function(s, c, H, wy){
    const sc = prev.apply(this, arguments);
    if (s !== 'xtree' || !sc || !x5On()) return sc;
    try {
      // 跟 js/xmas.js 的 xmScene 同一套位置：把畫在背景裡的那顆拿掉，換成點得到的
      const top = 9, base = wy + (H - wy) * .42, sr = Math.min(42, (base - top) * .4) * .13, k = `<path d="${xmStarD(50, top, sr)}"`, i = sc.bg.indexOf(k); if (i < 0) return sc;
      sc.bg = sc.bg.slice(0, i) + sc.bg.slice(sc.bg.indexOf('/>', i) + 2); X5.geo = {H, wy, top, sr};
      if (!X5.busy) sc.html = (sc.html || '') + `<button type="button" class="x5-star n${X5.n}" data-x5="1" aria-label="樹頂的星星，好像在動" style="left:50%;top:${(top / H * 100).toFixed(2)}%;width:${(sr * 3.4).toFixed(2)}%">${x5Star()}</button>`;
    } catch (e) { console.info('[x25in] 星星這次沒放上去', e); }
    return sc;
  }; }
// 街上：遠遠就看得到樹頂那顆在閃
{ const prev = xmFront; xmFront = function(c){
    const h = prev.apply(this, arguments); if (!x5On()) return h;
    try { const x = STW_SHOPS.xtree.cx, y = 22.5, r = 21 * .13; return h + `<g class="x5-st" transform="translate(${x} ${y})"><g class="x5-h"><circle r="${r * 2.7}" fill="#ffd75e" fill-opacity=".10"/><circle r="${r * 2}" fill="#ffd75e" fill-opacity=".14"/><circle r="${r * 1.4}" fill="#fff0b0" fill-opacity=".22"/></g><path d="${x5StarD(r)}" fill="#ffd75e" stroke="#e0a020" stroke-width=".35" stroke-linejoin="round"/><path d="${x5Fold(r)}" fill="#f4bd3a" opacity=".6"/>${x5Spk(3.400, -2.800, 2)}${x5Spk(-3.600, 1.800, 1.500, 1)}</g>`; } catch (e) { return h; }
  }; }
const X5_TAP = ['', '星星晃了一下……它本來就會動嗎？', '鬆鬆的，好像快要掉下來了。'];
document.addEventListener('click', e => {
  const b = e.target.closest('#stw [data-x5]'); if (!b) return; e.stopPropagation();
  if (X5.busy) return;
  x5Wake(); try { music.chime(X5.n + 1); } catch (err) {}
  x5Load().then(ok => { if (ok) X25.preload(); });   // 第一下就開始抓，掉下來的時候大概就好了
  X5.n++;
  if (X5.n < 3){ b.classList.remove('n0', 'n1', 'n2'); void b.offsetWidth; b.classList.add('n' + X5.n); x5Cap(b, X5_TAP[X5.n]); try { if (navigator.vibrate && !REDUCE) navigator.vibrate(8); } catch (err) {} return; }
  X5.n = 0; x5Fall(b);
}, true);
// 星星下面的小字（提示固定在最上面會蓋住星星，所以自己放一塊）
let x5CapT = 0;
function x5Cap(b, text){
  const p = b.parentNode; p.querySelectorAll('.x5-cap').forEach(e => e.remove()); clearTimeout(x5CapT); if (!text) return;
  const e = document.createElement('span'); e.className = 'x5-cap'; e.setAttribute('role', 'status'); e.textContent = text; e.style.top = `calc(${b.style.top} + ${(b.offsetHeight * .5).toFixed(0)}px)`; p.appendChild(e); x5CapT = setTimeout(() => e.remove(), 4200);
}
const x5Wait = ms => new Promise(r => setTimeout(r, ms));
// 掉下來：彈一下，皮蛋跑過來叼走
async function x5Fall(b){
  const box = $('#stw'), sc = box && box.querySelector('.stw-in .stw-scene'), G = X5.geo; if (!sc || !G){ x5Play(); return; }
  X5.busy = true; x5Cap(b, '');
  if (REDUCE || !b.animate){ b.style.visibility = 'hidden'; x5Play(); return; }
  const R = sc.getBoundingClientRect(), B = box.getBoundingClientRect(), pc = v => v.toFixed(2) + '%', gy = (G.wy + (G.H - G.wy) * .80) / G.H * 100, w = G.sr * 3.4, up = v => gy - w * .30 * 100 / G.H - v, T = r => `translate(-50%,-50%) rotate(${r}deg)`;
  const lay = document.createElement('div'); lay.className = 'x5-lay'; lay.style.cssText = `left:${(R.left - B.left).toFixed(1)}px;top:${(R.top - B.top).toFixed(1)}px;width:${R.width.toFixed(1)}px;height:${R.height.toFixed(1)}px`;
  lay.innerHTML = `<span class="stw-idoll dfit x5-dog run" style="left:-14%;top:${pc(gy)};${dollKCss('dog')}">${dollPic('dog')}</span><span class="x5-fs" style="left:50%;top:${pc(G.top / G.H * 100)};width:${pc(w)};transform:${T(32)}">${x5Star()}</span>`;
  box.appendChild(lay); X5.lay = lay; b.style.visibility = 'hidden';
  const st = lay.querySelector('.x5-fs'), dog = lay.querySelector('.x5-dog'), t0 = G.top / G.H * 100, go = (el, k, d, o) => el.animate(k, Object.assign({duration: d, fill: 'forwards', easing: 'linear'}, o)).finished.catch(() => {});
  await go(st, [{left: '50%', top: pc(t0), transform: T(32), easing: 'cubic-bezier(.45,0,.95,.55)'}, {left: '59%', top: pc(up(0)), transform: T(410), offset: .5, easing: 'cubic-bezier(.15,.6,.5,1)'}, {left: '65%', top: pc(up(9)), transform: T(500), offset: .68, easing: 'cubic-bezier(.5,0,.85,.5)'}, {left: '71%', top: pc(up(0)), transform: T(560), offset: .86, easing: 'ease-out'}, {left: '73%', top: pc(up(0)), transform: T(576)}], 1250);
  try { music.chime(2); } catch (e) {}
  for (let i = 0; i < 9; i++){ const p = document.createElement('i'); p.className = 'x5-pf'; const a = (i / 8 - .5) * 2.6; p.style.left = '73%'; p.style.top = pc(gy); lay.appendChild(p); p.animate([{transform: 'translate(-50%,-50%) scale(.3)', opacity: .95}, {transform: `translate(calc(-50% + ${(Math.sin(a) * 260).toFixed(0)}%),calc(-50% - ${(Math.cos(a) * 220).toFixed(0)}%)) scale(1)`, opacity: 0}], {duration: 620, easing: 'ease-out', fill: 'forwards'}); }
  // 場景裡原本就有皮蛋的話，先藏起來，不要變成兩隻
  const own = sc.querySelector('.stw-idoll[data-d="dog"]'); if (own) own.style.visibility = 'hidden';
  await x5Wait(260); await go(dog, [{left: '-14%'}, {left: '58%'}], 950, {easing: 'cubic-bezier(.3,.2,.5,1)'}); dog.classList.remove('run');
  const say = document.createElement('span'); say.className = 'x5-say'; say.textContent = '汪！'; say.style.left = '58%'; say.style.top = `calc(${pc(gy)} - ${(R.width * .21 * .95).toFixed(0)}px)`; lay.appendChild(say); try { music.chime(1); } catch (e) {}
  const mouth = gy - 6.5 * 100 / G.H; await go(st, [{left: '73%', top: pc(up(0)), transform: T(576)}, {left: '67%', top: pc(mouth), transform: T(560) + ' scale(.72)'}], 320, {easing: 'ease-out'}); await x5Wait(420); say.remove();
  dog.classList.add('run'); go(st, [{left: '67%', top: pc(mouth), transform: T(560) + ' scale(.72)'}, {left: '125%', top: pc(mouth), transform: T(590) + ' scale(.72)'}], 760, {easing: 'cubic-bezier(.5,0,.8,.7)'}); await go(dog, [{left: '58%'}, {left: '116%'}], 760, {easing: 'cubic-bezier(.5,0,.8,.7)'});
  x5Play();
}
function x5Reset(){ X5.busy = false; X5.n = 0; if (X5.lay){ X5.lay.remove(); X5.lay = null; } try { if (typeof stwIn !== 'undefined' && stwIn === 'xtree' && stwOpenNow()) stwInPaint(); } catch (e) {} }

/* ---------- 放短片 ---------- */
const x5Orn = () => { try { return Object.assign({}, xmData().o); } catch (e) { return {}; } };
const x5Opt = () => { const n = x5Name(); return {orn: x5Orn(), plate: [`${n || '薯餅'}的小窩`, x5Date()], to: n ? `給${n}` : '給你', sub: x5Date().replace('・', '　')}; };
async function x5Play(again){
  if (X5.play || (typeof NY !== 'undefined' && NY.play)) return; X5.play = true; X5.first = !scHas('xstar'); X5.put = false; let r = false;
  const ok = x5Slow('皮蛋跑去哪裡了……'), has = await x5Load(); ok();
  try { r = has ? await X25.play(Object.assign(x5Opt(), {btns: x5Btns(), end: x5Got, done: x5Done})) : has; } catch (e) { console.info('[x25in] 短片沒放成', e); }
  X5.play = false; if (r) return;
  x5Reset(); if (r === null && has) return;   // 載入的時候自己按了跳過
  if (r === null || (has && X25.why === 'net')) toast('網路不太穩，等一下再點一次星星'); else x5Plain();
}
// 看完：記下來、送水晶球
function x5Got(){
  try {
    if (!x5Rec()) S.album.x25 = {d: todayStr(), n: x5DayN()};
    if (!scHas('xstar')) scData().xstar = todayStr();
    if (!FURN_OWN[X5_ID]){ FURN_OWN[X5_ID] = 1; if (typeof newFurnAdd === 'function') newFurnAdd(X5_ID); if (typeof renderTray === 'function') renderTray(); }
    save();
  } catch (e) { console.info('[x25in] 沒記到', e); }
}
function x5Done(){
  x5Reset(); if (!X5.first || !scHas('xstar')) return; X5.first = false;
  setTimeout(() => { scMsg(SC_EGGS.xstar[2] + '（記在小發現裡了）'); if (!X5.put) setTimeout(() => toast('聖誕水晶球放在收納架的「紀念」裡'), 5300); }, X5.put ? 6200 : 900);
}
const x5Btns = () => [[x5At() ? '回小窩看水晶球' : '把水晶球帶回小窩', x5Home, 1], ['存成照片', x5Photo], ['再看一次', x5Again]];
function x5Again(){ X5.put = false; X25.close(true); setTimeout(() => x5Play(true), 160); }
// 沒有 WebGL：看紙條，水晶球照樣送
function x5Plain(){
  const first = !scHas('xstar'); x5Got();
  openSheet(`<div class="hd">${SC_ICON}<span>星星掉下來的地方，有一張紙條</span></div><div class="er-box"><p class="x5-note">每天都是你來小窩，找我們玩。
今年，換我們去找你。
我們坐著禮物盒，一直飛、一直飛，飛到天空的最上面。
天空是硬的，摸起來涼涼的，外面有光。
原來是你呀。

聖誕快樂。
薯餅、皮蛋、龍龍、鴨比、彈跳豬
史努比、蛋黃哥、火腿、貓咪老師</p><p class="bk-note">這台裝置放不出立體的短片。用新一點的手機或電腦打開小窩，再點一次樹頂的星星就看得到。</p></div>`);
  if (first) setTimeout(() => toast('聖誕水晶球放在收納架的「紀念」裡'), 1200);
}

/* ---------- 帶回小窩 ---------- */
const x5At = () => { for (const r of Object.keys(home)) if (home[r] && Array.isArray(home[r].items)){ const it = home[r].items.find(i => i && i.kind === 'furn' && i.id === X5_ID); if (it) return [r, it]; } return null; };
const X5_SPOT = [[62, 88], [38, 88], [50, 93], [72, 92], [28, 92], [80, 84], [20, 84], [60, 72], [40, 72], [86, 94], [14, 94]];
function x5Put(){
  const has = x5At(); if (has) return has;
  const L = home.living && home.living.items; if (!L || L.length >= 300) return null;
  const f = FURN[X5_ID], half = f.w / 2, ok = ([x, y]) => !L.some(o => { if (!o || o.sit) return false; if (o.kind === 'furn'){ const q = FURN[o.id]; if (!q || q.wall || q.floor) return false; const w = sizeOf(o)[0] / 2; return Math.abs(o.x - x) < w + half - 1 && Math.abs(o.y - y) < 8; } return Math.abs(o.x - x) < half + 5 && Math.abs(o.y - y) < 5; });
  const [x, y] = X5_SPOT.find(ok) || X5_SPOT[0], it = {uid: uid++, kind: 'furn', id: X5_ID, x, y, sit: null, seat: 0};
  L.push(it); if (typeof newFurnDel === 'function') newFurnDel(X5_ID); save(); return ['living', it];
}
// 回家以後大家裝傻
const X5_FIB = {sloth: '我們剛剛真的有在睡覺喔。', dog: '汪……呼……', dino: '吼。我睡得很好。', platy: '嗯，大家都睡得很熟。', moodeng: '我才沒有飛！！',
  snoopy: '作家整晚都在寫稿，哪裡都沒去。', egg: '我真的在睡。', piggy: '計畫沒有漏洞啦。……什麼計畫。', nyanko: '餅乾不是本大爺吃的。'};   // 薯餅先講，另一隻每次不一樣
function x5Home(){
  x5Got(); const at = x5Put(); X5.put = !!at; X25.close(); if (!at){ toast('客廳放滿了，水晶球先放在收納架的「紀念」裡'); return; }
  setTimeout(() => {
    try {
      const sh = $('#sheet'); if (sh) sh.hidden = true; if (stwOpenNow()) stwClose(true); if (typeof setPage === 'function') setPage('room');
      if (typeof renderTray === 'function') renderTray(); const far = roomId !== at[0]; if (far) goRoom(at[0]); else render();
      setTimeout(() => {
        if (roomId !== at[0]) return; const el = room.querySelector(`.it[data-u="${at[1].uid}"]`); if (el){ el.classList.add('x5-new'); setTimeout(() => el.classList.remove('x5-new'), 2400); } try { music.chime(4); } catch (e) {}
        const ds = items.filter(i => i.kind === 'doll' && X5_FIB[i.id] && !i.guest).map(i => [i.id === 'sloth' ? -1 : Math.random(), i]).sort((a, b) => a[0] - b[0]).slice(0, 2).map(q => q[1]); ds.forEach((d, i) => setTimeout(() => { try { if (items.includes(d) && page === 'room') say(d, X5_FIB[d.id]); } catch (e) {} }, 1300 + i * 2300));
      }, far ? 1000 : 400);
    } catch (e) { console.info('[x25in] 回家', e); }
  }, 500);
}

/* ---------- 存成照片：把現在這一格放進小窩的相框 ---------- */
let x5Shot = false;
async function x5Photo(){
  if (x5Shot || !X25.on) return; x5Shot = true;
  try {
    const im = X25.shot(), n = x5Name(), t1 = '聖誕快樂', t2 = `${n || '薯餅'}的小窩・聖誕水晶球`, r = x5Rec(), t3 = (r ? r.d : todayStr()).replace(/-/g, '.'); await cvFonts([t1, t2, t3]);
    const c = document.createElement('canvas'); const Q = 1.5; c.width = PH.W * Q; c.height = PH.H * Q; const x = c.getContext('2d'), by = PH.pad + PH.ph, k = Math.max(PH.pw / im.width, PH.ph / im.height), pt = window.PAPER ? window.PAPER.tone() : null;
    x.scale(Q, Q); x.fillStyle = '#fffdf8'; x.fillRect(0, 0, PH.W, PH.H); x.save(); x.beginPath(); x.rect(PH.pad, PH.pad, PH.pw, PH.ph); x.clip(); x.imageSmoothingQuality = 'high'; x.drawImage(im, PH.pad + (PH.pw - im.width * k) / 2, PH.pad + (PH.ph - im.height * k) / 2, im.width * k, im.height * k); x.restore();
    x.strokeStyle = 'rgba(107,45,74,.08)'; x.lineWidth = 2; x.strokeRect(PH.pad, PH.pad, PH.pw, PH.ph); const font = (w, z, t) => `${w} ${z}px ${cvFam(t, 'head')}`;
    x.textBaseline = 'alphabetic'; x.textAlign = 'left'; x.fillStyle = pt ? pt.a1d : '#e14f93'; x.font = font(900, 42, t1); x.fillText(t1, PH.pad + 6, by + 66); x.fillStyle = pt ? '#5a5c78' : '#a8708c'; x.font = font(800, 26, t2); x.fillText(t2, PH.pad + 8, by + 110); x.textAlign = 'right'; x.fillStyle = pt ? '#23264a' : '#6b2d4a'; x.font = font(900, 28, t3); x.fillText(t3, PH.W - PH.pad - 8, by + 96);
    if (await photoPreview({canvas: c, dolls: [], guests: [], skipped: [], name: '聖誕水晶球'}, {})) photoRecord(Object.keys(X5_FIB).filter(d => DOLL_N[d]), []);   // 九隻都在裡面
  } catch (e) { console.info('[x25in] 沒拍成', e); toast('沒拍成，再試一次'); }
  x5Shot = false;
}

/* ---------- 家具：聖誕水晶球 ----------
   紙雕：木頭底座、金色的邊、玻璃球；裡面是晚上的小窩、大聖誕樹、紅色禮物盒。雪一直慢慢下。顏色跟旋轉音樂盒同一套（js/xphono.js 的 mbTone） */
// 球裡面：晚上的天空、小窩、大聖誕樹、禮物盒、雪（關燈時也用這一塊，疊在暗暗的房間上面發光）
function x5Ball(T, K){
  const {sh, L} = K, P = T.C, sky = mbMix('#3f4f86', P.rug || '#b9bde0', .12), skyL = mbMix(sky, '#ffffff', .13), sn = T.snow, snB = mbMix(sn, sky, .22), g = 'x5b' + (++X5.id);
  const seg = (y, d) => { const h = Math.sqrt(25 * 25 - (y - 30) ** 2); return `M${(32 - h).toFixed(2)} ${y}${d(h)}A25 25 0 0 1 ${(32 - h).toFixed(2)} ${y}z`; };
  const tree = (x, y, h) => sh(mbPine(x, y, h), .4) + mbPine(x, y, h)(T.pine), halo = (x, y, r) => `<circle class="x5f-g" cx="${x}" cy="${y}" r="${r}" fill="url(#${g})"/>`;
  return `<defs><radialGradient id="${g}"><stop offset="0" stop-color="#ffe9a8" stop-opacity=".9"/><stop offset=".4" stop-color="#ffd97a" stop-opacity=".38"/><stop offset="1" stop-color="#ffd97a" stop-opacity="0"/></radialGradient></defs>`
    + `<circle cx="32" cy="30" r="25" fill="${sky}"/><circle cx="32" cy="27" r="19" fill="${skyL}" opacity=".55"/>`
    + [[17, 19, .5], [24, 12, .45], [46, 15, .5], [51, 24, .4], [13.500, 27, .4], [39, 9.500, .4]].map(([x, y, r]) => mbC(x, y, r)(T.goldL)).join('')
    // 後面的小樹、雪地
    + tree(16.500, 41, 8) + tree(49.500, 41, 9) + tree(43.500, 40, 6.500) + mbP(seg(40, h => `Q${32 - h * .5} 36.200 32 38.600T${(32 + h).toFixed(2)} 40`))(snB)
    // 小窩：奶油色的牆、雪做的屋頂、亮亮的窗戶
    + L(mbR(15.500, 33.500, 11, 9.500, .8), T.panel, .4) + L(mbP('M13.200 34.600L21 27.200L28.800 34.600z'), sn, .4) + halo(18.850, 37.950, 5) + mbR(17.200, 36.300, 3.300, 3.300, .5)(T.warm) + mbR(22.300, 36.600, 2.900, 6.400, .7)(T.body)
    // 大聖誕樹、燈、最上面那顆星星
    + mbR(35, 42.500, 2.200, 3.500, .4)(T.edge) + sh(mbPine(36.100, 43.600, 25), .6) + mbPine(36.100, 43.600, 25)(T.pine) + mbP('M36.100 18.600L36.100 43.600H48.100L41.600 36.600H44.700L40 29.600H42.900z')(T.pineD).replace('/>', ' opacity=".28"/>')
    + [[33.500, 28, '#ff8a66'], [38.800, 30.500, T.gold], [31.300, 34.800, '#8fc6ff'], [36.500, 36.400, '#ff8a66'], [41.500, 38, T.gold], [29.500, 41, T.gold], [35.400, 41.600, '#8fc6ff'], [43.400, 41.600, '#ff8a66']].map(([x, y, c]) => mbC(x, y, .95)(c)).join('')
    + halo(36.100, 17.400, 9) + L(mbStar(36.100, 17.600, 3.700, 1.650), T.gold, .3)
    // 前面的雪地、紅色禮物盒
    + mbP(seg(45.500, h => `Q${(32 - h * .4).toFixed(2)} 43 34 44.600T${(32 + h).toFixed(2)} 45.500`))(sn)
    + L(mbR(43.500, 41.200, 7, 5.600, .7), '#d9483b', .4) + mbR(46.300, 41.200, 1.400, 5.600)(T.gold) + L(mbR(42.900, 39.800, 8.200, 2, .6), '#e2574a', .2) + mbP('M47 39.900q-2.800-3-3.200-.9-.1 1.100 3.200.9zM47 39.900q2.800-3 3.200-.9.1 1.100-3.200.9z')(T.gold)
    // 雪
    + [[14, 22, .75, 0], [20, 15, .6, 1.2], [27, 20, .8, 2.3], [31, 13.500, .6, 3.4], [41, 14, .75, .7], [46, 22, .6, 1.9], [50, 25, .75, 2.9], [23, 28, .55, 4.1], [43, 27, .55, 3.7], [15.500, 25, .55, 2.6]].map(([x, y, r, d]) => `<circle class="x5f-s" cx="${x}" cy="${y}" r="${r}" fill="#fff" style="animation-delay:-${d}s"/>`).join('');
}
function x5SVG(){
  const T = mbTone(), K = mbKit(T), {sh, L} = K;
  return `<ellipse cx="32" cy="72.4" rx="25" ry="2.2" fill="${T.ink}" opacity=".12"/>`
    // 底座：木頭、上面一圈金邊、一塊牌子
    + sh(mbP('M13.500 55H50.500L54.500 69a3 3 0 0 1-3 3.300H12.500a3 3 0 0 1-3-3.300z'), .5) + mbP('M13.500 55H50.500L54.500 69a3 3 0 0 1-3 3.300H12.500a3 3 0 0 1-3-3.300z')(T.body) + mbP('M10.200 66.600H53.800L54.500 69a3 3 0 0 1-3 3.300H12.500a3 3 0 0 1-3-3.300z')(T.edge)
    + L(mbR(20.500, 59.600, 23, 6.800, 2), T.goldD, .3) + mbR(21.300, 60.400, 21.400, 5.200, 1.500)(T.gold) + mbR(25, 62.200, 14, 1.500, .75)(T.edge)
    + x5Ball(T, K)
    // 玻璃：邊、左上角的反光；球跟底座中間一圈金邊
    + `<circle cx="32" cy="30" r="24.300" fill="none" stroke="#fff" stroke-width="1.400" opacity=".5"/><path d="M12.800 24.500A20.500 20.500 0 0 1 23 11.600" fill="none" stroke="#fff" stroke-width="2.400" stroke-linecap="round" opacity=".85"/><circle cx="12.600" cy="29.600" r="1.200" fill="#fff" opacity=".85"/>`
    + L(mbR(12, 51.800, 40, 4.600, 2.300), T.gold, .4) + mbR(12, 54.600, 40, 1.800, .9)(T.goldD);
}
Object.assign(FURN, {[X5_ID]: {room: 'living', season: 'x25', adv: '聖誕節那幾天，去市集的大聖誕樹找找看', name: '聖誕水晶球', vb: [64, 75], w: 17, svg: x5SVG}});   // adv：還沒拿到之前不列出來（js/room.js 的 furnShown），名字才不會先說出去
if (typeof TRAY_SEASON !== 'undefined') TRAY_SEASON.x25 = '聖誕節';
if (typeof SEASON_FURN !== 'undefined' && !SEASON_FURN.includes(X5_ID)) SEASON_FURN.push(X5_ID);
{ const prev = trayHow; trayHow = function(kind, id){ return kind === 'furn' && id === X5_ID ? ['第二十五個', FURN[X5_ID].adv] : prev.apply(this, arguments); }; }
// 晚上：旁邊一小圈光。關燈時球裡面自己亮著（疊在房間變暗的那一層上面，跟 js/furnlight.js 的小帳篷一樣的做法）
if (typeof renderGlow === 'function'){ const prev = renderGlow; renderGlow = function(){
    prev.apply(this, arguments);
    try {
      const L = items.filter(i => i.kind === 'furn' && i.id === X5_ID), keep = new Set();
      L.forEach(l => {
        const [w, h] = sizeOf(l), y = roomY(l.y), g = document.createElement('div'); g.className = 'glow x5-gl'; g.style.left = l.x + '%'; g.style.top = (y - .6 * h) + '%'; room.appendChild(g);
        const u = String(l.uid); keep.add(u); let e = room.querySelector(`:scope > .x5-lit[data-u="${u}"]`); if (!e){ e = document.createElement('div'); e.className = 'x5-lit'; e.dataset.u = u; e.setAttribute('aria-hidden', 'true'); const T = mbTone(); e.innerHTML = `<svg viewBox="0 0 64 75">${x5Ball(T, mbKit(T))}</svg>`; room.appendChild(e); }
        e.style.left = l.x + '%'; e.style.top = y + '%'; e.style.width = w + '%';
        // 有娃娃或家具站在前面：球裡面的光就不要疊上去（疊在最上面會透過牠），只留旁邊那一圈
        e.style.display = items.some(o => { if (o === l || o.y <= l.y || (o.kind === 'furn' && FURN[o.id] && (FURN[o.id].floor || FURN[o.id].wall))) return false; const [ow, oh] = sizeOf(o); return Math.abs(o.x - l.x) < (ow + w) * .4 && roomY(o.y) - oh < y - h * .15; }) ? 'none' : '';
      });
      room.querySelectorAll(':scope > .x5-lit').forEach(e => { if (!keep.has(e.dataset.u)) e.remove(); });
    } catch (e) { console.info('[x25in]', e); }
  }; }
// 比 js/main.js 晚定義，擺在房間裡的先被收著：現在放回去（js/room.js，跟旋轉音樂盒一樣）
if (typeof roomUnquarantine === 'function') try { roomUnquarantine(); } catch (e) { console.info('[x25in]', e); }
// 點一下：打開立體的水晶球
async function x5Globe(){
  if (X5.play || (typeof NY !== 'undefined' && NY.play) || (x5Has() && X25.on)) return; X5.play = true; let r = false;
  const ok = x5Slow('水晶球正在亮起來……'), has = await x5Load(); ok();
  try { r = has ? await X25.globe(Object.assign(x5Opt(), {btns: [['存成照片', x5Photo, 1], ['再看一次短片', x5Again]]})) : has; } catch (e) { console.info('[x25in]', e); }
  X5.play = false; if (r === null && has) return; if (r === null || (has && !r && X25.why === 'net')) toast('網路不太穩，水晶球等一下再打開'); else if (!r) toast('這台裝置打不開立體的水晶球');
}
{ const prev = typeof onFurnTap === 'function' ? onFurnTap : null;
  onFurnTap = function(it){ if (it && it.id === X5_ID && !VISIT){ x5Wake(); x5Globe(); return true; } return prev ? prev(it) : false; }; }
