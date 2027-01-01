/* 明信片底下的留言串（2026-12-03 使用者：「明信片的部分我想看完整的而不是簡短的 就想聊天一樣 這個明信片底下的評論區的感覺」
   「都要，因為目前的很難閱讀要按來按去我都忘記我是在哪個明信片回信的了」）
   - 一串 = 一張明信片和之後所有的回信，照時間排，每一則寫誰、什麼時候、全文。最下面直接打字回（不用另外開寫信那一頁）。
   - 放在哪裡：朋友寄的房間明信片（js/card.js 的 cardShow，右邊／下面那一條）、朋友分的旅行明信片（js/mail.js 的 mailTvRow）、
     朋友的回信（信箱、朋友面板打開時，整串一起列，這一封標出來）、自己的旅行明信片（信箱那封、旅行相簿的大圖：背面的字＋分給誰、誰回了什麼）。
   - 怎麼知道是哪一串：rc = 那張明信片在雲端的編號（nestCards 的編號）。
     收的人回明信片時，信帶 rc（firestore.rules 的 nestLetters.rc）；之後回這封信的人照抄同一個 rc。
     寄的人那邊：寄出時把編號記在 S.mail.wr 那一筆的 c（js/card.js、js/letter.js 的 letterWrote）；自己回的信也記 c。
     收到的信：信箱代號多一個 rc=（js/letter.js 的 letterRefresh）。
   - 這一版以前的（找得回多少，寫在 DEVELOPMENT_PROGRESS_A.md「明信片留言串」）：
     朋友回你寄的明信片（rt=pc）、信沒帶 rc：照時間對到你最後寄給他的那張（S.mail.wr），推一個 ~ 開頭的串，只在這台用，不寄上雲端。
     這是猜的，所以 ~ 的串最上面不放明信片，寫「找不到是哪一張明信片」（1203-25 起，下面的 thFace）。
     你回朋友明信片的信、之後來回的信：當初沒記是回哪一張，排不進來；最下面一行小字說明，可以去朋友面板看全部。
   - 1203-25 每一串最上面放那張明信片本身（使用者：「現在對話沒問題但是看不到寄出的明信片是哪張」）：
     圖、地方或房間、日期、誰寄給誰，點了放大（thZoom）。朋友寄的照那張的 snap／tv 畫；自己寄的房間明信片照寄出時記的縮圖 s（js/letter.js 的 letterWrote），
     旅行明信片照 tv 畫。對不到是哪一張的不猜，寫「找不到是哪一張明信片」。 */
