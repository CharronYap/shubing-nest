/* 手機操作（2026-12-25，P2 第五項）：小屋地圖分類、指南搜尋、收納架排序、擺設復原一步。
   使用者的改善計畫：「小屋地圖底部 9 項沒有分類、指南沒有搜尋、沒有復原」「收納架排序」「12px 以下的字和 M5 的按鈕」（字和按鈕大小在 css/life.css 最後面）。
   這個檔排在 NEST_JS 最後面：包住 mapOpen、guideOpen、renderTray、load，原本的功能都不改。 */

/* ---------- 小屋地圖下面分三組 ----------
   原本是三個開關、六顆鈕接成一長串。照用途收在一起，裡面的鈕還是原本那幾個（事件都照舊）。以後別的檔再加鈕，沒列在這裡的會留在最下面 */
const HD_MAP = [
  ['回憶和手作', ['[data-wlopen]', '[data-dyopen]', '[data-rcopen]', '[data-scopen]'], 'hm-two'],
  ['設定', ['[data-roam]', '[data-fmv]', '[data-sfx]', '[data-setopen]'], 'hm-set'],
  ['說明', ['[data-gdopen]'], ''],
];
function hdMap(){
  const hm = document.querySelector('#sheet .hm'); if (!hm || VISIT || hm.querySelector('.hm-sec')) return;
  const old = hm.querySelector('.hm-two');
  HD_MAP.forEach(([t, sel, c]) => {
    const l = sel.map(s => hm.querySelector(s)).filter(Boolean).map(b => b.closest('.roam-sw') || b); if (!l.length) return;
    const h = document.createElement('div'), box = document.createElement('div'); h.className = 'al-sec hm-sec'; h.textContent = t; box.className = ('hm-grp ' + c).trim();
    hm.append(h, box); l.forEach(b => box.appendChild(b));
  });
  if (old && !old.children.length) old.remove();
}
if (typeof mapOpen === 'function'){ const prev = mapOpen; mapOpen = function(){ const r = prev.apply(this, arguments); try { hdMap(); } catch (e) { console.info('[handy]', e); } return r; }; }

/* ---------- 指南搜尋 ---------- */
function hdGuideFind(q){
  const box = document.querySelector('#sheet .gd-box'); if (!box) return 0;
  const w = q.trim().toLowerCase().split(/\s+/).filter(Boolean); let n = 0, head = null, any = 0;
  const flush = () => { if (head) head.hidden = !!w.length && !any; };
  [...box.children].forEach(e => {
    if (e.classList.contains('al-sec')){ flush(); head = e; any = 0; }
    else if (e.classList.contains('gd-it')){ const t = (e.querySelector('.tx2') || e).textContent.toLowerCase(), ok = w.every(x => t.includes(x)); e.hidden = !ok; if (ok){ any++; n++; } }
  });
  flush();
  const em = box.querySelector('.gd-em'); em.hidden = n > 0; if (!n) em.textContent = `找不到「${q.trim()}」，換個說法試試。`;
  return n;
}
if (typeof guideOpen === 'function'){
  const prev = guideOpen;
  guideOpen = function(){
    const r = prev.apply(this, arguments), top = document.querySelector('#sheet .gd-box .gd-top');
    if (top && !document.getElementById('gdQ')){
      top.insertAdjacentHTML('afterend', `<label class="tf-in gd-q"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round"><circle cx="10.500" cy="10.500" r="6"/><path d="M15.500 15.500L20 20"/></svg><input type="search" id="gdQ" placeholder="找功能，例如：備份" aria-label="在指南裡找功能" autocomplete="off" enterkeyhint="search" maxlength="12"></label><p class="al-em gd-em" role="status" hidden></p>`);
      const q = document.getElementById('gdQ');
      q.addEventListener('input', () => hdGuideFind(q.value));
      q.addEventListener('keydown', e => { if (e.key === 'Enter') q.blur(); if (e.key !== 'Escape') e.stopPropagation(); });
    }
    return r;
  };
}

/* ---------- 收納架排序 ----------
   用手機內建的選單挑。家具和紀念品兩頁有，每一組裡面排；喜愛的照樣在最前面。選了哪一種記在這台裝置 */
