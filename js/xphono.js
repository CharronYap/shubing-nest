/* ================= 木頭留聲機（1203-92，2026-12-11 使用者：「我要這樣的音樂盒，然後可以放地方 播音樂娃娃會靠近的」） =================
   企劃：~/Desktop/GitHub收藏/薯餅小窩/聖誕市集企劃_1209.md 第十七節。參考圖是雷射切割的木頭留聲機，照造型重新畫，不描圖。
   - 家具 phono：原木色、邊緣燒痕咖啡色；八瓣花形大喇叭（每瓣一個小方孔、一條刻線）、細木柱、方形底座四角捲草花紋、
     同心圓唱片加唱臂、右邊一支手搖把手。只放地上、不是座位，每一間都能擺、能收回收納架（季節家具那一排「聖誕市集」）。
   - 市集期間（js/xmas.js 的 xmOn，12/11～1/1）第一次進遊戲送一台，直接擺在客廳（1203-95），跳一句提示（停 4.5 秒）。每個帳號只送一次（S.season 記 'xphono'，沒有年份，不會被清掉）。
   - 點了：選一首聖誕歌（1203-97 換成使用者自己做的十首音樂盒錄音，之前是〈平安夜〉〈聖母頌〉），循環放（js/music.js 的 boxPlay），換房間也繼續放；「蓋上蓋子」回到市集的音樂；重新打開遊戲是市集的音樂。
     收市以後（1/2 起）留著當擺飾，點了只說一句，不放歌、娃娃也不靠近；明年市集開了再恢復。去朋友家點朋友的留聲機只晃一下。
   - 放歌時唱片轉、把手轉、喇叭冒音符；「減少動態效果」或「家具的小動畫」關掉時只冒音符、不轉。
   - 娃娃靠近：放歌的時候，留聲機那一間醒著、站著的娃娃（自己的和來住的客人）一隻一隻跳過去圍成半圈，到了輕輕左右搖，偶爾冒一個音符。
     睡覺的、坐在家具上的、正被拖著的不動；放歌期間走進這一間的也會過去；蓋上蓋子以後照平常回家、散開。
     放歌的時候被玩家拖走的，就待在玩家放的地方，等下一次放歌再靠近。都只在記憶體（js/roam.js 的 RS），不存檔。
     裝置開了「減少動態效果」的話娃娃不移動（跟平常一樣）。 */
const PH_ID = 'phono', PH_KEY = 'xphono';
const PH_OFF = '市集收起來了，明年聖誕節再放給你聽。';
const PH_GOT = '送你一台木頭留聲機，放在客廳了';
const PH_PUT = 'xphono-put';   // 1203-95：已經自動擺過客廳一次（新送的、舊存檔補擺的都記），之後玩家收回去就不再擺
// 1203-97（2026-12-11 使用者：「留聲機的音樂撤下換成這個……每一首分開」）：十首都是使用者自己做的木頭音樂盒錄音，頭尾淡入淡出。
// 一首 1～3 MB，十首約 23 MB：只在點了那一首才載入（js/music.js 換 src），不預先抓
const PH_SONGS = [
  {k: 'white', src: 'audio/mbox_white_christmas.m4a', nm: '白色聖誕節', how: '木頭音樂盒'},
  {k: 'jingle', src: 'audio/mbox_jingle_bells.m4a', nm: '鈴兒響叮噹', how: '木頭音樂盒'},
  {k: 'rudolph', src: 'audio/mbox_rudolph.m4a', nm: '紅鼻子馴鹿', how: '木頭音樂盒'},
  {k: 'wonder', src: 'audio/mbox_winter_wonderland.m4a', nm: '冬季仙境', how: '木頭音樂盒'},
  {k: 'joy', src: 'audio/mbox_joy_to_the_world.m4a', nm: '普世歡騰', how: '木頭音樂盒'},
  {k: 'merry', src: 'audio/mbox_merry_little_christmas.m4a', nm: '祝你有個快樂的聖誕節', how: '木頭音樂盒'},
  {k: 'time', src: 'audio/mbox_christmas_time_is_here.m4a', nm: '聖誕時光到了', how: '木頭音樂盒'},
  {k: 'tree', src: 'audio/mbox_christmas_tree.m4a', nm: '聖誕樹', how: '木頭音樂盒'},
  {k: 'santa', src: 'audio/mbox_santa_claus.m4a', nm: '聖誕老人進城來', how: '木頭音樂盒'},
  {k: 'angels', src: 'audio/mbox_angels_on_high.m4a', nm: '天使歌唱在高天', how: '木頭音樂盒'}];
