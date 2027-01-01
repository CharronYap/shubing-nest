/* 小窩月曆（2026-12-05）：客廳牆上一本小月曆、本子裡也有入口。一個月一頁，左右翻，只翻到前後一年。
   - 今天用紅圈圈起來；有節日、紀念日、生日的那天畫一個小圖示；月份上面一行寫這個月的季節（跟窗外一致）
   - 點一天：那天是什麼節日、娃娃會做什麼、會送什麼；過去的日子列那天的回憶（做完的小事、明信片、花園小客人來訪照），點了打開那本
   - 日子怎麼算在 js/calday.js；這裡是畫面和節日當天的小裝飾、信
   不懲罰、不催人：錯過不補、不提醒；月曆只是看的，沒有打卡 */

const CAL_RANGE = 12;   // 往前、往後各翻幾個月
const CAL_SEASON = {1: '冬天的月份', 2: '冬天的月份', 3: '春天的月份', 4: '櫻花的月份', 5: '春天的月份', 6: '夏天的月份', 7: '夏天的月份', 8: '夏天的月份',
  9: '秋天的月份', 10: '秋天的月份', 11: '秋天的月份', 12: '冬天的月份'};
const CAL_MONTH_GIFT = {4: '櫻花花串', 7: '西瓜坐墊', 12: '小松樹、雪花窗貼、紅圍巾'};   // js/season.js 的 SEASONS，這個月第一次打開就收到
const CAL_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/><circle cx="12" cy="15" r="1.6" fill="currentColor" stroke="none"/></svg>';

