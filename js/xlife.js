/* ================= 聖誕市集的日子變化和生活事件（1203-101，改版第三階段；使用者 12/12 的改版需求第四、五節） =================
   一、日子的變化（照 js/xmas.js 的開市日子，12/11～1/1，1/2 早上 7 點收攤；不動吊飾、蓋章、卡片、小遊戲的進度和獎勵）：
   - 12/11～12/17：照原本（娃娃逛市集、買吊飾）
   - 12/18～12/23：大樹旁、攤位旁一天多一堆包好的禮物（12/24 全部都在）
   - 12/24：照原本的平安夜點燈小劇場（js/xskit.js），禮物都在
   - 12/25：禮物拆開了（打開的盒子、緞帶、包裝紙），在市集的娃娃戴聖誕帽（衣櫃裡的聖誕帽，只在市集裡戴，不改牠平常穿的）
   - 12/26～12/30：比較安靜的冬日市集：禮物收走了、人行道邊多幾堆雪，生活事件少一點
   - 12/31：攤位之間掛金色的星星串，天黑會亮
   - 1/1：最後一天：拱門下掛「明年見」的布條，進市集時娃娃說告別的話；拍照區（js/xphoto.js）提醒拍紀念照
   二、生活事件（不用做、不給東西、不綁登入、不跳視窗，只用頭上的泡泡；一次只有一件，做完隔 3～6 分鐘才可能有下一件）：
   - 一起喝熱可可（街上）：兩隻在熱飲攤前面碰到，一起走到大樹旁的長椅坐下，手上的杯子冒熱氣，講兩句
   - 堆雪人（街上）：一隻在攤位前面的人行道堆雪人，一顆一顆疊上去，最後戴帽子、圍圍巾；堆好的雪人當天一直在
     （帽子、圍巾顏色、表情每天不一樣，照日期抽；記在 S.album.xlife.sm，換一天就沒了）
   - 準備聖誕禮物（街上，12/24 以前）：一隻抱著禮物從拱門走到大樹下放好：「這個要先藏起來。」「等到聖誕節才能打開喔。」
     放好的禮物當天留在大樹下（S.album.xlife.gf，一天最多 3 個）
   - 市集小音樂會（大樹那一站）：樹前面一台公共的大音樂盒（js/xphono.js 同一個畫法），偶爾打開、小娃娃轉起來，
     來逛的娃娃圍過去聽。放歌用 js/music.js 的 evPlay：家裡的音樂盒在放就不出聲（只有畫面），市集的華爾滋先讓開、放完再慢慢回來，不會兩首一起響
   - 演出的是真的在市集的娃娃（js/street.js 的 stwHere('xtree')）；不夠的話，家裡醒著、沒在忙的娃娃照原本「自己出門」的規矩出門一趟（stwTake），
     房間右下角一樣多一張「去聖誕市集了」的紙條，過一陣子自己回家。
   - 只在你看得到的地方發生（街上要捲到那附近、大樹那一站要站在裡面）；離開那裡、回到街上、回家、切到別的分頁，動畫和計時器都清掉。 */

/* ---------- 日子 ---------- */
function xlStage(t = todayStr(), h = new Date().getHours()){
  if (typeof xmYear !== 'function' || xmYear(t, h) === null) return '';
  const md = t.slice(5);
  if (md >= '12-11' && md <= '12-17') return 'shop';
  if (md >= '12-18' && md <= '12-23') return 'gift';
  if (md === '12-24') return 'eve';
  if (md === '12-25') return 'xmas';
  if (md >= '12-26' && md <= '12-30') return 'quiet';
  if (md === '12-31') return 'nye';
  return 'last';   // 1/1（和 1/2 早上 7 點前）
}
// 12/18～12/23 一天多一堆，12/24 全部都在（7 堆）
function xlGiftN(t = todayStr()){ const st = xlStage(t), md = t.slice(5); return st === 'gift' ? +md.slice(3) - 17 : st === 'eve' ? 7 : 0; }
const xlHash = s => [...String(s)].reduce((n, ch) => Math.imul(n ^ ch.charCodeAt(0), 16777619) >>> 0, 2166136261);
function xlData(){
  const a = S.album; let x = a.xlife;
  if (!x || typeof x !== 'object' || Array.isArray(x)) x = a.xlife = {};
  const t = todayStr();
  if (!x.sm || x.sm.d !== t) x.sm = null;      // 雪人：今天堆的才算
  if (!x.gf || x.gf.d !== t) x.gf = {d: t, n: 0};   // 今天放到大樹下的禮物
  return x;
}
// 在市集裡的娃娃（12/25 戴聖誕帽）：其他時候照平常穿的
const xlLook = d => (xlStage() === 'xmas' && typeof lookOf === 'function' ? Object.assign({}, lookOf(d), {hat: 'santa'}) : undefined);

