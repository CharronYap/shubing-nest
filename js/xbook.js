/* ================= 年度聖誕紀念冊「薯餅的冬日回憶」和收攤小劇場（1203-102，改版第四階段；使用者 12/12 的改版需求第七、八節） =================
   一、紀念冊（S.album.xbook = {年份: 一冊}）
   - 市集收攤以後自動做一本（1/2 早上 7 點以後第一次打開；1/1 演完收攤小劇場時先做一本，收攤以後再照最後的樣子補齊一次，之後就不再變）。
     只有今年真的來過市集的人才有（市集期間打開過小窩、或今年有吊飾、蓋章、照片的紀錄）。每年一冊，永久留著；本子（js/hud.js）多一行「薯餅的冬日回憶」。
   - 內容都照玩家真的資料，不用示意數字：大樹上真的掛的吊飾（誰掛的）、蓋章本蓋了幾格、找到小薑餅人幾次、收到的聖誕卡（朋友寄的）、寫給娃娃的卡片、
     拍照區拍的照片（照 S.album.xmph 重畫）、一起逛市集的娃娃（掛吊飾的、拍照的、收到卡片的、去過市集的）、一段紀念的話。
   - 沒做到的不寫：哪一頁沒有東西就整頁不放，不寫「還差幾個」、不寫沒蓋滿。一定有封面、大樹、一起逛市集的娃娃、最後一頁。
   - 手作剪貼簿的樣子：牛皮紙、紙膠帶、白邊照片、剪紙的雪花和松枝；左右翻頁（也可以按箭頭、鍵盤左右）。最後一頁可以重看收攤小劇場。
   二、收攤小劇場〈市集收攤了〉
   - 1/1（市集最後一天）冒「！」；錯過的：之後打開小窩照樣冒（到 3/31），看過就不再冒，明年再有。相簿看得到、可以重看，紀念冊最後一頁也能重看。
   - 演員是家裡有的娃娃（沒有的不借），晚上的大聖誕樹前面：攤位的燈一盞一盞熄掉，大樹照你真的掛的吊飾亮著，每一隻說一句告別的話。
   - 畫面慢慢暗下來回到小窩：擺了音樂盒的話，換到那一間，音樂盒自己打開放〈白色聖誕節〉，小娃娃慢慢轉，大家過去坐著聽；
     沒有音樂盒（或收在收納架）就換一個結尾：大家走到窗邊看雪，不會自己多擺一件家具。最後一句「市集收起來了，冬天的回憶留在小窩裡。」，接著打開紀念冊。
   - 可以跳過（直接到紀念冊）；跟其他市集小劇場一樣第一次看完 1 枚幣、加一點好感。 */

/* ---------- 哪一年的市集 ---------- */
// 某一天屬於哪一年的市集（收攤以後也算，到下一次開市前）：12/11 以後是今年，其他是去年
const xbSeasonOf = (t = todayStr()) => (t.slice(5) >= '12-11' ? +t.slice(0, 4) : +t.slice(0, 4) - 1);
const xbIn = (t, Y) => typeof t === 'string' && t >= `${Y}-12-11` && t <= `${Y + 1}-01-02`;
const xbClosed = () => typeof xmOn === 'function' && !xmOn() && todayStr().slice(5) < '12-11';
// 今年真的來過市集嗎
function xbJoined(Y){
  const a = S.album, st = a.street || {}, xm = st.xmas || {}, xs = a.xstamp || {}, xl = a.xlife || {};
  if (xl.yr === Y) return true;
  if (xm.y === Y && (Object.keys(xm.o || {}).length || (xm.p || []).length)) return true;
  if (xs.y === Y && (xs.pl || xs.gn)) return true;
  if ((a.xmph || []).some(p => xbIn(p.t, Y))) return true;
  const xsk = (a.skit && a.skit.xs) || {};
  return Object.values(xsk).some(t => xbIn(t, Y));
}
// 市集期間打開過小窩：記下來（錯過最後一天的人，收攤以後也有收攤小劇場和紀念冊）
function xbMark(){
  try {
    if (VISIT || typeof xmYear !== 'function') return;
    const Y = xmYear(); if (Y === null) return;
    const x = typeof xlData === 'function' ? xlData() : (S.album.xlife = S.album.xlife || {});
    let ch = false;
    if (x.yr !== Y){ x.yr = Y; ch = true; }
    // 現在在市集的娃娃（自己去逛的、跟你一起的）
    if (!x.vis || x.vis.y !== Y){ x.vis = {y: Y, d: []}; ch = true; }
    const out = typeof stwOut === 'function' ? stwOut() : {};
    Object.keys(out).forEach(d => { if (out[d] && typeof xmIs === 'function' && xmIs(out[d].s) && !x.vis.d.includes(d) && DOLL_NAME[d]){ x.vis.d.push(d); ch = true; } });
    if (ch) save();
  } catch (e) { console.info('[xbook] 這次沒記', e); }
}