const phSeason = () => typeof xmOn === 'function' && xmOn();
const phNow = () => { const s = typeof music !== 'undefined' && music.boxNow ? music.boxNow() : null; return s && PH_SONGS.some(m => m.src === s) ? s : null; };

/* ---------- 樣子 ---------- */
// 一片花瓣（朝上，從喇叭中間往外），轉 45 度排一圈
const PH_PETAL = '<path d="M-3.4-5.2Q-8.6-15.8-.1-19.4Q8.6-15.8 3.4-5.2z" fill="#ecd3a8" stroke="#8a5a35" stroke-width="1.1" stroke-linejoin="round"/>'
  + '<path d="M-2.2-7.4Q-5.4-14.6 0-17.2Q5.4-14.6 2.2-7.4" fill="none" stroke="#c9a06c" stroke-width=".6"/>'
  + '<rect x="-.9" y="-13.6" width="1.8" height="1.8" fill="#6e4126"/>';
const PH_SCROLL = '<path d="M0 0q2.6-.2 2.6 2.2t-1.8 1.4q-1-.4-.4-1.2M0 0q-.2 2.6 2.2 2.6" fill="none" stroke="#8a5a35" stroke-width=".55" stroke-linecap="round"/>';
const PH_NOTE = c => `<g fill="${c}"><path d="M1.6 2.2V-3.6l3.4-1v5.4" fill="none" stroke="${c}" stroke-width=".8"/><ellipse cx=".8" cy="2.3" rx="1.25" ry=".9"/><ellipse cx="4.2" cy="1.2" rx="1.25" ry=".9"/></g>`;
Object.assign(FURN, {
  phono: {room: 'living', season: 'xphono', name: '木頭留聲機', vb: [64, 88], w: 20, svg: () => `
    <ellipse cx="31" cy="85" rx="22" ry="2.4" fill="#000" opacity=".08"/>
    <path d="M43 30.6V60" stroke="#8a5a35" stroke-width="3.6" stroke-linecap="round"/><path d="M43 30.6V60" stroke="#e2c391" stroke-width="2"/>
    <path d="M43 30.6Q39 26.6 33.6 26.2" fill="none" stroke="#8a5a35" stroke-width="3.4" stroke-linecap="round"/><path d="M43 30.6Q39 26.6 33.6 26.2" fill="none" stroke="#e2c391" stroke-width="1.8" stroke-linecap="round"/>
    <g transform="translate(26 24)">${[0, 45, 90, 135, 180, 225, 270, 315].map(a => `<g transform="rotate(${a})">${PH_PETAL}</g>`).join('')}
      <path d="M0-6.4L4.5-4.5 6.4 0 4.5 4.5 0 6.4-4.5 4.5-6.4 0-4.5-4.5z" fill="#c99a62" stroke="#8a5a35" stroke-width="1"/>
      <path d="M0-3.6L2.5-2.5 3.6 0 2.5 2.5 0 3.6-2.5 2.5-3.6 0-2.5-2.5z" fill="#7a4b2b"/><circle r="1.4" fill="#4a2c18"/></g>
    <g class="ph-nt" opacity="0" transform="translate(12 13)">${PH_NOTE('#8a5ab0')}</g><g class="ph-nt n2" opacity="0" transform="translate(33 9)">${PH_NOTE('#e8564a')}</g>
    <path d="M9 61.4h40l7-6.4H16z" fill="#f1dcb6" stroke="#8a5a35" stroke-width="1.2" stroke-linejoin="round"/>
    <path d="M49 61.4l7-6.4v20.6l-7 6.4z" fill="#d9b583" stroke="#8a5a35" stroke-width="1.2" stroke-linejoin="round"/>
    <rect x="9" y="61.4" width="40" height="20.6" fill="#ecd3a8" stroke="#8a5a35" stroke-width="1.2" stroke-linejoin="round"/>
    <g fill="#8a5a35"><rect x="9" y="64" width="2" height="3"/><rect x="9" y="71" width="2" height="3"/><rect x="9" y="77.4" width="2" height="2.8"/><rect x="47" y="64" width="2" height="3"/><rect x="47" y="71" width="2" height="3"/><rect x="47" y="77.4" width="2" height="2.8"/>
      <rect x="18" y="80" width="5" height="2"/><rect x="35" y="80" width="5" height="2"/><rect x="22" y="61.4" width="5" height="1.6"/><rect x="33" y="61.4" width="5" height="1.6"/></g>
    <rect x="13" y="65" width="32" height="13" rx="1" fill="none" stroke="#c9a06c" stroke-width=".7"/>
    <g transform="translate(14.2 66.2)">${PH_SCROLL}</g><g transform="translate(43.8 66.2) scale(-1 1)">${PH_SCROLL}</g><g transform="translate(14.2 76.8) scale(1 -1)">${PH_SCROLL}</g><g transform="translate(43.8 76.8) scale(-1 -1)">${PH_SCROLL}</g>
    <g transform="translate(32 58.2) scale(1 .3)"><circle r="13.6" fill="#c99a62" stroke="#8a5a35" stroke-width="2.4"/>
      <g class="ph-rec"><circle r="12" fill="#d9b07a"/><g fill="none" stroke="#a87a48" stroke-width="1.6"><circle r="10"/><circle r="7.6"/><circle r="5.2"/></g>
        <path d="M0-11.6A11.6 11.6 0 0 1 8.2-8.2" fill="none" stroke="#f6e3c2" stroke-width="2.4" stroke-linecap="round"/><circle r="2.8" fill="#e8564a"/><circle r="1" fill="#4a2c18"/></g></g>
    <circle cx="49.4" cy="57.6" r="1.6" fill="#c99a62" stroke="#8a5a35" stroke-width=".9"/>
    <path d="M49.4 57.6L40.6 59.2" stroke="#8a5a35" stroke-width="1.5" stroke-linecap="round"/><rect x="38.6" y="58.3" width="3.2" height="1.8" rx=".5" fill="#6e4126" transform="rotate(-10 40.2 59.2)"/>
    <circle cx="52.6" cy="68.6" r="1.5" fill="#6e4126"/>
    <g class="ph-crank"><circle cx="52.6" cy="68.6" r="6" fill="none"/><path d="M52.6 68.6l4.2 3.4" stroke="#4a3a30" stroke-width="1.5" stroke-linecap="round"/><rect x="55.6" y="71" width="2.6" height="4" rx="1.1" fill="#f1dcb6" stroke="#8a5a35" stroke-width=".8"/></g>`}
});
// 新風格（js/paper.js）用 PF 裡手畫的紙雕版；網址加 ?look=old 才是上面這份精細插圖版。paper.js 比這個檔早載入，所以在這裡換
if (window.PAPER && typeof PAPER.pf === 'function' && PAPER.pf(PH_ID)) FURN[PH_ID].svg = PAPER.pf(PH_ID);
if (typeof TRAY_SEASON !== 'undefined') TRAY_SEASON.xphono = '聖誕市集';
if (typeof SEASON_FURN !== 'undefined' && !SEASON_FURN.includes(PH_ID)) SEASON_FURN.push(PH_ID);
// 留聲機（還有 js/xgame.js 的蓋章本）比 js/main.js 晚定義，開始時擺在房間的被當成不認得的東西收著：現在放回去（js/room.js）
if (typeof roomUnquarantine === 'function') try { roomUnquarantine(); } catch (e) { console.info('[xphono]', e); }

