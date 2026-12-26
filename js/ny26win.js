/* ================= 起霧的窗戶（1203-168，2026-12-27） =================
   跨年短片的入口：客廳的窗戶起霧，上面有手指畫的圖。點下去是這一檔，放大的窗戶蓋住房間，用手指把霧擦掉。
   還沒看過：擦到六成 → 外面九隻在雪地裡等 → 皮蛋鼻子貼玻璃「汪！」→ 一隻一隻往鎮上走，薯餅最後，回頭看你 → 暗下來 → ny26Open()。
   看過了：圖換成十個都在框裡，擦著玩就好，外面剩腳印；要重看按下面的按鈕。
   什麼時候起霧、房間裡那扇小的怎麼畫，在 js/ny26in.js。這一檔點了窗戶才抓。擦過的地方只記在記憶體（NYW.st），不進存檔。
   外面的娃娃是 img/ny26/out.webp（tools/ny26_out.py 拼的）；一張圖放在一個 SVG 裡，座標跟窗戶一樣（80×62，玻璃是 8,8～72,50）。 */
const NYWIN = (() => {
  const SHEET = 'img/ny26/out.webp', SW = 1024, SH = 557, AT = {sloth0:[0,0,185,150],sloth1:[189,0,125,150],egg0:[318,0,122,150],egg1:[444,0,108,150],dog0:[556,0,136,150],dog1:[696,0,235,150],nyanko0:[0,154,109,150],nyanko1:[113,154,103,150],dino0:[220,154,158,150],dino1:[382,154,200,150],piggy0:[586,154,122,150],piggy1:[712,154,198,150],platy0:[0,308,183,150],platy1:[187,308,332,150],snoopy0:[523,308,88,93],moodeng0:[615,308,94,63],nose:[713,308,226,249]};
  // 站的位置（x、腳底 y）、高度、往鎮上走的順序和速度。前面的後畫
  const WHO = [['dino', 26, 41.400, 7.400, 4, 9], ['platy', 37, 40.600, 4.400, 2, 9.200], ['moodeng', 55, 40.200, 6, 2, 9.600], ['snoopy', 66, 41.600, 8.400, 0, 9.200], ['egg', 46, 43, 5.600, 1, 8.800], ['dog', 63, 48, 6.200, 1, 8.800], ['piggy', 34.500, 47.600, 4.400, 3, 9.800], ['nyanko', 54, 48.800, 5.600, 2, 8.800], ['sloth', 22.500, 48, 8, 4.5, 6.600]];
  const GX = 8, GY = 8, GW = 64, GH = 42, NEED = .6, BR = 5.6, ease = t => t < .5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2, cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const CSS = `
.nyw{position:absolute;inset:0;z-index:690;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;overflow:hidden;background:linear-gradient(color-mix(in srgb,var(--p-wall,#39406a) 80%,transparent),color-mix(in srgb,var(--p-wall,#39406a) 80%,transparent)),var(--p-fiber,none),var(--p-wall,#39406a);touch-action:none;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent;opacity:0;transition:opacity .35s;outline:0}
.nyw.on{opacity:1}.nyw::before{content:"";position:absolute;inset:0;background:radial-gradient(60% 46% at 50% 44%,color-mix(in srgb,var(--p-sun,#ffd36e) 20%,transparent),transparent);pointer-events:none}
.nyw-w{position:relative;width:min(94%,calc((100% - 0px)),calc((var(--h,800px) - 190px)*1.29),860px);aspect-ratio:80/62;flex:none;filter:drop-shadow(0 8px 0 rgba(18,21,42,.2))}
.nyw-w>svg{position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none;overflow:visible}.nyw-g{position:absolute;left:10%;top:12.903%;width:80%;height:67.742%;overflow:hidden;border-radius:1.2%/1.8%}
.nyw-g>*{position:absolute;inset:0;width:100%;height:100%;display:block}.nyw-g canvas{touch-action:none;cursor:grab}.nyw-g canvas:active{cursor:grabbing}
.nyw-say{position:absolute;left:58%;top:22%;padding:7px 16px 8px;border-radius:16px;background:#fffaf0;color:#23264a;font-family:var(--f-say,inherit);font-size:clamp(18px,4.4cqmin,30px);line-height:1.4;font-weight:700;box-shadow:0 3px 0 rgba(12,14,34,.28);opacity:0;transform:scale(.6);transform-origin:70% 100%;transition:transform .28s cubic-bezier(.3,1.6,.5,1),opacity .16s;pointer-events:none}
.nyw-say::after{content:"";position:absolute;left:66%;bottom:-6px;width:12px;height:12px;background:inherit;transform:rotate(45deg);border-radius:2px;box-shadow:3px 3px 0 rgba(12,14,34,.18)}.nyw-say.on{opacity:1;transform:none}
.nyw-f{position:relative;min-height:52px;display:flex;align-items:center;justify-content:center;gap:12px}.nyw-h{color:var(--p-ink,#23264a);background:var(--p-paper,#fbf6ea);border-radius:14px;padding:10px 18px 11px;font:800 15px/1.4 var(--f-body,inherit);box-shadow:0 3px 0 rgba(18,21,42,.22);transition:opacity .3s}.nyw-h.off{opacity:0}
.nyw-f button{border:0;border-radius:14px;padding:12px 20px 13px;min-height:46px;background:var(--p-a1,#ff8a66);color:#23264a;font:800 15px/1.4 var(--f-body,inherit);box-shadow:0 4px 0 rgba(18,21,42,.26);cursor:pointer}.nyw-f button:active{transform:translateY(2px);box-shadow:0 2px 0 rgba(18,21,42,.26)}
.nyw-f .nyw-all:not(.show):not(:focus-visible){position:absolute;width:1px;height:1px;min-height:0;padding:0;overflow:hidden;clip-path:inset(50%)}
.nyw button:focus-visible{outline:3px solid var(--p-sun,#ffd36e);outline-offset:3px}
.nyw-x{position:absolute;right:12px;top:calc(12px + env(safe-area-inset-top,0px));width:44px;height:44px;border:0;border-radius:14px;background:var(--p-paper,#fbf6ea);color:#23264a;display:grid;place-items:center;cursor:pointer;z-index:3;box-shadow:0 3px 0 rgba(18,21,42,.26);transition:opacity .3s}
.nyw-k{position:absolute;inset:0;background:#070914;opacity:0;pointer-events:none;transition:opacity .9s;z-index:4}.nyw.dark .nyw-k{opacity:1;pointer-events:auto}.nyw.dark .nyw-x{opacity:0}
@media (max-height:520px){.nyw{gap:8px}.nyw-w{width:min(94%,calc((var(--h,390px) - 84px)*1.29))}.nyw-f{min-height:46px}}
@media (prefers-reduced-motion:reduce){.nyw,.nyw-say{transition-duration:.01s}}`;
  let N = null, art = null;
  const load = () => art || (art = new Promise(r => { const i = new Image(); i.onload = () => r(true); i.onerror = () => { art = null; r(false); }; i.src = SHEET; }));
  const spr = (k, w, h) => { const [x, y, a, b] = AT[k]; return `<svg class="k-${k.slice(-1)}" x="${-w / 2}" y="${-h}" width="${w}" height="${h}" viewBox="${x} ${y} ${a} ${b}"><image href="${SHEET}" width="${SW}" height="${SH}"/></svg>`; };
  const SLED = '<g id="nyw-sled"><path d="M-8.600 0H7q2.800 0 2.800-3.200" fill="none" stroke="#b5493c" stroke-width="1.100" stroke-linecap="round"/><path d="M-5.400-.2v-2.600M4-.2v-2.600" stroke="#b5493c" stroke-width=".9"/><rect x="-9" y="-4.200" width="16.400" height="1.700" rx=".6" fill="#c98f56"/><rect x="-9" y="-2.900" width="16.400" height=".5" rx=".2" fill="#8a5a45" opacity=".6"/></g>';

  // 外面：自己畫天空和雪地，不用窗戶原本那一張（跨年晚上那張有煙火，這裡還不能先看到）
  function scene(night, seen){
    const C = night ? {s0: '#1f2a55', s1: '#3b477f', far: '#2f3a69', sn0: '#c3cfec', sn1: '#e6edfb', sn2: '#f6f9ff', roof: '#f2f6ff', h: ['#4b4a86', '#5d5794', '#544f8d'], lit: '#ffd75e', tree: '#2c5a63', tree2: '#3a6f76', ink: '#12152a'} : {s0: '#a9c8ea', s1: '#d9e8f6', far: '#a9bcd8', sn0: '#d3def1', sn1: '#eaf0fa', sn2: '#fbfdff', roof: '#ffffff', h: ['#d98b72', '#e0a878', '#8fa6c9'], lit: '#fff1b8', tree: '#4c8a80', tree2: '#66a294', ink: '#23264a'};
    const house = (x, y, s, i) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-2 0v-3.400L0-5.400 2-3.400V0z" fill="${C.h[i % 3]}"/><path d="M-2.500-3.100L0-5.800 2.500-3.100 2-2.900 0-4.900-2-2.900z" fill="${C.roof}"/><rect x="-.65" y="-2.400" width="1.300" height="1.300" rx=".2" fill="${C.lit}"/></g>`;
    const tree = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-.5" y="-1.200" width="1" height="1.400" fill="#6b4636"/><path d="M-3.200-1L0-6l3.200 5z" fill="${C.tree}"/><path d="M-2.500-3.800L0-8.600l2.500 4.800z" fill="${C.tree2}"/><path d="M-1.250-6.200L0-8.600l1.250 2.400q-.6.500-1.250 0t-1.250 0z" fill="${C.roof}"/></g>`;
    const foot = seen ? [[20, 47.6], [24, 46.7], [28, 47.3], [32, 46.4], [36, 47], [40, 46.1], [44, 46.6], [48, 45.6], [52, 45.9], [56, 44.8], [60, 44.9], [64, 43.8], [68, 43.7]].map(([x, y], i) => `<ellipse cx="${x}" cy="${y}" rx=".85" ry=".42" fill="${C.ink}" opacity=".16"/>` + (i % 2 ? `<ellipse cx="${x + 1.6}" cy="${y - 3}" rx=".6" ry=".3" fill="${C.ink}" opacity=".13"/>` : '')).join('') + `<path d="M22 44.500Q46 43.500 72 40.600M22 45.700Q46 44.700 72 41.700" stroke="${C.ink}" stroke-width=".45" opacity=".13" fill="none"/>` : '';
    return `<svg viewBox="${GX} ${GY} ${GW} ${GH}" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="nyw-s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.s0}"/><stop offset="1" stop-color="${C.s1}"/></linearGradient><radialGradient id="nyw-br"><stop offset=".35" stop-color="#eef3fd"/><stop offset="1" stop-color="#eef3fd" stop-opacity="0"/></radialGradient></defs><rect x="8" y="8" width="64" height="42" fill="url(#nyw-s)"/>`
      + (night ? '<circle cx="58" cy="17.500" r="4.600" fill="#ffe08a"/><circle cx="60.100" cy="15.900" r="4" fill="#27325f"/>' + [[22, 14], [30, 19], [38, 12], [46, 16], [67, 12], [34, 25], [68, 24]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i % 2 ? .32 : .46}" fill="#fff6de" opacity=".85"/>`).join('') : '')
      + `<path d="M8 34q9-6 19-3t18-3 27 2v12H8z" fill="${C.far}"/>${[[47, 34.6, .8], [51, 33.8, .95], [55.4, 34.4, .85], [59.6, 33.4, 1.05], [64, 34, .9], [68.2, 33.2, 1]].map((a, i) => house(...a, i)).join('')}${tree(20, 36.8, .9)}${tree(26.5, 35.6, .7)}${tree(43, 35, .6)}`
      + `<path d="M6 37q16-4 34-1.500t34-1.600V52H6z" fill="${C.ink}" opacity=".16" transform="translate(0 -.6)"/><path d="M6 37q16-4 34-1.500t34-1.600V52H6z" fill="${C.sn0}"/><path d="M6 41q20-3.400 36-1t32-2V52H6z" fill="${C.sn1}"/><path d="M6 46q22-2.600 38-.8t30-1.800V52H6z" fill="${C.sn2}"/>${foot}<g id="nyw-d"></g><g id="nyw-sn" fill="#fff"></g><g id="nyw-n"></g></svg>`;
  }

  /* ---------- 霧：一張畫布，擦過的地方挖掉 ---------- */
  function fogDraw(n){
    const c = n.cv, r = c.getBoundingClientRect(); if (!r.width) return; const d = Math.min(3, devicePixelRatio || 1), w = Math.round(r.width * d), h = Math.round(r.height * d); if (c.width !== w || c.height !== h){ c.width = w; c.height = h; }
    const g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, w, h); g.setTransform(w / GW, 0, 0, h / GH, -GX * w / GW, -GY * h / GH);
    const b = g.createLinearGradient(0, GY, 0, GY + GH); b.addColorStop(0, '#c4cfea'); b.addColorStop(.5, '#b9c6e6'); b.addColorStop(1, '#ccd7f0'); g.fillStyle = b; g.globalAlpha = .97; g.fillRect(GX, GY, GW, GH); g.fillStyle = '#e8eefb'; g.globalAlpha = .5; g.fill(new Path2D('M8 50V43q8-5 15-2t15 1 14-2 20 2v8z')); g.globalAlpha = .28; g.fill(new Path2D('M8 8h64v6q-14 4-26 1t-38 2z'));
    // 手指畫的線：先一條淡的寬線（玻璃上的水），再一條深的
    g.lineCap = g.lineJoin = 'round'; const p = new Path2D(n.seen ? NYW_AFTER : NYW_BEFORE); g.strokeStyle = '#8394c6'; g.globalAlpha = .55; g.lineWidth = 1.35; g.stroke(p); g.strokeStyle = '#3a4880'; g.globalAlpha = 1; g.lineWidth = .8; g.stroke(p);
    n.st.forEach(s => s.forEach((q, i) => rub(g, s[i - 1] || q, q))); n.dr.forEach(q => dripDraw(g, q));
  }
  const rub = (g, a, b) => { g.globalCompositeOperation = 'destination-out'; g.lineCap = 'round'; for (const [w, al] of [[BR * 2 + 1.6, .07], [BR * 2 + .4, .16], [BR * 2 - .8, 1]]){ g.globalAlpha = al; g.lineWidth = w; g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x + .001, b.y); g.stroke(); } g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; };
  const dripDraw = (g, q) => { g.globalCompositeOperation = 'destination-out'; g.globalAlpha = .85; g.lineCap = 'round'; g.lineWidth = q.w; g.beginPath(); g.moveTo(q.x, q.y); g.lineTo(q.x + .001, q.y + q.l * q.k); g.stroke(); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; };
  // 擦了多少：玻璃切成 2×2 的小格，窗簾蓋住的不算
  const cells = (() => { const L = []; for (let x = 17; x < 72; x += 2) for (let y = 9; y < 50; y += 2) L.push([x, y]); return L; })();
  function mark(n, a, b){ const k = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / 2)); for (let i = 0; i <= k; i++){ const x = a.x + (b.x - a.x) * i / k, y = a.y + (b.y - a.y) * i / k; cells.forEach(([p, q], j) => { if (Math.hypot(p - x, q - y) < BR) n.hit.add(j); }); } }
  function wipe(n, q, start){
    const s = start || !n.st.length ? (n.st.push([]), n.st[n.st.length - 1]) : n.st[n.st.length - 1], p = s[s.length - 1] || q; if (s.length && Math.hypot(q.x - p.x, q.y - p.y) < .5) return; s.push(q); const g = n.cv.getContext('2d'); rub(g, p, q); mark(n, p, q); n.go += Math.hypot(q.x - p.x, q.y - p.y); n.last = performance.now(); if (n.st.length > 400) n.st.splice(0, 0);
    if (n.go > 22 && n.dr.length < 14){ n.go = 0; n.dr.push({x: q.x + (Math.random() - .5) * 3, y: q.y + BR - 1, l: 3 + Math.random() * 6, w: .5 + Math.random() * .4, k: 0}); }
    n.h.classList.add('off'); squeak(q.x - p.x, q.y - p.y); if (!n.seen && !n.done && n.hit.size / cells.length >= NEED) finish(n);
  }

  /* ---------- 聲音：擦玻璃的沙沙聲、鼻子碰到玻璃。跟小窩的音效共用開關和音量 ---------- */
  let sq = null;
  function squeak(dx, dy){ try { if (!music.sfxOn()) return; const c = music.ctx(); if (!c || c.state !== 'running') return; if (!sq || sq.c !== c){ const o = music.sfxNode(.5, 1); if (!o) return; const b = c.createBuffer(1, c.sampleRate, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; const s = c.createBufferSource(), f = c.createBiquadFilter(), v = c.createGain(); s.buffer = b; s.loop = true; f.type = 'bandpass'; f.frequency.value = 1500; f.Q.value = .8; v.gain.value = 0; s.connect(f); f.connect(v); v.connect(o); s.start(); sq = {c, f, v, s}; } const t = c.currentTime, k = cl(Math.hypot(dx, dy) / 4, .2, 1); sq.f.frequency.setTargetAtTime(1100 + 900 * k, t, .04); sq.v.gain.cancelScheduledValues(t); sq.v.gain.setTargetAtTime(.10 * k, t, .02); sq.v.gain.setTargetAtTime(0, t + .07, .05); } catch (e) {} }
  const hush = () => { if (sq){ try { sq.s.stop(); } catch (e) {} sq = null; } };
  function bump(){ try { if (!music.sfxOn()) return; const c = music.ctx(), o = c && c.state === 'running' && music.sfxNode(.5, 1); if (!o) return; const t = c.currentTime + .01, a = c.createOscillator(), v = c.createGain(); a.frequency.setValueAtTime(190, t); a.frequency.exponentialRampToValueAtTime(90, t + .12); v.gain.setValueAtTime(.3, t); v.gain.exponentialRampToValueAtTime(.001, t + .2); a.connect(v); v.connect(o); a.start(t); a.stop(t + .22); } catch (e) {} }

  /* ---------- 演：霧散掉以後 ---------- */
  function dolls(n){
    n.g = n.el.querySelector('#nyw-d'); if (n.seen){ n.D = []; return; }
    n.g.innerHTML = `<g data-w="sled">${SLED}</g>` + WHO.map(([id, , , h]) => { const w = k => h * AT[k][2] / AT[k][3], s = AT[id + '1'] ? id + '1' : id + '0'; return `<g data-w="${id}"><ellipse class="sh" rx="${(w(id + '0') * .43).toFixed(2)}" ry=".8" fill="#12152a" opacity=".2"/><g class="b"><g class="f0">${spr(id + '0', w(id + '0'), h)}</g><g class="f1" display="none">${spr(s, w(s), h)}</g></g></g>`; }).join('');
    n.D = WHO.map(([id, x, y, h, o, v], i) => ({id, x, y, x0: x, y0: y, h, o, v, i, el: n.g.querySelector(`[data-w="${id}"]`), side: 0})); n.sled = n.g.querySelector('[data-w="sled"]'); const e = n.D.find(d => d.id === 'egg'); n.g.insertBefore(n.sled, e.el);
  }
  const face = (d, s) => { if (d.side === s) return; d.side = s; d.el.querySelector('.f0').setAttribute('display', s ? 'none' : ''); d.el.querySelector('.f1').setAttribute('display', s ? '' : 'none'); };
  const BARK = 1.0, BYE = 2.7, GO = 3.2;   // 鼻子貼上來、離開玻璃、出發（秒，霧散掉那一刻算起）
  function finish(n){
    n.done = true; n.t1 = performance.now(); n.h.classList.add('off'); n.all.classList.remove('show'); n.all.disabled = true; n.cv.style.transition = 'opacity ' + (still() ? .2 : .9) + 's'; n.cv.style.opacity = 0; try { music.chime(3); } catch (e) {}
    n.st0.textContent = '霧擦掉了。大家在雪地裡等，皮蛋把鼻子貼到玻璃上，汪了一聲，然後一起往鎮上走。'; if (still()){ setTimeout(() => N === n && dark(n), 2600); }
  }
  function step(n, now){
    const t = now / 1000, u = n.done && !still() ? (now - n.t1) / 1000 : -1; let alive = false;
    for (const q of n.dr) if (q.k < 1){ q.k = Math.min(1, q.k + .012); dripDraw(n.cv.getContext('2d'), q); }
    for (const d of n.D){
      let x = d.x0, y = d.y0, hop = 0, rot = 0, sx = 1, sy = 1; const idle = Math.sin(t * 1.7 + d.i * 1.9); if (!still()){ sy = 1 + .014 * idle; sx = 1 - .010 * idle; }
      const st = GO + d.o * .32, on = u - st, dog = d.id === 'dog';
      if (dog && u > .3 && u < BYE + 1) y += 14 * ease(cl((u - .3) / .4)) * (1 - ease(cl((u - BYE - .3) / .5)));   // 跑到玻璃前面：小的那隻先往下離開畫面
      if (on > -.35 && u > 0) face(d, 1);
      if (on > 0){
        const run = cl(on / .5) ** 2 * .5 * .5 + Math.max(0, on - .5); let dist = d.v * run;
        if (d.id === 'sloth'){ const stop = 23.500, D = Math.min(dist, stop); if (dist >= stop){ face(d, 0); if (!n.look) n.look = u; } dist = D; }
        x += dist; y -= Math.min(dist, 46) * .085; if (d.id !== 'egg' && !(d.id === 'sloth' && n.look)){ const ph = on * (d.id === 'sloth' ? 5.2 : 7.4) + d.i; hop = Math.abs(Math.sin(ph)) * (d.id === 'sloth' ? .35 : .8); rot = Math.sin(ph) * 2.600; }
      }
      d.x = x; d.y = y; d.el.setAttribute('transform', `translate(${x.toFixed(2)} ${y.toFixed(2)})`); d.el.querySelector('.b').setAttribute('transform', `translate(0 ${(-hop).toFixed(2)}) rotate(${rot.toFixed(2)}) scale(${sx.toFixed(3)} ${sy.toFixed(3)})`); if (x < 78) alive = true;
    }
    if (n.sled){ const e = n.D.find(d => d.id === 'egg'), g = n.D.find(d => d.id === 'dog'); n.sled.setAttribute('transform', `translate(${(e.x + .6).toFixed(2)} ${(e.y + 3.6).toFixed(2)})`); if (!n.rope){ n.rope = document.createElementNS('http://www.w3.org/2000/svg', 'path'); n.rope.setAttribute('fill', 'none'); n.rope.setAttribute('stroke', '#e8564a'); n.rope.setAttribute('stroke-width', '.45'); n.g.insertBefore(n.rope, e.el); } n.rope.setAttribute('opacity', Math.abs(g.y - g.y0 + (g.x - g.x0) * .085) < 1 ? 1 : 0); n.rope.setAttribute('d', `M${(e.x + 10.2).toFixed(2)} ${(e.y + .8).toFixed(2)}Q${((e.x + g.x) / 2 + 4).toFixed(2)} ${(g.y - .6).toFixed(2)} ${(g.x - 3).toFixed(2)} ${(g.y - 2).toFixed(2)}`); }
    // 皮蛋貼上玻璃
    if (u > .7 && u < BYE + .6){
      if (!n.nose){ const h = 27, w = h * AT.nose[2] / AT.nose[3]; n.nose = n.el.querySelector('#nyw-n'); n.nose.innerHTML = `<g class="p">${spr('nose', w, h)}</g><ellipse class="br" cx="57" cy="47" rx="10" ry="5" fill="url(#nyw-br)" opacity="0"/>`; }
      const a = cl((u - .7) / .4), b = cl((u - BYE) / .5), k = ease(a) * (1 - ease(b)), hit = Math.max(0, 1 - Math.abs(u - BARK - .12) / .16), p = n.nose.querySelector('.p'), br = n.nose.querySelector('.br'), say = u > BARK + .25 && u < BARK + 1.8, bark = say && u < BARK + .6 ? Math.sin((u - BARK - .25) / .35 * Math.PI) : 0;
      p.setAttribute('transform', `translate(57 ${(50 + 30 * (1 - k)).toFixed(2)}) scale(${(1 + .05 * hit + .03 * bark).toFixed(3)} ${(1 - .06 * hit + .05 * bark).toFixed(3)})`); br.setAttribute('opacity', (.7 * cl((u - BARK - .1) / .5) * (1 - cl((u - BYE - .1) / .5))).toFixed(3)); n.say.classList.toggle('on', say); if (u > BARK && !n.bk){ n.bk = 1; bump(); }
    } else if (n.nose && u > BYE){ n.nose.innerHTML = ''; n.nose = null; n.say.classList.remove('on'); }
    // 雪
    if (!still()) n.sn.forEach(f => { const y = GY + ((f.y + t * f.v) % (GH + 3)) - 1.5; f.el.setAttribute('cx', (f.x + Math.sin(t * .7 + f.p) * 1.2).toFixed(2)); f.el.setAttribute('cy', y.toFixed(2)); });
    if (!n.seen && !n.done && now - n.last > 9000) n.all.classList.add('show');
    if (u > 0 && !n.dk && ((n.look && u > n.look + 1.1) || u > GO + 11)) dark(n);
  }
  function loop(n){ if (N !== n) return; n.raf = requestAnimationFrame(now => { if (N !== n) return; try { if (!document.hidden) step(n, now); } catch (e) { console.info('[ny26win]', e); if (n.done) dark(n); return; } loop(n); }); }
  // 暗下來，換短片接手。短片的黑幕蓋上來以後才把窗戶收掉，中間不會閃回房間
  async function dark(n){
    if (n.dk) return; n.dk = true; n.el.classList.add('dark'); await new Promise(r => setTimeout(r, still() ? 200 : 950)); if (N !== n) return; NYW.st = []; NYW.on = false; ny26Open(); const t0 = performance.now(); while (N === n && NY.play && !(x5Has() && X25.on) && performance.now() - t0 < 30000) await new Promise(r => setTimeout(r, 80)); await new Promise(r => setTimeout(r, NY.play ? 700 : 0)); if (N === n) close(true);
  }

  /* ---------- 開、關 ---------- */
  async function open(back){
    if (N || VISIT || ny26Held()) return false; const ok = await load(); if (!ok){ toast('網路不太穩，等一下再點一次'); return true; } if (N || VISIT || ny26Held()) return false;
    if (!document.getElementById('nyw-css')){ const s = document.createElement('style'); s.id = 'nyw-css'; s.textContent = CSS; document.head.appendChild(s); }
    const night = isNight(), seen = !!ny26Rec(), win = NYW.bare(night), i = nywCut(win), el = document.createElement('div'), host = document.getElementById('screen'); el.className = 'nyw'; el.tabIndex = -1; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', '起霧的窗戶');
    el.innerHTML = `<div class="nyw-w"><svg viewBox="0 0 80 62" aria-hidden="true">${win.slice(win.indexOf('>') + 1, i)}</svg><div class="nyw-g">${scene(night, seen)}<canvas role="img" aria-label="${seen ? '窗戶上畫著十個人，都在框裡，旁邊多一顆星星' : '窗戶上畫著九個人在框裡，框外還有一個人'}"></canvas></div><svg viewBox="0 0 80 62" aria-hidden="true">${win.slice(i)}<div class="nyw-say">汪！</div></div><div class="nyw-f">${seen ? '<button type="button" class="nyw-re">再看一次短片</button><span class="nyw-h" hidden></span>' : `<span class="nyw-h">${matchMedia('(pointer: coarse)').matches ? '用手指擦擦看' : '按住滑鼠擦擦看'}</span>`}<button type="button" class="nyw-all"${seen ? ' hidden' : ''}>把窗戶擦乾淨</button></div><button type="button" class="nyw-x" aria-label="回客廳"><svg viewBox="0 0 24 24" width="20" height="20"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg></button><p class="nyw-st" aria-live="polite" style="position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)"></p><div class="nyw-k"></div>`;
    el.querySelector('.nyw-w').insertAdjacentElement('beforeend', el.querySelector('.nyw-say')); host.appendChild(el); const q = s => el.querySelector(s), n = N = {el, seen, back, cv: q('canvas'), h: q('.nyw-h'), all: q('.nyw-all'), say: q('.nyw-say'), st0: q('.nyw-st'), st: seen ? [] : NYW.st, dr: [], hit: new Set(), go: 0, last: performance.now(), D: [], sn: []}; NYW.on = true;
    dolls(n); const sg = q('#nyw-sn'); if (!still()) for (let k = 0; k < 16; k++){ const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle'); c.setAttribute('r', (.22 + (k % 4) * .1).toFixed(2)); c.setAttribute('opacity', '.8'); sg.appendChild(c); n.sn.push({el: c, x: 9 + (k * 13.7) % 62, y: (k * 9.3) % 45, v: 1.7 + (k % 5) * .4, p: k}); }
    n.st.forEach(s => s.forEach((p, k) => mark(n, s[k - 1] || p, p))); n.size = () => { el.style.setProperty('--h', el.clientHeight + 'px'); fogDraw(n); }; n.size(); n.ro = new ResizeObserver(n.size); n.ro.observe(el);
    const at = e => { const r = n.cv.getBoundingClientRect(); return {x: +(GX + (e.clientX - r.left) / r.width * GW).toFixed(1), y: +(GY + (e.clientY - r.top) / r.height * GH).toFixed(1)}; }; let pid = null;
    n.cv.addEventListener('pointerdown', e => { if (n.done || pid !== null || e.button > 0) return; e.preventDefault(); x5Wake(); pid = e.pointerId; try { n.cv.setPointerCapture(pid); } catch (x) {} wipe(n, at(e), true); });
    n.cv.addEventListener('pointermove', e => { if (e.pointerId !== pid || n.done) return; (e.getCoalescedEvents ? e.getCoalescedEvents() : []).concat(e).forEach(v => { if (!n.done) wipe(n, at(v)); }); }); const up = e => { if (e.pointerId === pid) pid = null; }; n.cv.addEventListener('pointerup', up); n.cv.addEventListener('pointercancel', up);
    n.key = e => { if (N !== n) return; if (e.key === 'Escape' && !n.dk){ e.preventDefault(); e.stopPropagation(); close(); } else if (e.key === 'Tab'){ const L = [...el.querySelectorAll('button')].filter(b => !b.disabled && !b.hidden), k = L.indexOf(document.activeElement); e.preventDefault(); L[(k + (e.shiftKey ? -1 : 1) + L.length) % L.length].focus(); } }; document.addEventListener('keydown', n.key, true);
    q('.nyw-x').addEventListener('click', () => { if (!n.dk) close(); }); n.all.addEventListener('click', () => { if (!n.done){ x5Wake(); finish(n); } }); if (seen) q('.nyw-re').addEventListener('click', () => { x5Wake(); dark(n); }); if (still() && !seen) n.all.classList.add('show');
    // 演到一半再點一下：直接走
    el.addEventListener('pointerdown', () => { if (n.done && !n.dk && performance.now() - n.t1 > 3300) dark(n); });
    void el.offsetWidth; el.classList.add('on'); el.focus({preventScroll: true}); loop(n); if (!seen) ny26Load(); return true;
  }
  function close(now){
    const n = N; if (!n) return; N = null; NYW.on = false; cancelAnimationFrame(n.raf); n.ro.disconnect(); document.removeEventListener('keydown', n.key, true); hush(); n.el.classList.remove('on'); setTimeout(() => n.el.remove(), now ? 0 : 350); if (now && n.el.isConnected) n.el.remove(); nywFix(true); if (n.back && !now) try { const b = document.querySelector('.nyw-b'); if (b) b.focus({preventScroll: true}); } catch (e) {}
  }
  return {open, close, debug: () => N, NEED, cells: cells.length};
})();
