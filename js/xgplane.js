/* 聖誕小遊戲：史努比送禮物（1203-85，12/15 解鎖；關卡、蓋章、給幣、集滿禮物的規矩在 js/xgame.js）
   史努比坐在紅色小飛機上（王牌飛行員，圍巾在後面飄）從左往右飛，飛出右邊再從左邊飛進來。下面一排屋頂有煙囪，
   點畫面（或按空白鍵）丟一個禮物：禮物會跟著飛機往前飄一點再掉下去，掉進還沒送過的煙囪算送到（冒一朵煙、煙囪亮起來）。
   丟歪只會掉在屋頂或雪地上，再丟一個就好。不扣東西、不計時、不倒數。每一根煙囪都送到就過關。給幣（3～5）看丟了幾個。
   - 第一關：3 根煙囪，飛得慢
   - 第二關：5 根煙囪
   - 第三關：煙囪高低不一樣，有雲飄過去擋住（禮物和煙囪會被雲遮住一下，不影響有沒有送到）
   - 第四關：晚上，房子看不到，只看得到煙囪上的燈
   史努比用遊戲裡的圖（img/snoopy.png），家裡沒有史努比也一樣是牠在飛。牠說的話在 XGP_LINE（使用者還沒看過）。
   背景是傍晚的聖誕市集（跟前三個遊戲同一套顏色），第四關是晚上。樣式在 css/style.css 的 xgp- 開頭。 */