/* ---------- 開市那天送一台，直接擺在客廳 ---------- */
// 1203-95（使用者：「我沒有收到音樂盒」——其實送到了，在收納架季節那一排，提示一閃就過）：
// 第一次送就擺在客廳窗戶左邊的地上（書櫃和電視中間，不擋門、不擋沙發）；那裡被擋住就找客廳空的地上。收納架照樣看得到、能收回去。
// 已經送過但每一間都沒擺的舊存檔：上線後第一次進來補擺一次（S.season 記 PH_PUT），之後玩家自己收回去就不再擺。去朋友家（VISIT）不動。
const PH_SPOTS = [[31, 66], [29, 68], [33, 64], [26, 72], [50, 92], [34, 94], [20, 90], [80, 90], [30, 82], [70, 82], [50, 80]];
function phHomeSpot(L){   // 跟下面娃娃圍過來站的 phSpot 不同
  const box = (it) => { const [w] = sizeOf(it); return [it.x - w / 2, it.x + w / 2]; };
  for (const [x, y] of PH_SPOTS){
    const me = {kind: 'furn', id: PH_ID, x, y}, [a0, a1] = box(me);
    const hit = L.some(o => {
      if (o.sit) return false;
      if (o.kind === 'furn'){ const f = FURN[o.id]; if (!f || f.wall || f.floor) return false; }
      const [b0, b1] = o.kind === 'doll' ? [o.x - 5, o.x + 5] : box(o);
      return a0 < b1 - 1 && b0 < a1 - 1 && Math.abs(o.y - y) < (o.kind === 'doll' ? 6 : 9);
    });
    if (!hit) return [x, y];
  }
  return PH_SPOTS[0];
}
const phPlaced = () => RIDS.some(r => home[r] && home[r].items.some(i => i.kind === 'furn' && i.id === PH_ID));
function phPut(){
  const L = home.living && home.living.items; if (!L || L.length >= 300 || phPlaced()) return false;
  const [x, y] = phHomeSpot(L);
  const it = {uid: uid++, kind: 'furn', id: PH_ID, x, y, sit: null, seat: 0};
  L.push(it);
  if (typeof newFurnDel === 'function') newFurnDel(PH_ID);
  if (roomId === 'living' && typeof render === 'function') render();
  return true;
}
// 提示停久一點（平常的 toast 1.4 秒就收）：封面還開著就等封面收起來；停的這 4.5 秒裡別的提示（里程碑、季節）排在後面，一則一則接著出
// 玩家自己點了東西（真的手指、滑鼠、鍵盤）就不再擋：那是玩家做的事的回應，要馬上看到
let phHold = 0, phQ = [];
const phRawToast = toast;
toast = function(m){ if (Date.now() < phHold){ phQ.push(m); return; } return phRawToast.apply(this, arguments); };
['pointerdown', 'keydown'].forEach(t => document.addEventListener(t, e => { if (e.isTrusted && phHold) phHold = 0; }, true));
function phToast(msg){
  const go = () => {
    const c = $('#cover'); if (c && !c.hidden){ setTimeout(go, 700); return; }
    phHold = Date.now() + 4500;
    phRawToast(msg); clearTimeout(toastT); toastT = setTimeout(() => $('#toast').classList.remove('on'), 4500);
    setTimeout(function next(){ if (Date.now() < phHold) return; const m = phQ.shift(); if (m === undefined) return; phRawToast(m); if (phQ.length) setTimeout(next, 1900); }, 4600);
  };
  go();
}
function phGrant(){
  try {
    if (VISIT || !phSeason() || !Array.isArray(S.season)) return;
    if (!S.season.includes(PH_KEY)){
      S.season.push(PH_KEY);
      const got = !FURN_OWN[PH_ID];
      if (got){ FURN_OWN[PH_ID] = 1; if (typeof newFurnAdd === 'function') newFurnAdd(PH_ID); }
      if (!S.season.includes(PH_PUT)){ phPut(); S.season.push(PH_PUT); }
      save();
      if (got){
        if (typeof renderTray === 'function') renderTray();
        phToast(PH_GOT);
      }
      return;
    }
    // 舊存檔：送過、沒擺過（1203-92～94 只放進收納架）
    if (!S.season.includes(PH_PUT) && FURN_OWN[PH_ID]){
      const put = phPut();
      S.season.push(PH_PUT);
      save();
      if (put){ if (typeof renderTray === 'function') renderTray(); phToast('木頭留聲機放在客廳了，點一下就會放歌'); }
    }
  } catch (e) { console.info('[xphono] 這次沒送', e); }
}