/* ---------- 做一冊：照存檔裡真的資料抄一份 ---------- */
function xbSnap(Y){
  const a = S.album, st = a.street || {}, xm = st.xmas && st.xmas.y === Y ? st.xmas : {}, xs = a.xstamp && a.xstamp.y === Y ? a.xstamp : {}, xc = st.xc && st.xc.y === Y ? st.xc : {};
  const own = d => !!DOLL_NAME[d];
  const orn = Object.assign({}, xm.o || {}), by = Object.assign({}, xm.b || {});
  const stamps = typeof XG_GAMES !== 'undefined' ? XG_GAMES.reduce((n, g) => n + (typeof xs[g.id] === 'string' && xs[g.id] ? xs[g.id].split(',').length : 0), 0) : 0;
  const ci = ((S.mail && S.mail.pc) || []).filter(c => c && c.xc !== undefined && xbIn(c.t, Y)).map(c => String(c.w || '朋友').slice(0, 24)).slice(0, 12);
  const cd = Object.keys(xc.g || {}).filter(own);
  const ph = (a.xmph || []).filter(p => p && xbIn(p.t, Y)).slice(-8);
  const vis = (a.xlife && a.xlife.vis && a.xlife.vis.y === Y ? a.xlife.vis.d : []).filter(own);
  let ds = DOLLS.filter(d => Object.values(by).includes(d) || cd.includes(d) || vis.includes(d) || ph.some(p => (p.d || []).includes(d)));
  if (!ds.length) ds = DOLLS.filter(d => (DOLL_N[d] || 0) > 0);
  return {y: Y, t: todayStr(), fin: xbClosed() ? 1 : 0, o: orn, b: by, full: xm.full ? 1 : 0, st: Math.min(16, stamps), sf: xs.full ? 1 : 0, gn: xs.gn | 0, ci, cd, ph, d: ds};
}
const xbAll = () => { const a = S.album; let b = a.xbook; if (!b || typeof b !== 'object' || Array.isArray(b)) b = a.xbook = {}; return b; };
// 收攤以後第一次打開：沒有今年的就做一本；1/1 先做的那一本補成最後的樣子
function xbMake(force){
  try {
    if (VISIT) return null;
    const Y = xbSeasonOf(), B = xbAll(), cur = B[Y];
    if (!force && !xbClosed()) return cur || null;
    if (!cur && !xbJoined(Y)) return null;
    if (cur && cur.fin) return cur;
    B[Y] = xbSnap(Y); save();
    if (!cur && xbClosed()) setTimeout(() => toast('「薯餅的冬日回憶」做好了，放在本子裡'), 1600);
    return B[Y];
  } catch (e) { console.info('[xbook] 這次沒做', e); return null; }
}

