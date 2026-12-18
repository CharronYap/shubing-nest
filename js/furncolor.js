/* 家具的另外幾種配色（FUR-04，2026-12-03，先試一件：雲朵床）
   同一件家具換外觀，不是新的家具：不多佔位置、不多一件、原本擁有的照舊。畫法在 js/paper.js 的 CV（外框、坐的位置跟原版一樣）。
   - 解鎖：湊齊一個系列就多一種（草莓：甜點系列；星光：太空系列）。照現在擁有的家具算，不另外存，也不能買，所以不動價錢。
   - 選哪一種存在 S.album.fcv = {家具: 配色}；原版不存。選了之後房間裡、收納架、拍照都用那一種。
   - 朋友看得到：存檔時（js/save.js）把配色寫進房間裡那一件的 it.cv，公開房間、明信片、合照的擺法都帶著；朋友那邊照 it.cv 畫，舊版遊戲不認得就畫原版。
   - 在家具收藏那一頁（js/furnbook.js）點那一件，多一行「配色」可以換。 */
/* 2026-12-18 擴大（NEST_V 1203-114，使用者：「擴大」，細節交給 Claude）：雲朵床以外再六件，都是一開始就有、常擺、形狀單純的：
   沙發、時鐘（客廳）、地毯、檯燈、衣櫃（臥室）、毛巾架（浴室）。解鎖照雲朵床：草莓＝湊齊甜點系列，星光＝湊齊太空系列，
   湊齊一次七件一起多一種。畫法在 js/paper.js 的 CV（用原版的畫法換色票，再疊籽、葉子或星星）。
   布置存檔（js/layout.js）存的那一套帶著每一件的配色，換回來時配色也換回來（還有解鎖的才換）。 */
const FURN_CV_SETS = [{k: '', name: '原版'}, {k: 'berry', name: '草莓', ser: 'sweet'}, {k: 'star', name: '星光', ser: 'space'}];
const FURN_CV = {};
['bed', 'sofa', 'clock', 'rug', 'lamp', 'closet', 'towel'].forEach(id => { FURN_CV[id] = FURN_CV_SETS; });
const furnCvSer = k => (typeof FURN_SERIES !== 'undefined' && FURN_SERIES[k]) || null;
function furnCvOk(id, k){
  const o = (FURN_CV[id] || []).find(x => x.k === k); if (!o) return false;
  if (!o.ser) return true;
  const s = furnCvSer(o.ser);
  return !!(s && FURN[id] && FURN[id].cvs && FURN[id].cvs[k] && s.ids.every(x => FURN_OWN[x]));
}
const furnCvPref = () => { const a = S.album || (S.album = {}); if (!a.fcv || typeof a.fcv !== 'object' || Array.isArray(a.fcv)) a.fcv = {}; return a.fcv; };
// 自己家這一件現在用哪一種（解鎖了才算；沒解鎖或原版回 ''）
function furnCv(id){
  if (!FURN_CV[id] || typeof S === 'undefined' || !S.album) return '';
  const k = (S.album.fcv || {})[id];
  return k && furnCvOk(id, k) ? k : '';
}
// 存檔前：自己家裡那一件寫上 it.cv（給朋友看、拍照的擺法帶著）；原版就拿掉
function furnCvSync(){
  if (typeof VISIT !== 'undefined' && VISIT) return;
  const rooms = typeof home !== 'undefined' ? Object.values(home) : [];
  if (S.yard && S.yard.rm) rooms.push(S.yard.rm);
  rooms.forEach(rm => { if (!rm || !Array.isArray(rm.items)) return; rm.items.forEach(i => {
    if (!i || i.kind !== 'furn' || !FURN_CV[i.id]) { if (i && 'cv' in i && !FURN_CV[i.id]) delete i.cv; return; }
    const k = furnCv(i.id); if (k) i.cv = k; else delete i.cv;
  }); });
}
function furnCvSet(id, k){
  if (!FURN_CV[id] || (k && !furnCvOk(id, k))) return false;
  const P = furnCvPref(); if (k) P[id] = k; else delete P[id];
  furnCvSync();
  if (typeof room !== 'undefined' && room) room.querySelectorAll('.it:not(.doll)').forEach(el => { const it = items.find(i => String(i.uid) === el.dataset.u); if (it && it.id === id) el.innerHTML = furnSVG(id); });
  if (typeof renderTray === 'function') try { renderTray(); } catch (e) {}
  save();
  return true;
}
// 家具收藏那一格的「配色」那一行
function furnCvRow(id){
  const L = FURN_CV[id]; if (!L || !FURN_OWN[id]) return '';
  const cur = furnCv(id);
  return `<div class="fb-cv"><b>配色</b><span>${L.map(o => { const ok = furnCvOk(id, o.k), s = o.ser && furnCvSer(o.ser);
    return ok ? `<button type="button" class="ng-chip ${cur === o.k ? 'on' : ''}" data-fcv="${id}" data-k="${o.k}" aria-pressed="${cur === o.k}">${o.name}</button>`
      : `<button type="button" class="ng-chip off" disabled aria-label="${o.name}，湊齊${s ? s.name : '系列'}才有">${o.name}<small>湊齊${s ? s.name : '系列'}</small></button>`; }).join('')}</span></div>`;
}
$('#sheet').addEventListener('click', e => {
  const b = e.target.closest('[data-fcv]'); if (!b || (typeof VISIT !== 'undefined' && VISIT)) return;
  e.stopPropagation();
  if (!furnCvSet(b.dataset.fcv, b.dataset.k)) return;
  const box = $('#sheet .fb-box'), top = box ? box.scrollTop : 0;
  if (typeof furnBookOpen === 'function'){ trayKeep = true; try { furnBookOpen(); } finally { trayKeep = false; } const nb = $('#sheet .fb-box'); if (nb) nb.scrollTop = top; }
  toast(`${furnName(b.dataset.fcv)}換成${(FURN_CV[b.dataset.fcv].find(o => o.k === b.dataset.k) || {}).name}了`);
});
