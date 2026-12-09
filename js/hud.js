/* 上面的按鈕版面（2026-11-26 使用者指定的排法，所有人的預設）
   第一排（最上面那條）：左 回封面｜中 地圖鈕（現在這間的圖示和名字，左右各一個箭頭）｜右 幣、相機
   第二排（浮在房間上方）：左 娃娃機、小店（一組）｜右 信箱、今天的小事（一組）
     （2026-11-26 改：原本獨立的訪客簿鈕收進朋友面板 js/friend.js；去朋友家時那顆還在，開的是朋友的訪客簿）
   第三排：左 相簿、本子｜右 朋友
     （2026-11-27 改：紀念冊、旅行、花園三本從相簿裡拿出來，合成一顆「本子」，點了在下面彈出一張小卡；
       朋友搬到原本音樂的位置，音樂只留封面那一顆 #coverMusic，js/music.js 用 .mbtn 找按鈕，照樣能開關）
   - 地圖鈕：點中間開小屋地圖（js/rooms.js），點箭頭換到上一間、下一間（照房間的順序，花園排最後，頭尾相接）。
     原本那排要左右捲的房間圖示拿掉了：電腦上用滑鼠拖不動。換房間靠箭頭、小屋地圖、房間兩邊的門口，都不用橫向捲。
   - 同一組的按鈕包在同一個膠囊形的底裡；紅點和數字照舊在各自那顆上。
   - 娃娃機那一頁：回房間的鈕、幣的位置跟房間頁一樣；小店、信箱、訪客簿、朋友、相簿、本子、相機、地圖鈕在那一頁藏起來。
   - 回封面：不登出、不清東西，只是回到封面，再按開始回到剛剛那一間。
   做法：按鈕還是原本各個檔案做出來的那幾顆（事件都在上面），這裡只是把它們搬進新的容器裡。 */
// 以前的版面調整模式（?layout=1）已經整個拿掉，沒有任何地方再讀它的設定；這台裝置如果還留著舊設定，順手清掉
try { localStorage.removeItem('shubingNest.layout'); } catch (e) {}
// 本子：一疊三本書，畫法照 HUD_HOME（只有線、圓頭）
const HUD_BOOKS = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.400" stroke-linecap="round" stroke-linejoin="round"><rect x="3.500" y="15.500" width="17" height="4.500" rx="1"/><rect x="5.500" y="11" width="14" height="4.500" rx="1"/><rect x="4.500" y="6.500" width="12.500" height="4.500" rx="1" transform="rotate(-8 10.750 8.750)"/><path d="M7 15.500v4.500M16.500 11v4.500"/></svg>';
const HUD_HOME = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.400" stroke-linecap="round" stroke-linejoin="round"><path d="M4 11.500L12 4.500l8 7"/><path d="M6.500 10.500V19.500h11V10.500"/><path d="M10 19.500v-5h4v5"/></svg>';
(function(){
  const top = $('.top'), topr = top.querySelector('.topr');
  const mk = (tag, cls, html) => { const e = document.createElement(tag); e.className = cls; if (html) e.innerHTML = html; return e; };
  // 第一排：回封面｜#nav（地圖鈕）｜保底點（娃娃機那頁）｜幣、相機
  const homeB = mk('button', 'ib w sm', HUD_HOME); homeB.id = 'homeBtn'; homeB.setAttribute('aria-label', '回封面');
  homeB.addEventListener('click', () => {
    const cv = $('#cover'); if (!cv) return;
    $('#sheet').hidden = true;
    cv.classList.remove('cv-out'); cv.hidden = false;
  });
  top.insertBefore(homeB, top.firstChild);
  const cam = $('#camBtn'); if (cam) topr.appendChild(cam);
  // 第二、三排：緊接在第一排下面。房間頁是浮在房間上方（不佔位置），娃娃機那頁佔位置（娃娃機會自己縮小）
  const wrap = mk('div', 'hudwrap'), hud = mk('div', 'hud'); hud.id = 'hud';
  const r2 = mk('div', 'hud-row'), r3 = mk('div', 'hud-row');
  const gL = mk('div', 'hud-g hud-l'), gR = mk('div', 'hud-g hud-r'), aL = mk('div', 'hud-g hud-a'), aR = mk('div', 'hud-g hud-m');
  const bks = mk('button', 'ib w sm', HUD_BOOKS); bks.id = 'booksBtn'; bks.setAttribute('aria-label', '紀念冊、旅行、花園');
  bks.setAttribute('aria-haspopup', 'menu'); bks.setAttribute('aria-expanded', 'false'); topr.appendChild(bks);
  [['#swap', gL], ['#shopBtn', gL], ['#mailBtn', gR], ['#evBtn', gR], ['#bookBtn', gR], ['#albBtn', aL], ['#booksBtn', aL], ['#palBtn', aR]].forEach(([sel, box]) => { const e = $(sel); if (e) box.appendChild(e); });
  r2.append(gL, gR); r3.append(aL, aR); hud.append(r2, r3); wrap.appendChild(hud);
  top.parentNode.insertBefore(wrap, top.nextSibling);
})();
// 地圖鈕：‹ 現在這間 ›。箭頭帶 data-r（js/room.js 原本的點擊處理會換房間），中間是 .rmap（js/rooms.js 開小屋地圖）
renderNav = function(cur){
  const list = roomList();
  const r = cur || (typeof yardOn !== 'undefined' && yardOn ? 'yard' : (goingTo ?? roomId));
  const i = Math.max(0, list.indexOf(r)), prev = list[(i - 1 + list.length) % list.length], next = list[(i + 1) % list.length];
  const name = ROOM_LABEL[r] || '';
  $('#nav').innerHTML = `<div class="mapc">
    <button class="mc-a" data-r="${prev}" aria-label="上一間：${ROOM_LABEL[prev]}">‹</button>
    <button class="mc-m rmap" aria-label="小屋地圖，現在在${name}">${ICON[r] || ''}<span class="nm">${name}</span></button>
    <button class="mc-a" data-r="${next}" aria-label="下一間：${ROOM_LABEL[next]}">›</button></div>`;
};
renderNavTo = function(r){ renderNav(r); };
/* 地圖鈕對準房間的正中間（2026-12-03 使用者：「這個畫面沒置中很難受看了」）
   上面那一排左邊一顆、右邊三顆，地圖鈕夾在中間，所以本來就偏左一點；橫的畫面（FIX-10）房間又在左邊按鈕和右邊收納架中間，
   地圖鈕卻是照整個畫面排，看起來跟房間差了一百多 px。這裡量房間（花園的時候量花園）的中心，把地圖鈕往那邊推，
   最多推到碰到左右的按鈕為止（窄的手機上推不到就停在最近的地方）。只動地圖鈕的 transform，房間、座標都不動 */
