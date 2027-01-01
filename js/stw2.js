/* ================= 出門逛街第二期：第二段街（2026-12-18，企劃 ~/Desktop/GitHub收藏/薯餅小窩/出門逛街企劃_1205.md 第六節） =================
   使用者 12/18：「直接做，細節照企劃」。第二期剩下的：書店、花店、冰淇淋店、常客卡、朋友的娃娃、夜市。這個檔是第二段街、三間新店、夜市、常客卡、朋友的娃娃（後三樣的說明在各自那一段）。
   - 位置：車站後面接著是第二段街。聖誕市集開市時（js/xmas.js 的 xmState），市集那一段在車站和第二段中間；收攤以後第二段直接接在車站後面。
     所以第二段的店 cx 不是固定的：s2Sync() 照「市集開了沒」重算每一間的位置和街的長度（STW_W），市集開收、重畫街的時候都會對一次。
   - 店照第一期的規矩（js/street.js）：店門、店名、站牌、帶娃娃出門、自己出門、多的娃娃去上班、晚上 23～7 點沒人顧店（投幣箱、紙條、一盞燈）。
     店裡平常只看到店和娃娃，點書架（書店）、花桶（花店）、冰櫃（冰淇淋店）才升起品項和價錢的小卡。畫法跟咖啡店、麵包店同一種紙片（stwR、stwP、ydSh）。
   - 書店：每本 3 枚幣，買了放到書房牆上的書架（一本一本變多，不占地板）；還沒有書房就先收著，開了書房就擺上去。12 本，買過的寫「有了」。
     史努比最喜歡書店（第一期程式裡寫的「書店還沒開，先去咖啡店」改成書店）。
   - 花店：小院子還沒解鎖的花的種子（每天輪 3 種，每包 5 枚，買了就能在小院子種）；花的營養液 2 枚、一天一瓶，院子裡還在長的花各快 2 小時。
     皮蛋最喜歡花店。
   - 冰淇淋店：6 種口味（香草 1 枚，其他 2 枚），帶來的娃娃（或店裡的娃娃）當場吃，算一次吃東西（FED_FX 加 i.* 六種）。
     每天有一種「今天的口味」效果兩倍。冬天（12～2 月）會說好冷。鴨比最喜歡冰淇淋店。
   - 存檔：S.album.street.bks = [買過的書]（字串清單）、.fz = 今天買過營養液的日期、.ic = 吃過幾支冰淇淋。
     沒有新的最上層欄位，album 的雲端規則本來就收，不用改規則。
   - 修第一期的兩個小地方（不改原本的樣子）：
     1. 街上櫥窗裡的娃娃（.stw-wd）和火腿（.stw-ham）的寬是用「整條街的百分比」寫的，街變長娃娃會跟著變大。
        改成照「沒有第二段時」的大小算（平常 430 長、市集期間 720 長的那個大小），跟現在看到的一樣。
     2. js/street.js 的 stwFix：重新整理時，出門去「後面才載入的店」（市集、第二段）的娃娃會被當成資料壞掉、從出門名單拿掉，結果娃娃不在房間、跑到收納架。
        改成先留著，所有店都載入完（這個檔最後面）再對一次。 */

// 第二段的店（照順序）。span：佔多寬（街的單位，高 100，人行道上緣 82）
const S2_SHOPS = {
  book: {name: '書店', stop: '書店', span: 94, w: 62, winDx: -15.5, winY: 64},
  flower: {name: '花店', stop: '花店', span: 94, w: 62, winDx: -16, winY: 65},
  ice: {name: '冰淇淋店', stop: '冰淇淋', span: 94, w: 62, winDx: -16, winY: 65},
  night: {name: '夜市', stop: '夜市', span: 112, w: 100, winDx: -2, winY: 72, noJob: 1},   // 空地上三個小攤，晚上 6～11 點才開；沒有店員、娃娃不會白天自己去
};
const S2_LIST = ['book', 'flower', 'ice', 'night'];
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
  // 1203-130：多 8 本。前 4 本現在就有；後 4 本一個禮拜到一本（at：哪一天上架），書店會先寫下一本什麼時候到
  {id: 'lamp', name: '路燈的晚班', c: '#ffe08a', d: '#c9a23a'},
  {id: 'kite', name: '風箏去旅行', c: '#9fd8e8', d: '#4a9ab8'},
  {id: 'bath', name: '河馬的泡泡澡', c: '#b9c4f0', d: '#6a78c0'},
  {id: 'socks', name: '不見的襪子', c: '#f7b6a0', d: '#c9735a'},
  {id: 'tea', name: '下午三點的茶會', c: '#d8e8b0', d: '#86a84a', at: '2026-12-27'},
  {id: 'post', name: '寄給明年的信', c: '#f28a8a', d: '#b84a4a', at: '2027-01-03'},
  {id: 'bus', name: '最後一班公車', c: '#a8b8c8', d: '#5a6e84', at: '2027-01-10'},
  {id: 'seed', name: '種子的冬天', c: '#c8e0c0', d: '#6a9a5a', at: '2027-01-17'},
];
const s2BookOut = b => !b.at || todayStr() >= b.at;   // 上架了沒
const S2_BOOK_N = Object.fromEntries(S2_BOOKS.map(b => [b.id, b]));
const S2_HI = {book: ['歡迎光臨，新書在架子上', '慢慢看，看完再決定'], flower: ['歡迎光臨，種子在後面的小抽屜', '今天的花很新鮮喔'], ice: ['歡迎光臨，今天想吃什麼口味？', '冰櫃裡的都可以挑']};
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
const s2X0 = () => 430 + (typeof xmState !== 'undefined' && xmState && typeof XM_W === 'number' ? XM_W : typeof lnState !== 'undefined' && lnState && typeof LN_W === 'number' ? LN_W : 0);   // 年貨大街（js/lnmkt.js）開著也往右讓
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
  if (S2_SHOPS[k].noJob) return;
  if (!STW_JOBS.includes(k)) STW_JOBS.push(k);   // 多的娃娃可以來顧店：排在第一期三間和市集的攤位後面，多的娃娃夠多才會輪到
  if (!STW_AUTO.includes(k)) STW_AUTO.push(k);
});
STW_FAV.snoopy = 'book';   // 史努比最喜歡書店（第一期先去咖啡店）
STW_FAV.platy = 'ice';     // 鴨比貪吃：最常去冰淇淋店
STW_FAV.dog = 'flower';    // 皮蛋：去花店聞花
Object.assign(STW_MENU_T, {book: '今天的書架', flower: '種子和花', ice: '今天的口味', night: '夜市的小攤'});
Object.assign(STW_HI, S2_HI);
s2Sync();
if (typeof xmSync === 'function'){ const prev = xmSync; xmSync = function(){ const r = prev.apply(this, arguments); s2Sync(); return r; }; }
if (typeof lnSync === 'function'){ const prev = lnSync; lnSync = function(){ const r = prev.apply(this, arguments); s2Sync(); return r; }; }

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
// 一朵小花（街上、店裡共用）：r 花的大小
const s2Bloom = (x, y, r, col, mid, c) => [0, 72, 144, 216, 288].map(a => `<circle cx="${(x + Math.sin(a * Math.PI / 180) * r * .62).toFixed(2)}" cy="${(y - Math.cos(a * Math.PI / 180) * r * .62).toFixed(2)}" r="${(r * .48).toFixed(2)}" fill="${c.dk(col)}"/>`).join('') + `<circle cx="${x}" cy="${y}" r="${(r * .34).toFixed(2)}" fill="${c.dk(mid)}"/>`;
const S2_FL_COL = [['#f6a6c1', '#ffd36e'], ['#ff8a66', '#ffd36e'], ['#c9b5e6', '#fff6ea'], ['#ffd36e', '#c98f56'], ['#9fb4ea', '#fff6ea'], ['#fbf6ea', '#ffd36e']];
// 一桶花：桶子＋幾朵花＋葉子
const s2Bucket = (x, y, w, h, k, c) => { let f = ''; for (let i = 0; i < 3; i++){ const [a, m] = S2_FL_COL[(k + i) % S2_FL_COL.length]; f += `<path d="M${x + w * (.25 + i * .25)} ${y}v${-h * .5}" stroke="${c.dk('#4c9a78')}" stroke-width="${w * .07}"/>` + s2Bloom(x + w * (.22 + i * .28), y - h * (.5 + (i % 2) * .22), w * .2, a, m, c); }
  return f + stwP(`M${x} ${y}h${w}l${-w * .1} ${h}h${-w * .8}z`, c.dk(['#9fb4ea', '#d9b48a', '#f3c6d8'][k % 3]), .5); };
// 花店的門面：粉紅三角屋頂、圓牌子上一朵花、窗台上的盆花、門口幾桶花
function s2FlowerF(cx, c){
  const L = cx - 29, wall = c.dk('#fde8ee'), trim = c.dk('#b86a86');
  return stwP(`M${L - 3} 39L${cx} 25L${L + 61} 39z`, c.dk('#e88aa6')) + stwR(L, 37, 58, 45, 2, wall)
    + stwO(cx, 33, 5.6, c.dk(c.paper), .6) + s2Bloom(cx, 33, 4, '#f6a6c1', '#ffd36e', c)
    + stwAwn(L + 1, 45, 56, '#b9a0e0', c.paper, c)
    + stwWin(L + 3, 56, 28, 18, c, trim) + [0, 1, 2].map(i => stwR(L + 7 + i * 8, 69, 5, 4.4, 1, c.dk('#d9825a'), .4) + `<path d="M${L + 9.5 + i * 8} 69v-3" stroke="${c.dk('#4c9a78')}" stroke-width=".8"/>` + s2Bloom(L + 9.5 + i * 8, 64.4, 2.4, S2_FL_COL[i][0], S2_FL_COL[i][1], c)).join('')
    + stwR(L + 2, 74, 30, 2, 1, trim)
    + stwDoor(cx + 6, 55, 16, 27, c, trim)
    + s2Bucket(L + 1, 76, 8, 6, 0, c) + s2Bucket(L + 11, 76.4, 8, 5.6, 1, c) + s2Bucket(L + 21, 76, 8, 6, 2, c)
    + stwR(cx + 23.4, 73, 6, 9, 1, c.dk('#d9825a')) + `<path d="M${cx + 26.4} 73v-6M${cx + 26.4} 70l-2.4-2.4M${cx + 26.4} 69l2.4-2.6" stroke="${c.dk('#4c9a78')}" stroke-width="1"/>` + s2Bloom(cx + 26.4, 65.6, 2.6, '#ff8a66', '#ffd36e', c);
}
const S2_SCOOP = [[[0, 9.6]], [[-1.5, 9.6], [1.5, 9.8]], [[-1.7, 9.4], [1.7, 9.6], [0, 13.6]]];
// 一支甜筒（街上、店裡共用）：x 甜筒尖、y 尖的位置往上長；cols 冰淇淋球的顏色
const s2Cone = (x, y, k, cols, c) => stwP(`M${x} ${y}l${-3 * k} ${-8 * k}h${6 * k}z`, c.dk('#e0a85a'), .4) + `<path d="M${x - 2 * k} ${y - 6 * k}l${3 * k} ${2.4 * k}M${x - 1 * k} ${y - 7.6 * k}l${2.4 * k} ${2 * k}" stroke="${c.dk('#c98f56')}" stroke-width="${.5 * k}"/>`
  + cols.map((col, i) => { const [dx, dy] = S2_SCOOP[cols.length - 1][i]; return stwO(x + dx * k, y - dy * k, 3.2 * k, c.dk(col), .4); }).join('');
