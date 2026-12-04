/* 明信片（第五版）：拍照的預覽畫面多一顆「寄給朋友」。
   - 選一個朋友、寫一句話（自己打字，80 字以內），寄出。一天最多寄 3 張。
   - 不傳圖片檔。傳的是那一間房間的擺法（哪一間、壁紙地板、每件家具和娃娃的位置、娃娃穿什麼、白天還是晚上），
     朋友那邊照這份擺法把房間擺出來（跟去朋友家同一套畫法），要存成圖片時用拍照的同一段程式畫。
   - 朋友的信箱最上面多一張明信片：點「看明信片」看那間房間，下面是背面：寫的話、名字和日期。可以「存成圖片」。
   - 信箱裡留最近 10 張，舊的自動收掉；也可以自己收掉。
   不懲罰、不催人：明信片不會過期，沒看也不會怎樣。
   別人打的字和名字一律走 txSlot（textContent）。
   雲端：nestCards/{自動編號} = {from, fromName, to, snap 或 tv, msg, t}。收的人打開時抄進自己的存檔，再刪雲端那筆。
   旅行明信片寄一份給朋友（2026-11-28 第二批 04a）：信箱、旅行相簿的大圖多一顆「寄一份給朋友」（js/travel.js 的 tvSendBtn），
     一樣走這裡選朋友、寫一句話、共用一天 3 張。寄的不是房間，是 tv = {p:地方, c:第幾張, ds:'娃娃+娃娃', k:'pc' 或 'pic'（合照）}，
     snap、tv 二選一（firestore.rules 的 okCardFace）。收的人放在信箱「明信片」和「朋友家」，打開就在信箱裡展開（js/mail.js 的 mailTvRow），
     正面照這份自己畫，背面只有寄的人寫的話。
   存檔（都放在 S.mail 裡）：pc = [{id, w:名字, t:'日期', msg, snap 或 tv, r:看過}]（最多 CARD_KEEP 張，而且全部加起來不超過 CARD_BYTES，見 cardTrim）、pcd = [抄過的編號]（最多 40 個）、pcn = {d:'日期', n:今天寄了幾張} */
const CARD_DAY = 3, CARD_KEEP = 30, CARD_LEN = 80;   // CARD_KEEP：2026-11-27 從 10 提到 30（跟 js/account.js 合併那邊一樣），「全部都留」做好之前先這樣
const CARD_BYTES = 250000;   // 收到的明信片全部序列化後最多這麼大（整份存檔上限 1 MiB，明信片帶房間快照，不能讓它佔太多）
const cardBytes = pc => { const s = JSON.stringify(pc); try { return new TextEncoder().encode(s).length; } catch (e) { return s.length * 3; } };
// 整理收到的明信片：超過張數就丟最舊的；還是太大，從最舊、看過的開始拿掉，沒看過的不拿。有動到就回 true
function cardTrim(m){
  if (typeof keepLater === 'function'){ keepLater(); return false; }   // 全部都留（js/keep.js）：不丟，超過的由它搬走
  let ch = false;
  if (m.pc.length > CARD_KEEP){ m.pc.length = CARD_KEEP; ch = true; }
  while (m.pc.length && cardBytes(m.pc) > CARD_BYTES){
    let j = -1;
    for (let x = m.pc.length - 1; x >= 0; x--) if (m.pc[x] && m.pc[x].r){ j = x; break; }
    if (j < 0) break;
    m.pc.splice(j, 1); ch = true;
  }
  return ch;
}
const CARD_ICON = '<svg viewBox="0 0 24 24"><rect x="2.5" y="5" width="19" height="14" rx="2.5" fill="currentColor"/><rect x="14.5" y="7.5" width="4.5" height="5" rx=".8" fill="#fff"/><path d="M5.5 10h6M5.5 13h6M5.5 16h4" stroke="#fff" stroke-width="1.5" stroke-linecap="round"/></svg>';
let cardDraft = null, cardBusy = false, cardView = null;

