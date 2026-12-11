/* ================= 家裡的聖誕變化（1203-72，2026-12-10 使用者：「家裡也要有變化」） =================
   企劃：~/Desktop/GitHub收藏/薯餅小窩/出門地圖和家裡聖誕_1210.md 第三節。時間跟聖誕市集一樣（js/xmas.js 的 xmOn：12/12～1/1，1/2 早上一起收）。
   照小窩的規矩：不送新家具、家具不變多，都是房間本身的裝飾，不進收納架。拍照、明信片、去朋友家看到的房間都畫得出來：
   裝飾都畫在房間的 SVG 裡（門口和房間構造的 .fx、窗戶 #win、家具自己的 SVG），js/photo.js 本來就照畫面上的 SVG 畫。
   - 每一間的門口（通往隔壁、客廳通花園的門）門框上綁紅色蝴蝶結；客廳左邊通街上的大門多一個花圈
   - 客廳窗戶掛一串小燈，晚上會亮
   - 小松樹（十二月本來就有的家具）：你自己在市集大樹上掛過的吊飾，一種一顆掛在家裡的小松樹上（最多 6 顆；只看自己家的）
   - 臥室：12/24 晚上起，牆上一排小襪子，家裡每一隻娃娃一隻；12/25 早上襪子裡各有一顆糖（就是原本 js/cal.js 的 calXmasCandy 那顆，不另外給）
   - 冰箱（家具）上貼一張聖誕卡。第二批的卡片攤上線後，朋友寄來的聖誕卡也貼在這裡
   - 娃娃自己去逛市集回家，偶爾在客廳的窗台留一個薑餅人或一杯熱可可，當天收掉（記在 S.album.street.xs = {d: 日期, k: 'gin' | 'cocoa', by: 娃娃}）
   - 客廳窗台左邊一個音樂盒（1203-92，2026-12-11 使用者：「出一個音樂盒點了會播這兩首歌」）：點開選〈平安夜〉或〈聖母頌〉，循環放，蓋上蓋子回到市集的音樂（js/music.js）。
     只在自己家；不進收納架、不記存檔，重新打開就是市集的音樂。
   不提醒、不催人，錯過不補。 */
// 看明信片、紀念冊重畫的房間（VISIT.card）照拍的那一刻：快照裡記了當時有沒有裝飾（xm）、小襪子掛到哪一步（xk），舊的快照沒有就不畫
const xhOn = () => (typeof VISIT !== 'undefined' && VISIT && VISIT.card ? !!VISIT.xm : typeof xmOn === 'function' && xmOn());
const xhSnap = () => (xhOn() ? {xm: 1, xk: xhSockState()} : {});
const XH_SILL_P = .35;   // 娃娃從市集回家，在窗台留東西的機率（一天最多一樣）
const XH_SILL_NM = {gin: '薑餅人', cocoa: '熱可可'};
// 新的短句（使用者還沒看過）
const XH_SILL_SAY = {gin: '{d}從市集帶回來一個薑餅人，放在窗台上了', cocoa: '{d}從市集帶回來一杯熱可可，放在窗台上，還溫溫的'};
const XH_CANDY_SAY = '早上起來，床頭的小襪子裡都多了一顆糖';
const XH_COL = ['#e8564a', '#3f8f3c', '#4a8fd0', '#e0a020', '#c95f86', '#8a5ab0', '#2f9a9a', '#d0703a', '#5a7a3a', '#b8455a'];
const xhNow = () => ({t: todayStr(), h: new Date().getHours()});
const xhH = s => s.replace(/(\d+\.\d{3,})/g, v => (+v).toFixed(2));

/* ---------- 畫法 ---------- */
// 紅色蝴蝶結（x, y 是結的中間，k 大小）
const xhBow = (x, y, k = 1) => xhH(`<g class="xh-bow"><path d="M${x} ${y}l${-5 * k} ${-3.4 * k}q${-1.6 * k} ${3.4 * k} 0 ${6.8 * k}zM${x} ${y}l${5 * k} ${-3.4 * k}q${1.6 * k} ${3.4 * k} 0 ${6.8 * k}z" fill="#e8564a" stroke="#b83a33" stroke-width="${.8 * k}" stroke-linejoin="round"/>`
  + `<path d="M${x - .6 * k} ${y + 1 * k}l${-2.4 * k} ${8 * k}M${x + .6 * k} ${y + 1 * k}l${2.4 * k} ${8 * k}" stroke="#e8564a" stroke-width="${1.8 * k}" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r="${1.5 * k}" fill="#b83a33"/></g>`);
