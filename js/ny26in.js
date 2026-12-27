/* ================= 跨年短片接進遊戲（1203-164，2026-12-26） =================
   短片本身在 js/ny26.js（道具 ny26set、聲音 ny26snd，引擎是聖誕短片的 x25gl／x25set／x25snd／x25），要看的時候才抓，不放進 NEST_JS。這一檔：
   - 入口：都是 12/31 才出現（ny26Time）。12/31、1/1 客廳的窗戶起霧，擦開就進短片（1203-168，js/ny26win.js）；小屋地圖「回憶和手作」那一格（起霧的那幾天、還沒看過的人先不放，免得先看到片名）、12/31 薯餅寄的信、月曆的 12/31。
   - 看完（跳過也算）：送一本「今年最後一本小書」（家具，不用幣、每個人一本，重看不會再送）。點家裡的小書就打開來翻，不用重看短片；也可以往回翻。
   - 存檔只多一格 S.album.ny26 = {d 看完是哪一天, n 看過幾次}。照片不存：打開小書的時候照同一個劇本重新拍一次（js/ny26.js 的 build）。
   - 看到一半離開：看到第幾幕記在這台裝置（localStorage），下次問要繼續還是重新看。看完就清掉。
   - 跨年那十秒的倒數（js/cal.js）照舊。剛好在看短片的話，房間裡的倒數不演，關掉以後大家再跳起來說新年快樂，不會兩邊一起響。
   - 去朋友家、看明信片的時候都不出現。 */
const NY26_ID = 'nybook', NY26_KEY = 'nest.ny26.at', NY = {play: false, put: false, first: false, owe: false};
const ny26Has = () => typeof NY26 !== 'undefined' && !!NY26;
const ny26Ok = r => !!r && typeof r === 'object' && !Array.isArray(r) && /^\d{4}-\d\d-\d\d$/.test(r.d || '');
const ny26Rec = () => { const r = S.album && S.album.ny26; return ny26Ok(r) ? r : null; };
// 12/31 才看得到（使用者 12/27 指定）：信、地圖、月曆、窗戶、短片都看這一個。過了 12/31 一直都在；已經看過的人不會再被擋
const NY26_DAY = '2026-12-31', ny26Time = () => todayStr() >= NY26_DAY || !!ny26Rec();
// 兩台合併（js/account.js 的 mergeSave 會叫）：日期留比較早的，次數留比較多的，其他欄位照帶
function ny26Merge(m, g){ const n = r => Math.max(1, Math.floor(+r.n) || 1); if (!ny26Ok(g.ny26)) return; m.ny26 = ny26Ok(m.ny26) ? Object.assign({}, g.ny26, m.ny26, {d: g.ny26.d < m.ny26.d ? g.ny26.d : m.ny26.d, n: Math.max(n(g.ny26), n(m.ny26))}) : Object.assign({}, g.ny26, {n: n(g.ny26)}); }
const ny26Key = () => { const u = typeof acctUid === 'function' ? acctUid() : ''; return u ? NY26_KEY + '.' + u : NY26_KEY; };   // 換帳號不會問到別人看到第幾幕
const ny26At = v => { try { const k = ny26Key(); if (v === undefined) return Math.max(0, Math.min(5, parseInt(localStorage.getItem(k), 10) || 0)); if (v) localStorage.setItem(k, String(v)); else localStorage.removeItem(k); } catch (e) {} return 0; };

/* ---------- 抓檔案：跟聖誕短片共用引擎那四個，跑過的不重跑 ---------- */
let ny26P = null;
function ny26Load(){
  if (ny26Has()) return Promise.resolve(true); if (ny26P) return ny26P;
  const url = n => `js/${n}.js` + (typeof NEST_V !== 'undefined' ? '?v=' + NEST_V : ''), one = n => (x5Ran.has(n) ? Promise.resolve() : new Promise((res, rej) => { const s = document.createElement('script'); s.src = url(n); s.onload = () => { x5Ran.add(n); res(); }; s.onerror = () => { s.remove(); rej(new Error(n)); }; document.body.appendChild(s); }));
  ['ny26set', 'ny26town', 'ny26way', 'ny26snd', 'ny26fire', 'ny26out', 'ny26'].forEach(n => { if (x5Ran.has(n)) return; const l = document.createElement('link'); l.rel = 'preload'; l.as = 'script'; l.href = url(n); document.head.appendChild(l); });
  ny26P = (async () => { try { const a = await x5Load(); if (!a) return a; for (const n of ['ny26set', 'ny26town', 'ny26way', 'ny26snd', 'ny26fire', 'ny26out', 'ny26']) await one(n); return ny26Has(); } catch (e) { console.info('[ny26in] 短片的檔案這次沒抓到', e); return null; } finally { ny26P = null; } })();
  return ny26P;
}

