/* 願望清單（第五版）：相簿裡還沒來的娃娃，可以點星星放進願望清單，最多 3 隻。
   - 朋友來家裡時，下面那條有一塊小木牌「想要：○○、○○」。
   - 朋友剛好留著一隻要送人的（DOLL_N = 2），木牌旁邊出現「送牠過去」，按了回自己家、直接走送娃娃（js/nestgift.js）。
   - 夾到或收到之後自動從清單拿掉。這版只放娃娃。
   不懲罰、不催人：清單放多久都可以，沒有人送也不會怎樣。
   存檔：S.album.want = [娃娃]；公開資料 nestRooms/{自己}.want（存檔裡的 wish 是點心和泡泡球，是另一件事）
   FIX-04（2026-12-03）願望可以改、可以看到實現了沒：
   - 每一個願望可以寫一句備註（WANT_NOTE 字以內，例如「想讓牠陪薯餅睡覺」），寫了可以改、可以清掉。存 S.album.wantN = {娃娃: 那句}。
   - 實現：清單裡的娃娃來了（夾到、朋友送、交換），wantList 發現牠不能再待在清單裡時，記一筆 S.album.wantOk = [{d, t 那一刻}]，
     備註一起留著（o.n）。只算清單裡的，沒許過願的不算。最多留 WANT_OK_MAX 筆。
   - 朋友看得到：公開資料多兩欄 wantN（跟 want 一樣順序的備註，沒寫的是空字串）、wantOk（最近實現的 3 隻娃娃）。
     小木牌寫「想要：○○」，下面一行一個備註；另外一塊「實現了：○○」。
   - 取消照舊：再點一下星星拿掉，備註也一起拿掉（不算實現）。 */
const WANT_MAX = 3, WANT_NOTE = 16, WANT_OK_MAX = 20;
const wantNotes = () => { const a = S.album; if (!a.wantN || typeof a.wantN !== 'object' || Array.isArray(a.wantN)) a.wantN = {}; return a.wantN; };
const wantOks = () => { const a = S.album; if (!Array.isArray(a.wantOk)) a.wantOk = []; return a.wantOk; };
// 清單裡的這一隻來了：記實現
function wantDone(d){
  const ok = wantOks(); if (ok.some(o => o && o.d === d)) return;
  const n = (S.album.wantN || {})[d];
  ok.push({d, t: whenNow(), ...(n ? {n} : {})});
  if (ok.length > WANT_OK_MAX) ok.splice(0, ok.length - WANT_OK_MAX);
  if (S.album.wantN) delete S.album.wantN[d];
}
// 最近實現的（新的在前）
const wantOkList = () => wantOks().filter(o => o && DOLLS.includes(o.d)).slice().sort((x, y) => (y.t || 0) - (x.t || 0));
// 相簿裡已經來了的那一頁：許過願的寫一行
function wantOkLine(d){
  const o = wantOkList().find(x => x.d === d); if (!o) return '';
  return `<small class="want-ok">${WANT_STAR}你許過的願望，${whenFmt(o.t) || '時間不明'}實現了${o.n ? `（${txSlot(o.n)}）` : ''}</small>`;
}
const WANT_STAR = '<svg viewBox="0 0 24 24"><path d="M12 2.8l2.7 5.6 6.1.8-4.5 4.3 1.1 6.1L12 16.7l-5.4 2.9 1.1-6.1L3.2 9.2l6.1-.8z" fill="currentColor" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>';
// 還沒有的才算：夾到、收到就不在清單裡了
function wantList(){
  const a = S.album || {};
  const raw = Array.isArray(a.want) ? a.want : [];
  const l = raw.filter((d, i, arr) => DOLLS.includes(d) && !DOLL_N[d] && !(a.met || {})[d] && arr.indexOf(d) === i).slice(0, WANT_MAX);
  if (raw.length !== l.length){
    raw.forEach(d => { if (DOLLS.includes(d) && (DOLL_N[d] || (a.met || {})[d])) wantDone(d); });   // FIX-04：來了的記成實現
    a.want = l;
  }
  return l;
}
// 相簿裡還沒來的那一頁
function wantBtn(d){
  const l = wantList(), on = l.includes(d), full = !on && l.length >= WANT_MAX;
  const n = on ? (S.album.wantN || {})[d] || '' : '';
  return `<button class="btn sm want-b ${on ? 'on' : ''}" data-want="${d}" aria-pressed="${on}">${WANT_STAR}<span>${on ? '在願望清單裡' : '放進願望清單'}</span></button>
    ${on ? `<div class="want-n"><input class="tx-in want-in" type="text" maxlength="${WANT_NOTE}" value="${sEsc(n)}" placeholder="寫一句為什麼想要牠（可以不寫）" aria-label="願望的備註，${WANT_NOTE} 字以內" data-wantn="${d}"><button class="btn sm" data-wantsv="${d}">${n ? '改好了' : '寫上去'}</button></div>` : ''}
    <small class="want-h">${on ? '朋友來家裡時，木牌上會寫你想要牠和這句話。再點一下星星拿掉。' : full ? `願望清單最多 ${WANT_MAX} 隻，先拿掉一隻再放。` : '放進去之後，朋友來家裡時看得到，他剛好留著一隻的話可以送你。'}</small>`;
}
$('#sheet').addEventListener('click', e => {
  const sv = e.target.closest('[data-wantsv]');
  if (sv){
    const d = sv.dataset.wantsv, inp = $(`#sheet [data-wantn="${d}"]`);
    if (!wantList().includes(d) || !inp) return;
    const n = sText(inp.value, WANT_NOTE), N = wantNotes();
    if (n) N[d] = n; else delete N[d];
    save(); toast(n ? '寫好了，朋友來的時候看得到' : '備註清掉了');
    openAlbum(d);
    return;
  }
  const b = e.target.closest('[data-want]'); if (!b) return;
  const d = b.dataset.want, l = wantList();
  if (l.includes(d)){ S.album.want = l.filter(x => x !== d); if (S.album.wantN) delete S.album.wantN[d]; }
  else if (l.length >= WANT_MAX){ toast(`願望清單最多 ${WANT_MAX} 隻`); return; }
  else S.album.want = [...l, d];
  save();
  openAlbum(d);
});

