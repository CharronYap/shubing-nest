/* 旅行第一版（2026-11-26，企劃「旅行第一版的細節」）。資料和圖在 js/traveldata.js。
   想要的感覺：娃娃有自己的生活。玩家只準備行李，誰去、去哪、什麼時候去都是牠們自己決定；路上寄明信片回來，回家帶土產。
   - 行李：客廳門邊固定放一個背包，點它打開。三格：點心（決定走多遠）、護身符、道具。用品在火腿的小店買。
     誰出門誰背走，背走之後背包空了，可以再準備下一份。沒準備牠們也會出門，只去最近的公園，明信片只有一張。
   - 出門：打開小窩、放好行李之後，在家的娃娃看心情決定。上次回來超過 2 小時才會再出門；蛋黃哥要背包裡有便當才肯；
     下雨天要有摺疊傘；夜市要傍晚以後、而且有手電筒。一次最多 2 隻在外面，家裡至少留一隻。大約三趟有一趟是兩隻結伴。
   - 用真的時間：近的 2～3 小時、中等的 6～8 小時、遠的 20～30 小時。不能加速，也沒有任何懲罰。
     很久沒打開：最多連續算 3 趟，所以信箱不會一次塞滿。
   - 結果在出門那一刻就決定好存起來（去哪、幾點回、哪幾張明信片、背面哪一句、什麼土產），之後只是照時間揭曉，
     所以重新整理、換裝置都不會變。
   - 不在家：出門的娃娃從房間拿掉（跟去朋友家過夜同一種做法），所以自己動、小劇場、躲貓貓、過夜都不會找到牠；
     原本的位置留一張紙條，收納架那隻標背包，回來放回原位。
   存檔：全部在 S.album.tv，明信片的信在 S.mail.l（k 是「娃娃.pc.0#p=地方;c=第幾張;l=哪一句」）。不加最上層欄位、不改規則。
     tv = {bag:{food,charm,tool}, inv:{用品:幾個}, tool:{道具:1}, out:[旅程], back:{娃娃:回來的時間}, cards:{地方:收到哪幾張},
           sv:{土產:拿過幾次}, cnt:{娃娃:{地方:幾次}}, log:{娃娃:['日期|地方|同行|日記第幾句']}, wel:[還沒看的回家通知], free:'沒帶行李出門的那天',
           pp:{出國的地方:'第一次去的那天'}（護照的章）, tk:1（更新信附的那一張機票收過了）,
           who:{'地方:第幾張':'寄的娃娃，用 + 接'}（2026-12-03 以前相簿照這個貼娃娃；現在只拿來補 dc）,
           dc:{娃娃:{地方:這一隻收到哪幾張}}（2026-12-03 使用者：「明信片我要全部娃娃都有」。每一隻各收一份；cards 留著給舊版看，等於每一隻合起來）, pics:[{id,p,c,ds:'娃娃用 + 接',t:'日期'}]（每趟回家的紀念合照，全部都留；2026-11-27 以前留 30 張，被砍掉的照回家合照信補回來，補過記 pf:1）}
     旅程 = {id, ds:[娃娃], p, t0, t1, food, charm, tool, hm:{娃娃:{r,x,y}}, pcs:[{c,at,d,l 或 u}], sent, sv:{娃娃:土產}, di:{娃娃:日記第幾句}}
     沒有陣列直接包陣列（Firestore 不收）。
   測試：console 打 tvDebug.skip(小時) 把時間往後撥（只在這次開著的時候有效，不存）、tvDebug.go() 叫牠們現在看要不要出門。 */
const TV_REST_H = 2, TV_MAX_OUT = 3, TV_CHAIN = 3, TV_PAIR = 1 / 3, TV_PAIR_MEET = .75, TV_INV_MAX = 9, TV_FAM = .1;
const TV_BAG_ICON = '<svg viewBox="0 0 24 24"><path d="M9 6V5a3 3 0 0 1 6 0v1" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M6 8a3 3 0 0 1 3-3h6a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3H9a3 3 0 0 1-3-3z" fill="currentColor"/><rect x="8.500" y="12" width="7" height="5.500" rx="1.500" fill="#fff" opacity=".85"/></svg>';
ICON.trip = TV_BAG_ICON;
let tvSkew = 0;
const tvNow = () => Date.now() + tvSkew;
const tvPad = n => String(n).padStart(2, '0');
const tvDate = ms => { const d = new Date(ms); return `${d.getFullYear()}-${tvPad(d.getMonth() + 1)}-${tvPad(d.getDate())}`; };
const tvPart = h => (h < 5 ? '半夜' : h < 11 ? '早上' : h < 13 ? '中午' : h < 17 ? '下午' : h < 19 ? '傍晚' : '晚上');
// 大概什麼時候（不寫幾點幾分：不催人）
function tvWhen(ms){
  const d = new Date(ms), n = new Date(tvNow()), day0 = x => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const diff = Math.round((day0(d) - day0(n)) / 864e5);
  return (diff <= 0 ? '今天' : diff === 1 ? '明天' : diff === 2 ? '後天' : `${d.getMonth() + 1}月${d.getDate()}日`) + tvPart(d.getHours());
}
function tvData(){
  const t = S.album.tv = S.album.tv || {};
  ['bag', 'inv', 'tool', 'back', 'cards', 'sv', 'cnt', 'log', 'who', 'pp', 'dc'].forEach(k => { if (!t[k] || typeof t[k] !== 'object' || Array.isArray(t[k])) t[k] = {}; });
  if (!Array.isArray(t.out)) t.out = [];
  if (!Array.isArray(t.wel)) t.wel = [];
  if (!Array.isArray(t.pics)) t.pics = [];
  if (!t.pf) tvPicsFromMail(t);
  t.out = t.out.filter(o => o && Array.isArray(o.ds) && TV_PLACES[o.p] && Array.isArray(o.pcs));
  // 補寄的旅程（FIX-02，見 tvMerge）：只有寄明信片、回家結算會看，不算在外面
  if ('late' in t){ t.late = Array.isArray(t.late) ? t.late.filter(o => o && Array.isArray(o.ds) && TV_PLACES[o.p] && Array.isArray(o.pcs)) : []; if (!t.late.length) delete t.late; }
  // 想去的地方（04b）：不認得的地方（對方版本比較新）濾掉，最多 TV_WANT_MAX 個
  if ('want' in t){
    const w = Array.isArray(t.want) ? t.want.filter((x, i, a) => typeof x === 'string' && TV_PLACES[x] && a.indexOf(x) === i).slice(0, TV_WANT_MAX) : [];
    if (!Array.isArray(t.want) || w.length !== t.want.length) t.want = w;
  }
  return t;
}
/* ---------- 想去的地方（2026-11-28，改善計畫 04b）----------
   背包那一頁選最多三個地方，出門抽地方時那幾個權重 3 倍（tvPlan）。
   存檔：tv.want = [地方]，tv.wt = 最後改的時間（兩台合併時取比較新的那一份，不合成 6 個） */
const TV_WANT_MAX = 3;
const TV_STAR = '<svg class="tv-star" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.800l2.700 5.700 6.200.800-4.600 4.300 1.200 6.200L12 16.800l-5.500 3 1.200-6.200-4.600-4.300 6.200-.800z" fill="currentColor"/></svg>';
const tvWant = () => tvData().want || [];
// 國內的先列，出國的照 abroad.js 的順序接在後面
const tvWantList = () => Object.keys(TV_PLACES).sort((a, b) => (tvAb(a) ? 1 : tvEgg(a) ? 2 : 0) - (tvAb(b) ? 1 : tvEgg(b) ? 2 : 0));
const tvWantChip = (x, on) => `<button class="ng-chip tv-chip tv-want ${on ? 'on' : ''}" data-tvwant="${x}" aria-pressed="${on}">${on ? TV_STAR : ''}<span>${TV_PLACES[x].name}</span></button>`;
function tvWantTap(b){
  const x = b.dataset.tvwant, t = tvData(); if (!TV_PLACES[x]) return;
  const l = tvWant(), on = l.includes(x);
  if (!on && l.length >= TV_WANT_MAX){ toast('最多選三個，先取消一個'); return; }
  t.want = on ? l.filter(y => y !== x) : [...l, x];
  t.wt = Date.now();
  save();
  // 只換這一顆，不重畫整頁（捲到的地方不跳）
  b.outerHTML = tvWantChip(x, !on);
}
/* 以前合照只留 30 張（2026-11-27 起全部都留）。被砍掉的，從信箱裡的回家合照信補回來：
   信的代號是「娃娃.pc.0#p=地方;c=第幾張;g=娃娃-娃娃」，t 是日期。有 p、c、g 而且 pics 裡沒有同一天、同地方、同一張的才補；
   沒有 g 的舊信不猜是誰，不補。只看主存檔裡的信（搬到雲端舊信那邊的不讀）。補過記 t.pf = 1，之後不再找。 */
function tvPicsFromMail(t){
  const l = S.mail && Array.isArray(S.mail.l) ? S.mail.l : null;
  if (!l || !l.length) return;   // 信箱是空的（新裝置雲端還沒合併進來）先不記 pf，下次再找
  const has = new Set(t.pics.map(x => x && `${x.t}|${x.p}|${x.c}`)), add = [];
  l.forEach(o => {
    if (!o || typeof o.k !== 'string' || typeof o.t !== 'string') return;
    const m = /^[a-z0-9_]+\.pc\.0#(.*)$/i.exec(o.k); if (!m) return;
    const a = {}; m[1].split(';').forEach(kv => { const i = kv.indexOf('='); if (i > 0) a[kv.slice(0, i)] = kv.slice(i + 1); });
    const c = +a.c, ds = String(a.g || '').split('-').filter(d => DOLL_NAME[d]);
    if (!a.g || !ds.length || !TV_PLACES[a.p] || !(TV_CARDS[a.p] && TV_CARDS[a.p][c])) return;
    const key = `${o.t}|${a.p}|${c}`; if (has.has(key)) return;
    const lk = typeof tvLkPick === 'function' ? tvLkPick(a.o || '', ds) : '';
    has.add(key); add.push(Object.assign({id: `pm-${o.t}-${a.p}-${c}-${ds.join('-')}`, p: a.p, c, ds: ds.join('+'), t: o.t}, lk ? {lk} : {}));
  });
  if (add.length) t.pics = [...t.pics, ...add].sort((a, b) => (a.t < b.t ? -1 : a.t > b.t ? 1 : 0));
  t.pf = 1;
}
const tvTrip = d => tvData().out.find(o => o.ds.includes(d)) || null;
const tvNames = ds => andJoin(ds.map(d => DOLL_NAME[d]));
const tvPacked = () => { const b = tvData().bag; return !!(b.food || b.charm || b.tool); };
// 道具可以兩樣一起帶：bag.tool 和旅程的 tool 都是用逗號接起來的字（'torch,umb'）
const tvToolList = s => String(s || '').split(',').filter(id => TV_GOODS[id] && TV_GOODS[id].slot === 'tool');
const tvOnce = id => !!(TV_GOODS[id] && TV_GOODS[id].once);   // 用一次的道具（野餐籃、機票）：算個數，出門就用掉
const tvToolFree = id => tvOnce(id) || (!!tvData().tool[id] && !tvData().out.some(o => tvToolList(o.tool).includes(id)));
const tvWho = o => (o.fam ? '全家' : tvNames(o.ds));
// 出國（js/abroad.js，tier 4）：紙條和通知上寫國家
const tvAb = p => !!(TV_PLACES[p] && TV_PLACES[p].abroad);
// 坐船去蛋蛋島（js/eggtrip.js，tier 5）：紙條上寫「蛋蛋島的毛毛村」，護照另一段
const tvEgg = p => !!(TV_PLACES[p] && TV_PLACES[p].egg);
const tvDest = p => (tvAb(p) ? TV_PLACES[p].country : TV_PLACES[p].name.replace('山上的', ''));
const tvBits = b => [0, 1, 2].filter(c => (b || 0) & (1 << c)).length;
// 每一隻自己收到的明信片（dc，2026-12-03）。t 是 S.album.tv 或合併中的那一份（純資料）
const tvDcGot = (t, d, p) => ((t.dc && t.dc[d] && t.dc[d][p]) | 0);
// 幾隻一起去：每一隻都還有那一張才算收過（還沒收過的先寄就看這個）
const tvDcAll = (t, ds, p) => ds.reduce((b, d) => b & tvDcGot(t, d, p), 7);
// 這一張上面有誰：全家福是全部，兩隻一起去的是兩隻，一隻就是牠。寄到時、從信箱補回時都照這個算給每一隻
const tvCardDolls = (ds, d, fam) => (fam || ds.length > 1 ? ds.slice(0, 8) : [d]);
// 記給每一隻（只加不減）。回加了幾格
function tvDcAdd(t, ds, p, c){
  const ok = x => x && typeof x === 'object' && !Array.isArray(x);
  if (!ok(t.dc)) t.dc = {};
  let n = 0;
  ds.forEach(d => {
    if (!DOLL_NAME[d]) return;
    const m = t.dc[d] = ok(t.dc[d]) ? t.dc[d] : {};
    if (!((m[p] | 0) & (1 << c))){ m[p] = (m[p] | 0) | (1 << c); n++; }
  });
  return n;
}
// 家裡一隻娃娃都沒有（全家旅行中）：今天的小事等牠們回來
const tvNobody = () => tvData().out.length > 0 && tvHomeDolls().length === 0;
// 收納架、過夜、花園都用 whereDoll 看娃娃在哪：旅行中的回 'trip'
{
  const prev = whereDoll;
  whereDoll = function(id){ return (typeof S !== 'undefined' && S.album && S.album.tv && Array.isArray(S.album.tv.out) && S.album.tv.out.some(o => o && Array.isArray(o.ds) && o.ds.includes(id))) ? 'trip' : prev(id); };
}
// 在家的：有這隻、沒去旅行、沒去朋友家過夜（在花園裡的也算在家）
const tvHomeDolls = () => DOLLS.filter(d => DOLL_N[d] && !['trip', 'out', 'street'].includes(whereDoll(d)));   // street：出門逛街（js/street.js）

