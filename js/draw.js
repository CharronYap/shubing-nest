/* 一起畫畫（2026-12-22，分支 claude/draw-1222）
   兩個朋友各畫同一張圖的左半和右半，畫的時候看不到對方，每人 5 分鐘，兩邊都交了才合起來揭曉。
   揭曉後兩個人各自回答「有沒有畫出這個題目」，都說有才各拿 3 枚幣（一天最多 3 局有幣）。不計分，對方沒來、沒畫完都不會怎樣。
   - 入口：朋友面板每位朋友的「一起畫畫」（js/friend.js）。要登入、而且兩邊互加好友（規則擋）。
   - 雲端：nestDraws/{cid} 是這一對朋友目前這一局，nestDraws/{cid}/parts/{uid} 是一個人的那一半（firestore.rules、js/cloud.js）。
     對方的那一半在兩邊都交出去之前讀不到，是規則擋的，不是只有畫面不顯示。
   - 沒有即時連線：等待室、畫布、揭曉開著時每 3 秒讀一次主文件（1 次讀取），分頁在背景就停。
   - 筆畫：座標量化成 0～999（跟螢幕大小無關），一筆 = 顏色 0～7、粗細 0～2、一串點；整半張編成一個字串（dwEnc），最多 60000 字。
     一個點 4 個字（x*1000+y 的 36 進位）。畫完一筆先簡化（dwSimplify），畫面上重畫的和揭曉時看到的是同一份點。
   - 倒數從自己的畫布打開那一刻算起（parts 的 s，伺服器時間；這台裝置另外記一份在 localStorage）。時間到自動交出去。
   - 相簿：看到揭曉就自動存（1203-139 起，使用者：「畫過的要紀錄下來」；原本要按「存進相簿」），放 nestSaves/{uid}/draws/{id}，最多 100 張；相簿多一頁「一起畫的」（js/album.js）。
   - 存檔只多 S.album.dw = {d 哪一天, c 那天領了幾局, g {cid: 領到第幾局}}（放在 album 裡，不用改存檔的規則）。
   只做紙雕的樣子。要放在 stickers.js、social.js 後面載入。 */
const DW_Q = [
  '抱著枕頭的薯餅', '咬著拖鞋的皮蛋', '泡澡的鴨比', '當店長的火腿', '躲在樹後面的龍龍', '正在寫故事的史努比', '不想動的蛋黃哥', '顧點心盤的貓咪老師', '踩水的彈跳豬', '戴聖誕帽的薯餅',
  '雲朵床', '聖誕樹', '娃娃機', '冰淇淋推車', '花園的大樹', '長嘴澆水壺', '雪蛋人', '一杯熱可可', '鬱金香立燈', '放滿繪本的書架', '浴缸', '塞滿的行李箱',
  '長頸鹿', '機器人', '雪人', '三層蛋糕', '火車', '企鵝', '鱷魚', '臘腸狗', '鯨魚', '公車', '章魚', '外星人', '城堡', '恐龍', '大漢堡', '毛毛蟲', '美人魚', '穿雨鞋的貓',
];
// 顏色用紙雕白天的色票（css/paper.css），寫死成數值：晚上色票會變暗，畫不能跟著變
// 1203-141：8 色 → 20 色（前 8 個的編號不變，舊的畫照舊），外加橡皮擦。顏色位改用 36 進位的一個字（0～9、a～z），橡皮擦是 z = 紙的顏色
const DW_COL = ['#23264a', '#ff8a66', '#ffd36e', '#4c9a78', '#3f9aa5', '#3f86b8', '#b9bde0', '#8a5a45',
  '#1c1c1c', '#9a9a9a', '#ffffff', '#e2483d', '#f39a2b', '#f7a6c0', '#8e6bbf', '#8fd0ee', '#a6d37a', '#2f6b4f', '#f6cfae', '#5a3a2a'];
const DW_COLN = ['深藍', '橘紅', '黃', '綠', '青綠', '藍', '淺紫', '咖啡', '黑', '灰', '白', '紅', '橘', '粉紅', '紫', '天藍', '淺綠', '深綠', '米色', '深咖啡'];
const DW_ERASE = 35;
const dwColOf = c => (c === DW_ERASE ? DW_PAPER : DW_COL[c] || DW_COL[0]);
const DW_RUBBER = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.200 4.300l5.500 5.500a1.800 1.800 0 0 1 0 2.500l-7.200 7.200H7.800l-3.500-3.500a1.800 1.800 0 0 1 0-2.500l7.400-7.400a1.800 1.800 0 0 1 2.500 0z"/><path d="M8.500 9.800l5.700 5.700"/><path d="M12.500 19.500H20"/></svg>';
const DW_TRASH = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.500 7h15"/><path d="M9.500 7V4.800h5V7"/><path d="M6.500 7l.900 12.200h9.200L17.500 7"/><path d="M10.200 10.500v5.500M13.800 10.500v5.500"/></svg>';
const DW_W = [5, 11, 24], DW_WN = ['細', '中', '粗'];   // 粗細：半張高度的千分之幾
const DW_PAPER = '#fbf6ea';
// 填色（1203-138）：一筆的粗細位寫 3、只有一個點 = 從這個點往外把同一塊顏色填滿。舊版遊戲讀到會略過這一筆，其他照畫
const DW_FILL = 3, DW_FILLS = 40;           // 一個人最多填幾次（每填一次重畫都要多算一輪）
const DW_RW = 750, DW_RH = 1000, DW_TOL = 18; // 顏色差 18 以內算同一塊（1203-141 從 48 改小：20 色裡有幾組差不到 48，會被當成同一塊）。有填色的那一半先畫在固定大小的暗房裡再縮放：每台裝置、每個大小填出來的範圍才會一樣
const DW_BUCKET = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10.500 3.500l8 8-6.800 6.800a2 2 0 0 1-2.800 0l-5.200-5.200a2 2 0 0 1 0-2.800z"/><path d="M4.200 11.500h14.100"/><path d="M20.500 15.500c1 1.500 1.500 2.400 1.500 3.200a1.500 1.500 0 0 1-3 0c0-.800.500-1.700 1.500-3.200z" fill="currentColor"/></svg>';
const DW_UNDO = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8.500 5L4 9.500 8.500 14"/><path d="M4 9.500h9.500a5.500 5.500 0 0 1 0 11H9"/></svg>';
const DW_MAX = 60000, DW_WARN = 54000, DW_PTS = 500;   // 整半張最多幾個字、快滿的提示、一筆最多幾個點
const DW_SEC = 300, DW_LOW = 30, DW_POLL = 3000, DW_IDLE = 5 * 60000;
const DW_COIN = 3, DW_DAY = 3, DW_KEEP = 100;
const DW_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20l1.200-4.400L16.300 4.500a1.700 1.700 0 0 1 2.400 0l.800.800a1.700 1.700 0 0 1 0 2.400L8.400 18.800z"/><path d="M14.500 6.300l3.200 3.200"/><path d="M12 20h8" stroke-dasharray="1.500 3"/></svg>';
let dw = null;             // 現在開著的這一局
const dwMark = {};         // 朋友的帳號 → 'call' 找你畫畫、'show' 畫好了來看
let dwChecking = false, dwFriends = null;

