/* ================= 出門冒險的音效和打擊感（2026-12-19，1203-118） =================
   使用者 12/19：「走路沒有聲音打架也是」，玩起來沒感覺。先做樣張（樣張/冒險手感_1219，現在／錄音／合成三種切換），使用者選了 Kenney 的錄音，說「做進遊戲裡」。
   js/advdoor.js 載完 js/adv.js 再載這個檔；這裡把 adv.js 的幾個函式包一層（跟 js/mag.js 包 react 一樣），adv.js 本身不用改：
     advStep 走路、advWild 遇到小怪、advBattle 開打、advDmg 算扣多少血、advAnim 對戰的動作、advPaint 血條、advSay 對話、advLvPop 升級。
   聲音：audio/sfx/ 的 35 個短音效，從 Kenney 的 RPG Audio、Impact Sounds、Interface Sounds 挑出來（CC0），轉成 m4a 讓 iPhone 也能播。
     開關是小屋地圖最下面的「音效」（js/music.js 的 sfxOn；2026-12-21 以前跟背景音樂共用封面的音符按鈕）。第一次碰畫面才開始下載、解碼（瀏覽器規定要碰過畫面才能出聲）。
     AudioContext 跟 js/music.js、js/homefx.js 共用一個（music.ctx），這裡只接自己的音量。
     每次播放音高隨機差一點，連打同一招不會一模一樣。
   動畫：手機打開「減少動態效果」時不震、不衝、不噴東西，遇到小怪改成淡入淡出；聲音照樣有。樣式在 css/adv.css 最下面（.afx-*）。 */