function cardMail(){ const m = mailInit(); m.pc = m.pc || []; m.pcd = m.pcd || []; if (!m.pcn || m.pcn.d !== todayStr()) m.pcn = {d: todayStr(), n: 0}; return m; }
/* FIX-03：一張明信片的時間 {s 寄出, r 收到, v 看過}。舊的沒有 ws：h 是朋友寄出那一刻（上面），算寄出；收到不知道 */
function cardWhenW(c){
  const w = {s: whenOk(c.ws) ? c.ws : {t: c.t, h: c.h}, r: whenOk(c.wr) ? c.wr : null};
  if (c.r) w.v = whenSeenAt(c.r);
  return w;
}
// 列表那一行：收到的那一刻；舊的照原本的日期＋時間
const cardWhenOf = c => (whenOk(c.wr) ? whenFmt(c.wr) : mailWhen(c.t, c.h));
const cardUnread = () => (S.mail && S.mail.pc ? S.mail.pc.filter(c => !c.r).length : 0);
// 現在這間房間的擺法（按下快門那一刻）
function cardSnap(){
  const r = cur(), look = {};
  r.items.forEach(i => { if (i.kind === 'doll' && S.look && S.look[i.id]) look[i.id] = S.look[i.id]; });
  // 照畫面上看得到的：這一間出門去別間串門子的不放（js/roam2.js 的 rvOut）
  const its = r.items.filter(i => !(i.kind === 'doll' && typeof rvOut === 'function' && rvOut(i)));
  const snap = JSON.parse(JSON.stringify({rid: roomId, room: {wall: r.wall, floor: r.floor, items: its, ...(r.light === false ? {light: false} : {})}, look, night: isNight()}));
  let u = Math.max(0, ...snap.room.items.map(i => +i.uid || 0)) + 1000;
  // 從別間來串門子的（js/roam2.js）：是自己的娃娃，衣服照自己的
  if (typeof RV !== 'undefined' && !VISIT) Object.values(RV).forEach(v => {
    if (v.to !== roomId || !SPR[v.id]) return;
    snap.room.items.push({uid: u++, kind: 'doll', id: v.id, x: Math.round(v.x), y: Math.round(v.y), sit: null, seat: 0});
    if (S.look && S.look[v.id]) snap.look[v.id] = JSON.parse(JSON.stringify(S.look[v.id]));
  });
  // 來過夜的客人（js/stay.js，只會在客廳）：當成一隻娃娃放進去，位置照現在畫面上的、衣服帶在那一筆上（look），
  // 收到的人打開就看得到自己的娃娃在你家。格式還是「一間房間的東西」，規則不用改
  if (typeof stGuests !== 'undefined' && roomId === 'living' && !VISIT){
    room.querySelectorAll('.gst.st-guest').forEach(el => {
      const g = stGuests.find(x => String(x.id) === el.dataset.pu); if (!g || !SPR[g.doll]) return;
      // 坐在家具上的客人：快照裡也坐著（家具的 uid 跟畫面上一樣）；那一格已經有別隻就站著
      const it = typeof stIts !== 'undefined' ? stIts[g.id] : null;
      const sit = it && it.sit && snap.room.items.some(o => o.uid === it.sit && o.kind === 'furn') && !snap.room.items.some(o => o.kind === 'doll' && o.sit === it.sit && o.seat === it.seat) ? it.sit : null;
      snap.room.items.push({uid: u++, kind: 'doll', id: g.doll, x: Math.round(parseFloat(el.style.left) || +g.x || 50), y: sit ? Math.round(it.y) : Math.round(+g.y || 85), sit, seat: sit ? it.seat : 0, look: stayLook(g.look), gn: sText(g.fromName, 12) || ''});
    });
  }
  return snap;
}

