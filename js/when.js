/* 事件時間（FIX-03，2026-12-03）
   每件事分開記四種時間：
     o 發生：出門、回家、來玩、拍照、夾到、做完一件小事……那一刻
     s 寄出：寄的人按下寄出的那一刻（朋友的信、明信片、送來的娃娃用雲端那一筆的 t，是對方手機的 Date.now()）
     r 收到：放進你的信箱、相簿的那一刻
     v 看過：你第一次打開的那一刻
   存的一律是 UTC 毫秒（Date.now() 的整數），畫的時候才照玩家手機的時區換成「11月29日 14:05」。
   舊資料不補、不猜：
     - 只有日期 'yyyy-mm-dd' 的寫「11月27日・時間不明」，連日期都沒有的寫「時間不明」。
     - 1127-30 起存的 h='20:58' 是收到那台手機當時的時間（沒有時區），照原樣畫「11月27日 20:58」。
     - 看過只記了 r:1 的（以前的寫法）＝看過，時間不明。
   這個檔只放共用的小工具，沒有存檔、不碰畫面，FIX-04（朋友分明信片）、FIX-06（訪客合照）也用這一套：
     whenNow()                 現在（UTC 毫秒）
     whenOk(x)                 x 是不是可信的時間（整數毫秒，2024 年以後、不超過現在一天）
     whenFmt(x)                「11月29日 14:05」（不是今年的前面加「2025年」）；x 不可信回 ''
     whenText(x, t, h)         一個時間的字：x 可信用 x；不可信用舊的日期 t（＋時間 h）；都沒有「時間不明」
     whenLine(w, kinds)        「寄出 11月29日 14:05・收到 11月29日 14:07・看過 時間不明」
                               w = {o, s, r, v}，每一格是毫秒、{t, h}（舊的）或空；kinds 照順序，例如 'srv'
     whenSeen(o, key)          第一次打開：o[key]（預設 r）還沒值才記現在；已經是 1 或時間的不動。回 true = 這次才記
     whenSeenAt(r)             看過那一格的時間（1、true 這類舊的＝null）
     whenFirst(a, b)           兩台合併同一筆：看過／收到取比較早的那個可信時間；只有一邊有就用那一邊；都不可信就留原本有值的
     whenK(k)                  信的代號裡的時間 {s, r}（;z=寄出.收到，36 進位毫秒，沒有的那格是空的）
     whenKSet(k, w)            把 {s, r} 放進代號（放在 h= 前面，舊版認得的 h= 還是在最後面）
     whenKBare(k)              拿掉代號裡的 z=、h=（認「是不是同一封」用） */
const WHEN_NAME = {o: '發生', s: '寄出', r: '收到', v: '看過'};
const WHEN_UNKNOWN = '時間不明';
const WHEN_MIN = Date.UTC(2024, 0, 1);
const whenNow = () => Date.now();
const whenOk = x => Number.isInteger(x) && x >= WHEN_MIN && x <= Date.now() + 864e5;
function whenFmt(x){
  if (!whenOk(x)) return '';
  const d = new Date(x), y = d.getFullYear();
  return (y !== new Date().getFullYear() ? y + '年' : '') + (d.getMonth() + 1) + '月' + d.getDate() + '日 ' + d.getHours() + ':' + String(d.getMinutes()).padStart(2, '0');
}
// 舊的日期（手機當地的日子）＋舊的時間 h（手機當地的幾點幾分）
function whenOld(t, h){
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(typeof t === 'string' ? t : '');
  if (!m) return '';
  const y = +m[1], day = (y !== new Date().getFullYear() ? y + '年' : '') + (+m[2]) + '月' + (+m[3]) + '日';
  return typeof h === 'string' && /^\d{1,2}:[0-5]\d$/.test(h) ? day + ' ' + h : day + '・' + WHEN_UNKNOWN;
}
const whenText = (x, t, h) => whenFmt(x) || whenOld(t, h) || WHEN_UNKNOWN;
// 一格：毫秒、{t, h} 或 {x}
const whenCell = c => (c && typeof c === 'object' ? whenText(c.x, c.t, c.h) : whenText(c));
function whenLine(w, kinds){
  w = w || {};
  return [...(kinds || 'osrv')].filter(k => WHEN_NAME[k] && k in w).map(k => WHEN_NAME[k] + ' ' + whenCell(w[k])).join('・');
}
const whenSeenAt = r => (whenOk(r) ? r : null);
function whenSeen(o, key){
  key = key || 'r';
  if (!o || o[key]) return false;
  o[key] = whenNow();
  return true;
}
function whenFirst(a, b){
  const A = whenOk(a), B = whenOk(b);
  if (A && B) return Math.min(a, b);
  if (A) return a;
  if (B) return b;
  return a || b || 0;
}
/* 信的代號：'娃娃.種類.第幾#參數;參數' 最後面接 ';z=寄出.收到;h=20:58'
   z 的兩格是 36 進位的毫秒，沒有就空著（例如 z=.mhxyz12 只有收到）。h 留著給還沒更新的舊版畫時間。 */
const WHEN_K_RE = /[#;]z=([0-9a-z]*)\.([0-9a-z]*)(?=;h=|$)/;
const WHEN_KH_RE = /[#;]h=\d{1,2}:[0-5]\d$/;
const whenDec36 = s => { const n = s ? parseInt(s, 36) : NaN; return whenOk(n) ? n : 0; };
function whenK(k){
  const m = typeof k === 'string' ? WHEN_K_RE.exec(k) : null;
  return m ? {s: whenDec36(m[1]), r: whenDec36(m[2])} : {s: 0, r: 0};
}
const whenKBare = k => (typeof k === 'string' ? k.replace(WHEN_KH_RE, '').replace(WHEN_K_RE, '') : k);
function whenKSet(k, w){
  if (typeof k !== 'string') return k;
  const h = (WHEN_KH_RE.exec(k) || [''])[0], b = k.replace(WHEN_KH_RE, '').replace(WHEN_K_RE, '');
  const s = w && whenOk(w.s) ? w.s.toString(36) : '', r = w && whenOk(w.r) ? w.r.toString(36) : '';
  const z = s || r ? (b.includes('#') ? ';' : '#') + 'z=' + s + '.' + r : '';
  // h 原本是接在 # 或 ; 後面；前面多了 z 以後一律用 ;
  return b + z + (h ? (b.includes('#') || z ? ';' : '#') + h.slice(1) : '');
}
