/* ================= 出門逛街第二期：第二段街（2026-12-18，企劃 ~/Desktop/GitHub收藏/薯餅小窩/出門逛街企劃_1205.md 第六節） =================
   使用者 12/18：「直接做，細節照企劃」。第二期剩下的：書店、花店、冰淇淋店、常客卡、朋友的娃娃、夜市。這個檔是第二段街和三間新店。
   - 位置：車站後面接著是第二段街。聖誕市集開市時（js/xmas.js 的 xmState），市集那一段在車站和第二段中間；收攤以後第二段直接接在車站後面。
     所以第二段的店 cx 不是固定的：s2Sync() 照「市集開了沒」重算每一間的位置和街的長度（STW_W），市集開收、重畫街的時候都會對一次。
   - 店照第一期的規矩（js/street.js）：店門、店名、站牌、帶娃娃出門、自己出門、多的娃娃去上班、晚上 23～7 點沒人顧店（投幣箱、紙條、一盞燈）。
     店裡平常只看到店和娃娃，點書架（書店）、花桶（花店）、冰櫃（冰淇淋店）才升起品項和價錢的小卡。畫法跟咖啡店、麵包店同一種紙片（stwR、stwP、ydSh）。
   - 書店：每本 3 枚幣，買了放到書房牆上的書架（一本一本變多，不占地板）；還沒有書房就先收著，開了書房就擺上去。12 本，買過的寫「有了」。
     史努比最喜歡書店（第一期程式裡寫的「書店還沒開，先去咖啡店」改成書店）。
   - 存檔：S.album.street.bks = [買過的書]（字串清單）。沒有新的最上層欄位，album 的雲端規則本來就收，不用改規則。
   - 修第一期的兩個小地方（不改原本的樣子）：
     1. 街上櫥窗裡的娃娃（.stw-wd）和火腿（.stw-ham）的寬是用「整條街的百分比」寫的，街變長娃娃會跟著變大。
        改成照「沒有第二段時」的大小算（平常 430 長、市集期間 720 長的那個大小），跟現在看到的一樣。
     2. js/street.js 的 stwFix：重新整理時，出門去「後面才載入的店」（市集、第二段）的娃娃會被當成資料壞掉、從出門名單拿掉，結果娃娃不在房間、跑到收納架。
        改成先留著，所有店都載入完（這個檔最後面）再對一次。 */

// 第二段的店（照順序）。span：佔多寬（街的單位，高 100，人行道上緣 82）
const S2_SHOPS = {
  book: {name: '書店', stop: '書店', span: 94, w: 62, winDx: -15.5, winY: 64},
};
const S2_LIST = ['book'];
const S2_PAD = 6;   // 第二段最後面留一點
const S2_BOOK_P = 3;
const S2_BOOKS = [
  {id: 'moon', name: '月亮的便當', c: '#ffd66b', d: '#d99a1c'},
  {id: 'rain', name: '雨天的郵差', c: '#8fd3ef', d: '#4a9fd0'},
  {id: 'sea', name: '海邊的小屋', c: '#7fb7c9', d: '#4f8799'},
  {id: 'cake', name: '做蛋糕的熊', c: '#f6a6c1', d: '#d9709a'},
  {id: 'star', name: '星星數不完', c: '#8f9fe0', d: '#5a6ab8'},
  {id: 'forest', name: '森林的早餐', c: '#a8e0a0', d: '#5ea33c'},
  {id: 'train', name: '慢慢的火車', c: '#ff9e7a', d: '#d9673f'},
  {id: 'snow', name: '雪地的腳印', c: '#e6ebf5', d: '#9aa6c4'},
  {id: 'garden', name: '花園的祕密', c: '#c9b5e6', d: '#8f74c0'},
  {id: 'map', name: '寶藏地圖', c: '#e9c28a', d: '#a8714a'},
  {id: 'nap', name: '貓咪的午覺', c: '#ffcf7a', d: '#c98f56'},
  {id: 'pie', name: '蘋果派食譜', c: '#f0707a', d: '#b84a52'},
];
const S2_BOOK_N = Object.fromEntries(S2_BOOKS.map(b => [b.id, b]));
const S2_HI = {book: ['歡迎光臨，新書在架子上', '慢慢看，看完再決定']};
const S2_READ = ['翻開一本，看得好認真', '找到一本有圖的，一直翻', '把書抱在懷裡不放', '小聲念出第一行'];
const S2_READ_D = {snoopy: '說這本可以當下一章的參考資料', egg: '看了兩頁就靠著書架睡著了', nyanko: '說封面畫得還可以', piggy: '先看書的價錢'};
const s2Is = s => !!S2_SHOPS[s];