/* ---------- 寄 ---------- */
// tv：寄的是旅行明信片（js/travel.js），不是房間。沒登入也打開，畫面上就是「還沒有好友」那一句
function cardCompose(snap, tv){
  cardDraft = {snap: tv ? null : snap, tv: tv || null, to: null, msg: '', friends: sNet() ? null : []};
  cardPaint();
  if (!sNet()) return;
  sNet().friends().then(l => { if (cardDraft){ cardDraft.friends = l || []; if ($('#sheet .pc-box')) cardPaint(); } }).catch(() => { if (cardDraft){ cardDraft.friends = []; if ($('#sheet .pc-box')) cardPaint(); } });
}
function cardPaint(){
  const d = cardDraft; if (!d) return;
  const left = CARD_DAY - cardMail().pcn.n;
  let body;
  if (left <= 0) body = `<p class="al-em">今天寄了 ${CARD_DAY} 張，明天再寄。</p>`;
  else if (!d.friends) body = '<p class="al-em">找好友中……</p>';
  else if (!d.friends.length) body = '<p class="al-em">還沒有好友。在帳號那裡輸入朋友的好友碼，加了之後就能寄。</p>';
  else body = `<div class="al-sec">寄給誰</div>
    <div class="ng-chips">${d.friends.map((f, i) => f.hasMe === false
      ? `<button class="ng-chip off" disabled aria-label="還沒加你為好友，不能寄">${txSlot(sText(f.name, 12))}</button>`
      : `<button class="ng-chip ${d.to === f.uid ? 'on' : ''}" data-pcf="${i}" aria-pressed="${d.to === f.uid}">${txSlot(sText(f.name, 12))}</button>`).join('')}</div>
    ${d.friends.some(f => f.hasMe === false) ? '<small class="bk-note">灰色的朋友還沒加你為好友，等他加你之後才能寄給他。</small>' : ''}
    <div class="al-sec">寫一句話</div>
    <input class="tx-in pc-in" type="text" maxlength="${CARD_LEN}" placeholder="想跟朋友說的話" aria-label="明信片上的話，${CARD_LEN} 字以內">
    <small class="bk-note">${d.tv ? (d.tv.q ? '寄的是這張明信片的副本：照片、原本寫的話和日期都會帶過去，你寫的這句另外寫在下面。' : '寄的是這張明信片的正面，背面只有你寫的這句話。') + '只有收到的朋友看得到。' : '明信片上是剛剛拍的這間房間。只有收到的朋友看得到。'}</small>`;
  const ok = left > 0 && d.friends && d.friends.length;
  openSheet(`<div class="hd">${CARD_ICON}<span>寄明信片</span>${left > 0 ? `<small class="pc-left">今天還能寄 ${left} 張</small>` : ''}</div><div class="pc-box">${body}</div>
    ${ok ? `<div class="ml-ft"><button class="btn y" data-pc="send" ${d.to ? '' : 'disabled'}>寄出</button></div>` : ''}`);
  const inp = $('#sheet .pc-in');
  if (inp){ inp.value = d.msg; inp.oninput = () => { d.msg = inp.value; }; }
  evOpen = false; alOpen = false;
}
async function cardSend(){
  const d = cardDraft, net = sNet();
  if (!d || !net || cardBusy || !d.to || cardMail().pcn.n >= CARD_DAY) return;
  cardBusy = true;
  const f = (d.friends || []).find(x => x.uid === d.to);
  if (!f || f.hasMe === false){ cardBusy = false; return; }
  try {
    // FIX-04：副本多帶 pz（姿勢）、q（原本的故事）、at（原本的時間）。規則還沒發布會擋（permission-denied，雲端什麼都沒寫），就拿掉這三格再寄一次，不會變兩張
    const send = tv => net.cardSend({to: d.to, ...(tv ? {tv} : {snap: d.snap}), msg: sText(d.msg, CARD_LEN), fromName: net.me.name});
    let cid;
    try { cid = await send(d.tv); }
    catch (e) {
      const base = d.tv && cardTvBase(d.tv);
      if (!(e && e.code === 'permission-denied' && base && Object.keys(base).length < Object.keys(d.tv).length)) throw e;
      cid = await send(base);
    }
    // 朋友回這張時，回信下面寫得出你寫了什麼（js/letter.js）；c、tv：這張的編號、分出去的是哪一張旅行明信片，留言串用（js/thread.js）
    if (typeof letterWrote === 'function') letterWrote('pc', d.to, d.msg, {c: typeof cid === 'string' ? cid : '', tv: d.tv || null, s: !d.tv && d.snap && typeof thPack === 'function' ? thPack(d.snap) : ''});   // s：房間縮圖（1203-25）
    cardMail().pcn.n++; save();
    cardDraft = null; $('#sheet').hidden = true;
    toast(d.tv ? '寄出去了' : `明信片寄給${sText(f && f.name, 12) || '朋友'}了`);
  } catch (e) { sQuiet('card', e); toast(sErr(e)); }
  cardBusy = false;
}

