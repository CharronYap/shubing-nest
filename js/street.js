/* ================= 出門逛街第一期（2026-12-05，「小窩最新更新」轉來使用者要的） =================
   小窩外面多一條往左右滑的街，像蛋蛋島的地圖一站接一站：咖啡店、麵包店、火腿的小店、車站。
   - 怎麼去：客廳左邊的大門（以前那一邊沒有門口）；小屋地圖下面的「出門逛街」；火腿的小店那顆鈕照舊在，按了直接走到小店門口、打開小店。
   - 街景：天色、星星、太陽月亮、下雨跟著 ydC()（花園那一套，紙雕色調），晚上路燈和店裡的燈會亮。
     元素從蛋蛋島 js/mapart.js 挑來，照小窩的色紙畫法重畫（城市的大樓和路燈、麵包店的烤爐和麵粉袋、星光車站的火車站牌和月台燈、毛毛村的小屋和柵欄）。蛋蛋島那邊不動。
   - 店裡：擺設是固定的，不是自己的房間，不能擺家具。
     咖啡店：點飲料（1、2 枚幣），每天一杯「今日推薦」。擺設是 FUR-06 那 6 件咖啡館家具（分支 claude-a/fur-06），只放在這裡，不進家具、扭蛋、小店。
     麵包店：菠蘿麵包放背包（跟飯糰一樣去近的地方），小餐包放花園的點心盤（會來新的小客人：麻雀）。
     車站：誰正在旅行、坐在火車上；可以打開背包。旅行的規則不動。
   - 娃娃自己出門：跟串門子一樣，有時候自己去一間店，房間右下角那疊紙條多一張「去咖啡店了」，過一陣子回來。睡覺的時候不出門。
     最喜歡的店：貓咪老師 → 麵包店，薯餅 → 咖啡店，史努比 → 書店（還沒開，先去咖啡店）。
   - 帶娃娃出門：點娃娃，下面冒出「帶牠出門」，挑一間店。回家的時候一起回來。
   - 存檔：只加 S.album.street（不加最上層的欄位；album 雲端規則本來就收）。
     {dk: 點過幾杯, bk: 買過幾個麵包, bread: 花園的小餐包還有幾個, out: {娃娃: {s: 哪間店, t0, t1, w: 1 = 跟你一起, r, x, y, sit, seat}}}
     出門的娃娃跟旅行一樣先從房間拿走、記下原位（r、x、y、sit、seat），回來用 tvPutBack 放回去；漫遊、小劇場、拍照都不會抓到不在家的。 */
const STW_W = 430;
const STW_SHOPS = {
  cafe:    {name: '咖啡店', cx: 65, w: 62, win: [49, 64]},   // win：街上那扇窗戶（看得到店裡的娃娃）
  bakery:  {name: '麵包店', cx: 159, w: 62, win: [143, 66]},
  ham:     {name: '火腿的小店', cx: 253, w: 62, win: [237, 66]},
  station: {name: '車站', cx: 362, w: 100, win: [322, 61]},
};
const STW_ORDER = ['cafe', 'bakery', 'ham', 'station'];
const STW_FAV = {sloth: 'cafe', nyanko: 'bakery', snoopy: 'cafe'};   // 史努比最喜歡書店，書店第二期才開
const STW_AUTO = ['cafe', 'bakery', 'station'];   // 自己出門會去的（火腿的小店是火腿在顧）
const STW_DRINKS = [
  {id: 'cocoa', name: '熱可可', p: 1, c: '#8a5a45'},
  {id: 'latte', name: '拿鐵', p: 2, c: '#d9a878'},
  {id: 'milktea', name: '奶茶', p: 2, c: '#c98f56'},
  {id: 'lemon', name: '檸檬氣泡水', p: 1, c: '#ffe28a'},
  {id: 'berry', name: '草莓牛奶', p: 2, c: '#f6a6c1'},
];
const STW_BREAD_MAX = 9;   // 花園的小餐包最多放幾個（背包的菠蘿麵包照背包的上限 TV_INV_MAX）
const STW_ICON = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M3 9l2-5h14l2 5c0 1.700-1.300 3-3 3s-3-1.300-3-3c0 1.700-1.300 3-3 3S9 10.700 9 9c0 1.700-1.300 3-3 3S3 10.700 3 9z"/><path d="M5 13.500h14V20a1 1 0 0 1-1 1h-4v-5h-4v5H6a1 1 0 0 1-1-1z"/></svg>';
ICON.street = STW_ICON;
const STW_HOME = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 3.200l9 7.600-1.300 1.500L19 11.700V20a1 1 0 0 1-1 1h-4v-6h-4v6H6a1 1 0 0 1-1-1v-8.300l-.700.600L3 10.800z"/></svg>';
/* 咖啡店的擺設：FUR-06 咖啡館系列那 6 件和招牌（分支 claude-a/fur-06 的 js/furn4.js，Claude 12/3 照下雨天那一批的畫法畫的）。
   只在咖啡店裡畫，不放進 FURN：不會出現在收納架、扭蛋、小店，也不能擺回家。畫的時候跟家具一樣自動剪成紙（PAPER.paperize）。 */
const stwFCup = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-6 -5h12v6a6 6 0 0 1-12 0z" fill="#fff" ${st('#9a6431', 1.4 / s)}/><path d="M6 -3a3 3 0 0 1 0 6" fill="none" ${st('#9a6431', 1.4 / s)}/></g>`;
const stwFBeans = (x, y) => [[0, 0], [5, 2], [2, 5], [7, -3]].map(([a, b]) => `<ellipse cx="${x + a}" cy="${y + b}" rx="2.400" ry="1.700" fill="#8a5a3c" ${st('#5c3a26', 1)}/>`).join('');
const STW_CAFE = {
  espresso:{vb:[60,66],svg:()=>`
    <rect x="8" y="8" width="44" height="54" rx="6" fill="#ff9e7a" ${st('#d9673f',2.200)}/>
    <rect x="8" y="8" width="44" height="12" rx="6" fill="#ffb898" ${st('#d9673f',2)}/>
    <rect x="18" y="24" width="24" height="7" rx="2" fill="#3f4a5a" ${st('#23264a',1.400)}/><path d="M26 31v5M34 31v5" ${st('#23264a',2)}/>
    <rect x="14" y="50" width="32" height="5" rx="2" fill="#cfd6e6" ${st('#9a8f96',1.400)}/>
    ${stwFCup(30, 46, .9)}<circle cx="45" cy="14" r="2.200" fill="#a8e0a0" ${st('#5ea33c',1)}/>`},
  cafebar:{vb:[112,70],svg:()=>`
    <rect x="8" y="22" width="96" height="46" rx="4" fill="#c98f56" ${st('#9a6431',2.200)}/>
    <path d="M24 26v38M56 26v38M88 26v38" ${st('#9a6431',1.600)} opacity=".7"/>
    <rect x="2" y="14" width="108" height="10" rx="4" fill="#fff6ea" ${st('#e0a85a',2)}/>
    ${stwFCup(22, 10, .8)}${stwFCup(86, 10, .8)}<rect x="46" y="2" width="20" height="12" rx="3" fill="#ffd66b" ${st('#d99a1c',1.600)}/><path d="M50 2c0-3 12-3 12 0" fill="none" ${st('#d99a1c',1.600)}/>`},
  menuboard:{vb:[60,70],svg:()=>`
    <path d="M30 2l-14 12M30 2l14 12" ${st('#9a8f96',1.600)} fill="none"/>
    <rect x="6" y="12" width="48" height="56" rx="4" fill="#c98f56" ${st('#9a6431',2)}/><rect x="11" y="17" width="38" height="46" rx="2" fill="#3a3d42"/>
    ${stwFCup(22, 27, .7)}<path d="M30 25h14M30 29h10M15 40h28M15 46h22M15 52h26" ${st('#fff',1.400)} fill="none"/>
    <circle cx="44" cy="56" r="2" fill="#ff9cc8"/>`},
  beansack:{vb:[52,52],svg:()=>`
    <path d="M8 48c-4-10-2-26 6-34h24c8 8 10 24 6 34z" fill="#e2c9a0" ${st('#a8875a',2)}/>
    <path d="M14 14c4-4 20-4 24 0" fill="none" ${st('#a8875a',2)}/><path d="M16 30h20M18 36h16" ${st('#a8875a',1.400)} opacity=".6"/>
    ${stwFBeans(20, 10)}${stwFBeans(30, 8)}`},
  coffeetree:{vb:[52,88],svg:()=>`
    <rect x="23.500" y="22" width="5" height="39" rx="2.400" fill="#9a6431"/>
    <path d="M26 30c-8-2-14-8-14-14 8 0 14 6 14 14zM26 26c8-2 14-8 14-14-8 0-14 6-14 14zM26 44c-9-1-16-6-17-12 9-1 16 4 17 12zM26 40c9-1 16-6 17-12-9-1-16 4-17 12z" fill="#8fd16a" ${st('#5ea33c',1.600)}/>
    <circle cx="18" cy="34" r="2" fill="#e0609d"/><circle cx="33" cy="22" r="2" fill="#e0609d"/><circle cx="36" cy="38" r="2" fill="#e0609d"/>
    <path d="M12 60h28l-4 26H16z" fill="#fff6ea" ${st('#e0a85a',2)}/><rect x="10" y="57" width="32" height="6" rx="2.400" fill="#ffd9a0" ${st('#e0a85a',2)}/>`},
  cafelamp:{vb:[40,72],svg:()=>`
    <path d="M20 2v38" ${st('#3f4a5a',1.800)} fill="none"/><rect x="15" y="0" width="10" height="4" rx="1.500" fill="#3f4a5a"/>
    <path d="M6 58c0-12 6-18 14-18s14 6 14 18z" fill="#ffd66b" ${st('#d99a1c',2)}/><ellipse cx="20" cy="59" rx="6" ry="3" fill="#fff3b0"/>`},
  cafesign:{vb:[96,54],svg:()=>`
    <path d="M24 2v10M72 2v10" ${st('#9a8f96',1.800)} fill="none"/>
    <rect x="4" y="10" width="88" height="40" rx="8" fill="#fff6ea" ${st('#9a6431',2.400)}/><rect x="10" y="16" width="76" height="28" rx="5" fill="#c98f56" ${st('#9a6431',1.400)}/>
    ${stwFCup(48, 30, 1.300)}<path d="M44 18c-2 3 2 4 0 7M52 18c-2 3 2 4 0 7" ${st('#fff',1.400)} fill="none"/>
    ${stwFBeans(16, 28)}${stwFBeans(72, 28)}`},
};