const XGP_LV = [
  {n: 3, v: 13},
  {n: 5, v: 16},
  {n: 5, v: 16, vary: 1, cloud: 1},
  {n: 5, v: 15, vary: 1, night: 1},
];
const XGP_LINE = {
  go: '王牌飛行員，準備起飛。', night: '夜航。跟著煙囪的燈飛。', cloud: '雲有點厚，憑感覺丟。',
  hit: ['送到了。這家今晚會很開心。', '正中煙囪，記下來。', '漂亮的投遞。'],
  miss: ['風有點大，再來一次。', '掉在雪上了，明天會有人撿到。'],
  last: '最後一家。', win: '任務完成。這一段可以寫進我的小說。',
};
const XGP_Y = 30, XGP_G = 90, XGP_LEAD = .5, XGP_GND = 124, XGP_HW = 3.4, XGP_GB = 2;   // …、禮物下緣離中心多少   // 飛機那一排、禮物掉多快、禮物跟著飛機往前飄幾成、雪地、煙囪口半寬
const xgpF = v => +v.toFixed(2);
// 紅色小飛機（往右飛），史努比坐在駕駛座，圍巾往後飄
function xgpPlane(){
  const sc = REDUCE ? '' : '<animate attributeName="d" dur=".7s" repeatCount="indefinite" values="M-7 -6.5q-5 1-9 -.5t-7 1.5;M-7 -6.5q-5 -1.6-9 .6t-7 -.8;M-7 -6.5q-5 1-9 -.5t-7 1.5"/>';
  return `<g class="xgp-plane">`
    + `<path d="M-7 -6.5q-5 1-9 -.5t-7 1.5" fill="none" stroke="#fff4e6" stroke-width="2.4" stroke-linecap="round">${sc}</path>`
    + `<image href="${SPR.snoopy}" x="-11" y="-16" width="11" height="11"/>`
    + `<path d="M-13 -1.5L-16 -8.5L-12.4 -8L-9.5 -2.5z" fill="#b8333d"/>`
    + `<path d="M-14 0Q-12 -3.6 -2 -3.6L8 -3.2Q11.5 -2.4 11.5 .4Q11.5 3.2 8 3.8L-2 4.2Q-12 4.2 -14 0z" fill="#d9454f" stroke="#a83842" stroke-width=".7"/>`
    + `<path d="M-9 -3.4q2.5-2.6 6 0" fill="none" stroke="#7a2a32" stroke-width=".9"/>`
    + `<rect x="-2.5" y="-10.5" width="13" height="2.4" rx="1.1" fill="#e85a63" stroke="#a83842" stroke-width=".6"/>`
    + `<path d="M0 -8.1v5M7 -8.1v4.8" stroke="#7a2a32" stroke-width=".8"/>`
    + `<rect x="-3.5" y="1.6" width="13" height="2.2" rx="1" fill="#c23c46" stroke="#a83842" stroke-width=".6"/>`
    + `<path d="M1 4l-1.4 3.6M6 4l1.2 3.6" stroke="#5a3a26" stroke-width=".8"/><circle cx="-.6" cy="8" r="1.5" fill="#3a2a22"/><circle cx="7.4" cy="8" r="1.5" fill="#3a2a22"/>`
    + `<circle cx="11.8" cy=".4" r="1.9" fill="#fff4e6" stroke="#a83842" stroke-width=".5"/>`
    + `<ellipse class="xgp-prop" cx="13.2" cy=".4" rx=".9" ry="6" fill="#c9c9c9" opacity=".8"/></g>`;
}
// 一個禮物（中心 x, y）
const xgpGift = (x, y, c) => `<g transform="translate(${xgpF(x)} ${xgpF(y)})"><rect x="-2.2" y="-2" width="4.4" height="4" rx=".5" fill="${c}"/><path d="M0 -2v4M-2.2 0h4.4" stroke="#fff4e6" stroke-width=".8"/><path d="M0 -2q-2-2-2.2-.4M0 -2q2-2 2.2-.4" fill="none" stroke="#fff4e6" stroke-width=".7"/></g>`;
const XGP_GC = ['#e2483d', '#4a9bd9', '#5bb36a', '#f2b632', '#e86fa0'];
// 一朵雲
const xgpCloud = w => `<path d="M${-w / 2} 4q-2-6 5-6.5q2-6 9-4.5q5-4 10 .5q7-1.5 7 5.5q4 1 2 5h${-(w - 4)}z" fill="#fff" opacity=".93" transform="scale(${xgpF(w / 33)})"/>`;
function xgpPlay(k, done){
  const L = XGP_LV[k], N = L.n, night = !!L.night;
  const R = (a => () => (a = (a * 9301 + 49297) % 233280) / 233280)(17 + k * 31);
  // 房子和煙囪：一排 N 間，每間一根煙囪（第三關以後高低不一樣）
  const sp = 84 / N, houses = Array.from({length: N}, (_, i) => {
    const cx = 8 + sp * (i + .5), w = sp - 2.6, wall = 102 - (L.vary ? Math.round(R() * 9) : 0), apex = wall - Math.min(14, w * .6);
    const chx = cx + (i % 2 ? -1 : 1) * w * .2, roofAt = x => apex + (wall - apex) * Math.abs(x - cx) / (w / 2);
    const top = roofAt(chx) - (L.vary ? 4.5 + Math.round(R() * 4) : 5.5);
    return {cx, w, wall, apex, chx, top, roofAt, done: false};
  });
  const C = night ? {sky0: '#0d1430', sky1: '#1b2850', wall: '#121a34', roof: '#18223f', snow: '#26365f', win: 0} : {sky0: '#3a4f86', sky1: '#9fb2d9', wall: '#7a4a3a', roof: '#a8693f', snow: '#fff', win: 1};
  let bg = `<defs><linearGradient id="xgpSky${k}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.sky0}"/><stop offset="1" stop-color="${C.sky1}"/></linearGradient></defs>`
    + `<rect x="-80" y="-120" width="260" height="280" fill="url(#xgpSky${k})"/>`;
  const B = (a => () => (a = (a * 9301 + 49297) % 233280) / 233280)(5);
  if (night) for (let i = 0; i < 40; i++) bg += `<circle cx="${xgpF(-40 + B() * 180)}" cy="${xgpF(-60 + B() * 150)}" r="${xgpF(.25 + B() * .45)}" fill="#fff" opacity="${xgpF(.4 + B() * .5)}"/>`;
  else {
    for (let i = 0; i < 16; i++) bg += `<circle cx="${xgpF(-40 + B() * 180)}" cy="${xgpF(86 + B() * 20)}" r="${xgpF(1.4 + B() * 2.4)}" fill="${['#ffd36b', '#ff8a7a', '#ffb3d1'][i % 3]}" opacity="${xgpF(.3 + B() * .25)}"/>`;
    for (let x = -70, i = 0; x < 170; x += 22 + (i % 3) * 4, i++) bg += `<path d="M${x} ${104 - (i % 3) * 3}l8-6 8 6v14h-16z" fill="#5d6f9e" opacity=".55"/>`;
  }
  for (let i = 0; i < 26; i++) bg += `<circle class="xgp-fl" cx="${xgpF(-30 + B() * 160)}" cy="${xgpF(-30 + B() * 120)}" r="${i % 4 ? .6 : 1}" fill="#fff" opacity="${i % 3 ? .65 : .9}" style="--t:${xgpF(9 + B() * 7)}s;--d:-${xgpF(B() * 14)}s;--x:${xgpF(B() * 14 - 7)}px"/>`;
  // 房子：牆、屋頂（積雪）、窗戶亮燈、門口小花圈；晚上的房子跟天空差不多黑，只留煙囪的燈
  let hs = '';
  houses.forEach((h, i) => {
    const x0 = h.cx - h.w / 2, x1 = h.cx + h.w / 2;
    hs += `<rect x="${xgpF(x0 + .8)}" y="${h.wall}" width="${xgpF(h.w - 1.6)}" height="${XGP_GND - h.wall + 2}" fill="${C.wall}"/>`;
    hs += `<rect class="xgp-ch" x="${xgpF(h.chx - XGP_HW - .6)}" y="${xgpF(h.top)}" width="${xgpF(XGP_HW * 2 + 1.2)}" height="${xgpF(h.roofAt(h.chx) - h.top + 3)}" fill="${night ? '#1a2443' : '#9a4a3a'}"/>`
      + `<rect x="${xgpF(h.chx - XGP_HW - 1.3)}" y="${xgpF(h.top - 1.6)}" width="${xgpF(XGP_HW * 2 + 2.6)}" height="2.2" rx=".6" fill="${night ? '#202b4d' : '#7f3a30'}"/>`
      + (night ? '' : `<path d="M${xgpF(h.chx - XGP_HW - 1.3)} ${xgpF(h.top - 1.4)}q${xgpF(XGP_HW + 1.3)} -1.6 ${xgpF(XGP_HW * 2 + 2.6)} 0" fill="none" stroke="#fff" stroke-width="1.2" stroke-linecap="round"/>`);
    hs += `<path d="M${xgpF(x0 - .6)} ${h.wall + 1}L${xgpF(h.cx)} ${xgpF(h.apex)}L${xgpF(x1 + .6)} ${h.wall + 1}z" fill="${C.roof}"/>`
      + (night ? '' : `<path d="M${xgpF(x0 - .6)} ${h.wall + 1}L${xgpF(h.cx)} ${xgpF(h.apex)}L${xgpF(x1 + .6)} ${h.wall + 1}" fill="none" stroke="#fff" stroke-width="1.8" stroke-linejoin="round"/>`);
    if (C.win) hs += `<rect x="${xgpF(h.cx - 2.4)}" y="${h.wall + 3}" width="4.8" height="4" rx=".6" fill="#ffcf7a"/><circle cx="${xgpF(h.cx)}" cy="${h.wall + 10.5}" r="1.8" fill="none" stroke="#3f7d58" stroke-width="1"/><circle cx="${xgpF(h.cx)}" cy="${h.wall + 12.2}" r=".5" fill="#d43c45"/>`;
    // 煙囪的燈（晚上只看得到這個）
    hs += `<g class="xgp-lamp" data-i="${i}"><circle cx="${xgpF(h.chx)}" cy="${xgpF(h.top - 3.4)}" r="${night ? 3.6 : 2.2}" fill="#ffd36b" opacity="${night ? .28 : .0}"/><circle cx="${xgpF(h.chx)}" cy="${xgpF(h.top - 3.4)}" r="1.1" fill="#ffd36b" opacity="${night ? .95 : 0}"/></g>`;
  });
  const gnd = `<path d="M-80 ${XGP_GND}q40-3 90-1t90 1 80 0v50h-260z" fill="${C.snow}"/>`;
  const o = gameShell(`史努比送禮物・第 ${k + 1} 關`, `<div class="gm-body"><div class="xgp-field${night ? ' night' : ''}" tabindex="0" role="button" aria-label="點一下丟禮物，也可以按空白鍵">
      <svg class="xgp-svg" viewBox="0 0 100 130" preserveAspectRatio="xMidYMax meet" aria-hidden="true">${bg}${gnd}<g class="xgp-hs">${hs}</g>
        <g class="xgp-gifts"></g><g class="xgp-fx"></g><g class="xgp-pl" transform="translate(-15 ${XGP_Y})">${xgpPlane()}</g><g class="xgp-cl"></g></svg>
      <p class="xgp-say" aria-live="polite"><b>史努比</b><span></span></p><p class="xgp-msg"></p>
    </div>
    <p class="gm-tip">點一下丟禮物，禮物會往前飄一點再掉下去，掉進煙囪就送到了。丟歪不扣東西，再丟一個就好。</p></div>`);
  const field = o.querySelector('.xgp-field'), plG = o.querySelector('.xgp-pl'), giftG = o.querySelector('.xgp-gifts'), fxG = o.querySelector('.xgp-fx'), clG = o.querySelector('.xgp-cl');
  const sayEl = o.querySelector('.xgp-say'), sayT = sayEl.querySelector('span'), msgEl = o.querySelector('.xgp-msg'), st = o.querySelector('.gm-st');
  let px = -15, got = 0, drops = 0, over = false, cool = 0, sayTm = 0, msgTm = 0, hitN = 0, missN = 0;
  let gifts = [], puffs = [];
  const clouds = L.cloud ? [{x: 20, y: 62, w: 30, v: 3}, {x: 80, y: 74, w: 26, v: -2.4}, {x: 140, y: 52, w: 22, v: 2}] : [];
  const say = t => { sayT.textContent = t; sayEl.classList.add('on'); clearTimeout(sayTm); sayTm = setTimeout(() => sayEl.classList.remove('on'), 2200); };
  const msg = t => { msgEl.textContent = t; msgEl.classList.remove('on'); void msgEl.offsetWidth; msgEl.classList.add('on'); clearTimeout(msgTm); msgTm = setTimeout(() => msgEl.classList.remove('on'), 1100); };
  const drop = () => {
    if (over || cool > 0 || !o.isConnected) return;
    if (px < 0 || px > 100) return;   // 飛到畫面外面的時候不丟
    drops++; cool = .3;
    gifts.push({x: px, y: XGP_Y + 6, vx: L.v * XGP_LEAD, vy: 0, c: XGP_GC[drops % XGP_GC.length], land: 0});
  };
  const hit = h => {
    h.done = true; got++; hitN++;
    puffs.push({x: h.chx, y: h.top - 2, t: 0});
    const lamp = o.querySelector(`.xgp-lamp[data-i="${houses.indexOf(h)}"]`);
    if (lamp){ lamp.classList.add('on'); lamp.firstElementChild.setAttribute('opacity', night ? '.55' : '.45'); lamp.lastElementChild.setAttribute('opacity', '1'); }
    if (got >= N) return win();
    if (got === N - 1) say(XGP_LINE.last); else if (hitN === 1 || hitN % 2 === 0) say(XGP_LINE.hit[(hitN / 2 | 0) % 3]);
    msg(['送到了！', '剛剛好', '叮咚～'][got % 3]);
  };
  const win = () => {
    over = true; say(XGP_LINE.win); msg('每一家都送到了！'); st.textContent = '';
    setTimeout(() => { if (o.isConnected) done(drops <= N + 1 ? 5 : drops <= Math.ceil(N * 1.6) ? 4 : 3, `${N} 根煙囪都送到了，丟了 ${drops} 個禮物`); }, REDUCE ? 700 : 1700);
  };
  field.addEventListener('pointerdown', e => { e.preventDefault(); drop(); });
  field.addEventListener('keydown', e => { if (e.key === ' ' || e.key === 'Enter'){ e.preventDefault(); drop(); } });
  field.focus({preventScroll: true});
  say(night ? XGP_LINE.night : L.cloud ? XGP_LINE.cloud : XGP_LINE.go);
  // 測試用：煙囪的位置（x:口的高度:送過了沒）
  const chData = () => houses.map(h => `${xgpF(h.chx)}:${xgpF(h.top)}:${h.done ? 1 : 0}`).join(';');
  field.dataset.ch = chData(); field.dataset.g = XGP_G; field.dataset.y0 = XGP_Y + 6 + XGP_GB; field.dataset.lead = XGP_LEAD; field.dataset.v = L.v;
  let prev = performance.now();
  const tick = now => {
    if (!o.isConnected) return;
    const dt = Math.min(50, now - prev) / 1000; prev = now;
    if (cool > 0) cool -= dt;
    { px += L.v * dt; if (px > 115) px = -15; plG.setAttribute('transform', `translate(${xgpF(px)} ${XGP_Y + (REDUCE ? 0 : Math.sin(now / 420) * .8)})`); }
    field.dataset.px = xgpF(px);
    gifts.forEach(g => {
      if (g.land){ g.land += dt; return; }
      const y0 = g.y; g.vy += XGP_G * dt; g.y += g.vy * dt; g.x += g.vx * dt;
      for (const h of houses){   // 禮物下緣經過煙囪口
        if (!h.done && y0 + XGP_GB < h.top && g.y + XGP_GB >= h.top && Math.abs(g.x - h.chx) <= XGP_HW){ g.in = 1; hit(h); break; }
      }
      if (g.in) return;
      const h = houses.find(h => Math.abs(g.x - h.cx) <= h.w / 2 + .6);
      const floor = h ? Math.min(h.roofAt(Math.max(h.cx - h.w / 2, Math.min(h.cx + h.w / 2, g.x))), Math.abs(g.x - h.chx) <= XGP_HW + 1.3 ? h.top : 999) : XGP_GND;
      if (g.y + XGP_GB >= floor){ g.y = floor - XGP_GB; g.land = .001; missN++; say(XGP_LINE.miss[(missN - 1) % 2]); msg(h ? '掉在屋頂上了' : '掉在雪地上了'); }
    });
    gifts = gifts.filter(g => !g.in && (!g.land || g.land < (REDUCE ? .5 : 1.3)) && g.x < 130);
    giftG.innerHTML = gifts.map(g => g.land ? `<g opacity="${xgpF(Math.max(0, 1 - g.land / (REDUCE ? .5 : 1.3)))}">${xgpGift(g.x, g.y, g.c)}</g>` : xgpGift(g.x, g.y, g.c)).join('');
    puffs.forEach(p => p.t += dt); puffs = puffs.filter(p => p.t < (REDUCE ? .6 : 1.4));
    fxG.innerHTML = puffs.map(p => { const a = REDUCE ? 1 : p.t / 1.4, r = 2 + a * 4; return `<g opacity="${xgpF(1 - a)}"><circle cx="${xgpF(p.x - a * 3)}" cy="${xgpF(p.y - a * 10)}" r="${xgpF(r)}" fill="#fff"/><path d="M${xgpF(p.x)} ${xgpF(p.y - 6 - a * 12)}l-1.6-1.6a1 1 0 0 1 1.6-1.2a1 1 0 0 1 1.6 1.2z" fill="#ff7a90"/></g>`; }).join('');
    if (clouds.length){
      clouds.forEach(c => { if (!REDUCE) c.x += c.v * dt; if (c.x > 140) c.x = -40; if (c.x < -40) c.x = 140; });
      clG.innerHTML = clouds.map(c => `<g transform="translate(${xgpF(c.x)} ${c.y})">${xgpCloud(c.w)}</g>`).join('');
    }
    field.dataset.ch = chData();
    if (!over) st.textContent = `送到 ${got}／${N} 家`;
    gmRaf = requestAnimationFrame(tick);
  };
  gmRaf = requestAnimationFrame(tick);
}
XG_PLAY.plane = xgpPlay;