/* ---------- 畫法（街上的單位：高 100，人行道上緣 82） ---------- */
// 打開的禮物：盒子沒有蓋子，蓋子歪在旁邊，緞帶散開
function xlOpenGift(x, y, k, col, rib, c){
  const f = v => +v.toFixed(2), w = 4 * k, h = 2.6 * k;
  return stwR(f(x), f(y - h), f(w), f(h), f(.3 * k), c.dk(col), .4) + `<rect x="${f(x + w * .42)}" y="${f(y - h)}" width="${f(w * .16)}" height="${f(h)}" fill="${c.dk(rib)}"/>`
    + `<path d="M${f(x + .3 * k)} ${f(y - h)}h${f(w - .6 * k)}l${f(-.4 * k)} ${f(.6 * k)}h${f(-w + 1.4 * k)}z" fill="${c.dk(ydMix(col, '#12152a', .3))}"/>`
    + `<g transform="rotate(-24 ${f(x + w + 1.6 * k)} ${f(y - .5 * k)})">${stwR(f(x + w + .2 * k), f(y - 1.3 * k), f(3.4 * k), f(1 * k), f(.3 * k), c.dk(col), .3)}</g>`
    + `<path d="M${f(x + w * .5)} ${f(y - h)}c${f(-1.2 * k)} ${f(-1.6 * k)} ${f(-2.6 * k)} ${f(-.4 * k)} ${f(-3.4 * k)} ${f(1.2 * k)}M${f(x + w * .5)} ${f(y - h)}c${f(1.4 * k)} ${f(-2 * k)} ${f(2.8 * k)} ${f(-.8 * k)} ${f(3 * k)} ${f(.4 * k)}" fill="none" stroke="${c.dk(rib)}" stroke-width="${f(.4 * k)}" stroke-linecap="round"/>`
    + `<path d="M${f(x - 2.4 * k)} ${f(y)}l${f(1 * k)} ${f(-1.1 * k)} ${f(1.3 * k)} ${f(.4 * k)}z" fill="${c.dk('#ff8fbf')}"/><path d="M${f(x + w + 3.6 * k)} ${f(y)}l${f(.7 * k)} ${f(-.9 * k)} ${f(1 * k)} ${f(.5 * k)}z" fill="${c.dk('#8fc6ff')}"/>`;
}
const XL_GIFT_COL = [['#e8564a', '#ffd75e'], ['#4fa35a', '#fbf6ea'], ['#5b7fc4', '#ff8fbf'], ['#c95f86', '#ffd75e'], ['#e0a020', '#e8564a'], ['#8a5ab0', '#fbf6ea'], ['#2f9a9a', '#ffd75e']];
// 街上一天多一堆的位置（大樹旁、攤位旁的空隙，人行道上緣），和 12/25 拆開的樣子
const XL_GIFT_AT = [[480.5, .8], [507, .66], [556.5, .68], [605.5, .62], [644.5, .66], [676.5, .58], [434.6, .55]];
function xlStreetGifts(c){
  const st = xlStage(), n = st === 'xmas' ? XL_GIFT_AT.length : xlGiftN();
  return XL_GIFT_AT.slice(0, n).map(([x, k], i) => {
    const [col, rib] = XL_GIFT_COL[i % XL_GIFT_COL.length];
    return st === 'xmas' ? xlOpenGift(x - 2 * k, 82, k, col, rib, c) : xmkGift(x - 2 * k, 82, 4.2 * k, 3.4 * k, col, rib, c) + (i % 2 ? '' : xmkGift(x + 2.4 * k, 82, 3 * k, 2.4 * k, rib === '#fbf6ea' ? '#e8564a' : '#4fa35a', '#ffd75e', c));
  }).join('');
}
// 今天娃娃抱到大樹下的禮物
const XL_PUT_AT = [[486.4, .62], [490.4, .55], [483, .5]];
const xlPutGifts = c => XL_PUT_AT.slice(0, Math.min(3, xlData().gf.n)).map(([x, k], i) => xmkGift(x - 2 * k, 82, 4 * k, 3.2 * k, XL_GIFT_COL[(i + 3) % 7][0], XL_GIFT_COL[(i + 3) % 7][1], c)).join('');
// 金色的星星串（12/31）：兩點之間垂下一條，掛一排星星；天黑會亮
function xlStars(x0, y0, x1, y1, n, c, lit){
  const f = v => +v.toFixed(2), mx = (x0 + x1) / 2, my = (y0 + y1) / 2 + 4;
  let s = `<path d="M${x0} ${y0}Q${mx} ${my + 3} ${x1} ${y1}" fill="none" stroke="${c.dk('#c9a227')}" stroke-width=".35"/>`;
  for (let i = 1; i < n; i++){
    const t = i / n, x = (1 - t) ** 2 * x0 + 2 * (1 - t) * t * mx + t * t * x1, y = (1 - t) ** 2 * y0 + 2 * (1 - t) * t * (my + 3) + t * t * y1 + 1.4;
    s += `<path d="M${f(x)} ${f(y - .9)}v.9" stroke="${c.dk('#c9a227')}" stroke-width=".25"/>` + (lit ? `<circle cx="${f(x)}" cy="${f(y + .6)}" r="1.7" fill="${c.sun}" opacity=".3" class="xl-tw" style="animation-delay:-${(i * .7).toFixed(1)}s"/>` : '')
      + `<path d="${xmStarD(f(x), f(y + .6), i % 2 ? .95 : 1.25)}" fill="${lit ? '#ffe9a0' : c.dk('#e8c35a')}" stroke="${c.dk('#c9a227')}" stroke-width=".18" stroke-linejoin="round"/>`;
  }
  return s;
}
// 布條（1/1 拱門下面）：一塊布、兩條繩子、上面寫字
function xlBanner(cx, y, w, text, c){
  const f = v => +v.toFixed(2);
  return `<path d="M${f(cx - w / 2 + .4)} ${f(y - 2.2)}v2.2M${f(cx + w / 2 - .4)} ${f(y - 2.2)}v2.2" stroke="${c.dk('#8a5a3c')}" stroke-width=".3"/>`
    + ydSh(`<path d="M${f(cx - w / 2)} ${f(y)}h${f(w)}v3.2l-1 .7-1-.7h${f(-w + 4)}l-1 .7-1-.7z"/>`, c.dk('#e8564a'), .3, .15)
    + `<text x="${f(cx)}" y="${f(y + 2.35)}" text-anchor="middle" font-size="2.2" font-weight="800" fill="${c.dk('#fff6ea')}" font-family="GenSenRounded,PingFang TC,Noto Sans TC,sans-serif">${text}</text>`;
}
// 雪人：v 是今天的樣子 {hat, sc 圍巾顏色, face}；parts 給堆的動畫用（每一塊一個 g、class p1～p4）
const XL_SM_HAT = ['top', 'beanie', 'bucket'], XL_SM_SC = ['#e8564a', '#4a8fd0', '#3f8f3c', '#e0a020', '#c95f86'], XL_SM_FACE = ['smile', 'o', 'wink'];
const xlSmVar = (t = todayStr()) => { const h = xlHash('sm' + t); return {hat: XL_SM_HAT[h % 3], sc: XL_SM_SC[(h >>> 3) % 5], face: XL_SM_FACE[(h >>> 7) % 3]}; };
function xlSnowman(x, y, k, c, v, parts){
  const f = v2 => +v2.toFixed(2), sn = xmSnowC(c), sd = ydMix(sn, '#9fb3c8', .3), ink = c.dk('#3a3d42'), g = (i, s) => (parts ? `<g class="p${i}">${s}</g>` : s);
  const ball = (cy, r) => `<circle cx="${f(x)}" cy="${f(cy)}" r="${f(r)}" fill="#12152a" opacity=".14" transform="translate(0 ${f(.35 * k)})"/><circle cx="${f(x)}" cy="${f(cy)}" r="${f(r)}" fill="${sn}"/><path d="M${f(x - r * .7)} ${f(cy + r * .35)}a${f(r)} ${f(r)} 0 0 0 ${f(r * 1.4)} 0" fill="none" stroke="${sd}" stroke-width="${f(.3 * k)}"/>`;
  const by = y - 2.6 * k, my = y - 6.3 * k, hy = y - 9.1 * k, hr = 1.4 * k;
  const eyes = v.face === 'wink' ? `<circle cx="${f(x - .5 * k)}" cy="${f(hy - .3 * k)}" r="${f(.17 * k)}" fill="${ink}"/><path d="M${f(x + .3 * k)} ${f(hy - .3 * k)}h${f(.45 * k)}" stroke="${ink}" stroke-width="${f(.18 * k)}" stroke-linecap="round"/>`
    : `<circle cx="${f(x - .5 * k)}" cy="${f(hy - .3 * k)}" r="${f(.17 * k)}" fill="${ink}"/><circle cx="${f(x + .5 * k)}" cy="${f(hy - .3 * k)}" r="${f(.17 * k)}" fill="${ink}"/>`;
  const mouth = v.face === 'o' ? `<circle cx="${f(x)}" cy="${f(hy + .55 * k)}" r="${f(.22 * k)}" fill="${ink}"/>` : `<path d="M${f(x - .45 * k)} ${f(hy + .4 * k)}q${f(.45 * k)} ${f(.4 * k)} ${f(.9 * k)} 0" fill="none" stroke="${ink}" stroke-width="${f(.17 * k)}" stroke-linecap="round"/>`;
  const nose = `<path d="M${f(x)} ${f(hy + .05 * k)}l${f(1.1 * k)} ${f(.22 * k)}-${f(1.1 * k)} ${f(.22 * k)}z" fill="${c.dk('#f08a3c')}"/>`;
  const hat = v.hat === 'top' ? `<rect x="${f(x - 1.5 * k)}" y="${f(hy - hr - .15 * k)}" width="${f(3 * k)}" height="${f(.4 * k)}" rx="${f(.2 * k)}" fill="${c.dk('#3a3d42')}"/><rect x="${f(x - .9 * k)}" y="${f(hy - hr - 1.75 * k)}" width="${f(1.8 * k)}" height="${f(1.7 * k)}" rx="${f(.2 * k)}" fill="${c.dk('#3a3d42')}"/><rect x="${f(x - .9 * k)}" y="${f(hy - hr - .6 * k)}" width="${f(1.8 * k)}" height="${f(.3 * k)}" fill="${c.dk(v.sc)}"/>`
    : v.hat === 'beanie' ? `<path d="M${f(x - 1.25 * k)} ${f(hy - hr + .55 * k)}a${f(1.25 * k)} ${f(1.25 * k)} 0 0 1 ${f(2.5 * k)} 0z" fill="${c.dk(v.sc)}"/><rect x="${f(x - 1.35 * k)}" y="${f(hy - hr + .35 * k)}" width="${f(2.7 * k)}" height="${f(.45 * k)}" rx="${f(.2 * k)}" fill="${c.dk('#fbf6ea')}"/><circle cx="${f(x)}" cy="${f(hy - hr - .8 * k)}" r="${f(.38 * k)}" fill="${c.dk('#fbf6ea')}"/>`
    : `<path d="M${f(x - 1.1 * k)} ${f(hy - hr + .3 * k)}l${f(.25 * k)} ${f(-1.4 * k)}h${f(1.7 * k)}l${f(.25 * k)} ${f(1.4 * k)}z" fill="${c.dk('#7fa6c9')}"/><path d="M${f(x - .9 * k)} ${f(hy - hr - .6 * k)}q${f(.9 * k)} ${f(-.9 * k)} ${f(1.8 * k)} 0" fill="none" stroke="${c.dk('#5a6a8a')}" stroke-width="${f(.16 * k)}"/>`;
  const scarf = `<path d="M${f(x - 1.5 * k)} ${f(hy + 1.1 * k)}q${f(1.5 * k)} ${f(.7 * k)} ${f(3 * k)} 0v${f(.55 * k)}q${f(-1.5 * k)} ${f(.7 * k)} ${f(-3 * k)} 0z" fill="${c.dk(v.sc)}"/><path d="M${f(x + .7 * k)} ${f(hy + 1.5 * k)}l${f(.3 * k)} ${f(1.6 * k)}h${f(.6 * k)}l${f(-.2 * k)} ${f(-1.7 * k)}z" fill="${c.dk(v.sc)}"/>`;
  const buttons = `<circle cx="${f(x)}" cy="${f(my - .4 * k)}" r="${f(.2 * k)}" fill="${ink}"/><circle cx="${f(x)}" cy="${f(my + .5 * k)}" r="${f(.2 * k)}" fill="${ink}"/>`;
  return g(1, ball(by, 2.6 * k)) + g(2, ball(my, 1.9 * k) + buttons) + g(3, ball(hy, hr)) + g(4, eyes + mouth + nose + scarf + hat);
}
const XL_SM_AT = [449, 535, 588, 627, 666], XL_SM_K = 1.35;   // 雪人放的位置（攤位前面的人行道，避開燈籠）、大小

