/* 回信（2026-11-27，規格：薯餅小窩/回信_規格.md 第 3 節）
   朋友送來的娃娃的信、過夜的日記、朋友寄的明信片、朋友寫來的信，下面都有一顆「回信」，可以寫一段字寄回去。只有字，100 字以內。
   - 雲端：nestLetters/{自動編號} = {from, fromName, to, msg, re, d, t}（firestore.rules）。收的人打開時抄進信箱（S.mail.l），等存檔上了雲端再刪雲端那筆。
   - 抄進信箱的樣子：`{娃娃}.re.0#w=名字;u=寄的人;x=寫的字;rt=回哪一種;rd=哪一隻;id=編號`，放在「朋友家」那一類（js/mail.js）。
   - 收過的編號記在 S.mail.led（最多 40 個），一天寄給同一個朋友幾封記在 S.mail.lsn = {d: 日期, u: {帳號: 封數}}，一天最多 5 封。
   - 換行會被 sText 換成空白（跟明信片、訪客簿一樣）。
   - 寄的、收的都記進紀念冊（js/memo.js 的 letterOut、letterIn），朋友面板也列得到（js/friend.js）。
   要放在 friend.js 後面、keep.js 前面載入。 */
const LT_LEN = 100, LT_DAY = 5, LT_KEEP = 40;
const LT_RE = ['gift', 'trip', 'pc', 're'];
let ltFriends = null, ltCur = null, ltBusy = false, ltPull = false, ltN = 0;
const ltMap = new Map();   // 畫面上的回信鈕 → {t: 要寄給誰、回哪一封, back: 看完、寄完回哪裡}
const ltUid = s => typeof s === 'string' && /^[\w-]{1,64}$/.test(s);
// 留言串的編號 rc（js/thread.js）：明信片在雲端的編號。只有這種才寄上雲端（firestore.rules 的 nestLetters.rc）；~ 開頭的是這台自己推出來的，不寄
const ltRcOk = s => typeof s === 'string' && /^[A-Za-z0-9]{1,64}$/.test(s);
function ltMail(){
  const m = mailInit();
  if (!Array.isArray(m.led)) m.led = [];
  if (!m.lsn || typeof m.lsn !== 'object' || m.lsn.d !== todayStr() || !m.lsn.u || typeof m.lsn.u !== 'object') m.lsn = {d: todayStr(), u: {}};
  return m;
}
// 朋友名單：朋友面板讀過就用那一份，不然自己讀一次（下次畫的時候就有）
const ltList = () => (typeof frList !== 'undefined' && frList) || ltFriends;
function ltLoad(){
  const net = sNet(); if (!net || ltFriends) return;
  ltFriends = [];
  net.friends().then(l => { ltFriends = l || []; }).catch(e => { ltFriends = null; sQuiet('letter', e); });
}
// 找寄給誰：有帳號就用帳號；舊的信只有名字，名單裡剛好一位同名才用
function ltWho(uid, name){
  const L = ltList();
  if (!L) ltLoad();
  if (ltUid(uid)){ const f = (L || []).find(p => p.uid === uid); return {uid, name: (f && sText(f.name, 12)) || name || '朋友', hasMe: f ? f.hasMe : undefined}; }
  if (!L || !name) return null;
  const same = L.filter(p => typeof ngName === 'function' && ngName(p.name) === name);
  return same.length === 1 ? {uid: same[0].uid, name: sText(same[0].name, 12) || name, hasMe: same[0].hasMe} : null;
}
// 信箱裡的一封（送來的娃娃、過夜日記、朋友寫的信）→ 回信要寄給誰
function letterOf(o){
  let x; try { x = mailParse(o.k); } catch (e) { return null; }
  if (!['gift', 'trip', 're'].includes(x.type)) return null;
  const f = ltWho(x.p.u, x.p.w || ''); if (!f) return null;
  let title = ''; try { title = mailText(o.k).title; } catch (e) {}
  // 回朋友的信：接在同一串（js/thread.js）；回過夜日記：接在那一次過夜的那一串（1203-109）
  const rc = x.type === 're' && typeof thLetterRc === 'function' ? thLetterRc(o) : x.type === 'trip' && typeof thTripRc === 'function' ? thTripRc(o) : '';
  return {to: f.uid, name: f.name, hasMe: f.hasMe, re: x.type, d: x.type !== 're' && DOLLS.includes(x.d) ? x.d : '', title, ...(rc ? {rc} : {})};
}
// 朋友寄的明信片（S.mail.pc 的一張）
function letterOfCard(c){
  if (!c || !ltUid(c.u)) return null;
  const f = ltWho(c.u, c.w); if (!f) return null;
  return {to: f.uid, name: f.name, hasMe: f.hasMe, re: 'pc', d: '', title: `${c.w || f.name}寄來的明信片`, ...(ltRcOk(c.id) ? {rc: c.id} : {})};
}
function ltKey(t, back){
  const n = ++ltN; ltMap.set(String(n), {t, back});
  if (ltMap.size > 40) ltMap.delete(ltMap.keys().next().value);
  return n;
}
// 信下面那顆鈕。bare：只要鈕，不包一層（放進現成的 .ml-ft 裡）
function letterBtn(o, back, bare){
  if (VISIT || !sNet()) return '';
  const t = letterOf(o); if (!t) return '';
  const b = `<button class="btn sm lt-btn" data-ltr="${ltKey(t, back)}">回信</button>`;
  return bare ? b : `<div class="lt-row">${b}</div>`;
}
/* 自己寫過的字（2026-12-03 使用者：「回信的那個還是看不到我之前到底寫給他了什麼」）
   查到的原因：朋友回的如果是明信片、送去的娃娃、過夜時塞的紙條，你當初寫的那句話寄出去就沒有留在自己這邊
   （紀念冊的 cardOut、giftOut 只記「寄了」，紙條連紀錄都沒有），所以回信下面只能寫「回：你寄的明信片」。只有回「信」的才從紀念冊 letterOut 找得到（切到 40 字）。
   從這一版起，寫了就記一筆：S.mail.wr = [{u: 寄給誰, k: 're' 信 | 'pc' 明信片 | 'gift' 送娃娃 | 'trip' 過夜紙條, ts: 寄出那一刻（毫秒）, m: 寫的字（沒寫是空的）}]，
   最舊的在前面，最多 LT_WR 筆。只放主存檔（mail 底下，雲端規則不用改），兩台合併取聯集（js/account.js）。
   收到回信時找好放進信的代號 ro（之後就不用再找，wr 擠掉了也還在）。 */