/* ---------- 存檔 ---------- */
function s2Books(){
  const st = stwData();
  if (!Array.isArray(st.bks)) st.bks = [];
  st.bks = st.bks.filter((id, i, a) => typeof id === 'string' && S2_BOOK_N[id] && a.indexOf(id) === i);
  return st.bks;
}

/* ---------- 接上街：店的位置、街的長度、店的順序 ---------- */
const s2X0 = () => 430 + (typeof xmState !== 'undefined' && xmState && typeof XM_W === 'number' ? XM_W : 0);
let s2End = 430;
function s2Sync(){
  let x = s2X0();
  S2_LIST.forEach(k => {
    const o = S2_SHOPS[k], cx = x + o.span / 2;
    STW_SHOPS[k] = Object.assign(STW_SHOPS[k] || {}, {name: o.name, cx, w: o.w, s2: 1}, o.winDx !== undefined ? {win: [cx + o.winDx, o.winY]} : {});
    if (!STW_ORDER.includes(k)) STW_ORDER.push(k);
    x += o.span;
  });
  s2End = x + S2_PAD;
  STW_W = s2End;
  STW_ORDER.sort((a, b) => STW_SHOPS[a].cx - STW_SHOPS[b].cx);
}
S2_LIST.forEach(k => {
  STW_STOP_NM[k] = S2_SHOPS[k].stop;
  STW_JOB_NM[k] = S2_SHOPS[k].name;
  if (!STW_JOBS.includes(k)) STW_JOBS.push(k);   // 多的娃娃可以來顧店：排在第一期三間和市集的攤位後面，多的娃娃夠多才會輪到
  if (!STW_AUTO.includes(k)) STW_AUTO.push(k);
});
STW_FAV.snoopy = 'book';   // 史努比最喜歡書店（第一期先去咖啡店）
Object.assign(STW_MENU_T, {book: '今天的書架'});
Object.assign(STW_HI, S2_HI);
s2Sync();
if (typeof xmSync === 'function'){ const prev = xmSync; xmSync = function(){ const r = prev.apply(this, arguments); s2Sync(); return r; }; }

