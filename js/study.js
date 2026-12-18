/* 書房（2026-12-03，使用者要的新房間）
   - 跟廚房、閣樓、陽台一樣用鑰匙開：火腿的小店賣「書房的鑰匙」40 枚（js/rooms.js 的 ROOM_KEY），跟著存檔和公開房間上雲端
     （規則 1203-16 已經收 study）。去朋友家時只看得到兩邊都有的房間。
   - 牆上固定一排掛牆書架（左邊）和一張「史努比的稿紙」（右邊，點了看小說）。窗戶照舊。
   - 史努比的小說：史努比擺在書房的日子，每天多寫一句（一天最多一句，照日期算），寫完整個故事就停。
     記在 S.album.nv = {n 寫到第幾句, d 最後寫的那一天}，跟著存檔上雲端（不加最上層欄位、不改規則）。
     朋友家的書房只看得到稿紙，點不開（小說是自己家的）。
   - 家具：高書架、寫作書桌、讀書燈、讀書椅（js/furn4.js）。
   - 史努比和蛋黃哥特別喜歡來（ROOM_FANS，串門子選到書房的機會多三倍）；書房的小事 4 件、小劇場 2 段（js/skitdata.js）。 */
const NOVEL_T = '九千公尺的晚上';
const NOVEL = [
  '那是一個黑漆漆的晚上。',
  '一架紅色的小飛機在雲上面飛。',
  '開飛機的是一隻很勇敢的狗。',
  '牠的任務是把一封信送到月亮。',
  '半路上，一陣大風把信吹走了。',
  '狗追著信，飛進一片很厚的雲。',
  '雲裡面住著一隻很會睡的鳥。',
  '鳥說：「信往東邊飛了。」說完又睡著了。',
  '東邊有一座做點心的島。',
  '島上的豬說，要拿回信，先付點心錢。',
  '狗沒有錢，只好留下來幫忙做餅乾。',
  '做到第一百片的時候，信從爐子後面飄出來。',
  '原來信也喜歡暖暖的地方。',
  '狗帶著信和一袋餅乾，再一次起飛。',
  '月亮比想像中近，大概只有兩層樓高。',
  '月亮打開信，裡面寫著：「今天也做得很好。」',
  '狗把餅乾分給月亮一半，然後回家睡覺。',
  '（全書完）',
];
const novelOf = () => { const a = S.album || (S.album = {}); if (!a.nv || typeof a.nv !== 'object' || Array.isArray(a.nv)) a.nv = {n: 0, d: ''}; a.nv.n = Math.max(0, Math.min(NOVEL.length, Number.isInteger(a.nv.n) ? a.nv.n : 0)); return a.nv; };
// 史努比今天在書房：多寫一句（一天一句）
function novelTick(){
  if (VISIT || !home.study || !DOLL_N.snoopy || typeof todayStr !== 'function') return false;
  const inStudy = Array.isArray(home.study.items) && home.study.items.some(i => i && i.kind === 'doll' && i.id === 'snoopy');
  const nv = novelOf(), t = todayStr();
  if (!inStudy || nv.d === t || nv.n >= NOVEL.length) return false;
  nv.n++; nv.d = t; save();
  if (roomId === 'study') { toast(nv.n >= NOVEL.length ? '史努比的小說寫完了！' : '史努比的小說多寫了一句'); stPaintBoard(); }
  return true;
}
setInterval(novelTick, 30000);
setTimeout(novelTick, 3000);

