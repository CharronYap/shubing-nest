/* ================= 過年小遊戲、火腿的蓋章本（2026-12-25；規格：年貨大街第一批_規格_1222.md 7-6） =================
   照聖誕小遊戲和薯餅的蓋章本（js/xgame.js）另外寫一份：
   - 三個過年限定小遊戲：包水餃（開市那天就有，js/lngdump.js）、接紅包（除夕開，第二批做）、猜燈謎（初一後第 7 天開，第三批做）。
     還沒到日子的是蓋起來的紅包，寫哪一天打開，不倒數、不提醒。入口在電視小遊戲清單上面（標「過年限定」）和燈籠架前面。
   - 每個遊戲四關，照「你自己過關的那一天」一天開一關；過了的關可以重玩、不再蓋章；沒過只是再試一次，不扣東西。
   - 火腿的蓋章本 12 格，過一關火腿抱著印章蓋一個。從遊戲清單最上面、相簿（火腿那一頁）打開。收攤以後留在相簿，不補、不提醒。
     第十二格的章畫得稍微歪一點（火腿的謝謝信說最後一格蓋歪了）。
   - 蓋滿的禮物（紀念品、金色小燈籠、火腿的謝謝信）是第三批，這一批蓋不滿，lgWin 先不記 full。
   存檔：只加 S.album.lnstamp（album 的雲端規則本來就收，不改規則；沒有巢狀陣列）
     lnstamp = {y: 初一那一年, dump/red/riddle: '過關的日子,用逗號隔開'（最多 4 個）, pl: '玩過的遊戲,用逗號隔開', full: 1 蓋滿過}
   樣式沿用 css/style.css 的 .xg-*；自己的在 .lg-*。 */
const LG_N = 4;
// 規格沒列到的字，使用者 12/25 定案（大多照聖誕小遊戲現有的句子改）
const LG_TMP = {
  menu: '過年小遊戲', box: '過年限定的紅包', wait: '還在準備', full: '蓋滿了', notFull: '蓋滿有禮物',
  dumpLv: ['2 隻娃娃，只包高麗菜', '加玉米', '有的要 2～3 顆，鴨比要最多', '5 隻排隊，每隻要的都不一樣'],
};
const LG_GAMES = [
  {id: 'dump', name: '包水餃', off: null, stamp: '水餃', lv: LG_TMP.dumpLv, tip: '點餡料放到皮上，按住捏，捏到兩條虛線中間放開，再端給牠。包得不一樣也沒關係。'},
  {id: 'red', name: '接紅包', off: -1, stamp: '紅包', lv: ['', '', '', ''], tip: ''},
  {id: 'riddle', name: '猜燈謎', off: 7, stamp: '燈籠', lv: ['', '', '', ''], tip: ''},
];   // off：初一後第幾天開（-1 是除夕），null 是開市那天
const LG_BY = Object.fromEntries(LG_GAMES.map(g => [g.id, g])), LG_ALL = LG_GAMES.length * LG_N;
const LG_PLAY = {};   // 遊戲做好了就登記在這裡：LG_PLAY.dump = (第幾關 0～3, done(成績 3～5, 結果那一行)) => …