/* ---------- 街上：日子的變化、堆好的雪人、放好的禮物 ---------- */
{ const prev = xmFront; xmFront = function(c){
    const s = prev.apply(this, arguments);
    try {
      const st = xlStage(), lit = xmLit(c), x = xlData();
      let add = xlStreetGifts(c) + xlPutGifts(c);
      if (st === 'quiet') add += [[452, 9], [523, 7], [571, 6], [612, 8], [652, 6]].map(([cx, w]) => ydSh(`<path d="M${cx - w} 86.8q${w * .3} -2.6 ${w} -2.2q${w * .7} .3 ${w} 2.2z"/>`, xmSnowC(c), .3, .1)).join('');
      if (st === 'nye') add += xlStars(431, 45, STW_SHOPS.xorn.cx, 39.8, 5, c, lit) + xlStars(STW_SHOPS.xgin.cx, 39.8, STW_SHOPS.xhot.cx, 39.8, 6, c, lit)
        + xlStars(STW_SHOPS.xhot.cx, 39.8, STW_SHOPS.xwear.cx, 39.8, 6, c, lit) + xlStars(STW_SHOPS.xwear.cx, 39.8, STW_SHOPS.xcard.cx, 39.8, 6, c, lit);
      if (st === 'last') add += xlBanner(431.5, 55.4, 11.6, '明年見', c);
      if (x.sm && !(XL.ev && XL.ev.k === 'snow')) add += xlSnowman(x.sm.x, 86.8, XL_SM_K, c, xlSmVar());
      return s + add;
    } catch (e) { console.info('[xlife] 街上的變化這次沒畫', e); return s; }
  }; }