const TH_FROM = Date.UTC(2026, 11, 2, 19);   // 這一版做好的時候（台灣 12 月 3 日清晨）：比這早收到的明信片，回信可能沒排進來
let thN = 0;
const thMap = new Map();   // 畫面上的一串 → {rc, o: 怎麼畫的}（寄出後原地重畫）
const thW = () => (S.mail && Array.isArray(S.mail.wr) ? S.mail.wr : []);
// 收到的朋友的信（信箱裡的，加上按「看更早的」讀回來的）
function thLetters(){
  const out = [], seen = new Set();
  const add = o => {
    if (!o || typeof o.k !== 'string' || !/^[a-z]+\.re\./.test(o.k)) return;
    const id = (/;id=([\w-]+)/.exec(o.k) || [])[1] || o.k;
    if (seen.has(id)) return; seen.add(id);
    out.push(o);
  };
  ((S.mail && S.mail.l) || []).forEach(add);
  if (typeof mailOld !== 'undefined') mailOld.forEach(add);
  return out;
}
const thAt = o => { const z = whenK(o.k); return z.s || (typeof letterAtOf === 'function' ? letterAtOf(o) : 0); };
// 這一封朋友的信在哪一串（沒有就回 ''）
function thLetterRc(o){
  let x; try { x = mailParse(o.k); } catch (e) { return ''; }
  if (x.type !== 're') return '';
  if (ltRcOk(x.p.rc)) return x.p.rc;
  // 沒帶 rc（朋友的版本比較舊、或這一版以前的信）：回你明信片的照時間推一個 ~ 的串（猜的，最上面寫找不到是哪一張）；
  // 回「信」的不排（1203-25 以前會拿你那一筆的 c，那也是照時間猜的）
  if (x.p.rt === 'trip') return thGuestRc(x.p.u, x.p.rd, thAt(o));   // 回你塞紙條的過夜日記（1203-109，下面「過夜的留言串」）
  if (x.p.rt !== 'pc') return '';
  const e = letterOrigE(x.p.u, thAt(o), 'pc');
  return e ? '~' + e.ts : '';
}
// 朋友寄給你的明信片（主存檔的、舊的那邊讀回來的）
function thCard(rc){
  const L = [...((S.mail && S.mail.pc) || []), ...(typeof cardOld !== 'undefined' ? cardOld : [])];
  return L.find(c => c && c.id === rc) || null;
}
// 舊的只有日期 t（手機當地）和幾點幾分 h：排順序用，沒有 h 就算那天的開頭（明信片排在回信前面）
function thOldAt(t, h){
  const d = /^(\d{4})-(\d{2})-(\d{2})$/.exec(t || ''); if (!d) return 0;
  const m = /^(\d{1,2}):(\d{2})$/.exec(h || '');
  return new Date(+d[1], d[2] - 1, +d[3], m ? +m[1] : 0, m ? +m[2] : 0).getTime();
}
// 一串裡的每一則：{me 是不是你, name, at 時間（毫秒，排順序用）, when 畫出來的時間, m 全文, root 是不是明信片那一則, o 信箱那一封}
function thItems(rc){
  if (!rc) return null;
  const items = [];
  let root = null, uid = '', name = '';
  const card = rc[0] === '~' ? null : thCard(rc);
  if (!card && thStayOf(rc)) return thStayItems(rc, thStayOf(rc));   // 一次過夜（1203-109）
  if (card){
    uid = card.u || ''; name = card.w || '';
    root = {me: false, name: card.w || '朋友', at: whenOk(card.ws) ? card.ws : thOldAt(card.t, card.h), when: whenText(card.ws, card.t, card.h), m: card.msg || '', root: true, card};
  } else if (rc[0] !== '~'){
    // 你寄的：寄出時記了這張的雲端編號（c）。~ 的串是猜的，不拿那一筆當明信片
    const e = thW().find(e => e && e.k === 'pc' && e.c === rc);
    if (e){ uid = e.u; root = {me: true, at: e.ts, when: whenFmt(e.ts), m: e.m || '', root: true, tv: e.tv || null, ...(Number.isInteger(e.xc) ? {xc: e.xc} : {}), s: typeof e.s === 'string' ? e.s : '', c: e.c || ''}; }
  }
  thLetters().forEach(o => {
    if (thLetterRc(o) !== rc) return;
    let p; try { p = mailParse(o.k).p; } catch (e) { return; }
    if (!uid) uid = p.u || '';
    if (!name) name = p.w || '';
    const at = thAt(o);
    items.push({me: false, name: p.w || '朋友', at, when: whenText(whenK(o.k).s, o.t, mailHm(o)), m: mailDec(p.x), o});
  });
  thW().forEach(e => { if (e && e.k === 're' && e.c === rc) items.push({me: true, at: e.ts, when: whenFmt(e.ts), m: e.m || ''}); });
  items.sort((a, b) => a.at - b.at);
  if (!root && !items.length) return null;
  const f = uid && typeof ltWho === 'function' ? ltWho(uid, name) : null;
  return {rc, root, items, uid, name: (f && f.name) || name || '朋友', f};
}
// 一則
function thLi(i, nm, cur){
  const who = i.me ? '你' : txSlot(i.name || nm);
  const tag = i.tag ? `<i>${i.tag}</i>` : i.root ? '<i>明信片</i>' : '';   // tag：過夜的「日記」「紙條」
  return `<li class="th-it${i.me ? ' me' : ''}${cur ? ' cur' : ''}"><div class="th-b">${i.m ? `<p>${i.h ? i.m : txSlot(i.m)}</p>` : '<p class="th-no">（沒寫字）</p>'}</div><small><b>${who}</b>${tag}・${i.when || WHEN_UNKNOWN}</small></li>`;
}
// 要回給誰：最後一封朋友的信；沒有就回明信片本身（朋友寄給你的那張）
function thTarget(x){
  if (VISIT && !VISIT.card) return null;
  if (!sNet()) return null;
  const last = [...x.items].reverse().find(i => !i.me && i.o);
  let t = last && typeof letterOf === 'function' ? letterOf(last.o) : null;
  if (!t && x.root && x.root.card && typeof letterOfCard === 'function') t = letterOfCard(x.root.card);
  if (!t && x.stay && x.stay.o && typeof letterOf === 'function') t = letterOf(x.stay.o);   // 過夜：回牠帶回來的那封日記
  if (t){ t = {...t}; if (ltRcOk(x.rc)) t.rc = x.rc; else if (x.rc && x.rc[0] === '~') t.rc = x.rc; }   // ~ 的只記在自己這邊（letterPost 不寄上雲端）
  return t;
}
/* 畫一串。o：
   skipRoot：明信片那一則不畫（明信片本身已經畫在上面，背面的字也在）
   cur：信箱那一封（打開的是哪一封，標出來）
   head：最上面一行「在聊：…」
   empty：一則回信都沒有時寫的字（不給就寫「還沒有回信」）
   face：最上面放那張明信片本身（縮圖、地方、日期、誰寄給誰，點了放大）。明信片已經畫在上面的（skipRoot 那幾個）不用 */
