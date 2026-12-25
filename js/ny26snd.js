/* ================= 跨年短片〈今年最後一張照片〉的聲音（1203-164，2026-12-26） =================
   配樂和音效全部現場合成，沒有聲音檔。樂器、出口、開關都用 js/x25snd.js 那一組（Z.ins），曲子是為這部片寫的。
   - 一個主題、五種樣子：play 木琴＋撥弦（拍照前）、rush 同一段快一點，多了木魚和沙鈴（連拍）、soft 鋼琴（看照片）、slow 只剩幾個音（問明年的時候）、warm 鋼琴＋音樂盒＋墊底（一起帶過去）、box 只有音樂盒（片尾）。
     照節拍一點一點往前排，畫面停了音樂就停。dim(v)：先小聲一下（星星飛起來的時候）。
   - 音效：快門、旋鈕、吐照片、紙滑過桌面、翻頁、夾子、遠的和近的煙火。 */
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
  const BEAT = {play: .46, rush: .33, soft: .62, slow: .86, warm: .66, box: .74};

  function attach(Z){   // Z：X25Snd.create 做出來的那一個。沒有聲音的時候 Z 是空的，直接回傳空的一組
    const N = {score: {play(){}, stop(){}, dim(){}, get mode(){ return null; }}, pump(){}, end(){}}, none = new Proxy(N, {get: (t, k) => (k in t ? t[k] : () => {})}); if (!Z || !Z.ins || !Z.ins.ac) return none;
    const I = Z.ins, {ac, T, live, fx, fxw, osc, noise, box, pluck, bass, pad, hz, rnd} = I; const mu = I.mu ? ac.createGain() : null; if (mu) mu.connect(I.mu);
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
    N.score = {
      play(m, o = {}){ Q.mode = m; Q.b = (o.bar || 0) * 8; Q.next = T() + (o.at || .1); Q.q = o.q || BEAT[m]; this.dim(1, .2); }, stop(){ Q.mode = null; }, get mode(){ return Q.mode; },
      dim(v, d = .5){ if (!mu) return; const t = T(); try { mu.gain.cancelScheduledValues(t); mu.gain.setTargetAtTime(v, t, d / 3); } catch (e) {} },
    };
    N.pump = () => { if (!mu || !Q.mode) return; const t = T(); if (Q.next < t - .3) Q.next = t + .03; let g = 0; while (Q.next < t + .28 && g++ < 12){ step(Q.b, Q.next); Q.b++; Q.next += Q.q / 2; } };
    N.end = () => { Q.mode = null; try { Z.end(); } catch (e) {} }; N.wipe = () => {};   // 這部片沒有擦玻璃，不要開那一組聲音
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
      // 煙火：遠的只有悶悶一聲；near 越大越近，先咻一聲再散開
      boom: F((t, near = 0) => { const v = .22 + near * .3; osc(fx, 78 + near * 18, t, .02, .5 + near * .3, v, 'sine', 38); noise(fx, t, .5 + near * .4, v * .5, 260 + near * 160, .6, {type: 'lowpass', a: .02}); if (near > .3) for (let i = 0; i < 10; i++) noise(fxw, t + .12 + rnd(0, .7), .03, .07 * near, rnd(3200, 6400), 2); }),
      whistle: F((t, v = 1) => { osc(fxw, 620, t, .12, .55, .05 * v, 'sine', 1500); }),
      giggle: F((t, n = 9) => { for (let i = 0; i < n; i++){ const f = [235, 470, 165, 345, 610, 296, 205, 262][i % 8], a = t + rnd(0, .5); for (let k = 0; k < 3; k++) osc(fx, f * (1.15 - k * .07), a + k * .11, .01, .08, .10, 'triangle', f * .9); } }),
    });
    return new Proxy(N, {get: (t, k) => (k in t ? t[k] : Z[k])});   // 沒有的就用聖誕短片的（腳步、講話、咬餅乾……）
  }
  return {attach};
})();