/* ---------- 大樹那一站：日子的變化、公共的大音樂盒 ---------- */
const XL_TREE_GIFT = [[44, .46, 1.3], [68, .47, 1.2], [38, .55, 1.1], [62, .55, 1.15], [27, .43, 1], [76, .5, 1], [50, .5, 1.25]];
const XL_PBOX = {x: 50, f: .77, w: 32};   // 大音樂盒：中間、地板的幾成、寬（場景的百分比）
{ const prev = xmScene; xmScene = function(s, c, H, wy){
    const sc = prev.apply(this, arguments);
    if (s !== 'xtree' || !sc) return sc;
    try {
      const st = xlStage(), F = H - wy, fy = v => wy + F * v, lit = xmLit(c);
      const n = st === 'xmas' ? XL_TREE_GIFT.length : xlGiftN();
      sc.bg += XL_TREE_GIFT.slice(0, n).map(([x, v, k], i) => { const [col, rib] = XL_GIFT_COL[i % 7]; return st === 'xmas' ? xlOpenGift(x - 2 * k, fy(v), k * 1.1, col, rib, c) : xmkGift(x - 2 * k, fy(v), 4.2 * k, 3.4 * k, col, rib, c); }).join('');
      if (st === 'nye') sc.bg += xlStars(-2, 8, 30, 12, 6, c, lit) + xlStars(70, 12, 102, 8, 6, c, lit);
      if (st === 'last') sc.bg += xlBanner(18, 12, 24, '明年見', c);   // 樹左邊的天空，掛在上面那串燈下面
      // 公共的大音樂盒（放在樹前面；小音樂會的時候才打開）
      const b = XL_PBOX;
      sc.html = (sc.html || '') + `<span class="xl-pbox it" aria-hidden="true" style="left:${b.x}%;top:${(fy(b.f) / H * 100).toFixed(2)}%;width:${b.w}%"><svg viewBox="0 0 ${MB.W} ${MB.H}" style="overflow:visible">${mbSVG()}</svg></span>`;
    } catch (e) { console.info('[xlife] 大樹那一站的變化這次沒畫', e); }
    return sc;
  }; }