/* ---------- 小圖示（24×24，扁平） ---------- */
const CAL_IC = {
  lantern: '<path d="M12 2v3" stroke="#d99a00" stroke-width="1.6"/><ellipse cx="12" cy="12.5" rx="7" ry="7.5" fill="#ff5a5a"/><path d="M12 5c-3 2-3 13 0 15M12 5c3 2 3 13 0 15" stroke="#c9302c" stroke-width="1.2" fill="none"/><rect x="9" y="19" width="6" height="2.4" rx="1" fill="#ffd75e"/>',
  sun: '<path d="M2 17h20" stroke="#8fc6ff" stroke-width="2" stroke-linecap="round"/><path d="M5 17a7 7 0 0 1 14 0z" fill="#ff9a3c"/><path d="M12 5v2.5M5.5 8l1.6 1.6M18.5 8l-1.6 1.6M2.5 13h2M19.5 13h2" stroke="#ffb020" stroke-width="1.8" stroke-linecap="round"/>',
  bowl: '<path d="M3 12h18a9 8 0 0 1-18 0z" fill="#8fc6ff"/><circle cx="8.5" cy="10.5" r="2.4" fill="#fff" stroke="#ffc2dc" stroke-width="1"/><circle cx="13" cy="9.5" r="2.4" fill="#fff" stroke="#ffc2dc" stroke-width="1"/><circle cx="16.5" cy="11" r="2" fill="#ffc2dc"/>',
  heart: '<path d="M12 20s-8-4.8-8-10.4C4 6.8 6 5 8.4 5c1.5 0 2.8.8 3.6 2 .8-1.2 2.1-2 3.6-2C18 5 20 6.8 20 9.6 20 15.2 12 20 12 20z" fill="#ff6b8a"/>',
  fool: '<rect x="4" y="6" width="16" height="12" rx="2" fill="#fff6d8" stroke="#d99a00" stroke-width="1.4"/><path d="M10 10.2a2 2 0 1 1 2.8 1.8c-.6.3-.8.7-.8 1.3M12 15.6v.1" stroke="#ff7a3c" stroke-width="1.8" stroke-linecap="round" fill="none"/>',
  card: '<rect x="3" y="6" width="18" height="13" rx="2" fill="#fff" stroke="#ff8fbf" stroke-width="1.5"/><path d="M3.5 7l8.5 6 8.5-6" stroke="#ff8fbf" stroke-width="1.5" fill="none"/><path d="M12 17.5s-3-1.8-3-3.6c0-1 .8-1.7 1.6-1.7.6 0 1.1.3 1.4.8.3-.5.8-.8 1.4-.8.8 0 1.6.7 1.6 1.7 0 1.8-3 3.6-3 3.6z" fill="#ff6b8a"/>',
  zong: '<path d="M12 3L3.5 19h17z" fill="#6cc36a"/><path d="M12 3l-3 16M12 3l3 16" stroke="#3f8f3c" stroke-width="1.2"/><path d="M6 14.5h12" stroke="#c98a5a" stroke-width="1.8"/>',
  star: '<path d="M12 3l2.5 5.6 6 .6-4.5 4.1 1.3 6-5.3-3.1-5.3 3.1 1.3-6L3.5 9.2l6-.6z" fill="#ffd75e" stroke="#e0b84a" stroke-width="1"/>',
  moon: '<circle cx="12" cy="12" r="8.5" fill="#fff3b0" stroke="#e0b84a" stroke-width="1.4"/><circle cx="9" cy="10" r="1.4" fill="#f0d27a"/><circle cx="14.5" cy="14.5" r="1.8" fill="#f0d27a"/>',
  pumpkin: '<path d="M12 5.5c0-2 1-3 2.6-3.5" stroke="#5ea33c" stroke-width="1.8" fill="none" stroke-linecap="round"/><ellipse cx="12" cy="13.5" rx="9" ry="7" fill="#ff9a3c"/><path d="M12 6.5c-2.5 2-2.5 12 0 14M12 6.5c2.5 2 2.5 12 0 14" stroke="#d9671f" stroke-width="1.2" fill="none"/><path d="M7.5 12.5l1.8-2 1.8 2zM12.9 12.5l1.8-2 1.8 2z" fill="#ffe58f"/>',
  candy: '<path d="M4 8l3 4-3 4zM20 8l-3 4 3 4z" fill="#ff8fbf"/><ellipse cx="12" cy="12" rx="5.5" ry="4.5" fill="#ff5a6e"/><path d="M9 9.5c2 1 4 3 5.5 5.5" stroke="#fff" stroke-width="1.4" fill="none"/>',
  tree: '<path d="M12 2.5L5 13h3.5L4 20h16l-4.5-7H19z" fill="#6cc36a"/><rect x="10.5" y="19.5" width="3" height="3" fill="#c98a5a"/><circle cx="9.5" cy="15.5" r="1.2" fill="#ff5a5a"/><circle cx="14" cy="12" r="1.2" fill="#ffd75e"/>',
  bell: '<path d="M12 4.5c-3.6 0-5.8 2.6-5.8 6.4v3.4L4.5 17h15l-1.7-2.7v-3.4c0-3.8-2.2-6.4-5.8-6.4z" fill="#ffd75e" stroke="#d99a00" stroke-width="1.3"/><circle cx="12" cy="18.6" r="1.8" fill="#d99a00"/><path d="M10 3.5h4" stroke="#ff5a5a" stroke-width="2" stroke-linecap="round"/>',
  fire: '<g stroke-width="1.8" stroke-linecap="round"><path d="M8 9V4M8 9l-3.5-3M8 9l3.5-3M8 9H3M8 9h5" stroke="#ff8fbf"/><path d="M16 16v-4.5M16 16l-3.2-2.8M16 16l3.2-2.8M16 16h-4.5M16 16h4.5" stroke="#ffd75e"/></g><path d="M8 21v-6" stroke="#8fc6ff" stroke-width="1.6" stroke-dasharray="1.5 1.8"/>',
  cake: '<rect x="4" y="12" width="16" height="8" rx="2" fill="#ffd8e8" stroke="#ff8fbf" stroke-width="1.3"/><path d="M4 15c2 1.6 4 1.6 6 0s4 1.6 6 0 3 1.2 4 .6" stroke="#ff8fbf" stroke-width="1.2" fill="none"/><rect x="11" y="6.5" width="2" height="5.5" rx=".8" fill="#8fc6ff"/><path d="M12 2.5c-1.4 1.4-1.4 2.8 0 3.4 1.4-.6 1.4-2 0-3.4z" fill="#ffb020"/>',
  house: '<path d="M3.5 11.5L12 4l8.5 7.5" stroke="#d9671f" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M6 10.5V20h12v-9.5" fill="#ffe7c2"/><rect x="10" y="14" width="4" height="6" rx="1" fill="#c98a5a"/><path d="M12 9.6s-1.6-1-1.6-2c0-.6.4-1 .9-1 .3 0 .6.2.7.4.1-.2.4-.4.7-.4.5 0 .9.4.9 1 0 1-1.6 2-1.6 2z" fill="#ff6b8a"/>',
  petal: `<g fill="#ffc2dc" stroke="#ff8fbf" stroke-width="1">${[0, 72, 144, 216, 288].map(a => `<ellipse cx="12" cy="7" rx="3.4" ry="4.8" transform="rotate(${a} 12 12)"/>`).join('')}</g><circle cx="12" cy="12" r="2.2" fill="#ffd75e"/>`,
  melon: '<path d="M3 9h18a9 9 0 0 1-18 0z" fill="#7ccf5a"/><path d="M5 9h14a7 7 0 0 1-14 0z" fill="#ff6b7a"/><g fill="#4a2b2b"><ellipse cx="9" cy="11.5" rx=".7" ry="1.1"/><ellipse cx="12" cy="13.5" rx=".7" ry="1.1"/><ellipse cx="15" cy="11.5" rx=".7" ry="1.1"/></g>',
  ribbon: '<circle cx="12" cy="9" r="5.5" fill="#ffd75e" stroke="#d99a00" stroke-width="1.3"/><path d="M8.5 13l-2 8 3-1.6 2 2 .8-6.6M15.5 13l2 8-3-1.6-2 2-.8-6.6" fill="#ff8fbf"/><path d="M12 6.4l.9 1.8 2 .2-1.5 1.3.4 2-1.8-1-1.8 1 .4-2-1.5-1.3 2-.2z" fill="#fff"/>',
};
const calEsc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const calIc = k => `<svg viewBox="0 0 24 24" aria-hidden="true">${CAL_IC[k] || ''}</svg>`;

