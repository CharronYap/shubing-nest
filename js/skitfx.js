/* ================= 小劇場的特效和動畫（1203-125，2026-12-20） =================
   使用者 12/20：「目前都只有文本，然後娃娃們的劇本就只是文字而已。你有辦法幫我加特效跟動畫，讓畫面更加豐富嗎？」
   js/skit.js 演的時候接上來，劇本（js/skitdata.js）不改也會有：
   - 開場：房間暗一點、中間一張紙卡寫標題和演員；講話的那隻身上打一圈光（--sx/--sy 跟著講話的人走）。
   - 講話：泡泡一個字一個字出來、講話那隻身體彈一下。台詞自己判斷加表情（SKFX_AUTO）：
     「！！」大聲（泡泡變大、抖一下、頭上一圈驚嚇線）；「？」結尾頭上冒問號；「……」開頭冒汗、泡泡變小聲；
     講到想你、謝謝、好暖冒愛心；生氣、不公平冒生氣符號；睡、晚安冒 Z；想起來、找到了冒燈泡；成功、滿分冒星星；嗚掉眼淚。
   - 動作：跳完腳下有灰塵、轉圈有旋轉線、打哈欠冒 Z、東張西望冒問號；走位起跳有灰塵。
   - 旁白寫「（……後）」的：畫面暗下來，一張紙卡寫「三分鐘後」，時鐘的針轉兩圈。
   - 演的時候，房間裡沒演的娃娃退到演員後面、變淡，不會擋住演員；演完回來。（12/20 使用者說最後不要蓋「完」的章，沒有做。）
   劇本裡可以多寫（加在 js/skitdata.js 的步驟裡）：
     'e 誰 表情'   heart 愛心、angry 生氣、huff 哼一口氣、sweat 冒汗、spark 星星、note 音符、zzz 想睡、idea 燈泡、q 問號、shock 驚嚇、tear 眼淚、dots 點點點
                   寫了的那一句台詞就不再自動加表情（劇本寫的優先）。
     'o 誰 道具'   拿著或頂著一樣東西：slipper 拖鞋、leaf 葉子（頂在頭上）、coin 幣、paper 紙、cocoa 杯子。'o 誰 -' 收掉。演完全部收掉。
     'fx 效果'     shake 畫面晃一下、flash 閃一下白光。
   只是畫面效果，不存檔。動畫關閉（REDUCE）時：表情、道具、卡片照樣出來但不動，不晃畫面、不打字。 */
