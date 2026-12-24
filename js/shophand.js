/* 店裡的小互動：用手做的版本（1224）
   使用者 12/24：「你做的遊戲都沒有互動感的很不療癒」→ 拉花先重做（js/shopplay.js 的 SP.cafe.free），試過以後「其他的全部都要改」。
   這個檔把另外五樣也改成直接用手指做，不再是「選項按一按、再按好了」：
   - 烤麵包：手指推、拉麵團捏形狀（會彈、會晃），手指滑過去撒料，再送進烤箱看它慢慢變色。
   - 包花束：把花從桶子拖進包裝紙，放哪裡都可以，放好的還能再拖；點包裝紙換顏色。
   - 疊冰淇淋：把一球從桶子拖到甜筒上面放開，它會掉下來、壓扁一下，整支跟著晃；放歪了就歪歪的。
   - 整理書架：把書拖起來左右移，旁邊的書會讓位。
   - 套圈圈：把圈圈往後拉（像彈弓），放開就飛出去。
   共用一張 360×360 的畫布和一個迴圈（spHand）；跟拉花共用 spFree／spFreeStop，關掉時迴圈一定會停。
   都沒有分數、不花幣、不限次數。鍵盤：方向鍵移動游標、空白鍵按下／放開。
   記錄沿用 S.album.life.mk（spMade），key 的格式跟舊版相容（花、冰淇淋、書、夜市都一樣；麵包多一種 bakery.free.熟度）。 */

const spBlip = (f, dur, vol, type) => {
  try {
    if (typeof music === 'undefined' || !music.sfxOn || !music.sfxOn()) return;
    const ac = music.ctx(), out = music.sfxNode(.5, 1); if (!ac || !out) return;
    const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime;
    o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(40, f * .6), t + dur);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol || .08, t + .012); g.gain.exponentialRampToValueAtTime(.0008, t + dur);
    o.connect(g); g.connect(out); o.start(t); o.stop(t + dur + .03); o.onended = () => { try { g.disconnect(); out.disconnect(); } catch (e) {} };
  } catch (e) {}
};
// 材質的聲音：一小段濾過的雜訊。紙（高、短）、木頭（低）、軟的東西（悶）靠頻率分；音量可以跟著手的速度（Unpacking 的做法）
let spNzBuf = null;
const spNoise = (freq, q, dur, vol) => {
  try {
    if (typeof music === 'undefined' || !music.sfxOn || !music.sfxOn()) return;
    const ac = music.ctx(), out = music.sfxNode(.5, 1); if (!ac || !out) return;
    if (!spNzBuf || spNzBuf.sampleRate !== ac.sampleRate){ const n = Math.floor(ac.sampleRate * .3); spNzBuf = ac.createBuffer(1, n, ac.sampleRate); const d = spNzBuf.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; }
    const src = ac.createBufferSource(), bp = ac.createBiquadFilter(), g = ac.createGain(), t = ac.currentTime;
    src.buffer = spNzBuf; bp.type = 'bandpass'; bp.frequency.value = freq; bp.Q.value = q;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0008, t + dur);
    src.connect(bp); bp.connect(g); g.connect(out); src.start(t, Math.random() * .1, dur + .02); src.onended = () => { try { g.disconnect(); out.disconnect(); } catch (e) {} };
  } catch (e) {}
};
const spBuzz = ms => { try { if (navigator.vibrate) navigator.vibrate(ms); } catch (e) {} };
const spMix = (a, b, t) => { const h = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), A = h(a), B = h(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * Math.max(0, Math.min(1, t))).toString(16).padStart(2, '0')).join(''); };

function spHand(pg, G){
  spFreeStop();
  const N = 360;
  pg.classList.add('sp-freepg'); pg.classList.remove('sp-done');
  pg.querySelector('.sp-art').innerHTML = `<div class="sp-stage"><canvas width="${N * 2}" height="${N * 2}" tabindex="0" role="img" aria-label="${G.aria}。鍵盤用方向鍵移動、空白鍵按下和放開"></canvas></div>`;
  const cv = pg.querySelector('canvas'), x = cv.getContext('2d');
  const f = spFree = {raf: 0, snd: null, pourOff(){}, G, t: 0, down: false, p: [N / 2, N / 2], kb: false, done: false, who: '', st: null, pg};
  f.ui = () => {
    const m = pg.querySelector('.sp-msg'), c = pg.querySelector('.sp-ctl');
    m.innerHTML = G.msg(f.st, f); c.innerHTML = G.ctl(f.st, f) || '';
    pg.classList.toggle('sp-done', f.done);
  };
  f.finish = (key, line, alone) => { f.done = true; f.who = spWho(); if (key) spMade(key); try { music.chime(2); } catch (e) {} f.end = spSay(f.who, line, alone); f.ui(); };
  f.st = G.init(f); f.ui();
  let last = performance.now();
  const loop = now => {
    if (spFree !== f) return;
    const dt = Math.min(.04, (now - last) / 1000); last = now; f.t += dt;
    G.tick(f.st, dt, f);
    x.setTransform(2, 0, 0, 2, 0, 0); x.clearRect(0, 0, N, N); G.draw(x, f.st, f);
    if (f.kb){ x.strokeStyle = '#23264a'; x.lineWidth = 2; x.setLineDash(f.down ? [] : [4, 4]); x.beginPath(); x.arc(f.p[0], f.p[1], 12, 0, 7); x.stroke(); x.setLineDash([]); }
    f.raf = requestAnimationFrame(loop);
  };
  const at = e => { const r = cv.getBoundingClientRect(); return [Math.max(0, Math.min(N, (e.clientX - r.left) / r.width * N)), Math.max(0, Math.min(N, (e.clientY - r.top) / r.height * N))]; };
  const dn = p => { f.p = p; f.down = true; G.down(f.st, p, f); }, mv = p => { const q = f.p; f.p = p; if (f.down) G.move(f.st, p, q, f); }, up = () => { if (!f.down) return; f.down = false; G.up(f.st, f.p, f); };
  cv.addEventListener('pointerdown', e => { e.preventDefault(); f.kb = false; try { cv.setPointerCapture(e.pointerId); } catch (err) {} dn(at(e)); });
  cv.addEventListener('pointermove', e => { if (f.down) mv(at(e)); });
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up); cv.addEventListener('lostpointercapture', up);
  cv.addEventListener('keydown', e => {
    const d = {ArrowLeft: [-12, 0], ArrowRight: [12, 0], ArrowUp: [0, -12], ArrowDown: [0, 12]}[e.key];
    if (d){ e.preventDefault(); f.kb = true; mv([Math.max(0, Math.min(N, f.p[0] + d[0])), Math.max(0, Math.min(N, f.p[1] + d[1]))]); }
    else if (e.key === ' ' || e.key === 'Enter'){ e.preventDefault(); if (e.repeat) return; f.kb = true; if (f.down) up(); else dn(f.p); }
  });
  f.raf = requestAnimationFrame(loop);
}
const spHandBtns = (f, more) => f.done ? '<button type="button" class="btn y" data-sp="again">再做一次</button>' : (more || '') ;