/* ---------- 一年的日子：日子 → [{k, name, ic, does, gift}] ---------- */
const CAL_NEW = {
  ny: {name: '元旦', ic: 'sun', does: '薯餅寫一封新年的信；早上窗外看得到日出。'},
  lantern: {name: '元宵', ic: 'bowl', does: '蛋黃哥和彈跳豬搓湯圓；晚上窗外有花燈。'},
  val: {name: '情人節', ic: 'heart', does: '交情最好的兩隻互送愛心紙條，坐在一起看。'},
  fool: {name: '愚人節', ic: 'fool', does: '龍龍把家具的名字紙條換掉了：點家具冒出來的名字是錯的，再點一下就變回來。'},
  mom: {name: '母親節', ic: 'card', does: '娃娃們一起寫一張卡片給你，寄到信箱。'},
  duanwu: {name: '端午節', ic: 'zong', does: '貓咪老師研究粽子怎麼拆。'},
  dad: {name: '父親節', ic: 'card', does: '娃娃們一起寫一張卡片給你，寄到信箱。'},
  qixi: {name: '七夕', ic: 'star', does: '晚上窗外的星星比平常多；史努比寫一段星星的故事。'},
  hnight: {name: '萬聖夜', ic: 'candy', does: '皮蛋到每間房間敲門要糖，點牠給糖。'},
  dongzhi: {name: '冬至', ic: 'bowl', does: '大家圍著吃湯圓，薯餅吃到睡著。'},
  eve: {name: '平安夜', ic: 'bell', does: '晚上小松樹的燈會一閃一閃；隔天早上每隻娃娃的床邊多一顆小糖。'},
  nye: {name: '跨年', ic: 'fire', does: '這天晚上大家都不睡，十二點一起倒數，窗外放煙火。'},
};
const CAL_YEAR = {};
// 小窩開始的那一天：album.met 裡最早的那一天
const calFirst = () => Object.values((S.album && S.album.met) || {}).filter(v => /^\d{4}-\d\d-\d\d$/.test(v || '')).sort()[0] || '';
function calYear(y){
  const key = y + '|' + JSON.stringify(DOLL_BDAY) + '|' + JSON.stringify((S.album && S.album.met) || {});
  if (CAL_YEAR[y] && CAL_YEAR[y].key === key) return CAL_YEAR[y].map;
  const map = {}, add = (d, o) => { if (d && d.slice(0, 4) === String(y)) (map[d] = map[d] || []).push(o); };
  // 原本就有的節日（js/season.js，日子和內容照舊）
  add(calLny(y), {k: 'lny', name: '農曆新年', ic: 'lantern', does: '火腿把紅包排成一排，說要先算利息。前後兩個星期家裡掛紅燈籠、貼春字。', gift: `紅燈籠、春字貼、火腿的紅包 ${RED_ENVELOPE} 枚幣`});
  add(calMoon(y), {k: 'moon', name: '中秋節', ic: 'moon', does: '月餅少了一個，貓咪老師的嘴邊有餅屑。前後兩個星期擺月亮燈、兔子燈籠。', gift: '月亮燈、兔子燈籠'});
  add(calYmd(y, 10, 25), {k: 'hallo', name: '萬聖節', ic: 'pumpkin', does: '萬聖節到 11 月 7 日。10 月 25 日到 31 日，史努比會披著床單當幽靈。', gift: '南瓜燈'});
  add(calYmd(y, 12, 25), {k: 'xmas', name: '聖誕節', ic: 'tree', does: '12 月 20 日到 25 日，龍龍會把襪子掛在別人的床頭。'});
  // 新的節日
  Object.keys(CAL_NEW).forEach(k => add(CAL_NEW_DAY[k](y), Object.assign({k}, CAL_NEW[k])));
  // 娃娃來小窩的紀念日、小窩的生日
  const met = (S.album && S.album.met) || {}, first = calFirst(), leap = (y % 4 === 0 && y % 100) || y % 400 === 0;
  const md = s => { let m = s.slice(5); if (m === '02-29' && !leap) m = '02-28'; return `${y}-${m}`; };
  Object.entries(met).forEach(([d, s]) => {
    if (!DOLL_NAME[d] || !/^\d{4}-\d\d-\d\d$/.test(s || '')) return;
    const n = y - +s.slice(0, 4);
    if (n > 0) add(md(s), {k: 'anniv-' + d, name: `${DOLL_NAME[d]}來小窩 ${n} 年`, ic: 'ribbon', does: `${DOLL_NAME[d]}來小窩的紀念日。`, gift: '週年蛋糕（第一次才送）'});
    else if (n === 0) add(s, {k: 'met-' + d, name: `${DOLL_NAME[d]}來小窩`, ic: 'ribbon', does: `${DOLL_NAME[d]}來小窩的那一天。`});
  });
  if (first){
    const n = y - +first.slice(0, 4);
    if (n > 0) add(md(first), {k: 'home', name: `小窩的生日（${n} 歲）`, ic: 'house', does: '薯餅會寫一封信給你。'});
    else if (n === 0) add(first, {k: 'home0', name: '小窩開始的那一天', ic: 'house', does: '第一隻娃娃來小窩的那一天。'});
  }
  // 送季節裝飾的月份（四月、七月、十二月）：畫在那個月 1 號，排在節日後面
  Object.entries(CAL_MONTH_GIFT).forEach(([m, g]) => add(calYmd(y, +m, 1), {k: 'season-' + m, name: CAL_SEASON[m], ic: {4: 'petal', 7: 'melon', 12: 'tree'}[m], does: '這個月第一次打開小窩會收到季節裝飾，放在收納架。', gift: g}));
  // 娃娃的生日
  DOLLS.forEach(d => {
    const b = DOLL_BDAY[d]; if (!/^\d\d-\d\d$/.test(b || '')) return;
    add(md('0000-' + b), {k: 'bd-' + d, name: `${DOLL_NAME[d]}的生日`, ic: 'cake', does: `${DOLL_NAME[d]}穿上生日派對那套（借穿一天），大家唱生日歌；晚上牠寫一篇生日日記。`});
  });
  CAL_YEAR[y] = {key, map};
  return map;
}
const calOn = d => calYear(+d.slice(0, 4))[d] || [];

