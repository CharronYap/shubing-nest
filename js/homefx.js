/* ================= 家裡的音效和手感（2026-12-21） =================
   使用者 12/21 看了規格（家裡音效和手感_規格_1221.md）、聽了樣張（樣張/家裡手感_1221，每一種聲音兩三個候選），一項一項選好之後說做進遊戲。
   排在 NEST_JS 最後面，把原本的函式包一層（跟 js/advfx.js、js/mag.js 一樣），原檔不用改：
     房間：react 點娃娃、visitTap 在朋友家點娃娃、onMove 拿起來、onUp 放下和坐上家具、removeItem 收回收納架、trayDone 擺進房間、trayTo 收納架開關、
           renderHud 幣和娃娃機保底的小點、#sheet 的 hidden 視窗開關、goRoom 換房間、#lsw 開關燈、doEvent 今天的小事、.drop 撿小東西。
     娃娃機：step（看 claw.state 怎麼換）、drawToy 落地壓扁、showPrize 出貨、clawReroll 換一批。
   聲音：audio/sfx/h_*.m4a 31 個，從 Kenney 的 RPG Audio、Impact Sounds、Interface Sounds 挑出來（CC0），轉成 m4a；沒有 h_ 的是冒險已經在用的檔。
     用哪一個檔、音量、音高都照使用者在樣張聽到的，不要自己調。LV 是樣張裡照每個檔量到的響度算出來的係數（短的敲擊聲要放大才跟長音差不多大聲）。
   規則（規格 3-2）：總音量 0.5（冒險是 0.7，家裡的聲音出現得多，要輕一點）、同一種聲音 60 毫秒內不重播、每次音高隨機差 6%、
     分頁在背景不出聲、這一間有娃娃在睡時音量乘 0.6、減少動態效果時不跳不噴（聲音照樣有）。
   開關：小屋地圖最下面的「音效」（js/music.js 的 sfxOn，跟音樂分開，預設開，只記在這台裝置）。關掉只關聲音，畫面上的小動作留著；關著的人不下載音效檔。
   下載：第一次碰畫面才開始抓房間用的檔，進娃娃機才抓娃娃機的。AudioContext 跟 js/music.js、js/advfx.js 共用一個（music.ctx）。 */