/* ---------- 畫圖的小工具 ---------- */
const spRR = (x, a, b, w, h, r) => { x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); };
const spFlowerC = (x, k, cx, cy, s, rot) => {
  const [, c, m] = SP_FL[k]; x.save(); x.translate(cx, cy); x.rotate(rot || 0); x.scale(s, s);
  x.fillStyle = c; x.strokeStyle = 'rgba(60,40,30,.18)'; x.lineWidth = .5;
  if (k === 'tulip'){ [[-4, 0, -.25], [4, 0, .25], [0, -1, 0]].forEach(([a, b, r]) => { x.beginPath(); x.ellipse(a, b - 2, 4.6, 8, r, 0, 7); x.fill(); x.stroke(); }); }
  else if (k === 'lav'){ [[-2, 4], [2, 0], [-2, -4], [2, -8], [0, -12]].forEach(([a, b]) => { x.beginPath(); x.ellipse(a, b, 3.6, 2.8, 0, 0, 7); x.fill(); x.stroke(); }); }
  else { for (let i = 0; i < 6; i++){ x.save(); x.rotate(i * Math.PI / 3); x.beginPath(); x.ellipse(0, -6.5, 3.7, 5.8, 0, 0, 7); x.fill(); x.stroke(); x.restore(); } x.fillStyle = m; x.beginPath(); x.arc(0, 0, 3.5, 0, 7); x.fill(); }
  x.restore();
};
const spScoopC = (x, k, cx, cy, r, sq) => {
  const c = SP_ICE[k][1]; x.save(); x.translate(cx, cy + r); x.scale(1 + (sq || 0) * .5, 1 - (sq || 0) * .5); x.translate(0, -r);
  x.fillStyle = c; x.beginPath(); x.arc(0, 0, r, 0, 7); x.fill();
  x.beginPath(); for (let i = 0; i <= 6; i++){ const a = -r + i * r / 3; x.arc(a, r * .62, r / 5.2, 0, 7); } x.fill();   // 下面一圈融化的邊
  x.strokeStyle = 'rgba(255,255,255,.55)'; x.lineWidth = 3.5; x.lineCap = 'round'; x.beginPath(); x.arc(0, 0, r * .68, Math.PI * 1.08, Math.PI * 1.42); x.stroke();
  x.restore();
};
const spShadow = (x, cx, cy, rx, ry, a) => { x.fillStyle = `rgba(60,40,30,${a || .14})`; x.beginPath(); x.ellipse(cx, cy, rx, ry, 0, 0, 7); x.fill(); };

const SPH = {};

/* ---------- 烤麵包 ----------
   第二版（12/24 使用者：「麵包可塑性不高欸」）。第一版是一個圓的 28 個半徑，只能捏成「有點歪的圓」。
   現在麵團是一張 120×120 的格子，每格記「這裡有多少麵團」。手指推過去，附近的麵團整塊跟著走（跟拉花的牙籤同一個做法），
   所以可以推成長條、彎成牛角、推開成兩塊；按著不動，麵團會從手指底下往旁邊擠開，壓出一個洞（貝果）。 */