// 冰淇淋店的門面：薄荷綠的牆、粉紅條紋遮雨棚、屋頂上一支大甜筒、窗戶裡的冰淇淋桶、門口一塊立牌
function s2IceF(cx, c){
  const L = cx - 29, wall = c.dk('#def3ec'), trim = c.dk('#5aa894'), pink = c.dk('#f6a6c1');
  return s2Cone(cx, 33, 1.5, ['#fff3c4', '#f6a6c1', '#a8e0b0'], c) + stwR(L, 36, 58, 46, 2, wall) + stwR(L - 2, 31, 62, 6, 2, pink)
    + `<rect x="${L}" y="74" width="58" height="8" fill="${pink}" opacity=".55"/>`
    + stwAwn(L + 1, 41.5, 56, '#f6a6c1', c.paper, c)
    + stwWin(L + 3, 55, 29, 18, c, trim) + `<rect x="${L + 5}" y="66" width="25" height="5" rx="1" fill="${c.dk('#fbf6ea')}"/>` + ['#fff3c4', '#f6a6c1', '#8a5a45', '#a8e0b0'].map((col, i) => `<ellipse cx="${L + 8 + i * 6.2}" cy="66.4" rx="2.6" ry="1.6" fill="${c.dk(col)}"/>`).join('')
    + stwR(L + 2, 73, 31, 2, 1, trim)
    + stwDoor(cx + 6, 54, 16, 28, c, trim)
    // 門口的立牌：上面畫一支甜筒
    + stwP(`M${cx + 23} 82l1.6-10h4.8l1.6 10z`, c.dk(c.paper), .5) + `<path d="M${cx + 25.4} 82l-1 3M${cx + 28.6} 82l1 3" stroke="${c.dk('#a8714a')}" stroke-width=".6"/>` + s2Cone(cx + 26.8, 80.6, .55, ['#f6a6c1'], c);
}
const S2_ART = {book: s2BookF, flower: s2FlowerF, ice: s2IceF};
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
// 花店：左邊三層的花桶架（點了看今天的花和種子）、後面牆上裝種子的小抽屜櫃（也點得到）、中間櫃台、右邊窗戶和吊盆
function s2FlowerScene(c, H, wy){
  const shut = stwShut(), F = H - wy, fy = f => wy + F * f, spot = l => l.map(([x, f]) => [x, fy(f)]);
  const wall = c.dk('#fdf0f2'), floor = c.dk('#e6d3c0'), wood = c.dk('#c98f6b');
  let bg = `<rect width="100" height="${H}" fill="${wall}"/><rect y="${wy}" width="100" height="${F + 1}" fill="${floor}"/>`
    + `<rect y="${wy - 11}" width="100" height="11" fill="${c.dk('#f3c6d8')}"/>`
    + Array.from({length: 9}, (_, i) => `<path d="M${i * 12 + 6} ${wy}v${F + 1}" stroke="${ydMix(floor, c.ink, .1)}" stroke-width=".5"/>`).join('') + s2Rows(floor, F, wy, c)
    + stwInWin(78, wy - 52, 18, 22, c)
    // 吊盆
    + [[14, 10], [34, 15]].map(([x, l]) => `<path d="M${x} 0v${l}" stroke="${c.dk('#9a8f96')}" stroke-width=".5"/>`
      + [[-4, 5, -30], [4, 5.4, 30], [-2.4, 8.4, -14], [2.2, 9, 16]].map(([dx, dy, a]) => `<ellipse cx="${x + dx}" cy="${l + dy}" rx="1.3" ry="2.8" transform="rotate(${a} ${x + dx} ${l + dy})" fill="${c.dk(dy > 8 ? '#7dbb96' : '#4c9a78')}"/>`).join('')
      + stwP(`M${x - 3.6} ${l}h7.2l-1 4.6h-5.2z`, c.dk('#d9825a'), .4)).join('');
  // 種子抽屜櫃：一格一格，每格貼一張小種子袋
  let cab = stwR(48, wy - 58, 26, 30, 1.6, c.dk('#d9b48a'));
  for (let r = 0; r < 3; r++) for (let q = 0; q < 3; q++){ const x = 50 + q * 7.6, y = wy - 56 + r * 9.2, [a, m] = S2_FL_COL[(r * 3 + q) % S2_FL_COL.length];
    cab += stwR(x, y, 6.6, 8, .8, c.dk('#fbf0e0'), .3) + `<rect x="${x + 1.6}" y="${y + 1.4}" width="3.4" height="4" rx=".4" fill="${c.dk(a)}"/>` + `<circle cx="${x + 3.3}" cy="${y + 6.6}" r=".55" fill="${c.dk('#a8714a')}"/>`; }
  bg += stwWig(cab);
  // 三層的花桶架
  let st = stwR(4, wy - 34, 40, 2, .8, wood) + stwR(2, wy - 16, 44, 2, .8, wood) + stwR(4, wy - 34, 2, 42, .8, wood) + stwR(42, wy - 34, 2, 42, .8, wood) + stwR(0, wy + 4, 48, 2.2, .8, wood);
  [[wy - 34, 4], [wy - 16, 5], [wy + 4, 5]].forEach(([y, n], r) => { for (let i = 0; i < n; i++) st += s2Bucket(5 + i * (40 / n) + (r === 0 ? 2 : 0), y, 7, 7, r * 2 + i, c); });
  bg += stwWig(st);
  // 直拿的手機地板深：前面多一張放花束的小桌、地上一個澆水壺
  if (F > 80){
    const ty = fy(.72);
    bg += stwR(58, ty - 9, 1.6, 9, .7, wood) + stwR(80.4, ty - 9, 1.6, 9, .7, wood) + stwR(55, ty - 11.4, 30, 3, 1.2, c.dk('#fbf6ea'))
      + [0, 1, 2].map(i => stwP(`M${61 + i * 8} ${ty - 11.4}l-2.4 -6h4.8z`, c.dk(['#fbf6ea', '#e6ebf5', '#fde8ee'][i]), .4) + s2Bloom(59.6 + i * 8, ty - 18.4, 1.8, S2_FL_COL[i + 1][0], S2_FL_COL[i + 1][1], c) + s2Bloom(62.4 + i * 8, ty - 19.4, 1.7, S2_FL_COL[i + 3][0], S2_FL_COL[i + 3][1], c)).join('')
      + stwP(`M16 ${fy(.9)}h10l-1 -7h-8z`, c.dk('#7fb7c9'), .5) + `<path d="M25.4 ${fy(.9) - 5}l6 -4" stroke="${c.dk('#7fb7c9')}" stroke-width="1.2" stroke-linecap="round"/>`;
  }
  // 櫃台蓋在店員前面：一卷包裝紙、一束花；晚上櫃台上放投幣箱
  const cT = wy + 4;
  const fg = stwR(48, cT, 28, 15, 2, wood) + stwR(46.5, cT - 1.6, 31, 3, 1.2, c.dk('#fbf6ea'))
    + stwR(49, cT - 5, 9, 3.4, 1.7, c.dk('#f3c6d8'), .4) + stwP(`M${shut ? 66 : 68} ${cT - 1.6}l-2 -5h6z`, c.dk('#fbf6ea'), .4) + s2Bloom(shut ? 66 : 68, cT - 7.6, 2, '#f6a6c1', '#ffd36e', c) + s2Bloom(shut ? 68.2 : 70.2, cT - 8.4, 1.8, '#c9b5e6', '#fff6ea', c)
    + (shut ? stwPut('coinbox', 70, cT - 1.6 - 7.2, 8) : '');
  return {bg, fg, hot: [{x: 0, y: wy - 44, w: 48, h: 52, label: '看看今天的花和種子'}, {x: 47, y: wy - 59, w: 28, h: 32, label: '看種子的抽屜'}],
    spot: spot([[88, .5], [30, .62], [64, .9], [12, .92]]), clerk: [62, cT + 5], box: shut ? [62, cT - 13] : null, light: [61, wy - 28]};
}
// 冰淇淋店：中間一台玻璃冰櫃（點了看今天的口味，也蓋在店員前面）、牆上甜筒菜單、右邊窗戶和小圓桌
function s2IceScene(c, H, wy){
  const shut = stwShut(), F = H - wy, fy = f => wy + F * f, spot = l => l.map(([x, f]) => [x, fy(f)]);
  const wall = c.dk('#eef8f4'), fa = c.dk('#fde8ee'), fb = c.dk('#fbf6ea'), pink = c.dk('#f6a6c1');
  let bg = `<rect width="100" height="${H}" fill="${wall}"/><rect y="${wy}" width="100" height="${F + 1}" fill="${fa}"/>`;
  // 粉白格子地板（遠的格子扁一點）
  const rowsN = Math.max(5, Math.round(F / 9));
  for (let r = 0; r < rowsN; r++){ const y0 = wy + F * Math.pow(r / rowsN, 1.25), y1 = wy + F * Math.pow((r + 1) / rowsN, 1.25);
    for (let q = r % 2; q < 10; q += 2) bg += `<rect x="${q * 10}" y="${y0.toFixed(2)}" width="10" height="${(y1 - y0 + .05).toFixed(2)}" fill="${fb}"/>`; }
  bg += `<rect y="${wy - 9}" width="100" height="9" fill="${pink}" opacity=".7"/>` + Array.from({length: 13}, (_, i) => `<rect x="${i * 8}" y="${wy - 9}" width="4" height="9" fill="${c.dk(c.paper)}" opacity=".55"/>`).join('')
    + stwInWin(74, wy - 52, 22, 24, c)
    // 牆上的菜單：三支甜筒
    + stwR(6, wy - 56, 34, 24, 2, c.dk('#fbf6ea')) + [0, 1, 2].map(i => s2Cone(14 + i * 9, wy - 38, .9, [['#fff3c4'], ['#f6a6c1', '#8a5a45'], ['#a8e0b0']][i], c)).join('') + `<path d="M10 ${wy - 35}h26" stroke="${c.dk('#5aa894')}" stroke-width=".7"/>`
    // 大甜筒招牌
    + s2Cone(56, wy - 30, 2, ['#f6a6c1', '#fff3c4', '#a8e0b0'], c);
  // 小圓桌和兩張高腳椅
  const ty = fy(.34);
  bg += stwR(83.2, ty - 10, 1.6, 10, .7, c.dk('#5a4a6e')) + `<ellipse cx="84" cy="${ty}" rx="4" ry="1" fill="${c.dk('#5a4a6e')}"/>` + ydSh(`<ellipse cx="84" cy="${ty - 10}" rx="8" ry="2.4"/>`, c.dk(c.paper), .6, .2)
    + [74, 94].map(x => stwR(x - .6, ty - 6, 1.2, 6, .5, c.dk('#5a4a6e')) + `<ellipse cx="${x}" cy="${ty - 6}" rx="3" ry="1.2" fill="${pink}"/>`).join('')
    + s2Cone(82, ty - 11.6, .55, ['#8a5a45'], c);
  if (F > 80){
    const t2 = fy(.74);
    bg += stwR(29.2, t2 - 10, 1.6, 10, .7, c.dk('#5a4a6e')) + `<ellipse cx="30" cy="${t2}" rx="4" ry="1" fill="${c.dk('#5a4a6e')}"/>` + ydSh(`<ellipse cx="30" cy="${t2 - 10}" rx="9" ry="2.6"/>`, c.dk(c.paper), .6, .2)
      + [19, 41].map(x => stwR(x - .6, t2 - 6, 1.2, 6, .5, c.dk('#5a4a6e')) + `<ellipse cx="${x}" cy="${t2 - 6}" rx="3" ry="1.2" fill="${c.dk('#a8e0b0')}"/>`).join('') + s2Cone(31, t2 - 11.8, .6, ['#fff3c4', '#f6a6c1'], c);
  }
  // 玻璃冰櫃：上面斜斜的玻璃看得到一桶一桶的冰淇淋；晚上上面放投幣箱
  const cT = wy + 2, cols = ['#fff3c4', '#f6a6c1', '#8a5a45', '#a8e0b0', '#ffd36e', '#c9b5e6'];
  const fg = stwR(12, cT + 6, 56, 13, 2, c.dk('#dfe3f0')) + `<rect x="14" y="${cT + 9}" width="52" height="1" fill="${c.dk('#b9c2da')}"/>`
    + stwP(`M14 ${cT + 6}l4 -9h44l4 9z`, c.dk('#cfe9f2'), .4) + cols.map((col, i) => `<ellipse cx="${21 + i * 7.6}" cy="${cT + 1.6}" rx="3" ry="1.4" fill="${c.dk(col)}"/><rect x="${18 + i * 7.6}" y="${cT + 1.6}" width="6" height="3" fill="${c.dk('#fbf6ea')}"/>`).join('')
    + `<path d="M18.4 ${cT - 2.4}h43" stroke="${c.dk(c.paper)}" stroke-width=".7" opacity=".7"/>`
    + (shut ? stwPut('coinbox', 58, cT - 3 - 7.2, 8) : '');
  return {bg, fg, hot: [{x: 11, y: cT - 4, w: 58, h: 24, label: '看看今天的口味'}, {x: 5, y: wy - 57, w: 36, h: 26, label: '看牆上的菜單'}],
    spot: spot([[78, .36], [52, .62], [86, .86], [14, .88]]), clerk: [40, cT + 9], box: shut ? [62, cT - 14] : null, light: [56, wy - 40]};
}
const S2_SCENE = {book: s2BookScene, flower: s2FlowerScene, ice: s2IceScene};
{ const prev = stwScene; stwScene = function(s, c, H, wy){ return S2_SCENE[s] ? S2_SCENE[s](c, H, wy) : prev.apply(this, arguments); }; }