(() => {
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const rnd = (a, b) => a + Math.random() * (b - a);
  const el = id => document.getElementById(id);
  const hasMusic = () => typeof music !== 'undefined';
  const soundOn = () => !document.hidden && (!hasMusic() || !music.sfxOn || music.sfxOn()) && !(hasMusic() && music.hushed && music.hushed());   // 短片在放：房間裡的音效先不響（1203-164）

  /* ---------- 每一種聲音 ----------
     vol 是這一種聲音的音量；v 是各種情況要放的聲音（一個情況可以疊好幾個）。
     f 是一個檔或一組檔（一組的話每次隨機挑一個）；vol、rate、at（晚幾秒）可以不寫。claw：進娃娃機才用得到。 */
  const one = (f, o) => [Object.assign({f}, o)];
  const two = (f, gap = .17) => [{f}, {f, at: gap, vol: .85}];
  const SPARK = {f: 'sparkle', vol: .32, at: .12, rate: 1.15};
  const SOFT = ['h_impactSoft_medium_000', 'h_impactSoft_medium_002', 'h_impactSoft_medium_003'];
  const SND = {
    pat:    {vol: .55, v: {a: one(SOFT)}},                                                                              // 1 點娃娃
    pick:   {vol: .32, v: {a: one(['h_cloth1', 'h_cloth2', 'h_cloth3'])}},                                               // 2 拿起娃娃或家具
    putF:   {vol: .5,  v: {a: one(['h_impactWood_light_000', 'h_impactWood_light_001', 'h_impactWood_light_002'])}},     // 3 放下家具
    putD:   {vol: .36, v: {a: one(SOFT)}},                                                                              // 4 放下娃娃
    sit:    {vol: .45, v: {a: one('h_dropLeather')}},                                                                    // 5 娃娃坐上家具
    toTray: {vol: .28, v: {a: one('h_minimize_003')}},                                                                   // 6 收回收納架
    place:  {vol: .45, v: {a: one('h_drop_002')}},                                                                       // 7 從收納架擺進房間
    tray:   {vol: .26, v: {open: one('h_switch_002', {rate: 1.08}), close: one('h_switch_002', {rate: .92}), tab: one('h_switch_002', {rate: 1.2, vol: .8})}},   // 8 收納架
    coinUp: {vol: .42, v: {a: one('h_handleCoins'), big: [{f: 'h_handleCoins'}, SPARK]}},                               // 9 幣變多（一次 5 枚以上多一聲亮亮的）
    coinDn: {vol: .28, v: {a: one('h_handleCoins2', {rate: .9})}},                                                       // 10 幣變少
    sheet:  {vol: .22, v: {open: one('h_open_001'), close: one('h_close_001')}},                                         // 11 視窗打開、關掉
    walk:   {vol: .4,  v: {in: two(['h_footstep_wood_000', 'h_footstep_wood_001', 'h_footstep_wood_002', 'h_footstep_wood_003']), yard: two(['grass0', 'grass1', 'grass2', 'grass3', 'grass4'])}},   // 12 換房間
    light:  {vol: .4,  v: {on: one('h_switch_001'), off: one('h_switch_004')}},                                          // 13 開燈、關燈
    done:   {vol: .36, v: {a: one('h_confirmation_001')}},                                                               // 14 做完一件今天的小事
    pluck:  {vol: .45, v: {a: one('h_pluck_001')}},                                                                      // 15 撿起地上的小東西
    cmove:   {claw: 1, vol: .22, v: {a: one('h_tick_001')}},                                 // 機1 爪子左右移動
    cgo:     {claw: 1, vol: .5,  v: {a: one(['swish0', 'swish1'], {rate: 1.25})}},           // 機2 按下「放下」
    cclose:  {claw: 1, vol: .4,  v: {a: one('h_metalClick')}},                               // 機3 爪子合起來
    clift:   {claw: 1, vol: .34, v: {a: one(['h_cloth2', 'h_cloth3'])}},                     // 機4 夾起來往上
    cmiss:   {claw: 1, vol: .4,  v: {a: one('weak', {rate: .85, vol: 1.2})}},                // 機5 沒夾到
    cslip:   {claw: 1, vol: .5,  v: {a: one('bump', {rate: .9, vol: 1.3})}},                 // 機6 半路掉下去
    cchute:  {claw: 1, vol: .45, v: {a: one('h_drop_001')}},                                 // 機7 掉進出口
    cprize:  {claw: 1, vol: .36, v: {a: one('h_confirmation_001')}},                         // 機8 跳出拿到的卡
    ccap:    {claw: 1, vol: .45, v: {a: [{f: 'h_glass_001'}, SPARK]}},                       // 機9 開扭蛋
    cpity:   {claw: 1, vol: .28, v: {a: one('h_tick_002', {rate: 1.3})}},                    // 機10 保底的小點多亮一顆
    creroll: {claw: 1, vol: .42, v: {a: one('h_bookFlip1')}},                                // 機11 換一批
  };
  const LV = {h_impactSoft_medium_000: .966, h_impactSoft_medium_002: .881, h_impactSoft_medium_003: .881, h_cloth1: 1.862, h_cloth2: 1.38, h_cloth3: 1.496,
    h_impactWood_light_000: 1.585, h_impactWood_light_001: 1.972, h_impactWood_light_002: 1.531, h_dropLeather: .902, h_minimize_003: 1.718, h_drop_002: 1.413,
    h_switch_002: 1.862, h_handleCoins: 2.483, h_handleCoins2: 2.371, h_open_001: .785, h_close_001: 1.109,
    h_footstep_wood_000: 1.396, h_footstep_wood_001: 1.274, h_footstep_wood_002: 1.202, h_footstep_wood_003: 1.496, h_switch_001: 2.113, h_switch_004: 1.972,
    h_confirmation_001: .589, h_pluck_001: 2.483, h_tick_001: 2.5, h_metalClick: 2.5, h_drop_001: 2.018, h_glass_001: 1.274, h_tick_002: 1.884, h_bookFlip1: 2.5};
  const filesOf = claw => { const s = new Set(); Object.values(SND).forEach(sl => { if (!!sl.claw === claw) Object.values(sl.v).forEach(ps => ps.forEach(p => [].concat(p.f).forEach(f => s.add(f)))); }); return [...s]; };
  const ROOM_FILES = filesOf(false), CLAW_FILES = filesOf(true).filter(f => !ROOM_FILES.includes(f));

  /* ---------- 聲音 ---------- */
  const BUF = {}, asked = new Set();
  let ac = null, out = null;
  function load(list){
    if (!ac) return;
    const v = '?v=' + (typeof NEST_V !== 'undefined' ? NEST_V : '');
    list.forEach(n => {
      if (asked.has(n)) return; asked.add(n);
      fetch('audio/sfx/' + n + '.m4a' + v).then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); })
        .then(b => new Promise((ok, no) => ac.decodeAudioData(b, ok, no))).then(x => { BUF[n] = x; }).catch(() => {});
    });
  }
  function audio(){
    if (!ac){
      const A = window.AudioContext || window.webkitAudioContext;
      try { ac = hasMusic() && music.ctx ? music.ctx() : (A ? new A() : null); } catch (e) { ac = null; }
      if (!ac) return null;
      if (hasMusic() && music.sfxNode) out = music.sfxNode(.5, 1);   // 0.5 是原本的大小，音量面板的音效滑桿會一起調
      else { out = ac.createGain(); out.gain.value = .5; out.connect(ac.destination); }
      load(ROOM_FILES);
    }
    if (typeof page !== 'undefined' && page === 'claw') load(CLAW_FILES);
    if (ac.state !== 'running') try { ac.resume().catch(() => {}); } catch (e) {}
    return ac;
  }
  // 瀏覽器規定要碰過畫面才能出聲：第一次碰就準備好（音效關著的人什麼都不下載）。還沒碰過以前什麼都不做：
  // 一打開就自己變動的東西（跟蛋蛋島的錢包對帳後幣變了）不會在碰之前去開 AudioContext
  let touched = false;
  ['pointerdown', 'keydown'].forEach(t => document.addEventListener(t, () => { touched = true; if (soundOn()) audio(); }, true));
  function rec(f, {vol = 1, rate = 1, at = 0, vary = .06} = {}){
    if (!ac) return;
    const n = Array.isArray(f) ? f[Math.floor(Math.random() * f.length)] : f, b = BUF[n]; if (!b) return;
    const s = ac.createBufferSource(), g = ac.createGain();
    s.buffer = b; s.playbackRate.value = rate * (1 + (Math.random() * 2 - 1) * vary); g.gain.value = vol * (LV[n] || 1);
    s.connect(g); g.connect(out); s.start(ac.currentTime + at);
  }
  // 這一間有娃娃在睡（js/away.js 的 asleep）
  const napNow = () => { try { return page === 'room' && !VISIT && items.some(i => i.kind === 'doll' && asleep(i.id)); } catch (e) { return false; } };
  const lastAt = {}; let lastAny = 0;
  function play(k, o = {}){
    const sl = SND[k]; if (!sl || !touched || !soundOn()) return false;
    const now = performance.now();
    if (now - (lastAt[k] || 0) < 60) return false;   // 同一種 60 毫秒內不重播
    lastAt[k] = now; lastAny = now;
    try {
      if (!audio()) return false;
      const parts = sl.v[o.v] || sl.v[Object.keys(sl.v)[0]], q = napNow() ? .6 : 1;
      parts.forEach(p => rec(p.f, {vol: (p.vol ?? 1) * sl.vol * (o.vol ?? 1) * q, rate: (p.rate || 1) * (o.rate || 1), at: (p.at || 0) + (o.at || 0)}));
    } catch (e) { return false; }
    return true;
  }

  /* ---------- 畫面：小工具 ---------- */
  const anim = (e, kf, o) => { try { return e && e.animate ? e.animate(kf, o) : null; } catch (x) { return null; } };
  // 疊在原本的位置上壓扁再彈回來（composite:add，不蓋掉遊戲自己的 transform）
  function squash(e, sx = 1.04, sy = .96, ms = 160){
    if (RM || !e) return;
    anim(e, [{transform: 'scale(1,1)'}, {transform: `scale(${sx},${sy})`, offset: .4}, {transform: 'scale(1,1)'}], {duration: ms, easing: 'ease-out', composite: 'add'});
  }
  const itEl = u => room.querySelector(`.it[data-u="${u}"]`);
  // 放下家具：腳邊兩三片小紙屑（牆上的家具不飛）
  const BITC = ['#f6efe2', '#ecdcc0', '#f3c9b0', '#cfe3d2'];
  function bits(it){
    if (RM || (FURN[it.id] && FURN[it.id].wall)) return;
    let w = 12; try { w = sizeOf(it)[0]; } catch (e) {}
    const n = Math.random() < .5 ? 2 : 3;
    for (let i = 0; i < n; i++){
      const e = document.createElement('i'); e.className = 'hfx-bit'; e.setAttribute('aria-hidden', 'true');
      const side = i % 2 ? 1 : -1;
      e.style.left = (it.x + side * w * rnd(.2, .42)) + '%'; e.style.top = roomY(it.y) + '%'; e.style.background = BITC[Math.floor(Math.random() * BITC.length)];
      let z = 600; try { z = zOf(it) + 1; } catch (x) {} e.style.zIndex = z;
      room.appendChild(e);
      const dx = side * rnd(8, 20), dy = rnd(8, 18), r = side * rnd(120, 300);
      anim(e, [{transform: 'translate(-50%,-50%) rotate(0)', opacity: 1}, {transform: `translate(calc(-50% + ${dx * .7}px),calc(-50% - ${dy}px)) rotate(${r * .6}deg)`, opacity: 1, offset: .45}, {transform: `translate(calc(-50% + ${dx}px),-50%) rotate(${r}deg)`, opacity: 0}], {duration: 420, easing: 'ease-out'});
      setTimeout(() => e.remove(), 440);
    }
  }
  // 幣變多：數字放大跳一下、幣的圖示轉半圈；變少：數字縮一下
  function coinPop(up){
    if (RM) return;
    anim(el('coins'), up ? [{scale: '1'}, {scale: '1.4', offset: .35}, {scale: '1'}] : [{scale: '1'}, {scale: '.8', offset: .4}, {scale: '1'}], {duration: up ? 320 : 220, easing: 'ease-out'});
    if (up) anim(document.querySelector('#coinPill svg'), [{transform: 'rotateY(0deg)'}, {transform: 'rotateY(180deg)'}], {duration: 360, easing: 'ease-in-out'});
  }

  /* ---------- 包住遊戲原本的函式 ----------
     一段一件事，各自包在 part 裡：哪一段掛不上去（函式改名了之類）只少那一種聲音和動作，其他照常，遊戲本身不受影響。 */
  const part = (name, f) => { try { f(); } catch (e) { console.info('[homefx]', name, e); } };
  const PITCH = {sloth: .85, egg: .85, dino: 1.2, moodeng: 1.2};   // 薯餅、蛋黃哥低一點，龍龍、彈跳豬高一點
  let hold = 0;   // 幣的聲音要晚幾秒（前面有完成音、出貨音時）

  // 1 點娃娃：每隻音高不同
  part('react', () => {
    const o = react;
    react = function(it){ const r = o.apply(this, arguments); play('pat', {rate: PITCH[it && it.id] || 1}); return r; };
  });
  // 在朋友家點娃娃留愛心：跟第 1 項同一個聲音（點家具是找躲起來的娃娃，js/hide.js，不出這一聲）
  part('visitTap', () => {
    const o = visitTap;
    visitTap = function(it){ const r = o.apply(this, arguments); if (it && it.kind === 'doll') play('pat', {rate: PITCH[it.id] || 1}); return r; };
  });
  // 2 拿起來：真的拖動了才出聲（drag.moved 從 false 變 true 的那一下），拖動中不出聲
  part('onMove', () => {
    const o = onMove;
    onMove = function(e){ const was = !!(drag && drag.moved); const r = o.apply(this, arguments); if (drag && drag.moved && !was) play('pick'); return r; };
  });
  // 3、4、5 放下：家具、娃娃、坐上家具。拖回收納架的交給 removeItem
  part('onUp', () => {
    const o = onUp;
    onUp = function(e){
      const d = drag, moved = !!(d && d.moved), it = d && d.it, seat = d && d.seatHot;
      let toTray = false; try { toTray = moved && overTray(e); } catch (x) {}
      const r = o.apply(this, arguments);
      if (!moved || !it || toTray) return r;
      try {
        const e2 = itEl(it.uid);
        if (it.kind === 'doll' && seat && it.sit != null){ play('sit'); squash(e2, 1.03, .95, 200); squash(itEl(it.sit), 1.03, .96, 220); }
        else if (it.kind === 'doll'){ play('putD'); squash(e2); }
        else { play('putF'); squash(e2); bits(it); }
      } catch (x) {}
      return r;
    };
  });
  // 6 收回收納架：只算這一間的（從別間搬過來時 removeItem 也會被叫到，那時候不出這一聲）
  part('removeItem', () => {
    const o = removeItem;
    removeItem = function(u, list){
      const had = (list === undefined || list === items) && items.some(x => x.uid === u);
      const r = o.apply(this, arguments);
      if (had) play('toTray');
      return r;
    };
  });
  // 7 從收納架擺進房間：出現時由小變大。trayDone 會順便把收納架收起來，那一聲不放，免得疊在一起
  let hushTray = false;
  part('trayDone', () => {
    const o = trayDone;
    trayDone = function(u){
      hushTray = u !== undefined || performance.now() - (lastAt.toTray || 0) < 80;
      let r; try { r = o.apply(this, arguments); } finally { hushTray = false; }
      if (u !== undefined){
        play('place');
        if (!RM) anim(itEl(u), [{transform: 'scale(.55)'}, {transform: 'scale(1)'}], {duration: 120, easing: 'ease-out', composite: 'add'});
      }
      return r;
    };
  });
  // 8 收納架拉開、收起、換分頁
  part('trayTo', () => {
    const o = trayTo;
    trayTo = function(st){ const was = trayState; const r = o.apply(this, arguments); if (trayState !== was && !hushTray) play('tray', {v: trayState === 'f' ? 'open' : 'close'}); return r; };
    document.querySelectorAll('.tab[data-tab]').forEach(b => b.addEventListener('click', () => play('tray', {v: 'tab'})));
  });
  // 9、10 幣變多變少；娃娃機保底的小點。給幣的地方有三十幾處，都會經過 renderHud，所以包這一個
  part('renderHud', () => {
    let coins0 = S.coins, miss0 = S.misses;
    const o = renderHud;
    renderHud = function(){
      const r = o.apply(this, arguments);
      const dc = S.coins - coins0, dm = S.misses - miss0; coins0 = S.coins; miss0 = S.misses;
      if (dc){
        // 前面剛好有別的聲音（做完小事、撿東西、開扭蛋）：幣的聲音晚一點，聽得出先後
        const at = hold || (performance.now() - lastAny < 150 ? .2 : 0);
        if (dc > 0) play('coinUp', {v: dc >= 5 ? 'big' : 'a', at}); else play('coinDn', {at});
        setTimeout(() => coinPop(dc > 0), at * 1000);
      }
      if (dm > 0){   // 第 10 次是最後那顆星星
        play('cpity', {at: .1});
        if (!RM) anim(document.querySelector(`#pity i:nth-child(${Math.min(10, S.misses)})`), [{transform: 'translateY(0) scale(1)'}, {transform: 'translateY(-5px) scale(1.5)', offset: .4}, {transform: 'translateY(0) scale(1)'}], {duration: 300, delay: 100, easing: 'ease-out'});
      }
      return r;
    };
  });
  // 11 視窗打開、關掉：看 #sheet 的 hidden 有沒有變。關掉的地方有好幾處（叉叉、換頁、換房間），這樣每一處都接得到；開著時重畫內容不會重複出聲
  part('sheet', () => {
    const sh = el('sheet'); let was = sh.hidden;
    new MutationObserver(() => { if (sh.hidden === was) return; was = sh.hidden; play('sheet', {v: sh.hidden ? 'close' : 'open'}); }).observe(sh, {attributes: true, attributeFilter: ['hidden']});
  });
  // 12 換房間：室內木地板兩步，去花園草地兩步（在朋友家一樣有）
  part('goRoom', () => {
    const o = goRoom;
    goRoom = function(r){ const from = goingTo ?? roomId; const res = o.apply(this, arguments); if (r !== from) play('walk', {v: r === 'yard' ? 'yard' : 'in'}); return res; };
  });
  // 13 開燈、關燈：牆上開關沒有自己的函式，是 #lsw 的點擊（js/room.js）。排在它後面，讀改好的狀態。在朋友家不能開關，不出聲
  part('light', () => {
    el('lsw').addEventListener('click', () => { if (!VISIT) play('light', {v: lightOn() ? 'on' : 'off'}); });
  });
  // 14 做完一件今天的小事：先完成音，再接幣
  part('doEvent', () => {
    const o = doEvent;
    doEvent = function(id){ hold = .28; let r; try { r = o.apply(this, arguments); } finally { hold = 0; } if (r === true) play('done'); return r; };
  });
  // 14 之二 完成娃娃的小心願（js/hope.js）：跟做完小事同一個完成音，再接幣
  part('hopeDone', () => {
    const o = hopeDone;
    hopeDone = function(){ hold = .28; let r; try { r = o.apply(this, arguments); } finally { hold = 0; } if (r === true) play('done'); return r; };
  });
  // 15 撿起地上的小東西：沒有自己的函式，是房間上的點擊（js/away.js）。搶在它前面記下位置，留一個影子往上跳（原本那顆馬上會被 renderDrops 清掉）
  part('drop', () => {
    room.addEventListener('click', e => {
      const b = e.target.closest('.drop'); if (!b) return;
      play('pluck');
      if (RM) return;
      const gh = document.createElement('i'); gh.className = 'hfx-drop'; gh.setAttribute('aria-hidden', 'true'); gh.innerHTML = b.innerHTML;
      gh.style.left = b.style.left; gh.style.top = b.style.top; gh.style.zIndex = b.style.zIndex;
      room.appendChild(gh);
      anim(gh, [{transform: 'translate(-50%,-100%) scale(1)', opacity: 1}, {transform: 'translate(-50%,-190%) scale(1.15)', opacity: 1, offset: .55}, {transform: 'translate(-50%,-230%) scale(.7)', opacity: 0}], {duration: 300, easing: 'ease-out'});
      setTimeout(() => gh.remove(), 310);
    }, true);
  });

  /* ----- 娃娃機 ----- */
  // 進娃娃機就開始抓娃娃機的音效檔
  part('setPage', () => {
    const o = setPage;
    setPage = function(p){ const r = o.apply(this, arguments); if (p === 'claw' && ac && soundOn()) load(CLAW_FILES); return r; };
  });
  // 左右移動、放下、合起來、夾起來或沒夾到、半路掉下去：看 claw.state 從哪個換到哪個
  part('step', () => {
    let st0 = claw.state, x0 = claw.x, acc = 0;
    const o = step;
    step = function(ts){
      const held0 = toys.find(t => t.held);
      const r = o.apply(this, arguments);
      try {
        const st = claw.state;
        if (page === 'claw'){
          if (st === 'idle' && st0 === 'idle'){ acc += Math.abs(claw.x - x0); if (acc >= 18){ acc = 0; play('cmove'); } }
          if (st !== st0){
            if (st === 'drop') play('cgo');
            else if (st === 'close') play('cclose', {at: .1});
            else if (st === 'lift'){ if (toys.some(t => t.held)) play('clift'); else if (claw.plan && claw.plan.target) play('cmiss'); }
          }
          for (const t of toys){
            if (t === held0 && !t.held && t.fall && !t.toChute) t.hfxSlip = 1;                    // 半路鬆掉
            else if (t.hfxSlip && t.toChute) t.hfxSlip = 0;                                        // 剛好掉在出口：照出貨
            else if (t.hfxSlip && !t.fall && !t.gone){ t.hfxSlip = 0; t.hfxSq = performance.now(); play('cslip'); }   // 落地（補貨、換一批掉下來的不算）
          }
        }
        st0 = st; x0 = claw.x;
      } catch (e) {}
      return r;
    };
  });
  // 半路掉下去落地：壓扁一下（腳底不動）
  part('drawToy', () => {
    const o = drawToy;
    drawToy = function(t){
      const k = t.hfxSq && !RM ? (performance.now() - t.hfxSq) / 200 : 1;
      if (k >= 1) return o.apply(this, arguments);
      const a = Math.sin(k * Math.PI) * .12, b = t.y + t.s / 2;
      g.save(); g.translate(t.x, b); g.scale(1 + a, 1 - a); g.translate(-t.x, -b);
      try { return o.apply(this, arguments); } finally { g.restore(); }
    };
  });
  // 掉進出口、開扭蛋、跳出卡。稀有（.pz-rare）照舊只有原本的叮（music.chime）
  part('showPrize', () => {
    const o = showPrize;
    showPrize = function(toy){
      const n0 = document.querySelectorAll('.over').length;
      hold = .55; let r; try { r = o.apply(this, arguments); } finally { hold = 0; }
      try {
        play('cchute');
        if (document.querySelectorAll('.over').length > n0){
          const cap = !!(toy && toy.e && toy.e.t === 'cap');
          if (cap) play('ccap', {at: .12});
          if (!document.querySelector('.over .pz-rare')) play('cprize', {at: cap ? .34 : .18});
        }
      } catch (e) {}
      return r;
    };
  });
  // 換一批
  part('clawReroll', () => {
    const o = clawReroll;
    clawReroll = function(){ const busy = clawBusy(); const r = o.apply(this, arguments); if (!busy) play('creroll'); return r; };
  });

  /* ---------- 開關：小屋地圖最下面（js/rooms.js 的 mapOpen），排在「讓娃娃自己玩」「家具的小動畫」後面 ---------- */
  window.sfxToggleHTML = () => {
    if (!hasMusic() || !music.setSfx) return '';
    const on = music.sfxOn();
    return `<div class="roam-sw"><span>音效</span><button class="roam-tg ${on ? 'on' : ''}" data-sfx="${on ? 0 : 1}" role="switch" aria-checked="${on}" aria-label="音效">${on ? '開' : '關'}</button></div>`;
  };
  window.hfxPlay = play;   // 花園挖挖土（js/dig.js，2026-12-22）借這裡已經有的聲音，不另外加檔
  window.sfxTry = () => { if (soundOn()) { audio(); play('coinUp'); } };   // 音量面板放開音效滑桿時試聽一聲（js/setting.js）
  part('toggle', () => {
    el('sheet').addEventListener('click', e => {
      const b = e.target.closest('[data-sfx]'); if (!b || !hasMusic() || !music.setSfx) return;
      music.setSfx(b.dataset.sfx === '1');
      const on = music.sfxOn();
      if (on){ audio(); play('light', {v: 'on'}); }   // 打開時喀一聲，聽得出來開了
      toast(on ? '音效打開了' : '音效關掉了');
      if (typeof mapOpen === 'function') mapOpen();
    });
  });
})();
