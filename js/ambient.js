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
   - 面板裡打開某一種、拉音量條時試聽幾秒（天氣不對的時候也聽得到是什麼聲音）。 */
const amb = (() => {
  const K = 'shubingNest.amb', VK = 'shubingNest.ambVol', OK = 'shubingNest.ambOff';
  const KINDS = [['rain', '雨聲'], ['wind', '風聲'], ['bugs', '蟲鳴']];
  const BASE = {rain: .05, wind: .18, bugs: .065};   // 每一種本來的大小（音量條在中間時）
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
  const make = k => {
    const g = ac.createGain(); g.gain.value = 0; g.connect(master);
    const nodes = [];
    let f = null;
    if (k === 'bugs'){
      const s = ac.createBufferSource(); s.buffer = chirpBuf(); s.loop = true; s.connect(g); s.start(); nodes.push(s);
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
    const w = {rain: 0, wind: 0, bugs: 0, in: true};
    try {
      const cv = document.getElementById('cover');
      if (!on || document.hidden || (cv && !cv.hidden) || (typeof page !== 'undefined' && page !== 'room')) return w;
      const r = typeof roomId !== 'undefined' ? roomId : 'living', out = r === 'yard' || r === 'balcony';
      const wet = typeof skyWeather === 'function' && skyWeather() === 'rain', night = typeof isNight === 'function' && isNight();
      const m = new Date().getMonth() + 1, cold = m === 12 || m <= 2;
      w.in = !out;
      if (wet) w.rain = out ? 1 : .5;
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

  const preview = k => { if (!on || !k || off[k]) return; touched = true; pv = {k, until: Date.now() + 3500}; tick(); };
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
    tick,
    node: () => master,   // 測試用：接上去量實際有多大聲
  };
})();
