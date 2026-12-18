/* 房間布置存檔（FUR-05，2026-12-03）
   每一間可以存 LAY_MAX 套擺法（例如「聖誕節」「下午茶」），之後一鍵換回來。
   - 存的只有家具（哪一件、擺在哪）和壁紙、地板、燈；娃娃不存，換布置時娃娃留在原地，坐在被收起來的家具上的就站起來。
   - 存在 S.album.lay = {房間: [{id, n 名字, t 存的時間, wall, floor, light?, its: [{id, x, y, …}]}]}，跟著存檔上雲端，換裝置一樣（不加最上層欄位、不改規則）。
   - 換之前一件一件對（不會複製家具）：
       沒有了的家具、這一間擺不了的（花園沒有牆，掛牆上的不擺）跳過；
       一件家具同時只在一間：擺在別間的不搬過來，跳過並寫出來是哪一間（不動別間的擺法）；
       土產可以有很多個：最多擺「擁有的個數 − 別間已經擺的個數」；
       壁紙、地板沒有了就留現在的。
     跳過的換完會列出來。換完再跑一次 furnDedupe 保險。
   - 不蓋掉沒確認的擺法：現在的擺法沒有存在任何一套裡時，換之前先問，可以先存成一套再換；存到已經有的那一套上面也要先按一次確認。
   - 換、存、刪都只動這一間。 */