/* ---------- 筆畫：編碼、解碼、簡化、畫 ---------- */
const dwEnc = L => L.map(s => s.c.toString(36) + s.w + s.p.map(([x, y]) => (x * 1000 + y).toString(36).padStart(4, '0')).join('')).join(',');
function dwDec(str){
  const out = [];
  if (typeof str !== 'string' || !str) return out;
  for (const t of str.split(',')){
    const c = /^[0-9a-z]$/.test(t[0]) ? parseInt(t[0], 36) : -1, w = +t[1];
    if (!((c >= 0 && c < DW_COL.length) || c === DW_ERASE) || !((w >= 0 && w < DW_W.length) || w === DW_FILL) || t.length < 6 || (t.length - 2) % 4) continue;
    if (w === DW_FILL && t.length !== 6) continue;
    const p = [];
    for (let i = 2; i < t.length; i += 4){
      const v = parseInt(t.slice(i, i + 4), 36);
      if (!(v >= 0 && v < 1e6)){ p.length = 0; break; }
      p.push([Math.floor(v / 1000), v % 1000]);
    }
    if (p.length) out.push({c, w, p});
  }
  return out;
}
const dwLenOf = s => 3 + s.p.length * 4;   // 一筆占幾個字（含分隔的逗號）
// 簡化一筆：拿掉幾乎在直線上的點（誤差 1.2 個單位以內），頭尾留著
function dwSimplify(P, eps = 1.2){
  if (P.length < 3) return P.slice();
  const keep = new Uint8Array(P.length); keep[0] = keep[P.length - 1] = 1;
  const st = [[0, P.length - 1]];
  while (st.length){
    const [a, b] = st.pop(), [ax, ay] = P[a], [bx, by] = P[b], dx = bx - ax, dy = by - ay, L = Math.hypot(dx, dy) || 1;
    let far = -1, fd = eps;
    for (let i = a + 1; i < b; i++){
      const d = dx || dy ? Math.abs(dy * (P[i][0] - ax) - dx * (P[i][1] - ay)) / L : Math.hypot(P[i][0] - ax, P[i][1] - ay);
      if (d > fd){ fd = d; far = i; }
    }
    if (far > 0){ keep[far] = 1; st.push([a, far], [far, b]); }
  }
  return P.filter((_, i) => keep[i]);
}
// 把一筆畫在 (x0, y0) 開始、寬 w 高 h 的那半張上。線經過每兩個點的中點，轉彎是圓的
function dwStroke(ctx, s, x0, y0, w, h){
  const P = s.p.map(([x, y]) => [x0 + (x + .5) / 1000 * w, y0 + (y + .5) / 1000 * h]);
  ctx.strokeStyle = ctx.fillStyle = dwColOf(s.c);
  ctx.lineWidth = Math.max(1, (DW_W[s.w] || DW_W[0]) * h / 1000);
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath();
  if (P.length === 1){ ctx.arc(P[0][0], P[0][1], ctx.lineWidth / 2, 0, Math.PI * 2); ctx.fill(); return; }
  ctx.moveTo(P[0][0], P[0][1]);
  for (let i = 1; i < P.length - 1; i++) ctx.quadraticCurveTo(P[i][0], P[i][1], (P[i][0] + P[i + 1][0]) / 2, (P[i][1] + P[i + 1][1]) / 2);
  ctx.lineTo(P[P.length - 1][0], P[P.length - 1][1]);
  ctx.stroke();
}
// 半張：先鋪紙的顏色，再畫每一筆。超出這半張的部分切掉（粗的線壓到交界時，兩邊看到的才會一樣）
function dwHalf(ctx, L, x0, y0, w, h){
  ctx.save();
  ctx.beginPath(); ctx.rect(x0, y0, w, h); ctx.clip();
  ctx.fillStyle = DW_PAPER; ctx.fillRect(x0, y0, w, h);
  if (L.some(s => s.w === DW_FILL)){
    const o = dwRef || (dwRef = document.createElement('canvas')), g = o.getContext('2d', {willReadFrequently: true});
    o.width = DW_RW; o.height = DW_RH;
    g.fillStyle = DW_PAPER; g.fillRect(0, 0, DW_RW, DW_RH);
    L.forEach(s => { if (s.w === DW_FILL) dwFillLast = dwFlood(g, s); else dwStroke(g, s, 0, 0, DW_RW, DW_RH); });
    ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(o, x0, y0, w, h);
  } else L.forEach(s => dwStroke(ctx, s, x0, y0, w, h));
  ctx.restore();
}
// 填色：從那個點開始，把連在一起、顏色差不多的格子換成這個顏色，最後往外多塗一格（蓋掉線邊緣半透明的那一圈）。回傳換了幾格
let dwRef = null, dwFillLast = 0;
function dwFlood(g, s){
  const W = DW_RW, H = DW_RH, im = g.getImageData(0, 0, W, H), D = im.data;
  const sx = Math.min(W - 1, Math.floor((s.p[0][0] + .5) / 1000 * W)), sy = Math.min(H - 1, Math.floor((s.p[0][1] + .5) / 1000 * H));
  const hex = dwColOf(s.c), R = parseInt(hex.slice(1, 3), 16), G = parseInt(hex.slice(3, 5), 16), B = parseInt(hex.slice(5, 7), 16);
  const i0 = (sy * W + sx) * 4, r0 = D[i0], g0 = D[i0 + 1], b0 = D[i0 + 2];
  if (Math.abs(r0 - R) <= 2 && Math.abs(g0 - G) <= 2 && Math.abs(b0 - B) <= 2) return 0;   // 本來就是這個顏色
  const same = i => Math.abs(D[i] - r0) <= DW_TOL && Math.abs(D[i + 1] - g0) <= DW_TOL && Math.abs(D[i + 2] - b0) <= DW_TOL;
  const M = new Uint8Array(W * H), st = [sy * W + sx];
  M[sy * W + sx] = 1;
  let n = 0;
  while (st.length){
    const q = st.pop(), x = q % W, y = (q - x) / W;
    n++;
    if (x > 0 && !M[q - 1] && same((q - 1) * 4)){ M[q - 1] = 1; st.push(q - 1); }
    if (x < W - 1 && !M[q + 1] && same((q + 1) * 4)){ M[q + 1] = 1; st.push(q + 1); }
    if (y > 0 && !M[q - W] && same((q - W) * 4)){ M[q - W] = 1; st.push(q - W); }
    if (y < H - 1 && !M[q + W] && same((q + W) * 4)){ M[q + W] = 1; st.push(q + W); }
  }
  for (let q = 0; q < W * H; q++){
    if (M[q] !== 1) continue;
    const x = q % W;
    if (x > 0 && !M[q - 1]) M[q - 1] = 2;
    if (x < W - 1 && !M[q + 1]) M[q + 1] = 2;
    if (q >= W && !M[q - W]) M[q - W] = 2;
    if (q < W * H - W && !M[q + W]) M[q + W] = 2;
  }
  for (let q = 0, i = 0; q < W * H; q++, i += 4) if (M[q]){ D[i] = R; D[i + 1] = G; D[i + 2] = B; D[i + 3] = 255; }
  g.putImageData(im, 0, 0);
  return n;
}
// 整張：左半 a、右半 b（都是解開的筆畫）。整張是 3:2，一半是 3:4
function dwWhole(cv, a, b, W){
  const H = Math.round(W * 2 / 3);
  cv.width = W; cv.height = H;
  const ctx = cv.getContext('2d');
  dwHalf(ctx, a, 0, 0, W / 2, H);
  dwHalf(ctx, b, W / 2, 0, W / 2, H);
  return cv;
}