const SKFX_SVG = {
  heart: '<svg viewBox="0 0 24 22"><path d="M12 20.5C5 15.6 1.5 12 1.5 7.4 1.5 4.1 4 1.5 7.1 1.5c2.2 0 3.9 1.2 4.9 3 1-1.8 2.7-3 4.9-3 3.1 0 5.6 2.6 5.6 5.9 0 4.6-3.5 8.2-10.5 13.1z" fill="#ff7fa3"/><path d="M6 6.5q1-2 3-2" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round"/></svg>',
  angry: '<svg viewBox="0 0 24 24"><g fill="none" stroke="#e5484d" stroke-width="3.4" stroke-linecap="round"><path d="M9.5 2.5q.8 5.6-6 6.6"/><path d="M14.5 2.5q-.8 5.6 6 6.6"/><path d="M9.5 21.5q.8-5.6-6-6.6"/><path d="M14.5 21.5q-.8-5.6 6-6.6"/></g></svg>',
  sweat: '<svg viewBox="0 0 16 22"><path d="M8 1C5.2 7 2 10 2 14.3a6 6 0 0012 0C14 10 10.8 7 8 1z" fill="#8fd0f2"/><path d="M5 14.6a3 3 0 002 2.6" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round"/></svg>',
  tear: '<svg viewBox="0 0 16 22"><path d="M8 1C5.2 7 2 10 2 14.3a6 6 0 0012 0C14 10 10.8 7 8 1z" fill="#79b8f0"/></svg>',
  spark: '<svg viewBox="0 0 24 24"><path d="M12 1l2.7 8.3L23 12l-8.3 2.7L12 23l-2.7-8.3L1 12l8.3-2.7z" fill="#ffd34d"/></svg>',
  note: '<svg viewBox="0 0 20 24"><path d="M7.6 3.2L18 1v14.6a3.6 3.1 0 11-2.4-2.9V6.2L10 7.4v10.2a3.6 3.1 0 11-2.4-2.9z" fill="#8c7ae6"/></svg>',
  idea: '<svg viewBox="0 0 28 30"><g stroke="#f0a92e" stroke-width="2.2" stroke-linecap="round"><path d="M14 1v3.4M4.4 4.8l2.4 2.4M23.6 4.8l-2.4 2.4M1.5 14h3.4M26.5 14h-3.4"/></g><path d="M14 7.5a7.2 7.2 0 00-4.2 13V23h8.4v-2.5A7.2 7.2 0 0014 7.5z" fill="#ffe27a"/><path d="M11.5 13a3 3 0 012.6-2.4" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round"/><rect x="10" y="24" width="8" height="4.4" rx="1.8" fill="#bfa58a"/></svg>',
  shock: '<svg viewBox="0 0 44 44"><g stroke="#ff8a66" stroke-width="3.2" stroke-linecap="round"><path d="M22 2v7M22 35v7M2 22h7M35 22h7M7.5 7.5l5 5M36.5 7.5l-5 5M7.5 36.5l5-5M36.5 36.5l-5-5"/></g></svg>',
  swirl: '<svg viewBox="0 0 44 20"><g fill="none" stroke="#9aa3d6" stroke-width="2.6" stroke-linecap="round"><path d="M4 10q4-7 12-6"/><path d="M40 10q-4 7-12 6"/></g></svg>',
  puff: '<svg viewBox="0 0 24 16"><path d="M5 15a4.5 4.5 0 01-.5-9 5.5 5.5 0 0110.2-2 4.6 4.6 0 014.6 6.4A3 3 0 0119 15z" fill="#fffaf0"/></svg>',
  clock: '<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="17" fill="#fffaf0" stroke="#23264a" stroke-width="2.6"/><g stroke="#23264a" stroke-width="2.2" stroke-linecap="round"><path d="M20 6v3M34 20h-3M20 34v-3M6 20h3"/></g><g class="skfx-hh"><path d="M20 20V12" stroke="#ff8a66" stroke-width="3" stroke-linecap="round"/></g><g class="skfx-mh"><path d="M20 20h9" stroke="#23264a" stroke-width="2.4" stroke-linecap="round"/></g><circle cx="20" cy="20" r="2.2" fill="#23264a"/></svg>'
};
// 道具：[圖, 放哪裡（hand 身體旁邊、head 頭上）]
const SKFX_PROP = {
  slipper: ['<svg viewBox="0 0 36 20"><path d="M4 12q0-8 10-8h10q9 0 9 7t-9 7H11q-7 0-7-6z" fill="#ff9fb5"/><path d="M13 4q-2 7 4 9.5" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/><path d="M10 15h18" stroke="#e57d96" stroke-width="1.6" stroke-linecap="round"/></svg>', 'hand'],
  leaf: ['<svg viewBox="0 0 34 22"><path d="M3 18Q6 3 31 3q-3 16-28 15z" fill="#7cc46a"/><path d="M5 17Q15 12 27 6" stroke="#4f9a44" stroke-width="1.8" fill="none" stroke-linecap="round"/></svg>', 'head'],
  coin: ['<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#ffd34d"/><circle cx="12" cy="12" r="6.6" fill="none" stroke="#e6a92a" stroke-width="1.8"/><path d="M9 8.5q2-1 3 0" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round"/></svg>', 'hand'],
  paper: ['<svg viewBox="0 0 24 28"><path d="M3 2h13l5 5v19H3z" fill="#fffaf0"/><path d="M16 2v5h5" fill="#e8dcc6"/><g stroke="#c9b6a0" stroke-width="1.6" stroke-linecap="round"><path d="M7 12h10M7 16h10M7 20h6"/></g></svg>', 'hand'],
  cocoa: ['<svg viewBox="0 0 26 24"><path d="M3 7h16v9a6 6 0 01-6 6H9a6 6 0 01-6-6z" fill="#ff8a66"/><path d="M19 10h2a3 3 0 010 6h-2" fill="none" stroke="#ff8a66" stroke-width="2.4"/><path d="M5 7h12" stroke="#8a5a45" stroke-width="2.6" stroke-linecap="round"/><path d="M9 4q1-2 0-3M13 4q1-2 0-3" stroke="#fff" stroke-width="1.5" fill="none" stroke-linecap="round"/></svg>', 'hand']
};
// 台詞 → 表情（第一個對到的；「！！」另外會加大聲）
const SKFX_AUTO = [
  ['tear', /嗚/],
  ['angry', /生氣|氣噗噗|不公平|害的|可惡/, /不氣|不生氣/],
  ['huff', /^哼|哼[！。，]/],   // 貓咪老師嘴硬的「哼」：從旁邊噴一口氣，不是生氣
  ['heart', /想你|喜歡|謝謝|好暖|人真好|最好了|好可愛|陪你/, /不喜歡/],
  ['zzz', /睡|晚安|午覺|好睏|收工/, /寂寞|睡不著|先睡著|[？！]$/],   // 問句、大叫的交給問號和大聲
  ['idea', /想起來|找到了|成交|知道了|對了|有了！/],
  ['spark', /完成|成功|滿分|好漂亮|好棒|贏|好亮/],
  ['note', /啦啦|唱歌|～$/]
];
const SKFX_ACT = {yawn: 'zzz', look: 'q'};
const skfxEl = d => { const it = skitDoll(d); return it ? elFor(it) : null; };
const skfxRm = (e, ms) => setTimeout(() => e.remove(), REDUCE ? Math.max(ms, 1400) : ms);
function skfxAdd(host, cls, html, ms){
  const e = document.createElement('i'); e.className = 'skfx ' + cls; e.innerHTML = html; e.setAttribute('aria-hidden', 'true');
  host.appendChild(e); skfxRm(e, ms); return e;
}
// 頭上冒一個表情
function skfxMark(d, k){
  const el = skfxEl(d); if (!el || !k) return;
  el.querySelectorAll('.skfx.mk').forEach(e => e.remove());
  const svg = SKFX_SVG[k];
  if (k === 'heart' || k === 'note' || k === 'spark') [0, 1, 2].forEach(i => skfxAdd(el, `mk ${k} n${i}`, svg, 2000));
  else if (k === 'tear') [0, 1].forEach(i => skfxAdd(el, `mk tear n${i}`, svg, 1900));
  else if (k === 'zzz') skfxAdd(el, 'mk zzz', '<b>Z</b><b>Z</b><b>z</b>', 2200);
  else if (k === 'q') skfxAdd(el, 'mk q', '<b>？</b>', 1700);
  else if (k === 'dots') skfxAdd(el, 'mk dots', '<b>・</b><b>・</b><b>・</b>', 1900);
  else if (k === 'angry'){ skfxAdd(el, 'mk angry', svg, 1900); [0, 1].forEach(i => skfxAdd(el, `mk steam n${i}`, SKFX_SVG.puff, 1600)); skfxBody(el, 'skfx-shake'); }
  else if (k === 'huff') skfxAdd(el, 'mk huff', SKFX_SVG.puff, 1200);
  else if (k === 'shock'){ skfxAdd(el, 'mk shock', svg, 900); skfxBody(el, 'skfx-hop'); }
  else if (svg) skfxAdd(el, 'mk ' + k, svg, 1900);
}
function skfxBody(el, c){
  if (REDUCE) return;
  const b = el.querySelector('.body'); if (!b) return;
  b.classList.remove(c); void b.offsetWidth; b.classList.add(c);
  setTimeout(() => b.classList.remove(c), 700);
}
const skfxDust = d => { const el = skfxEl(d); if (el && !REDUCE) [0, 1].forEach(i => skfxAdd(el, `dust n${i}`, SKFX_SVG.puff, 800)); };
function skfxProp(d, k){
  const el = skfxEl(d); if (!el) return;
  el.querySelectorAll('.skfx-prop').forEach(e => e.remove());
  const p = SKFX_PROP[k]; if (!p) return;
  const e = document.createElement('i'); e.className = `skfx-prop ${p[1]} ${k}`; e.innerHTML = p[0]; e.setAttribute('aria-hidden', 'true');
  el.appendChild(e);
}
const skfxPropsOff = () => room.querySelectorAll('.skfx-prop').forEach(e => e.remove());
// 打光：跟著講話的那一隻
function skfxSpot(d){
  const s = room.querySelector('.skfx-spot'), it = d && skitDoll(d); if (!s || !it) return;
  const [x, y] = roamPos(it);
  s.style.setProperty('--sx', x + '%'); s.style.setProperty('--sy', Math.max(10, roomY(y) - 8) + '%');
}
/* 沒演的娃娃（使用者 12/20：「原本在那個空間的娃娃會把劇場的娃娃擋住」）：演的時候退到演員後面、變淡，演完回來。
   來過夜的客人（.st-guest）也一樣；有時會整個重畫，所以每 0.4 秒再看一次 */
