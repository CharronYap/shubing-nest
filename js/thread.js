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
     朋友回你寄的明信片（rt=pc）：照時間對到你最後寄給他的那張（S.mail.wr，1203-2 起才有），推一個 ~ 開頭的串，只在這台用，不寄上雲端。
     你回朋友明信片的信、之後來回的信：當初沒記是回哪一張，排不進來；最下面一行小字說明，可以去朋友面板看全部。 */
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
  if (x.p.rt !== 'pc' && x.p.rt !== 're') return '';
  const e = letterOrigE(x.p.u, thAt(o), x.p.rt);
  if (!e) return '';
  if (typeof e.c === 'string' && e.c) return e.c;
  return x.p.rt === 'pc' ? '~' + e.ts : '';   // 你寄的明信片（這一版以前的，沒記編號）：用你寄出的那一刻當這一串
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
  if (card){
    uid = card.u || ''; name = card.w || '';
    root = {me: false, name: card.w || '朋友', at: whenOk(card.ws) ? card.ws : thOldAt(card.t, card.h), when: whenText(card.ws, card.t, card.h), m: card.msg || '', root: true, card};
  } else {
    const e = thW().find(e => e && e.k === 'pc' && (rc[0] === '~' ? '~' + e.ts === rc : e.c === rc));
    if (e){ uid = e.u; root = {me: true, at: e.ts, when: whenFmt(e.ts), m: e.m || '', root: true, tv: e.tv || null, c: e.c || ''}; }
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
  // 你寄出的明信片、這一版以前沒記編號：從朋友回的那一封往回找
  if (!root){
    const first = items.find(i => !i.me && i.o && /;rt=pc/.test(i.o.k));
    const e = first && letterOrigE(uid, first.at, 'pc');
    if (e) root = {me: true, at: e.ts, when: whenFmt(e.ts), m: e.m || '', root: true, tv: e.tv || null, c: e.c || ''};
  }
  items.sort((a, b) => a.at - b.at);
  if (!root && !items.length) return null;
  const f = uid && typeof ltWho === 'function' ? ltWho(uid, name) : null;
  return {rc, root, items, uid, name: (f && f.name) || name || '朋友', f};
}
// 一則
function thLi(i, nm, cur){
  const who = i.me ? '你' : txSlot(i.name || nm);
  const tag = i.root ? '<i>明信片</i>' : '';
  return `<li class="th-it${i.me ? ' me' : ''}${cur ? ' cur' : ''}"><div class="th-b">${i.m ? `<p>${txSlot(i.m)}</p>` : '<p class="th-no">（沒寫字）</p>'}</div><small><b>${who}</b>${tag}・${i.when || WHEN_UNKNOWN}</small></li>`;
}
// 要回給誰：最後一封朋友的信；沒有就回明信片本身（朋友寄給你的那張）
function thTarget(x){
  if (VISIT && !VISIT.card) return null;
  if (!sNet()) return null;
  const last = [...x.items].reverse().find(i => !i.me && i.o);
  let t = last && typeof letterOf === 'function' ? letterOf(last.o) : null;
  if (!t && x.root && x.root.card && typeof letterOfCard === 'function') t = letterOfCard(x.root.card);
  if (t){ t = {...t}; if (ltRcOk(x.rc)) t.rc = x.rc; else if (x.rc && x.rc[0] === '~') t.rc = x.rc; }   // ~ 的只記在自己這邊（letterPost 不寄上雲端）
  return t;
}
/* 畫一串。o：
   skipRoot：明信片那一則不畫（明信片本身已經畫在上面，背面的字也在）
   cur：信箱那一封（打開的是哪一封，標出來）
   head：最上面一行「在聊：…」
   empty：一則回信都沒有時寫的字（不給就寫「還沒有回信」） */
function thHTML(rc, o){
  o = o || {};
  const x = thItems(rc); if (!x) return '';
  const key = 'th' + (++thN); thMap.set(key, {rc, o}); if (thMap.size > 30) thMap.delete(thMap.keys().next().value);
  const list = (o.skipRoot || !x.root ? [] : [x.root]).concat(x.items);
  const nm = x.name;
  const about = x.root ? (x.root.me ? `你寄給${txSlot(nm)}的明信片` : `${txSlot(x.root.name || nm)}寄來的明信片`) : '一張明信片';
  const t = thTarget(x);
  let w = '';
  if (t && t.hasMe === false) w = `<small class="bk-note">${txSlot(nm)}還沒加你當朋友，信寄不過去。</small>`;
  else if (t) w = `<div class="th-w"><textarea class="tx-in th-ta" rows="2" maxlength="${LT_LEN}" data-thk="${key}" aria-label="回信給${sText(nm, 12)}，${LT_LEN} 字以內" placeholder="回信給${sText(nm, 12)}……"></textarea><button class="btn y sm" data-thsend="${key}" disabled>寄出</button></div>`;
  thMap.get(key).t = t;
  const cnt = x.items.length;
  // 以前的回信可能沒排進來：你寄的那張沒記編號（這一版以前寄的）；朋友寄的那張在這一版以前收到
  const old = !!x.root && (x.root.me ? !ltRcOk(x.root.c) : !(x.root.card && whenOk(x.root.card.wr) && x.root.card.wr >= TH_FROM));
  return `<div class="th" data-th="${key}">
    <div class="th-hd">${o.head ? `<span>在聊：${about}</span>` : '<span>往來</span>'}<small>${cnt ? `${cnt} 封回信` : ''}</small></div>
    ${list.length ? `<ol class="th-l">${list.map(i => thLi(i, nm, o.cur && i.o === o.cur)).join('')}</ol>` : `<p class="th-em">${o.empty || '還沒有回信。'}</p>`}
    ${old ? `<p class="th-old">12月3日以前寫的回信沒有記是回哪一張，可能沒排進來。${x.uid ? `<button class="th-fr" data-thfr="${x.uid}">看和${txSlot(nm)}的全部往來</button>` : ''}</p>` : ''}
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
    return thHTML(e.c, {empty: `${txSlot((f && f.name) || '朋友')}還沒有回信。`});
  }).join('')}</div>`;
}
// 旅行相簿大圖：背面娃娃寫的字（信箱裡那一封明信片的；找不到就不畫）
function thTvBack(p, c, d){
  const o = ((S.mail && S.mail.l) || []).find(o => { try { const x = mailParse(o.k); return x.type === 'pc' && x.p.p === p && (+x.p.c || 0) === c && !x.p.g && (x.d === d || x.p.w === d); } catch (e) { return false; } });
  if (!o || typeof tvMailText !== 'function') return '';
  const x = mailParse(o.k), r = tvMailText(x.d, x.p);
  if (!r.body) return '';
  return `<div class="th-back"><small>背面・${r.from}寫的</small>${r.body.split('\n').map(l => `<p>${l}</p>`).join('')}</div>`;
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
