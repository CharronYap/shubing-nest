/* ================= 出門地圖（1203-72，2026-12-10 使用者：「可以做一個地圖嗎，我目前很難移動過去這個介面」） =================
   企劃：~/Desktop/GitHub收藏/薯餅小窩/出門地圖和家裡聖誕_1210.md 第一節。
   - 一張紙雕的小鎮地圖：左下是小窩，一條路往右上走，沿路是咖啡店、麵包店、火腿的小店、車站；車站後面是聖誕市集（只在市集期間）；
     小窩後面往上是冒險的小路。店和市集的樣子直接用街上的畫法（js/street.js、js/xmas.js）縮小，所以天色、晚上的燈、下雨都跟街上一樣（ydC）。
   - 點哪裡就到哪裡：店 → 街滑到那間門口；市集 → 大聖誕樹前面；小路 → 出門冒險（js/advdoor.js 的 advGo，第一次才載）；小窩 → 回家。
   - 地方旁邊的小圓圈是現在在那裡的娃娃：自己出門去的、在那裡顧店的（晚上下班就不算）、火腿在小店。
   - 從哪裡打開：小屋地圖的「出門逛街」卡（js/street.js）、街上上面那一排的「地圖」。客廳左邊的大門照舊直接出門，停在上次離開的地方。
   - 不加存檔。 */
const OM_W = 320, OM_H = 240;
const OM_K = .55;   // 店縮成幾成
// 每個地方站在路邊的哪一點（建築物的地面中間）
const OM_AT = {home: [40, 214], cafe: [98, 194], bakery: [150, 168], ham: [202, 142], station: [254, 112], xtree: [280, 72], lnrack: [276, 72], adv: [58, 118]};
// 點的範圍：[左右半寬, 往上多高]（地圖座標）
const OM_HIT = {home: [16, 30], cafe: [20, 38], bakery: [20, 38], ham: [20, 38], station: [30, 36], xtree: [30, 50], lnrack: [32, 34], adv: [36, 40]};
const OM_NM = {home: '小窩', cafe: '咖啡店', bakery: '麵包店', ham: '火腿的小店', station: '車站', xtree: '聖誕市集', lnrack: '年貨大街', adv: '冒險小路'};
const OM_ROAD = [[22, 230], [40, 222], [98, 200], [150, 174], [202, 148], [254, 118], [292, 80], [312, 64]];

// 一條平滑的路（Catmull-Rom 換成三次貝茲）
function omCurve(P){
  let d = `M${P[0][0]} ${P[0][1]}`;
  for (let i = 0; i < P.length - 1; i++){
    const p0 = P[i - 1] || P[i], p1 = P[i], p2 = P[i + 1], p3 = P[i + 2] || p2;
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6], c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += `C${c1.map(v => v.toFixed(1)).join(' ')} ${c2.map(v => v.toFixed(1)).join(' ')} ${p2[0]} ${p2[1]}`;
  }
  return d;
}
// 街上的畫（地面在 y=82、x 照街上的位置）縮小搬到地圖上的 (px, py)
const omPut = (inner, cx, px, py, k = OM_K) => `<g transform="translate(${(px - cx * k).toFixed(2)} ${(py - 82 * k).toFixed(2)}) scale(${k})">${inner}</g>`;

// 現在誰在哪裡
function omWho(){
  const w = {cafe: [], bakery: [], ham: [], station: [], xtree: [], lnrack: []};
  const put = (s, d) => { const k = typeof xmIs === 'function' && xmIs(s) ? 'xtree' : typeof lnIs === 'function' && lnIs(s) ? 'lnrack' : s; if (w[k] && !w[k].includes(d)) w[k].push(d); };
  if (typeof stwOut === 'function') Object.keys(stwOut()).forEach(d => { const o = stwOut()[d]; if (o && !o.w && DOLL_NAME[d] && STW_SHOPS[o.s]) put(o.s, d); });
  const shut = typeof stwShut === 'function' && stwShut();
  if (!shut && typeof stwJobs === 'function') try { const J = stwJobs(); Object.keys(J).forEach(d => { if (J[d] !== 'claw' && STW_SHOPS[J[d]] && DOLL_NAME[d]) put(J[d], d); }); } catch (e) {}
  if (!shut && typeof stwPigAt === 'function' && stwPigAt() === 'ham') put('ham', 'piggy');
  return w;
}