const LAY_MAX = 3, LAY_NAME = 8;
const LAY_SKIP_KEYS = ['uid', 'kind', 'sit', 'seat'];
const layAll = () => { const a = S.album || (S.album = {}); if (!a.lay || typeof a.lay !== 'object' || Array.isArray(a.lay)) a.lay = {}; return a.lay; };
const layOf = r => { const A = layAll(); if (!Array.isArray(A[r])) A[r] = []; A[r] = A[r].filter(L => L && typeof L === 'object' && Array.isArray(L.its)); return A[r]; };
// 現在這一間的擺法（只看家具、壁紙、地板、燈）
function laySnap(){
  const rm = cur(), its = [];
  rm.items.forEach(i => {
    if (!i || i.kind !== 'furn' || !FURN[i.id]) return;
    const o = {};
    Object.keys(i).forEach(k => { if (!LAY_SKIP_KEYS.includes(k) && (typeof i[k] !== 'object' || i[k] === null)) o[k] = typeof i[k] === 'number' ? Math.round(i[k] * 10) / 10 : i[k]; });
    its.push(o);
  });
  return {wall: rm.wall, floor: rm.floor, ...(rm.light === false ? {light: false} : {}), its};
}
// 比較用：一樣的擺法得到一樣的字
// 配色（FUR-04）也算：同樣的擺法換了配色，算沒存過（1203-114）
const layKey = L => [L.wall || '', L.floor || '', L.light === false ? 'off' : '', ...L.its.map(o => `${o.id}${o.cv ? '~' + o.cv : ''}@${Math.round(o.x)},${Math.round(o.y)}`).sort()].join('|');
const layNowSaved = () => { const k = layKey(laySnap()); return layOf(roomId).some(L => layKey(L) === k); };
const layLab = r => (typeof ROOM_LABEL !== 'undefined' && ROOM_LABEL[r]) || '別間';
// 存：i 是第幾套（覆蓋），沒有就新增
function laySave(name, i){
  const l = layOf(roomId), n = sText(name, LAY_NAME) || `布置${l.length + 1}`;
  const L = {id: 'l' + Date.now().toString(36), n, t: whenNow(), ...laySnap()};
  if (Number.isInteger(i) && l[i]) { L.id = l[i].id; l[i] = L; }
  else if (l.length >= LAY_MAX) return null;
  else l.push(L);
  save();
  return L;
}
// 換之前算好：會擺哪些、跳過哪些（不改任何東西）
function layPlan(L){
  const r = roomId, put = [], skip = [], used = {};
  (L.its || []).forEach(o => {
    const f = FURN[o.id];
    if (!f) { skip.push('一件這一版認不得的家具'); return; }
    const nm = furnName(o.id);
    if (!FURN_OWN[o.id]) { skip.push(`${nm}（已經沒有了）`); return; }
    if (r === 'yard' && f.wall) { skip.push(`${nm}（花園沒有牆）`); return; }
    const other = RIDS.filter(x => x !== r).reduce((n, x) => n + furnIn(x, o.id).length, 0);
    const cap = (isSouv(o.id) ? furnOwnN(o.id) : 1) - other;
    used[o.id] = (used[o.id] || 0) + 1;
    if (used[o.id] > cap) {
      const w = RIDS.find(x => x !== r && furnIn(x, o.id).length);
      skip.push(w && cap <= 0 ? `${nm}（擺在${layLab(w)}）` : `${nm}（只有 ${Math.max(0, cap)} 個可以擺）`);
      return;
    }
    put.push(o);
  });
  const wall = L.wall && WALL_OWN[L.wall] ? L.wall : null, floor = L.floor && FLOOR_OWN[L.floor] ? L.floor : null;
  if (L.wall && !wall) skip.push('壁紙（已經沒有了）');
  if (L.floor && !floor) skip.push('地板（已經沒有了）');
  return {put: put.slice(0, 300), skip: [...new Set(skip)], wall, floor};
}
function layApply(L){
  const P = layPlan(L), rm = cur(), list = rm.items;
  // 這一間的家具全部收起來；坐在上面的娃娃站起來
  const gone = new Set(list.filter(i => i && i.kind === 'furn').map(i => i.uid));
  list.forEach(d => { if (d && d.kind === 'doll' && gone.has(d.sit)) { d.sit = null; d.y = Math.min(95, (+d.y || 85) + 8); } });
  for (let k = list.length - 1; k >= 0; k--) if (list[k] && list[k].kind === 'furn') list.splice(k, 1);
  const room0 = list.length;
  P.put.forEach(o => { if (list.length >= 300) return; list.push({...o, uid: uid++, kind: 'furn', sit: null, seat: 0}); });
  if (P.wall) rm.wall = P.wall;
  if (P.floor) rm.floor = P.floor;
  if (L.light === false) rm.light = false; else delete rm.light;
  // 配色跟著那一套換回來（1203-114）：存的時候有寫 cv 的換成那一種（還有解鎖才換），沒寫的是原版。
  // 配色是一件家具一種（S.album.fcv），一件家具同時只擺在一間，所以換了不會影響別間
  if (typeof FURN_CV !== 'undefined' && typeof furnCvPref === 'function') P.put.forEach(o => {
    if (!FURN_CV[o.id] || isSouv(o.id)) return;
    const k = typeof o.cv === 'string' ? o.cv : '', Pf = furnCvPref();
    if (!k) delete Pf[o.id]; else if (furnCvOk(o.id, k)) Pf[o.id] = k;
  });
  if (typeof furnDedupe === 'function') furnDedupe();
  save();
  if (typeof paintRoom === 'function') paintRoom();
  render(); renderTray();
  return {n: list.length - room0, skip: P.skip};
}
let layAsk = null;   // 正在問的事：{k: 'go'|'over'|'del', i}
let layRes = null;   // 剛換完、有跳過的：{n 名字, skip}，列在布置那一頁最上面
function layOpen(){
  const l = layOf(roomId), saved = layNowSaved();
  const row = (L, i) => {
    const ic = L.its.slice(0, 5).filter(o => FURN[o.id]).map(o => `<span class="tile">${furnSVG(o.id, typeof FURN_CV !== 'undefined' && FURN_CV[o.id] ? (typeof o.cv === 'string' && FURN[o.id].cvs && FURN[o.id].cvs[o.cv] ? o.cv : '') : undefined)}</span>`).join('');
    const ask = layAsk && layAsk.i === i ? layAsk.k : '';
    let act = `<button class="btn sm y" data-lay="go" data-i="${i}">換成這套</button><button class="btn sm" data-lay="over" data-i="${i}">存到這裡</button><button class="btn sm" data-lay="del" data-i="${i}">刪掉</button>`;
    if (ask === 'go') act = `<p class="lay-q">現在的擺法還沒存，換了之後就不會留下。</p>${l.length < LAY_MAX ? `<button class="btn sm y" data-lay="savego" data-i="${i}">先存現在的再換</button>` : ''}<button class="btn sm" data-lay="gook" data-i="${i}">直接換</button><button class="btn sm" data-lay="no">取消</button>`;
    if (ask === 'over') act = `<p class="lay-q">「${sEsc(L.n)}」會換成現在的擺法，原本存的那套不會留下。</p><button class="btn sm y" data-lay="overok" data-i="${i}">確定存到這裡</button><button class="btn sm" data-lay="no">取消</button>`;
    if (ask === 'del') act = `<p class="lay-q">刪掉「${sEsc(L.n)}」這套存起來的布置？房間裡的家具不會動。</p><button class="btn sm y" data-lay="delok" data-i="${i}">刪掉</button><button class="btn sm" data-lay="no">取消</button>`;
    return `<li class="lay-r"><div class="lay-h"><b>${sEsc(L.n)}</b><small>${L.its.length} 件・${whenFmt(L.t) || ''}${layKey(L) === layKey(laySnap()) ? '・現在就是這套' : ''}</small></div><div class="lay-ic">${ic}</div><div class="lay-a">${act}</div></li>`;
  };
  const add = l.length < LAY_MAX ? `<div class="lay-new"><input class="tx-in lay-in" type="text" maxlength="${LAY_NAME}" placeholder="幫這套取個名字" aria-label="布置的名字，${LAY_NAME} 字以內"><button class="btn sm y" data-lay="add">存現在的擺法</button></div>`
    : `<p class="bk-note">一間最多存 ${LAY_MAX} 套。要存新的，先刪掉一套，或存到其中一套上面。</p>`;
  openSheet(`<div class="hd">${ICON[roomId] || ICON.living}<span>${layLab(roomId)}的布置</span></div>
    <div class="yd-box lay-box">${layRes ? `<div class="lay-res"><b>換成「${sEsc(layRes.n)}」了。這幾樣沒有擺：</b><ul>${layRes.skip.map(x => `<li>${sEsc(x)}</li>`).join('')}</ul></div>` : ''}${add}${saved || !l.length ? '' : '<p class="bk-note lay-warn">現在的擺法還沒有存。</p>'}
      ${l.length ? `<ul class="lay-l">${l.map(row).join('')}</ul>` : '<p class="al-em">這一間還沒有存過布置。</p>'}
      <p class="bk-note">存的是家具擺在哪、壁紙、地板和燈，娃娃不會跟著換。換的時候，已經沒有的、擺在別間的家具會跳過，不會多出一件。</p></div>`);
  evOpen = false; alOpen = false;
}
$('#sheet').addEventListener('click', e => {
  const b = e.target.closest('[data-lay]'); if (!b || VISIT) return;
  layRes = null;
  const k = b.dataset.lay, i = b.dataset.i === undefined ? -1 : +b.dataset.i, l = layOf(roomId), L = l[i];
  const reopen = () => { trayKeep = true; try { layOpen(); } finally { trayKeep = false; } };
  // 全部擺上：關掉、跳一句；有跳過的：留在這一頁，最上面列出哪幾樣沒擺（一句話放不下）
  const go = X => { const r = layApply(X); layAsk = null; if (!r.skip.length) { layRes = null; $('#sheet').hidden = true; toast(`換成「${X.n}」了`); return; } layRes = {n: X.n, skip: r.skip}; reopen(); };
  if (k === 'add'){ const inp = $('#sheet .lay-in'); const X = laySave(inp ? inp.value : '', undefined); layAsk = null; if (X) toast(`存好了：「${X.n}」`); reopen(); return; }
  if (k === 'no'){ layAsk = null; reopen(); return; }
  if (!L) return;
  if (k === 'go'){ if (layNowSaved()) { go(L); return; } layAsk = {k: 'go', i}; reopen(); return; }
  if (k === 'gook'){ go(L); return; }
  if (k === 'savego'){ const X = laySave('', undefined); if (!X) { toast(`一間最多存 ${LAY_MAX} 套`); return; } go(L); return; }
  if (k === 'over'){ layAsk = {k: 'over', i}; reopen(); return; }
  if (k === 'overok'){ laySave(L.n, i); layAsk = null; toast(`「${L.n}」換成現在的擺法了`); reopen(); return; }
  if (k === 'del'){ layAsk = {k: 'del', i}; reopen(); return; }
  if (k === 'delok'){ l.splice(i, 1); save(); layAsk = null; reopen(); }
});