/* ---------- 小工具 ---------- */
const dwEl = () => $('#dwv');
const dwAlive = d => d && dw === d && !!dwEl();
const dwQ = q => DW_Q[q] || '自由發揮';
const dwSide = h => (h ? '右半' : '左半');
const dwMin = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
const dwStore = () => { const a = S.album || (S.album = {}), o = a.dw; return o && typeof o === 'object' && !Array.isArray(o) && o.g && typeof o.g === 'object' ? o : (a.dw = {d: '', c: 0, g: {}}); };
function dwPickQ(not){ let q = Math.floor(Math.random() * DW_Q.length); if (q === not) q = (q + 1) % DW_Q.length; return q; }
// 這台裝置記的開始時間（同一局才算）
function dwT0Get(cid, n){ try { const o = JSON.parse(localStorage.getItem('nest-draw-t') || 'null'); return o && o.cid === cid && o.n === n && o.t0 > 0 ? o.t0 : 0; } catch (e) { return 0; } }
function dwT0Set(cid, n, t0){ try { localStorage.setItem('nest-draw-t', JSON.stringify({cid, n, t0})); } catch (e) {} }
const dwLeft = d => Math.max(0, DW_SEC - Math.floor((Date.now() - d.t0) / 1000));

/* ---------- 打開、關掉 ---------- */
async function drawOpen(f){
  const net = sNet();
  if (VISIT || !f || !f.uid) return;
  if (!net || !net.drawGet){ toast('登入之後才能一起畫畫'); return; }
  if (f.hasMe === false){ toast('他還沒把你加進好友，先不能一起畫'); return; }
  if (f.mine === false){ toast('先把他加進好友，才能一起畫'); return; }
  if (dw) dwClose(true);
  const d = dw = {uid: f.uid, name: sText(f.name, 12) || '朋友', m: null, view: '', L: [], len: 0, col: 0, wid: 1, t0: 0, started: false,
    poll: 0, tick: 0, saveT: 0, dirty: false, saving: false, busy: false, cur: null, theirs: null, kept: false, stkOpen: false, warned: false, sure: false, clearT: 0};
  $('#sheet').hidden = true;
  const el = document.createElement('div');
  el.className = 'dw'; el.id = 'dwv'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', '一起畫畫');
  el.innerHTML = `<div class="dw-top"><button class="dw-x" data-dw="leave" aria-label="返回">${DW_BACK}</button><b>一起畫畫</b></div><div class="dw-card"><p class="dw-wait">準備中……</p></div>`;
  $('#screen').appendChild(el);
  el.addEventListener('click', dwClick);
  let m;
  try {
    m = await net.drawGet(d.uid);
    if (!dwAlive(d)) return;
    // 沒有這一局、兩個人都看過上一局的揭曉了、或三天沒畫完：開新的一局。其他情況接著原本那一局
    const seen = m && m.mine === 2 && m.theirs === 2 && m.myV !== undefined && m.theirV !== undefined;
    if (!m || seen || (m.old && !(m.mine === 2 && m.theirs === 2))) m = await net.drawEnter(d.uid, {q: dwPickQ(m ? m.q : -1), h: Math.random() < .5 ? 1 : 0, fresh: true});
    else if (m.mine === 0) m = await net.drawEnter(d.uid, {q: m.q, h: 0, fresh: false});
  } catch (e) {
    sQuiet('draw', e);
    if (dwAlive(d)){ dwClose(true); toast(e && e.code === 'permission-denied' ? '這個功能還沒開，晚點再來' : sErr(e)); }
    return;
  }
  if (!dwAlive(d)) return;
  if (!m){ dwClose(true); toast(sErr()); return; }
  delete dwMark[d.uid]; if (typeof frBadge === 'function') frBadge();
  d.poll = setInterval(dwPoll, DW_POLL);
  await dwRoute(m, true);
}
const DW_BACK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.500 5.500L8 12l6.500 6.500"/></svg>';
// quiet：不回朋友面板（被別的畫面蓋掉、出錯時）
function dwClose(quiet){
  const d = dw; if (!d) return;
  if (d.view === 'draw') dwFlush(d);
  clearInterval(d.poll); clearInterval(d.tick); clearTimeout(d.saveT); clearTimeout(d.clearT);
  removeEventListener('resize', dwFit);
  dw = null;
  const el = dwEl(); if (el) el.remove();
  if (!quiet && typeof frOpen === 'function' && sNet()) frOpen();
  setTimeout(dwCheck, 600);
}
// 照主文件決定現在該在哪一個畫面。first：剛打開
async function dwRoute(m, first){
  const d = dw, net = sNet(); if (!d || !net) return;
  const round = !d.m || d.m.n !== m.n;
  d.m = m;
  if (round){ d.L = []; d.len = 0; d.t0 = 0; d.started = false; d.theirs = null; d.kept = false; d.mineOk = false; d.warned = false; d.kSent = false; d.gain = 0; d.capped = false; d.showKey = ''; d.sendAt = 0; }
  // 自己的那一半：這一局已經存過（畫布打開過、時間在跑了）就讀回來
  if (!d.mineOk && m.mine >= 1){
    try { const p = await net.drawPartGet(d.uid, true); if (!dwAlive(d)) return; if (p && p.n === m.n){ d.L = dwDec(p.p); d.len = d.L.reduce((a, s) => a + dwLenOf(s), 0); d.t0 = dwT0Get(m.cid, m.n) || p.s || 0; d.started = true; } d.mineOk = true; }
    catch (e) { sQuiet('draw', e); if (first){ dwClose(true); toast(sErr(e)); return; } }
  }
  if (m.mine === 2 && m.theirs === 2) return dwShow();
  if (m.mine === 2) return dwDone();
  if (d.started || m.theirs >= 1) return dwCanvas();
  dwWait();
}

/* ---------- 等待室 ---------- */
function dwCanSwap(d){ return !d.m.myX && !d.m.k && !d.L.length && d.m.mine === 1 && d.m.theirs !== 2; }
function dwWait(){
  const d = dw, el = dwEl(); if (!d || !el) return;
  d.view = 'wait'; clearInterval(d.tick);
  const h = d.m.half;
  el.className = 'dw';
  el.innerHTML = `<div class="dw-top"><button class="dw-x" data-dw="leave" aria-label="返回">${DW_BACK}</button><b>一起畫畫</b></div>
    <div class="dw-card">
      <small class="dw-lb">題目</small><p class="dw-q" id="dwQ">${dwQ(d.m.q)}</p>
      <div class="dw-duo" aria-hidden="true"><i class="${h ? '' : 'me'}">${h ? '' : '你'}</i><i class="${h ? 'me' : ''}">${h ? '你' : ''}</i></div>
      <p class="dw-half">你畫<b>${dwSide(h)}</b>，${txSlot(d.name)}畫${dwSide(1 - h)}</p>
      <p class="dw-wait" role="status">等${txSlot(d.name)}進來……</p>
      <p class="dw-note">一人畫一半，畫的時候看不到對方那一半。每個人 5 分鐘，兩邊都畫好才揭曉。</p>
      <div class="dw-btns"><button class="btn y" data-dw="go">我先畫</button><button class="btn" data-dw="swap" ${dwCanSwap(d) ? '' : 'hidden'}>換一題</button><button class="btn" data-dw="leave">返回</button></div>
    </div>`;
}