/* ---------- 畫法：三種章、封面、抱印章的火腿、蓋起來的紅包 ---------- */
const LG_STAMP = {
  dump: `<path d="M-11.5 5.5Q-12-7.5 0-7.5T11.5 5.5Q0 10 -11.5 5.5z" fill="none" stroke="${XG_INK}" stroke-width="2.2" stroke-linejoin="round"/><path d="M-9.2-1.5q2.4 1 2.8 3.2M-5.2-5.3q2.2 1.6 2.2 4.3M0-7.2v4.6M5.2-5.3q-2.2 1.6-2.2 4.3M9.2-1.5q-2.4 1-2.8 3.2" fill="none" stroke="${XG_INK}" stroke-width="1.7" stroke-linecap="round"/>`,
  red: `<rect x="-7" y="-10.5" width="14" height="21" rx="2" fill="none" stroke="${XG_INK}" stroke-width="2.2"/><path d="M-7-5q7 6.5 14 0" fill="none" stroke="${XG_INK}" stroke-width="1.7"/><circle cy="2.8" r="3.2" fill="${XG_INK}"/>`,
  riddle: `<path d="M0-12.5v3.2" stroke="${XG_INK}" stroke-width="1.7" stroke-linecap="round"/><rect x="-4" y="-9.6" width="8" height="2.6" rx=".8" fill="${XG_INK}"/><ellipse cy="-.5" rx="9" ry="6.8" fill="none" stroke="${XG_INK}" stroke-width="2.2"/><path d="M-3-6.6q-3 6 0 12.2M3-6.6q3 6 0 12.2" fill="none" stroke="${XG_INK}" stroke-width="1.4"/><rect x="-4" y="6" width="8" height="2.6" rx=".8" fill="${XG_INK}"/><path d="M-2.2 9v3.2M0 9v4.2M2.2 9v3.2" stroke="${XG_INK}" stroke-width="1.3" stroke-linecap="round"/>`,
};
const lgStamp = (k, s = 1, r = 0) => `<svg viewBox="-20 -20 40 40" aria-hidden="true"><g transform="rotate(${r}) scale(${s})" opacity=".9">${XG_RING}${LG_STAMP[k]}</g></svg>`;
// 蓋章本的封面：紅本子、金色書背，火腿坐在一個燈籠旁邊
function lgCover(w = 100, title = '火腿的蓋章本'){
  const c = lnC(LN_FLAT, false);
  return `<svg viewBox="0 0 100 112" width="${w}" aria-hidden="true"><rect x="6" y="4" width="88" height="104" rx="8" fill="#d8433b" ${xgSt('#94272a', 2.2)}/><rect x="11" y="4" width="6" height="104" fill="#f2c14e"/>`
    + `<rect x="22" y="13" width="64" height="20" rx="10" fill="#fff6e8"/><text x="54" y="27.5" text-anchor="middle" font-size="${title.length > 7 ? 8.4 : 10}" font-weight="800" fill="#c8362f" font-family="var(--f-head),sans-serif">${title}</text>`
    + `${lnRound(77, 40, 6.2, c, '#ffb13c', false)}<image href="${SPR.piggy}" x="20" y="48" width="48" height="48"/>`
    + '<path d="M26 102h58" stroke="#f2c14e" stroke-width="2" stroke-dasharray="4 3"/></svg>';
}
// 火腿抱著印章（先用簡單的：現有的火腿照片，兩隻手圈住一個木頭印章。使用者 12/25 定案）
const lgPig = () => `<svg viewBox="-30 -46 60 80" aria-hidden="true"><image href="${SPR.piggy}" x="-27" y="-44" width="54" height="54"/>`
  + `<g transform="translate(0 6)"><rect x="-4" y="-14" width="8" height="11" rx="2.6" fill="#b07a4a"/><rect x="-11" y="-5" width="22" height="11" rx="2.4" fill="#8a5a3c"/><rect x="-12" y="6" width="24" height="4.4" rx="1.2" fill="${XG_INK}"/></g>`
  + '<path d="M-17-6Q-15 3-7 2M17-6Q15 3 7 2" fill="none" stroke="#f2a6a8" stroke-width="6.5" stroke-linecap="round"/></svg>';
// 還沒開的遊戲：蓋起來的紅包
const LG_BOX = '<svg viewBox="0 0 40 40" aria-hidden="true"><rect x="9" y="5" width="22" height="30" rx="3" fill="#d8433b" stroke="#a82a26" stroke-width="2.2"/><path d="M9 13q11 9 22 0" fill="none" stroke="#a82a26" stroke-width="2"/><circle cx="20" cy="22" r="5" fill="#f2c14e" stroke="#c9952a" stroke-width="1.6"/></svg>';