/* 牆上的擺設（畫在家具後面，拍照一起畫進去；稿紙上的紅點是給人點的，拍照不畫） */
const stPz = (m, k) => (window.PAPER && typeof window.PAPER.paperize === 'function' ? window.PAPER.paperize(m, k, true) : m);
const ST_FIX = {
  shelf: () => `<svg viewBox="0 0 120 64"><rect x="2" y="24" width="116" height="6" rx="2" fill="#c98f56" stroke="#9a6431" stroke-width="1.800"/>
    <rect x="2" y="56" width="116" height="6" rx="2" fill="#c98f56" stroke="#9a6431" stroke-width="1.800"/>
    <path d="M14 30v6M106 30v6M14 62v2M106 62v2" stroke="#9a6431" stroke-width="2.400" stroke-linecap="round"/>
    ${[[6, '#ff9cc8', '#e0609d', 18], [13, '#8fd3ef', '#4a9fd0', 20], [20, '#ffd66b', '#d99a1c', 16], [27, '#a8e0a0', '#5ea33c', 19], [34, '#fff6ea', '#e0a85a', 17], [41, '#ff9e7a', '#d9673f', 20]].map(([x, c, d, h]) => `<rect x="${x}" y="${24 - h}" width="6" height="${h}" rx="1" fill="${c}" stroke="${d}" stroke-width="1.300"/>`).join('')}
    <path d="M56 24l8-18 5 2-8 16z" fill="#8fd3ef" stroke="#4a9fd0" stroke-width="1.300" stroke-linejoin="round"/>
    <circle cx="96" cy="15" r="8" fill="#ffd66b" stroke="#d99a1c" stroke-width="1.500"/><path d="M96 9v6l4 3" fill="none" stroke="#9a6431" stroke-width="1.400" stroke-linecap="round"/>
    ${[[60, '#a8e0a0', '#5ea33c', 18], [67, '#ff9cc8', '#e0609d', 21], [74, '#8fd3ef', '#4a9fd0', 17], [81, '#ffd66b', '#d99a1c', 20]].map(([x, c, d, h]) => `<rect x="${x}" y="${56 - h}" width="6" height="${h}" rx="1" fill="${c}" stroke="${d}" stroke-width="1.300"/>`).join('')}
    <rect x="12" y="44" width="30" height="12" rx="2" fill="#fff" stroke="#cfc3ca" stroke-width="1.300"/><path d="M16 48h22M16 52h16" stroke="#cfc3ca" stroke-width="1.200"/>
    <path d="M100 56c-2-8 0-14 4-16 4 2 6 8 4 16z" fill="#a8e0a0" stroke="#5ea33c" stroke-width="1.300"/></svg>`,
  board: (n) => `<svg viewBox="0 0 50 64"><rect x="3" y="3" width="44" height="58" rx="2" fill="#fff" stroke="#cfc3ca" stroke-width="1.600"/>
    <path d="M3 3l6 4v54" fill="#f3ede6"/><rect x="18" y="0" width="14" height="7" rx="2" fill="#ffd66b" stroke="#d99a1c" stroke-width="1.200"/>
    ${Array.from({length: 7}, (_, i) => `<path d="M12 ${14 + i * 6.400}h${i < Math.min(7, Math.ceil(n / 2.6)) ? 28 - (i * 5 % 9) : 0}" stroke="#7a7fa6" stroke-width="1.400" stroke-linecap="round"/>`).join('')}
    <path d="M12 ${14 + 7 * 6.400}h28" stroke="#e8e2ea" stroke-width="1.200"/><path d="M30 55c3-3 7-3 10 0" fill="none" stroke="#e0609d" stroke-width="1.400" stroke-linecap="round"/></svg>`,
};
function stPaintBoard(){
  const b = room.querySelector('.st-board'); if (!b) return;
  const n = VISIT ? 4 : novelOf().n;
  b.innerHTML = stPz(ST_FIX.board(n), 'st-board-' + n) + (VISIT ? '' : `<i class="st-new ph-no ${novelOf().d === todayStr() ? 'on' : ''}"></i>`);
}
function stPaint(){
  if (roomId !== 'study') return;
  const mk = (tag, cls, html, style) => { const el = document.createElement(tag); el.className = 'fx ' + cls; el.innerHTML = html; el.setAttribute('style', style); room.appendChild(el); return el; };
  // 12/19 移到燈的開關下面、腰線上面（原本 top .2、寬 24%）：原本會被開關（紙雕 left 17%）蓋住左下角，手機上還被左邊一排按鈕蓋住。
  // 開關和腰線（牆高 69%）中間在手機上只有 43px，所以寬改 20%。書店買的書（js/stw2.js 的 .st-bk）跟著同一個位置
  mk('div', 'st-shelf', stPz(ST_FIX.shelf(), 'st-shelf'), 'left:22%;width:20%;top:calc(var(--wh,52%)*.5)').setAttribute('aria-hidden', 'true');
  const own = !VISIT;
  const b = mk(own ? 'button' : 'div', 'st-board', '', 'left:80%;width:11%;top:calc(var(--wh,52%)*.24)');
  if (own){ b.type = 'button'; b.setAttribute('aria-label', '史努比的小說'); b.addEventListener('click', novelOpen); } else b.setAttribute('aria-hidden', 'true');
  stPaintBoard();
}
if (typeof fixPaint === 'function'){ const fp1 = fixPaint; fixPaint = function(){ fp1.apply(this, arguments); stPaint(); }; }