function thHTML(rc, o){
  o = o || {};
  const x = thItems(rc); if (!x) return '';
  const key = 'th' + (++thN); thMap.set(key, {rc, o}); if (thMap.size > 30) thMap.delete(thMap.keys().next().value);
  const list = (o.skipRoot ? [] : x.pre || (x.root ? [x.root] : [])).concat(x.items);   // pre：過夜那一串最上面的日記、紙條（不算回信）
  const nm = x.name;
  const about = x.stay ? thStayWho(x) : x.root ? (x.root.me ? `你寄給${txSlot(nm)}的明信片` : `${txSlot(x.root.name || nm)}寄來的明信片`) : '一張明信片';
  const t = thTarget(x);
  let w = '';
  if (t && t.hasMe === false) w = `<small class="bk-note">${txSlot(nm)}還沒加你當朋友，信寄不過去。</small>`;
  else if (t) w = `<div class="th-w"><textarea class="tx-in th-ta" rows="2" maxlength="${LT_LEN}" data-thk="${key}" aria-label="回信給${sText(nm, 12)}，${LT_LEN} 字以內" placeholder="回信給${sText(nm, 12)}……"></textarea><button class="btn y sm" data-thsend="${key}" disabled>寄出</button></div>`;
  thMap.get(key).t = t;
  const cnt = x.items.length;
  // 以前的回信可能沒排進來：你寄的那張沒記編號（這一版以前寄的）；朋友寄的那張在這一版以前收到；~ 的串（猜的）
  const old = x.stay ? x.stay.day < TH_STAY_DAY : rc[0] === '~' || (!!x.root && (x.root.me ? !ltRcOk(x.root.c) : !(x.root.card && whenOk(x.root.card.wr) && x.root.card.wr >= TH_FROM)));
  return `<div class="th" data-th="${key}">
    <div class="th-hd">${o.head ? `<span>在聊：${about}</span>` : '<span>往來</span>'}<small>${cnt ? `${cnt} 封回信` : ''}</small></div>
    ${o.face ? thFace(x, key) : ''}
    ${list.length ? `<ol class="th-l">${list.map(i => thLi(i, nm, o.cur && i.o === o.cur)).join('')}</ol>` : `<p class="th-em">${o.empty || '還沒有回信。'}</p>`}
    ${old ? `<p class="th-old">${x.stay ? '12月14日以前寫的回信沒有記是回哪一次過夜' : '12月3日以前寫的回信沒有記是回哪一張'}，可能沒排進來。${x.uid ? `<button class="th-fr" data-thfr="${x.uid}">看和${txSlot(nm)}的全部往來</button>` : ''}</p>` : ''}
    ${w}</div>`;
}
/* 自己的旅行明信片：分給了哪些朋友、他們回了什麼。p 地方、c 第幾張、ds 娃娃（陣列）、big 合照
   只找得到這一版起分出去的（S.mail.wr 那一筆有記 tv）；以前分的沒記是哪一張 */
function thTvHTML(p, c, ds, big){
  const dk = (ds || []).join('+'), k = big ? 'pic' : 'pc';
  const sent = thW().filter(e => e && e.k === 'pc' && e.tv && e.tv.p === p && e.tv.c === (c | 0) && e.tv.ds === dk && e.tv.k === k && e.c);
  if (!sent.length) return '';
  return `<div class="th-tv"><div class="al-sec">分給朋友<small>${sent.length} 次</small></div>${sent.map(e => {
    const f = typeof ltWho === 'function' ? ltWho(e.u, '') : null;
    return thHTML(e.c, {face: true, empty: `${txSlot((f && f.name) || '朋友')}還沒有回信。`});
  }).join('')}</div>`;
}
// 旅行相簿大圖：背面娃娃寫的字（信箱裡那一封明信片的；找不到就不畫）
// ds：那一張上面是誰（2026-12-04，相簿的每一份各找各的那一封；z 是姿勢，有的話找同一封）。沒給就照以前找這一隻寄的
function thTvBack(p, c, d, ds, z){
  if (Array.isArray(ds) && typeof tvLetterFind === 'function'){
    const f = tvLetterFind(p, c, ds, z | 0), r = f && f.r;
    if (!r || !r.body) return '';
    return `<div class="th-back"><small>背面・${r.from}寫的</small>${r.body.split('\n').map(l => `<p>${l}</p>`).join('')}</div>`;
  }
  const o = ((S.mail && S.mail.l) || []).find(o => { try { const x = mailParse(o.k); return x.type === 'pc' && x.p.p === p && (+x.p.c || 0) === c && !x.p.g && (x.d === d || x.p.w === d); } catch (e) { return false; } });
  if (!o || typeof tvMailText !== 'function') return '';
  const x = mailParse(o.k), r = tvMailText(x.d, x.p);
  if (!r.body) return '';
  return `<div class="th-back"><small>背面・${r.from}寫的</small>${r.body.split('\n').map(l => `<p>${l}</p>`).join('')}</div>`;
}