const LT_WR = 120;
const LT_SKEW = 2 * 60000;   // 兩支手機的時間可能差一點：回信寄出的時間 at 晚於「寄出那一刻 − 2 分鐘」就算
// 留言串（2026-12-03，js/thread.js）：多記 c = 這一封在哪一串（明信片的編號，或這台推出來的 ~ 編號）；寄明信片的那一筆記 c = 這張的雲端編號，
// 旅行明信片分給朋友的再記 tv = {p, c, ds, k}（相簿裡找得到是哪一張分出去的）。這一版以前記的沒有 c、tv
function letterWrote(k, uid, msg, x){
  if (!ltUid(uid) || !LT_RE.includes(k)) return;
  const m = mailInit(), l = m.wr = Array.isArray(m.wr) ? m.wr : [];
  const e = {u: uid, k, ts: Date.now(), m: sText(msg, LT_LEN)};
  if (x && typeof x.c === 'string' && /^~?[A-Za-z0-9]{1,64}$/.test(x.c)) e.c = x.c;
  if (x && Number.isInteger(x.xc) && x.xc >= 0 && x.xc <= 599999) e.xc = x.xc;   // 聖誕卡的圖案（js/xcard.js）、賀年卡的（js/lncard.js）
  if (x && x.tv && typeof x.tv === 'object') e.tv = {p: String(x.tv.p).slice(0, 20), c: x.tv.c | 0, ds: String(x.tv.ds).slice(0, 120), k: x.tv.k === 'pic' ? 'pic' : 'pc', ...(Number.isInteger(x.tv.pz) && x.tv.pz > 0 && x.tv.pz <= 99999 ? {pz: x.tv.pz} : {})};
  // s：寄出的房間明信片縮小的擺法（js/thread.js 的 thPack，一串字），留言串最上面畫那一張。只留最近 LT_SN 張、合起來 LT_SB 字以內，舊的拿掉 s
  if (x && typeof x.s === 'string' && x.s && x.s.length <= LT_S1) e.s = x.s;
  l.push(e);
  if (l.length > LT_WR) l.splice(0, l.length - LT_WR);
  letterSnapTrim(l);
}
const LT_SN = 8, LT_SB = 40000, LT_S1 = 6000;
function letterSnapTrim(l){
  let n = 0, b = 0;
  for (let i = l.length - 1; i >= 0; i--){ const e = l[i]; if (!e || typeof e.s !== 'string') continue; n++; b += e.s.length; if (n > LT_SN || b > LT_SB) delete e.s; }
}
// 信最下面那一行小字：回的是哪一封（mail.js 的 mailText 叫）。o 是信箱裡那一筆，沒給就用編號找
// 原文：新收到的在抄進信箱時就找好，放在 k 的 ro；舊的沒有 ro，打開時找一次，找到就寫回那一封（mailSameKey 不看 ro，合併不會變兩封）
function letterReNote(p, o){
  const d = DOLLS.includes(p.rd) ? DOLL_NAME[p.rd] : '娃娃';
  if (!LT_RE.includes(p.rt)) return '';
  let m = p.ro ? sText(mailDec(p.ro), LT_LEN) : '';
  if (!m){
    const row = o || letterById(p.id);
    m = letterOrig(p.u, letterAtOf(row), p.rt);
    if (m && row && S.mail && Array.isArray(S.mail.l) && S.mail.l.includes(row) && !/;ro=/.test(row.k) && row.k.includes(';id=')){
      row.k = row.k.replace(';id=', ';ro=' + encodeURIComponent(m) + ';id='); save();
    }
  }
  const q = m ? `「${txSlot(m)}」` : '';
  return p.rt === 're' ? (m ? `回：你寫的${q}` : '回：你寫的信')
    : p.rt === 'pc' ? `回：你寄的明信片${q}`
    : p.rt === 'gift' ? `回：從你家去的${d}${m ? '・你寫的' + q : ''}`
    : `回：來你家過夜的${d}${m ? '・你塞的紙條' + q : ''}`;
}
// 回信寄出（at）之前，最後寫給 uid、同一種（rt）的那一筆的字。先找 S.mail.wr，回「信」的再找紀念冊 letterOut（這一版以前寄的）
// 朋友如果回的是更早那封會對錯（要對準得讓回信帶原信的編號，要改 firestore.rules）
function letterOrig(uid, at, rt){
  rt = rt || 're';
  const best = letterOrigE(uid, at, rt, true);
  return best ? best.m : '';
}
// 同上，回那一筆本身（S.mail.wr 的一筆；memo：沒找到再找紀念冊 letterOut）。js/thread.js 拿它推是哪一串
function letterOrigE(uid, at, rt, memo){
  if (!uid || !(at > 0)) return null;
  let best = null;
  const W = (S.mail && Array.isArray(S.mail.wr)) ? S.mail.wr : [];
  W.forEach(e => { if (e && e.k === rt && e.u === uid && typeof e.m === 'string' && e.ts < at + LT_SKEW && (!best || e.ts > best.ts)) best = e; });
  if (memo && rt === 're' && typeof memoList === 'function') memoList().forEach(e => { if (e && e.k === 'letterOut' && e.u === uid && e.m && e.ts < at + LT_SKEW && (!best || e.ts > best.ts)) best = e; });
  return best;
}
// 舊信的回信時間：信箱那一筆的日期加收到的時間 h；更早的信沒有 h，就算那天的最後一刻
function letterAtOf(o){
  const z = whenK(o && o.k); if (z.s) return z.s;   // FIX-03 起信的代號裡有寄出的時間
  const t = o && /^(\d{4})-(\d{2})-(\d{2})$/.exec(o.t || ''); if (!t) return 0;
  const h = /^(\d{1,2}):(\d{2})$/.exec(mailHm(o));
  return new Date(+t[1], t[2] - 1, +t[3], h ? +h[1] : 23, h ? +h[2] : 59, 59, 999).getTime();
}
// 信箱裡編號是 id 的那一封（朋友面板用）
function letterById(id){
  if (!id) return null;
  return ((S.mail && S.mail.l) || []).find(o => o && typeof o.k === 'string' && mailBare(o.k).endsWith(';id=' + id)) || null;   // 新的信最後面多一個收到的時間 h（js/mail.js）
}

