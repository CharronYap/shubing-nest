/* 背景音樂：一打開就試著放；瀏覽器不准自己出聲（手機一定會擋）就等第一次碰畫面再放。
   音量放小；開或關記在這台裝置，關掉的人什麼都不做
   2026-12-21：音效（家裡、出門冒險、娃娃機的叮一聲）另外有自己的開關 sfxOn，在小屋地圖最下面；封面的音符按鈕只管音樂（12-22 起按了是打開音量面板，兩個都能調）。音效共用的 AudioContext 也在這裡（ctx）。
   1203-92（2026-12-11 使用者選曲）：聖誕市集那段時間（js/xmas.js 的 xmOn，12/11～1/1）主要音樂換成〈Frost Waltz〉，過了換回〈Apple Cider〉。
   木頭留聲機（js/xphono.js）可以換成十首音樂盒聖誕歌其中一首（1203-97），蓋上蓋子回到主要音樂；音樂盒那首不記，重新打開就是主要音樂。
   每一首都循環播放。來源和授權見 README「音樂」。
   1203-99 留聲機改成旋轉音樂盒：
   - 一年到頭都能放（以前收市就把音樂盒的歌收掉）。
   - 可以停一下（boxPause／boxResume）：停著的時候不會自己接著放，也不會換回主要音樂；蓋上蓋子（boxStop）才換回去。
   - 蓋上蓋子時音樂盒的歌慢慢變小聲（0.7 秒）再換回主要音樂，主要音樂再慢慢變大聲（1.2 秒）。
   - 音樂盒自己的音量（boxVol，0～1，記在這台裝置）：0.5 跟原本一樣大聲。
     iPhone、iPad 的瀏覽器不准網頁改音量（只能按手機旁邊的鍵），volOk 是 false，音樂盒的面板就不放音量條，也沒有慢慢變小聲。
   1203-104（2026-12-13 使用者：「加上一個循環播放的按鈕」）：音樂盒的歌可以選「單曲循環」（同一首一直重複，原本的樣子、預設）或「全部循環」
   （一首放完接下一首，最後一首接回第一首）。boxRepeat('one'|'all') 設定；全部循環時播放器不重複（loop 關掉），放完叫 onBoxEnd 給的那個（js/xphono.js 換下一首）。
   主要音樂、市集的音樂、小音樂會照舊一直重複。
   2026-12-22（使用者：「我想要調整背景音樂跟音效的聲量大小」）：封面左上角的音樂圖示改成打開音量面板（js/setting.js），開關音樂也在裡面；兩個總音量記在這台裝置。
   - 背景音樂 musicVol 0～1：電腦和 Android 0.5 是原本的大小，拉到底是兩倍；音樂盒、市集小音樂會也跟著它，音樂盒自己的音量條再疊上去。
   - iPhone 不准網頁改播放器的音量（一直是最大聲），所以 1 是原本的大小，只能調小。調過的人把播放器接到 AudioContext，用那裡的音量來調；
     沒調過的人照舊直接放，不繞路。
   - 音效 sfxVol 0～1：0.5 是原本的大小。家裡、冒險、叮一聲都用 sfxNode 接出去，各自設一個上限，拉到底也不破音。
   一直都只有一個播放器：主要音樂、市集的音樂、音樂盒的歌不會同時出聲。 */