/* ---------- 紀念冊的畫面 ---------- */
let xbY = 0, xbP = 0;
const xbYears = () => Object.keys(xbAll()).map(Number).filter(y => y > 2000).sort((a, b) => b - a);
const xbEsc = s => String(s).replace(/[&<>"]/g, ch => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[ch]));
const XB_TAPE = ['#f6c8d6', '#c9e2d4', '#f3dfa0', '#cbd5ee'];
const xbTape = (i, r = -4) => `<i class="xb-tape" style="background:${XB_TAPE[i % 4]};rotate:${r}deg"></i>`;
const xbFlake = (x, y, s, r = 0) => `<svg class="xb-flake" style="left:${x}%;top:${y}%;width:${s}%;rotate:${r}deg" viewBox="-10 -10 20 20" aria-hidden="true"><g stroke="#fff" stroke-width="1.6" stroke-linecap="round">${[0, 60, 120].map(a => `<path d="M0-8V8" transform="rotate(${a})"/><path d="M-2.6-5.6L0-3.4 2.6-5.6M-2.6 5.6L0 3.4 2.6 5.6" fill="none" transform="rotate(${a})"/>`).join('')}</g></svg>`;
// 一張照片（拍照區的那一份重畫）：場景、娃娃、蓋在前面的雪橇／玻璃
function xbPhoto(p, i){
  if (typeof xpScene !== 'function' || !XP_SCENES[p.k]) return '';
  const H = 133, wy = 60, c = stwC(), ds = (p.d || []).filter(d => SPR[d]), sc = xpScene(p.k, c, H, wy), pos = xpLayout(p.k, ds.length, wy, H - wy);
  const dolls = ds.map((d, j) => { const q = pos[j]; return `<span class="xp-doll" style="left:${q.x.toFixed(2)}%;top:${(q.y / H * 100).toFixed(2)}%;width:${(21 * q.s).toFixed(2)}%;z-index:${q.z};${dollKCss(d)}"><span class="body dfit">${dollPic(d, xpLook(d, p.h))}</span></span>`; }).join('');
  const [, m, dd] = p.t.split('-');
  return `<figure class="xb-ph" style="rotate:${[-3, 2.5, -1.5, 3][i % 4]}deg">${xbTape(i, i % 2 ? 6 : -6)}<div class="xb-pi"><svg viewBox="0 0 100 ${H}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${sc.bg}</svg>${dolls}${sc.over ? `<svg class="xp-over" viewBox="0 0 100 ${H}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${sc.over}</svg>` : ''}</div>
    <figcaption>${XP_SCENES[p.k].nm}・${+m}/${+dd}</figcaption></figure>`;
}
// 大樹：照那一年真的掛的吊飾畫（樹頂的星星：掛滿過才亮）
function xbTree(b){
  const c = stwC(), x = {o: b.o || {}, b: b.b || {}, full: b.full}, t = xmTree(c, 50, 8, 96, 40, x, {lit: true, r: 2.6});
  return `<svg class="xb-tree" viewBox="0 0 100 104" aria-hidden="true"><ellipse cx="50" cy="99" rx="34" ry="3" fill="#7a5a3a" opacity=".22"/>${t.svg}</svg>`;
}
function xbPages(b){
  const P = [], nm = d => DOLL_NAME[d] || '', Y = b.y;
  const ds = (b.d || []).filter(d => SPR[d]);
  // 封面
  P.push(`<div class="xb-pg xb-cover"><p class="xb-yr">${Y}</p><h2>薯餅的冬日回憶</h2><p class="xb-sub">聖誕市集　12 月 11 日～1 月 1 日</p>
    <div class="xb-cv">${xbTape(0, -8)}<img src="${SPR.sloth}" alt=""></div>${xbFlake(8, 10, 12, 10)}${xbFlake(80, 16, 10, -20)}${xbFlake(14, 72, 9, 30)}${xbFlake(84, 70, 13)}
    ${xbYears().length > 1 ? `<div class="xb-yrs">${xbYears().map(y => `<button type="button" class="ng-chip${y === Y ? ' on' : ''}" data-xby="${y}">${y}</button>`).join('')}</div>` : ''}</div>`);
  // 大樹
  const n = Object.keys(b.o || {}).length, mine = Object.keys(b.o || {}).filter(k => !(b.b || {})[k]).length, byD = {};
  Object.values(b.b || {}).forEach(d => { byD[d] = (byD[d] || 0) + 1; });
  const tl = n ? [`大樹上掛了 ${n} 顆吊飾`, mine ? `其中 ${mine} 顆是你掛的` : '', ...Object.keys(byD).filter(nm).map(d => `${nm(d)}幫忙掛了 ${byD[d]} 顆${d === 'dino' ? '（都是小襪子）' : ''}`), b.full ? '掛滿的那天，樹頂的星星亮了' : ''].filter(Boolean)
    : ['今年的大樹，大家一起抬頭看過了'];
  P.push(`<div class="xb-pg"><h3>大聖誕樹</h3><div class="xb-card">${xbTape(1, 5)}${xbTree(b)}</div><ul class="xb-ln">${tl.map(t => `<li>${t}</li>`).join('')}</ul></div>`);
  // 蓋章本、小薑餅人（都沒有就不放這一頁）
  if (b.st || b.gn){
    const stamps = Array.from({length: b.st}, (_, i) => `<i class="xb-stamp" style="rotate:${(i * 37 % 21) - 10}deg">${['吊飾', '可可', '雪人', '禮物'][Math.floor(i / 4) % 4]}</i>`).join('');
    const gin = b.gn ? `<div class="xb-gins">${Array.from({length: Math.min(8, b.gn)}, (_, i) => `<svg viewBox="-6 -9 12 15" style="rotate:${(i % 3 - 1) * 8}deg" aria-hidden="true">${xmGinger(0, 0, 1, stwC())}</svg>`).join('')}</div>` : '';
    P.push(`<div class="xb-pg"><h3>市集的小遊戲</h3>${b.st ? `<div class="xb-card xb-stamps">${xbTape(2, -3)}${stamps}</div><p class="xb-tx">蓋章本蓋了 ${b.st} 個章${b.sf ? '，蓋滿了！' : ''}</p>` : ''}
      ${b.gn ? `${gin}<p class="xb-tx">找到躲起來的小薑餅人 ${b.gn} 次</p>` : ''}</div>`);
  }
  // 聖誕卡片（都沒有就不放）
  if ((b.ci || []).length || (b.cd || []).length){
    const env = (t, i) => `<div class="xb-env" style="rotate:${[-4, 3, -2, 5][i % 4]}deg"><i class="xb-seal"></i><span>${t}</span></div>`;
    P.push(`<div class="xb-pg"><h3>聖誕卡片</h3>${(b.ci || []).length ? `<p class="xb-tx">收到 ${b.ci.length} 張朋友寄來的聖誕卡</p><div class="xb-envs">${b.ci.slice(0, 6).map((w, i) => env(xbEsc(w), i)).join('')}</div>` : ''}
      ${(b.cd || []).length ? `<p class="xb-tx">寫了聖誕卡給${andJoin(b.cd.map(nm))}</p><div class="xb-envs">${b.cd.slice(0, 6).map((d, i) => env(`<img src="${SPR[d]}" alt="">${nm(d)}`, i + 1)).join('')}</div>` : ''}</div>`);
  }
  // 照片（拍照區拍的；一頁 2 張）
  const ph = b.ph || [];
  for (let i = 0; i < ph.length; i += 2) P.push(`<div class="xb-pg"><h3>${i ? '還有這幾張' : '在拍照區拍的照片'}</h3><div class="xb-phs">${ph.slice(i, i + 2).map((p, j) => xbPhoto(p, i + j)).join('')}</div></div>`);
  // 一起逛市集的娃娃
  P.push(`<div class="xb-pg"><h3>一起逛市集的</h3><div class="xb-dolls">${ds.map((d, i) => `<span class="xb-dl" style="rotate:${(i * 53 % 15) - 7}deg"><img src="${SPR[d]}" alt=""><small>${nm(d)}</small></span>`).join('')}</div>
    ${xbFlake(6, 80, 10, 15)}${xbFlake(86, 78, 9, -10)}</div>`);
  // 最後一頁
  const who = ds.slice(0, 4).map(nm), names = ds.length > 4 ? `${who.join('、')}和另外 ${ds.length - 4} 隻` : andJoin(who);
  P.push(`<div class="xb-pg xb-last"><p class="xb-end">市集收起來了，<br>冬天的回憶留在小窩裡。</p><p class="xb-tx">${Y} 年的冬天，${names}陪你逛了聖誕市集。</p>
    <p class="xb-sign">—— 薯餅</p><button type="button" class="btn sm" data-xb="replay">再看一次收攤那天</button></div>`);
  return P;
}
function xbOpen(Y){
  const ys = xbYears(); if (!ys.length) return;
  xbY = ys.includes(Y) ? Y : ys[0]; xbP = 0;
  $('#sheet').hidden = true;
  let o = screen.querySelector('.xb-ov');
  if (!o){ o = document.createElement('div'); o.className = 'over xb-ov'; screen.appendChild(o); }
  xbPaint();
  const x = o.querySelector('.xb-x'); if (x) x.focus({preventScroll: true});
}
function xbPaint(){
  const o = screen.querySelector('.xb-ov'), b = xbAll()[xbY]; if (!o || !b) return;
  const P = xbPages(b); xbP = Math.max(0, Math.min(P.length - 1, xbP));
  o.innerHTML = `<div class="xb-book" role="dialog" aria-label="薯餅的冬日回憶 ${xbY}"><button type="button" class="xb-x ph-x" aria-label="關閉"><svg viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M3 3l8 8M11 3l-8 8"/></svg></button>
    <div class="xb-page">${P[xbP]}</div>
    <div class="xb-nav"><button type="button" class="xb-arr" data-xb="prev" aria-label="上一頁"${xbP ? '' : ' disabled'}>‹</button><span class="xb-dots">${P.map((_, i) => `<i class="${i === xbP ? 'on' : ''}"></i>`).join('')}</span><button type="button" class="xb-arr" data-xb="next" aria-label="下一頁"${xbP < P.length - 1 ? '' : ' disabled'}>›</button></div></div>`;
  o.dataset.n = P.length;
}
const xbClose = () => { const o = screen.querySelector('.xb-ov'); if (o) o.remove(); };
const xbGo = d => { const o = screen.querySelector('.xb-ov'); if (!o) return; const n = +o.dataset.n || 1, p = Math.max(0, Math.min(n - 1, xbP + d)); if (p !== xbP){ xbP = p; xbPaint(); } };
document.addEventListener('click', e => {
  const o = e.target.closest && e.target.closest('.xb-ov'); if (!o) return;
  if (e.target === o || e.target.closest('.xb-x')){ xbClose(); return; }
  const y = e.target.closest('[data-xby]'); if (y){ xbY = +y.dataset.xby; xbP = 0; xbPaint(); return; }
  const b = e.target.closest('[data-xb]'); if (!b) return;
  if (b.dataset.xb === 'prev') xbGo(-1); else if (b.dataset.xb === 'next') xbGo(1);
  else if (b.dataset.xb === 'replay'){ xbClose(); const sc = skitById('xm-bye'); if (sc) xbPlay(sc, true); }
});
document.addEventListener('keydown', e => { if (!screen.querySelector('.xb-ov')) return; if (e.key === 'ArrowLeft') xbGo(-1); else if (e.key === 'ArrowRight') xbGo(1); else if (e.key === 'Escape') xbClose(); });
// 左右滑翻頁
{ let sx = null; document.addEventListener('pointerdown', e => { sx = e.target.closest && e.target.closest('.xb-page') ? e.clientX : null; });
  document.addEventListener('pointerup', e => { if (sx === null) return; const dx = e.clientX - sx; sx = null; if (Math.abs(dx) > 50) xbGo(dx < 0 ? 1 : -1); }); }
// 本子：多一行「薯餅的冬日回憶」（有做好的才有）
{ const prev = bksOpen; bksOpen = function(){
    const r = prev.apply(this, arguments);
    const p = $('#booksPop');
    if (p && xbYears().length && !p.querySelector('[data-bks="xbook"]')){
      p.insertAdjacentHTML('beforeend', `<button class="bks-it" data-bks="xbook" role="menuitem"><span class="bks-ic"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l1.6 3.8 4.1.4-3.1 2.7.9 4-3.5-2.1-3.5 2.1.9-4-3.1-2.7 4.1-.4z" fill="currentColor"/><path d="M5 15.5h14v5H5z" fill="currentColor" opacity=".55"/></svg></span><span class="bks-tx"><b>薯餅的冬日回憶</b><small>每一年的聖誕市集</small></span></button>`);
      if (typeof bksPlace === 'function') bksPlace();
    }
    return r;
  }; }
