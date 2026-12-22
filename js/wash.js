/* ================= 洗澎澎（試玩版，2026-12-22） =================
   使用者 12/22 看了 4388.fun 的《泥巴小豬洗澎澎》說「做類似這個遊戲的」。只借「拿水管把泥巴沖掉」這個玩法；娃娃、畫面、程式都是小窩自己的。
   放在電視小遊戲清單最下面。排在 NEST_JS 最後面，把 gameMenu 包一層，js/games.js 不用改。樣式寫在這個檔裡（class 都是 ws- 開頭）。
   玩法：家裡隨機一隻娃娃滿身泥巴，按住畫面拖著水柱沖，泥巴一層一層變淡、掉下來。沖到 95% 乾淨就算洗好，娃娃說一句話。
     不計時、不會失敗；中途關掉只是那一局沒有幣。給幣照電視小遊戲的規矩（gameEnd，成績固定算 4）。
   泥巴只畫在娃娃身上：先在畫布上畫一堆泥塊，再用娃娃的去背照片當遮罩（destination-in）。沖水是在泥巴那一層挖掉（destination-out）。
   還沒做：存檔紀錄（洗過幾次）、跟挖挖土接起來（填土填到變髒才要洗）。台詞是試玩用的初稿，使用者還沒看過。 */
