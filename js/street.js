/* ================= 出門逛街第一期（2026-12-05，「小窩最新更新」轉來使用者要的） =================
   小窩外面多一條往左右滑的街，像蛋蛋島的地圖一站接一站：咖啡店、麵包店、火腿的小店、車站。
   - 怎麼去：客廳左邊的大門（以前那一邊沒有門口）；左邊那排的「地圖」按鈕打開出門地圖（1203-73 起；以前是小屋地圖下面的「出門逛街」）；火腿的小店那顆鈕照舊在，按了走到小店門口、走進店裡。
   - 1203-46：街和店裡跟房間一樣大（同一個框）；店裡平常只看到店和娃娃，點黑板菜單、麵包櫃或價目表、售票窗口才升起品項和價錢的小卡；
     火腿的小店有了店裡（櫃台、火腿站在後面、牆上掛的家具、放票和鑰匙的小櫃子、櫥窗），點櫃台或火腿打開原本的小店清單（js/shop.js 不動）。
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
let STW_W = 430;   // 街多長：聖誕市集（js/xmas.js）開市的時候，車站後面多一段，會改成比較長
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
    ${stwFCup(22, 10, .8)}${stwFCup(76, 10, .8)}<rect x="46" y="2" width="20" height="12" rx="3" fill="#ffd66b" ${st('#d99a1c',1.600)}/><path d="M50 2c0-3 12-3 12 0" fill="none" ${st('#d99a1c',1.600)}/>`},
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

/* 火腿的小店店裡的擺設（1203-47）：跟上面咖啡店那幾件同一種畫法（填色＋深一點的描邊，畫的時候一樣剪成紙），
   顏色用咖啡店、麵包店的暖紙色，只帶一點粉。一樣只畫在店裡，不進家具、扭蛋、收納架。 */
const stwHKey = (x, y, col, dk) => `<circle cx="${x}" cy="${y}" r="4" fill="none" ${st(dk, 2.200)}/><path d="M${x + 4} ${y}h11M${x + 11} ${y}v3.500M${x + 14} ${y}v2.600" fill="none" ${st(dk, 2.200)}/><circle cx="${x}" cy="${y}" r="1.500" fill="${col}"/>`;
const stwHTk = (x, y, col, dk, m) => `<rect x="${x}" y="${y}" width="15" height="9" rx="2" fill="${col}" ${st(dk, 1.400)}/>`
  + (m ? `<path d="M${x + 4} ${y + 5.500}l7-2.600M${x + 7} ${y + 2.600}l1.300 3.600" ${st('#fff', 1.300)}/>` : `<path d="M${x + 3.500} ${y + 5.500}q1.800 1.600 3.600 0t3.600 0" fill="none" ${st('#fff', 1.300)}/><path d="M${x + 6} ${y + 4.200}h3.400l-1.700-2.400z" fill="#fff"/>`);