/* ---------- 寫信 ---------- */
function letterOpen(t, back){
  if (!t || VISIT) return;
  ltCur = {t, back: typeof back === 'function' ? back : () => openMail()};
  const nm = t.name || '朋友';
  openSheet(`<div class="hd">${MAIL_ICON}<span>回信給${txSlot(nm)}</span></div>
    <div class="lt-box">
      ${t.title ? `<small class="lt-re">回：${txSlot(t.title)}</small>` : ''}
      ${t.hasMe === false ? `<small class="bk-note">${txSlot(nm)}還沒加你當朋友，信寄不過去。</small>` : ''}
      <div class="lt-pad"><textarea class="tx-in lt-ta" id="ltTx" rows="5" maxlength="${LT_LEN}" aria-label="信的內容，${LT_LEN} 字以內"></textarea><small class="lt-n" id="ltN" aria-hidden="true">0/${LT_LEN}</small></div>
    </div>
    <div class="ml-ft"><button class="btn" data-lt="back">返回</button><button class="btn y" data-lt="send" disabled>寄出</button></div>`);
  evOpen = false; alOpen = false;
  const ta = $('#ltTx'); if (ta){ ta.placeholder = `想跟${nm}說什麼？`; ltCount(); }
}
function ltCount(){
  const ta = $('#ltTx'), n = $('#ltN'), b = $('#sheet [data-lt="send"]'); if (!ta) return;
  if (n) n.textContent = `${ta.value.length}/${LT_LEN}`;
  if (b && !ltBusy) b.disabled = !sText(ta.value, LT_LEN);
}
// 寄一封給 t（寫信那一頁、明信片底下的留言串都走這裡）。寄出去回 true；不行就 toast 說為什麼、回 false（打的字由叫的那邊留著）
async function letterPost(t, msg){
  const nm = t.name || '朋友', net = sNet();
  if (!net || !net.letterSend){ toast('登入之後才能寄信'); return false; }
  msg = sText(msg, LT_LEN); if (!msg) return false;
  if (t.hasMe === false){ toast(`${nm}還沒加你當朋友，信寄不過去。`); return false; }
  if ((ltMail().lsn.u[t.to] | 0) >= LT_DAY){ toast('今天寫好多封了，明天再寄吧。'); return false; }
  try {
    const o = {to: t.to, msg, fromName: net.me.name};
    if (LT_RE.includes(t.re)) o.re = t.re;
    if (t.d) o.d = t.d;
    if (ltRcOk(t.rc)) o.rc = t.rc;
    let id;
    try { id = await net.letterSend(o); }
    catch (e) {
      // 雲端規則還沒加 rc（js/thread.js）：拿掉 rc 再寄一次，信照樣寄得到，只是朋友那邊排不進同一串
      if (!(o.rc && e && e.code === 'permission-denied')) throw e;
      delete o.rc; id = await net.letterSend(o);
    }
    const mm = ltMail(); mm.lsn.u[t.to] = (mm.lsn.u[t.to] | 0) + 1;
    memoAdd('letterOut', t.to, nm, {id: 'lo' + id, d: t.d, m: msg});
    letterWrote('re', t.to, msg, t.rc ? {c: t.rc} : null);   // 朋友回這封時找得到全文（紀念冊只留 40 字）；c：在哪一串
    save();
    return true;
  } catch (e) {
    sQuiet('letter', e);
    toast(e && e.code === 'permission-denied' && t.hasMe !== true ? `${nm}還沒加你當朋友，信寄不過去。` : sErr(e));
    return false;
  }
}
async function letterSend(){
  if (!ltCur || ltBusy) return;
  const {t} = ltCur, nm = t.name || '朋友', ta = $('#ltTx'), b = $('#sheet [data-lt="send"]');
  if (!sText(ta && ta.value, LT_LEN)) return;
  ltBusy = true; if (b){ b.disabled = true; b.textContent = '寄送中……'; }
  const ok = await letterPost(t, ta.value);
  ltBusy = false;
  if (ok){
    toast(`寄出去了。${nm}打開小窩就會收到。`);
    const back = ltCur.back; ltCur = null; back();
  } else if (b && b.isConnected){ b.textContent = '寄出'; ltCount(); }   // 打的字留著，可以再按一次
}
document.addEventListener('input', e => { if (e.target && e.target.id === 'ltTx') ltCount(); });
$('#sheet').addEventListener('click', e => {
  const r = e.target.closest('[data-ltr]');
  if (r){ const x = ltMap.get(r.dataset.ltr); if (x) letterOpen(x.t, x.back); return; }
  const b = e.target.closest('[data-lt]'); if (!b || !ltCur) return;
  if (b.dataset.lt === 'back'){ const back = ltCur.back; ltCur = null; back(); }
  else if (b.dataset.lt === 'send') letterSend();
});