/* ---------- 生活事件 ---------- */
const XL = {ev: null, next: 0, hide: new Set(), last: {}};
const XL_COOL = {cocoa: 6, snow: 0, gift: 7, concert: 10};   // 同一種隔幾分鐘（雪人一天一個）
const xlRnd = (a, b) => a + Math.random() * (b - a);
const xlPick = a => a[Math.floor(Math.random() * a.length)];
const XL_SAY = {
  cocoa: [['一起去喝熱可可吧', '好啊，我要加棉花糖'], ['好冷喔，去喝熱的', '走，去長椅那邊坐']],
  cocoa2: [['好暖喔', '嗯……手都暖起來了'], ['呼呼……還有點燙', '慢慢喝，不急']],
  snow: ['來堆雪人', '再一顆就好'], snowDone: ['雪人好了！', '牠在笑耶'],
  gift: ['這個要先藏起來。', '等到聖誕節才能打開喔。'],
  concert: ['小音樂會要開始了', '大家快來聽'], concert2: ['好好聽', '盒子裡的小娃娃在跳舞耶', '這首我會哼'],
};
// 1/1 進市集時說的告別（使用者還沒看過）
const XL_BYE = {sloth: '明天市集就收了……明年還要來喔', egg: '收起來的話，那我先回家睡了', dog: '汪！明年還要一起來！', moodeng: '再逛一圈！最後一圈！', nyanko: '哼，明年也要有熱可可',
  dino: '我的襪子明年還要掛在這裡！', snoopy: '這一季的故事寫完了', piggy: '收攤的時候我來幫忙數錢', platy: '明年的雪，也會這麼軟嗎'};
const xlView = () => {
  const sc = $('#stw .stw-sc'), st = $('#stw .stw-strip'); if (!sc || !st || !st.offsetWidth) return [0, 0];
  const k = st.offsetWidth / STW_W; return [sc.scrollLeft / k, (sc.scrollLeft + sc.clientWidth) / k];
};
const xlSees = (a, b = a) => { const [x0, x1] = xlView(); return b > x0 + 4 && a < x1 - 4; };
const xlStreetOk = () => typeof stwOpenNow === 'function' && stwOpenNow() && !stwIn && xmState && !document.hidden && !VISIT;
const xlTreeOk = () => typeof stwOpenNow === 'function' && stwOpenNow() && stwIn === 'xtree' && xmState && !document.hidden && !VISIT;
// 誰來演：已經在市集大樹那裡的先；不夠就請家裡醒著、沒在忙的照「自己出門」的規矩出門一趟
function xlActors(n){
  const L = stwHere('xtree').filter(d => !XL.hide.has(d));
  if (L.length < n){
    const can = DOLLS.filter(d => typeof stwCanGo === 'function' && stwCanGo(d) && !L.includes(d)).sort(() => Math.random() - .5);
    while (L.length < n && can.length){ const d = can.shift(); if (stwTake(d, 'xtree', 0)) L.push(d); }
  }
  return L.length >= n ? L.slice(0, n) : null;
}
// 一件事的計時：做完或中途離開都會清乾淨
function xlStart(k, street){
  const ev = {k, street, tm: [], els: [], tok: Math.random()};
  XL.ev = ev;
  return ev;
}
const xlAt = (ev, ms, fn) => { const id = setTimeout(() => { if (XL.ev === ev) try { fn(); } catch (e) { console.info('[xlife]', e); xlEnd(); } }, ms); ev.tm.push(id); };
function xlEnd(quiet){
  const ev = XL.ev; if (!ev) return;
  XL.ev = null;
  ev.tm.forEach(clearTimeout); clearTimeout(ev.spinT);
  if (ev.k === 'concert'){ try { if (typeof music !== 'undefined' && music.evStop) music.evStop({fade: !quiet}); } catch (e) {} }
  const layer = $('#stw .xl-layer');
  const done = () => { if (layer) layer.remove(); ev.actors && ev.actors.forEach(d => XL.hide.delete(d)); if (ev.street && stwOpenNow() && !stwIn) stwPaint(); };
  if (layer && !quiet){ layer.classList.add('out'); setTimeout(done, 700); } else done();
  if (ev.k === 'concert') xlConcertReset(quiet);
  XL.last[ev.k] = Date.now();
  XL.next = Date.now() + xlRnd(3, 6) * 60000 * (xlStage() === 'quiet' ? 1.6 : 1);
}
// 街上的那一層：演員、雪人、杯子、泡泡都放在這裡（街重畫時照現在的樣子補回來）
function xlLayer(){
  const strip = $('#stw .stw-strip'); if (!strip) return null;
  let L = strip.querySelector('.xl-layer');
  if (!L){ L = document.createElement('div'); L.className = 'xl-layer'; L.setAttribute('aria-hidden', 'true'); strip.appendChild(L); }
  return L;
}
const xlPos = (x, y) => `left:${(x / STW_W * 100).toFixed(2)}%;top:${y}%`;
function xlActor(ev, d, x, y, o = {}){
  const L = xlLayer(); if (!L) return null;
  const el = document.createElement('span');
  el.className = 'xl-a dfit' + (o.sit ? ' sit' : ''); el.dataset.d = d;
  el.style.cssText = xlPos(x, y) + `;width:${((o.sit ? 11.5 : 13) / STW_W * 100).toFixed(2)}%;` + dollKCss(d);
  el.innerHTML = dollPic(d, xlLook(d)) + (o.carry ? `<i class="xl-carry"><svg viewBox="-1 -5 6 6">${xmkGift(0, 0, 4, 3.2, '#e8564a', '#ffd75e', stwC())}</svg></i>` : '');
  L.appendChild(el);
  ev.pos = ev.pos || {}; ev.pos[d] = [x, y, !!o.sit];
  return el;
}
function xlMove(ev, d, x, y, sec, sit){
  const el = $(`#stw .xl-layer .xl-a[data-d="${d}"]`); if (!el) return;
  el.style.setProperty('--xlt', (REDUCE ? 0 : sec) + 's');
  el.classList.add('walk');
  requestAnimationFrame(() => { el.style.left = (x / STW_W * 100).toFixed(2) + '%'; el.style.top = y + '%'; });
  ev.pos[d] = [x, y, !!sit];
  xlAt(ev, (REDUCE ? 0 : sec * 1000) + 60, () => { el.classList.remove('walk'); if (sit){ el.classList.add('sit'); el.style.width = (11.5 / STW_W * 100).toFixed(2) + '%'; } });
}
function xlSay(d, text){
  const L = xlLayer(), a = L && L.querySelector(`.xl-a[data-d="${d}"]`); if (!a) return;
  L.querySelectorAll('.xl-say').forEach(x => x.remove());
  const b = document.createElement('span'); b.className = 'xl-say'; b.textContent = text;
  b.style.left = a.style.left; b.style.top = `calc(${a.style.top} - ${a.offsetHeight + 6}px)`;
  L.appendChild(b); setTimeout(() => b.remove(), 3200);
}
const xlSvg = (x, y, w, h, inner, cls = '') => `<svg class="${cls}" viewBox="${x} ${y} ${w} ${h}" style="left:${(x / STW_W * 100).toFixed(2)}%;top:${y}%;width:${(w / STW_W * 100).toFixed(2)}%;height:${h}%" aria-hidden="true">${inner}</svg>`;