/* ---------- 存檔、日子 ---------- */
function lgData(){
  const a = S.album; let x = a.lnstamp;
  if (!lnObj(x)) x = a.lnstamp = {};
  const y = lnYear();
  if (!Number.isInteger(x.y)) x.y = y || 0;
  if (y && x.y !== y){ Object.keys(x).forEach(k => delete x[k]); x.y = y; }   // 每年一本新的
  LG_GAMES.forEach(g => { x[g.id] = typeof x[g.id] === 'string' ? x[g.id].split(',').filter(t => XG_DAY.test(t)).slice(0, LG_N).join(',') : ''; });
  x.pl = typeof x.pl === 'string' ? x.pl.split(',').filter(k => LG_BY[k]).join(',') : '';
  x.full = x.full ? 1 : 0;
  return x;
}
const lgPass = (x, id) => (x[id] ? x[id].split(',') : []);
const lgStamps = x => LG_GAMES.reduce((n, g) => n + lgPass(x, g.id).length, 0);
// 這個遊戲哪一天開（y：初一那一年）
const lgDay = (g, y) => (g.off === null ? lnOpenDay(y) : LNY_DAY[y] ? lnAdd(LNY_DAY[y], g.off) : '');
const lgIsOpen = g => { const y = lnState ? lnYear() : null; return !!y && todayStr() >= lgDay(g, y); };
const lgReady = g => lgIsOpen(g) && !!LG_PLAY[g.id];
const lgDayTxt = (g, y) => { const d = lgDay(g, y); return d ? `${lnMD(d)}打開` : ''; };
// 第 k 關（0～3）現在：'done' 過了（可以重玩）、'open' 可以玩、'tmr' 明天打開、'wait' 前面還沒過
function lgLevel(x, g, k){
  const p = lgPass(x, g.id);
  if (k < p.length) return 'done';
  if (k > p.length) return 'wait';
  return k === 0 || p[p.length - 1] < todayStr() ? 'open' : 'tmr';
}
const lgNew = (x, g) => lgReady(g) && !x.pl.split(',').includes(g.id);
// 兩台裝置合在一起（ma 是雲端那份的 album，ga 是這台的）：同一年的取過關比較多的那一個遊戲
function lgMerge(ma, ga){
  const g = ga && ga.lnstamp; if (!lnObj(g)) return;
  const m = lnObj(ma.lnstamp) ? ma.lnstamp : null;
  if (!m || !(m.y >= g.y)){ ma.lnstamp = JSON.parse(JSON.stringify(g)); return; }
  if (m.y !== g.y) return;
  const L = v => (typeof v === 'string' ? v.split(',').filter(t => XG_DAY.test(t)) : []);
  LG_GAMES.forEach(({id}) => { if (L(g[id]).length > L(m[id]).length) m[id] = g[id]; });
  m.pl = [...new Set([m.pl, g.pl].flatMap(v => (typeof v === 'string' ? v.split(',') : [])).filter(Boolean))].join(',');
  if (g.full) m.full = 1;
}
{ const prev = xgMerge; xgMerge = function(ma, ga){ const r = prev.apply(this, arguments); try { lgMerge(ma, ga); } catch (e) { console.info('[lngame] 合併跳過', e); } return r; }; }

/* ---------- 過關、蓋章 ---------- */
function lgWin(g, k){
  const x = lgData(), p = lgPass(x, g.id);
  if (lgLevel(x, g, k) !== 'open' || k !== p.length) return false;
  p.push(todayStr()); x[g.id] = p.join(',');
  save();
  return true;
}

/* ---------- 蓋章本 ---------- */
// 一格：蓋了的是章（每格歪一點點，第十二格再歪一點），沒蓋的空格；fx = 這一格剛剛蓋下去
function lgCell(g, k, on, fx){
  const i = LG_GAMES.indexOf(g) * LG_N + k, r = i === LG_ALL - 1 ? 13 : ((i * 7 + 3) % 9) - 4;
  return `<span class="xg-c${on ? ' on' : ''}${fx ? ' xg-now' : ''}" aria-label="${g.name}第 ${k + 1} 關${on ? '，蓋好了' : ''}">${on ? lgStamp(g.id, .95, r) : ''}${fx ? `<i class="xg-gm lg-pig" aria-hidden="true">${lgPig()}</i>` : ''}</span>`;
}
function lgBookHTML(x){
  const n = lgStamps(x), y = x.y, c = lnC(LN_FLAT, false);
  // 還沒開的那一排寫哪一天打開（大街收起來以後就是空格，不寫）
  const row = g => { const p = lgPass(x, g.id).length, shut = lnState && !p && !lgReady(g);
    return `<div class="xg-row"><span class="xg-rn">${g.name}${shut ? `<small class="lg-day">${lgIsOpen(g) ? LG_TMP.wait : lgDayTxt(g, y)}</small>` : ''}</span>${[0, 1, 2, 3].map(k => lgCell(g, k, k < p)).join('')}</div>`; };
  return `<div class="xg-book lg-book"><div class="xg-cv">${lgCover(64)}<div><b>火腿的蓋章本</b><small>${y || ''} 年貨大街・蓋了 ${n}／${LG_ALL} 格</small>`
    + `<small>${n >= LG_ALL ? '蓋滿了！金色小燈籠和蓋章本都送你了' : `每個遊戲一天過一關，過一關蓋一個章。${LG_ALL} 格蓋滿有禮物`}</small></div></div>`
    + `<div class="xg-grid">${LG_GAMES.map(row).join('')}</div>`
    + (n >= LG_ALL ? '' : `<div class="xg-gifts" aria-label="蓋滿送的禮物"><span><svg viewBox="0 0 24 24">${lnRound(12, 1.2, 3.1, c, '#ffd23c', false)}</svg>金色小燈籠</span><span>${lgCover(20)}蓋章本紀念品</span></div>`) + '</div>';
}
function lgBook(){
  const o = gameShell('火腿的蓋章本', `<div class="gm-body xg-body">${lgBookHTML(lgData())}</div>`);
  o.querySelector('.gm-card').classList.add('xg-card');
  return o;
}