/* ---------- 每一串最上面那張明信片（1203-25） ---------- */
// 房間明信片縮成一串字（自己寄的存在 S.mail.wr 那一筆的 s；朋友寄的拿 snap 現算）。只放畫縮圖用得到的：
// 1|房間|牆|地板|n 晚上 o 關燈|家具 f:id:x:y:配色，娃娃 d:id:x:y:坐在第幾樣:第幾個位子:帽子:衣服（用逗號接）。整串是字，存檔裡不會有陣列包陣列
// 1203-52 娃娃多一段「塞在第幾樣裡」（js/duo.js 的 tk；左右翻過來後面多一個 f，像 3f）。舊的版本讀到多的這一段不理它，照兩隻分開畫
function thPack(snap){
  const R = snap && snap.room; if (!R || typeof R !== 'object' || !Array.isArray(R.items)) return '';
  const ok = v => (typeof v === 'string' && /^[\w-]{1,40}$/.test(v) ? v : '');
  const n = v => { v = +v; return Number.isFinite(v) ? Math.round(Math.max(-50, Math.min(150, v)) * 10) / 10 : 50; };
  const its = R.items.filter(i => i && typeof i === 'object' && (i.kind === 'furn' || i.kind === 'doll') && ok(i.id)).slice(0, 150);
  const fi = new Map(), di = new Map(); its.forEach((i, k) => { const m = i.kind === 'furn' ? fi : di; if (i.uid != null && !m.has(i.uid)) m.set(i.uid, k); });
  const L = snap.look && typeof snap.look === 'object' ? snap.look : {};
  const out = its.map(i => {
    if (i.kind === 'furn') return ['f', i.id, n(i.x), n(i.y), ok(i.cv)].join(':');
    const on = i.sit != null && fi.has(i.sit) ? fi.get(i.sit) : '';
    const l = (i.look && typeof i.look === 'object' ? i.look : L[i.id]) || {};
    const d = ['d', i.id, n(i.x), n(i.y), on, on === '' ? 0 : (i.seat | 0), ok(l.hat), ok(l.outfit)];
    if (i.tk != null && di.has(i.tk)) d.push(di.get(i.tk) + (i.tf ? 'f' : ''));   // 塞在哪一隻裡（js/duo.js）
    return d.join(':');
  });
  const head = ['1', ok(snap.rid), ok(R.wall), ok(R.floor), (snap.night ? 'n' : '') + (R.light === false ? 'o' : '')].join('|');
  while (out.length && head.length + out.join(',').length > LT_S1 - 2) out.pop();
  return head + '|' + out.join(',');
}
function thUnpack(s){
  if (typeof s !== 'string') return null;
  const a = s.split('|'); if (a[0] !== '1' || a.length !== 6) return null;
  // 這台不認得的家具、娃娃（對方版本比較新）留一個空位，坐在第幾樣才不會對錯
  const all = (a[5] ? a[5].split(',') : []).map(t => {
    const q = t.split(':'), x = +q[2], y = +q[3];
    if (!Number.isFinite(x) || !Number.isFinite(y)) return null;
    if (q[0] === 'f' && FURN[q[1]]) return {k: 'f', id: q[1], x, y, cv: q[4] || ''};
    if (q[0] === 'd' && SPR[q[1]]){
      const tk = /^(\d+)(f?)$/.exec(q[8] || '');
      return {k: 'd', id: q[1], x, y, on: q[4] === '' || q[4] === undefined ? -1 : +q[4], seat: +q[5] || 0, hat: q[6] || '', outfit: q[7] || '', tk: tk ? +tk[1] : -1, tf: !!(tk && tk[2])};
    }
    return null;
  });
  return {rid: a[1], wall: a[2], floor: a[3], night: a[4].includes('n'), off: a[4].includes('o'), all};
}
const thRoomName = rid => (rid === 'yard' ? '花園' : typeof ROOM_NAME !== 'undefined' && ROOM_NAME[rid]) || '房間';
// 縮圖（1203-52 起）：拆回一份快照，交給 js/card.js 的 cardMini 用房間那一套畫（跟打開明信片、存到手機一樣的樣子），不再另外畫一套
// 每一樣的 uid 用它在字串裡的順序（從 1 起），坐在第幾樣、塞在第幾樣都換成那一樣的 uid
function thSnap(s){
  const p = thUnpack(s); if (!p) return null;
  const its = [];
  p.all.forEach((i, k) => {
    if (!i) return;
    if (i.k === 'f'){ its.push({uid: k + 1, kind: 'furn', id: i.id, x: i.x, y: i.y, ...(i.cv ? {cv: i.cv} : {})}); return; }
    const f = i.on >= 0 ? p.all[i.on] : null, h = i.tk >= 0 ? p.all[i.tk] : null;
    const look = {}; if (i.hat) look.hat = i.hat; if (i.outfit) look.outfit = i.outfit;
    its.push({uid: k + 1, kind: 'doll', id: i.id, x: i.x, y: i.y, sit: f && f.k === 'f' ? i.on + 1 : null, seat: f && f.k === 'f' ? i.seat : 0, look,
      ...(h && h.k === 'd' ? {tk: i.tk + 1, ...(i.tf ? {tf: 1} : {})} : {})});
  });
  return {rid: p.rid, room: {wall: p.wall, floor: p.floor, items: its, ...(p.off ? {light: false} : {})}, look: {}, night: p.night};
}
function thMini(s, big){
  const sn = thSnap(s); if (!sn) return '';
  const h = typeof cardMini === 'function' ? cardMini(sn, s) : '';
  return h ? `<div class="thm${big ? ' big' : ''}" aria-hidden="true">${h}</div>` : '';
}
// 旅行明信片（朋友寄的 c.tv、自己分出去的 e.tv）：{img 小的, big 大的, place 地方}；這台不認得就回 null
function thTv(t){
  if (!t || typeof tvCardHTML !== 'function' || typeof TV_CARDS === 'undefined') return null;
  const all = String(t.ds || '').split('+'), ds = all.filter(d => SPR[d] && DOLL_NAME[d]);
  const P = typeof TV_PLACES !== 'undefined' ? TV_PLACES[t.p] : null, card = TV_CARDS[t.p] && TV_CARDS[t.p][+t.c];
  if (!P || !card || !ds.length || ds.length !== all.length) return null;
  const z = Number.isInteger(t.pz) && t.pz > 0 ? t.pz : 0, big = t.k === 'pic';
  const img = tvCardHTML(t.p, +t.c, ds, big, z, typeof tvLkOfQ === 'function' ? tvLkOfQ(t.q) : '');   // 穿什麼（2026-12-04）在故事 q 的 o= 裡
  return img ? {img, big: img, place: P.name} : null;
}
// 主存檔裡沒有、可能搬到舊的那邊的朋友明信片：去讀一次，讀到了把畫面上這一串重畫
const thFind = new Map();   // rc → 'wait' | 'done'
function thWait(rc){
  if (!ltRcOk(rc) || typeof keepCardMaybe !== 'function' || typeof keepCardFind !== 'function') return false;
  const st = thFind.get(rc); if (st === 'done') return false; if (st === 'wait') return true;
  if (!keepCardMaybe(rc)) return false;
  thFind.set(rc, 'wait');
  keepCardFind(rc).catch(e => { sQuiet('thread', e); return null; }).then(() => { thFind.set(rc, 'done'); thRedraw(rc); });
  return true;
}
function thRedraw(rc){
  document.querySelectorAll('[data-th]').forEach(box => {
    const m = thMap.get(box.dataset.th); if (!m || m.rc !== rc) return;
    const ta = box.querySelector('.th-ta'), v = ta ? ta.value : '';
    const h = thHTML(rc, m.o), nk = (/data-th="(th\d+)"/.exec(h) || [])[1];
    box.outerHTML = h;
    const nt = nk && document.querySelector(`[data-th="${nk}"] .th-ta`);
    if (nt && v){ nt.value = v; nt.dispatchEvent(new Event('input', {bubbles: true})); }
  });
}
// 最上面那一塊。x 是 thItems 的結果，key 是這一串（放大時用）
function thFace(x, key){
  if (x.stay) return thStayFace(x);
  const r = x.root, nm = txSlot(x.name), m = thMap.get(key);
  const no = t => `<div class="th-pc no"><span class="th-pcq" aria-hidden="true">${typeof CARD_ICON !== 'undefined' ? CARD_ICON : ''}</span><p>${t}</p></div>`;
  if (!r){
    if (x.rc[0] !== '~' && S.mail && (S.mail.pcx || []).includes(x.rc)) return no('這張明信片已經丟掉了');
    if (x.rc[0] !== '~' && thWait(x.rc)) return no('找明信片中……');
    return no('找不到是哪一張明信片');
  }
  let pic = null, place = '', who, open = null;
  if (r.card){
    const c = r.card;
    who = `${txSlot(c.w || x.name)}寄給你`;
    if (c.tv){ pic = thTv(c.tv); place = pic ? pic.place : ''; }
    else if (Number.isInteger(c.xc)){ pic = typeof lcIs === 'function' && lcIs(c.xc) ? lcThumb(c.xc) : typeof xcThumb === 'function' ? xcThumb(c.xc) : null; place = pic ? pic.place : ''; }   // 聖誕卡（js/xcard.js）
    else if (c.snap && c.snap.room){ const s = thPack(c.snap); if (s) pic = {img: thMini(s), big: thMini(s, true)}; place = thRoomName(c.snap.rid); }
    open = {c, old: !((S.mail && S.mail.pc) || []).includes(c)};
  } else {
    who = `你寄給${nm}`;
    if (r.tv){ pic = thTv(r.tv); place = pic ? pic.place : ''; }
    else if (Number.isInteger(r.xc)){ pic = typeof lcIs === 'function' && lcIs(r.xc) ? lcThumb(r.xc) : typeof xcThumb === 'function' ? xcThumb(r.xc) : null; place = pic ? pic.place : ''; }
    else if (r.s){ const u = thUnpack(r.s); pic = u ? {img: thMini(r.s), big: thMini(r.s, true)} : null; place = u ? thRoomName(u.rid) : ''; }
  }
  const when = r.when || WHEN_UNKNOWN;
  const cap = `<b>${who}</b><small>${place ? place + '・' : ''}${when}</small>`;
  if (m) m.z = pic ? {big: pic.big, cap, open} : null;
  // 自己寄的房間明信片、1203-25 以前寄的：那時候沒有留房間的樣子
  const wide = r.tv || Number.isInteger(r.xc) || (r.card && (r.card.tv || Number.isInteger(r.card.xc)));   // 旅行明信片、聖誕卡是 3:2
  const img = pic ? `<button class="th-pcimg${wide ? ' tv' : ''}" data-thz="${key}" aria-label="放大看這張明信片">${pic.img}</button>`
    : `<span class="th-pcimg none">${wide ? '這張這台看不到，要更新遊戲' : '寄出時沒有留下房間的樣子'}</span>`;
  return `<div class="th-pc">${img}<div class="th-pcin">${cap}${pic ? '<small class="th-pctap">點圖片放大</small>' : ''}</div></div>`;
}
// 放大：蓋在整個畫面上，點旁邊或「關掉」收起來；朋友寄的多一顆「打開這張明信片」（跟信箱、紀念冊點開的同一頁）
function thZoom(key){
  const m = thMap.get(key); if (!m || !m.z) return;
  thZoomClose();
  const ov = document.createElement('div'); ov.id = 'thZoom'; ov.className = 'th-zoom';
  ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', '明信片放大');
  ov.innerHTML = `<div class="th-zb"><div class="th-zi">${m.z.big}</div><p class="th-zc">${m.z.cap}</p><div class="th-zr">${m.z.open ? '<button class="btn sm" data-thzo>打開這張明信片</button>' : ''}<button class="btn y sm" data-thzx>關掉</button></div></div>`;
  ov.addEventListener('click', e => {
    if (e.target === ov || e.target.closest('[data-thzx]')){ thZoomClose(); return; }
    if (e.target.closest('[data-thzo]') && m.z.open){
      const {c, old} = m.z.open; thZoomClose();
      if (c.tv){ if (typeof mailOpenTv === 'function') mailOpenTv(c, old); }
      else if (typeof cardShow === 'function'){ if ($('#sheet .ml-box') && typeof mailCardBack !== 'undefined') mailCardBack = true; cardShow(c, old); }
    }
  });
  (document.getElementById('screen') || document.body).appendChild(ov);
  const x = ov.querySelector('[data-thzx]'); if (x) x.focus();
}
function thZoomClose(){ const ov = document.getElementById('thZoom'); if (ov) ov.remove(); }
document.addEventListener('keydown', e => { if (e.key === 'Escape' && document.getElementById('thZoom')){ e.stopPropagation(); thZoomClose(); } }, true);
// 朋友面板「寄出去的」那一行明信片（紀念冊的 cardOut）點開：那一張和整串回信。
// 1203-25 起紀念冊那一筆記了這張的雲端編號 c；以前的找同一個朋友、同一刻（10 秒內）寄出的那一筆 S.mail.wr
function thOutOpen(me){
  if (!me) return;
  let rc = ltRcOk(me.c) ? me.c : '';
  let e = rc ? thW().find(w => w && w.k === 'pc' && w.c === rc) : null;
  if (!e){ const L = thW().filter(w => w && w.k === 'pc' && w.u === me.u && Math.abs(w.ts - (me.ts || 0)) < 10000); if (L.length === 1){ e = L[0]; if (!rc && ltRcOk(e.c)) rc = e.c; } }
  let body = rc ? thHTML(rc, {head: true, face: true, empty: `${txSlot(sText(me.n, 12) || '朋友')}還沒有回信。`}) : '';
  if (!body){
    // 對不到雲端編號（12月3日以前寄的）：寫得出是哪一天寄給誰，但不知道是哪一張、回信也接不上
    const nm = txSlot(sText(me.n, 12) || '朋友');
    body = `<div class="th"><div class="th-pc no"><span class="th-pcq" aria-hidden="true">${typeof CARD_ICON !== 'undefined' ? CARD_ICON : ''}</span><p>找不到是哪一張明信片<small>你寄給${nm}・${memoWhen(me)}</small></p></div>
      ${e && e.m ? `<ol class="th-l"><li class="th-it me"><div class="th-b"><p>${txSlot(e.m)}</p></div><small><b>你</b><i>明信片</i>・${whenFmt(e.ts)}</small></li></ol>` : ''}
      <p class="th-old">12月3日以前寄的明信片沒有記是哪一張，回信接不上來。<button class="th-fr" data-thfr="${me.u}">看和${nm}的全部往來</button></p></div>`;
  }
  openSheet(`<div class="hd">${typeof CARD_ICON !== 'undefined' ? CARD_ICON : ''}<span>寄出去的明信片</span></div>
    <div class="ml open fr-letter"><div class="ml-bd">${body}</div></div>
    <div class="ml-ft"><button class="btn" data-fr="back">返回</button></div>`);
  evOpen = false; alOpen = false;
}

