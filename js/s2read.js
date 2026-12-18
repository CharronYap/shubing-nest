/* ================= 書房書架上的書可以讀（2026-12-19） =================
   使用者 12/19 問「購買的書可以去哪裡閱讀」：書店買的書（js/stw2.js，1203-115）只畫在書房牆上的書架，點了沒反應，書也沒有內容。
   這裡補上：
   - 書房牆上的書架（有書的時候）變成按鈕，點了打開「書架上的書」：買過的書一本一本列出來，還沒看完的寫「還沒看」，牆上的書架右上角有粉紅點。
   - 點一本打開來讀：第一頁是封面，後面 5 頁故事（《蘋果派食譜》是真的食譜），上一頁、下一頁；翻到最後一頁算看完。
   - 存檔：S.album.street.rd = [看完的書]（字串清單，跟 bks 一樣在 street 裡，不用改規則）；兩台合併取聯集（xmMerge）。
   - 去朋友家（VISIT）不能點，書架照舊只是畫。 */
const S2_TEXT = {
  moon: ['月亮每天晚上都要上班，忙到忘了吃飯。',
    '小兔子看見了，捏了一個圓圓的飯糰，想送上去給它。',
    '可是天空太高了。小兔子把飯糰放在山頂最高的石頭上，旁邊插一張紙條：「給月亮」。',
    '第二天早上，飯糰不見了，石頭上留著一點亮亮的光。',
    '從那天起，月亮每到十五就變得特別圓。小兔子說，那是吃飽了。'],
  rain: ['下雨天，郵差青蛙最開心，因為牠不用撐傘。',
    '牠把信包在荷葉裡，一跳一跳地送。',
    '蝸牛家的信要走三天才到，青蛙就陪牠慢慢走。',
    '有一封信沒有寫地址，只寫著「給喜歡下雨的人」。',
    '青蛙想了很久，最後把信送給自己。打開一看，是一張畫著彩虹的卡片。'],
  sea: ['海邊有一間小屋，屋頂是貝殼拼的。',
    '住在裡面的寄居蟹覺得房子越來越擠，決定搬家。',
    '牠試了海螺、玻璃瓶，還有一個舊茶杯，每一個都住不習慣。',
    '走著走著，牠又回到小屋，發現朋友們幫牠多蓋了一個房間。',
    '寄居蟹沒有搬家。牠在新房間放了一張床，留給來玩的朋友。'],
  cake: ['大熊第一次做蛋糕，麵粉撒得滿臉都是。',
    '蛋糕從烤箱出來的時候扁扁的，像一塊大餅乾。',
    '大熊有點難過，小松鼠卻說：「這樣剛好可以疊起來！」',
    '牠們把扁扁的蛋糕一層一層疊高，中間抹上蜂蜜。',
    '那天的下午茶，森林裡的大家都說，這是吃過最高的蛋糕。'],
  star: ['小羊睡不著，決定數星星。',
    '一顆、兩顆、三顆……數到一百的時候，有一顆星星眨了眨眼。',
    '「你數錯了，」星星說，「我剛剛換了位置。」',
    '小羊只好從頭再數，星星們笑成一團，在天上跑來跑去。',
    '數著數著，小羊睡著了。星星們說好，明天晚上再一起玩。'],
  forest: ['森林裡每天早上都有一張長長的木桌。',
    '松鼠帶來核桃，刺蝟帶來蘋果，小鳥帶來一小把莓果。',
    '有一天，新搬來的狐狸什麼都沒帶，站在旁邊不敢坐下。',
    '貓頭鷹拉開一張椅子：「先坐，吃完再說。」',
    '第二天，狐狸帶來一鍋熱湯。從那天起，桌上每天都有湯可以喝。'],
  train: ['山裡有一列很慢的火車，慢到蝴蝶可以停在車窗上。',
    '有人嫌它太慢，換坐快車走了。',
    '慢慢的火車還是照自己的速度，經過花田、經過小溪、經過一整片向日葵。',
    '坐在車上的老奶奶說，她每天都在等那片向日葵開。',
    '火車到站了，大家都下了車，可是好像都有點捨不得。'],
  snow: ['下了一整晚的雪，早上外面一片白。',
    '小狗在雪地上踩出一排腳印，回頭一看，旁邊多了一排小小的腳印。',
    '牠順著小腳印找，找到一隻躲在樹下發抖的小鳥。',
    '小狗把小鳥帶回家，放在暖爐旁邊。',
    '雪停的那天，小鳥飛走了，窗台上留著一根羽毛。'],
  garden: ['花園最角落有一朵花，從來沒有人看過它開。',
    '蜜蜂說它在害羞，蝴蝶說它在等人。',
    '小女孩每天去澆水，跟它說一件今天發生的事。',
    '說到第一百件的時候，花慢慢打開了，裡面是淡淡的紫色。',
    '原來它一直在聽故事。小女孩說，明天再說新的給你聽。'],
  map: ['閣樓的箱子裡掉出一張舊地圖，上面畫著一個大大的叉。',
    '小老鼠照著地圖走，過了橋，爬上坡，鑽過一片草叢。',
    '叉的地方是一棵老樹，樹根下埋著一個鐵盒。',
    '盒子打開，裡面只有一張紙條和一顆鈕扣。',
    '紙條寫著：「這是我小時候最喜歡的鈕扣，送給找到它的你。」小老鼠把鈕扣縫在自己的背包上。'],
  nap: ['貓咪每天中午都要找地方睡午覺。',
    '星期一睡在窗台，星期二睡在洗衣籃，星期三睡在剛曬好的棉被上。',
    '星期四，牠找了好久，都找不到喜歡的位置。',
    '最後牠鑽進一個紙箱，大小剛剛好。',
    '從那天起，那個紙箱就是牠的了，誰都不能拿去裝東西。'],
  pie: ['材料：蘋果三顆、奶油一小塊、糖兩大匙、肉桂粉一點點、派皮兩張。',
    '蘋果削皮切片，和糖、奶油一起放進鍋子，煮到軟軟亮亮的，再撒一點肉桂粉。',
    '一張派皮鋪在烤盤上，倒進蘋果，再蓋上另一張，邊邊用叉子壓緊。',
    '上面劃幾刀讓熱氣跑出來，放進烤箱，烤到金黃色。',
    '等它涼一點再切。最後一頁有人用鉛筆寫了一行字：「記得留一塊給隔壁。」'],
};
// 看完的書
function s2Read(){
  const st = stwData();
  if (!Array.isArray(st.rd)) st.rd = [];
  st.rd = st.rd.filter((id, i, a) => typeof id === 'string' && S2_BOOK_N[id] && a.indexOf(id) === i);
  return st.rd;
}
const s2Unread = () => { const rd = s2Read(); return s2Books().filter(id => !rd.includes(id)); };
const s2BookBig = b => `<svg viewBox="0 0 60 76" aria-hidden="true"><rect x="9" y="7" width="46" height="64" rx="4" fill="#00000018"/>
  <path d="M6 4h44a3 3 0 0 1 3 3v61H10a4 4 0 0 1-4-4z" fill="${b.c}" stroke="${b.d}" stroke-width="2"/><path d="M6 64a4 4 0 0 1 4-4h43" fill="none" stroke="${b.d}" stroke-width="2"/>
  <path d="M10 61h42v6H10z" fill="#fffaf0"/><rect x="15" y="16" width="30" height="20" rx="3" fill="#fffaf0" opacity=".8"/></svg>`;

