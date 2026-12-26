/* ================= 聖誕彩蛋的聲音（1203-160） =================
   配樂和音效全部現場合成（Web Audio），沒有聲音檔。配樂是為這段短片寫的原創圓舞曲，不是現成的聖誕歌。
   - 配樂 X25Snd.score：sneak 半夜偷偷摸摸（撥弦）、waltz 主題（音樂盒＋低音＋和弦墊底，一層一層加進來）、tender 主題慢版。
     照節拍排在前面一點點的時間（每一格叫 pump），畫面停了音樂也停。
   - 撿星星的聲音 star()：照現在的和弦挑音，什麼時候撿都合。
   - 音效：開關燈、倒地、玻璃、擦玻璃、鈴鐺、風、心跳、盒子打開……
   - 音樂照音量面板的「背景音樂」（關掉就沒有配樂），音效照「音效」的開關和大小（js/music.js）。
   ctx、出口、現在幾秒都從外面給，錄影的時候可以換成 OfflineAudioContext。 */
const X25Snd = (() => {
  'use strict';
  const NM = {C: 0, 'C#': 1, Db: 1, D: 2, Eb: 3, E: 4, F: 5, 'F#': 6, G: 7, Ab: 8, A: 9, Bb: 10, B: 11};
  const hz = s => { const m = /^([A-G][b#]?)(\d)$/.exec(s); return 440 * 2 ** ((NM[m[1]] + (+m[2] + 1) * 12 - 69) / 12); };
  const rnd = (a, b) => a + Math.random() * (b - a);
  /* ---------- 譜 ---------- */
  // 主題：16 小節、一小節三拍。[低音, 和弦墊底, 分散和弦]
  const CH = [['G2', 'B3 D4 G4'], ['E2', 'B3 E4 G4'], ['C3', 'B3 E4 G4'], ['D3', 'A3 D4 F#4'], ['B2', 'B3 D4 G4'], ['E3', 'B3 D4 G4'], ['A2', 'C4 E4 G4'], ['D3', 'A3 D4 F#4'],
    ['G2', 'B3 D4 G4'], ['B2', 'B3 D4 F#4'], ['C3', 'C4 E4 G4'], ['C3', 'C4 Eb4 G4'], ['D3', 'B3 D4 G4'], ['E2', 'B3 E4 G4'], ['A2', 'C4 E4 F#4'], ['G2', 'B3 D4 G4']];
  // 旋律：[第幾小節, 第幾拍, 音, 幾拍]
  const ME = [[0, 0, 'D5', 1], [0, 1, 'B4', 1], [0, 2, 'D5', 1], [1, 0, 'G5', 2], [1, 2, 'F#5', 1], [2, 0, 'E5', 1], [2, 1, 'D5', .5], [2, 1.5, 'E5', .5], [2, 2, 'G5', 1], [3, 0, 'F#5', 1], [3, 1, 'D5', 2],
    [4, 0, 'D5', 1], [4, 1, 'G5', 1], [4, 2, 'B5', 1], [5, 0, 'A5', 2], [5, 2, 'G5', 1], [6, 0, 'E5', 1], [6, 1, 'G5', 1], [6, 2, 'A5', 1], [7, 0, 'A5', 1.5], [7, 1.5, 'F#5', .5], [7, 2, 'D5', 1],
    [8, 0, 'D5', 1], [8, 1, 'B4', 1], [8, 2, 'D5', 1], [9, 0, 'B5', 2], [9, 2, 'A5', 1], [10, 0, 'G5', 1], [10, 1, 'E5', .5], [10, 1.5, 'G5', .5], [10, 2, 'C6', 1], [11, 0, 'C6', 1], [11, 1, 'G5', 1], [11, 2, 'Eb5', 1],
    [12, 0, 'D5', 1], [12, 1, 'G5', 1], [12, 2, 'B5', 1], [13, 0, 'B5', 1], [13, 1, 'A5', 1], [13, 2, 'G5', 1], [14, 0, 'A5', 1], [14, 1, 'E5', 1], [14, 2, 'F#5', 1], [15, 0, 'G5', 3]];
  // 偷偷摸摸：四拍一小節，撥弦踮著腳走
  const SN = [['G2', 0, 1], ['D3', 1, .6], ['Bb2', 2, .9], ['D3', 3, .55], ['F2', 4, 1], ['C3', 5, .6], ['A2', 6, .9], ['C3', 7, .55], ['Eb2', 8, 1], ['Bb2', 9, .6], ['G2', 10, .9], ['Bb2', 11, .55], ['D2', 12, 1], ['A2', 13, .6], ['D3', 14, .8], ['F#2', 15, .7]];
  const SH = [['Bb4', 1.5], ['D5', 3.5], ['A4', 5.5], ['C5', 7], ['C5', 7.5], ['G4', 9.5], ['Bb4', 11.5], ['A4', 13], ['F#4', 13.5], ['D4', 14.5]];

  function create(ac, bgm, sfx, now){
    const T = now || (() => ac.currentTime), Z = {on: {bgm: !!bgm, sfx: !!sfx}}, live = () => !!now || ac.state === 'running';   // 聲音睡著的時候（還沒被點醒、接電話）時間是停的：先不要排音效，不然醒來會一次全部放出來
    // 空氣感：一間不大的木頭房間
    const len = Math.floor(ac.sampleRate * 2.1), ir = ac.createBuffer(2, len, ac.sampleRate); for (let c = 0; c < 2; c++){ const d = ir.getChannelData(c); for (let i = 0; i < len; i++){ const t = i / len; d[i] = (Math.random() * 2 - 1) * (1 - t) ** 3.2 * (i < 600 ? i / 600 : 1); } }
    const bus = (out, wet) => { const g = ac.createGain(), c = ac.createConvolver(), w = ac.createGain(); c.buffer = ir; w.gain.value = wet; g.connect(out); g.connect(c); c.connect(w); w.connect(out); return g; };
    const mu = bgm ? bus(bgm, .34) : null, fx = sfx ? bus(sfx, .16) : null, fxw = sfx ? bus(sfx, .7) : null;
    const nb = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); { const d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    /* ---------- 樂器 ---------- */
    const osc = (out, f, t, a, d, v, type = 'sine', to = 0) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d * .8); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(.0002, v), t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d); o.connect(g); g.connect(out); o.start(t); o.stop(t + a + d + .05); };
    const noise = (out, t, d, v, f, q, o = {}) => { const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = nb; s.loop = true; b.type = o.type || 'bandpass'; b.frequency.setValueAtTime(f, t); if (o.to) b.frequency.exponentialRampToValueAtTime(o.to, t + d); b.Q.value = q; const a = o.a || .005; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + d); s.connect(b); b.connect(g); g.connect(out); s.start(t, Math.random()); s.stop(t + d + .05); };
    const box = (out, f, t, v = .2, d = 1.5) => { osc(out, f, t, .003, d, v); osc(out, f * 2, t, .002, d * .55, v * .22); osc(out, f * 3.01, t, .002, d * .28, v * .12); osc(out, f * 5.4, t, .001, .07, v * .08); };   // 音樂盒的簧片
    const pluck = (out, f, t, v = .3, d = .34) => { osc(out, f, t, .004, d, v, 'triangle'); osc(out, f * 2, t, .003, d * .4, v * .25); noise(out, t, .03, v * .18, 1800, .8); };
    const bass = (out, f, t, v = .26, d = 1) => { osc(out, f, t, .012, d, v); osc(out, f * 2, t, .01, d * .6, v * .28, 'triangle'); };
    const pad = (out, fs, t, d, v) => { const lp = ac.createBiquadFilter(), g = ac.createGain(); lp.type = 'lowpass'; lp.frequency.value = 1150; lp.Q.value = .3; g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + d * .38); g.gain.linearRampToValueAtTime(v * .8, t + d * .8); g.gain.linearRampToValueAtTime(.0001, t + d * 1.25); lp.connect(g); g.connect(out); fs.forEach(f => [-4, 4].forEach(c => { const o = ac.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; o.detune.value = c + rnd(-1.5, 1.5); const q = ac.createGain(); q.gain.value = .16; o.connect(q); q.connect(lp); o.start(t); o.stop(t + d * 1.3); })); };
    const bells = (out, t, v = .1) => { for (let i = 0; i < 3; i++) noise(out, t + i * .012, .09 + i * .02, v * (1 - i * .25), 6800 + i * 900, 5); [5230, 6420, 7710].forEach(f => osc(out, f, t, .001, .12, v * .09)); };

    /* ---------- 配樂 ---------- */
    const Q = {mode: null, beat: 0, next: 0, q: .5, L: {mel: 1, arp: 0, bass: 1, pad: 0, bell: 0, hi: 0}, bar: 0};
    const SC = {
      play(mode, o = {}){ Q.mode = mode; Q.beat = 0; Q.next = T() + (o.at || .08); Q.q = o.q || (mode === 'sneak' ? .27 : mode === 'tender' ? .62 : .43); Q.L = Object.assign({mel: 1, arp: 0, bass: 1, pad: 0, bell: 0, hi: 0}, o.L); },
      stop(){ Q.mode = null; },
      layer(o){ Object.assign(Q.L, o); }, tempo(q){ Q.q = q; }, get mode(){ return Q.mode; },
    };
    function step(b, t){   // 半拍一格
      const L = Q.L, q = Q.q;
      if (Q.mode === 'sneak'){ const k = b / 2 % 16; SN.forEach(([n, at, v]) => { if (at === k) pluck(mu, hz(n), t, .3 * v, .3); }); SH.forEach(([n, at]) => { if (at === k) pluck(mu, hz(n), t, .10, .16); }); if (k % 2 === 1) noise(mu, t, .035, .035, 5200, 2); return; }
      const N = b % 96, bar = Math.floor(N / 6), k = (N % 6) / 2, c = CH[bar]; Q.bar = bar;
      if (L.bass){ if (k === 0) bass(mu, hz(c[0]), t, .27 * L.bass, q * 2.4); }
      if (L.arp){ const a = c[1].split(' '); if (k === 1 || k === 2) a.forEach((n, i) => pluck(mu, hz(n), t + i * .012, .055 * L.arp, .24)); }
      if (L.pad && k === 0) pad(mu, c[1].split(' ').map(hz), t, q * 3, .085 * L.pad);
      if (L.bell && Number.isInteger(k)) bells(mu, t, (k === 0 ? .055 : .032) * L.bell);
      ME.forEach(([br, at, n, l]) => { if (br === bar && at === k){ if (L.mel) box(mu, hz(n), t, .17 * L.mel, .7 + l * q * 1.5); if (L.hi){ box(mu, hz(n) * 2, t + .01, .07 * L.hi, 1.1); pad(mu, [hz(n)], t, l * q, .05 * L.hi); } } });
    }
    Z.pump = () => { if (!mu || !Q.mode) return; const t = T(); if (Q.next < t - .3) Q.next = t + .03; let g = 0; while (Q.next < t + .28 && g++ < 12){ step(Q.beat, Q.next); Q.beat++; Q.next += Q.q / 2; } };
    Z.score = SC;
    // 收尾：一個往上滾的大和弦
    Z.finale = () => { if (!mu || !live()) return; const t = T() + .02; bass(mu, hz('G2'), t, .34, 3); bass(mu, hz('G3'), t, .16, 3); pad(mu, ['G3', 'B3', 'D4', 'G4', 'B4'].map(hz), t, 3.2, .16); ['G4', 'B4', 'D5', 'G5', 'B5', 'D6', 'G6', 'B6'].forEach((n, i) => box(mu, hz(n), t + i * .075, .17, 2.4)); for (let i = 0; i < 6; i++) bells(mu, t + i * .13, .06); };
    /* ---------- 音效 ---------- */
    let run = 0;
    const F = (f) => (...a) => { if (!fx || !live()) return; try { f(T() + .01, ...a); } catch (e) {} };
    Object.assign(Z, {
      click: F((t, on) => { noise(fx, t, .035, .5, on ? 2600 : 1700, 1.2); osc(fx, on ? 340 : 240, t, .002, .05, .3, 'triangle'); noise(fx, t + .045, .02, .22, 3400, 1); }),
      thud: F((t, v = 1) => { osc(fx, 150, t, .004, .2, .5 * v, 'sine', 55); noise(fx, t, .13, .26 * v, 420, .7, {type: 'lowpass'}); }),
      hop: F((t, v = 1) => { noise(fx, t, .06, .19 * v, 720, .8); osc(fx, 230, t, .003, .06, .16 * v, 'triangle', 140); }),
      snore: F((t, f = 1) => { noise(fx, t, .95, .40, 430 * f, 1.6, {a: .4, to: 270 * f}); }),
      whoosh: F((t, d = .9, v = .3) => { noise(fx, t, d, v * 1.5, 300, .9, {a: d * .45, to: 1900}); }),
      wind: F((t, d = 2.5, v = .12) => { noise(fx, t, d, v * 1.9, 420, 1.1, {a: d * .4, to: 700}); }),
      door: F(t => { for (let i = 0; i < 9; i++) osc(fx, 190 + i * 13 + rnd(-8, 8), t + i * .055, .01, .06, .05, 'sawtooth'); osc(fx, 120, t + .62, .004, .16, .3, 'sine', 60); }),
      pop: F((t, v = 1) => { osc(fx, 240, t, .003, .09, .4 * v, 'sine', 780); noise(fx, t, .05, .2 * v, 1800, .8); }),
      squish: F(t => { osc(fx, 130, t, .02, .28, .22, 'triangle', 330); noise(fx, t, .3, .1, 500, 2, {a: .1, to: 1300}); }),
      ding: F((t, f = 1318, v = .22) => box(fxw, f, t, v, 1.6)),
      spark: F((t, n = 6, v = .1) => { const S = ['G5', 'A5', 'B5', 'D6', 'E6', 'G6', 'B6', 'D7']; for (let i = 0; i < n; i++) box(fxw, hz(S[Math.min(7, Math.floor(i * 8 / n))]), t + i * .055, v, .9); }),
      // 撞到玻璃：先一聲悶的，再一圈一圈散開的玻璃聲
      glass: F((t, v = 1) => { osc(fx, 120, t, .003, .22, .5 * v, 'sine', 60); [[1187, 2.6, .2], [2731, 1.9, .1], [4402, 1.2, .06], [6210, .7, .035], [1193, 2.6, .14]].forEach(([f, d, a]) => osc(fxw, f, t, .002, d, a * v)); noise(fxw, t, .05, .22 * v, 5200, 1); }),
      knock: F(t => { [0, .19].forEach(d => { osc(fxw, 1480, t + d, .002, .12, .14); osc(fx, 420, t + d, .002, .05, .3, 'triangle'); }); }),
      heart: F(t => { osc(fx, 62, t, .02, .2, .55); osc(fx, 128, t, .015, .14, .22, 'triangle', 90); osc(fx, 56, t + .24, .02, .22, .4); osc(fx, 116, t + .24, .015, .14, .16, 'triangle', 80); }),
      chime: F((t, k = 0) => { const a = CH[Q.bar || 0][1].split(' '), n = a[k % a.length], o = 2 ** (1 + Math.floor((k % 6) / 3)); box(fxw, hz(n) * o, t, .17, 1.3); box(fxw, hz(n) * o * 2, t + .03, .05, .8); }),
      jingle: F((t, n = 4) => { for (let i = 0; i < n; i++) bells(fx, t + i * .15, .30); }),
      paper: F((t, d = .28) => { for (let i = 0; i < 7; i++) noise(fx, t + rnd(0, d), .04, .24, rnd(2200, 5200), 1.5); }),
      shake: F((t, v = 1) => { noise(fx, t, .5, .36 * v, 700, .6, {a: .12, to: 1500}); for (let i = 0; i < 5; i++) osc(fxw, rnd(2200, 5200), t + rnd(0, .4), .001, .25, .03 * v); }),
      roll: F(t => { for (let i = 0; i < 6; i++){ osc(fx, 130, t + i * .16, .004, .14, .32, 'sine', 60); noise(fx, t + i * .16, .08, .14, 500, .7); } }),
      // 火腿是存錢筒：摔倒的時候肚子裡的硬幣響；貓咪老師咬餅乾；布做的手拍起來只有「噗」
      coin: F((t, v = 1) => { for (let i = 0; i < 7; i++){ const a = t + i * .052 + rnd(0, .03), f = rnd(2300, 4300); [1, 1.51, 2.37].forEach((q, j) => osc(fx, f * q, a, .001, .12 - j * .03, .135 * v * (1 - i * .09) / (j + 1))); } }),
      crunch: F((t, v = 1) => { [0, .085, .2].forEach((d, i) => { noise(fx, t + d, .06, .56 * v * (1 - i * .2), rnd(1900, 2700), 1.1); noise(fx, t + d + .012, .035, .32 * v, 4600, 1.6); osc(fx, 190, t + d, .002, .05, .26 * v, 'triangle', 90); }); }),
      clap: F((t, v = 1) => { noise(fx, t, .07, .34 * v, 640, .9); osc(fx, 165, t, .003, .07, .2 * v, 'sine', 90); }),
      tick: F((t, k) => { noise(fx, t, .024, .13, k ? 2050 : 2650, 3); osc(fx, k ? 880 : 1120, t, .001, .035, .05, 'triangle'); }),   // 開著燈大家都不敢動，只剩時鐘
      // 講話：一個字一聲，高低照每一隻的個性。soft：1 小聲、2 悄悄話
      talk: F((t, who, n, soft) => { const P = {sloth: [235, .105, 'triangle'], dog: [470, .062, 'square'], dino: [165, .085, 'sawtooth'], platy: [345, .085, 'sine'], moodeng: [610, .05, 'square'], snoopy: [296, .078, 'triangle'], nyanko: [205, .096, 'sawtooth', 1.6], piggy: [262, .068, 'square'], egg: [182, .15, 'sine']}[who] || [400, .07, 'triangle'];
        if (soft === 2){ for (let i = 0; i < Math.min(n, 12); i++){ const a = t + i * P[1] * 1.1; noise(fx, a, P[1] * .95, .24, (1050 + P[0] * 2.4) * rnd(.86, 1.18), 1.5, {a: P[1] * .28}); noise(fx, a, P[1] * .5, .07, 4400 * rnd(.9, 1.1), 1.3); osc(fx, P[0] * rnd(.92, 1.12), a, .01, P[1] * .55, .05); } return; }   // 悄悄話：幾乎沒有音高，都是氣音
        const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = soft ? 700 : 1500; lp.connect(fx); for (let i = 0; i < Math.min(n, 14); i++) osc(lp, P[0] * rnd(.9, 1.14), t + i * P[1], .008, P[1] * .7, (P[2] === 'sine' || P[2] === 'triangle' ? .23 : .13) * (P[3] || 1) * (soft ? .62 : 1), P[2]); }),
    });
    // 擦玻璃：照手指的速度
    Z.wipe = v => { if (!fx) return; const t = T(); if (!Z.wp){ const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(), o = ac.createOscillator(), og = ac.createGain(); s.buffer = nb; s.loop = true; b.type = 'bandpass'; b.frequency.value = 1500; b.Q.value = 2.4; g.gain.value = 0; o.type = 'sine'; o.frequency.value = 900; og.gain.value = 0; s.connect(b); b.connect(g); g.connect(fx); o.connect(og); og.connect(fx); s.start(t); o.start(t); Z.wp = {s, b, g, o, og}; } const w = Z.wp, k = Math.min(1, v); w.g.gain.setTargetAtTime(k * .13, t, .04); w.b.frequency.setTargetAtTime(1000 + k * 1700, t, .05); w.og.gain.setTargetAtTime(k > .25 ? k * .022 : 0, t, .05); w.o.frequency.setTargetAtTime(760 + k * 620, t, .06); };
    Z.ins = {ac, T, live, bgm, mu, fx, fxw, osc, noise, box, pluck, bass, pad, bells, hz, rnd};   // 樂器：別部片的配樂也用這一組（js/ny26snd.js）
    Z.end = () => { SC.stop(); if (Z.wp){ try { Z.wp.s.stop(); Z.wp.o.stop(); } catch (e) {} Z.wp = null; } };
    return Z;
  }
  return {create, hz};
})();