document.addEventListener('click', e => { const it = e.target.closest && e.target.closest('[data-bks="xbook"]'); if (it) xbOpen(); });

/* ---------- 收攤小劇場 ---------- */
// 告別的話（照需求寫的四句：薯餅、蛋黃哥、龍龍、皮蛋；其他五隻是新寫的，使用者還沒看過）
const XB_BYE = [['moodeng', '明年我要喝第一杯熱可可！！'], ['nyanko', '哼，明年的薑餅人也歸本大爺。'], ['piggy', '收攤了。明年的行情，我先記下來了。'], ['platy', '市集的雪……我會記得的。'],
  ['snoopy', '這一季的故事，就寫到這裡。'], ['dog', '汪！'], ['egg', '那我先回家睡了。'], ['dino', '我的襪子明年還要掛在這裡！'], ['sloth', '明年，我們還要一起來喔。']];
const XB_END = '市集收起來了，冬天的回憶留在小窩裡。';
const XB_DAYS = (() => { const L = []; for (let m = 1; m <= 3; m++) for (let d = 1; d <= [31, 28, 31][m - 1]; d++) L.push(`0${m}-${String(d).padStart(2, '0')}`); return L; })();
// 站在大樹下面（照 js/xskit.js 的 p：x、預覽的 y 84～100）
const XB_P = {dino: [22, 87], nyanko: [64, 88], snoopy: [80, 86], moodeng: [13, 95], dog: [36, 94], sloth: [50, 97], platy: [88, 92], piggy: [72, 97], egg: [27, 90]};
const xbCast = () => XSK_ORDER.filter(d => (DOLL_N[d] || 0) > 0);
SKITS.push({id: 'xm-bye', xm: 'C', title: '市集收攤了', cast: XSK_ORDER.slice(), need: {date: '01-01'}, end: '市集最後一天，攤位的燈一盞一盞熄了，大家在大聖誕樹下說明年見。',
  steps: ['n 聖誕市集的最後一天', ...XB_BYE.map(([d, t]) => `s ${d} ${t}`), 'n ' + XB_END]});