/* ---------- 畫布 ---------- */
async function dwCanvas(){
  const d = dw, el = dwEl(), net = sNet(); if (!d || !el || !net) return;
  if (d.busy) return;
  // 第一次打開畫布：先存一份空的，開始的時間就定下來（伺服器時間），這台裝置另外記一份
  if (!d.started){
    d.busy = true;
    try {
      const s = await net.drawPartPut(d.uid, d.m.n, '');
      if (!dwAlive(d)) return;
      d.started = true; d.mineOk = true; d.t0 = Date.now(); dwT0Set(d.m.cid, d.m.n, d.t0);
      if (!s) sQuiet('draw', 'no start time');
    } catch (e) { sQuiet('draw', e); toast(sErr(e)); return; }
    finally { d.busy = false; }
  }
  if (!d.t0){ d.t0 = Date.now(); dwT0Set(d.m.cid, d.m.n, d.t0); }
  d.view = 'draw'; d.sure = false; d.cur = null;
  const h = d.m.half;
  el.className = 'dw dw-on';
  el.innerHTML = `<div class="dw-bar"><button class="dw-x" data-dw="leave" aria-label="先離開，畫會留著">${DW_BACK}</button>
      <div class="dw-ttl"><b id="dwQ">${dwQ(d.m.q)}</b><small>你畫${dwSide(h)}</small></div>
      <button class="btn sm" data-dw="swap" id="dwSwap" hidden>換一題</button>
      <span class="dw-time" id="dwTime" role="timer" aria-label="剩下的時間">${dwMin(dwLeft(d))}</span></div>
    <div class="dw-cv" id="dwBox"><div class="dw-pad ${h ? 'r' : 'l'}" id="dwPad">
      <canvas id="dwC" aria-label="畫布：${dwQ(d.m.q)}的${dwSide(h)}"></canvas><canvas id="dwL" aria-hidden="true"></canvas>
      <i class="dw-mk a" aria-hidden="true"></i><i class="dw-mk b" aria-hidden="true"></i>
      <span class="dw-who" id="dwWho" role="status"></span></div></div>
    <div class="dw-tools" id="dwTools">
      <div class="dw-cols" role="group" aria-label="顏色">${DW_COL.map((c, i) => `<button class="dw-c" data-dwc="${i}" style="--c:${c}" aria-label="${DW_COLN[i]}" aria-pressed="${!d.erase && i === d.col}"></button>`).join('')}</div>
      <div class="dw-row"><span class="dw-ws" role="group" aria-label="粗細">${DW_W.map((w, i) => `<button class="dw-w" data-dww="${i}" aria-label="${DW_WN[i]}" aria-pressed="${!d.fill && i === d.wid}"><i style="--w:${[4, 8, 15][i]}px"></i></button>`).join('')}<button class="dw-w dw-t" data-dw="fill" id="dwFillB" aria-label="填色" aria-pressed="${!!d.fill}">${DW_BUCKET}</button><button class="dw-w dw-t" data-dw="erase" id="dwEraseB" aria-label="橡皮擦" aria-pressed="${!!d.erase}">${DW_RUBBER}</button></span>
        <button class="dw-w dw-t" data-dw="undo" aria-label="上一步">${DW_UNDO}</button><button class="dw-w dw-t" data-dw="clear" aria-label="清掉重畫">${DW_TRASH}</button><button class="btn y sm" data-dw="done">畫好了</button></div>
    </div>
    <div class="dw-sure" id="dwSure" hidden><p>交出去就不能改了。</p><div class="dw-btns"><button class="btn y" data-dw="send">交出去</button><button class="btn" data-dw="more">再畫一下</button></div></div>`;
  const c = $('#dwC');
  c.addEventListener('pointerdown', dwDown);
  c.addEventListener('pointermove', dwMove);
  c.addEventListener('pointerup', dwUp);
  c.addEventListener('pointercancel', dwUp);
  // 畫的時候畫面不能跟著捲、不能雙指放大（iPhone 的 Safari 不看 touch-action，另外擋 touchmove）
  $('#dwPad').addEventListener('touchmove', e => e.preventDefault(), {passive: false});
  $('#dwPad').addEventListener('touchstart', e => { if (e.touches.length > 1) e.preventDefault(); }, {passive: false});
  $('#dwPad').addEventListener('contextmenu', e => e.preventDefault());
  addEventListener('resize', dwFit);
  dwFit(); dwPaintInfo();
  clearInterval(d.tick); d.tick = setInterval(dwClock, 500); dwClock();
}
// 畫布大小：在放得下的範圍裡取最大的 3:4
function dwFit(){
  const d = dw, box = $('#dwBox'), pad = $('#dwPad'); if (!d || !box || !pad) return;
  const r = box.getBoundingClientRect();
  let w = r.width, h = w * 4 / 3;
  if (h > r.height){ h = r.height; w = h * 3 / 4; }
  w = Math.max(60, Math.floor(w)); h = Math.max(80, Math.floor(h));
  pad.style.width = w + 'px'; pad.style.height = h + 'px';
  const k = Math.min(3, window.devicePixelRatio || 1);
  [$('#dwC'), $('#dwL')].forEach(c => { c.width = Math.round(w * k); c.height = Math.round(h * k); });
  dwRedraw();
}
function dwRedraw(){
  const d = dw, c = $('#dwC'); if (!d || !c) return;
  dwHalf(c.getContext('2d'), d.L, 0, 0, c.width, c.height);
  const l = $('#dwL'); if (l) l.getContext('2d').clearRect(0, 0, l.width, l.height);
}
function dwPaintInfo(){
  const d = dw; if (!d || d.view !== 'draw') return;
  const who = $('#dwWho'), q = $('#dwQ'), sw = $('#dwSwap');
  if (q && q.textContent !== dwQ(d.m.q)){ q.textContent = dwQ(d.m.q); const c = $('#dwC'); if (c) c.setAttribute('aria-label', `畫布：${dwQ(d.m.q)}的${dwSide(d.m.half)}`); }
  if (who){ const t = d.name + ['還沒來', '還在畫', '畫好了'][d.m.theirs] ; if (who.textContent !== t) who.textContent = t; who.classList.toggle('ok', d.m.theirs === 2); }
  if (sw) sw.hidden = !dwCanSwap(d);
}
function dwClock(){
  const d = dw; if (!d || d.view !== 'draw') return;
  const left = dwLeft(d), el = $('#dwTime');
  if (el){ const t = dwMin(left); if (el.textContent !== t) el.textContent = t; el.classList.toggle('low', left <= DW_LOW); }
  if (left <= 0 && !d.busy && Date.now() >= (d.sendAt || 0)) dwSend(true);
}
// 手指或滑鼠的位置 → 0～999 的整數
function dwAt(e){
  const r = $('#dwC').getBoundingClientRect(), q = v => Math.max(0, Math.min(999, Math.round(v * 1000 - .5)));
  return [q((e.clientX - r.left) / r.width), q((e.clientY - r.top) / r.height)];
}
function dwDown(e){
  const d = dw; if (!d || d.view !== 'draw' || d.sure || d.busy || d.cur) return;
  if (e.pointerType === 'mouse' && e.button !== 0) return;
  e.preventDefault();
  if (dwLeft(d) <= 0) return;
  if (d.len + 7 > DW_MAX){ toast('畫得很滿了，放不下新的一筆'); return; }
  if (d.fill){
    // 填色：點一下就填，不用拖。沒有變化（點的地方本來就是這個顏色）不算一步
    if (d.L.filter(s => s.w === DW_FILL).length >= DW_FILLS){ toast('填色的次數用完了，可以改用粗的筆塗'); return; }
    const st = {c: d.erase ? DW_ERASE : d.col, w: DW_FILL, p: [dwAt(e)]};
    d.L.push(st); dwFillLast = 0; dwRedraw();
    if (!dwFillLast){ d.L.pop(); if (!d.L.some(s => s.w === DW_FILL)) dwRedraw(); return; }
    d.len += dwLenOf(st);
    if (d.len >= DW_WARN && !d.warned){ d.warned = true; toast('畫得很滿了，快放不下了'); }
    dwTouch(d);
  } else {
    try { e.target.setPointerCapture(e.pointerId); } catch (er) {}
    d.cur = {id: e.pointerId, c: d.erase ? DW_ERASE : d.col, w: d.wid, p: [dwAt(e)]};
    dwLive();
  }
  // 第一筆：告訴對方「有人下筆了」，之後兩邊都不能換題
  if (!d.m.k && d.L.length <= (d.fill ? 1 : 0) && !d.kSent){ d.kSent = true; const net = sNet(); if (net) net.drawSet(d.uid, {k: 1}).then(() => { if (dwAlive(d)){ d.m.k = 1; dwPaintInfo(); } }).catch(er => { d.kSent = false; sQuiet('draw', er); }); }
  const sw = $('#dwSwap'); if (sw) sw.hidden = true;
}
function dwMove(e){
  const d = dw, s = d && d.cur; if (!s || e.pointerId !== s.id) return;
  e.preventDefault();
  const evs = typeof e.getCoalescedEvents === 'function' ? e.getCoalescedEvents() : [];
  let add = false;
  (evs.length ? evs : [e]).forEach(ev => {
    const p = dwAt(ev), q = s.p[s.p.length - 1];
    // 跟上一個點距離不到 3 個單位的不記；一筆太長、或整張快滿了就不再加點
    if (Math.hypot(p[0] - q[0], p[1] - q[1]) < 3 || s.p.length >= DW_PTS || d.len + 3 + (s.p.length + 1) * 4 > DW_MAX) return;
    s.p.push(p); add = true;
  });
  if (add) dwLive();
}
function dwUp(e){
  const d = dw, s = d && d.cur; if (!s || e.pointerId !== s.id) return;
  d.cur = null;
  const st = {c: s.c, w: s.w, p: dwSimplify(s.p)};
  d.L.push(st); d.len += dwLenOf(st);
  // 畫在底下那一張，上面那一張（正在畫的那一筆）清掉。用的是簡化後的點，跟之後重畫、揭曉時是同一份
  const c = $('#dwC'), l = $('#dwL');
  if (c){ const ctx = c.getContext('2d'); ctx.save(); ctx.beginPath(); ctx.rect(0, 0, c.width, c.height); ctx.clip(); dwStroke(ctx, st, 0, 0, c.width, c.height); ctx.restore(); }
  if (l) l.getContext('2d').clearRect(0, 0, l.width, l.height);
  if (d.len >= DW_WARN && !d.warned){ d.warned = true; toast('畫得很滿了，快放不下了'); }
  dwTouch(d);
}
function dwLive(){
  const d = dw, l = $('#dwL'); if (!d || !l || !d.cur) return;
  const ctx = l.getContext('2d');
  ctx.clearRect(0, 0, l.width, l.height);
  dwStroke(ctx, d.cur, 0, 0, l.width, l.height);
}
// 有改動：隔 2 秒沒有新的一筆就存上雲端
function dwTouch(d){
  d.dirty = true;
  clearTimeout(d.saveT);
  d.saveT = setTimeout(() => dwFlush(d), 2000);
}
async function dwFlush(d){
  const net = sNet();
  clearTimeout(d.saveT);
  if (!d.dirty || d.saving || !net || !d.m || d.m.mine !== 1) return;
  d.saving = true; d.dirty = false;
  const n = d.m.n;
  try { await net.drawPartPut(d.uid, n, dwEnc(d.L)); }
  catch (e) { sQuiet('draw', e); if (d.m && d.m.n === n && d.m.mine === 1) d.dirty = true; }
  finally { d.saving = false; }
  if (d.dirty && dw === d && d.view === 'draw') d.saveT = setTimeout(() => dwFlush(d), 4000);
}
// 交出去。auto：時間到了自動交
async function dwSend(auto){
  const d = dw, net = sNet(); if (!d || !net || d.busy || d.m.mine !== 1) return;
  d.busy = true;
  if (d.cur){ const s = d.cur; d.cur = null; const st = {c: s.c, w: s.w, p: dwSimplify(s.p)}; d.L.push(st); d.len += dwLenOf(st); }
  clearTimeout(d.saveT);
  const n = d.m.n;
  try {
    await net.drawSubmit(d.uid, n, dwEnc(d.L));
    if (!dwAlive(d)) return;
    d.dirty = false; d.m.mine = 2; clearInterval(d.tick);
    if (auto) toast('時間到，幫你交出去了');
    d.busy = false;
    const m = await net.drawGet(d.uid).catch(() => null);
    if (!dwAlive(d)) return;
    await dwRoute(m && m.n === n ? m : d.m);
  } catch (e) {
    sQuiet('draw', e);
    // 交不出去（斷線）：畫留著。時間到的那一種隔 6 秒再試一次（dwClock）
    d.sendAt = Date.now() + 6000;
    if (dwAlive(d) && !auto) toast(sErr(e));
  } finally { d.busy = false; }
}