const STW_HAM = {
  hamcounter:{vb:[120,66],svg:()=>`
    <rect x="8" y="28" width="104" height="36" rx="4" fill="#d9a07a" ${st('#9a6431',2.200)}/>
    <path d="M30 32v28M90 32v28" ${st('#9a6431',1.600)} opacity=".6"/>
    <rect x="2" y="20" width="116" height="10" rx="4" fill="#fff6ea" ${st('#e0a85a',2)}/>
    <circle cx="60" cy="46" r="10" fill="#f6b8c8" ${st('#d9809a',1.800)}/><ellipse cx="60" cy="48" rx="5.500" ry="4" fill="#ffdbe4" ${st('#d9809a',1.200)}/>
    <circle cx="58" cy="48" r="1.100" fill="#b8607a"/><circle cx="62" cy="48" r="1.100" fill="#b8607a"/>
    <rect x="10" y="6" width="26" height="15" rx="3" fill="#cfd6e6" ${st('#7a86a6',1.800)}/><rect x="14" y="2" width="18" height="7" rx="2" fill="#3f4a5a" ${st('#23264a',1.200)}/>
    <path d="M15 13h4M21 13h4M27 13h4M15 17h4M21 17h4M27 17h4" ${st('#7a86a6',1.600)}/>
    <path d="M94 20a8 8 0 0 1 16 0z" fill="#ffd66b" ${st('#d99a1c',1.800)}/><circle cx="102" cy="10.500" r="2" fill="#ffd66b" ${st('#d99a1c',1.400)}/>`},
  keycab:{vb:[56,124],svg:()=>`
    <path d="M2 31L28 6L54 31z" fill="#f6b8c8" ${st('#d9809a',2.200)}/>
    <rect x="6" y="28" width="44" height="94" rx="4" fill="#fff6ea" ${st('#c9a27e',2.200)}/>
    <rect x="11" y="34" width="34" height="82" rx="2" fill="#e8eef6" ${st('#c9a27e',1.400)}/>
    <path d="M11 62h34M11 90h34" ${st('#c9a27e',2)}/>
    ${stwHKey(16, 46, '#ffd66b', '#d99a1c')}${stwHKey(22, 54, '#cfd6e6', '#7a86a6')}
    ${stwHTk(13, 70, '#f6b8c8', '#d9809a', 1)}${stwHTk(28, 67, '#a8d0de', '#6f9fb0', 0)}
    ${stwHTk(13, 98, '#a8d0de', '#6f9fb0', 0)}${stwHTk(28, 95, '#f6b8c8', '#d9809a', 1)}`},
  hamsign:{vb:[60,54],svg:()=>`
    <path d="M18 2v10M42 2v10" ${st('#9a8f96',1.600)} fill="none"/>
    <circle cx="30" cy="31" r="20" fill="#fff6ea" ${st('#9a6431',2.200)}/>
    <path d="M19 24l-3-9 9 4zM41 24l3-9-9 4z" fill="#f6b8c8" ${st('#d9809a',1.600)}/>
    <circle cx="30" cy="32" r="13" fill="#f6b8c8" ${st('#d9809a',1.800)}/>
    <ellipse cx="30" cy="35" rx="6" ry="4.400" fill="#ffdbe4" ${st('#d9809a',1.200)}/><circle cx="28" cy="35" r="1.100" fill="#b8607a"/><circle cx="32" cy="35" r="1.100" fill="#b8607a"/>
    <circle cx="24.500" cy="28" r="1.400" fill="#5c3a26"/><circle cx="35.500" cy="28" r="1.400" fill="#5c3a26"/>`},
  // 晚上沒人顧店時放在櫃台上的投幣箱（1203-48）
  coinbox:{vb:[40,36],svg:()=>`
    <rect x="4" y="13" width="32" height="21" rx="3" fill="#c98f56" ${st('#9a6431',2)}/>
    <rect x="2" y="10" width="36" height="6" rx="2" fill="#e0a85a" ${st('#9a6431',1.800)}/>
    <rect x="13" y="11.600" width="14" height="2.600" rx="1.300" fill="#5c3a26"/>
    <circle cx="20" cy="5.500" r="3.800" fill="#ffd66b" ${st('#d99a1c',1.600)}/>
    <circle cx="20" cy="24" r="4.500" fill="#fff6ea" ${st('#9a6431',1.400)}/><path d="M20 21.500v5" ${st('#9a6431',1.400)}/>`},
  hamdisplay:{vb:[80,22],svg:()=>`
    <rect x="2" y="12" width="76" height="8" rx="3" fill="#c98f56" ${st('#9a6431',2)}/>
    ${Array.from({length: 10}, (_, i) => `<path d="M${5 + i * 7.400} 17v-11l2.200-2.600 2.200 2.600v11z" fill="#fff6ea" ${st('#c9a27e',1.200)}/>`).join('')}
    <rect x="3" y="9" width="74" height="3" rx="1.500" fill="#fff6ea" ${st('#c9a27e',1.200)}/>`},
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
  if (w && typeof hopeHit === 'function') hopeHit('shop', d, s);   // 娃娃的小心願（js/hope.js）：你帶牠去的才算，牠自己去的不算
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
// late：所有的店都載入以後再對一次（js/stw2.js 最後面）。這個檔載入時聖誕市集、第二期的店還沒接上，那些先留著，不當成壞掉的資料（1203-115）
function stwFix(late){
  const out = stwOut(), now = Date.now(); let n = 0;
  Object.keys(out).forEach(d => {
    const o = out[d];
    if (!o || typeof o !== 'object' || typeof o.s !== 'string' || !DOLL_N[d] || stwRoomOf(d)){ delete out[d]; n++; return; }
    if (!STW_SHOPS[o.s]){ if (late){ stwBack(d); n++; } return; }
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
let stwIn = '', stwKey = '', stwSay = 0, stwMenu = 0;
/* 火腿在哪：自己出門去別間店 → 不在小店；跟你一起出門 → 走進小店就站回櫃台後面（不會同時是客人又是老闆）；
   其他時候照原本的規則（家裡照樣有火腿，小店門口和櫃台後面也有，跟第一期一樣） */
const stwPigAt = () => { const o = stwOut().piggy; return !o ? 'ham' : o.w ? 'with' : o.s; };
/* ---------- 晚上關店、多的娃娃去店裡上班（1203-48） ----------
   晚上：照火腿上床的時間（js/away.js 的 asleep：SLEEP_FROM.piggy 23 點到 WAKE_AT 早上 7 點，跟 js/roam.js 晚上走去床上同一套）。
   這段時間火腿在家睡覺、店員都下班回娃娃機，四間店都是沒人顧的店：櫃台放投幣箱和紙條，燈暗一點留一盞，照常自己買、價錢不變。
   店員：夾到重複的那一隻（DOLL_N = 2，js/earn.js）。上班的地方是娃娃機、咖啡店、麵包店、車站，三間店各一個位置；火腿的小店火腿自己顧。
   - 指定的（S.album.street.clerk = {娃娃: 'claw' | 'cafe' | 'bakery' | 'station'}）固定在那裡；沒指定的每天用日期當種子洗一次，輪流補空著的店，
     兩台裝置同一天結果一樣。送給朋友就不是店員，指定的那一筆下次讀的時候拿掉，空出來的位置由輪流補上。
   - 錢照舊：每隻一天 2 枚、最多算 3 隻（earnData、earnWorkPay 不動），在哪裡上班都一樣。 */
const stwShut = () => typeof asleep === 'function' && asleep('piggy');
const STW_JOBS = ['cafe', 'bakery', 'station'];
const STW_JOB_NM = {claw: '娃娃機', cafe: '咖啡店', bakery: '麵包店', station: '車站'};
const stwSpares = () => DOLLS.filter(d => (DOLL_N[d] || 0) >= 2);
function stwPins(){
  const st = stwData(); let p = st.clerk;
  if (!p || typeof p !== 'object' || Array.isArray(p)) p = st.clerk = {};
  const sp = stwSpares(), used = {};
  Object.keys(p).forEach(d => {
    const v = p[d];
    if (!sp.includes(d) || !(v === 'claw' || STW_JOBS.includes(v)) || (v !== 'claw' && used[v])) delete p[d];
    else if (v !== 'claw') used[v] = 1;
  });
  return p;
}
const stwMix = (t, d) => { let k = 2166136261; for (const ch of t + '|' + d){ k = Math.imul(k ^ ch.charCodeAt(0), 16777619) >>> 0; } k ^= k >>> 13; return Math.imul(k, 2246822519) >>> 0; };
// 今天誰在哪：{娃娃: 'claw' | 店}
function stwJobs(t = todayStr()){
  const p = stwPins(), sp = stwSpares(), at = {};
  sp.forEach(d => { if (p[d]) at[d] = p[d]; });
  const open = STW_JOBS.filter(s => !Object.values(at).includes(s));
  sp.filter(d => !p[d]).sort((a, b) => stwMix(t, a) - stwMix(t, b)).forEach(d => { at[d] = open.length ? open.shift() : 'claw'; });
  return at;
}
// 這間店現在的店員（晚上下班、送掉了都沒有）
const stwClerkAt = s => { if (stwShut() || !STW_JOBS.includes(s)) return null; const J = stwJobs(); return Object.keys(J).find(d => J[d] === s) || null; };
// 娃娃機旁邊站的：白天是分到娃娃機的，晚上大家都回來
const stwClawList = () => { const sp = stwSpares(); if (stwShut()) return sp; const J = stwJobs(); return sp.filter(d => J[d] === 'claw'); };
const stwJobLine = () => { if (stwShut()) return ''; const J = stwJobs(); return STW_JOBS.map(s => { const d = Object.keys(J).find(x => J[x] === s); return d ? `${STW_JOB_NM[s]}：${DOLL_NAME[d]}` : ''; }).filter(Boolean).join('・'); };
// 換地方上班：那間有人就跟牠互換；'rot' 是改回每天輪流
function stwClerkSet(d, s){
  if (VISIT || !stwSpares().includes(d)) return;
  const p = stwPins(), J = stwJobs(), cur = J[d] || 'claw';
  if (s === 'rot') delete p[d];
  else {
    if (!(s === 'claw' || STW_JOBS.includes(s))) return;
    const o = s === 'claw' ? null : Object.keys(J).find(x => x !== d && J[x] === s);
    if (o) p[o] = cur;
    p[d] = s;
  }
  save();
  if (typeof earnClerks === 'function') earnClerks();
  if (stwOpenNow()) stwPaint();
  toast(s === 'rot' ? `${DOLL_NAME[d]}改成每天輪流上班` : `${DOLL_NAME[d]}${stwShut() ? '明天早上' : ''}去${STW_JOB_NM[s]}上班`);
}
const STW_HI = {cafe: ['歡迎光臨，今天想喝什麼？', '歡迎光臨，菜單在牆上'], bakery: ['剛出爐的，要不要看看？', '歡迎光臨，今天的麵包很香'], station: ['要去哪裡？背包整理好了嗎？', '歡迎光臨，要去旅行的話來這裡看看']};
const stwOpenNow = () => { const e = $('#stw'); return !!(e && !e.hidden); };
function stwEl(){
  let e = $('#stw'); if (e) return e;
  e = document.createElement('div'); e.className = 'stw'; e.id = 'stw'; e.hidden = true;
  e.setAttribute('role', 'dialog'); e.setAttribute('aria-label', '出門逛街');
  // 1203-46：上面一排（回家、回到街上、店名、幣）放在房間上面那一條；街和店裡放在房間那一格（stwFit）
  e.innerHTML = `<div class="stw-top"><button type="button" class="ib w stw-home" aria-label="回家">${STW_HOME}</button><button type="button" class="btn sm stw-back" hidden>回到街上</button><b class="stw-ttl">${STW_ICON}<span>出門逛街</span></b>
      <button type="button" class="btn sm stw-map" aria-label="出門地圖">${STW_MAP_IC}地圖</button>
      <span class="coin stw-coin" role="button" tabindex="0" aria-label="幣，點一下看怎麼賺">${COIN}<span class="stw-n">0</span></span></div>
    <div class="stw-view"><div class="stw-sky"></div><div class="stw-sc"><div class="stw-strip"></div></div><div class="stw-rain" aria-hidden="true"></div>
      <button type="button" class="stw-arr l" data-stwarr="-1" aria-label="往左走一間店" hidden>${STW_ARR}</button><button type="button" class="stw-arr r" data-stwarr="1" aria-label="往右走一間店" hidden>${STW_ARR}</button>
      <p class="stw-tip">往左右滑，點店門進去</p><div class="stw-in" hidden></div></div>
    <nav class="stw-stops" aria-label="站牌"></nav>`;
  screen.appendChild(e);
  e.querySelector('.stw-home').onclick = () => stwClose();
  e.querySelector('.stw-map').onclick = () => { if (typeof omOpen === 'function') omOpen(); };
  e.querySelector('.stw-coin').onclick = () => { if (typeof earnOpen === 'function') earnOpen(false); };
  stwMove(e.querySelector('.stw-sc'));
  e.addEventListener('click', ev => {
    const a = ev.target.closest('[data-stwarr]'); if (a){ stwStep(+a.dataset.stwarr); return; }
    const sp = ev.target.closest('[data-stwstop]'); if (sp){ stwGlide = 0; stwScroll(sp.dataset.stwstop, true); return; }
    const b = ev.target.closest('[data-stw]'); if (b){ stwEnter(b.dataset.stw); return; }
    const k = ev.target.closest('[data-stwbuy]'); if (k){ stwBuy(k.dataset.stwbuy); return; }
    const k2 = ev.target.closest('[data-stwto]'); if (k2){ if (typeof fedTakeaway === 'function') fedTakeaway(k2.dataset.stwto); return; }
    const xm = ev.target.closest('[data-xm]'); if (xm){ if (typeof xmClick === 'function') xmClick(xm); return; }   // 聖誕市集（js/xmas.js）
    const ln = ev.target.closest('[data-ln]'); if (ln){ if (typeof lnClick === 'function') lnClick(ln); return; }   // 年貨大街（js/lnmkt.js）
    if (ev.target.closest('.stw-back')){ stwLeave(); return; }
    if (ev.target.closest('[data-stwmenu]')){ stwMenuOpen(); return; }
    if (ev.target.closest('[data-stwx]')){ stwMenuClose(); return; }
    const co = ev.target.closest('[data-clerkopen]'); if (co){ if (typeof clerkOpen === 'function') clerkOpen(co.dataset.clerkopen); return; }
    if (ev.target.closest('[data-stwshop]')){ if (typeof shopOpen === 'function') shopOpen(); return; }
    if (ev.target.closest('[data-stwbag]') && typeof tvBagOpen === 'function'){ tvBagOpen(); }
  });
  e.addEventListener('keydown', ev => { if (ev.key === 'Escape' && stwMenu){ ev.stopPropagation(); stwMenuClose(); } });
  return e;
}
// 街和店裡的框＝房間（#room）在畫面上的位置和大小；上面那一排用房間上面的空間。房間量不到（不在房間頁）就照以前排滿
function stwFit(){
  const e = stwEl(), v = e.querySelector('.stw-view'), top = e.querySelector('.stw-top');
  const rm = $('#room'), r = rm ? rm.getBoundingClientRect() : {width: 0}, s = e.getBoundingClientRect();
  if (!r.width || !r.height || !s.width){ e.classList.remove('fit'); v.removeAttribute('style'); top.removeAttribute('style'); const n0 = e.querySelector('.stw-stops'); if (n0){ n0.removeAttribute('style'); n0.classList.remove('in'); } return; }
  const pt = parseFloat(getComputedStyle(e).paddingTop) || 0, y = r.top - s.top;
  e.classList.add('fit');
  v.style.cssText = `left:${(r.left - s.left).toFixed(1)}px;top:${y.toFixed(1)}px;width:${r.width.toFixed(1)}px;height:${r.height.toFixed(1)}px`;
  // 1203-51：電腦、平板橫放時上面那一排跟著房間那一格（回家在房間左上、幣在右上），不散到視窗兩邊；手機照舊整排
  const desk = typeof DESK_MQ !== 'undefined' && DESK_MQ.matches;
  top.style.cssText = `top:${pt}px;height:${Math.max(34, y - pt).toFixed(1)}px` + (desk ? `;left:${(r.left - s.left).toFixed(1)}px;right:auto;width:${r.width.toFixed(1)}px;padding-left:0;padding-right:0` : '');
  e.classList.toggle('tight', y - pt < 48);
  const nav = e.querySelector('.stw-stops'), below = s.height - (y + r.height);
  if (nav){ const inV = below < 46; nav.classList.toggle('in', inV); e.classList.toggle('stops-in', inV);
    nav.style.cssText = `left:${(r.left - s.left).toFixed(1)}px;width:${r.width.toFixed(1)}px;top:${(inV ? y + 8 : y + r.height + Math.min(12, (below - 36) / 2)).toFixed(1)}px`; }
}
const stwKeyNow = () => { const c = ydC(); return [c.dark, c.wet, typeof skyPhase === 'function' ? skyPhase() : ''].join(); };
// 街上：哪一間店的窗戶裡有誰
const stwPx = (x, y) => `left:${(x / STW_W * 100).toFixed(2)}%;top:${y}%`;
function stwPaint(){
  const e = stwEl(), c = stwC();
  stwFit();
  stwKey = stwKeyNow();
  e.classList.toggle('dk', c.dark); e.classList.toggle('wet', !!c.wet);
  e.style.setProperty('--stw-ink', c.dark ? '#fbf6ea' : '#23264a');
  const sk = e.querySelector('.stw-sky'); const vw = e.querySelector('.stw-view'), skH = Math.min(vw.clientHeight * .55, vw.clientWidth * .6) || 1; sk.innerHTML = stwSkySVG(c, vw.clientWidth / skH * 50); sk.style.background = `linear-gradient(${c.sky}, ${ydMix(c.sky, c.paper, c.dark ? .12 : .35)})`;
  const win = s => { const ds = stwHere(s).slice(0, 2), [x, y] = STW_SHOPS[s].win; return ds.map((d, i) => `<span class="stw-wd dfit" style="${stwPx(x + i * 9, y)};${dollKCss(d)}">${dollPic(d)}</span>`).join(''); };
  const trip = typeof tvData === 'function' ? [...new Set(tvData().out.flatMap(o => o.ds || []))].filter(d => DOLL_NAME[d]).slice(0, 4) : [];
  const strip = e.querySelector('.stw-strip'); strip.style.aspectRatio = STW_W + ' / 100';
  strip.innerHTML = stwArt(c)
    + STW_ORDER.map(s => { const o = STW_SHOPS[s]; return `<button type="button" class="stw-door" data-stw="${s}" style="left:${((o.cx - o.w / 2) / STW_W * 100).toFixed(2)}%;width:${(o.w / STW_W * 100).toFixed(2)}%" aria-label="進去${o.name}${stwHere(s).length ? '，' + andJoin(stwHere(s).map(d => DOLL_NAME[d])) + '在裡面' : ''}"></button>`
      + `<span class="stw-nm" style="left:${(o.cx / STW_W * 100).toFixed(2)}%">${o.lab || o.name}</span>`; }).join('')
    + STW_ORDER.filter(s => s !== 'station' && STW_SHOPS[s].win).map(win).join('')
    + (typeof xmStreetHTML === 'function' ? xmStreetHTML() : '')
    + (typeof lnStreetHTML === 'function' ? lnStreetHTML() : '')
    + trip.map((d, i) => `<span class="stw-wd tr dfit" style="${stwPx(STW_SHOPS.station.cx - 37.5 + i * 12.5, 59)};${dollKCss(d)}">${dollPic(d)}</span>`).join('')
    + (stwPigAt() === 'ham' && !stwShut() ? `<span class="stw-ham dfit" style="${stwPx(STW_SHOPS.ham.cx + 26.5, 82)};${dollKCss('piggy')}"><img src="${SPR.piggy}" alt=""></span>` : '');
  $('#stw .stw-n').textContent = S.coins;
  requestAnimationFrame(stwArrUpd);
  if (stwIn) stwInPaint();
}
function stwScroll(s, smooth){
  const sc = $('#stw .stw-sc'), st = $('#stw .stw-strip'); if (!sc || !st) return;
  const o = STW_SHOPS[s] || STW_SHOPS.cafe;
  sc.scrollTo({left: Math.max(0, st.offsetWidth * o.cx / STW_W - sc.clientWidth / 2), behavior: smooth && !REDUCE ? 'smooth' : 'auto'});
}
/* ---------- 電腦上走街（1203-50）：滾輪、滑鼠拖、左右箭頭、方向鍵 ----------
   使用者說電腦上的街很難走、不能用滑鼠滑：以前只有瀏覽器自己的橫向捲動（細捲軸、觸控板左右滑）。
   - 滾輪上下滾換成左右走；觸控板本來的左右滑照舊。捲到底了就不擋，讓頁面自己處理。
   - 滑鼠按住左右拖（只有 mouse，手機觸控照原本的捲動），拖超過 6px 才算拖，放開有一點慣性；拖完放開不會點到店門，只點一下照樣進店。
   - 兩側半透明箭頭：往那邊走一間店（停在店的正中間），走到最旁邊那一顆就藏起來。
   - 方向鍵左右：街打開、不在店裡、沒有打開別的視窗時也能走。 */
const STW_ARR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const stwMax = sc => Math.max(0, sc.scrollWidth - sc.clientWidth);
function stwArrUpd(){
  const e = $('#stw'), sc = e && e.querySelector('.stw-sc'); if (!sc) return;
  const m = stwMax(sc), x = sc.scrollLeft;
  e.querySelector('.stw-arr.l').hidden = !(m > 2 && x > 2);
  e.querySelector('.stw-arr.r').hidden = !(m > 2 && x < m - 2);
  // 箭頭放在街的中間高度（量街那一條實際的位置：電腦上下面有捲軸，街會往上一點）
  const st = e.querySelector('.stw-strip'), v = e.querySelector('.stw-view');
  if (st && v){ const a = st.getBoundingClientRect(), b = v.getBoundingClientRect(); if (a.height && b.height){ const y = ((a.top + a.bottom) / 2 - b.top).toFixed(1) + 'px'; e.querySelectorAll('.stw-arr').forEach(x => { if (x.style.top !== y) x.style.top = y; }); } }
  stwStopsUpd();
}
// 往左（-1）或往右（1）走一間：找下一間店的正中間，捲到那裡；後面沒有店了就捲到最旁邊
function stwStep(dir){
  const sc = $('#stw .stw-sc'), st = $('#stw .stw-strip'); if (!sc || !st) return;
  stwGlide = 0;
  const m = stwMax(sc);
  const xs = STW_ORDER.map(s => Math.max(0, Math.min(m, st.offsetWidth * STW_SHOPS[s].cx / STW_W - sc.clientWidth / 2)));
  const cur = sc.scrollLeft, nx = dir > 0 ? xs.find(x => x > cur + 4) : [...xs].reverse().find(x => x < cur - 4);
  sc.scrollTo({left: nx === undefined ? (dir > 0 ? m : 0) : nx, behavior: REDUCE ? 'auto' : 'smooth'});
}
/* ---------- 站牌、記住上次停在哪裡（1203-72，使用者 12/10：「我目前很難移動過去這個介面」） ----------
   街下面一排站牌：咖啡店、麵包店、小店、車站，市集期間多「市集」（點了到大聖誕樹前面）。點了滑過去，現在在的那一站是紅色。
   離開街的時候記下停在哪一間（記在這台裝置，不進存檔），下次從客廳大門出去就停在那裡；那一間收掉了（市集收攤）就回到咖啡店。 */
const STW_MAP_IC = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6.5l5.5-2.5 7 2.5L21 4v13.5L15.5 20l-7-2.5L3 20z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M8.5 4v13.5M15.5 6.5V20" stroke="currentColor" stroke-width="2"/></svg>';
const STW_STOP_NM = {cafe: '咖啡店', bakery: '麵包店', ham: '小店', station: '車站', xtree: '市集'};
const stwStops = () => STW_ORDER.filter(s => STW_STOP_NM[s]);
const STW_LAST_K = 'shubing-stw-at';
const stwLast = () => { let s = ''; try { s = localStorage.getItem(STW_LAST_K) || ''; } catch (e) {} return STW_ORDER.includes(s) ? s : 'cafe'; };
// 現在畫面正中間最靠近哪一間店（市集的攤位算「市集」那一站）
function stwNear(){
  const sc = $('#stw .stw-sc'), st = $('#stw .stw-strip'); if (!sc || !st || !st.offsetWidth) return '';
  const mid = (sc.scrollLeft + sc.clientWidth / 2) / st.offsetWidth * STW_W;
  let best = '', bd = 1e9;
  STW_ORDER.forEach(s => { const d = Math.abs(STW_SHOPS[s].cx - mid); if (d < bd){ bd = d; best = s; } });
  return best;
}
function stwRemember(){ const s = stwIn || stwNear(); if (s) try { localStorage.setItem(STW_LAST_K, s); } catch (e) {} }
addEventListener('pagehide', () => { if (stwOpenNow()) stwRemember(); });
document.addEventListener('visibilitychange', () => { if (document.hidden && stwOpenNow()) stwRemember(); });
function stwStopsUpd(){
  const nav = $('#stw .stw-stops'); if (!nav) return;
  const L = stwStops(), key = L.join();
  if (nav.dataset.k !== key){ nav.dataset.k = key; nav.innerHTML = L.map(s => `<button type="button" class="stw-stop" data-stwstop="${s}">${STW_STOP_NM[s]}</button>`).join(''); }
  const n = stwNear(), cur = STW_SHOPS[n] && STW_SHOPS[n].xm ? 'xtree' : STW_SHOPS[n] && STW_SHOPS[n].ln ? 'lnrack' : n;
  nav.querySelectorAll('.stw-stop').forEach(b => { const on = b.dataset.stwstop === cur; b.classList.toggle('on', on); if (on) b.setAttribute('aria-current', 'location'); else b.removeAttribute('aria-current'); });
}
let stwGlide = 0, stwDragged = 0;
function stwMove(sc){
  if (!sc || sc.dataset.mv) return; sc.dataset.mv = '1';
  let raf = 0;
  sc.addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; stwArrUpd(); }); }, {passive: true});
  // 滾輪：上下滾換成左右走；左右滑（觸控板）本來就會捲，不管它
  sc.addEventListener('wheel', ev => {
    if (stwIn || ev.ctrlKey || Math.abs(ev.deltaY) <= Math.abs(ev.deltaX)) return;
    const dy = ev.deltaY * (ev.deltaMode === 1 ? 16 : ev.deltaMode === 2 ? sc.clientWidth : 1), m = stwMax(sc);
    if ((dy < 0 && sc.scrollLeft <= 0) || (dy > 0 && sc.scrollLeft >= m - 1)) return;   // 捲到底了：不擋
    ev.preventDefault(); stwGlide = 0; sc.scrollLeft += dy;
  }, {passive: false});
  // 滑鼠拖：只管 mouse，手機觸控照瀏覽器自己的捲動
  let d = null;
  sc.addEventListener('pointerdown', ev => {
    if (ev.pointerType !== 'mouse' || ev.button !== 0 || stwIn) return;
    stwGlide = 0; d = {id: ev.pointerId, x0: ev.clientX, l0: sc.scrollLeft, moved: false, lx: ev.clientX, lt: performance.now(), v: 0};
  });
  sc.addEventListener('pointermove', ev => {
    if (!d || ev.pointerId !== d.id) return;
    const dx = ev.clientX - d.x0;
    if (!d.moved){ if (Math.abs(dx) < 6) return; d.moved = true; sc.classList.add('drag'); try { sc.setPointerCapture(d.id); } catch (e) {} }
    sc.scrollLeft = d.l0 - dx;
    const t = performance.now(), dt = Math.max(1, t - d.lt); d.v = d.v * .5 + ((d.lx - ev.clientX) / dt) * .5; d.lx = ev.clientX; d.lt = t;
    ev.preventDefault();
  });
  const up = ev => {
    if (!d || ev.pointerId !== d.id) return;
    const was = d; d = null; sc.classList.remove('drag');
    try { sc.releasePointerCapture(was.id); } catch (e) {}
    if (!was.moved) return;
    stwDragged = performance.now();   // 拖完放開的那一下不算點店門
    if (REDUCE || performance.now() - was.lt > 90) return;
    let v = Math.max(-3, Math.min(3, was.v)), last = performance.now(); const g = ++stwGlide;   // 一點點慣性
    const step = t => { if (g !== stwGlide) return; const dt = t - last; last = t; sc.scrollLeft += v * dt; v *= Math.pow(.9, dt / 16); if (Math.abs(v) > .03) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  };
  sc.addEventListener('pointerup', up); sc.addEventListener('pointercancel', up);
  sc.addEventListener('click', ev => { if (performance.now() - stwDragged < 300){ ev.stopPropagation(); ev.preventDefault(); } }, true);
  sc.addEventListener('dragstart', ev => ev.preventDefault());
}
document.addEventListener('keydown', ev => {
  if ((ev.key !== 'ArrowLeft' && ev.key !== 'ArrowRight') || ev.altKey || ev.ctrlKey || ev.metaKey || !stwOpenNow() || stwIn) return;
  if (!$('#sheet').hidden || document.querySelector('.over:not([hidden])')) return;
  const t = ev.target; if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
  ev.preventDefault(); stwStep(ev.key === 'ArrowRight' ? 1 : -1);
});
// 打開街：s 是要走到哪一間門口；enter 走到了就進去
function streetOpen(s, opt){
  if (VISIT) return;
  const o = opt || {};
  $('#sheet').hidden = true;
  const e = stwEl();
  const was = !e.hidden;
  e.hidden = false; stwIn = ''; stwMenu = 0;
  e.querySelector('.stw-in').hidden = true; stwBar();
  stwPaint();
  if (!was) stwScroll(o.walk ? 'cafe' : o.jump && s ? s : stwLast(), false);   // walk：從街頭走過去（火腿的小店那顆鈕）；jump：直接站在那間門口；其他從上次停的地方開始
  requestAnimationFrame(stwArrUpd);
  if (s){ stwScroll(s, true); if (o.enter) setTimeout(() => { if (stwOpenNow()) stwEnter(s); }, REDUCE ? 60 : o.walk ? 900 : 300); }
}
function stwClose(quiet){
  const e = $('#stw'); if (!e || e.hidden) return;
  stwRemember();
  e.hidden = true; stwIn = '';
  const w = stwWith();
  w.forEach(d => stwBack(d));
  if (!VISIT){ render(); if (typeof nsPaint === 'function') nsPaint(); if (typeof renderHud === 'function') renderHud(); }
  if (w.length && !quiet) toast(`${andJoin(w.map(d => DOLL_NAME[d]))}跟你一起回家了`);
}

/* ---------- 店裡 ---------- */
// 上面那一排：在店裡寫店名、多一顆「回到街上」；在街上不寫字（1203-49 使用者說不用寫出來）
function stwBar(){
  const e = stwEl(), o = STW_SHOPS[stwIn];
  e.querySelector('.stw-ttl span').textContent = o ? o.name : '';
  e.querySelector('.stw-back').hidden = !o;
  e.classList.toggle('inside', !!o);
}
// 點的提示（小手、輕輕晃）：每間店只在第一次進去時出現，之後就不出現（1203-49；記在這台裝置，不進存檔）
const STW_SEEN_K = 'shubing-stw-seen';
const stwSeenList = () => { try { const a = JSON.parse(localStorage.getItem(STW_SEEN_K) || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; } };
let stwHintOff = false;
function stwEnter(s){
  if (!STW_SHOPS[s]) return;
  const seen = stwSeenList(); stwHintOff = seen.includes(s);
  if (!stwHintOff) try { localStorage.setItem(STW_SEEN_K, JSON.stringify([...seen, s])); } catch (e) {}
  stwIn = s; stwMenu = 0;   // 1203-46：火腿的小店也有店裡了，點櫃台或火腿才打開原本的小店清單
  stwBar(); stwInPaint();
  const b = $('#stw .stw-back'); if (b) b.focus({preventScroll: true});
  const ck = $('#stw .stw-clerk'); if (ck && STW_HI[s]) setTimeout(() => { if (stwIn === s) stwSayEl($('#stw .stw-clerk'), STW_HI[s][Math.floor(Math.random() * STW_HI[s].length)]); }, 350);   // 店員打招呼
}
function stwLeave(){ stwIn = ''; stwMenu = 0; const i = $('#stw .stw-in'); if (i) i.hidden = true; stwBar(); stwPaint(); }
// 店裡現在有誰：自己來的＋跟你一起來的（車站另外加旅行中的，坐在火車上）
const stwInDolls = s => [...stwWith(), ...stwHere(s)].filter((d, i, a) => a.indexOf(d) === i);
const stwToday = () => { const x = typeof xmToday === 'function' && xmToday(); if (x) return x; const ln = typeof lnToday === 'function' && lnToday(); if (ln) return ln; const t = todayStr(); let h = 0; for (const ch of t) h = (h * 31 + ch.charCodeAt(0)) % 9973; return STW_DRINKS[h % STW_DRINKS.length]; };
const stwPz = (inner, k) => (window.PAPER && typeof window.PAPER.paperize === 'function' ? window.PAPER.paperize(inner, k) : inner);
const stwPut = (id, x, y, w) => { const f = STW_CAFE[id] || STW_HAM[id]; return `<svg x="${x}" y="${y}" width="${w}" height="${w * f.vb[1] / f.vb[0]}" viewBox="0 0 ${f.vb[0]} ${f.vb[1]}">${stwPz(f.svg(), 'stw-' + id)}</svg>`; };
// 店裡的窗戶：天色、下雨跟著外面
const stwInWin = (x, y, w, h, c) => stwR(x, y, w, h, 2, c.dk('#8a5a45')) + `<rect x="${x + 1.6}" y="${y + 1.6}" width="${w - 3.2}" height="${h - 3.2}" rx="1" fill="${c.sky}"/>`
  + (c.wet ? Array.from({length: 6}, (_, i) => `<path d="M${x + 3 + i * (w - 6) / 6} ${y + 4}l-1.4 4" stroke="${c.paper}" stroke-width=".5" opacity=".7"/>`).join('') : c.dark ? `<circle cx="${x + w - 6}" cy="${y + 6}" r="2.2" fill="${c.sun}"/><circle cx="${x + 5}" cy="${y + 8}" r=".4" fill="${c.sun}"/><circle cx="${x + 9}" cy="${y + 4.5}" r=".4" fill="${c.sun}"/>` : `<circle cx="${x + w - 6}" cy="${y + 6}" r="2.6" fill="${c.sun}"/>`)
  + `<path d="M${x + w / 2} ${y + 1.6}v${h - 3.2}M${x + 1.6} ${y + h / 2}h${w - 3.2}" stroke="${c.dk('#8a5a45')}" stroke-width="1"/>`;
/* ---------- 店裡的樣子（1203-46）：跟房間一樣大 ----------
   寬 100、高 H（照房間那一格的比例），牆畫到 wy（照房間的牆高 --wh），下面是地板；直拿的手機地板比較深，多擺一點東西。
   回傳 bg：背景；fg：蓋在火腿前面的（小店的櫃台）；hot：點了打開菜單或小店的地方；spot：娃娃站哪（腳底）；
   train：車站火車窗戶（旅行中的娃娃）；pig：火腿站哪；note：火腿不在時櫃台上的紙條 */
const stwH = (id, w) => w * STW_CAFE[id].vb[1] / STW_CAFE[id].vb[0];
// 小店牆上掛的、櫥窗擺的家具：照家具原本的畫法縮小放進 bw×bh 的格子（只是畫，不是家具、不進收納架和扭蛋）
const stwPutF = (id, x, y, bw, bh, ay = 0) => { const f = FURN[id]; if (!f) return ''; const k = Math.min(bw / f.vb[0], bh / f.vb[1]), w = f.vb[0] * k, h = f.vb[1] * k;
  return `<svg x="${(x + (bw - w) / 2).toFixed(2)}" y="${(y + (bh - h) * ay).toFixed(2)}" width="${w.toFixed(2)}" height="${h.toFixed(2)}" viewBox="0 0 ${f.vb[0]} ${f.vb[1]}">${f.svg()}</svg>`; };
const stwWig = inner => `<g class="stw-wig">${inner}</g>`;   // 點得到的東西每隔幾秒輕輕晃一下
// 票：兩邊有缺口；m = 'plane' 機票、'boat' 船票
const stwTk = (x, y, col, m, c) => stwR(x, y, 9, 5.4, 1, c.dk(col), .6) + `<circle cx="${x}" cy="${y + 2.7}" r="1" fill="${c.dk(c.paper)}"/><circle cx="${x + 9}" cy="${y + 2.7}" r="1" fill="${c.dk(c.paper)}"/>`
  + (m === 'plane' ? `<path d="M${x + 2.6} ${y + 3.3}l4-1.6M${x + 4.4} ${y + 1.7}l.8 2.2" stroke="${c.dk(c.paper)}" stroke-width=".8" stroke-linecap="round"/>`
    : `<path d="M${x + 2.4} ${y + 3.4}q1 1 2 0t2 0" fill="none" stroke="${c.dk(c.paper)}" stroke-width=".8" stroke-linecap="round"/><path d="M${x + 3.6} ${y + 2.6}h2l-1-1.4z" fill="${c.dk(c.paper)}"/>`);
function stwScene(s, c, H, wy){
  const shut = stwShut(), F = H - wy, fy = f => wy + F * f;   // 地板：0 在牆腳、1 在最前面
  const base = (wall, floor) => `<rect width="100" height="${H}" fill="${wall}"/><rect y="${wy}" width="100" height="${F + 1}" fill="${floor}"/>`;
  const rows = (col, n) => Array.from({length: n}, (_, i) => `<path d="M0 ${(wy + (i + 1) * F / (n + 1)).toFixed(1)}h100" stroke="${ydMix(col, c.ink, .12)}" stroke-width=".5"/>`).join('');
  const spot = l => l.map(([x, f]) => [x, fy(f)]);
  if (s === 'cafe'){
    const wall = c.dk('#f6e6cf'), floor = c.dk('#b98a62'), by = wy + 16 - stwH('cafebar', 44);
    let bg = base(wall, floor) + `<rect y="${wy - 11}" width="100" height="11" fill="${c.dk('#c98f56')}"/>` + rows(floor, Math.max(4, Math.round(F / 7)))
      + stwInWin(68, wy - 54, 26, 28, c) + stwPut('cafesign', 35, wy - 66, 28) + stwPut('cafelamp', 25, 0, 7) + stwPut('cafelamp', 63, 0, 7)
      + stwWig(stwPut('menuboard', 6, wy - 54, 22))
      + stwPut('coffeetree', 2, wy + 10 - stwH('coffeetree', 14), 14) + stwPut('beansack', 84, wy - 1, 13);
    // 吧台蓋在店員前面（1203-48）；晚上吧台上放投幣箱
    const fg = stwPut('cafebar', 28, by, 44) + stwPut('espresso', 63, by + 6 - stwH('espresso', 9), 9) + (shut ? stwPut('coinbox', 38.6, by + 6.5 - 6.3, 7) : '');
    // 直拿的手機地板深：前面多一張小圓桌和兩張凳子
    if (F > 80){
      const ty = fy(.74), wood = c.dk('#8a5a45');
      bg += [36, 64].map(x => stwR(x - .7, ty - 6, 1.4, 6, .6, wood) + `<ellipse cx="${x}" cy="${ty - 6}" rx="4.4" ry="1.6" fill="${c.dk('#f6a6c1')}"/>`).join('')
        + stwR(49.2, ty - 10, 1.6, 10, .7, wood) + `<ellipse cx="50" cy="${ty}" rx="4" ry="1.1" fill="${wood}"/>` + ydSh(`<ellipse cx="50" cy="${ty - 10}" rx="11" ry="3"/>`, c.dk('#fff6ea'), .8, .2)
        + stwCup(46, ty - 11.6, .6, c.dk('#8a5a45'), c) + stwCup(54, ty - 11.6, .6, c.dk('#f6a6c1'), c);
    }
    return {bg, fg, hot: [{x: 5, y: wy - 55, w: 24, h: 28, label: '看菜單'}], spot: spot([[18, .3], [34, .42], [72, .32], [88, .44]]),
      clerk: [40, by + 9], box: shut ? [46, by - 1.5] : null, light: [28.5, 12]};
  }
  if (s === 'bakery'){
    const wall = c.dk('#fbeed8'), floor = c.dk('#e9d2b4'), wood = c.dk('#a8653f');
    const shelf = y => stwR(6, y, 36, 2.4, 1, wood) + [10, 17, 24, 31, 38].map((x, i) => (i % 2 ? stwBun(x, y - 2.2, .8, c) : stwLoaf(x, y - 2, .8, c))).join('');
    const bg = base(wall, floor) + Array.from({length: 9}, (_, i) => `<path d="M${i * 12 + 6} ${wy}v${F + 1}" stroke="${ydMix(floor, c.ink, .1)}" stroke-width=".5"/>`).join('')
      // 麵包櫃（點了看今天的麵包）
      + stwWig(stwR(4, wy - 56, 40, 58, 2, c.dk('#d9b48a')) + shelf(wy - 41) + shelf(wy - 26) + shelf(wy - 11))
      // 價目表：釘在牆上的小黑板
      + stwWig(`<path d="M53 ${wy - 58}l-4.4 4M53 ${wy - 58}l4.4 4" stroke="${c.dk('#9a8f96')}" stroke-width=".7" fill="none"/>` + stwR(47, wy - 54, 12, 15, 1.5, wood)
        + `<rect x="48.6" y="${wy - 52.4}" width="8.8" height="11.8" rx="1" fill="${c.dk('#3a3d42')}"/>` + stwBun(51, wy - 49.2, .5, c) + `<path d="M53.4 ${wy - 50}h2.6M49.6 ${wy - 46}h6M49.6 ${wy - 43.4}h4.4" stroke="#fff" stroke-width=".6" stroke-linecap="round"/>`)
      // 烤爐（蛋蛋島 ovenprop 重畫）、煙囪
      + stwR(84, -2, 6, wy - 26, 1.2, c.dk('#c98f6b'))
      + stwP(`M61 ${wy + 6}V${wy - 12}Q61 ${wy - 30} 78 ${wy - 30}Q95 ${wy - 30} 95 ${wy - 12}V${wy + 6}z`, c.dk('#e8b89a')) + stwP(`M69 ${wy + 6}V${wy - 2}Q69 ${wy - 12} 78 ${wy - 12}Q87 ${wy - 12} 87 ${wy - 2}V${wy + 6}z`, c.dk('#5a3424'))
      + `<path d="M72 ${wy + 6}Q74 ${wy - 2} 78 ${wy - 4}Q82 ${wy - 2} 84 ${wy + 6}z" fill="${c.dk('#ffb02e')}"/><path d="M75.5 ${wy + 6}Q76.5 ${wy + 1} 78 ${wy}Q79.5 ${wy + 1} 80.5 ${wy + 6}z" fill="#ffe28a"/>`
      // 櫃台和籃子、麵粉袋
      + stwP(`M84 ${fy(.4)}q-2 -10 1 -14h8q3 4 1 14z`, c.dk('#fffaf0')) + `<circle cx="89" cy="${fy(.4) - 6}" r="1.6" fill="${c.dk('#ffd45c')}"/>`
      // 直拿的手機地板深：前面多一張放麵包籃的小桌子
      + (F > 80 ? (() => { const ty = fy(.6); return stwR(28, ty - 9, 1.6, 9, .7, wood) + stwR(42.4, ty - 9, 1.6, 9, .7, wood) + stwR(25, ty - 11, 22, 3, 1.2, c.dk('#fbf6ea'))
        + stwP(`M29 ${ty - 11}l1.6-4.4h10.8l1.6 4.4z`, c.dk('#d9a35f')) + stwBun(33, ty - 16, .7, c) + stwLoaf(38.4, ty - 15.6, .7, c); })() : '');
    // 櫃台和籃子蓋在店員前面；晚上櫃台上放投幣箱
    const fg = stwR(18, wy + 6, 44, 16, 2, wood) + stwR(16, wy + 4, 48, 3.4, 1.5, c.dk('#fbf6ea')) + stwP(`M26 ${wy + 4}l2-5h12l2 5z`, c.dk('#d9a35f')) + stwLoaf(31, wy - .5, .8, c) + stwBun(37, wy - .5, .8, c)
      + (shut ? stwPut('coinbox', 48, wy + 4.5 - 7.2, 8) : '');
    return {bg, fg, hot: [{x: 3, y: wy - 57, w: 42, h: 60, label: '看今天的麵包'}, {x: 45.5, y: wy - 59, w: 15, h: 21, label: '看價目表'}], spot: spot([[72, .6], [50, .88], [88, .82], [14, .66]]),
      clerk: [54, wy + 6], box: shut ? [52, wy - 4] : null, light: [78, wy - 4]};
  }
  if (s === 'ham'){
    // 1203-47：跟咖啡店、麵包店同一套：暖紙色的牆、腰板一條、木地板加淡淡的線；擺設都剪成紙，只帶一點粉
    const wall = c.dk('#f8e6dc'), floor = c.dk('#c99a82'), ch = 66 * 62 / 120;
    const cT = wy + Math.max(8, F * .4 - 22), cy = cT - 20 * 62 / 120;   // cT：櫃台檯面；cy：櫃台那張圖的上緣
    // 牆上兩層木頭架子，放賣的家具（1203-49：洞洞板和價錢小牌子拿掉，使用者說左上角不要格子）
    const shelfW = c.dk('#c98f56'), shelfD = c.dk('#9a6431');
    const shelf = (y) => stwR(2, y, 29, 2, .8, shelfW) + [6, 27].map(x => stwP(`M${x} ${y + 2}h2l-2 3z`, shelfD)).join('');
    const hang = (ids, y, bh) => ids.map((id, i) => stwPutF(id, 3.5 + i * 9, y, 8.5, bh, 1)).join('') + shelf(y + bh);
    const bg = base(wall, floor) + `<rect y="${wy - 11}" width="100" height="11" fill="${c.dk('#e3b7a4')}"/>` + rows(floor, Math.max(4, Math.round(F / 7)))
      + stwPut('cafelamp', 22, 0, 7) + stwPut('cafelamp', 64, 0, 7)
      + hang(['lollilamp', 'umbrellalamp', 'planetlamp'].filter(id => FURN[id]), wy - 52, 13) + hang(['macaron', 'stump', 'bootstool'].filter(id => FURN[id]), wy - 35, 11)
      + stwPut('hamsign', 34, wy - 66, 14)
      // 窗戶和櫥窗：小柵欄圍著兩件家具
      + stwInWin(50, wy - 50, 20, 24, c)
      + stwPutF('rockhorse', 48.5, wy - 16, 11, 12, 1) + stwPutF('ferrislamp', 60, wy - 18, 11, 14, 1) + stwPut('hamdisplay', 47, wy - 6, 26)
      // 放鑰匙、機票、船票的小櫃子（小屋的形狀）
      + stwPut('keycab', 73, wy - 50, 24);
    // 櫃台蓋在火腿前面：收銀機、小鈴鐺；晚上火腿回家睡覺，櫃台上放投幣箱
    const fg = stwPut('hamcounter', 12, cy, 62) + (shut ? stwPut('coinbox', 42, cT + .5 - 7.2, 8) : '');
    const at = stwPigAt(), here = !shut && (at === 'ham' || at === 'with');
    return {bg, fg, hot: [{x: 11, y: cy - 1, w: 64, h: ch + 2, k: 'shop', label: shut ? '火腿回家睡覺了，自己看看今天賣什麼' : '到櫃台看看今天賣什麼'}],
      pig: here ? [46, cT + 4] : null, note: here || shut ? null : [46, cT - 1], box: shut ? [46, cT - 8] : null, boxT: '晚上自己來，錢投這裡。<br>火腿', light: [25.5, 12],
      spot: spot([[12, .8], [88, .8], [28, .95], [66, .96]])};
  }
  // 車站：月台、火車停在那裡、售票窗口
  const ty = wy, y0 = ty - 37, blue = c.dk('#3f6f93'), trim = c.dk('#5a6a8a'), by = fy(.42);
  const bg = `<rect width="100" height="${H}" fill="${c.sky}"/>` + (c.dark && !c.wet ? Array.from({length: 12}, (_, i) => `<circle cx="${(i * 37 + 9) % 100}" cy="${(i * 19 + 3) % Math.max(10, y0 - 22)}" r=".45" fill="${c.sun}"/>`).join('') : '')
    + (c.wet ? '' : `<circle cx="86" cy="${Math.max(6, ty - 62)}" r="4" fill="${c.sun}"/>${c.dark ? `<circle cx="84.4" cy="${Math.max(6, ty - 62) - 1}" r="3.4" fill="${c.sky}"/>` : ''}`)
    + ydSh(`<path d="M0 ${ty - 14}c14-8 30-9 46-3 16-8 36-8 54 1V${ty}H0z"/>`, ydMix(c.dk(c.hill2), c.sky, .3), .8, .12)
    + stwR(0, ty - 58, 100, 5, 2, blue) + [6, 50, 94].map(x => stwR(x - 1, ty - 53, 2, 55, 1, trim)).join('')
    + stwTrain(10, y0, 1.42, c, '#ff8fb8') + `<rect y="${ty}" width="100" height="1" fill="${c.dk('#8a7a9a')}"/>`
    + stwR(0, ty + 1, 100, F, 0, c.stone2) + `<rect y="${ty + 1}" width="100" height="1.4" fill="${c.dk('#ffd45c')}"/>`
    + Array.from({length: Math.max(1, Math.floor(F / 14))}, (_, i) => `<path d="M0 ${ty + 8 + i * 14}h100" stroke="${ydMix(c.stone2, c.ink, .1)}" stroke-width=".5"/>`).join('')
    // 長椅、站牌
    + stwR(20, fy(.3) - 6, 18, 3, 1.4, c.dk('#c98a5a')) + stwR(22, fy(.3) - 3, 1.6, 3, .6, c.dk('#8a5a45')) + stwR(34.4, fy(.3) - 3, 1.6, 3, .6, c.dk('#8a5a45'))
    + stwR(7.2, fy(.34) - 20, 1.6, 20, .8, c.dk('#8a7a9a')) + stwO(8, fy(.34) - 24, 5, c.dk(c.paper)) + `<circle cx="8" cy="${fy(.34) - 24}" r="3.9" fill="none" stroke="${c.dk('#7fd6a6')}" stroke-width="1.4"/>`
    // 售票窗口（點了看誰在旅行、打開背包）
    + stwWig(stwP(`M62 ${by - 30}L81 ${by - 41}L100 ${by - 30}z`, blue) + stwR(65, by - 31, 32, 31, 2, c.dk('#dfe3f0'))
      + stwR(69, by - 27, 24, 15, 2, trim) + `<rect x="70.6" y="${by - 25.4}" width="20.8" height="11.8" rx="1" fill="${c.glass}"/>` + stwTk(76.5, by - 22.4, '#ff8fb8', 'plane', c)
      + stwR(67, by - 13, 28, 2.6, 1, c.dk('#c98a5a')) + (shut ? stwPut('coinbox', 84, by - 12.6 - 7.2, 8) : '') + Array.from({length: 5}, (_, i) => `<rect x="${67 + i * 6}" y="${by - 8}" width="3" height="7" rx="1" fill="${c.dk('#c9d0e4')}"/>`).join('')
      + (c.dark ? `<circle cx="81" cy="${by - 30}" r="5" fill="${c.sun}" opacity=".25"/>` : '') + `<circle cx="81" cy="${by - 30}" r="1.4" fill="${c.dark ? c.sun : ydMix(c.paper, c.sun, .35)}"/>`);
  return {bg, hot: [{x: 63, y: by - 42, w: 36, h: 43, label: '到售票窗口看看'}], train: {x: 10 + 1.42 * 9.5, dx: 1.42 * 12.5, y: y0 + 1.42 * 12, w: 1.42 * 9, h: 1.42 * 8},
    spot: spot([[16, .62], [34, .84], [44, .6], [22, .96]]), clerk: [58, by + 1], box: shut ? [81, by - 42] : null, light: [81, by - 30]};
}
const STW_MENU_T = {cafe: '菜單', bakery: '今天的麵包', station: '售票窗口'};
const STW_TICKETS = ['ticket', 'boat'];   // 車站賣的票（js/abroad.js、js/eggtrip.js 的 TV_GOODS）
const STW_TICKET_TIP = {ticket: '出國，兩三天回來', boat: '坐船去蛋蛋島，一兩天回來'};
const STW_TAP = '<svg viewBox="0 0 24 24"><path d="M9.5 11.5V4.6a1.6 1.6 0 0 1 3.2 0v5.8l4.6 1a2.2 2.2 0 0 1 1.7 2.4l-.6 4.8A3 3 0 0 1 15.4 21h-4a3 3 0 0 1-2.4-1.2l-3.4-4.4a1.6 1.6 0 0 1 2.5-2z" fill="#fff" stroke="#6b2d4a" stroke-width="1.6" stroke-linejoin="round"/></svg>';
const STW_X = '<svg viewBox="0 0 24 24"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>';
function stwInPaint(){
  const s = stwIn, box = $('#stw .stw-in'); if (!box || !STW_SHOPS[s]) return;
  box.hidden = false;
  const v = $('#stw .stw-view'), vw = v.clientWidth || 360, vh = v.clientHeight || 480;
  const H = Math.max(100, Math.min(220, 100 * vh / vw));
  const rm = $('#room'), wh = (rm && parseFloat(rm.style.getPropertyValue('--wh'))) || 52;
  const wy = Math.max(56, Math.min(76, H * wh / 100));
  const sw = Math.min(vw, vh * 100 / H), sh = sw * H / 100;
  const c = stwC(), o = STW_SHOPS[s], sc = stwScene(s, c, H, wy);
  const shut = stwShut(), ds = stwInDolls(s).filter(d => !(s === 'ham' && d === 'piggy' && !shut)).slice(0, 4);   // 火腿跟你來小店：站回櫃台後面（晚上關店就是客人）
  const ck = sc.clerk ? stwClerkAt(s) : null;
  const trip = s === 'station' && typeof tvData === 'function' ? tvData().out : [];
  const tripD = [...new Set(trip.flatMap(x => x.ds || []))].filter(d => DOLL_NAME[d]).slice(0, 4);
  const P = (x, y) => `left:${x.toFixed(2)}%;top:${(y / H * 100).toFixed(2)}%`, Ph = (y, h) => `top:${(y / H * 100).toFixed(2)}%;height:${(h / H * 100).toFixed(2)}%`;
  const doll = (d, i) => `<span class="stw-idoll dfit" data-d="${d}" style="${P(sc.spot[i][0], sc.spot[i][1])};${dollKCss(d)}">${dollPic(d)}</span>`;
  const T = sc.train, win = T ? tripD.map((d, i) => `<span class="stw-idoll tr dfit" style="left:${(T.x + i * T.dx).toFixed(2)}%;width:${T.w.toFixed(2)}%;${Ph(T.y, T.h)};${dollKCss(d)}">${dollPic(d)}</span>`).join('') : '';
  const hot = sc.hot.map(h => `<button type="button" class="stw-hot" ${h.k === 'shop' ? 'data-stwshop' : 'data-stwmenu'}="1" aria-label="${h.label}" style="left:${h.x}%;width:${h.w}%;${Ph(h.y, h.h)}"><span class="stw-tapic" aria-hidden="true">${STW_TAP}</span></button>`).join('');
  const pig = sc.pig ? `<button type="button" class="stw-pig dfit" data-stwshop="1" aria-label="跟火腿說話，看今天賣什麼" style="${P(sc.pig[0], sc.pig[1])};${dollKCss('piggy')}">${dollPic('piggy')}</button>` : '';
  const note = (sc.note ? `<span class="stw-note" style="${P(sc.note[0], sc.note[1])}">火腿出去一下</span>` : '')
    + (sc.box ? `<span class="stw-note night" style="${P(sc.box[0], sc.box[1])}">${sc.boxT || '店員下班了。<br>自己來，錢投這裡。'}</span>` : '');
  const clerk = ck ? `<button type="button" class="stw-clerk dfit" data-stwmenu="1" data-d="${ck}" aria-label="店員${DOLL_NAME[ck]}，點一下看${STW_MENU_T[s]}" style="${P(sc.clerk[0], sc.clerk[1])};${dollKCss(ck)}">${dollPic(ck)}<span class="stw-tag">店員</span></button>` : '';
  const lit = shut && sc.light ? ` shut" style="--lx:${sc.light[0]}%;--ly:${(sc.light[1] / H * 100).toFixed(1)}%;` : '" style="';
  const svg = (cls, inner) => `<svg class="${cls}" viewBox="0 0 100 ${H.toFixed(2)}" preserveAspectRatio="none" aria-hidden="true">${inner}</svg>`;
  const t = STW_MENU_T[s];
  box.innerHTML = `<div class="stw-scene${lit}left:${((vw - sw) / 2).toFixed(1)}px;top:${((vh - sh) / 2).toFixed(1)}px;width:${sw.toFixed(1)}px;height:${sh.toFixed(1)}px">${svg('stw-bg', sc.bg)}${win}${pig}${clerk}${sc.fg ? svg('stw-fg', sc.fg) : ''}${hot}${ds.map(doll).join('')}${note}${sc.html || ''}</div>${sc.bar || ''}`
    + (t ? `<div class="stw-cardbg" data-stwx="1"${stwMenu ? '' : ' hidden'}></div><div class="stw-card" role="dialog" aria-label="${o.name}的${t}"${stwMenu ? '' : ' hidden'}>
      <div class="stw-chd"><b>${t}</b><button type="button" class="stw-x" data-stwx="1" aria-label="關掉">${STW_X}</button></div><div class="stw-panel">${ck ? `<p class="stw-ck">店員是${DOLL_NAME[ck]}<button type="button" class="btn sm" data-clerkopen="${ck}">換地方上班</button></p>` : ''}${shut ? '<p class="stw-ck">晚上沒人顧店，自己拿，錢投在櫃台上。</p>' : ''}${stwPanel(s, ds, trip)}</div></div>` : '');
  box.classList.toggle('menu', !!stwMenu); box.classList.toggle('seen', stwHintOff);
}
// 點菜單、麵包櫃、價目表、售票窗口：從下面升起一張小卡；點外面或叉叉收起來
function stwMenuOpen(){
  if (!STW_MENU_T[stwIn]) return;
  stwMenu = 1;
  const box = $('#stw .stw-in'), cd = box && box.querySelector('.stw-card'); if (!cd){ stwInPaint(); return; }
  cd.hidden = false; box.querySelector('.stw-cardbg').hidden = false; box.classList.add('menu');
  cd.classList.remove('up'); void cd.offsetWidth; cd.classList.add('up');
  const x = cd.querySelector('.stw-x'); if (x) x.focus({preventScroll: true});
}
function stwMenuClose(){
  stwMenu = 0;
  const box = $('#stw .stw-in'); if (!box) return;
  box.querySelectorAll('.stw-card,.stw-cardbg').forEach(e => { e.hidden = true; }); box.classList.remove('menu');
  const h = box.querySelector('.stw-hot'); if (h) h.focus({preventScroll: true});
}
const stwCupIc = col => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 9h12v5a6 6 0 0 1-12 0z" fill="${col}"/><path d="M17 10.500a3 3 0 0 1 0 6" fill="none" stroke="${col}" stroke-width="2"/><path d="M9 3.500c-1 1.500 1 2.500 0 4M13 3.500c-1 1.500 1 2.500 0 4" stroke="#c9b5a0" stroke-width="1.400" fill="none" stroke-linecap="round"/></svg>`;
function stwPanel(s, ds, trip){
  const who = ds.length ? `<p class="stw-who">${andJoin(ds.map(d => DOLL_NAME[d]))}在這裡</p>` : '';
  const buy = (id, p, label) => `<button type="button" class="btn y sm" data-stwbuy="${id}" aria-label="${label}，${p} 枚幣">${COIN}${p}</button>`;
  if (s === 'cafe'){
    const r = stwToday();
    const to = (id, n) => (typeof fedToBtn === 'function' ? fedToBtn(id, n) : '');   // 外帶（js/food.js）：熱可可、檸檬氣泡水放進出門冒險的包包
    return `${who}<div class="stw-rec">${stwCupIc(r.c)}<span><small>今日推薦</small><b>${r.name}</b></span>${to(r.id, r.name)}${buy(r.id, r.p, '點一杯' + r.name)}</div>
      <ul class="stw-menu g2">${STW_DRINKS.filter(x => x.id !== r.id).map(x => `<li${typeof FED_TO !== 'undefined' && FED_TO[x.id] ? ' class="to"' : ''}>${stwCupIc(x.c)}<b>${x.name}</b>${to(x.id, x.name)}${buy(x.id, x.p, '點一杯' + x.name)}</li>`).join('')}</ul>
      <p class="bk-note">內用：帶娃娃來，就是牠喝。熱可可、檸檬氣泡水按「冒險包」，會放進出門冒險的包包，給夢獸喝。</p>`;
  }
  if (s === 'bakery'){
    const t = typeof tvData === 'function' ? tvData() : null, nb = t && typeof tvHaveN === 'function' ? tvHaveN('bun') : 0, nr = stwData().bread;
    return `${who}<ul class="stw-menu">
      <li>${TV_GOODS.bun.ic}<span class="stw-bt"><b>菠蘿麵包</b><small>放進背包，出門帶著吃（去近的地方）・有 ${nb} 個</small></span>${nb >= TV_INV_MAX ? '<small class="stw-full">放不下了</small>' : buy('bun', TV_GOODS.bun.price, '買菠蘿麵包')}</li>
      <li><svg viewBox="8 0 24 18" aria-hidden="true">${ydSnackSVG('bread', ydC())}</svg><span class="stw-bt"><b>小餐包</b><small>放在花園的點心盤，會有新的小客人・有 ${nr} 個</small></span>${nr >= STW_BREAD_MAX ? '<small class="stw-full">放不下了</small>' : buy('roll', STW_ROLL, '買小餐包')}</li></ul>
      <p class="bk-note">今天出爐的，香香的。</p>`;
  }
  const rows = trip.map(o => `<li>${typeof tvOutLine === 'function' ? tvOutLine(o) : ''}</li>`).join('');
  // 1203-130：售票窗口賣機票和船票（火腿的小店照舊也賣）。一趟用一張，放進背包下一趟就出國或去蛋蛋島
  const tk = typeof TV_GOODS === 'undefined' ? '' : STW_TICKETS.filter(id => TV_GOODS[id]).map(id => {
    const g = TV_GOODS[id], n = typeof tvHaveN === 'function' ? tvHaveN(id) : 0;
    return `<li>${g.ic}<span class="stw-bt"><b>${g.name}</b><small>${STW_TICKET_TIP[id] || g.tip}・有 ${n} 張</small></span>${n >= TV_INV_MAX ? '<small class="stw-full">放不下了</small>' : buy(id, g.price, '買' + g.name)}</li>`;
  }).join('');
  return `${who}${tk ? `<div class="al-sec">車票</div><ul class="stw-menu">${tk}</ul><p class="bk-note">買了點客廳門邊的背包放進去，下一趟就出發。一趟用一張，不管幾隻一起去。</p>` : ''}<div class="al-sec">現在在旅行的</div>${rows ? `<ul class="stw-trip">${rows}</ul>` : '<p class="bk-note">現在沒有人去旅行。背包整理好，大家就會自己出發。</p>'}
    <div class="ml-ft"><button type="button" class="btn" data-stwbag="1">打開背包</button></div>`;
}
// 店裡的娃娃說一句話
function stwSays(d, text){ stwSayEl($(`#stw .stw-idoll[data-d="${d}"]`), text); }
function stwSayEl(el, text){
  if (!el) return;
  $('#stw').querySelectorAll('.stw-say').forEach(x => x.remove());
  const b = document.createElement('span'); b.className = 'stw-say'; b.textContent = text;
  b.style.left = el.style.left; b.style.top = (el.offsetTop - el.offsetHeight - 4) + 'px';   // 頭頂上面（店裡的高度照房間，用娃娃自己的高算）
  el.parentNode.appendChild(b);
  { const box = el.parentNode.getBoundingClientRect(), r = b.getBoundingClientRect(), pad = 6;   // 1203-77：娃娃站在邊邊時泡泡不要超出畫面
    const dx = Math.max(0, box.left + pad - r.left) - Math.max(0, r.right - (box.right - pad));
    if (dx) b.style.left = `calc(${el.style.left} + ${dx}px)`; }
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
    if (d && typeof fedSet === 'function'){ fedSet(d, 'c.' + x.id, '', x.id === stwToday().id ? 2 : 1); save(); }   // 吃飽飽（js/food.js）：今日推薦升兩階
    if (d){ stwSays(d, STW_SIP_D[d] && Math.random() < .5 ? STW_SIP_D[d] : STW_SIP[Math.floor(Math.random() * STW_SIP.length)]); toast(`${DOLL_NAME[d]}喝了一杯${x.name}`); }
    else toast(`點了一杯${x.name}，坐在窗邊慢慢喝完了`);
    return;
  }
  if (s === 'station'){
    if (!STW_TICKETS.includes(id) || typeof tvBuy !== 'function') return;
    const before = S.coins; tvBuy(id);
    if (S.coins < before){ stwAfterBuy(); if (ds.length) stwSays(ds[0], id === 'boat' ? '船上風很大，帽子要戴好' : '記得帶護照喔'); }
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
  // 打開冰箱、爐台這類視窗的時候先不出門（12/20 除錯）：不然選好要給誰吃，那隻剛好走掉，點下去沒反應。關掉視窗後下一輪（20 秒）再抽
  if (!force && (!$('#sheet').hidden || document.querySelector('.over:not(.phov)'))) return;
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
      const nm = o.xh ? '市集掛吊飾' : o.lh ? '年貨大街掛燈籠' : STW_SHOPS[o.s].name;   // o.xh：去聖誕市集幫忙掛吊飾（js/xmas.js）；o.lh：去年貨大街掛燈籠（js/lnmkt.js）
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
    <div class="stw-pick">${STW_ORDER.filter(s => !STW_SHOPS[s].xm || s === 'xtree').map(s => `<button type="button" class="btn" data-stwgo="${s}">${STW_SHOPS[s].name}</button>`).join('')}</div>`);
  $('#sheet').querySelectorAll('[data-stwgo]').forEach(b => { b.onclick = () => { const s = b.dataset.stwgo; $('#sheet').hidden = true; if (stwTake(d, s, 1)) streetOpen(s, {enter: 1, jump: 1}); }; });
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

/* ---------- 客廳左邊的大門、去擺家具時先回家 ---------- */
if (typeof fixPaint === 'function'){ const fp = fixPaint; fixPaint = function(){
  fp.apply(this, arguments);
  if (roomId !== 'living' || VISIT) return;
  const el = document.createElement('button');
  el.className = 'fx fx-pass l stw-gate'; el.innerHTML = FIX.pass('street', 'l');
  el.setAttribute('style', 'left:0;width:9%;bottom:calc(100% - var(--wh,52%))'); el.setAttribute('aria-label', '出門逛街');
  el.addEventListener('click', () => streetOpen());
  room.appendChild(el);
}; }
// 小屋地圖最下面的「出門逛街」卡：1203-73 拿掉（使用者 12/10），改成左邊那排的「地圖」按鈕打開出門地圖（js/outmap.js）
{ const prev = furnGo; furnGo = function(){ stwClose(true); return prev.apply(this, arguments); }; }

/* ---------- 娃娃機的店員視窗：多一排「去哪裡上班」（1203-48） ---------- */
{ const prev = clerkOpen; clerkOpen = function(d){
    prev.apply(this, arguments);
    const box = $('#sheet .er-box'); if (!box || VISIT || !stwSpares().includes(d)) return;
    const J = stwJobs(), cur = J[d] || 'claw', pin = stwPins()[d], shut = stwShut();
    const hi = box.querySelector('.er-hi'); if (hi && !shut) hi.innerHTML = hi.innerHTML.replace('在娃娃機當店員', `在${STW_JOB_NM[cur]}當店員`);
    const btn = s => { const o = s === 'claw' ? null : Object.keys(J).find(x => x !== d && J[x] === s);
      return `<button type="button" class="btn sm${s === cur && pin ? ' y' : ''}" data-clerkat="${s}" data-d="${d}" aria-pressed="${s === cur && !!pin}">${STW_JOB_NM[s]}${o ? `<small>${DOLL_NAME[o]}在這裡，換過來</small>` : s === cur && !pin ? '<small>今天輪到這裡</small>' : ''}</button>`; };
    box.insertAdjacentHTML('beforeend', `<div class="cl-job"><b>去哪裡上班</b><div class="cl-jobs">${['claw', ...STW_JOBS].map(btn).join('')}
      <button type="button" class="btn sm${pin ? '' : ' y'}" data-clerkat="rot" data-d="${d}" aria-pressed="${!pin}">每天輪流</button></div>
      <p class="cl-note">${pin ? `指定了就一直在${STW_JOB_NM[pin]}，不參加輪流。` : '沒有指定的店員每天換一次，輪流去空著的店。'}在哪裡上班都一樣，每天帶回 ${EARN_WORK_PAY} 枚。${shut ? '現在是晚上，店員都下班回娃娃機了，明天早上去上班。' : ''}</p></div>`);
  }; }
$('#sheet').addEventListener('click', e => { const b = e.target.closest('[data-clerkat]'); if (!b) return; stwClerkSet(b.dataset.d, b.dataset.clerkat); if (!$('#sheet').hidden) clerkOpen(b.dataset.d); });

stwData();
try { stwFix(); } catch (e) { console.info('[street] 對出門的娃娃時出錯，先跳過', e); }
if (!VISIT && roomId === 'living') fixPaint();