let skfxAsideT = 0;
function skfxAside(cast){
  const keep = new Set(cast.map(d => { const it = skitDoll(d); return it && elFor(it); }).filter(Boolean));
  room.querySelectorAll('.it.doll,.st-guest').forEach(el => el.classList.toggle('skfx-aside', !keep.has(el)));
}
function skfxStage(on, cast){
  room.querySelectorAll('.skfx-spot').forEach(e => e.remove());
  room.classList.toggle('skfx-on', !!on);
  clearInterval(skfxAsideT);
  if (!on){ skfxPropsOff(); room.querySelectorAll('.skfx-aside').forEach(e => e.classList.remove('skfx-aside')); return; }
  const s = document.createElement('div'); s.className = 'skfx-spot'; s.setAttribute('aria-hidden', 'true'); room.appendChild(s);
  if (cast){ skfxAside(cast); skfxAsideT = setInterval(() => { if (room.classList.contains('skfx-on')) skfxAside(cast); }, 400); }
}
// 中間的紙卡：開場、跳時間
function skfxCard(html, cls, ms){
  room.querySelectorAll('.skfx-card').forEach(e => e.remove());
  const c = document.createElement('div'); c.className = 'skfx-card ' + (cls || ''); c.innerHTML = html; c.setAttribute('aria-hidden', 'true');
  room.appendChild(c); skfxRm(c, ms); return c;
}
function skfxFlash(k){
  if (REDUCE) return;
  if (k === 'shake'){ room.classList.remove('skfx-quake'); void room.offsetWidth; room.classList.add('skfx-quake'); setTimeout(() => room.classList.remove('skfx-quake'), 500); }
  if (k === 'flash'){ const f = document.createElement('div'); f.className = 'skfx-flash'; room.appendChild(f); setTimeout(() => f.remove(), 600); }
}
// 泡泡：一個字一個字出來；大聲、小聲換樣子
function skfxBubble(text){
  const b = [...room.querySelectorAll('.say')].pop(); if (!b) return;
  if (/！！/.test(text)) b.classList.add('skfx-loud');
  else if (/^……|^（/.test(text)) b.classList.add('skfx-soft');
  if (REDUCE || b.children.length) return;   // 有換過字型的字（fontFix 包了 span）就不打字，整句直接出來
  const t = b.textContent, cs = [...t];
  b.textContent = '';
  const sp = cs.map(ch => { const s = document.createElement('span'); s.textContent = ch; s.className = 'skfx-ch'; b.appendChild(s); return s; });
  sp.forEach((s, i) => setTimeout(() => s.classList.add('on'), 40 * i));
}
// 劇本的一步：處理到了就回 true（js/skit.js 不再處理）
async function skitFxStep(run, t, rest){
  if (t === 'fx'){ skfxFlash(rest.trim()); await skitSleep(rest.trim() === 'shake' ? 450 : 300); return true; }
  if (t === 'n' && /^（.*後）$/.test(rest.trim())){
    skitCap(rest);
    room.classList.add('skfx-dim');
    skfxCard(`<span class="ck">${SKFX_SVG.clock}</span><b></b>`, 'time', 2000).querySelector('b').textContent = rest.trim().replace(/^（|）$/g, '');
    await skitSleep(2000);
    room.classList.remove('skfx-dim');
    await skitSleep(250);
    return true;
  }
  const sp = rest.indexOf(' '), who = rest.slice(0, sp), arg = rest.slice(sp + 1).trim();
  if (t === 'e'){ skfxMark(who, arg); run.fxE = who; await skitSleep(arg === 'shock' ? 450 : 650); return true; }
  if (t === 'o'){ skfxProp(who, arg); await skitSleep(arg === '-' ? 150 : 500); return true; }
  if (t === 's'){ skfxSpot(who); const el = skfxEl(who); if (el) skfxBody(el, 'skfx-talk'); }
  if (t === 'm'){ skfxDust(who); }
  // 小動作：跳完有灰塵、轉圈有旋轉線、打哈欠冒 Z、東張西望冒問號。
  // 在這裡加、不包 roamIdle：js/spin.js 會轉身的娃娃東張西望、轉圈是自己轉，不會走到 roamIdle 原本那一段
  if (t === 'a'){
    const el = skfxEl(who); if (!el) return false;
    if (arg === 'jump' && !REDUCE){ setTimeout(() => skfxDust(who), 480); setTimeout(() => skfxDust(who), 980); }
    if (arg === 'spin') skfxAdd(el, 'mk swirl', SKFX_SVG.swirl, 1000);
    if (SKFX_ACT[arg] && run.fxE !== who) skfxMark(who, SKFX_ACT[arg]);
    if (run.fxE === who) run.fxE = null;
  }
  return false;
}
/* ---------- 接到 js/skit.js ---------- */
// 講話：泡泡打字、自動表情（前一步劇本自己寫了 e 的那一隻就不加）
{
  const prev = roamSay;
  roamSay = function(it, text){
    prev(it, text);
    const run = skitOn; if (!run || !it) return;
    try {
      skfxBubble(String(text));
      const own = run.fxE === it.id; run.fxE = null;
      if (/！！/.test(text)) skfxAdd(elFor(it), 'mk shock', SKFX_SVG.shock, 900);
      if (own) return;
      let k = (SKFX_AUTO.find(([, re, no]) => re.test(text) && !(no && no.test(text))) || [])[0];
      if (!k && /^……$/.test(text)) k = 'dots';
      if (!k && /^……/.test(text)) k = 'sweat';
      if (!k && /？$/.test(text)) k = 'q';
      if (k) setTimeout(() => { if (skitOn === run) skfxMark(it.id, k); }, 250);
    } catch (e) { console.info('[skitfx]', e); }
  };
}
// 開場：暗一點、打光、標題卡（劇本最外層那一次才有，選項裡的那一段不再出）
{
  const prev = skitRun;
  skitRun = async function(run, steps){
    if (run && run.sc && steps === run.sc.steps && !run.fxOpen && !run.sc.xm){
      run.fxOpen = true;
      skfxStage(true, run.sc.cast); skfxSpot(run.sc.cast[0]);
      const c = skfxCard('<small></small><b></b><span></span>', 'open', 1700);
      c.querySelector('small').textContent = skfxWhen();   // 12/20 使用者：不是演戲，是牠們生活的日常。卡片上面寫哪一天、什麼時候，像日記
      c.querySelector('b').textContent = run.sc.title;
      c.querySelector('span').textContent = run.sc.cast.map(d => DOLL_NAME[d]).join('・');
      await skitSleep(1700);
    }
    return prev(run, steps);
  };
}
// 日記卡上面那一行：12月20日・下午
function skfxWhen(){ const d = new Date(), h = d.getHours(); return `${d.getMonth() + 1}月${d.getDate()}日・${h < 5 ? '半夜' : h < 11 ? '早上' : h < 13 ? '中午' : h < 17 ? '下午' : h < 19 ? '傍晚' : '晚上'}`; }
// 演完：收掉舞台（12/20 使用者說最後不要蓋「完」的章，拿掉了）；中途換房間就直接收
{
  const prev = skitEnd;
  skitEnd = function(run){
    skfxStage(false); room.classList.remove('skfx-dim');
    return prev(run);
  };
}
{ const prev = skitAbort; skitAbort = function(){ skfxStage(false); room.classList.remove('skfx-dim'); room.querySelectorAll('.skfx-card').forEach(e => e.remove()); return prev(); }; }