/* ---------- 收 ---------- */
async function letterRefresh(redraw){
  const net = sNet(); if (!net || VISIT || !net.lettersTo || ltPull) return;
  ltPull = true;
  let list;
  try { list = await net.lettersTo(); } catch (e) { sQuiet('letter', e); ltPull = false; return; }
  ltPull = false;
  const m = ltMail(), me = net.me && net.me.uid;
  let changed = false; const del = [];
  (list || []).sort((a, b) => (a.t || 0) - (b.t || 0)).forEach(c => {
    if (!c || typeof c.id !== 'string' || !/^[\w-]{1,64}$/.test(c.id)) return;
    if (c.to !== me) return;   // 自己寄出去、對方還沒收的那幾封不管
    const msg = sText(c.msg, LT_LEN), ok = ltUid(c.from) && c.from !== me && !!msg;
    const have = m.led.includes(c.id) || !!letterById(c.id);
    if (!have && ok){
      const re = LT_RE.includes(c.re) ? c.re : '', d = typeof c.d === 'string' && DOLLS.includes(c.d) ? c.d : '';
      const icon = (re === 'gift' || re === 'trip') && d ? d : 'sloth';
      const ro = re ? letterOrig(c.from, +c.t || Date.now(), re) : '';   // 回的那一封你寫的字（letterReNote）；id 要留在最後面（letterById）
      // 留言串（js/thread.js）：朋友的信帶了 rc（那張明信片的雲端編號）才記。1203-25 起不再照時間猜：
      // 以前沒帶 rc 的照時間對到你最後寫給他的那一筆、還把編號補進那一筆，朋友回的是更早那張就會對錯（使用者：「看不到寄出的明信片是哪張」）
      const rc = ltRcOk(c.rc) ? c.rc : '';
      const k = `${icon}.re.0#w=${ngName(c.fromName)};u=${c.from};x=${encodeURIComponent(msg)}${re ? ';rt=' + re : ''}${d ? ';rd=' + d : ''}${ro ? ';ro=' + encodeURIComponent(ro) : ''}${rc ? ';rc=' + rc : ''};id=${c.id}`;
      m.l.unshift({k: whenKSet(mailWithH(k, mailHmOf(c.t || Date.now())), {s: c.t, r: whenNow()}), t: ngDay(c.t), r: 0, a: null, g: 0});   // 時間用朋友寄出的那一刻，和日期一樣；FIX-03：z= 另外記寄出（c.t）和收到（現在）
      memoAdd('letterIn', c.from, sText(c.fromName, 12) || '朋友', {id: 'li' + c.id, c: c.id, in: 1, d, m: msg});
      changed = true;
    }
    if (ok && !m.led.includes(c.id)){ m.led.push(c.id); if (m.led.length > LT_KEEP) m.led.splice(0, m.led.length - LT_KEEP); }
    // 抄好了：等自己的存檔上了雲端才刪雲端那筆；格式不對的直接刪
    if (ok) del.push(c.id); else net.letterDel(c.id).catch(e => sQuiet('letter', e));
  });
  if (changed){
    mailTrim(m.l);
    save(); mailBadge();
    if (typeof frBadge === 'function') frBadge();
    if (redraw && !$('#sheet').hidden){
      if ($('#sheet .ml-box')) openMail(true);
      else if ($('#sheet .fr-box') && typeof frPaint === 'function') frPaint();
    }
  }
  del.forEach(id => sAfterSave(() => net.letterDel(id)));   // 一定要在 save() 之後排（同 js/card.js）
}
addEventListener('nestnet', () => { ltFriends = null; letterRefresh(true); });
document.addEventListener('visibilitychange', () => { if (!document.hidden) letterRefresh(true); });
setInterval(() => { if (!document.hidden) letterRefresh(true); }, 5 * 60000);