function omArt(c){
  const on = typeof xmOn === 'function' && xmOn() && STW_SHOPS.xtree;
  const lit = on && typeof xmLit === 'function' && xmLit(c);
  // 天、遠山、草地
  let s = `<rect width="${OM_W}" height="${OM_H}" fill="${c.sky}"/>`;
  if (c.dark && !c.wet) s += Array.from({length: 26}, (_, i) => `<circle cx="${(i * 47 + 11) % OM_W}" cy="${(i * 29 + 4) % 44}" r="${i % 3 ? .5 : .8}" fill="${c.sun}"/>`).join('');
  if (!c.wet) s += c.dark ? `<circle cx="34" cy="20" r="7" fill="${c.sun}"/><circle cx="31" cy="18" r="6" fill="${c.sky}"/>` : `<circle cx="34" cy="22" r="8" fill="${c.sun}"/>`;
  s += ydCloud(120, 18, 1, c.cl) + ydCloud(206, 10, .8, c.cl) + (c.wet ? ydCloud(60, 26, 1.2, c.cl) + ydCloud(262, 22, 1.1, c.cl) : '');
  s += ydSh(`<path d="M0 64c40-18 80-20 120-8 40-16 84-18 124-6 30-10 56-10 76-6V${OM_H}H0z"/>`, ydMix(c.hill2, c.sky, .45), 1, .12)
    + ydSh(`<path d="M0 78c50-12 96-12 140-2 44-12 100-12 180 0V${OM_H}H0z"/>`, ydMix(c.hill, c.sky, .4), 1, .12)
    + ydSh(`<path d="M0 94c60-10 120-10 170-2 50-8 100-10 150-4V${OM_H}H0z"/>`, c.grass, 1.4, .16);
  // 冒險的小路：小窩後面往左上，草叢、掉在路邊的捕夢球、紙飛機
  s += `<path d="M44 200C30 178 70 160 58 140S40 112 58 98" fill="none" stroke="${c.path}" stroke-width="7" stroke-linecap="round"/>`
    + `<path d="M44 200C30 178 70 160 58 140S40 112 58 98" fill="none" stroke="${ydMix(c.path, c.ink, .18)}" stroke-width="1" stroke-dasharray="3 4" stroke-linecap="round"/>`
    + [[18, 112, 13], [34, 100, 9], [92, 108, 11], [106, 122, 7], [16, 150, 8], [86, 150, 9]].map(([x, y, r]) => ydSh(`<circle cx="${x}" cy="${y}" r="${r}"/>`, c.grassd, 1, .2)).join('')
    + [[26, 132], [74, 128], [80, 170], [20, 176]].map(([x, y]) => `<path d="M${x} ${y}l2-7 2 7 2-9 2 9 2-6 2 6z" fill="${ydMix(c.grassd, c.paper, .1)}"/>`).join('')
    + `<g stroke="${c.dk('#6b4a5a')}" stroke-width="1.1" transform="rotate(-14 70 105)"><circle cx="70" cy="105" r="7.4" fill="${c.dk('#ff9cc2')}"/><path d="M62.600 105a7.400 7.400 0 0 0 14.800 0q-7.400 2.400-14.800 0z" fill="${c.dk('#fffaf2')}"/><circle cx="70" cy="106" r="2" fill="${c.dk('#fffaf2')}"/></g><circle cx="67" cy="101" r="1.300" fill="${c.dk('#fffaf2')}"/>`
    + `<path d="M84 78l20-7-9 11z" fill="${c.dk('#fffdf8')}" stroke="${c.dk('#6b4a5a')}" stroke-width=".9" stroke-linejoin="round"/>`;
  // 大路
  const road = omCurve(OM_ROAD);
  s += `<path d="${road}" fill="none" stroke="#12152a" stroke-opacity=".16" stroke-width="13" stroke-linecap="round" transform="translate(0 1.4)"/>`
    + `<path d="${road}" fill="none" stroke="${c.walk}" stroke-width="13" stroke-linecap="round"/>`
    + `<path d="${road}" fill="none" stroke="${c.road}" stroke-width="8" stroke-linecap="round"/>`
    + `<path d="${road}" fill="none" stroke="${c.paper}" stroke-opacity="${c.dark ? .3 : .6}" stroke-width="1" stroke-dasharray="5 5"/>`;
  // 路邊的小樹
  s += [[70, 214], [124, 190], [176, 162], [230, 136], [128, 222], [236, 176], [290, 140], [300, 108]].map(([x, y]) => omPut(stwTree(0, c), 0, x, y, .5)).join('');
  // 市集（只在市集期間）：兩個小木屋夾著大聖誕樹，冬衣攤在左後方
  if (on){
    const [tx, ty] = OM_AT.xtree;
    s += (typeof XW_ROOF !== 'undefined' ? omPut(xmHut(0, XW_ROOF, 'xwear', c, lit), 0, tx - 42, ty - 9, .36) : '')   // 冬衣攤（1203-77），在後面小一點
      + omPut(xmHut(0, '#3f8f3c', 'xgin', c, lit), 0, tx - 24, ty, .42) + omPut(xmHut(0, '#e8564a', 'xorn', c, lit), 0, tx + 22, ty, .42);
    const x = typeof xmData === 'function' ? xmData() : null;
    s += xmTree(c, tx, ty - 44, ty, 14, x, {lit, r: 1.2}).svg;
  }
  // 年貨大街（js/lnmkt.js，只在大街期間）：燈籠架兩邊各一個攤位，後面再一個。跟聖誕市集不會同時開
  const ln = !on && typeof lnState !== 'undefined' && lnState, lc = ln ? lnC(c) : null;
  if (ln){
    const [tx, ty] = OM_AT.lnrack, put = (k, x, y, z) => omPut(lnHut(k, lc), STW_SHOPS[k].cx, x, y, z);
    s += put('lncard', tx - 40, ty - 9, .36) + omPut(lnRack(LN_RACK_ST, lc, lnData()), STW_SHOPS.lnrack.cx, tx, ty - 1, .46) + put('lnsnack', tx - 23, ty + 4, .42) + put('lnlamp', tx + 25, ty + 3, .42);
  }
  // 店（從右上往左下畫，近的蓋在遠的上面）
  const deco = (k, inner) => (on ? inner : ln ? lnDecoOf(k, lc) : '');
  const G = (x0, x1, y, sag, n) => xmGarland(x0, y, x1, y, sag, n, c, lit);
  s += omPut(stwStation(STW_SHOPS.station.cx, c) + deco('station', G(STW_SHOPS.station.cx - 50, STW_SHOPS.station.cx + 18, 42.6, 1.8, 13)), STW_SHOPS.station.cx, ...OM_AT.station);
  s += omPut(stwHam(STW_SHOPS.ham.cx, c) + deco('ham', G(STW_SHOPS.ham.cx - 30, STW_SHOPS.ham.cx + 30, 37.6, 1.6, 12)), STW_SHOPS.ham.cx, ...OM_AT.ham);
  s += omPut(stwBakery(STW_SHOPS.bakery.cx, c) + deco('bakery', G(STW_SHOPS.bakery.cx - 31, STW_SHOPS.bakery.cx + 31, 38.6, 1.4, 12)), STW_SHOPS.bakery.cx, ...OM_AT.bakery);
  s += omPut(stwCafe(STW_SHOPS.cafe.cx, c) + deco('cafe', G(STW_SHOPS.cafe.cx - 30, STW_SHOPS.cafe.cx + 30, 36.6, 1.6, 12)), STW_SHOPS.cafe.cx, ...OM_AT.cafe);
  // 小窩
  s += omPut(stwHouse(0, c) + (on ? xmWreath(0, 76.5, 1.7, c) : ln ? lnCouplet(-4.6, 70, lc, .8) + lnCouplet(3, 70, lc, .8) : ''), 0, ...OM_AT.home, 1.25);
  // 下雨
  if (c.wet) s += `<g stroke="${c.paper}" stroke-width=".7" stroke-linecap="round" opacity=".55">${Array.from({length: 46}, (_, i) => { const x = (i * 53 + 7) % OM_W, y = (i * 37 + 13) % OM_H; return `<path d="M${x} ${y}l-2 5"/>`; }).join('')}</g>`;
  return `<svg class="om-art" viewBox="0 0 ${OM_W} ${OM_H}" aria-hidden="true">${s}</svg>`;
}