/* ---------- 菜單和買東西 ---------- */
const s2BookIc = b => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3.5h11a1.5 1.5 0 0 1 1.5 1.5v14.5H7.5A1.5 1.5 0 0 1 6 18z" fill="${b.c}" stroke="${b.d}" stroke-width="1.4"/><path d="M6 18a1.5 1.5 0 0 1 1.5-1.5h11" fill="none" stroke="${b.d}" stroke-width="1.4"/><path d="M9.5 7.5h6M9.5 10h4" stroke="#fff" stroke-width="1.4" stroke-linecap="round"/></svg>`;
const s2Buy = (id, p, label) => `<button type="button" class="btn y sm" data-stwbuy="${id}" aria-label="${label}，${p} 枚幣">${COIN}${p}</button>`;
const s2Who = ds => (ds.length ? `<p class="stw-who">${andJoin(ds.map(d => DOLL_NAME[d]))}在這裡</p>` : '');
const s2Hash = t => { let h = 0; for (const ch of t) h = (h * 31 + ch.charCodeAt(0)) % 9973; return h; };
const s2HasStudy = () => !!(home && home.study);
function s2BookPanel(ds){
  const own = s2Books(), out = S2_BOOKS.filter(s2BookOut), left = out.filter(b => !own.includes(b.id));
  const soon = S2_BOOKS.find(b => !s2BookOut(b)), soonTx = soon ? `下一本新書《${soon.name}》${+soon.at.slice(5, 7)} 月 ${+soon.at.slice(8)} 日到。` : '';
  const rec = left.length ? left[s2Hash(todayStr() + 'bk') % left.length] : null;
  const li = b => `<li${own.includes(b.id) ? ' class="got"' : ''}>${s2BookIc(b)}<b>${b.name}</b>${own.includes(b.id) ? '<small class="stw-full">有了</small>' : s2Buy(b.id, S2_BOOK_P, '買一本' + b.name)}</li>`;
  return `${s2Who(ds)}${rec ? `<div class="stw-rec">${s2BookIc(rec)}<span><small>今天的推薦</small><b>${rec.name}</b></span>${s2Buy(rec.id, S2_BOOK_P, '買一本' + rec.name)}</div>` : ''}
    <ul class="stw-menu g2">${out.filter(b => b !== rec).map(li).join('')}</ul>
    <p class="bk-note">${soonTx}${!left.length ? (soon ? '架上的書你都有了。' : '店裡的書都買齊了，書房的書架滿滿的。') : `買的書放到書房牆上的書架，一本一本變多，點書架就能讀。${s2HasStudy() ? '' : '還沒有書房的話先收著，開了書房就擺上去。'}`}有 ${own.length}／${out.length} 本。</p>`;
}
{ const prev = stwPanel; stwPanel = function(s, ds, trip){ return s === 'book' ? s2BookPanel(ds) : prev.apply(this, arguments); }; }
const s2Pay = p => { if (S.coins < p){ toast(`還差 ${p - S.coins} 枚幣`); return false; } S.coins -= p; return true; };
function s2BuyBook(id){
  const b = S2_BOOK_N[id], own = s2Books(); if (!b) return;
  if (own.includes(id)){ toast(`《${b.name}》已經有了`); return; }
  if (!s2BookOut(b)) return;
  if (!s2Pay(S2_BOOK_P)) return;
  own.push(id);
  save(); stwAfterBuy();
  toast(`買了《${b.name}》，${s2HasStudy() ? '放到書房的書架上了，點書架就能讀' : '先收著，開了書房就擺上去'}`);
  const ds = stwInDolls('book'); if (ds.length){ const d = ds.includes('snoopy') ? 'snoopy' : ds[0]; stwSays(d, S2_READ_D[d] && Math.random() < .6 ? S2_READ_D[d] : S2_READ[Math.floor(Math.random() * S2_READ.length)]); }
}
/* 花店：今天的種子（花園還沒有的花，每天挑 3 種，5 枚，買了花園就多一種可以種）、花的營養液（2 枚，一天一次，花園裡還在長的花都快 2 小時） */
const S2_SEED_P = 5, S2_FZ_P = 2, S2_FZ_H = 2;
const s2Yard = () => (S.yard && Array.isArray(S.yard.kinds) && Array.isArray(S.yard.bed) ? S.yard : null);
function s2SeedsToday(){
  const y = s2Yard(); if (!y) return [];
  const left = Object.keys(YD_FLOWERS).filter(k => !y.kinds.includes(k));
  return left.map(k => [k, s2Hash(todayStr() + k)]).sort((a, b) => a[1] - b[1]).slice(0, 3).map(a => a[0]);
}
const s2Growing = () => { const y = s2Yard(); return y ? y.bed.filter(b => b && ydStage(b) < 3).length : 0; };
const S2_SNIFF = ['湊過去聞了好久', '打了一個小噴嚏', '指著最粉紅的那一桶', '說想要種在花園'];
const S2_SNIFF_D = {dog: '把鼻子埋進花桶裡，聞得好開心', nyanko: '說這桶的顏色還可以', sloth: '看著花發呆，慢慢眨眼'};
function s2FlowerPanel(ds){
  const y = s2Yard(), seeds = s2SeedsToday(), st = stwData(), used = st.fz === todayStr(), grow = s2Growing();
  const sv = k => ydFlowerSVG(k, 3).replace('<svg ', '<svg aria-hidden="true" ');
  return `${s2Who(ds)}<div class="al-sec">今天的種子</div>
    ${seeds.length ? `<ul class="stw-menu">${seeds.map(k => `<li class="s2-seed">${sv(k)}<span class="stw-bt"><b>${YD_FLOWERS[k].name}的種子</b><small>買了花園就多一種花可以種</small></span>${s2Buy('seed.' + k, S2_SEED_P, '買' + YD_FLOWERS[k].name + '的種子')}</li>`).join('')}</ul>`
      : `<p class="bk-note">${y ? '花園的 12 種花都有了，店裡的種子你都種過了。' : '花園還沒準備好。'}</p>`}
    <div class="al-sec">照顧花園</div>
    <ul class="stw-menu"><li><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 3h6v3l2 3v11a1.5 1.5 0 0 1-1.5 1.5h-7A1.5 1.5 0 0 1 7 20V9l2-3z" fill="#a8e0b0" stroke="#4c9a78" stroke-width="1.4"/><path d="M9 6h6" stroke="#4c9a78" stroke-width="1.4"/><path d="M10 13.5c1.2-1.4 2.8-1.4 4 0M10 16.5c1.2-1.4 2.8-1.4 4 0" stroke="#fff" stroke-width="1.3" fill="none" stroke-linecap="round"/></svg>
      <span class="stw-bt"><b>花的營養液</b><small>${used ? '今天倒過了，明天再來' : grow ? `花園裡還在長的 ${grow} 朵都快 ${S2_FZ_H} 小時，一天一次` : '花園裡現在沒有在長的花'}</small></span>${used || !grow ? '<small class="stw-full">今天不用</small>' : s2Buy('fz', S2_FZ_P, '買花的營養液')}</li></ul>
    <p class="bk-note">種花還是在花園點空的花圃。花不會枯，慢慢長就好。</p>`;
}
function s2BuyFlower(id){
  const y = s2Yard(); if (!y){ toast('花園還沒準備好'); return; }
  const ds = stwInDolls('flower'), say = () => { if (ds.length){ const d = ds.includes('dog') ? 'dog' : ds[0]; stwSays(d, S2_SNIFF_D[d] && Math.random() < .6 ? S2_SNIFF_D[d] : S2_SNIFF[Math.floor(Math.random() * S2_SNIFF.length)]); } };
  if (id.startsWith('seed.')){
    const k = id.slice(5);
    if (!YD_FLOWERS[k] || y.kinds.includes(k)){ toast('這種花花園已經有了'); return; }
    if (!s2SeedsToday().includes(k)){ toast('今天店裡沒有這種種子'); return; }
    if (!s2Pay(S2_SEED_P)) return;
    y.kinds.push(k);
    save(); stwAfterBuy(); say();
    toast(`買了${YD_FLOWERS[k].name}的種子，花園多一種花可以種`);
    return;
  }
  if (id === 'fz'){
    const st = stwData(), t = todayStr();
    if (st.fz === t){ toast('今天倒過營養液了'); return; }
    const grow = y.bed.filter(b => b && ydStage(b) < 3); if (!grow.length){ toast('花園裡現在沒有在長的花'); return; }
    if (!s2Pay(S2_FZ_P)) return;
    grow.forEach(b => { b.t -= S2_FZ_H * YD_H; });
    st.fz = t;
    const open = grow.filter(b => ydStage(b) === 3).length;
    save(); stwAfterBuy(); say();
    toast(open ? `倒了營養液，花園有 ${open} 朵開花了` : `倒了營養液，花園的 ${grow.length} 朵花長快一點了`);
  }
}

/* 冰淇淋店：六種口味，香草 1 枚、其他 2 枚，每天一種「今天的口味」。在店裡吃：帶娃娃來就是牠吃（吃飽飽，js/food.js），沒帶就是你吃 */
const S2_ICE = [
  {id: 'vanilla', name: '香草', p: 1, c: '#fff3c4'},
  {id: 'berry', name: '草莓', p: 2, c: '#f6a6c1'},
  {id: 'choco', name: '巧克力', p: 2, c: '#8a5a45'},
  {id: 'matcha', name: '抹茶', p: 2, c: '#a8d08a'},
  {id: 'mango', name: '芒果', p: 2, c: '#ffc94a'},
  {id: 'taro', name: '芋頭', p: 2, c: '#c9b5e6'},
  // 1203-130：每一季多一種季節口味（m：哪幾個月有，0 是 1 月）
  {id: 'yam', name: '烤地瓜', p: 2, c: '#e8a86a', m: [11, 0, 1], sz: '冬天'},
  {id: 'sakura', name: '櫻花', p: 2, c: '#ffc4d6', m: [2, 3, 4], sz: '春天'},
  {id: 'melon', name: '西瓜', p: 2, c: '#ff8a8a', m: [5, 6, 7], sz: '夏天'},
  {id: 'chestnut', name: '栗子', p: 2, c: '#c4935e', m: [8, 9, 10], sz: '秋天'},
];
const s2IceOn = x => !x.m || x.m.includes(new Date().getMonth());   // 這個月有沒有賣
const s2IceNow = () => S2_ICE.filter(s2IceOn);
const S2_ICE_N = Object.fromEntries(S2_ICE.map(x => [x.id, x]));
if (typeof FED_FX === 'object') Object.assign(FED_FX, {'i.vanilla': 'spa', 'i.berry': 'spe', 'i.choco': 'atk', 'i.matcha': 'spd', 'i.mango': 'spe', 'i.taro': 'def', 'i.yam': 'def', 'i.sakura': 'spa', 'i.melon': 'spe', 'i.chestnut': 'atk'});
if (typeof fedName === 'function'){ const prev = fedName; fedName = function(key){ const [src, id] = String(key).split('.'); return src === 'i' ? (S2_ICE_N[id] ? S2_ICE_N[id].name + '冰淇淋' : '') : prev.apply(this, arguments); }; }
const s2IceToday = () => { const l = s2IceNow(); return l[s2Hash(todayStr() + 'ice') % l.length]; };
const s2Cold = () => [11, 0, 1].includes(new Date().getMonth());   // 冬天（12～2 月）
const S2_LICK = ['一口咬下去，冰到眼睛瞇起來', '舔得好認真，滴到手上了', '吃得嘴邊一圈', '慢慢吃，捨不得吃完'];
const S2_LICK_D = {platy: '一口吃掉一半，還想再來一支', egg: '吃一口就躺下來，冰淇淋快融化了', moodeng: '吃完跳了好幾下！！', nyanko: '說這個口味勉強可以'};
const S2_LICK_COLD = ['好冰！牙齒在發抖', '冬天吃冰淇淋，縮成一團'];
const s2IceIc = col => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 22l-4.6-10h9.2z" fill="#e0a85a" stroke="#c98f56" stroke-width="1.2" stroke-linejoin="round"/><circle cx="12" cy="9.5" r="5" fill="${col}" stroke="${ydMix(col, '#23264a', .25)}" stroke-width="1.2"/></svg>`;
function s2IcePanel(ds){
  const r = s2IceToday();
  return `${s2Who(ds)}<div class="stw-rec">${s2IceIc(r.c)}<span><small>今天的口味</small><b>${r.name}</b></span>${s2Buy(r.id, r.p, '買一支' + r.name + '冰淇淋')}</div>
    <ul class="stw-menu g2">${s2IceNow().filter(x => x !== r).map(x => `<li${x.sz ? ' class="sz"' : ''}>${s2IceIc(x.c)}<b>${x.name}${x.sz ? `<small>${x.sz}限定</small>` : ''}</b>${s2Buy(x.id, x.p, '買一支' + x.name + '冰淇淋')}</li>`).join('')}</ul>
    <p class="bk-note">在店裡吃。帶娃娃來，就是牠吃。${s2Cold() ? '冬天也開，吃完記得喝點熱的。' : ''}</p>`;
}
function s2BuyIce(id){
  const x = S2_ICE_N[id]; if (!x || !s2IceOn(x) || !s2Pay(x.p)) return;
  const st = stwData(); st.ic = (Number.isInteger(st.ic) ? st.ic : 0) + 1;
  const ds = stwInDolls('ice'), d = stwWith()[0] || ds[Math.floor(Math.random() * ds.length)];
  save(); stwAfterBuy();
  if (d && typeof fedSet === 'function'){ fedSet(d, 'i.' + x.id, '', x.id === s2IceToday().id ? 2 : 1); save(); }
  if (d){ stwSays(d, s2Cold() && Math.random() < .4 ? S2_LICK_COLD[Math.floor(Math.random() * 2)] : S2_LICK_D[d] && Math.random() < .5 ? S2_LICK_D[d] : S2_LICK[Math.floor(Math.random() * S2_LICK.length)]); toast(`${DOLL_NAME[d]}吃了一支${x.name}冰淇淋`); }
  else toast(`買了一支${x.name}冰淇淋，坐在窗邊慢慢吃完了`);
}
{ const prev = stwPanel; stwPanel = function(s, ds, trip){ return s === 'flower' ? s2FlowerPanel(ds) : s === 'ice' ? s2IcePanel(ds) : prev.apply(this, arguments); }; }
const S2_BUY = {book: s2BuyBook, flower: s2BuyFlower, ice: s2BuyIce};
{ const prev = stwBuy; stwBuy = function(id){ return S2_BUY[stwIn] ? S2_BUY[stwIn](id) : prev.apply(this, arguments); }; }

