/* 微風和小聲音（2026-12-25，P1 第五項）：微風、動作的聲音。
   一、微風：每隔 25～45 秒吹一次，窗簾和這一間的盆栽、掛飾輕輕擺 4 秒多，平常不動（一直動很吃電）。
       只動畫面上的圖，不碰存檔裡的位置。減少動態效果、關掉「家具的小動畫」、拍照、開著視窗、拖東西的時候不吹。
   二、動作的聲音 atSfx：娃娃做生活小動作（js/lifeact.js、lifechain.js、pallife.js）時很輕的一聲，例如翻書、杯子、水聲。
       不用音檔，現場合成；開關和音量跟「音效」同一個（js/music.js 的 sfxNode）。兩聲至少隔 1.2 秒，這一間有娃娃在睡就再小聲一點。
   早上和下午的光在 js/sky.js 的 skyPart、css/life.css；廚房和浴室的環境音在 js/ambient.js。 */
/* ---------- 微風 ---------- */
const WIND = {plant: 1, flowerpot: 1, potrack: .5, coffeetree: .9, pine: .5, s2_flowerstand: .5, egm_chocotree: .5, egm_basketplanter: .5, petal: 1.2, dropchime: 1.6, bunting: .6, curtain: 1.2};   // 擺多大
const WIND_GAP = [25000, 45000], WIND_MS = 4600;
const windOk = () => !document.hidden && !REDUCE && fmvOn && !window.PIC_LOCK && !drag && page === 'room' && document.getElementById('cover').hidden && document.getElementById('sheet').hidden;
const windKf = a => [0, 1, -.35, .5, 0].map(k => ({transform: `skewX(${(a * k).toFixed(2)}deg)`}));
function windBlow(){
  if (!windOk()) return 0;
  let n = 0;
  const w = typeof skyWeather === 'function' ? skyWeather() : 'sun', up = (w === 'sun' ? 1 : 1.3) * (roomId === 'balcony' ? 1.4 : 1);
  // 疊加（add）的動畫顯示卡不接手，會多吃電：本來沒有變形的就直接換
  const go = (e, a, delay) => { if (!e || !e.animate) return; e.animate(windKf(a), {duration: WIND_MS, delay, easing: 'ease-in-out', composite: getComputedStyle(e).transform === 'none' ? 'replace' : 'add'}); n++; };
  const c = document.querySelector('#win .w-cur'); if (c && c.getClientRects().length) go(c, 5 * up, 0);
  const l = items.filter(i => i.kind === 'furn' && WIND[i.id]).sort(() => Math.random() - .5).slice(0, 4);   // 一次最多 4 件，每次不一定同樣幾件
  l.forEach((it, i) => {
    const e = room.querySelector(`.it[data-u="${it.uid}"]>svg`); if (!e) return;
    const wall = !!FURN[it.id].wall; e.style.transformOrigin = wall ? '50% 0' : '50% 100%';   // 掛著的從上面擺，站著的腳不動
    go(e, (wall ? 2.4 : -2.4) * WIND[it.id] * up, 260 + i * 140);
  });
  return n;
}
(function windNext(){ setTimeout(() => { try { windBlow(); } catch (e) { console.info('[atmos]', e); } windNext(); }, WIND_GAP[0] + Math.random() * (WIND_GAP[1] - WIND_GAP[0])); })();
/* ---------- 動作的聲音 ---------- */
const atSfx = (() => {
  let ac = null, out = null, noise = null, touched = false, last = 0;
  ['pointerdown', 'keydown'].forEach(t => document.addEventListener(t, () => { touched = true; }, {capture: true, once: true}));   // 手機要先碰過畫面才出得了聲
  const tone = (f0, f1, dur, lv, at, type) => {
    const t = ac.currentTime + .02 + at, o = ac.createOscillator(), g = ac.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(lv, t + Math.min(.012, dur / 4)); g.gain.exponentialRampToValueAtTime(.0004, t + dur);
    o.connect(g); g.connect(out); o.start(t); o.stop(t + dur + .02);
  };
  const hiss = (f, q, dur, lv, at, soft) => {   // soft：慢慢出來、慢慢收掉
    if (!noise){ const n = ac.sampleRate * 2, b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; noise = b; }
    const t = ac.currentTime + .02 + at, s = ac.createBufferSource(), p = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = noise; p.type = 'bandpass'; p.frequency.value = f; p.Q.value = q;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(lv, t + (soft ? dur * .35 : .008)); g.gain.exponentialRampToValueAtTime(.0004, t + dur);
    s.connect(p); p.connect(g); g.connect(out); s.start(t, Math.random() * (2 - Math.min(1.9, dur + .05)), dur + .02);
  };
  const r = (a, b) => a + Math.random() * (b - a), rep = (n, f) => { for (let i = 0; i < n; i++) f(i); };
  const K = {
    boil: () => { hiss(500, .6, 1.8, .07, 0, 1); rep(9, i => { const f = r(260, 420); tone(f, f * 1.7, .07, .07, i * .19 + r(0, .08)); }); },
    water: () => { hiss(1500, .7, 1.5, .12, 0, 1); rep(5, i => { const f = r(600, 900); tone(f, f * 1.6, .06, .05, .2 + i * .22 + r(0, .06)); }); },
    page: () => { hiss(2600, .8, .2, .22, 0, 1); hiss(1800, .8, .16, .16, .17, 1); },
    cup: () => { tone(2250, 2230, .16, .06, 0); tone(3420, 3400, .1, .03, 0); tone(2620, 2600, .14, .045, .19); },
    coin: () => { tone(2850, 2840, .12, .05, 0); tone(3560, 3550, .16, .045, .1); },
    cloth: () => rep(3, i => hiss(950, .8, .24, .16, i * .3, 1)),
    crayon: () => rep(5, i => hiss(3000 + i % 2 * 500, 1.2, .11, .15, i * .16, 1)),
    thud: () => rep(3, i => { tone(150, 70, .14, .15, i * .46); hiss(500, .7, .07, .09, i * .46); }),
    box: () => { tone(270, 180, .1, .16, 0); hiss(900, 1, .05, .14, 0); tone(230, 160, .1, .11, .16); },
    quack: () => rep(2, i => { tone(720, 1080, .09, .06, i * .3, 'triangle'); tone(1060, 640, .11, .05, i * .3 + .08, 'triangle'); }),
    click: () => { hiss(2400, 1.4, .03, .3, 0); tone(1200, 800, .03, .05, 0); },
    paper: () => rep(4, i => hiss(r(2000, 3200), .9, .1, .16, i * .13 + r(0, .04), 1)),
    munch: () => rep(3, i => hiss(1300, 1, .08, .2, i * .28)),
    bell: () => [1568, 1976, 2349].forEach((f, i) => tone(f, f, .4, .035, i * .13)),
  };
  const nap = () => { try { return items.some(i => i.kind === 'doll' && asleep(i.id)); } catch (e) { return false; } };
  const play = k => {
    if (!K[k] || !touched || document.hidden || typeof music === 'undefined' || !music.sfxNode || !music.sfxOn()) return false;
    if (page !== 'room' || !document.getElementById('cover').hidden) return false;
    const sw = document.getElementById('stw'); if (sw && !sw.hidden) return false;   // 在街上：房間裡的聲音不出來
    const now = performance.now(); if (now - last < 1200) return false;
    try {
      ac = music.ctx(); if (!ac || ac.state !== 'running') return false;
      if (!out){ const v = music.sfxNode(.5, 1); out = ac.createGain(); out.connect(v); }
      out.gain.value = nap() ? .55 : 1; last = now; K[k]();
    } catch (e) { return false; }
    return true;
  };
  play.kinds = () => Object.keys(K); play.node = () => out;   // 測試用
  return play;
})();
// 這一步該是什麼聲音：先看是哪一件事，再看家具的效果、手上拿的
const AT_ID = {bop: 'thud', duck: 'quack', doodle: 'crayon', toybox: 'box', treasure: 'box', fridge: 'box', costume: 'cloth', run: '', nap: ''};
const AT_FX = {steam: 'boil', bubble: 'water', lamp: 'click', tv: 'click', twinkle: 'bell', toys: 'box'};
const AT_PROP = {book: 'page', coin: 'coin', cloth: 'cloth', towel: 'cloth', duster: 'cloth', tea: 'cup', cocoa: 'cup', plate: 'cup', crayon: 'crayon', sketch: 'crayon', paper: 'crayon', gift: 'paper', can: 'water', cookie: 'munch', ladle: 'boil'};
const atKind = a => a.id in AT_ID ? AT_ID[a.id] : AT_FX[a.fx] || AT_PROP[a.prop] || (a.fu === 'hop' ? 'box' : '');
{
  const prev = lifeArrive;
  lifeArrive = function(it, st, a){ const r = prev.apply(this, arguments); try { if (st.life === a.id) atSfx(atKind(a)); } catch (e) {} return r; };
}
