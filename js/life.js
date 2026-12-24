/* 小窩的三種樣子、按鈕的說明、收納架的搜尋和喜愛（1224）
   使用者 12/24：「設計三種可以自由切換的使用模式」「新增房間名稱顯示，改善左側功能圖示的辨識程度，支援滑鼠懸停說明及手機操作」
   「家具收納區應可以收合、展開、搜尋、分類及標記喜愛的物品」。
   - 生活：收納架整個收掉，房間放大（橫的畫面房間也變寬一點），娃娃照樣可以拖。
   - 布置：原本的樣子，收納架都在。
   - 拍照：上面的按鈕、左邊那排、收納架、電燈開關都藏起來，只剩房間；下面一條小小的「拍一張｜回來」，幾秒沒動就變淡。
   選了哪一種只記在這台裝置（localStorage），不進存檔；拍照不記，重新整理回到上一種。
   喜愛的家具、壁紙、地板記在 S.album.life.fav（album 在雲端規則的白名單裡，不用改規則）；兩台合併時兩邊的都留（lifeMerge，js/account.js 會叫）。
   這個檔要排在 NEST_JS 很後面：它包住 trayTo、renderTray、renderNav。 */
const LIFE_MODE_KEY = 'shubingNest.mode';
const LIFE_MODES = {
  live: ['生活', '收起收納架，房間放大', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4.500 12.500v-2a3 3 0 0 1 3-3h9a3 3 0 0 1 3 3v2"/><path d="M3 12.500a2 2 0 0 1 4 0V15h10v-2.500a2 2 0 0 1 4 0V18H3z"/><path d="M6 18v2M18 18v2"/></svg>'],
  deco: ['布置', '娃娃、家具、牆地、紀念品都在旁邊', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="3.500" y="3.500" width="7" height="7" rx="1.500"/><rect x="13.500" y="3.500" width="7" height="7" rx="1.500"/><rect x="3.500" y="13.500" width="7" height="7" rx="1.500"/><path d="M17 14v6M14 17h6"/></svg>'],
  photo: ['拍照', '按鈕都藏起來，只看房間', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8.500h3l1.500-2.500h7L17 8.500h3v10H4z"/><circle cx="12" cy="13" r="3.200"/></svg>'],
};
let lifeMode = 'deco', lifeBack = 'deco';
try { const v = localStorage.getItem(LIFE_MODE_KEY); if (v === 'live' || v === 'deco') lifeMode = v; } catch (e) {}
function lifeApply(){
  const r = document.documentElement;
  r.classList.toggle('md-live', lifeMode === 'live'); r.classList.toggle('md-photo', lifeMode === 'photo');
  const b = document.getElementById('modeBtn');
  if (b){ b.innerHTML = LIFE_MODES[lifeMode][2]; b.setAttribute('aria-label', `現在是${LIFE_MODES[lifeMode][0]}模式，點一下換`); }
  lifeBar();
  // 房間那一格的大小變了：重排一次（收納架的佔位、地圖鈕置中都聽 resize）
  try { if (typeof layout === 'function') layout(); } catch (e) {}
  try { dispatchEvent(new Event('resize')); } catch (e) {}
}
function lifeSetMode(m){
  if (!LIFE_MODES[m] || m === lifeMode) return;
  if (m === 'photo') lifeBack = lifeMode;
  if (m !== 'deco' && typeof trayState !== 'undefined' && trayState === 'f') try { lifeTrayTo('c'); } catch (e) {}
  if (lifeMode === 'photo' && lifeFocus) lifeFocusOff();
  lifeMode = m;
  if (m !== 'photo') try { localStorage.setItem(LIFE_MODE_KEY, m); } catch (e) {}
  lifePopShut(); lifeApply();
}
// 有人要打開收納架（去擺新家具、導覽、點「打開收納架」）：生活、拍照時先換回布置，不然打開了也看不到
const lifeTrayTo = trayTo;
trayTo = function(st){ if (st === 'f' && lifeMode !== 'deco'){ if (lifeFocus) lifeFocusOff(); lifeMode = 'deco'; try { localStorage.setItem(LIFE_MODE_KEY, 'deco'); } catch (e) {} lifeApply(); } return lifeTrayTo(st); };
/* ---------- 換模式的按鈕和小卡 ---------- */
(function(){
  const top = document.querySelector('.top'), home = document.getElementById('homeBtn'); if (!top) return;
  const b = document.createElement('button'); b.type = 'button'; b.id = 'modeBtn'; b.className = 'ib w sm';
  b.setAttribute('aria-haspopup', 'menu'); b.setAttribute('aria-expanded', 'false');
  top.insertBefore(b, home ? home.nextSibling : top.firstChild);
  b.addEventListener('click', () => { const p = document.getElementById('modePop'); if (p && !p.hidden) lifePopShut(); else lifePopOpen(); });
})();
function lifePopShut(){ const p = document.getElementById('modePop'); if (!p || p.hidden) return; p.hidden = true; const b = document.getElementById('modeBtn'); if (b) b.setAttribute('aria-expanded', 'false'); }
function lifePopOpen(){
  const b = document.getElementById('modeBtn'), sc = document.getElementById('screen'); if (!b || !sc) return;
  let p = document.getElementById('modePop');
  if (!p){ p = document.createElement('div'); p.id = 'modePop'; p.className = 'bks-pop md-pop'; p.setAttribute('role', 'menu'); sc.appendChild(p); }
  p.innerHTML = Object.entries(LIFE_MODES).map(([k, [t, s, ic]]) => `<button class="bks-it${k === lifeMode ? ' on' : ''}" data-mode="${k}" role="menuitemradio" aria-checked="${k === lifeMode}"><span class="bks-ic">${ic}</span><span class="bks-tx"><b>${t}</b><small>${s}</small></span></button>`).join('');
  p.innerHTML += `<div class="md-fc"><span class="bks-tx"><b>陪伴</b><small>娃娃安靜陪你一段時間，按鈕都收起來</small></span>${typeof coChips === 'function' ? coChips() : ''}<span class="md-fcb"><button type="button" data-focus="25">25 分</button><button type="button" data-focus="50">50 分</button><button type="button" data-focus="0">不計時</button></span></div>`;
  p.hidden = false; b.setAttribute('aria-expanded', 'true');
  const o = sc.getBoundingClientRect(), r = b.getBoundingClientRect(), M = 8;
  p.style.maxHeight = (sc.clientHeight - M * 2) + 'px';
  p.style.left = Math.round(Math.max(M, Math.min(sc.clientWidth - p.offsetWidth - M, r.left - o.left))) + 'px';
  p.style.top = Math.round(Math.max(M, Math.min(sc.clientHeight - p.offsetHeight - M, r.bottom - o.top + 8))) + 'px';
}
document.addEventListener('click', e => { const it = e.target.closest && e.target.closest('[data-mode]'); if (it){ lifeSetMode(it.dataset.mode); return; } const f = e.target.closest && e.target.closest('[data-focus]'); if (f) lifeFocusStart(+f.dataset.focus || 0); });
document.addEventListener('pointerdown', e => { if (e.target.closest && !e.target.closest('#modePop,#modeBtn')) lifePopShut(); }, true);
addEventListener('resize', lifePopShut);
/* ---------- 拍照模式下面那一條 ---------- */
let lifeBarT = 0;
function lifeBar(){
  const sc = document.getElementById('screen'); if (!sc) return;
  let bar = document.getElementById('mdBar');
  if (bar && (lifeMode !== 'photo' || bar.classList.contains('fc') !== !!lifeFocus)){ bar.remove(); bar = null; }
  if (lifeMode !== 'photo'){ clearTimeout(lifeBarT); return; }
  if (!bar){
    bar = document.createElement('div'); bar.id = 'mdBar'; bar.className = 'md-bar' + (lifeFocus ? ' fc' : '');
    bar.innerHTML = lifeFocus ? `<span class="md-clock" id="mdClock" role="timer" aria-live="off"></span><button type="button" data-mdbar="back">結束</button>` : `<button type="button" data-mdbar="shot">${LIFE_MODES.photo[2]}拍一張</button><button type="button" data-mdbar="back">回來</button>`;
    sc.appendChild(bar);
    bar.addEventListener('click', e => {
      const k = (e.target.closest('[data-mdbar]') || {dataset: {}}).dataset.mdbar; if (!k) return;
      lifeSetMode(lifeBack);
      if (k === 'shot' && typeof photoTake === 'function') setTimeout(() => { try { photoTake(); } catch (x) {} }, 120);   // 等房間排回原本的大小再拍
    });
  }
  lifeBarWake();
}
function lifeBarWake(){ const bar = document.getElementById('mdBar'); if (!bar) return; bar.classList.remove('dim'); clearTimeout(lifeBarT); lifeBarT = setTimeout(() => bar.classList.add('dim'), 3200); }
['pointerdown', 'pointermove'].forEach(k => document.addEventListener(k, () => { if (lifeMode === 'photo') lifeBarWake(); }, {passive: true}));
document.addEventListener('keydown', e => { if (e.key === 'Escape' && lifeMode === 'photo') lifeSetMode(lifeBack); });
// 離開房間頁（去娃娃機、回封面、去朋友家）時拍照模式自己結束，不然沒有按鈕可以回來
/* ---------- 陪伴：25 分、50 分、不計時 ----------
   使用者 12/24：「增加25分鐘、50分鐘及自由陪伴模式……不要將專注功能設計成有壓力的打卡或排名制度」。
   就是拍照模式的樣子（只剩房間），下面那一條換成剩下的時間和「結束」。娃娃照樣過自己的日子，吵的事少做（js/lifeact.js 看 lifeFocus）。
   時間到：這一間醒著的一隻娃娃說一句、上面跳一行字，然後回到原本的模式。不記次數、不給幣、不存檔；重新整理就結束。 */
let lifeFocus = null;
const LIFE_FOCUS_END = {sloth: '辛苦了，休息一下喔。', egg: '做完了。一起躺一下吧。', dog: '汪！你好棒！出去走走！', moodeng: '時間到！！起來跳一跳！！', nyanko: '哼，還不錯。去喝口水。', dino: '嘿嘿，你好專心喔。', snoopy: '這一章寫完了，休息。', piggy: '很好，效率我給九十分。', platy: '你好認真，喝點水吧。'};
function lifeFocusStart(min){
  lifePopShut(); if (lifeFocus) lifeFocusOff();
  if (lifeMode !== 'photo') lifeSetMode('photo');
  lifeFocus = {start: Date.now(), end: min ? Date.now() + min * 60000 : 0, t: setInterval(lifeFocusTick, 1000), sc: typeof coSel === 'string' ? coSel : '', said: {}};   // sc 一起做什麼（js/company.js），空的就是隨意
  lifeBar(); lifeFocusTick();
  if (typeof coStart === 'function' && coStart(min)) return;
  toast(min ? `陪你 ${min} 分鐘，慢慢來` : '陪著你，想結束再按「結束」');
}
function lifeFocusOff(){ if (!lifeFocus) return; clearInterval(lifeFocus.t); lifeFocus = null; if (typeof coOff === 'function') coOff(); }
function lifeFocusTick(){
  const f = lifeFocus; if (!f) return;
  const c = document.getElementById('mdClock'), now = Date.now(), sec = Math.max(0, Math.round(((f.end || now) - (f.end ? now : f.start)) / 1000)), mm = String(Math.floor(sec / 60)).padStart(2, '0'), ss = String(sec % 60).padStart(2, '0');
  const co = typeof CO !== 'undefined' && CO[f.sc], bye = co && (co.nap || f.sc === 'tea') ? CO_END : LIFE_FOCUS_END;
  if (c) c.textContent = (co ? co.t + '・' : '') + (f.end ? `還有 ${mm}:${ss}` : `陪了 ${mm}:${ss}`);
  if (f.end && now >= f.end){
    lifeSetMode(lifeBack);
    toast(co ? co.end : '時間到了。起來動一動，喝口水吧');
    setTimeout(() => { try { const l = roamDolls().filter(i => !i.guest && !asleep(i.id) && LIFE_FOCUS_END[i.id]); if (l.length && !roamPaused()){ const it = l[Math.floor(Math.random() * l.length)]; roamSay(it, bye[it.id]); if (typeof skfxMark === 'function') skfxMark(it.id, 'heart'); } } catch (e) {} }, 900);
  }
}
document.addEventListener('visibilitychange', () => { if (!document.hidden) lifeFocusTick(); });
{ const prev = setPage; setPage = function(p){ if (lifeMode === 'photo' && p !== 'room') lifeSetMode(lifeBack); return prev(p); }; }

/* ---------- 按鈕的說明 ----------
   電腦：滑鼠移到按鈕上，旁邊出現一張小字條。手機：按住半秒也會出現，放開後這一下不算點擊。
   字用按鈕原本的 aria-label，只取逗號前面那一段（「信箱，3 封沒看」→「信箱」）。字條放在整個畫面上，不會被左邊那一欄切掉。 */
const LIFE_TIP_SEL = '.top .ib,.top .cam,.top .coin,.hudwrap .ib,.hudwrap .cam,.hudwrap .rbtn,.mapc button,#tray .tab[data-tab],#lsw,.tray-find button';
let lifeTipT = 0, lifeTipEat = false;
function lifeTipShow(b){
  const sc = document.getElementById('screen'); if (!sc || !b || !b.isConnected) return;
  const txt = (b.getAttribute('aria-label') || '').split('，')[0].trim(); if (!txt) return;
  let t = document.getElementById('lfTip'); if (!t){ t = document.createElement('div'); t.id = 'lfTip'; t.className = 'lf-tip'; t.setAttribute('aria-hidden', 'true'); sc.appendChild(t); }
  t.textContent = txt; t.hidden = false;
  const o = sc.getBoundingClientRect(), r = b.getBoundingClientRect(), col = !!b.closest('.hudwrap') && getComputedStyle(b.parentNode).flexDirection === 'column';
  let x = col ? r.right - o.left + 8 : r.left - o.left + r.width / 2 - t.offsetWidth / 2, y = col ? r.top - o.top + r.height / 2 - t.offsetHeight / 2 : r.bottom - o.top + 7;
  if (!col && y + t.offsetHeight > sc.clientHeight - 6) y = r.top - o.top - t.offsetHeight - 7;
  t.style.left = Math.round(Math.max(6, Math.min(sc.clientWidth - t.offsetWidth - 6, x))) + 'px'; t.style.top = Math.round(Math.max(6, y)) + 'px';
}
function lifeTipHide(){ clearTimeout(lifeTipT); const t = document.getElementById('lfTip'); if (t) t.hidden = true; }
if (matchMedia('(hover:hover)').matches){
  document.addEventListener('mouseover', e => { const b = e.target.closest && e.target.closest(LIFE_TIP_SEL); if (!b){ lifeTipHide(); return; } clearTimeout(lifeTipT); lifeTipT = setTimeout(() => lifeTipShow(b), 350); });
  document.addEventListener('mousedown', lifeTipHide, true);
}
document.addEventListener('pointerdown', e => {
  if (e.pointerType === 'mouse') return;
  const b = e.target.closest && e.target.closest(LIFE_TIP_SEL); if (!b) return;
  clearTimeout(lifeTipT); lifeTipT = setTimeout(() => { lifeTipShow(b); lifeTipEat = true; }, 520);
}, true);
['pointerup', 'pointercancel'].forEach(k => document.addEventListener(k, e => { if (e.pointerType === 'mouse') return; clearTimeout(lifeTipT); if (lifeTipEat) lifeTipT = setTimeout(() => { lifeTipHide(); lifeTipEat = false; }, 1300); }, true));
document.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' && !lifeTipEat && (Math.abs(e.movementX) > 6 || Math.abs(e.movementY) > 6)) clearTimeout(lifeTipT); }, {capture: true, passive: true});
document.addEventListener('click', e => { if (lifeTipEat && e.target.closest && e.target.closest(LIFE_TIP_SEL)){ e.stopPropagation(); e.preventDefault(); } }, true);
document.addEventListener('contextmenu', e => { if (e.target.closest && e.target.closest(LIFE_TIP_SEL) && e.pointerType !== 'mouse' && lifeTipEat) e.preventDefault(); });
// 左邊那一排按鈕下面的小字（css 只在夠高的橫畫面顯示）
const LIFE_LB = {swap: '娃娃機', shopBtn: '小店', mailBtn: '信箱', evBtn: '小事', bookBtn: '訪客簿', albBtn: '相簿', booksBtn: '本子', palBtn: '朋友', omBtn: '出門'};
function lifeLabels(){ Object.entries(LIFE_LB).forEach(([id, t]) => { const b = document.getElementById(id); if (b && b.dataset.lb !== t) b.dataset.lb = t; }); }
lifeLabels(); setTimeout(lifeLabels, 1500);

/* ---------- 收納架：搜尋、只看喜愛的、在格子上標喜愛 ---------- */
const lifeData = () => { const a = S.album; if (!a.life || typeof a.life !== 'object' || Array.isArray(a.life)) a.life = {}; return a.life; };
const lifeFavs = () => { const d = lifeData(); if (!d.fav || typeof d.fav !== 'object' || Array.isArray(d.fav)) d.fav = {}; return d.fav; };
const lifeFavKey = t => (t.dataset.furn ? t.dataset.furn : t.dataset.wall ? 'w_' + t.dataset.wall : t.dataset.floor ? 'l_' + t.dataset.floor : '');
const LIFE_HEART = '<svg viewBox="0 0 24 24"><path d="M12 20s-7.500-4.600-7.500-10A4.300 4.300 0 0 1 12 7.400 4.300 4.300 0 0 1 19.500 10c0 5.400-7.500 10-7.500 10z"/></svg>';
let lifeQ = '', lifeFavOnly = false, lifeMoreWas = null, lifeShutWas = null;
// 兩台裝置合併（js/account.js 的 mergeSave 叫）：喜愛的兩邊都留
function lifeMerge(m, g){
  const ok = o => o && typeof o === 'object' && !Array.isArray(o);
  if (!ok(g.life)) return;
  if (!ok(m.life)){ m.life = JSON.parse(JSON.stringify(g.life)); return; }
  if (ok(g.life.fav)){ if (!ok(m.life.fav)) m.life.fav = {}; Object.keys(g.life.fav).forEach(k => { if (g.life.fav[k]) m.life.fav[k] = 1; }); }
  // 小發現（js/secret.js）：兩邊找到的都留，日期留早的那一個
  if (ok(g.life.eggs)){ if (!ok(m.life.eggs)) m.life.eggs = {}; Object.keys(g.life.eggs).forEach(k => { const v = g.life.eggs[k]; if (typeof v === 'string' && (!m.life.eggs[k] || v < m.life.eggs[k])) m.life.eggs[k] = v; }); }
  // 花園裡看到的（js/garden.js）：一樣兩邊都留
  if (ok(g.life.yseen)){ if (!ok(m.life.yseen)) m.life.yseen = {}; Object.keys(g.life.yseen).forEach(k => { const v = g.life.yseen[k]; if (typeof v === 'string' && (!m.life.yseen[k] || v < m.life.yseen[k])) m.life.yseen[k] = v; }); }
  if (typeof wallMerge === 'function') wallMerge(m.life, g.life);
  if (typeof spMerge === 'function') spMerge(m.life, g.life);     // 店裡做的（js/shopplay.js）
  if (typeof diyMerge === 'function') diyMerge(m.life, g.life);   // 手作、做給娃娃的小東西（js/diy.js）
  if (typeof lifeStoryMerge === 'function') lifeStoryMerge(m.life, g.life);
}
(function(){
  const tr = document.getElementById('tray'), box = document.getElementById('items'); if (!tr || !box) return;
  const bar = document.createElement('div'); bar.className = 'tray-find';
  bar.innerHTML = `<label class="tf-in"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round"><circle cx="10.500" cy="10.500" r="6"/><path d="M15.500 15.500L20 20"/></svg><input type="search" id="trayQ" placeholder="找名字" aria-label="在收納架裡找名字" autocomplete="off" enterkeyhint="search" maxlength="12"></label><button type="button" class="tf-fav" id="trayFav" aria-pressed="false" aria-label="只看喜愛的">${LIFE_HEART}</button>`;
  tr.insertBefore(bar, box);
  const q = bar.querySelector('#trayQ');
  q.addEventListener('input', () => { lifeQ = q.value.trim(); renderTray(); });
  q.addEventListener('keydown', e => { if (e.key === 'Enter') q.blur(); e.stopPropagation(); });
  bar.querySelector('#trayFav').addEventListener('click', e => { lifeFavOnly = !lifeFavOnly; e.currentTarget.setAttribute('aria-pressed', lifeFavOnly); e.currentTarget.classList.toggle('on', lifeFavOnly); renderTray(); });
  // 格子角落的愛心：先攔下來，不要當成點那一格（那會把家具擺出去）
  box.addEventListener('click', e => {
    const h = e.target.closest('.tf-h'); if (!h) return;
    e.stopPropagation(); e.preventDefault();
    const k = h.dataset.fav, f = lifeFavs(); if (!k) return;
    if (f[k]) delete f[k]; else { if (Object.keys(f).length >= 150){ toast('喜愛的太多了，先拿掉幾個再標'); return; } f[k] = 1; }
    save(); renderTray();
  }, true);
})();
{
  const prev = renderTray;
  renderTray = function(){
    // 找東西的時候：收起來的那幾組、「還沒有的」先都打開，不然找不到；清掉搜尋就照原本的
    if (lifeQ){
      if (lifeMoreWas === null){ lifeMoreWas = Object.assign({}, trayMore); lifeShutWas = Object.assign({}, trayShut); }
      Object.keys(trayShut).forEach(k => { trayShut[k] = false; });
      Object.keys(trayMore).forEach(k => { trayMore[k] = true; });
    } else if (lifeMoreWas){ Object.assign(trayMore, lifeMoreWas); Object.assign(trayShut, lifeShutWas); lifeMoreWas = lifeShutWas = null; }
    prev();
    const box = document.getElementById('items'); if (!box) return;
    const favs = (typeof VISIT !== 'undefined' && VISIT) ? {} : lifeFavs(), isDoll = tab === 'doll';
    const bar = document.querySelector('.tray-find'); if (bar){ bar.classList.toggle('nofav', isDoll); const fb = bar.querySelector('#trayFav'); if (fb) fb.hidden = isDoll; }
    const favOnly = lifeFavOnly && !isDoll, q = lifeQ.toLowerCase();
    let head = null, shown = 0, first = null, any = 0;
    const flush = () => { if (head && !shown && (q || favOnly)) head.hidden = true; };
    [...box.children].forEach(el => {
      if (!el.classList.contains('tile')){
        flush(); head = el.matches('.grp,.tray-more') ? el : null; shown = 0; first = null;
        if ((q || favOnly) && el.matches('.tray-set,.tray-em')) el.hidden = true;
        return;
      }
      const k = lifeFavKey(el), lock = el.classList.contains('lock'), on = !!(k && favs[k]);
      if (k && !lock) el.insertAdjacentHTML('beforeend', `<span class="tf-h${on ? ' on' : ''}" data-fav="${k}" role="button" aria-label="${on ? '拿掉喜愛' : '標成喜愛'}">${LIFE_HEART}</span>`);
      const name = ((el.getAttribute('aria-label') || '').split('，')[0] + ' ' + el.textContent).toLowerCase();
      if ((q && !name.includes(q)) || (favOnly && !on)){ el.hidden = true; return; }
      shown++; any++;
      // 喜愛的排在這一組最前面
      if (on && first && first !== el) box.insertBefore(el, first); else if (!on && !first) first = el;
    });
    flush();
    let em = box.querySelector('.tf-em'); if (em) em.remove();
    if ((q || favOnly) && !any) box.insertAdjacentHTML('beforeend', `<p class="al-em tray-em tf-em">${q ? `找不到「${q.replace(/[<>&"]/g, '')}」。` : '還沒有標喜愛的。格子右上角的愛心點一下就標好了。'}</p>`);
  };
}
lifeApply();
try { renderTray(); } catch (e) {}

/* ---------- 房間的光（css/life.css）----------
   使用者 12/24：「窗戶、牆壁及地板的光影效果」「夜晚室內的局部燈光」。
   房間裡多兩層不擋點擊的東西：窗戶照在地上的一道光（白天亮、晚上淡淡的月光、下雨和關燈時沒有），
   和晚上開著燈時四周暗一點的邊。檯燈那些本來只有關燈才亮的光暈，晚上開燈時也淡淡亮著（css）。
   只是畫面效果：不進存檔，拍照（另外重畫的）不會拍到。 */
(function(){
  if (typeof room === 'undefined' || room.querySelector('.lf-beam')) return;
  ['lf-beam', 'lf-vig'].forEach(c => { const e = document.createElement('div'); e.className = c; e.setAttribute('aria-hidden', 'true'); room.appendChild(e); });
})();