/* ---------- 選關 ---------- */
function lgLevels(id){
  const g = LG_BY[id]; if (!g || !lgReady(g)) return;
  const x = lgData();
  const rows = g.lv.map((t, k) => {
    const s = lgLevel(x, g, k);
    const btn = s === 'done' ? `<button class="btn sm" data-lgl="${k}">再玩</button>` : s === 'open' ? `<button class="btn y sm" data-lgl="${k}">玩</button>`
      : `<span class="xg-lk">${XG_LOCK}${s === 'tmr' ? '明天打開' : '還沒打開'}</span>`;
    return `<div class="xg-lv ${s}"><span class="xg-ls">${s === 'done' ? lgStamp(g.id) : `<b>${k + 1}</b>`}</span><span class="tx2"><b>第 ${k + 1} 關</b><small>${t}</small></span>${btn}</div>`;
  }).join('');
  const o = gameShell(g.name, `<div class="gm-body xg-body"><p class="xg-tip">${g.tip}<br>每個遊戲一天過一關，過一關蓋一個章。</p><div class="xg-lvs">${rows}</div>
    <div class="row xg-ft"><button class="btn sm" data-lgbook>打開蓋章本</button></div></div>`);
  o.querySelector('.gm-card').classList.add('xg-card');
  o.addEventListener('click', e => {
    const b = e.target.closest('[data-lgl]'); if (b){ lgStart(g, +b.dataset.lgl); return; }
    if (e.target.closest('[data-lgbook]')) lgBook();
  });
}
function lgStart(g, k){
  if (!lgReady(g)){ gameClose(); return; }   // 玩到一半收攤了：不再開新的一局
  const x = lgData(), st = lgLevel(x, g, k); if (st !== 'open' && st !== 'done') return;
  if (!x.pl.split(',').includes(g.id)){ x.pl = [...x.pl.split(',').filter(Boolean), g.id].join(','); save(); }
  LG_PLAY[g.id](k, (tier, line) => lgDone(g, k, tier, line));
}
// 一關玩完：給幣（照電視小遊戲），新的關卡蓋章
function lgDone(g, k, tier, line){
  const o = screen.querySelector('.over.gm'); if (!o) return;
  const stamped = lgWin(g, k);
  gameEnd(o, line, tier, () => lgStart(g, k));
  const end = o.querySelector('.gm-end'); if (!end) return;
  if (stamped){
    const n = lgStamps(lgData()), box = document.createElement('div'); box.className = 'xg-new';
    box.innerHTML = `<div class="xg-grid one"><div class="xg-row">${[0, 1, 2, 3].map(j => lgCell(g, j, j <= k, j === k)).join('')}</div></div>`
      + `<p>蓋了一個${g.stamp}的章・${n}／${LG_ALL} 格</p>` + (k < LG_N - 1 ? `<small>第 ${k + 2} 關明天打開</small>` : '');
    end.querySelector('.gm-res').after(box);
  }
  const row = end.querySelector('.row');
  if (row){ const b = document.createElement('button'); b.className = 'btn xg-back'; b.textContent = '選關'; b.onclick = () => lgLevels(g.id); row.prepend(b); }
  lgMenuPaint();
}

