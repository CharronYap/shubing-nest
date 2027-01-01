/* 環境音（1224 第二批）：雨聲、風聲、蟲鳴，跟著天氣、時間和所在的房間換。
   使用者 12/24：「依照房間及場景提供適當的音效，例如雨聲、風聲……夜晚蟲鳴」「所有音效應可以個別關閉或調整音量。避免同時播放太多音效，禁止突然出現過大的聲音」。
   - 不用音檔，現場合成（跟叮一聲、家裡的音效一樣），共用 js/music.js 的 AudioContext。
   - 什麼時候有：
       雨聲：下雨天（js/sky.js 的 skyWeather）。花園、陽台聽得清楚；屋子裡隔著窗戶，悶悶的、小聲一點。
       風聲：沒下雨的白天，在花園或陽台。冬天（12～2 月）的晚上在外面也是風聲。
       蟲鳴：沒下雨的晚上（3～11 月）。花園、陽台清楚，屋子裡很小聲。
     下雨時沒有風聲和蟲鳴，所以同時最多兩種，平常只有一種。封面、娃娃機那一頁、切到別的分頁都不出聲。
   - 出現和消失都是慢慢來（兩三秒），不會突然一聲。本身的音量很小，在背景音樂底下。
   - 開關、音量、三種各自的開關都在音量面板（js/setting.js），只記在這台裝置，不進存檔。
   - 面板裡打開某一種、拉音量條時試聽幾秒（天氣不對的時候也聽得到是什麼聲音）。
   1224 第四批多兩種：
       咖啡店：走進咖啡店裡（js/street.js 的 stwIn === 'cafe'）有低低的人聲和偶爾一聲杯子碰盤子。別的店裡安靜；在店裡時沒有風聲、蟲鳴，下雨只剩悶悶的雨聲。
       廚房（2026-12-25）：廚房裡有爐台、冰箱這些才有，鍋子小火慢慢滾的聲音。
       浴室：浴室裡有浴缸、洗手台才有，隔一陣子一滴水。晚上兩種都小聲一半。
       腳步聲：娃娃在屋子裡跳一步，落地時很輕的一聲（js/roam.js 的 roamHopTo 叫 amb.step）。花園、陽台是草地和戶外，不出聲；同時很多隻在跳也只會稀稀疏疏幾聲。 */
