/* 兩台裝置合併時的幣和領取紀錄（2026-12-25，S14 甲案，使用者說「照甲案改」）。js/account.js 會叫，計算都在這裡。
   以前：兩台都改過，幣取比較多的 → 花掉的會退回來、賺的會不見；里程碑只留雲端那份的紀錄，可能再領一次。
   現在：雲端那份 ＋ 這台從「上次跟雲端對上」之後多了或少了多少。
   - 起點：每次跟雲端對上，記下那一版的幣、錢包數字、領過什麼（ledDig）。只放在這台 localStorage 的 shubingNest.led.{帳號}，不上雲端。
   - 上傳成功但沒收到回應（手機切走、斷線）：雲端那份其實有這台的進度，不能再加一次。
     每次上傳給一個序號，寫在存檔的 earn.vc = {這台的代號: 第幾次}，別台接著存也會帶著。看雲端收到這台的第幾次，就用那一次當起點。
     代號是亂數（shubingNest.dev），跟人、跟裝置型號都沒有關係。
   - 跟蛋蛋島共用的錢包：S.coins − earn.wb 是「還沒放進錢包的」。合併的是這個數字，已經放進去的不會再放一次。錢包本身（js/wallet.js）沒有改。
   - 同一筆獎勵兩台各領了一次（里程碑、店員、朋友的愛心、今天的小事、小心願、同一朵野花、紅包、信裡的幣）：只算一次。
   - 訪客的進度第一次帶進帳號不走這裡，照舊取比較多的。找不到起點（剛更新、清過資料）：ledMerge 裡有寫怎麼退回原本的算法。 */
const LED_DEV = 'shubingNest.dev', LED_KEY = u => 'shubingNest.led.' + u, LED_MAX = 1000000;
const ledObj = x => (x && typeof x === 'object' && !Array.isArray(x) ? x : {}), ledArr = x => (Array.isArray(x) ? x : []), ledInt = x => (Number.isInteger(x) ? x : 0);
let ledDevId = '';
function ledDev(){
  if (ledDevId) return ledDevId;
  try { ledDevId = localStorage.getItem(LED_DEV) || ''; } catch (e) {}
  if (!/^[a-z0-9]{8,16}$/.test(ledDevId)){
    ledDevId = Array.from(crypto.getRandomValues(new Uint8Array(12)), b => (b % 36).toString(36)).join('');
    try { localStorage.setItem(LED_DEV, ledDevId); } catch (e) {}
  }
  return ledDevId;
}
const ledSeq = d => ledInt(ledObj(ledObj(ledObj(d).earn).vc)[ledDev()]);
const ledMem = {};   // 這台寫不進去的時候，至少這一頁記得
function ledGet(u){
  if (ledMem[u]) return ledMem[u];
  let L = null; try { L = JSON.parse(localStorage.getItem(LED_KEY(u)) || 'null'); } catch (e) {}
  L = ledObj(L); return ledMem[u] = {n: ledInt(L.n), b: ledArr(L.b).filter(x => x && x.t), y: ledArr(L.y).filter(x => x && x.n)};
}
function ledPut(u, L){ ledMem[u] = L; try { localStorage.setItem(LED_KEY(u), JSON.stringify(L)); } catch (e) {} }
// 信裡的幣：領過的那幾封 [哪一封, 幾枚]
const ledMail = d => ledArr(ledObj(ledObj(d).mail).l).filter(o => o && o.g && typeof o.k === 'string' && typeof o.a === 'string' && /^(coin-\d+|seed-)/.test(o.a)).map(o => [mailSameKey(o), o.a.startsWith('coin-') ? +o.a.slice(5) || 0 : 1]);
// 一份存檔裡跟幣有關的紀錄
function ledDig(d){
  const e = ledObj(d.earn), day = ledObj(d.day), hc = ledObj(e.hc), bag = ledObj(e.bag);
  return {t: d.t, n: ledSeq(d), c: ledInt(d.coins), w: Number.isInteger(e.wb) && e.wu ? e.wb : null, u: e.wu || '', ms: ledArr(e.ms).slice(),
    wk: Object.fromEntries(ledArr(e.work).filter(w => w && w.d).map(w => [w.d, w.t])), hc: [ledInt(hc.d), ledInt(hc.n)], day: [day.date || '', ledArr(day.done).slice()],
    se: ledArr(d.season).slice(), bag: [ledInt(bag.flower), ledInt(bag.fruit)], ml: ledMail(d), hg: ledArr(ledObj(d.album).hideGot).slice(-30),
    hp: ledArr(ledObj(ledObj(d.album).hope).dn).slice(-14), pk: ledArr(ledObj(d.yard).pk).slice(-40)};   // 小心願完成的日子（js/hope.js）、收過的野花（js/dig.js）
}
// 跟雲端的這一版對上了
function ledBase(u, d){ const L = ledGet(u); L.b = [ledDig(d), ...L.b.filter(x => x.t !== d.t)].slice(0, 5); ledPut(u, L); }
// 要上傳：給一個序號、寫進要上傳的那份，先記下來才傳
function ledTry(u, d){
  const L = ledGet(u); L.n = Math.max(L.n, ledSeq(d)) + 1; d.earn = ledObj(d.earn);
  const vc = {...ledObj(d.earn.vc)}; vc[ledDev()] = L.n;
  Object.keys(vc).filter(k => k !== ledDev()).sort((a, b) => ledInt(vc[a]) - ledInt(vc[b])).slice(0, Math.max(0, Object.keys(vc).length - 30)).forEach(k => delete vc[k]);
  // 離線時會一直重試：內容沒變的記成同一筆（第 m 次到第 n 次），不佔空間
  // 只看時間不夠：這台時鐘比較慢時，不同內容的 t 會一樣（js/save.js 的 save），所以連內容一起比
  const x = ledObj(L.y[L.y.length - 1]), y = ledDig({...d, earn: {...d.earn, vc}}), eq = JSON.stringify({...x, n: 0, m: 0}) === JSON.stringify({...y, n: 0, m: 0}); y.m = eq ? x.m : y.n;
  d.earn.vc = vc; L.y = [...(eq ? L.y.slice(0, -1) : L.y), y].slice(-40); ledPut(u, L);
}
function ledDone(u, d){ const n = ledSeq(d); ledBase(u, d); const L = ledGet(u); L.y = L.y.filter(x => x.n > n); ledPut(u, L); }
/* 雲端那份不是這台上次對上的那一版：看它有沒有這台後來傳的
   own：就是這台自己傳的那一份（沒收到回應），不用合併｜b：合併用的起點｜lost：有這台傳的，但找不到那一次的紀錄 */