// 花圈：一圈綠、幾顆紅果子、下面一個蝴蝶結
const xhWreath = (x, y, r) => xhH(`<g class="xh-wreath"><circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#2f7a3e" stroke-width="${r * .62}"/><circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#4fa35a" stroke-width="${r * .38}" stroke-dasharray="${r * .5} ${r * .3}"/>`
  + [[-.72, -.6], [.78, -.45], [.15, -.98], [-.95, .25], [.92, .4]].map(([a, b]) => `<circle cx="${x + a * r}" cy="${y + b * r}" r="${r * .16}" fill="#e8564a"/>`).join('') + '</g>')
  + xhBow(x, y + r * 1.05, r * .16);
// 一串小燈泡：從 (x0,y0) 垂到 (x1,y1)，晚上亮
function xhLights(x0, y0, x1, y1, sag, n, lit){
  const cols = ['#ff5a5a', '#ffd75e', '#6cc36a', '#8fc6ff', '#ff8fbf'], mx = (x0 + x1) / 2, my = (y0 + y1) / 2 + sag * 2;
  let s = `<path d="M${x0} ${y0}Q${mx} ${my} ${x1} ${y1}" fill="none" stroke="#3f6b45" stroke-width=".8"/>`;
  for (let i = 1; i < n; i++){
    const t = i / n, x = (1 - t) ** 2 * x0 + 2 * (1 - t) * t * mx + t * t * x1, y = (1 - t) ** 2 * y0 + 2 * (1 - t) * t * my + t * t * y1, col = cols[i % cols.length];
    s += (lit ? `<circle cx="${x}" cy="${y + 1.6}" r="3.4" fill="${col}" opacity=".35"/>` : '') + `<ellipse cx="${x}" cy="${y + 1.6}" rx="1.3" ry="1.7" fill="${lit ? col : ydMix(col, '#ffffff', .3)}" stroke="#ffffff" stroke-width=".4"/>`;
  }
  return xhH(`<g class="xh-lights${lit ? ' lit' : ''}">${s}</g>`);
}
// 小襪子：腳尖朝右；candy 襪口多一顆糖
function xhSock(x, y, col, candy){
  return xhH(`<g class="xh-sock">${candy ? `<path d="M${x + 2.5} ${y + 1}v-6.5a2.4 2.4 0 0 1 4.8 0" fill="none" stroke="#fff" stroke-width="1.9" stroke-linecap="round"/><path d="M${x + 2.5} ${y + 1}v-6.5a2.4 2.4 0 0 1 4.8 0" fill="none" stroke="#e8564a" stroke-width="1.9" stroke-linecap="round" stroke-dasharray="1.3 1.3"/>` : ''}`
    + `<path d="M${x} ${y}h8v11q0 1.4 1.4 1.4h2.6q3 0 3 3t-3 3h-8.4q-3.6 0-3.6-3.6z" fill="${col}" stroke="${ydMix(col, '#23264a', .35)}" stroke-width="1" stroke-linejoin="round"/>`
    + `<rect x="${x - 1}" y="${y - 1.6}" width="10" height="4.2" rx="1.6" fill="#fffdf8" stroke="#e9dccb" stroke-width=".8"/></g>`);
}
// 窗台上的小東西（畫在窗戶同一個大小的 SVG 裡，viewBox 跟窗戶一樣 80×62，坐在下面的窗框上）
const XH_SILL_SVG = {
  gin: `<g transform="translate(64 47.4) scale(.95)"><circle cy="-5.6" r="2.6" fill="#c9853f"/><path d="M-1.8-3.4h3.6l3.2 1.1a.9.9 0 0 1-.4 1.8L2-.9v2.3l2 3.4a.9.9 0 0 1-1.5 1L0 2.7l-2.5 4.1a.9.9 0 0 1-1.5-1l2-3.4V-.9l-2.4.4a.9.9 0 0 1-.4-1.8z" fill="#c9853f"/>`
    + `<g fill="#fff"><circle cx="-.9" cy="-6" r=".45"/><circle cx=".9" cy="-6" r=".45"/></g><path d="M-.9-4.7q.9.7 1.8 0" fill="none" stroke="#fff" stroke-width=".4"/><circle cy="-1.6" r=".5" fill="#e8564a"/><circle cy=".4" r=".5" fill="#6cc36a"/></g>`,
  cocoa: `<g><path d="M60 44.6h9v6.4a3.4 3.4 0 0 1-3.4 3.4h-2.2A3.4 3.4 0 0 1 60 51z" fill="#e8564a" stroke="#b83a33" stroke-width=".8"/><path d="M69 46.4a2.2 2.2 0 0 1 0 4.4" fill="none" stroke="#b83a33" stroke-width="1"/>`
    + `<ellipse cx="64.5" cy="44.8" rx="4.3" ry="1.1" fill="#8a5a45"/><circle cx="63.4" cy="44.4" r="1" fill="#fff"/><circle cx="65.6" cy="44.5" r=".9" fill="#fff"/>`
    + `<path d="M63 42.6c-.6-1.2.6-1.8 0-3M66 42.6c-.6-1.2.6-1.8 0-3" stroke="#fff" stroke-width=".6" fill="none" opacity=".85"/></g>`,
};
// 冰箱上的聖誕卡（冰箱家具 viewBox 62×104，貼在下面那一扇門上）
const XH_CARD = `<g class="xh-card" transform="rotate(5 37 52)"><rect x="30" y="44" width="15" height="19" rx="1.6" fill="#fffdf8" stroke="#e8564a" stroke-width="1.3"/>`
  + `<path d="M37.5 47.4l4.2 7.4h-2.4l2.8 4.6h-9.2l2.8-4.6h-2.4z" fill="#4fa35a"/><rect x="36.8" y="59.4" width="1.4" height="1.6" fill="#8a5a3c"/><path d="M37.5 45.6l.5 1 1.1.1-.8.8.2 1.1-1-.5-1 .5.2-1.1-.8-.8 1.1-.1z" fill="#ffd75e"/>`
  + `<circle cx="36" cy="54" r=".6" fill="#e8564a"/><circle cx="39" cy="56.6" r=".6" fill="#ffd75e"/><rect x="34" y="42.2" width="7" height="3" rx=".8" fill="#ffe27a" opacity=".85"/></g>`;