const HD_SORT = {'': '照平常', name: '照名字', 'new': '新拿到的在前', ser: '同系列放一起'}, HD_SORT_KEY = 'shubingNest.traySort';
let hdSort = '';
try { const v = localStorage.getItem(HD_SORT_KEY); if (v && HD_SORT[v]) hdSort = v; } catch (e) {}
const hdSer = id => { const s = typeof furnSeries === 'function' && furnSeries(id); return s ? s.name : FURN[id].collab ? '～' + (FURN[id].egCh || FURN[id].collab) : '～～'; };   // 沒有系列的排後面
function hdSortTiles(){
  const box = document.getElementById('items'), on = tab === 'furn' || tab === 'keep', sel = document.querySelector('.tf-sort');
  if (sel) sel.hidden = !on; if (!box || !on || !hdSort) return;
  const val = {}, at = id => (typeof furnAtOf === 'function' && furnAtOf(id)) || 0, zh = new Intl.Collator('zh-Hant');
  const get = e => { const id = e.dataset.furn; return val[id] = val[id] || (hdSort === 'name' ? furnName(id) : hdSort === 'new' ? at(id) : hdSer(id)); };
  const run = l => {
    if (l.length < 2) return; const end = l[l.length - 1].nextSibling, fav = e => e.querySelector('.tf-h.on') ? 0 : 1;
    l.map((e, i) => [e, i]).sort(([a, i], [b, j]) => fav(a) - fav(b) || (hdSort === 'new' ? get(b) - get(a) : zh.compare(get(a), get(b))) || i - j).forEach(([e]) => box.insertBefore(e, end));
  };
  let l = [];
  [...box.children].forEach(e => { if (e.matches('.tile[data-furn]')) l.push(e); else { run(l); l = []; } }); run(l);
}
{ const prev = renderTray; renderTray = function(){ const r = prev.apply(this, arguments); try { hdSortTiles(); } catch (e) { console.info('[handy]', e); } return r; }; }
{
  const fav = document.getElementById('trayFav');
  if (fav){
    fav.insertAdjacentHTML('beforebegin', `<label class="tf-fav tf-sort${hdSort ? ' on' : ''}"><svg viewBox="0 0 24 24"><path d="M5 7h14M5 12h9M5 17h5" stroke-linecap="round"/></svg><select id="traySort" aria-label="排序">${Object.entries(HD_SORT).map(([k, t]) => `<option value="${k}"${k === hdSort ? ' selected' : ''}>${t}</option>`).join('')}</select></label>`);
    const s = document.getElementById('traySort');
    s.addEventListener('change', () => { hdSort = HD_SORT[s.value] ? s.value : ''; try { localStorage.setItem(HD_SORT_KEY, hdSort); } catch (e) {} s.parentNode.classList.toggle('on', !!hdSort); renderTray(); });
  }
}

/* ---------- 擺設復原一步 ----------
   搬動、擺出來、收回去、從別間搬過來、換壁紙地板之後，房間右下角出現「復原」，15 秒內按一下回到上一步。
   - 只記這一次動到的那幾樣（那一件，和原本坐在上面的娃娃），不是把整間倒回去：這段時間娃娃去旅行、收到新東西都不受影響。
   - 按下去先核對：那幾樣還在剛剛放的地方才復原；已經又變了、娃娃出門了，就說沒辦法，什麼都不動。
   - 只在記憶體，不進存檔。換房間、去朋友家、換整套布置就不能復原了。 */