/* ---------- 存檔 ---------- */
function stwData(){
  const a = S.album = S.album || {};
  let s = a.street;
  if (!s || typeof s !== 'object' || Array.isArray(s)) s = a.street = {};
  ['dk', 'bk', 'bread'].forEach(k => { if (!Number.isInteger(s[k]) || s[k] < 0) s[k] = 0; });
  if (!s.out || typeof s.out !== 'object' || Array.isArray(s.out)) s.out = {};
  return s;
}
const stwOut = () => stwData().out;
const stwHere = s => Object.keys(stwOut()).filter(d => DOLL_NAME[d] && stwOut()[d].s === s && !stwOut()[d].w);   // 自己來這間店的
const stwWith = () => Object.keys(stwOut()).filter(d => DOLL_NAME[d] && stwOut()[d].w);   // 跟你一起出門的
const stwRoomOf = d => RIDS.find(r => home[r] && Array.isArray(home[r].items) && home[r].items.some(i => i.kind === 'doll' && i.id === d));

// 收納架、旅行、過夜都用 whereDoll 看娃娃在哪：出門逛街的回 'street'
{
  const prev = whereDoll;
  whereDoll = function(id){ const s = typeof S !== 'undefined' && S.album && S.album.street; return s && s.out && s.out[id] && typeof s.out[id] === 'object' ? 'street' : prev(id); };
}

// 從房間拿走、記下原位（跟 js/travel.js 的 tvPlan 一樣）
function stwTake(d, s, w){
  if (VISIT || !STW_SHOPS[s] || stwOut()[d]) return false;
  const r = stwRoomOf(d); if (!r) return false;
  const L = home[r].items, it = L.find(i => i.kind === 'doll' && i.id === d);
  const h = {r, x: Math.round(it.x), y: Math.round(it.y)};
  const f = it.sit ? L.find(x => x.uid === it.sit && x.kind === 'furn' && FURN[x.id] && FURN[x.id].seats) : null;
  if (f){ try { const [sx, sy] = seatPos(f, it.seat || 0); Object.assign(h, {x: Math.round(sx), y: Math.round(sy), sit: f.uid, seat: it.seat || 0}); } catch (e) { Object.assign(h, {x: Math.round(f.x), y: Math.round(f.y)}); } }
  L.forEach(x => { if (x.sit === it.uid) x.sit = null; });
  L.splice(L.indexOf(it), 1);
  const now = Date.now();
  stwOut()[d] = Object.assign(h, {s, t0: now, t1: now + (w ? 3 * 36e5 : Math.round((20 + Math.random() * 25) * 6e4)), w: w ? 1 : 0});
  save();
  if (r === roomId) render();
  if (typeof nsPaint === 'function') nsPaint();
  return true;
}
// 回家：放回原位（原本那間不在了就放客廳）
function stwBack(d){
  const o = stwOut()[d]; if (!o) return;
  delete stwOut()[d];
  if (!stwRoomOf(d) && DOLL_N[d]){
    const h = RIDS.includes(o.r) && home[o.r] ? o : {r: 'living', x: 50, y: 90};
    tvPutBack(d, h);
  }
  save();
  if (!VISIT && o.r === roomId) render();
  if (!VISIT && typeof nsPaint === 'function') nsPaint();
}
// 打開的時候對一次：已經在房間裡的不算出門；時間到了的、跟你出門的（重新打開就是回家了）都回來
function stwFix(){
  const out = stwOut(), now = Date.now(); let n = 0;
  Object.keys(out).forEach(d => {
    const o = out[d];
    if (!o || typeof o !== 'object' || !STW_SHOPS[o.s] || !DOLL_N[d] || stwRoomOf(d)){ delete out[d]; n++; return; }
    if (o.w || !(now < o.t1)){ stwBack(d); n++; }
  });
  if (n){ save(); if (!VISIT) render(); }
}

/* ---------- 顏色（花園那一套，加幾個街上用的） ---------- */
function stwC(){
  const c = ydC();
  c.dk = v => (c.dark ? ydMix(v, c.ink, .4) : v);
  c.glass = c.dark ? ydMix(c.sun, c.a1, .18) : ydMix(c.sky, c.paper, .5);
  c.road = ydMix(ydMix(c.ink, c.paper, .5), c.ink, c.dark ? .4 : 0);
  c.walk = c.dk(ydMix(c.sand, c.paper, .25));
  c.stone2 = c.dk('#c9c3d6');
  return c;
}
const stwR = (x, y, w, h, rx, fill, dy = 1) => ydSh(`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}"/>`, fill, dy, .2);
const stwP = (d, fill, dy = 1) => ydSh(`<path d="${d}"/>`, fill, dy, .2);
const stwO = (x, y, r, fill, dy = .8) => ydSh(`<circle cx="${x}" cy="${y}" r="${r}"/>`, fill, dy, .2);
// 條紋遮雨棚：寬 w、從 y 開始，下緣一圈小圓
function stwAwn(x, y, w, a, b, c){
  const n = 8, sw = w / n;
  let s = stwR(x - 1, y - 1.5, w + 2, 2.5, 1, c.dk(ydMix(a, c.ink, .25)));
  for (let i = 0; i < n; i++){ const col = c.dk(i % 2 ? b : a); s += `<rect x="${x + i * sw}" y="${y}" width="${sw + .05}" height="6" fill="${col}"/><circle cx="${x + i * sw + sw / 2}" cy="${y + 6}" r="${sw / 2}" fill="${col}"/>`; }
  return s;
}
// 窗框＋玻璃，晚上玻璃是暖黃的
const stwWin = (x, y, w, h, c, trim) => stwR(x, y, w, h, 1.5, trim) + `<rect x="${x + 1.6}" y="${y + 1.6}" width="${w - 3.2}" height="${h - 3.2}" rx="1" fill="${c.glass}"/>`
  + (c.dark ? '' : `<path d="M${x + 3} ${y + h - 4}l${Math.min(6, w / 3)} ${-Math.min(6, h / 3)}" stroke="${c.paper}" stroke-width="1.2" opacity=".55" stroke-linecap="round"/>`);