/* ---------- 夜市（企劃第六節第二期「夜市」） ----------
   - 第二段最後面一塊空地，三個小攤：雞蛋糕、糖葫蘆、烤玉米（各 2 枚，帶來的娃娃當場吃，算一次吃東西：nm.* 三種）。
   - 晚上 6 點到 11 點開（11 點以後跟其他店一樣大家睡了，stwShut）。白天和半夜攤子蓋著帆布、燈籠不亮，菜單寫幾點開。
   - 沒有店員（攤子是夜市的人顧的）；娃娃自己出門只有開的時候會去，三成機會；你也可以白天帶牠去，牠就在空地等。
   - 常客卡一樣蓋（蓋滿送夜市的燈籠串）。朋友的娃娃不來夜市（朋友的行程只排到晚上 10 點半，店也不同）。
   - 存檔：S.album.street.nm = 在夜市買過幾次。 */
const S2_NM_OPEN = 18, S2_NM_CLOSE = 23;
const s2NightOpen = () => { const h = new Date().getHours(); return h >= S2_NM_OPEN && h < S2_NM_CLOSE && !stwShut(); };
const S2_NM = [
  {id: 'egg', name: '雞蛋糕', p: 2, fx: 'def', say: ['一口一個，燙燙的', '小小一顆，吃了好幾個']},
  {id: 'tang', name: '糖葫蘆', p: 2, fx: 'spe', say: ['咬下去喀滋一聲', '糖衣黏在嘴邊了']},
  {id: 'corn', name: '烤玉米', p: 2, fx: 'atk', say: ['啃得好認真，一排一排吃', '醬香醬香的，好好吃']},
  // 1203-130：今晚限定的攤子，每天晚上換一種（sp）。三個固定的攤子照舊畫在前三個位置
  {id: 'cotton', sp: 1, name: '棉花糖', p: 3, fx: 'spa', tip: '比臉還大一團', say: ['整張臉埋進去了', '吃到鼻子黏黏的']},
  {id: 'qq', sp: 1, name: '地瓜球', p: 3, fx: 'def', tip: '外面脆脆，裡面QQ', say: ['一顆一顆數著吃', '咬下去是空心的！']},
  {id: 'tako', sp: 1, name: '章魚燒', p: 3, fx: 'atk', tip: '上面的柴魚片會跳舞', say: ['燙到在原地跳', '盯著柴魚片看它動']},
  {id: 'boba', sp: 1, name: '珍珠奶茶', p: 3, fx: 'spd', tip: '大杯的，珍珠沉在底下', say: ['吸得好用力，臉頰都凹進去了', '最後一顆珍珠吸不上來']},
];
const s2NmSp = () => { const l = S2_NM.filter(x => x.sp); return l[s2Hash(todayStr() + 'nm') % l.length]; };   // 今晚是哪一攤
const S2_NM_N = Object.fromEntries(S2_NM.map(x => [x.id, x]));
if (typeof FED_FX === 'object') S2_NM.forEach(x => { FED_FX['nm.' + x.id] = x.fx; });
if (typeof fedName === 'function'){ const prev = fedName; fedName = function(key){ const [src, id] = String(key).split('.'); return src === 'nm' ? (S2_NM_N[id] ? S2_NM_N[id].name : '') : prev.apply(this, arguments); }; }
S2_HI.night = ['夜市開了，慢慢逛', '要不要來一串糖葫蘆？'];
Object.assign(STW_HI, {night: S2_HI.night});
// 三種小吃的樣子（單位 24）
const S2_NM_IC = {
  egg: '<ellipse cx="8" cy="15" rx="4.6" ry="3.6" fill="#ffcf7a" stroke="#c98f56" stroke-width="1.2"/><ellipse cx="16" cy="15" rx="4.6" ry="3.6" fill="#ffcf7a" stroke="#c98f56" stroke-width="1.2"/><ellipse cx="12" cy="9.4" rx="4.6" ry="3.6" fill="#ffd98f" stroke="#c98f56" stroke-width="1.2"/><path d="M6.4 14.4q1.6-1 3.2 0M14.4 14.4q1.6-1 3.2 0M10.4 8.8q1.6-1 3.2 0" fill="none" stroke="#e0a85a" stroke-width=".9"/>',
  tang: '<path d="M12 22V3" stroke="#c9a36a" stroke-width="1.6" stroke-linecap="round"/>' + [5.6, 10.4, 15.2].map(y => `<circle cx="12" cy="${y}" r="3.4" fill="#f0505a" stroke="#b83a44" stroke-width="1.1"/><circle cx="10.8" cy="${y - 1.2}" r=".9" fill="#fff" opacity=".85"/>`).join(''),
  corn: '<path d="M7 21q-3-9 2-17q2 8 3 17z" fill="#8fd08a" stroke="#4c9a5e" stroke-width="1.1" stroke-linejoin="round"/><path d="M12 4q5 1 5 8t-5 9q-4-1-4-9t4-8z" fill="#ffd34e" stroke="#d99a1c" stroke-width="1.1"/><path d="M9.6 9h5M9.4 12.4h5.4M9.6 15.8h5M12 5v15" stroke="#e0a83a" stroke-width=".8"/><path d="M17 21q3-9-1.4-16" fill="none" stroke="#4c9a5e" stroke-width="1.1"/>',
};
Object.assign(S2_NM_IC, {
  cotton: '<path d="M12 22V13" stroke="#c9a36a" stroke-width="1.6" stroke-linecap="round"/><path d="M6.5 11a4 4 0 0 1 2.4-6.2a4 4 0 0 1 6.4-.2a4 4 0 0 1 2.2 6.6a4.4 4.4 0 0 1-5.5 2.6a4.4 4.4 0 0 1-5.5-2.8z" fill="#ffc4dc" stroke="#e58aae" stroke-width="1.1" stroke-linejoin="round"/><circle cx="9.6" cy="7.6" r="1.2" fill="#fff" opacity=".8"/>',
  qq: '<path d="M5 9h14l-2 12H7z" fill="#fff6ea" stroke="#c98f56" stroke-width="1.1" stroke-linejoin="round"/>' + [[9, 8, 2.8], [14, 7.4, 2.8], [11.6, 4.4, 2.6]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#f2b24c" stroke="#c98f56" stroke-width="1"/><circle cx="${x - .8}" cy="${y - .9}" r=".7" fill="#fff" opacity=".7"/>`).join(''),
  tako: '<path d="M3.5 13h17l-1.6 7H5.1z" fill="#d8b884" stroke="#a8814a" stroke-width="1.1" stroke-linejoin="round"/>' + [7, 12, 17].map(x => `<circle cx="${x}" cy="11.4" r="3" fill="#d9944a" stroke="#a86a32" stroke-width="1"/><path d="M${x - 1.8} 10.4q1.8 -1.2 3.6 0" stroke="#5a3a2a" stroke-width=".9" fill="none"/>`).join('') + '<path d="M9 7.4l1.6-1.4M13.4 7.2l1.2-1.8" stroke="#e8c49a" stroke-width="1.2" stroke-linecap="round"/>',
  boba: '<path d="M14 2.5l-1.2 5" stroke="#f0505a" stroke-width="1.6" stroke-linecap="round"/><path d="M6.5 7.5h11l-1.4 13.5a1.4 1.4 0 0 1-1.4 1.2H9.3a1.4 1.4 0 0 1-1.4-1.2z" fill="#e8c9a0" stroke="#a8814a" stroke-width="1.1" stroke-linejoin="round"/><path d="M6.3 7.5h11.4" stroke="#a8814a" stroke-width="1.4"/>' + [[9.4, 19], [12, 19.6], [14.6, 19], [10.6, 16.8], [13.4, 16.8]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.2" fill="#4a3228"/>`).join(''),
});
const s2NmIc = id => `<svg viewBox="0 0 24 24" aria-hidden="true">${S2_NM_IC[id]}</svg>`;
// 燈籠串：從 (x0, y) 到 (x1, y)，中間垂下 sag，n 顆
function s2Lanterns(x0, x1, y, sag, n, k, on, c){
  let s = `<path d="M${x0} ${y}Q${(x0 + x1) / 2} ${y + sag * 2} ${x1} ${y}" fill="none" stroke="${c.dk('#7a4a32')}" stroke-width="${.5 * k}"/>`;
  for (let i = 0; i < n; i++){
    const t = (i + .5) / n, x = x0 + (x1 - x0) * t, yy = y + sag * 4 * t * (1 - t), col = i % 2 ? '#ffb36b' : '#ff7a6a';
    s += `<ellipse cx="${x.toFixed(2)}" cy="${(yy + 2.6 * k).toFixed(2)}" rx="${(1.9 * k).toFixed(2)}" ry="${(2.3 * k).toFixed(2)}" fill="${on ? col : c.dk(ydMix(col, '#8a8a9a', .45))}"/>`
      + (on && c.dark ? `<ellipse cx="${x.toFixed(2)}" cy="${(yy + 2.8 * k).toFixed(2)}" rx="${(.9 * k).toFixed(2)}" ry="${(1.3 * k).toFixed(2)}" fill="#fff3c4" opacity=".75"/>` : '')
      + `<rect x="${(x - 1.1 * k).toFixed(2)}" y="${(yy + .2 * k).toFixed(2)}" width="${(2.2 * k).toFixed(2)}" height="${(.5 * k).toFixed(2)}" fill="${c.dk('#7a4a32')}"/>`;
  }
  return s;
}
// 一個小攤：棚子＋櫃台，開的時候櫃台上擺吃的；收的時候蓋帆布
const S2_NM_AWN = [['#ff7a6a', '#fff6ea'], ['#ffc94a', '#fff6ea'], ['#7fb7e6', '#fff6ea']];
function s2Stall(x, y, w, i, on, c, k = 1){
  const [a, b] = S2_NM_AWN[i], post = c.dk('#8a6a4a'), h = 14 * k;
  let s = stwR(x + .6 * k, y, 1.4 * k, h + 6 * k, .6, post) + stwR(x + w - 2 * k, y, 1.4 * k, h + 6 * k, .6, post)
    + stwR(x, y + h, w, 8 * k, 1.2, c.dk('#c98f56')) + `<rect x="${x}" y="${y + h + 2.4 * k}" width="${w}" height="${.6 * k}" fill="${c.dk('#a8703f')}"/>`;
  if (on){
    const id = S2_NM[i].id;
    s += stwAwn(x - .5, y - 1, w + 1, a, b, c);
    s += `<svg x="${x + w / 2 - 5 * k}" y="${y + h - 9 * k}" width="${10 * k}" height="${10 * k}" viewBox="0 0 24 24">${S2_NM_IC[id]}</svg>`
      + `<svg x="${x + 2 * k}" y="${y + h - 6 * k}" width="${6.4 * k}" height="${6.4 * k}" viewBox="0 0 24 24">${S2_NM_IC[id]}</svg>`
      + `<svg x="${x + w - 8.4 * k}" y="${y + h - 6 * k}" width="${6.4 * k}" height="${6.4 * k}" viewBox="0 0 24 24">${S2_NM_IC[id]}</svg>`;
  } else {
    s += stwP(`M${x - 1} ${y + 2 * k}Q${x + w / 2} ${y - 3 * k} ${x + w + 1} ${y + 2 * k}L${x + w + 2} ${y + h + 7 * k}H${x - 2}z`, c.dk('#a9b4cc'), .5)
      + `<path d="M${x + w * .3} ${y}v${h + 6 * k}M${x + w * .7} ${y}v${h + 6 * k}" stroke="${c.dk('#7f8aa6')}" stroke-width="${.5 * k}"/>`;
  }
  return s;
}
// 街上的門面：兩支竹竿掛一串燈籠，上面一塊招牌（月亮和星星），下面三個小攤
function s2NightF(cx, c){
  const L = cx - 50, on = s2NightOpen(), pole = c.dk('#c9a36a');
  let s = stwR(L, 38, 2.4, 44, 1, pole) + stwR(L + 97.6, 38, 2.4, 44, 1, pole)
    + stwR(cx - 13, 30, 26, 10, 2.4, c.dk('#5a3e6e')) + `<path d="M${cx - 6} 32.4a3.2 3.2 0 1 0 2.4 5.2a2.6 2.6 0 0 1 -2.4 -5.2z" fill="${c.dk('#ffd66b')}"/>`
    + [[cx + 1, 34], [cx + 5, 36.6], [cx + 8.6, 33.6]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r=".9" fill="${c.dk('#ffd66b')}"/>`).join('')
    + `<path d="M${cx - 10} 40V44M${cx + 10} 40V44" stroke="${pole}" stroke-width=".8"/>`
    + s2Lanterns(L + 1, L + 99, 42, 4, 9, 1, on, c);
  [0, 1, 2].forEach(i => { s += s2Stall(L + 5 + i * 31, 58, 27, i, on, c); });
  if (!on) s += stwR(cx - 7, 73, 14, 9, 1.4, c.dk('#fff6ea')) + `<path d="M${cx - 4} 75.6h8M${cx - 4} 78.4h5" stroke="${c.dk('#8a6a4a')}" stroke-width=".8"/>`;
  return s;
}
S2_ART.night = s2NightF;
// 夜市裡：天空、遠遠的房子、燈籠、三個小攤；收的時候帆布蓋著、立一塊「晚上 6 點才開」
function s2NightScene(c, H, wy){
  const on = s2NightOpen(), F = H - wy, fy = f => wy + F * f, spot = l => l.map(([x, f]) => [x, fy(f)]);
  let bg = `<rect width="100" height="${H}" fill="${c.sky}"/>`;
  if (c.dark) bg += Array.from({length: 14}, (_, i) => `<circle cx="${(i * 37 + 9) % 100}" cy="${(i * 23 + 5) % Math.max(10, wy - 40)}" r="${i % 3 ? .35 : .6}" fill="${c.sun}" opacity=".8"/>`).join('');
  const far = ydMix(c.sky, c.ink, c.dark ? .35 : .22);
  bg += [[0, 22, 30], [20, 16, 22], [34, 24, 34], [56, 18, 26], [72, 28, 30], [90, 12, 24]].map(([x, w, h]) => `<rect x="${x}" y="${wy - h}" width="${w}" height="${h}" fill="${far}"/>`).join('')
    + [[6, 18], [40, 14], [76, 20]].map(([x, h]) => `<rect x="${x}" y="${wy - h}" width="3" height="3" fill="${c.dark ? c.sun : ydMix(far, c.paper, .3)}" opacity="${c.dark ? .8 : .6}"/>`).join('')
    + `<rect y="${wy}" width="100" height="${F + 1}" fill="${c.dk('#d8c6ac')}"/>` + s2Rows(c.dk('#d8c6ac'), F, wy, c)
    + s2Lanterns(-2, 102, wy - 46, 5, 11, 1.4, on, c);
  const sy = wy - 30;
  [0, 1, 2].forEach(i => { bg += s2Stall(3 + i * 33, sy, 28, i, on, c, 1.3); });
  const html = on ? '' : `<span class="stw-note" style="left:50%;top:${(fy(.3) / H * 100).toFixed(2)}%">${stwShut() ? '夜市收攤了，明天晚上再來' : `晚上 ${S2_NM_OPEN - 12} 點才開`}</span>`;
  return {bg, fg: '', html, hot: [0, 1, 2].map(i => ({x: 3 + i * 33, y: sy - 2, w: 28, h: 34, label: on ? `看看${S2_NM[i].name}的攤子` : '看夜市幾點開'})),
    spot: spot([[18, .42], [50, .5], [82, .42], [34, .82], [68, .84]])};
}
S2_SCENE.night = s2NightScene;
function s2NightPanel(ds){
  if (!s2NightOpen()) return `${s2Who(ds)}<p class="bk-note">${stwShut() ? '夜市收攤了，大家都回家睡了。' : `夜市晚上 ${S2_NM_OPEN - 12} 點到 ${S2_NM_CLOSE - 12} 點才開，現在攤子還蓋著帆布。`}</p>`;
  const sp = s2NmSp();
  return `${s2Who(ds)}<div class="stw-rec">${s2NmIc(sp.id)}<span><small>今晚限定</small><b>${sp.name}</b></span>${s2Buy(sp.id, sp.p, '買' + sp.name)}</div>
    <ul class="stw-menu">${S2_NM.filter(x => !x.sp).map(x => `<li>${s2NmIc(x.id)}<span class="stw-bt"><b>${x.name}</b><small>${['熱熱的，一包好幾顆', '一串三顆，酸酸甜甜', '刷了醬烤的'][S2_NM.indexOf(x)]}</small></span>${s2Buy(x.id, x.p, '買' + x.name)}</li>`).join('')}</ul>
    <p class="bk-note">今晚限定的攤子每天晚上換一種：${S2_NM.filter(x => x.sp).map(x => x.name).join('、')}。</p>
    <p class="bk-note">在夜市吃。帶娃娃來，就是牠吃。</p>`;
}
function s2BuyNight(id){
  const x = S2_NM_N[id]; if (!x) return;
  if (!s2NightOpen()){ toast('夜市還沒開'); return; }
  if (x.sp && x !== s2NmSp()) return;
  if (!s2Pay(x.p)) return;
  const st = stwData(); st.nm = (Number.isInteger(st.nm) ? st.nm : 0) + 1;
  const ds = stwInDolls('night'), d = stwWith()[0] || ds[Math.floor(Math.random() * ds.length)];
  save(); stwAfterBuy();
  if (d && typeof fedSet === 'function'){ fedSet(d, 'nm.' + x.id, '', 1); save(); }
  if (d){ stwSays(d, x.say[Math.floor(Math.random() * x.say.length)]); toast(`${DOLL_NAME[d]}吃了${x.name}`); }
  else toast(`買了${x.name}，邊走邊吃`);
}
{ const prev = stwPanel; stwPanel = function(s, ds){ return s === 'night' ? s2NightPanel(ds) : prev.apply(this, arguments); }; }
S2_BUY.night = s2BuyNight;
// 收攤時 street.js 會寫「晚上沒人顧店，自己拿」：夜市不是那樣，拿掉
{ const prev = stwInPaint; stwInPaint = function(){ prev.apply(this, arguments); if (stwIn === 'night') $('#stw').querySelectorAll('.stw-card .stw-ck').forEach(e => { if (/沒人顧店/.test(e.textContent)) e.remove(); }); }; }
// 娃娃自己出門：夜市開的時候三成去夜市；沒開不會去
{ const prev = stwGoOut; stwGoOut = function(d, s){ if (!s && s2NightOpen() && Math.random() < .3) s = 'night'; return prev.call(this, d, s); }; }
// 開市、收攤的那一刻：街和夜市裡重畫一次（街的重畫只看天色，6 點、11 點不一定剛好換）
let s2NmWas = s2NightOpen();
{ const prev = stwTick; stwTick = function(){ const r = prev.apply(this, arguments);
  try { const now = s2NightOpen(); if (now !== s2NmWas){ s2NmWas = now; if (stwOpenNow()){ stwPaint(); if (stwIn === 'night') stwInPaint(); } } } catch (e) {}
  return r; }; }

/* ---------- 書房牆上的書架：書店買的書（畫在原本的書架上面，空的位置一本一本放） ----------
   原本的書架是 120×64：上層底在 y=24、下層底在 y=56。直的放在空的地方，放滿了橫著疊在下層的白盒子上和上層時鐘右邊。 */
const S2_SLOT = [[48, 24, 17], [70, 24, 18], [76.5, 24, 16], [83, 24, 15], [44, 56, 16], [50.5, 56, 15], [88.5, 56, 15], [94.5, 56, 14],
  [14, 44, 24, 'l'], [16, 41.2, 21, 'l'], [106, 24, 10, 'l'], [107, 21.2, 9, 'l'],
  [17, 38.4, 19, 'l'], [18.5, 35.6, 16, 'l'], [106.5, 18.4, 8.4, 'l'], [107.2, 15.6, 7.2, 'l'],   // 1203-130：多 4 個橫的，往上疊
  [19.5, 32.8, 14, 'l'], [20.5, 30, 12, 'l'], [107.6, 12.8, 6.4, 'l'], [106.8, 10, 7.6, 'l']];   // 再多就兩堆再疊高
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
  // 12/19 起點了打開「書架上的書」可以讀（js/s2read.js）；還有沒看完的書，右上角一個粉紅點
  const rd = !VISIT && typeof s2ShelfOpen === 'function';   // 去朋友家照舊只是畫
  const el = document.createElement(rd ? 'button' : 'div');
  el.className = 'fx st-bk';
  if (rd) el.type = 'button'; else el.setAttribute('aria-hidden', 'true');
  const un = rd ? s2Unread().length : 0;
  el.setAttribute('aria-label', `書架上的書，${ids.length} 本${un ? `，${un} 本還沒看` : ''}`);
  el.setAttribute('style', 'left:22%;width:20%;top:calc(var(--wh,52%)*.5)');
  el.innerHTML = (typeof stPz === 'function' ? stPz(s2ShelfSVG(ids), 'st-bk-' + ids.join('.')) : s2ShelfSVG(ids)) + `<i class="st-new ph-no ${un ? 'on' : ''}"></i>`;
  if (rd) el.addEventListener('click', s2ShelfOpen); else el.removeAttribute('aria-label');
  const sh = room.querySelector('.st-shelf');
  if (sh && sh.nextSibling) room.insertBefore(el, sh.nextSibling); else room.appendChild(el);
}
if (typeof fixPaint === 'function'){ const fp = fixPaint; fixPaint = function(){ fp.apply(this, arguments); try { s2ShelfPaint(); } catch (e) { console.info('[stw2] 書架', e); } }; }

/* ---------- 出門地圖：車站右下多一條小路到第二段的店 ---------- */
const S2_OM = {book: [224, 174], flower: [254, 194], ice: [286, 214], night: [192, 212]};   // 夜市在書店左下，另外一條小路   // 地圖上站的地方（店的地面中間）
const S2_OM_K = .5;
if (typeof omArt === 'function'){ const prev = omArt; omArt = function(c){
    const s = prev.apply(this, arguments), j = s.lastIndexOf('</svg>');
    const pts = [[254, 118], ...S2_LIST.filter(k => S2_OM[k] && k !== 'night').map(k => [S2_OM[k][0] + 4, S2_OM[k][1] + 4])], road = c.path || ydMix(c.sand, c.paper, .3);
    let a = `<path d="${omCurve(pts)}" fill="none" stroke="${road}" stroke-width="6" stroke-linecap="round"/>`
      + `<path d="${omCurve([[S2_OM.book[0] + 4, S2_OM.book[1] + 4], [206, 196], [S2_OM.night[0] + 4, S2_OM.night[1] + 2]])}" fill="none" stroke="${road}" stroke-width="4" stroke-linecap="round"/>`;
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

/* ---------- 常客卡（企劃第四節「去同一間店幾次蓋一個章，蓋滿有小獎勵」、第三節「每間店集滿常客卡送一件那間店的招牌家具」） ----------
   - 哪幾間：咖啡店、麵包店、書店、花店、冰淇淋店、夜市（火腿的小店本來就是賣家具的，車站和聖誕市集不算）。
   - 怎麼蓋：在那間店買了東西（幣有變少）就蓋一個章，一間店一天最多一個。晚上沒人顧店、自己投錢也算。
   - 蓋滿 6 個：第一次送那間店的招牌家具（放進收納架，擺不擺自己決定）；之後每蓋滿一張送 5 枚幣，卡換新的。
   - 招牌家具 gift: 1，不進扭蛋、小店不賣（js/rarity.js furnClawable、js/shop.js 本來就擋 gift）。家具收藏的來源寫「常客」。
   - 存檔：S.album.street.cc = {店: {n: 這張蓋了幾個, d: 最後一次蓋章的日期, k: 蓋滿過幾張}}。兩台合併取蓋得多的那一份。 */
const S2_CC_N = 6, S2_CC_COIN = 5;
const S2_CC = {cafe: 's2_coffee', bakery: 's2_breadcase', book: 's2_bookcart', flower: 's2_flowerstand', ice: 's2_icecart', night: 's2_lanterns'};
const s2Id = {dk: x => x};   // 家具不跟著街上的晚上變暗（房間自己會暗）
const S2_CC_FURN = {
  // 咖啡店：珊瑚色的義式咖啡機，上面溫著兩個杯子，下面接著一杯，放在木頭小櫃上
  s2_coffee: {room: 'kitchen', name: '咖啡店的咖啡機', vb: [64, 84], w: 16, svg: () => `
    <rect x="6" y="64" width="52" height="17" rx="3" fill="#c98f56" ${st('#9a6431', 2)}/>
    <path d="M8 72h48" ${st('#9a6431', 1.4)} fill="none"/><circle cx="20" cy="76.500" r="1.500" fill="#9a6431"/><circle cx="44" cy="76.500" r="1.500" fill="#9a6431"/>
    <rect x="10" y="22" width="44" height="43" rx="6" fill="#ff9e7a" ${st('#d9673f', 2.200)}/>
    <rect x="8" y="16" width="48" height="8" rx="3" fill="#e6ebf5" ${st('#9aa6c4', 1.800)}/>
    <path d="M14 16v-5h8v5zM42 16v-5h8v5z" fill="#fff" ${st('#c98f56', 1.400)}/>
    <path d="M18 8q-1.600-2.400 0-4.800M46 8q1.600-2.400 0-4.800" fill="none" ${st('#c9bdf2', 1.400)}/>
    <circle cx="32" cy="32" r="6" fill="#fff6ea" ${st('#d9673f', 1.800)}/><path d="M32 32l3-3" ${st('#5a3020', 1.400)}/>
    <rect x="21" y="42" width="22" height="5" rx="2" fill="#e6ebf5" ${st('#9aa6c4', 1.600)}/>
    <path d="M43 44.500h9" ${st('#5a3020', 3)}/>
    <path d="M15 38v15" ${st('#9aa6c4', 2)}/>
    <path d="M32 47v3" ${st('#7a4a32', 1.400)}/>
    <path d="M27 51h10v5a3 3 0 0 1-3 3h-4a3 3 0 0 1-3-3z" fill="#fff" ${st('#c98f56', 1.500)}/><path d="M37 52.500a2.400 2.400 0 0 1 0 4.800" fill="none" ${st('#c98f56', 1.300)}/>
    <rect x="17" y="59" width="30" height="4" rx="1.600" fill="#e6ebf5" ${st('#9aa6c4', 1.400)}/>`},
  // 麵包店：小遮雨棚的玻璃麵包櫃，上層菠蘿麵包、可頌、圓麵包，下層法國麵包和小餐包
  s2_breadcase: {room: 'kitchen', name: '麵包店的麵包櫃', vb: [80, 88], w: 21, svg: () => `
    <rect x="8" y="24" width="64" height="61" rx="4" fill="#e2b07a" ${st('#a8703f', 2.200)}/>
    <rect x="13" y="29" width="54" height="36" rx="3" fill="#eef8fb" ${st('#a8703f', 1.800)}/>
    <path d="M13 47h54" ${st('#a8703f', 1.600)} fill="none"/>
    <circle cx="23" cy="40.500" r="5.200" fill="#ffcf7a" ${st('#c98f56', 1.400)}/><path d="M19.600 38l6.800 5M26.400 38l-6.800 5" ${st('#e0a85a', 1)}/>
    <path d="M32 44q7-10 14 0q-3.500-2.200-7-2.200T32 44z" fill="#f0b060" ${st('#b9773f', 1.400)}/><path d="M37 37.600l1 4M41 37.600l-1 4" ${st('#b9773f', 1)}/>
    <path d="M51 45v-3.600a6 5.400 0 0 1 12 0V45z" fill="#d9925a" ${st('#a8703f', 1.400)}/><path d="M54 40.400l2-2M58 40.400l2-2" ${st('#fff6ea', 1)}/>
    <g transform="rotate(-8 30 58)"><rect x="17" y="55" width="27" height="6" rx="3" fill="#e0a85a" ${st('#a8703f', 1.400)}/><path d="M22 56.400l2 3.200M28 56.400l2 3.200M34 56.400l2 3.200" ${st('#fff6ea', 1)}/></g>
    <circle cx="50" cy="60" r="3.400" fill="#f6c38f" ${st('#c98f56', 1.200)}/><circle cx="57.400" cy="60" r="3.400" fill="#f6c38f" ${st('#c98f56', 1.200)}/><circle cx="53.700" cy="55" r="3.400" fill="#f6c38f" ${st('#c98f56', 1.200)}/>
    <path d="M18 33l6-3" ${st('#fff', 1.600)} opacity=".85"/>
    <rect x="13" y="69" width="25" height="12" rx="2" fill="#d49a63" ${st('#a8703f', 1.600)}/><rect x="42" y="69" width="25" height="12" rx="2" fill="#d49a63" ${st('#a8703f', 1.600)}/>
    <circle cx="34" cy="75" r="1.400" fill="#a8703f"/><circle cx="46" cy="75" r="1.400" fill="#a8703f"/>
    <path d="M4 14h72l-4 10H8z" fill="#fff6ea" ${st('#d99a6a', 2)}/>
    ${[0, 2, 4].map(i => { const x0 = 4 + i * 12, x1 = x0 + 12, b = x => 8 + (x - 4) * 64 / 72; return `<path d="M${x0} 14H${x1}L${b(x1).toFixed(2)} 24H${b(x0).toFixed(2)}z" fill="#ffb36b"/>`; }).join('')}
    <path d="M4 14h72l-4 10H8z" fill="none" ${st('#d99a6a', 2)}/>`},
  // 書店：綠色的小書推車（跟書店的招牌同一個綠），兩層站著的書，上面一塊打開的書的小牌子
  s2_bookcart: {room: 'study', name: '書店的小書車', vb: [80, 78], w: 20, svg: () => `
    <path d="M70 22v-9h6" fill="none" ${st('#3f7a5e', 2.600)}/>
    <rect x="6" y="20" width="66" height="45" rx="4" fill="#68b08a" ${st('#3f7a5e', 2.200)}/>
    <rect x="11" y="25" width="56" height="16" rx="2" fill="#2f5a46"/><rect x="11" y="45" width="56" height="15" rx="2" fill="#2f5a46"/>
    ${[[13, 5, 13], [18.600, 6, 15], [25.200, 4.600, 12], [30.400, 6, 14], [37, 5, 15], [42.600, 5.600, 13], [48.800, 4.600, 15], [54, 6, 12], [60.600, 5, 14]].map(([x, w, h], i) => { const b = S2_BOOKS[i]; return `<rect x="${x}" y="${41 - h}" width="${w}" height="${h}" rx=".8" fill="${b.c}" ${st(b.d, 1)}/>`; }).join('')}
    ${[[13, 6, 13], [19.600, 5, 11], [25.200, 6, 14], [32, 5, 12]].map(([x, w, h], i) => { const b = S2_BOOKS[i + 9] || S2_BOOKS[i]; return `<rect x="${x}" y="${60 - h}" width="${w}" height="${h}" rx=".8" fill="${b.c}" ${st(b.d, 1)}/>`; }).join('')}
    <rect x="38" y="50" width="6" height="12" rx=".8" fill="${S2_BOOKS[4].c}" ${st(S2_BOOKS[4].d, 1)} transform="rotate(18 41 60)"/>
    <rect x="50" y="53" width="15" height="7" rx="1" fill="${S2_BOOKS[1].c}" ${st(S2_BOOKS[1].d, 1)}/><rect x="51" y="48" width="13" height="5.400" rx="1" fill="${S2_BOOKS[3].c}" ${st(S2_BOOKS[3].d, 1)}/>
    <circle cx="18" cy="69" r="6" fill="#7a5a44" ${st('#5a3e30', 2)}/><circle cx="18" cy="69" r="2" fill="#fff6ea"/>
    <circle cx="60" cy="69" r="6" fill="#7a5a44" ${st('#5a3e30', 2)}/><circle cx="60" cy="69" r="2" fill="#fff6ea"/>
    <rect x="10" y="5" width="24" height="15" rx="3" fill="#fff6ea" ${st('#3f7a5e', 1.600)}/>
    <path d="M22 10q-4-2-8 0v6q4-2 8 0q4-2 8 0v-6q-4-2-8 0zM22 10v6" fill="#fff" ${st('#3f7a5e', 1.300)}/>`},
  // 花店：三層的木頭花架，每層放幾桶花（跟花店門口的花桶一樣）
  s2_flowerstand: {room: 'balcony', name: '花店的花桶架', vb: [84, 92], w: 21, svg: () => {
    const bk = (x, y, w, h, k) => { let f = ''; for (let i = 0; i < 3; i++){ const [a, m] = S2_FL_COL[(k + i) % S2_FL_COL.length]; f += `<path d="M${x + w * (.25 + i * .25)} ${y}v${-h * .55}" ${st('#4c9a78', 1.300)}/>` + s2Bloom(x + w * (.22 + i * .28), y - h * (.55 + (i % 2) * .25), w * .19, a, m, s2Id); }
      return `<path d="M${x + w * .5} ${y}q-4-4-6-1M${x + w * .5} ${y}q4-4 6-1" fill="none" ${st('#4c9a78', 1.300)}/>` + f + `<path d="M${x} ${y}h${w}l${-w * .1} ${h}h${-w * .8}z" fill="${['#9fb4ea', '#d9b48a', '#f3c6d8'][k % 3]}" ${st(['#6a80c0', '#a8703f', '#d98aa8'][k % 3], 1.400)}/>`; };
    return `<path d="M12 89L30 22M72 89L54 22" ${st('#a8703f', 3)} fill="none"/>
    ${bk(34, 29, 16, 9, 0)}
    <rect x="25" y="38" width="34" height="5" rx="2" fill="#e2b07a" ${st('#a8703f', 1.800)}/>
    ${bk(22, 49, 16, 9, 1)}${bk(46, 49, 16, 9, 2)}
    <rect x="17" y="58" width="50" height="5" rx="2" fill="#e2b07a" ${st('#a8703f', 1.800)}/>
    ${bk(12, 69, 16, 9, 3)}${bk(34, 69, 16, 9, 4)}${bk(56, 69, 16, 9, 5)}
    <rect x="8" y="78" width="68" height="5" rx="2" fill="#e2b07a" ${st('#a8703f', 1.800)}/>`; }},
  // 冰淇淋店：薄荷綠的推車，粉紅條紋陽傘，車上一支三球甜筒，車身畫一排冰淇淋球
  s2_icecart: {room: 'living', name: '冰淇淋店的推車', vb: [84, 100], w: 22, svg: () => `
    <path d="M40 24v28" ${st('#c9bdf2', 2.400)}/>
    ${[0, 1, 2, 3, 4].map(i => { const x0 = 8 + i * 12.8, x1 = x0 + 12.8; return `<path d="M40 7L${x0.toFixed(1)} 26Q${((x0 + x1) / 2).toFixed(1)} 31 ${x1.toFixed(1)} 26z" fill="${i % 2 ? '#fff6ea' : '#ff9cc8'}" ${st('#e0609d', 1.800)}/>`; }).join('')}
    <circle cx="40" cy="6" r="2.400" fill="#ffd66b" ${st('#d99a1c', 1.200)}/>
    <rect x="8" y="52" width="64" height="30" rx="5" fill="#bfe8d8" ${st('#5fae94', 2.200)}/>
    <rect x="6" y="48" width="68" height="7" rx="3" fill="#fff6ea" ${st('#5fae94', 1.800)}/>
    ${[['#fff6ea', 18], ['#f6a6c1', 30], ['#8a5a44', 42], ['#a8e0a0', 54], ['#ffcf7a', 66]].map(([f, x]) => `<circle cx="${x - 2}" cy="66" r="4.400" fill="${f}" ${st('#5fae94', 1.200)}/>`).join('')}
    <path d="M72 58h8v-4" fill="none" ${st('#5fae94', 2.400)}/>
    <circle cx="20" cy="88" r="7" fill="#ff9cc8" ${st('#e0609d', 2)}/><circle cx="20" cy="88" r="2.400" fill="#fff"/>
    <circle cx="60" cy="88" r="7" fill="#ff9cc8" ${st('#e0609d', 2)}/><circle cx="60" cy="88" r="2.400" fill="#fff"/>
    <path d="M58 48l-5-13h10z" fill="#e0a85a" ${st('#c98f56', 1.400)}/><path d="M55.400 38.600l5.600 4M56.600 36l5 3.600" ${st('#c98f56', 1)}/>
    <circle cx="55.600" cy="34.200" r="3.800" fill="#f6a6c1" ${st('#d9709a', 1.200)}/><circle cx="61" cy="34.400" r="3.800" fill="#a8e0a0" ${st('#5ea33c', 1.200)}/><circle cx="58.300" cy="29.600" r="3.800" fill="#fff6ea" ${st('#d9c29c', 1.200)}/>
    <circle cx="58.300" cy="25.400" r="1.300" fill="#f0707a"/>`},
  // 夜市：一串紅燈籠掛在兩支小竹竿中間（陽台），晚上會亮
  s2_lanterns: {room: 'balcony', name: '夜市的燈籠串', vb: [96, 92], w: 26, glow: [.5, .32], svg: () => {
    const pt = t => [8 + 80 * t, 16 + 28 * t * (1 - t)];
    return `<rect x="5" y="10" width="5" height="78" rx="2" fill="#c9a36a" ${st('#8a6a3c', 1.800)}/><rect x="86" y="10" width="5" height="78" rx="2" fill="#c9a36a" ${st('#8a6a3c', 1.800)}/>
    <path d="M7 24h3M7 48h3M7 72h3M88 24h3M88 48h3M88 72h3" ${st('#8a6a3c', 1.400)}/>
    <ellipse cx="7.500" cy="88" rx="7" ry="3" fill="#a8e0a0" ${st('#5ea33c', 1.400)}/><ellipse cx="88.500" cy="88" rx="7" ry="3" fill="#a8e0a0" ${st('#5ea33c', 1.400)}/>
    <path d="M8 16Q48 44 88 16" fill="none" ${st('#7a4a32', 1.600)}/>
    ${[.14, .32, .5, .68, .86].map((t, i) => { const [x, y] = pt(t), col = i % 2 ? '#ffb36b' : '#ff7a6a', dk = i % 2 ? '#d9822a' : '#c94f4a';
      return `<path d="M${x.toFixed(2)} ${y.toFixed(2)}v3" ${st('#7a4a32', 1.200)}/><rect x="${(x - 4).toFixed(2)}" y="${(y + 2.400).toFixed(2)}" width="8" height="1.800" rx=".6" fill="#7a4a32"/>
        <ellipse cx="${x.toFixed(2)}" cy="${(y + 10).toFixed(2)}" rx="7" ry="8.400" fill="${col}" ${st(dk, 1.600)}/><path d="M${(x - 3.400).toFixed(2)} ${(y + 4).toFixed(2)}q-2 6 0 12M${(x + 3.400).toFixed(2)} ${(y + 4).toFixed(2)}q2 6 0 12" fill="none" ${st(dk, 1)}/>
        <rect x="${(x - 4).toFixed(2)}" y="${(y + 17.600).toFixed(2)}" width="8" height="1.800" rx=".6" fill="#7a4a32"/><path d="M${x.toFixed(2)} ${(y + 19.400).toFixed(2)}v4" ${st('#ffd66b', 1.400)}/>`; }).join('')}`; }},
};
Object.keys(S2_CC_FURN).forEach(id => {
  if (FURN[id]) { console.warn('[stw2] 家具 id 已經有了，跳過', id); return; }
  FURN[id] = Object.assign({gift: 1, stwcc: 1}, S2_CC_FURN[id]);
  const l = ROOM_FURN[FURN[id].room] = ROOM_FURN[FURN[id].room] || [];
  if (!l.includes(id)) l.push(id);
});
const S2_CC_OF = Object.fromEntries(Object.entries(S2_CC).map(([s, id]) => [id, s]));
// 這間店的卡（壞掉的照 0 算）
function s2Cc(s){
  const st = stwData(); if (!st.cc || typeof st.cc !== 'object' || Array.isArray(st.cc)) st.cc = {};
  let o = st.cc[s]; if (!o || typeof o !== 'object' || Array.isArray(o)) o = st.cc[s] = {n: 0, d: '', k: 0};
  if (!Number.isInteger(o.n) || o.n < 0 || o.n >= S2_CC_N) o.n = 0;
  if (!Number.isInteger(o.k) || o.k < 0) o.k = 0;
  if (typeof o.d !== 'string') o.d = '';
  return o;
}
const s2CcGift = s => S2_CC[s] && FURN[S2_CC[s]];
// 卡上的章：一個小圓，蓋過的是那間店的顏色＋一顆愛心
const S2_CC_COL = {cafe: ['#ff9e7a', '#d9673f'], bakery: ['#ffcf7a', '#c98f56'], book: ['#8fd0b0', '#3f7a5e'], flower: ['#f6a6c1', '#d9709a'], ice: ['#a8e0d0', '#5fae94'], night: ['#ff8a7a', '#c94f4a']};
function s2CcHTML(s, fresh){
  const o = s2Cc(s), [f, d] = S2_CC_COL[s], g = s2CcGift(s), had = g && FURN_OWN[S2_CC[s]], today = o.d === todayStr();
  const dot = i => i < o.n ? `<i class="on${fresh && i === o.n - 1 ? ' new' : ''}" style="--c:${f};--d:${d}"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 15.600S4 12 4 8a3 3 0 0 1 6-1 3 3 0 0 1 6 1c0 4-6 7.600-6 7.600z" fill="#fff"/></svg></i>` : '<i></i>';
  const prize = had || !g ? `蓋滿送 ${S2_CC_COIN} 枚幣` : `蓋滿送${g.name}`;
  return `<div class="s2-cc" aria-label="常客卡，${o.n} / ${S2_CC_N}"><div class="s2-cc-hd"><b>常客卡</b><small>${o.n} / ${S2_CC_N}${o.k ? `・蓋滿過 ${o.k} 張` : ''}</small></div>
    <div class="s2-cc-row">${Array.from({length: S2_CC_N}, (_, i) => dot(i)).join('')}</div>
    <p class="bk-note">${today ? (o.n === 0 && o.k ? '今天剛蓋滿一張，明天開始蓋新的。' : '今天蓋過了，明天再來。') : '今天買東西就蓋一個章，一天一個。'}${prize}${had || !g ? '' : '（擺不擺自己決定）'}。</p></div>`;
}
// 蓋一個章；蓋滿就送東西、換一張新的卡
function s2CcStamp(s){
  const o = s2Cc(s), t = todayStr(); if (o.d === t) return false;
  o.d = t; o.n++;
  let msg = '';
  if (o.n >= S2_CC_N){
    o.n = 0; o.k++;
    const id = S2_CC[s], g = s2CcGift(s);
    if (g && !FURN_OWN[id]){ FURN_OWN[id] = 1; if (typeof newFurnAdd === 'function') newFurnAdd(id); if (typeof renderTray === 'function' && !VISIT) renderTray(); msg = `${STW_SHOPS[s].name}的常客卡蓋滿了，送你${g.name}，放在收納架`; }
    else { S.coins += S2_CC_COIN; if (typeof renderHud === 'function') renderHud(); const n = $('#stw .stw-n'); if (n) n.textContent = S.coins; msg = `${STW_SHOPS[s].name}的常客卡蓋滿了，送你 ${S2_CC_COIN} 枚幣`; }
  }
  save();
  const el = $('#stw .stw-card .s2-cc'); if (el) el.outerHTML = s2CcHTML(s, 1);
  if (msg) setTimeout(() => toast(msg), 1200);   // 買東西的那一句先講完
  return true;
}
{ const prev = stwPanel; stwPanel = function(s){ const h = prev.apply(this, arguments); return S2_CC[s] && !VISIT ? h + s2CcHTML(s) : h; }; }
{ const prev = stwBuy; stwBuy = function(id){
  const s = stwIn, c0 = S.coins, r = prev.apply(this, arguments);
  if (S2_CC[s] && !VISIT && S.coins < c0) try { s2CcStamp(s); } catch (e) { console.info('[stw2] 常客卡', e); }
  return r;
}; }
// 收納架、家具收藏：怎麼拿、來源
{ const prev = trayHow; trayHow = function(kind, id){ const s = kind === 'furn' && S2_CC_OF[id]; return s ? ['常客卡', `在${STW_SHOPS[s] ? STW_SHOPS[s].name : '街上的店'}買東西蓋章，常客卡第一次蓋滿送的`] : prev.apply(this, arguments); }; }
{ const prev = furnSrc; furnSrc = function(id){ return S2_CC_OF[id] ? '常客' : prev.apply(this, arguments); }; }
if (typeof FB_SRC !== 'undefined' && !FB_SRC.includes('常客')) FB_SRC.push('常客');
if (typeof fbGroups === 'function'){ const prev = fbGroups; fbGroups = function(){ const L = prev.apply(this, arguments); L.push({name: '常客卡送的', ids: Object.keys(S2_CC_OF).filter(id => FURN[id])}); return L; }; }
// 兩台合併（js/account.js 會叫 xmMerge(帳號的 street, 這台的 street)）：書取聯集、冰淇淋取大的、營養液取比較晚的日期、常客卡每間取蓋得多的
{ const prev = typeof xmMerge === 'function' ? xmMerge : null; xmMerge = function(st, g){
  if (prev) prev.apply(this, arguments);
  if (!st || !g || typeof g !== 'object') return;
  if (Array.isArray(g.bks)) st.bks = [...new Set([...(Array.isArray(st.bks) ? st.bks : []), ...g.bks.filter(x => S2_BOOK_N[x])])];
  if (Number.isInteger(g.ic) && g.ic >= 0 && !(st.ic >= g.ic)) st.ic = g.ic;
  if (Number.isInteger(g.nm) && g.nm >= 0 && !(st.nm >= g.nm)) st.nm = g.nm;
  if (typeof g.fz === 'string' && !(typeof st.fz === 'string' && st.fz >= g.fz)) st.fz = g.fz;
  if (g.cc && typeof g.cc === 'object' && !Array.isArray(g.cc)){
    const cc = st.cc && typeof st.cc === 'object' && !Array.isArray(st.cc) ? st.cc : (st.cc = {});
    const sc = o => o && typeof o === 'object' && Number.isInteger(o.k) && Number.isInteger(o.n) ? o.k * S2_CC_N + o.n : -1;
    Object.keys(S2_CC).forEach(s => { if (sc(g.cc[s]) > sc(cc[s])) cc[s] = Object.assign({}, g.cc[s]); });
  }
}; }

/* ---------- 朋友的娃娃（企劃第二節「遇到朋友的娃娃」：朋友的娃娃剛好也在店裡，坐同一桌聊天，記一句「今天在咖啡店遇到○○家的皮蛋」） ----------
   - 1203-116 起照朋友真正的出門紀錄：自己的公開房間（nestRooms）多寫一欄 st = {o 娃娃→店, e 最晚幾點回家}（s2StPublic，js/account.js 的 pushRoom 寫），
     規則 12/19 發布（firestore.rules 的 okNestSt）。朋友的房間有 st 就照 st：o 裡那幾隻現在在那間店，過了 e 當作回家了。
   - 朋友還是舊版（房間沒有 st）：照 1203-115 的算法，看他家有哪幾隻娃娃，每一隻今天會不會出門、去哪一間、幾點到幾點，
     用「日期＋朋友＋娃娃」算出來（每台算出來都一樣）。
   - 哪幾間看得到：咖啡店、麵包店、書店、花店、冰淇淋店（有座位的店）；一間店最多 2 隻。
     算出來的行程：9 點到晚上 10 點半，一次一到兩小時，各隻愛去的店（STW_FAV）比較常去。
   - 店裡：坐在自己的娃娃後面的空位，頭上一塊「○○家」的牌子（朋友的名字一律 textContent）。點牠說一句；自己的娃娃也在就說兩隻坐同一桌聊天。
   - 遇到：自己的娃娃在那間店（自己出門去的、你帶去的都算），朋友的娃娃也在，就在和那個朋友的紀念冊（js/memo.js）記一筆
     「皮蛋在咖啡店遇到○○家的皮蛋」，一個朋友一天一筆；你不在街上時跳一句。
   - 讀雲端：打開街、或自己的娃娃出門在外時才讀，15 分鐘最多一次（朋友最多 8 位）。沒登入、讀不到都當作沒有，不出聲。 */
const S2_FR_MAX = 8, S2_FR_TTL = 15 * 6e4, S2_FR_SHOPS = ['cafe', 'bakery', 'book', 'flower', 'ice'];
// 規則收的娃娃和店（firestore.rules 的 okNestSt，要一起改）。清單外的不寫，免得整份公開房間被擋
const S2_ST_DOLLS = ['sloth', 'egg', 'dog', 'moodeng', 'nyanko', 'dino', 'snoopy', 'piggy', 'platy'];
const S2_ST_SHOPS = ['cafe', 'bakery', 'ham', 'station', 'book', 'flower', 'ice', 'night'];
// 自己的公開房間要寫的 st：出門在外（不算去打工的）的娃娃 → 店；e 是這幾隻最晚的回家時間。沒出門就是 {o: {}, e: 0}
function s2StPublic(){
  if (VISIT) return null;
  const out = stwOut(), o = {}; let e = 0;
  Object.keys(out).forEach(d => { const x = out[d];
    if (!x || x.w || !S2_ST_DOLLS.includes(d) || !S2_ST_SHOPS.includes(x.s) || !Number.isFinite(x.t1)) return;
    o[d] = x.s; e = Math.max(e, Math.round(x.t1)); });
  return {o, e};
}
// 朋友房間裡的 st 整理過才用（朋友版本比較新、或寫壞了都不會壞）；沒有 st 回 null
function s2StRead(x){
  if (!x || typeof x !== 'object' || !x.o || typeof x.o !== 'object' || Array.isArray(x.o)) return null;
  const o = {}; Object.keys(x.o).forEach(d => { if (DOLL_NAME[d] && SPR[d] && typeof x.o[d] === 'string' && STW_SHOPS[x.o[d]]) o[d] = x.o[d]; });
  return {o, e: Number.isFinite(x.e) ? x.e : 0};
}
let s2Fr = null, s2FrT = 0, s2FrBusy = false;
const s2H32 = t => { let h = 2166136261; for (const ch of t){ h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619) >>> 0; } return h >>> 0; };
function s2FrLoad(force){
  const net = typeof sNet === 'function' ? sNet() : null;
  if (!net || VISIT || s2FrBusy || typeof net.room !== 'function') return;
  if (!force && s2Fr && Date.now() - s2FrT < S2_FR_TTL) return;
  s2FrBusy = true;
  (async () => {
    let L = []; try { L = (await net.friends()) || []; } catch (e) { L = []; }
    const out = [];
    for (const f of L.filter(f => f && typeof f.uid === 'string' && /^[\w-]{1,64}$/.test(f.uid)).slice(0, S2_FR_MAX)){
      let r = null; try { r = await net.room(f.uid); } catch (e) { r = null; }
      if (!r || !r.home || typeof r.home !== 'object') continue;
      const ds = [];
      Object.values(r.home).forEach(rm => { if (rm && Array.isArray(rm.items)) rm.items.forEach(i => { if (i && i.kind === 'doll' && typeof i.id === 'string' && DOLL_NAME[i.id] && SPR[i.id] && !ds.includes(i.id)) ds.push(i.id); }); });
      const nm = typeof sText === 'function' ? sText(r.name || f.name, 12) : String(r.name || f.name || '').slice(0, 12);
      const st = s2StRead(r.st);   // 出門在外的娃娃不在房間裡，所以有 st 時看 st
      if (ds.length || st) out.push({uid: f.uid, name: nm || '朋友', ds: ds.slice(0, 16), st, look: r.look && typeof r.look === 'object' && !Array.isArray(r.look) ? r.look : {}});
    }
    s2Fr = out; s2FrT = Date.now();
  })().catch(() => {}).finally(() => { s2FrBusy = false; if (stwOpenNow() && stwIn && s2FrIn(stwIn).length) stwInPaint(); });
}
// 這隻朋友的娃娃今天的行程：{s 店, a 幾分開始, b 幾分結束}；今天不出門 null
function s2FrPlan(uid, d, day){
  const h = s2H32(day + '|' + uid + '|' + d);
  if (h % 100 >= 45) return null;
  const fav = STW_FAV[d] && S2_FR_SHOPS.includes(STW_FAV[d]) && (h >>> 8) % 10 < 5 ? STW_FAV[d] : null;
  const s = fav || S2_FR_SHOPS[(h >>> 12) % S2_FR_SHOPS.length];
  const a = 9 * 60 + (h >>> 16) % (11 * 60), b = Math.min(a + 60 + (h >>> 4) % 61, 22 * 60 + 30);
  return {s, a, b};
}
// 現在在這間店的朋友的娃娃 [{f, d}]，最多 2 隻
function s2FrIn(s){
  if (!s2Fr || !S2_FR_SHOPS.includes(s) || stwShut()) return [];
  const t = new Date(), m = t.getHours() * 60 + t.getMinutes(), day = todayStr(), r = [];
  s2Fr.forEach(f => {
    if (f.st){ if (Date.now() < f.st.e) Object.keys(f.st.o).forEach(d => { if (f.st.o[d] === s) r.push({f, d}); }); return; }   // 真的出門紀錄
    f.ds.forEach(d => { const p = s2FrPlan(f.uid, d, day); if (p && p.s === s && m >= p.a && m < p.b) r.push({f, d}); });   // 舊版的朋友：算出來的
  });
  return r.slice(0, 2);
}
// 朋友那隻穿的（認得的帽子、衣服才穿，朋友版本比較新也不會壞）
const s2FrLook = x => { const l = x.f.look[x.d]; return l && typeof l === 'object' && !Array.isArray(l) ? {hat: typeof l.hat === 'string' ? l.hat : '', outfit: typeof l.outfit === 'string' ? l.outfit : ''} : {}; };
let s2FrNow = [];
function s2FrPaint(){
  const s = stwIn, box = $('#stw .stw-in .stw-scene'); s2FrNow = [];
  if (!box || VISIT) return;
  s2FrLoad();
  const fr = s2FrIn(s); if (!fr.length) return;
  const bg = box.querySelector('.stw-bg'), H = bg && bg.viewBox && bg.viewBox.baseVal ? bg.viewBox.baseVal.height : 100;
  const rm = $('#room'), wh = (rm && parseFloat(rm.style.getPropertyValue('--wh'))) || 52, wy = Math.max(56, Math.min(76, H * wh / 100));
  const sp = (stwScene(s, stwC(), H, wy) || {}).spot || [], own = box.querySelectorAll('.stw-idoll:not(.tr)').length;
  let h = '';
  fr.forEach((x, j) => { const p = sp[own + j]; if (!p) return; s2FrNow.push(x);
    h += `<button type="button" class="stw-idoll dfit s2-fd" data-fd="${s2FrNow.length - 1}" style="left:${p[0].toFixed(2)}%;top:${(p[1] / H * 100).toFixed(2)}%;${dollKCss(x.d)}">${dollPic(x.d, s2FrLook(x))}<span class="stw-tag s2-fdt">${txSlot(x.f.name + '家')}</span></button>`; });
  s2FrMeet(s, fr.filter(x => !s2FrNow.includes(x)), false);   // 店裡坐不下的：看不到，跳一句
  if (!h) return;
  box.insertAdjacentHTML('beforeend', h);
  box.querySelectorAll('.s2-fd').forEach(b => { const x = s2FrNow[+b.dataset.fd]; if (x) b.setAttribute('aria-label', `${x.f.name}家的${DOLL_NAME[x.d]}，點一下聽牠說話`); });
  if (typeof txFill === 'function') txFill(box);
  s2FrMeet(s, s2FrNow, true);
}
{ const prev = stwInPaint; stwInPaint = function(){ prev.apply(this, arguments); try { s2FrPaint(); } catch (e) { console.info('[stw2] 朋友的娃娃', e); } }; }
const S2_FR_SAY = {cafe: ['今天來喝一杯', '這家的拿鐵好香'], bakery: ['來買麵包', '剛出爐的最好吃'], book: ['在找下一本要看的書', '這本好像很好看'], flower: ['來看今天的花', '想買一包種子回家'], ice: ['天氣冷也要吃冰淇淋', '在想要哪一個口味']};
document.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('#stw .s2-fd'); if (!b) return;
  const x = s2FrNow[+b.dataset.fd]; if (!x) return;
  const mine = stwInDolls(stwIn)[0], L = S2_FR_SAY[stwIn] || ['來逛逛'];
  stwSayEl(b, mine ? `${DOLL_NAME[mine]}和${x.f.name}家的${DOLL_NAME[x.d]}坐同一桌，聊得很開心` : `${x.f.name}家的${DOLL_NAME[x.d]}：${L[Math.floor(Math.random() * L.length)]}`);
});
// 遇到了：一個朋友一天記一筆紀念冊。shown：你正在店裡看（不另外跳一句，店裡的牌子就看得到）
function s2FrMeet(s, fr, shown){
  if (VISIT || typeof memoAdd !== 'function' || !fr.length) return;
  const mine = stwInDolls(s); if (!mine.length) return;
  fr.forEach(x => {
    const ok = memoAdd('stwMeet', x.f.uid, x.f.name, {id: `stwMeet:${x.f.uid}:${todayStr()}`, d: mine[0], m: `${s}|${x.d}`});
    if (ok && !shown) toast(`${DOLL_NAME[mine[0]]}在${STW_SHOPS[s].name}遇到${x.f.name}家的${DOLL_NAME[x.d]}`);
  });
}
if (typeof MEMO_ICON !== 'undefined') MEMO_ICON.stwMeet = STW_ICON;
{ const prev = memoText; memoText = function(e){
  if (e && e.k === 'stwMeet'){ const [s, fd] = String(e.m || '').split('|'); return `${e.d ? DOLL_NAME[e.d] : '娃娃'}在${STW_SHOPS[s] ? STW_SHOPS[s].name : '街上'}遇到${txSlot(e.n)}家的${DOLL_NAME[fd] || '娃娃'}`; }
  return prev.apply(this, arguments);
}; }
// 自己的娃娃自己出門在外：每一輪看一下那間店有沒有朋友的娃娃
{ const prev = stwTick; stwTick = function(){
  const r = prev.apply(this, arguments);
  try { if (!VISIT){ const out = stwOut(), ks = Object.keys(out).filter(d => out[d] && !out[d].w);
    if (ks.length){ s2FrLoad(); if (s2Fr) [...new Set(ks.map(d => out[d].s))].forEach(s => s2FrMeet(s, s2FrIn(s), stwOpenNow() && stwIn === s)); } } } catch (e) {}
  return r;
}; }

// 全部的店都載入了：重新整理前出門去後面才有的店（市集、第二段）的娃娃，現在再對一次（js/street.js 的 stwFix）
try { stwFix(true); } catch (e) { console.info('[stw2] 對出門的娃娃時出錯，先跳過', e); }