/* 稿紙點開：寫到哪裡 */
function novelOpen(){
  const nv = novelOf(), done = nv.n >= NOVEL.length;
  const has = !!DOLL_N.snoopy;
  const lines = NOVEL.slice(0, nv.n).map((t, i) => `<li class="${i === nv.n - 1 && nv.d === todayStr() ? 'new' : ''}">${t}</li>`).join('');
  const tip = !has ? '史努比還沒來小窩。牠來了以後，把牠擺在書房，就會開始寫。'
    : done ? '整個故事寫完了。史努比說下一本還在想。'
    : nv.d === todayStr() ? '今天寫好一句了，明天史努比還在書房的話會再寫一句。'
    : '把史努比擺在書房，今天就會多寫一句。';
  openSheet(`<div class="hd">${ICON.study}<span>史努比的小說</span><small class="fb-all">${nv.n} / ${NOVEL.length} 句</small></div>
    <div class="yd-box nv-box"><p class="nv-t">《${NOVEL_T}》<small>作者：史努比</small></p>
      ${nv.n ? `<ol class="nv-l">${lines}</ol>` : '<p class="al-em">稿紙還是空白的。</p>'}
      <p class="bk-note">${tip}</p></div>`);
  evOpen = false; alOpen = false;
}

/* 小屋地圖上的書房（160×90） */
HM_ART.study = () => hRoomEdge(160, 90, 58) + hWin(66, 9, 26, 19)
  + hL(hR(8, 22, 40, 2.6, 1), 'wood2', .5) + hL(hAll(hR(10, 11, 4, 11, .6), hR(15, 13, 4, 9, .6), hR(20, 10, 4, 12, .6)), 'a1', .4) + hL(hAll(hR(25, 12, 4, 10, .6), hR(30, 11, 4, 11, .6)), 'a2', .4)
  + hL(hR(122, 14, 18, 24, 1), 'paper', .6) + hR(125, 19, 12, 1.2)('ink') + hR(125, 23, 10, 1.2)('ink') + hR(125, 27, 12, 1.2)('ink')
  + hL(hR(12, 30, 26, 46, 2.5), 'wood', 1.3) + hAll(hR(15, 36, 4, 10, .5), hR(20, 38, 4, 8, .5), hR(25, 35, 4, 11, .5))('a1') + hAll(hR(15, 52, 4, 10, .5), hR(20, 51, 4, 11, .5), hR(30, 53, 4, 9, .5))('a2')
  + hR(70, 66, 2.4, 10)('wood2') + hR(112, 66, 2.4, 10)('wood2') + hL(hR(66, 62, 50, 5, 2), 'wood', 1) + hL(hR(78, 52, 18, 10, 2), 'ink', .5) + hL(hR(82, 45, 10, 8, .5), 'paper', .4)
  + hR(134, 50, 1.6, 26)('wood2') + hL(hP('M126 50l4-12h10l4 12z'), 'leaf', .6) + hL(hE(135, 76, 7, 2), 'wood2', .4);

/* 書房的小事 */
EVENTS.push(
  {id: 'std-snoopy', d: ['snoopy'], when: 'study', t: '史努比在書房打字打得很大聲，說今天靈感很多。', end: '過去看，稿紙上只多了一個字：「那」。'},
  {id: 'std-egg', d: ['egg'], when: 'study', t: '蛋黃哥說要來書房讀書，翻開第一頁就睡著了。', end: '幫牠把書收好。牠說牠有在聽。'},
  {id: 'std-piggy', d: ['piggy'], when: 'study', t: '火腿跑來書房，問史努比的小說裡有沒有牠。', end: '有，就是島上那隻要收點心錢的豬。火腿很滿意。'},
  {id: 'std-dog', d: ['dog'], when: 'study', t: '皮蛋在書房找到一本有骨頭圖案的書，一直叼著不放。', end: '那本是食譜。讓牠抱著睡午覺了。'},
);