(() => {
  const REDUCE = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const soundOn = () => !document.hidden && (typeof music === 'undefined' || !music.sfxOn || music.sfxOn());

  /* ---------- 聲音 ---------- */
  const FILES = ['step0', 'step1', 'step2', 'step3', 'step4', 'grass0', 'grass1', 'grass2', 'grass3', 'grass4', 'rustle0', 'rustle1', 'bump',
    'meet', 'meet2', 'swish0', 'swish1', 'hit0', 'hit1', 'hit2', 'big0', 'sparkle', 'weak', 'crit', 'critbell', 'tick', 'ko', 'lv', 'friend', 'friend2',
    'chew0', 'chew1', 'click', 'blip', 'appear'];
  const BUF = {};
  let ac = null, out = null;
  function audio(){
    if (!ac){
      const A = window.AudioContext || window.webkitAudioContext;
      try { ac = typeof music !== 'undefined' && music.ctx ? music.ctx() : (A ? new A() : null); } catch (e) { ac = null; }
      if (!ac) return null;
      if (typeof music !== 'undefined' && music.sfxNode) out = music.sfxNode(.7, 1);   // 0.7 是原本的大小，音量面板的音效滑桿會一起調
      else { out = ac.createGain(); out.gain.value = .7; out.connect(ac.destination); }
      const v = '?v=' + (typeof NEST_V !== 'undefined' ? NEST_V : '');
      FILES.forEach(n => fetch('audio/sfx/' + n + '.m4a' + v).then(r => r.arrayBuffer())
        .then(b => new Promise((ok, no) => ac.decodeAudioData(b, ok, no))).then(x => { BUF[n] = x; }).catch(() => {}));
    }
    if (ac.state !== 'running') try { ac.resume().catch(() => {}); } catch (e) {}
    return ac;
  }
  // 只在冒險打開時、音效開著才準備聲音（音效關掉的人什麼都不下載）
  const wake = () => { if (advOpenNow() && soundOn()) audio(); };
  ['pointerdown', 'keydown'].forEach(t => document.addEventListener(t, wake, true));
  const pick = a => a[Math.floor(Math.random() * a.length)];
  function rec(name, {vol = 1, rate = 1, at = 0, vary = .06} = {}){
    if (!ac) return;
    const b = BUF[Array.isArray(name) ? pick(name) : name]; if (!b) return;
    const s = ac.createBufferSource(), g = ac.createGain();
    s.buffer = b; s.playbackRate.value = rate * (1 + (Math.random() * 2 - 1) * vary); g.gain.value = vol;
    s.connect(g); g.connect(out); s.start(ac.currentTime + at);
  }
  const SND = {
    step: () => rec(['step0', 'step1', 'step2', 'step3', 'step4'], {vol: .45}),
    grass: () => { rec(['grass0', 'grass1', 'grass2', 'grass3', 'grass4'], {vol: .6}); rec(['rustle0', 'rustle1'], {vol: .25, rate: 1.3, at: .03}); },
    bump: () => rec('bump', {vol: .7, rate: .9}),
    meet: () => { rec('meet', {vol: .6}); rec('meet2', {vol: .4, at: .12}); },
    appear: () => rec('appear', {vol: .55}),
    swish: () => rec(['swish0', 'swish1'], {vol: .55, rate: 1.25}),
    hit: () => rec(['hit0', 'hit1', 'hit2'], {vol: .9}),
    big: () => { rec('big0', {vol: .9}); rec('sparkle', {vol: .35, at: .05, rate: 1.1}); },
    weak: () => rec('weak', {vol: .5, rate: .85}),
    crit: () => { rec('crit', {vol: 1}); rec('critbell', {vol: .3, at: .04}); },
    tick: () => rec('tick', {vol: .6}),
    ko: () => rec('ko', {vol: .6, rate: .9}),
    lv: () => { rec('lv', {vol: .6}); rec('sparkle', {vol: .3, at: .15, rate: 1.3}); },
    friend: () => { rec('friend', {vol: .6}); rec('friend2', {vol: .35, at: .2}); },
    chew: () => { rec('chew0', {vol: .5}); rec('chew1', {vol: .5, at: .14}); },
    click: () => rec('click', {vol: .4}),
    blip: () => rec('blip', {vol: .18}),
  };
  const play = k => { if (!soundOn()) return; try { audio(); SND[k](); } catch (e) {} };

  /* ---------- 畫面：小工具 ---------- */
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const anim = (el, kf, o) => el && el.animate ? el.animate(kf, o) : null;
  const rnd = (a, b) => a + Math.random() * (b - a);
  // 某一邊的娃娃在對戰畫面（.adv-field）裡的中心點
  function center(side){
    const f = advQ('.adv-field'), sp = advQ(`.adv-spr.${side} .adv-sp`); if (!f || !sp) return null;
    const a = f.getBoundingClientRect(), b = sp.getBoundingClientRect();
    return {x: b.left - a.left + b.width / 2, y: b.top - a.top + b.height / 2, w: b.width};
  }
  function bit(parent, cls, x, y, css = {}){
    const e = document.createElement('i'); e.className = 'afx-p ' + cls; e.setAttribute('aria-hidden', 'true');
    e.style.left = x + 'px'; e.style.top = y + 'px'; Object.assign(e.style, css); parent.appendChild(e); return e;
  }
  const gone = (e, ms) => setTimeout(() => e.remove(), ms);

  /* ---------- 地圖 ---------- */
  // 每走一步跳一下，落地時壓扁
  function hop(){
    if (REDUCE) return;
    anim(advQ('.adv-mep'), [{translate: '0 0', scale: '1 1'}, {translate: '0 -16%', scale: '.94 1.06', offset: .45}, {translate: '0 0', scale: '1.08 .92', offset: .8}, {translate: '0 0', scale: '1 1'}], {duration: 200, easing: 'ease-out'});
  }
  // 腳下冒灰塵；走進草叢噴葉子
  function puff(grass){
    if (REDUCE) return; const me = advQ('.adv-me'); if (!me) return;
    for (let i = 0; i < (grass ? 5 : 3); i++){
      const e = bit(me, grass ? 'afx-leaf' : 'afx-dust', me.offsetWidth / 2, me.offsetHeight * .9);
      const dx = rnd(-14, 14), dy = grass ? rnd(-22, -8) : rnd(-6, -2);
      anim(e, [{transform: 'translate(-50%,-50%) scale(1) rotate(0)', opacity: grass ? 1 : .55}, {transform: `translate(calc(-50% + ${dx}px),calc(-50% + ${dy}px)) scale(${grass ? .7 : 1.6}) rotate(${dx * 10}deg)`, opacity: 0}], {duration: grass ? 420 : 360, easing: 'ease-out'});
      gone(e, 440);
    }
  }
  // 遇到小怪：畫面從四周往主角那一格收成一個圓、黑掉；進對戰後再從中間打開
  function irisClose(){
    const root = document.getElementById('adv'), me = advQ('.adv-me'); if (!root || !me) return wait(0).then(() => null);
    const R = root.getBoundingClientRect(), r = me.getBoundingClientRect();
    const w = document.createElement('div'); w.className = 'afx-irisw'; w.setAttribute('aria-hidden', 'true');
    const ov = document.createElement('div'); ov.className = 'afx-iris'; w.appendChild(ov); root.appendChild(w);
    ov.style.left = (r.left - R.left + r.width / 2) + 'px'; ov.style.top = (r.top - R.top + r.height / 2) + 'px';
    if (REDUCE){ anim(ov, [{opacity: 0}, {opacity: 1}], {duration: 250, fill: 'forwards'}); return wait(260).then(() => w); }
    anim(me, [{scale: '1'}, {scale: '1.25'}, {scale: '1'}], {duration: 260});
    anim(ov, [{width: '300vmax', height: '300vmax'}, {width: '0px', height: '0px'}], {duration: 520, easing: 'cubic-bezier(.6,0,.4,1)', fill: 'forwards'});
    return wait(540).then(() => w);
  }
  function irisOpen(w){
    if (!w) return; const ov = w.firstChild;
    ov.style.left = '50%'; ov.style.top = '50%';
    if (REDUCE) anim(ov, [{opacity: 1}, {opacity: 0}], {duration: 250, fill: 'forwards'});
    else anim(ov, [{width: '0px', height: '0px'}, {width: '300vmax', height: '300vmax'}], {duration: 520, easing: 'cubic-bezier(.6,0,.4,1)', fill: 'forwards'});
    gone(w, REDUCE ? 270 : 540);
  }

  /* ---------- 對戰 ---------- */
  function shake(k){
    if (REDUCE) return; const d = k === 'crit' ? 9 : k === 'big' ? 6 : 3.5;
    anim(advQ('.adv-field'), [{translate: '0 0'}, {translate: `${-d}px ${d * .4}px`}, {translate: `${d}px ${-d * .4}px`}, {translate: `${-d * .5}px 0`}, {translate: '0 0'}], {duration: k === 'crit' ? 260 : 180});
  }
  // 出招的那一邊：力氣招整隻往前撞過去；心思招原地縮一下，丟出一顆屬性顏色的球
  async function attack(side, v){
    play('swish'); if (REDUCE) return;
    const el = advQ(`.adv-spr.${side}`);
    if (v && v.c === 's'){
      anim(el, [{scale: '1'}, {scale: '1.08 .92'}, {scale: '1'}], {duration: 220});
      await wait(140);
      const a = center(side), b = center(side === 'me' ? 'foe' : 'me'), f = advQ('.adv-field'); if (!a || !b) return;
      const col = (ADV_TYPES[v.t] || {}).c || '#fff';
      const ball = bit(f, 'afx-ball', a.x, a.y, {background: `radial-gradient(circle at 35% 35%,#fff,${col} 60%)`, boxShadow: `0 0 0 2px var(--a-ink), 0 0 14px ${col}`});
      const dx = b.x - a.x, dy = b.y - a.y;
      anim(ball, [{transform: 'translate(-50%,-50%) scale(.6)'}, {transform: `translate(calc(-50% + ${dx / 2}px),calc(-50% + ${dy / 2 - 40}px)) scale(1.1)`}, {transform: `translate(calc(-50% + ${dx}px),calc(-50% + ${dy}px)) scale(1)`}], {duration: 300, easing: 'ease-in', fill: 'forwards'});
      await wait(300); ball.remove();
    } else {
      const me = side === 'me';
      anim(el, [{translate: '0 0', rotate: '0deg'}, {translate: me ? '-4% 3%' : '4% -3%', offset: .25}, {translate: me ? '18% -14%' : '-18% 14%', rotate: me ? '6deg' : '-6deg', offset: .55}, {translate: '0 0', rotate: '0deg'}], {duration: 320, easing: 'ease-out'});
      await wait(170);
    }
  }
  const flash = side => anim(advQ(`.adv-spr.${side} .adv-sp`), [{filter: 'brightness(3) saturate(0)'}, {filter: 'none'}], {duration: 160});
  // 打中的那一下停格（被打的壓扁一下）
  function freeze(side, ms){ if (!REDUCE) anim(advQ(`.adv-spr.${side}`), [{scale: '1.1 .88'}, {scale: '1.1 .88'}], {duration: ms}); return wait(ms); }
  function num(side, d, kind){
    const c = center(side), f = advQ('.adv-field'); if (!c || !(d > 0)) return;
    const n = bit(f, 'afx-num ' + kind, c.x, c.y - c.w * .35); n.textContent = '-' + d;
    anim(n, [{transform: 'translate(-50%,0) scale(.5)', opacity: 0}, {transform: 'translate(-50%,-18px) scale(1.2)', opacity: 1, offset: .2}, {transform: 'translate(-50%,-28px) scale(1)', opacity: 1, offset: .7}, {transform: 'translate(-50%,-40px)', opacity: 0}], {duration: 900, easing: 'ease-out'});
    gone(n, 950);
  }
  // 依屬性噴不同的東西：棉花團、泡泡、彩色糖粒、葉子、小星星、會轉的硬幣；很有效、打得特別準多一圈光環
  const SPRINKLE = ['#ff8fb4', '#ffd36e', '#7cc8f0', '#9be0a6', '#fff'];
  function typeFx(side, t, kind){
    if (REDUCE) return; const c = center(side), f = advQ('.adv-field'); if (!c) return;
    const n = kind === 'crit' ? 12 : kind === 'big' ? 10 : kind === 'weak' ? 4 : 7;
    for (let i = 0; i < n; i++){
      const e = bit(f, 'afx-fx afx-' + (ADV_TYPES[t] ? t : 'none'), c.x + rnd(-c.w * .15, c.w * .15), c.y + rnd(-c.w * .15, c.w * .15));
      if (t === 'sweet') e.style.background = pick(SPRINKLE);
      const a = rnd(0, Math.PI * 2), r = rnd(.25, .6) * c.w, dx = Math.cos(a) * r, dy = Math.sin(a) * r;
      const up = t === 'water' || t === 'soft' ? -rnd(20, 50) : 0, rot = t === 'sweet' || t === 'wild' ? rnd(-360, 360) : 0;
      anim(e, [{transform: 'translate(-50%,-50%) scale(.3) rotate(0)', opacity: 1},
        {transform: `translate(calc(-50% + ${dx * .7}px),calc(-50% + ${dy * .7 + up * .5}px)) scale(1) rotate(${rot / 2}deg)`, opacity: 1, offset: .4},
        {transform: `translate(calc(-50% + ${dx}px),calc(-50% + ${dy + up}px)) scale(${t === 'soft' ? 1.4 : .6}) rotate(${rot}deg)`, opacity: 0}], {duration: rnd(500, 750), easing: 'ease-out'});
      gone(e, 780);
    }
    if (kind === 'crit' || kind === 'big'){
      const ring = bit(f, 'afx-ring', c.x, c.y); ring.style.borderColor = (ADV_TYPES[t] || {}).c || '#fff';
      anim(ring, [{transform: 'translate(-50%,-50%) scale(.2)', opacity: 1}, {transform: 'translate(-50%,-50%) scale(1.6)', opacity: 0}], {duration: 420, easing: 'ease-out'});
      gone(ring, 440);
    }
  }
  // 往上飄的小東西：累倒的星星、交朋友的愛心、升級的亮點（用 css 畫，不用字，字型裡沒有這些符號）
  function floaty(side, cls, n){
    if (REDUCE) return; const c = center(side), f = advQ('.adv-field'); if (!c) return;
    for (let i = 0; i < n; i++){
      const e = bit(f, 'afx-fl ' + cls, c.x + rnd(-c.w * .35, c.w * .35), c.y + rnd(-c.w * .1, c.w * .3));
      anim(e, [{transform: 'translate(-50%,0) scale(.4)', opacity: 0}, {transform: 'translate(-50%,-10px) scale(1)', opacity: 1, offset: .25}, {transform: `translate(calc(-50% + ${rnd(-12, 12)}px),${-rnd(50, 80)}px) scale(.9)`, opacity: 0}], {duration: rnd(900, 1300), delay: i * 80, easing: 'ease-out', fill: 'backwards'});
      gone(e, 1500 + i * 80);
    }
  }
  // 上場落地噴灰塵
  function landDust(side){
    if (REDUCE) return; const c = center(side), f = advQ('.adv-field'); if (!c) return;
    for (let i = 0; i < 6; i++){
      const e = bit(f, 'afx-dust big', c.x + rnd(-c.w * .3, c.w * .3), c.y + c.w * .42);
      anim(e, [{transform: 'translate(-50%,-50%) scale(.6)', opacity: .7}, {transform: `translate(calc(-50% + ${(i < 3 ? -1 : 1) * rnd(10, 30)}px),calc(-50% - ${rnd(4, 12)}px)) scale(1.8)`, opacity: 0}], {duration: 500, easing: 'ease-out'});
      gone(e, 520);
    }
  }

  /* ---------- 包住 adv.js 的函式 ---------- */
  let lastDmg = null, lastStep = 0, iris = null;

  const oStep = advStep;
  advStep = function(dx, dy){
    const a = advData(), p0 = a.pos.slice(), t0 = Date.now();
    const r = oStep.apply(this, arguments);
    const p1 = advData().pos;
    if (r && (p1[0] !== p0[0] || p1[1] !== p0[1])){ const g = advTile(p1[0], p1[1]) === 'g'; play(g ? 'grass' : 'step'); hop(); puff(g); lastStep = t0; }
    else if (!r && t0 - lastStep >= 150){
      // 撞到樹、石頭才咚一聲；池塘、山怪、告示牌那些格子是去做事，不出聲
      const nx = p0[0] + dx, ny = p0[1] + dy, c = advTile(nx, ny);
      if (!(typeof advSpecial === 'function' ? advSpecial(nx, ny) : 'HSBw'.includes(c)) && !advWalk(nx, ny)) play('bump');
    }
    return r;
  };
  const oWild = advWild;
  advWild = function(){
    const args = arguments, self = this;
    play('meet'); advBusy = true;
    irisClose().then(w => { iris = w; advBusy = false; oWild.apply(self, args); if (iris && !advBt){ irisOpen(iris); iris = null; } });
  };
  const oBattle = advBattle;
  advBattle = function(){
    const r = oBattle.apply(this, arguments);
    if (iris){ const w = iris; iris = null; setTimeout(() => irisOpen(w), 60); }
    setTimeout(() => { play('appear'); landDust('foe'); }, 120);
    return r;
  };
  const oDmg = advDmg;
  advDmg = function(u, t, v, crit, e){ const d = oDmg.apply(this, arguments); lastDmg = {d, crit, e, v, at: Date.now()}; return d; };
  const oAnim = advAnim;
  advAnim = async function(k, cls, ms){
    if (cls === 'hit'){
      // 剛算完扣血（80 毫秒內）的就是一招打中；不是的（中毒、反彈那些）只出小聲
      const L = lastDmg && Date.now() - lastDmg.at < 80 ? lastDmg : null; lastDmg = null;
      if (L){
        const kind = L.crit ? 'crit' : L.e > 1 ? 'big' : L.e < 1 ? 'weak' : 'hit';
        await attack(k === 'me' ? 'foe' : 'me', L.v);
        play(kind); flash(k); shake(kind); typeFx(k, L.v && L.v.t, kind); num(k, L.d, kind);
        await freeze(k, L.crit ? 160 : 90);
      } else play('tick');
      return oAnim.call(this, k, cls, ms);
    }
    if (cls === 'ko'){ play('ko'); floaty(k, 'afx-star', 4); }
    else if (cls === 'happy'){ play('friend'); floaty(k, 'afx-heart', 6); }
    else if (cls === 'chew') play('chew');
    else if (cls === 'in'){ play('appear'); setTimeout(() => landDust(k), 250); }
    else if (cls === 'away') play('swish');
    return oAnim.apply(this, arguments);
  };
  // 血條：主條很快降下去，後面留一段淡紅慢慢跟上；血條框抖一下
  const oPaint = advPaint;
  advPaint = function(pics){
    const old = pics ? null : ['foe', 'me'].map(k => { const i = advQ(`.adv-box.${k} .adv-hp i`); return i ? parseFloat(i.style.width) : null; });
    const r = oPaint.apply(this, arguments);
    if (old) ['foe', 'me'].forEach((k, n) => {
      const bar = advQ(`.adv-box.${k} .adv-hp`), i = bar && bar.querySelector('i'); if (!i || old[n] == null) return;
      const now = parseFloat(i.style.width); if (!(now < old[n] - .5)) return;
      let g = bar.querySelector('.afx-ghost'); if (!g){ g = document.createElement('b'); g.className = 'afx-ghost'; bar.prepend(g); }
      g.style.transition = 'none'; g.style.width = old[n] + '%'; g.offsetWidth; g.style.transition = ''; g.style.width = now + '%';
      if (!REDUCE) anim(bar.closest('.adv-box'), [{translate: '0 0'}, {translate: '-3px 0'}, {translate: '3px 0'}, {translate: '0 0'}], {duration: 160});
    });
    return r;
  };
  const oSay = advSay;
  advSay = function(){ play('blip'); return oSay.apply(this, arguments); };
  const oLv = advLvPop;
  advLvPop = function(me){
    if (me){
      play('lv'); floaty('me', 'afx-spark', 8);
      if (!REDUCE) anim(advQ('.adv-spr.me .adv-sp'), [{filter: 'none'}, {filter: 'drop-shadow(0 0 10px #ffd36e) brightness(1.3)'}, {filter: 'none'}], {duration: 900});
    }
    return oLv.apply(this, arguments);
  };
  // 冒險裡按按鈕的小聲音（走路的方向鍵不算，走路有自己的腳步聲）
  document.addEventListener('click', e => {
    if (!advOpenNow()) return;
    const b = e.target.closest('#adv button'); if (b && !b.closest('.adv-pad')) play('click');
  }, true);
})();
