/* ================= 洗澎澎（2026-12-22 試玩版，12-23 正式版） =================
   使用者 12/22 看了 4388.fun 的《泥巴小豬洗澎澎》說「做類似這個遊戲的」。只借「拿水管把泥巴沖掉」這個玩法；娃娃、畫面、程式都是小窩自己的。
   放在電視小遊戲清單最下面。排在 NEST_JS 最後面，把 gameMenu 包一層，js/games.js 不用改。樣式寫在這個檔裡（class 都是 ws- 開頭）。
   玩法：家裡隨機一隻娃娃滿身泥巴，按住娃娃拖著水柱沖，泥巴一層一層變淡、掉下來；拖空白的地方或按箭頭轉身。正反兩面合起來沖到 95% 乾淨就算洗好，娃娃說一句話。
     不計時、不會失敗；中途關掉只是那一局沒有幣。給幣照電視小遊戲的規矩（gameEnd，成績固定算 4）。
   12/22 改成立體版：娃娃可以轉一整圈、整圈都有泥巴，沒有白色的貼紙邊。12/23 有 3D 掃描的七隻改用真的掃描模型。做法寫在下面「立體的娃娃」那一段。
   存檔：S.wash = {n: 一共洗過幾次, by: {娃娃 id: 幾次}}。還沒做：跟挖挖土接起來（填土填到變髒才要洗）。台詞是初稿，使用者還沒看過。 */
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

  /* ---------- 立體的娃娃（2026-12-22 使用者：「做成3d版的，不需要白邊 然後360度都可以清」；12-23：「改用真的掃描」） ----------
     有 3D 掃描的七隻（薯餅、蛋黃哥、皮蛋、貓咪老師、龍龍、火腿、鴨比）直接畫掃描的模型：models/wash/<id>.bin（形狀）和 <id>.jpg（顏色）。
       這兩個檔是 tools/wash_models.py 從使用者的 glb 瘦身出來的（只留位置、法線、貼圖座標、顏色貼圖），打開洗澎澎時才下載當局那一隻。
     沒有掃描的兩隻（史努比、彈跳豬）只有一張正面的去背照片，立體是從照片「吹」出來的（inflate）：
       1. 去白邊：量每個點離輪廓多遠，把最外面一圈（白色貼紙邊的寬度）切掉；切完的邊緣顏色從裡面往外補，才不會留一條白線。
       2. 吹鼓：在輪廓裡解一次「每個點比四周平均高一點」的方程式再開根號，圓的地方鼓成球、細的地方鼓得少；正面往前、背面往後，在輪廓上接起來。
       3. 背面沒有照片：拿正面的照片糊到看不出五官，再跟整隻的平均顏色各半混在一起當背面的毛色。
     兩種最後都是同一種網格（位置、法線、貼圖座標、三角形），用同一套 WebGL 畫，沒有用外面的函式庫。
     泥巴記在每個頂點上（0～1），邊緣用雜訊弄得一塊一塊的。沖水：從手指往畫面裡找第一個打到的三角形，把那一點附近的頂點的泥巴減掉。
       所以泥巴是長在娃娃表面上的，轉到哪裡洗哪裡。掃描的娃娃底下那一面永遠看不到，不放泥巴。
     轉身：按住娃娃是沖水，按住旁邊空白的地方左右拖是轉身；進度條兩邊的箭頭按住也會轉。 */
  // yaw：模型要先轉幾度（弧度）臉才朝前；k：放大幾倍（身體長的轉一圈很佔位置，預設的大小看起來太小）；gm：顏色的 gamma，小於 1 變亮
  // 朝向是對照 img/spin 旋轉圖的第 0 格（小窩裡的正面）定的：皮蛋、鴨比的模型原本側躺朝右，要轉 90 度
  // 皮蛋的掃描貼圖很暗（小窩平常看到的旋轉圖是另外調亮過的），這裡也調亮，不然泥巴在牠身上看不出來
  const WS_SCAN = {sloth: {}, egg: {}, dog: {yaw: -Math.PI / 2, k: 1.25, gm: .6}, nyanko: {}, dino: {k: 1.15}, piggy: {k: 1.2}, platy: {yaw: -Math.PI / 2, k: 1.25}};
  const GROUND = -.8, PITCH = .21;   // 腳踩在畫面的哪個高度；鏡頭從上面往下看一點（只有掃描的娃娃用）
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h || w; return c; };
  const VER = typeof NEST_V !== 'undefined' ? '?v=' + NEST_V : '';
  async function scan(id){
    const [buf, tex] = await Promise.all([fetch(`models/wash/${id}.bin${VER}`).then(r => (r.ok ? r.arrayBuffer() : Promise.reject(new Error('bin')))), loadImg(`models/wash/${id}.jpg${VER}`)]);
    const hd = new Uint32Array(buf, 0, 4); if (hd[0] !== 0x314d5357) throw new Error('fmt');   // 'WSM1'
    const n = hd[1], ni = hd[2], cfg = WS_SCAN[id], k = cfg.k || 1, a = cfg.yaw || 0, c = Math.cos(a), s = Math.sin(a);
    const p0 = new Float32Array(buf, 16, n * 3), u0 = new Uint16Array(buf, 16 + n * 12, n * 2), n0 = new Int8Array(buf, 16 + n * 16, n * 4);
    const pos = new Float32Array(n * 3), nrm = new Float32Array(n * 3), uv = new Float32Array(n * 2), ok = new Uint8Array(n);
    for (let i = 0; i < n; i++){
      const x = p0[i * 3], y = p0[i * 3 + 1], z = p0[i * 3 + 2], nx = n0[i * 4] / 127, ny = n0[i * 4 + 1] / 127, nz = n0[i * 4 + 2] / 127;
      pos[i * 3] = (x * c + z * s) * k; pos[i * 3 + 1] = y * k; pos[i * 3 + 2] = (-x * s + z * c) * k;
      nrm[i * 3] = nx * c + nz * s; nrm[i * 3 + 1] = ny; nrm[i * 3 + 2] = -nx * s + nz * c;
      uv[i * 2] = u0[i * 2] / 65535; uv[i * 2 + 1] = u0[i * 2 + 1] / 65535;
      ok[i] = ny < -.55 && y * k < .16 ? 0 : 1;   // 底下那一面看不到，不放泥巴
    }
    let wide = 0; for (let i = 0; i < n; i++) wide = Math.max(wide, Math.abs(pos[i * 3]));
    return {pos, nrm, uv, idx: new Uint16Array(buf, 16 + n * 20, ni), ok, tex, pitch: PITCH, wide, real: true, gm: cfg.gm || 1};
  }
  function inflate(img){
    const W = 256, G = 96;   // 貼圖的大小、網格一邊幾個點
    // 照片四周有空白：先量出娃娃真的占到哪裡，放大到占畫面 72%，腳踩在畫面 90% 高的地方
    const nc = mk(img.width, img.height), nx = nc.getContext('2d'); nx.drawImage(img, 0, 0);
    const nd = nx.getImageData(0, 0, img.width, img.height).data; let x0 = img.width, y0 = img.height, x1 = 0, y1 = 0;
    for (let y = 0; y < img.height; y++) for (let x = 0; x < img.width; x++) if (nd[(y * img.width + x) * 4 + 3] > 40){ if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    if (x1 <= x0 || y1 <= y0){ x0 = 0; y0 = 0; x1 = img.width - 1; y1 = img.height - 1; }
    const bw = x1 - x0 + 1, bh = y1 - y0 + 1, k = W * .72 / Math.max(bw, bh);
    const tex = mk(W * 2, W), tx = tex.getContext('2d'); tx.imageSmoothingQuality = 'high';   // 左半正面、右半背面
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
    // 輪廓邊上那一圈，正反兩片疊在同一個平面上（厚度是 0），顏色不一樣的話側面看會一格一格互相搶：背面最外面 4 格直接用正面的顏色，再往裡 4 格慢慢換成背面的
    const bi = bx.getImageData(0, 0, W, W);
    for (let i = 0; i < W * W; i++){ const f = Math.max(0, Math.min(1, (D[i] - B - 12) / 12)); if (f < 1) for (let c = 0; c < 3; c++) bi.data[i * 4 + c] = d[i * 4 + c] * (1 - f) + bi.data[i * 4 + c] * f; bi.data[i * 4 + 3] = mask[i] ? 255 : 0; }
    tx.putImageData(im, 0, 0); tx.putImageData(bi, W, 0);
    // 吹鼓：網格上輪廓裡面的點解方程式，外面的是 0
    const smp = q => Math.round((q / G | 0) / (G - 1) * (W - 1)) * W + Math.round(q % G / (G - 1) * (W - 1));
    const nearG = new Uint8Array(G * G);   // 貼圖輪廓附近（往外多 3 格）：網格要蓋到這裡，輪廓才是照貼圖切的，不會一格一格的
    for (let q = 0; q < G * G; q++){ const X = smp(q) % W, Y = smp(q) / W | 0; let n = 0; for (let b = -3; b <= 3 && !n; b += 3) for (let a = -3; a <= 3; a += 3){ const xx = X + a, yy = Y + b; if (xx >= 0 && yy >= 0 && xx < W && yy < W && mask[yy * W + xx]){ n = 1; break; } } nearG[q] = n; }
    const inG = new Uint8Array(G * G), h = new Float32Array(G * G), z = new Float32Array(G * G);
    for (let q = 0; q < G * G; q++) inG[q] = D[smp(q)] >= B + 7 ? 1 : 0;   // 比貼圖的輪廓再往裡縮兩格多：鼓起來的地方一定有顏色，轉到側面接縫才不會破洞
    for (let it = 0; it < 320; it++) for (let j = 1; j < G - 1; j++) for (let i = 1; i < G - 1; i++){ const q = j * G + i; if (inG[q]) h[q] += 1.9 * ((h[q - 1] + h[q + 1] + h[q - G] + h[q + G] + 4) / 4 - h[q]); }
    const cell = 2 / (G - 1), n = G * G;
    for (let q = 0; q < n; q++) z[q] = Math.sqrt(Math.max(0, h[q])) * .78 * cell;
    const pos = new Float32Array(n * 6), nrm = new Float32Array(n * 6), uv = new Float32Array(n * 4), okv = new Uint8Array(n * 2), idx = [];
    for (let j = 0; j < G; j++) for (let i = 0; i < G; i++){
      const q = j * G + i;
      let gx = (z[j * G + Math.min(G - 1, i + 1)] - z[j * G + Math.max(0, i - 1)]) / (2 * cell), gy = (z[Math.max(0, j - 1) * G + i] - z[Math.min(G - 1, j + 1) * G + i]) / (2 * cell);
      const l = Math.hypot(gx, gy, 1); gx /= l; gy /= l;
      const x = -1 + i * cell, y = 1 - j * cell - GROUND;   // 腳在 y=0
      for (let s = 0; s < 2; s++){
        const v = q + s * n;
        pos[v * 3] = x; pos[v * 3 + 1] = y; pos[v * 3 + 2] = s ? -z[q] : z[q];
        nrm[v * 3] = -gx; nrm[v * 3 + 1] = -gy; nrm[v * 3 + 2] = (s ? -1 : 1) / l;
        uv[v * 2] = (i / (G - 1)) * .5 + s * .5; uv[v * 2 + 1] = j / (G - 1); okv[v] = inG[q];
      }
      if (i < G - 1 && j < G - 1 && (nearG[q] || nearG[q + 1] || nearG[q + G] || nearG[q + G + 1])){
        idx.push(q, q + G, q + 1, q + 1, q + G, q + G + 1);
        idx.push(n + q, n + q + 1, n + q + G, n + q + 1, n + q + G + 1, n + q + G);
      }
    }
    return {pos, nrm, uv, idx: new Uint16Array(idx), ok: okv, tex, pitch: 0, wide: bw * k / W, real: false};
  }
  const VS = `attribute vec3 aP,aN;attribute vec2 aU;attribute float aM;uniform mat3 uR;uniform float uY;varying vec2 vU;varying vec3 vN,vO;varying float vM;
void main(){vec3 p=uR*aP;vN=uR*aN;vU=aU;vO=aP*5.5;vM=aM;gl_Position=vec4(p.x,p.y+uY,-p.z*.5,1.);}`;
  const FS = `#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform sampler2D uT;uniform float uGm;varying vec2 vU;varying vec3 vN,vO;varying float vM;
float h(vec3 p){return fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*43758.5453);}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
void main(){vec4 t=texture2D(uT,vU);if(t.a<.4)discard;float a=smoothstep(.4,.6,t.a);
float n=n3(vO),n2=n3(vO*3.3+7.);float m=smoothstep(.2,.4,vM*(.62+.76*n));
vec3 mud=mix(vec3(.3,.25,.21),vec3(.2,.16,.13),n2);mud=mix(mud,vec3(.52,.47,.41),step(.8,n3(vO*6.+3.))*.6);
vec3 c=mix(pow(t.rgb,vec3(uGm)),mud,m*.97);float l=max(dot(normalize(vN),vec3(-.34,.48,.81)),0.);c*=.74+.36*l;gl_FragColor=vec4(c*a,a);}`;
  function glSetup(cv, m, mud){
    const gl = cv.getContext('webgl', {antialias: true, alpha: true, premultipliedAlpha: true}); if (!gl) return null;
    const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); return x; };
    const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)){ try { console.warn('洗澎澎：著色器連不起來', gl.getProgramInfoLog(p)); } catch (e) {} return null; }
    gl.useProgram(p);
    const attr = (name, data, size, usage) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data, usage || gl.STATIC_DRAW);
      const loc = gl.getAttribLocation(p, name); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 0, 0); return b; };
    attr('aP', m.pos, 3); attr('aN', m.nrm, 3); attr('aU', m.uv, 2); const mb = attr('aM', mud, 1, gl.DYNAMIC_DRAW);
    const ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, m.idx, gl.STATIC_DRAW);
    const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, m.tex);
    const w = m.tex.naturalWidth || m.tex.width, hh = m.tex.naturalHeight || m.tex.height, pot = !(w & (w - 1)) && !(hh & (hh - 1));
    if (pot && m.real){ gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); } else gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.uniform1i(gl.getUniformLocation(p, 'uT'), 0); gl.uniform1f(gl.getUniformLocation(p, 'uGm'), m.gm || 1); const uR = gl.getUniformLocation(p, 'uR'), uY = gl.getUniformLocation(p, 'uY');
    gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.clearColor(0, 0, 0, 0);
    return {
      mud(){ gl.bindBuffer(gl.ARRAY_BUFFER, mb); gl.bufferSubData(gl.ARRAY_BUFFER, 0, mud); },
      lost: () => gl.isContextLost(),
      free(){ try { const x = gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); } catch (e) {} },   // 一頁能開的 WebGL 畫面有上限，關掉遊戲就還回去
      draw(R, y){   // R：三列（r0、r1、r2）排成的 9 個數
        gl.viewport(0, 0, cv.width, cv.height); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        gl.uniformMatrix3fv(uR, false, [R[0], R[3], R[6], R[1], R[4], R[7], R[2], R[5], R[8]]); gl.uniform1f(uY, y);
        gl.drawElements(gl.TRIANGLES, m.idx.length, gl.UNSIGNED_SHORT, 0);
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
      <p class="ws-tip">${name}正在走過來……</p></div></div>`);
    const stage = o.querySelector('.ws-stage'), bar = o.querySelector('.ws-bar'), tip = o.querySelector('.ws-tip');
    const cf = o.querySelector('.ws-fx').getContext('2d');
    let M = null, GLR = null, mud = null, total = 1, dirty = false, ang = 0, spin = 0, turning = false, tx0 = 0, hopT = -1, hopA = 0, hopD = 0, yOff = 0, lastT = performance.now();
    let down = false, px = N / 2, py = N / 2, lpx = px, lpy = py, fresh = true, done = false, lastCount = 0, pct = 0, mark50 = false, mark80 = false;
    const R = new Float32Array(9);
    const parts = [];   // 水滴、掉下來的泥塊、最後的亮晶晶
    const alive = () => o.isConnected;
    const stop = () => { down = false; turning = false; stage.classList.remove('spray'); SFX.sprayOff(); };
    const watch = setInterval(() => { if (!alive()){ SFX.sprayOff(); clearInterval(watch); if (GLR) GLR.free(); } else if (document.hidden){ spin = 0; if (down) stop(); } }, 250);

    // 有掃描的先讀掃描；讀不到（離線、檔案沒載到）或沒有掃描的，用照片吹鼓
    (WS_SCAN[id] ? scan(id).catch(() => null) : Promise.resolve(null)).then(m => m || loadImg(SPR[id]).then(inflate)).then(m => {
      if (!alive()) return;
      M = m; const n = M.pos.length / 3; mud = new Float32Array(n);
      // 泥巴：在娃娃身上隨機挑幾十個點，每個點附近一團
      const blobs = [];
      for (let b = 0, tries = 0; b < 20 && tries < 400; tries++){ const i = Math.floor(Math.random() * n); if (!M.ok[i]) continue; blobs.push(M.pos[i * 3], M.pos[i * 3 + 1], M.pos[i * 3 + 2], rnd(.17, .32)); b++; }   // 留一些沒沾到的地方，看得出是哪一隻
      total = 0;
      for (let i = 0; i < n; i++){
        if (!M.ok[i]) continue;
        const x = M.pos[i * 3], y = M.pos[i * 3 + 1], z = M.pos[i * 3 + 2]; let v = 0;
        for (let b = 0; b < blobs.length; b += 4){ const dx = x - blobs[b], dy = y - blobs[b + 1], dz = z - blobs[b + 2], r = blobs[b + 3], q = 1 - (dx * dx + dy * dy + dz * dz) / (r * r); if (q > v) v = q; }
        mud[i] = Math.min(1, v * 1.7); if (mud[i] > .3) total++;
      }
      total = Math.max(1, total);
      GLR = glSetup(o.querySelector('.ws-doll'), M, mud);
      if (!GLR){ tip.textContent = '這台裝置畫不出立體的畫面，洗澎澎暫時不能玩。'; return; }
      o.querySelector('.ws-sh').style.width = Math.min(92, M.wide * (M.real ? 62 : 84)) + '%';
      tip.textContent = `按住${name}拖著水柱沖。拖旁邊空白的地方或按兩邊的箭頭可以轉身，${M.real ? '轉一圈都要洗' : '背面也要洗'}。`;
      bind(); loop();
    }).catch(() => { tip.textContent = '圖片沒有載到，關掉再開一次試試。'; });

    // 現在的角度：先繞直的軸轉 ang，再往前傾 pitch（鏡頭從上面看）。R 是三列，畫面座標 = R × 模型座標
    function rot(){
      const c = Math.cos(ang), s = Math.sin(ang), cp = Math.cos(M.pitch), sp = Math.sin(M.pitch);
      R[0] = c; R[1] = 0; R[2] = s; R[3] = s * sp; R[4] = cp; R[5] = -c * sp; R[6] = -s * cp; R[7] = sp; R[8] = c * cp;
    }
    // 還剩多少泥巴：left＝還髒的頂點數，seen＝其中現在朝著鏡頭的
    function count(){
      let left = 0, seen = 0;
      for (let i = 0, n = mud.length; i < n; i++) if (mud[i] > .3){ left++; if (R[6] * M.nrm[i * 3] + R[7] * M.nrm[i * 3 + 1] + R[8] * M.nrm[i * 3 + 2] > .3) seen++; }
      return {left, seen};
    }
    // 畫面上這一點打到娃娃的哪裡：一條往畫面裡的線，跟每個朝著鏡頭的三角形算交點，取最前面的。回傳模型座標
    function pick(sx, sy){
      const X = sx / N * 2 - 1, Y = 1 - sy / N * 2 - GROUND - yOff;
      const ox = X * R[0] + Y * R[3], oy = X * R[1] + Y * R[4], oz = X * R[2] + Y * R[5], dx = -R[6], dy = -R[7], dz = -R[8];
      const P = M.pos, I = M.idx; let best = 1e9;
      for (let t = 0, n = I.length; t < n; t += 3){
        const a = I[t] * 3, b = I[t + 1] * 3, c = I[t + 2] * 3;
        const e1x = P[b] - P[a], e1y = P[b + 1] - P[a + 1], e1z = P[b + 2] - P[a + 2], e2x = P[c] - P[a], e2y = P[c + 1] - P[a + 1], e2z = P[c + 2] - P[a + 2];
        const hx = dy * e2z - dz * e2y, hy = dz * e2x - dx * e2z, hz = dx * e2y - dy * e2x, det = e1x * hx + e1y * hy + e1z * hz;
        if (det < 1e-9) continue;   // 背對鏡頭的不算
        const sx2 = ox - P[a], sy2 = oy - P[a + 1], sz2 = oz - P[a + 2], u = (sx2 * hx + sy2 * hy + sz2 * hz) / det; if (u < 0 || u > 1) continue;
        const qx = sy2 * e1z - sz2 * e1y, qy = sz2 * e1x - sx2 * e1z, qz = sx2 * e1y - sy2 * e1x, v = (dx * qx + dy * qy + dz * qz) / det; if (v < 0 || u + v > 1) continue;
        const tt = (e2x * qx + e2y * qy + e2z * qz) / det;
        if (tt < best){ if (!M.real && !(M.ok[I[t]] || M.ok[I[t + 1]] || M.ok[I[t + 2]])) continue; best = tt; }   // 吹鼓的娃娃：輪廓外面那一圈看不到的不算
      }
      return best < 1e8 ? [ox + dx * best, oy + dy * best, oz + dz * best] : null;
    }
    function at(e){ const r = stage.getBoundingClientRect(); px = (e.clientX - r.left) / r.width * N; py = (e.clientY - r.top) / r.height * N; }
    function bind(){
      stage.addEventListener('pointerdown', e => {
        if (done) return;
        at(e); fresh = true; rot();
        if (pick(px, py)){ down = true; SFX.sprayOn(); stage.classList.add('spray'); } else { turning = true; tx0 = e.clientX; stage.classList.add('turn'); }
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
    // 水柱打在 (sx, sy)：把打到的那一點附近的泥巴減掉。回傳那裡原本有多髒
    function scrub(sx, sy, k){
      const h = pick(sx, sy); if (!h) return 0;
      const P = M.pos, r2 = .042; let most = 0;   // 半徑大約 0.2，娃娃一圈大約 1.5 寬
      for (let i = 0, n = mud.length; i < n; i++){
        if (!mud[i]) continue;
        const dx = P[i * 3] - h[0], dy = P[i * 3 + 1] - h[1], dz = P[i * 3 + 2] - h[2], d2 = dx * dx + dy * dy + dz * dz;
        if (d2 < r2){ if (d2 < r2 * .3 && mud[i] > most) most = mud[i]; mud[i] = Math.max(0, mud[i] - k * (1 - d2 / r2)); }
      }
      dirty = true; return most;
    }
    function wash(dt){
      const k = Math.min(.4, dt * 12);   // 力道照時間算：每秒畫 60 格和 120 格的螢幕洗得一樣快
      let a = scrub(px, py, k);
      // 手指滑得快時，上一格到這一格中間也要沖到，不然會留下一點一點沒洗到的
      if (!fresh){ const dist = Math.hypot(px - lpx, py - lpy), steps = Math.min(6, Math.floor(dist / 26)); for (let i = 1; i < steps; i++) a = Math.max(a, scrub(lpx + (px - lpx) * i / steps, lpy + (py - lpy) * i / steps, k)); }
      lpx = px; lpy = py; fresh = false;
      const hit = a > .3;
      SFX.sprayTone(hit);
      if (hit && Math.random() < .5) SFX.plop();
      if (REDUCE) return;
      for (let i = 0; i < 3; i++) parts.push({k: 'w', x: px + rnd(-10, 10), y: py + rnd(-10, 10), vx: rnd(-3.4, 3.4), vy: rnd(-4.5, 1), r: rnd(2.5, 5), t: 0, life: rnd(16, 28)});
      if (hit && Math.random() < .5) parts.push({k: 'm', x: px + rnd(-14, 14), y: py + rnd(-8, 8), vx: rnd(-1.6, 1.6), vy: rnd(-1, 1.5), r: rnd(4, 9), t: 0, life: rnd(34, 50)});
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
    function tally(){
      const c = count();
      pct = Math.max(pct, Math.min(100, Math.round((1 - c.left / total) * 100)));
      bar.firstElementChild.style.width = pct + '%'; bar.setAttribute('aria-valuenow', pct);
      if (pct >= 95) return finish();
      if (pct >= 50 && !mark50){ mark50 = true; SFX.drip(false); }
      if (pct >= 80 && !mark80){ mark80 = true; SFX.drip(true); }
      // 朝著鏡頭的這一面洗好了、別的地方還髒：提醒轉過去
      if (c.seen < total * .02) tip.textContent = `這一面洗好了。把${name}轉過去，別的地方還有泥巴。`;
      else if (pct >= 80) tip.textContent = '快好了，轉一圈看看哪裡還有泥巴。';
    }
    function loop(){
      if (!alive()) return;
      const now = performance.now(), dt = Math.min(.05, (now - lastT) / 1000); lastT = now;
      if (spin) ang += spin * dt * 2.4;
      if (hopT >= 0){   // 洗好了：轉一圈，跳兩下
        hopT += dt; const f = Math.min(1, hopT / 1.5);
        ang = hopA + (1 - Math.pow(1 - f, 3)) * hopD; yOff = Math.abs(Math.sin(f * Math.PI * 2)) * .1 * (1 - f);
      }
      if (GLR.lost()){ stop(); tip.textContent = '畫面被手機收走了，關掉再開一次就好。'; return; }
      rot();
      cf.clearRect(0, 0, N, N);
      if (down && !done) wash(dt);
      if (dirty){ GLR.mud(); dirty = false; }
      GLR.draw(R, GROUND + yOff);
      for (let i = parts.length - 1; i >= 0; i--){
        const p = parts[i]; p.t++; p.x += p.vx; p.y += p.vy; p.vy += p.k === 's' ? 0 : .32;
        if (p.t > p.life || p.y > N + 20){ parts.splice(i, 1); continue; }
        const f = 1 - p.t / p.life;
        if (p.k === 's'){ cf.fillStyle = `rgba(255,236,150,${f})`; const r = p.r * (.6 + f); cf.beginPath(); cf.moveTo(p.x, p.y - r); cf.lineTo(p.x + r * .3, p.y - r * .3); cf.lineTo(p.x + r, p.y); cf.lineTo(p.x + r * .3, p.y + r * .3); cf.lineTo(p.x, p.y + r); cf.lineTo(p.x - r * .3, p.y + r * .3); cf.lineTo(p.x - r, p.y); cf.lineTo(p.x - r * .3, p.y - r * .3); cf.fill(); }
        else { cf.fillStyle = p.k === 'm' ? `rgba(79,58,44,${Math.min(1, f * 1.6)})` : `rgba(190,232,246,${f})`; cf.beginPath(); cf.arc(p.x, p.y, p.r, 0, 7); cf.fill(); }
      }
      if (!done) hose();
      if (!done && down && now - lastCount > 220){ lastCount = now; tally(); }
      gmRaf = requestAnimationFrame(loop);
    }
    function finish(){
      done = true; spin = 0; stop(); stage.classList.add('done'); SFX.finish();
      mud.fill(0); dirty = true;
      bar.firstElementChild.style.width = '100%'; bar.setAttribute('aria-valuenow', 100);
      // 轉回正面：有動畫時多轉一整圈
      const two = Math.PI * 2, rest = ((-ang % two) + two) % two;
      if (REDUCE) ang = 0; else { hopA = ang; hopD = rest + (rest < 2 ? two : 0); hopT = 0; }
      if (!REDUCE) for (let i = 0; i < 22; i++) parts.push({k: 's', x: rnd(N * .2, N * .8), y: rnd(N * .2, N * .8), vx: rnd(-.6, .6), vy: rnd(-1.2, -.2), r: rnd(8, 18), t: -i * 2, life: rnd(36, 60)});
      const line = WS_SAY[id] ? WS_SAY[id][Math.floor(Math.random() * WS_SAY[id].length)] : '洗好了，謝謝你。';
      const b = document.createElement('div'); b.className = 'ws-bub'; b.textContent = line; stage.appendChild(b);
      tip.textContent = `${name}洗乾淨了。`;
      // 記在存檔：一共洗過幾次、每一隻幾次（S.wash；之後娃娃相簿或小心願要用可以直接讀）
      const w = S.wash && typeof S.wash === 'object' && !Array.isArray(S.wash) ? S.wash : (S.wash = {n: 0, by: {}});
      if (!w.by || typeof w.by !== 'object') w.by = {};
      w.n = (w.n || 0) + 1; w.by[id] = (w.by[id] || 0) + 1; save();
      const nth = w.by[id];
      setTimeout(() => { if (alive()) gameEnd(o, `${name}洗得亮晶晶的。牠說：「${line}」${nth > 1 ? `（第 ${nth} 次幫牠洗澡）` : ''}`, 4, play); }, REDUCE ? 1200 : 3000);
    }
    play.debug = {pct: () => pct, id, sfx: SFX.state, real: () => !!(M && M.real), ready: () => !!GLR, ang: v => { if (v !== undefined){ ang = v; if (M) rot(); } return ang; },
      left: () => { rot(); const c = count(); return [Math.round(c.left / total * 100), Math.round(c.seen / total * 100)]; }, clean: () => { mud.fill(0); dirty = true; },
      pick: (x, y) => { rot(); return pick(x, y); },
      // 測試用：把現在朝著鏡頭的這一面整片沖一次（畫面被收起來時瀏覽器一秒只畫兩格，用手指的事件測不完）
      sweep: () => { rot(); let ms = performance.now(); for (let yy = 20; yy < N; yy += 26) for (let xx = 20; xx < N; xx += 26) for (let j = 0; j < 4; j++) scrub(xx, yy, .2); ms = performance.now() - ms; tally(); return Math.round(ms); }};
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