/* ---------- 放短片 ---------- */
const ny26Held = () => NY.play || (typeof X5 !== 'undefined' && !!X5.play) || (x5Has() && !!X25.on);   // 這一部、聖誕短片或水晶球正在開
const NY_ICON = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M5.500 4.500h12.300a1.700 1.700 0 0 1 1.700 1.700v12.300a1.700 1.700 0 0 1-1.700 1.700H5.500z" fill="#d9b888"/><path d="M4.500 4.500h2.600v15.700H4.500a1 1 0 0 1-1-1V5.500a1 1 0 0 1 1-1z" fill="#a9764a"/><path d="M8.800 7.200h8.400v10.200H8.800z" fill="#f8efdc"/><path d="M13 8.600l1.100 2.400 2.600.300-1.900 1.800.500 2.600L13 14.400l-2.300 1.300.500-2.600-1.900-1.800 2.600-.300z" fill="#eebc4b"/></svg>';
const ny26Shut = () => { const sh = $('#sheet'); if (sh) sh.hidden = true; };
// 從入口進來：上次看到一半的話先問一聲
function ny26Open(){
  if (VISIT || ny26Held() || !ny26Time()) return; const k = ny26At(); if (!k){ ny26Play(0); return; }
  openSheet(`<div class="hd">${NY_ICON}<span>今年最後一張照片</span></div><div class="er-box"><p class="x5-note">上次看到第 ${k + 1} 幕。</p><div class="lt-row"><button type="button" class="btn y" data-nygo="${k}">繼續</button><button type="button" class="btn" data-nygo="0">重新觀看</button></div></div>`);
}
async function ny26Play(from){
  if (VISIT || ny26Held() || !ny26Time()) return; NY.play = true; NY.first = !ny26Rec(); NY.put = false; let r = false;
  const ok = x5Slow('出門中……'), has = await ny26Load(); ok(); if (x5Has() && X25.on){ NY.play = false; return; }
  try { r = has && !VISIT ? await NY26.play({from: from || 0, btns: ny26Btns(), at: k => ny26At(k), end: ny26Got, done: ny26Done}) : has; } catch (e) { console.info('[ny26in] 短片沒放成', e); }
  NY.play = false; if (r) return; if (has && (r === null || VISIT)) return;   // 載入的時候自己離開
  if (r === null || (has && X25.why === 'net')) toast('網路不太穩，等一下再點一次'); else if (has === false || X25.why === 'gl') ny26Plain();
}
// 看完：記下來、送小書。已經有的不會再送，也不會動到擺好的那一本
function ny26Got(){
  if (typeof saveLock !== 'undefined' && saveLock) return;   // 小窩在別的分頁打開了，這一頁存不進去：進度留著，下次接著看
  try {
    ny26At(0); const r = ny26Rec(); S.album.ny26 = r ? Object.assign({}, r, {n: Math.max(1, Math.floor(+r.n) || 1) + 1}) : {d: todayStr(), n: 1};
    if (!FURN_OWN[NY26_ID]){ FURN_OWN[NY26_ID] = 1; if (typeof newFurnAdd === 'function') newFurnAdd(NY26_ID); if (typeof renderTray === 'function') renderTray(); }
    save(); nywFix(true);
  } catch (e) { console.info('[ny26in] 沒記到', e); }
}
function ny26Done(){
  if (NY.first && ny26Rec()){ NY.first = false; setTimeout(() => { if (!NY.put) toast('今年最後一本小書放在收納架的「紀念」裡'); }, 900); }
}
const ny26Btns = () => [[ny26Spot() ? '回小窩看小書' : '把小書帶回小窩', ny26Home, 1], ['翻一翻小書', () => ny26Swap(ny26Book)], ['再看一次', () => ny26Swap(() => ny26Play(0))]];
function ny26Swap(fn){ NY.put = true; NY.first = false; X25.close(true); setTimeout(fn, 160); }
// 沒有 WebGL：看紙條，小書照樣送
function ny26Plain(){
  const first = !ny26Rec(); ny26Got();
  openSheet(`<div class="hd">${NY_ICON}<span>今年最後一張照片</span></div><div class="er-box"><p class="x5-note">原本只想拍一張照片。
後來發現，每一張都捨不得丟。
薯餅說，要把它一起帶到明年。

新年快樂。</p><p class="bk-note">這台裝置放不出立體的短片。用新一點的手機或電腦打開小窩，從小屋地圖再點一次就看得到。</p></div>`);
  if (first) setTimeout(() => toast('今年最後一本小書放在收納架的「紀念」裡'), 1200);
}

