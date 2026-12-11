/* 背景音樂：一打開就試著放；瀏覽器不准自己出聲（手機一定會擋）就等第一次碰畫面再放。
   音量放小；開或關記在這台裝置，關掉的人什麼都不做
   1203-92（2026-12-11 使用者選曲）：聖誕市集那段時間（js/xmas.js 的 xmOn，12/11～1/1）主要音樂換成〈Frost Waltz〉，過了換回〈Apple Cider〉。
   木頭留聲機（js/xphono.js）可以換成十首音樂盒聖誕歌其中一首（1203-97），蓋上蓋子回到主要音樂；音樂盒那首不記，重新打開就是主要音樂。
   每一首都循環播放。來源和授權見 README「音樂」。 */
const music = (() => {
  const KEY = 'shubingNest.music';
  const VOL = 0.32;
  const BASE = 'audio/apple_cider.m4a', XMAS = 'audio/frost_waltz.m4a';
  const baseSrc = () => (typeof xmOn === 'function' && xmOn() ? XMAS : BASE);
  let cur = baseSrc(), box = null;   // box：音樂盒正在放的那首（沒有就是 null）
  const a = new Audio(cur);
  a.loop = true; a.preload = 'none'; a.volume = VOL;
  let on = true, started = false;
  try { on = localStorage.getItem(KEY) !== 'off'; } catch (e) {}
  // 先下載好，碰到畫面時馬上有聲音
  if (on){ a.preload = 'auto'; a.load(); }

  const paint = () => document.querySelectorAll('.mbtn').forEach(b => {
    b.classList.toggle('off', !on);
    b.setAttribute('aria-pressed', on);
    b.setAttribute('aria-label', on ? '關掉音樂' : '打開音樂');
  });
  const play = () => { if (on && !document.hidden) a.play().catch(() => {}); };
  const start = () => { started = true; play(); };
  const toggle = () => {
    // 還沒開始放時，第一次按就是開始放，不是關掉
    if (on && !started){ start(); return; }
    on = !on;
    try { localStorage.setItem(KEY, on ? 'on' : 'off'); } catch (e) {}
    paint();
    if (on){ started = true; play(); } else a.pause();
  };
  document.querySelectorAll('.mbtn').forEach(b => b.addEventListener('click', toggle));
  // 切到別的分頁或鎖螢幕時先停，回來再接著放
  document.addEventListener('visibilitychange', () => { if (document.hidden) a.pause(); else if (started) play(); });
  paint();

  // 第一次碰畫面任何地方（封面也算）就開始放；碰的是音樂按鈕就交給按鈕自己處理
  const EVS = ['pointerdown', 'keydown'];
  const first = e => {
    if (!started && on && e.target.closest && e.target.closest('.mbtn')) return;
    EVS.forEach(t => document.removeEventListener(t, first, true));
    if (!started && on) start();
  };
  const waitTouch = () => EVS.forEach(t => document.addEventListener(t, first, true));
  if (on){
    if (document.hidden) waitTouch();
    else a.play().then(() => { started = true; }).catch(waitTouch);   // 被擋就安靜等
  }

  /* 小音效（CL-08，2026-11-29）：夾到稀有家具時叮一下。跟音樂同一個開關，音樂關掉就沒有聲音。
     不用音檔，用瀏覽器現場合成。手機要在玩家按下去的那一下先叫醒（wake，按夾的時候呼叫），之後才放得出來；
     放不出來（瀏覽器不支援、被擋）就安靜跳過，不影響其他東西。 */
  let ac = null;
  const wake = () => {
    if (!on) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      if (ac.state === 'suspended') ac.resume().catch(() => {});
    } catch (e) { ac = null; }
  };
  // n 個音往上走（碎片 2 個、拼好 4 個），音量小、半秒內收掉
  const chime = n => {
    if (!on || !ac || ac.state !== 'running') return;
    try {
      const t0 = ac.currentTime + .02, notes = [1318.5, 1661.2, 1975.5, 2637].slice(0, Math.max(1, Math.min(4, n)));
      notes.forEach((f, i) => {
        const o = ac.createOscillator(), v = ac.createGain(), t = t0 + i * .09;
        o.type = 'triangle'; o.frequency.value = f;
        v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(.07, t + .015); v.gain.exponentialRampToValueAtTime(.0008, t + .5);
        o.connect(v); v.connect(ac.destination); o.start(t); o.stop(t + .52);
      });
    } catch (e) {}
  };
  /* 換歌：同一個播放器換來源，loop 和音量不變；正在放就接著放新的那首 */
  const swap = src => {
    if (src === cur) return;
    cur = src; a.src = src; a.preload = on ? 'auto' : 'none'; a.load();
    if (started) play();
  };
  const tune = () => { try { if (box && baseSrc() !== XMAS) box = null; swap(box || baseSrc()); } catch (e) {} };   // 收市了音樂盒也收起來
  setInterval(tune, 60000);   // 開市、收市那一刻換歌
  document.addEventListener('visibilitychange', () => { if (!document.hidden) tune(); });
  // 音樂盒：選了就放（音樂關著也一起打開，玩家是自己按的）；stop 蓋上蓋子回主要音樂
  const boxPlay = src => {
    box = src;
    if (!on){ on = true; try { localStorage.setItem(KEY, 'on'); } catch (e) {} paint(); }
    started = true; if (cur === src) play(); else swap(src);
  };
  const boxStop = () => { box = null; tune(); };
  return { start, wake, chime, boxPlay, boxStop, boxNow: () => box, isOn: () => on, now: () => cur };
})();