/* ---------- 過去那天的回憶 ---------- */
const calDateOf = ms => { const x = new Date(ms); return calYmd(x.getFullYear(), x.getMonth() + 1, x.getDate()); };
function calMem(d){
  const out = [];
  // 做完的小事（相簿記第一次做完那天）
  Object.entries((S.album && S.album.cards) || {}).forEach(([id, t]) => {
    if (t !== d || typeof evById !== 'function') return;
    const e = evById(id); if (!e) return;
    out.push({ic: 'ribbon', t: `${andJoin(e.d.map(x => DOLL_NAME[x]))}：${e.end}`, go: 'al:' + e.d[0]});
  });
  // 旅行寄回來的明信片
  const m = S.mail && Array.isArray(S.mail.l) ? S.mail.l : [];
  m.forEach(o => {
    if (!o || o.t !== d || typeof o.k !== 'string' || !/^[a-z]+\.pc\./.test(o.k)) return;
    let title = '一張明信片'; try { title = mailText(o.k, o).title || title; } catch (e) {}
    out.push({ic: 'card', t: title, go: 'tv'});
  });
  // 花園小客人來訪照（js/ydpic.js）
  try {
    (typeof ydPh === 'function' ? ydPh() : []).forEach(e => {
      if (!e || calDateOf(e.at) !== d) return;
      const g = typeof YD_GUESTS !== 'undefined' && YD_GUESTS[e.g];
      out.push({ic: 'star', t: `${g ? g.name : '小客人'}來花園的照片`, go: 'yd'});
    });
  } catch (e) {}
  return out.slice(0, 8);
}