/* ---------- 帶回小窩（跟聖誕水晶球一樣的做法） ---------- */
const ny26Spot = () => { for (const r of Object.keys(home)) if (home[r] && Array.isArray(home[r].items)){ const it = home[r].items.find(i => i && i.kind === 'furn' && i.id === NY26_ID); if (it) return [r, it]; } return null; };
function ny26Put(){
  const has = ny26Spot(); if (has) return has; const L = home.living && home.living.items; if (!L || L.length >= 300) return null;
  const half = FURN[NY26_ID].w / 2, ok = ([x, y]) => !L.some(o => { if (!o || o.sit) return false; if (o.kind === 'furn'){ const q = FURN[o.id]; if (!q || q.wall || q.floor) return false; const w = sizeOf(o)[0] / 2; return Math.abs(o.x - x) < w + half - 1 && Math.abs(o.y - y) < 8; } return Math.abs(o.x - x) < half + 5 && Math.abs(o.y - y) < 5; });
  const [x, y] = X5_SPOT.find(ok) || X5_SPOT[0], it = {uid: uid++, kind: 'furn', id: NY26_ID, x, y, sit: null, seat: 0}; L.push(it); if (typeof newFurnDel === 'function') newFurnDel(NY26_ID); save(); return ['living', it];
}
function ny26Home(){
  if (VISIT) return; const at = ny26Put(); NY.put = !!at; X25.close(); if (!at){ toast('客廳放滿了，小書先放在收納架的「紀念」裡'); return; }
  setTimeout(() => {
    try {
      ny26Shut(); if (stwOpenNow()) stwClose(true); if (typeof setPage === 'function') setPage('room'); if (typeof renderTray === 'function') renderTray(); const far = roomId !== at[0]; if (far) goRoom(at[0]); else render();
      setTimeout(() => { if (roomId !== at[0]) return; const el = room.querySelector(`.it[data-u="${at[1].uid}"]`); if (el){ el.classList.add('x5-new'); setTimeout(() => el.classList.remove('x5-new'), 2400); } try { music.chime(4); } catch (e) {} }, far ? 1000 : 400);
    } catch (e) { console.info('[ny26in] 回家', e); }
  }, 500);
}

/* ---------- 家具：今年最後一本小書 ----------
   紙雕：一張小木凳，上面立著一本用長尾夾夾起來的小書；封面中間一顆金色星星，旁邊看得到一張一張的紙 */
