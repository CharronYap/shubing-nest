/* 拉花：模擬牛奶流動的版本（1224 第三版）
   使用者 12/24 試了上一版：「拉花很糟糕根本就是畫筆」。上一版是「手指碰到哪裡，哪裡變白」，牛奶本身沒有任何行為。
   查了 Coffee Talk 的開發日誌：他們做的是牛奶的流動，玩家控制「怎麼倒」，圖案是流出來的結果。真的拉花也一樣：
   對著一點倒，先倒的被後倒的往外推成圓；邊倒邊左右搖，一層一層疊成葉子；最後往前一拉收成愛心。

   做法（160×160 的格子，杯子是圓的）：
   - 奶壺的壺嘴是一個「源頭」，每秒流進 Q 的牛奶。表面上每一點都被源頭往外推：離源頭 d 的點，下一刻到 sqrt(d² + Q·dt/π)。
     這個式子可以直接反推，所以每一格只要問「我這裡的牛奶上一刻在哪」，落在源頭裡面的就是剛倒下來的新牛奶。
   - 靠近杯壁推不動（乘上 1 − (r/R)⁶），所以紋路到了杯邊會擠在一起，跟真的一樣。
   - 奶壺移動時，壺嘴附近的表面會被帶著走（最後往前一拉，圓才會被拉出愛心的尖）。
   - 左右搖：每次換方向的那一小段時間，流下來的是咖啡色（油脂被捲進去），所以會留下一條一條深色的線，被後面的牛奶推成一層一層。
   - 牙籤：沒有源頭，只把附近的表面帶著走。
   沒有對錯、不限時間、隨時可以重來。這個檔排在 shopplay.js 後面，蓋掉 SP.cafe.free；按鈕、記錄、關閉都沿用 shopplay.js。 */