/* ---------- 自己畫好了，等對方 ---------- */
function dwDone(){
  const d = dw, el = dwEl(); if (!d || !el) return;
  d.view = 'done'; clearInterval(d.tick); removeEventListener('resize', dwFit);
  el.className = 'dw';
  el.innerHTML = `<div class="dw-top"><button class="dw-x" data-dw="leave" aria-label="返回">${DW_BACK}</button><b>${dwQ(d.m.q)}</b></div>
    <div class="dw-card">
      <canvas class="dw-mine" id="dwMine" aria-label="你畫的${dwSide(d.m.half)}"></canvas>
      <p class="dw-wait" role="status" id="dwWaitT"></p>
      <p class="dw-note">你的${dwSide(d.m.half)}交出去了。可以先離開，${txSlot(d.name)}畫好之後，朋友那一顆鈕會提醒你來看。</p>
      <div class="dw-btns"><button class="btn" data-dw="leave">返回</button></div>
    </div>`;
  const c = $('#dwMine'); c.width = 450; c.height = 600;
  dwHalf(c.getContext('2d'), d.L, 0, 0, 450, 600);
  dwDoneInfo();
}
function dwDoneInfo(){
  const d = dw, t = $('#dwWaitT'); if (!d || !t) return;
  const s = d.m.theirs === 1 ? `${d.name}還在畫……` : `等${d.name}來畫他那一半`;
  if (t.textContent !== s) t.textContent = s;
}