/* 一起喝熱可可：熱飲攤前面碰面 → 走到大樹旁的長椅坐下 → 杯子冒熱氣、講兩句 */
function xlCocoa(){
  const T = STW_SHOPS.xtree.cx, Hx = STW_SHOPS.xhot.cx;
  if (!xlSees(T + 10, T + 28) && !xlSees(Hx - 10, Hx + 10)) return false;
  const ds = xlActors(2); if (!ds) return false;
  const ev = xlStart('cocoa', true); ev.actors = ds; ds.forEach(d => XL.hide.add(d));
  stwPaint();   // 原本站在長椅上的先拿掉
  const [a, b] = ds, L1 = xlPick(XL_SAY.cocoa), L2 = xlPick(XL_SAY.cocoa2), c = stwC();
  xlActor(ev, a, Hx - 7, 86.4); xlActor(ev, b, Hx + 6, 86.4);
  xlAt(ev, 400, () => xlSay(a, L1[0]));
  xlAt(ev, 2600, () => xlSay(b, L1[1]));
  xlAt(ev, 4600, () => { xlMove(ev, a, T + 17.2, 80.2, 7, true); xlMove(ev, b, T + 24, 80.2, 7.4, true); });
  xlAt(ev, 12400, () => {
    const L = xlLayer(); if (!L) return;
    L.insertAdjacentHTML('beforeend', xlSvg(T + 18.6, 74.2, 4, 6, xmkMug(T + 20.6, 79.6, .9, '#e8564a', c, true), 'xl-p on') + xlSvg(T + 25.4, 74.2, 4, 6, xmkMug(T + 27.4, 79.6, .9, '#5b7fc4', c, true), 'xl-p on'));
  });
  xlAt(ev, 13600, () => xlSay(b, L2[0]));
  xlAt(ev, 16200, () => xlSay(a, L2[1]));
  xlAt(ev, 34000, () => xlEnd());
  return true;
}
/* 堆雪人：攤位前面的人行道，一顆一顆疊上去，最後戴帽子、圍圍巾；堆好的當天一直在 */
function xlSnow(){
  const x = xlData(); if (x.sm) return false;
  const spot = XL_SM_AT.filter(sx => xlSees(sx - 8, sx + 12)); if (!spot.length) return false;
  const sx = xlPick(spot), ds = xlActors(1); if (!ds) return false;
  const ev = xlStart('snow', true); ev.actors = ds; ds.forEach(d => XL.hide.add(d)); stwPaint();
  const [a] = ds, c = stwC(), v = xlSmVar();
  xlActor(ev, a, sx + 10.5, 87);
  const L = xlLayer(); L.insertAdjacentHTML('beforeend', xlSvg(sx - 8, 66.6, 16, 21, xlSnowman(sx, 86.8, XL_SM_K, c, v, true), 'xl-sm'));
  const on = i => { const g = L.querySelector(`.xl-sm .p${i}`); if (g) g.classList.add('on'); const el = L.querySelector(`.xl-a[data-d="${a}"]`); if (el && !REDUCE){ el.classList.remove('hop'); void el.offsetWidth; el.classList.add('hop'); } };
  xlAt(ev, 500, () => xlSay(a, XL_SAY.snow[0]));
  xlAt(ev, 1800, () => on(1)); xlAt(ev, 5200, () => on(2)); xlAt(ev, 6000, () => xlSay(a, XL_SAY.snow[1]));
  xlAt(ev, 8800, () => on(3)); xlAt(ev, 11400, () => on(4));
  xlAt(ev, 12400, () => { xlSay(a, xlPick(XL_SAY.snowDone)); const x2 = xlData(); x2.sm = {d: todayStr(), x: sx}; save(); });
  xlAt(ev, 24000, () => xlEnd());
  return true;
}
/* 準備聖誕禮物（12/24 以前）：抱著禮物從拱門走到大樹下放好 */
function xlGift(){
  const st = xlStage(); if (!['shop', 'gift', 'eve'].includes(st)) return false;
  const x = xlData(); if (x.gf.n >= 3) return false;
  const T = STW_SHOPS.xtree.cx; if (!xlSees(T - 30, T)) return false;
  const others = stwHere('xtree').filter(d => !XL.hide.has(d));
  const ds = xlActors(1); if (!ds) return false;
  const ev = xlStart('gift', true); ev.actors = ds; ds.forEach(d => XL.hide.add(d)); stwPaint();
  const [a] = ds, b = others.find(d => d !== a && !XL.hide.has(d)), c = stwC(), i = Math.min(2, x.gf.n), [gx, gk] = XL_PUT_AT[i];
  xlActor(ev, a, 434, 86.6, {carry: 1});
  xlAt(ev, 400, () => xlSay(a, XL_SAY.gift[0]));
  xlAt(ev, 1800, () => xlMove(ev, a, T - 15.5, 83.2, 8));
  xlAt(ev, 10200, () => {
    const el = $(`#stw .xl-layer .xl-a[data-d="${a}"] .xl-carry`); if (el) el.remove();
    xlLayer().insertAdjacentHTML('beforeend', xlSvg(gx - 4, 76, 8, 6.4, xmkGift(gx - 2 * gk, 82, 4 * gk, 3.2 * gk, XL_GIFT_COL[(i + 3) % 7][0], XL_GIFT_COL[(i + 3) % 7][1], c), 'xl-p on'));
    const x2 = xlData(); x2.gf.n = Math.min(3, x2.gf.n + 1); save();
  });
  xlAt(ev, 11400, () => { if (b && stwHere('xtree').includes(b)) xlSayStatic(b, XL_SAY.gift[1]); else xlSay(a, XL_SAY.gift[1]); });
  xlAt(ev, 22000, () => xlEnd());
  return true;
}
// 在長椅、大樹左邊那兩隻（不是演員）說話：泡泡放在牠們頭上
function xlSayStatic(d, text){
  const v = [...document.querySelectorAll('#stw .xm-vis')].find(e => e.querySelector('img') && e.innerHTML.includes(SPR[d]));
  if (!v) return;
  const L = xlLayer(); L.querySelectorAll('.xl-say').forEach(x => x.remove());
  const b = document.createElement('span'); b.className = 'xl-say'; b.textContent = text;
  b.style.left = v.style.left; b.style.top = `calc(${v.style.top} - ${v.offsetHeight + 6}px)`;
  L.appendChild(b); setTimeout(() => b.remove(), 3200);
}