/* ---------- 過夜的留言串（1203-109） ----------
   2026-12-14 使用者：「朋友過夜娃娃的信也要像明信片一樣有一個聊天室不然我不知道我回信的最開始是什麼內容」
   - 一串 = 一次過夜：牠帶回來的日記、主人塞的小紙條，接著兩邊所有的回信，照時間排。畫法、打字回都跟明信片那一串一樣。
   - 出門的人：信箱那封過夜日記打開，下面接著列回信、直接打字回；朋友的回信打開，最上面寫是哪一次過夜，整串列出來。
     主人：朋友回你紙條的那封打開，最上面寫「○○家的薯餅來你家過夜」，下面是你塞的紙條和之後的回信。
   - 編號 rc = 'stay' + 出門的人的帳號 + 'd' + 出門那天（js/social.js 的 nestDayN）。兩邊都算得出來，只有英文字母和數字，
     雲端規則 nestLetters.rc 原本就收（明信片那一串加的），不用改規則。明信片的編號是 20 個字，對不到同一個。
     出門的人：出門時記在 S.album.out.day，回家寫日記時放進信的代號 ;sc=（js/stay.js）；這一版以前的日記照紀念冊的 stayOut 找出門那天。
     主人：nestStays 那一筆的 id（出門的人的帳號）和 day；塞紙條時記在 S.mail.wr 那一筆的 c（js/stay.js）；誰來過夜看紀念冊的 guest。
   - 這一版以前的回信沒帶編號：朋友回你紙條的那封（rt=trip）照那一隻、那個時間對到最近一次來過夜的（thGuestRc）；
     再往下來回的信對不到是哪一次，最下面一行小字說明，可以去朋友面板看全部。 */