/* ---------- 揭曉 ---------- */
async function dwShow(){
  const d = dw, el = dwEl(), net = sNet(); if (!d || !el || !net) return;
  if (d.view === 'show'){ dwShowInfo(); return; }
  if (d.loading) return;
  d.loading = true;
  clearInterval(d.tick); removeEventListener('resize', dwFit);
  try {
    if (!d.theirs){ const p = await net.drawPartGet(d.uid, false); d.theirs = p && p.n === d.m.n ? dwDec(p.p) : []; }
  } catch (e) {
    sQuiet('draw', e); d.loading = false;
    if (dwAlive(d) && d.view !== 'show'){ toast(sErr(e)); if (!d.view) dwClose(true); }
    return;
  }
  d.loading = false;
  if (!dwAlive(d)) return;
  const first = d.view !== 'show';
  d.view = 'show'; d.stkOpen = false;
  const a = d.m.half ? d.theirs : d.L, b = d.m.half ? d.L : d.theirs;
  d.A = a; d.B = b;
  el.className = 'dw dw-show';
  el.innerHTML = `<div class="dw-top"><button class="dw-x" data-dw="leave" aria-label="返回">${DW_BACK}</button><b>${dwQ(d.m.q)}</b></div>
    <div class="dw-scroll">
      <div class="dw-rv ${first && !REDUCE ? 'open' : ''}"><canvas id="dwR" role="img" aria-label="兩個人合起來的畫：${dwQ(d.m.q)}"></canvas>
        <span class="dw-st l" id="dwStL"></span><span class="dw-st r" id="dwStR"></span></div>
      <p class="dw-by"><span>${d.m.half ? txSlot(d.name) : '你'}畫的</span><span>${d.m.half ? '你' : txSlot(d.name)}畫的</span></p>
      <div class="dw-ask" id="dwAsk"></div>
      <div class="bk-st dw-stk" id="dwStk" hidden>${STK.map(s => `<button class="stk-b" data-dws="${s.id}" aria-label="${stkName(s.id)}">${stkHTML(s.id)}</button>`).join('')}</div>
      <div class="dw-btns" id="dwAct"></div>
      <p class="dw-note" id="dwNote" hidden></p>
    </div>`;
  dwWhole($('#dwR'), a, b, 1080);
  dwShowInfo();
  dwAutoKeep(d);
}
// 看到揭曉就收進相簿，不用按。兩個人都回答之後再存一次，把「兩個人都說有」記上去。滿了只提醒，不會自己刪舊的
async function dwAutoKeep(d){
  const net = sNet(); if (!net || !net.drawKeepPut || !dwAlive(d) || d.view !== 'show' || d.keeping || d.keepFull) return;
  const m = d.m, ok = m.myV === 1 && m.theirV === 1 ? 1 : 0;
  if (d.kept && d.keptOk === ok) return;
  d.keeping = true;
  const id = `${m.cid}-${m.n}`, n = m.n;
  try {
    if (!d.kept){
      const list = await net.drawKeepList();
      if (!dwAlive(d) || d.m.n !== n) return;
      if (list.length >= DW_KEEP && !list.some(x => x.id === id)){ d.keepFull = true; d.showKey = ''; dwShowInfo(); return; }
    }
    await net.drawKeepPut({id, qt: dwQ(m.q), w: d.name, u: d.uid, t: todayStr(), a: dwEnc(d.A), b: dwEnc(d.B), me: m.half, ok});
    dwKeepList = null;
    if (dwAlive(d) && d.m.n === n){ const first = !d.kept; d.kept = true; d.keptOk = ok; if (first){ d.showKey = ''; dwShowInfo(); } }
  } catch (e) { sQuiet('draw', e); if (dwAlive(d)){ d.keepErr = true; d.showKey = ''; dwShowInfo(); } }
  finally { d.keeping = false; if (dwAlive(d) && d.kept && d.view === 'show' && d.m.n === n) dwAutoKeep(d); }
}
// 揭曉畫面下半：回答、成功或沒成功、貼圖、按鈕。主文件有變就重畫這一塊
function dwShowInfo(){
  const d = dw; if (!d || d.view !== 'show') return;
  const m = d.m, ask = $('#dwAsk'), act = $('#dwAct'), note = $('#dwNote'); if (!ask || !act) return;
  const key = JSON.stringify([m.myV, m.theirV, m.myR, m.theirR, d.kept, d.gain, m.old, d.keepFull, d.keepErr]);
  if (d.showKey === key) return;
  d.showKey = key;
  const yn = v => (v === 1 ? '有' : '沒有');
  let h = '';
  if (m.myV === undefined) h = `<p class="dw-ques">有畫出「${dwQ(m.q)}」嗎？</p><div class="dw-btns"><button class="btn y" data-dwv="1">有</button><button class="btn" data-dwv="0">沒有</button></div>`;
  else {
    h = `<p class="dw-ans"><span>你說：<b>${yn(m.myV)}</b></span><span>${m.theirV === undefined ? `等${txSlot(d.name)}回答` : `${txSlot(d.name)}說：<b>${yn(m.theirV)}</b>`}</span></p>`;
    if (m.myV === 1 && m.theirV === 1){
      const g = dwClaim(m.cid, m.n);
      if (g.now){ d.gain = g.coin; d.capped = g.cap; }
      h += `<p class="dw-win" role="status">成功了${d.gain ? `<span>${typeof COIN !== 'undefined' ? COIN : ''}+${d.gain} 枚幣</span>` : d.capped ? '<small>今天的幣領完了，明天還有</small>' : ''}</p>`;
    } else if (m.myV === 0 || m.theirV === 0) h += '<p class="dw-lose" role="status">下次再試試</p>';
  }
  if (d.kept && m.theirV !== undefined && m.myV !== undefined) dwAutoKeep(d);
  ask.innerHTML = h;
  const sl = $('#dwStL'), sr = $('#dwStR'), mine = m.half ? sr : sl, theirs = m.half ? sl : sr;
  if (mine) mine.innerHTML = m.myR ? stkHTML(m.myR) : '';
  if (theirs) theirs.innerHTML = m.theirR ? stkHTML(m.theirR) : '';
  // 對方還沒看過這張就開新局的話，他那邊就看不到這張了：等他回答過（或三天）才能再來一局
  const again = m.theirV !== undefined || m.old;
  act.innerHTML = `<button class="btn" data-dw="stk" aria-expanded="${!!d.stkOpen}" aria-controls="dwStk">${m.myR ? '換一張貼圖' : '送一張貼圖'}</button>
    ${d.kept ? '' : d.keepFull || d.keepErr ? '<button class="btn" data-dw="keep">存進相簿</button>' : ''}
    <button class="btn y" data-dw="again" ${again ? '' : 'disabled'}>再來一局</button><button class="btn" data-dw="leave">返回</button>`;
  if (note){
    const k = d.kept ? '這張收進相簿了，在娃娃相簿的「一起畫的」。' : d.keepFull ? `相簿滿 ${DW_KEEP} 張了，這張沒有存。到相簿刪掉幾張，再按「存進相簿」。` : d.keepErr ? '這張還沒存進相簿，按「存進相簿」再試一次。' : '';
    const w = again ? '' : `等${txSlot(d.name)}看過這張，才能再來一局。`;
    note.hidden = !(k || w); note.innerHTML = [w, k].filter(Boolean).join('<br>');
  }
}
// 兩個人都說有：各拿 3 枚，一天最多 3 局有幣，同一局不會領兩次 → {now 這次才領的, coin 領了幾枚, cap 今天領完了}
function dwClaim(cid, n){
  const o = dwStore(), today = todayStr();
  if ((o.g[cid] | 0) >= n) return {now: false, coin: 0, cap: false};
  if (o.d !== today){ o.d = today; o.c = 0; }
  const cap = (o.c | 0) >= DW_DAY, coin = cap ? 0 : DW_COIN;
  o.g[cid] = n;
  if (coin){ o.c = (o.c | 0) + 1; S.coins += coin; if (typeof renderHud === 'function') renderHud(); }
  save();
  return {now: true, coin, cap};
}

/* ---------- 每 3 秒讀一次主文件 ---------- */
async function dwPoll(){
  const d = dw, net = sNet();
  if (!d || !dwEl()){ if (d) dwClose(true); return; }
  if (!net){ dwClose(true); return; }
  if (document.hidden || d.polling || d.busy || !d.m) return;
  if (d.view === 'show' && d.m.myV !== undefined && d.m.theirV !== undefined) return;   // 都回答完了，不用再讀
  d.polling = true;
  try {
    const m = await net.drawGet(d.uid);
    if (!dwAlive(d) || !m || d.busy) return;
    if (m.n !== d.m.n){ if (m.n > d.m.n) await dwRoute(m); return; }   // 對方開了新的一局
    const was = d.m;
    d.m = m;
    if (m.mine < was.mine) m.mine = was.mine;   // 剛交出去、讀到的還是舊的
    if (d.view === 'wait'){ if (m.theirs >= 1) return dwCanvas(); const q = $('#dwQ'); if (q && q.textContent !== dwQ(m.q)) q.textContent = dwQ(m.q); const sw = dwEl().querySelector('[data-dw="swap"]'); if (sw) sw.hidden = !dwCanSwap(d); }
    else if (d.view === 'draw'){ if (m.mine === 2) return dwRoute(m); dwPaintInfo(); }
    else if (d.view === 'done'){ if (m.theirs === 2) return dwShow(); dwDoneInfo(); }
    else if (d.view === 'show') dwShowInfo();
  } catch (e) { sQuiet('draw', e); }
  finally { d.polling = false; }
}