const HD_MS = 15000;
let hdU = null, hdB = null, hdPick = null, hdT = 0;
const hdRooms = () => [...new Set([...RIDS, 'yard'])].filter(r => home[r] && Array.isArray(home[r].items));
const hdCopy = i => JSON.parse(JSON.stringify(i));
const hdSnap = () => Object.fromEntries(hdRooms().map(r => [r, {wall: home[r].wall, floor: home[r].floor, its: new Map(home[r].items.map(i => [i.uid, hdCopy(i)]))}]));
const hdSame = (n, a) => !!n && !!a && n.id === a.id && Math.abs(n.x - a.x) < .05 && Math.abs(n.y - a.y) < .05 && (n.sit || null) === (a.sit || null) && (n.sit ? (n.seat | 0) === (a.seat | 0) : true);
// 跟動之前比：哪幾樣變了。mine 是這一次動的；跟著變的只算原本坐在被收走那件上面的娃娃
function hdDiff(B, mine){
  const c = [], N = hdSnap(), gone = new Set();
  Object.keys(B).forEach(r => { if (!N[r]) return; new Set([...B[r].its.keys(), ...N[r].its.keys()]).forEach(u => {
    const b = B[r].its.get(u) || null, a = N[r].its.get(u) || null; if (!mine(b || a) || (b && a && hdSame(b, a))) return;
    c.push({r, u, b, a, main: 1}); if (b && !a) gone.add(r + ':' + u);
  }); });
  Object.keys(B).forEach(r => { if (N[r]) B[r].its.forEach((b, u) => { const a = N[r].its.get(u); if (b.kind === 'doll' && a && b.sit && !a.sit && gone.has(r + ':' + b.sit)) c.push({r, u, b, a}); }); });
  const w = Object.keys(B).filter(r => N[r] && (N[r].wall !== B[r].wall || N[r].floor !== B[r].floor)).map(r => ({r, b: [B[r].wall, B[r].floor], a: [N[r].wall, N[r].floor]}));
  return c.length || w.length ? {c, w} : null;
}
function hdHide(){ clearTimeout(hdT); hdU = null; const b = document.getElementById('undoBtn'); if (b) b.hidden = true; }
function hdOffer(u){
  if (!u || VISIT) return; hdU = u;
  let b = document.getElementById('undoBtn');
  if (!b){
    b = document.createElement('button'); b.type = 'button'; b.id = 'undoBtn'; b.className = 'undo-b';
    b.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5L4.500 9.500 9 14"/><path d="M5 9.500h9a5 5 0 0 1 0 10h-3"/></svg><span>復原</span>';
    b.setAttribute('aria-label', '復原剛剛的擺設'); b.addEventListener('click', hdUndo); document.getElementById('area').appendChild(b);
  }
  b.hidden = false; clearTimeout(hdT); hdT = setTimeout(hdHide, HD_MS);
}
function hdUndo(){
  const u = hdU; hdHide(); if (!u || VISIT) return false;
  const at = c => home[c.r] && home[c.r].items.find(i => i.uid === c.u), no = () => { toast('後來又變了，這一步沒辦法復原'); return false; };
  for (const c of u.c){
    if (!home[c.r]) return no(); if (!c.main) continue; const n = at(c), k = (c.b || c.a).kind, id = (c.b || c.a).id;
    if (c.a ? !hdSame(n, c.a) : !!n) return no();
    if (c.b && !c.a){   // 收走的要放回來：確定沒有擺到別的地方去、也還是自己的
      const put = u.c.filter(q => q.main && q.a && !q.b && q.a.id === id && q.a.kind === k).length;
      if (k === 'furn' ? !FURN_OWN[id] || furnPlacedN(id) - put >= furnOwnN(id) : whereDoll(id) !== null && !put) return no();
    }
  }
  if (u.w.some(w => home[w.r].wall !== w.a[0] || home[w.r].floor !== w.a[1])) return no();
  const calm = it => { const s = RS[it.uid]; if (!s) return; try { lifeStop(it); if (home[roomId].items.includes(it)) roamHome(it); } catch (e) {} s.rest = Date.now() + 60000; };
  u.c.filter(c => c.main && !c.b).forEach(c => removeItem(c.u, home[c.r].items));                                   // 擺出來的收回去
  u.c.filter(c => c.main && !c.a).forEach(c => home[c.r].items.push(hdCopy(c.b)));                                  // 收走的放回來
  u.c.filter(c => c.b && c.a).forEach(c => {                                                                        // 搬動的搬回去、站起來的坐回去
    const n = at(c); if (!n || (!c.main && !hdSame(n, c.a))) return;
    if (n.kind === 'doll') calm(n);
    const busy = c.b.sit && home[c.r].items.some(o => o !== n && o.kind === 'doll' && o.sit === c.b.sit && (o.seat | 0) === (c.b.seat | 0));
    n.x = c.b.x; n.y = c.b.y; n.sit = busy ? null : c.b.sit; n.seat = c.b.seat;
  });
  u.w.forEach(w => { [home[w.r].wall, home[w.r].floor] = w.b; });
  if (u.w.length) paintRoom(); render(); save(); toast('復原了'); return true;
}
{
  // 拖動：手指按下去之前先記一份（要排在 js/roam.js 前面，它會把晃到別處的娃娃先算到現在的位置），放開之後比一比
  const can = () => !VISIT && page === 'room' && !(typeof hidePicking !== 'undefined' && hidePicking);
  document.addEventListener('pointerdown', e => { hdB = hdPick = null; if (can() && e.target.closest && e.target.closest('#room .it,#room .fx,#room .st-note')) hdB = hdSnap(); }, true);
  addEventListener('pointerup', () => { hdPick = hdB && drag && drag.moved ? drag.it.uid : null; }, true);
  addEventListener('pointerup', () => { const B = hdB, u = hdPick; hdB = hdPick = null; if (B && u != null) hdOffer(hdDiff(B, i => i.uid === u)); });
  // 收納架點一格
  const box = document.getElementById('items'); let S0 = null, T0 = null;
  box.addEventListener('click', e => { const t = e.target.closest('.tile'); S0 = T0 = null; if (!t || t.classList.contains('lock') || !can() || e.target.closest('.tf-h')) return; T0 = {...t.dataset}; S0 = hdSnap(); }, true);
  box.addEventListener('click', () => { if (!S0) return; const B = S0, t = T0; S0 = T0 = null; hdOffer(hdDiff(B, i => t.furn ? i.kind === 'furn' && i.id === t.furn : t.doll ? i.kind === 'doll' && i.id === t.doll : false)); });
  const prev = load; load = function(){ hdHide(); return prev.apply(this, arguments); };
  if (typeof layApply === 'function'){ const pl = layApply; layApply = function(){ hdHide(); return pl.apply(this, arguments); }; }
}