/* ---------- 畫面 ---------- */
let calM = '', calSel = '';
const calMonthOf = s => s.slice(0, 7);
const calShift = (ym, n) => { const y = +ym.slice(0, 4), m = +ym.slice(5, 7) - 1 + n; return calYmd(y + Math.floor(m / 12), (m % 12 + 12) % 12 + 1, 1).slice(0, 7); };
const calSpan = ym => { const [a, b] = [todayStr().slice(0, 7), ym]; return (+b.slice(0, 4) - +a.slice(0, 4)) * 12 + (+b.slice(5, 7) - +a.slice(5, 7)); };
function calOpen(day){
  if (typeof bksShut === 'function') bksShut();
  const t = todayStr();
  calSel = day || t; calM = calMonthOf(calSel);
  calPaint();
}
function calPaint(){
  const t = todayStr(), y = +calM.slice(0, 4), m = +calM.slice(5, 7);
  const first = calDow(calYmd(y, m, 1)), days = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const sp = calSpan(calM), cells = [];
  for (let i = 0; i < first; i++) cells.push('<span class="cal-d cal-e" aria-hidden="true"></span>');
  for (let d = 1; d <= days; d++){
    const s = calYmd(y, m, d), ev = calOn(s), ic = ev.length ? calIc(ev[0].ic) : '';
    const lab = `${m} 月 ${d} 日${s === t ? '，今天' : ''}${ev.length ? '，' + ev.map(e => e.name).join('、') : ''}`;
    cells.push(`<button type="button" class="cal-d${s === t ? ' now' : ''}${s < t ? ' past' : ''}${s === calSel ? ' on' : ''}${ev.length ? ' has' : ''}${calDow(s) === 0 || calDow(s) === 6 ? ' we' : ''}" data-cald="${s}" aria-label="${lab}" aria-pressed="${s === calSel}"><b>${d}</b>${ic}</button>`);
  }
  openSheet(`<div class="hd">${CAL_ICON}<span>月曆</span></div>
    <div class="cal-body"><div class="cal-l">
    <div class="cal-top">
      <button type="button" class="cal-nav" data-calm="-1" aria-label="上個月" ${sp <= -CAL_RANGE ? 'disabled' : ''}>‹</button>
      <div class="cal-mt"><small>${CAL_SEASON[m]}</small><b>${y} 年 ${m} 月</b></div>
      <button type="button" class="cal-nav" data-calm="1" aria-label="下個月" ${sp >= CAL_RANGE ? 'disabled' : ''}>›</button>
    </div>
    <div class="cal-wk" aria-hidden="true">${'日一二三四五六'.split('').map((w, i) => `<span${i === 0 || i === 6 ? ' class="we"' : ''}>${w}</span>`).join('')}</div>
    <div class="cal-grid">${cells.join('')}</div></div>
    <div class="cal-info" aria-live="polite">${calInfo(calSel)}</div></div>
    ${calMonthOf(t) !== calM ? '<div class="ml-ft"><button type="button" class="btn sm" data-calt="1">回到今天</button></div>' : ''}`);
  const sh = $('#sheet');
  sh.classList.add('cal-sh');
  sh.querySelectorAll('[data-calm]').forEach(b => { b.onclick = () => { const n = calShift(calM, +b.dataset.calm); if (Math.abs(calSpan(n)) > CAL_RANGE) return; calM = n; calSel = calMonthOf(calSel) === n ? calSel : (calMonthOf(t) === n ? t : ''); calPaint(); }; });
  sh.querySelectorAll('[data-cald]').forEach(b => { b.onclick = () => { calSel = b.dataset.cald; calPaint(); const i = $('#sheet .cal-info'); if (i && i.scrollIntoView) try { i.scrollIntoView({block: 'nearest'}); } catch (e) {} }; });
  const tb = sh.querySelector('[data-calt]'); if (tb) tb.onclick = () => calOpen();
  sh.querySelectorAll('[data-calgo]').forEach(b => { b.onclick = () => calGo(b.dataset.calgo); });
  evOpen = false; alOpen = false;
}
function calInfo(s){
  if (!s || calMonthOf(s) !== calM) return '<p class="cal-hint">點一天看看那天有什麼。</p>';
  const t = todayStr(), ev = calOn(s), m = +s.slice(5, 7), d = +s.slice(8, 10);
  let h = `<p class="cal-day"><b>${m} 月 ${d} 日</b>${s === t ? '<small>今天</small>' : ''}</p>`;
  if (ev.length) h += ev.map(e => `<div class="cal-ev"><span class="cal-ic">${calIc(e.ic)}</span><div><b>${e.name}</b><p>${e.does}</p>${e.gift ? `<p class="cal-gift">會送：${e.gift}</p>` : ''}</div></div>`).join('');
  else if (s >= t) h += '<p class="cal-hint">這天沒有節日，娃娃們照平常過。</p>';
  if (s <= t){
    const mem = calMem(s);
    if (mem.length) h += `<p class="cal-sub">這天的回憶</p><ul class="cal-mem">${mem.map(x => `<li><button type="button" data-calgo="${x.go}"><span class="cal-ic">${calIc(x.ic)}</span><span>${calEsc(x.t)}</span></button></li>`).join('')}</ul>`;
    else if (!ev.length) h += '<p class="cal-hint">這天沒有留下回憶。</p>';
  }
  return h;
}
// 點回憶：打開那一本
function calGo(g){
  $('#sheet').hidden = true;
  if (g.startsWith('al:') && typeof openAlbum === 'function') openAlbum(g.slice(3));
  else if (g === 'tv' && typeof tvAlbumOpen === 'function') tvAlbumOpen();
  else if (g === 'yd' && typeof yardBookOpen === 'function') yardBookOpen();
}
// 別的面板打開時，把月曆的 class 拿掉（#sheet 是共用的）
{ const prev = openSheet; openSheet = function(html){ const s = $('#sheet'); if (s) s.classList.remove('cal-sh'); return prev(html); }; }

