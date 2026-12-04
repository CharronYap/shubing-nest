/* 小窩月曆的日子（2026-12-05）：哪天是什麼節日、娃娃的生日、新節日的小事。畫面在 js/cal.js。
   排在 season 後面、main 前面：main 一打開就排今天的小事（planDay → festEvents），新節日的小事和 FEST_WHEN 要先在。
   - 原本的節日（js/season.js 的 SEASONS、FEST_WHEN、EVENTS）一個字都不改，這裡只加新的
   - 新節日只有節日小事和當天的小裝飾，不送家具
   - 農曆用瀏覽器的 Intl 中國曆法算。過年、中秋先看 season.js 的表（2027、2030 年 Intl 算出來的初一比實際晚或早一天），
     表沒有的年份才用 Intl；元宵是過年那天加 14 天。端午、七夕用 Intl。算不出來（舊手機）就不顯示那個節日
   - 冬至照每年的實際時刻（天文算法，台灣時間）
   - 不存新的東西：寄過的信記在 S.season（跟季節的紀錄一樣，只留今年和去年） */

// 娃娃的生日：'MM-DD'。使用者之後補上；空的就不顯示
const DOLL_BDAY = {};

/* ---------- 日期小工具（都是 'YYYY-MM-DD' 字串） ---------- */
const calYmd = (y, m, d) => `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
const calUTC = s => Date.UTC(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10));
const calAdd = (s, n) => new Date(calUTC(s) + n * 864e5).toISOString().slice(0, 10);
const calDow = s => new Date(calUTC(s)).getUTCDay();   // 0 是星期日
// 那個月第 n 個星期日
const calNthSun = (y, m, n) => { const f = calDow(calYmd(y, m, 1)); return calYmd(y, m, 1 + (7 - f) % 7 + 7 * (n - 1)); };

/* ---------- 農曆 ---------- */
let CAL_LF = null;
try {
  CAL_LF = new Intl.DateTimeFormat('en-u-ca-chinese', {month: 'numeric', day: 'numeric', timeZone: 'Asia/Taipei'});
  if (CAL_LF.resolvedOptions().calendar !== 'chinese') CAL_LF = null;
} catch (e) { CAL_LF = null; }
const CAL_LY = {};
// 這一年每一天的農曆「月/日」→ 國曆日子（閏月不算，第一次出現的那天）
function calLunarYear(y){
  if (CAL_LY[y]) return CAL_LY[y];
  const map = {};
  if (CAL_LF){
    try {
      for (let i = 0; i < 366; i++){
        const t = Date.UTC(y, 0, 1 + i, 4);   // 台灣時間中午
        if (new Date(t).getUTCFullYear() !== y) break;
        const p = {}; CAL_LF.formatToParts(new Date(t)).forEach(x => { p[x.type] = x.value; });
        if (!/^\d+$/.test(p.month || '')) continue;   // 閏月（6bis 這種）
        const k = `${+p.month}/${+p.day}`;
        if (!map[k]) map[k] = new Date(t).toISOString().slice(0, 10);
      }
    } catch (e) {}
  }
  return CAL_LY[y] = map;
}
const calLunar = (y, m, d) => calLunarYear(y)[`${m}/${d}`] || null;
const calLny = y => LNY_DAY[y] || calLunar(y, 1, 1);
const calMoon = y => MOON_DAY[y] || calLunar(y, 8, 15);

/* ---------- 冬至：太陽到黃經 270 度（Meeus《天文算法》第 27 章），換成台灣時間的日子 ---------- */
const CAL_SOL = [[485,324.96,1934.136],[203,337.23,32964.467],[199,342.08,20.186],[182,27.85,445267.112],[156,73.14,45036.886],[136,171.52,22518.443],
  [77,222.54,65928.934],[74,296.72,3034.906],[70,243.58,9037.513],[58,119.81,33718.147],[52,297.17,150.678],[50,21.02,2281.232],[45,247.54,29929.562],
  [44,325.15,31555.956],[29,60.93,4443.417],[18,155.12,67555.328],[17,288.79,4562.452],[16,198.04,62894.029],[14,199.76,31436.921],[12,95.39,14577.848],
  [12,287.11,31931.756],[12,320.81,34777.259],[9,227.73,1222.114],[8,15.45,16859.074]];
function calDongzhi(y){
  const Y = (y - 2000) / 1000, rad = Math.PI / 180;
  const j0 = 2451900.05952 + 365242.74049 * Y - 0.06223 * Y * Y - 0.00823 * Y ** 3 + 0.00032 * Y ** 4;
  const T = (j0 - 2451545) / 36525, W = (35999.373 * T - 2.47) * rad, dl = 1 + 0.0334 * Math.cos(W) + 0.0007 * Math.cos(2 * W);
  const S = CAL_SOL.reduce((s, [a, b, c]) => s + a * Math.cos((b + c * T) * rad), 0);
  const jde = j0 + 0.00001 * S / dl - 69 / 86400;   // 力學時換成世界時（差一分鐘多）
  return new Date((jde - 2440587.5) * 864e5 + 8 * 36e5).toISOString().slice(0, 10);
}

/* ---------- 新節日的日子：回傳那一年的日子，算不出來回傳 null ---------- */
const CAL_NEW_DAY = {
  ny: y => calYmd(y, 1, 1),
  lantern: y => { const d = calLny(y); return d ? calAdd(d, 14) : null; },
  val: y => calYmd(y, 2, 14),
  fool: y => calYmd(y, 4, 1),
  mom: y => calNthSun(y, 5, 2),
  duanwu: y => calLunar(y, 5, 5),
  dad: y => calNthSun(y, 6, 3),
  qixi: y => calLunar(y, 7, 7),
  hnight: y => calYmd(y, 10, 31),
  dongzhi: y => calDongzhi(y),
  eve: y => calYmd(y, 12, 24),
  nye: y => calYmd(y, 12, 31),
};
// 今年、去年、明年的日子表（seasonOn 的 near 用）
function calNear(id){
  const y = new Date().getFullYear(), o = {};
  for (let k = y - 1; k <= y + 1; k++){ const d = CAL_NEW_DAY[id](k); if (d) o[k] = d; }
  return o;
}
// 今天是不是這個新節日（t：'YYYY-MM-DD'）
const calIs = (id, t = todayStr()) => CAL_NEW_DAY[id](+t.slice(0, 4)) === t;

/* ---------- 新節日的小事：跟原本的節日小事一樣，那天 planDay 最多多排一件 ---------- */
['lantern', 'val', 'fool', 'duanwu', 'qixi', 'hnight', 'dongzhi'].forEach(id => { FEST_WHEN[id] = {near: calNear(id), span: 0}; });
EVENTS.push(
  {id:'cal-lantern', d:['egg','moodeng'], when:'lantern', t:'元宵，蛋黃哥和彈跳豬在搓湯圓，搓出來的大小都不一樣。', end:'湯圓煮好了。最大的那顆是彈跳豬搓的，牠說要留給自己。'},
  {id:'cal-val', d:['sloth','egg'], when:'val', t:'情人節，薯餅偷偷塞了一張愛心紙條給蛋黃哥。', end:'紙條拆開了，兩隻坐在一起看了很久。'},
  {id:'cal-fool', d:['dino'], when:'fool', t:'龍龍把家具的名字紙條全換過了。點家具看看。', end:'名字紙條換回來了。龍龍說牠只是在練習寫字。'},
  {id:'cal-duanwu', d:['nyanko'], when:'duanwu', t:'端午節，貓咪老師對著一顆粽子研究很久，找不到繩子要從哪裡拆。', end:'幫牠拆開了。貓咪老師說牠本來就快拆開了。'},
  {id:'cal-qixi', d:['snoopy'], when:'qixi', t:'七夕，史努比說今晚的星星比較多，要寫一段星星的故事。', end:'故事寫好了：兩顆星星一年見一次面，那天會講很久的話。'},
  {id:'cal-candy', d:['dog'], when:'hnight', tap:3, t:'萬聖夜，皮蛋到每間房間敲門要糖。點牠三下，一下給一顆糖。', end:'三間都敲完了，皮蛋的口袋裝滿了糖。'},
  {id:'cal-dongzhi', d:['sloth','egg'], when:'dongzhi', t:'冬至，大家圍著吃湯圓。', end:'薯餅吃到第三顆就睡著了，湯匙還拿在手上。'},
);
/* 情人節：交情最好的兩隻（S.album.pals 一起待最久的那一對，js/pals.js）。每次排小事前重新挑一次，台詞跟著換 */
function calValPair(){
  const own = DOLLS.filter(d => DOLL_N[d]), p = (S.album && S.album.pals) || {};
  let best = null, bv = -1;
  Object.keys(p).forEach(k => { const [a, b] = k.split('|'); if (own.includes(a) && own.includes(b) && p[k] > bv){ bv = p[k]; best = [a, b]; } });
  if (!best) best = own.length >= 2 ? own.slice(0, 2) : ['sloth', 'egg'];
  const e = EVENTS.find(x => x.id === 'cal-val'); if (!e) return best;
  e.d = best; e.t = `情人節，${DOLL_NAME[best[0]]}偷偷塞了一張愛心紙條給${DOLL_NAME[best[1]]}。`;
  return best;
}

/* ---------- 娃娃的生日：有填才排 ---------- */
DOLLS.forEach(d => EVENTS.push({id: 'bd-' + d, d: [d], when: 'bd-' + d, t: `今天是${DOLL_NAME[d]}的生日，大家準備唱生日歌。`, end: `生日歌唱完了，${DOLL_NAME[d]}一口氣把蠟燭吹熄。`}));
function calBdaySync(){
  DOLLS.forEach(d => { const b = DOLL_BDAY[d]; if (/^\d\d-\d\d$/.test(b || '')) FEST_WHEN['bd-' + d] = {md: [b, b]}; else delete FEST_WHEN['bd-' + d]; });
}
calBdaySync();
// 今天生日的娃娃（2 月 29 日生的，平年算 2 月 28 日）
function calBdayOf(t = todayStr()){
  const y = +t.slice(0, 4), leap = (y % 4 === 0 && y % 100) || y % 400 === 0;
  return DOLLS.filter(d => { let b = DOLL_BDAY[d]; if (!/^\d\d-\d\d$/.test(b || '')) return false; if (b === '02-29' && !leap) b = '02-28'; return b === t.slice(5); });
}
// 生日那天借穿「生日派對」（衣櫃沒有也不會多一件）：js/wardrobe.js 的 lookOf 會問
function calLook(d){
  if (!calBdayOf().includes(d)) return null;
  return Object.assign({}, (S.look && S.look[d]) || {}, {outfit: 'party'});
}
// 節日的小事挑之前：情人節那一對重新挑、生日照最新的表
{ const prev = festEvents; festEvents = function(t){ try { calValPair(); calBdaySync(); } catch (e) {} return prev(t); }; }