// 小松樹（家具 viewBox 50×82）上給自己掛過的吊飾的位置
// 1203-73 小松樹重畫：避開新圖本來的紅球、小白點、小白星
const XH_PINE_AT = [[9, 57.5], [40.5, 58.5], [22, 57], [38, 41.5], [12, 41.5], [24.5, 31]];

/* ---------- 誰、什麼 ---------- */
// 自己在市集大樹上掛過的吊飾種類（娃娃幫忙掛的不算），一種一顆，最多 6 種
function xhMine(){
  if (VISIT || !xhOn() || typeof xmData !== 'function') return [];
  const x = xmData(), ks = [];
  Object.keys(x.o).sort((a, b) => a - b).forEach(i => { const k = x.o[i]; if (!x.b[i] && !ks.includes(k)) ks.push(k); });
  return ks.slice(0, XH_PINE_AT.length);
}
// 小襪子什麼時候掛：12/24 晚上（19 點起）到 12/25 一整天；12/25 早上 5 點以後襪子裡有糖（跟 calXmasCandy 同一個時間）
function xhSockState(){
  if (!xhOn()) return 0;
  if (VISIT && VISIT.card) return VISIT.xk | 0;
  const {t, h} = xhNow(), md = t.slice(5);
  if (md === '12-24' && h >= 19) return 1;
  if (md === '12-25') return h >= 5 ? 2 : 1;
  return 0;
}
// 住在家裡的娃娃（去朋友家時看他家的）
function xhDolls(){
  if (VISIT){
    const H = VISIT.home || {}, ds = [];
    Object.values(H).forEach(r => (r && Array.isArray(r.items) ? r.items : []).forEach(i => { if (i.kind === 'doll' && SPR[i.id] && !ds.includes(i.id)) ds.push(i.id); }));
    return DOLLS.filter(d => ds.includes(d));
  }
  return DOLLS.filter(d => (DOLL_N[d] || 0) > 0 && SPR[d]);
}
function xhSill(){
  if (VISIT || !xhOn()) return null;
  const st = typeof stwData === 'function' ? stwData() : null, x = st && st.xs;
  if (!x || typeof x !== 'object' || x.d !== todayStr() || !XH_SILL_SVG[x.k]) return null;
  return x;
}