/* ---------- 收 ---------- */
// 朋友那份擺法：格式不對的不收；裡面的家具、娃娃到要畫的時候再用 visitClean 濾
// 旅行明信片（tv）：長度照規則的 okTvSnap；地方、卡片、娃娃這台認不認得，到畫的時候再看（不認得就寫要更新遊戲）
const cardTvOk = t => !!(t && typeof t === 'object' && typeof t.p === 'string' && t.p.length >= 1 && t.p.length <= 20 && Number.isInteger(t.c) && t.c >= 0 && t.c <= 50
  && typeof t.ds === 'string' && t.ds.length >= 1 && t.ds.length <= 120 && (t.k === 'pc' || t.k === 'pic'));
const cardTvBase = t => ({p: t.p, c: t.c, ds: t.ds, k: t.k});
/* FIX-04（2026-12-03）副本保留原本那張：pz 姿勢的號碼（js/tvpose.js）、q 原本的故事（信的代號那幾格：d 誰寫的、l 第幾句、w 跟誰、u 兩隻一起那句、f 全家、g 紀念合照）、
   at 原本寄到／拍照的時間（UTC 毫秒）。三格都可以沒有（舊版寄的、相簿收集那一格）。長度照規則的 okTvSnap */
const CARD_Q_RE = /^[a-z0-9=;.-]{1,120}$/;
const cardTvOf = t => Object.assign(cardTvBase(t), Number.isInteger(t.pz) && t.pz >= 1 && t.pz <= 99999 ? {pz: t.pz} : {},
  typeof t.q === 'string' && CARD_Q_RE.test(t.q) ? {q: t.q} : {}, Number.isInteger(t.at) && t.at > 0 ? {at: t.at} : {});
