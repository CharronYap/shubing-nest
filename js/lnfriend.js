/* ================= 去朋友家看他的燈籠架（2026-12-25；規格：年貨大街第一批_規格_1222.md 7-1） =================
   照「看朋友的聖誕樹」（js/xftree.js）：
   - 公開：年貨大街期間寫公開房間（js/account.js 的 pushRoom）時多一欄 ln，大街收起來以後不寫。ln 是一個短字串，三段用 - 接起來：
       「年-24 格各掛什麼燈籠-24 格各是哪隻娃娃掛的」，一格一個英文字母（LNF_LAMP、LNF_DOLL 的第幾個，a 是第一個），沒有就是 .
     不照聖誕樹的 xm 用 {y, o, b}：雲端規則一次最多算 1000 步，願望、花園、出門都有的玩家只剩幾十步，那種寫法要一百多步，整筆會被擋（2026-12-25 用模擬器量的）。
     字串只要比對一次，燈籠或娃娃多了幾種，規則也不用再改。
     firestore.rules 還沒收 ln 時寫入會被擋：js/cloud.js 的 saveRoom 先拿掉 ln 再寫一次，其他照樣放得上去，不出聲。
   - 去朋友家：大街期間，下面那排小按鈕多一顆「看燈籠架」。點了蓋一頁朋友的燈籠架，只能看，不能掛。點一個燈籠冒一句：誰掛的。
   - 朋友是舊版（沒有 ln）、年份不是今年、資料不合法：當作沒有，架子是空的，中間一句「○○還沒有掛燈籠」。
   樣式沿用 css/style.css 的 .xft-*。字照聖誕樹那一頁換掉「聖誕樹、吊飾」，集中在 LNF_TXT。 */
const LNF_TXT = {open: '看燈籠架', title: n => `${n}的燈籠架`, count: n => `掛了 ${n}／${LN_SLOTS} 個`, empty: n => `${n}還沒有掛燈籠`, by: d => `這個是${d}幫忙掛的`, own: n => `這個是${n}自己掛的`};
const LNF_IC = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 4.6h18" stroke="#9a6431" stroke-width="2" stroke-linecap="round"/>${lnRound(7.6, 5, 2.25, lnC(LN_FLAT, false), '#e8443a', false)}${lnRound(16.4, 5, 2.25, lnC(LN_FLAT, false), '#ff9a3c', false)}</svg>`;