const TH_STAY_DAY = Math.floor(Date.UTC(2026, 11, 14) / 864e5);   // 這一版做好的那天（出門那天比這早的，回信可能沒排進來）
const thStayRc = (u, day) => (typeof u === 'string' && /^[A-Za-z0-9]{6,50}$/.test(u) && Number.isInteger(day) && day > 0 && day < 1e6 ? `stay${u}d${day}` : '');
const thStayOf = rc => { const m = typeof rc === 'string' && /^stay([A-Za-z0-9]{6,50})d(\d{1,6})$/.exec(rc); return m ? {u: m[1], day: +m[2]} : null; };
const thMe = () => { const n = sNet(); return (n && n.me && n.me.uid) || ''; };
// 那一刻是第幾天（跟 nestDayN 同一個算法）；舊的信只有日期，照那個日期
const thDayN = ms => Math.floor((ms + 288e5) / 864e5);
function thDayOfMail(o){
  const z = whenK(o.k), ms = z.r || z.s; if (ms) return thDayN(ms);
  const t = /^(\d{4})-(\d{2})-(\d{2})$/.exec(o.t || ''); return t ? Math.floor(Date.UTC(+t[1], t[2] - 1, +t[3]) / 864e5) : 0;
}
const thDayText = day => (typeof md === 'function' ? md(new Date(day * 864e5).toISOString().slice(0, 10)) : '');
const thMemo = () => (typeof memoList === 'function' ? memoList() : []);
// 紀念冊那一筆是哪一天：memoAdd 只留日期 t（js/memo.js 的 memoDate 照 day 換的，換得回來）
const thEday = e => { const t = /^(\d{4})-(\d{2})-(\d{2})$/.exec((e && e.t) || ''); return t ? Math.round(Date.UTC(+t[1], t[2] - 1, +t[3]) / 864e5) : 0; };
// 信箱裡的過夜日記（主存檔的、按「看更早的」讀回來的）
function thTrips(){
  const out = [];
  const add = o => { if (o && typeof o.k === 'string' && /^[a-z]+\.trip\./.test(o.k)) out.push(o); };
  ((S.mail && S.mail.l) || []).forEach(add);
  if (typeof mailOld !== 'undefined') mailOld.forEach(add);
  return out;
}
// 一封過夜日記在哪一串：這一版起代號裡有 sc；以前的照紀念冊找同一個朋友、同一隻、回來那天以前最近一次出門的那天
function thTripRc(o){
  let x; try { x = mailParse(o.k); } catch (e) { return ''; }
  if (x.type !== 'trip') return '';
  if (thStayOf(x.p.sc)) return x.p.sc;
  const me = thMe(), host = x.p.u, back = thDayOfMail(o); if (!me || !host || !back) return '';
  let best = null;
  thMemo().forEach(e => { const n = e && e.k === 'stayOut' && e.u === host && e.d === x.d ? thEday(e) : 0; if (n && n <= back && n >= back - 7 && (!best || n > best)) best = n; });
  return best ? thStayRc(me, best) : '';
}
// 朋友回你塞的紙條、信沒帶編號（這一版以前）：這位朋友的這一隻，寄信那天以前最近一次來你家過夜的
function thGuestRc(u, d, at){
  if (!u || !(at > 0)) return '';
  const day = thDayN(at);
  let best = null;
  thMemo().forEach(e => { const n = e && e.k === 'guest' && e.u === u && (!d || e.d === d) ? thEday(e) : 0; if (n && n <= day && n >= day - 7 && (!best || n > best)) best = n; });
  return best ? thStayRc(u, best) : '';
}
function thStayItems(rc, sp){
  // 出門的是不是你：看帳號；沒登入（看不到帳號）時看信箱裡有沒有這一次的日記
  const me = thMe(), own = me ? sp.u === me : thTrips().some(t => thTripRc(t) === rc), pre = [], items = [];
  let uid = own ? '' : sp.u, name = '', d = '', o = null;
  if (own){
    // 出門的是你：最上面是牠帶回來的日記和朋友塞的紙條
    o = thTrips().find(t => thTripRc(t) === rc) || null;
    const e = thMemo().find(e => e && e.k === 'stayOut' && thEday(e) === sp.day);
    let x = null; if (o) try { x = mailParse(o.k); } catch (er) {}
    if (x){ uid = x.p.u || ''; name = x.p.w || ''; d = x.d; }
    if (e){ uid = uid || e.u || ''; name = name || e.n || ''; d = d || e.d || ''; }
    if (x){
      const z = whenK(o.k), at = z.r || z.s || letterAtOf(o), when = typeof mailWhenOf === 'function' ? mailWhenOf(o) : whenFmt(at);
      const e2 = ((typeof STAY_DIARY !== 'undefined' && STAY_DIARY[d]) || [])[x.i];
      pre.push({name: DOLL_NAME[d] || '娃娃', at, when, m: mailFill(e2 ? e2.t : '在{w}家住了一晚。', x.p), h: true, tag: '日記'});
      if (x.p.x) pre.push({name: name || '朋友', at: at + 1, when, m: mailDec(x.p.x), tag: '紙條'});
    }
  } else {
    // 朋友的娃娃來你家：最上面是你塞給牠的紙條（有塞的話）
    const g = thMemo().find(e => e && e.k === 'guest' && e.u === sp.u && thEday(e) === sp.day);
    if (g){ name = g.n || ''; d = g.d || ''; }
    const lo = sp.day * 864e5 - 288e5, hi = lo + 3 * 864e5;   // 出門那天的開頭（台灣時間）到三天後：這一版以前塞的紙條沒記 c，照時間找
    const ns = thW().filter(e => e && e.k === 'trip' && e.u === sp.u && e.m && (e.c === rc || (!e.c && e.ts >= lo && e.ts < hi)));
    const n = ns[ns.length - 1];
    if (n) pre.push({me: true, at: n.ts, when: whenFmt(n.ts), m: n.m, tag: '紙條'});
  }
  thLetters().forEach(l => {
    if (thLetterRc(l) !== rc) return;
    let p; try { p = mailParse(l.k).p; } catch (e) { return; }
    if (!uid) uid = p.u || '';
    if (!name) name = p.w || '';
    if (!d && DOLLS.includes(p.rd)) d = p.rd;
    items.push({me: false, name: p.w || '朋友', at: thAt(l), when: whenText(whenK(l.k).s, l.t, mailHm(l)), m: mailDec(p.x), o: l});
  });
  thW().forEach(e => { if (e && e.k === 're' && e.c === rc) items.push({me: true, at: e.ts, when: whenFmt(e.ts), m: e.m || ''}); });
  items.sort((a, b) => a.at - b.at);
  if (!o && !pre.length && !items.length) return null;
  const f = uid && typeof ltWho === 'function' ? ltWho(uid, name) : null;
  return {rc, root: null, stay: {own, d: DOLLS.includes(d) ? d : '', day: sp.day, o}, pre, items, uid, name: (f && f.name) || name || '朋友', f};
}
// 「薯餅去○○家過夜」「○○家的薯餅來你家過夜」（認不得是哪一隻就不寫名字）
function thStayWho(x){
  const s = x.stay, D = s.d ? DOLL_NAME[s.d] : '', nm = txSlot(x.name);
  return s.own ? `${D || '娃娃'}去${nm}家過夜` : `${nm}家的${D || '娃娃'}來你家過夜`;
}
// 最上面那一塊：左邊那隻娃娃，右邊哪一次過夜、哪一天
function thStayFace(x){
  const s = x.stay, day = thDayText(s.day);
  const img = s.d && SPR[s.d] ? `<span class="th-pcimg st" aria-hidden="true"><img src="${SPR[s.d]}" alt=""></span>` : `<span class="th-pcq" aria-hidden="true">${STAY_MOON}</span>`;
  return `<div class="th-pc stay">${img}<div class="th-pcin"><b>${thStayWho(x)}</b><small>${day ? day + (s.own ? '出門' : '來的') : ''}${day ? '・' : ''}住一晚</small></div></div>`;
}