function omOpen(){
  if (typeof VISIT !== 'undefined' && VISIT) return;
  if (typeof xmSync === 'function') try { xmSync(); } catch (e) {}
  if (typeof lnSync === 'function') try { lnSync(); } catch (e) {}
  const c = stwC(), who = omWho(), on = typeof xmOn === 'function' && xmOn() && STW_SHOPS.xtree, ln = !on && typeof lnState !== 'undefined' && lnState;
  const here = typeof stwOpenNow === 'function' && stwOpenNow() ? (() => { const n = stwIn || stwNear(); return STW_SHOPS[n] && STW_SHOPS[n].xm ? 'xtree' : STW_SHOPS[n] && STW_SHOPS[n].ln ? 'lnrack' : n; })() : 'home';
  const places = ['home', 'adv', 'cafe', 'bakery', 'ham', 'station', ...(on ? ['xtree'] : ln ? ['lnrack'] : [])];
  const pct = (v, m) => (v / m * 100).toFixed(2) + '%';
  const btn = k => {
    const [x, y] = OM_AT[k], [hw, h] = OM_HIT[k], ds = (who[k] || []).filter(d => SPR[d]);
    const lab = OM_NM[k] + (k === here ? '，你在這裡' : '') + (ds.length ? '，' + andJoin(ds.map(d => DOLL_NAME[d])) + '在這裡' : '');
    return `<button type="button" class="om-p om-${k}${k === here ? ' here' : ''}" data-om="${k}" aria-label="${lab}"
      style="left:${pct(x - hw, OM_W)};top:${pct(y - h, OM_H)};width:${pct(hw * 2, OM_W)};height:${pct(h + 6, OM_H)}">
      ${ds.length ? `<span class="om-ds">${ds.slice(0, 3).map(d => `<img src="${SPR[d]}" alt="">`).join('')}${ds.length > 3 ? `<i>+${ds.length - 3}</i>` : ''}</span>` : ''}
      ${k === here ? '<i class="om-you">你在這裡</i>' : ''}<span class="om-nm">${OM_NM[k]}</span></button>`;
  };
  openSheet(`<div class="hd">${STW_MAP_IC}<span>出門地圖</span></div>
    <div class="om${c.dark ? ' dk' : ''}">${omArt(c)}${places.map(btn).join('')}</div>
    <p class="bk-note om-note">點一個地方就直接走過去。小圓圈是現在在那裡的娃娃。${on ? '車站後面是聖誕市集（有冬衣攤），開到 1 月 1 日。' : ln ? LN_TMP.mapNote(lnMD(lnLastDay(lnYear()))) : ''}</p>`);
  evOpen = false; alOpen = false;
}
$('#sheet').addEventListener('click', e => {
  const b = e.target.closest('[data-om]'); if (!b || !$('#sheet .om')) return;
  const k = b.dataset.om;
  $('#sheet').hidden = true;
  if (k === 'home'){ if (stwOpenNow()) stwClose(); return; }
  if (k === 'adv'){ if (stwOpenNow()) stwClose(true); if (typeof advGo === 'function') advGo(); return; }
  if (!STW_SHOPS[k]) return;
  if (stwOpenNow() && stwIn) stwLeave();
  streetOpen(k);   // 從上次停的地方（或現在的位置）滑過去
});

/* ---------- 左邊的「地圖」按鈕（1203-73 放進相簿、本子那一組；1203-75 使用者 12/10：「地圖的標誌放在左邊第三排」）----------
   自己一排、自己一個底（.hud-o），在娃娃機、小店那排和相簿、本子那排的下面；橫的畫面排在左邊那一欄最下面。
   娃娃機那一頁、去朋友家時藏起來，跟相簿、本子一樣（css 的 .pg-claw .hud-o、.visiting .hud-o） */
(function(){
  const hud = document.getElementById('hud'); if (!hud || document.getElementById('omBtn')) return;
  const row = document.createElement('div'); row.className = 'hud-row';
  const box = document.createElement('div'); box.className = 'hud-g hud-o';
  const b = document.createElement('button');
  b.type = 'button'; b.id = 'omBtn'; b.className = 'ib w sm'; b.setAttribute('aria-label', '出門地圖');
  b.innerHTML = STW_MAP_IC.replace(/stroke-width="2"/g, 'stroke-width="2.4"').replace('stroke-linejoin="round"/>', 'stroke-linejoin="round" stroke-linecap="round"/>');
  b.addEventListener('click', () => omOpen());
  box.appendChild(b); row.appendChild(box); hud.appendChild(row);
})();