const amb = (() => {
  const K = 'shubingNest.amb', VK = 'shubingNest.ambVol', OK = 'shubingNest.ambOff';
  const KINDS = [['rain', '雨聲'], ['wind', '風聲'], ['bugs', '蟲鳴'], ['cafe', '咖啡店'], ['kit', '廚房'], ['bath', '浴室'], ['step', '腳步聲']];
  const BASE = {rain: .05, wind: .18, bugs: .065, cafe: .16, kit: .1, bath: .1, step: 0};   // 每一種本來的大小（音量條在中間時）
  let on = true, vol = .5, off = {};
  try {
    on = localStorage.getItem(K) !== 'off';
    const v = parseFloat(localStorage.getItem(VK)); if (v >= 0 && v <= 1) vol = v;
    (localStorage.getItem(OK) || '').split(',').forEach(k => { if (k) off[k] = 1; });
  } catch (e) {}
  const put = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };

  let ac = null, master = null, noise = null, chirp = null, touched = false;
  const live = {};   // 正在響的：{g 音量節點, stop() , f 雨聲的濾波, lv 現在的目標}
  let pv = null;     // 試聽：{k, until}

  const ctx = () => {
    if (!touched || typeof music === 'undefined' || !music.ctx) return null;
    try { ac = music.ctx(); } catch (e) { ac = null; }
    if (ac && !master){ master = ac.createGain(); master.gain.value = Math.min(1.6, vol * 2); master.connect(ac.destination); }
    return ac;
  };
  const noiseBuf = () => {
    if (noise) return noise;
    const n = Math.floor(ac.sampleRate * 3), b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    return (noise = b);
  };
  // 蟲鳴：兩隻，一隻高一點、一隻低一點，各自一小串短音，隔一下再叫
  const chirpBuf = () => {
    if (chirp) return chirp;
    const sr = ac.sampleRate, n = Math.floor(sr * 4.2), b = ac.createBuffer(1, n, sr), d = b.getChannelData(0);
    const bug = (f, t0, gap, amp, pulses) => {
      for (let t = t0; t < 4.2 - .3; t += gap){
        for (let p = 0; p < pulses; p++){
          const s = Math.floor((t + p * .048) * sr), len = Math.floor(.03 * sr);
          for (let i = 0; i < len && s + i < n; i++) d[s + i] += Math.sin(2 * Math.PI * f * i / sr) * Math.sin(Math.PI * i / len) ** 2 * amp;
        }
      }
    };
    bug(4300, .1, .7, .5, 3); bug(3650, .42, 1.05, .32, 4);
    return (chirp = b);
  };
  // 咖啡店：杯子碰盤子，11 秒一輪，三聲（其中兩聲連著）
  let clink = null;
  const clinkBuf = () => {
    if (clink) return clink;
    const sr = ac.sampleRate, n = Math.floor(sr * 11), b = ac.createBuffer(1, n, sr), d = b.getChannelData(0);
    const hit = (t0, f, amp) => { const s = Math.floor(t0 * sr), len = Math.floor(.22 * sr); for (let i = 0; i < len && s + i < n; i++){ const t = i / sr; d[s + i] += (Math.sin(2 * Math.PI * f * t) + .5 * Math.sin(2 * Math.PI * f * 1.63 * t)) * Math.exp(-t / .045) * Math.min(1, i / 40) * amp; } };
    hit(2.3, 2350, .16); hit(6.9, 2900, .12); hit(7.07, 2600, .1);
    return (clink = b);
  };
  // 廚房：小火慢滾，一顆一顆的小泡泡，底下一點點悶悶的聲音。浴室：9 秒裡三四滴水，後面帶一點回聲
  let simmer = null, drip = null;
  const blip = (d, sr, t0, f0, f1, len, amp) => { const s = Math.floor(t0 * sr), n = Math.floor(len * sr); let ph = 0; for (let i = 0; i < n && s + i < d.length; i++){ const k = i / n; ph += 2 * Math.PI * (f0 + (f1 - f0) * k) / sr; d[s + i] += Math.sin(ph) * Math.min(1, k * 8) * (1 - k) ** 2 * amp; } };
  const simmerBuf = () => {
    if (simmer) return simmer;
    const sr = ac.sampleRate, b = ac.createBuffer(1, Math.floor(sr * 7), sr), d = b.getChannelData(0);
    for (let t = .05; t < 6.85; t += .07 + Math.random() * .17){ const f = 210 + Math.random() * 260; blip(d, sr, t, f, f * 1.7, .05 + Math.random() * .04, .25 + Math.random() * .35); }
    return (simmer = b);
  };
  const dripBuf = () => {
    if (drip) return drip;
    const sr = ac.sampleRate, b = ac.createBuffer(1, Math.floor(sr * 9), sr), d = b.getChannelData(0);
    [[.6, 1150], [3.4, 980], [6.1, 1240], [6.55, 1050]].forEach(([t, f]) => [[0, 1], [.13, .32], [.27, .14]].forEach(([e, v]) => blip(d, sr, t + e, f, f * 1.55, .085, .7 * v)));
    return (drip = b);
  };
  // 這一間有沒有會發出這種聲音的家具
  const HAS = {kit: ['stove', 'fridge', 'espresso', 'popcorn', 'cafebar', 's2_coffee', 'egm_breadoven', 'egm_meltpot'], bath: ['tub', 'mudtub', 'sink']};
  const has = k => { try { return items.some(i => i.kind === 'furn' && HAS[k].includes(i.id)); } catch (e) { return false; } };
  const make = k => {
    const g = ac.createGain(); g.gain.value = 0; g.connect(master);
    const nodes = [];
    let f = null;
    if (k === 'bugs'){
      const s = ac.createBufferSource(); s.buffer = chirpBuf(); s.loop = true; s.connect(g); s.start(); nodes.push(s);
    } else if (k === 'kit' || k === 'bath'){
      const s = ac.createBufferSource(); s.buffer = k === 'kit' ? simmerBuf() : dripBuf(); s.loop = true;
      if (k === 'kit'){
        const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 900; s.connect(lp); lp.connect(g);
        const n = ac.createBufferSource(), nl = ac.createBiquadFilter(), ng = ac.createGain(); n.buffer = noiseBuf(); n.loop = true; nl.type = 'lowpass'; nl.frequency.value = 260; ng.gain.value = .22;
        n.connect(nl); nl.connect(ng); ng.connect(g); n.start(); nodes.push(n);
      } else s.connect(g);
      s.start(); nodes.push(s);
    } else if (k === 'cafe'){
      // 人聲：把雜訊壓在說話的那一段，兩個很慢的起伏讓它一陣大一陣小；再疊一點杯盤聲
      const s = ac.createBufferSource(); s.buffer = noiseBuf(); s.loop = true; s.playbackRate.value = .5;
      const bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 430; bp.Q.value = .9;
      const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1100;
      const sw = ac.createGain(); sw.gain.value = .62;
      const l1 = ac.createOscillator(), a1 = ac.createGain(); l1.frequency.value = .31; a1.gain.value = .2; l1.connect(a1); a1.connect(sw.gain);
      const l2 = ac.createOscillator(), a2 = ac.createGain(); l2.frequency.value = .83; a2.gain.value = .14; l2.connect(a2); a2.connect(sw.gain);
      const l3 = ac.createOscillator(), a3 = ac.createGain(); l3.frequency.value = .19; a3.gain.value = 120; l3.connect(a3); a3.connect(bp.frequency);
      s.connect(bp); bp.connect(lp); lp.connect(sw); sw.connect(g);
      const c = ac.createBufferSource(); c.buffer = clinkBuf(); c.loop = true; c.connect(g);
      s.start(); c.start(); l1.start(); l2.start(); l3.start(); nodes.push(s, c, l1, l2, l3);
    } else {
      const s = ac.createBufferSource(); s.buffer = noiseBuf(); s.loop = true; nodes.push(s);
      if (k === 'rain'){
        const hp = ac.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 700;
        f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 6500;
        s.connect(hp); hp.connect(f); f.connect(g);
      } else {
        const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 520;
        const bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 320; bp.Q.value = .7;
        const sw = ac.createGain(); sw.gain.value = .6;   // 一陣一陣：很慢的起伏
        const l1 = ac.createOscillator(), a1 = ac.createGain(); l1.frequency.value = .09; a1.gain.value = 130; l1.connect(a1); a1.connect(bp.frequency);
        const l2 = ac.createOscillator(), a2 = ac.createGain(); l2.frequency.value = .137; a2.gain.value = .35; l2.connect(a2); a2.connect(sw.gain);
        s.connect(lp); lp.connect(bp); bp.connect(sw); sw.connect(g);
        l1.start(); l2.start(); nodes.push(l1, l2);
      }
      s.start();
    }
    return {g, f, lv: 0, stop(){ nodes.forEach(x => { try { x.stop(); } catch (e) {} }); try { g.disconnect(); } catch (e) {} }};
  };

  // 現在這個畫面該有什麼聲音：每一種 0～1，還有雨聲是不是隔著窗戶
  const want = () => {
    const w = {rain: 0, wind: 0, bugs: 0, cafe: 0, kit: 0, bath: 0, step: 0, in: true};
    try {
      const cv = document.getElementById('cover');
      if (!on || document.hidden || (typeof music !== 'undefined' && music.hushed && music.hushed()) || (cv && !cv.hidden) || (typeof page !== 'undefined' && page !== 'room')) return w;
      const sw = document.getElementById('stw'), street = !!sw && !sw.hidden, shop = street && typeof stwIn !== 'undefined' ? stwIn : '';
      const r = typeof roomId !== 'undefined' ? roomId : 'living', out = street ? !shop : r === 'yard' || r === 'balcony';
      const wet = typeof skyWeather === 'function' && skyWeather() === 'rain', night = typeof isNight === 'function' && isNight();
      const m = new Date().getMonth() + 1, cold = m === 12 || m <= 2;
      w.in = !out;
      if (shop === 'cafe') w.cafe = 1;
      if (!street){ if (r === 'kitchen' && has('kit')) w.kit = night ? .5 : 1; if (r === 'bath' && has('bath')) w.bath = night ? .5 : 1; }
      if (wet) w.rain = out ? 1 : .5;
      else if (shop){ /* 店裡：沒有風聲、蟲鳴 */ }
      else if (night){ if (cold){ if (out) w.wind = .7; } else w.bugs = out ? 1 : .3; }
      else if (out) w.wind = typeof skyWeather === 'function' && skyWeather() === 'cloud' ? 1 : .65;
    } catch (e) {}
    return w;
  };
  const tick = () => {
    const w = want();
    if (pv){ if (Date.now() > pv.until || !on) pv = null; else { w[pv.k] = Math.max(w[pv.k], .9); if (pv.k === 'rain') w.in = false; } }
    KINDS.forEach(([k]) => { if (off[k]) w[k] = 0; });
    const need = KINDS.some(([k]) => w[k] > 0 || live[k]);
    if (!need || !ctx() || ac.state !== 'running') return w;
    const t = ac.currentTime;
    KINDS.forEach(([k]) => {
      const lv = w[k] * BASE[k];
      let L = live[k];
      if (lv > 0 && !L) L = live[k] = make(k);
      if (!L) return;
      if (k === 'rain' && L.f) L.f.frequency.setTargetAtTime(w.in ? 1500 : 6500, t, .8);
      if (L.lv !== lv){ L.lv = lv; L.g.gain.cancelScheduledValues(t); L.g.gain.setTargetAtTime(lv, t, lv > 0 ? 1.1 : .7); L.zero = lv > 0 ? 0 : Date.now(); }
      if (lv === 0 && L.zero && Date.now() - L.zero > 4500){ L.stop(); delete live[k]; }   // 淡掉以後整個收掉，不佔資源
    });
    return w;
  };
  setInterval(tick, 1500);
  document.addEventListener('visibilitychange', tick);
  // 手機要先碰過畫面才出得了聲
  const first = () => { touched = true; document.removeEventListener('pointerdown', first, true); document.removeEventListener('keydown', first, true); setTimeout(tick, 60); };
  document.addEventListener('pointerdown', first, true); document.addEventListener('keydown', first, true);

  // 腳步聲：一聲很輕的「咚」。after 毫秒後響（落地的時候）。屋子裡才有；太密的不出聲
  let stepAt = 0;
  const stepOk = () => {
    try {
      const cv = document.getElementById('cover'), sw = document.getElementById('stw');
      if (!on || off.step || document.hidden || (cv && !cv.hidden) || (sw && !sw.hidden) || (typeof page !== 'undefined' && page !== 'room')) return false;
      const r = typeof roomId !== 'undefined' ? roomId : 'living';
      return r !== 'yard' && r !== 'balcony';
    } catch (e) { return false; }
  };
  const thud = (when, lv) => {
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = 'sine'; o.frequency.setValueAtTime(170, when); o.frequency.exponentialRampToValueAtTime(85, when + .07);
    g.gain.setValueAtTime(0, when); g.gain.linearRampToValueAtTime(lv, when + .008); g.gain.exponentialRampToValueAtTime(.0005, when + .11);
    o.connect(g); g.connect(master); o.start(when); o.stop(when + .13);
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g2 = ac.createGain();
    s.buffer = noiseBuf(); f.type = 'lowpass'; f.frequency.value = 900;
    g2.gain.setValueAtTime(lv * .35, when); g2.gain.exponentialRampToValueAtTime(.0005, when + .04);
    s.connect(f); f.connect(g2); g2.connect(master); s.start(when, Math.random() * 2, .05);
  };
  const step = (after, force) => {
    if (!force && !stepOk()) return false;
    const now = Date.now(), at = now + (after || 0);
    if (!force && at - stepAt < 330) return false;
    if (!ctx() || ac.state !== 'running') return false;
    stepAt = at;
    try { thud(ac.currentTime + (after || 0) / 1000, .1 + Math.random() * .03); } catch (e) { return false; }
    return true;
  };
  const preview = k => { if (!on || !k || off[k]) return; touched = true; if (k === 'step'){ [0, 380, 760].forEach(d => step(d, true)); return; } pv = {k, until: Date.now() + 3500}; tick(); };
  const firstOn = () => { const w = want(); const a = KINDS.find(([k]) => !off[k] && w[k] > 0) || KINDS.find(([k]) => !off[k]); return a && a[0]; };
  return {
    kinds: () => KINDS.map(([k, n]) => [k, n, !off[k]]),
    isOn: () => on,
    setOn: v => { on = !!v; put(K, on ? 'on' : 'off'); if (on) preview(firstOn()); else tick(); },
    vol: () => vol,
    setVol: v => { vol = Math.max(0, Math.min(1, +v || 0)); put(VK, String(vol)); if (master && ac) master.gain.setTargetAtTime(Math.min(1.6, vol * 2), ac.currentTime, .05); },
    setKind: (k, v) => { if (v) delete off[k]; else off[k] = 1; put(OK, Object.keys(off).join(',')); if (v) preview(k); else tick(); },
    try: () => preview(firstOn()),
    // 測試用：現在想放什麼、實際開了哪幾種
    state: () => ({on, vol, off: Object.keys(off), want: want(), live: Object.fromEntries(Object.entries(live).map(([k, L]) => [k, L.lv])), pv: pv && pv.k}),
    tick, step,
    node: () => master,   // 測試用：接上去量實際有多大聲
  };
})();
