/* 聯名旅行地點接進小窩（草稿，Claude B，2026-11-28）。目前沒有被小窩載入，只給測試用。
   放的位置：index.html 的 NEST_JS 裡 'abroad' 後面（要在 'claw'、'main' 前面：main 一載入就畫房間，那時候土產要已經在 FURN 裡）。
   照 js/abroad.js 最後那段的寫法放進 TV_PLACES / TV_CARDS / TV_LINES / TV_DUO / TV_SOUV / FURN。

   使用者 2026-11-28 決定「旅行用船票」：蛋蛋島是自己一類（tier 5、egg: 1），不算出國，也不用機票。
   - tier 5、沒有 abroad：js/travel.js 第 132 行一般出門只挑 tier <= 3、第 123 行出國只挑 abroad 的，所以接進來之後
     **在 A 把船票的出門流程寫好之前，蛋蛋島的地點不會被抽到**（安全）。
   - 船票 TV_GOODS.boat：跟機票一樣是用一次的道具（once）。價錢還沒決定（EGM_BOAT_PRICE 先寫 null），
     null 的時候這裡不放進 TV_GOODS，小店就不會賣；測試要看樣子時另外設 window.EGM_BOAT_TEST_PRICE。
   - 一趟多久：建議 24～48 小時（比出國的 48～72 短，比國內遠的 20～30 長；坐船上島）。也是 A 和使用者可以改的。
   - 回家日記 diary、土產回憶 memo 需要 js/travel.js 讀，放在 window.TV_EGG[地點]（交接 H-03）。 */
const EGM_BOAT_PRICE = null;   // ★ 待使用者決定（機票是 60）
(function () {
  if (typeof TV_PLACES === 'undefined' || typeof EGM_TRIP === 'undefined') return;
  window.TV_EGG = window.TV_EGG || {};
  Object.keys(EGM_TRIP).forEach(p => {
    if (TV_PLACES[p]) { console.warn('[collab] 旅行地點已經有了，跳過', p); return; }
    const a = EGM_TRIP[p];
    TV_PLACES[p] = {name: a.name, short: a.short, country: a.country, city: a.city, stamp: a.stamp, tier: 5, egg: 1, collab: a.collab, fav: a.fav, sv: Object.keys(a.sv), dir: `坐船去${a.country}`};
    TV_CARDS[p] = a.cards; TV_LINES[p] = a.lines; TV_DUO[p] = a.duo;
    window.TV_EGG[p] = {diary: a.diary, memo: a.memo};
    Object.keys(a.sv).forEach(k => {
      if (TV_SOUV[k]) { console.warn('[collab] 土產 id 已經有了，跳過', k); return; }
      const s = a.sv[k];
      TV_SOUV[k] = {name: s.name, unit: s.unit || '一個', from: p, vb: s.vb, w: s.w, svg: s.svg};
      FURN[tvSouvId(k)] = {room: 'tv', name: s.name, gift: 1, souv: 1, collab: a.collab, vb: s.vb, w: s.w, svg: s.svg};
    });
  });
  TV_HOURS[5] = [24, 48];
  TV_TIER_NAME[5] = '蛋蛋島';
  // 船票的圖示：跟機票同一個票根形狀，中間換成小帆船和海浪（小窩旅行用品的新風格：色塊、沒有描邊、下面一層影子）
  const price = EGM_BOAT_PRICE ?? window.EGM_BOAT_TEST_PRICE ?? null;
  if (price != null) TV_GOODS.boat = {slot: 'tool', once: 1, collab: 'egg', name: '船票', price, tip: '下一趟坐船去蛋蛋島，一兩天回來', ic: tvIc(
    '<path d="M3 9h26v5a3 3 0 0 0 0 6v5H3v-5a3 3 0 0 0 0-6z" fill="#1b2140" opacity=".2" transform="translate(0 1.5)"/><path d="M3 9h26v5a3 3 0 0 0 0 6v5H3v-5a3 3 0 0 0 0-6z" fill="#fbf6ea"/>'
    + '<path d="M21 9v16" stroke="#d9c29c" stroke-width="1.400" stroke-dasharray="2 1.800"/>'
    + '<path d="M6.500 19h11l-1.800 2.600H8.300z" fill="#ff8fb8"/><rect x="11.300" y="12" width="1" height="7" fill="#a5657f"/><path d="M12.800 12.600l3.600 5.400h-3.600z" fill="#3f9aa5"/>'
    + '<path d="M5.500 23q1.500-1 3 0t3 0 3 0 3 0" fill="none" stroke="#8fc6e6" stroke-width="1.200" stroke-linecap="round"/><rect x="23.500" y="13" width="3" height="8" rx="1" fill="#4a5596"/>')};
})();