/* ---------- 窗台的音樂盒 ---------- */
const XH_MB = [
  {k: 'night', src: 'audio/mbox_silent_night.m4a', nm: '平安夜', how: '木頭音樂盒'},
  {k: 'ave', src: 'audio/mbox_ave_maria.m4a', nm: '聖母頌', how: '音樂盒和鋼片琴'}];
const XH_MB_CR = [
  ['〈平安夜〉木頭音樂盒錄音', 'Mark Robotham', 'CC BY 3.0', 'https://creativecommons.org/licenses/by/3.0/'],
  ['〈聖母頌〉音樂盒版', 'Gregor Quendel', 'CC BY 4.0', 'https://creativecommons.org/licenses/by/4.0/'],
  ['市集的音樂〈Frost Waltz〉', 'Kevin MacLeod（incompetech.com）', 'CC BY 4.0', 'https://creativecommons.org/licenses/by/4.0/']];
// 跟窗台的小東西同一個 80×62 的框，畫在左邊（窗台面在 y≈54.4），從底下中間放大 1.8 倍才看得清楚、點得到；打開的蓋子裡是紅絨布，右邊一個發條
const XH_MB_SVG = '<g transform="translate(18 54.4) scale(1.8) translate(-18 -54.4)"><g class="xh-mbx">'
  + '<path d="M10.6 47.6L12 40.4h12.4l1.4 7.2z" fill="#a8693a" stroke="#6e4126" stroke-width=".7" stroke-linejoin="round"/><path d="M12.2 46.6l.9-4.9h10.2l.9 4.9z" fill="#c94a4a"/>'
  + '<path d="M17.2 42.6l.5 1.1 1.2.1-.9.8.3 1.2-1.1-.6-1.1.6.3-1.2-.9-.8 1.2-.1z" fill="#ffd75e"/>'
  + '<rect x="9.6" y="47.4" width="17.2" height="7" rx="1" fill="#c98f56" stroke="#6e4126" stroke-width=".7"/><rect x="9.6" y="49.6" width="17.2" height="1.3" fill="#e0b25a"/>'
  + '<circle cx="18.2" cy="52.4" r=".7" fill="#6e4126"/><path d="M26.8 50.6h1.6m0-1.6v3.2" stroke="#6e4126" stroke-width=".8" stroke-linecap="round" class="xh-key"/></g>'
  + '<g class="xh-nt" fill="#8a5ab0"><path d="M14 36.6v-4.6l3-.8v4.4" fill="none" stroke="#8a5ab0" stroke-width=".7"/><ellipse cx="13.3" cy="36.7" rx="1" ry=".75"/><ellipse cx="16.3" cy="35.7" rx="1" ry=".75"/></g>'
  + '<g class="xh-nt n2" fill="#e8564a"><path d="M22.4 35.4v-4" fill="none" stroke="#e8564a" stroke-width=".7"/><ellipse cx="21.7" cy="35.5" rx="1" ry=".75"/></g></g>';
const xhMbNow = () => (typeof music !== 'undefined' && music.boxNow ? music.boxNow() : null);
function xhMbOpen(){
  if (typeof music === 'undefined' || !music.boxPlay) return;
  const now = xhMbNow(), m0 = XH_MB.find(m => m.src === now);
  openSheet(`<div class="hd"><span>音樂盒</span></div><div class="xh-mb">
    <p class="xh-mbhi">${m0 ? `正在放〈${m0.nm}〉，會一直重複。蓋上蓋子就換回市集的音樂。` : '轉一轉發條，選一首。會一直重複放，蓋上蓋子就換回市集的音樂。'}</p>
    <div class="xh-mbs">${XH_MB.map(m => `<button type="button" class="btn${now === m.src ? ' y' : ''}" data-xhmb="${m.k}" aria-pressed="${now === m.src}">${m.nm}<small>${m.how}</small></button>`).join('')}</div>
    ${m0 ? '<div class="ml-ft"><button type="button" class="btn" data-xhmb="stop">蓋上蓋子</button></div>' : ''}
    <p class="xh-cr">${XH_MB_CR.map(([w, by, lc, u]) => `${w}：${by}，<a href="${u}" target="_blank" rel="noopener">${lc}</a>`).join('<br>')}</p></div>`);
}
const xhMbPaint = () => { const el = room.querySelector('.xh-mbox'); if (el) el.classList.toggle('on', !!xhMbNow()); };
$('#sheet').addEventListener('click', e => {
  const b = e.target.closest('[data-xhmb]'); if (!b || typeof music === 'undefined') return;
  const k = b.dataset.xhmb, m = XH_MB.find(x => x.k === k);
  if (k === 'stop') music.boxStop(); else if (m) music.boxPlay(m.src); else return;
  xhMbPaint(); xhMbOpen();
});