/* ---------- 客廳牆上的小月曆（不是家具：不進收納架、娃娃機、小店；每個小窩都有） ---------- */
function calWallSVG(){
  const t = todayStr(), m = +t.slice(5, 7), d = +t.slice(8, 10);
  return `<svg viewBox="0 0 40 46" aria-hidden="true"><path d="M20 1L9 9M20 1l11 8" stroke="#8a6a55" stroke-width="1.3" fill="none"/><circle cx="20" cy="1.6" r="1.4" fill="#8a6a55"/>
    <rect x="3" y="8" width="34" height="36" rx="4" fill="#fffaf0" stroke="#d8c3a8" stroke-width="1.4"/>
    <path d="M3 12a4 4 0 0 1 4-4h26a4 4 0 0 1 4 4v5H3z" fill="#ff7a7a"/>
    <text x="20" y="15.6" text-anchor="middle" font-size="7" font-weight="700" fill="#fff" font-family="var(--f-body),sans-serif">${m} 月</text>
    <text x="20" y="36" text-anchor="middle" font-size="17" font-weight="800" fill="#5a3b2e" font-family="var(--f-body),sans-serif">${d}</text>
    <g fill="#d8c3a8"><circle cx="11" cy="8" r="1.3"/><circle cx="29" cy="8" r="1.3"/></g></svg>`;
}
{ const prev = fixPaint; fixPaint = function(){
    prev();
    try {
      if (roomId !== 'living' || (VISIT && VISIT.card)) return;
      const el = document.createElement(VISIT ? 'div' : 'button');
      el.className = 'fx fx-cal'; el.innerHTML = calWallSVG();
      el.setAttribute('style', 'left:24%;width:9%;top:calc(var(--wh,52%)*.6)');   // 窗戶左下方的空牆（窗戶、房間名牌、背包掛勾都不擋）
      if (VISIT) el.setAttribute('aria-hidden', 'true');
      else { el.type = 'button'; el.setAttribute('aria-label', '月曆'); el.addEventListener('click', e => { e.stopPropagation(); calOpen(); }); }
      room.appendChild(el);
    } catch (e) { console.info('[cal] 牆上的月曆這次沒畫', e); }
  }; }

/* ---------- 本子小卡多一行「月曆」 ---------- */
{ const prev = bksOpen; bksOpen = function(){
    prev();
    const p = $('#booksPop'); if (!p || p.querySelector('[data-bks="cal"]')) return;
    p.insertAdjacentHTML('beforeend', `<button class="bks-it" data-bks="cal" role="menuitem"><span class="bks-ic">${CAL_ICON}</span><span class="bks-tx"><b>月曆</b><small>節日和紀念日</small></span></button>`);
    if (typeof bksPlace === 'function') bksPlace();
  }; }
document.addEventListener('click', e => { const it = e.target.closest && e.target.closest('#booksPop [data-bks="cal"]'); if (it) calOpen(); });

/* ---------- 信：元旦、小窩的生日、母親節、父親節、生日日記（type 'cal'，寄過的記在 S.season） ---------- */
MAIL_TITLE.cal = '{id}';
function calLetter(p){
  const y = p.y || '', all = andJoin(DOLLS.filter(d => DOLL_N[d]).map(d => DOLL_NAME[d]));
  switch (p.id){
    case 'ny': return {d: 'sloth', title: '新年快樂', body: `今天是 ${y} 年的第一天。\n早上窗外有日出，我是被叫起來看的。\n今年也請多多指教。小窩會一直在這裡，你有空就回來看看喔。`};
    case 'home': return {d: 'sloth', title: '小窩生日快樂', body: `今天是小窩的生日。\n算一算，小窩已經 ${p.n || 1} 歲了。\n謝謝你一直回來。大家今天都很開心，雖然有一半在睡覺。`};
    case 'mom': return {d: 'sloth', title: '母親節的卡片', body: `謝謝你照顧我們，每天幫我們準備點心、陪我們玩。\n母親節快樂。\n${all}`};
    case 'dad': return {d: 'sloth', title: '父親節的卡片', body: `謝謝你幫我們蓋了這個小窩，還一直把它變得更好。\n父親節快樂。\n${all}`};
    case 'bd': { const n = DOLL_NAME[p.d] || '娃娃'; return {d: DOLL_NAME[p.d] ? p.d : 'sloth', title: `${n}的生日日記`, body: `今天是我的生日。\n大家唱了生日歌，我一口氣把蠟燭吹熄了。\n今天穿了生日派對那套，明天要還回去。\n謝謝你記得。`}; }
  }
  return {d: 'sloth', title: '一封信', body: ''};
}
{ const prev = mailText; mailText = function(k, o){
    const x = mailParse(k);
    if (x.type !== 'cal') return prev(k, o);
    const r = calLetter(x.p);
    return {d: r.d, type: 'cal', title: r.title, body: r.body, zz: false};
  }; }
function calMailSend(d, q){
  const m = mailInit(), t = todayStr();
  const k = mailStamp(`${d}.cal.0#${q}`);
  m.l.unshift({k, t, r: 0, a: null, g: 0});
  mailTrim(m.l);
}
function calMailCheck(){
  if (typeof VISIT !== 'undefined' && VISIT) return;
  const t = todayStr(), y = t.slice(0, 4), h = new Date().getHours(), sent = [];
  const once = (key, fn) => { if (seasonHas(key)) return; seasonMark(key); fn(); sent.push(key); };
  if (calIs('ny', t)) once(`cal-ny-${y}`, () => calMailSend('sloth', `id=ny;y=${y}`));
  if (calIs('mom', t)) once(`cal-mom-${y}`, () => calMailSend('sloth', 'id=mom'));
  if (calIs('dad', t)) once(`cal-dad-${y}`, () => calMailSend('sloth', 'id=dad'));
  const first = calFirst();
  if (first && +y > +first.slice(0, 4) && first.slice(5) === t.slice(5)) once(`cal-home-${y}`, () => calMailSend('sloth', `id=home;n=${+y - +first.slice(0, 4)}`));
  if (h >= 20) calBdayOf(t).forEach(d => once(`cal-bd-${d}-${y}`, () => calMailSend(d, `id=bd;d=${d}`)));
  if (sent.length){ save(); if (typeof mailBadge === 'function') mailBadge(); }
}

