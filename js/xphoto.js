/* ================= 聖誕拍照區（1203-101，改版第三階段；使用者 12/12 的改版需求第六節） =================
   市集最後面（卡片攤右邊）多一站「拍照區」：街上是一個小木台，背板掛著花圈，旁邊一支畫著相機的小木牌。點進去就是拍照的地方：
   - 三種場景：花圈和禮物盒、木頭雪橇、大雪花水晶球（水晶球裡慢慢飄雪；拍出來的照片只畫幾片不動的，照片保持清楚）
   - 選誰一起拍：已經收藏的娃娃（去旅行、去朋友家過夜的不能），最多 6 隻；一開始是跟你一起來的、在市集的，沒有的話薯餅和另外兩隻
   - 穿什麼：照平常、戴聖誕帽（拍照用的道具，衣櫃沒有也可以戴）、節日裝扮（冬衣攤買過的斗篷、麋鹿角、冬青髮夾）
   - 站位照人數自動排：3 隻以內一排；4～6 隻前後兩排，後排小一點、高一點，雪橇和水晶球的後排坐在雪橇裡、站在水晶球裡；
     中間的主要裝飾（花圈、雪橇、水晶球）留著，娃娃不擋住
   - 畫面上看到的就是照片的樣子；按「拍照」照現在的畫面畫成一張直式照片（跟房間拍照一樣的白邊），下面寫「聖誕市集・場景」和拍的年月日，
     用原本的預覽、「存下來」（js/photo.js 的 photoPreview），相簿裡每一隻多一行「一起拍了照」（photoRecord）
   - 每一張記一小份（S.album.xmph = [{t 日子, k 場景, d 娃娃, h 穿什麼}]，最多 24 張），年度聖誕紀念冊（第四階段）會照這份重畫
   - 1/1 市集最後一天：下面多一句「市集最後一天，拍一張紀念照吧」 */
const XP_SCENES = {wreath: {nm: '花圈和禮物盒'}, sleigh: {nm: '木頭雪橇'}, globe: {nm: '雪花水晶球'}};
const XP_MAX = 6, XP_KEEP = 24;
const XP = {k: 'wreath', ds: null, hat: 'own'};
const xpCan = d => (DOLL_N[d] || 0) > 0 && !(typeof whereDoll === 'function' && ['trip', 'out'].includes(whereDoll(d)));
function xpDolls(){
  if (!XP.ds){
    const near = [...(typeof stwWith === 'function' ? stwWith() : []), ...XM_KEYS.flatMap(s => (typeof stwHere === 'function' ? stwHere(s) : []))];
    let L = DOLLS.filter(d => near.includes(d) && xpCan(d));
    if (!L.length) L = ['sloth', ...DOLLS.filter(d => d !== 'sloth')].filter(xpCan).slice(0, 3);
    XP.ds = L.slice(0, XP_MAX);
  }
  XP.ds = XP.ds.filter(xpCan);
  return XP.ds;
}
const xpFestOk = () => typeof hasLook === 'function' && ['outfit.xcape', 'hat.antler', 'hat.holly'].some(hasLook);
function xpLook(d, h = XP.hat){
  if (typeof lookOf !== 'function') return undefined;
  const l = Object.assign({}, lookOf(d));
  if (h === 'santa') l.hat = 'santa';
  if (h === 'fest'){
    if (hasLook('outfit.xcape')) l.outfit = 'xcape';
    l.hat = hasLook('hat.antler') ? 'antler' : hasLook('hat.holly') ? 'holly' : 'santa';
  }
  return l;
}