/* ---------- 房間的構造：門口、窗台、小襪子 ---------- */
function xhFix(){
  room.querySelectorAll('.xh-fx').forEach(e => e.remove());
  if (!xhOn()) return;
  // 門框的蝴蝶結：通往隔壁的門口（左右各一種）、客廳通花園的門
  room.querySelectorAll('.fx-pass svg, .fx-door svg').forEach(svg => {
    if (svg.querySelector('.xh-bow')) return;
    const fx = svg.closest('.fx'), door = fx.classList.contains('fx-door'), l = fx.classList.contains('l');
    svg.insertAdjacentHTML('beforeend', door ? xhBow(30, 6.4, 1.1) : xhBow(l ? 14 : 20, 9.4, .82));
  });
  // 客廳通街上的大門（js/street.js 的 .stw-gate）：花圈圍著門框上的圖示
  const gate = room.querySelector('.stw-gate svg');
  if (gate && !gate.querySelector('.xh-wreath')){ const g0 = gate.firstElementChild; if (g0) g0.insertAdjacentHTML('afterend', xhWreath(14, 30, 10.6)); else gate.insertAdjacentHTML('afterbegin', xhWreath(14, 30, 10.6)); }   // 畫在門上、圖示下面
  const add = (cls, html, style, label) => {
    const el = document.createElement('div');
    el.className = 'fx xh-fx ' + cls; el.innerHTML = html; el.setAttribute('style', style);
    if (label) el.setAttribute('aria-label', label); else el.setAttribute('aria-hidden', 'true');
    room.appendChild(el); return el;
  };
  // 臥室：12/24 晚上的小襪子
  const ss = roomId === 'bed' ? xhSockState() : 0;
  if (ss){
    const ds = xhDolls(); if (ds.length){
      const step = 22, w = ds.length * step + 10;
      const socks = ds.map((d, i) => xhSock(8 + i * step, 11, XH_COL[i % XH_COL.length], ss === 2)).join('');
      const el = add('xh-socks', `<svg viewBox="0 0 ${w} 32"><path d="M2 6Q${w / 2} 13 ${w - 2} 6" fill="none" stroke="#c98f56" stroke-width="1.4"/>${socks}<circle cx="2" cy="6" r="1.6" fill="#c98f56"/><circle cx="${w - 2}" cy="6" r="1.6" fill="#c98f56"/></svg>`,
        `left:50%;width:${Math.min(70, 8 + ds.length * 6.4).toFixed(1)}%;top:calc(var(--wh,52%)*.6)`, `床頭掛了${ds.length}隻小襪子，${andJoin(ds.map(d => DOLL_NAME[d]))}各一隻${ss === 2 ? '，裡面都有一顆糖' : ''}`);
      el.setAttribute('role', 'img');
    }
  }
  // 客廳的窗台：娃娃從市集帶回來的小東西（當天）
  const x = roomId === 'living' ? xhSill() : null;
  if (x){
    const el = add('xh-sill', `<svg viewBox="0 0 80 62"><g class="xh-it">${XH_SILL_SVG[x.k]}</g></svg>`, 'left:50%;width:30%;top:calc(var(--wh,52%)*.12)');
    const it = el.querySelector('.xh-it');
    it.setAttribute('role', 'button'); it.setAttribute('tabindex', '0');
    it.setAttribute('aria-label', `窗台上的${XH_SILL_NM[x.k]}，${DOLL_NAME[x.by] || '娃娃'}帶回來的`);
    const say = () => toast(XH_SILL_SAY[x.k].replace('{d}', DOLL_NAME[x.by] || '大家'));
    it.addEventListener('click', say); it.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' '){ e.preventDefault(); say(); } });
  }  // 客廳的窗台：音樂盒（只在自己家）
  if (roomId === 'living' && !VISIT){
    const el = add('xh-mbox' + (xhMbNow() ? ' on' : ''), `<svg viewBox="0 0 80 62"><g class="xh-it">${XH_MB_SVG}</g></svg>`, 'left:50%;width:30%;top:calc(var(--wh,52%)*.12)');
    const it = el.querySelector('.xh-it');
    it.setAttribute('role', 'button'); it.setAttribute('tabindex', '0'); it.setAttribute('aria-label', '窗台上的音樂盒，點一下選歌');
    it.addEventListener('click', xhMbOpen); it.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' '){ e.preventDefault(); xhMbOpen(); } });
  }
}
// 客廳窗戶的小燈串：接在窗戶的 SVG 裡（拍照也畫得到）
function xhWin(svg, night){
  if (!xhOn() || roomId !== 'living') return svg;
  return svg.replace(/<\/svg>\s*$/, xhLights(6, 7, 74, 7, 5, 11, night) + '</svg>');
}

