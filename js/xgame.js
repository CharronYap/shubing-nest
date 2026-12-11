/* 聖誕小遊戲、薯餅的蓋章本、市集裡躲起來的小薑餅人（1203-79；企劃：聖誕市集企劃_1209.md 第十一節，後面的段落蓋過前面的）
   - 四個聖誕限定小遊戲，照日曆一天解鎖一個：12/11 幫大樹掛吊飾、12/12 熱可可攤、12/13 堆雪蛋人、12/14 史努比送禮物（1203-94 跟開市一起提早一天）；解鎖了就玩到 1/1（市集收攤）。
     放在電視小遊戲清單上面（標「聖誕限定」），大聖誕樹前面也有入口。還沒解鎖的是蓋起來的禮物盒，寫「12 月 13 日打開」；不倒數、不提醒。
     解鎖了還沒玩過的，旁邊有「新」字，玩過一次就消失。
   - 每個遊戲四關。關卡照「你自己過關的那一天」一天開一關：今天過了第一關，第二關明天才打開；四個遊戲各算各的。
     過了的關可以一直重玩（照電視小遊戲的規矩給幣），不再蓋章。明天才開的關卡是小鎖「明天打開」。沒過只是再試一次，不扣東西。
   - 薯餅的蓋章本：16 格（一個遊戲一排四格），過一關小薑餅人抱著印章跳起來蓋一個。從遊戲清單最上面、相簿（薯餅那一頁）打開。
     蓋滿 16 格：紀念品「2026 薯餅的蓋章本」（收納架的紀念品，點了就是蓋滿的那本）、金色吊飾（拿在手上，掛到大聖誕樹任一個空位）、
     金色小鈴鐺（帽子・配件，衣櫃標「集章禮物」，不賣、扭蛋不出），再加薯餅的謝謝信（集滿那一刻寄到信箱，js/mail.js 的 xstamp）。
     1/1 之後遊戲收起來，蓋章本留在相簿，蓋到幾格就是幾格，不補、不提醒。
   - 市集裡躲起來的小薑餅人：12/11～1/1 每天躲在街上一個地方，探出半個身體；點到說一句，相簿記找到幾次（一天算一次）。找不到沒關係。
   存檔：只加 S.album.xstamp（album 的雲端規則本來就收，不改規則；沒有巢狀陣列）
     xstamp = {y: 哪一年, orn/cocoa/snow/plane: '過關的日子,用逗號隔開'（最多 4 個）, pl: '玩過的遊戲,用逗號隔開', full: 1 蓋滿過,
               gn: 找到薑餅人幾次, gd: 最後一次找到的日子}
   遊戲本身在 js/xgorn.js（掛吊飾）；之後的三個照解鎖日期陸續加，還沒做好的就照樣是禮物盒（寫「還在準備」）。 */
const XG_INK = '#d9485f';
const XG_GAMES = [
  {id: 'orn', name: '幫大樹掛吊飾', day: '12-11', stamp: '吊飾', tip: '吊飾在上面滑，點一下掉下去，掛到樹上空的位置',
    lv: ['小樹 6 個位置，吊飾滑得慢', '10 個位置，滑快一點', '一次兩個吊飾在滑', '大樹 16 個位置，樹會被風吹得晃']},
  {id: 'cocoa', name: '熱可可攤', day: '12-12', stamp: '熱可可', tip: '照娃娃說的做熱可可',
    lv: ['2 隻娃娃，只要可可', '加棉花糖', '加鮮奶油，鴨比要兩杯', '5 隻排隊，每隻要的都不一樣']},
  {id: 'snow', name: '堆雪蛋人', day: '12-13', stamp: '雪蛋人', tip: '雪球在上面晃，點一下疊上去',
    lv: ['疊 3 顆', '疊 5 顆，晃得快一點', '雪球大小不一樣', '疊 7 顆，有風，最後戴帽子']},
  {id: 'plane', name: '史努比送禮物', day: '12-14', stamp: '史努比的小飛機', tip: '點畫面丟禮物，掉進煙囪算送到',
    lv: ['3 個煙囪，飛得慢', '5 個煙囪', '煙囪高低不一樣，有雲擋住', '晚上，只看得到煙囪的燈']},
];
const XG_BY = Object.fromEntries(XG_GAMES.map(g => [g.id, g]));
const XG_PLAY = {};   // 遊戲做好了就登記在這裡：XG_PLAY.orn = (第幾關 0～3, 過關時叫的 done(成績 3～5, 結果那一行)) => …
const XG_N = 4;