/* ---------- 站位：3 隻以內一排，4～6 隻前後兩排（後排在前面陣列） ---------- */
function xpLayout(k, n, wy, F){
  const fy = v => wy + F * v, rows = n <= 3 ? [n] : [Math.ceil(n / 2), Math.floor(n / 2)];
  const Y = {wreath: rows.length === 1 ? [.3] : [.22, .5], sleigh: rows.length === 1 ? [.42] : [.4, .66], globe: rows.length === 1 ? [.39] : [.37, .68]}[k];
  const S0 = rows.length === 1 ? [1] : [.84, 1], out = [];
  rows.forEach((m, r) => {
    const span = k === 'globe' && r === 0 ? 46 : k === 'sleigh' && r === 0 ? 52 : 70, sp = Math.min(24, span / Math.max(1, m)), x0 = 50 - sp * (m - 1) / 2;
    for (let i = 0; i < m; i++) out.push({x: x0 + i * sp, y: fy(Y[r]), s: S0[r] * (n >= 5 ? .88 : 1), z: rows.length === 1 || r === 0 ? 1 : 3});
  });
  return out;
}

/* ---------- 場景的畫法（場景的單位：寬 100、高 H，wy 牆腳） ---------- */
function xpWreath(cx, cy, r, c){
  const f = v => +v.toFixed(2); let s = '';
  for (let i = 0; i < 26; i++){ const a = i / 26 * Math.PI * 2, rr = r + (i % 2 ? .8 : -.8); s += `<circle cx="${f(cx + Math.cos(a) * rr)}" cy="${f(cy + Math.sin(a) * rr)}" r="${f(r * .3)}" fill="${c.dk(i % 3 ? '#3f8f3c' : '#4fa35a')}"/>`; }
  for (let i = 0; i < 9; i++){ const a = (i / 9 + .03) * Math.PI * 2, rr = r * (i % 2 ? 1.12 : .9); s += `<circle cx="${f(cx + Math.cos(a) * rr)}" cy="${f(cy + Math.sin(a) * rr)}" r="${f(r * .085)}" fill="${c.dk('#e8564a')}"/>`; }
  for (let i = 0; i < 4; i++){ const a = (i / 4 + .12) * Math.PI * 2; s += xmOrn(i % 2 ? 'bell' : 'ball', f(cx + Math.cos(a) * r * 1.02), f(cy + Math.sin(a) * r * 1.02), r * .11); }
  return `<circle cx="${cx}" cy="${cy}" r="${f(r)}" fill="none" stroke="#12152a" stroke-width="${f(r * .62)}" opacity=".16" transform="translate(0 ${f(r * .06)})"/>` + s
    + ydSh(`<path d="M${cx} ${f(cy + r)}l${f(-r * .5)} ${f(-r * .3)}q${f(-r * .14)} ${f(r * .3)} 0 ${f(r * .6)}zM${cx} ${f(cy + r)}l${f(r * .5)} ${f(-r * .3)}q${f(r * .14)} ${f(r * .3)} 0 ${f(r * .6)}z"/>`, c.dk('#e8564a'), .5, .18)
    + `<path d="M${f(cx - r * .05)} ${f(cy + r * 1.05)}l${f(-r * .26)} ${f(r * .7)}M${f(cx + r * .05)} ${f(cy + r * 1.05)}l${f(r * .26)} ${f(r * .7)}" stroke="${c.dk('#e8564a')}" stroke-width="${f(r * .12)}" stroke-linecap="round"/><circle cx="${cx}" cy="${f(cy + r)}" r="${f(r * .1)}" fill="${c.dk('#b83a33')}"/>`;
}
const xpPine = (x, by, h, c) => ydSh(`<path d="M${x} ${by - h}l${h * .3} ${h * .42}h${-h * .12}l${h * .3} ${h * .34}h${-h * .14}l${h * .3} ${h * .3}h${-h * 1.28}l${h * .3} ${-h * .3}h${-h * .14}l${h * .3} ${-h * .34}h${-h * .12}z"/>`, c.dk('#3f8f3c'), .6, .16)
  + `<rect x="${x - h * .05}" y="${by - .2}" width="${h * .1}" height="${h * .08}" fill="${c.dk('#7a5038')}"/>`;