function ledFind(u, remote, local){
  const L = ledGet(u), k = ledSeq(remote), b = L.b.find(x => x.t === local.base) || null;
  if (k > (b ? b.n : 0)){
    const y = L.y.find(x => x.m <= k && k <= x.n); if (!y) return {b: null, lost: true};
    return {b: y, own: y.t === remote.t && (local.t || 0) >= y.t};
  }
  return {b};
}
// 同一筆獎勵，兩台在起點之後各領了一次：一共重複幾枚
function ledDup(R, G, b){
  let n = 0; const both = (a, c, old) => a.filter(x => c.includes(x) && !old.includes(x));
  if (typeof earnMsList === 'function'){ const M = new Map(earnMsList().map(m => [m.k, m.n])); both(R.ms, G.ms, b.ms).forEach(k => { n += M.get(k) || 0; }); }
  if (R.day[0] && R.day[0] === G.day[0]) n += both(R.day[1], G.day[1], b.day[0] === R.day[0] ? b.day[1] : []).length * EVENT_COINS;
  Object.keys(R.wk).forEach(d => { if (b.wk[d] && R.wk[d] === G.wk[d] && R.wk[d] > b.wk[d]) n += EARN_WORK_PAY; });
  if (R.hc[0] && R.hc[0] === G.hc[0]) n += Math.max(0, Math.min(R.hc[1], G.hc[1]) - (b.hc[0] === R.hc[0] ? b.hc[1] : 0));
  both(R.se, G.se, b.se).forEach(k => { const s = SEASONS.find(x => x.coins && k.endsWith('-' + x.id)); if (s) n += s.coins; });
  if (typeof HOPE_COINS !== 'undefined') n += both(R.hp, G.hp, ledArr(b.hp)).length * HOPE_COINS;   // 同一天的小心願
  { const P = l => new Map(ledArr(l).map(s => { const x = String(s).split('|'); return [x[0] + '|' + x[1], +x[2] || 0]; })), r = P(R.pk), g = P(G.pk), o = P(b.pk); r.forEach((c, k) => { if (g.has(k) && !o.has(k)) n += Math.min(c, g.get(k)); }); }   // 同一朵野花
  n += both(R.hg, G.hg, b.hg).length * HIDE_COIN;   // 朋友找到躲貓貓（js/hide.js）
  const g = new Set(G.ml.map(x => x[0])), o = new Set(b.ml.map(x => x[0])); R.ml.forEach(([k, c]) => { if (g.has(k) && !o.has(k)) n += c; });
  return n;
}
/* m：合好的那份（以雲端為底，js/account.js 的 mergeSave 做到一半）｜f：ledFind 的結果 */
function ledMerge(m, remote, guest, f){
  const R = ledDig(remote), G = ledDig(guest), b = f && f.b, E = m.earn = ledObj(m.earn), ge = ledObj(guest.earn);
  const rl = R.w !== null, gl = G.w !== null; let c = R.c, w = R.w, u = R.u;
  if (rl && gl && R.u !== G.u || !b && (f && f.lost || !rl || !gl)){ if (G.c > R.c){ c = G.c; if (gl){ w = G.w; u = G.u; } } }   // 換過蛋蛋島帳號，或找不到起點：照舊取比較多的
  else if (!b){ if (G.c !== R.c || G.w !== R.w) c = R.c + G.c - G.w; }                                                          // 找不到起點、兩邊都連著錢包：加上這台還沒放進錢包的
  else if (guest.t < b.t){}                                                                                                        // 這台的比自己傳過的還舊：沒有要加的
  else {
    const dup = ledDup(R, G, b);
    if (rl && gl) c = R.c + (G.c - G.w) - (b.w !== null && b.u === G.u ? b.c - b.w : 0) - dup;
    else if (gl){ c = G.c + R.c - b.c - dup; w = G.w; u = G.u; }
    else c = R.c + G.c - b.c - dup;
  }
  // 比 0 少、比上限多：畫面的數字停在邊上，跟錢包的差額不變
  const x = Math.max(0, Math.min(LED_MAX, c)); if (w !== null){ E.wb = w + x - c; E.wu = u; } m.coins = x;
  // ---- 領取紀錄：領過的兩邊合起來 ----
  E.ms = [...new Set([...R.ms, ...G.ms])];
  if (ge.d && ge.d > (E.d || '')){ E.d = ge.d; E.g = ledInt(ge.g); } else if (ge.d && ge.d === E.d) E.g = Math.max(ledInt(E.g), ledInt(ge.g));
  { const W = new Map(ledArr(E.work).filter(o => o && o.d).map(o => [o.d, {...o}])); ledArr(ge.work).forEach(o => { if (!o || !o.d) return; const h = W.get(o.d); if (!h) W.set(o.d, {...o}); else if (o.t > h.t) h.t = o.t; }); E.work = [...W.values()]; }
  if (G.hc[0] > R.hc[0]) E.hc = {d: G.hc[0], n: G.hc[1]}; else if (G.hc[0] && G.hc[0] === R.hc[0]) E.hc = {d: R.hc[0], n: Math.max(R.hc[1], G.hc[1])};
  // 手上的花和果子：賣掉的不會又回來
  if (b && guest.t >= b.t) E.bag = {...ledObj(E.bag), flower: Math.max(0, R.bag[0] + G.bag[0] - b.bag[0]), fruit: Math.max(0, R.bag[1] + G.bag[1] - b.bag[1])};
  // 今天的小事：比較新的那一天；同一天的，做完的合起來
  const gd = ledObj(guest.day), md = ledObj(m.day);
  if (gd.date && (!md.date || gd.date > md.date)) m.day = JSON.parse(JSON.stringify(gd));
  else if (gd.date && gd.date === md.date){
    md.done = [...new Set([...ledArr(md.done), ...ledArr(gd.done)])]; md.ids = [...new Set([...ledArr(md.ids), ...ledArr(gd.ids).filter(id => ledArr(gd.done).includes(id))])];
    md.tap = {...ledObj(md.tap)}; Object.entries(ledObj(gd.tap)).forEach(([k, v]) => { md.tap[k] = Math.max(ledInt(md.tap[k]), ledInt(v)); });
    ['free', 'cb'].forEach(k => { if (gd[k]) md[k] = gd[k]; }); m.day = md;
  }
}