const music = (() => {
  const KEY = 'shubingNest.music';
  const VOL = 0.32;
  const BASE = 'audio/apple_cider.m4a', XMAS = 'audio/frost_waltz.m4a';
  const baseSrc = () => (typeof xmOn === 'function' && xmOn() ? XMAS : BASE);
  let cur = baseSrc(), box = null, ev = null;   // box：音樂盒正在放的那首；ev：市集小音樂會（js/xlife.js）正在放的那首（沒有就是 null）
  const a = new Audio(cur);
  a.loop = true; a.preload = 'none';
  /* 音量：iPhone 不准網頁改，這時候音樂盒不做音量條、不慢慢變小聲。
     不能只看改了之後讀回來的數字（2026-12-22 使用者：「音樂的聲音控制完全沒有變化」）：iPhone 當下讀回來是新的值，馬上又被改回去，
     以前就是剛好在中間檢查，以為可以直接改。所以先問瀏覽器音量是不是鎖住的（:volume-locked），再看是不是 iPhone，最後才看讀回來的數字（舊的 iPad）。 */
  const VOL_OK = (() => {
    try {
      const t = new Audio();
      try { if (t.matches(':volume-locked')) return false; } catch (e) {}   // 不認得這個寫法的瀏覽器
      if (/iPhone|iPod/.test(navigator.userAgent)) return false;
      t.volume = .5; return Math.abs(t.volume - .5) < .01;
    } catch (e) { return false; }
  })();
  const num = (k, d) => { try { const v = parseFloat(localStorage.getItem(k)); if (v >= 0 && v <= 1) return v; } catch (e) {} return d; };
  const MKEY = 'shubingNest.musicVol', MV0 = VOL_OK ? .5 : 1;   // MV0：原本的大小在哪一格
  let mv = num(MKEY, MV0), vb = VOL, mg = null;   // vb：現在這首本來該多大聲；mg：iPhone 調過音量才有的音量節點
  const setVol = v => {
    vb = Math.max(0, Math.min(1, v));
    try { if (VOL_OK) a.volume = Math.min(1, vb * mv / MV0); else if (mg) mg.gain.value = Math.min(1, vb / VOL * mv); } catch (e) {}
  };
  setVol(VOL);
  let on = true, started = false;
  try { on = localStorage.getItem(KEY) !== 'off'; } catch (e) {}
  // 先下載好，碰到畫面時馬上有聲音
  if (on){ a.preload = 'auto'; a.load(); }

  const paint = () => document.querySelectorAll('.mbtn').forEach(b => {
    b.classList.toggle('off', !on);
  });
  let boxPaused = false;   // 音樂盒那首停一下（還沒蓋上蓋子）：不要自己接著放
  let hushed = false;      // 聖誕彩蛋的短片在放（1203-160）
  const play = () => { if (on && !document.hidden && !(box && boxPaused) && !hushed) { route(); a.play().catch(() => {}); } };
  const start = () => { started = true; play(); };
  // 切到別的分頁或鎖螢幕時先停，回來再接著放
  document.addEventListener('visibilitychange', () => { if (document.hidden) a.pause(); else if (started) play(); });
  paint();

  // 第一次碰畫面任何地方（封面也算）就開始放
  const EVS = ['pointerdown', 'keydown'];
  const first = () => {
    EVS.forEach(t => document.removeEventListener(t, first, true));
    if (!started && on) start();
  };
  const waitTouch = () => EVS.forEach(t => document.addEventListener(t, first, true));
  if (on){
    if (document.hidden) waitTouch();
    else a.play().then(() => { started = true; }).catch(waitTouch);   // 被擋就安靜等
  }

  /* 音效的開關（2026-12-21 使用者：音效和音樂「分開」）：小屋地圖最下面的「音效」（js/homefx.js 的 sfxToggleHTML），預設開，只記在這台裝置。
     管三樣：家裡的音效（js/homefx.js）、出門冒險的音效（js/advfx.js）、下面夾到稀有的叮一聲。封面的音符按鈕從這一版起只管音樂。 */
  const SKEY = 'shubingNest.sfx';
  let sfx = true;
  try { sfx = localStorage.getItem(SKEY) !== 'off'; } catch (e) {}
  /* 音效共用的 AudioContext（2026-12-21）：原本這裡和 js/advfx.js 各開一個，加上家裡的音效會變三個。
     改成全遊戲只開這一個，advfx.js、homefx.js 都來這裡拿：手機切到別的 App 再回來只要叫醒一個，也不用擔心瀏覽器對數量的上限。
     各自接自己的音量（冒險 0.7、家裡 0.5）再接到輸出，互不影響。瀏覽器不支援、被擋就回 null，大家安靜跳過。 */
  let ac = null;
  const ctx = () => {
    try {
      if (!ac){ const A = window.AudioContext || window.webkitAudioContext; if (!A) return null; ac = new A(); }
      if (ac.state !== 'running') ac.resume().catch(() => {});
    } catch (e) { return ac; }
    return ac;
  };
  // iPhone 調過音量的人：播放器接到 AudioContext 再出去（接了就拿不掉，重新打開才會回來，所以沒調過的不接）
  // 接過去以後，手機的靜音鍵會連音樂一起關掉（直接放的時候不會）：跟手機說這是在放音樂，就跟以前一樣。聖誕彩蛋的短片配樂也走 AudioContext，放的時候一樣要說（hushed）
  const sess = () => { try { if (navigator.audioSession && (mg || hushed || navigator.audioSession.type === 'playback')) navigator.audioSession.type = on && (mg || hushed) ? 'playback' : 'auto'; } catch (e) {} };
  const route = () => {
    if (VOL_OK || (mv === MV0 && !mg)) return;
    const c = ctx(); if (!c || mg) return;
    try { const g = c.createGain(); c.createMediaElementSource(a).connect(g); g.connect(c.destination); mg = g; setVol(vb); sess(); } catch (e) { console.info('[music] 接不上音量', e); }
  };
  // 接過去以後，AudioContext 睡著就沒有音樂：每次碰畫面都順手叫醒（音效關著的人沒有別的地方會叫）
  if (!VOL_OK) ['pointerdown', 'pointerup', 'click'].forEach(t => document.addEventListener(t, () => { if (mg && on) ctx(); }, true));
  const setMusicVol = v => {
    mv = Math.max(0, Math.min(1, +v || 0));
    try { localStorage.setItem(MKEY, String(mv)); } catch (e) {}
    route(); setVol(vb);
  };
  const setOn = v => {
    if (!!v === on){ if (on && !started) start(); return; }
    on = !!v;
    try { localStorage.setItem(KEY, on ? 'on' : 'off'); } catch (e) {}
    paint(); sess();
    if (on){ started = true; play(); } else a.pause();
  };
  // 音效的總音量：各處的音效接到 sfxNode(原本的音量, 最大到多少) 給的節點
  const FKEY = 'shubingNest.sfxVol', nodes = [];
  let sv = num(FKEY, .5);
  const sfxNode = (base, max) => { const c = ctx(); if (!c) return null; const g = c.createGain(); nodes.push([g, base, max]); g.gain.value = Math.min(max, base * sv * 2); g.connect(c.destination); return g; };
  const setSfxVol = v => {
    sv = Math.max(0, Math.min(1, +v || 0));
    try { localStorage.setItem(FKEY, String(sv)); } catch (e) {}
    nodes.forEach(([g, base, max]) => { g.gain.value = Math.min(max, base * sv * 2); });
  };
  const setSfx = v => { sfx = !!v; try { localStorage.setItem(SKEY, sfx ? 'on' : 'off'); } catch (e) {} };
  /* 小音效（CL-08，2026-11-29）：夾到稀有家具時叮一下。算音效，看上面那個開關（2026-12-21 以前是跟音樂同一個開關）。
     不用音檔，用瀏覽器現場合成。手機要在玩家按下去的那一下先叫醒（wake，按夾的時候呼叫），之後才放得出來；
     放不出來（瀏覽器不支援、被擋）就安靜跳過，不影響其他東西。 */
  const wake = () => { if (sfx) ctx(); };
  // n 個音往上走（碎片 2 個、拼好 4 個），音量小、半秒內收掉
  let bell = null;
  const chime = n => {
    if (!sfx || !ac || ac.state !== 'running') return;
    try {
      if (!bell) bell = sfxNode(1, 2);
      const t0 = ac.currentTime + .02, notes = [1318.5, 1661.2, 1975.5, 2637].slice(0, Math.max(1, Math.min(4, n)));
      notes.forEach((f, i) => {
        const o = ac.createOscillator(), v = ac.createGain(), t = t0 + i * .09;
        o.type = 'triangle'; o.frequency.value = f;
        v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(.07, t + .015); v.gain.exponentialRampToValueAtTime(.0008, t + .5);
        o.connect(v); v.connect(bell); o.start(t); o.stop(t + .52);
      });
    } catch (e) {}
  };
  /* 換歌：同一個播放器換來源，loop 和音量不變；正在放就接著放新的那首 */
  const swap = src => {
    if (src === cur) return;
    cur = src; a.src = src; a.preload = on ? 'auto' : 'none'; a.load();
    if (started) play();
  };
  // 1203-99：音樂盒一年到頭都能放，收市不再把它收掉（以前這裡會 box = null）
  const tune = () => { try { swap(box || ev || baseSrc()); } catch (e) {} };   // 家裡的音樂盒最優先，再來是市集小音樂會，都沒有就是主要音樂
  setInterval(tune, 60000);   // 開市、收市那一刻換歌
  document.addEventListener('visibilitychange', () => { if (!document.hidden) tune(); });
  const BKEY = 'shubingNest.boxVol', BOX_MAX = VOL * 2;   // 音樂盒的音量 0～1，0.5 跟主要音樂一樣大聲
  let boxVol = .5;
  try { const v = parseFloat(localStorage.getItem(BKEY)); if (v >= 0 && v <= 1) boxVol = v; } catch (e) {}
  const volNow = () => (box || ev ? BOX_MAX * boxVol : VOL);
  let fadeT = 0;
  const fadeStop = () => { clearInterval(fadeT); fadeT = 0; };
  // 慢慢把音量調到 v（ms 毫秒），好了叫 done；不能改音量的裝置直接跳到最後
  const fadeTo = (v, ms, done) => {
    fadeStop();
    if (!VOL_OK || ms <= 0 || a.paused){ setVol(v); if (done) done(); return; }
    const v0 = vb, t0 = Date.now();
    fadeT = setInterval(() => {
      const k = Math.min(1, (Date.now() - t0) / ms);
      setVol(v0 + (v - v0) * k);
      if (k >= 1){ fadeStop(); if (done) done(); }
    }, 30);
  };
  // 1203-104 循環：只有音樂盒在放、又選了全部循環的時候，播放器不重複；放完那一下交給 boxEnd（沒給就從頭再放一次）
  let boxRep = 'one', boxEnd = null;
  const loopSet = () => { a.loop = !(box && boxRep === 'all'); };
  a.addEventListener('ended', () => {
    if (!(box && boxRep === 'all')) return;
    if (boxEnd){ try { boxEnd(box); return; } catch (e) {} }
    try { a.currentTime = 0; } catch (e) {} play();
  });
  const boxRepeat = m => { boxRep = m === 'all' ? 'all' : 'one'; loopSet(); };
  const turnOn = () => { if (!on){ on = true; try { localStorage.setItem(KEY, 'on'); } catch (e) {} paint(); } };
  // 音樂盒：選了就放（音樂關著也一起打開，玩家是自己按的）；stop 蓋上蓋子回主要音樂
  const boxPlay = src => {
    fadeStop(); boxPaused = false; ev = null;   // 家裡的音樂盒一放，市集小音樂會就讓開
    box = src; turnOn(); loopSet();
    setVol(volNow());
    started = true; if (cur === src) play(); else swap(src);
  };
  const boxPause = () => { if (!box) return; fadeStop(); boxPaused = true; a.pause(); setVol(volNow()); };
  const boxResume = () => { if (!box) return; fadeStop(); boxPaused = false; turnOn(); setVol(volNow()); started = true; play(); };
  // o.fade：先慢慢變小聲再換回主要音樂
  const boxStop = o => {
    if (!box){ fadeStop(); return; }
    const back = () => {
      box = null; boxPaused = false; loopSet();
      const fadeIn = !!(o && o.fade) && VOL_OK && started && on;
      setVol(fadeIn ? 0 : VOL);
      tune();
      if (fadeIn) fadeTo(VOL, 1200); else setVol(VOL);
    };
    if (o && o.fade && VOL_OK && !a.paused) fadeTo(0, 700, back); else { fadeStop(); back(); }
  };
  const setBoxVol = v => {
    boxVol = Math.max(0, Math.min(1, +v || 0));
    try { localStorage.setItem(BKEY, String(boxVol)); } catch (e) {}
    if (box && !fadeT) setVol(volNow());
  };
  /* 1203-101 市集小音樂會（js/xlife.js）：大聖誕樹旁的大音樂盒放一首。家裡的音樂盒正在放（或停著還沒蓋上）就不放，一樣只有一個播放器。
     evPlay 放得了回 true；evStop 慢慢變小聲再換回主要音樂（跟蓋上音樂盒一樣）。音樂關著就不出聲，只有畫面 */
  const evPlay = src => {
    if (box) return false;
    fadeStop(); ev = src;
    if (!on) return true;
    setVol(volNow()); started = true;
    if (cur === src) play(); else swap(src);
    return true;
  };
  const evStop = o => {
    if (!ev) return;
    const back = () => { ev = null; const fadeIn = !!(o && o.fade) && VOL_OK && started && on && !box; setVol(fadeIn ? 0 : VOL); tune(); if (fadeIn) fadeTo(VOL, 1200); else setVol(box ? volNow() : VOL); };
    if (o && o.fade && VOL_OK && !a.paused && !box) fadeTo(0, 700, back); else { fadeStop(); back(); }
  };
  // 1203-160 聖誕彩蛋（js/x25.js）：短片有自己的配樂，放的時候背景音樂先慢慢停，關掉再慢慢回來。不改開關、不換歌
  const hush = v => {
    if (!!v === hushed) return; hushed = !!v; sess();
    if (hushed){ fadeTo(0, 900, () => { if (hushed) a.pause(); }); return; }
    fadeStop(); if (!started || !on) { setVol(volNow()); return; }
    setVol(VOL_OK ? 0 : volNow()); play(); if (VOL_OK) fadeTo(volNow(), 1600);
  };
  return { start, wake, chime, ctx, hush, hushed: () => hushed, sfxOn: () => sfx, setSfx, setOn, musicVol: () => mv, setMusicVol, sfxVol: () => sv, setSfxVol, sfxNode, evPlay, evStop, evNow: () => ev, boxPlay, boxPause, boxResume, boxStop, boxNow: () => box, boxPaused: () => !!box && boxPaused,
    boxVol: () => boxVol, setBoxVol, boxRepeat, boxRep: () => boxRep, onBoxEnd: f => { boxEnd = typeof f === 'function' ? f : null; }, volOk: VOL_OK, isOn: () => on, now: () => cur };
})();