// 工具列哪幾顆是按下去的：顏色（橡皮擦時都不亮）、粗細（填色時都不亮）、填色、橡皮擦
function dwToolsPaint(d){
  const el = dwEl(); if (!el) return;
  el.querySelectorAll('[data-dwc]').forEach(b => b.setAttribute('aria-pressed', String(!d.erase && +b.dataset.dwc === d.col)));
  el.querySelectorAll('[data-dww]').forEach(b => b.setAttribute('aria-pressed', String(!d.fill && +b.dataset.dww === d.wid)));
  const fb = $('#dwFillB'), eb = $('#dwEraseB');
  if (fb) fb.setAttribute('aria-pressed', String(!!d.fill));
  if (eb) eb.setAttribute('aria-pressed', String(!!d.erase));
}

/* ---------- 按鈕 ---------- */
async function dwClick(e){
  const d = dw, net = sNet(); if (!d) return;
  const c = e.target.closest('[data-dwc]'); if (c){ d.col = +c.dataset.dwc; d.erase = false; dwToolsPaint(d); return; }   // 選顏色：橡皮擦收起來（填色留著）
  const w = e.target.closest('[data-dww]'); if (w){ d.wid = +w.dataset.dww; d.fill = false; dwToolsPaint(d); return; }   // 選粗細：回到用畫的（橡皮擦留著，可以換粗細）
  const v = e.target.closest('[data-dwv]');
  if (v){
    if (d.busy || !net) return;
    d.busy = true;
    try { await net.drawSet(d.uid, {v: +v.dataset.dwv}); if (dwAlive(d)){ d.m.myV = +v.dataset.dwv; dwShowInfo(); } }
    catch (er) { sQuiet('draw', er); toast(sErr(er)); }
    finally { d.busy = false; }
    return;
  }
  const s = e.target.closest('[data-dws]');
  if (s){
    if (d.busy || !net) return;
    const g = $('#dwStk'); if (g) g.hidden = true; d.stkOpen = false;
    d.busy = true;
    try { await net.drawSet(d.uid, {r: s.dataset.dws}); if (dwAlive(d)){ d.m.myR = s.dataset.dws; d.showKey = ''; dwShowInfo(); } }
    catch (er) { sQuiet('draw', er); toast(sErr(er)); }
    finally { d.busy = false; }
    return;
  }
  const b = e.target.closest('[data-dw]'); if (!b || b.disabled) return;
  const a = b.dataset.dw;
  if (a === 'leave'){ dwClose(false); return; }
  if (a === 'go'){ dwCanvas(); return; }
  if (a === 'swap'){
    if (d.busy || !net || !dwCanSwap(d)) return;
    d.busy = true;
    const q = dwPickQ(d.m.q);
    try { await net.drawSet(d.uid, {q}); if (dwAlive(d)){ d.m.q = q; d.m.myX = 1; const el = $('#dwQ'); if (el) el.textContent = dwQ(q); b.hidden = true; toast('換了一題'); } }
    catch (er) { sQuiet('draw', er); toast(er && er.code === 'permission-denied' ? '已經開始畫了，不能換題' : sErr(er)); b.hidden = true; }
    finally { d.busy = false; }
    return;
  }
  if (a === 'fill'){ if (d.cur) return; d.fill = true; d.erase = false; dwToolsPaint(d); return; }
  if (a === 'erase'){ if (d.cur) return; d.erase = true; d.fill = false; dwToolsPaint(d); return; }
  if (a === 'undo'){ if (d.cur || !d.L.length) return; const st = d.L.pop(); d.len -= dwLenOf(st); if (d.len < DW_WARN) d.warned = false; dwRedraw(); dwTouch(d); return; }
  if (a === 'clear'){
    if (d.cur || !d.L.length) return;
    // 按兩次才清（第一次只是問）
    if (!b.dataset.sure){ b.dataset.sure = '1'; b.classList.add('sure'); toast('再按一次，就全部清掉'); clearTimeout(d.clearT); d.clearT = setTimeout(() => { if (b.isConnected){ delete b.dataset.sure; b.classList.remove('sure'); } }, 3000); return; }
    delete b.dataset.sure; b.classList.remove('sure');
    d.L = []; d.len = 0; d.warned = false; dwRedraw(); dwTouch(d); return;
  }
  if (a === 'done'){ if (d.cur) return; d.sure = true; $('#dwTools').hidden = true; $('#dwSure').hidden = false; return; }
  if (a === 'more'){ d.sure = false; $('#dwTools').hidden = false; $('#dwSure').hidden = true; return; }
  if (a === 'send'){ dwSend(false); return; }
  if (a === 'stk'){ const g = $('#dwStk'); if (!g) return; g.hidden = !g.hidden; d.stkOpen = !g.hidden; b.setAttribute('aria-expanded', String(d.stkOpen)); if (d.stkOpen) g.scrollIntoView({block: 'nearest'}); return; }
  if (a === 'keep'){
    if (d.busy || !net || d.kept) return;
    d.busy = true; b.disabled = true;
    try {
      const id = `${d.m.cid}-${d.m.n}`, list = await net.drawKeepList();
      if (list.length >= DW_KEEP && !list.some(x => x.id === id)){ toast(`相簿滿 ${DW_KEEP} 張了，先到相簿刪掉幾張再存`); b.disabled = false; return; }
      await net.drawKeepPut({id, qt: dwQ(d.m.q), w: d.name, u: d.uid, t: todayStr(), a: dwEnc(d.A), b: dwEnc(d.B), me: d.m.half, ok: d.m.myV === 1 && d.m.theirV === 1 ? 1 : 0});
      dwKeepList = null;
      if (dwAlive(d)){ d.kept = true; d.keptOk = d.m.myV === 1 && d.m.theirV === 1 ? 1 : 0; d.keepFull = d.keepErr = false; dwShowInfo(); toast('存進相簿了'); }
    } catch (er) { sQuiet('draw', er); toast(sErr(er)); b.disabled = false; }
    finally { d.busy = false; }
    return;
  }
  if (a === 'again'){
    if (d.busy || !net) return;
    d.busy = true;
    try {
      const m = await net.drawEnter(d.uid, {q: dwPickQ(d.m.q), h: Math.random() < .5 ? 1 : 0, fresh: true});
      d.busy = false;
      if (dwAlive(d) && m){ d.view = ''; await dwRoute(m); }
    } catch (er) { sQuiet('draw', er); toast(sErr(er)); }
    finally { d.busy = false; }
  }
}
document.addEventListener('visibilitychange', () => {
  const d = dw; if (!d) return;
  if (document.hidden){ if (d.view === 'draw') dwFlush(d); }
  else { dwPoll(); if (d.view === 'draw') dwClock(); }
});
addEventListener('pagehide', () => { if (dw && dw.view === 'draw') dwFlush(dw); });