// 書架上的書：買過的照書店的順序列出來
function s2ShelfOpen(){
  const own = s2Books(), rd = s2Read(), left = S2_BOOKS.length - own.length;
  const li = S2_BOOKS.filter(b => own.includes(b.id)).map(b => `<li><button type="button" class="rd-it" data-s2rd="${b.id}" aria-label="讀《${b.name}》${rd.includes(b.id) ? '' : '，還沒看'}">${s2BookIc(b)}<b>${b.name}</b>${rd.includes(b.id) ? '' : '<small class="rd-new">還沒看</small>'}</button></li>`).join('');
  openSheet(`<div class="hd">${ICON.study}<span>書架上的書</span><small class="fb-all">${own.length} / ${S2_BOOKS.length} 本</small></div>
    <div class="yd-box rd-box"><ul class="rd-l">${li}</ul>
      <p class="bk-note">${left ? `點一本打開來讀。還有 ${left} 本在街上的書店，每本 ${S2_BOOK_P} 枚幣。` : '點一本打開來讀。書店的書都買齊了。'}</p></div>`);
  evOpen = false; alOpen = false;
}
// 讀一本：pg 0 是封面，1～5 是內文
function s2BookOpen(id, pg){
  const b = S2_BOOK_N[id], T = S2_TEXT[id]; if (!b || !T) return;
  const n = T.length; pg = Math.max(0, Math.min(n, pg | 0));
  let first = false;
  if (pg === n){ const rd = s2Read(); if (!rd.includes(id)){ rd.push(id); first = true; save(); s2ShelfPaint(); } }
  const body = pg === 0
    ? `<div class="rd-cv" style="--c:${b.c};--d:${b.d}">${s2BookBig(b)}<b>${b.name}</b></div>`
    : `<p class="rd-tx">${T[pg - 1]}</p>${pg === n ? `<p class="rd-end">${first ? '看完了，放回書架上。' : '完'}</p>` : ''}`;
  openSheet(`<div class="hd">${ICON.study}<span>《${b.name}》</span></div>
    <div class="yd-box rd-book" style="--c:${b.c};--d:${b.d}">
      <div class="rd-pg">${body}</div>
      <div class="rd-nav"><button type="button" class="btn sm" data-s2pg="${pg - 1}" data-s2id="${id}" ${pg === 0 ? 'disabled' : ''}>上一頁</button>
        <span>${pg === 0 ? '封面' : `${pg} / ${n}`}</span>
        ${pg < n ? `<button type="button" class="btn sm y" data-s2pg="${pg + 1}" data-s2id="${id}">${pg === 0 ? '翻開' : '下一頁'}</button>` : '<button type="button" class="btn sm y" data-s2shelf="1">回到書架</button>'}</div></div>`);
  evOpen = false; alOpen = false;
}
document.addEventListener('click', e => {
  const t = e.target.closest && e.target.closest('#sheet [data-s2rd], #sheet [data-s2pg], #sheet [data-s2shelf]'); if (!t || VISIT) return;
  if (t.dataset.s2rd) s2BookOpen(t.dataset.s2rd, 0);
  else if (t.dataset.s2pg != null) s2BookOpen(t.dataset.s2id, +t.dataset.s2pg);
  else s2ShelfOpen();
});
// 兩台合併：看完的書取聯集
{ const prev = typeof xmMerge === 'function' ? xmMerge : null; xmMerge = function(st, g){
  if (prev) prev.apply(this, arguments);
  if (st && g && Array.isArray(g.rd)) st.rd = [...new Set([...(Array.isArray(st.rd) ? st.rd : []), ...g.rd.filter(x => S2_BOOK_N[x])])];
}; }
