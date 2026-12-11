/* ================= 去朋友家看他的聖誕樹（1203-97，2026-12-11 使用者：「我也想去朋友那邊看他的聖誕樹裝飾」） =================
   - 公開：市集期間（js/xmas.js 的 xmOn）寫公開房間（js/account.js 的 pushRoom）時多一欄 xm = {y 年, o 格子→吊飾, b 格子→哪隻娃娃掛的}，
     內容照 xmData() 整理過的那份。掛、拿下吊飾會存檔，存檔傳上去以後 pushRoom 跟著寫（跟上次一樣就不寫）。市集收起來以後不寫這一欄。
     firestore.rules 還沒收 xm 時寫入會被擋：js/cloud.js 的 saveRoom 先拿掉 xm 再寫一次，其他照樣放得上去，不出聲。
   - 去朋友家：市集期間，下面那排小按鈕多一顆「看聖誕樹」（只有一棵小樹的圖示）。點了蓋一頁朋友的大聖誕樹：
     畫法照市集大聖誕樹那一站（天色、下雪、燈、星星），樹上照朋友的 o 畫吊飾。只能看，不能掛，空格也不能點。
     上面「○○的聖誕樹」、下面一行「掛了 N／24 顆」。點一顆吊飾冒一句：誰掛的。左上角回朋友家。
   - 朋友是舊版（沒有 xm）、年份不是今年、資料不合法：當作沒有，樹是空的，中間一句「○○還沒有掛吊飾」。
   - 減少動態、晚上的燈都照自己的大樹那一套（xmTree、xmSnowFall、xmLit）。 */
const XFT_IC = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.6l1.1 2.3 2.5.3-1.8 1.7.5 2.5L12 8.2 9.7 9.4l.5-2.5L8.4 5.2l2.5-.3z" fill="#ffd75e" stroke="#d99a00" stroke-width=".6" stroke-linejoin="round"/>'
  + '<path d="M12 8.6l4.2 5.2h-2.2l4.4 5.4H5.6l4.4-5.4H7.8z" fill="#3d9a2a"/><rect x="10.9" y="19.2" width="2.2" height="2.6" rx=".4" fill="#7a5038"/>'
  + '<circle cx="10.4" cy="13.4" r=".9" fill="#ff6b7a"/><circle cx="13.9" cy="16.6" r=".9" fill="#ffd75e"/><circle cx="9.6" cy="17.6" r=".9" fill="#8fc6ff"/></svg>';
const XFT_BACK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>';

// 自己公開給朋友看的那一份（js/account.js 的 pushRoom 用）。市集外回傳 null（不寫這一欄）
function xmPublic(){
  try {
    if (!xmOn()) return null;
    const x = xmData(), o = {}, b = {};
    Object.keys(x.o).forEach(k => { o[k] = x.o[k]; if (x.b[k]) b[k] = x.b[k]; });
    return {y: x.y, o, b};
  } catch (e) { return null; }
}
// 朋友那一份：今年的、格子和吊飾都認得的才留。娃娃不認得（朋友版本比較新）就當作沒寫誰掛的
function xftClean(v){
  const out = {o: {}, b: {}};
  const obj = z => z && typeof z === 'object' && !Array.isArray(z);
  const y = xmYear();
  if (!obj(v) || !y || v.y !== y || !obj(v.o)) return out;
  Object.keys(v.o).forEach(k => {
    if (!(String(+k) === k && +k >= 0 && +k < XM_SLOTS) || typeof v.o[k] !== 'string' || !XM_ORN_N[v.o[k]]) return;
    out.o[k] = v.o[k];
    const d = obj(v.b) ? v.b[k] : null;
    if (typeof d === 'string' && DOLL_NAME[d]) out.b[k] = d;
  });
  return out;
}