SPH.bakery = {
  aria: '揉麵板。手指推麵團，推到哪裡它就跟到哪裡；按著不動會壓出洞。再撒料、送進烤箱',
  G: 120, CX: 180, CY: 188,
  init(){
    const G = this.G, a = new Float32Array(G * G);
    for (let j = 0; j < G; j++) for (let i = 0; i < G; i++){ const d = Math.hypot(i - 60, j - 62.7); a[j * G + i] = d < 25 ? 1 : d < 27 ? (27 - d) / 2 : 0; }
    const cv = document.createElement('canvas'); cv.width = cv.height = G * 2;
    return {step: 0, a, b: new Float32Array(G * G), cv, cx: cv.getContext('2d'), img: null, knead: 0, top: 'choco', tops: [], fall: [], acc: 0, t: 0, lv: 0, still: 0, poke: 0, bz: 0, bv: 0, snd: 0,
      area(){ let n = 0; for (let k = 0; k < this.a.length; k++) if (this.a[k] > .5) n++; return n; }, at(x, y){ return this.a[Math.round(y / 3) * G + Math.round(x / 3)] || 0; }};
  },
  inside(s, p){ return s.at(p[0], p[1]) > .6; },
  samp(s, u, v){ const G = this.G, a = s.a; if (u < 0 || v < 0 || u > G - 1.001 || v > G - 1.001) return 0; const i = u | 0, j = v | 0, fu = u - i, fv = v - j, k = j * G + i; return (a[k] * (1 - fu) + a[k + 1] * fu) * (1 - fv) + (a[k + G] * (1 - fu) + a[k + G + 1] * fu) * fv; },
  // 手指從 q 移到 p：附近的麵團跟著走。一次移太遠會撕開，所以切成小段
  shove(s, p, q){
    const G = this.G, SG = 9, R = 30; let dx = (p[0] - q[0]) / 3, dy = (p[1] - q[1]) / 3; const n = Math.max(1, Math.ceil(Math.hypot(dx, dy) / 3)); dx /= n; dy /= n;
    for (let t = 1; t <= n; t++){
      const cx = q[0] / 3 + dx * t, cy = q[1] / 3 + dy * t, i0 = Math.max(1, Math.floor(cx - R)), i1 = Math.min(G - 2, Math.ceil(cx + R)), j0 = Math.max(1, Math.floor(cy - R)), j1 = Math.min(G - 2, Math.ceil(cy + R));
      s.b.set(s.a);
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++){ const ex = i - cx, ey = j - cy, g = Math.exp(-(ex * ex + ey * ey) / (2 * SG * SG)); if (g < .01) continue; let v = this.samp(s, i - dx * g, j - dy * g); v += (v * v * (3 - 2 * v) - v) * .18; s.b[j * G + i] = v; }   // 最後那一下把邊緣收利一點，不然越推越糊
      const sw = s.a; s.a = s.b; s.b = sw;
    }
  },
  // 按著不動：麵團從手指底下往旁邊擠開
  dent(s, p, dt){
    const G = this.G, cx = p[0] / 3, cy = p[1] / 3, R = 26, q0 = 46 * dt, i0 = Math.max(1, Math.floor(cx - R)), i1 = Math.min(G - 2, Math.ceil(cx + R)), j0 = Math.max(1, Math.floor(cy - R)), j1 = Math.min(G - 2, Math.ceil(cy + R));
    s.b.set(s.a);
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++){ const ex = i - cx, ey = j - cy, d2 = ex * ex + ey * ey, q = q0 * Math.exp(-d2 / 240); if (d2 <= q){ s.b[j * G + i] = 0; continue; } const k = Math.sqrt((d2 - q) / d2); s.b[j * G + i] = this.samp(s, cx + ex * k, cy + ey * k); }
    const sw = s.a; s.a = s.b; s.b = sw;
  },
  down(s, p, f){ s.still = 0; s.poke = 0; if (s.step === 0){ spNoise(240, .9, .09, .05); spBuzz(6); } else { s.bv += 5; spBlip(190, .08, .04); } },
  move(s, p, q, f){
    const d = Math.hypot(p[0] - q[0], p[1] - q[1]);
    if (s.step === 0){ if (d > .5){ this.shove(s, p, q); s.still = 0; s.poke = 0; } s.knead += d; s.snd += d; if (s.snd > 70){ s.snd = 0; spNoise(240, .9, .09, Math.min(.07, .02 + d * .004)); } if (!s.hint && s.knead > 600){ s.hint = 1; f.ui(); } }
    else if (s.step === 1){ s.acc += d; while (s.acc > 13 && s.tops.length + s.fall.length < 80){ s.acc -= 13; const o = [p[0] + (Math.random() - .5) * 16, p[1] + (Math.random() - .5) * 16]; if (this.inside(s, o)) s.fall.push({x: o[0], y: o[1] - 46, ty: o[1], k: s.top, a: Math.random() * 6}); } }
  },
  up(s){ if (s.step === 0) s.bv += 3; },
  tick(s, dt, f){
    if (f.down && s.step === 0){ s.still += dt; if (s.still > .32 && s.poke < 1.5 && s.at(f.p[0], f.p[1]) + s.at(f.p[0] + 12, f.p[1]) + s.at(f.p[0] - 12, f.p[1]) + s.at(f.p[0], f.p[1] + 12) + s.at(f.p[0], f.p[1] - 12) > .5){ if (!s.poke){ spNoise(180, .8, .16, .06); spBuzz(10); } s.poke += dt; this.dent(s, f.p, dt); } }
    s.bv += (-s.bz * 180 - s.bv * 10) * dt; s.bz += s.bv * dt;
    for (let i = s.fall.length - 1; i >= 0; i--){ const o = s.fall[i]; o.y += 260 * dt; if (o.y >= o.ty){ s.fall.splice(i, 1); s.tops.push({x: o.x, y: o.ty, k: o.k, a: o.a}); if (s.tops.length % 3 === 0) spBlip(900 + Math.random() * 500, .03, .02, 'triangle'); } }
    if (s.step === 2){ s.t += dt; if (s.t >= 12) this.out(s, f); }
  },
  lvOf: t => t < 3.5 ? 0 : t < 8.2 ? 1 : 2,
  out(s, f){ if (s.step !== 2) return; s.step = 3; s.lv = this.lvOf(s.t); s.bv += 6; f.finish('bakery.free.' + s.lv, ['軟軟的，我喜歡', '好香，可以吃一口嗎', '焦焦的地方最香'][s.lv], ['軟軟的，也很好吃。', '整間店都香香的。', '焦焦的地方最香。'][s.lv]); },
  color(s){ const t = s.t; return t < 3.5 ? spMix('#f6e7c6', '#edc98a', t / 3.5) : t < 8.2 ? spMix('#edc98a', '#d9963f', (t - 3.5) / 4.7) : spMix('#d9963f', '#7d4f2c', (t - 8.2) / 3.8); },
  draw(x, s, f){
    const {CX, CY, G} = this;
    x.fillStyle = s.step === 2 ? '#5b4034' : '#e9dcc3'; x.fillRect(0, 0, 360, 360);
    if (s.step === 2){ const g = x.createRadialGradient(CX, 330, 10, CX, 330, 300); g.addColorStop(0, `rgba(255,170,80,${.5 + Math.sin(f.t * 5) * .06})`); g.addColorStop(1, 'rgba(255,170,80,0)'); x.fillStyle = g; x.fillRect(0, 0, 360, 360); x.fillStyle = '#3d2a22'; spRR(x, 30, 318, 300, 12, 6); x.fill(); }
    else { x.fillStyle = 'rgba(255,255,255,.7)'; for (let i = 0; i < 26; i++){ x.beginPath(); x.arc((i * 97) % 340 + 10, (i * 61) % 330 + 14, 1.6 + i % 3, 0, 7); x.fill(); } }
    // 麵團：格子 → 小圖（邊緣深一點、左上亮右下暗，看起來鼓鼓的）→ 放大
    const c = this.color(s), h = v => parseInt(c.slice(v, v + 2), 16), cr = h(1), cg = h(3), cb = h(5), a = s.a;
    // 小圖用格子的兩倍大來算（每一點在格子之間內插），邊緣才不會一格一格的
    const W = G * 2; if (!s.img) s.img = s.cx.createImageData(W, W); const D = s.img.data;
    for (let j = 0; j < W; j++) for (let i = 0; i < W; i++){
      const o = (j * W + i) * 4, u = i / 2, w = j / 2, v = this.samp(s, u, w); if (v < .3){ D[o + 3] = 0; continue; }
      let al = (v - .34) / .28; al = al < 0 ? 0 : al > 1 ? 1 : al * al * (3 - 2 * al);
      let e = 1 - (v - .5) / .42; e = e < 0 ? 0 : e > 1 ? 1 : e; e *= .4;
      const li = (this.samp(s, u + 1.6, w + 1.6) - this.samp(s, u - 1.6, w - 1.6)) * 58;
      D[o] = Math.max(0, Math.min(255, cr * (1 - e) + 94 * e + li)); D[o + 1] = Math.max(0, Math.min(255, cg * (1 - e) + 58 * e + li * .9)); D[o + 2] = Math.max(0, Math.min(255, cb * (1 - e) + 34 * e + li * .7)); D[o + 3] = al * 255;
    }
    s.cx.putImageData(s.img, 0, 0);
    const puff = s.step >= 2 ? 1 + Math.min(1, s.t / 6) * .08 : 1, sx = puff * (1 + s.bz * .025), sy = puff * (1 - s.bz * .025);
    x.save(); x.translate(CX, CY); x.scale(sx, sy); x.translate(-CX, -CY);
    x.save(); x.shadowColor = 'rgba(60,40,30,.24)'; x.shadowBlur = 16; x.shadowOffsetY = 16; x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high'; x.drawImage(s.cv, 0, 0, 360, 360); x.restore();
    for (const o of s.tops) if (s.at(o.x, o.y) > .3) this.topDraw(x, o.x, o.y, o.k, o.a);
    x.restore();
    for (const o of s.fall) this.topDraw(x, o.x, o.y, o.k, o.a);
    if (s.step === 3){ x.strokeStyle = 'rgba(255,255,255,.7)'; x.lineWidth = 5; x.lineCap = 'round'; for (let i = 0; i < 3; i++){ const u = (f.t * .5 + i * .33) % 1; x.globalAlpha = Math.sin(u * Math.PI) * .7; x.beginPath(); x.moveTo(CX - 40 + i * 40, 70 - u * 40); x.quadraticCurveTo(CX - 30 + i * 40, 52 - u * 40, CX - 40 + i * 40, 34 - u * 40); x.stroke(); } x.globalAlpha = 1; }
  },
  topDraw(x, a, b, k, r){
    x.save(); x.translate(a, b); x.rotate(r);
    if (k === 'choco'){ x.fillStyle = '#5e3a22'; x.beginPath(); x.arc(0, 0, 5, 0, 7); x.fill(); }
    else if (k === 'sesame'){ x.fillStyle = '#fff6ea'; x.strokeStyle = 'rgba(94,58,34,.3)'; x.lineWidth = .8; x.beginPath(); x.ellipse(0, 0, 4.4, 2.3, 0, 0, 7); x.fill(); x.stroke(); }
    else if (k === 'almond'){ x.fillStyle = '#f6e6cf'; x.strokeStyle = '#c98f56'; x.lineWidth = 1; x.beginPath(); x.ellipse(0, 0, 8, 4.4, 0, 0, 7); x.fill(); x.stroke(); }
    else { x.fillStyle = 'rgba(255,255,255,.92)'; x.beginPath(); x.arc(0, 0, 6.5, 0, 7); x.fill(); }
    x.restore();
  },
  msg(s, f){
    return s.step === 0 ? (s.hint ? '長條、牛角、麻花、貝果，或是分成好幾塊，都可以。捏到喜歡就好。' : '用手指推麵團，推到哪裡它就跟到哪裡。按著不動，會壓出一個洞。')
      : s.step === 1 ? '選一種料，手指在麵團上滑過去，就會撒下來。'
      : s.step === 2 ? '烤箱裡的顏色慢慢變深。覺得可以了就拿出來。'
      : `${['白白軟軟的', '金黃金黃的', '有點焦的'][s.lv]}麵包出爐了。<br>${f.end}`;
  },
  ctl(s, f){
    if (f.done) return spHandBtns(f);
    if (s.step === 0) return '<button type="button" class="btn" data-sp="again">重揉</button><button type="button" class="btn y" data-sp="next">捏好了</button>';
    if (s.step === 1) return `<div class="sp-grp">${Object.entries(SP_TOP).map(([k, v]) => spBtn('top', k, v, s.top === k)).join('')}</div><button type="button" class="btn y" data-sp="bake">送進烤箱</button>`;
    return '<button type="button" class="btn y" data-sp="out">拿出來</button>';
  },
  act(a, v, s, f){
    if (a === 'next' && s.step === 0){ s.step = 1; spBlip(520, .1, .05); }
    else if (a === 'top' && SP_TOP[v]) s.top = v;
    else if (a === 'bake' && s.step === 1){ s.step = 2; s.t = 0; spBlip(220, .25, .06); }
    else if (a === 'out'){ this.out(s, f); return; }
    f.ui();
  }
};