/* ---------- 點了：選歌 ---------- */
function phOpen(){
  if (typeof music === 'undefined' || !music.boxPlay) return;
  const now = phNow(), m0 = PH_SONGS.find(m => m.src === now);
  openSheet(`<div class="hd"><span>木頭留聲機</span></div><div class="ph-sh">
    <div class="ph-songs">${PH_SONGS.map(m => `<button type="button" class="btn${now === m.src ? ' y' : ''}" data-phs="${m.k}" aria-pressed="${now === m.src}">${m.nm}<small>${now === m.src ? '♪ 正在放' : m.how}</small></button>`).join('')}</div>
    ${m0 ? '<div class="ml-ft"><button type="button" class="btn" data-phs="stop">蓋上蓋子</button></div>' : ''}</div>`);
  const y = document.querySelector('#sheet .ph-songs .btn.y'); if (y && y.scrollIntoView) try { y.scrollIntoView({block: 'nearest'}); } catch (e) {}
}
$('#sheet').addEventListener('click', e => {
  const b = e.target.closest('[data-phs]'); if (!b || typeof music === 'undefined') return;
  const k = b.dataset.phs, m = PH_SONGS.find(x => x.k === k);
  if (k === 'stop') music.boxStop(); else if (m && phSeason()) music.boxPlay(m.src); else return;
  phSync(); phOpen();
});
{ const prev = typeof onFurnTap === 'function' ? onFurnTap : null;
  onFurnTap = function(it){
    if (it && it.id === PH_ID && !VISIT){ if (phSeason()) phOpen(); else toast(PH_OFF); return true; }
    return prev ? prev(it) : false;
  }; }