function cardOk(c){
  if (c && c.tv) return !c.snap && cardTvOk(c.tv);
  const s = c && c.snap;
  return !!(s && typeof s === 'object' && s.room && typeof s.room === 'object' && Array.isArray(s.room.items) && s.room.items.length <= 300);
}
async function cardRefresh(redraw){
  const net = sNet(); if (!net || VISIT) return;
  let list;
  try { list = await net.cardsTo(); } catch (e) { sQuiet('card', e); return; }
  const m = cardMail();
  let changed = false;
  list.sort((a, b) => (a.t || 0) - (b.t || 0)).forEach(c => {
    if (!c || typeof c.id !== 'string') return;
    if (!m.pcd.includes(c.id) && cardOk(c)){
      // h：收到的時間，用朋友寄出的那一刻（js/mail.js 的 mailWhen 畫成「11月27日 20:58」，2026-11-27 以前的沒有）
      // FIX-03（2026-12-03）：ws 寄出、wr 收到，UTC 毫秒（js/when.js）。只放主存檔；搬去舊明信片時 js/keep.js 的 keepCard 不帶（規則的白名單沒有這兩格），那邊照舊用 t、h
      m.pc.unshift({id: c.id, w: sText(c.fromName, 12) || '朋友', t: ngDay(c.t), h: mailHmOf(c.t || Date.now()), ...(whenOk(c.t) ? {ws: c.t} : {}), wr: whenNow(), msg: sText(c.msg, CARD_LEN), ...(c.tv ? {tv: cardTvOf(c.tv)} : {snap: c.snap}), r: 0, ...(typeof c.from === 'string' && /^[\w-]{1,64}$/.test(c.from) ? {u: c.from} : {})});   // u：寄的人的帳號，用來對「我的娃娃是不是正住在他家」
      m.pcd.push(c.id); if (m.pcd.length > 40) m.pcd.splice(0, m.pcd.length - 40);
      changed = true;
    }
    // 抄好了：等自己的存檔上了雲端才刪雲端那筆（js/social.js sAfterSave）；格式不對的直接刪
    if (m.pcd.includes(c.id)) sAfterSave(() => net.cardDel(c.id)); else net.cardDel(c.id).catch(e => sQuiet('card', e));
  });
  if (cardTrim(m)) changed = true;
  if (changed){ save(); mailBadge(); if (redraw && !$('#sheet').hidden && $('#sheet .ml-box')) openMail(true); }
}
// 信箱最上面那一區
function cardSection(){
  const pc = (S.mail && S.mail.pc) || [];
  return pc.map((c, i) => `<div class="ml pc ${c.r ? '' : 'unread'}">
    <div class="ml-hd"><span class="pc-st">${CARD_ICON}</span><span><b>${txSlot(c.w)}寄來的明信片</b><small>${cardWhenOf(c)}</small>${c.msg ? `<i>${txSlot(c.msg)}</i>` : ''}</span></div>
    <div class="ml-ft"><button class="btn y sm" data-pc="open" data-i="${i}">看明信片</button><button class="btn sm" data-pc="del" data-i="${i}">丟掉</button></div></div>`).join('');
}
function cardOpen(i){ cardShow(cardMail().pc[i]); }
// old：這一張不在主存檔裡，是從舊的那邊讀回來的（js/keep.js）
function cardShow(c, old){
  if (!c || VISIT) return;
  // 旅行明信片：不用擺房間，在信箱裡展開那一張（紀念冊、朋友面板點到的也走這裡）
  if (c.tv){ if (typeof mailOpenTv === 'function') mailOpenTv(c, old); return; }
  if (!c.snap || !c.snap.room){ toast('這張明信片打不開'); return; }   // 壞掉的資料：不要整個卡住
  if (!old && whenSeen(c)){ save(); mailBadge(); }
  const s = c.snap, rid = RIDS.includes(s.rid) ? s.rid : 'living';
  // 借「去朋友家」那一套把房間擺出來：三間都放同一份，只看得到這一間
  const v = visitClean({home: Object.fromEntries(RIDS.map(r => [r, s.room])), look: s.look});
  visitBack = roomId;
  VISIT = {name: c.w, uid: '', home: v.home, look: v.look, card: true, night: !!s.night};
  cardView = c;
  screen.classList.add('visiting', 'incard');
  setPage('room');
  roomId = rid;
  load();
  // 這一頁要一眼看得出是「朋友寄來的一張明信片」（2026-11-27 使用者說看不懂）：
  // 最上面一行標題；房間縮小、畫成有白邊的卡片放在暗掉的背景中間（css 的 .incard）；
  // 背面有寫字才畫橫線紙，沒寫就一行淡淡的小字；三顆鈕：丟掉這張（最淡、要按兩次）｜存到手機｜看完了
  let top = document.getElementById('pcTop');
  if (!top){ top = document.createElement('div'); top.id = 'pcTop'; top.className = 'pc-top'; screen.appendChild(top); }
  // 自己有一隻娃娃正住在寄的人家、而且那一隻真的在這張裡面：多一行小字。用自己這邊的借住紀錄（js/stay.js 的 stayOut）對帳號，
  // 不比名字；舊的明信片沒有記寄的人是誰，判斷不出來就不顯示
  const so = typeof stayOut === 'function' ? stayOut() : null;
  const mine = so && c.u && so.to === c.u && s.room.items.some(i => i && i.kind === 'doll' && i.id === so.d && i.gn !== undefined) ? so.d : '';
  top.innerHTML = `<b>${txSlot(c.w)}寄來的明信片</b><small class="pc-when">${whenLine(cardWhenW(c), 'srv')}</small>${mine ? `<small class="pc-mine">你家的${DOLL_NAME[mine]}也在裡面喔</small>` : ''}`;
  // 留言串（js/thread.js）：背面下面接著列回信、直接打字回；有留言串就不用另外那顆「回信」
  const th = typeof thHTML === 'function' ? thHTML(c.id, {skipRoot: true}) : '';
  const bar = $('#vbar'), re = !th && typeof letterOfCard === 'function' && sNet() ? letterOfCard(c) : null;
  bar.innerHTML = `${c.msg ? `<div class="pc-back"><p class="pc-msg">${txSlot(c.msg)}</p></div>` : '<p class="pc-none">這張沒有寫字。</p>'}${th}
    <div class="vb-row pc-row${re ? ' pc-4' : ''}"><button class="btn pc-del">丟掉這張</button><button class="btn pc-save">存到手機</button>${re ? '<button class="btn pc-re">回信</button>' : ''}<button class="btn y vb-home">看完了</button></div>`;
  bar.classList.toggle('has-th', !!th);
  bar.querySelector('.vb-home').onclick = cardClose;
  // 回信（js/letter.js）：先關掉明信片，寫信那一頁的「返回」、寄完都回原本要回的地方
  if (re) bar.querySelector('.pc-re').onclick = () => cardClose(back => letterOpen(re, back));
  // 丟掉：按兩次才真的丟（第一次只是問，三秒沒按就變回來），丟了就沒有了
  const del = bar.querySelector('.pc-del');
  del.onclick = () => {
    if (!del.dataset.sure){ del.dataset.sure = '1'; del.textContent = '真的要丟掉嗎？再按一次'; setTimeout(() => { if (del.isConnected){ delete del.dataset.sure; del.textContent = '丟掉這張'; } }, 3000); return; }
    const m = cardMail(), k = m.pc.indexOf(c);
    if (k >= 0) m.pc.splice(k, 1);
    if (typeof keepCardGone === 'function') keepCardGone(c.id, !!old);   // 舊的那邊（這台裝置、雲端）也要刪，不然會又跑回來
    save(); mailBadge();
    cardClose();
    toast('這張明信片丟掉了');
  };
  bar.querySelector('.pc-save').onclick = async () => {
    let shot = null;
    try { shot = await photoShoot(); } catch (e) { sQuiet('card', e); }
    if (shot) photoPreview(shot); else toast('沒拍成，再試一次');
  };
  bar.hidden = false;
}
// then：關掉之後不直接回去，把「回去」交給它（回信要先開寫信那一頁）。.vb-home 的 onclick 會傳 event 進來，不是函式就照舊
function cardClose(then){
  if (!cardView) return;
  cardView = null;
  screen.classList.remove('incard');
  $('#vbar').classList.remove('has-th');
  const top = document.getElementById('pcTop'); if (top) top.remove();
  visitClose();
  // 從信箱點開的回信箱（留在原本那一類）；其他的照舊回朋友面板（js/friend.js）
  let back;
  if (typeof tvFrBack !== 'undefined' && tvFrBack){ tvFrBack = false; back = () => tvAlbumOpen(); }   // 從旅行相簿「朋友寄的」點開的回相簿（js/travel.js）
  else if (typeof mailCardBack !== 'undefined' && mailCardBack){ mailCardBack = false; back = () => openMail(); }
  else if (typeof frOpen === 'function' && typeof sNet === 'function' && sNet()) back = () => frOpen('in');
  else back = () => openMail();
  if (typeof then === 'function') then(back); else back();
}
$('#sheet').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.pcf !== undefined && cardDraft && cardDraft.friends){ const f = cardDraft.friends[+b.dataset.pcf]; if (f){ cardDraft.to = f.uid; cardPaint(); } return; }
  const a = b.dataset.pc; if (!a) return;
  if (a === 'send') cardSend();
  else if (a === 'open') cardOpen(+b.dataset.i);
  else if (a === 'del'){ const m = cardMail(), c = m.pc[+b.dataset.i]; m.pc.splice(+b.dataset.i, 1); if (c && typeof keepCardGone === 'function') keepCardGone(c.id, false); save(); mailBadge(); openMail(true); }
});
addEventListener('nestnet', () => cardRefresh(true));
document.addEventListener('visibilitychange', () => { if (!document.hidden) cardRefresh(true); });
setInterval(() => { if (!document.hidden) cardRefresh(true); }, 5 * 60000);