/* ---------- 包花束 ---------- */
SPH.flower = {
  aria: '花桶和包裝紙。把花拖進包裝紙裡',
  KS: Object.keys(SP_FL), MAX: 8,
  init(){ return {fl: [], drag: null, wrap: 'kraft', tied: 0, pop: 0}; },
  src(i){ return [40 + i * 56, 50]; },
  inZone: p => p[1] > 96 && p[1] < 236 && Math.abs(p[0] - 180) < 40 + (236 - p[1]) * .5,
  down(s, p, f){
    if (f.done) return;
    for (let i = s.fl.length - 1; i >= 0; i--) if (Math.hypot(p[0] - s.fl[i].x, p[1] - s.fl[i].y) < 26){ const o = s.fl.splice(i, 1)[0]; s.drag = {k: o.k, x: p[0], y: p[1], sw: 0, sv: 0}; spNoise(3200, .8, .07, .05); spBuzz(6); f.ui(); return; }
    for (let i = 0; i < this.KS.length; i++){ const c = this.src(i); if (Math.hypot(p[0] - c[0], p[1] - c[1]) < 30){ if (s.fl.length >= this.MAX){ s.full = 1; f.ui(); return; } s.drag = {k: this.KS[i], x: p[0], y: p[1], sw: 0, sv: 0}; spNoise(3200, .8, .07, .05); spBuzz(6); return; } }
    if (p[1] > 240 && Math.abs(p[0] - 180) < 70){ const W = Object.keys(SP_WRAP); s.wrap = W[(W.indexOf(s.wrap) + 1) % W.length]; s.pop = 1; spBlip(330, .1, .05, 'triangle'); }
  },
  move(s, p, q){ if (s.drag){ s.drag.sv += (p[0] - q[0]) * .9; s.drag.x = p[0]; s.drag.y = p[1]; } },
  up(s, p, f){
    const d = s.drag; if (!d) return; s.drag = null;
    if (this.inZone(p)){ s.fl.push({k: d.k, x: p[0], y: p[1], b: 1}); s.full = 0; for (const o of s.fl) if (Math.hypot(o.x - p[0], o.y - p[1]) < 60) o.b = Math.max(o.b, .5); spNoise(2400, .7, .12, .07); spBlip(260, .1, .04); spBuzz(8); } else spBlip(260, .08, .03);
    f.ui();
  },
  tick(s, dt){ if (s.drag){ const d = s.drag; d.sv += (-d.sw * 60 - d.sv * 6) * dt; d.sw += d.sv * dt * .02; } for (const o of s.fl) o.b = Math.max(0, o.b - dt * 3.2);
    for (let i = 0; i < s.fl.length; i++) for (let j = i + 1; j < s.fl.length; j++){ const a = s.fl[i], b = s.fl[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1; if (d < 34){ const k = (34 - d) * Math.min(1, dt * 9) / d / 2; a.x -= dx * k; a.y -= dy * k; b.x += dx * k; b.y += dy * k; } }   // 擠在一起的花會互相讓開
    for (const o of s.fl){ o.y = Math.max(104, Math.min(230, o.y)); const w = 34 + (236 - o.y) * .5; o.x = Math.max(180 - w, Math.min(180 + w, o.x)); } s.pop = Math.max(0, s.pop - dt * 4); if (s.tied && s.tied < 1) s.tied = Math.min(1, s.tied + dt * 2.5); },
  draw(x, s, f){
    x.fillStyle = '#efe6d6'; x.fillRect(0, 0, 360, 360);
    x.fillStyle = '#d9c7a6'; spRR(x, 8, 14, 344, 70, 12); x.fill(); x.fillStyle = '#c9b48f'; x.fillRect(8, 70, 344, 14);
    this.KS.forEach((k, i) => { const c = this.src(i); x.strokeStyle = '#6fae6a'; x.lineWidth = 3; x.beginPath(); x.moveTo(c[0], c[1] + 6); x.lineTo(c[0], 80); x.stroke(); spFlowerC(x, k, c[0], c[1], 2.1, Math.sin(f.t * 1.4 + i) * .08); });
    const w = SP_WRAP[s.wrap][1], sc = 1 + s.pop * .04, bx = 180, by = 318;
    spShadow(x, 184, 336, 70, 9);
    x.save(); x.translate(bx, by); x.scale(sc, sc); x.translate(-bx, -by);
    if (s.tied) x.translate(Math.sin(f.t * 2) * 1.5, 0);
    x.fillStyle = spMix(w, '#5e3a22', .14); x.beginPath(); x.moveTo(86, 150); x.lineTo(180, 196); x.lineTo(274, 150); x.lineTo(180, by); x.closePath(); x.fill();   // 後面那一片紙
    const L = s.fl.slice().sort((a, b) => a.y - b.y);
    for (const o of L){ x.strokeStyle = '#6fae6a'; x.lineWidth = 3.2; x.lineCap = 'round'; x.beginPath(); x.moveTo(o.x, o.y); x.quadraticCurveTo((o.x + 180) / 2, o.y + 60, 180, 292); x.stroke(); }
    L.forEach((o, i) => spFlowerC(x, o.k, o.x, o.y, 2.5 + o.b * .7, Math.sin(f.t * 1.6 + i * 1.3) * .07));
    x.fillStyle = w; x.beginPath(); x.moveTo(74, 168); x.lineTo(128, 214); x.lineTo(180, 196); x.lineTo(232, 214); x.lineTo(286, 168); x.lineTo(180, by); x.closePath(); x.fill();   // 前面兩片紙
    x.fillStyle = 'rgba(60,40,30,.08)'; x.beginPath(); x.moveTo(74, 168); x.lineTo(128, 214); x.lineTo(180, by); x.closePath(); x.fill();
    if (s.tied){ const k = s.tied; x.strokeStyle = '#e5484d'; x.lineWidth = 7; x.lineCap = 'round'; x.beginPath(); x.moveTo(180 - 26 * k, 272); x.quadraticCurveTo(180, 282, 180 + 26 * k, 272); x.stroke(); x.fillStyle = '#e5484d'; [[-1, 1], [1, 1]].forEach(([d]) => { x.beginPath(); x.ellipse(180 + d * 13 * k, 268, 12 * k, 7 * k, d * -.5, 0, 7); x.fill(); }); x.beginPath(); x.arc(180, 272, 5 * k, 0, 7); x.fill(); }
    x.restore();
    if (s.drag){ const d = s.drag; x.strokeStyle = '#6fae6a'; x.lineWidth = 3.2; x.lineCap = 'round'; x.beginPath(); x.moveTo(d.x, d.y); x.quadraticCurveTo(d.x - d.sw * 40, d.y + 40, d.x - d.sw * 90, d.y + 78); x.stroke(); spShadow(x, d.x + 6, d.y + 16, 16, 5, .12); spFlowerC(x, d.k, d.x, d.y - 6, 3, d.sw); }
  },
  msg(s, f){ return f.done ? `花束包好了。<br>${f.end}` : s.full ? '包裝紙裡放不下了。可以把放好的花拖出來，換別朵。' : s.fl.length ? '放好的花還可以再拖。點一下包裝紙可以換顏色。' : '把上面的花拖進包裝紙裡，放在哪裡都可以。'; },
  ctl(s, f){ return f.done ? spHandBtns(f) : `<button type="button" class="btn" data-sp="again">重來</button><button type="button" class="btn y" data-sp="tie"${s.fl.length ? '' : ' disabled'}>綁上緞帶</button>`; },
  act(a, v, s, f){ if (a === 'tie' && s.fl.length && !f.done){ s.tied = .01; f.finish('flower.' + s.fl.slice(0, 3).map(o => o.k).join('+') + '.' + s.wrap, '這束要送給誰？', '綁上紅色的緞帶，放在櫃台邊。'); } }
};

/* ---------- 疊冰淇淋 ---------- */
SPH.ice = {
  aria: '冰淇淋桶和甜筒。把一球拖到甜筒上面放開',
  KS: Object.keys(SP_ICE), MAX: 5, R: 27, TOPY: 262,
  init(){ return {sc: [], drag: null, fall: null, ang: 0, av: 0, top: 'none', tdrop: 0}; },
  src(i){ return [40 + i * 56, 46]; },
  at(s, i){ let ox = 0; for (let j = 0; j <= i; j++) ox += s.sc[j].ox; return [ox, -this.R * .8 - i * this.R * 1.36]; },   // 相對甜筒口中間
  world(s, i){ const [a, b] = this.at(s, i), c = Math.cos(s.ang), d = Math.sin(s.ang); return [180 + a * c - b * d, this.TOPY + a * d + b * c]; },
  down(s, p, f){
    if (f.done) return;
    for (let i = 0; i < this.KS.length; i++){ const c = this.src(i); if (Math.hypot(p[0] - c[0], p[1] - c[1]) < 28){ if (s.sc.length + (s.fall ? 1 : 0) >= this.MAX){ s.full = 1; f.ui(); return; } s.drag = {k: this.KS[i], x: p[0], y: p[1]}; spBlip(480, .07, .04); spBuzz(6); return; } }
    if (s.sc.length && p[1] > 90){ s.av += (p[0] < 180 ? .9 : -.9); spBlip(300, .07, .03); }   // 戳一下會晃
  },
  move(s, p){ if (s.drag){ s.drag.x = p[0]; s.drag.y = p[1]; } },
  up(s, p, f){
    const d = s.drag; if (!d) return; s.drag = null;
    const n = s.sc.length, tx = n ? this.world(s, n - 1)[0] : 180, ty = n ? this.world(s, n - 1)[1] - this.R * 1.36 : this.TOPY - this.R * .8;
    if (p[1] < ty + 10 && Math.abs(p[0] - tx) < 80) s.fall = {k: d.k, x: p[0], y: p[1], vy: 0, tx: tx + Math.max(-13, Math.min(13, (p[0] - tx) * .4)), ty};
    else spBlip(240, .08, .03);
  },
  tick(s, dt, f){
    s.av += (-s.ang * 46 - s.av * 3.2) * dt; s.ang += s.av * dt; s.ang = Math.max(-.3, Math.min(.3, s.ang));
    for (const o of s.sc){ o.sv += (-o.sq * 260 - o.sv * 14) * dt; o.sq += o.sv * dt; }
    const o = s.fall; if (o){ o.vy += 1500 * dt; o.y += o.vy * dt; o.x += (o.tx - o.x) * Math.min(1, dt * 12); if (o.y >= o.ty){ const n = s.sc.length, px = n ? this.world(s, n - 1)[0] : 180; s.sc.push({k: o.k, ox: Math.max(-13, Math.min(13, o.tx - px)), sq: .34, sv: 0}); s.av += (o.tx - px) * .05 + (Math.random() - .5) * .5; s.fall = null; s.full = 0; spBlip(130, .16, .09); spNoise(520, .6, .1, .06); spBuzz(12); f.ui(); } }
    s.tdrop = Math.max(0, s.tdrop - dt * 3);
  },
  draw(x, s, f){
    x.fillStyle = '#e8f1f1'; x.fillRect(0, 0, 360, 360);
    x.fillStyle = '#cfe0e0'; spRR(x, 8, 12, 344, 68, 12); x.fill();
    this.KS.forEach((k, i) => { const c = this.src(i); x.fillStyle = '#fff'; x.beginPath(); x.arc(c[0], c[1], 25, 0, 7); x.fill(); x.fillStyle = SP_ICE[k][1]; x.beginPath(); x.arc(c[0], c[1], 21, 0, 7); x.fill(); x.strokeStyle = 'rgba(255,255,255,.5)'; x.lineWidth = 3; x.lineCap = 'round'; x.beginPath(); x.arc(c[0], c[1], 14, 3.5, 4.6); x.stroke(); });
    spShadow(x, 184, 346, 46, 7);
    x.save(); x.translate(180, this.TOPY); x.rotate(s.ang * .35); x.fillStyle = '#e2a85a'; x.beginPath(); x.moveTo(-31, -4); x.lineTo(31, -4); x.lineTo(0, 82); x.closePath(); x.fill();
    x.save(); x.clip(); x.strokeStyle = '#c98f56'; x.lineWidth = 2; for (let i = -6; i < 8; i++){ x.beginPath(); x.moveTo(i * 13 - 40, -4); x.lineTo(i * 13 + 20, 86); x.moveTo(i * 13 + 40, -4); x.lineTo(i * 13 - 20, 86); x.stroke(); } x.restore(); x.restore();
    x.save(); x.translate(180, this.TOPY); x.rotate(s.ang);
    s.sc.forEach((o, i) => { const [a, b] = this.at(s, i); spScoopC(x, o.k, a, b, this.R, o.sq); });
    if (s.sc.length && s.top !== 'none'){ const [a, b] = this.at(s, s.sc.length - 1), ty = b - this.R - s.tdrop * 30; this.topDraw(x, s.top, a, ty); }
    x.restore();
    if (s.fall) spScoopC(x, s.fall.k, s.fall.x, s.fall.y, this.R, -.12);
    if (s.drag){ spShadow(x, s.drag.x + 6, s.drag.y + 30, 20, 5, .12); spScoopC(x, s.drag.k, s.drag.x, s.drag.y - 8, this.R + 2, 0); }
  },
  topDraw(x, k, a, ty){
    if (k === 'sauce'){ x.fillStyle = '#5e3a22'; x.beginPath(); x.arc(a, ty + 18, 23, Math.PI, 0); for (let i = 0; i < 4; i++) x.arc(a + 17 - i * 11.4, ty + 18, 5.7, 0, Math.PI); x.fill(); }
    else if (k === 'rain'){ [[-12, 12, '#e5484d'], [0, 5, '#59b3b3'], [12, 12, '#ffd34d'], [-6, 20, '#b9a2e0'], [8, 22, '#6fae6a'], [-16, 24, '#ffd34d'], [17, 24, '#e5484d']].forEach(([u, v, c], i) => { x.save(); x.translate(a + u, ty + v); x.rotate(i * 1.1); x.fillStyle = c; spRR(x, -5, -1.8, 10, 3.6, 1.8); x.fill(); x.restore(); }); }
    else { x.strokeStyle = '#6fae6a'; x.lineWidth = 2.4; x.lineCap = 'round'; x.beginPath(); x.moveTo(a, ty + 2); x.quadraticCurveTo(a + 6, ty - 14, a + 16, ty - 16); x.stroke(); x.fillStyle = '#e5484d'; x.beginPath(); x.arc(a, ty + 6, 9, 0, 7); x.fill(); x.fillStyle = 'rgba(255,255,255,.6)'; x.beginPath(); x.arc(a - 3, ty + 3, 2.4, 0, 7); x.fill(); }
  },
  msg(s, f){ return f.done ? `${s.sc.length} 球的冰淇淋疊好了。<br>${f.end}` : s.full ? '甜筒放不下了，再疊會倒。' : s.sc.length ? '放歪一點也沒關係。戳一下冰淇淋，它會晃。' : '把上面的一球拖到甜筒上面，放開，它會掉下來。'; },
  ctl(s, f){ return f.done ? spHandBtns(f) : `<div class="sp-grp">${Object.entries(SP_ICETOP).map(([k, v]) => spBtn('itop', k, v, s.top === k, !s.sc.length)).join('')}</div><button type="button" class="btn" data-sp="again">重來</button><button type="button" class="btn y" data-sp="fin"${s.sc.length ? '' : ' disabled'}>好了</button>`; },
  act(a, v, s, f){
    if (a === 'itop' && SP_ICETOP[v] && s.sc.length){ s.top = v; s.tdrop = v === 'none' ? 0 : 1; s.av += .3; if (v !== 'none') spBlip(700, .08, .04, 'triangle'); f.ui(); }
    else if (a === 'fin' && s.sc.length && !f.done){ s.av += .6; f.finish('ice.' + s.sc.slice(0, 3).map(o => o.k).join('+') + '.' + s.top, s.sc.length >= 3 ? '疊這麼高，會不會倒？' : '看起來好好吃', '趁還沒融化，多看兩眼。'); }
  }
};

/* ---------- 整理書架 ---------- */
SPH.book = {
  aria: '書架。把書拖到想放的位置，從矮排到高',
  X0: 60, GAP: 48, BY: 292,
  init(){ let a; do { a = [0, 1, 2, 3, 4, 5].sort(() => Math.random() - .5); } while (a.every((v, i) => v === i) || a.filter((v, i) => v === i).length > 2); return {a, x: a.reduce((m, id, i) => (m[id] = 60 + i * 48, m), {}), drag: null, hop: -1, lift: {}}; },
  h: id => 104 + id * 22,
  down(s, p, f){ if (f.done) return; const i = Math.round((p[0] - this.X0) / this.GAP); if (i < 0 || i > 5) return; const id = s.a[i]; if (p[1] < this.BY - this.h(id) - 16 || p[1] > this.BY + 10) return; s.drag = {id, off: p[0] - s.x[id], vx: 0}; spNoise(3400, .8, .06, .05); spBuzz(6); },
  move(s, p, q){
    const d = s.drag; if (!d) return; d.vx = p[0] - q[0]; s.x[d.id] = Math.max(this.X0 - 14, Math.min(this.X0 + 5 * this.GAP + 14, p[0] - d.off));
    const to = Math.max(0, Math.min(5, Math.round((s.x[d.id] - this.X0) / this.GAP))), from = s.a.indexOf(d.id);
    if (to !== from){ s.a.splice(from, 1); s.a.splice(to, 0, d.id); spNoise(1700, 1.2, .05, Math.min(.09, .025 + Math.abs(d.vx) * .006)); spBuzz(4); }
  },
  up(s, p, f){ const d = s.drag; if (!d) return; s.drag = null; spBlip(105, .13, .1); spNoise(700, .7, .06, .05); if (s.a.every((v, i) => v === i)){ s.hop = 0; f.finish('book.tidy', '這樣找書快多了', '書架整整齊齊的，看了很舒服。'); } },
  tick(s, dt){ s.a.forEach((id, i) => { if (!s.drag || s.drag.id !== id) s.x[id] += (this.X0 + i * this.GAP - s.x[id]) * Math.min(1, dt * 16); const want = s.drag && s.drag.id === id ? 1 : 0; s.lift[id] = (s.lift[id] || 0) + (want - (s.lift[id] || 0)) * Math.min(1, dt * 18); }); if (s.drag) s.drag.vx *= .8; if (s.hop >= 0) s.hop += dt; },
  draw(x, s, f){
    x.fillStyle = '#efe6d6'; x.fillRect(0, 0, 360, 360);
    x.fillStyle = '#b98c5e'; spRR(x, 14, 40, 332, 290, 10); x.fill(); x.fillStyle = '#d7b48a'; spRR(x, 26, 52, 308, 240, 6); x.fill(); x.fillStyle = '#9a6f44'; x.fillRect(14, this.BY, 332, 16);
    const one = id => {
      const i = s.a.indexOf(id), h = this.h(id), L = s.lift[id] || 0, hop = s.hop >= 0 ? Math.max(0, Math.sin((s.hop * 5 - i * .5))) * (s.hop < 1.6 ? 14 : 0) : 0;
      x.save(); x.translate(s.x[id], this.BY - L * 16 - hop); x.rotate(s.drag && s.drag.id === id ? Math.max(-.14, Math.min(.14, s.drag.vx * .012)) : 0);
      if (L > .05) spShadow(x, 4, L * 16 + 2, 22, 5, .16 * L);
      x.fillStyle = SP_BOOK_C[id]; spRR(x, -20, -h, 40, h, 5); x.fill(); x.fillStyle = 'rgba(255,255,255,.28)'; x.fillRect(-20, -h + 14, 40, 6); x.fillRect(-20, -26, 40, 6); x.fillStyle = 'rgba(60,40,30,.14)'; x.fillRect(12, -h + 3, 5, h - 6);
      x.fillStyle = 'rgba(255,255,255,.75)'; spRR(x, -7, -h * .62, 14, h * .3, 3); x.fill();
      x.restore();
    };
    s.a.forEach(id => { if (!s.drag || s.drag.id !== id) one(id); }); if (s.drag) one(s.drag.id);
  },
  msg(s, f){ return f.done ? `排好了，從矮到高。<br>${f.end}` : '書被翻亂了。把書拖起來左右移，旁邊的書會讓位。從矮排到高。'; },
  ctl(s, f){ return spHandBtns(f); },
  act(){}
};

/* ---------- 套圈圈 ---------- */
SPH.night = {
  aria: '夜市套圈圈的攤子。把下面的圈圈往後拉，放開就丟出去',
  H: [180, 244], PZ: [[92, 118], [180, 86], [268, 118]],
  init(){ return {pull: null, fly: null, land: null, hitT: -1, hit: -1, n: 0, got: 0, say: ''}; },
  aim(s){ const p = s.pull; return [this.H[0] - p[0] * 2.3, this.H[1] - p[1] * 2.3]; },
  down(s, p){ if (!s.fly && !s.land && Math.hypot(p[0] - this.H[0], p[1] - this.H[1]) < 56){ s.pull = [0, 0]; spBlip(360, .06, .04); spBuzz(6); } },
  move(s, p){ if (s.pull){ let dx = p[0] - this.H[0], dy = Math.max(-6, p[1] - this.H[1]); const d = Math.hypot(dx, dy), m = 112; if (d > m){ dx *= m / d; dy *= m / d; } s.pull = [dx, dy]; } },
  up(s, p, f){
    const q = s.pull; if (!q) return; s.pull = null;
    if (Math.hypot(q[0], q[1]) < 14) return;
    const t = [this.H[0] - q[0] * 2.3, this.H[1] - q[1] * 2.3]; s.fly = {t: 0, x0: this.H[0] + q[0], y0: this.H[1] + q[1], x1: t[0], y1: t[1]}; s.n++; spBlip(700, .22, .05, 'triangle'); spBuzz(8);
  },
  tick(s, dt, f){
    const o = s.fly;
    if (o){ o.t += dt / .62; if (o.t >= 1){ s.fly = null; const k = this.PZ.findIndex(c => Math.hypot(c[0] - o.x1, c[1] - o.y1) <= 24); s.hit = k; s.land = {x: k >= 0 ? this.PZ[k][0] : o.x1, y: k >= 0 ? this.PZ[k][1] + 8 : o.y1, t: 0};
      if (k >= 0){ s.got++; s.hitT = 0; spMade('night.' + SP_PRIZE[k][0]); try { music.chime(2); } catch (e) {} spBuzz(18); s.say = `套中${SP_PRIZE[k][1]}了。<br>${spSay(spWho(), '好厲害，再一次', '攤子的小燈閃了一下。')}`; }
      else { spBlip(150, .12, .06); s.say = ['差一點點。再拉一次。', '圈圈滾到旁邊去了。再來。', '沒關係，丟幾次都可以。'][s.n % 3]; }
      f.ui(); } }
    if (s.land){ s.land.t += dt; if (s.land.t > (s.hit >= 0 ? 1.5 : .8)){ s.land = null; s.hit = -1; } }
    if (s.hitT >= 0){ s.hitT += dt; if (s.hitT > 1.4) s.hitT = -1; }
  },
  ring(x, cx, cy, sc, a){ x.save(); x.translate(cx, cy); x.scale(sc, sc * .5); x.globalAlpha = a == null ? 1 : a; x.strokeStyle = '#e5484d'; x.lineWidth = 9; x.beginPath(); x.arc(0, 0, 30, 0, 7); x.stroke(); x.strokeStyle = 'rgba(255,255,255,.55)'; x.lineWidth = 3; x.beginPath(); x.arc(0, 0, 30, 3.4, 4.6); x.stroke(); x.restore(); x.globalAlpha = 1; },
  draw(x, s, f){
    x.fillStyle = '#2f3560'; x.fillRect(0, 0, 360, 360);
    for (let i = 0; i < 9; i++){ const on = (Math.floor(f.t * 2) + i) % 3 === 0 || s.hitT >= 0; x.fillStyle = on ? ['#ffd34d', '#ff8a66', '#a8e0d0'][i % 3] : 'rgba(255,255,255,.25)'; x.beginPath(); x.arc(24 + i * 39, 22 + Math.sin(i * 1.3) * 5, 6, 0, 7); x.fill(); }
    x.fillStyle = '#c0563e'; x.beginPath(); x.moveTo(40, 60); x.lineTo(320, 60); x.lineTo(352, 190); x.lineTo(8, 190); x.closePath(); x.fill();
    x.fillStyle = 'rgba(255,255,255,.1)'; for (let i = 0; i < 4; i++){ x.beginPath(); x.moveTo(40 + i * 80, 60); x.lineTo(80 + i * 80, 60); x.lineTo(50 + i * 86, 190); x.lineTo(8 + i * 86, 190); x.closePath(); x.fill(); }
    x.fillStyle = '#3d4476'; x.fillRect(0, 190, 360, 170);
    this.PZ.forEach((c, i) => { const z = SP_PRIZE[i], hop = s.hitT >= 0 && s.hit === i ? Math.abs(Math.sin(s.hitT * 9)) * 12 * Math.max(0, 1 - s.hitT) : 0; spShadow(x, c[0], c[1] + 16, 20, 6, .25); x.fillStyle = '#f6e6cf'; x.beginPath(); x.ellipse(c[0], c[1] + 12, 13, 5, 0, 0, 7); x.fill(); x.save(); x.translate(c[0], c[1] - 6 - hop); x.scale(2.1, 2.1); this.prize(x, z[0], z[2]); x.restore(); });
    if (s.land) this.ring(x, s.land.x, s.land.y, .6, s.hit >= 0 ? 1 : Math.max(0, 1 - s.land.t / .8));
    if (s.pull){ const a = this.aim(s), hx = this.H[0] + s.pull[0], hy = this.H[1] + s.pull[1], k = Math.hypot(s.pull[0], s.pull[1]) > 14;
      if (k){ x.fillStyle = 'rgba(255,255,255,.8)'; for (let i = 1; i <= 9; i++){ const u = i / 10; x.beginPath(); x.arc(hx + (a[0] - hx) * u, hy + (a[1] - hy) * u - Math.sin(u * Math.PI) * 50, 3.2 - u * 1.4, 0, 7); x.fill(); } x.strokeStyle = 'rgba(255,255,255,.8)'; x.lineWidth = 2; x.setLineDash([5, 5]); x.beginPath(); x.ellipse(a[0], a[1] + 4, 18, 8, 0, 0, 7); x.stroke(); x.setLineDash([]); }
      spShadow(x, hx, hy + 14, 30, 8, .25); this.ring(x, hx, hy, 1); }
    else if (s.fly){ const o = s.fly, u = o.t, e = u * (2 - u); this.ring(x, o.x0 + (o.x1 - o.x0) * e, o.y0 + (o.y1 - o.y0) * e - Math.sin(u * Math.PI) * 60, 1 - e * .4); }
    else if (!s.land || s.land.t > .25){ spShadow(x, this.H[0], this.H[1] + 14, 30, 8, .25); this.ring(x, this.H[0], this.H[1] + Math.sin(f.t * 2.4) * 2, 1); }
  },
  prize(x, k, c){
    x.fillStyle = c;
    if (k === 'duck'){ x.beginPath(); x.ellipse(0, 2, 8, 6, 0, 0, 7); x.fill(); x.beginPath(); x.arc(5, -5, 4.6, 0, 7); x.fill(); x.fillStyle = '#ff8a66'; x.beginPath(); x.moveTo(9, -6.5); x.lineTo(13, -5); x.lineTo(9, -3.5); x.fill(); x.fillStyle = '#4a3a30'; x.beginPath(); x.arc(6, -6, .9, 0, 7); x.fill(); }
    else if (k === 'star'){ x.beginPath(); for (let i = 0; i < 10; i++){ const r = i % 2 ? 4.2 : 9.5, a = -Math.PI / 2 + i * Math.PI / 5; x.lineTo(Math.cos(a) * r, Math.sin(a) * r); } x.closePath(); x.fill(); }
    else { spRR(x, -6, -4, 12, 8, 4); x.fill(); x.beginPath(); x.moveTo(-6, 0); x.lineTo(-11, -4); x.lineTo(-11, 4); x.closePath(); x.moveTo(6, 0); x.lineTo(11, -4); x.lineTo(11, 4); x.closePath(); x.fill(); }
  },
  msg(s){ return s.say || '按住下面的圈圈往後拉，瞄準了就放開。丟幾次都可以。'; },
  ctl(){ return ''; },
  act(){}
};

/* ---------- 接上去 ---------- */
Object.keys(SPH).forEach(k => {
  if (!SP[k]) return;
  SP[k].free = pg => spHand(pg, SPH[k]);
  SP[k].act = (a, pg, v) => { const f = spFree; if (!f || f.G !== SPH[k]) return; if (a === 'again'){ spHand(pg, SPH[k]); return; } SPH[k].act(a, v, f.st, f); };
});
// 回憶牆：自己捏的麵包
{ const prev = spCard; spCard = function(key){ const p = key.split('.'); if (p[0] === 'bakery' && p[1] === 'free') return {img: `<span class="wl-ic">${spBreadSVG('round', 'choco', +p[2] || 0)}</span>`, t: `自己捏了一個${['白白軟軟的', '金黃的', '有點焦的'][+p[2] || 0]}麵包。`}; return prev.apply(this, arguments); }; }