const stwDoor = (x, y, w, h, c, col) => stwR(x, y, w, h, 2, col) + `<rect x="${x + 2}" y="${y + 2.5}" width="${w - 4}" height="${h * .36}" rx="1.5" fill="${c.glass}"/><circle cx="${x + w - 3}" cy="${y + h * .6}" r=".9" fill="${c.sun}"/>`;

/* ---------- 街上的東西（單位跟街一樣：高 100，人行道上緣 82） ---------- */
function stwLamp(x, c){
  const pole = c.dk('#5a4a6e');
  return `${c.dark ? `<path d="M${x - 2} 62L${x - 10} 86h20L${x + 2} 62z" fill="${c.sun}" opacity=".13"/><circle cx="${x}" cy="60" r="7.5" fill="${c.sun}" opacity=".26"/>` : ''}`
    + stwR(x - .8, 59, 1.6, 23, .8, pole) + stwR(x - 3, 55.5, 6, 2.4, 1.2, pole) + `<circle cx="${x}" cy="59.6" r="2.3" fill="${c.dark ? c.sun : ydMix(c.paper, c.sun, .35)}"/>`;
}
// 後面那排大樓（城市）：遠一點，顏色往天空靠
function stwBldg(x, w, h, col, c, k){
  const f = ydMix(c.dk(col), c.sky, .32);
  let s = `<rect x="${x}" y="${82 - h}" width="${w}" height="${h}" rx="1.5" fill="${f}"/>`;
  for (let yy = 82 - h + 4; yy < 76; yy += 7) for (let xx = x + 3; xx < x + w - 4; xx += 6){
    k = (k * 9301 + 49297) % 233280;
    const lit = c.dark && k % 5 < 3;
    s += `<rect x="${xx}" y="${yy}" width="3.2" height="3.6" rx=".6" fill="${lit ? c.sun : ydMix(f, c.paper, .35)}" opacity="${lit ? .85 : .7}"/>`;
  }
  return s;
}
const stwHouse = (x, c) => stwR(x - 9, 66, 18, 16, 2, c.dk(c.paper)) + stwP(`M${x - 12} 67L${x} 55L${x + 12} 67z`, c.dk('#f6a6c1')) + stwR(x - 2.5, 73, 5, 9, 2.5, c.dk('#c98f6b')) + `<circle cx="${x + 5}" cy="70" r="1.8" fill="${c.glass}"/>`;
const stwFence = (x, w, c) => { let s = `<rect x="${x}" y="75" width="${w}" height="2" rx="1" fill="${c.dk(c.paper)}"/>`; for (let i = x + 1; i < x + w; i += 4) s += `<path d="M${i} 82v-9l1.4-1.6 1.4 1.6v9z" fill="${c.dk(c.paper)}"/>`; return s; };
const stwTree = (x, c) => stwR(x - 1, 70, 2, 12, 1, c.dk(c.wood)) + stwO(x, 66, 6, c.dk(c.leaf)) + stwO(x + 3.5, 69, 4, c.dk(ydMix(c.leaf, c.paper, .15)));
const stwCup = (x, y, k, col, c) => `<path d="M${x - 3 * k} ${y - 2.5 * k}h${6 * k}v${3 * k}a${3 * k} ${3 * k} 0 0 1 ${-6 * k} 0z" fill="${col}"/><path d="M${x + 3 * k} ${y - 1.5 * k}a${1.6 * k} ${1.6 * k} 0 0 1 0 ${3 * k}" fill="none" stroke="${col}" stroke-width="${.9 * k}"/>`;
const stwLoaf = (x, y, k, c) => `<ellipse cx="${x}" cy="${y}" rx="${4 * k}" ry="${2.4 * k}" fill="${c.dk('#e0a85a')}"/><path d="M${x - 2 * k} ${y - 1 * k}l${1.2 * k} ${1.6 * k}M${x} ${y - 1.4 * k}l${1.2 * k} ${1.8 * k}M${x + 2 * k} ${y - 1 * k}l${1 * k} ${1.4 * k}" stroke="${c.dk('#fbe7c8')}" stroke-width="${.7 * k}" stroke-linecap="round"/>`;
const stwBun = (x, y, k, c) => `<circle cx="${x}" cy="${y}" r="${2.6 * k}" fill="${c.dk('#ffcf7a')}"/><path d="M${x - 1.6 * k} ${y - 1.2 * k}l${3.2 * k} ${2.4 * k}M${x + 1.6 * k} ${y - 1.2 * k}l${-3.2 * k} ${2.4 * k}" stroke="${c.dk('#e0a85a')}" stroke-width="${.5 * k}"/>`;