/* 市集小音樂會（大樹那一站）：公共的大音樂盒打開、小娃娃轉、娃娃圍過去聽；放一段（45 秒）就收 */
const XL_LISTEN = [[27, .79], [73, .79], [39, .96], [61, .96]];
function xlPbox(){ return $('#stw .stw-in .xl-pbox'); }
function xlLidTo(ev, to, done){
  const box = xlPbox(); const from = ev.th || 0;
  if (!box || REDUCE){ ev.th = to; if (box) mbApply(box, to); if (done) done(); return; }
  const t0 = performance.now(), dur = 900, ease = k => (k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
  const step = now => {
    if (XL.ev !== ev && to !== 0) return;
    const k = Math.min(1, (now - t0) / dur), b = xlPbox();
    ev.th = from + (to - from) * ease(k); if (b){ mbApply(b, ev.th); b.classList.toggle('mb-open', ev.th > 0); }
    if (k < 1) requestAnimationFrame(step); else if (done) done();
  };
  requestAnimationFrame(step);
}
function xlConcertPaint(ev){
  const box = xlPbox(); if (!box || !ev) return;
  mbApply(box, ev.th || 0); box.classList.toggle('mb-open', (ev.th || 0) > 0);
  if (ev.up){ box._mbF = ev.f; mbFigMount(box, ev.fig); box.classList.add('mb-up'); box.classList.toggle('mb-play', !!ev.play); }
  // 來逛的娃娃圍過去（站在大音樂盒前面的那兩隻畫在盒子前面）
  const bg = $('#stw .stw-in .stw-bg'), vh = bg ? parseFloat(bg.getAttribute('viewBox').split(' ')[3]) : 100;
  if (ev.gather) [...document.querySelectorAll('#stw .stw-in .stw-idoll')].slice(0, 4).forEach((el, i) => {
    const wy = ev.wy, F = vh - wy, [x, f] = XL_LISTEN[i];
    el.classList.add('xl-gather'); el.style.left = x + '%'; el.style.top = ((wy + F * f) / vh * 100).toFixed(2) + '%';
    el.style.zIndex = f > XL_PBOX.f ? 3 : 1;
  });
}
function xlConcertReset(quiet){
  const box = xlPbox(); if (!box) return;
  box.classList.remove('mb-up', 'mb-play');
  const ev = {th: 104};
  setTimeout(() => xlLidTo(ev, 0), quiet ? 0 : 400);
  document.querySelectorAll('#stw .stw-in .stw-idoll.xl-gather').forEach(el => { el.classList.remove('xl-gather'); el.style.zIndex = ''; });
  if (!quiet && typeof stwInPaint === 'function' && stwIn === 'xtree') setTimeout(() => { if (stwIn === 'xtree') stwInPaint(); }, 1500);
}
function xlConcert(){
  if (!xlTreeOk() || !xlPbox()) return false;
  if (typeof music !== 'undefined' && music.boxNow && music.boxNow()) return false;   // 家裡的音樂盒正在放：不開小音樂會
  let ds = stwInDolls('xtree');
  if (!ds.length){ const a = xlActors(1); if (!a) return false; stwInPaint(); ds = stwInDolls('xtree'); }
  const ev = xlStart('concert', false); ev.actors = []; ev.th = 0; ev.f = 0;
  const figs = typeof mbFigList === 'function' ? mbFigList() : []; ev.fig = figs.length ? xlPick(figs) : 'sloth'; mbLoad(ev.fig);
  const bg = $('#stw .stw-in .stw-bg'); const vh = bg ? parseFloat(bg.getAttribute('viewBox').split(' ')[3]) : 100;
  ev.wy = Math.max(56, Math.min(76, vh * (((($('#room') && parseFloat($('#room').style.getPropertyValue('--wh'))) || 52)) / 100)));
  const d0 = ds[0];
  xlAt(ev, 300, () => stwSays(d0, xlPick(XL_SAY.concert)));
  xlAt(ev, 800, () => xlLidTo(ev, MB.open, () => {
    if (XL.ev !== ev) return;
    ev.up = true;
    const songs = typeof mbSongs === 'function' ? mbSongs() : PH_SONGS, m = xlPick(songs.length ? songs : PH_SONGS);
    ev.play = true;
    try { if (typeof music !== 'undefined' && music.evPlay) music.evPlay(m.src); } catch (e) {}
    ev.gather = true; xlConcertPaint(ev);
    const spin = () => { if (XL.ev !== ev) return; const b = xlPbox(); if (b && !mbCalm()){ ev.f = (ev.f + 1) % MB_N; b._mbF = ev.f; mbFigSet(b, true, ev.f); } ev.spinT = setTimeout(spin, MB_STEP); };
    ev.spinT = setTimeout(spin, MB_STEP);
  }));
  xlAt(ev, 9000, () => { const d = xlPick(stwInDolls('xtree')); if (d) stwSays(d, xlPick(XL_SAY.concert2)); });
  xlAt(ev, 24000, () => { const d = xlPick(stwInDolls('xtree')); if (d) stwSays(d, xlPick(XL_SAY.concert2)); });
  xlAt(ev, 46000, () => xlEnd());
  return true;
}

/* ---------- 什麼時候有事：每 4 秒看一次（只在街開著、市集開著、畫面在前景） ---------- */
function xlTick(){
  if (XL.ev){
    // 演到一半離開了那裡：清掉
    if (XL.ev.street ? !xlStreetOk() : !xlTreeOk()) xlEnd(true);
    return;
  }
  const now = Date.now();
  if (!(xlStreetOk() || xlTreeOk())){ if (!stwOpenNow()) XL.next = Math.max(XL.next, now + xlRnd(15, 30) * 1000); return; }   // 街關著：下次打開過一下才可能有事
  if (now < XL.next) return;
  if (Math.random() > (xlStage() === 'quiet' ? .1 : .18)) return;
  const cool = k => now > (XL.last[k] || 0) + XL_COOL[k] * 60000;
  const ks = xlTreeOk() ? ['concert'] : ['cocoa', 'snow', 'gift'].sort(() => Math.random() - .5);
  for (const k of ks){
    if (!cool(k)) continue;
    const ok = k === 'cocoa' ? xlCocoa() : k === 'snow' ? xlSnow() : k === 'gift' ? xlGift() : xlConcert();
    if (ok) return;
  }
  XL.next = now + 20000;
}
setInterval(() => { try { xlTick(); } catch (e) { console.info('[xlife] 這一輪跳過', e); xlEnd(true); } }, 4000);
document.addEventListener('visibilitychange', () => { if (document.hidden && XL.ev) xlEnd(true); });
{ const prev = stwLeave; stwLeave = function(){ if (XL.ev && !XL.ev.street) xlEnd(true); return prev.apply(this, arguments); }; }
{ const prev = stwClose; stwClose = function(){ if (XL.ev) xlEnd(true); return prev.apply(this, arguments); }; }
{ const prev = stwEnter; stwEnter = function(){ if (XL.ev && XL.ev.street) xlEnd(true); return prev.apply(this, arguments); }; }
// 街重畫（天色、開市收市、換畫面大小）：演到一半的照現在的位置補回來
{ const prev = stwPaint; stwPaint = function(){
    const r = prev.apply(this, arguments);
    try {
      const ev = XL.ev;
      if (ev && ev.street && ev.pos && !$('#stw .xl-layer')){
        Object.entries(ev.pos).forEach(([d, [x, y, sit]]) => xlActor(ev, d, x, y, {sit}));
      }
    } catch (e) {}
    return r;
  }; }
// 大樹那一站重畫（掛吊飾、天色）：小音樂會照現在的樣子補回來；12/25 在市集的娃娃戴聖誕帽
{ const prev = stwInPaint; stwInPaint = function(){
    const hat = xmState && xmIs(stwIn) && xlStage() === 'xmas';
    let r;
    if (hat){ const dp = dollPic; dollPic = function(d, look){ return dp(d, look || xlLook(d)); }; try { r = prev.apply(this, arguments); } finally { dollPic = dp; } }
    else r = prev.apply(this, arguments);
    try { if (XL.ev && XL.ev.k === 'concert' && stwIn === 'xtree') xlConcertPaint(XL.ev); } catch (e) {}
    return r;
  }; }
// 1/1：進市集時說告別的話（蓋過 js/xmas.js 那一句）
{ const prev = stwEnter; stwEnter = function(s){
    const r = prev.apply(this, arguments);
    if (xlStage() === 'last' && xmIs(s)){
      const ds = stwInDolls(s), d = ds[Math.floor(Math.random() * ds.length)];
      if (d && XL_BYE[d]) setTimeout(() => { if (stwIn === s) stwSays(d, XL_BYE[d]); }, 3800);
    }
    return r;
  }; }