if (typeof XSK_DAYS !== 'undefined') XSK_DAYS['xm-bye'] = XB_DAYS;
// 今年看過了嗎（看的那一天屬於哪一年的市集）
const xbWatched = () => { const t = ((skitData().xs) || {})['xm-bye']; return !!t && xbSeasonOf(t) === xbSeasonOf(); };
const xbDue = () => XB_DAYS.includes(todayStr().slice(5)) && !xbWatched() && xbJoined(xbSeasonOf());
// 排進今天：該看、還沒看（js/xskit.js 那一層看不出收攤以後有沒有看過，這裡再對一次）
{ const prev = skitPlan; skitPlan = function(){
    prev();
    const a = skitData(), i = a.q.indexOf('xm-bye'), due = xbDue();
    if (due && i < 0){ a.q.push('xm-bye'); save(); }
    if (!due && i >= 0){ a.q.splice(i, 1); save(); }
  }; }
{ const prev = skitPlay; skitPlay = function(sc, replay){ return sc && sc.id === 'xm-bye' ? xbPlay(sc, replay) : prev.apply(this, arguments); }; }
{ const prev = skitReplay; skitReplay = function(id){
    if (id === 'xm-bye' && !VISIT && page === 'room' && !(typeof yardOn !== 'undefined' && yardOn)){ $('#sheet').hidden = true; if (typeof alOpen !== 'undefined') alOpen = false; xbPlay(skitById(id), true); return; }
    return prev.apply(this, arguments);
  }; }