/* ---------- 放歌的樣子：留聲機在動、娃娃靠過去 ---------- */
let phSess = 0, phWas = false;
const phOn = () => !VISIT && !!phNow() && phSeason();
const phHere = () => (typeof items !== 'undefined' ? items.find(i => i.kind === 'furn' && i.id === PH_ID) : null);
const phEl = it => (it.guest ? elFor(it) : room.querySelector(`.it[data-u="${it.uid}"]`));
function phPaint(){
  const on = phOn();
  room.querySelectorAll('.it').forEach(el => { const it = items.find(i => String(i.uid) === el.dataset.u); if (it && it.kind === 'furn' && it.id === PH_ID) el.classList.toggle('ph-on', on); });
}
// 圍成半圈的位置：留聲機左右兩邊、斜前、斜後，正前面留給玩家看（九隻才排到正前面外圈）；角度 0 是右邊、90 是前面；x、y 跟家具一樣是地板上的百分比
const PH_SLOT = [[180, 1], [0, 1], [156, 1], [24, 1], [206, 1], [-26, 1], [166, 1.6], [14, 1.6], [90, 1.75]];
function phSpot(f, k){
  const [a, r] = PH_SLOT[k % PH_SLOT.length], t = a * Math.PI / 180;
  return [Math.max(8, Math.min(92, f.x + Math.cos(t) * 23 * r)), Math.max(60, Math.min(94, f.y + Math.sin(t) * 9 * r + 1))];
}
function phLeave(it, st){
  st.ph = null; st.phK = null;
  const el = phEl(it); if (el) el.classList.remove('ph-sway');
}
// 不停放歌了（蓋上蓋子、換回市集的音樂）：搖的停下來，下一個動作是回家（js/roam.js 的 trips），照平常散開
function phScatter(){
  const now = Date.now();
  roamDolls().forEach(it => { const st = RS[it.uid]; if (!st || !st.ph) return; phLeave(it, st); st.trips = st.tripMax || 3; st.next = now + rnd(.6, 3.5) * 1000; });
}
function phSync(){
  // 1203-97：音樂盒放的不是現在這十首（舊版的〈平安夜〉〈聖母頌〉檔案拿掉了）：當作沒在放，換回市集的音樂
  try { const b = typeof music !== 'undefined' && music.boxNow ? music.boxNow() : null; if (b && !PH_SONGS.some(m => m.src === b)) music.boxStop(); } catch (e) {}
  const on = phOn();
  if (on && !phWas) phSess++;
  if (!on && phWas) phScatter();
  phWas = on;
  phPaint();
}
const phNoteUp = el => {
  if (!el || el.querySelector('.ph-pop')) return;
  const n = document.createElement('span'); n.className = 'ph-pop'; n.setAttribute('aria-hidden', 'true');
  n.innerHTML = `<svg viewBox="-1 -6 8 10">${PH_NOTE(Math.random() < .5 ? '#8a5ab0' : '#e8564a')}</svg>`;
  el.appendChild(n); setTimeout(() => n.remove(), 2200);
};
// 這一隻現在要不要去留聲機旁邊：回 true 就是這一輪由這裡決定（js/roam.js 的 roamAct 前面接一層）
function phAct(it, st, canMove){
  if (!phOn()){ if (st.ph) phLeave(it, st); return false; }
  const f = phHere();
  if (!f || REDUCE) return false;
  if (st.phNo === phSess) return false;                        // 這次放歌被拖走了：待在玩家放的地方
  if (it.sit || st.sit !== null) return false;                  // 坐在家具上的不動
  if (typeof duoT !== 'undefined' && duoT && (duoT.a === it || duoT.b === it)) return false;   // js/duo.js 正在塞的那兩隻
  if (typeof skitOn !== 'undefined' && skitOn) return false;
  if (st.ph === 'at'){
    // 還在留聲機旁邊才搖（被叫回家、留聲機被搬走了，就重新排）
    const [px, py] = roamPos(it), [sx, sy] = phSpot(f, st.phK || 0);
    if (Math.hypot(px - sx, py - sy) < 3){
      const el = phEl(it); if (el && !el.classList.contains('ph-sway')) el.classList.add('ph-sway');
      if (Math.random() < .35) phNoteUp(el);
      return true;
    }
    phLeave(it, st);
  }
  if (st.ph === 'go'){ if (st.busy) return true; phLeave(it, st); }   // 半路被打斷：重新排
  if (!canMove) return true;                                    // 同時在跳的滿了：等一下再過去，先不做別的
  const used = new Set(roamDolls().filter(o => o !== it && RS[o.uid] && RS[o.uid].phK !== null && RS[o.uid].phK !== undefined).map(o => RS[o.uid].phK));
  let k = 0; while (used.has(k) && k < PH_SLOT.length * 2) k++;
  const [x, y] = phSpot(f, k);
  st.ph = 'go'; st.phK = k; st.trips = 0;
  const me = phSess;
  roamFree = true;
  try { roamHopTo(it, x, y, () => { if (st.ph === 'go' && phSess === me && phOn()){ st.ph = 'at'; const el = phEl(it); if (el) el.classList.add('ph-sway'); } else phLeave(it, st); }); }
  finally { roamFree = false; }
  if (!st.busy && st.ph === 'go') phLeave(it, st);             // 沒跳成（客人還沒畫出來）
  return true;
}
{ const prev = roamAct; roamAct = function(it, st, canMove){
    try { if (phAct(it, st, canMove)) return; } catch (e) { console.info('[xphono] 娃娃這次沒過去', e); }
    return prev.apply(this, arguments);
  }; }
// 放歌的時候被玩家拖走：待在放下的地方，這次不再過去
roamDropped.push(it => { const st = RS[it.uid]; if (phOn() && st){ st.phNo = phSess; phLeave(it, st); } else if (st && st.ph) phLeave(it, st); });
// 房間重畫（換房間、擺家具）：留聲機的樣子跟著；搖的那幾隻照記憶體裡的畫回去
{ const prev = render; render = function(){ const r = prev.apply(this, arguments); try { phPaint(); roamDolls().forEach(it => { const st = RS[it.uid], el = phEl(it); if (el) el.classList.toggle('ph-sway', !!st && st.ph === 'at'); }); } catch (e) {} return r; }; }
setInterval(() => { phSync(); phGrant(); }, 1000);
phGrant(); phSync();