// 公開字串用的順序：已經寫上雲端了，只能加在後面，不能換位置、不能刪
const LNF_LAMP = ['red', 'orange', 'pink', 'yellow', 'fish', 'rabbit'], LNF_DOLL = ['sloth', 'egg', 'dog', 'moodeng', 'nyanko', 'dino', 'snoopy', 'piggy', 'platy'];
const LNF_RE = /^(\d{4})-([a-z.]{24})-([a-z.]{24})$/;   // 跟 firestore.rules 的 okNestPublic 那一行一樣
// 自己公開給朋友看的那一份。大街外回 null（不寫這一欄）
function lnPublic(){
  try {
    if (!lnOn()) return null;
    const x = lnData(), row = (m, list) => Array.from({length: LN_SLOTS}, (_, i) => { const n = list.indexOf(m[i]); return n < 0 ? '.' : String.fromCharCode(97 + n); }).join('');
    const s = `${x.y}-${row(x.o, LNF_LAMP)}-${row(x.b, LNF_DOLL)}`;
    return LNF_RE.test(s) ? s : null;
  } catch (e) { return null; }
}
// 朋友那一份：今年的、格子和燈籠都認得的才留。娃娃不認得（朋友版本比較新）就當作沒寫誰掛的
function lnfClean(v){
  const out = {o: {}, b: {}}, y = lnYear(), m = typeof v === 'string' ? LNF_RE.exec(v) : null;
  if (!m || !y || +m[1] !== y) return out;
  for (let i = 0; i < LN_SLOTS; i++){
    const k = LNF_LAMP[m[2].charCodeAt(i) - 97], d = LNF_DOLL[m[3].charCodeAt(i) - 97];
    if (!k || !LN_LAMP_N[k]) continue;
    out.o[i] = k;
    if (d && DOLL_NAME[d]) out.b[i] = d;
  }
  return out;
}
let lnf = null, lnfSayT = 0;   // {name, x, rz}
function lnfEl(){
  let e = $('#lnf'); if (e) return e;
  e = document.createElement('div'); e.className = 'xft'; e.id = 'lnf'; e.hidden = true;
  e.setAttribute('role', 'dialog');
  e.innerHTML = `<div class="xft-top"><button type="button" class="ib w xft-back" aria-label="回朋友家">${XFT_BACK}</button>
      <div class="xft-ttl"><b></b><small></small></div><span class="xft-sp" aria-hidden="true"></span></div>
    <div class="xft-view"></div>`;
  screen.appendChild(e);
  e.querySelector('.xft-back').onclick = () => lnfClose();
  e.addEventListener('click', ev => { const s = ev.target.closest('.lnf-l'); if (s) lnfSay(s); });
  e.addEventListener('keydown', ev => { if (ev.key === 'Escape'){ ev.stopPropagation(); lnfClose(); } });
  return e;
}
function lnfOpen(f){
  if (!VISIT) return;
  lnf = {name: String(f.name || ''), x: lnfClean(f.data && f.data.ln)};
  const e = lnfEl();
  e.setAttribute('aria-label', LNF_TXT.title(lnf.name));
  e.hidden = false;
  lnfPaint();
  lnf.rz = () => { if (lnf && !e.hidden) lnfPaint(); }; addEventListener('resize', lnf.rz);
  const b = e.querySelector('.xft-back'); if (b) b.focus({preventScroll: true, focusVisible: false});
}
function lnfClose(){
  const e = $('#lnf'); if (e) e.hidden = true;
  if (lnf && lnf.rz) removeEventListener('resize', lnf.rz);
  clearTimeout(lnfSayT);
  lnf = null;
  const b = $('#vbar .lnf-btn'); if (b) b.focus({preventScroll: true});
}
function lnfPaint(){
  const e = $('#lnf'); if (!e || !lnf) return;
  const x = lnf.x, n = lnHungN(x);
  e.querySelector('.xft-ttl b').textContent = LNF_TXT.title(lnf.name);
  e.querySelector('.xft-ttl small').textContent = LNF_TXT.count(n);
  xftFit(e);
  const v = e.querySelector('.xft-view'), vw = v.clientWidth || 360, vh = v.clientHeight || 480;
  // 跟自己的燈籠架那一站同一套比例（js/street.js 的 stwInPaint）
  const H = Math.max(100, Math.min(260, 100 * vh / vw)), rm = $('#room'), wh = (rm && parseFloat(rm.style.getPropertyValue('--wh'))) || 52;
  const wy = Math.max(56, Math.min(76, H * wh / 100)), F = H - wy;
  const sw = Math.min(vw, vh * 100 / H), sh = sw * H / 100;
  const c = lnC(stwC()), g = lnBigRack(wy + F * .4), sz = lnF(Math.min(g.dx, g.k * 4.6));
  const lamps = lnRackPos(g).map(([px, py], i) => { const k = x.o[i]; if (!k) return '';
    return `<button type="button" class="xm-slot ln-slot on lnf-l" data-i="${i}" style="left:${lnF(px)}%;top:${lnF((py + 3.1 * g.k) / H * 100)}%;width:${sz}%" aria-label="${LN_LAMP_N[k]}，${x.b[i] ? DOLL_NAME[x.b[i]] + '幫忙掛的' : '主人自己掛的'}"></button>`; }).join('');
  v.innerHTML = `<div class="stw-scene xft-scene" style="left:${((vw - sw) / 2).toFixed(1)}px;top:${((vh - sh) / 2).toFixed(1)}px;width:${sw.toFixed(1)}px;height:${sh.toFixed(1)}px">`
    + `<svg class="stw-bg" viewBox="0 0 100 ${H.toFixed(2)}" preserveAspectRatio="none" aria-hidden="true">${lnPlaza(c, H, wy)}${lnString(-2, 102, 2, 13, c, .95, 2.2)}${lnRack(g, c, {o: x.o, b: x.b, full: n >= LN_SLOTS ? 1 : 0})}${lnKumquat(5, c, g.base + 4, 1.5)}${lnKumquat(95, c, g.base + 4, 1.5)}</svg>`
    + lamps + (n ? '' : '<p class="xft-empty"></p>') + '</div>';
  const em = v.querySelector('.xft-empty'); if (em) em.textContent = LNF_TXT.empty(lnf.name);
}
function lnfSay(btn){
  if (!lnf) return;
  const i = btn.dataset.i; if (!lnf.x.o[i]) return;
  const sc = btn.parentNode, d = lnf.x.b[i];
  sc.querySelectorAll('.stw-say').forEach(z => z.remove());
  const b = document.createElement('span'); b.className = 'stw-say xft-say';
  b.textContent = d ? LNF_TXT.by(DOLL_NAME[d]) : LNF_TXT.own(lnf.name);
  b.style.left = btn.style.left; b.style.top = (btn.offsetTop - btn.offsetHeight * .7) + 'px';
  sc.appendChild(b);
  { const box = sc.getBoundingClientRect(), r = b.getBoundingClientRect(), pad = 6;   // 邊邊的燈籠：泡泡不要超出畫面
    const dx = Math.max(0, box.left + pad - r.left) - Math.max(0, r.right - (box.right - pad));
    if (dx) b.style.left = `calc(${btn.style.left} + ${dx}px)`; }
  clearTimeout(lnfSayT); lnfSayT = setTimeout(() => b.remove(), 2600);
}
visitExtras.push((f, more) => {
  if (!lnOn()) return;
  const b = document.createElement('button');
  b.type = 'button'; b.className = 'btn xft-btn lnf-btn'; b.innerHTML = LNF_IC;
  b.setAttribute('aria-label', LNF_TXT.open);
  b.onclick = () => lnfOpen(f);
  more.appendChild(b);
});
// 回家的時候一起關掉
{ const prev = visitClose; visitClose = function(){ if (lnf) lnfClose(); return prev.apply(this, arguments); }; }