/* ---------- 打字、寄出 ---------- */
document.addEventListener('input', e => {
  const ta = e.target; if (!ta || !ta.dataset || !ta.dataset.thk) return;
  const b = document.querySelector(`[data-thsend="${ta.dataset.thk}"]`);
  if (b && !b.dataset.busy) b.disabled = !sText(ta.value, LT_LEN);
});
// 打字時不要讓房間的快捷鍵、拖曳接走
document.addEventListener('keydown', e => { if (e.target && e.target.classList && e.target.classList.contains('th-ta')) e.stopPropagation(); }, true);
document.addEventListener('click', async e => {
  const z = e.target.closest('[data-thz]'); if (z){ thZoom(z.dataset.thz); return; }
  const fr = e.target.closest('[data-thfr]');
  if (fr){
    const uid = fr.dataset.thfr;
    if (typeof cardView !== 'undefined' && cardView && typeof cardClose === 'function') cardClose(() => {});
    if (typeof frOpen === 'function'){ frWho = uid; frOpen('in'); }
    return;
  }
  const b = e.target.closest('[data-thsend]'); if (!b || b.dataset.busy) return;
  const key = b.dataset.thsend, x = thMap.get(key), ta = document.querySelector(`[data-thk="${key}"]`);
  if (!x || !x.t || !ta || !sText(ta.value, LT_LEN)) return;
  b.dataset.busy = '1'; b.disabled = true; b.textContent = '寄送中……';
  const ok = await letterPost(x.t, ta.value);
  delete b.dataset.busy;
  if (!ok){ if (b.isConnected){ b.textContent = '寄出'; b.disabled = !sText(ta.value, LT_LEN); } return; }
  toast(`寄出去了。${x.t.name || '朋友'}打開小窩就會收到。`);
  // 原地重畫這一串：剛寄的那一則接在最下面
  const box = document.querySelector(`[data-th="${key}"]`);
  if (box){ const h = thHTML(x.rc, x.o), nk = (/data-th="(th\d+)"/.exec(h) || [])[1]; box.outerHTML = h; const n = nk && document.querySelector(`[data-th="${nk}"] .th-l li:last-child`); if (n) n.scrollIntoView({block: 'nearest'}); }
});