(() => {
  if (typeof gameMenu !== 'function' || typeof gameShell !== 'function') return;
  const N = 600;   // 畫布裡面的大小，跟螢幕多大無關
  const WS_ICON = '<svg viewBox="0 0 40 40"><rect x="3" y="3" width="34" height="34" rx="9" fill="#bfe3f2"/><path d="M9 31l12-12" stroke="#4c9a78" stroke-width="5" stroke-linecap="round"/><rect x="19" y="13" width="9" height="6" rx="2" transform="rotate(-45 23.5 16)" fill="#f2c84a"/><circle cx="30" cy="9" r="2" fill="#fff"/><circle cx="33" cy="14" r="1.5" fill="#fff"/><circle cx="26" cy="6" r="1.4" fill="#fff"/></svg>';
  const WS_SAY = {
    sloth: ['洗好了。香香的，想睡了。', '水溫剛剛好，謝謝你。'],
    egg: ['洗完了嗎。好累。', '乾淨了。可以躺了。'],
    dog: ['汪！乾淨了！可以再去挖土嗎？', '甩一甩！水都給你！'],
    moodeng: ['再沖！還要再沖！', '洗好了！我要去踩水！'],
    nyanko: ['本大爺本來就不髒。', '哼，這次就讓你洗。'],
    dino: ['泥巴沒了，躲起來會被看到。', '尾巴後面也洗到了，謝謝。'],
    snoopy: ['乾淨的狗，才寫得出乾淨的故事。', '這一段可以寫進下一章。'],
    piggy: ['洗得還可以。耳朵後面有沖到嗎？', '嗯，這樣才像店長。'],
    platy: ['水好舒服……可以再沖一下嗎？', '謝謝你，我變得亮亮的。'],
  };
  function css(){
    if (document.getElementById('ws-css')) return;
    const s = document.createElement('style'); s.id = 'ws-css';
    s.textContent = `
.ws-wrap{display:flex;flex-direction:column;align-items:center;gap:10px;padding:4px 0 2px}
.ws-stage{position:relative;width:min(100%,430px);aspect-ratio:1;border-radius:18px;overflow:hidden;touch-action:none;user-select:none;-webkit-user-select:none;cursor:crosshair;
  background:linear-gradient(#cfe8f3 0 68%,#a9cfe0 68% 100%)}
.ws-stage::before{content:"";position:absolute;inset:0 0 32% 0;background:
  linear-gradient(90deg,rgba(255,255,255,.55) 2px,transparent 2px) 0 0/16.66% 100%,
  linear-gradient(rgba(255,255,255,.55) 2px,transparent 2px) 0 0/100% 25%}
.ws-stage canvas{position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none}
.ws-doll,.ws-mud{transform-origin:50% 86%}
.ws-stage.spray .ws-doll,.ws-stage.spray .ws-mud{animation:wsJig .22s ease-in-out infinite}
@keyframes wsJig{0%,100%{transform:rotate(0)}25%{transform:rotate(-.9deg)}75%{transform:rotate(.9deg)}}
.ws-stage.done .ws-doll{animation:wsHop .7s cubic-bezier(.3,1.4,.6,1) 2}
@keyframes wsHop{0%,100%{transform:translateY(0)}45%{transform:translateY(-7%)}}
.ws-bar{width:min(100%,430px);height:14px;border-radius:7px;background:rgba(35,38,74,.14);overflow:hidden}
.ws-bar i{display:block;height:100%;width:0;border-radius:7px;background:#4fb0b8;transition:width .25s ease-out}
.ws-tip{margin:0;font-size:14px;opacity:.8;text-align:center}
.ws-bub{position:absolute;left:50%;top:6%;transform:translateX(-50%);max-width:86%;padding:8px 14px;border-radius:14px;background:#fbf6ea;color:#23264a;font-size:15px;box-shadow:0 3px 0 rgba(35,38,74,.18);z-index:3}
@media (prefers-reduced-motion:reduce){.ws-stage.spray .ws-doll,.ws-stage.spray .ws-mud,.ws-stage.done .ws-doll{animation:none}}`;
    document.head.appendChild(s);
  }
  const rnd = (a, b) => a + Math.random() * (b - a);

  /* ---------- 聲音（2026-12-22 使用者：「沖洗的特效音樂」） ----------
     全部用 Web Audio 現場做出來，不用另外的聲音檔：
       沖水聲：一段雜訊循環播，過兩個濾波器變成水管噴水的「嘶——」；打到泥巴時悶一點、打到乾淨的地方亮一點，音量有一點點起伏。
       泥塊掉下來：一聲短短的「啵」（往下滑的低音加一點雜訊）。
       洗到一半、快好了：一顆水珠的「叮」。
       洗好了：音樂盒那樣的四個音往上，再疊遊戲原本的亮晶晶（audio/sfx/sparkle.m4a）。
     跟家裡的音效走同一條線：用 music.ctx() 那一個 AudioContext，接 music.sfxNode（音量面板的音效滑桿會一起調），音效關著（music.sfxOn）就完全不出聲。
     分頁到背景、關掉遊戲、放開手指，水聲都會停。 */
  const SFX = (() => {
    let ac = null, out = null, noise = null, spray = null, spark = null, lastPlop = 0;
    const on = () => !document.hidden && (typeof music === 'undefined' || !music.sfxOn || music.sfxOn());
    function init(){
      if (ac) return ac;
      const A = window.AudioContext || window.webkitAudioContext;
      try { ac = typeof music !== 'undefined' && music.ctx ? music.ctx() : (A ? new A() : null); } catch (e) { ac = null; }
      if (!ac) return null;
      out = typeof music !== 'undefined' && music.sfxNode ? music.sfxNode(.5, 1) : null;
      if (!out){ out = ac.createGain(); out.gain.value = .5; out.connect(ac.destination); }
      const len = ac.sampleRate * 2; noise = ac.createBuffer(1, len, ac.sampleRate);
      const d = noise.getChannelData(0); for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      fetch('audio/sfx/sparkle.m4a?v=' + (typeof NEST_V !== 'undefined' ? NEST_V : '')).then(r => (r.ok ? r.arrayBuffer() : Promise.reject())).then(b => new Promise((ok, no) => ac.decodeAudioData(b, ok, no))).then(x => { spark = x; }).catch(() => {});
      return ac;
    }
    const wake = () => { if (!on() || !init()) return null; if (ac.state !== 'running') try { ac.resume().catch(() => {}); } catch (e) {} return ac; };
    function sprayOn(){
      if (spray || !wake()) return;
      const src = ac.createBufferSource(), hp = ac.createBiquadFilter(), lp = ac.createBiquadFilter(), g = ac.createGain(), lfo = ac.createOscillator(), lg = ac.createGain();
      src.buffer = noise; src.loop = true;
      hp.type = 'highpass'; hp.frequency.value = 450; lp.type = 'lowpass'; lp.frequency.value = 2600; lp.Q.value = .3;   // 2026-12-22 使用者：「有一點太尖」，原本 1400～6500
      g.gain.value = 0; g.gain.setTargetAtTime(.5, ac.currentTime, .05);
      lfo.frequency.value = 7; lg.gain.value = .07; lfo.connect(lg); lg.connect(g.gain);   // 水壓一點點起伏
      src.connect(hp); hp.connect(lp); lp.connect(g); g.connect(out); src.start(); lfo.start();
      spray = {src, lfo, g, lp};
    }
    function sprayOff(){
      if (!spray) return;
      const s = spray; spray = null;
      try { s.g.gain.cancelScheduledValues(ac.currentTime); s.g.gain.setTargetAtTime(0, ac.currentTime, .06); s.src.stop(ac.currentTime + .4); s.lfo.stop(ac.currentTime + .4); } catch (e) {}
    }
    // 打在泥巴上（mud = true）悶一點，打在洗乾淨的地方亮一點
    function sprayTone(mud){ if (spray) try { spray.lp.frequency.setTargetAtTime(mud ? 1700 : 3000, ac.currentTime, .08); } catch (e) {} }
    function plop(){
      const now = performance.now(); if (now - lastPlop < 110 || !on() || !ac || ac.state !== 'running') return; lastPlop = now;
      const t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain(), f0 = rnd(170, 240);
      o.type = 'sine'; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f0 * .38, t + .13);
      g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.5, t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + .17);
      o.connect(g); g.connect(out); o.start(t); o.stop(t + .2);
      const n = ac.createBufferSource(), nf = ac.createBiquadFilter(), ng = ac.createGain();
      n.buffer = noise; nf.type = 'lowpass'; nf.frequency.value = 700;
      ng.gain.setValueAtTime(.22, t); ng.gain.exponentialRampToValueAtTime(.0001, t + .09);
      n.connect(nf); nf.connect(ng); ng.connect(out); n.start(t, Math.random()); n.stop(t + .1);
    }
    function note(f, at, vol = .32, dur = .9){
      const t = ac.currentTime + at, o = ac.createOscillator(), o2 = ac.createOscillator(), g = ac.createGain();
      o.type = 'sine'; o.frequency.value = f; o2.type = 'sine'; o2.frequency.value = f * 3.01;   // 加一個高的泛音，像音樂盒的簧片
      const g2 = ac.createGain(); g2.gain.value = .07;
      g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
      o.connect(g); o2.connect(g2); g2.connect(g); g.connect(out); o.start(t); o2.start(t); o.stop(t + dur + .05); o2.stop(t + dur + .05);
    }
    function drip(hi){ if (!on() || !ac || ac.state !== 'running') return; note(hi ? 784 : 659, 0, .22, .5); }
    function finish(){
      if (!wake()) return;
      [523, 659, 784, 1047].forEach((f, i) => note(f, i * .11, .3, 1.1));
      note(1319, .5, .2, 1.4);
      if (spark){ const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = spark; g.gain.value = .3; s.connect(g); g.connect(out); s.start(ac.currentTime + .15); }
    }
    return {sprayOn, sprayOff, sprayTone, plop, drip, finish, state: () => ({ctx: ac ? ac.state : 'none', spray: !!spray, sparkle: !!spark, on: on()})};
  })();
  const loadImg = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });

  function play(){
    css();
    const have = (typeof DOLLS !== 'undefined' ? DOLLS : Object.keys(SPR)).filter(d => SPR[d] && (typeof DOLL_N === 'undefined' || DOLL_N[d]));
    const pool = have.length ? have : ['sloth'];
    let id = pool[Math.floor(Math.random() * pool.length)];
    if (pool.length > 1 && id === play.last) id = pool[(pool.indexOf(id) + 1) % pool.length];   // 連玩兩局不要同一隻
    play.last = id;
    const name = DOLL_NAME[id] || '娃娃';
    const o = gameShell('洗澎澎', `<div class="gm-body"><div class="ws-wrap">
      <div class="ws-stage" role="img" aria-label="滿身泥巴的${name}"><canvas class="ws-doll" width="${N}" height="${N}"></canvas><canvas class="ws-mud" width="${N}" height="${N}"></canvas><canvas class="ws-fx" width="${N}" height="${N}"></canvas></div>
      <div class="ws-bar" role="progressbar" aria-label="洗乾淨了多少" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><i></i></div>
      <p class="ws-tip">${name}滿身泥巴。按住畫面，拖著水柱把泥巴沖掉。</p></div></div>`);
    const stage = o.querySelector('.ws-stage'), bar = o.querySelector('.ws-bar'), tip = o.querySelector('.ws-tip');
    const cd = o.querySelector('.ws-doll').getContext('2d'), cm = o.querySelector('.ws-mud').getContext('2d', {willReadFrequently: true}), cf = o.querySelector('.ws-fx').getContext('2d');
    let total = 1, down = false, px = N / 2, py = N / 2, lx = px, ly = py, done = false, lastCount = 0, pct = 0, mark50 = false, mark80 = false;
    const parts = [];   // 水滴、掉下來的泥塊、最後的亮晶晶
    const alive = () => o.isConnected;
    const watch = setInterval(() => { if (!alive()){ SFX.sprayOff(); clearInterval(watch); } else if (document.hidden && down){ down = false; stage.classList.remove('spray'); SFX.sprayOff(); } }, 250);

    loadImg(SPR[id]).then(img => {
      if (!alive()) return;
      // 娃娃：放在中間偏下，最長的那一邊占畫布 74%
      // 去背照片四周有空白：先量出娃娃真的占到哪裡（bb），照那一塊來放大和對齊，腳才會踩在影子上
      const tc = document.createElement('canvas'), T = 120; tc.width = tc.height = T;
      const tx = tc.getContext('2d'); tx.drawImage(img, 0, 0, T, T);
      const td = tx.getImageData(0, 0, T, T).data; let x0 = T, y0 = T, x1 = 0, y1 = 0;
      for (let yy = 0; yy < T; yy++) for (let xx = 0; xx < T; xx++) if (td[(yy * T + xx) * 4 + 3] > 40){ if (xx < x0) x0 = xx; if (xx > x1) x1 = xx; if (yy < y0) y0 = yy; if (yy > y1) y1 = yy; }
      if (x1 <= x0 || y1 <= y0){ x0 = 0; y0 = 0; x1 = T - 1; y1 = T - 1; }
      const bw = (x1 - x0 + 1) / T * img.width, bh = (y1 - y0 + 1) / T * img.height;
      const k = N * .72 / Math.max(bw, bh), w = img.width * k, h = img.height * k;
      const x = N / 2 - (x0 / T * img.width + bw / 2) * k, y = N * .9 - (y1 + 1) / T * img.height * k;
      cd.fillStyle = 'rgba(35,38,74,.16)'; cd.beginPath(); cd.ellipse(N / 2, N * .895, bw * k * .44, N * .03, 0, 0, 7); cd.fill();
      cd.drawImage(img, x, y, w, h);
      // 泥巴：一團一團的泥塊，深淺三種顏色，再用娃娃的形狀裁掉外面的
      const mud = ['#4f3a2c', '#5d4636', '#43301f'];   // 偏深、偏灰的泥巴色，咖啡色的娃娃身上也看得出來
      for (let i = 0; i < 26; i++){
        const bx = rnd(x, x + w), by = rnd(y, y + h), br = rnd(w * .07, w * .17);
        cm.fillStyle = mud[i % 3];
        for (let j = 0; j < 7; j++){ cm.beginPath(); cm.arc(bx + rnd(-br, br) * .8, by + rnd(-br, br) * .8, br * rnd(.45, .8), 0, 7); cm.fill(); }
      }
      cm.globalAlpha = .55;
      for (let i = 0; i < 70; i++){ cm.fillStyle = i % 2 ? '#8a7662' : '#2f2118'; cm.beginPath(); cm.arc(rnd(x, x + w), rnd(y, y + h), rnd(3, 9), 0, 7); cm.fill(); }
      cm.globalAlpha = 1;
      cm.globalCompositeOperation = 'destination-in'; cm.drawImage(img, x, y, w, h); cm.globalCompositeOperation = 'source-over';
      total = Math.max(1, count());
      bind(); loop();
    }).catch(() => { tip.textContent = '圖片沒有載到，關掉再開一次試試。'; });

    // 還剩多少泥巴：每 6 個點看一個，夠準也夠快
    function count(){
      const d = cm.getImageData(0, 0, N, N).data; let n = 0;
      for (let yy = 0; yy < N; yy += 6) for (let xx = 0; xx < N; xx += 6) if (d[(yy * N + xx) * 4 + 3] > 110) n++;   // 只剩淡淡一層的算洗掉了
      return n;
    }
    function at(e){ const r = stage.getBoundingClientRect(); px = (e.clientX - r.left) / r.width * N; py = (e.clientY - r.top) / r.height * N; }
    function bind(){
      stage.addEventListener('pointerdown', e => { if (done) return; down = true; at(e); lx = px; ly = py; SFX.sprayOn(); try { stage.setPointerCapture(e.pointerId); } catch (x) {} stage.classList.add('spray'); e.preventDefault(); });
      stage.addEventListener('pointermove', e => { if (down) at(e); });
      const up = () => { down = false; stage.classList.remove('spray'); SFX.sprayOff(); };
      stage.addEventListener('pointerup', up); stage.addEventListener('pointercancel', up); stage.addEventListener('lostpointercapture', up);
    }
    function wash(){
      // 水柱打到的地方有沒有泥巴：有的話噴幾塊泥下來
      const a = cm.getImageData(Math.max(0, Math.min(N - 1, px | 0)), Math.max(0, Math.min(N - 1, py | 0)), 1, 1).data[3];
      const R = 46, g = cm.createRadialGradient(px, py, 4, px, py, R);
      g.addColorStop(0, 'rgba(0,0,0,.5)'); g.addColorStop(.6, 'rgba(0,0,0,.22)'); g.addColorStop(1, 'rgba(0,0,0,0)');
      cm.globalCompositeOperation = 'destination-out'; cm.fillStyle = g; cm.beginPath(); cm.arc(px, py, R, 0, 7); cm.fill();
      // 手指滑得快時，上一格到這一格中間也要沖到，不然會留下一點一點沒洗到的
      const dist = Math.hypot(px - lx, py - ly), steps = Math.min(24, Math.floor(dist / 18));
      for (let i = 1; i < steps; i++){
        const qx = lx + (px - lx) * i / steps, qy = ly + (py - ly) * i / steps, q = cm.createRadialGradient(qx, qy, 4, qx, qy, R);
        q.addColorStop(0, 'rgba(0,0,0,.5)'); q.addColorStop(.6, 'rgba(0,0,0,.22)'); q.addColorStop(1, 'rgba(0,0,0,0)');
        cm.fillStyle = q; cm.beginPath(); cm.arc(qx, qy, R, 0, 7); cm.fill();
      }
      lx = px; ly = py;
      cm.globalCompositeOperation = 'source-over';
      SFX.sprayTone(a > 120);
      if (a > 120 && Math.random() < .5) SFX.plop();
      if (REDUCE) return;
      for (let i = 0; i < 3; i++) parts.push({k: 'w', x: px + rnd(-10, 10), y: py + rnd(-10, 10), vx: rnd(-3.4, 3.4), vy: rnd(-4.5, 1), r: rnd(2.5, 5), t: 0, life: rnd(16, 28)});
      if (a > 120 && Math.random() < .5) parts.push({k: 'm', x: px + rnd(-14, 14), y: py + rnd(-8, 8), vx: rnd(-1.6, 1.6), vy: rnd(-1, 1.5), r: rnd(4, 9), t: 0, life: rnd(34, 50)});
    }
    function hose(){
      // 水管從右下角伸進來，噴嘴朝著手指；水柱一段一段的白線
      const hx = N * .93, hy = N * .97, ang = Math.atan2(py - hy, px - hx), nx = hx + Math.cos(ang) * 70, ny = hy + Math.sin(ang) * 70;
      cf.lineCap = 'round';
      cf.strokeStyle = '#3f8f6c'; cf.lineWidth = 22; cf.beginPath(); cf.moveTo(N * 1.02, N * 1.04); cf.lineTo(hx, hy); cf.stroke();
      cf.strokeStyle = '#f2c84a'; cf.lineWidth = 18; cf.beginPath(); cf.moveTo(hx, hy); cf.lineTo(nx, ny); cf.stroke();
      cf.strokeStyle = '#c9a03a'; cf.lineWidth = 12; cf.beginPath(); cf.moveTo(nx, ny); cf.lineTo(nx + Math.cos(ang) * 14, ny + Math.sin(ang) * 14); cf.stroke();
      if (!down) return;
      const sx = nx + Math.cos(ang) * 16, sy = ny + Math.sin(ang) * 16;
      cf.strokeStyle = 'rgba(255,255,255,.55)'; cf.lineWidth = 15; cf.beginPath(); cf.moveTo(sx, sy); cf.lineTo(px, py); cf.stroke();
      cf.strokeStyle = 'rgba(160,220,240,.9)'; cf.lineWidth = 7; cf.setLineDash([18, 12]); cf.lineDashOffset = -performance.now() / 12;
      cf.beginPath(); cf.moveTo(sx, sy); cf.lineTo(px, py); cf.stroke(); cf.setLineDash([]);
      cf.fillStyle = 'rgba(255,255,255,.7)'; cf.beginPath(); cf.arc(px, py, 20 + Math.sin(performance.now() / 60) * 4, 0, 7); cf.fill();
    }
    function loop(){
      if (!alive()) return;
      cf.clearRect(0, 0, N, N);
      if (down && !done) wash();
      for (let i = parts.length - 1; i >= 0; i--){
        const p = parts[i]; p.t++; p.x += p.vx; p.y += p.vy; p.vy += p.k === 's' ? 0 : .32;
        if (p.t > p.life || p.y > N + 20){ parts.splice(i, 1); continue; }
        const f = 1 - p.t / p.life;
        if (p.k === 's'){ cf.fillStyle = `rgba(255,236,150,${f})`; const r = p.r * (.6 + f); cf.beginPath(); cf.moveTo(p.x, p.y - r); cf.lineTo(p.x + r * .3, p.y - r * .3); cf.lineTo(p.x + r, p.y); cf.lineTo(p.x + r * .3, p.y + r * .3); cf.lineTo(p.x, p.y + r); cf.lineTo(p.x - r * .3, p.y + r * .3); cf.lineTo(p.x - r, p.y); cf.lineTo(p.x - r * .3, p.y - r * .3); cf.fill(); }
        else { cf.fillStyle = p.k === 'm' ? `rgba(79,58,44,${Math.min(1, f * 1.6)})` : `rgba(190,232,246,${f})`; cf.beginPath(); cf.arc(p.x, p.y, p.r, 0, 7); cf.fill(); }
      }
      if (!done) hose();
      const now = performance.now();
      if (!done && down && now - lastCount > 220){
        lastCount = now;
        pct = Math.max(pct, Math.min(100, Math.round((1 - count() / total) * 100)));
        bar.firstElementChild.style.width = pct + '%'; bar.setAttribute('aria-valuenow', pct);
        if (pct >= 95) finish();
        else {
          if (pct >= 50 && !mark50){ mark50 = true; SFX.drip(false); }
          if (pct >= 80 && !mark80){ mark80 = true; SFX.drip(true); tip.textContent = '快好了，看看哪裡還有泥巴。'; }
        }
      }
      gmRaf = requestAnimationFrame(loop);
    }
    function finish(){
      done = true; down = false; stage.classList.remove('spray'); stage.classList.add('done'); SFX.sprayOff(); SFX.finish();
      cm.clearRect(0, 0, N, N); bar.firstElementChild.style.width = '100%'; bar.setAttribute('aria-valuenow', 100);
      if (!REDUCE) for (let i = 0; i < 22; i++) parts.push({k: 's', x: rnd(N * .2, N * .8), y: rnd(N * .2, N * .8), vx: rnd(-.6, .6), vy: rnd(-1.2, -.2), r: rnd(8, 18), t: -i * 2, life: rnd(36, 60)});
      const line = WS_SAY[id] ? WS_SAY[id][Math.floor(Math.random() * WS_SAY[id].length)] : '洗好了，謝謝你。';
      const b = document.createElement('div'); b.className = 'ws-bub'; b.textContent = line; stage.appendChild(b);
      tip.textContent = `${name}洗乾淨了。`;
      setTimeout(() => { if (alive()) gameEnd(o, `${name}洗得亮晶晶的。牠說：「${line}」`, 4, play); }, REDUCE ? 1200 : 2600);
    }
    play.debug = {pct: () => pct, id, sfx: SFX.state, sweep: () => { for (let yy = 40; yy < N; yy += 34) for (let xx = 40; xx < N; xx += 34){ px = xx; py = yy; for (let j = 0; j < 4; j++) wash(); } down = true; lastCount = 0; setTimeout(() => { down = false; }, 400); }};
  }

  /* ---------- 放進電視小遊戲清單 ---------- */
  const gm = gameMenu;
  gameMenu = function(){
    gm.apply(this, arguments);
    const box = $('#sheet .er-box'); if (!box || box.querySelector('[data-wash]')) return;
    box.insertAdjacentHTML('beforeend', `<div class="er-it"><span class="ic">${WS_ICON}</span><span class="tx2"><b>洗澎澎</b><small>不計時，拖著水柱把娃娃身上的泥巴沖掉</small></span><button class="btn y sm" data-wash="1">玩</button></div>`);
  };
  $('#sheet').addEventListener('click', e => { if (e.target.closest('[data-wash]')) play(); });
  window.washPlay = play;
})();