/* ---------- 家具上的：小松樹的吊飾、冰箱的聖誕卡 ---------- */
function xhFurn(){
  const on = xhOn(), mine = on ? xhMine() : [];
  (typeof items !== 'undefined' ? items : []).forEach(it => {
    if (it.kind !== 'furn' || (it.id !== 'pine' && it.id !== 'fridge')) return;
    const el = room.querySelector(`.it[data-u="${it.uid}"]`), svg = el && el.querySelector('svg'); if (!svg) return;
    svg.querySelectorAll('.xh-orn, .xh-card').forEach(g => g.remove());
    if (!on) return;
    if (it.id === 'fridge') svg.insertAdjacentHTML('beforeend', XH_CARD);
    else if (mine.length) svg.insertAdjacentHTML('beforeend', `<g class="xh-orn">${mine.map((k, i) => xmOrn(k, XH_PINE_AT[i][0], XH_PINE_AT[i][1], 2.5)).join('')}</g>`);
  });
}

/* ---------- 娃娃從市集回家：偶爾在窗台留東西 ---------- */
{ const prev = stwBack; stwBack = function(d){
    const o = typeof stwOut === 'function' ? stwOut()[d] : null;
    const r = prev.apply(this, arguments);
    try {
      if (o && !o.w && !VISIT && xhOn() && typeof xmIs === 'function' && xmIs(o.s) && Math.random() < XH_SILL_P){
        const st = stwData(), t = todayStr();
        if (!(st.xs && st.xs.d === t)){ st.xs = {d: t, k: Math.random() < .5 ? 'gin' : 'cocoa', by: d}; save(); if (roomId === 'living') xhFix(); }
      }
    } catch (e) { console.info('[xhome] 窗台這次跳過', e); }
    return r;
  }; }

/* ---------- 接上房間的畫法 ---------- */
{ const prev = fixPaint; fixPaint = function(){ const r = prev.apply(this, arguments); try { xhFix(); } catch (e) { console.info('[xhome] 裝飾這次沒畫', e); } return r; }; }
{ const prev = winSVG; winSVG = function(night){ const s = prev.apply(this, arguments); try { return xhWin(s, night); } catch (e) { return s; } }; }
{ const prev = render; render = function(){ const r = prev.apply(this, arguments); try { xhFurn(); } catch (e) { console.info('[xhome] 家具上的裝飾這次沒畫', e); } return r; }; }
// 12/25 早上的糖：原本那句換成小襪子的說法（糖還是同一顆，只說一次）
{ const prev = seasonToast; if (typeof prev === 'function') seasonToast = function(L){
    if (Array.isArray(L) && L[0] === '早上起來，每隻娃娃的床邊都多了一顆小糖' && xhOn()) L = [XH_CANDY_SAY];
    return prev.call(this, L);
  }; }
// 時間到了（開市、天黑、平安夜、聖誕節早上、隔天窗台收掉）就重畫一次
let xhKey = '';
const xhKeyNow = () => [xhOn(), xhSockState(), isNight(), (xhSill() || {}).k || '', todayStr(), xhMine().join()].join('|');
setInterval(() => {
  try {
    const k = xhKeyNow(); if (k === xhKey) return; const first = !xhKey; xhKey = k;
    if (first || VISIT || typeof page !== 'undefined' && page !== 'room') return;
    paintRoom(); render();
  } catch (e) {}
}, 30000);
try { xhKey = xhKeyNow(); if (xhOn() && !VISIT){ paintRoom(); render(); } } catch (e) { console.info('[xhome] 第一次畫跳過', e); }