/* ---------- 街上的樣子 ---------- */
// 書店的門面：綠色招牌、打開的書、窗戶裡兩排書、門口一台小書車
function s2BookF(cx, c){
  const L = cx - 29, wall = c.dk('#e4efe0'), trim = c.dk('#3f7f6e'), teal = c.dk('#5fae8f');
  const spines = (x, y, n, h) => Array.from({length: n}, (_, i) => { const b = S2_BOOKS[(i * 5 + Math.round(x)) % S2_BOOKS.length]; return `<rect x="${(x + i * 2.3).toFixed(2)}" y="${y - h + (i % 3 === 1 ? .8 : 0)}" width="1.9" height="${h - (i % 3 === 1 ? .8 : 0)}" rx=".3" fill="${c.dk(b.c)}"/>`; }).join('');
  return stwR(L, 35, 58, 47, 2, wall) + stwR(L - 2, 30, 62, 7, 2, trim)
    + stwR(cx - 12, 18, 24, 13, 3, c.dk(c.paper))
    + `<path d="M${cx} 22.4q-3.6 -1.8 -7.4 -.2v6.6q3.8 -1.6 7.4 .2z" fill="${teal}"/><path d="M${cx} 22.4q3.6 -1.8 7.4 -.2v6.6q-3.8 -1.6 -7.4 .2z" fill="${c.dk('#7fc4a8')}"/><path d="M${cx} 22.4v6.6" stroke="${trim}" stroke-width=".6"/>`
    + stwAwn(L + 1, 41.5, 56, '#5fae8f', c.paper, c)
    + stwWin(L + 3, 55, 30, 20, c, trim) + spines(L + 5.4, 64.2, 11, 6.4) + `<rect x="${L + 4.6}" y="64.2" width="26.8" height=".9" fill="${trim}"/>` + spines(L + 5.4, 72.6, 11, 6.4) + `<rect x="${L + 4.6}" y="72.6" width="26.8" height=".9" fill="${trim}"/>`
    + stwR(L + 2, 75, 32, 2, 1, trim)
    + stwDoor(cx + 6, 54, 16, 28, c, trim)
    // 門口的小書車
    + stwR(cx + 22.6, 75.4, 7.4, 5.4, 1, c.dk('#a8714a')) + `<circle cx="${cx + 24.4}" cy="81.2" r="1" fill="${c.dk('#5a4a6e')}"/><circle cx="${cx + 28.2}" cy="81.2" r="1" fill="${c.dk('#5a4a6e')}"/>` + spines(cx + 23.4, 75.4, 3, 4.6);
}
const S2_ART = {book: s2BookF};
// 第二段的背景、店、路燈和樹（畫在 stwArt 那張 svg 裡面，最後面）
function s2Art(c){
  const x0 = s2X0(), x1 = s2End;
  const hills = ydSh(`<path d="M${x0} 62c24-12 50-13 76-5 30-12 62-12 92-3 28-10 58-11 86-3 20-6 40-6 60-2V82H${x0}z"/>`, ydMix(c.hill2, c.sky, .45), 1, .12)
    + ydSh(`<path d="M${x0} 70c34-9 70-9 104-2 36-9 76-9 112 0 30-6 60-6 90-1V82H${x0}z"/>`, ydMix(c.hill, c.sky, .4), 1, .12);
  const bl = stwBldg(x0 + 4, 20, 44, '#6a5aa0', c, 21) + stwBldg(x0 + 84, 18, 50, '#5b6aa8', c, 23) + stwBldg(x0 + 178, 22, 40, '#7f6ab3', c, 29) + (x1 - x0 > 300 ? stwBldg(x0 + 270, 20, 52, '#8a6aa6', c, 31) : '');
  const n = Math.ceil((x1 - x0) / 10);
  const ticks = Array.from({length: n}, (_, i) => `<path d="M${x0 + i * 10 + 5} 82v4.4" stroke="${ydMix(c.walk, c.ink, .15)}" stroke-width=".5"/>`).join('')
    + Array.from({length: Math.ceil((x1 - x0) / 20)}, (_, i) => `<rect x="${x0 + i * 20 + 4}" y="93.4" width="9" height="1.2" rx=".6" fill="${c.paper}" opacity="${c.dark ? .3 : .55}"/>`).join('')
    + (c.wet ? [[x0 + 30, 85, 7], [x0 + 120, 91, 9], [x0 + 210, 84.6, 6]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="1.1" fill="${c.water2}" opacity=".75"/>`).join('') : '');
  let s = '';
  S2_LIST.forEach((k, i) => {
    const o = STW_SHOPS[k];
    if (S2_ART[k]) s += S2_ART[k](o.cx, c);
    const gap = o.cx + S2_SHOPS[k].span / 2;   // 店和店中間：路燈、樹輪流
    if (i < S2_LIST.length - 1 || gap < x1 - 4) s += i % 2 ? stwTree(gap, c) + stwLamp(gap - 8, c) : stwLamp(gap, c);
  });
  return `<g class="s2-art">${hills}${bl}${ticks}${s}</g>`;
}
{ const prev = stwArt; stwArt = function(c){
    const s = prev.apply(this, arguments), j = s.lastIndexOf('</svg>');
    return j < 0 ? s : s.slice(0, j) + s2Art(c) + s.slice(j);
  }; }
// 重畫街的時候先對一次位置；畫好以後把櫥窗娃娃和火腿的大小改回「沒有第二段時」的大小
{ const prev = stwPaint; stwPaint = function(){
    s2Sync();
    const r = prev.apply(this, arguments);
    try {
      const base = s2X0(), k = base / STW_W;
      document.querySelectorAll('#stw .stw-strip .stw-wd').forEach(e => { e.style.width = (2.3 * k).toFixed(3) + '%'; });
      document.querySelectorAll('#stw .stw-strip .stw-ham').forEach(e => { e.style.width = (3 * k).toFixed(3) + '%'; });
    } catch (e) { console.info('[stw2]', e); }
    return r;
  }; }

// 站牌變多了：現在這一站捲到看得到的地方（css/street2.css 讓站牌那一排可以左右滑）
{ const prev = stwStopsUpd; stwStopsUpd = function(){
    const r = prev.apply(this, arguments);
    try {
      const nav = $('#stw .stw-stops'), on = nav && nav.querySelector('.stw-stop.on');
      if (on && nav.scrollWidth > nav.clientWidth + 2 && on.dataset.stwstop !== nav.dataset.s2on){
        nav.dataset.s2on = on.dataset.stwstop;
        const l = on.offsetLeft - nav.offsetLeft, want = l - (nav.clientWidth - on.offsetWidth) / 2;
        nav.scrollTo({left: Math.max(0, want), behavior: REDUCE ? 'auto' : 'smooth'});
      }
    } catch (e) {}
    return r;
  }; }

/* ---------- 店裡 ---------- */
// 木地板的線
const s2Rows = (floor, F, wy, c) => { const n = Math.max(4, Math.round(F / 7)); return Array.from({length: n}, (_, i) => `<path d="M0 ${(wy + (i + 1) * F / (n + 1)).toFixed(1)}h100" stroke="${ydMix(floor, c.ink, .12)}" stroke-width=".5"/>`).join(''); };
// 書店：左邊一整面書架（點了看今天的書）、中間櫃台、右邊窗戶和看書的角落（扶手椅、立燈、小地毯）
function s2BookScene(c, H, wy){
  const shut = stwShut(), F = H - wy, fy = f => wy + F * f, spot = l => l.map(([x, f]) => [x, fy(f)]);
  const wall = c.dk('#eaf1e4'), floor = c.dk('#c49a74'), wood = c.dk('#a8714a'), dkw = c.dk('#7a4f36');
  let bg = `<rect width="100" height="${H}" fill="${wall}"/><rect y="${wy}" width="100" height="${F + 1}" fill="${floor}"/>`
    + `<rect y="${wy - 11}" width="100" height="11" fill="${c.dk('#a9cdb2')}"/>`
    + s2Rows(floor, F, wy, c)
    + stwPut('cafelamp', 50, 0, 7) + stwPut('cafelamp', 82, 0, 7)
    // 牆上的招牌：打開的書
    + stwR(51, wy - 60, 20, 11, 3, c.dk(c.paper)) + `<path d="M61 ${wy - 57}q-3 -1.4 -6 0v5.4q3 -1.4 6 0z" fill="${c.dk('#5fae8f')}"/><path d="M61 ${wy - 57}q3 -1.4 6 0v5.4q-3 -1.4 -6 0z" fill="${c.dk('#7fc4a8')}"/>`
    + stwInWin(76, wy - 54, 20, 24, c);
  // 一整面書架
  const y0 = wy - 62, rowH = 15;
  let shelf = stwR(3, y0, 41, 66, 2, wood) + `<rect x="5" y="${y0 + 2.4}" width="37" height="${62}" rx="1" fill="${dkw}"/>`;
  for (let r = 0; r < 4; r++){
    const by = y0 + 2.4 + (r + 1) * rowH;
    let x = 6, i = r * 3;
    while (x < 40){
      const b = S2_BOOKS[(i * 7 + r) % S2_BOOKS.length], h = 9 + ((i * 3 + r) % 4), w = 2.4 + (i % 3) * .5;
      if (x + w > 41) break;
      if ((i + r) % 9 === 4 && x < 36){ shelf += `<path d="M${x} ${by}l${h * .35} ${-h}h${w}l${-h * .35} ${h}z" fill="${c.dk(b.c)}"/>`; x += w + h * .35 + .6; }
      else { shelf += `<rect x="${x.toFixed(2)}" y="${(by - h).toFixed(2)}" width="${w.toFixed(2)}" height="${h}" rx=".4" fill="${c.dk(b.c)}"/><rect x="${x.toFixed(2)}" y="${(by - h + 2).toFixed(2)}" width="${w.toFixed(2)}" height=".7" fill="${c.dk(b.d)}"/>`; x += w + .35; }
      i++;
    }
    shelf += stwR(4, by, 39, 1.8, .6, wood, .5);
  }
  bg += stwWig(shelf);
  // 看書的角落：小地毯、扶手椅、立燈
  const cy = fy(.36);
  bg += `<ellipse cx="82" cy="${cy + 1}" rx="15" ry="${Math.min(5, F * .06)}" fill="${c.dk('#f6c9a8')}" opacity=".9"/>`
    + stwR(95, cy - 30, 1.4, 30, .6, c.dk('#5a4a6e')) + stwP(`M91 ${cy - 30}l3-6h4l3 6z`, c.dk('#ffd66b'), .6) + (c.dark ? `<circle cx="96" cy="${cy - 28}" r="6" fill="${c.sun}" opacity=".25"/>` : '')
    + stwR(72, cy - 20, 18, 14, 5, c.dk('#5fae8f')) + stwR(70, cy - 12, 5, 12, 2.4, c.dk('#4c9a78')) + stwR(87, cy - 12, 5, 12, 2.4, c.dk('#4c9a78')) + stwR(73, cy - 9, 16, 6, 2, c.dk('#7fc4a8'))
    + stwR(73, cy - 1.4, 1.4, 2, .4, dkw) + stwR(87.6, cy - 1.4, 1.4, 2, .4, dkw);
  // 直拿的手機地板深：前面多一張新書平台
  if (F > 80){
    const ty = fy(.74);
    bg += stwR(24, ty - 8, 1.6, 8, .7, wood) + stwR(46.4, ty - 8, 1.6, 8, .7, wood) + stwR(21, ty - 10.4, 30, 3, 1.2, c.dk('#fbf6ea'))
      + [0, 1, 2].map(i => { const b = S2_BOOKS[(i * 4 + 2) % S2_BOOKS.length]; return stwR(24 + i * 8.4, ty - 13.4, 6.4, 3, .6, c.dk(b.c), .5) + stwR(24.6 + i * 8.4, ty - 15.6, 5.4, 2.2, .5, c.dk(S2_BOOKS[(i * 4 + 5) % S2_BOOKS.length].c), .4); }).join('');
    // 右前方一箱繪本（斜放幾本露出封面）
    const ky = fy(.84);
    bg += [0, 1, 2, 3].map(i => { const b = S2_BOOKS[(i * 3 + 1) % S2_BOOKS.length]; return stwP(`M${72 + i * 4.4} ${ky - 8}l1.4-${9 + (i % 2) * 2}h4l-1.4 ${9 + (i % 2) * 2}z`, c.dk(b.c), .4); }).join('')
      + stwR(70, ky - 9, 22, 9, 1.5, c.dk('#d9b48a')) + `<path d="M73 ${ky - 5}h16" stroke="${c.dk('#a8714a')}" stroke-width=".6"/>`;
  }
  // 櫃台蓋在店員前面：一疊書、小鈴鐺；晚上櫃台上放投幣箱
  const cT = wy + 3;
  const fg = stwR(47, cT, 26, 15, 2, wood) + stwR(45.5, cT - 1.6, 29, 3, 1.2, c.dk('#fbf6ea'))
    + stwR(49, cT - 5, 8, 3.4, .6, c.dk('#f6a6c1'), .4) + stwR(49.6, cT - 7.6, 6.8, 2.6, .6, c.dk('#8fd3ef'), .4)
    + stwP(`M${shut ? 58 : 66} ${cT - 1.6}a3 3 0 0 1 6 0z`, c.dk('#ffd66b'), .4)
    + (shut ? stwPut('coinbox', 63.5, cT - 1.6 - 7.2, 8) : '');
  return {bg, fg, hot: [{x: 2, y: y0 - 1, w: 43, h: 68, label: '看看今天的書'}], spot: spot([[81, .36], [30, .62], [62, .86], [14, .9]]),
    clerk: [60, cT + 5], box: shut ? [60, cT - 12] : null, light: [53.5, 12]};
}
{ const prev = stwScene; stwScene = function(s, c, H, wy){ return s === 'book' ? s2BookScene(c, H, wy) : prev.apply(this, arguments); }; }

/* ---------- 菜單和買東西 ---------- */
const s2BookIc = b => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3.5h11a1.5 1.5 0 0 1 1.5 1.5v14.5H7.5A1.5 1.5 0 0 1 6 18z" fill="${b.c}" stroke="${b.d}" stroke-width="1.4"/><path d="M6 18a1.5 1.5 0 0 1 1.5-1.5h11" fill="none" stroke="${b.d}" stroke-width="1.4"/><path d="M9.5 7.5h6M9.5 10h4" stroke="#fff" stroke-width="1.4" stroke-linecap="round"/></svg>`;
const s2Buy = (id, p, label) => `<button type="button" class="btn y sm" data-stwbuy="${id}" aria-label="${label}，${p} 枚幣">${COIN}${p}</button>`;
const s2Who = ds => (ds.length ? `<p class="stw-who">${andJoin(ds.map(d => DOLL_NAME[d]))}在這裡</p>` : '');
const s2Hash = t => { let h = 0; for (const ch of t) h = (h * 31 + ch.charCodeAt(0)) % 9973; return h; };
const s2HasStudy = () => !!(home && home.study);
function s2BookPanel(ds){
  const own = s2Books(), left = S2_BOOKS.filter(b => !own.includes(b.id));
  const rec = left.length ? left[s2Hash(todayStr() + 'bk') % left.length] : null;
  const li = b => `<li${own.includes(b.id) ? ' class="got"' : ''}>${s2BookIc(b)}<b>${b.name}</b>${own.includes(b.id) ? '<small class="stw-full">有了</small>' : s2Buy(b.id, S2_BOOK_P, '買一本' + b.name)}</li>`;
  return `${s2Who(ds)}${rec ? `<div class="stw-rec">${s2BookIc(rec)}<span><small>今天的推薦</small><b>${rec.name}</b></span>${s2Buy(rec.id, S2_BOOK_P, '買一本' + rec.name)}</div>` : ''}
    <ul class="stw-menu g2">${S2_BOOKS.filter(b => b !== rec).map(li).join('')}</ul>
    <p class="bk-note">${own.length >= S2_BOOKS.length ? '店裡的書都買齊了，書房的書架滿滿的。' : `買的書放到書房牆上的書架，一本一本變多。${s2HasStudy() ? '' : '還沒有書房的話先收著，開了書房就擺上去。'}`}有 ${own.length}／${S2_BOOKS.length} 本。</p>`;
}
{ const prev = stwPanel; stwPanel = function(s, ds, trip){ return s === 'book' ? s2BookPanel(ds) : prev.apply(this, arguments); }; }
const s2Pay = p => { if (S.coins < p){ toast(`還差 ${p - S.coins} 枚幣`); return false; } S.coins -= p; return true; };
function s2BuyBook(id){
  const b = S2_BOOK_N[id], own = s2Books(); if (!b) return;
  if (own.includes(id)){ toast(`《${b.name}》已經有了`); return; }
  if (!s2Pay(S2_BOOK_P)) return;
  own.push(id);
  save(); stwAfterBuy();
  toast(`買了《${b.name}》，${s2HasStudy() ? '放到書房的書架上了' : '先收著，開了書房就擺上去'}`);
  const ds = stwInDolls('book'); if (ds.length){ const d = ds.includes('snoopy') ? 'snoopy' : ds[0]; stwSays(d, S2_READ_D[d] && Math.random() < .6 ? S2_READ_D[d] : S2_READ[Math.floor(Math.random() * S2_READ.length)]); }
}
const S2_BUY = {book: s2BuyBook};
{ const prev = stwBuy; stwBuy = function(id){ return S2_BUY[stwIn] ? S2_BUY[stwIn](id) : prev.apply(this, arguments); }; }

/* ---------- 書房牆上的書架：書店買的書（畫在原本的書架上面，空的位置一本一本放） ----------
   原本的書架是 120×64：上層底在 y=24、下層底在 y=56。直的放在空的地方，放滿了橫著疊在下層的白盒子上和上層時鐘右邊。 */
const S2_SLOT = [[48, 24, 17], [70, 24, 18], [76.5, 24, 16], [83, 24, 15], [44, 56, 16], [50.5, 56, 15], [88.5, 56, 15], [94.5, 56, 14],
  [14, 44, 24, 'l'], [16, 41.2, 21, 'l'], [106, 24, 10, 'l'], [107, 21.2, 9, 'l']];
function s2ShelfSVG(ids){
  const bk = ids.map(id => S2_BOOK_N[id]).filter(Boolean).slice(0, S2_SLOT.length);
  return `<svg viewBox="0 0 120 64">${bk.map((b, i) => { const [x, y, h, l] = S2_SLOT[i];
    return l ? `<rect x="${x}" y="${y - 2.6}" width="${h}" height="2.6" rx=".6" fill="${b.c}" stroke="${b.d}" stroke-width="1.100"/>`
      : `<rect x="${x}" y="${y - h}" width="5.400" height="${h}" rx="1" fill="${b.c}" stroke="${b.d}" stroke-width="1.300"/><path d="M${x + 1.4} ${y - h + 3}h2.600" stroke="${b.d}" stroke-width="1.100"/>`; }).join('')}</svg>`;
}
function s2ShelfPaint(){
  if (typeof roomId === 'undefined' || roomId !== 'study' || VISIT) return;
  room.querySelectorAll('.st-bk').forEach(e => e.remove());
  const ids = s2Books(); if (!ids.length) return;
  const el = document.createElement('div');
  el.className = 'fx st-bk'; el.setAttribute('aria-hidden', 'true');
  el.setAttribute('style', 'left:22%;width:24%;top:calc(var(--wh,52%)*.2)');
  el.innerHTML = typeof stPz === 'function' ? stPz(s2ShelfSVG(ids), 'st-bk-' + ids.join('.')) : s2ShelfSVG(ids);
  const sh = room.querySelector('.st-shelf');
  if (sh && sh.nextSibling) room.insertBefore(el, sh.nextSibling); else room.appendChild(el);
}
if (typeof fixPaint === 'function'){ const fp = fixPaint; fixPaint = function(){ fp.apply(this, arguments); try { s2ShelfPaint(); } catch (e) { console.info('[stw2] 書架', e); } }; }

/* ---------- 出門地圖：車站右下多一條小路到第二段的店 ---------- */
const S2_OM = {book: [262, 168]};   // 地圖上站的地方（店的地面中間）
const S2_OM_K = .5;
if (typeof omArt === 'function'){ const prev = omArt; omArt = function(c){
    const s = prev.apply(this, arguments), j = s.lastIndexOf('</svg>');
    const pts = [[254, 118], ...S2_LIST.filter(k => S2_OM[k]).map(k => [S2_OM[k][0] + 4, S2_OM[k][1] + 4])];
    let a = `<path d="${omCurve(pts)}" fill="none" stroke="${c.path || ydMix(c.sand, c.paper, .3)}" stroke-width="6" stroke-linecap="round"/>`;
    S2_LIST.filter(k => S2_OM[k] && S2_ART[k]).forEach(k => { a += omPut(S2_ART[k](STW_SHOPS[k].cx, c), STW_SHOPS[k].cx, S2_OM[k][0], S2_OM[k][1], S2_OM_K); });
    return j < 0 ? s : s.slice(0, j) + a + s.slice(j);
  }; }
if (typeof omOpen === 'function'){ const prev = omOpen; omOpen = function(){
    const r = prev.apply(this, arguments);
    try {
      const box = $('#sheet .om'); if (!box) return r;
      const here = stwOpenNow() ? (stwIn || stwNear()) : '';
      const pct = (v, m) => (v / m * 100).toFixed(2) + '%';
      const who = {}; S2_LIST.forEach(k => { who[k] = []; });
      Object.keys(stwOut()).forEach(d => { const o = stwOut()[d]; if (o && !o.w && who[o.s] && DOLL_NAME[d]) who[o.s].push(d); });
      if (!stwShut()) try { const J = stwJobs(); Object.keys(J).forEach(d => { if (who[J[d]] && DOLL_NAME[d] && !who[J[d]].includes(d)) who[J[d]].push(d); }); } catch (e) {}
      box.insertAdjacentHTML('beforeend', S2_LIST.filter(k => S2_OM[k]).map(k => {
        const [x, y] = S2_OM[k], hw = 18, h = 34, ds = who[k].filter(d => SPR[d]);
        const lab = STW_SHOPS[k].name + (k === here ? '，你在這裡' : '') + (ds.length ? '，' + andJoin(ds.map(d => DOLL_NAME[d])) + '在這裡' : '');
        return `<button type="button" class="om-p om-${k}${k === here ? ' here' : ''}" data-om="${k}" aria-label="${lab}" style="left:${pct(x - hw, OM_W)};top:${pct(y - h, OM_H)};width:${pct(hw * 2, OM_W)};height:${pct(h + 6, OM_H)}">
          ${ds.length ? `<span class="om-ds">${ds.slice(0, 3).map(d => `<img src="${SPR[d]}" alt="">`).join('')}${ds.length > 3 ? `<i>+${ds.length - 3}</i>` : ''}</span>` : ''}${k === here ? '<i class="om-you">你在這裡</i>' : ''}<span class="om-nm">${STW_SHOPS[k].name}</span></button>`;
      }).join(''));
      if (S2_SHOPS[here]) box.querySelectorAll('.om-p.here:not([data-om="' + here + '"])').forEach(e => { e.classList.remove('here'); const y = e.querySelector('.om-you'); if (y) y.remove(); });
    } catch (e) { console.info('[stw2] 地圖', e); }
    return r;
  }; }

// 全部的店都載入了：重新整理前出門去後面才有的店（市集、第二段）的娃娃，現在再對一次（js/street.js 的 stwFix）
try { stwFix(true); } catch (e) { console.info('[stw2] 對出門的娃娃時出錯，先跳過', e); }