/* ---------- 有人找你畫畫（朋友面板的標記和朋友鈕的數字） ---------- */
function drawMarkOf(uid){ return dwMark[uid] || ''; }
function drawUnreadAll(){ return Object.keys(dwMark).length; }
const drawMarkText = k => (k === 'call' ? '找你畫畫' : k === 'show' ? '畫好了，來看' : '');
async function dwCheck(){
  const net = sNet(); if (!net || VISIT || !net.drawMine || dwChecking) return;
  dwChecking = true;
  try {
    let F = (typeof frList !== 'undefined' && frList) || dwFriends;
    if (!F){ F = dwFriends = await net.friends(); }
    const by = {}; (F || []).forEach(f => { by[f.uid] = f; });
    const list = await net.drawMine(), now = {};
    let got = 0, who = '';
    for (const m of list){
      const f = m && by[m.other]; if (!f) continue;
      if (dw && dw.uid === m.other) continue;
      if (m.mine === 2 && m.theirs === 2){
        if (m.myV === undefined) now[m.other] = 'show';
        // 自己先回答、對方比較晚才說「有」：這裡補領
        else if (m.myV === 1 && m.theirV === 1){ const g = dwClaim(m.cid, m.n); if (g.now && g.coin){ got += g.coin; who = sText(f.name, 12) || '朋友'; } }
      } else if (m.mine === 0 && m.theirs >= 1 && !m.old) now[m.other] = 'call';
    }
    let changed = false;
    Object.keys(dwMark).forEach(u => { if (!(u in now)){ delete dwMark[u]; changed = true; } });
    Object.entries(now).forEach(([u, k]) => { if (dwMark[u] !== k){ dwMark[u] = k; changed = true; } });
    if (got) toast(`和${who}一起畫的成功了，+${got} 枚幣`);
    if (changed){
      if (typeof frBadge === 'function') frBadge();
      if (!$('#sheet').hidden && $('#sheet .fr-box') && typeof frPaint === 'function') frPaint();
    }
  } catch (e) { sQuiet('draw', e); }   // 規則還沒發布、斷線：不出聲
  finally { dwChecking = false; }
}
addEventListener('nestnet', () => {
  dwFriends = null; if (dw) dwClose(true);
  Object.keys(dwMark).forEach(k => delete dwMark[k]);
  dwKeepList = null;
  setTimeout(dwCheck, 3500);
});
document.addEventListener('visibilitychange', () => { if (!document.hidden) setTimeout(dwCheck, 1500); });
setInterval(() => { if (!document.hidden) dwCheck(); }, DW_IDLE);

/* ---------- 相簿「一起畫的」（js/album.js 的 albumPage('dw')） ---------- */
let dwKeepList = null, dwKeepBusy = false, dwKeepErr = '', dwZoom = null;
function dwAlbumTab(on){
  if (!sNet()) return '';
  return `<button type="button" class="al-ydb al-dwb ${on ? 'on' : ''}" data-al="dw" aria-pressed="${!!on}"><span class="yd-phg">${DW_ICON}</span><span>一起畫的</span>${dwKeepList ? `<small>${dwKeepList.length} 張</small>` : ''}</button>`;
}
function dwAlbum(){
  const net = sNet();
  if (!net) return '<div class="al-sec">一起畫的</div><p class="al-em">登入之後，和朋友一起畫的畫可以存在這裡。</p>';
  if (!dwKeepList){
    // 讀不到的話先顯示原因，5 秒內不重讀（不然畫面每畫一次就再讀一次）
    if (!dwKeepBusy && !dwKeepErr){
      dwKeepBusy = true;
      net.drawKeepList().then(l => { dwKeepList = l.filter(x => x && typeof x.a === 'string' && typeof x.b === 'string'); })
        .catch(e => { sQuiet('draw', e); dwKeepErr = e && e.code === 'permission-denied' ? '這個功能還沒開，晚點再來。' : '連不上雲端，晚點再試。'; setTimeout(() => { dwKeepErr = ''; }, 5000); })
        .finally(() => { dwKeepBusy = false; if (alOpen && alCur === 'dw' && !$('#sheet').hidden && $('#sheet .al-pg')) openAlbum('dw'); });
    }
    return `<div class="al-sec">一起畫的</div><p class="al-em">${dwKeepErr || '讀取中……'}</p>`;
  }
  if (!dwKeepList.length) return '<div class="al-sec">一起畫的</div><p class="al-em">還沒有畫過。到朋友那裡按「一起畫畫」，兩個人都畫好、合起來之後，畫會自己收在這裡。</p>';
  setTimeout(dwAlbumDraw, 0);
  return `<p class="bk-note">點一張打開大張的，可以存成圖片。最多留 ${DW_KEEP} 張，現在 ${dwKeepList.length} 張。</p>
    <ul class="dw-al">${dwKeepList.map((x, i) => `<li><button type="button" data-dwk="${i}"><canvas data-dwkc="${i}" width="360" height="240" role="img" aria-label="${sEsc(x.qt)}"></canvas><b>${sEsc(x.qt)}</b><small>${md(x.t)}・和${txSlot(x.w)}</small></button></li>`).join('')}</ul>`;
}
function dwAlbumDraw(){
  document.querySelectorAll('#sheet [data-dwkc]').forEach(c => { const x = dwKeepList && dwKeepList[+c.dataset.dwkc]; if (x) dwWhole(c, dwDec(x.a), dwDec(x.b), 360); });
}
function dwZoomOpen(i){
  const x = dwKeepList && dwKeepList[i]; if (!x) return;
  dwZoom = {x, file: null, sure: false};
  openSheet(`<div class="hd">${DW_ICON}<span>${sEsc(x.qt)}</span></div>
    <div class="dw-zm"><canvas id="dwZ" role="img" aria-label="${sEsc(x.qt)}"></canvas>
      <p class="dw-by"><span>${x.me ? txSlot(x.w) : '你'}畫的</span><span>${x.me ? '你' : txSlot(x.w)}畫的</span></p>
      <small class="bk-note">${md(x.t)}・和${txSlot(x.w)}一起畫的${x.ok ? '・兩個人都說有畫出來' : ''}</small></div>
    <div class="ml-ft"><button class="btn" data-dwz="back">返回</button><button class="btn y" data-dwz="save">存成圖片</button><button class="btn" data-dwz="del">刪掉</button></div>`);
  evOpen = false; alOpen = false;
  const c = dwWhole($('#dwZ'), dwDec(x.a), dwDec(x.b), 1200);
  // iPhone 的分享要在手指按下去的當下叫，中間不能等：圖先做好
  try { c.toBlob(b => { if (b && dwZoom && dwZoom.x === x && window.File) dwZoom.file = new File([b], `一起畫的-${x.t}.png`, {type: 'image/png'}); }, 'image/png'); } catch (e) {}
}
$('#sheet').addEventListener('click', async e => {
  const k = e.target.closest('[data-dwk]'); if (k){ dwZoomOpen(+k.dataset.dwk); return; }
  const z = e.target.closest('[data-dwz]'); if (!z || !dwZoom) return;
  const a = z.dataset.dwz, x = dwZoom.x;
  if (a === 'back'){ dwZoom = null; openAlbum('dw'); return; }
  if (a === 'save'){
    const f = dwZoom.file; if (!f){ toast('圖還在準備，再按一次'); return; }
    const touch = matchMedia('(pointer: coarse)').matches;
    let can = false;
    try { can = !!(touch && navigator.share && navigator.canShare && navigator.canShare({files: [f]})); } catch (er) {}
    if (can){ navigator.share({files: [f], title: '薯餅的小窩'}).then(() => toast('好了')).catch(() => {}); return; }
    const l = document.createElement('a'); l.href = URL.createObjectURL(f); l.download = f.name;
    document.body.appendChild(l); l.click(); l.remove(); setTimeout(() => URL.revokeObjectURL(l.href), 4000);
    toast('存好了');
    return;
  }
  if (a === 'del'){
    if (!dwZoom.sure){ dwZoom.sure = true; z.textContent = '確定刪掉'; setTimeout(() => { if (z.isConnected && dwZoom){ dwZoom.sure = false; z.textContent = '刪掉'; } }, 4000); return; }
    const net = sNet(); if (!net) return;
    z.disabled = true;
    try { await net.drawKeepDel(x.id); if (dwKeepList) dwKeepList = dwKeepList.filter(y => y.id !== x.id); dwZoom = null; toast('刪掉了'); openAlbum('dw'); }
    catch (er) { sQuiet('draw', er); toast(sErr(er)); z.disabled = false; }
  }
});