/* ---------- 出門：這一刻把整趟的結果決定好 ---------- */
const tvPickW = (list, wOf) => { const ws = list.map(wOf), sum = ws.reduce((a, b) => a + b, 0); let r = Math.random() * sum; for (let i = 0; i < list.length; i++){ r -= ws[i]; if (r <= 0) return list[i]; } return list[list.length - 1]; };
const tvShuffle = a => { for (let i = a.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
function tvPlan(now){
  const t = tvData(), bag = t.bag;
  const outN = t.out.reduce((n, o) => n + o.ds.length, 0), homeD = tvHomeDolls().filter(d => !DOLL_LATER.includes(d));   // DOLL_LATER（鴨比）：旅行台詞第三批才有，先不出門（還是算在家，全家出門時「家裡沒有娃娃」不成立）
  if (!homeD.length) return null;
  const hr = new Date(now).getHours();
  const tools = tvToolList(bag.tool).filter(tvToolFree), tool = tools.join(',');
  if (typeof skyWeather === 'function' && skyWeather(tvDate(now)) === 'rain' && !tools.includes('umb')) return null;
  // 全家旅行：背包裡有野餐籃。有人還在外面就先等（要全部在家才是全家）；平常的旅行同時在外面最多 TV_MAX_OUT 隻
  const wantFam = tools.includes('basket');
  // 出國：背包裡有機票（js/abroad.js）。去哪一國牠們自己決定，還沒收齊明信片的地方比較常去；一趟兩到三天、寄三張明信片、一定帶土產回來
  const abL = Object.keys(TV_PLACES).filter(tvAb), abroad = tools.includes('ticket') && abL.length > 0;
  // 蛋蛋島：背包裡有船票（js/eggtrip.js）。跟出國一樣：去哪裡牠們自己決定、一趟一兩天、寄三張明信片、一定帶土產回來。船票和機票不會同時在背包（tvPack）
  const egL = Object.keys(TV_PLACES).filter(tvEgg), boat = !abroad && tools.includes('boat') && egL.length > 0, ride = abroad || boat;
  if (wantFam ? outN > 0 : outN >= TV_MAX_OUT) return null;   // 下雨天沒有傘，大家都不想出門
  const food = TV_GOODS[bag.food] ? bag.food : '', charm = TV_GOODS[bag.charm] ? bag.charm : '';
  // 想去的地方（2026-11-28，04b）：勾了的權重 3 倍，照樣是抽的。勾了但這一趟去不了的，不在候選裡，自然跳過
  const want = tvWant(), wx = x => (want.includes(x) ? 3 : 1);
  // 國內（使用者 2026-11-28 選 B）：點心決定最遠走到哪。沒帶、飯糰 → 近的；三明治 → 最遠中等；便當 → 最遠遠的。
  // 以前點心直接對到的那個地方權重 4，比較近的各 1；夜市要手電筒、15 點以後到 2 點前
  const far = food === 'bento' ? 3 : food === 'sand' ? 2 : 1, night = tools.includes('torch') && (hr >= 15 || hr < 2);
  const base = far === 3 ? 'onsen' : far === 2 ? (night ? 'market' : 'beach') : 'park';
  const near = Object.keys(TV_PLACES).filter(x => !tvAb(x) && !tvEgg(x) && TV_PLACES[x].tier <= far && (!TV_PLACES[x].night || night));
  const p = ride ? tvPickW(abroad ? abL : egL, x => (1 + 2 * (3 - tvBits(tvDcAll(t, homeD, x)))) * wx(x)) : tvPickW(near, x => (x === base ? 4 : 1) * wx(x));
  const P = TV_PLACES[p], tier = abroad ? 4 : boat ? 5 : P.tier;   // 路上花的時間照抽到的地方算（帶便當去公園就是 2～3 小時）
  const hid = typeof hideGet === 'function' && hideGet() ? hideGet().d : '';
  const can = homeD.filter(d => now - (t.back[d] || 0) >= TV_REST_H * 36e5 && (d !== 'egg' || food === 'bento' || ride) && d !== hid);   // 蛋黃哥：要有便當才肯走路；搭飛機、坐船不用走，牠也去
  const famD = homeD.filter(d => d !== hid);
  // 全家：在家的全部一起去（不看誰剛回來、蛋黃哥也去）。沒放野餐籃也有很小的機會自己發生
  const fam = famD.length >= 2 && (wantFam || (outN === 0 && famD.length >= 3 && Math.random() < TV_FAM));
  if (!fam && !can.length) return null;
  const a = fam ? famD[0] : tvPickW(can, d => (TV_LOVE[d] || 1) * (P.fav.includes(d) ? 2.2 : 1) * (typeof fedOf === 'function' && fedOf(d) ? 1.5 : 1));   // 吃飽飽（js/food.js）的比較想出門
  const ds = fam ? famD.slice() : [a];
  // 兩隻結伴：越要好的越常一起；正在吵架的平常不會，偶爾被湊在一起（回來就和好）
  if (!fam && outN + 2 <= TV_MAX_OUT && can.length >= 2 && Math.random() < (charm === 'meet' ? TV_PAIR_MEET : TV_PAIR)){
    const pals = typeof palsData === 'function' ? palsData() : {};
    const b = tvPickW(can.filter(d => d !== a), d => (typeof fightOf === 'function' && fightOf(a, d) ? .08 : 1 + Math.min(4, (pals[palKey(a, d)] || 0) / 60)) * (P.fav.includes(d) ? 1.6 : 1));
    if (b) ds.push(b);
  }
  const [h0, h1] = TV_HOURS[tier], dur = (h0 + Math.random() * (h1 - h0)) * 36e5;
  const o = {id: 't' + Math.round(now / 1000).toString(36) + a, ds, p, t0: Math.round(now), t1: Math.round(now + dur), food, charm, tool, hm: {}, pcs: [], sent: 0, sv: {}, di: {}};
  if (fam) o.fam = 1;
  // 出門穿什麼（2026-12-04，js/tvlook.js）：這一趟寄的明信片、回家的合照都照這一份畫。都沒穿就不記
  { const lk = typeof tvLkEnc === 'function' && typeof lookOf === 'function' ? tvLkEnc(ds, lookOf) : ''; if (lk) o.lk = lk; }
  // 明信片：有帶點心 2 張、沒帶 1 張，幸運符多 1 張。還沒收過的那幾張先寄：看出門這幾隻自己的（dc），有一隻還沒有就算還沒收過
  const n = ride ? 3 : Math.min(3, (food ? 2 : 1) + (charm === 'luck' ? 1 : 0)), got = tvDcAll(t, ds, p);
  const order = [...tvShuffle([0, 1, 2].filter(c => !(got & (1 << c)))), ...tvShuffle([0, 1, 2].filter(c => got & (1 << c)))].slice(0, n);
  const duo = ds.length === 2 ? TV_DUO[p].findIndex(x => (x[0] === ds[0] && x[1] === ds[1]) || (x[0] === ds[1] && x[1] === ds[0])) : -1;
  // 同一趟不寫重複的話：每一隻先寫這個地方的兩句（順序隨機），第三張起改寫哪裡都能用的那兩句
  const wrote = {}, first = {};
  order.forEach((c, i) => {
    const at = Math.round(now + dur * (i + 1) / (n + 1));
    const pz = typeof tvzNew === 'function' ? tvzNew() : 0;   // 姿勢的號碼（FIX-09，js/tvpose.js）
    if (i === 0 && duo >= 0){ o.pcs.push({c, at, d: TV_DUO[p][duo][0], u: duo, pz}); return; }
    if (fam){
      // 全家福：背面每隻各一句（ls 是照 ds 的順序、用 - 接起來的第幾句）
      const ls = ds.map(d => { const own = TV_LINES[p][d].length; if (!(d in first)) first[d] = Math.floor(Math.random() * own); return i < own ? (first[d] + i) % own : own + Math.floor(Math.random() * (TV_MORE[d] || ['']).length); });
      o.pcs.push({c, at, d: ds[0], fam: 1, ls: ls.join('-'), pz}); return;
    }
    const d = ds[i % ds.length], k = wrote[d] || 0, own = TV_LINES[p][d].length;
    if (!(d in first)) first[d] = Math.floor(Math.random() * own);
    o.pcs.push({c, at, d, l: k < own ? (first[d] + k) % own : own + Math.floor(Math.random() * (TV_MORE[d] || ['']).length), pz});
    wrote[d] = k + 1;
  });
  // 土產：一隻一樣，沒拿過的優先；沒帶點心的那一趟不一定有
  const taken = [];
  ds.forEach(d => {
    // 回家日記：照地方抽（traveldata.js 的 tvDiaryOf），避開這隻上一次去同一個地方抽到的那一句
    const dl = tvDiaryOf(p, d).length, last = (t.log[d] || []).slice().reverse().find(x => x.split('|')[1] === p), avoid = last ? +last.split('|')[3] : -1;
    const skip = dl > 1 && avoid >= 0 && avoid < dl;
    let di = Math.floor(Math.random() * (skip ? dl - 1 : dl));
    if (skip && di >= avoid) di++;
    o.di[d] = di;
    { const fe = typeof fedTrip === 'function' ? fedTrip(d) : ''; if (fe) (o.fe = o.fe || {})[d] = fe; }   // 出門前吃了什麼（js/food.js），回家日記多一句
    if (!ride && !food && Math.random() >= .4) return;
    const fresh = P.sv.filter(k => !t.sv[k] && !taken.includes(k)), left = P.sv.filter(k => !taken.includes(k)), pool = fresh.length ? fresh : left.length ? left : P.sv;   // 全家去的時候人比土產多，會重複（重複的回家換成幣）
    const k = pool[Math.floor(Math.random() * pool.length)]; if (k){ o.sv[d] = k; taken.push(k); }
  });
  // 從房間拿走，記下原本在哪（沒擺在房間裡的就不用記）
  ds.forEach(d => {
    const r = RIDS.find(r => home[r] && home[r].items.some(i => i.kind === 'doll' && i.id === d)); if (!r) return;
    const it = home[r].items.find(i => i.kind === 'doll' && i.id === d);
    o.hm[d] = {r, x: Math.round(it.x), y: Math.round(it.y)};
    // 坐在家具上的：存檔裡牠的位置是畫的時候才算的，這裡自己算一次（紙條貼在那個座位上），回來坐回同一個位子
    const f = it.sit ? home[r].items.find(x => x.uid === it.sit && x.kind === 'furn' && FURN[x.id] && FURN[x.id].seats) : null;
    if (f){ try { const [sx, sy] = seatPos(f, it.seat || 0); Object.assign(o.hm[d], {x: Math.round(sx), y: Math.round(sy), sit: f.uid, seat: it.seat || 0}); } catch (e) { Object.assign(o.hm[d], {x: Math.round(f.x), y: Math.round(f.y)}); } }
    home[r].items.forEach(x => { if (x.sit === it.uid) x.sit = null; });
    home[r].items.splice(home[r].items.indexOf(it), 1);
  });
  if (food || charm || tool) t.bag = {};   // 背走了，背包空了
  // 點心用完自動補（使用者 2026-11-28 選 A）：庫存還有同樣的，再放一個進背包。只補點心，護身符、道具照舊清空。
  // o.rf 記這趟補了哪一樣，回家卡片寫一句
  if (food && (t.inv[food] | 0) > 0){ t.inv[food]--; t.bag.food = food; o.rf = food; }
  t.out.push(o);
  return o;
}

/* ---------- 照時間揭曉：寄到的明信片、回家 ---------- */
function tvDeliver(o, pc){
  const t = tvData(), other = o.ds.find(d => d !== pc.d) || '';
  // 這一張上面是誰（跟信箱畫的順序一樣）、穿什麼（2026-12-04：o= 接在最後面）
  const duo = typeof pc.u === 'number' && TV_DUO[o.p] ? TV_DUO[o.p][pc.u] : null;
  const ld = pc.fam ? o.ds.slice(0, 8) : duo ? [duo[0], duo[1]] : [pc.d, other].filter(Boolean);
  const lk = typeof tvLkPick === 'function' ? tvLkPick(o.lk || '', ld) : '';
  const k = `${pc.d}.pc.0#p=${o.p};c=${pc.c}` + (pc.pz > 0 ? `;pz=${pc.pz | 0}` : '') + (pc.fam ? `;f=${o.ds.join('-')};l=${pc.ls}` : (typeof pc.u === 'number' ? `;u=${pc.u}` : `;l=${pc.l | 0}`) + (other ? `;w=${other}` : '')) + (lk ? `;o=${lk}` : '');
  tvMailPut(k, tvDate(pc.at), pc.at);
  t.cards[o.p] = (t.cards[o.p] || 0) | (1 << pc.c);
  // 這一張記給上面的每一隻（dc）；who 照舊記，舊版相簿看得到
  const ds = tvCardDolls(o.ds, pc.d, pc.fam);
  tvDcAdd(t, ds, o.p, pc.c);
  t.who[o.p + ':' + pc.c] = ds.join('+');
  // 每一隻的相簿記這一張上面有誰、姿勢、穿什麼（dw，js/tvlook.js）
  if (typeof tvDwAdd === 'function') tvDwAdd(t, ld, o.p, pc.c, pc.pz, pc.at, lk);
}
// 往信箱放一封（滿了先收掉最舊的、看過也領過的）。ms：寄到的那一刻，算信上的時間（和 day 同一個時間點）
function tvMailPut(k, day, ms){
  const m = mailInit();
  m.l.unshift({k: typeof mailStamp === 'function' && ms ? mailStamp(k, ms) : k, t: day, r: 0, a: null, g: 0});   // FIX-03：收到＝寄到那一刻（兩台算出來一樣）
  mailTrim(m.l);   // 上限各類各算（js/mail.js）
}
function tvPutBack(d, h){
  if (!DOLL_N[d] || !h || RIDS.some(r => home[r] && home[r].items.some(i => i.kind === 'doll' && i.id === d))) return;
  if (!RIDS.includes(h.r) || !home[h.r]) return;
  const it = {uid: uid++, kind: 'doll', id: d, x: typeof h.x === 'number' ? h.x : 50, y: typeof h.y === 'number' ? h.y : 90, sit: null, seat: 0};
  // 原本坐著的那件家具還在、位子也還空著，就坐回去
  const f = h.sit ? home[h.r].items.find(x => x.uid === h.sit && x.kind === 'furn' && FURN[x.id] && FURN[x.id].seats) : null;
  if (f && !home[h.r].items.some(x => x.kind === 'doll' && x.sit === f.uid && (x.seat || 0) === (h.seat || 0))){ it.sit = f.uid; it.seat = h.seat || 0; }
  home[h.r].items.push(it);
}
/* 這一趟帶了什麼（1127-25）：回家通知和旅行紀錄都寫一行。
   行李記成 點心,護身符,道具 用 , 接；沒帶是 -。沒帶行李一定只去公園、寄一張明信片（tvPlan），寫法照固定那一句 */
const tvBagOf = o => [o.food, o.charm, ...tvToolList(o.tool)].filter(id => id && TV_GOODS[id]).join(',') || '-';
const TV_ZH_N = ['', '一', '兩', '三', '四', '五'];
// 出門時點心從庫存自動補了一個（04b）：歡迎回家卡上接在行李那句後面
const tvRfLine = w => (TV_GOODS[w.rf] ? `背包又放了一個${TV_GOODS[w.rf].name}。` : '');
function tvBagLine(b, p, n){
  if (b === undefined || b === '') return '';   // 以前的紀錄沒記行李
  const ids = String(b).split(',').filter(id => TV_GOODS[id]), P = TV_PLACES[p] || TV_PLACES.park, cards = TV_ZH_N[+n] || String(+n || 0);
  if (!ids.length) return `這趟沒帶行李，只去了${P.name}，寄了${cards}張明信片。`;
  const nm = ids.map(id => TV_GOODS[id].name);
  return `這趟帶了${andJoin(nm)}，寄了${cards}張明信片。`;
}
function tvSouvLine(k){ const s = TV_SOUV[k]; return s ? `帶回來${s.unit || '一個'}${s.name}。` : '這趟沒有帶東西回來。'; }
// late：補寄的那一趟（FIX-02）。娃娃人在別的旅程或家裡，不搬動牠、不改回家時間，其他（明信片、土產、日記、合照）照常
function tvReturn(o, late){
  const t = tvData(), day = tvDate(o.t1), L = late ? (t.late || []) : t.out;
  if (L.includes(o)) L.splice(L.indexOf(o), 1);
  if (late && t.late && !t.late.length) delete t.late;
  if ((tvAb(o.p) || tvEgg(o.p)) && !t.pp[o.p]) t.pp[o.p] = day;   // 護照：第一次去的那一天蓋一個章（出國和蛋蛋島）
  o.ds.forEach(d => {
    const other = o.fam ? 'fam' : o.ds.find(x => x !== d) || '';
    if (!late){ tvPutBack(d, o.hm[d]); t.back[d] = o.t1; }
    const c = t.cnt[d] = t.cnt[d] || {}; c[o.p] = (c[o.p] || 0) + 1;
    const k = TV_SOUV[o.sv[d]] ? o.sv[d] : '', bg = tvBagOf(o), n = o.pcs.length;
    // 後面三格（1127-25 加的）：這趟的行李、寄了幾張明信片、帶回來的土產。以前的紀錄只有前四格，看的時候就不寫這一行
    // 第八格（2026-11-27）是這一趟的 id：兩趟同一天、同地方、內容一樣時，合併去重才不會併成一筆。全部都留，不砍
    const l = t.log[d] = t.log[d] || []; l.push(`${day}|${o.p}|${other}|${o.di[d] | 0}|${bg}|${n}|${k}|${o.id || ''}`);
    // 土產可以有很多個（2026-11-27）：帶回來就多一個，不換幣。擁有幾個就是 t.sv[k]（以前換成幣的也算在裡面）
    let have = 0;
    if (k){
      const fid = tvSouvId(k);
      FURN_OWN[fid] = 1; if (typeof newFurnAdd === 'function') newFurnAdd(fid);
      have = t.sv[k] = (t.sv[k] || 0) + 1;
    }
    // o：這一趟的 id（歡迎回家照這個把同一趟併成一張卡、找合照）；fam：全家出門（2026-11-27）
    t.wel.push(Object.assign({d, p: o.p, sv: k, c: have, di: o.di[d] | 0, w: other, b: bg, n, o: o.id || ''}, o.fam ? {fam: 1} : {}, TV_GOODS[o.rf] ? {rf: o.rf} : {}, o.fe && typeof o.fe[d] === 'string' ? {fe: o.fe[d]} : {}));
  });
  // 紀念合照：背景是那個地方的其中一張（這一趟寄過的優先），進信箱、也收進旅行相簿
  const pc0 = o.pcs.length ? o.pcs[Math.floor(Math.random() * o.pcs.length)].c : Math.floor(Math.random() * 3), who = o.ds.slice(0, 8);
  const glk = typeof tvLkPick === 'function' ? tvLkPick(o.lk || '', who) : '';   // 合照上穿什麼（2026-12-04）
  t.pics.push(Object.assign({id: o.id, p: o.p, c: pc0, ds: who.join('+'), t: day, at: o.t1}, glk ? {lk: glk} : {}));   // 全部都留（2026-11-27），不砍。at：回家那一刻（FIX-03，UTC 毫秒；搬去舊合照時 js/keep.js 不帶，那邊照 t 畫）
  const gz = typeof tvPicZ === 'function' ? tvPicZ({id: o.id}) : 0;   // 合照的姿勢照這一趟的 id（js/tvpose.js）
  tvMailPut(`${who[0]}.pc.0#p=${o.p};c=${pc0}` + (gz ? `;pz=${gz}` : '') + `;g=${who.join('-')}` + (glk ? `;o=${glk}` : ''), day, o.t1);
  // 一起去過：每一對交情加一點（全家去的加少一點）；出門前在吵架的，回來就和好了
  for (let x = 0; x < o.ds.length; x++) for (let z = x + 1; z < o.ds.length; z++){
    const a = o.ds[x], b = o.ds[z];
    if (typeof palsData === 'function'){ const p = palsData(), k = palKey(a, b); p[k] = Math.round((p[k] || 0) + (o.fam ? 15 : 30)); }
    if (typeof fightOf === 'function' && fightOf(a, b)) delete S.album.fight;
  }
}
/* 機票（js/abroad.js）：火腿的小店一開始就賣。第一張是薯餅的更新信附送的（js/mail.js 的 air1，附件 'ticket'），收下時叫這裡。
   tk：更新信那一張收過了。兩台裝置各收一次也只算一張（合併時 tk 有一邊記了就算，張數取多的） */
function tvTicketTake(){
  const t = tvData(); if (t.tk) return false;
  t.tk = 1; t.inv.ticket = (t.inv.ticket || 0) + 1;
  return true;
}
/* 船票（js/eggtrip.js）：跟機票一樣，小店一開始就賣，第一張是薯餅的更新信附送的（js/mail.js 的 egg1，附件 'boat'）。
   bk：更新信那一張收過了（兩台各收一次也只算一張） */
function tvBoatTake(){
  const t = tvData(); if (t.bk) return false;
  t.bk = 1; t.inv.boat = (t.inv.boat || 0) + 1;
  return true;
}
// 回 {pc: 這次寄到幾張, back: 這次回來的娃娃}
function tvSettle(now){
  const t = tvData(), res = {pc: 0, back: [], from: []};
  t.out.slice().forEach(o => {
    while (o.sent < o.pcs.length && o.pcs[o.sent].at <= now){ tvDeliver(o, o.pcs[o.sent]); o.sent++; res.pc++; res.from.push(o); }
    if (o.t1 <= now){ res.back.push(...o.ds); tvReturn(o); }
  });
  (t.late || []).slice().forEach(o => {
    while (o.sent < o.pcs.length && o.pcs[o.sent].at <= now){ tvDeliver(o, o.pcs[o.sent]); o.sent++; res.pc++; res.from.push(o); }
    if (o.t1 <= now){ res.back.push(...o.ds); tvReturn(o, true); }
  });
  return res;
}
// 畫面跟著換：房間、收納架、信箱的數字
function tvRefresh(){
  if (!VISIT){ if (RIDS.includes(roomId)){ if (typeof evKeep === 'function') evKeep(load); else load(); } else renderTray(); }
  if (typeof mailBadge === 'function') mailBadge();
  if (typeof renderHud === 'function') renderHud();
  if (!VISIT && typeof evRefresh === 'function') evRefresh();   // 出門、回家：今天的小事跟著灰掉或亮回來（js/main.js 的 evAway）
}
// 打開小窩時：先結算，再補算不在的這段時間（最多連續 TV_CHAIN 趟）
let tvOpened = false;
function tvCheck(){
  if (VISIT) return;
  const t = tvData(), now = tvNow();
  let res = tvSettle(now), pcN = res.pc, back = res.back.slice(), changed = !!(res.pc || res.back.length);

  if (!tvOpened){
    tvOpened = true;
    if (tvRepair(t, S.mail && S.mail.l, FURN_OWN)) changed = true;   // FIX-02：從旅行紀錄、信箱補回少算的土產和明信片
    const last = LAST_T || now;
    if (now - last >= 3 * 36e5){
      let vt = last + (tvPacked() ? 20 + Math.random() * 70 : 120 + Math.random() * 180) * 60000;
      for (let i = 0; i < TV_CHAIN && vt < now - 5 * 60000; i++){
        // 沒行李一天只出門一次（跟 tvLive 一樣看 t.free），日期照這一趟出門的時間算。以前這裡沒看，很久沒開會連續幾趟都是公園
        const packed = tvPacked();
        if (!packed && t.free === tvDate(vt)) break;
        const o = tvPlan(vt); if (!o) break;
        if (!packed) t.free = tvDate(vt);
        changed = true;
        res = tvSettle(now); pcN += res.pc; back.push(...res.back);
        if (t.out.includes(o)) break;   // 這一趟還沒回來
        vt = o.t1 + (TV_REST_H * 60 + 30 + Math.random() * 150) * 60000;
      }
    }
  }
  if (!changed) return;
  save(); tvRefresh();
  if (!back.length && pcN) toast(pcN > 1 ? `信箱有 ${pcN} 張新的明信片` : '信箱有一張新的明信片');
  if (back.length) tvWelcome();
}
// 人在的時候：看要不要出門。why：open 剛打開、pack 剛放好行李、tick 開著的時候偶爾看一次
function tvLive(why){
  if (VISIT || document.hidden) return null;
  if (typeof skitOn !== 'undefined' && skitOn) return null;   // 正在演小劇場，等一下再說
  const t = tvData(), packed = tvPacked();
  let chance;
  if (packed) chance = why === 'open' ? .85 : why === 'pack' ? .6 : why === 'force' ? 1 : .35;
  else { if (t.free === todayStr() && why !== 'force') return null; chance = why === 'open' ? .3 : why === 'force' ? 1 : .08; }
  if (typeof fedAny === 'function' && fedAny(tvHomeDolls())) chance = Math.min(1, chance * 1.25);   // 有吃飽飽的在家：出門的機率稍微高一點（js/food.js）
  if (Math.random() >= chance) return null;
  const o = tvPlan(tvNow()); if (!o) return null;
  if (!packed) t.free = todayStr();
  save(); tvRefresh();
  if (!$('#sheet').hidden && $('#sheet .tv-bagbox')) tvBagOpen();
  toast(`${tvWho(o)}${tvAb(o.p) ? (o.fam ? '一起拿著機票出門了' : '拿著機票出門了') : o.fam ? '一起出門了' : packed ? '背著背包出門了' : '自己出門走走了'}，${TV_PLACES[o.p].dir}`);
  return o;
}

/* ---------- 兩台裝置的進度合在一起（js/account.js 的 mergeSave 會叫）----------
   m：合併後的那份（以雲端為底，房間擺設是雲端的）；g：這台的。兩邊都是純資料，這裡不碰畫面也不碰 S。
   取法：
   - 行李用品的數量取多的、道具兩邊有的都算；收到的明信片、土產、去過幾次、日記、回來的時間：兩邊合起來，數字取大的。
   - 在外面的旅程：兩邊的都拿來，同一趟（id 一樣）只留一份、寄到第幾張取多的；
     同一隻娃娃在兩台各出門一趟的（FIX-02 改，2026-11-29）：已經寄出明信片（玩家看過）的那一趟優先，一樣就留出門比較早的。
     另一趟沒寄過明信片，當作沒發生（行李不補）；也寄過了，放進補寄清單 t.late：時間到照樣寄完剩下的明信片、帶回土產，但不搬動娃娃。
     以前一律留比較早的那趟，被丟掉的那趟如果已經寄了第一張，第二、三張和土產就不見了。
   - 已經在另一台回過家的那一趟（回來的時間記過了）不再算在外面，不然會回家兩次、土產拿兩份。
   - 最後把房間對齊：留下來的旅程，娃娃不能還擺在房間裡；被拿掉的旅程，娃娃要回到原本的位置。 */
function tvMerge(m, g){
  const gt = g && g.album && g.album.tv; if (!gt || typeof gt !== 'object') return m;
  const ma = m.album = m.album || {}, had = ma.tv && typeof ma.tv === 'object';
  const t = ma.tv = had ? ma.tv : {};
  const obj = x => (x && typeof x === 'object' && !Array.isArray(x) ? x : {}), arr = x => (Array.isArray(x) ? x : []);
  const okTrip = o => o && typeof o.id === 'string' && Array.isArray(o.ds) && o.ds.length && Array.isArray(o.pcs) && typeof o.t0 === 'number' && typeof o.t1 === 'number';
  if (!had) t.bag = obj(gt.bag); else t.bag = obj(t.bag);
  t.inv = obj(t.inv); Object.entries(obj(gt.inv)).forEach(([k, n]) => { t.inv[k] = Math.max(t.inv[k] || 0, n | 0); });
  t.tool = Object.assign({}, obj(gt.tool), obj(t.tool));
  t.cards = obj(t.cards); Object.entries(obj(gt.cards)).forEach(([k, b]) => { t.cards[k] = (t.cards[k] || 0) | (b | 0); });
  // 每一隻的明信片：兩邊有一邊收過就算收過
  t.dc = obj(t.dc); Object.entries(obj(gt.dc)).forEach(([d, c]) => { const md = t.dc[d] = obj(t.dc[d]); Object.entries(obj(c)).forEach(([p, b]) => { md[p] = (md[p] | 0) | (b | 0); }); });
  // 每一張上面有誰（dw，2026-12-04）：兩邊的都收，同一組娃娃取比較新的
  if (typeof tvDwMerge === 'function'){ if (gt.dw && !t.dw) t.dw = {}; tvDwMerge(t, gt.dw); }
  t.sv = obj(t.sv); Object.entries(obj(gt.sv)).forEach(([k, n]) => { t.sv[k] = Math.max(t.sv[k] || 0, n | 0); });
  t.back = obj(t.back); Object.entries(obj(gt.back)).forEach(([d, x]) => { t.back[d] = Math.max(t.back[d] || 0, +x || 0); });
  t.cnt = obj(t.cnt); Object.entries(obj(gt.cnt)).forEach(([d, c]) => { const mc = t.cnt[d] = obj(t.cnt[d]); Object.entries(obj(c)).forEach(([p, n]) => { mc[p] = Math.max(mc[p] || 0, n | 0); }); });
  t.log = obj(t.log); Object.entries(obj(gt.log)).forEach(([d, l]) => { t.log[d] = [...new Set([...arr(t.log[d]), ...arr(l)])].sort(); });   // 全部都留（2026-11-27）
  const wk = w => JSON.stringify(w), seenW = new Set(arr(t.wel).map(wk));
  t.wel = [...arr(t.wel), ...arr(gt.wel).filter(w => !seenW.has(wk(w)))];   // 不設上限：看過就清空
  t.free = [t.free || '', gt.free || ''].sort().pop(); if (!t.free) delete t.free;
  // 想去的地方：取改得比較新的那一份，不合成 6 個（04b）
  if (Array.isArray(gt.want) && (!Array.isArray(t.want) || (+gt.wt || 0) > (+t.wt || 0))){ t.want = gt.want.slice(); if (gt.wt) t.wt = +gt.wt; }
  if (Array.isArray(t.want)) t.want = t.want.filter((x, i, a) => typeof x === 'string' && a.indexOf(x) === i).slice(0, TV_WANT_MAX);
  t.who = Object.assign({}, obj(gt.who), obj(t.who));
  // 護照的章：留比較早的那一天；更新信附的那張機票：有一邊收過就算收過（機票的張數在上面 inv 取多的）
  t.pp = obj(t.pp); Object.entries(obj(gt.pp)).forEach(([p, d]) => { if (typeof d === 'string' && (!t.pp[p] || d < t.pp[p])) t.pp[p] = d; });
  if (gt.tk) t.tk = 1;
  if (gt.bk) t.bk = 1;
  if (gt.pf) t.pf = 1;
  { const u = [...new Set([...arr(t.tm), ...arr(gt.tm)])].filter(x => typeof x === 'string'); if (u.length) t.tm = u; }   // 搬到雲端的舊紀錄、合照在哪幾個月份（js/keep.js）
  const pid = new Set(arr(t.pics).map(x => x && x.id));
  t.pics = [...arr(t.pics), ...arr(gt.pics).filter(x => x && !pid.has(x.id))].sort((a, b) => (a.t < b.t ? -1 : a.t > b.t ? 1 : 0));   // 全部都留，用 id 去重
  // 旅程
  const all = {};
  [...arr(t.out), ...arr(gt.out)].filter(okTrip).forEach(o => { const e = all[o.id]; if (!e) all[o.id] = JSON.parse(JSON.stringify(o)); else e.sent = Math.max(e.sent | 0, o.sent | 0); });
  const keep = [], drop = [], late = [], busy = new Set(), seen = o => ((o.sent | 0) > 0 ? 1 : 0);
  Object.values(all).sort((a, b) => seen(b) - seen(a) || a.t0 - b.t0).forEach(o => {
    const done = o.ds.every(d => (t.back[d] || 0) >= o.t1);
    if (done) drop.push(o);
    else if (o.ds.some(d => busy.has(d))) (seen(o) ? late : drop).push(o);
    else { keep.push(o); o.ds.forEach(d => busy.add(d)); }
  });
  t.out = keep;
  // 補寄清單：兩邊的合起來（同一趟寄到第幾張取多的）；已經在外面的、已經回過家的（每隻的旅行紀錄都有這一趟的 id）不留
  const kid = new Set(keep.map(o => o.id)), logged = o => o.ds.every(d => arr(t.log[d]).some(x => String(x).split('|')[7] === o.id));
  const lat = {};
  [...late, ...arr(t.late), ...arr(gt.late)].filter(okTrip).forEach(o => { const e = lat[o.id]; if (!e) lat[o.id] = JSON.parse(JSON.stringify(o)); else e.sent = Math.max(e.sent | 0, o.sent | 0); });
  const lateL = Object.values(lat).filter(o => !kid.has(o.id) && !logged(o)).sort((a, b) => a.t0 - b.t0);
  if (lateL.length) t.late = lateL; else delete t.late;
  // 房間對齊
  const H = Object.assign({}, m.home || {});
  if (m.yard && m.yard.rm && Array.isArray(m.yard.rm.items)) H.yard = m.yard.rm;   // 花園那一間的擺設存在 yard.rm（js/yard.js）
  const rooms = Object.keys(H).filter(r => H[r] && Array.isArray(H[r].items));
  const where = d => rooms.find(r => H[r].items.some(i => i && i.kind === 'doll' && i.id === d));
  keep.forEach(o => o.ds.forEach(d => { const r = where(d); if (!r) return; const it = H[r].items.find(i => i.kind === 'doll' && i.id === d); H[r].items.forEach(x => { if (x.sit === it.uid) x.sit = null; }); H[r].items.splice(H[r].items.indexOf(it), 1); }));
  let next = Math.max(m.uid || 0, g.uid || 0, ...rooms.map(r => Math.max(0, ...H[r].items.map(i => i.uid || 0)))) + 1;
  const out = obj(ma.out).d;   // 去朋友家過夜的那一隻不在房間裡是對的
  [...drop, ...lateL].forEach(o => o.ds.forEach(d => {   // 補寄的那一趟也一樣：不在別的旅程上的娃娃回到原本的位置
    if (busy.has(d) || d === out || where(d) || !(m.dollN && m.dollN[d])) return;
    const h = obj(o.hm)[d]; if (!h || !rooms.includes(h.r)) return;
    H[h.r].items.push({uid: next++, kind: 'doll', id: d, x: typeof h.x === 'number' ? h.x : 50, y: typeof h.y === 'number' ? h.y : 90, sit: null, seat: 0});
  }));
  m.uid = Math.max(m.uid || 0, next);
  tvRepair(t, m.mail && m.mail.l, m.furnOwn);
  return m;
}

/* 從可信的紀錄補回來（FIX-02，2026-11-29）：只補不減，補過再跑一次不會多給。回補了幾樣。
   - 土產個數：旅行紀錄 log 每一筆第 7 格是帶回來的土產、第 8 格是那一趟的 id（合併時整行去重，同一趟只算一次）。
     以前兩台合併取比較大的數字，兩台各帶回一片葉子會只剩一片；照紀錄數，比現在多才補。搬到雲端的舊紀錄不在這裡，所以只補不減。
   - 有土產卻沒有那件家具（own 是 furnOwn）的補上。
   - 明信片：信箱裡寄到過的（娃娃.pc.0#p=地方;c=第幾張，不含回家合照 g=），相簿的 cards 沒記到的補上。
   - 每一隻的明信片（dc，2026-12-03）：照下面的順序補，只加不減，跑幾次都一樣。
     1. 信箱裡的明信片：寄的那一隻；全家福（f=）是 f 裡的全部；兩隻一起（u= 照 TV_DUO、w= 同行的）兩隻都算。
     2. who 記的（每一張最後一次是誰寄的）。
     3. cards 有、但哪一隻都沒有的（信已經搬到雲端、who 被蓋掉）：給去過那裡最多次的兩隻（跟以前相簿貼上去的一樣）；
        沒有人去過的紀錄就給薯餅。這樣以前收到的每一張，相簿裡都還找得到。 */
function tvRepair(t, ml, own){
  if (!t || typeof t !== 'object') return 0;
  const obj = x => (x && typeof x === 'object' && !Array.isArray(x) ? x : null);
  if (!obj(t.sv)) t.sv = {}; if (!obj(t.cards)) t.cards = {}; if (!obj(t.dc)) t.dc = {};
  let n = 0;
  const cnt = {};
  Object.values(obj(t.log) || {}).forEach(l => (Array.isArray(l) ? l : []).forEach(x => { const k = String(x).split('|')[6]; if (k && TV_SOUV[k]) cnt[k] = (cnt[k] || 0) + 1; }));
  Object.entries(cnt).forEach(([k, c]) => { if ((t.sv[k] | 0) < c){ t.sv[k] = c; n++; } });
  if (obj(own)) Object.keys(t.sv).forEach(k => { if (!TV_SOUV[k] || !(t.sv[k] > 0)) return; const fid = tvSouvId(k); if (FURN[fid] && !own[fid]){ own[fid] = 1; n++; } });
  (Array.isArray(ml) ? ml : []).forEach(o => {
    const m = o && typeof o.k === 'string' && /^([a-z0-9_]+)\.pc\.0#(.*)$/i.exec(o.k.split('@')[0]); if (!m) return;
    const a = {}; m[2].split(';').forEach(kv => { const i = kv.indexOf('='); if (i > 0) a[kv.slice(0, i)] = kv.slice(i + 1); });
    const c = +a.c; if ('g' in a || !TV_PLACES[a.p] || !(TV_CARDS[a.p] && TV_CARDS[a.p][c])) return;
    if (!((t.cards[a.p] | 0) & (1 << c))){ t.cards[a.p] = (t.cards[a.p] | 0) | (1 << c); n++; }
    const duo = a.u !== undefined && TV_DUO[a.p] ? TV_DUO[a.p][+a.u] : null;
    const ds = a.f ? String(a.f).split('-') : duo ? [duo[0], duo[1]] : [m[1], a.w].filter(Boolean);
    n += tvDcAdd(t, ds, a.p, c);
    // 這一張上面有誰、姿勢、穿什麼（dw，2026-12-04）：照信上寫的，時間用信的收到時間（FIX-03 的 z=）
    if (typeof tvDwAdd === 'function') n += tvDwAdd(t, ds, a.p, c, parseInt(a.pz, 10) || 0, typeof whenK === 'function' ? whenK(o.k).r : 0, a.o || '');
  });
  Object.entries(obj(t.who) || {}).forEach(([k, w]) => {
    const [p, c] = k.split(':'); if (!TV_PLACES[p] || !(TV_CARDS[p] && TV_CARDS[p][+c])) return;
    n += tvDcAdd(t, String(w).split('+'), p, +c);
    // who：那一張最後一次是誰寄的。信已經不在信箱的，至少知道那一組娃娃（沒有姿勢、時間，比信上的舊）
    if (typeof tvDwAdd === 'function') n += tvDwAdd(t, String(w).split('+'), p, +c, 0, 0, '');
  });
  Object.entries(t.cards).forEach(([p, b]) => {
    if (!TV_PLACES[p]) return;
    [0, 1, 2].forEach(c => {
      if (!((b | 0) & (1 << c)) || !TV_CARDS[p][c] || DOLLS.some(d => tvDcGot(t, d, p) & (1 << c))) return;
      const cnt = obj(t.cnt) || {}, been = DOLLS.filter(d => obj(cnt[d]) && cnt[d][p] > 0).sort((x, y) => cnt[y][p] - cnt[x][p]).slice(0, 2);
      n += tvDcAdd(t, been.length ? been : ['sloth'], p, c);
    });
  });
  // 還沒記是誰的那幾張：旅行紀錄看得出每一趟都是同一組娃娃的，補上那一組娃娃（js/tvlook.js）
  if (typeof tvDwFromLog === 'function') n += tvDwFromLog(t);
  return n;
}

/* ---------- 明信片的樣子 ---------- */
/* 明信片上娃娃站的位置：left、top 是腳底中間（佔卡片的 %），width 是娃娃的寬（%）。畫面（tvCardHTML）和存成照片（tvCardShot）都用這一份，兩邊才會一樣 */
function tvCardLayout(p, c, ds, big){
  const card = (TV_CARDS[p] || [])[c]; if (!card) return [];
  const [x, y, w] = card.at, list = (ds || []).filter(d => SPR[d]).slice(0, 8), n = list.length;
  const one = (d, left, top, width) => ({d, left, top, width});
  const row = (l, top, width, step) => l.map((d, i) => one(d, 50 + (i - (l.length - 1) / 2) * step, top, width));
  if (big){
    if (n <= 4){ const wd = [0, 38, 33, 28, 24][n] || 24; return row(list, 98, wd, wd * .86); }
    const back = list.slice(0, Math.floor(n / 2)), front = list.slice(back.length);
    return [...row(back, 80, 21, 21), ...row(front, 99, 23, 22)];
  }
  if (n <= 2){
    const wd = Math.min(36, w * (n > 1 ? 1.15 : 1.32)), cx = Math.max(wd * .9, Math.min(100 - wd * .9, x));
    return list.map((d, i) => one(d, cx + (n > 1 ? (i ? wd * .46 : -wd * .46) : 0), y - (n > 1 && i ? 1.5 : 0), wd));
  }
  const back = n > 4 ? list.slice(0, Math.floor(n / 2)) : [], front = list.slice(back.length);
  return [...row(back, y - 17, 17.500, Math.min(21, 80 / Math.max(1, back.length))), ...row(front, y, n > 4 ? 20 : 23, Math.min(22, 80 / front.length))];
}
// ds：貼在上面的娃娃（空的 = 只有風景，相簿的小圖用）
// z：姿勢的號碼（FIX-09，js/tvpose.js）。沒有就跟以前一樣全部正面站好
// lk：那一趟每一隻穿什麼（2026-12-04，js/tvlook.js）。沒有（以前的）就不穿
function tvCardHTML(p, c, ds, big, z, lk){
  const card = (TV_CARDS[p] || [])[c]; if (!card) return '';
  const L = tvCardLayout(p, c, ds, big), LK = typeof tvLkDec === 'function' ? tvLkDec(lk) : {};
  const P = (typeof tvPoses === 'function' ? tvPoses(p, c, L, big, z) : L.map(() => null)).map((ps, i) => (typeof tvzDress === 'function' ? tvzDress(ps, LK[L[i].d]) : ps));
  const dolls = L.map((o, i) => `<span class="tvpc-d${typeof tvzCls === 'function' ? tvzCls(P[i]) : ''}" style="left:${o.left}%;top:${o.top}%;width:${o.width}%">${typeof tvzImg === 'function' ? tvzImg(o.d, P[i], LK[o.d]) : `<img src="${SPR[o.d]}" alt="${DOLL_NAME[o.d]}">`}</span>`).join('');
  return `<div class="tvpc ${big ? 'big' : ''}"><svg viewBox="0 0 300 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${card.svg()}</svg>${dolls}</div>`;
}
/* ---------- 明信片單獨存成一張照片（2026-11-28 使用者：「明信片幫我做一個可以單獨存照片」）----------
   信箱打開的明信片、旅行相簿的大圖，右邊一顆「存成照片」。畫成一張 960 寬的圖：米色底，上面是明信片正面（風景、娃娃，跟畫面上同一份位置），
   下面一行小字；從信箱存的再加背面寫的話、署名和日期。右下角小小的「薯餅的小窩」。新風格、舊外觀存出來一樣。
   畫布的保護照拍照那套（js/photo.js）：每一樣圖先試畫，讀不回來就跳過、記在 skipped。字用 js/cvfont.js：背面的話用粉圓，其他用源泉 */
const tvSaveBtn = o => `<button class="btn sm tv-save" data-tvsave="${encodeURIComponent(JSON.stringify(o))}">存成照片</button>`;
// 寄一份給朋友（2026-11-28 第二批 04a）：放在「存成照片」右邊。只寄地方、第幾張、誰、是不是合照，朋友那邊自己畫；選朋友、寫字走 js/card.js 的 cardCompose
// FIX-04：副本帶著原本那張的姿勢（z → pz）、故事（q）、時間（at），朋友那邊畫出來跟你這張一樣
const tvSendBtn = o => (o && TV_CARDS[o.p] && TV_CARDS[o.p][o.c] && (o.ds || []).length ? `<button class="btn sm tv-send" data-tvsend="${encodeURIComponent(JSON.stringify(Object.assign({p: o.p, c: o.c, ds: o.ds.join('+'), k: o.big ? 'pic' : 'pc'}, o.z > 0 ? {pz: o.z | 0} : {}, o.q ? {q: o.q} : {}, o.at > 0 ? {at: Math.round(o.at)} : {})))}">寄一份給朋友</button>` : '');
function tvSendClick(b){
  if (typeof cardCompose !== 'function') return;
  let t; try { t = JSON.parse(decodeURIComponent(b.dataset.tvsend)); } catch (e) { return; }
  if (!t || !TV_CARDS[t.p] || !TV_CARDS[t.p][t.c]) return;
  cardCompose(null, Object.assign({p: t.p, c: +t.c, ds: String(t.ds).slice(0, 120), k: t.k === 'pic' ? 'pic' : 'pc'}, typeof cardTvOf === 'function' ? cardTvOf({...t, c: +t.c}) : {}));
}
const tvPlain = s => String(s || '').replace(/<[^>]*>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
// 一行太長就照畫布量出來的寬度斷開；句號、逗號這類不放在下一行開頭，留在上一行尾巴（右邊有留空，凸出一點點沒關係）
function tvWrap(ctx, t, w){
  const out = []; let cur = '';
  for (const ch of [...t]){ if (cur && !/[，。、！？；：」』）…～]/.test(ch) && ctx.measureText(cur + ch).width > w){ out.push(cur); cur = ch; } else cur += ch; }
  out.push(cur);
  return out;
}
async function tvCardShot(o){
  const card = (TV_CARDS[o.p] || [])[o.c]; if (!card) return null;
  const W = 960, pad = 30, cw = 900, ch = 600, bd = 14, rad = 16, iw = cw - bd * 2, ih = ch - bd * 2;
  let drew = 0;
  const skipped = [], cap = tvPlain(o.cap), from = tvPlain(o.from), date = o.date || '', mark = '薯餅的小窩';
  const body = o.body == null ? null : tvPlain(o.body).split('\n').filter(l => l.trim());
  const sig = [from, date].filter(Boolean).join('　');
  // 字先載好（最多等 3 秒），量字、斷行都要用載好的字
  await Promise.all([cvFonts([cap, sig, mark].filter(Boolean), 'head'), body ? cvFonts(body, 'body') : null]);
  const ink = '#23264a', soft = '#5a5c78', fh = (z, t) => `800 ${z}px ${cvFam(t, 'head')}`, fb = (z, t) => `400 ${z}px ${cvFam(t, 'body')}`;
  const BZ = 34, BL = 56, tw = cw - 40;
  const m = document.createElement('canvas').getContext('2d');
  const lines = [];
  if (body) body.forEach(l => { m.font = fb(BZ, l); tvWrap(m, l, tw).forEach(x => lines.push([x, l])); });
  // 高度照內容：正面 → 小字 → （背面） → 薯餅的小窩
  const capY = pad + ch + 52, backY = capY + 40, sigY = backY + 48 + lines.length * BL + 28;
  const H = (body ? sigY + 62 : capY + 56) + 10;
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const ctx = cv.getContext('2d');
  ctx.fillStyle = '#fbf6ea'; ctx.fillRect(0, 0, W, H);
  const rr = (x, y, w, h, r) => { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); };
  // 白邊和影子（跟 .tvpc 的 box-shadow 一樣兩層，放大到這張的比例）
  ctx.save(); ctx.fillStyle = '#fff';
  ctx.shadowColor = 'rgba(35,38,74,.16)'; ctx.shadowBlur = 36; ctx.shadowOffsetY = 20; rr(pad, pad, cw, ch, rad); ctx.fill();
  ctx.shadowColor = 'rgba(35,38,74,.2)'; ctx.shadowBlur = 0; ctx.shadowOffsetY = 8; rr(pad, pad, cw, ch, rad); ctx.fill();
  ctx.restore();
  const ix = pad + bd, iy = pad + bd;
  ctx.save(); rr(ix, iy, iw, ih, rad - bd / 2); ctx.clip();
  ctx.fillStyle = '#dfe3f0'; ctx.fillRect(ix, iy, iw, ih);
  // 風景：card.svg() 包成一張 SVG 圖。讀不回來就換成拿掉可疑東西的版本，還是不行就只留底色
  const svgOf = strip => {
    let inner = card.svg();
    if (strip) inner = inner.replace(/<(foreignObject|image|feImage|script|style)\b[\s\S]*?(<\/\1>|\/>)/gi, '').replace(/\s(filter|mask|clip-path)="[^"]*"/g, '');
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 200" width="${iw}" height="${ih}" preserveAspectRatio="xMidYMid slice">${inner}</svg>`;
  };
  let sc = await loadImg(svgUrl(svgOf(false)));
  if (!photoImgOk(sc)) sc = await loadImg(svgUrl(svgOf(true)));
  if (photoImgOk(sc)){ ctx.drawImage(sc, ix, iy, iw, ih); if (photoClean(cv)) drew++; else { skipped.push('風景'); ctx.fillStyle = '#dfe3f0'; ctx.fillRect(ix, iy, iw, ih); } }
  else skipped.push('風景');
  // 娃娃：位置、大小跟畫面上一樣（腳底中間在 left、top），腳下一圈影子（.tvpc-d::before）
  // 姿勢（FIX-09）：跟畫面同一份（tvPoses），側身、背對要先載好旋轉圖
  const L = tvCardLayout(o.p, o.c, o.ds, o.big), LK = typeof tvLkDec === 'function' ? tvLkDec(o.lk) : {};
  const P = (typeof tvPoses === 'function' ? tvPoses(o.p, o.c, L, o.big, +o.z || 0) : L.map(() => null)).map((ps, i) => (typeof tvzDress === 'function' ? tvzDress(ps, LK[L[i].d]) : ps));
  if (P.some(x => x && x.fr !== null) && typeof phSpinReady === 'function') await phSpinReady();
  for (let i = 0; i < L.length; i++){
    const d = L[i], ps = P[i], im = await loadImg(SPR[d.d]);
    if (!photoImgOk(im)){ skipped.push(DOLL_NAME[d.d] || d.d); continue; }
    const w = iw * d.width / 100, h = w * im.naturalHeight / im.naturalWidth, x = ix + iw * d.left / 100 - w / 2, y = iy + ih * d.top / 100 - h;
    // 腳下的影子：跳起來的小一點、淡一點，躺著的長一點（跟 css 的 .pz-up、.pz-lie 一樣）
    const sw = ps && ps.jump ? .28 : ps && ps.lie ? .46 : .4;
    ctx.fillStyle = ps && ps.jump ? 'rgba(27,33,64,.18)' : 'rgba(27,33,64,.3)';
    ctx.beginPath(); ctx.ellipse(x + w / 2, y + h * 1.01 - h * .07, w * sw, h * .07, 0, 0, Math.PI * 2); ctx.fill();
    // 帽子、衣服（2026-12-04）：每一層先載好，讀不回來的那一層跳過
    const lay = typeof tvLkLayers === 'function' ? tvLkLayers(d.d, LK[d.d]) : [];
    for (const l of lay){ const li = await loadImg(l.src); if (photoImgOk(li)) l.im = li; else skipped.push((DOLL_NAME[d.d] || d.d) + '的衣服'); }
    if (typeof tvzDraw === 'function') tvzDraw(ctx, d.d, ps, im, x, y, w, h, lay); else ctx.drawImage(im, x, y, w, h);
    drew++;
  }
  ctx.restore();
  ctx.textBaseline = 'alphabetic';
  if (cap){ ctx.textAlign = 'right'; ctx.fillStyle = soft; ctx.font = fh(28, cap); ctx.fillText(cap, pad + cw - 6, capY, cw - 12); }
  if (body){
    // 背面：一條細線，下面是寫的話（換行照原本的），最後署名和日期靠右
    ctx.strokeStyle = 'rgba(35,38,74,.14)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(pad + 20, backY); ctx.lineTo(pad + cw - 20, backY); ctx.stroke();
    ctx.textAlign = 'left'; ctx.fillStyle = ink;
    lines.forEach(([t, l], i) => { ctx.font = fb(BZ, l); ctx.fillText(t, pad + 20, backY + 48 + i * BL + 12); });
    if (sig){ ctx.textAlign = 'right'; ctx.fillStyle = soft; ctx.font = fh(28, sig); ctx.fillText(sig, pad + cw - 20, sigY, cw - 40); }
  }
  ctx.textAlign = 'right'; ctx.fillStyle = 'rgba(90,92,120,.7)'; ctx.font = fh(22, mark); ctx.fillText(mark, W - pad, H - 22);
  if (!photoClean(cv)){ console.info('[tvshot] 畫布讀不回來', skipped); return null; }
  return {canvas: cv, dolls: [], guests: [], skipped, drew, name: `${o.big ? '合照' : '明信片'}-${(TV_PLACES[o.p] || {}).name || ''}`};
}
async function tvSaveClick(b){
  if (b.disabled) return;
  let o = null; try { o = JSON.parse(decodeURIComponent(b.dataset.tvsave)); } catch (e) {}
  if (!o) return;
  b.disabled = true; b.textContent = '做照片中…';
  let shot = null;
  try { shot = await tvCardShot(o); } catch (e) { console.info('[tvshot] 沒存成', e); }
  if (b.isConnected){ b.disabled = false; b.textContent = '存成照片'; }
  if (!shot || !shot.drew){ toast('沒存成，再試一次'); if (shot) console.info('[tvshot] 什麼都沒畫到', shot.skipped); return; }
  photoPreview(shot);
}
// 信箱（js/mail.js 的 mailText）用：標題、背面的話、寄的人、圖
function tvMailText(d, q){
  const P = TV_PLACES[q.p], c = +q.c || 0, card = P && TV_CARDS[q.p][c], z = parseInt(q.pz, 10) > 0 ? parseInt(q.pz, 10) : 0;   // z：姿勢（FIX-09）
  if (!P || !card) return {title: '明信片', body: '', from: DOLL_NAME[d] || '', pic: ''};
  // FIX-04：寄副本時帶過去的「原本的故事」：信的代號裡跟故事有關的那幾格（l 第幾句、w 跟誰、u 兩隻那句、f 全家、g 紀念合照）
  // o 穿什麼（2026-12-04）也帶過去，朋友那邊畫得出衣服
  const sq = ['l', 'w', 'u', 'f', 'g', 'o'].filter(k => q[k] !== undefined && /^[a-z0-9.-]{1,80}$/.test(String(q[k]))).map(k => `${k}=${q[k]}`);
  let story = DOLLS.includes(d) ? [`d=${d}`, ...sq].join(';') : '';
  if (story.length > 120) story = [`d=${d}`, ...sq.filter(x => x[0] !== 'o')].join(';');   // 副本的故事最多 120 字（規則的 okTvSnap）：放不下就不帶衣服，台詞照帶
  const lk = typeof tvLkOk === 'function' ? tvLkOk(q.o) : '';
  if (q.g){
    // 回家時的紀念合照
    const gd = String(q.g).split('-').filter(x => DOLLS.includes(x));
    return {title: `${P.name}的${gd.length > 1 ? '紀念合照' : '紀念照'}`, body: gd.length > 1 ? `回家前拍的。${gd.length > 2 ? '大家' : '兩個'}都有看鏡頭。` : '回家前拍的，有好好看鏡頭。', from: gd.length > 2 ? '大家' : tvNames(gd), pic: tvCardHTML(q.p, c, gd, true, z, lk) + `<p class="tvpc-cap">${P.name}・${gd.length > 1 ? '合照' : '紀念照'}</p>`, sv: {p: q.p, c, ds: gd, big: true, z, lk, q: story, cap: `${P.name}・${gd.length > 1 ? '合照' : '紀念照'}`}};
  }
  if (q.f){
    // 全家福：背面每隻各一句
    const fd = String(q.f).split('-').filter(x => DOLLS.includes(x)), ls = String(q.l || '').split('-');
    return {title: `${P.name}的全家福`, body: fd.map((x, i) => `${DOLL_NAME[x]}：${tvLinesOf(q.p, x)[+ls[i] || 0] || ''}`).join('\n'), from: '全家', pic: tvCardHTML(q.p, c, fd, false, z, lk) + `<p class="tvpc-cap">${P.name}・${card.name}（全家一起）</p>`, sv: {p: q.p, c, ds: fd, z, lk, q: story, cap: `${P.name}・${card.name}（全家一起）`}};
  }
  const duo = q.u !== undefined ? TV_DUO[q.p][+q.u] : null;
  const ds = duo ? [duo[0], duo[1]] : (DOLLS.includes(q.w) ? [d, q.w] : [d]);
  const body = duo ? `${DOLL_NAME[duo[0]]}：${duo[2]}\n${DOLL_NAME[duo[1]]}：${duo[3]}` : tvLinesOf(q.p, d)[+q.l || 0] || '';
  return {title: `${P.name}的明信片`, body, from: duo ? tvNames(ds) : DOLL_NAME[d], pic: tvCardHTML(q.p, c, ds, false, z, lk) + `<p class="tvpc-cap">${P.name}・${card.name}${ds.length > 1 && !duo ? `（和${DOLL_NAME[q.w]}一起）` : ''}</p>`, sv: {p: q.p, c, ds, z, lk, q: story, cap: `${P.name}・${card.name}${ds.length > 1 && !duo ? `（和${DOLL_NAME[q.w]}一起）` : ''}`}};
}

/* ---------- 背包（掛在客廳門左邊牆上的掛勾，固定在那裡）和原本位置的紙條 ---------- */
function tvBagSVG(){
  const pk = tvPacked(), pal = window.PAPER ? window.PAPER.tone() : null;
  const c = pal ? {a: pal.a2, b: pal.a2d || pal.a2, s: pal.sun, w: pal.wood, p: pal.paper, k: pal.ink} : {a: '#7fc4d8', b: '#4a9fd0', s: '#ffd75e', w: '#a8714f', p: '#fff', k: '#6b2d4a'};
  const ol = pal ? '' : ` stroke="${c.b}" stroke-width="2" stroke-linejoin="round"`;
  // 門邊的掛勾（2026-11-27）：牆上一小片底座，伸出一根往上彎的勾子，提帶掛在勾子上
  return `<svg viewBox="0 -18 60 84"><rect x="25" y="-17" width="10" height="9" rx="2.500" fill="${c.w}"/>
    <circle cx="30" cy="-14.500" r="1.100" fill="${c.k}" opacity=".35"/>
    <path d="M18 17L30-4l12 21" fill="none" stroke="${c.w}" stroke-width="3.400" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M30-10v5c0 3.500 5 3.500 5 0v-2" fill="none" stroke="${c.k}" stroke-opacity=".55" stroke-width="2.400" stroke-linecap="round"/>
    ${pk ? `<circle cx="22" cy="14" r="7" fill="${c.p}"/><rect x="18" y="14" width="8" height="6" fill="${c.k}"/><circle cx="38" cy="13" r="6" fill="${c.s}"/>` : ''}
    <path d="M10 ${pk ? 20 : 24}c0-5 4-8 9-8h22c5 0 9 3 9 8v32c0 5-4 8-9 8H19c-5 0-9-3-9-8z" fill="${c.a}"${ol}/>
    <path d="M10 ${pk ? 24 : 28}h40v10c0 3-2 5-5 5H15c-3 0-5-2-5-5z" fill="${c.b}"/>
    <rect x="18" y="44" width="24" height="13" rx="4" fill="${c.p}" opacity=".9"/><rect x="26" y="33" width="8" height="9" rx="2.500" fill="${c.s}"/>
    <path d="M6 30c-3 2-4 18 0 24" fill="none" stroke="${c.w}" stroke-width="3" stroke-linecap="round"/><path d="M54 30c3 2 4 18 0 24" fill="none" stroke="${c.w}" stroke-width="3" stroke-linecap="round"/></svg>`;
}
function tvRoomPaint(){
  room.querySelectorAll('.tvx').forEach(e => e.remove());
  if (VISIT) return;
  if (roomId === 'living'){
    const b = document.createElement('button');
    b.className = 'fx fx-bag tvx' + (tvPacked() ? ' on' : ''); b.setAttribute('aria-label', tvPacked() ? '行李（準備好了）' : '行李');
    // 門（js/rooms.js 的 fx-door）在 left 79%、寬 15%，左緣 71.5%；背包掛在門左邊的牆上，中心 64%、寬 11%，右緣 69.5% 不碰門框。
    // 門圖 60×100，高 = 寬的 25%；背包圖 60×84，高 = 寬的 15.4%。底部對齊門的一半高度（往上 12.5%寬）＝自己高度的 81%。圖層見 css 的 .fx-bag
    b.setAttribute('style', 'left:64%;width:11%;bottom:calc(100% - var(--wh,52%));transform:translate(-50%,-81%)');
    b.innerHTML = tvBagSVG();
    b.onclick = () => tvBagOpen();
    room.appendChild(b);
  }
  nsPaint();
}
/* 出門的紙條（2026-11-27 改善計畫 07）：旅行、全家出門、去朋友家過夜的紙條，不再貼在牠原本站的地方，每一間都收到右下角疊成一小疊。
   最多露出 3 張（每張歪一點、往上錯開一點），超過的寫「還有 N 張」；全家出門那張放最上面。
   點那一疊打開清單卡，一行一隻，點一行打開原本那張（tvNoteTap／stay.js 的 stayTap）；只有一張就直接打開。
   o.hm 照舊記著原位，回家還是回原位。拍照（js/photo.js）只拍 .it、.gst.st-guest 那些，這一疊不會入鏡。
   stay.js 的 stayPaint 也會叫 nsPaint（過夜出門、回來時房間不一定重畫）。 */
function nsList(){
  if (VISIT) return [];
  const fam = [], l = [];
  tvData().out.forEach(o => {
    if (o.fam){ if (roomId === 'living') fam.push({t: `全家出門了<br>去${tvDest(o.p)}`, line: tvOutLine(o), go: () => tvNoteTap(o.ds[0])}); return; }
    o.ds.forEach(d => {
      const h = o.hm[d]; if (!h || h.r !== roomId) return;
      l.push({t: `${DOLL_NAME[d]}<br>去${tvDest(o.p)}了`, line: `${DOLL_NAME[d]}去${tvWhere(o.p)}了，大概${tvWhen(o.t1)}回來`, go: () => tvNoteTap(d), o, d});
    });
  });
  const so = typeof stayOut === 'function' ? stayOut() : null;
  if (so && so.from === roomId) l.push({t: `${DOLL_NAME[so.d]}<br>去${txSlot(so.w)}家<br>過夜了`, line: `${DOLL_NAME[so.d]}去${txSlot(so.w)}家過夜了`, a: `${DOLL_NAME[so.d]}去過夜了`, go: () => stayTap()});
  return fam.concat(l);
}
function nsPaint(){
  room.querySelectorAll('.ns-stk').forEach(e => e.remove());
  const l = nsList(); if (!l.length) return;
  const b = document.createElement('button');
  b.className = 'tvx ns-stk';
  b.setAttribute('aria-label', l.length > 1 ? `出門的紙條 ${l.length} 張` : (l[0].a || l[0].line));   // 過夜那張的朋友名字是 txSlot 的標記，念的時候用 a
  // 最上面那張（l[0]，有字）微微歪；後面兩張各歪一邊、往上錯開一點，看得出是一疊
  const k = Math.min(3, l.length), pos = ['0,0) rotate(-3deg', '5px,-7px) rotate(8deg', '-5px,-12px) rotate(-11deg'];
  // 最下面那張先畫、最上面那張最後畫
  b.innerHTML = Array.from({length: k}, (_, i) => { const j = k - 1 - i;
    return `<span class="st-note ns-p${j ? ' ns-b' : ''}" style="transform:translate(${pos[j]})">${j ? '' : `<span>${l[0].t}</span>`}</span>`; }).join('')
    + (l.length > 3 ? `<small class="ns-more">還有 ${l.length - 3} 張</small>` : '');
  b.onclick = () => nsOpen();
  room.appendChild(b);
}
function nsOpen(){
  // 清單卡上，同一趟（同一個 o）在這一間的幾隻合成一行：「蛋黃哥和史努比去法國…」，跟歡迎回家的合卡一樣；紙條疊照舊一隻一張
  const l = [];
  nsList().forEach(x => {
    const y = x.o && l.find(z => z.o === x.o);
    if (!y){ l.push(x.o ? Object.assign({}, x, {ds: [x.d]}) : x); return; }
    y.ds.push(x.d);
    y.line = `${tvNames(y.ds)}去${tvWhere(x.o.p)}了，大概${tvWhen(x.o.t1)}回來`;
  });
  if (!l.length) return;
  if (l.length === 1){ l[0].go(); return; }
  openSheet(`<div class="hd">${TV_BAG_ICON}<span>出門的</span></div>
    <ul class="ns-ln">${l.map((x, i) => `<li><button type="button" data-ns="${i}">${x.line}</button></li>`).join('')}</ul>`);
  $('#sheet').querySelectorAll('[data-ns]').forEach(e => { e.onclick = () => { const x = l[+e.dataset.ns]; if (x) x.go(); }; });
  evOpen = false; alOpen = false;
}
// 房間每次重畫完補回去（接在 away.js、stay.js 的 afterRoomRender 後面）；固定的構造重畫時也補
{
  const prev = typeof afterRoomRender === 'function' ? afterRoomRender : null;
  afterRoomRender = function(){ if (prev) prev(); tvRoomPaint(); };
  if (typeof fixPaint === 'function'){ const fp = fixPaint; fixPaint = function(){ fp.apply(this, arguments); tvRoomPaint(); }; }
}
const tvWhere = p => (tvAb(p) ? `${TV_PLACES[p].country}看${TV_PLACES[p].name}` : tvEgg(p) ? `${TV_PLACES[p].country}的${TV_PLACES[p].name}` : TV_PLACES[p].name);
const tvOutLine = o => `${tvWho(o)}去${tvWhere(o.p)}了，大概${tvWhen(o.t1)}回來`;
// 相簿「出門的」那一行多一行出發時間（FIX-03）；出門的紙條還是用上面那一行
const tvOutLi = o => `<li>${tvOutLine(o)}<small class="tv-when">出發 ${whenText(o.t0)}</small></li>`;
function tvNoteTap(d){
  const o = tvTrip(d); if (!o) return;
  const P = TV_PLACES[o.p];
  openSheet(`<div class="hd">${TV_BAG_ICON}<span>${tvWho(o)}去旅行了</span></div>
    <div class="st-box"><p class="st-hi">${P.abroad ? `${P.dir}了，要去看${P.name}。大概${tvWhen(o.t1)}回來。` : P.egg ? `${P.dir}了，要去${P.name}。大概${tvWhen(o.t1)}回來。` : `${P.dir}走了，大概${tvWhen(o.t1)}回來。`}</p>
      <p class="bk-note">路上會寄明信片到信箱${o.sent ? `，已經寄了 ${o.sent} 張` : ''}。不用等牠，時間到了牠自己會回家。</p></div>
    <div class="ml-ft"><button class="btn" data-tv="bag">看行李</button><button class="btn" data-tv="album">旅行相簿</button></div>`);
  evOpen = false; alOpen = false;
}

/* ---------- 行李 ---------- */
function tvBagOpen(){
  if (VISIT) return;
  const t = tvData(), bag = t.bag;
  const slot = ([k, name, tip]) => {
    const ids = Object.keys(TV_GOODS).filter(id => TV_GOODS[id].slot === k);
    const inBag = id => (k === 'tool' ? tvToolList(bag.tool).includes(id) : bag[k] === id);
    const have = ids.filter(id => (k === 'tool' && !tvOnce(id) ? t.tool[id] : (t.inv[id] || 0) > 0 || inBag(id)));
    const chips = have.map(id => {
      const g = TV_GOODS[id], on = k === 'tool' ? tvToolList(bag.tool).includes(id) : bag[k] === id, away = k === 'tool' && !tvToolFree(id);
      return `<button class="ng-chip tv-chip ${on ? 'on' : ''}" data-tvp="${id}" ${away ? 'disabled' : ''} aria-pressed="${on}" aria-label="${g.name}${on ? '，已經放進背包' : ''}">${g.ic}<span>${g.name}${k === 'tool' && !tvOnce(id) ? (away ? '（帶出門了）' : '') : ` ×${(t.inv[id] || 0) + (on ? 1 : 0)}`}</span></button>`;
    }).join('');
    const picked = k === 'tool' ? tvToolList(bag.tool) : (TV_GOODS[bag[k]] ? [bag[k]] : []);
    const now = picked.length ? `<small class="tv-tip">${picked.map(id => TV_GOODS[id].tip).join('、')}</small>` : '';
    const rf = k === 'food' ? '<small class="tv-tip">點心用完，會從庫存再放一個同樣的。</small>' : '';
    return `<div class="tv-slot"><div class="al-sec">${name}<small>${tip}</small></div>${have.length ? `<div class="ng-chips">${chips}</div>${now}${rf}` : '<p class="bk-note">還沒有。火腿的小店有賣。</p>'}</div>`;
  };
  const want = tvWant();
  const wantBox = `<div class="tv-slot"><div class="al-sec">想去的地方<small>選三個，娃娃會比較常去</small></div><div class="ng-chips">${tvWantList().map(x => tvWantChip(x, want.includes(x))).join('')}</div></div>`;
  const out = t.out.length ? `<div class="al-sec">出門的</div><ul class="al-ln al-st">${t.out.map(tvOutLi).join('')}</ul>` : '';
  openSheet(`<div class="hd">${TV_BAG_ICON}<span>行李</span></div>
    <div class="tv-box tv-bagbox"><p class="st-hi">${tvToolList(bag.tool).includes('boat') ? (tvToolList(bag.tool).includes('basket') ? (t.out.length ? '船票和野餐籃都放好了。等出門的回來，下一趟全家一起坐船去蛋蛋島。' : '船票和野餐籃都放好了。下一趟全家一起坐船去蛋蛋島。') : '船票放好了。下一個出門的會坐船去蛋蛋島，一兩天才回來。') : tvToolList(bag.tool).includes('ticket') ? (tvToolList(bag.tool).includes('basket') ? (t.out.length ? '機票和野餐籃都放好了。等出門的回來，下一趟全家一起出國。' : '機票和野餐籃都放好了。下一趟全家一起出國。') : '機票放好了。下一個出門的會搭飛機出國，兩三天才回來。') : tvToolList(bag.tool).includes('basket') ? (t.out.length ? '野餐籃放好了。等出門的回來，下一趟全家一起去。' : '野餐籃放好了。下一趟全家一起去。') : tvPacked() ? '放好了。誰想出門，會自己背走。' : '想放什麼就放，放好就不用管了。誰去、去哪裡，牠們自己決定。'}</p>
      ${TV_SLOTS.map(slot).join('')}${wantBox}${out}
      <p class="bk-note">沒放東西牠們也會出門，只是走不遠。點一下放進去，再點一下拿出來。</p></div>
    <div class="ml-ft"><button class="btn" data-tv="shop">去小店</button><button class="btn" data-tv="album">旅行相簿</button></div>`);
  evOpen = false; alOpen = false;
}
let tvPackT = 0;
function tvPack(id){
  const g = TV_GOODS[id]; if (!g) return;
  const t = tvData(), bag = t.bag, k = g.slot;
  if (k === 'tool'){
    if (!tvToolFree(id)) return;
    const l = tvToolList(bag.tool), on = l.includes(id);
    if (tvOnce(id)){ if (on) t.inv[id] = (t.inv[id] || 0) + 1; else { if (!(t.inv[id] > 0)) return; t.inv[id]--; } }
    // 一趟只用一張票：放船票就把機票拿回來，放機票就把船票拿回來
    const other = !on && ({boat: 'ticket', ticket: 'boat'})[id], ol = other && l.includes(other) ? l.filter(x => x !== other) : l;
    if (ol !== l){ t.inv[other] = (t.inv[other] || 0) + 1; toast(`一趟只用一張票，${TV_GOODS[other].name}先拿出來了`); }
    bag[k] = (on ? ol.filter(x => x !== id) : [...ol, id]).join(',');
  } else if (bag[k] === id){ t.inv[id] = (t.inv[id] || 0) + 1; bag[k] = ''; }
  else {
    if (!(t.inv[id] > 0)) return;
    if (bag[k] && TV_GOODS[bag[k]]) t.inv[bag[k]] = (t.inv[bag[k]] || 0) + 1;   // 原本放的那個拿回來
    t.inv[id]--; bag[k] = id;
  }
  if (!bag[k]) delete bag[k];
  save(); tvRoomPaint(); tvBagOpen();
  // 放好之後過一下，看有沒有誰想出門
  clearTimeout(tvPackT);
  if (tvPacked()) tvPackT = setTimeout(() => tvLive('pack'), 20000);
}

/* ---------- 小店多一櫃 ---------- */
// 有幾個（算個數的那幾種）：還沒放的＋已經放進背包的那一個
const tvHaveN = id => { const t = tvData(), g = TV_GOODS[id]; return (t.inv[id] || 0) + ((g.slot === 'tool' ? tvToolList(t.bag.tool).includes(id) : t.bag[g.slot] === id) ? 1 : 0); };
function tvShopHTML(){
  const t = tvData();
  const cards = Object.keys(TV_GOODS).filter(id => !TV_GOODS[id].bake).map(id => {   // bake：麵包店賣的（js/street.js），小店不賣
    const g = TV_GOODS[id], tool = g.slot === 'tool' && !g.once, n = tool ? (t.tool[id] ? 1 : 0) : tvHaveN(id);
    const full = tool ? n > 0 : n >= TV_INV_MAX;
    return `<div class="sp-it tv-git ${tool && n ? 'own' : ''}"><span class="tile tv-gd">${g.ic}${!tool && n ? `<span class="nw">${n}</span>` : ''}</span><b>${g.name}</b><span class="rm-tag">${g.tip}</span>
      ${full ? `<small>${tool ? '有了' : '放不下了'}</small>` : `<button class="btn y sm" data-tvbuy="${id}" aria-label="買${g.name}，${g.price} 枚幣">${COIN}${g.price}</button>`}</div>`;
  }).join('');
  return `<div class="al-sec tv-shophd">行李用品<small>放進客廳門邊的背包。點心和護身符用一次，道具可以一直用</small></div><div class="sp-grid">${cards}</div>`;
}
function tvBuy(id){
  const g = TV_GOODS[id]; if (!g) return;
  const t = tvData();
  if (g.slot === 'tool' && !g.once ? t.tool[id] : tvHaveN(id) >= TV_INV_MAX) return;
  if (S.coins < g.price){ toast(`還差 ${g.price - S.coins} 枚幣`); return; }
  S.coins -= g.price;
  if (g.slot === 'tool' && !g.once) t.tool[id] = 1; else t.inv[id] = (t.inv[id] || 0) + 1;
  renderHud(); save();
  toast(`買了${g.name}，點客廳門邊的背包放進去`);
  if ($('#sheet .sp-box')) shopOpen(true);
}

/* ---------- 回家 ---------- */
let tvWelT = 0;
function tvWelcome(){
  clearTimeout(tvWelT);
  const t = tvData(); if (!t.wel.length || VISIT) return;
  // 封面還在、或別的面板開著：等一下再說
  if (($('#cover') && !$('#cover').hidden) || !$('#sheet').hidden){ tvWelT = setTimeout(tvWelcome, 2500); return; }
  const diary = w => { const l = tvDiaryOf(w.p, w.d); return (l[w.di] || l[0] || '').replace(/\{p\}/g, (TV_PLACES[w.p] || TV_PLACES.park).name) + (typeof w.fe === 'string' ? w.fe : ''); };
  const unitOf = s => (s.unit || '一個').replace(/^一/, '');
  // 舊的（沒有 o 的）一筆一張，照原本的畫法
  const oldCard = w => {
    const P = TV_PLACES[w.p] || TV_PLACES.park, s = TV_SOUV[w.sv];
    const got = s ? `<div class="tv-got"><span class="tile">${furnSVG(tvSouvId(w.sv))}</span><small>帶回來${s.unit || '一個'}${s.name}。${w.dup ? `家裡已經有了，換成 ${TV_SOUV_COIN} 枚幣。` : w.c > 1 ? `現在有 ${w.c} ${unitOf(s)}了，都在收納架的紀念品那一頁。` : '放在收納架的紀念品那一頁，每一間都能擺。'}</small></div>` : '<small class="tv-none">這趟沒有帶東西回來。</small>';
    const bl = tvBagLine(w.b, w.p, w.n) + tvRfLine(w);
    return `<div class="ev tv-wel"><img src="${SPR[w.d]}" alt=""><div><b>${DOLL_NAME[w.d]}從${P.abroad ? P.country : P.name}回來了${w.w === 'fam' ? '<small>全家一起</small>' : DOLL_NAME[w.w] ? `<small>和${DOLL_NAME[w.w]}一起</small>` : ''}</b><p>「${diary(w)}」</p>${bl ? `<small class="tv-bl">${bl}</small>` : ''}${got}</div></div>`;
  };
  // 同一趟（2026-11-27）：標題一次、一隻一行日記、行李一次、這一趟的合照、土產列在最下面
  const tripCard = g => {
    const w0 = g[0], P = TV_PLACES[w0.p] || TV_PLACES.park, fam = g.some(w => w.fam || w.w === 'fam');
    const who = fam ? '大家' : tvNames(g.map(w => w.d).filter(d => DOLL_NAME[d]));
    const x = t.pics.find(q => q.id === w0.o && TV_PLACES[q.p] && (TV_CARDS[q.p] || [])[q.c]);
    const pic = x ? `<button class="tv-wph" data-tvwpic="${x.id}" aria-label="看這一趟的合照">${tvCardHTML(x.p, x.c, String(x.ds).split('+'), true, typeof tvPicZ === 'function' ? tvPicZ(x) : 0, x.lk)}</button>` : '';
    const rows = g.map(w => `<div class="tv-wd"><img src="${SPR[w.d]}" alt="${DOLL_NAME[w.d] || ''}"><p>「${diary(w)}」</p></div>`).join('');
    const bl = tvBagLine(w0.b, w0.p, w0.n) + tvRfLine(w0);
    // 土產：同一樣的併成一行（「蛋黃哥和薯餅各帶回來…」），一隻的那張不寫名字
    const sv = [];
    g.forEach(w => { if (!TV_SOUV[w.sv]) return; const e = sv.find(z => z.k === w.sv); if (e){ e.ds.push(w.d); e.c = Math.max(e.c, w.c | 0); e.dup = e.dup || w.dup; } else sv.push({k: w.sv, ds: [w.d], c: w.c | 0, dup: w.dup}); });
    const one = g.length === 1 && sv.length === 1;
    const got = sv.length ? sv.map(z => {
      const s = TV_SOUV[z.k], by = one ? '' : tvNames(z.ds) + (z.ds.length > 1 ? '各' : '');
      const tail = z.dup ? `家裡已經有了，換成 ${TV_SOUV_COIN} 枚幣。` : one ? (z.c > 1 ? `現在有 ${z.c} ${unitOf(s)}了，都在收納架的紀念品那一頁。` : '放在收納架的紀念品那一頁，每一間都能擺。') : z.c > 1 ? `現在有 ${z.c} ${unitOf(s)}了。` : '';
      return `<div class="tv-got"><span class="tile">${furnSVG(tvSouvId(z.k))}</span><small>${by}帶回來${s.unit || '一個'}${s.name}。${tail}</small></div>`;
    }).join('') + (one || sv.every(z => z.dup) ? '' : '<small class="tv-none">都放在收納架的紀念品那一頁，每一間都能擺。</small>') : '<small class="tv-none">這趟沒有帶東西回來。</small>';
    return `<div class="ev tv-wel tv-trip${fam ? ' fam' : ''}"><b>${who}從${P.abroad ? P.country : P.name}回來了</b>${pic}<div class="tv-wds">${rows}</div>${bl ? `<small class="tv-bl">${bl}</small>` : ''}<div class="tv-gots">${got}</div></div>`;
  };
  // 照 o 分組，照第一次出現的順序；沒有 o 的各自一組
  const groups = [];
  t.wel.forEach(w => { const g = w.o ? groups.find(z => z[0].o === w.o) : null; if (g) g.push(w); else groups.push([w]); });
  const cards = groups.map(g => (g[0].o ? tripCard(g) : oldCard(g[0])));
  const N = cards.length;
  if (N === 1){
    openSheet(`<div class="hd">${TV_BAG_ICON}<span>回家了</span></div><div class="tv-box">${cards[0]}</div>
      <div class="ml-ft"><button class="btn y" data-tv="welok">好</button><button class="btn" data-tv="album">旅行相簿</button></div>`);
  } else {
    // 一次回來好幾趟：一張一張翻，上面寫第幾張；手機左右滑也可以
    openSheet(`<div class="hd">${TV_BAG_ICON}<span>回家了</span><small class="pc-left tv-wpg">1／${N}</small></div>
      <div class="tv-box tv-wcs">${cards.map((c, i) => `<div class="tv-wc"${i ? ' hidden' : ''}>${c}</div>`).join('')}</div>
      <div class="ml-ft tv-wft"><button class="btn sm tv-wprev" data-tvw="prev">上一張</button><button class="btn y" data-tvw="next">下一張</button></div>`);
    tvWelGo(0);
    const bx = $('#sheet .tv-wcs');
    let sx = null, sy = 0;
    bx.addEventListener('touchstart', e => { if (e.touches.length !== 1){ sx = null; return; } sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, {passive: true});
    bx.addEventListener('touchend', e => {
      if (sx === null) return;
      const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy; sx = null;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) tvWelGo(tvWelI + (dx < 0 ? 1 : -1));
    }, {passive: true});
  }
  t.wel = []; save();
  evOpen = false; alOpen = false;
}
let tvWelI = 0;
function tvWelGo(i){
  const cs = [...document.querySelectorAll('#sheet .tv-wc')], n = cs.length; if (!n) return;
  tvWelI = Math.max(0, Math.min(n - 1, i));
  cs.forEach((c, k) => { c.hidden = k !== tvWelI; });
  const pg = $('#sheet .tv-wpg'); if (pg) pg.textContent = `${tvWelI + 1}／${n}`;
  const pv = $('#sheet .tv-wprev'), nx = $('#sheet [data-tvw="next"]');
  if (pv) pv.style.visibility = tvWelI ? '' : 'hidden';
  if (nx) nx.textContent = tvWelI === n - 1 ? '好' : '下一張';
  const bx = $('#sheet .tv-wcs'); if (bx) bx.scrollTop = 0;
}

/* ---------- 相簿：旅行那一本、每一隻那一頁的幾行、小屋地圖下面的一行 ---------- */
// 這一隻在這個地方第 c 張收到的每一份（新的在前面，js/tvlook.js 的 dw）。沒記是誰的（以前的、找不回來的）照舊只有牠自己、沒有姿勢
const tvDwCard = (t, d, p, c) => { const L = typeof tvDwOf === 'function' ? tvDwOf(t, d, p).filter(v => v.c === c) : []; return L.length ? L : [{c, ds: [d], z: 0, at: 0, lk: '', old: 1}]; };
let tvBig = null, tvPicN = 30;   // 合照先畫最新的 30 張，按「再看 30 張」多畫 30 張
/* 上面一排分頁（2026-12-03 使用者選 A，「再多一個選項是合照的」）：每一隻娃娃一頁，看牠自己在每個地方收到的三張；最後一頁是合照。
   tvTab：現在看哪一隻（娃娃 id），'pic' 是合照；空的時候打開第一隻有明信片的 */
let tvTab = '';
const TV_PIC_TAB = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="6.500" width="18" height="13" rx="3" fill="#ff8a66"/><path d="M8.500 6.500l1.500-2.500h4l1.500 2.500z" fill="#ff8a66"/><circle cx="12" cy="13" r="4" fill="#fbf6ea"/><circle cx="12" cy="13" r="2.200" fill="#3f6f93"/></svg>';
/* 朋友寄的（2026-12-04 使用者：「朋友給我的明信片可以整理成一個項目放在明信片裡面嗎」）：合照旁邊一格，tvTab 'fr'。
   裡面是朋友寄來的每一張（房間的、朋友分的旅行明信片都算），資料照舊是信箱那一份（S.mail.pc，js/card.js），信箱的分類也照舊。
   搬到雲端的舊明信片（js/keep.js 的 cardOld）按「看更早的」讀回來接在後面。排法跟信箱一樣：收到的日子、時間新的在上面。
   點了打開：旅行的在這裡展開信箱那一張（js/mail.js 的 mailTvRow，正面、背面的字、署名、時間、留言串、回信都一樣）；
   房間的打開信箱那一頁（js/card.js 的 cardShow），看完回這裡 */
let tvFr = '', tvFrN = 30, tvFrBack = false;   // tvFr：照朋友挑（tvFrKey，空的是全部）；tvFrN：先畫幾張；tvFrBack：房間的那張看完回相簿
const TV_FR_TAB = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2.500" y="5" width="19" height="14" rx="2.500" fill="#7fb6e0"/><rect x="14.500" y="7.500" width="4.500" height="5" rx=".800" fill="#fbf6ea"/><path d="M5.500 10h6M5.500 13h6M5.500 16h4" stroke="#fbf6ea" stroke-width="1.500" stroke-linecap="round"/></svg>';
const tvFrKey = c => (c.u ? 'u:' + c.u : 'n:' + (c.w || ''));
function tvFrAll(){
  const main = (S.mail && Array.isArray(S.mail.pc) ? S.mail.pc : []).map((c, i) => ({c, i, old: 0})).filter(x => x.c && (x.c.snap || x.c.tv));
  const have = new Set(main.map(x => x.c.id));
  const old = (typeof cardOld !== 'undefined' ? cardOld : []).map((c, i) => ({c, i, old: 1})).filter(x => x.c && (x.c.snap || x.c.tv) && !have.has(x.c.id));
  const cmp = (x, y) => (x < y ? 1 : x > y ? -1 : 0), hs = c => (typeof mailHmSort === 'function' ? mailHmSort(c.h) : '');
  return [...main, ...old].map((x, n) => [x, n]).sort((a, b) => cmp(a[0].c.t || '', b[0].c.t || '') || cmp(hs(a[0].c), hs(b[0].c)) || a[1] - b[1]).map(x => x[0]);
}
const tvFrDay = c => (/^\d{4}-\d{2}-\d{2}/.test(c.t || '') ? md(c.t.slice(0, 10)) : '');   // 收到的那一天
const tvFrMore = () => typeof cardOldMore === 'function' && cardOldMore();
// 一張的小圖：旅行的照那一張畫，房間的畫縮小的房間（js/thread.js 的 thMini）；這台畫不出來的寫一行
function tvFrPic(c){
  if (c.tv){ const x = typeof thTv === 'function' ? thTv(c.tv) : null; return x ? x.img : '<span class="tv-frno">要更新遊戲才看得到</span>'; }
  const s = typeof thPack === 'function' ? thPack(c.snap) : '';
  return (s && thMini(s)) || '<span class="tv-frno">這張打不開</span>';
}
function tvFrBody(){
  const all = tvFrAll(), keys = [...new Set(all.map(x => tvFrKey(x.c)))];
  if (tvFr && !keys.includes(tvFr)) tvFr = '';
  const L = tvFr ? all.filter(x => tvFrKey(x.c) === tvFr) : all;
  const nm = k => { const x = all.find(y => tvFrKey(y.c) === k); return txSlot((x && x.c.w) || '朋友'); };
  const chips = keys.length > 1 ? `<div class="ng-chips tv-frchips" role="group" aria-label="照朋友看"><button class="ng-chip ${tvFr ? '' : 'on'}" data-tvfrw="" aria-pressed="${!tvFr}">全部</button>${keys.map(k => `<button class="ng-chip ${k === tvFr ? 'on' : ''}" data-tvfrw="${sEsc(k)}" aria-pressed="${k === tvFr}">${nm(k)}</button>`).join('')}</div>` : '';
  let big = '';
  if (tvBig && tvBig[0] === 'fr'){
    const x = all.find(y => y.c.id === tvBig[1]);
    if (x && x.c.tv && typeof mailTvRow === 'function') big = `<div class="tv-big tv-frbig">${mailTvRow(x.c, x.i, false, !!x.old, {open: true, back: () => tvAlbumOpen()})}</div>`;
  }
  const on = typeof sNet === 'function' && !!sNet();
  const more = L.length > tvFrN ? `<button class="btn sm tv-more" data-tv="frmore">再看 ${Math.min(30, L.length - tvFrN)} 張</button>` : tvFrMore() ? '<button class="btn sm tv-more" data-tv="frold">看更早的</button>' : '';
  const grid = L.length ? `<div class="tv-pics tv-picgrid tv-frgrid">${L.slice(0, tvFrN).map(x => { const c = x.c, w = txSlot(c.w || '朋友');
      return `<button class="tv-th tv-fr ${c.r || x.old ? '' : 'unread'} ${tvBig && tvBig[0] === 'fr' && tvBig[1] === c.id ? 'on' : ''}" data-tvfr="${sEsc(String(c.id))}" aria-label="${sEsc(c.w || '朋友')}寄來的明信片${tvFrDay(c) ? '，' + tvFrDay(c) : ''}">${tvFrPic(c)}<small>${w}${tvFrDay(c) ? '・' + tvFrDay(c) : ''}</small></button>`; }).join('')}</div>`
    : tvFrMore() ? '' : `<p class="al-em">${on ? '還沒有朋友寄明信片來。朋友把房間或旅行的明信片寄給你，就會收在這裡。' : '還沒有朋友寄明信片來。登入、加了好友之後，朋友寄來的明信片會收在這裡。'}</p>`;
  return `<div class="al-sec">朋友寄的<small>${all.length ? `信箱裡也看得到・${all.length} 張${tvFrMore() ? '（還有更早的）' : ''}` : '信箱裡也看得到'}</small></div>${chips}${big}${grid}${more}`;
}
function tvTabNow(t){
  if (tvTab === 'pic' || tvTab === 'fr' || (DOLLS.includes(tvTab) && S.album.met[tvTab])) return tvTab;
  return DOLLS.find(d => S.album.met[d] && Object.keys(TV_PLACES).some(p => tvDcGot(t, d, p))) || DOLLS.find(d => S.album.met[d]) || DOLLS[0];
}
function tvAlbumOpen(){
  const t = tvData(), all = Object.keys(TV_PLACES), per = all.length * 3, tab = tvTab = tvTabNow(t);
  const nOf = d => all.reduce((n, p) => n + tvBits(tvDcGot(t, d, p)), 0);
  const total = DOLLS.reduce((n, d) => n + nOf(d), 0);
  const tabs = [...DOLLS.map(x => { const m = !!S.album.met[x]; return `<button class="${x === tab ? 'on' : ''} ${m ? '' : 'no'}" data-tvtab="${x}" aria-label="${m ? `${DOLL_NAME[x]}的明信片，${nOf(x)} 張` : '還沒來的娃娃'}" aria-pressed="${x === tab}"${m ? '' : ' disabled'}><img src="${SPR[x]}" alt=""></button>`; }),
    `<button class="tv-pictab ${tab === 'pic' ? 'on' : ''}" data-tvtab="pic" aria-label="合照" aria-pressed="${tab === 'pic'}">${TV_PIC_TAB}<small>合照</small></button>`,
    `<button class="tv-pictab tv-frtab ${tab === 'fr' ? 'on' : ''}" data-tvtab="fr" aria-label="朋友寄的明信片" aria-pressed="${tab === 'fr'}">${TV_FR_TAB}<small>朋友寄的</small></button>`].join('');
  let body = '';
  if (tab === 'fr') body = tvFrBody();
  else if (tab === 'pic'){
    const pics = tvPicAll().reverse().filter(x => TV_PLACES[x.p] && TV_CARDS[x.p][x.c]);
    const pk = x => String(x.ds).split('+');
    let big = '';
    if (tvBig && tvBig[0] === 'pic'){ const x = pics.find(q => q.id === tvBig[1]); if (x){ const cap = `${md(x.t)}・${pk(x).length > 2 ? '大家' : tvNames(pk(x).filter(d => DOLL_NAME[d]))}在${TV_PLACES[x.p].name}`; const lk = typeof tvLkOk === 'function' ? tvLkOk(x.lk) : ''; big = `<div class="tv-big">${tvCardHTML(x.p, x.c, pk(x), true, tvPicZ(x), lk)}<div class="tv-caprow"><p class="tvpc-cap">${cap}</p>${tvSaveBtn({p: x.p, c: x.c, ds: pk(x), big: true, z: tvPicZ(x), lk, cap})}${tvSendBtn({p: x.p, c: x.c, ds: pk(x), big: true, z: tvPicZ(x), q: lk ? 'o=' + lk : '', at: x.at})}</div><small class="tv-when">拍照 ${whenText(x.at, x.t)}</small>${typeof thTvHTML === 'function' ? thTvHTML(x.p, x.c, pk(x), true) : ''}</div>`; } }
    body = `<div class="al-sec">合照<small>${pics.length ? `每一趟回家前拍一張・${pics.length} 張` : '每一趟回家前拍一張'}</small></div>${big}`
      + (pics.length ? `<div class="tv-pics tv-picgrid">${pics.slice(0, tvPicN).map(x => `<button class="tv-th" data-tvpic="${x.id}" aria-label="${md(x.t)}在${TV_PLACES[x.p].name}的合照">${tvCardHTML(x.p, x.c, pk(x), true, tvPicZ(x), x.lk)}<small>${md(x.t)}・${TV_PLACES[x.p].short || TV_PLACES[x.p].name.replace('山上的', '')}</small></button>`).join('')}</div>${pics.length > tvPicN ? `<button class="btn sm tv-more" data-tv="more">再看 ${Math.min(30, pics.length - tvPicN)} 張${pics.length - tvPicN > 30 && !tvOldMore() ? `<small>還有 ${pics.length - tvPicN} 張</small>` : ''}</button>` : tvOldMore() ? '<button class="btn sm tv-more" data-tv="older">看更早的</button>' : ''}`
        : tvOldMore() ? '<button class="btn sm tv-more" data-tv="older">看更早的</button>' : '<p class="al-em">還沒有合照。旅行回家前會拍一張。</p>');
  } else {
    const d = tab, cnt = t.cnt[d] || {};
    const page = p => {
      const P = TV_PLACES[p], got = tvDcGot(t, d, p);
      const cards = [0, 1, 2].map(c => (got & (1 << c)
        ? (vs => `<button class="tv-th" data-tvc="${p}:${c}" aria-label="${P.name}，${TV_CARDS[p][c].name}${vs.length > 1 ? `，${vs.length} 張` : ''}">${tvCardHTML(p, c, vs[0].ds, false, vs[0].z, vs[0].lk)}<small>${TV_CARDS[p][c].name}${vs.length > 1 ? `・${vs.length} 張` : ''}</small></button>`)(tvDwCard(t, d, p, c))
        : '<span class="tv-th no" aria-label="還沒收到"><i></i><small>還沒收到</small></span>')).join('');
      const svs = P.sv.map(k => (t.sv[k] ? `<span class="tv-sv"><span class="tile">${furnSVG(tvSouvId(k))}</span><small>${TV_SOUV[k].name}</small></span>` : '<span class="tv-sv no"><span class="tile"></span><small>？</small></span>')).join('');
      return `<div class="tv-pl"><div class="al-sec">${P.name}<small>${P.abroad || P.egg ? `${P.country}・${P.city}` : TV_TIER_NAME[P.tier] + (P.night ? '・晚上才去' : '')}・${tvBits(got)} / 3</small></div>
        <div class="tv-cards">${cards}</div><div class="tv-row">${svs}<span class="tv-whos"><small>${cnt[p] ? `${DOLL_NAME[d]}去過 ${cnt[p]} 次` : got ? '' : `${DOLL_NAME[d]}還沒去過`}</small></span></div></div>`;
    };
    let big = '';
    if (tvBig && tvBig[0] !== 'pic' && (tvDcGot(t, d, tvBig[0]) & (1 << tvBig[1]))){
      // 大圖（2026-12-04）：這一張牠收到的每一份都畫出來（一隻的、兩隻的、全家福），新的在上面，各有自己的存照片、寄給朋友、背面、往來
      const [bp, bc] = tvBig, vs = tvDwCard(t, d, bp, bc);
      big = `<div class="tv-big">${vs.map(v => {
        const mate = v.ds.find(x => x !== d), cap = `${TV_PLACES[bp].name}・${TV_CARDS[bp][bc].name}${v.ds.length > 2 ? '（全家一起）' : mate ? `（和${DOLL_NAME[mate]}一起）` : ''}`;
        const lt = !v.old && typeof tvLetterFind === 'function' ? tvLetterFind(bp, bc, v.ds, v.z) : null;
        const q = lt && lt.r && lt.r.sv && lt.r.sv.q ? lt.r.sv.q : v.lk ? 'o=' + v.lk : '';
        return `<div class="tv-bv">${tvCardHTML(bp, bc, v.ds, false, v.z, v.lk)}<div class="tv-caprow"><p class="tvpc-cap">${cap}</p>${tvSaveBtn({p: bp, c: bc, ds: v.ds, z: v.z, lk: v.lk, cap})}${tvSendBtn({p: bp, c: bc, ds: v.ds, z: v.z, q, at: v.at})}</div>${typeof thTvBack === 'function' ? thTvBack(bp, bc, d, v.old ? null : v.ds, v.z) : ''}${typeof thTvHTML === 'function' ? thTvHTML(bp, bc, v.ds, false) : ''}</div>`;
      }).join('')}${vs.some(v => v.ds.length === 1) || typeof thTvHTML !== 'function' ? '' : thTvHTML(bp, bc, [d], false)}</div>`;
    }
    const pages = all.filter(p => !tvAb(p) && !tvEgg(p)).map(page).join('');
    // 出國的地方另外一段：上面一行說明和護照
    const abL = all.filter(tvAb), stamped = abL.filter(p => t.pp[p]).length;
    const abroad = abL.length ? `<div class="tv-abhd"><b>出國</b><span>把機票放進背包，下一趟就搭飛機。兩三天回來。</span><button class="btn sm" data-tv="pass">護照 ${stamped} / ${abL.length}</button></div>${abL.map(page).join('')}` : '';
    // 蛋蛋島的地方（js/eggtrip.js）：出國下面再一段
    const egL = all.filter(tvEgg), eggN = egL.filter(p => t.pp[p]).length;
    const eggSec = egL.length ? `<div class="tv-abhd"><b>蛋蛋島</b><span>把船票放進背包，下一趟就坐船去。一兩天回來。</span><button class="btn sm" data-tv="pass">護照 ${eggN} / ${egL.length}</button></div><p class="tv-slg">一起創造薯於我們的回憶。<a href="https://bonk520.github.io/shubing/" target="_blank" rel="noopener">去薯餅蛋蛋島</a></p>${egL.map(page).join('')}` : '';
    body = `<p class="bk-note tv-dn">${DOLL_NAME[d]}的明信片 ${nOf(d)} / ${per}</p>${big}${pages}${abroad}${eggSec}`;
  }
  openSheet(`<div class="hd">${TV_BAG_ICON}<span>旅行</span><small class="pc-left">明信片 ${total} / ${per * DOLLS.length}</small></div>
    <div class="al-tabs tv-tabs">${tabs}</div>
    <div class="tv-box tv-album">${t.out.length ? `<ul class="al-ln al-st">${t.out.map(tvOutLi).join('')}</ul>` : ''}${body}
      <p class="bk-note">${tab === 'fr' ? '朋友寄來的明信片都收在這裡，信箱的「明信片」裡也看得到。點一張打開，看背面寫的話、回信。' : '明信片是牠們路上寄回來的，信箱裡看得到背面寫的話。每一隻各收各的，兩隻一起去的那張兩隻都有。合照是回家前拍的。土產每一間都能擺。'}</p></div>
    <div class="ml-ft"><button class="btn" data-tv="bag">看行李</button><button class="btn" data-tv="back">返回</button></div>`);
  evOpen = false; alOpen = false;
}
/* 護照：出國的地方一國一頁。第一次有娃娃從那裡回來，蓋一個章（章上是那個地標的小圖、國家、那一天）；還沒去過的是一個虛線的圈 */
const TV_PP_COL = ['#d96f50', '#3f9aa5', '#d9779a', '#8a5f45', '#6f9fc0', '#4c9a78'];
function tvPassOpen(){
  const t = tvData(), abL = Object.keys(TV_PLACES).filter(tvAb), egL = Object.keys(TV_PLACES).filter(tvEgg);
  const page = (p, i) => {
    const P = TV_PLACES[p], day = t.pp[p];
    const who = DOLLS.filter(d => t.cnt[d] && t.cnt[d][p]).map(d => `<span class="tv-who"><img src="${SPR[d]}" alt="${DOLL_NAME[d]}">${t.cnt[d][p]}</span>`).join('');
    const st = day ? `<span class="pp-st on" style="color:${TV_PP_COL[i % TV_PP_COL.length]};transform:rotate(${[-9, 6, -4, 8][i % 4]}deg)"><svg viewBox="0 0 24 24" aria-hidden="true">${P.stamp || ''}</svg><b>${P.egg ? P.name : P.country}</b><small>${md(day)}</small></span>` : '<span class="pp-st" aria-hidden="true"><small>還沒蓋章</small></span>';
    return `<div class="pp-pg ${day ? 'on' : ''}">${st}<div class="pp-tx"><b>${P.egg ? P.name : P.country}</b><small>${P.egg ? `${P.country}・${P.city}` : `${P.city}・${P.name}`}</small>${day ? `<span class="tv-whos">${who}</span>` : '<small class="pp-no">還沒有人去過</small>'}</div></div>`;
  };
  // 蛋蛋島一段（js/eggtrip.js）：坐船去的四個地方，一個地方一頁
  const pages = abL.map(page).join('') + (egL.length ? `<div class="al-sec pp-egg">蛋蛋島<small>坐船去的・${egL.filter(p => t.pp[p]).length} / ${egL.length}</small></div>` + egL.map((p, i) => page(p, i + 2)).join('') : '');
  openSheet(`<div class="hd">${TV_BAG_ICON}<span>護照</span><small class="pc-left">${abL.filter(p => t.pp[p]).length} / ${abL.length} 國</small></div>
    <div class="tv-box pp-box">${pages}<p class="bk-note">有娃娃從那裡回來，就蓋一個章。章上的日期是第一次去的那一天。</p></div>
    <div class="ml-ft"><button class="btn" data-tv="album">旅行相簿</button><button class="btn" data-tv="bag">看行李</button></div>`);
  evOpen = false; alOpen = false;
}
/* FIX-03：旅行紀錄的出發、回家時間。紀錄那一行不加格子（兩台一新一舊各寫一行會變兩筆、土產會多算），從現有的資料拿：
   出發：這一趟的 id 是 't'＋出發那一刻的秒數（36 進位 6 碼）＋娃娃，2026-11-27 以後的紀錄都有。
   回家：回家合照 pics[].at（2026-12-03 起）；沒有就只有紀錄上的日期。 */
const tvIdT0 = id => { const m = /^t([0-9a-z]{6})[a-z]/.exec(typeof id === 'string' ? id : ''), ms = m ? parseInt(m[1], 36) * 1000 : 0; return whenOk(ms) ? ms : 0; };
function tvLogWhen(day, id){
  const pic = id ? (tvData().pics || []).find(x => x && x.id === id) : null;
  return `<small class="tv-when">出發 ${whenText(tvIdT0(id))}・回家 ${whenText(pic && pic.at, day)}</small>`;
}
function tvLogLi(d, x){
  const [day, p, w, di, b, n, sv, id] = x.split('|'), P = TV_PLACES[p] || TV_PLACES.park, bl = tvBagLine(b, p, n);
  const dl = tvDiaryOf(p, d);
  return `<li>${md(day)}　${(dl[+di] || dl[0] || '').replace(/\{p\}/g, P.name)}${w === 'fam' ? '（全家一起）' : DOLL_NAME[w] ? `（和${DOLL_NAME[w]}一起）` : ''}${bl ? `<small class="tv-bl">${bl}${tvSouvLine(sv)}</small>` : ''}${tvLogWhen(day, id)}</li>`;
}
/* 搬到雲端的舊旅行紀錄和合照（2026-11-28，js/keep.js：主存檔留每隻娃娃最近 30 筆、合照最近 200 張，更早的照月份放 nestSaves/{uid}/trip）。
   按「看更早的」看到主存檔沒有的那一段，才一個月份一個月份去讀（讀過的 keep.js 留在記憶體）。搬家的時候 keep.js 會叫 tvOldReset 重來 */
let tvOld = {log: {}, pics: []}, tvOldN = 0, tvOldBusy = false;
function tvOldReset(){ tvOld = {log: {}, pics: []}; tvOldN = 0; }
const tvOldMonths = () => (typeof keepMonths === 'function' ? keepMonths('trip') : []);
const tvOldMore = () => tvOldMonths().length > tvOldN;
// 再讀幾個月份，讀到 enough() 成立就停，一次最多 6 份。讀不到回 false（跟玩家說晚點再試）
async function tvOlder(enough){
  if (tvOldBusy || typeof keepRead !== 'function') return false;
  tvOldBusy = true;
  try {
    for (let i = 0; i < 6 && tvOldMore(); i++){
      const rows = await keepRead('trip', tvOldMonths()[tvOldN]);
      const pid = new Set(tvOld.pics.map(x => x.id));
      rows.forEach(r => {
        if (!r) return;
        if (r.k === 'log' && typeof r.d === 'string' && typeof r.s === 'string'){ const l = tvOld.log[r.d] = tvOld.log[r.d] || []; if (!l.includes(r.s)) l.push(r.s); }
        else if (r.k === 'pic' && typeof r.id === 'string' && !pid.has(r.id)){ pid.add(r.id); tvOld.pics.push({id: r.id, p: r.p, c: r.c, ds: r.ds, t: r.t}); }
      });
      tvOldN++;
      if (enough()) break;
    }
    return true;
  } catch (e) { sQuiet('keep', e); toast('現在讀不到更早的，晚點再試'); return false; }
  finally { tvOldBusy = false; }
}
// 一隻娃娃的紀錄、全部合照：主存檔的加上讀進來的舊的，去重、照日期舊到新
const tvLogAll = d => [...new Set([...(tvOld.log[d] || []), ...(tvData().log[d] || [])])].sort();
const tvPicAll = () => { const p = tvData().pics, ids = new Set(p.map(x => x && x.id)); return [...tvOld.pics.filter(x => !ids.has(x.id)), ...p].sort((a, b) => (a.t < b.t ? -1 : a.t > b.t ? 1 : 0)); };
// 雲端還有沒讀的月份時不寫還有幾次（不知道那邊有幾筆）
const tvLogMore = (d, n, all) => (all > n || tvOldMore()) ? `<li class="tv-lgm"><button class="btn sm" data-tvlog="${d}" data-n="${n}">看更早的${all > n && !tvOldMore() ? `（還有 ${all - n} 次）` : ''}</button></li>` : '';
// 相簿裡娃娃那一頁的旅行紀錄：全部都留（2026-11-27），先列最新 6 筆，按「看更早的」一次多 20 筆
function tvRows(d){
  const l = tvLogAll(d), o = tvTrip(d);
  if (!l.length && !o) return '';
  return `<div class="al-sec">旅行</div><ul class="al-ln al-st">${o ? `<li>現在去${TV_PLACES[o.p].name}了，大概${tvWhen(o.t1)}回來<small class="tv-when">出發 ${whenText(o.t0)}</small></li>` : ''}${l.slice().reverse().slice(0, 6).map(x => tvLogLi(d, x)).join('')}${tvLogMore(d, 6, l.length)}</ul>`;
}
const tvMapNote = () => tvData().out.map(o => `<p class="bk-note tv-mapn">${TV_BAG_ICON}${tvOutLine(o)}。</p>`).join('');
// 旅行相簿從主畫面相簿旁邊那一疊書（本子，js/hud.js）打開；以前在相簿最上面那一排（2026-11-27 拿掉）
// 土產在收納架的「紀念品」那一頁（js/room.js 的 renderTray）

/* ---------- 按鈕 ---------- */
$('#sheet').addEventListener('click', e => {
  const sv = e.target.closest('[data-tvsave]'); if (sv){ tvSaveClick(sv); return; }
  const sd = e.target.closest('[data-tvsend]'); if (sd){ tvSendClick(sd); return; }
  const p = e.target.closest('[data-tvp]'); if (p){ tvPack(p.dataset.tvp); return; }
  const wn = e.target.closest('[data-tvwant]'); if (wn){ tvWantTap(wn); return; }
  const by = e.target.closest('[data-tvbuy]'); if (by){ tvBuy(by.dataset.tvbuy); return; }
  const lg = e.target.closest('[data-tvlog]');
  if (lg){
    // 在原本那一排後面接著多列 20 筆，不重畫整頁（捲到的地方不跳）。主存檔的不夠 20 筆、雲端還有舊的，先去讀
    const d = lg.dataset.tvlog, n = +lg.dataset.n || 6, li = lg.closest('li');
    if (lg.disabled) return;
    (async () => {
      if (tvLogAll(d).length < n + 20 && tvOldMore()){
        lg.disabled = true; lg.textContent = '讀取中…';
        const ok = await tvOlder(() => tvLogAll(d).length >= n + 20);
        if (!li.isConnected) return;
        if (!ok){ lg.disabled = false; lg.textContent = '看更早的'; return; }
      }
      const l = tvLogAll(d).reverse();
      li.insertAdjacentHTML('beforebegin', l.slice(n, n + 20).map(x => tvLogLi(d, x)).join(''));
      li.insertAdjacentHTML('afterend', tvLogMore(d, n + 20, l.length)); li.remove();
    })().catch(e => sQuiet('travel', e));
    return;
  }
  // 歡迎回家卡片上的合照：打開旅行相簿，直接開那一張大圖
  const wp = e.target.closest('[data-tvwpic]'); if (wp){ tvTab = 'pic'; tvBig = ['pic', wp.dataset.tvwpic]; tvPicN = 30; tvAlbumOpen(); const bx = $('#sheet .tv-album'); if (bx) bx.scrollTop = 0; return; }
  const wv = e.target.closest('[data-tvw]');
  if (wv){ const n = document.querySelectorAll('#sheet .tv-wc').length; if (wv.dataset.tvw === 'prev') tvWelGo(tvWelI - 1); else if (tvWelI >= n - 1) $('#sheet').hidden = true; else tvWelGo(tvWelI + 1); return; }
  const tb = e.target.closest('[data-tvtab]'); if (tb){ if (tb.disabled) return; tvTab = tb.dataset.tvtab; tvBig = null; tvAlbumOpen(); const bx = $('#sheet .tv-album'); if (bx) bx.scrollTop = 0; return; }
  // 朋友寄的：點一張打開（旅行的在這裡展開、房間的開信箱那一頁），再點一次收起來；上面一排照朋友挑
  const fw = e.target.closest('[data-tvfrw]'); if (fw){ tvFr = fw.dataset.tvfrw; tvBig = null; tvFrN = 30; tvAlbumOpen(); return; }
  const fr = e.target.closest('[data-tvfr]'); if (fr){
    const x = tvFrAll().find(y => String(y.c.id) === fr.dataset.tvfr); if (!x) return;
    if (!x.c.tv){ if (typeof cardShow === 'function'){ tvFrBack = true; cardShow(x.c, !!x.old); } return; }
    if (tvBig && tvBig[0] === 'fr' && tvBig[1] === x.c.id){ tvBig = null; tvAlbumOpen(); return; }
    tvBig = ['fr', x.c.id];
    if (!x.old && typeof whenSeen === 'function' && whenSeen(x.c)){ save(); if (typeof mailBadge === 'function') mailBadge(); }
    tvAlbumOpen(); const bx = $('#sheet .tv-album'), bg = $('#sheet .tv-frbig'); if (bx && bg) bx.scrollTop = Math.max(0, bg.offsetTop - bx.offsetTop - 8); return;
  }
  // 展開的那張最上面一行（信箱裡是收起來）：這裡也是收起來
  if (e.target.closest('.tv-frbig .ml-hd')){ tvBig = null; tvAlbumOpen(); return; }
  const pic = e.target.closest('[data-tvpic]'); if (pic){ tvBig = tvBig && tvBig[0] === 'pic' && tvBig[1] === pic.dataset.tvpic ? null : ['pic', pic.dataset.tvpic]; tvAlbumOpen(); const bx = $('#sheet .tv-album'); if (bx) bx.scrollTop = 0; return; }
  const c = e.target.closest('[data-tvc]'); if (c){ const [pl, i] = c.dataset.tvc.split(':'); tvBig = tvBig && tvBig[0] === pl && tvBig[1] === +i ? null : [pl, +i]; tvAlbumOpen(); const bx = $('#sheet .tv-album'); if (bx) bx.scrollTop = 0; return; }
  const b = e.target.closest('[data-tv]'); if (!b) return;
  const a = b.dataset.tv;
  if (a === 'bag') tvBagOpen();
  else if (a === 'album'){ tvBig = null; tvPicN = 30; tvAlbumOpen(); }
  else if (a === 'more'){
    // 多畫 30 張，畫完回到原本捲到的地方（合照那一排是橫的，往右接著看）
    const bx = $('#sheet .tv-album'), row = $('#sheet .tv-pics'), y = bx ? bx.scrollTop : 0, x = row ? row.scrollLeft : 0;
    tvPicN += 30; tvAlbumOpen();
    const bx2 = $('#sheet .tv-album'), row2 = $('#sheet .tv-pics'); if (bx2) bx2.scrollTop = y; if (row2) row2.scrollLeft = x;
  }
  else if (a === 'frmore'){ const bx = $('#sheet .tv-album'), y = bx ? bx.scrollTop : 0; tvFrN += 30; tvAlbumOpen(); const bx2 = $('#sheet .tv-album'); if (bx2) bx2.scrollTop = y; }
  else if (a === 'frold'){
    // 主存檔的都畫完了：讀搬到雲端的舊明信片（跟信箱的「看更早的」同一份）
    if (b.disabled || typeof cardOldRead !== 'function') return;
    b.disabled = true; b.textContent = '讀取中…';
    const want = tvFrAll().length;
    cardOldRead().then(() => {
      if (!b.isConnected) return;
      const bx = $('#sheet .tv-album'), y = bx ? bx.scrollTop : 0;
      tvFrN = Math.min(tvFrN, want) + 30; tvAlbumOpen();
      const bx2 = $('#sheet .tv-album'); if (bx2) bx2.scrollTop = y;
    }).catch(e => { sQuiet('travel', e); toast('現在讀不到更早的，晚點再試'); if (b.isConnected){ b.disabled = false; b.textContent = '看更早的'; } });
  }
  else if (a === 'older'){
    // 主存檔的合照都畫完了：去讀雲端舊的那一段，讀到了多畫 30 張
    if (b.disabled) return;
    b.disabled = true; b.textContent = '讀取中…';
    const want = tvPicAll().length;
    tvOlder(() => tvPicAll().length >= want + 30).then(ok => {
      if (!b.isConnected) return;
      if (!ok){ b.disabled = false; b.textContent = '看更早的'; return; }
      const bx = $('#sheet .tv-album'), row = $('#sheet .tv-pics'), y = bx ? bx.scrollTop : 0, x = row ? row.scrollLeft : 0;
      tvPicN = Math.min(tvPicN, want) + 30; tvAlbumOpen();   // 剛好接在原本最後一張後面多 30 張
      const bx2 = $('#sheet .tv-album'), row2 = $('#sheet .tv-pics'); if (bx2) bx2.scrollTop = y; if (row2) row2.scrollLeft = x;
    }).catch(e => sQuiet('travel', e));
  }
  else if (a === 'pass') tvPassOpen();
  else if (a === 'shop'){ if (typeof shopOpen === 'function') shopOpen(); }
  else if (a === 'back') $('#sheet').hidden = true;   // 返回：回房間
  else if (a === 'welok') $('#sheet').hidden = true;
});

/* ---------- 全家都不在的時候：今天的小事等牠們回來（不會出錯、也不催） ---------- */
if (typeof openEvents === 'function'){
  const prev = openEvents;
  openEvents = function(focus){
    if (VISIT || !tvNobody()) return prev(focus);
    const o = tvData().out[0];
    openSheet(`<div class="hd">${typeof EV_ICON !== 'undefined' ? EV_ICON : ''}<span>今天的小事</span></div>
      <div class="st-box"><p class="st-hi">大家都出門了，家裡現在沒有娃娃。小事等牠們回來再說。</p><p class="bk-note">${tvOutLine(o)}。信箱會收到明信片，花園和佈置都可以照常玩。</p></div>`);
    evOpen = true; alOpen = false;
  };
}
if (typeof doEvent === 'function'){ const prev = doEvent; doEvent = function(id){ if (!VISIT && tvNobody()){ toast('大家都出門了，等牠們回來再說'); return; } return prev(id); }; }

/* ---------- 什麼時候看 ---------- */
tvCheck();   // 一載入就結算：封面打開之前，房間裡的紙條和回來的娃娃就是對的
$('#coverGo')?.addEventListener('click', () => { setTimeout(tvWelcome, 1600); setTimeout(() => tvLive('open'), 9000); });
document.addEventListener('visibilitychange', () => { if (!document.hidden) tvCheck(); });
setInterval(() => { if (document.hidden) return; tvCheck(); tvLive('tick'); }, 10 * 60000);
// 測試用，只在 console 叫得到；時間只在這次開著的時候往後撥，不會存起來
window.tvDebug = {
  skip(h){ tvSkew += (+h || 0) * 36e5; tvCheck(); return new Date(tvNow()).toString(); },
  go(){ const o = tvLive('force'); return o ? `${tvWho(o)} → ${TV_PLACES[o.p].name}` : '現在沒有人出門'; },
  state(){ return JSON.parse(JSON.stringify(tvData())); },
  ticket(n){ const t = tvData(); t.inv.ticket = (t.inv.ticket || 0) + (+n || 1); save(); return `機票 ${t.inv.ticket} 張`; },   // 測試：直接拿機票
  boat(n){ const t = tvData(); t.inv.boat = (t.inv.boat || 0) + (+n || 1); save(); return `船票 ${t.inv.boat} 張`; },   // 測試：直接拿船票
};