// 水晶球裡慢慢飄的雪（只在畫面上；照片裡是背景那幾片不動的）
function xpDomeSnow(dark){ let n = 0; return xmSnowFall(false, dark).replace(/<i class="xsf[^]*?<\/i>/g, m => (n++ < 14 ? m : '')); }
function xpScene(k, c, H, wy){
  const F = H - wy, fy = v => wy + F * v, lit = xmLit(c), top = xmGarland(-2, 4, 102, 4, 4, 18, c, lit);
  let bg = xmPlaza(c, H, wy) + top, over = '', dome = null, ctop = wy - 50;   // ctop：主要裝飾最上面在哪裡（拍照時照片框住它到娃娃腳下）
  if (k === 'wreath'){
    const pt = wy - 48, pb = wy + 5, cy = (pt + pb) / 2 - 1, r = Math.min(17, (pb - pt) * .3);
    bg += ydSh(`<path d="M14 ${pb}V${pt + 8}q0-8 8-8h56q8 0 8 8V${pb}z"/>`, c.dk('#c98f56'), 1, .2)
      + [1, 2, 3, 4, 5].map(i => `<path d="M15 ${(pt + i * (pb - pt) / 6).toFixed(2)}h70" stroke="${c.dk('#9a6431')}" stroke-width=".5" opacity=".45"/>`).join('')
      + ydSh(`<path d="${xmSnowB(c, [[14.5, pt + 7], [17, pt + 2.2], [22, pt + .2], [50, pt - .4], [78, pt + .2], [83, pt + 2.2], [85.5, pt + 7]], 2, 2)}"/>`, xmSnowC(c), .5, .1)
      + xpWreath(50, cy, r, c)
      + xmkGifts(3, fy(.6), 2.2, c) + xmkGift(84, fy(.6), 9, 7, '#c95f86', '#ffd75e', c) + xmkGift(87, fy(.6) - 7, 6, 5, '#2f9a9a', '#fbf6ea', c)
      + xmkLantern(9, fy(.86), 1.8, c, lit) + xmkLantern(93, fy(.88), 1.8, c, lit);
  } else if (k === 'sleigh'){
    const sy = fy(.42), red = c.dk('#c9443a'), gold = c.dk('#e0b04a');
    ctop = Math.min(fy(.34) - 30, sy - 30);
    bg += xpPine(10, sy - 6, 26, c) + xpPine(90, sy - 4, 30, c) + xpPine(22, sy - 14, 18, c)
      // 雪橇後面：高高的椅背、後面堆的禮物
      + xmkGift(64, sy - 18, 10, 8, '#5b7fc4', '#ff8fbf', c) + xmkGift(72, sy - 16, 8, 6.4, '#4fa35a', '#fbf6ea', c) + xmkGift(67, sy - 25, 7, 6, '#e0a020', '#e8564a', c)
      + ydSh(`<path d="M20 ${sy - 4}V${sy - 22}q0-6 6-6h44q8 0 10 6l2 4H30V${sy - 4}z"/>`, ydMix(red, '#12152a', .12), 1, .2)
      + `<path d="M26 ${sy - 25}h48" stroke="${gold}" stroke-width="1.2" stroke-linecap="round"/>`;
    // 雪橇前面（蓋在坐在裡面的娃娃前面）：彎彎的車身、金邊、底下的滑板
    over = ydSh(`<path d="M16 ${sy - 2}h62q8 0 10-8q3-6 7-4q3 2 0 7-4 9-14 11v6H22q-8 0-8-6z"/>`, red, 1.2, .22)
      + `<path d="M18 ${sy + 1}h58q7 0 10-6" fill="none" stroke="${gold}" stroke-width="1.1" stroke-linecap="round"/>`
      + [30, 46, 62].map(x => `<path d="${xmStarD(x, sy + 5, 1.6)}" fill="${gold}"/>`).join('')
      + `<path d="M14 ${sy + 13}h70q8 0 10-6M24 ${sy + 9}v4M70 ${sy + 9}v4" fill="none" stroke="${gold}" stroke-width="1.6" stroke-linecap="round"/>`
      + `<path d="M90 ${sy + 9}q4-3 2-6" fill="none" stroke="${gold}" stroke-width="1.4" stroke-linecap="round"/>`;
  } else {
    const base = fy(.42), R = Math.min(34, (base - 12) / 1.62), cy = base - R * .6, cx = 50;
    dome = {cx, cy, R}; ctop = cy - R - 2;
    bg += xpPine(8, base - 2, 22, c) + xpPine(92, base, 24, c)
      + `<circle cx="${cx}" cy="${cy.toFixed(2)}" r="${R.toFixed(2)}" fill="${c.dk(ydMix('#dff0ff', c.sky, .3))}" opacity=".9"/>`
      + `<path d="M${(cx - R * .8).toFixed(2)} ${base}q${(R * .8).toFixed(2)} ${(-R * .22).toFixed(2)} ${(R * 1.6).toFixed(2)} 0z" fill="${xmSnowC(c)}"/>`
      + xpPine(cx - R * .55, base - R * .05, R * .38, c) + xpPine(cx + R * .6, base - R * .06, R * .32, c)
      + [[-.4, -.9], [.3, -1.25], [.62, -.7], [-.66, -.45], [.05, -.55], [-.2, -1.35]].map(([u, v]) => `<circle cx="${(cx + u * R).toFixed(2)}" cy="${(cy + v * R * .6 + R * .3).toFixed(2)}" r=".7" fill="#fff" opacity=".9"/>`).join('');
    // 底座和玻璃的反光、外框（蓋在裡面的娃娃前面）
    over = `<circle cx="${cx}" cy="${cy.toFixed(2)}" r="${R.toFixed(2)}" fill="none" stroke="#fff" stroke-width=".9" opacity=".7"/>`
      + `<path d="M${(cx - R * .72).toFixed(2)} ${(cy - R * .3).toFixed(2)}a${(R * .78).toFixed(2)} ${(R * .78).toFixed(2)} 0 0 1 ${(R * .5).toFixed(2)} ${(-R * .48).toFixed(2)}" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" opacity=".55"/>`
      + `<circle cx="${(cx + R * .5).toFixed(2)}" cy="${(cy - R * .55).toFixed(2)}" r="1.4" fill="#fff" opacity=".6"/>`
      + ydSh(`<path d="M${(cx - R * .84).toFixed(2)} ${(base - 1).toFixed(2)}h${(R * 1.68).toFixed(2)}l4 12H${(cx - R * .84 - 4).toFixed(2)}z"/>`, c.dk('#9a6431'), 1, .22)
      + `<rect x="${(cx - R * .86 - 1.6).toFixed(2)}" y="${(base + 4).toFixed(2)}" width="${(R * 1.72 + 3.2).toFixed(2)}" height="2.2" fill="${c.dk('#e0b04a')}"/>`
      + stwR(cx - 7, base + 7.2, 14, 3.4, .8, c.dk('#f3dcc0'), .4);
  }
  return {bg, over, dome, ctop};
}

/* ---------- 街上：卡片攤右邊的小拍照台 ---------- */
{ const prev = xmBack; xmBack = function(c){
    return prev.apply(this, arguments) + ydSh(`<path d="M676 66c14-6 30-7 46-2v36h-46z"/>`, ydMix(c.hill, c.sky, .4), 1, .12);
  }; }
{ const prev = xmFront; xmFront = function(c){
    const s = prev.apply(this, arguments), x = STW_SHOPS.xphoto.cx, wood = c.dk('#c98f56'), dk = c.dk('#8a5a3c');
    const board = ydSh(`<path d="M${x - 13} 82V58q0-5 5-5h16q5 0 5 5v24z"/>`, wood, .8, .2)
      + ydSh(`<path d="${xmSnowB(c, [[x - 12.6, 57], [x - 10, 53.4], [x, 52.6], [x + 10, 53.4], [x + 12.6, 57]], 1.2, 3)}"/>`, xmSnowC(c), .3, .1)
      + xpWreath(x, 64.6, 5.4, c);
    const stage = ydSh(`<rect x="${x - 15}" y="80" width="30" height="3" rx="1"/>`, c.dk('#b97d4f'), .5, .2);
    const cam = `<rect x="${x + 15.4}" y="64" width="1" height="18" fill="${dk}"/>` + stwR(x + 12.4, 61, 7, 4.6, 1, c.dk('#fbf6ea'), .4)
      + `<rect x="${x + 13.6}" y="62" width="4.6" height="2.8" rx=".6" fill="${c.dk('#5a6a8a')}"/><circle cx="${x + 15.9}" cy="63.4" r=".9" fill="${c.dk('#c9d6e8')}"/>`;
    return s + board + stage + cam + xmkGift(x - 18.6, 82, 4, 3.2, '#e8564a', '#ffd75e', c);
  }; }
if (typeof STW_STOP_NM !== 'undefined') STW_STOP_NM.xphoto = '拍照區';

/* ---------- 拍照區那一站 ---------- */
let xpBusy = false;
{ const prev = xmScene; xmScene = function(s, c, H, wy){
    if (s !== 'xphoto') return prev.apply(this, arguments);
    const k = XP.k, ds = xpDolls(), F = H - wy, sc = xpScene(k, c, H, wy), pos = xpLayout(k, ds.length, wy, F);
    const P = (x, y) => `left:${x.toFixed(2)}%;top:${(y / H * 100).toFixed(2)}%`;
    const dolls = ds.map((d, i) => { const p = pos[i]; return `<span class="xp-doll" data-d="${d}" data-z="${p.z}" style="${P(p.x, p.y)};width:${(21 * p.s).toFixed(2)}%;z-index:${p.z};${dollKCss(d)}"><span class="body dfit">${dollPic(d, xpLook(d))}</span></span>`; }).join('');
    const svg = inner => `<svg class="xp-over" data-z="2" viewBox="0 0 100 ${H.toFixed(2)}" preserveAspectRatio="none" aria-hidden="true">${inner}</svg>`;
    const snow = sc.dome && !REDUCE ? `<div class="xp-dome" style="left:${(sc.dome.cx - sc.dome.R).toFixed(2)}%;top:${((sc.dome.cy - sc.dome.R) / H * 100).toFixed(2)}%;width:${(sc.dome.R * 2).toFixed(2)}%;height:${(sc.dome.R * 2 / H * 100).toFixed(2)}%">${xpDomeSnow(!!c.dark)}</div>` : '';
    const last = typeof xlStage === 'function' && xlStage() === 'last';
    const chip = (key, nm, cur, attr) => `<button type="button" class="ng-chip${cur === key ? ' on' : ''}" data-xp="${attr}" data-v="${key}" aria-pressed="${cur === key}">${nm}</button>`;
    const bar = `<div class="xm-bar xp-bar" role="group" aria-label="聖誕拍照區">`
      + (last ? '<span class="xm-tip">市集最後一天，拍一張紀念照吧</span>' : '')
      + `<div class="xp-row">${Object.entries(XP_SCENES).map(([key, o]) => chip(key, o.nm, XP.k, 'scene')).join('')}</div>`
      + `<div class="xp-row">${chip('own', '照平常', XP.hat, 'hat')}${chip('santa', '戴聖誕帽', XP.hat, 'hat')}${xpFestOk() ? chip('fest', '節日裝扮', XP.hat, 'hat') : ''}</div>`
      + `<div class="xp-row"><button type="button" class="btn sm" data-xp="who">選誰一起拍（${ds.length}）</button><button type="button" class="btn y xp-shot" data-xp="shot"${ds.length ? '' : ' disabled'}>拍照</button></div></div>`;
    XP.box = {top: sc.ctop, bot: Math.max(...pos.map(q => q.y), wy + 20) + 4, H};   // 照片要框住的上下範圍（場景的單位）
    return {bg: sc.bg, hot: [], html: dolls + (sc.over ? svg(sc.over) : '') + snow, bar, spot: [[-60, H], [-60, H], [-60, H], [-60, H]], light: [50, 10]};
  }; }
// 這一站不放原本那幾隻（跟你來的、在攤位的）：拍照的娃娃自己畫
{ const prev = stwInPaint; stwInPaint = function(){
    const r = prev.apply(this, arguments);
    try { const sc = $('#stw .stw-in .stw-scene'); if (sc){ sc.classList.toggle('xp-scene', stwIn === 'xphoto'); if (stwIn === 'xphoto') sc.querySelectorAll('.stw-idoll').forEach(e => e.remove()); } } catch (e) {}
    return r;
  }; }
// 選誰一起拍：已經收藏的娃娃，最多 6 隻
function xpWho(){
  const L = DOLLS.filter(d => (DOLL_N[d] || 0) > 0), cur = xpDolls();
  openSheet(`<div class="hd"><span>誰要一起拍</span></div><p class="bk-note">最多 ${XP_MAX} 隻。去旅行、去朋友家過夜的不能拍。</p>
    <div class="xp-pick">${L.map(d => { const ok = xpCan(d), on = cur.includes(d); return `<button type="button" class="mb-fg${on ? ' on' : ''}" data-xpd="${d}" aria-pressed="${on}"${ok ? '' : ' disabled'}><img src="${SPR[d]}" alt=""><small>${DOLL_NAME[d]}</small></button>`; }).join('')}</div>
    <div class="ml-ft"><button type="button" class="btn y" data-xpd="done">好了</button></div>`);
}
$('#sheet').addEventListener('click', e => {
  const b = e.target.closest('[data-xpd]'); if (!b) return;
  if (b.dataset.xpd === 'done'){ $('#sheet').hidden = true; if (stwIn === 'xphoto') stwInPaint(); return; }
  const d = b.dataset.xpd, L = xpDolls();
  if (!xpCan(d)) return;
  if (L.includes(d)) XP.ds = L.filter(x => x !== d);
  else if (L.length >= XP_MAX){ toast(`最多 ${XP_MAX} 隻`); return; }
  else XP.ds = DOLLS.filter(x => x === d || L.includes(x));
  b.classList.toggle('on', XP.ds.includes(d)); b.setAttribute('aria-pressed', XP.ds.includes(d));
});
document.addEventListener('click', e => {
  const b = e.target.closest('#stw [data-xp]'); if (!b) return;
  const a = b.dataset.xp;
  if (a === 'scene'){ XP.k = b.dataset.v; stwInPaint(); }
  else if (a === 'hat'){ XP.hat = b.dataset.v; stwInPaint(); }
  else if (a === 'who') xpWho();
  else if (a === 'shot') xpShoot();
});

/* ---------- 拍照：照畫面上這一刻的樣子畫成一張直式照片 ---------- */
async function xpShoot(){
  if (xpBusy || stwIn !== 'xphoto') return;
  const sc = $('#stw .stw-in .stw-scene'), bgEl = sc && sc.querySelector('.stw-bg'); if (!sc || !bgEl) return;
  xpBusy = true;
  if (typeof photoBad !== 'undefined') photoBad = [];   // js/photo.js：哪幾樣沒畫進去
  const ds = xpDolls().slice(), k = XP.k, hat = XP.hat;
  if (!REDUCE){ const f = document.createElement('div'); f.className = 'flash'; sc.appendChild(f); setTimeout(() => f.remove(), 450); }
  try {
    const R = sc.getBoundingClientRect(), W = R.width, Hh = R.height;
    // 按下去那一刻先記好每一層（之後要等圖、等字型）
    const layers = [...sc.querySelectorAll('.xp-doll,.xp-over')].map((el, i) => ({el, i, z: +el.dataset.z || 0, D: el.classList.contains('xp-doll') ? phSnapDoll(el, R, el.dataset.d) : null, b: boxIn(el, R)}))
      .sort((a, b) => a.z - b.z || a.i - b.i);
    const c = document.createElement('canvas'); c.width = PH.W; c.height = PH.H;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#fffdf8'; ctx.fillRect(0, 0, PH.W, PH.H);
    ctx.save(); ctx.beginPath(); ctx.rect(PH.pad, PH.pad, PH.pw, PH.ph); ctx.clip();
    // 照片框住主要裝飾到娃娃腳下：那一段放在照片正中間，不超出場景
    const s = Math.max(PH.pw / W, PH.ph / Hh), ox = PH.pad + (PH.pw - W * s) / 2, u = Hh / (XP.box ? XP.box.H : 100);
    const mid = XP.box ? (XP.box.top + XP.box.bot) / 2 * u : Hh * .6;
    const oy = Math.min(PH.pad, Math.max(PH.pad + PH.ph - Hh * s, PH.pad + PH.ph / 2 - mid * s));
    ctx.setTransform(s, 0, 0, s, ox, oy);
    const bim = await svgImg(bgEl, W * s, Hh * s, '拍照區');
    if (bim) ctx.drawImage(bim, 0, 0, W, Hh);
    if (typeof phSpinReady === 'function') await phSpinReady();
    for (const l of layers){
      if (l.D){ drawDoll(ctx, l.D); continue; }
      const im = await svgImg(l.el, l.b.w * s, l.b.h * s, '拍照區'); if (im) ctx.drawImage(im, l.b.x, l.b.y, l.b.w, l.b.h);
    }
    ctx.restore();
    ctx.strokeStyle = 'rgba(107,45,74,.08)'; ctx.lineWidth = 2; ctx.strokeRect(PH.pad, PH.pad, PH.pw, PH.ph);
    const d = new Date(), place = `聖誕市集・${XP_SCENES[k].nm}`, date = `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日`, by = PH.pad + PH.ph;
    const font = (w, z, t) => `${w} ${z}px ${cvFam(t, 'head')}`;
    await cvFonts(['薯餅的小窩', place, date]);
    const pt = window.PAPER ? window.PAPER.tone() : null;
    ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left';
    ctx.fillStyle = pt ? pt.a1d : '#e14f93'; ctx.font = font(900, 42, '薯餅的小窩'); ctx.fillText('薯餅的小窩', PH.pad + 6, by + 66);
    ctx.fillStyle = pt ? '#5a5c78' : '#a8708c'; ctx.font = font(800, 26, place); ctx.fillText(place, PH.pad + 8, by + 110);
    ctx.textAlign = 'right'; ctx.fillStyle = pt ? '#23264a' : '#6b2d4a'; ctx.font = font(900, 28, date); ctx.fillText(date, PH.W - PH.pad - 8, by + 96);
    const shot = {canvas: c, dolls: ds, guests: [], skipped: typeof photoBad !== 'undefined' ? photoBad.slice() : [], name: '聖誕市集'};
    if (await photoPreview(shot, {})){
      photoRecord(ds, []);
      const a = S.album, L = a.xmph = Array.isArray(a.xmph) ? a.xmph : [];
      L.push({t: todayStr(), k, d: ds, h: hat});
      if (L.length > XP_KEEP) L.splice(0, L.length - XP_KEEP);
      save();
    }
  } catch (e) { console.info('[xphoto] 沒拍成', e); toast('沒拍成，再試一次'); }
  xpBusy = false;
}