/* ---------- 清單：電視小遊戲最上面、燈籠架前面 ---------- */
function lgListHTML(){
  if (!lnState) return '';
  const x = lgData(), n = lgStamps(x), y = lnYear();
  const row = g => {
    if (!lgReady(g)) return `<div class="er-it xg-it box"><span class="ic">${LG_BOX}</span><span class="tx2"><b>${LG_TMP.box}</b><small>${lgIsOpen(g) ? LG_TMP.wait : lgDayTxt(g, y)}</small></span></div>`;
    const p = lgPass(x, g.id).length, nx = p < LG_N ? lgLevel(x, g, p) : '';
    const sub = p >= LG_N ? '四關都過了，可以再玩' : nx === 'open' ? `第 ${p + 1} 關：${g.lv[p]}` : `過了 ${p} 關・第 ${p + 1} 關明天打開`;
    return `<div class="er-it xg-it"><span class="ic">${lgStamp(g.id)}</span><span class="tx2"><b>${g.name}<i class="xg-tag">過年限定</i>${lgNew(x, g) ? '<i class="xg-nw">新</i>' : ''}</b><small>${sub}</small></span><button class="btn y sm" data-lg="${g.id}">玩</button></div>`;
  };
  return `<div class="xg-list lg-list"><button class="er-it xg-it bk" data-lgbook aria-label="打開火腿的蓋章本，蓋了 ${n} 格"><span class="ic">${lgCover(30)}</span><span class="tx2"><b>火腿的蓋章本</b><small>蓋了 ${n}／${LG_ALL} 格，${n >= LG_ALL ? LG_TMP.full : LG_TMP.notFull}</small></span><span class="xg-open">打開</span></button>`
    + LG_GAMES.map(row).join('') + '</div>';
}
function lgMenuPaint(){
  const l = $('#sheet:not([hidden]) .lg-list'); if (!l) return;
  const d = document.createElement('div'); d.innerHTML = lgListHTML(); if (d.firstElementChild) l.replaceWith(d.firstElementChild);
}
{ const prev = gameMenu; gameMenu = function(){
    const r = prev.apply(this, arguments);
    const h = lgListHTML(), box = $('#sheet .er-box'), hi = box && box.querySelector('.er-hi');
    if (h && box) (hi || box.firstChild).insertAdjacentHTML(hi ? 'afterend' : 'beforebegin', h);
    return r;
  }; }
// 燈籠架前面的入口：只列過年小遊戲和蓋章本
const lgBtn = () => (VISIT ? '' : `<button type="button" class="btn sm y xg-go" data-ln="games">${LG_TMP.menu}</button>`);
function lgOpen(){
  if (VISIT || !lnState) return;
  openSheet(`<div class="hd">${lgCover(22)}<span>${LG_TMP.menu}</span></div><div class="er-box"><p class="er-hi">${typeof earnGameNote === 'function' ? earnGameNote() : ''}</p>${lgListHTML()}</div>`);
  if (typeof evOpen !== 'undefined') evOpen = false;
  if (typeof alOpen !== 'undefined') alOpen = false;
}
$('#sheet').addEventListener('click', e => {
  const b = e.target.closest('[data-lg]'); if (b){ lgLevels(b.dataset.lg); return; }
  if (e.target.closest('[data-lgbook]') && !e.target.closest('.over')) lgBook();
});

/* ---------- 相簿：火腿那一頁 ---------- */
{ const prev = albumPage; albumPage = function(d){
    const h = prev.apply(this, arguments);
    if (d !== 'piggy' || !S.album.met.piggy) return h;
    if (!lnState && !lnObj(S.album.lnstamp)) return h;   // 沒玩過、大街也沒開：不要多記一筆空的
    const x = lgData(), n = lgStamps(x); if (!n && !lnState) return h;
    return h.replace('<div class="al-ft">', `<div class="al-sec">火腿的蓋章本</div><div class="xg-al"><button type="button" class="xg-alb" data-lgbook aria-label="打開蓋章本">${lgCover(40)}<span><b>${x.y || ''} 年貨大街</b><small>蓋了 ${n}／${LG_ALL} 格</small></span></button></div><div class="al-ft">`);
  }; }