// 攤位的燈一盞一盞熄掉（大樹前面那一串、燈籠），大樹的燈留著
async function xbDim(run){
  const bg = room.querySelector('.xsk-bg'); if (!bg) return;
  const bulbs = [...bg.querySelectorAll('.xm-b')].filter(e => !e.closest('.xm-tree')), glows = [...bg.querySelectorAll('circle[opacity]')].filter(e => !e.closest('.xm-tree') && +e.getAttribute('opacity') <= .35);
  bulbs.sort((a, b) => +a.getAttribute('cx') - +b.getAttribute('cx'));
  const all = [...bulbs, ...glows], step = REDUCE || run.skip ? 0 : Math.max(40, 2600 / Math.max(1, all.length));
  for (const e of all){
    if (skitOn !== run) return;
    e.style.transition = 'opacity .5s, fill .5s';
    if (e.classList.contains('xm-b')) e.style.fill = '#3a3550'; else e.style.opacity = '0';
    if (step) await skitSleep(step);
  }
  await xskWait(run, 600);
}
// 結尾的一句（大大地放在畫面中間，慢慢出來、慢慢收）
async function xbCaption(text, ms){
  const c = document.createElement('div'); c.className = 'xb-cap'; c.textContent = text.replace('，', '，\n');
  screen.appendChild(c); void c.offsetWidth; c.classList.add('on');
  await skitSleep(ms); c.classList.remove('on'); await skitSleep(700); c.remove();
}
async function xbPlay(sc, replay){
  if (skitOn || VISIT || !sc) return;
  const cast = xbCast(); if (!cast.length) return;
  const here = new Map(); roamDolls().forEach(i => { if (!i.guest && !here.has(i.id)) here.set(i.id, i); });
  const run = skitOn = {sc, replay, skip: false, end: 0, endText: sc.end, xsk: 1, cast, act: {}, extra: [], hide: new Set(), lock: {}, tgt: {}, tuck: null, ride: null, mkt: null, talk: null,
    box: {x0: 10, x1: 90, y0: 58, y1: 96}};
  $('#sheet').hidden = true; xbClose();
  room.querySelectorAll('.hide-chip').forEach(c => c.remove());
  if (typeof trayState !== 'undefined' && trayState === 'f') try { trayTo('c'); } catch (e) {}
  room.querySelectorAll('.skit-bang, .xsk-door').forEach(b => b.remove());
  screen.classList.add('skit-on');
  skitBar(sc.title);
  cast.forEach(d => {
    const it = here.get(d);
    if (it){ run.act[d] = it; const st = RS[it.uid]; if (st){ clearTimeout(st.timer); st.busy = false; } const el = elFor(it); if (el) el.classList.add('xsk-cast'); return; }
    const x = {kind: 'doll', id: d, x: 50, y: 80, uid: 'xsk-' + d, xsk: 1};
    run.act[d] = x; run.extra.push(d);
    const el = elFor(x); el.classList.add('xsk-cast', 'xsk-x'); el.style.display = 'none';
  });
  skitDupHide(run, cast, d => run.act[d]);
  const lit0 = xmLit; xmLit = () => true;   // 劇裡是晚上、燈都亮著（熄燈是 xbDim 一盞一盞關）
  try {
    try { await skitClear(run, cast.filter(d => here.has(d))); } catch (e) { console.info('[xbook]', e); }
    if (skitOn !== run) return;
    run.idleT = setTimeout(() => xskIdle(run), 900);
    await xskRun(run, ['sky night', 'n 聖誕市集的最後一天', 'enter all', 'fade night', ...cast.map(d => `p ${d} ${XB_P[d][0]} ${XB_P[d][1]}`)]);
    if (skitOn === run && !run.skip){ skitCap('攤位的燈一盞一盞熄了'); await xbDim(run); }
    if (skitOn === run && !run.skip){ skitCap('大家走到大聖誕樹下'); await xskWait(run, 1400); }
    if (skitOn === run && !run.skip) await xskRun(run, XB_BYE.filter(([d]) => cast.includes(d)).map(([d, t]) => `s ${d} ${t}`));
    if (skitOn !== run) return;
    await xskWait(run, 600);
  } finally { xmLit = lit0; }
  // 暗下來，回到小窩：還在演（大家都在，家裡沒有的那幾隻也還在），坐到音樂盒旁邊／窗邊；最後那一句、紀念冊，然後才收場
  const blk = xskBlk(), bar = $('#skitBar'), skipped = run.skip;
  if (bar) bar.style.opacity = '0';
  blk.style.opacity = '1'; await skitSleep(skipped ? 400 : 1200);
  if (skitOn !== run) return;
  const end = () => { if (skitOn === run){ xskClean(run, null); run.sc = Object.assign({}, sc, {cast: cast.filter(d => DOLL_N[d] > 0)}); skitEnd(run); } if (!replay) xbMake(true); };
  if (skipped){ end(); blk.style.opacity = '0'; setTimeout(() => blk.remove(), 1000); xbOpen(xbSeasonOf()); return; }
  room.querySelectorAll('.xsk-bg, .xsk-snowf, .say').forEach(e => e.remove());
  room.classList.remove('xsk-mkt'); xskSky(run, null);
  const w = $('#win'); if (w) try { w.innerHTML = winSVG(isNight()); } catch (e) {}
  clearTimeout(run.idleT);
  const f = typeof mbHere === 'function' ? mbHere() : null, now = Date.now();
  cast.forEach((d, i) => {
    const it = xskAct(run, d); if (!it) return;
    run.lock[d] = now + 600000;
    const [x, y] = f ? xbFan(f, i) : [30 + (i * 11) % 44, 61 + (i % 3) * 2.2];
    xskPut(it, x, y);
    const el = xskEl(it); if (!el) return;
    el.style.display = '';
    if (f){ el.classList.add('ph-sway'); const r = phHow(it).r; if (r) el.dataset.phr = r; el.style.setProperty('--phd', f.x >= x ? 1 : -1); }
    if (typeof spinFace === 'function') try { spinFace(el, d, f ? f.x - x : 0, f ? f.y - y : -10, {soft: !!f, rest: false}); } catch (e) {}   // 有音樂盒：轉過去看它；沒有：背對你看窗外的雪
  });
  await skitSleep(500);
  blk.style.opacity = '0'; setTimeout(() => blk.remove(), 1000);
  await skitSleep(1400);
  if (skitOn !== run) return end();
  if (f && typeof mbOpenBox === 'function' && typeof music !== 'undefined'){
    const m = PH_SONGS.find(x => x.k === 'white') || PH_SONGS[0];
    try { mbOpenBox(); mbPaint(); } catch (e) { console.info('[xbook] 音樂盒沒打開', e); }
    await skitSleep(REDUCE ? 100 : 1500);
    try { music.boxPlay(m.src); mbData().s = m.k; save(); phSync(); mbPaint(); } catch (e) {}
  } else {
    const s0 = cast.includes('sloth') ? 'sloth' : cast[0];
    xskSay(run, s0, '雪下得好安靜喔……');
  }
  await skitSleep(REDUCE ? 1500 : 6000);
  if (skitOn !== run) return end();
  await xbCaption(XB_END, 4200);
  end();
  // 演完：真的娃娃這一首還是會過來聽（平常是照個性抽）
  if (f && typeof phSess !== 'undefined'){ const t = Date.now(); roamDolls().forEach((it, i) => { const st = roamSt(it); st.phOk = phSess; st.phNo = null; st.next = t + 800 + i * 500; }); }
  xbOpen(xbSeasonOf());
}
// 坐在音樂盒前面：扇形往房間中間打開（盒子常靠牆、靠邊，照 phSpot 排會擠在邊上）
const XB_FAN = [[-17, 1.5], [19, 1.5], [-9, 9], [13, 9], [29, 6], [3, 15.5], [23, 15], [39, 12], [-15, 15]];
function xbFan(f, i){
  const dir = f.x < 50 ? 1 : -1, [dx, dy] = XB_FAN[i % XB_FAN.length];
  return [Math.max(10, Math.min(90, f.x + dx * dir)), Math.max(58, Math.min(95, f.y + dy))];
}
// 收攤小劇場在擺了音樂盒的那一間演（換房間會中斷小劇場，所以開演前先過去）；沒有音樂盒就在這一間
const xbBoxRoom = () => (FURN_OWN.phono ? RIDS.find(r => r !== 'yard' && home[r] && Array.isArray(home[r].items) && home[r].items.some(i => i.kind === 'furn' && i.id === 'phono')) : null);
{ const prev = xbPlay; xbPlay = function(sc, replay){
    const r = xbBoxRoom();
    if (r && r !== roomId && !skitOn && !VISIT && typeof goRoom === 'function'){ goRoom(r); setTimeout(() => prev(sc, replay), 900); return; }
    return prev(sc, replay);
  }; }

/* ---------- 開始 ---------- */
xbMark();
setTimeout(() => { xbMake(false); }, 1200);
setInterval(() => { xbMark(); if (xbClosed()) xbMake(false); }, 10 * 60000);