function ny26SVG(){
  const T = mbTone(), {sh, L} = mbKit(T), cov = mbMix('#dcbf92', T.C.paper, .1), covD = mbMix('#b98a57', T.C.wood, .12), pg = mbMix('#fffaf0', T.C.paper, .4), pgD = mbMix(pg, T.edge, .22);
  const top = mbP('M8 45.500Q8 42.500 11 42.500H49Q52 42.500 52 45.500V47.200Q52 50 49 50H11Q8 50 8 47.200z'), leg = (x, k) => mbP(`M${x} 49h4.200l${k} 13.500h-3.600z`);
  // 書：封底、紙、封面，往右下一層一層錯開
  const back = mbP('M18.500 9.500L44.500 7.800Q46.300 7.700 46.400 9.500L47.600 42.500H19.500z'), pages = Array.from({length: 6}, (_, i) => mbP(`M${17.600 - i * .150} ${10.300 + i * .150}L${45.700 - i * .550} ${8.700 + i * .280}L${46.700 - i * .550} 42.500H${18.400 - i * .100}z`)(i % 2 ? pg : pgD)).join(''), front = mbP('M15 12.200Q14.900 10.500 16.600 10.400L40.900 9.900Q42.600 9.900 42.700 11.600L43.600 42.500H16.300z');
  return `<ellipse cx="30" cy="63" rx="23" ry="2" fill="${T.ink}" opacity=".12"/>` + L(leg(12, -1.600), T.edge, .4) + L(leg(43.800, 1.600), T.edge, .4) + L(mbP('M14 54.500h32v2.200H14z'), T.edgeD, .2) + L(top, T.top, .6) + mbP('M8.200 47.500H51.800Q51.400 50 49 50H11Q8.600 50 8.200 47.500z')(T.body)
    + sh(back, .5) + back(covD) + pages + L(front, cov, .4) + mbP('M15 12.200Q14.900 10.500 16.600 10.400L19.600 10.340L21 42.500H16.300z')(covD)
    // 封面中間：一塊米白的紙、一圈細線、星星
    + L(mbP('M23.600 17.200Q23.500 15.700 25 15.700L36.900 15.500Q38.400 15.500 38.450 17L38.950 33.900Q39 35.400 37.500 35.400H25.700Q24.200 35.400 24.150 33.900z'), mbMix('#f8efdc', T.C.paper, .4), .25) + L(mbStar(31.300, 25.900, 6.900, 3.050), T.gold, .4) + mbP('M31.300 19L31.300 25.900L29.500 23.400zM37.900 23.800L31.300 25.900L34.200 26.900zM35.400 31.500L31.300 25.900L31.300 29zM27.200 31.500L31.300 25.900L28.400 26.900zM24.700 23.800L31.300 25.900L29.500 23.400z')(T.goldD).replace('/>', ' opacity=".34"/>')
    // 書背的長尾夾
    + L(mbR(12.700, 23.200, 6.300, 8, 1), T.goldD, .3) + mbR(12.700, 23.200, 6.300, 3.200, 1)(T.gold) + `<path d="M13 25Q7.800 25.400 8 27.300T13 29.500" fill="none" stroke="${T.goldD}" stroke-width="1.100" stroke-linecap="round"/>`;
}
Object.assign(FURN, {[NY26_ID]: {room: 'living', season: 'ny26', adv: '從小屋地圖看一次「今年最後一張照片」', name: '今年最後一本小書', vb: [60, 65], w: 13, svg: ny26SVG}});
if (typeof TRAY_SEASON !== 'undefined') TRAY_SEASON.ny26 = '跨年';
if (typeof SEASON_FURN !== 'undefined' && !SEASON_FURN.includes(NY26_ID)) SEASON_FURN.push(NY26_ID);
{ const prev = trayHow; trayHow = function(kind, id){ return kind === 'furn' && id === NY26_ID ? ['看完短片', FURN[NY26_ID].adv] : prev.apply(this, arguments); }; }
if (typeof roomUnquarantine === 'function') try { roomUnquarantine(); } catch (e) { console.info('[ny26in]', e); }   // 比 js/main.js 晚定義，擺在房間裡的先被收著：現在放回去

/* ---------- 點小書：打開來翻 ---------- */
async function ny26Book(){
  if (VISIT || ny26Held() || !ny26Time()) return; NY.play = true; let r = false; const ok = x5Slow('翻開小書……'), has = await ny26Load(); ok(); if (x5Has() && X25.on){ NY.play = false; return; }
  try { r = has && !VISIT ? await NY26.book({btns: [['從頭播放', () => NY26.f && NY26.f.bookPlay && NY26.f.bookPlay(), 1], ['再看一次短片', () => ny26Swap(() => ny26Play(0))]], done: ny26Done}) : has; } catch (e) { console.info('[ny26in]', e); }
  NY.play = false; if (r || (has && (r === null || VISIT))) return; if (r === null || (has && X25.why === 'net')) toast('網路不太穩，小書等一下再打開'); else if (has === false || X25.why === 'gl') ny26Note();
}
// 打不開立體的：至少看得到書上夾著的那張紙條
function ny26Note(){ openSheet(`<div class="hd">${NY_ICON}<span>今年最後一本小書</span></div><div class="er-box"><p class="x5-note">原本只想拍一張照片。
後來發現，每一張都捨不得丟。
薯餅說，要把它一起帶到明年。</p><p class="bk-note">這台裝置打不開立體的小書。</p></div>`); }
{ const prev = typeof onFurnTap === 'function' ? onFurnTap : null; onFurnTap = function(it){ if (it && it.id === NY26_ID && !VISIT){ x5Wake(); ny26Book(); return true; } return prev ? prev(it) : false; }; }