/* 朋友家的小木牌 */
visitExtras.push((f, more) => {
  const raw = Array.isArray(f.data.want) ? f.data.want.slice(0, WANT_MAX) : [];
  const notes = Array.isArray(f.data.wantN) ? f.data.wantN : [];
  const want = raw.filter(d => DOLLS.includes(d));
  // FIX-04：實現了的（最近 3 隻），朋友也看得到
  const oks = (Array.isArray(f.data.wantOk) ? f.data.wantOk : []).filter(d => DOLLS.includes(d)).slice(0, WANT_MAX);
  if (oks.length){
    const s = document.createElement('span'); s.className = 'vb-want vb-wok';
    s.innerHTML = `${WANT_STAR}<span>實現了：${oks.map(d => DOLL_NAME[d]).join('、')}</span>`;
    more.appendChild(s);
  }
  if (!want.length) return;
  const sign = document.createElement('span');
  sign.className = 'vb-want';
  const nl = raw.map((d, i) => (DOLLS.includes(d) && typeof notes[i] === 'string' && notes[i] ? `<small>${DOLL_NAME[d]}：${txSlot(sText(notes[i], WANT_NOTE))}</small>` : '')).join('');
  sign.innerHTML = `${WANT_STAR}<span>想要：${want.map(d => DOLL_NAME[d]).join('、')}${nl ? `<span class="vb-wn">${nl}</span>` : ''}</span>`;
  more.appendChild(sign);
  const have = want.find(d => (DOLL_N[d] || 0) >= 2);
  if (!have || !sNet() || typeof ngOpenPick !== 'function') return;
  const b = document.createElement('button');
  b.className = 'btn y'; b.innerHTML = `<img src="${SPR[have]}" alt=""><span>送${DOLL_NAME[have]}過去</span>`;
  b.onclick = () => {
    const uid = f.uid;
    visitClose();
    ngPick = {doll: have, to: uid, m: null, msg: ''};
    ngOpenPick();
  };
  more.appendChild(b);
});