function navCenter(){
  const nav = $('#nav'), m = nav && nav.querySelector('.mapc'); if (!m) return;
  // 量 #area 不量 #stage：房間在 #area 裡一定置中，而換房間時 #stage 會滑動（transform），滑到一半量會量錯
  const box = ['#area', '#yard'].map(s => $(s)).find(e => e && e.offsetParent !== null && e.getBoundingClientRect().width > 0);
  if (!box || nav.offsetParent === null){ m.style.transform = ''; return; }
  // 現在推了多少：照算出來的樣式讀（.mapc 有 transition，推到一半時位置還在動）。扣掉它就是沒推時的位置
  let cur = 0; try { const t = getComputedStyle(m).transform; if (t && t !== 'none') cur = new DOMMatrix(t).m41; } catch (e) {}
  const s = box.getBoundingClientRect(), n = nav.getBoundingClientRect(), r = m.getBoundingClientRect();
  const left = r.left - cur, right = r.right - cur;
  const dx = Math.max(n.left - left, Math.min(n.right - right, (s.left + s.width / 2) - (left + r.width / 2)));
  m.style.transform = Math.abs(dx) >= 1 ? `translateX(${Math.round(dx)}px)` : '';
}
{
  const prevNav = renderNav;
  renderNav = function(cur){ prevNav(cur); navCenter(); };
  let q = 0; const later = () => { if (!q) q = requestAnimationFrame(() => { q = 0; navCenter(); }); };
  if (typeof ResizeObserver === 'function'){ const ro = new ResizeObserver(later); ['#nav', '#area', '#yard'].forEach(s => { const e = $(s); if (e) ro.observe(e); }); }
  addEventListener('resize', later);
  [300, 1200, 2600].forEach(ms => setTimeout(later, ms));
}
// 在哪一頁（房間／娃娃機）記在畫面上，css 才知道哪幾顆要藏
{
  const prev = setPage;
  setPage = function(p){ prev(p); screen.classList.toggle('pg-claw', p === 'claw'); bksSync(); };
  screen.classList.toggle('pg-claw', typeof page !== 'undefined' && page === 'claw');
}
/* ---------- 本子：紀念冊、旅行、花園（2026-11-27） ----------
   點了從按鈕下面彈出一張小卡，三行一行一本；點一行收起來、打開那一本。點小卡外面或再按一次按鈕也收起來。
   紀念冊：沒登入而且一本都沒有時還是列出來，灰的，點了開帳號視窗（跟指南的 gdAcct 一樣），這樣三行的位置不會變。
   三本裡的「返回」都是直接關掉面板回房間（js/memo.js、js/travel.js、js/yard.js）。 */