/* ---------- 起霧的窗戶（1203-168） ----------
   12/31、1/1（1/2 早上跟聖誕布置一起收）客廳的窗戶起霧，上面有手指畫的圖：九個在框裡、一個在框外。看完短片換成十個都在框裡，多一顆星星。
   12/31 23:30～1/1 00:30 霧先散掉，看得到煙火和倒數。去朋友家、看明信片、裝飾自己家以外的地方都不畫。
   這裡只有房間裡那一扇小的和「點得到」；放大來擦在 js/ny26win.js，點了才抓。不加存檔欄位：看過沒有就看 S.album.ny26。 */
const NYW = {on: false, st: [], bare: null, key: '', said: 'nest.ny26.fog'};
const nywMan = (x, y, wave) => `M${x - 2.5} ${y - .2}a2.5 2.8 0 0 1 5 0V${y + 3.2}q0 1.6-1.6 1.6h-1.8q-1.6 0-1.6-1.6zM${x} ${y + 4.7}v-1.1M${x - .9} ${y - .5}v.3M${x + .9} ${y - .5}v.3M${x - .8} ${y + .9}q.8.8 1.6 0` + (wave ? `M${x + 2.5} ${y + 1.2}q1.9-.5 2.3-3` : '');
const nywStar = (x, y, R) => { let d = ''; for (let i = 0; i < 10; i++){ const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? R * .45 : R; d += (i ? 'L' : 'M') + (x + Math.cos(a) * r).toFixed(2) + ' ' + (y + Math.sin(a) * r).toFixed(2); } return d + 'z'; };
const NYW_BEFORE = 'M20.4 16.4Q38 15.2 58.2 16.2Q59 31 58.4 46.4Q38 47.2 20 46.6Q19.4 31 20.4 16.4z' + [26, 33.6, 46.4, 53].map(x => nywMan(x, 22.2)).join('') + [23.8, 30.2, 36.2, 44.4, 51.4].map(x => nywMan(x, 38.4)).join('') + nywMan(65.4, 38.6);
const NYW_AFTER = 'M18.4 15.6Q40 14.6 68 15.4Q68.9 31 68.2 46.6Q40 47.4 18 46.8Q17.6 31 18.4 15.6z' + [24, 31.6, 54.6, 62].map(x => nywMan(x, 22.6)).join('') + nywStar(46.4, 21.4, 4.3) + [22, 28.6, 35.4, 45, 51.8].map(x => nywMan(x, 38.4)).join('') + nywMan(60, 38.6, 1);
// 現在有沒有霧
function nywOn(){
  if (VISIT || !ny26Time() || typeof xmOn !== 'function' || !xmOn()) return false; const d = todayStr().slice(5), t = new Date(), m = t.getHours() * 60 + t.getMinutes();
  return (d >= '12-31' || d < '01-03') && !(d === '12-31' && m >= 1410) && !(d === '01-01' && m < 30);
}
const nywWait = () => nywOn() && !ny26Rec() && !ny26At();   // 還沒看過、也還沒看到一半：從窗戶進去
const nywCut = s => { const i = s.indexOf('<path d="M39.1'), j = s.search(/<(?:rect|path)[^>]*?[ "M]39\.1[ "]/); return i >= 0 ? i : j >= 0 ? j : s.search(/<path d="M40 9v44/); };   // 十字窗框前面
function nywFog(){
  const seen = !!ny26Rec(), W = seen ? [] : NYW.st, m = W.length ? `<mask id="nyw-m" maskUnits="userSpaceOnUse" x="0" y="0" width="80" height="62"><path fill="#fff" d="M0 0h80v62H0z"/><path fill="none" stroke="#000" stroke-width="11" stroke-linecap="round" stroke-linejoin="round" d="${W.map(s => 'M' + s.map(p => p.x + ' ' + p.y).join('L') + (s.length < 2 ? 'h.01' : '')).join('')}"/></mask>` : '';
  return `${m}<g class="nyw-fog"${m ? ' mask="url(#nyw-m)"' : ''}><path fill="#b9c6e6" opacity=".97" d="M8 8h64v42H8z"/><path fill="#e8eefb" opacity=".5" d="M8 50V43q8-5 15-2t15 1 14-2 20 2v8z"/><path fill="none" stroke="#3a4880" stroke-width=".95" stroke-linecap="round" stroke-linejoin="round" d="${seen ? NYW_AFTER : NYW_BEFORE}"/></g>`;
}
NYW.bare = winSVG;
winSVG = function(){ const s = NYW.bare.apply(this, arguments); try { if (roomId !== 'living' || !nywOn()) return s; const i = nywCut(s); return i < 0 ? s : s.slice(0, i) + nywFog() + s.slice(i); } catch (e) { return s; } };
// 透明的按鈕蓋在窗戶上（窗戶本身點不到）。all：連窗戶一起重畫
function nywFix(all){
  try {
    const on = !VISIT && roomId === 'living' && nywOn(), old = room.querySelector('.nyw-b'); NYW.key = nywKey(); if (all && !VISIT && roomId === 'living') $('#win').innerHTML = winSVG(isNight());
    if (!on){ if (old) old.remove(); return; } const b = old || document.createElement('button'); if (!old){ b.type = 'button'; b.className = 'fx nyw-b'; b.addEventListener('click', () => { x5Wake(); nywTap(true); }); room.appendChild(b); }
    b.setAttribute('aria-label', ny26Rec() ? '客廳的窗戶，上面畫著十個人和一顆星星' : '客廳的窗戶起霧了，上面有人用手指畫了圖'); b.classList.toggle('new', nywWait()); if (nywWait()) nywHint();
  } catch (e) { console.info('[ny26in] 窗戶', e); }
}
const nywKey = () => [nywOn(), !!ny26Rec(), !!ny26At(), roomId].join();
// 一天說一次，之後就不再提
function nywHint(){
  if (NYW.ht) return; NYW.ht = setTimeout(() => { NYW.ht = 0; try { const sh = $('#sheet'), t = todayStr(); if (localStorage.getItem(NYW.said) === t || !nywWait() || roomId !== 'living' || page !== 'room' || ny26Busy() || (sh && !sh.hidden) || document.querySelector('.cover:not([hidden]),.over,.tour,.stw,#toast.on')) return; localStorage.setItem(NYW.said, t); toast('客廳的窗戶起霧了'); } catch (e) {} }, 3500);
}
let nywP = null;
function nywLoad(){ if (typeof NYWIN !== 'undefined') return Promise.resolve(true); return nywP || (nywP = new Promise(r => { const s = document.createElement('script'); s.src = 'js/ny26win.js' + (typeof NEST_V !== 'undefined' ? '?v=' + NEST_V : ''); s.onload = () => r(true); s.onerror = () => { s.remove(); nywP = null; r(false); }; document.body.appendChild(s); })); }
async function nywTap(back){
  if (VISIT || NYW.on || ny26Held() || !nywOn()) return; if (!ny26Rec() && ny26At()){ ny26Open(); return; }   // 看到一半：直接問要不要繼續
  if (await nywLoad()) NYWIN.open(back); else toast('網路不太穩，等一下再點一次');
}
// 從信過來：先回到客廳，再走近窗戶
function nywVisit(){
  if (VISIT) return; ny26Shut(); if (!nywOn()){ ny26Open(); return; } if (typeof stwOpenNow === 'function' && stwOpenNow()) stwClose(true); setPage('room'); const far = roomId !== 'living'; if (far) goRoom('living'); nywLoad(); setTimeout(() => { if (roomId === 'living') nywTap(); }, far ? 1300 : 500);
}
{ const prev = fixPaint; fixPaint = function(){ const r = prev.apply(this, arguments); nywFix(); return r; }; }
setInterval(() => { if (VISIT || NYW.on) return; if (NYW.key !== nywKey()) nywFix(true); else if (nywWait() && roomId === 'living') nywHint(); }, 10000);   // 時間到了起霧、散掉；剛剛在忙沒說到的，等一下再說
setTimeout(() => nywFix(true), 0);

/* ---------- 入口：小屋地圖、信、月曆 ---------- */
{ const prev = mapOpen; mapOpen = function(){
    const r = prev.apply(this, arguments); try { const hm = document.querySelector('#sheet .hm'); if (hm && !VISIT && ny26Time() && !nywWait() && !hm.querySelector('[data-nyopen]')) (hm.querySelector('.hm-grp.hm-two') || hm).insertAdjacentHTML('beforeend', `<button type="button" class="btn gd-in" data-nyopen="1" style="grid-column:1/-1">${NY_ICON}<span>今年最後一張照片</span></button>`); } catch (e) { console.info('[ny26in] 地圖', e); } return r;
  }; }
{ const prev = calInfo; calInfo = function(s){
    const h = prev.apply(this, arguments); if (VISIT || !s || calMonthOf(s) !== calM || s.slice(5) !== '12-31' || s < '2026-12-31' || s > todayStr()) return h;
    return h + `<ul class="cal-mem"><li><button type="button" data-nyopen="1"><span class="cal-ic">${NY_ICON}</span><span>今年最後一張照片</span></button></li></ul>`;
  }; }
{ const sh = document.getElementById('sheet'); if (sh) sh.addEventListener('click', e => { const a = e.target.closest('[data-nyopen]'), b = e.target.closest('[data-nygo]'), w = e.target.closest('[data-nywin]'); if (!a && !b && !w) return; x5Wake(); if (w) nywVisit(); else if (b){ ny26Shut(); ny26Play(+b.dataset.nygo || 0); } else ny26Open(); }); }

/* ---------- 跨年那十秒：短片（或小書）開著就先不演，關掉再補 ---------- */
const ny26Busy = () => NY.play || NYW.on || (x5Has() && !!X25.on);
{ const prev = calSayAll; calSayAll = function(){ if (ny26Busy()) return; return prev.apply(this, arguments); }; }
{ const prev = calNyeHappy; calNyeHappy = function(){ if (ny26Busy()){ if (!NY.owe){ NY.owe = true; const t = setInterval(() => { if (ny26Busy()) return; clearInterval(t); setTimeout(() => { NY.owe = false; try { if (nyeLate() && !VISIT && page === 'room') calNyeHappy(); } catch (e) {} }, 1200); }, 1000); } return; } return prev.apply(this, arguments); }; }
{ const prev = nestTabAway; nestTabAway = function(){ const r = prev.apply(this, arguments); try { if (NYW.on) NYWIN.close(true); if (NY.play || (x5Has() && X25.on)) X25.close(true); } catch (e) {} return r; }; }   // 別的分頁打開了：短片收掉，才看得到那張卡
{ const prev = roamPaused; roamPaused = function(){ return ny26Busy() || prev.apply(this, arguments); }; }

/* ---------- 娃娃自己走去翻（js/lifeact.js）：看過短片、小書擺在這一間才會 ---------- */
if (typeof LIFE_ACTS !== 'undefined') try { LIFE_ACTS.push({id: 'nybook', furn: [NY26_ID], quiet: 1, prop: 'book', mark: 'heart', hold: 12, who: {sloth: 3, dog: 1, dino: 1, platy: 1, moodeng: 1, snoopy: 1, egg: 1, piggy: 1, nyanko: 1},
  L: {sloth: ['啊……是那天的星星。'], dog: ['汪！這裡有我！'], dino: ['我的屁股還是很帥！吼！'], platy: ['這台相機可以拍吃的嗎？'], moodeng: ['這次我沒有站歪！！'], snoopy: ['本作家的第一本無字小說。'], egg: ['躺得不錯。'], piggy: ['我跟你講，這本可是連拍的。'], nyanko: ['本大爺的餅乾呢？']}}); } catch (e) { console.info('[ny26in]', e); }