/* ---------- 節日當天的小裝飾 ---------- */
// 窗外：元旦早上的日出、元宵晚上的花燈、七夕晚上多的星星、跨年晚上的煙火（js/paper.js 照這個 key 分開快取）
function calWinKey(night){
  const t = todayStr(), h = new Date().getHours();
  if (calIs('ny', t) && !night && h >= 5 && h < 11) return '-ny';
  if (night && calIs('lantern', t)) return '-lantern';
  if (night && calIs('qixi', t)) return '-qixi';
  if (night && (calIs('nye', t) || nyeLate())) return '-nye';   // 倒數完，煙火再放半小時
  return '';
}
function calWin(night){
  const k = calWinKey(night), clip = 'clip-path="url(#wclip)"';
  if (k === '-ny') return `<g ${clip}><circle cx="40" cy="50" r="11" fill="#ff9a3c" opacity=".95"/><g stroke="#ffb020" stroke-width="1.6" stroke-linecap="round"><path d="M40 33v-5M28 38l-3-3M52 38l3-3M23 46h-4M57 46h4"/></g></g>`;
  if (k === '-lantern') return `<g ${clip}>${[[20, 20], [40, 15], [60, 22]].map(([x, y]) => `<path d="M${x} 9v${y - 13}" stroke="#d99a00" stroke-width=".8"/><ellipse cx="${x}" cy="${y}" rx="4" ry="4.6" fill="#ff5a5a"/><ellipse cx="${x}" cy="${y}" rx="6.5" ry="7" fill="#ffd75e" opacity=".22"/>`).join('')}</g>`;
  if (k === '-qixi') return `<g ${clip} fill="#fff">${[[14, 13], [22, 21], [33, 12], [37, 25], [45, 18], [52, 11], [58, 24], [66, 15], [18, 30], [48, 31], [28, 36], [62, 34]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i % 3 ? .9 : 1.4}"/>`).join('')}<path d="M10 40C25 24 45 18 72 12" stroke="#fff" stroke-width="3" opacity=".18" fill="none"/></g>`;
  if (k === '-nye') return `<g ${clip} stroke-linecap="round">${[[22, 22, '#ff8fbf'], [50, 16, '#ffd75e'], [62, 32, '#8fc6ff']].map(([x, y, c]) => `<g stroke="${c}" stroke-width="1.4">${[0, 45, 90, 135, 180, 225, 270, 315].map(a => { const r = a * Math.PI / 180; return `<path d="M${(x + Math.cos(r) * 2.5).toFixed(1)} ${(y + Math.sin(r) * 2.5).toFixed(1)}L${(x + Math.cos(r) * 7).toFixed(1)} ${(y + Math.sin(r) * 7).toFixed(1)}"/>`; }).join('')}</g>`).join('')}</g>`;
  return '';
}
{ const prev = winSeason; winSeason = function(night, t){ return prev(night, t) + (t && t !== todayStr() ? '' : calWin(night)); }; }

// 愚人節：每件家具第一次點，名字牌寫錯的（別件家具的名字），再點一次才是對的。只在今天、只記在記憶體
const calFool = new Set();
{ const prev = furnTag; furnTag = function(it, el){
    if (!calIs('fool') || !it || !FURN[it.id] || calFool.has(it.uid)) return prev(it, el);
    calFool.add(it.uid);
    const own = Object.keys(FURN_OWN).filter(id => FURN_OWN[id] && FURN[id] && id !== it.id);
    if (!own.length) return prev(it, el);
    const fake = own[(it.uid * 7 + 3) % own.length], real = FURN[it.id].name;
    FURN[it.id].name = furnName(fake) + '？';
    try { prev(it, el); } finally { FURN[it.id].name = real; }
  }; }

// 情人節的小事做完：交情最好的那兩隻在同一間的話，第二隻跳到第一隻旁邊坐一下（只動畫面，跟小劇場的走位一樣不存位置）
function calValSit(){
  const e = typeof evById === 'function' && evById('cal-val'); if (!e || REDUCE || typeof roamHopTo !== 'function') return;
  const [a, b] = e.d, ia = items.find(i => i.kind === 'doll' && i.id === a), ib = items.find(i => i.kind === 'doll' && i.id === b);
  if (!ia || !ib) return;
  try { const [x, y] = roamPos(ia); roamHopTo(ib, x > 80 ? x - 9 : x + 9, y); } catch (err) {}
}
{ const prev = doEvent; doEvent = function(id){ const r = prev.apply(this, arguments); if (r === true && id === 'cal-val') setTimeout(calValSit, 300); return r; }; }

// 平安夜晚上：小松樹的燈一閃一閃
function calEveSync(){
  const on = calIs('eve') && typeof isNight === 'function' && isNight() && !REDUCE;
  (typeof items !== 'undefined' ? items : []).forEach(it => { if (it.kind !== 'furn' || it.id !== 'pine') return; const el = elFor(it); if (el) el.classList.toggle('cal-blink', on); });
}
// 聖誕節早上：每隻娃娃的床邊多一顆小糖（說一聲，只有一次）
function calXmasCandy(){
  const t = todayStr(), y = t.slice(0, 4);
  if (t.slice(5) !== '12-25' || VISIT || seasonHas(`cal-candy-${y}`) || new Date().getHours() < 5) return;
  seasonMark(`cal-candy-${y}`); save();
  if (typeof seasonToast === 'function') seasonToast(['早上起來，每隻娃娃的床邊都多了一顆小糖']); else toast('早上起來，每隻娃娃的床邊都多了一顆小糖');
}
// 跨年：十二點前十秒，這間醒著的娃娃一起倒數；十二點一到大家跳起來，再一隻一隻說一句
const CAL_NY_SAY = {
  sloth: '新年快樂，今年也一起慢慢過吧。', egg: '我撐到十二點了，可以躺下了嗎？', dog: '汪！新年第一個抱抱給你！',
  moodeng: '新年快樂！！今年我也最大聲！！', nyanko: '哼，本大爺勉強陪你跨年。', dino: '嘿嘿，今年第一個嚇到你的是我！',
  snoopy: '新的一年，故事從這一頁開始。', piggy: '新年快樂，今年也要好好存錢。', platy: '咦，已經是明年了嗎？',
};
const calAwake = () => items.filter(i => i.kind === 'doll' && SPR[i.id] && !(typeof asleep === 'function' && asleep(i.id)));
// 大家一起講：每隻頭上一個泡泡（say() 一次只留一個）
function calSayAll(list, text, ms){
  room.querySelectorAll('.say').forEach(e => e.remove());
  const rv = typeof RV === 'undefined' ? [] : Object.values(RV).filter(v => v.to === roomId && !v.nap).map(v => ({id: v.id, at: [v.x, v.y]}));   // 從別間來串門子的也一起
  [...list, ...rv].forEach(it => {
    if (!it.at && (!elFor(it) || getComputedStyle(elFor(it)).display === 'none')) return;
    const [x, y] = it.at || roamPos(it), o = {kind: 'doll', id: it.id, x, y, sit: null}, h = sizeOf(o)[1], b = document.createElement('div');
    b.className = 'say cal-all'; b.textContent = text;
    b.style.left = Math.max(5, Math.min(95, x)) + '%'; b.style.top = Math.max(6, roomY(y) - h - 2) + '%';
    room.appendChild(b);
    try { if (window.fontFix) fontFix(b); sayFit(b, o, h); } catch (e) {}
    setTimeout(() => b.remove(), ms);
  });
}
function calNyeHappy(){
  const L = calAwake(); if (!L.length) return;
  room.querySelectorAll('.say').forEach(e => e.remove());
  L.forEach((it, i) => setTimeout(() => { try { roamIdle(it, 'jump'); if (typeof skfxMark === 'function') skfxMark(it.id, 'spark'); } catch (e) {} }, i * 90));
  L.forEach((it, i) => setTimeout(() => { if (items.includes(it) && nyeLate() && !drag && !(typeof skitOn !== 'undefined' && skitOn)) try { roamSay(it, CAL_NY_SAY[it.id] || '新年快樂！'); } catch (e) {} }, 900 + i * 2300));
}
let calNyeSaid = -1, calNyeDone = false;
function calNyeTick(){
  if (calNyeSaid > 0 && nyeLate() && !calNyeDone){ calNyeDone = true; if (!VISIT) calNyeHappy(); return; }
  const n = new Date();
  if (n.getMonth() !== 11 || n.getDate() !== 31 || n.getHours() !== 23 || n.getMinutes() !== 59 || n.getSeconds() < 50 || VISIT || typeof roamSay !== 'function') return;
  const left = 60 - n.getSeconds(); if (left === calNyeSaid) return; calNyeSaid = left;
  calSayAll(calAwake(), String(left), 960);
}
function calTick(){
  try { calMailCheck(); calXmasCandy(); calEveSync(); } catch (e) { console.info('[cal] 這一輪跳過', e); }
}
setInterval(calTick, 60000);
setInterval(calNyeTick, 1000);
{ const prev = paintRoom; paintRoom = function(){ const r = prev.apply(this, arguments); try { calEveSync(); } catch (e) {} return r; }; }
calTick();
if (roomId === 'living') fixPaint();