function bksSync(){   // 跟相簿一樣只在房間頁出現（js/main.js 的 setPage 管 #albBtn）
  const b = $('#booksBtn'), a = $('#albBtn'); if (b && a) b.hidden = a.hidden;
  bksShut();
}
function bksShut(){
  const p = $('#booksPop'); if (!p || p.hidden) return;
  p.hidden = true; const b = $('#booksBtn'); if (b) b.setAttribute('aria-expanded', 'false');
}
function bksOpen(){
  const b = $('#booksBtn'); if (!b) return;
  let p = $('#booksPop');
  // 小卡放在整個畫面（#screen）上，不放在按鈕那一組裡：橫的畫面左邊那一欄（css 的 .hudwrap）會捲、超出的會被切掉，
  // 下一組的「朋友」也會蓋在上面（2026-12-03 使用者：「這個畫面被切掉了」）。位置照按鈕現在在哪裡算（bksPlace）
  if (!p){ p = document.createElement('div'); p.id = 'booksPop'; p.className = 'bks-pop'; p.setAttribute('role', 'menu'); (document.getElementById('screen') || document.body).appendChild(p); }
  const lock = !sNet() && !(typeof memoList === 'function' && memoList().length);
  const row = (k, ic, t, s, off) => `<button class="bks-it${off ? ' off' : ''}" data-bks="${k}" role="menuitem"><span class="bks-ic">${ic}</span><span class="bks-tx"><b>${t}</b><small>${s}</small></span></button>`;
  p.innerHTML = row('memo', HEART(), '紀念冊', lock ? '登入以後才有' : '跟朋友一起做過的事', lock)
    + row('tv', typeof TV_BAG_ICON !== 'undefined' ? TV_BAG_ICON : CARD_ICON, '旅行', '明信片、合照、護照')
    + row('yd', typeof YARD_ICON !== 'undefined' ? YARD_ICON : ICON.yard, '花園', '花和小客人');
  p.hidden = false; b.setAttribute('aria-expanded', 'true');
  bksPlace();
}
/* 小卡的位置：按鈕排成一橫排時（直的手機、平板）在按鈕下面、左邊對齊；排成左邊一欄時（橫的畫面、電腦）在按鈕右邊、上緣對齊。
   都不超出畫面：左右、上下各留 8px，放不下就往回推（太矮的畫面就從最上面開始，裡面可以捲） */
function bksPlace(){
  const p = $('#booksPop'), b = $('#booksBtn'); if (!p || p.hidden || !b) return;
  const box = p.offsetParent || document.body, o = box.getBoundingClientRect(), r = b.getBoundingClientRect();
  const W = box.clientWidth || innerWidth, H = box.clientHeight || innerHeight, M = 8;
  const row = b.parentNode && getComputedStyle(b.parentNode).flexDirection === 'row';
  p.style.maxHeight = (H - M * 2) + 'px';
  const pw = p.offsetWidth, ph = p.offsetHeight;
  let x = row ? r.left - o.left : r.right - o.left + 10, y = row ? r.bottom - o.top + 8 : r.top - o.top;
  x = Math.max(M, Math.min(W - pw - M, x)); y = Math.max(M, Math.min(H - ph - M, y));
  p.style.left = Math.round(x) + 'px'; p.style.top = Math.round(y) + 'px';
}
addEventListener('resize', bksShut);
{ const w = $('.hudwrap'); if (w) w.addEventListener('scroll', bksShut, {passive: true}); }
$('#booksBtn').addEventListener('click', () => { const p = $('#booksPop'); if (p && !p.hidden) bksShut(); else bksOpen(); });
document.addEventListener('click', e => {
  const it = e.target.closest && e.target.closest('[data-bks]');
  if (!it) return;
  const k = it.dataset.bks, off = it.classList.contains('off');
  bksShut();
  if (k === 'memo'){ if (off){ if (typeof gdAcct === 'function') gdAcct(); else { const a = $('#coverAcct'); if (a) a.click(); } } else if (typeof memoOpen === 'function') memoOpen(); }
  else if (k === 'tv'){ if (typeof tvAlbumOpen === 'function'){ tvBig = null; tvPicN = 30; tvAlbumOpen(); } }
  else if (k === 'yd'){ if (typeof yardBookOpen === 'function') yardBookOpen(); }
});
// 點小卡外面就收起來（不擋下這一下，點到別的東西照樣有反應）
document.addEventListener('pointerdown', e => { if (e.target.closest && !e.target.closest('#booksPop,#booksBtn')) bksShut(); }, true);
bksSync();
renderNav();
/* 相簿按鈕換成薯餅（1203-75，使用者 12/10：「這個 icon 換成薯餅」）
   原本是一本書加愛心（index.html 的 svg），換成房間裡那張薯餅去背照片（img/sloth.png，本來就有白邊），按鈕底色、陰影、位置不動。
   兩種樣子：alb-full 整隻、alb-face 頭部特寫（照片縮小看不清楚臉時用），class 掛在按鈕上。使用者 12/10 挑了頭部特寫 */
(function(){
  const b = $('#albBtn'); if (!b) return;
  b.classList.add('alb-pic', 'alb-face');
  b.innerHTML = `<span class="alb-ph"><img src="${SPR.sloth}" alt="" draggable="false"></span>`;
})();