function stwCafe(cx, c){
  const L = cx - 29, wall = c.dk('#f3dcc0'), trim = c.dk('#8a5a45');
  return stwR(L, 34, 58, 48, 2, wall) + stwR(L - 2, 30, 62, 6, 2, trim)
    + stwR(cx - 11, 19, 22, 12, 3, c.dk(c.paper)) + stwCup(cx, 25.5, 1.25, c.dk('#8a5a45'), c) + `<path d="M${cx - 1.5} 19.5q-1 -2 .5 -3.5M${cx + 1.5} 19.5q-1 -2 .5 -3.5" stroke="${c.dk('#8a5a45')}" stroke-width=".8" fill="none" opacity=".6"/>`
    + stwAwn(L + 1, 41, 56, c.a1, c.paper, c)
    + stwWin(L + 4, 54, 26, 20, c, trim) + `<path d="M${L + 17} 55.6v16.8" stroke="${trim}" stroke-width="1.2"/>`
    + stwR(L + 3, 74, 28, 2, 1, trim)
    + stwDoor(cx + 6, 54, 16, 28, c, trim)
    + stwR(cx + 23.5, 76, 5, 6, 1.2, c.dk('#e9dccb')) + stwO(cx + 26, 73.5, 3.4, c.dk(c.leaf));
}
function stwBakery(cx, c){
  const L = cx - 29, wall = c.dk('#fbe7c8'), roof = c.dk('#a8653f'), trim = c.dk('#8a5a45');
  const smoke = c.wet ? '' : `<g class="stw-smoke" fill="${c.dk(c.paper)}" opacity=".75"><circle cx="${cx + 19}" cy="16" r="2.4"/><circle cx="${cx + 21.5}" cy="11" r="3"/><circle cx="${cx + 19.5}" cy="5.5" r="3.4"/></g>`;
  return smoke + stwR(cx + 16, 18, 6, 14, 1, c.dk('#8a5a45')) + stwP(`M${L - 3} 38L${cx} 23L${L + 61} 38z`, roof) + stwR(L, 36, 58, 46, 2, wall)
    + `<path d="M${cx} 36v4" stroke="${trim}" stroke-width=".8"/>` + stwR(cx - 9, 39.5, 18, 7, 3.5, c.dk(c.paper)) + stwLoaf(cx, 43, .95, c)
    + stwAwn(L + 1, 48, 56, '#c98f56', c.paper, c)
    + stwWin(L + 3, 58, 30, 18, c, trim) + `<path d="M${L + 5} 67h26" stroke="${trim}" stroke-width="1"/>` + stwLoaf(L + 10, 64.6, .7, c) + stwBun(L + 18, 64.4, .7, c) + stwLoaf(L + 26, 64.6, .7, c) + stwBun(L + 11, 72.4, .7, c) + stwBun(L + 18, 72.4, .7, c) + stwLoaf(L + 26, 72.6, .7, c)
    + stwDoor(cx + 7, 56, 15, 26, c, trim)
    // 麵粉袋（蛋蛋島 flourbag 重畫）
    + stwP(`M${cx + 24} 82q-1.6 -7 .8 -10h6q2.4 3 .8 10z`, c.dk('#fffaf0')) + `<path d="M${cx + 25.5} 72l1 -1.6h3l1 1.6" fill="${c.dk('#fffaf0')}"/><circle cx="${cx + 27.8}" cy="77.5" r="1.3" fill="${c.dk('#ffd45c')}"/>`;
}
function stwHam(cx, c){
  const L = cx - 29, wall = c.dk('#ffdbe6'), roof = c.dk('#ff8fb8'), trim = c.dk('#c95f86');
  return stwR(L, 35, 58, 47, 2, wall) + stwR(L - 2, 29, 62, 8, 4, roof)
    + stwO(cx, 23, 8.5, roof) + `<ellipse cx="${cx}" cy="24" rx="4.6" ry="3.4" fill="${c.dk('#ffc2d6')}"/><circle cx="${cx - 1.6}" cy="24" r="1" fill="${trim}"/><circle cx="${cx + 1.6}" cy="24" r="1" fill="${trim}"/>`
    + stwAwn(L + 1, 43, 56, '#ff8fb8', c.paper, c)
    + stwWin(L + 3, 57, 28, 19, c, trim) + stwR(L + 7, 69, 6, 5, 1, c.dk('#c98a5a')) + stwR(L + 15, 67, 5, 7, 1, c.dk('#7fb7c9')) + stwO(L + 25, 70.5, 2.6, c.dk(c.a1))
    + stwDoor(cx + 6, 55, 16, 27, c, trim)
    // 門口的貨箱：果子、花
    + stwR(cx - 26, 75, 11, 7, 1, c.dk('#c98a5a')) + stwO(cx - 23, 74, 2, c.dk(c.a1)) + stwO(cx - 19, 74, 2, c.dk('#ffd36e'))
    + stwR(cx - 13, 76, 9, 6, 1, c.dk('#c98a5a')) + stwO(cx - 10.5, 75, 1.8, c.dk('#f6a6c1')) + stwO(cx - 7, 75, 1.8, c.dk('#9fb4ea'));
}
function stwTrain(x, y, k, c, col){
  const g = (v) => v * k;
  return stwR(x, y, g(56), g(22), g(5), c.dk(col)) + [0, 1, 2, 3].map(i => `<rect x="${x + g(5 + i * 12.5)}" y="${y + g(4)}" width="${g(9)}" height="${g(8)}" rx="${g(2)}" fill="${c.glass}"/>`).join('')
    + `<rect x="${x}" y="${y + g(14)}" width="${g(56)}" height="${g(2.6)}" fill="${c.dk(c.paper)}" opacity=".85"/>`
    + [10, 28, 46].map(v => `<circle cx="${x + g(v)}" cy="${y + g(22.5)}" r="${g(3.4)}" fill="${c.dk('#5a4a6e')}"/><circle cx="${x + g(v)}" cy="${y + g(22.5)}" r="${g(1.2)}" fill="${c.dk('#ffd45c')}"/>`).join('');
}
function stwStation(cx, c){
  const L = cx - 50, blue = c.dk('#3f6f93'), wall = c.dk('#dfe3f0'), trim = c.dk('#5a6a8a');
  return stwR(cx + 12, 36, 36, 46, 2, wall) + stwP(`M${cx + 9} 38L${cx + 30} 25L${cx + 51} 38z`, blue)
    + stwO(cx + 30, 43, 4.6, c.dk(c.paper)) + `<path d="M${cx + 30} 43v-3M${cx + 30} 43h2.4" stroke="${trim}" stroke-width=".9" stroke-linecap="round"/>`
    + stwWin(cx + 15, 52, 12, 10, c, trim) + stwDoor(cx + 31, 55, 13, 27, c, trim)
    // 月台的棚子和柱子、火車（蛋蛋島 train 重畫）
    + `<path d="M${L} 78h${70}" stroke="${c.dk('#8a7a9a')}" stroke-width="1"/>`
    + stwTrain(L + 3, 51, 1, c, '#ff8fb8')
    + [L + 2, L + 34, L + 64].map(x => stwR(x, 41, 1.8, 35, .8, trim)).join('') + stwR(L - 1, 37, 70, 5, 2, blue)
    + stwR(L, 76, 100, 6, 1, c.stone2) + `<rect x="${L}" y="76" width="100" height="1.2" fill="${c.dk('#ffd45c')}"/>`
    // 站牌、月台燈
    + stwR(cx + 3.2, 60, 1.6, 16, .8, c.dk('#8a7a9a')) + stwO(cx + 4, 57, 4.6, c.dk(c.paper)) + `<circle cx="${cx + 4}" cy="57" r="3.6" fill="none" stroke="${c.dk('#7fd6a6')}" stroke-width="1.4"/><path d="M${cx + 1.8} 57h4.4" stroke="${trim}" stroke-width="1" stroke-linecap="round"/>`
    + `<path d="M${L + 50} 42v3.4" stroke="${trim}" stroke-width=".8"/>` + (c.dark ? `<circle cx="${L + 50}" cy="47.6" r="6" fill="${c.sun}" opacity=".25"/>` : '') + `<circle cx="${L + 50}" cy="47.4" r="1.5" fill="${c.dark ? c.sun : ydMix(c.paper, c.sun, .35)}"/>` + stwP(`M${L + 46.6} 47l1.4-2.4h4l1.4 2.4z`, trim, .6);
}
// 整條街（430×100）
function stwArt(c){
  const hills = ydSh(`<path d="M0 60c30-14 60-16 90-6 34-14 70-14 104-2 30-12 64-14 96-4 36-12 72-12 110 0 12-2 22-2 30 0v34H0z"/>`, ydMix(c.hill2, c.sky, .45), 1, .12)
    + ydSh(`<path d="M0 70c40-10 80-10 120-2 40-10 90-10 130 0 40-8 90-8 130 0 20-4 36-4 50-2v26H0z"/>`, ydMix(c.hill, c.sky, .4), 1, .12);
  const back = hills + stwBldg(0, 24, 40, '#7f6ab3', c, 3) + stwBldg(96, 22, 52, '#5b6aa8', c, 7) + stwBldg(120, 16, 38, '#8a6aa6', c, 11) + stwBldg(186, 18, 46, '#6a5aa0', c, 5)
    + stwBldg(282, 26, 56, '#5b6aa8', c, 13) + stwBldg(412, 18, 44, '#7f6ab3', c, 17);
  const ground = `<rect x="0" y="82" width="${STW_W}" height="18" fill="${c.road}"/><rect x="0" y="82" width="${STW_W}" height="5" fill="${c.walk}"/>`
    + `<rect x="0" y="86.4" width="${STW_W}" height="1.6" fill="${c.stone2}"/>`
    + Array.from({length: 43}, (_, i) => `<path d="M${i * 10 + 5} 82v4.4" stroke="${ydMix(c.walk, c.ink, .15)}" stroke-width=".5"/>`).join('')
    + Array.from({length: 22}, (_, i) => `<rect x="${i * 20 + 4}" y="93.4" width="9" height="1.2" rx=".6" fill="${c.paper}" opacity="${c.dark ? .3 : .55}"/>`).join('')
    + (c.wet ? [[40, 84.6, 7], [128, 91, 9], [214, 84.8, 6], [300, 96, 10], [392, 90, 8]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="1.1" fill="${c.water2}" opacity=".75"/>`).join('') : '');
  return `<svg class="stw-art" viewBox="0 0 ${STW_W} 100" preserveAspectRatio="none" aria-hidden="true">${back}${ground}
    ${stwHouse(10, c)}${stwFence(20, 12, c)}
    ${stwCafe(STW_SHOPS.cafe.cx, c)}${stwLamp(104, c)}${stwTree(116, c)}
    ${stwBakery(STW_SHOPS.bakery.cx, c)}${stwLamp(196, c)}${stwFence(201, 14, c)}
    ${stwHam(STW_SHOPS.ham.cx, c)}${stwLamp(290, c)}${stwTree(302, c)}
    ${stwStation(STW_SHOPS.station.cx, c)}${stwLamp(420, c)}</svg>`;
}
// 天上（高 50）：寬度照畫面的比例（w），寬的畫面多畫幾段雲和星星，太陽月亮不會跟著放大
function stwSkySVG(c, w){
  w = Math.max(100, Math.round(w || 100));
  const n = Math.ceil(w / 100);
  const stars = c.dark && !c.wet ? Array.from({length: 22 * n}, (_, i) => `<circle cx="${((i * 37 + 7) % 100) + 100 * Math.floor(i / 22)}" cy="${(i * 23 + 5) % 40}" r="${i % 3 ? .35 : .55}" fill="${c.sun}"/>`).join('') : '';
  const sx = w - 20, sun = c.wet ? '' : c.dark ? `<circle cx="${sx}" cy="12" r="4.4" fill="${c.sun}"/><circle cx="${sx - 2}" cy="11" r="3.8" fill="${c.sky}"/>` : `<circle cx="${sx}" cy="13" r="5.4" fill="${c.sun}"/>`;
  const cl = Array.from({length: n}, (_, i) => (c.wet ? `${ydCloud(4 + i * 100, 10, 1.1, c.cl)}${ydCloud(36 + i * 100, 6, 1, c.cl)}${ydCloud(66 + i * 100, 12, 1.2, c.cl)}` : `${ydCloud(8 + i * 100, 16, .8, c.cl)}${ydCloud(46 + i * 100, 9, .6, c.cl)}`)).join('');
  return `<svg viewBox="0 0 ${w} 50" preserveAspectRatio="xMidYMin slice" aria-hidden="true">${stars}${sun}${cl}</svg>`;
}

/* ---------- 畫面 ---------- */
let stwIn = '', stwKey = '', stwSay = 0;
const stwOpenNow = () => { const e = $('#stw'); return !!(e && !e.hidden); };
function stwEl(){
  let e = $('#stw'); if (e) return e;
  e = document.createElement('div'); e.className = 'stw'; e.id = 'stw'; e.hidden = true;
  e.setAttribute('role', 'dialog'); e.setAttribute('aria-label', '出門逛街');
  e.innerHTML = `<div class="stw-top"><button type="button" class="ib w stw-home" aria-label="回家">${STW_HOME}</button><b class="stw-ttl">${STW_ICON}<span>出門逛街</span></b>
      <span class="coin stw-coin" role="button" tabindex="0" aria-label="幣，點一下看怎麼賺">${COIN}<span class="stw-n">0</span></span></div>
    <div class="stw-view"><div class="stw-sky"></div><div class="stw-sc"><div class="stw-strip"></div></div><div class="stw-rain" aria-hidden="true"></div><div class="stw-in" hidden></div></div>
    <p class="stw-tip">往左右滑，點店門進去</p>`;
  screen.appendChild(e);
  e.querySelector('.stw-home').onclick = () => stwClose();
  e.querySelector('.stw-coin').onclick = () => { if (typeof earnOpen === 'function') earnOpen(false); };
  e.addEventListener('click', ev => {
    const b = ev.target.closest('[data-stw]'); if (b){ stwEnter(b.dataset.stw); return; }
    const k = ev.target.closest('[data-stwbuy]'); if (k){ stwBuy(k.dataset.stwbuy); return; }
    if (ev.target.closest('.stw-back')){ stwLeave(); return; }
    if (ev.target.closest('[data-stwbag]') && typeof tvBagOpen === 'function'){ tvBagOpen(); }
  });
  return e;
}
const stwKeyNow = () => { const c = ydC(); return [c.dark, c.wet, typeof skyPhase === 'function' ? skyPhase() : ''].join(); };
// 街上：哪一間店的窗戶裡有誰
const stwPx = (x, y) => `left:${(x / STW_W * 100).toFixed(2)}%;top:${y}%`;
function stwPaint(){
  const e = stwEl(), c = stwC();
  stwKey = stwKeyNow();
  e.classList.toggle('dk', c.dark); e.classList.toggle('wet', !!c.wet);
  e.style.setProperty('--stw-ink', c.dark ? '#fbf6ea' : '#23264a');
  const sk = e.querySelector('.stw-sky'); const vw = e.querySelector('.stw-view'), skH = Math.min(vw.clientHeight * .55, vw.clientWidth * .6) || 1; sk.innerHTML = stwSkySVG(c, vw.clientWidth / skH * 50); sk.style.background = `linear-gradient(${c.sky}, ${ydMix(c.sky, c.paper, c.dark ? .12 : .35)})`;
  const win = s => { const ds = stwHere(s).slice(0, 2), [x, y] = STW_SHOPS[s].win; return ds.map((d, i) => `<span class="stw-wd" style="${stwPx(x + i * 9, y)}">${dollPic(d)}</span>`).join(''); };
  const trip = typeof tvData === 'function' ? [...new Set(tvData().out.flatMap(o => o.ds || []))].filter(d => DOLL_NAME[d]).slice(0, 4) : [];
  e.querySelector('.stw-strip').innerHTML = stwArt(c)
    + STW_ORDER.map(s => { const o = STW_SHOPS[s]; return `<button type="button" class="stw-door" data-stw="${s}" style="left:${((o.cx - o.w / 2) / STW_W * 100).toFixed(2)}%;width:${(o.w / STW_W * 100).toFixed(2)}%" aria-label="進去${o.name}${stwHere(s).length ? '，' + andJoin(stwHere(s).map(d => DOLL_NAME[d])) + '在裡面' : ''}"></button>`
      + `<span class="stw-nm" style="left:${(o.cx / STW_W * 100).toFixed(2)}%">${o.name}</span>`; }).join('')
    + STW_ORDER.filter(s => s !== 'station').map(win).join('')
    + trip.map((d, i) => `<span class="stw-wd tr" style="${stwPx(STW_SHOPS.station.cx - 37.5 + i * 12.5, 59)}">${dollPic(d)}</span>`).join('')
    + `<span class="stw-ham" style="${stwPx(STW_SHOPS.ham.cx + 26.5, 82)}"><img src="${SPR.piggy}" alt=""></span>`;
  $('#stw .stw-n').textContent = S.coins;
  if (stwIn) stwInPaint();
}
function stwScroll(s, smooth){
  const sc = $('#stw .stw-sc'), st = $('#stw .stw-strip'); if (!sc || !st) return;
  const o = STW_SHOPS[s] || STW_SHOPS.cafe;
  sc.scrollTo({left: Math.max(0, st.offsetWidth * o.cx / STW_W - sc.clientWidth / 2), behavior: smooth && !REDUCE ? 'smooth' : 'auto'});
}
// 打開街：s 是要走到哪一間門口；enter 走到了就進去
function streetOpen(s, opt){
  if (VISIT) return;
  const o = opt || {};
  $('#sheet').hidden = true;
  const e = stwEl();
  const was = !e.hidden;
  e.hidden = false; stwIn = '';
  e.querySelector('.stw-in').hidden = true;
  stwPaint();
  if (!was) stwScroll(o.walk || !s ? 'cafe' : s, false);   // walk：從街頭走過去（火腿的小店那顆鈕）
  if (s){ stwScroll(s, true); if (o.enter) setTimeout(() => { if (stwOpenNow()) stwEnter(s); }, REDUCE ? 60 : o.walk ? 900 : 300); }
}
function stwClose(quiet){
  const e = $('#stw'); if (!e || e.hidden) return;
  e.hidden = true; stwIn = '';
  const w = stwWith();
  w.forEach(d => stwBack(d));
  if (!VISIT){ render(); if (typeof nsPaint === 'function') nsPaint(); if (typeof renderHud === 'function') renderHud(); }
  if (w.length && !quiet) toast(`${andJoin(w.map(d => DOLL_NAME[d]))}跟你一起回家了`);
}

/* ---------- 店裡 ---------- */
function stwEnter(s){
  if (!STW_SHOPS[s]) return;
  if (s === 'ham'){ if (typeof shopOpen === 'function') shopOpen(); return; }   // 火腿的小店：就是原本的小店
  stwIn = s;
  stwInPaint();
  const b = $('#stw .stw-in .stw-back'); if (b) b.focus({preventScroll: true});
}
function stwLeave(){ stwIn = ''; const i = $('#stw .stw-in'); if (i) i.hidden = true; stwPaint(); }
// 店裡現在有誰：自己來的＋跟你一起來的（車站另外加旅行中的，坐在火車上）
const stwInDolls = s => [...stwWith(), ...stwHere(s)].filter((d, i, a) => a.indexOf(d) === i);
const stwToday = () => { const t = todayStr(); let h = 0; for (const ch of t) h = (h * 31 + ch.charCodeAt(0)) % 9973; return STW_DRINKS[h % STW_DRINKS.length]; };
const stwPz = (inner, k) => (window.PAPER && typeof window.PAPER.paperize === 'function' ? window.PAPER.paperize(inner, k) : inner);
const stwPut = (id, x, y, w) => { const f = STW_CAFE[id]; return `<svg x="${x}" y="${y}" width="${w}" height="${w * f.vb[1] / f.vb[0]}" viewBox="0 0 ${f.vb[0]} ${f.vb[1]}">${stwPz(f.svg(), 'stw-' + id)}</svg>`; };
// 店裡的窗戶：天色、下雨跟著外面
const stwInWin = (x, y, w, h, c) => stwR(x, y, w, h, 2, c.dk('#8a5a45')) + `<rect x="${x + 1.6}" y="${y + 1.6}" width="${w - 3.2}" height="${h - 3.2}" rx="1" fill="${c.sky}"/>`
  + (c.wet ? Array.from({length: 6}, (_, i) => `<path d="M${x + 3 + i * (w - 6) / 6} ${y + 4}l-1.4 4" stroke="${c.paper}" stroke-width=".5" opacity=".7"/>`).join('') : c.dark ? `<circle cx="${x + w - 6}" cy="${y + 6}" r="2.2" fill="${c.sun}"/><circle cx="${x + 5}" cy="${y + 8}" r=".4" fill="${c.sun}"/><circle cx="${x + 9}" cy="${y + 4.5}" r=".4" fill="${c.sun}"/>` : `<circle cx="${x + w - 6}" cy="${y + 6}" r="2.6" fill="${c.sun}"/>`)
  + `<path d="M${x + w / 2} ${y + 1.6}v${h - 3.2}M${x + 1.6} ${y + h / 2}h${w - 3.2}" stroke="${c.dk('#8a5a45')}" stroke-width="1"/>`;
// 三間店裡的樣子（100×75）
function stwScene(s, c){
  const plank = (y0, col) => Array.from({length: 5}, (_, i) => `<path d="M0 ${y0 + 3 + i * 6}h100" stroke="${ydMix(col, c.ink, .12)}" stroke-width=".5"/>`).join('');
  if (s === 'cafe'){
    const wall = c.dk('#f6e6cf'), floor = c.dk('#b98a62');
    return `<rect width="100" height="48" fill="${wall}"/><rect y="38" width="100" height="10" fill="${c.dk('#c98f56')}"/><rect y="48" width="100" height="27" fill="${floor}"/>${plank(48, floor)}`
      + stwInWin(70, 8, 22, 22, c) + stwPut('cafesign', 36, 3, 26) + stwPut('menuboard', 9, 9, 15) + stwPut('cafelamp', 29, 0, 6) + stwPut('cafelamp', 64, 0, 6)
      + stwPut('coffeetree', 4, 34, 13) + stwPut('cafebar', 30, 33, 42) + stwPut('espresso', 63.5, 32.2, 8) + stwPut('beansack', 80, 41, 12);
  }
  if (s === 'bakery'){
    const wall = c.dk('#fbeed8'), floor = c.dk('#e9d2b4'), wood = c.dk('#a8653f');
    const shelf = y => stwR(8, y, 40, 2.4, 1, wood) + [12, 20, 28, 36, 44].map((x, i) => (i % 2 ? stwBun(x, y - 2.4, .9, c) : stwLoaf(x, y - 2.2, .9, c))).join('');
    return `<rect width="100" height="50" fill="${wall}"/><rect y="50" width="100" height="25" fill="${floor}"/>`
      + Array.from({length: 9}, (_, i) => `<path d="M${i * 12 + 6} 50v25" stroke="${ydMix(floor, c.ink, .1)}" stroke-width=".5"/>`).join('')
      + stwR(6, 8, 44, 40, 2, c.dk('#d9b48a')) + shelf(18) + shelf(30) + shelf(42)
      // 烤爐（蛋蛋島 ovenprop 重畫）
      + stwP('M60 50V30Q60 14 77 14Q94 14 94 30V50z', c.dk('#e8b89a')) + stwP('M68 50V38Q68 28 77 28Q86 28 86 38V50z', c.dk('#5a3424'))
      + `<path d="M71 50Q73 42 77 40Q81 42 83 50z" fill="${c.dk('#ffb02e')}"/><path d="M74.5 50Q75.5 45 77 44Q78.5 45 79.5 50z" fill="#ffe28a"/>` + stwR(86, 6, 6, 10, 1.2, c.dk('#c98f6b'))
      // 櫃台和籃子、麵粉袋
      + stwR(20, 52, 44, 16, 2, wood) + stwR(18, 50, 48, 3.4, 1.5, c.dk('#fbf6ea')) + stwP('M28 50l2-5h12l2 5z', c.dk('#d9a35f')) + stwLoaf(33, 45.5, .8, c) + stwBun(39, 45.5, .8, c)
      + stwP('M84 70q-2 -10 1 -14h8q3 4 1 14z', c.dk('#fffaf0')) + `<circle cx="89" cy="64" r="1.6" fill="${c.dk('#ffd45c')}"/>`;
  }
  // 車站：月台、火車停在那裡
  const sky = `<rect width="100" height="75" fill="${c.sky}"/>` + (c.dark && !c.wet ? Array.from({length: 10}, (_, i) => `<circle cx="${(i * 37 + 9) % 100}" cy="${(i * 19 + 3) % 22}" r=".45" fill="${c.sun}"/>`).join('') : '')
    + (c.wet ? '' : `<circle cx="86" cy="9" r="4" fill="${c.sun}"/>${c.dark ? `<circle cx="84.4" cy="8" r="3.4" fill="${c.sky}"/>` : ''}`);
  return sky + ydSh('<path d="M0 44c14-8 30-9 46-3 16-8 36-8 54 1v10H0z"/>', ydMix(c.dk(c.hill2), c.sky, .3), .8, .12) + stwR(0, 9, 100, 5, 2, c.dk('#3f6f93')) + [6, 50, 94].map(x => stwR(x - 1, 14, 2, 46, 1, c.dk('#5a6a8a'))).join('')
    + stwTrain(10, 26, 1.42, c, '#ff8fb8') + `<rect y="58" width="100" height="1" fill="${c.dk('#8a7a9a')}"/>`
    + stwR(0, 60, 100, 15, 0, c.stone2) + `<rect y="60" width="100" height="1.4" fill="${c.dk('#ffd45c')}"/>`
    + stwR(66, 56, 18, 3, 1.4, c.dk('#c98a5a')) + stwR(68, 59, 1.6, 5, .6, c.dk('#8a5a45')) + stwR(80.4, 59, 1.6, 5, .6, c.dk('#8a5a45'))
    + stwR(91.2, 38, 1.6, 22, .8, c.dk('#8a7a9a')) + stwO(92, 34, 5, c.dk(c.paper)) + `<circle cx="92" cy="34" r="3.9" fill="none" stroke="${c.dk('#7fd6a6')}" stroke-width="1.4"/>`;
}
// 娃娃在店裡站哪裡（x, y：腳底，單位跟店裡一樣 100×75）
const STW_SPOT = {cafe: [[22, 70], [50, 72], [70, 70], [88, 68]], bakery: [[70, 70], [52, 72], [86, 72], [12, 70]], station: [[18, 72], [40, 73], [62, 72], [82, 71]]};
function stwInPaint(){
  const s = stwIn, box = $('#stw .stw-in'); if (!box || !STW_SHOPS[s]) return;
  const c = stwC(), o = STW_SHOPS[s], ds = stwInDolls(s).slice(0, 4);
  const trip = s === 'station' && typeof tvData === 'function' ? tvData().out : [];
  const tripD = [...new Set(trip.flatMap(x => x.ds || []))].filter(d => DOLL_NAME[d]).slice(0, 4);
  const sp = STW_SPOT[s];
  const doll = (d, i) => `<span class="stw-idoll" data-d="${d}" style="left:${sp[i][0]}%;top:${(sp[i][1] / 75 * 100).toFixed(1)}%">${dollPic(d)}</span>`;
  const win = tripD.map((d, i) => `<span class="stw-idoll tr" style="left:${(10 + 1.42 * (5 + i * 12.5 + 4.5)).toFixed(1)}%;top:${((26 + 1.42 * 12) / 75 * 100).toFixed(1)}%">${dollPic(d)}</span>`).join('');
  box.innerHTML = `<div class="stw-ibar"><button type="button" class="btn sm stw-back">回到街上</button><b>${o.name}</b></div>
    <div class="stw-ibody"><div class="stw-scene" aria-hidden="true"><svg viewBox="0 0 100 75" preserveAspectRatio="xMidYMid meet">${stwScene(s, c)}</svg>${win}${ds.map(doll).join('')}</div>
      <div class="stw-panel">${stwPanel(s, ds, trip)}</div></div>`;
  box.hidden = false;
}
const stwCupIc = col => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 9h12v5a6 6 0 0 1-12 0z" fill="${col}"/><path d="M17 10.500a3 3 0 0 1 0 6" fill="none" stroke="${col}" stroke-width="2"/><path d="M9 3.500c-1 1.500 1 2.500 0 4M13 3.500c-1 1.500 1 2.500 0 4" stroke="#c9b5a0" stroke-width="1.400" fill="none" stroke-linecap="round"/></svg>`;
function stwPanel(s, ds, trip){
  const who = ds.length ? `<p class="stw-who">${andJoin(ds.map(d => DOLL_NAME[d]))}在這裡</p>` : '';
  const buy = (id, p, label) => `<button type="button" class="btn y sm" data-stwbuy="${id}" aria-label="${label}，${p} 枚幣">${COIN}${p}</button>`;
  if (s === 'cafe'){
    const r = stwToday();
    return `${who}<div class="stw-rec">${stwCupIc(r.c)}<span><small>今日推薦</small><b>${r.name}</b></span>${buy(r.id, r.p, '點一杯' + r.name)}</div>
      <ul class="stw-menu">${STW_DRINKS.filter(x => x.id !== r.id).map(x => `<li>${stwCupIc(x.c)}<b>${x.name}</b>${buy(x.id, x.p, '點一杯' + x.name)}</li>`).join('')}</ul>
      <p class="bk-note">點一杯在這裡喝。帶娃娃來，就是牠喝。</p>`;
  }
  if (s === 'bakery'){
    const t = typeof tvData === 'function' ? tvData() : null, nb = t && typeof tvHaveN === 'function' ? tvHaveN('bun') : 0, nr = stwData().bread;
    return `${who}<ul class="stw-menu">
      <li>${TV_GOODS.bun.ic}<span class="stw-bt"><b>菠蘿麵包</b><small>放進背包，出門帶著吃（去近的地方）・有 ${nb} 個</small></span>${nb >= TV_INV_MAX ? '<small class="stw-full">放不下了</small>' : buy('bun', TV_GOODS.bun.price, '買菠蘿麵包')}</li>
      <li><svg viewBox="8 0 24 18" aria-hidden="true">${ydSnackSVG('bread', ydC())}</svg><span class="stw-bt"><b>小餐包</b><small>放在花園的點心盤，會有新的小客人・有 ${nr} 個</small></span>${nr >= STW_BREAD_MAX ? '<small class="stw-full">放不下了</small>' : buy('roll', STW_ROLL, '買小餐包')}</li></ul>
      <p class="bk-note">今天出爐的，香香的。</p>`;
  }
  const rows = trip.map(o => `<li>${typeof tvOutLine === 'function' ? tvOutLine(o) : ''}</li>`).join('');
  return `${who}<div class="al-sec">現在在旅行的</div>${rows ? `<ul class="stw-trip">${rows}</ul>` : '<p class="bk-note">現在沒有人去旅行。背包整理好，大家就會自己出發。</p>'}
    <div class="ml-ft"><button type="button" class="btn" data-stwbag="1">打開背包</button></div>`;
}
// 店裡的娃娃說一句話
function stwSays(d, text){
  const el = $(`#stw .stw-idoll[data-d="${d}"]`); if (!el) return;
  $('#stw').querySelectorAll('.stw-say').forEach(x => x.remove());
  const b = document.createElement('span'); b.className = 'stw-say'; b.textContent = text;
  b.style.left = el.style.left; b.style.top = `calc(${el.style.top} - 24%)`;   // 頭頂上面
  el.parentNode.appendChild(b);
  clearTimeout(stwSay); stwSay = setTimeout(() => b.remove(), 3200);
}
const STW_SIP = ['喝了一口，眼睛瞇起來', '捧著杯子，慢慢吹涼', '喝到嘴邊沾了一圈', '喝完了，還在看菜單'];
const STW_SIP_D = {sloth: '喝一口，就停下來看窗外好久', nyanko: '說這杯可以，下次再來', snoopy: '說要邊喝邊寫下一章', piggy: '問這杯可不可以算便宜一點'};
const STW_ROLL = 2;
function stwBuy(id){
  const s = stwIn, st = stwData();
  const pay = p => { if (S.coins < p){ toast(`還差 ${p - S.coins} 枚幣`); return false; } S.coins -= p; return true; };
  const ds = stwInDolls(s);
  if (s === 'cafe'){
    const x = STW_DRINKS.find(z => z.id === id); if (!x || !pay(x.p)) return;
    st.dk++;
    const d = stwWith()[0] || ds[Math.floor(Math.random() * ds.length)];
    save(); stwAfterBuy();
    if (d){ stwSays(d, STW_SIP_D[d] && Math.random() < .5 ? STW_SIP_D[d] : STW_SIP[Math.floor(Math.random() * STW_SIP.length)]); toast(`${DOLL_NAME[d]}喝了一杯${x.name}`); }
    else toast(`點了一杯${x.name}，坐在窗邊慢慢喝完了`);
    return;
  }
  if (s === 'bakery'){
    if (id === 'bun'){
      const t = tvData(); if (tvHaveN('bun') >= TV_INV_MAX){ toast('背包放不下了'); return; }
      if (!pay(TV_GOODS.bun.price)) return;
      t.inv.bun = (t.inv.bun || 0) + 1; st.bk++;
      save(); stwAfterBuy(); toast('買了菠蘿麵包，點客廳門邊的背包放進去');
    } else if (id === 'roll'){
      if (st.bread >= STW_BREAD_MAX){ toast('花園的小餐包放不下了'); return; }
      if (!pay(STW_ROLL)) return;
      st.bread++; st.bk++;
      save(); stwAfterBuy(); toast('買了小餐包，可以放在花園的點心盤');
    } else return;
    if (ds.length) stwSays(ds[0], '聞起來好香');
  }
}
function stwAfterBuy(){ if (typeof renderHud === 'function') renderHud(); const n = $('#stw .stw-n'); if (n) n.textContent = S.coins; stwInPaint(); }

/* ---------- 背包的菠蘿麵包（只在麵包店賣，小店不賣：tvShopHTML 跳過有 bake 的） ---------- */
TV_GOODS.bun = {slot: 'food', bake: 1, name: '菠蘿麵包', price: 5, tip: '去近的地方', ic: tvIc('<circle cx="16" cy="18.500" r="11" fill="#1b2140" opacity=".2"/><circle cx="16" cy="17" r="11" fill="#ffcf7a"/><path d="M9 11l14 12M23 11L9 23M6.500 16l9 8M25.500 16l-9 8M11 7.500l10 8.500M21 7.500l-10 8.500" stroke="#e0a85a" stroke-width="1.300" stroke-linecap="round"/>')};

/* ---------- 娃娃自己出門 ---------- */
let stwNext = Date.now() + (3 + Math.random() * 5) * 6e4;
function stwCanGo(d){
  if (!DOLL_N[d] || stwOut()[d]) return false;
  const r = stwRoomOf(d); if (!r) return false;
  if (typeof asleep === 'function' && asleep(d)) return false;
  const it = home[r].items.find(i => i.kind === 'doll' && i.id === d);
  if (typeof RV !== 'undefined' && it && RV[it.uid]) return false;   // 正在串門子
  if (typeof hideGet === 'function' && (hideGet() || {}).d === d) return false;   // 正在躲
  if (typeof skitOn !== 'undefined' && skitOn) return false;
  return true;
}
// 出門：在這一間的先說一句，再走
function stwGoOut(d, s){
  s = s || (STW_FAV[d] && Math.random() < .7 ? STW_FAV[d] : STW_AUTO[Math.floor(Math.random() * STW_AUTO.length)]);
  if (!stwCanGo(d)) return false;
  const it = stwRoomOf(d) === roomId ? items.find(i => i.kind === 'doll' && i.id === d) : null;
  if (it && typeof roamSay === 'function'){ try { roamSay(it, `我去${STW_SHOPS[s].name}一下`); } catch (e) {} }
  return stwTake(d, s, 0);
}
function stwTick(force){
  if (VISIT) return;
  const out = stwOut(), now = Date.now();
  Object.keys(out).forEach(d => {
    const o = out[d]; if (o.w) return;
    if (now >= o.t1 || (typeof asleep === 'function' && asleep(d))){
      const here = o.r === roomId && !stwOpenNow();
      stwBack(d);
      if (here) toast(`${DOLL_NAME[d]}從${STW_SHOPS[o.s] ? STW_SHOPS[o.s].name : '外面'}回來了`);
      if (stwOpenNow()) stwPaint();
    }
  });
  if (!force && (now < stwNext || document.hidden || (typeof roamOn !== 'undefined' && !roamOn))) return;
  stwNext = now + (6 + Math.random() * 10) * 6e4;
  if (!force && Math.random() > .45) return;
  if (Object.keys(out).filter(d => !out[d].w).length >= 2) return;
  const can = DOLLS.filter(stwCanGo); if (!can.length) return;
  const w = can.map(d => (STW_FAV[d] ? 2 : 1)), sum = w.reduce((a, b) => a + b, 0);
  let r = Math.random() * sum, d = can[can.length - 1];
  for (let i = 0; i < can.length; i++){ r -= w[i]; if (r <= 0){ d = can[i]; break; } }
  stwGoOut(d);
  if (stwOpenNow()) stwPaint();
}
// 轉向、改視窗大小：天上照新的比例重畫
{ let t = 0; addEventListener('resize', () => { clearTimeout(t); t = setTimeout(() => { if (stwOpenNow()) stwPaint(); }, 200); }); }
setInterval(() => { try { stwTick(); if (stwOpenNow() && stwKeyNow() !== stwKey) stwPaint(); } catch (e) { console.info('[street] 這一輪跳過', e); } }, 20000);

/* ---------- 房間右下角的紙條：「去咖啡店了」 ---------- */
{
  const prev = nsList;
  nsList = function(){
    const l = prev(); if (VISIT) return l;
    const out = stwOut();
    Object.keys(out).forEach(d => {
      const o = out[d]; if (o.w || o.r !== roomId || !DOLL_NAME[d] || !STW_SHOPS[o.s]) return;
      const nm = STW_SHOPS[o.s].name;
      l.push({t: `${DOLL_NAME[d]}<br>去${nm}了`, line: `${DOLL_NAME[d]}去${nm}了，大概${tvWhen(o.t1)}回來`, go: () => streetOpen(o.s, {enter: 1})});
    });
    return l;
  };
}

/* ---------- 點娃娃：「帶牠出門」 ---------- */
function stwChip(it){
  room.querySelectorAll('.stw-chip').forEach(c => c.remove());
  const [x, y] = typeof roamPos === 'function' ? roamPos(it) : [it.x, it.y];
  const b = document.createElement('button');
  b.className = 'hide-chip stw-chip'; b.textContent = '帶牠出門';
  b.style.left = Math.max(14, Math.min(86, x)) + '%'; b.style.top = Math.min(96, roomY(y) + 1.5) + '%';
  b.addEventListener('pointerdown', e => e.stopPropagation());
  b.addEventListener('click', e => { e.stopPropagation(); b.remove(); stwAsk(it.id); });
  room.appendChild(b);
  // 讓開「躲起來」那顆和娃娃的泡泡：排在它們下面
  const H = room.clientHeight, over = [...room.querySelectorAll('.hide-chip:not(.stw-chip), .say.dn')];
  over.forEach(o => { if (H && Math.abs(b.offsetLeft - o.offsetLeft) < (b.offsetWidth + o.offsetWidth) / 2 && b.offsetTop < o.offsetTop + o.offsetHeight + 4) b.style.top = Math.min(96, (o.offsetTop + o.offsetHeight + 6) / H * 100) + '%'; });
  setTimeout(() => b.remove(), 4200);
}
function stwAsk(d){
  if (!stwCanGo(d)){ toast(typeof asleep === 'function' && asleep(d) ? `${DOLL_NAME[d]}在睡覺` : `${DOLL_NAME[d]}現在走不開`); return; }
  openSheet(`<div class="hd">${STW_ICON}<span>帶${DOLL_NAME[d]}出門</span></div>
    <p class="st-hi">要去哪裡？回家的時候一起回來。</p>
    <div class="stw-pick">${STW_ORDER.map(s => `<button type="button" class="btn" data-stwgo="${s}">${STW_SHOPS[s].name}</button>`).join('')}</div>`);
  $('#sheet').querySelectorAll('[data-stwgo]').forEach(b => { b.onclick = () => { const s = b.dataset.stwgo; $('#sheet').hidden = true; if (stwTake(d, s, 1)) streetOpen(s, {enter: 1}); }; });
  evOpen = false; alOpen = false;
}
{ const prev = onDollTap; onDollTap = function(it){
    prev(it);
    try {
      room.querySelectorAll('.stw-chip').forEach(c => c.remove());
      if (typeof skitOn !== 'undefined' && skitOn) return;
      if (VISIT || !it || it.kind !== 'doll' || !$('#sheet').hidden || (typeof asleep === 'function' && asleep(it.id))) return;
      if (typeof RV !== 'undefined' && RV[it.uid]) return;
      stwChip(it);
    } catch (e) { console.info('[street] 帶牠出門的小按鈕沒冒出來', e); }
  }; }

/* ---------- 客廳左邊的大門、小屋地圖、去擺家具時先回家 ---------- */
if (typeof fixPaint === 'function'){ const fp = fixPaint; fixPaint = function(){
  fp.apply(this, arguments);
  if (roomId !== 'living' || VISIT) return;
  const el = document.createElement('button');
  el.className = 'fx fx-pass l stw-gate'; el.innerHTML = FIX.pass('street', 'l');
  el.setAttribute('style', 'left:0;width:9%;bottom:calc(100% - var(--wh,52%))'); el.setAttribute('aria-label', '出門逛街');
  el.addEventListener('click', () => streetOpen());
  room.appendChild(el);
}; }
{ const prev = mapOpen; mapOpen = function(){
    prev.apply(this, arguments);
    const box = $('#sheet .hm-out'); if (!box || VISIT) return;
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'hm-c hm-st'; b.setAttribute('aria-label', '出門逛街，咖啡店、麵包店、火腿的小店、車站');
    b.innerHTML = `<span class="hm-pic">${stwArt(stwC()).replace('class="stw-art" viewBox="0 0 430 100" preserveAspectRatio="none"', 'class="hm-art" viewBox="0 14 430 74" preserveAspectRatio="xMidYMid slice"')}</span><span class="hm-nm">${STW_ICON}出門逛街</span>`;
    b.onclick = () => { $('#sheet').hidden = true; streetOpen(); };
    box.appendChild(b);
  }; }
{ const prev = furnGo; furnGo = function(){ stwClose(true); return prev.apply(this, arguments); }; }

stwData();
try { stwFix(); } catch (e) { console.info('[street] 對出門的娃娃時出錯，先跳過', e); }
if (!VISIT && roomId === 'living') fixPaint();