SP.cafe.free = function(pg){
  spFreeStop();
  const G = 160, R = 76, C = G / 2, N = 360, Q = 1150;
  pg.classList.add('sp-freepg'); pg.classList.remove('sp-done');
  pg.querySelector('.sp-art').innerHTML = `<div class="sp-cup"><i class="sp-handle"></i><canvas width="${N}" height="${N}" tabindex="0" role="img" aria-label="咖啡杯。按住倒牛奶，停著會長出圓，左右搖會疊出紋路。鍵盤用方向鍵移動、空白鍵倒"></canvas><span class="sp-steam" aria-hidden="true"><i></i><i></i><i></i></span>
    <span class="sp-jug" aria-hidden="true"><svg viewBox="0 0 80 110"><path class="sp-jug-m" d="M8 60V108" stroke="#fffaf0" stroke-width="6" stroke-linecap="round"/><path d="M8 58L22 44L26 8H70L74 70Q74 84 60 84H38Q24 84 22 70z" fill="#dfe4ea" stroke="#aab2bd" stroke-width="3" stroke-linejoin="round"/><path d="M72 24q14 4 12 22t-12 22" fill="none" stroke="#aab2bd" stroke-width="5" stroke-linecap="round"/><path d="M30 14H66" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".7"/></svg></span></div>`;
  const cup = pg.querySelector('.sp-cup'), cv = pg.querySelector('canvas'), x = cv.getContext('2d'), jug = pg.querySelector('.sp-jug');
  const small = document.createElement('canvas'); small.width = small.height = G; const sx = small.getContext('2d'), img = sx.createImageData(G, G);
  let a = new Float32Array(G * G), b = new Float32Array(G * G);
  const mask = new Uint8Array(G * G), wall = new Float32Array(G * G), base = new Uint8Array(G * G * 3);
  for (let j = 0; j < G; j++) for (let i = 0; i < G; i++){
    const k = j * G + i, r2 = ((i - C) * (i - C) + (j - C) * (j - C)) / (R * R);
    mask[k] = r2 <= 1.03 ? 1 : 0; wall[k] = Math.max(0, 1 - r2 * r2 * r2);
    const d = Math.min(1, Math.hypot(i - C + 14, j - C + 18) / (R * 1.5));   // 咖啡：左上亮一點，邊緣深一點
    base[k * 3] = 168 - d * 62; base[k * 3 + 1] = 116 - d * 50; base[k * 3 + 2] = 78 - d * 38;
  }
  const f = spFree = {tool: 'milk', down: false, px: C, py: C + 16, lx: C, ly: C + 16, vx: 0, vy: 0, rx: 0, ry: 0, brown: 0, rev: 0, used: 0, max: 8, moved: 0, t: 0, raf: 0, done: false, snd: null, who: '', touch: false, pourOff(){}};
  f.count = () => { let n = 0; for (let k = 0; k < a.length; k++) if (a[k] > .5) n++; return n; };
  f.at = (i, j) => a[Math.round(j) * G + Math.round(i)];
  const pourOn = () => {
    try {
      if (typeof music === 'undefined' || !music.sfxOn || !music.sfxOn()) return;
      if (!f.snd){
        const ac = music.ctx(), out = music.sfxNode(.5, 1); if (!ac || !out) return;
        const n = Math.floor(ac.sampleRate * 2), bf = ac.createBuffer(1, n, ac.sampleRate), d = bf.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
        const src = ac.createBufferSource(); src.buffer = bf; src.loop = true;
        const bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1300; bp.Q.value = 1.2;
        const g = ac.createGain(); g.gain.value = 0; src.connect(bp); bp.connect(g); g.connect(out); src.start();
        f.snd = {ac, src, g, bp};
      }
    } catch (e) {}
  };
  const pourVol = v => { try { if (f.snd){ f.snd.g.gain.setTargetAtTime(v, f.snd.ac.currentTime, .06); } } catch (e) {} };
  f.pourOff = () => pourVol(0);
  const sample = (u, v) => {
    if (u < 0) u = 0; else if (u > G - 1.001) u = G - 1.001; if (v < 0) v = 0; else if (v > G - 1.001) v = G - 1.001;
    const i = u | 0, j = v | 0, fu = u - i, fv = v - j, k = j * G + i;
    return (a[k] * (1 - fu) + a[k + 1] * fu) * (1 - fv) + (a[k + G] * (1 - fu) + a[k + G + 1] * fu) * fv;
  };
  const step = dt => {
    const pour = f.down && f.tool === 'milk' && f.used < f.max, pick = f.down && f.tool === 'pick', sp = Math.hypot(f.vx, f.vy);
    if (!pour && !(pick && sp > 1)) return false;
    const thin = pour ? Math.max(.12, 1 - sp / 230) : 1;   // 奶壺移得快＝水柱細：倒進去的少，主要是把表面帶著走（最後那一拉才切得出愛心的凹口）
    const px = f.px, py = f.py, qd = Q * thin * dt / Math.PI, inj = f.brown > 0 ? 0 : 1, sg = pour ? 170 : 90, dk = pour ? .45 + (1 - thin) * .5 : 1, mx = f.vx * dt * dk, my = f.vy * dt * dk;
    for (let j = 0; j < G; j++) for (let i = 0; i < G; i++){
      const k = j * G + i; if (!mask[k]){ b[k] = 0; continue; }
      const dx = i - px, dy = j - py, d2 = dx * dx + dy * dy; let ox = i, oy = j;
      if (pour){ const q = qd * wall[k]; if (d2 <= q){ b[k] = inj; continue; } const s = Math.sqrt((d2 - q) / d2); ox = px + dx * s; oy = py + dy * s; }
      if (d2 < sg * 6){ const g = Math.exp(-d2 / sg); ox -= mx * g; oy -= my * g; }
      b[k] = sample(ox, oy);
    }
    const t = a; a = b; b = t; return true;
  };
  const paint = () => {
    const D = img.data;
    for (let k = 0; k < G * G; k++){
      let s = (a[k] - .3) / .4; s = s < 0 ? 0 : s > 1 ? 1 : s * s * (3 - 2 * s);
      const r = base[k * 3], g = base[k * 3 + 1], bl = base[k * 3 + 2], o = k * 4;
      D[o] = r + (252 - r) * s; D[o + 1] = g + (243 - g) * s; D[o + 2] = bl + (226 - bl) * s; D[o + 3] = 255;
    }
    sx.putImageData(img, 0, 0);
    x.clearRect(0, 0, N, N); x.save(); x.beginPath(); x.arc(N / 2, N / 2, R / G * N, 0, 7); x.clip();
    x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high'; x.drawImage(small, 0, 0, N, N);
    x.globalAlpha = .14; x.fillStyle = '#fff'; x.beginPath(); x.ellipse(N / 2 - 56, N / 2 - 74, 46, 20, -.6, 0, 7); x.fill(); x.globalAlpha = 1;
    x.restore();
    if (f.kb && !f.done){ x.strokeStyle = '#23264a'; x.lineWidth = 2; x.setLineDash(f.down ? [] : [4, 4]); x.beginPath(); x.arc(f.px / G * N, f.py / G * N, 10, 0, 7); x.stroke(); x.setLineDash([]); }
    if (f.down && f.tool === 'pick' && !f.done){ x.fillStyle = '#5e3a22'; x.beginPath(); x.arc(f.px / G * N, f.py / G * N, 3, 0, 7); x.fill(); }
  };
  const bar = () => { const e = pg.querySelector('.sp-milk i'); if (e) e.style.width = Math.max(0, (1 - f.used / f.max) * 100).toFixed(1) + '%'; const m = pg.querySelector('.sp-msg'); if (m && !f.done && f.used >= f.max && m.dataset.s !== 'full'){ m.dataset.s = 'full'; m.textContent = '牛奶倒完了。可以用牙籤帶一帶表面，或是按「好了」。'; f.pourOff(); } };
  const jugAt = () => {
    const on = f.down && f.tool === 'milk' && f.used < f.max && !f.done;
    jug.classList.toggle('on', on);
    if (on){ jug.style.left = (6 + f.px / G * 88).toFixed(2) + '%'; jug.style.top = (6 + f.py / G * 88).toFixed(2) + '%'; }
  };
  let last = performance.now();
  const loop = now => {
    if (spFree !== f) return;
    const dt = Math.min(.034, (now - last) / 1000); last = now; f.t += dt;
    if (f.down && !f.done){
      // 奶壺（或牙籤）的速度，格／秒，稍微平滑
      const ivx = Math.max(-420, Math.min(420, (f.px - f.lx) / dt)), ivy = Math.max(-420, Math.min(420, (f.py - f.ly) / dt));
      f.vx += (ivx - f.vx) * .55; f.vy += (ivy - f.vy) * .55; f.lx = f.px; f.ly = f.py;
      const sp = Math.hypot(f.vx, f.vy);
      if (f.tool === 'milk' && f.used < f.max){
        // 換方向：那一小段流下來的是咖啡色，留下一條線
        if (sp > 34){ if (f.rx * f.vx + f.ry * f.vy < 0 && f.t - f.rev > .14){ f.brown = Math.max(.09, Math.min(.2, (f.t - f.rev) * .42)); f.rev = f.t; } /* 深色那一段大約佔每一趟的四成 */ f.rx = f.vx; f.ry = f.vy; }
        f.used += dt; f.brown = Math.max(0, f.brown - dt); pourVol(.05 + Math.min(.04, sp / 6000)); bar();
      } else if (f.tool === 'pick') f.moved += sp * dt;
      step(dt);
      if (!REDUCE) cup.style.transform = `translate(${((f.px - C) * .05).toFixed(2)}px,${((f.py - C) * .05).toFixed(2)}px) rotate(${((f.px - C) * .02).toFixed(2)}deg)`;
    }
    jugAt(); paint();
    f.raf = requestAnimationFrame(loop);
  };
  const clampIn = (u, v) => { const dx = u - C, dy = v - C, d = Math.hypot(dx, dy), m = R - 5; return d > m ? [C + dx / d * m, C + dy / d * m] : [u, v]; };
  const at = e => { const r = cv.getBoundingClientRect(); return clampIn((e.clientX - r.left) / r.width * G, (e.clientY - r.top) / r.height * G - (e.pointerType === 'touch' && f.tool === 'milk' ? 18 : 0)); };   // 手指會擋住：壺嘴在手指上面一點
  const start = p => { [f.px, f.py] = p; f.lx = f.px; f.ly = f.py; f.vx = f.vy = f.rx = f.ry = 0; f.brown = 0; f.down = true; if (f.tool === 'milk' && f.used < f.max){ pourOn(); pourVol(.05); try { if (navigator.vibrate) navigator.vibrate(8); } catch (e) {} } const m = pg.querySelector('.sp-msg'); if (m && m.dataset.s === 'hint') f.ui(); };
  const up = () => { if (!f.down) return; f.down = false; f.pourOff(); cup.style.transform = ''; };
  cv.addEventListener('pointerdown', e => { if (f.done) return; e.preventDefault(); f.kb = false; try { cv.setPointerCapture(e.pointerId); } catch (err) {} start(at(e)); });
  cv.addEventListener('pointermove', e => { if (f.down) [f.px, f.py] = at(e); });
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up); cv.addEventListener('lostpointercapture', up);
  cv.addEventListener('keydown', e => {
    const d = {ArrowLeft: [-5, 0], ArrowRight: [5, 0], ArrowUp: [0, -5], ArrowDown: [0, 5]}[e.key];
    if (d){ e.preventDefault(); f.kb = true; [f.px, f.py] = clampIn(f.px + d[0], f.py + d[1]); if (!f.down){ f.lx = f.px; f.ly = f.py; } }
    else if (e.key === ' ' && !f.done){ e.preventDefault(); f.kb = true; if (!f.down) start([f.px, f.py]); }
  });
  cv.addEventListener('keyup', e => { if (e.key === ' ') up(); });
  f.ui = () => {
    const m = pg.querySelector('.sp-msg'); m.dataset.s = '';
    if (f.done){
      m.innerHTML = `你的拉花做好了。<br>${spSay(f.who, f.count() > 3000 ? '好大一朵，看起來好好喝' : '可以先拍照再喝嗎', '熱熱的，還在冒煙。')}`;
      pg.querySelector('.sp-ctl').innerHTML = '<button type="button" class="btn y" data-sp="again">再做一杯</button>';
    } else {
      m.textContent = f.tool === 'milk' ? '按住咖啡倒牛奶。停著不動會長出一個圓；一邊倒一邊左右搖，會疊出一層一層；最後往前一拉收尾。' : '牙籤劃過去，表面的牛奶會被帶著走。';
      pg.querySelector('.sp-ctl').innerHTML = `<div class="sp-milk" role="progressbar" aria-label="還有多少牛奶"><i></i></div><div class="sp-grp">${spBtn('tool', 'milk', '奶壺', f.tool === 'milk')}${spBtn('tool', 'pick', '牙籤', f.tool === 'pick')}</div><button type="button" class="btn" data-sp="again">重來</button><button type="button" class="btn y" data-sp="done">好了</button>`;
      bar();
    }
    pg.classList.toggle('sp-done', f.done);
  };
  f.ui(); paint(); f.raf = requestAnimationFrame(loop);
};