let xft = null;   // {name, x, rz}
function xftEl(){
  let e = $('#xft'); if (e) return e;
  e = document.createElement('div'); e.className = 'xft'; e.id = 'xft'; e.hidden = true;
  e.setAttribute('role', 'dialog');
  e.innerHTML = `<div class="xft-top"><button type="button" class="ib w xft-back" aria-label="回朋友家">${XFT_BACK}</button>
      <div class="xft-ttl"><b></b><small></small></div><span class="xft-sp" aria-hidden="true"></span></div>
    <div class="xft-view"></div>`;
  screen.appendChild(e);
  e.querySelector('.xft-back').onclick = () => xftClose();
  e.addEventListener('click', ev => {
    const s = ev.target.closest('.xft-orn'); if (s){ xftSay(s); return; }
  });
  e.addEventListener('keydown', ev => { if (ev.key === 'Escape'){ ev.stopPropagation(); xftClose(); } });
  return e;
}
function xftOpen(f){
  if (!VISIT) return;
  xft = {name: String(f.name || ''), x: xftClean(f.data && f.data.xm)};
  const e = xftEl();
  e.setAttribute('aria-label', `${xft.name}的聖誕樹`);
  e.hidden = false;
  xftPaint();
  if (!xft.rz){ xft.rz = () => { if (xft && !e.hidden) xftPaint(); }; addEventListener('resize', xft.rz); }
  const b = e.querySelector('.xft-back'); if (b) b.focus({preventScroll: true, focusVisible: false});
}
function xftClose(){
  const e = $('#xft'); if (e) e.hidden = true;
  if (xft && xft.rz) removeEventListener('resize', xft.rz);
  clearTimeout(xftSayT);
  xft = null;
  const b = $('#vbar .xft-btn'); if (b) b.focus({preventScroll: true});
}
function xftPaint(){
  const e = $('#xft'); if (!e || !xft) return;
  const x = xft.x, n = Object.keys(x.o).length;
  e.querySelector('.xft-ttl b').textContent = `${xft.name}的聖誕樹`;
  e.querySelector('.xft-ttl small').textContent = `掛了 ${n}／${XM_SLOTS} 顆`;
  xftFit(e);
  const v = e.querySelector('.xft-view'), vw = v.clientWidth || 360, vh = v.clientHeight || 480;
  // 跟市集大聖誕樹那一站同一套比例（js/street.js 的 stwInPaint）
  const H = Math.max(100, Math.min(260, 100 * vh / vw));   // 比大樹那一站多撐一點高：朋友的樹這一頁下面沒有店名那一排
  const rm = $('#room'), wh = (rm && parseFloat(rm.style.getPropertyValue('--wh'))) || 52;
  const wy = Math.max(56, Math.min(76, H * wh / 100)), F = H - wy;
  const sw = Math.min(vw, vh * 100 / H), sh = sw * H / 100;
  const c = stwC(), lit = xmLit(c), base = wy + F * .42, ttop = 9, hw = Math.min(42, (base - ttop) * .4);
  const t = xmTree(c, 50, ttop, base, hw, {o: x.o, full: 0}, {lit: lit || xmBlink() || xmEveLit(c), blink: xmBlink(), snow: 1});
  const P = (px, py) => `left:${px.toFixed(2)}%;top:${(py / H * 100).toFixed(2)}%`, sz = (t.r * 3.4).toFixed(2);
  const orn = t.pos.map(([px, py], i) => {
    const k = x.o[i]; if (!k) return '';
    return `<button type="button" class="xm-slot on xft-orn" data-i="${i}" style="${P(px, py)};width:${sz}%" aria-label="${XM_ORN_N[k]}，${x.b[i] ? DOLL_NAME[x.b[i]] + '幫忙掛的' : '主人自己掛的'}"></button>`;
  }).join('');
  const dk = !!c.dark;
  v.innerHTML = `<div class="stw-scene xft-scene" style="left:${((vw - sw) / 2).toFixed(1)}px;top:${((vh - sh) / 2).toFixed(1)}px;width:${sw.toFixed(1)}px;height:${sh.toFixed(1)}px">`
    + `<svg class="stw-bg" viewBox="0 0 100 ${H.toFixed(2)}" preserveAspectRatio="none" aria-hidden="true">${xmPlaza(c, H, wy)}${xmGarland(-2, 4, 102, 4, 4, 18, c, lit)}${t.svg}</svg>`
    + xmSnowFall(false, dk) + orn + (n ? '' : '<p class="xft-empty"></p>') + xmSnowFall(true, dk) + '</div>';
  const em = v.querySelector('.xft-empty'); if (em) em.textContent = `${xft.name}還沒有掛吊飾`;
}
// 跟出門逛街一樣（js/street.js 的 stwFit）：樹放在房間那一格，上面那一排放在房間上面那一條，大小就跟自己的大樹那一站一樣
function xftFit(e){
  const v = e.querySelector('.xft-view'), top = e.querySelector('.xft-top');
  const rm = $('#room'), r = rm ? rm.getBoundingClientRect() : {width: 0}, s = e.getBoundingClientRect();
  if (!r.width || !r.height || !s.width){ e.classList.remove('fit'); v.removeAttribute('style'); top.removeAttribute('style'); return; }
  const cs = getComputedStyle(e), pt = parseFloat(cs.paddingTop) || 0, pb = parseFloat(cs.paddingBottom) || 0, y = r.top - s.top;
  // 去朋友家時房間那一格比較矮（下面是拜訪那一排），這一頁把那一排蓋掉了：往下撐到畫面底（留一點邊），不留一大片空白
  const h = Math.max(r.height, s.height - pb - 10 - y);
  e.classList.add('fit');
  v.style.cssText = `left:${(r.left - s.left).toFixed(1)}px;top:${y.toFixed(1)}px;width:${r.width.toFixed(1)}px;height:${h.toFixed(1)}px`;
  top.style.cssText = `top:${pt}px;height:${Math.max(40, y - pt).toFixed(1)}px;left:${(r.left - s.left).toFixed(1)}px;width:${r.width.toFixed(1)}px`;
}
let xftSayT = 0;
function xftSay(btn){
  if (!xft) return;
  const i = btn.dataset.i, k = xft.x.o[i]; if (!k) return;
  const sc = btn.parentNode;
  sc.querySelectorAll('.stw-say').forEach(z => z.remove());
  const b = document.createElement('span'); b.className = 'stw-say xft-say';
  const d = xft.x.b[i];
  b.textContent = d ? `這顆是${DOLL_NAME[d]}幫忙掛的` : `這顆是${xft.name}自己掛的`;
  b.style.left = btn.style.left; b.style.top = (btn.offsetTop - btn.offsetHeight * .7) + 'px';
  sc.appendChild(b);
  { const box = sc.getBoundingClientRect(), r = b.getBoundingClientRect(), pad = 6;   // 邊邊的吊飾：泡泡不要超出畫面
    const dx = Math.max(0, box.left + pad - r.left) - Math.max(0, r.right - (box.right - pad));
    if (dx) b.style.left = `calc(${btn.style.left} + ${dx}px)`; }
  clearTimeout(xftSayT); xftSayT = setTimeout(() => b.remove(), 2600);
}
// 去朋友家：下面那排多一顆（市集期間才有；朋友是舊版也照樣出現，點進去是空的樹）
visitExtras.push((f, more) => {
  if (typeof xmOn !== 'function' || !xmOn()) return;
  const b = document.createElement('button');
  b.type = 'button'; b.className = 'btn xft-btn'; b.innerHTML = XFT_IC;
  b.setAttribute('aria-label', '看聖誕樹');
  b.onclick = () => xftOpen(f);
  more.appendChild(b);
});
// 回家的時候一起關掉
{ const prev = visitClose; visitClose = function(){ if (xft) xftClose(); return prev.apply(this, arguments); }; }