/* ---------- 畫法：小薑餅人、四種章、蓋章本封面、金色吊飾、金色小鈴鐺 ---------- */
const xgSt = (c, w = 2) => `stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
// 小薑餅人：(x, y) 是肚子，s 是大小（s = 1 大約 52 高），arms 'up' 舉手、'down' 放下、'hug' 抱東西
function xgGman(x, y, s = 1, rot = 0, arms = 'down'){
  const B = '#c98a4b', E = '#8a5a2c';
  const a = arms === 'up' ? 'M-10 -6Q-20 -16 -22 -24M10 -6Q20 -16 22 -24' : arms === 'hug' ? 'M-10 -5Q-16 4 -6 8M10 -5Q16 4 6 8' : 'M-10 -5Q-20 -2 -24 6M10 -5Q20 -2 24 6';
  const icing = arms === 'up' ? 'M-19 -18l2 2M19 -18l-2 2' : arms === 'hug' ? '' : 'M-21 3l2-2M21 3l-2-2';
  return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">`
    + `<path d="M-6 10L-11 26M6 10L11 26" fill="none" ${xgSt(E, 12)}/><path d="M-6 10L-11 26M6 10L11 26" fill="none" ${xgSt(B, 9)}/>`
    + (arms === 'hug' ? '' : `<path d="${a}" fill="none" ${xgSt(E, 11)}/><path d="${a}" fill="none" ${xgSt(B, 8)}/>`)
    + `<ellipse cx="0" cy="2" rx="13" ry="15" fill="${B}" ${xgSt(E, 2)}/><circle cx="0" cy="-20" r="12" fill="${B}" ${xgSt(E, 2)}/>`
    + `<path d="${icing}M-10 22h3M7 22h3" fill="none" ${xgSt('#fff', 1.8)}/>`
    + `<circle cx="-4.5" cy="-22" r="1.8" fill="#3a2414"/><circle cx="4.5" cy="-22" r="1.8" fill="#3a2414"/>`
    + `<path d="M-4.5 -16.5Q0 -12.5 4.5 -16.5" fill="none" ${xgSt('#fff', 1.8)}/>`
    + `<circle cx="-8" cy="-17" r="2.2" fill="#ff9aa8" opacity=".75"/><circle cx="8" cy="-17" r="2.2" fill="#ff9aa8" opacity=".75"/>`
    + `<circle cx="0" cy="-2" r="2.4" fill="#e2483d"/><circle cx="0" cy="6" r="2.4" fill="#4fa35a"/>`
    + `<path d="M-7 -9q3.5 2 7 0 3.5-2 7 0" fill="none" ${xgSt('#fff', 1.6)}/>`
    + (arms === 'hug' ? `<path d="${a}" fill="none" ${xgSt(E, 11)}/><path d="${a}" fill="none" ${xgSt(B, 8)}/>` : '')
    + '</g>';
}
// 四種章（紅色印泥）：中心 0,0，半徑 18
const XG_RING = `<circle r="18" fill="none" stroke="${XG_INK}" stroke-width="2.4"/><circle r="14.5" fill="none" stroke="${XG_INK}" stroke-width="1" stroke-dasharray="2 2"/>`;
const XG_STAMP = {
  orn: `<circle cy="2.5" r="7.5" fill="none" stroke="${XG_INK}" stroke-width="2.2"/><rect x="-3" y="-8" width="6" height="3.5" rx="1" fill="${XG_INK}"/><path d="M0 -8q-2.6-3.4 0-4.6 2.6 1.2 0 4.6" fill="none" stroke="${XG_INK}" stroke-width="1.4"/><path d="M-6.4 1.4q6.4 3.4 12.8 0" fill="none" stroke="${XG_INK}" stroke-width="1.6"/><path d="M-3.6 -1.6q1.6-2 3.6-2.4" fill="none" stroke="${XG_INK}" stroke-width="1.4" stroke-linecap="round"/>`,
  cocoa: `<path d="M-8 -3h13v8q0 6-6.5 6t-6.5-6z" fill="none" stroke="${XG_INK}" stroke-width="2.2" stroke-linejoin="round"/><path d="M5 -1q5 0 5 3.5T5 6" fill="none" stroke="${XG_INK}" stroke-width="2"/><path d="M-4 -7q-2-3 0-5M1 -7q-2-3 0-5" fill="none" stroke="${XG_INK}" stroke-width="1.6" stroke-linecap="round"/>`,
  snow: `<circle cy="6" r="6.5" fill="none" stroke="${XG_INK}" stroke-width="2"/><circle cy="-3.5" r="4.5" fill="none" stroke="${XG_INK}" stroke-width="2"/><path d="M-6 -7h12M-4 -7q0-6 4-6t4 6" fill="${XG_INK}" stroke="${XG_INK}" stroke-width="1.6" stroke-linejoin="round"/><circle cy="-14" r="1.8" fill="${XG_INK}"/><circle cx="-1.6" cy="-3.5" r=".9" fill="${XG_INK}"/><circle cx="1.6" cy="-3.5" r=".9" fill="${XG_INK}"/><path d="M-3 1.5h6l-1 2.5" fill="none" stroke="${XG_INK}" stroke-width="1.4"/>`,
  // 史努比的小飛機（雙翼機）：機身、上下兩片翼、螺旋槳，駕駛座上一顆圓頭戴飛行帽。使用者說草圖不清楚，重畫成一眼看得出是飛機
  plane: `<path d="M-12.5 2.6Q-5 -1.8 7 -.6Q12 .8 12 2.6Q12 4.4 7 5.8Q-5 7 -12.5 2.6z" fill="${XG_INK}"/><path d="M-12.5 2.6L-15 -6.5L-10.6 -5L-8.4 .6z" fill="${XG_INK}"/>`
    + `<path d="M-6.5 -6.4H7.5M-5.5 9.6H6.5" stroke="${XG_INK}" stroke-width="3" stroke-linecap="round"/><path d="M-3.5 -6.4V9.6M4.5 -6.4V9.6" stroke="${XG_INK}" stroke-width="1.2"/>`
    + `<path d="M14.2 -4.5V9.7" stroke="${XG_INK}" stroke-width="2" stroke-linecap="round"/><circle cx="13" cy="2.6" r="1.6" fill="${XG_INK}"/>`
    + `<circle cx="-1" cy="-2.6" r="3.2" fill="#fff" stroke="${XG_INK}" stroke-width="1.5"/><path d="M-3.6 -4.4Q-6.6 -2.4 -5.2 1.4" fill="none" stroke="${XG_INK}" stroke-width="2.6" stroke-linecap="round"/><circle cx="1.8" cy="-2.4" r=".9" fill="${XG_INK}"/>`,
};
const xgStamp = (k, x, y, s = 1, r = 0, o = .9) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})" opacity="${o}">${XG_RING}${XG_STAMP[k]}</g>`;
const xgStampSvg = k => `<svg viewBox="-20 -20 40 40" aria-hidden="true">${xgStamp(k, 0, 0)}</svg>`;
// 金色吊飾（集滿的禮物）：中心 x,y、半徑 r（跟 js/xmas.js 的 xmOrn 一樣的大小算法）
function xgGoldOrn(x, y, r){
  const f = v => +v.toFixed(2), s = r / 26;
  const star = (cx, cy, R, ri) => { let p = ''; for (let i = 0; i < 10; i++){ const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? ri : R; p += (i ? 'L' : 'M') + f(cx + rr * Math.cos(a)) + ' ' + f(cy + rr * Math.sin(a)); } return p + 'Z'; };
  return `<g transform="translate(${f(x - 50 * s)} ${f(y - 56 * s)}) scale(${f(s)})">`
    + `<rect x="43" y="22" width="14" height="8" rx="3" fill="#e9b949" ${xgSt('#a8741c', 2)}/>`
    + `<circle cx="50" cy="56" r="27" fill="#ffd23c" ${xgSt('#b8800e', 2.6)}/><circle cx="56" cy="62" r="20" fill="#f2b000" opacity=".45"/>`
    + `<path d="M25 52q25 10 50 0" fill="none" ${xgSt('#fff3b8', 3)} opacity=".8"/>`
    + `<path d="${star(50, 60, 11, 5)}" fill="#fffbe6" ${xgSt('#e0a400', 1.6)}/>`
    + `<path d="M34 41q6-8 14-9" fill="none" ${xgSt('#fff', 3)} opacity=".85"/>`
    + [[20, 32], [82, 34], [80, 80]].map(([a, b]) => `<path d="${star(a, b, 4.5, 1.8)}" fill="#ffe680"/>`).join('') + '</g>';
}
// 金色小鈴鐺（帽子・配件）：紅緞帶蝴蝶結＋金鈴鐺
const XG_BELL_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="24 20 52 70">`
  + `<path d="M50 30C38 22 28 24 28 32c0 7 12 7 22 2z" fill="#e2483d" ${xgSt('#b8322b', 2)}/><path d="M50 30C62 22 72 24 72 32c0 7-12 7-22 2z" fill="#e2483d" ${xgSt('#b8322b', 2)}/>`
  + `<path d="M47 34l-7 14 6-2 4 5zM53 34l7 14-6-2-4 5z" fill="#d63c33" ${xgSt('#b8322b', 1.8)}/>`
  + `<path d="M30 78Q30 44 50 40Q70 44 70 78Q50 84 30 78z" fill="#ffd23c" ${xgSt('#b8800e', 2.6)}/><path d="M50 44Q66 48 67 76Q58 80 52 80z" fill="#f2b000" opacity=".4"/>`
  + `<path d="M28 78Q50 86 72 78" fill="none" ${xgSt('#b8800e', 3)}/><path d="M37 56q2-8 9-11" fill="none" ${xgSt('#fff', 3)} opacity=".85"/>`
  + `<circle cx="50" cy="84" r="5" fill="#e9b949" ${xgSt('#a8741c', 1.8)}/><circle cx="50" cy="33" r="5" fill="#e2483d" ${xgSt('#b8322b', 1.8)}/></svg>`;
// 蓋章本的封面（小圖示、紀念品都用這一張）：紅色本子，上面寫「薯餅的蓋章本」，薯餅和小薑餅人坐在一起
function xgCover(w = 100, title = '薯餅的蓋章本'){
  return `<svg viewBox="0 0 100 112" width="${w}" aria-hidden="true"><rect x="6" y="4" width="88" height="104" rx="8" fill="#c8434c" ${xgSt('#8f2a33', 2.2)}/><rect x="11" y="4" width="6" height="104" fill="#a8343d"/>`
    + `<rect x="22" y="13" width="64" height="20" rx="10" fill="#fff6e8"/><text x="54" y="27.5" text-anchor="middle" font-size="${title.length > 7 ? 8.4 : 10}" font-weight="800" fill="#c8434c" font-family="var(--f-head),sans-serif">${title}</text>`
    + `<image href="${SPR.sloth}" x="18" y="46" width="48" height="48"/>${xgGman(76, 78, .62, 8)}`
    + `<path d="M26 100l2.5-4 2.5 4-2.5-1.3zM80 44l2.5-4 2.5 4-2.5-1.3z" fill="#fff" opacity=".8"/></svg>`;
}
const XG_BOX = '<svg viewBox="0 0 40 40" aria-hidden="true"><rect x="7" y="16" width="26" height="18" rx="3" fill="#e8564a" stroke="#b83a33" stroke-width="2.2"/><rect x="5" y="11" width="30" height="7" rx="2.4" fill="#ff7a6b" stroke="#b83a33" stroke-width="2.2"/><path d="M20 11v23" stroke="#ffd75e" stroke-width="3.6"/><path d="M20 11c-3-6-9-5-7-1s7 1 7 1c0 0 5 3 7-1s-4-5-7 1" fill="#ffd75e" stroke="#d99a00" stroke-width="1.8" stroke-linejoin="round"/></svg>';
const XG_LOCK = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10.5" width="14" height="10" rx="2.5" fill="currentColor"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" fill="none" stroke="currentColor" stroke-width="2.2"/></svg>';
// 每個遊戲在清單上的小圖：那一個章
const xgIcon = g => xgStampSvg(g.id);

/* ---------- 存檔、日子 ---------- */
const XG_DAY = /^\d{4}-\d{2}-\d{2}$/;
function xgData(){
  const a = S.album; let x = a.xstamp;
  if (!x || typeof x !== 'object' || Array.isArray(x)) x = a.xstamp = {};
  const y = typeof xmYear === 'function' ? xmYear() : null;
  if (!Number.isInteger(x.y)) x.y = y || 0;
  if (y && x.y !== y){ Object.keys(x).forEach(k => delete x[k]); x.y = y; }   // 每年一本新的（去年的紀念品留在收納架）
  XG_GAMES.forEach(g => { x[g.id] = typeof x[g.id] === 'string' ? x[g.id].split(',').filter(t => XG_DAY.test(t)).slice(0, XG_N).join(',') : ''; });
  x.pl = typeof x.pl === 'string' ? x.pl.split(',').filter(k => XG_BY[k]).join(',') : '';
  x.full = x.full ? 1 : 0;
  if (!Number.isInteger(x.gn) || x.gn < 0) x.gn = 0;
  if (typeof x.gd !== 'string' || !(x.gd === '' || XG_DAY.test(x.gd))) x.gd = '';
  return x;
}
const xgPass = (x, id) => (x[id] ? x[id].split(',') : []);
const xgStamps = x => XG_GAMES.reduce((n, g) => n + xgPass(x, g.id).length, 0);
// 這個遊戲解鎖了沒：市集開著，而且到了那一天（1/1、1/2 收攤前都算解鎖了）
function xgOpen(g){
  if (typeof xmState === 'undefined' || !xmState) return false;
  const md = todayStr().slice(5);
  return md < '12-01' || md >= g.day;
}
const xgReady = g => xgOpen(g) && !!XG_PLAY[g.id];
// 第 k 關（0～3）現在：'done' 過了（可以重玩）、'open' 可以玩、'tmr' 明天打開、'wait' 前面還沒過
function xgLevel(x, g, k){
  const p = xgPass(x, g.id);
  if (k < p.length) return 'done';
  if (k > p.length) return 'wait';
  return k === 0 || p[p.length - 1] < todayStr() ? 'open' : 'tmr';
}
const xgNew = (x, g) => xgReady(g) && !x.pl.split(',').includes(g.id);
const xgDayTxt = md => `${+md.slice(0, 2)} 月 ${+md.slice(3)} 日打開`;
// 兩台裝置合在一起（js/account.js 的 mergeSave 會叫；ma 是雲端那份的 album，ga 是這台的）：同一年的取過關比較多的那一個遊戲、找到比較多次的
function xgMerge(ma, ga){
  const g = ga && ga.xstamp; if (!g || typeof g !== 'object' || Array.isArray(g)) return;
  const m = ma.xstamp && typeof ma.xstamp === 'object' && !Array.isArray(ma.xstamp) ? ma.xstamp : null;
  if (!m || !(m.y >= g.y)){ ma.xstamp = JSON.parse(JSON.stringify(g)); return; }
  if (m.y !== g.y) return;
  XG_GAMES.forEach(({id}) => { const a = String(m[id] || ''), b = String(g[id] || ''); if (b.split(',').filter(Boolean).length > a.split(',').filter(Boolean).length) m[id] = b; });
  m.pl = [...new Set([...String(m.pl || '').split(','), ...String(g.pl || '').split(',')].filter(Boolean))].join(',');
  if (g.full) m.full = 1;
  if ((g.gn || 0) > (m.gn || 0)){ m.gn = g.gn; m.gd = g.gd || m.gd; }
}

/* ---------- 過關、蓋章、蓋滿的禮物 ---------- */
// 過了第 k 關：回傳 {stamp: 這次蓋了新的章, full: 這次蓋滿}
function xgWin(g, k){
  const x = xgData(), p = xgPass(x, g.id);
  if (xgLevel(x, g, k) !== 'open' || k !== p.length) return {stamp: false, full: false};
  p.push(todayStr()); x[g.id] = p.join(',');
  let full = false;
  if (xgStamps(x) >= XG_GAMES.length * XG_N && !x.full){ x.full = 1; full = true; xgGift(x); }
  save();
  return {stamp: true, full};
}
const xgBookId = y => 'xbook' + String(y).slice(-2);
// 紀念品：那一年的蓋章本（收納架的「節日的」那一排，每一間都能擺）。沒有的不列出來（不給還沒集滿的人看到一個灰的）
function xgBookFurn(y){
  const id = xgBookId(y);
  if (!FURN[id]) FURN[id] = {room: 'living', name: `${y} 薯餅的蓋章本`, vb: [100, 112], w: 9, xbook: y, svg: () => xgCover(100, '薯餅的蓋章本').replace(/^<svg[^>]*>|<\/svg>$/g, '')};
  if (FURN_OWN[id]) FURN[id].season = 'xstamp';
  return id;
}
if (typeof TRAY_SEASON !== 'undefined') TRAY_SEASON.xstamp = '蓋章本';
Object.keys(FURN_OWN).filter(id => /^xbook\d\d$/.test(id)).forEach(id => xgBookFurn(2000 + +id.slice(5)));
function xgGift(x){
  const y = x.y || +todayStr().slice(0, 4), id = xgBookFurn(y);
  FURN_OWN[id] = 1; xgBookFurn(y); if (typeof newFurnAdd === 'function') newFurnAdd(id);
  if (typeof xmData === 'function'){ const t = xmData(); if (t.p.length < XM_SLOTS) t.p.push('gold'); }   // 金色吊飾拿在手上，到大聖誕樹掛
  if (typeof lookGet === 'function' && LOOK_ITEMS['hat.gbell']) lookGet('hat.gbell');
  if (typeof mailCheck === 'function') try { mailCheck(false); } catch (e) { console.info('[xgame] 謝謝信下次打開再寄', e); }
  if (typeof renderTray === 'function') try { renderTray(); } catch (e) {}
  if (typeof renderHud === 'function') try { renderHud(); } catch (e) {}
}
// 謝謝信：蓋滿那一刻才寄（js/mail.js 的 xstamp 有 gate，看 S.album.xstamp.full）

/* ---------- 金色吊飾：大聖誕樹上跟其他吊飾一樣佔一格；吊飾攤不賣 ---------- */
if (typeof XM_ORN_N !== 'undefined'){
  XM_ORN_N.gold = '金色吊飾';
  const prev = xmOrn; xmOrn = function(k, x, y, r){ return k === 'gold' ? xgGoldOrn(x, y, r * 1.15) : prev.apply(this, arguments); };
}
/* ---------- 金色小鈴鐺：帽子・配件，九隻照星星髮夾的位置夾在一邊；不賣、扭蛋不出 ---------- */
if (typeof LOOK_ITEMS !== 'undefined'){
  HATS.push(['gbell', '金色小鈴鐺', null]);
  LOOK_ITEMS['hat.gbell'] = {kind: 'hat', id: 'gbell', name: '金色小鈴鐺', price: null, xm: false, st: true};
  LOOKS.ACCESSORY_SVG.gbell = XG_BELL_SVG;
  // 戴在星星髮夾的位置：每隻娃娃都照髮夾的微調（髮夾沒有自己的微調時照蝴蝶結，跟 accTune 一樣）
  LOOKS.ACCESSORY_PLACE.gbell = Object.assign({}, LOOKS.ACCESSORY_PLACE.clip, {size: LOOKS.ACCESSORY_PLACE.clip.size * .76, ay: .36});
  if (typeof LOOKS.accTune === 'function'){ const at = LOOKS.accTune; LOOKS.accTune = (d, name) => at(d, name === 'gbell' ? 'clip' : name); }
  const pl = lookLeft; lookLeft = function(){ return pl.apply(this, arguments).filter(k => !(LOOK_ITEMS[k] && LOOK_ITEMS[k].st)); };
}

/* ---------- 蓋章本 ---------- */
// 一格：蓋了的是章（每格歪一點點），沒蓋的空格；fx = 這一格剛剛蓋下去（小薑餅人跳起來「咚」）
function xgCell(g, k, on, fx){
  const r = ((XG_GAMES.indexOf(g) * 7 + k * 5) % 11) - 5;
  return `<span class="xg-c${on ? ' on' : ''}${fx ? ' xg-now' : ''}" aria-label="${g.name}第 ${k + 1} 關${on ? '，蓋好了' : ''}">${on ? `<svg viewBox="-20 -20 40 40" aria-hidden="true">${xgStamp(g.id, 0, 0, .95, r)}</svg>` : ''}`
    + (fx ? `<i class="xg-gm" aria-hidden="true"><svg viewBox="-30 -46 60 80">${xgGman(0, 0, 1, 0, 'hug')}<g transform="translate(0 4)"><rect x="-9" y="-4" width="18" height="10" rx="2" fill="#8a5a3c"/><rect x="-3.5" y="-13" width="7" height="10" rx="2.4" fill="#b07a4a"/><rect x="-10" y="6" width="20" height="4" rx="1" fill="${XG_INK}"/></g></svg></i>` : '') + '</span>';
}
function xgBookHTML(x, fx){
  const n = xgStamps(x);
  return `<div class="xg-book"><div class="xg-cv">${xgCover(64)}<div><b>薯餅的蓋章本</b><small>${x.y || ''} 聖誕市集・蓋了 ${n}／16 格</small>`
    + `<small>${n >= 16 ? '蓋滿了！金色吊飾、金色小鈴鐺和蓋章本都送你了' : '每個遊戲一天過一關，過一關蓋一個章。16 格蓋滿有禮物'}</small></div></div>`
    + `<div class="xg-grid">${XG_GAMES.map(g => { const p = xgPass(x, g.id).length;
      return `<div class="xg-row"><span class="xg-rn">${g.name}</span>${[0, 1, 2, 3].map(k => xgCell(g, k, k < p, fx && fx[0] === g.id && fx[1] === k)).join('')}</div>`; }).join('')}</div>`
    + (n >= 16 ? '' : `<div class="xg-gifts" aria-label="蓋滿送的禮物"><span><svg viewBox="0 0 24 24">${xgGoldOrn(12, 12.5, 8)}</svg>金色吊飾</span><span><img src="${svgSrc(XG_BELL_SVG)}" alt="">金色小鈴鐺</span><span>${xgCover(20)}蓋章本紀念品</span></div>`)
    + '</div>';
}
function xgBook(fx){
  const o = gameShell('薯餅的蓋章本', `<div class="gm-body xg-body">${xgBookHTML(xgData(), fx)}</div>`);
  o.querySelector('.gm-card').classList.add('xg-card');
  return o;
}
// 收納架的紀念品（那一年的蓋章本）：點了打開蓋滿的那一本
function xgBookKeep(y){
  const x = {y}; XG_GAMES.forEach(g => x[g.id] = ['', '', '', ''].map(() => todayStr()).join(','));
  const o = gameShell(`${y} 薯餅的蓋章本`, `<div class="gm-body xg-body">${xgBookHTML(x)}</div>`);
  o.querySelector('.gm-card').classList.add('xg-card');
}
{ const prev = typeof onFurnTap === 'function' ? onFurnTap : null;
  onFurnTap = function(it){ const f = FURN[it.id]; if (f && f.xbook && !VISIT){ xgBookKeep(f.xbook); return true; } return prev ? prev(it) : false; }; }

/* ---------- 選關（一個遊戲四關） ---------- */
function xgLevels(id){
  const g = XG_BY[id]; if (!g || !xgReady(g)) return;
  const x = xgData();
  const rows = g.lv.map((t, k) => {
    const s = xgLevel(x, g, k);
    const btn = s === 'done' ? `<button class="btn sm" data-xgl="${k}">再玩</button>` : s === 'open' ? `<button class="btn y sm" data-xgl="${k}">玩</button>`
      : `<span class="xg-lk">${XG_LOCK}${s === 'tmr' ? '明天打開' : '還沒打開'}</span>`;
    return `<div class="xg-lv ${s}"><span class="xg-ls">${s === 'done' ? xgStampSvg(g.id) : `<b>${k + 1}</b>`}</span><span class="tx2"><b>第 ${k + 1} 關</b><small>${t}</small></span>${btn}</div>`;
  }).join('');
  const o = gameShell(g.name, `<div class="gm-body xg-body"><p class="xg-tip">${g.tip}。一天過一關，過一關蓋一個章；沒過就再試一次，不扣東西。</p><div class="xg-lvs">${rows}</div>
    <div class="row xg-ft"><button class="btn sm" data-xgbook>打開蓋章本</button></div></div>`);
  o.querySelector('.gm-card').classList.add('xg-card');
  o.addEventListener('click', e => {
    const b = e.target.closest('[data-xgl]'); if (b){ xgStart(g, +b.dataset.xgl); return; }
    if (e.target.closest('[data-xgbook]')) xgBook();
  });
}
// 開始玩第 k 關
function xgStart(g, k){
  const x = xgData();
  const st = xgLevel(x, g, k); if (st !== 'open' && st !== 'done') return;
  if (!x.pl.split(',').includes(g.id)){ x.pl = [...x.pl.split(',').filter(Boolean), g.id].join(','); save(); }
  XG_PLAY[g.id](k, (tier, line) => xgDone(g, k, tier, line));
}
// 一關玩完（過了才會叫）：給幣（照電視小遊戲），新的關卡蓋章
function xgDone(g, k, tier, line){
  const o = screen.querySelector('.over.gm'); if (!o) return;
  const r = xgWin(g, k);
  gameEnd(o, line, tier, () => xgStart(g, k));
  const end = o.querySelector('.gm-end'); if (!end) return;
  const res = end.querySelector('.gm-res');
  if (r.stamp){
    const x = xgData(), n = xgStamps(x);
    const box = document.createElement('div'); box.className = 'xg-new';
    box.innerHTML = `<div class="xg-grid one"><div class="xg-row">${[0, 1, 2, 3].map(j => xgCell(g, j, j <= k, j === k)).join('')}</div></div>`
      + `<p>${r.full ? '16 格都蓋滿了！金色吊飾、金色小鈴鐺和蓋章本都送你，薯餅也寄了一封信' : `蓋了一個${g.stamp}的章・${n}／16 格`}</p>`
      + (k < XG_N - 1 ? `<small>第 ${k + 2} 關明天打開</small>` : '');
    res.after(box);
  }
  const row = end.querySelector('.row');
  if (row){ const b = document.createElement('button'); b.className = 'btn xg-back'; b.textContent = '選關'; b.onclick = () => xgLevels(g.id); row.prepend(b); }
  if (typeof xgMenuPaint === 'function') xgMenuPaint();
}

/* ---------- 清單：電視小遊戲最上面、大聖誕樹前面 ---------- */
function xgListHTML(){
  if (typeof xmState === 'undefined' || !xmState) return '';
  const x = xgData(), n = xgStamps(x);
  const row = g => {
    if (!xgReady(g)) return `<div class="er-it xg-it box"><span class="ic">${XG_BOX}</span><span class="tx2"><b>聖誕限定的禮物盒</b><small>${xgOpen(g) ? '還在準備' : xgDayTxt(g.day)}</small></span></div>`;
    const p = xgPass(x, g.id).length, nx = p < XG_N ? xgLevel(x, g, p) : '';
    const sub = p >= XG_N ? '四關都過了，可以再玩' : nx === 'open' ? `第 ${p + 1} 關：${g.lv[p]}` : `過了 ${p} 關・第 ${p + 1} 關明天打開`;
    return `<div class="er-it xg-it"><span class="ic">${xgIcon(g)}</span><span class="tx2"><b>${g.name}<i class="xg-tag">聖誕限定</i>${xgNew(x, g) ? '<i class="xg-nw">新</i>' : ''}</b><small>${sub}</small></span><button class="btn y sm" data-xg="${g.id}">玩</button></div>`;
  };
  return `<div class="xg-list"><button class="er-it xg-it bk" data-xgbook aria-label="打開薯餅的蓋章本，蓋了 ${n} 格"><span class="ic">${xgCover(30)}</span><span class="tx2"><b>薯餅的蓋章本</b><small>蓋了 ${n}／16 格${n >= 16 ? '，蓋滿了' : '，蓋滿有禮物'}</small></span><span class="xg-open">打開</span></button>`
    + XG_GAMES.map(row).join('') + '</div>';
}
function xgMenuPaint(){
  const l = $('#sheet:not([hidden]) .xg-list'); if (!l) return;
  const d = document.createElement('div'); d.innerHTML = xgListHTML(); if (d.firstElementChild) l.replaceWith(d.firstElementChild);
}
{ const prev = gameMenu; gameMenu = function(){
    const r = prev.apply(this, arguments);
    const h = xgListHTML(), box = $('#sheet .er-box'), hi = box && box.querySelector('.er-hi');
    if (h && box) (hi || box.firstChild).insertAdjacentHTML(hi ? 'afterend' : 'beforebegin', h);
    return r;
  }; }
// 大聖誕樹前面的入口：只列聖誕小遊戲和蓋章本
function xgMenu(){
  if (VISIT || typeof xmState === 'undefined' || !xmState) return;
  openSheet(`<div class="hd">${xgCover(22)}<span>聖誕小遊戲</span></div><div class="er-box"><p class="er-hi">${typeof earnGameNote === 'function' ? earnGameNote() : ''}</p>${xgListHTML()}</div>`);
  if (typeof evOpen !== 'undefined') evOpen = false;
  if (typeof alOpen !== 'undefined') alOpen = false;
}
$('#sheet').addEventListener('click', e => {
  const b = e.target.closest('[data-xg]'); if (b){ xgLevels(b.dataset.xg); return; }
  if (e.target.closest('[data-xgbook]') && !e.target.closest('.over')) xgBook();
});
{ const prev = xmScene; xmScene = function(s){
    const r = prev.apply(this, arguments);
    if (s === 'xtree' && r && r.bar && !VISIT) r.bar = r.bar.replace(/<\/div>$/, '<button type="button" class="btn sm y xg-go" data-xgmenu aria-label="聖誕小遊戲">聖誕小遊戲</button></div>');
    return r;
  }; }
document.addEventListener('click', e => { if (e.target.closest('[data-xgmenu]')){ e.stopPropagation(); xgMenu(); } }, true);

/* ---------- 相簿：薯餅那一頁 ---------- */
{ const prev = albumPage; albumPage = function(d){
    const h = prev.apply(this, arguments);
    if (d !== 'sloth' || !S.album.met.sloth) return h;
    const x = xgData(), n = xgStamps(x); if (!n && !x.gn && !xmState) return h;
    const row = `<div class="al-sec">薯餅的蓋章本</div><div class="xg-al"><button type="button" class="xg-alb" data-xgbook aria-label="打開蓋章本">${xgCover(40)}<span><b>${x.y || ''} 聖誕市集</b><small>蓋了 ${n}／16 格</small></span></button>`
      + `${x.gn ? `<p>在市集找到小薑餅人 ${x.gn} 次</p>` : ''}</div>`;
    return h.replace('<div class="al-ft">', row + '<div class="al-ft">');
  }; }

/* ---------- 市集裡躲起來的小薑餅人 ---------- */
// 躲的地方：[在哪一間旁邊, 往右多少, 多高, 從哪一邊探出來]。每天照日子挑一個（同一天每次打開都一樣）
const XG_HIDE = [['xtree', -13, 80, 'l'], ['cafe', 31, 80, 'r'], ['station', -50, 76, 'l'], ['xgin', 16, 80, 'r'], ['bakery', -31, 80, 'l'], ['xorn', -16, 80, 'l'],
  ['ham', 31, 80, 'r'], ['xhot', -16, 80, 'l'], ['station', 50, 76, 'r'], ['xwear', 16, 80, 'r'], ['xtree', 13, 80, 'r']];
// 點到說的話（使用者還沒看過）
const XG_FOUND = ['被你找到了！', '嘿嘿，我躲得好吧？', '噓，我在看人家逛市集。', '這裡聞得到熱可可的味道。', '明天換一個地方躲喔。', '你眼睛好好喔。', '我剛剛差點被看到。'];
function xgHideDay(){ const t = todayStr(); return [...t].reduce((n, c) => n * 31 + c.charCodeAt(0) >>> 0, 7); }
function xgHideHTML(){
  if (typeof xmState === 'undefined' || !xmState || VISIT) return '';
  const h = xgHideDay(), [s, dx, y, side] = XG_HIDE[h % XG_HIDE.length], o = STW_SHOPS[s]; if (!o) return '';
  const found = xgData().gd === todayStr();
  // 探出半個身體：side 'r' 從東西的右邊探出來（左半邊藏著），'l' 反過來；頭歪向外面
  return `<button type="button" class="xg-hide ${side}${found ? ' got' : ''}" data-xghide style="${stwPx(o.cx + dx, y)};width:${(9 / STW_W * 100).toFixed(2)}%" aria-label="${found ? '小薑餅人' : '有東西在偷看'}">`
    + `<span class="xg-peek"><svg viewBox="-30 -36 60 66" aria-hidden="true">${xgGman(side === 'r' ? -6 : 6, 0, 1, side === 'r' ? 16 : -16, 'down')}</svg></span></button>`;
}
{ const prev = xmStreetHTML; xmStreetHTML = function(){ return prev.apply(this, arguments) + xgHideHTML(); }; }
let xgSaid = -1;
document.addEventListener('click', e => {
  const b = e.target.closest('[data-xghide]'); if (!b) return;
  e.stopPropagation(); e.preventDefault();
  const x = xgData(), t = todayStr(), first = x.gd !== t;
  if (first){ x.gn++; x.gd = t; save(); }
  // 第一次找到說「被你找到了！」，之後每天換一句；同一天再點就輪下一句
  xgSaid = first ? (x.gn <= 1 ? 0 : 1 + (x.gn - 2) % (XG_FOUND.length - 1)) : (xgSaid + 1) % XG_FOUND.length;
  b.classList.add('got'); b.setAttribute('aria-label', '小薑餅人');
  b.classList.remove('hop'); void b.offsetWidth; b.classList.add('hop');
  document.querySelectorAll('.xg-hsay').forEach(z => z.remove());
  const p = document.createElement('i'); p.className = 'xg-hsay'; p.textContent = XG_FOUND[xgSaid];
  b.appendChild(p); setTimeout(() => p.remove(), 2600);
  if (first) toast(`找到小薑餅人了！今年找到 ${x.gn} 次`);
}, true);
