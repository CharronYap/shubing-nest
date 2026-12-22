/* ================= 洗澎澎（試玩版，2026-12-22） =================
   使用者 12/22 看了 4388.fun 的《泥巴小豬洗澎澎》說「做類似這個遊戲的」。只借「拿水管把泥巴沖掉」這個玩法；娃娃、畫面、程式都是小窩自己的。
   放在電視小遊戲清單最下面。排在 NEST_JS 最後面，把 gameMenu 包一層，js/games.js 不用改。樣式寫在這個檔裡（class 都是 ws- 開頭）。
   玩法：家裡隨機一隻娃娃滿身泥巴，按住娃娃拖著水柱沖，泥巴一層一層變淡、掉下來；拖空白的地方或按箭頭轉身。正反兩面合起來沖到 95% 乾淨就算洗好，娃娃說一句話。
     不計時、不會失敗；中途關掉只是那一局沒有幣。給幣照電視小遊戲的規矩（gameEnd，成績固定算 4）。
   12/22 改成立體版：娃娃可以轉一整圈，正面背面都有泥巴，白色的貼紙邊切掉了。做法寫在下面「立體的娃娃」那一段。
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
.ws-doll{transform-origin:50% 86%}
.ws-stage.turn{cursor:grabbing}
.ws-sh{position:absolute;left:50%;top:89.5%;width:50%;height:6%;border-radius:50%;background:rgba(35,38,74,.16);transform:translate(-50%,-50%)}
.ws-row{display:flex;align-items:center;gap:10px;width:min(100%,430px)}
.ws-row .ws-bar{flex:1;width:auto}
.ws-turn{flex:none;width:44px;height:44px;border:0;border-radius:50%;background:#fbf6ea;color:#23264a;box-shadow:0 3px 0 rgba(35,38,74,.18);display:grid;place-items:center;cursor:pointer;touch-action:none;-webkit-tap-highlight-color:transparent}
.ws-turn:active{transform:translateY(2px);box-shadow:0 1px 0 rgba(35,38,74,.18)}
.ws-stage.spray .ws-doll{animation:wsJig .22s ease-in-out infinite}
@keyframes wsJig{0%,100%{transform:rotate(0)}25%{transform:rotate(-.9deg)}75%{transform:rotate(.9deg)}}
.ws-bar{width:min(100%,430px);height:14px;border-radius:7px;background:rgba(35,38,74,.14);overflow:hidden}
.ws-bar i{display:block;height:100%;width:0;border-radius:7px;background:#4fb0b8;transition:width .25s ease-out}
.ws-tip{margin:0;font-size:14px;opacity:.8;text-align:center}
.ws-bub{position:absolute;left:50%;top:6%;transform:translateX(-50%);max-width:86%;padding:8px 14px;border-radius:14px;background:#fbf6ea;color:#23264a;font-size:15px;box-shadow:0 3px 0 rgba(35,38,74,.18);z-index:3}
@media (prefers-reduced-motion:reduce){.ws-stage.spray .ws-doll{animation:none}}`;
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

  /* ---------- 立體的娃娃（2026-12-22 使用者：「做成3d版的，不需要白邊 然後360度都可以清」） ----------
     娃娃只有一張正面的去背照片（112 格見方、外面一圈白色貼紙邊），沒有立體模型，所以立體是從照片「吹」出來的：
       1. 去白邊：量每個點離輪廓多遠，把最外面一圈（白邊的寬度）切掉；切完的邊緣顏色從裡面往外補，才不會留一條白線。
       2. 吹鼓：在輪廓裡解一次「每個點比四周平均高一點」的方程式再開根號，圓的地方鼓成球、細的地方（手腳、耳朵）鼓得少。
          正面往前鼓、背面往後鼓，兩片在輪廓上接起來，就是一隻可以轉一圈的娃娃。
       3. 背面沒有照片：拿正面的照片糊到看不出五官，再跟整隻的平均顏色各半混在一起當背面的毛色。真的背面長怎樣要另外拍照。
     畫面用 WebGL 自己畫（一個網格、四張貼圖：正面、背面、正面的泥巴、背面的泥巴），沒有用外面的函式庫。
     泥巴畫在兩張小畫布上（正面一張、背面一張），沖水就是在手指打到的那一面挖掉；手指打到哪裡是沿著視線一步一步往裡找到的。
     轉身：按住娃娃是沖水，按住旁邊空白的地方左右拖是轉身；進度條兩邊的箭頭按住也會轉。 */
  const W = 256, G = 128;   // 貼圖的大小、網格一邊幾個點
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h || w; return c; };
  function build(img){
    // 照片四周有空白：先量出娃娃真的占到哪裡，放大到占畫面 72%，腳踩在畫面 90% 高的地方
    const nc = mk(img.width, img.height), nx = nc.getContext('2d'); nx.drawImage(img, 0, 0);
    const nd = nx.getImageData(0, 0, img.width, img.height).data; let x0 = img.width, y0 = img.height, x1 = 0, y1 = 0;
    for (let y = 0; y < img.height; y++) for (let x = 0; x < img.width; x++) if (nd[(y * img.width + x) * 4 + 3] > 40){ if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    if (x1 <= x0 || y1 <= y0){ x0 = 0; y0 = 0; x1 = img.width - 1; y1 = img.height - 1; }
    const bw = x1 - x0 + 1, bh = y1 - y0 + 1, k = W * .72 / Math.max(bw, bh);
    const tex = mk(W), tx = tex.getContext('2d'); tx.imageSmoothingQuality = 'high';
    tx.drawImage(img, W / 2 - (x0 + bw / 2) * k, W * .9 - (y1 + 1) * k, img.width * k, img.height * k);
    const im = tx.getImageData(0, 0, W, W), d = im.data;
    // 每個點離輪廓多遠（3-4 的近似距離，來回掃兩次）
    const D = new Float32Array(W * W), at = (x, y) => (x < 0 || y < 0 || x >= W || y >= W ? 0 : D[y * W + x]);
    for (let i = 0; i < W * W; i++) D[i] = d[i * 4 + 3] > 128 ? 1e6 : 0;
    for (let y = 0; y < W; y++) for (let x = 0; x < W; x++){ const i = y * W + x; if (D[i]) D[i] = Math.min(D[i], at(x - 1, y) + 3, at(x, y - 1) + 3, at(x - 1, y - 1) + 4, at(x + 1, y - 1) + 4); }
    for (let y = W - 1; y >= 0; y--) for (let x = W - 1; x >= 0; x--){ const i = y * W + x; if (D[i]) D[i] = Math.min(D[i], at(x + 1, y) + 3, at(x, y + 1) + 3, at(x + 1, y + 1) + 4, at(x - 1, y + 1) + 4); }
    const B = 3.3 * k * 3;   // 白邊在原圖大約 2.6 格寬，多切一點把半透明的邊也切掉（D 是 3 倍的距離）
    const mask = new Uint8Array(W * W), ok = new Uint8Array(W * W);
    for (let i = 0; i < W * W; i++){ mask[i] = D[i] >= B ? 1 : 0; ok[i] = D[i] >= B + 4.5 ? 1 : 0; }
    // 邊緣的顏色從裡面往外補（一圈一圈長出去），輪廓上才不會混到白邊
    for (let pass = 0; pass < Math.ceil(B / 3) + 8; pass++){
      const add = [];
      for (let y = 1; y < W - 1; y++) for (let x = 1; x < W - 1; x++){
        const i = y * W + x; if (ok[i]) continue;
        let r = 0, g = 0, b = 0, n = 0;
        for (const j of [i - 1, i + 1, i - W, i + W]) if (ok[j]){ r += d[j * 4]; g += d[j * 4 + 1]; b += d[j * 4 + 2]; n++; }
        if (n) add.push(i, r / n, g / n, b / n);
      }
      for (let a = 0; a < add.length; a += 4){ const i = add[a]; d[i * 4] = add[a + 1]; d[i * 4 + 1] = add[a + 2]; d[i * 4 + 2] = add[a + 3]; ok[i] = 1; }
    }
    let ar = 0, ag = 0, ab = 0, an = 0;
    for (let i = 0; i < W * W; i++){ d[i * 4 + 3] = mask[i] ? 255 : 0; if (mask[i]){ ar += d[i * 4]; ag += d[i * 4 + 1]; ab += d[i * 4 + 2]; an++; } }
    an = an || 1; ar /= an; ag /= an; ab /= an;
    // 背面：正面縮到很小再放大（糊掉五官），跟平均顏色各半
    const op = mk(W), ox = op.getContext('2d'), os = ox.createImageData(W, W);
    for (let i = 0; i < W * W; i++){ const o4 = i * 4; if (ok[i]){ os.data[o4] = d[o4]; os.data[o4 + 1] = d[o4 + 1]; os.data[o4 + 2] = d[o4 + 2]; } else { os.data[o4] = ar; os.data[o4 + 1] = ag; os.data[o4 + 2] = ab; } os.data[o4 + 3] = 255; }
    ox.putImageData(os, 0, 0);
    const sm = mk(14), sx = sm.getContext('2d'); sx.imageSmoothingQuality = 'high'; sx.drawImage(op, 0, 0, 14, 14);
    const back = mk(W), bx = back.getContext('2d'); bx.imageSmoothingQuality = 'high'; bx.drawImage(sm, 0, 0, W, W);
    bx.globalAlpha = .5; bx.fillStyle = `rgb(${ar | 0},${ag | 0},${ab | 0})`; bx.fillRect(0, 0, W, W); bx.globalAlpha = 1;
    tx.putImageData(im, 0, 0);
    // 吹鼓：網格上輪廓裡面的點解方程式，外面的是 0
    const nearG = new Uint8Array(G * G);   // 貼圖輪廓附近（往外多 3 格）：網格要蓋到這裡，輪廓才是照貼圖切的，不會一格一格的
    for (let j = 0; j < G; j++) for (let i = 0; i < G; i++){ const X = Math.round(i / (G - 1) * (W - 1)), Y = Math.round(j / (G - 1) * (W - 1)); let n = 0; for (let b = -3; b <= 3 && !n; b += 3) for (let a = -3; a <= 3; a += 3){ const xx = X + a, yy = Y + b; if (xx >= 0 && yy >= 0 && xx < W && yy < W && mask[yy * W + xx]){ n = 1; break; } } nearG[j * G + i] = n; }
    const inG = new Uint8Array(G * G), h = new Float32Array(G * G), z = new Float32Array(G * G);
    for (let j = 0; j < G; j++) for (let i = 0; i < G; i++) inG[j * G + i] = D[Math.round(j / (G - 1) * (W - 1)) * W + Math.round(i / (G - 1) * (W - 1))] >= B + 7 ? 1 : 0;   // 比貼圖的輪廓再往裡縮兩格多：鼓起來的地方一定有顏色，轉到側面接縫才不會破洞
    for (let it = 0; it < 320; it++) for (let j = 1; j < G - 1; j++) for (let i = 1; i < G - 1; i++){ const q = j * G + i; if (inG[q]) h[q] += 1.93 * ((h[q - 1] + h[q + 1] + h[q - G] + h[q + G] + 4) / 4 - h[q]); }
    const cell = 2 / (G - 1);
    for (let q = 0; q < G * G; q++) z[q] = Math.sqrt(Math.max(0, h[q])) * .78 * cell;
    const vs = new Float32Array(G * G * 5), idx = [];
    for (let j = 0; j < G; j++) for (let i = 0; i < G; i++){
      const q = j * G + i, o5 = q * 5;
      let gx = (z[j * G + Math.min(G - 1, i + 1)] - z[j * G + Math.max(0, i - 1)]) / (2 * cell), gy = (z[Math.max(0, j - 1) * G + i] - z[Math.min(G - 1, j + 1) * G + i]) / (2 * cell);
      const gl = Math.hypot(gx, gy); if (gl > 3){ gx *= 3 / gl; gy *= 3 / gl; }
      vs[o5] = -1 + i * cell; vs[o5 + 1] = 1 - j * cell; vs[o5 + 2] = z[q]; vs[o5 + 3] = gx; vs[o5 + 4] = gy;
      if (i < G - 1 && j < G - 1 && (nearG[q] || nearG[q + 1] || nearG[q + G] || nearG[q + G + 1])) idx.push(q, q + G, q + 1, q + 1, q + G, q + G + 1);
    }
    // 某一點的厚度（畫面座標 -1～1），手指打到哪裡要用
    const H = (x, y) => {
      const fx = (x + 1) / cell, fy = (1 - y) / cell; if (fx < 0 || fy < 0 || fx >= G - 1 || fy >= G - 1) return 0;
      const i = fx | 0, j = fy | 0, u = fx - i, v = fy - j, q = j * G + i;
      return (z[q] * (1 - u) + z[q + 1] * u) * (1 - v) + (z[q + G] * (1 - u) + z[q + G + 1] * u) * v;
    };
    return {tex, back, mask, vs, idx: new Uint16Array(idx), H, wide: bw * k / W};
  }
  const VS = `precision mediump float;attribute vec2 aP;attribute vec3 aH;uniform float uS,uC,uN,uY;varying vec2 vU;varying vec3 vN;
void main(){float z0=uS*aH.x;float x=aP.x*uC+z0*uN;float z=-aP.x*uN+z0*uC;vec3 n=normalize(vec3(-aH.y,-aH.z,1.))*vec3(1.,1.,uS);vN=vec3(n.x*uC+n.z*uN,n.y,-n.x*uN+n.z*uC);
vU=vec2(aP.x*.5+.5,.5-aP.y*.5);gl_Position=vec4(x,aP.y+uY,-z*.5,1.);}`;
  const FS = `precision mediump float;uniform sampler2D uT,uB,uM;uniform float uS;varying vec2 vU;varying vec3 vN;
void main(){vec4 t=texture2D(uT,vU);if(t.a<.4)discard;float a=smoothstep(.4,.6,t.a);vec3 c=uS>0.?t.rgb:texture2D(uB,vU).rgb;vec4 m=texture2D(uM,vU);c=mix(c,m.rgb,m.a);
float l=max(dot(normalize(vN),vec3(-.34,.48,.81)),0.);c*=.66+.44*l;gl_FragColor=vec4(c*a,a);}`;
  function glSetup(cv, m){
    const gl = cv.getContext('webgl', {antialias: true, alpha: true, premultipliedAlpha: true}); if (!gl) return null;
    const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); return x; };
    const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return null;
    gl.useProgram(p);
    const vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, m.vs, gl.STATIC_DRAW);
    const aP = gl.getAttribLocation(p, 'aP'), aH = gl.getAttribLocation(p, 'aH');
    gl.enableVertexAttribArray(aP); gl.vertexAttribPointer(aP, 2, gl.FLOAT, false, 20, 0);
    gl.enableVertexAttribArray(aH); gl.vertexAttribPointer(aH, 3, gl.FLOAT, false, 20, 8);
    const ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, m.idx, gl.STATIC_DRAW);
    const texOf = src => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return t; };
    const tT = texOf(m.tex), tB = texOf(m.back), tM = [null, null];
    const U = n => gl.getUniformLocation(p, n), uS = U('uS'), uC = U('uC'), uN = U('uN'), uY = U('uY');
    gl.uniform1i(U('uT'), 0); gl.uniform1i(U('uB'), 1); gl.uniform1i(U('uM'), 2);
    gl.enable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.clearColor(0, 0, 0, 0);
    return {
      mud(side, canvas){ if (tM[side]){ gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, tM[side]); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, canvas); } else { gl.activeTexture(gl.TEXTURE2); tM[side] = texOf(canvas); } },
      draw(ang, y){
        gl.viewport(0, 0, cv.width, cv.height); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tT); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, tB);
        gl.uniform1f(uC, Math.cos(ang)); gl.uniform1f(uN, Math.sin(ang)); gl.uniform1f(uY, y);
        for (let s = 0; s < 2; s++){ gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, tM[s]); gl.uniform1f(uS, s ? -1 : 1); gl.drawElements(gl.TRIANGLES, m.idx.length, gl.UNSIGNED_SHORT, 0); }
      },
    };
  }

  function play(){
    css();
    const have = (typeof DOLLS !== 'undefined' ? DOLLS : Object.keys(SPR)).filter(d => SPR[d] && (typeof DOLL_N === 'undefined' || DOLL_N[d]));
    const pool = have.length ? have : ['sloth'];
    let id = play.pick && SPR[play.pick] ? play.pick : pool[Math.floor(Math.random() * pool.length)];   // play.pick：測試時指定哪一隻
    if (!play.pick && pool.length > 1 && id === play.last) id = pool[(pool.indexOf(id) + 1) % pool.length];   // 連玩兩局不要同一隻
    play.last = id;
    const name = DOLL_NAME[id] || '娃娃', GN = Math.round(N * Math.min(2, window.devicePixelRatio || 1));
    const ARW = d => `<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="${d ? 'M5 12a7 7 0 1 1 3 5.7' : 'M19 12a7 7 0 1 0-3 5.7'}" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/><path d="${d ? 'M3.5 15.5l4.6 2.3-.3-5' : 'M20.5 15.5l-4.6 2.3.3-5'}" fill="currentColor"/></svg>`;
    const o = gameShell('洗澎澎', `<div class="gm-body"><div class="ws-wrap">
      <div class="ws-stage" role="img" aria-label="滿身泥巴的${name}"><i class="ws-sh"></i><canvas class="ws-doll" width="${GN}" height="${GN}"></canvas><canvas class="ws-fx" width="${N}" height="${N}"></canvas></div>
      <div class="ws-row"><button type="button" class="ws-turn" data-turn="-1" aria-label="往左轉">${ARW(1)}</button>
        <div class="ws-bar" role="progressbar" aria-label="洗乾淨了多少" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><i></i></div>
        <button type="button" class="ws-turn" data-turn="1" aria-label="往右轉">${ARW(0)}</button></div>
      <p class="ws-tip">按住${name}拖著水柱沖。拖旁邊空白的地方或按兩邊的箭頭可以轉身，背面也要洗。</p></div></div>`);
    const stage = o.querySelector('.ws-stage'), bar = o.querySelector('.ws-bar'), tip = o.querySelector('.ws-tip');
    const cf = o.querySelector('.ws-fx').getContext('2d');
    const mudC = [mk(W), mk(W)], cm = mudC.map(c => c.getContext('2d', {willReadFrequently: true})), dirty = [true, true], total = [1, 1], left = [1, 1];
    let M = null, GLR = null, ang = 0, spin = 0, turning = false, tx0 = 0, hopT = -1, yOff = 0, lastT = performance.now();
    let down = false, px = N / 2, py = N / 2, last = null, done = false, lastCount = 0, pct = 0, mark50 = false, mark80 = false, hinted = false;
    const parts = [];   // 水滴、掉下來的泥塊、最後的亮晶晶
    const alive = () => o.isConnected;
    const stop = () => { down = false; turning = false; stage.classList.remove('spray'); SFX.sprayOff(); };
    const watch = setInterval(() => { if (!alive()){ SFX.sprayOff(); clearInterval(watch); } else if (document.hidden){ spin = 0; if (down) stop(); } }, 250);

    loadImg(SPR[id]).then(img => {
      if (!alive()) return;
      M = build(img); GLR = glSetup(o.querySelector('.ws-doll'), M);
      if (!GLR){ tip.textContent = '這台裝置畫不出立體的畫面，洗澎澎暫時不能玩。'; return; }
      o.querySelector('.ws-sh').style.width = (M.wide * 84) + '%';
      // 泥巴：一團一團的泥塊，深淺三種顏色，正面背面各畫一張
      const mud = ['#4f3a2c', '#5d4636', '#43301f'];   // 偏深、偏灰的泥巴色，咖啡色的娃娃身上也看得出來
      cm.forEach((c, s) => {
        for (let i = 0; i < 30; i++){
          const bx = rnd(W * .1, W * .9), by = rnd(W * .15, W * .92), br = rnd(W * .05, W * .12);
          c.fillStyle = mud[i % 3];
          for (let j = 0; j < 7; j++){ c.beginPath(); c.arc(bx + rnd(-br, br) * .8, by + rnd(-br, br) * .8, br * rnd(.45, .8), 0, 7); c.fill(); }
        }
        c.globalAlpha = .55;
        for (let i = 0; i < 80; i++){ c.fillStyle = i % 2 ? '#8a7662' : '#2f2118'; c.beginPath(); c.arc(rnd(0, W), rnd(0, W), rnd(1.5, 4), 0, 7); c.fill(); }
        c.globalAlpha = 1;
        total[s] = left[s] = Math.max(1, count(s));
      });
      bind(); loop();
    }).catch(() => { tip.textContent = '圖片沒有載到，關掉再開一次試試。'; });

    // 某一面還剩多少泥巴：只算娃娃身上的，每 3 個點看一個
    function count(s){
      const d = cm[s].getImageData(0, 0, W, W).data; let n = 0;
      for (let y = 0; y < W; y += 3) for (let x = 0; x < W; x += 3){ const i = y * W + x; if (M.mask[i] && d[i * 4 + 3] > 110) n++; }   // 只剩淡淡一層的算洗掉了
      return n;
    }
    // 畫面上這一點打到娃娃的哪裡：沿著視線從前面往後面一步一步找，第一個落在娃娃裡面的點就是
    function pick(){
      const X = px / N * 2 - 1, Y = 1 - py / N * 2 - yOff, c = Math.cos(ang), s = Math.sin(ang);
      for (let t = 1; t >= -1; t -= .01){
        const xo = X * c - t * s, zo = X * s + t * c, hh = M.H(xo, Y);
        if (hh > 0 && Math.abs(zo) <= hh) return {s: zo >= 0 ? 0 : 1, u: (xo + 1) / 2 * W, v: (1 - Y) / 2 * W};
      }
      return null;
    }
    function at(e){ const r = stage.getBoundingClientRect(); px = (e.clientX - r.left) / r.width * N; py = (e.clientY - r.top) / r.height * N; return r; }
    function bind(){
      stage.addEventListener('pointerdown', e => {
        if (done) return;
        at(e); last = null;
        if (pick()){ down = true; SFX.sprayOn(); stage.classList.add('spray'); } else { turning = true; tx0 = e.clientX; stage.classList.add('turn'); }
        try { stage.setPointerCapture(e.pointerId); } catch (x) {}
        e.preventDefault();
      });
      stage.addEventListener('pointermove', e => {
        if (down) at(e);
        else if (turning){ const r = stage.getBoundingClientRect(); ang += (e.clientX - tx0) / r.width * 4.2; tx0 = e.clientX; }
      });
      const up = () => { stop(); stage.classList.remove('turn'); };
      stage.addEventListener('pointerup', up); stage.addEventListener('pointercancel', up); stage.addEventListener('lostpointercapture', up);
      o.querySelectorAll('.ws-turn').forEach(b => {
        const dir = +b.dataset.turn, off = () => { spin = 0; };
        b.addEventListener('pointerdown', e => { if (!done) spin = dir; e.preventDefault(); });
        b.addEventListener('pointerup', off); b.addEventListener('pointerleave', off); b.addEventListener('pointercancel', off);
        b.addEventListener('click', e => { if (!done && e.detail === 0) ang += dir * Math.PI / 4; });   // 用鍵盤按：一次轉 45 度
      });
    }
    function erase(c, x, y){
      const R = 24, g = c.createRadialGradient(x, y, 2, x, y, R);   // 兩面都要洗，水柱比平面版粗一點、沖得快一點
      g.addColorStop(0, 'rgba(0,0,0,.62)'); g.addColorStop(.6, 'rgba(0,0,0,.3)'); g.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = g; c.beginPath(); c.arc(x, y, R, 0, 7); c.fill();
    }
    function wash(){
      const hit = pick(); let a = 0;
      if (hit){
        const c = cm[hit.s];
        a = c.getImageData(Math.max(0, Math.min(W - 1, hit.u | 0)), Math.max(0, Math.min(W - 1, hit.v | 0)), 1, 1).data[3];
        c.globalCompositeOperation = 'destination-out';
        erase(c, hit.u, hit.v);
        // 手指滑得快時，上一格到這一格中間也要沖到，不然會留下一點一點沒洗到的（同一面、沒有跳太遠才補）
        if (last && last.s === hit.s){
          const dist = Math.hypot(hit.u - last.u, hit.v - last.v), steps = dist < 90 ? Math.min(24, Math.floor(dist / 8)) : 0;
          for (let i = 1; i < steps; i++) erase(c, last.u + (hit.u - last.u) * i / steps, last.v + (hit.v - last.v) * i / steps);
        }
        c.globalCompositeOperation = 'source-over'; dirty[hit.s] = true;
      }
      last = hit;
      SFX.sprayTone(a > 120);
      if (a > 120 && Math.random() < .5) SFX.plop();
      if (REDUCE) return;
      for (let i = 0; i < 3; i++) parts.push({k: 'w', x: px + rnd(-10, 10), y: py + rnd(-10, 10), vx: rnd(-3.4, 3.4), vy: rnd(-4.5, 1), r: rnd(2.5, 5), t: 0, life: rnd(16, 28)});
      if (a > 120 && Math.random() < .5) parts.push({k: 'm', x: px + rnd(-14, 14), y: py + rnd(-8, 8), vx: rnd(-1.6, 1.6), vy: rnd(-1, 1.5), r: rnd(4, 9), t: 0, life: rnd(34, 50)});
    }
    function hose(){
      // 水管從右下角伸進來，噴嘴朝著手指；水柱一段一段的白線
      const hx = N * .93, hy = N * .97, an = Math.atan2(py - hy, px - hx), nx = hx + Math.cos(an) * 70, ny = hy + Math.sin(an) * 70;
      cf.lineCap = 'round';
      cf.strokeStyle = '#3f8f6c'; cf.lineWidth = 22; cf.beginPath(); cf.moveTo(N * 1.02, N * 1.04); cf.lineTo(hx, hy); cf.stroke();
      cf.strokeStyle = '#f2c84a'; cf.lineWidth = 18; cf.beginPath(); cf.moveTo(hx, hy); cf.lineTo(nx, ny); cf.stroke();
      cf.strokeStyle = '#c9a03a'; cf.lineWidth = 12; cf.beginPath(); cf.moveTo(nx, ny); cf.lineTo(nx + Math.cos(an) * 14, ny + Math.sin(an) * 14); cf.stroke();
      if (!down) return;
      const sx = nx + Math.cos(an) * 16, sy = ny + Math.sin(an) * 16;
      cf.strokeStyle = 'rgba(255,255,255,.55)'; cf.lineWidth = 15; cf.beginPath(); cf.moveTo(sx, sy); cf.lineTo(px, py); cf.stroke();
      cf.strokeStyle = 'rgba(160,220,240,.9)'; cf.lineWidth = 7; cf.setLineDash([18, 12]); cf.lineDashOffset = -performance.now() / 12;
      cf.beginPath(); cf.moveTo(sx, sy); cf.lineTo(px, py); cf.stroke(); cf.setLineDash([]);
      cf.fillStyle = 'rgba(255,255,255,.7)'; cf.beginPath(); cf.arc(px, py, 20 + Math.sin(performance.now() / 60) * 4, 0, 7); cf.fill();
    }
    function loop(){
      if (!alive()) return;
      const now = performance.now(), dt = Math.min(.05, (now - lastT) / 1000); lastT = now;
      if (spin) ang += spin * dt * 2.4;
      if (hopT >= 0){   // 洗好了：轉一圈，跳兩下
        hopT += dt; const f = Math.min(1, hopT / 1.5);
        ang = hopA + (1 - Math.pow(1 - f, 3)) * hopD; yOff = Math.abs(Math.sin(f * Math.PI * 2)) * .1 * (1 - f);
      }
      cf.clearRect(0, 0, N, N);
      if (down && !done) wash();
      for (let s = 0; s < 2; s++) if (dirty[s]){ GLR.mud(s, mudC[s]); dirty[s] = false; }
      GLR.draw(ang, yOff);
      for (let i = parts.length - 1; i >= 0; i--){
        const p = parts[i]; p.t++; p.x += p.vx; p.y += p.vy; p.vy += p.k === 's' ? 0 : .32;
        if (p.t > p.life || p.y > N + 20){ parts.splice(i, 1); continue; }
        const f = 1 - p.t / p.life;
        if (p.k === 's'){ cf.fillStyle = `rgba(255,236,150,${f})`; const r = p.r * (.6 + f); cf.beginPath(); cf.moveTo(p.x, p.y - r); cf.lineTo(p.x + r * .3, p.y - r * .3); cf.lineTo(p.x + r, p.y); cf.lineTo(p.x + r * .3, p.y + r * .3); cf.lineTo(p.x, p.y + r); cf.lineTo(p.x - r * .3, p.y + r * .3); cf.lineTo(p.x - r, p.y); cf.lineTo(p.x - r * .3, p.y - r * .3); cf.fill(); }
        else { cf.fillStyle = p.k === 'm' ? `rgba(79,58,44,${Math.min(1, f * 1.6)})` : `rgba(190,232,246,${f})`; cf.beginPath(); cf.arc(p.x, p.y, p.r, 0, 7); cf.fill(); }
      }
      if (!done) hose();
      if (!done && down && now - lastCount > 220){
        lastCount = now;
        left[0] = count(0); left[1] = count(1);
        pct = Math.max(pct, Math.min(100, Math.round((1 - (left[0] + left[1]) / (total[0] + total[1])) * 100)));
        bar.firstElementChild.style.width = pct + '%'; bar.setAttribute('aria-valuenow', pct);
        if (pct >= 95) finish();
        else {
          if (pct >= 50 && !mark50){ mark50 = true; SFX.drip(false); }
          if (pct >= 80 && !mark80){ mark80 = true; SFX.drip(true); }
          // 有一面洗好了、另一面還很髒：提醒轉過去
          const c0 = left[0] / total[0] < .06, c1 = left[1] / total[1] < .06;
          if (c0 !== c1 && !hinted){ hinted = true; tip.textContent = `${c0 ? '正面' : '背面'}洗好了。把${name}轉過去，${c0 ? '背面' : '正面'}還有泥巴。`; }
          else if (pct >= 80 && (hinted || (!c0 && !c1))) tip.textContent = '快好了，轉一圈看看哪裡還有泥巴。';
        }
      }
      gmRaf = requestAnimationFrame(loop);
    }
    let hopA = 0, hopD = 0;
    function finish(){
      done = true; spin = 0; stop(); stage.classList.add('done'); SFX.finish();
      cm.forEach((c, s) => { c.clearRect(0, 0, W, W); dirty[s] = true; });
      bar.firstElementChild.style.width = '100%'; bar.setAttribute('aria-valuenow', 100);
      // 轉回正面：有動畫時多轉一整圈
      const two = Math.PI * 2, rest = ((-ang % two) + two) % two;
      if (REDUCE) ang = 0; else { hopA = ang; hopD = rest + (rest < 2 ? two : 0); hopT = 0; }
      if (!REDUCE) for (let i = 0; i < 22; i++) parts.push({k: 's', x: rnd(N * .2, N * .8), y: rnd(N * .2, N * .8), vx: rnd(-.6, .6), vy: rnd(-1.2, -.2), r: rnd(8, 18), t: -i * 2, life: rnd(36, 60)});
      const line = WS_SAY[id] ? WS_SAY[id][Math.floor(Math.random() * WS_SAY[id].length)] : '洗好了，謝謝你。';
      const b = document.createElement('div'); b.className = 'ws-bub'; b.textContent = line; stage.appendChild(b);
      tip.textContent = `${name}洗乾淨了。`;
      setTimeout(() => { if (alive()) gameEnd(o, `${name}洗得亮晶晶的。牠說：「${line}」`, 4, play); }, REDUCE ? 1200 : 3000);
    }
    play.debug = {pct: () => pct, id, sfx: SFX.state, ang: v => { if (v !== undefined) ang = v; return ang; }, left: () => left.map((n, s) => Math.round(n / total[s] * 100)), pick: (x, y) => { px = x; py = y; return pick(); },
      // 測試用：把現在朝著鏡頭的這一面整片沖一次（畫面被收起來時瀏覽器一秒只畫兩格，用手指的事件測不完）
      sweep: () => { last = null; for (let yy = 30; yy < N; yy += 22) for (let xx = 30; xx < N; xx += 22){ px = xx; py = yy; for (let j = 0; j < 4; j++) wash(); last = null; } parts.length = 0; down = true; lastCount = 0; setTimeout(() => { if (!done) stop(); }, 1200); }};
  }

  /* ---------- 放進電視小遊戲清單 ---------- */
  const gm = gameMenu;
  gameMenu = function(){
    gm.apply(this, arguments);
    const box = $('#sheet .er-box'); if (!box || box.querySelector('[data-wash]')) return;
    box.insertAdjacentHTML('beforeend', `<div class="er-it"><span class="ic">${WS_ICON}</span><span class="tx2"><b>洗澎澎</b><small>不計時，把娃娃轉一圈，泥巴通通沖掉</small></span><button class="btn y sm" data-wash="1">玩</button></div>`);
  };
  $('#sheet').addEventListener('click', e => { if (e.target.closest('[data-wash]')) play(); });
  window.washPlay = play;
})();
