/* ================= 跨年短片〈今年最後一張照片〉的聲音（1203-164，2026-12-26） =================
   配樂是聲音檔（audio/ny26/*.m4a）：每一段一首不一樣的曲子，用 GarageBand 的樂器彈的；拍照連拍那一段是 Kevin MacLeod 的〈Investigations〉（CC BY 4.0）。音效照舊現場合成，樂器、出口、開關用 js/x25snd.js 那一組（Z.ins）。
   - MUS：每一首的檔名、從哪裡循環到哪裡（秒）。沒寫 loop 的放完就停。play 的時候檔案還沒到，到了就從現在應該在的地方接下去，跟畫面對得上（滑雪橇那首一定要對）。
   - 檔案抓不到（離線、舊瀏覽器）：退回原本現場合成的那一個主題（ALT），不會沒有聲音。
   - dim(v, 秒)：先小聲一下。換曲子的時候舊的會淡出，不會兩首疊在一起。
   - 音效：快門、旋鈕、吐照片、紙滑過桌面、翻頁、夾子、踩雪、雪橇的木頭聲、撞進雪堆、遠的和近的煙火。 */
const NY26Snd = (() => {
  'use strict';
  // F 大調，四拍一小節，16 小節。[低音, 和弦]
  const CH = [['F2', 'A3 C4 F4'], ['E2', 'G3 C4 E4'], ['D2', 'A3 D4 F4'], ['Bb2', 'Bb3 D4 F4'], ['A2', 'A3 C4 F4'], ['G2', 'Bb3 D4 F4'], ['C3', 'Bb3 C4 E4'], ['F2', 'A3 C4 F4'],
    ['Bb2', 'Bb3 D4 F4'], ['C3', 'G3 C4 E4'], ['A2', 'A3 C4 E4'], ['D2', 'A3 D4 F4'], ['G2', 'Bb3 D4 G4'], ['C3', 'Bb3 E4 G4'], ['F2', 'A3 C4 F4'], ['F2', 'A3 C4 F4']];
  // 旋律：[小節, 拍, 音, 幾拍]
  const ME = [[0, 0, 'A4', 1], [0, 1, 'C5', 1], [0, 2, 'F5', 1.5], [0, 3.5, 'E5', .5], [1, 0, 'G4', 1], [1, 1, 'C5', 1], [1, 2, 'E5', 2], [2, 0, 'F5', 1], [2, 1, 'E5', .5], [2, 1.5, 'D5', .5], [2, 2, 'A4', 2], [3, 0, 'Bb4', 1], [3, 1, 'D5', 1], [3, 2, 'C5', 2],
    [4, 0, 'A4', 1], [4, 1, 'C5', 1], [4, 2, 'A5', 1.5], [4, 3.5, 'G5', .5], [5, 0, 'F5', 1], [5, 1, 'D5', 1], [5, 2, 'Bb4', 2], [6, 0, 'C5', 1], [6, 1, 'E5', .5], [6, 1.5, 'G5', .5], [6, 2, 'Bb5', 1], [6, 3, 'G5', 1], [7, 0, 'A5', 3],
    [8, 0, 'D5', 1], [8, 1, 'F5', 1], [8, 2, 'Bb5', 2], [9, 0, 'C5', 1], [9, 1, 'E5', 1], [9, 2, 'A5', 1], [9, 3, 'G5', 1], [10, 0, 'A5', 1], [10, 1, 'E5', 1], [10, 2, 'C5', 2], [11, 0, 'D5', 1], [11, 1, 'F5', 1], [11, 2, 'A5', 2],
    [12, 0, 'G5', 1], [12, 1, 'F5', .5], [12, 1.5, 'D5', .5], [12, 2, 'Bb4', 1], [12, 3, 'D5', 1], [13, 0, 'E5', 1], [13, 1, 'G5', 1], [13, 2, 'C6', 2], [14, 0, 'A5', 1], [14, 1, 'F5', 1], [14, 2, 'C5', 1], [14, 3, 'A4', 1], [15, 0, 'F5', 4]];
  // 曲子：{loop:[起, 迄], bars:每一小節的開頭}（秒）。會循環的，檔案後面多放四秒「帶著上一輪尾音的開頭」，循環點落在那裡，接起來沒有縫
  const MUS = {/*MUS*/town: {loop: [12.276, 78.483]}, star: {}, sled: {}, pile: {}, photo: {loop: [11.619, 76.381]}, rush: {}, look: {loop: [8.21, 71.368]}, flip: {bars: [0, 1.8, 3.6, 5.4, 7.24, 9.05, 10.87, 12.69, 14.51, 16.29, 18.07, 19.86, 21.64, 23.42, 25.2, 26.98, 28.8, 30.6, 32.4, 34.2, 36.0, 37.93, 39.71, 41.49, 43.28, 45.13, 47.03, 49.01, 51.26]}, cozy: {loop: [9.714, 49.714]}, dash: {}, ask: {loop: [4.0, 52.51]}, carry: {loop: [8.286, 72.571]}, hill: {loop: [10.667, 44.0]}, sky: {}, tag: {}, last: {loop: [4.0, 53.458]}/*END*/};
  const ALT = {town: 'play', star: 'slow', sled: 'rush', pile: 'play', photo: 'play', look: 'soft', flip: 'soft', cozy: 'soft', dash: 'rush', ask: 'slow', carry: 'warm', hill: 'slow', sky: 'warm', tag: 'box', last: 'box', rush: 'rush'};
  const BUF = {}, url = n => `audio/ny26/${n}.m4a` + (typeof NEST_V !== 'undefined' ? '?v=' + NEST_V : '');   // 抓過的留著，再看一次不用重抓
  const grab = (ac, n) => BUF[n] || (BUF[n] = fetch(url(n)).then(r => { if (!r.ok) throw new Error(n + ' ' + r.status); return r.arrayBuffer(); }).then(b => new Promise((res, rej) => { const p = ac.decodeAudioData(b, res, rej); if (p && p.catch) p.catch(rej); })).catch(e => { delete BUF[n]; throw e; }));
  const BEAT = {play: .46, rush: .33, soft: .62, slow: .86, warm: .66, box: .74};

  function attach(Z){   // Z：X25Snd.create 做出來的那一個。沒有聲音的時候 Z 是空的，直接回傳空的一組
    const N = {score: {play(){}, stop(){}, dim(){}, jump(){ return 0; }, ready(){ return Promise.resolve(); }, get mode(){ return null; }}, pump(){}, end(){}}, none = new Proxy(N, {get: (t, k) => (k in t ? t[k] : () => {})}); if (!Z || !Z.ins || !Z.ins.ac) return none;
    const I = Z.ins, {ac, T, live, fx, fxw, osc, noise, box, pluck, bass, pad, hz, rnd} = I; const mu = I.mu ? ac.createGain() : null; const raw = I.bgm ? ac.createGain() : null, FV = .72; if (mu) mu.connect(I.mu); if (raw){ raw.gain.value = FV; raw.connect(I.bgm); }   // 音檔自己帶著殘響，不要再進一次房間的回音
    const xyl = (f, t, v) => { osc(mu, f, t, .002, .22, v); osc(mu, f * 3.93, t, .001, .06, v * .3); noise(mu, t, .012, v * .3, 2600, 1); };   // 木琴：短、乾，泛音高
    const pno = (f, t, v, d) => { osc(mu, f, t, .004, d, v); osc(mu, f * 2, t, .003, d * .6, v * .34); osc(mu, f * 3, t, .003, d * .35, v * .14); osc(mu, f * 4.02, t, .002, d * .2, v * .06); noise(mu, t, .014, v * .10, 1400, .7); };
    const Q = {mode: null, b: 0, next: 0, q: .5, v: 1};
    function step(b, t){   // 半拍一格
      const n = b % 128, bar = n >> 3, k = (n % 8) / 2, c = CH[bar], q = Q.q, m = Q.mode, cs = c[1].split(' ');
      const mel = f => ME.forEach(([r, a, s, l]) => { if (r === bar && a === k) f(hz(s), l); });
      if (m === 'play' || m === 'rush'){
        const R = m === 'rush'; if (k === 0) pluck(mu, hz(c[0]), t, .30, .5); if (k === 2) pluck(mu, hz(c[0]) * 1.5, t, .2, .4); if (k % 1 === .5 || (R && k % 1 === 0 && k % 2)) cs.forEach((s, i) => pluck(mu, hz(s), t + i * .008, .05, .18));
        mel((f, l) => xyl(f * (R ? 1 : 1), t, .19)); if (R){ noise(mu, t, .03, k % 1 ? .035 : .06, 6200, 2); if (k === 1 || k === 3) { osc(mu, 860, t, .001, .05, .07, 'triangle'); } if (k === 3.5) osc(mu, 1080, t, .001, .04, .05, 'triangle'); }
      } else if (m === 'soft'){ if (k === 0) pno(hz(c[0]), t, .2, 2.2); if (k === 1.5 || k === 2.5) pno(hz(cs[k === 1.5 ? 1 : 2]), t, .055, 1); if (k === 1) pno(hz(cs[0]), t, .055, 1.2); mel((f, l) => pno(f, t, .15, .6 + l * q * 1.3)); }
      else if (m === 'slow'){ if (k === 0){ pno(hz(c[0]) * 2, t, .10, 3); if (bar % 2 === 0) pad(mu, cs.map(hz), t, q * 7, .045); } mel((f, l) => { if (k === 0 || k === 2) box(mu, f, t, .08, 2.2); }); }
      else if (m === 'warm'){ if (k === 0){ bass(mu, hz(c[0]), t, .26, q * 3.4); pad(mu, cs.map(hz), t, q * 4, .11); } pno(hz(cs[[0, 1, 2, 1][Math.floor(k * 2) % 4]]), t, .05, .9); mel((f, l) => { pno(f, t, .15, .8 + l * q * 1.4); box(mu, f * 2, t + .012, .055, 1.4); }); }
      else if (m === 'box'){ mel((f, l) => box(mu, f, t, .16, 1 + l * q * 1.6)); if (k === 0) box(mu, hz(c[0]) * 4, t, .07, 2); if (k === 2) box(mu, hz(cs[1]) * 2, t, .045, 1.4); }
    }
    // 正在放的那一首。id 換了，還沒到的檔案就不會再響
    let cur = null, id = 0; const off = (d = .35) => { const c = cur; cur = null; Q.mode = null; id++; if (!c || !c.g) return; const t = T(); try { c.g.gain.cancelScheduledValues(t); c.g.gain.setValueAtTime(c.g.gain.value, t); c.g.gain.linearRampToValueAtTime(0, t + d); c.s.stop(t + d + .05); } catch (e) {} };
    const synth = (m, at) => { const k = ALT[m] || 'box'; Q.mode = k; Q.b = 0; Q.next = Math.max(T() + .05, at); Q.q = BEAT[k]; };
    N.score = {
      play(m, o = {}){
        off(o.x === undefined ? .35 : o.x); this.dim(1, .2); if (!mu) return; const me = id, t0 = T() + (o.at || .05), c = cur = {m, t0};
        grab(ac, m).then(b => { if (me !== id) return; const q = MUS[m] || {}, L = q.loop, s = ac.createBufferSource(), g = ac.createGain(), t = Math.max(T() + .02, t0); let from = t - t0; s.buffer = b; if (L){ s.loop = true; s.loopStart = L[0]; s.loopEnd = Math.min(L[1], b.duration); if (from > s.loopEnd) from = L[0] + (from - L[0]) % (s.loopEnd - L[0]); } else if (from > b.duration - .2) return; if (from < .15) from = 0; g.gain.value = from ? 0 : 1; if (from) g.gain.linearRampToValueAtTime(1, t + .25); s.connect(g); g.connect(raw); s.start(t, from); c.g = g; c.s = s; c.b = b; }).catch(e => { if (me === id){ console.info('[ny26snd] 改用合成的', m, e && e.message); synth(m, t0); } });
      },
      stop(d = .5){ off(d); }, get mode(){ return cur ? cur.m : null; },
      dim(v, d = .5){ if (!mu) return; const t = T(); try { [[mu, 1], [raw, FV]].forEach(([n, k]) => { n.gain.cancelScheduledValues(t); n.gain.setTargetAtTime(v * k, t, d / 3); }); } catch (e) {} },
      // 跳到這首的第 to 秒：等到下一個小節線才跳，聽起來像本來就這樣寫。回傳還要等幾秒
      jump(to){
        const c = cur, L = c && (MUS[c.m] || {}).bars; if (!c || !L || Q.mode) return 0; const p = T() - c.t0, b = L.find(x => x > p + .08), w = b === undefined ? .08 : b - p, t = T() + w; if (Math.abs(p + w - to) < .05) return w;
        if (c.g && c.b) try { const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = c.b; g.gain.setValueAtTime(0, t - .03); g.gain.linearRampToValueAtTime(1, t); s.connect(g); g.connect(raw); s.start(t - .03, Math.max(0, to - .03)); c.g.gain.setValueAtTime(1, t - .02); c.g.gain.setTargetAtTime(0, t - .02, .12); c.s.stop(t + .9); c.g = g; c.s = s; } catch (e) {}
        c.t0 = t - to; return w;
      },
      // 先抓好：前幾首等一下（最多等 ms），其他的慢慢抓
      ready(L, ms = 0){ if (!mu) return Promise.resolve(); const w = all => all.reduce((p, n) => p.then(() => grab(ac, n)).catch(() => {}), Promise.resolve()), p = w(L); return ms ? Promise.race([p, new Promise(r => setTimeout(r, ms))]) : p; },
    };
    N.pump = () => { if (!mu || !Q.mode) return; const t = T(); if (Q.next < t - .3) Q.next = t + .03; let g = 0; while (Q.next < t + .28 && g++ < 12){ step(Q.b, Q.next); Q.b++; Q.next += Q.q / 2; } };
    N.end = () => { off(.3); try { Z.end(); } catch (e) {} }; N.wipe = () => {};   // 這部片沒有擦玻璃，不要開那一組聲音
    const F = f => (...a) => { if (!fx || !live()) return; try { f(T() + .01, ...a); } catch (e) {} };
    Object.assign(N, {
      // 快門：兩片葉子一開一關，後面一點點捲片的聲音
      shutter: F((t, v = 1) => { noise(fx, t, .022, .62 * v, 3100, 1.1); osc(fx, 420, t, .001, .03, .2 * v, 'triangle', 210); noise(fx, t + .052, .03, .5 * v, 1900, 1); osc(fx, 260, t + .052, .001, .04, .2 * v, 'triangle', 130); noise(fx, t + .11, .09, .09 * v, 900, 1.4, {a: .03}); }),
      dial: F(t => { for (let i = 0; i < 6; i++){ noise(fx, t + i * .075, .016, .36, 2900 - i * 90, 2.4); osc(fx, 720, t + i * .075, .001, .02, .09, 'triangle'); } }),
      eject: F(t => { noise(fx, t, .22, .26, 1500, .9, {a: .05, to: 3000}); noise(fx, t + .2, .05, .3, 900, .8); }),
      slide: F((t, v = 1) => { noise(fx, t, .13, .24 * v, 2300, .8, {a: .03, to: 1300}); }),
      page: F((t, v = 1) => { noise(fx, t, .10, .30 * v, 1700 + rnd(-200, 300), .8, {a: .022, to: 3600}); noise(fx, t + .085, .03, .20 * v, 900, .9); }),
      snap: F(t => { noise(fx, t, .02, .55, 2400, 1.4); osc(fx, 980, t, .001, .05, .16, 'triangle', 500); noise(fx, t + .09, .04, .4, 1100, 1); osc(fx, 180, t + .09, .002, .08, .26, 'sine', 90); }),
      tap: F((t, v = 1) => { noise(fx, t, .03, .3 * v, 1200, 1); osc(fx, 210, t, .002, .05, .2 * v, 'sine', 110); }),
      // 踩雪、雪橇的木頭吱一聲、開門、撞進雪堆
      step: F((t, v = 1) => { noise(fx, t, .045, .20 * v, rnd(1500, 2100), 1.2); noise(fx, t + .035, .05, .13 * v, rnd(2600, 3600), 1.3); }),
      creak: F((t, v = 1) => { for (let i = 0; i < 6; i++) osc(fx, 150 + i * 16 + rnd(-6, 6), t + i * .05, .01, .05, .06 * v, 'sawtooth'); noise(fx, t, .3, .10 * v, 900, 1, {a: .1}); }),
      open: F(t => { for (let i = 0; i < 7; i++) osc(fx, 210 + i * 12 + rnd(-8, 8), t + i * .05, .01, .05, .04, 'sawtooth'); noise(fx, t + .02, .05, .22, 1300, 1); }),
      snow: F((t, v = 1) => { noise(fx, t, .5, .5 * v, 700, .6, {type: 'lowpass', a: .008}); noise(fx, t + .05, .8, .22 * v, 3200, .7, {a: .05}); osc(fx, 92, t, .005, .3, .4 * v, 'sine', 40); }),
      // 煙火：遠的只有悶悶一聲；near 越大越近，先咻一聲再散開
      boom: F((t, near = 0) => { const v = .22 + near * .3; osc(fx, 78 + near * 18, t, .02, .5 + near * .3, v, 'sine', 38); noise(fx, t, .5 + near * .4, v * .5, 260 + near * 160, .6, {type: 'lowpass', a: .02}); if (near > .3) for (let i = 0; i < 10; i++) noise(fxw, t + .12 + rnd(0, .7), .03, .07 * near, rnd(3200, 6400), 2); }),
      whistle: F((t, v = 1) => { osc(fxw, 620, t, .12, .55, .05 * v, 'sine', 1500); }),
      giggle: F((t, n = 9) => { for (let i = 0; i < n; i++){ const f = [235, 470, 165, 345, 610, 296, 205, 262][i % 8], a = t + rnd(0, .5); for (let k = 0; k < 3; k++) osc(fx, f * (1.15 - k * .07), a + k * .11, .01, .08, .10, 'triangle', f * .9); } }),
    });
    return new Proxy(N, {get: (t, k) => (k in t ? t[k] : Z[k])});   // 沒有的就用聖誕短片的（腳步、講話、咬餅乾……）
  }
  return {attach};
})();
