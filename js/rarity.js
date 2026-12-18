/* 薯餅的小窩：家具等級和來源（CL-03，2026-11-28）
   等級只管扭蛋裡的家具：普通 n、特別 s、稀有 r。扭蛋生成時就固定等級和內容（js/claw.js）。
   來源是另外一回事（FUR-01 的收藏頁 js/furnbook.js 照這個分）：聯名、專屬（娃娃的專屬家具，照舊可夾可買，扭蛋裡算特別）、集齊、節日、旅行不進三個等級的池子。
   新增家具時：要放進扭蛋，就在 GRADE_IDS 裡選一級；沒寫的、可夾的家具一律算普通。 */
const GRADE_IDS = {
  r: ['bed','cakecab','minitent','boatbed','rocketbed','traincab','raincoatrack','cafebar'],   // 每個系列一件代表
  s: ['rug','eggchair','frame','puddingtable','wafflerug','picnicmat','deckchair','parasol','moonchair','telescope',
      'capsulecab','rockhorse','ferrislamp','popcorn','ticketbooth','umbrellalamp','rainbowrug','espresso','coffeetree',
      // 專屬家具（js/furn2.js 的 dollset）
      'hammock','beanbag','sliprack','trampoline','snackcab','cavetent','writedesk','podium','lilypond'],
};
const GRADE = {
  n: { name: '普通', star: 1, w: 70, sub: 3, pc: 1 },   // sub：這一級新家具都拿完了，扭蛋換成幾枚幣
  s: { name: '特別', star: 2, w: 25, sub: 5, pc: 1 },   // pc：幾片碎片拼成一件。11-29 原本特別 2、稀有 3（全拿約 80 天），
  r: { name: '稀有', star: 3, w: 5,  sub: 0, pc: 2 },   // 同一天朋友交給 Claude 決定，改成特別 1、稀有 2（全拿約 57 天，tools/claw_sim.cjs）。稀有拿完就不再生成稀有扭蛋
};
const GRADE_OF = {};
Object.entries(GRADE_IDS).forEach(([g, ids]) => ids.forEach(id => { GRADE_OF[id] = g; }));
// 夾得到的家具：不是季節的、不是湊齊才送或旅行帶回來的（gift）
// 聯名（collab，js/eggdata.js）本來就有 gift，再多擋一次（B 的交接 H-02：聯名不進三個等級的池子）
const furnClawable = id => !!FURN[id] && !FURN[id].season && !FURN[id].gift && !FURN[id].collab;
// 這件家具的等級；不在扭蛋池裡的回 null
const furnGrade = id => furnClawable(id) ? (GRADE_OF[id] || 'n') : null;
// 來源標籤：'專屬'、'集齊'、'節日'、'旅行'；一般系列和單品回 ''
function furnSrc(id){
  const f = FURN[id]; if (!f) return '';
  if (f.collab) return f.collab === 'egg' ? '蛋蛋島聯名' : '聯名';   // 蛋蛋島過關送的（js/eggdata.js，collab: 'egg'）
  if (f.season) return '節日';
  if (/^tvs_/.test(id)) return '旅行';
  if (f.buddy) return '陪伴';   // 娃娃陪伴滿幾天送的（js/buddy.js，1203-114）；也有 gift，要排在前面
  if (f.gift) return '集齊';
  const ds = typeof FURN_SERIES !== 'undefined' && FURN_SERIES.dollset;
  return ds && ds.ids.includes(id) ? '專屬' : '';
}
// 這件家具屬於哪個系列（CL-08 的系列進度用）：雲朵系列在 js/data.js 的 CLOUD_SET，其他在 FURN_SERIES；不屬於系列回 null
function furnSeries(id){
  if (typeof CLOUD_SET !== 'undefined' && CLOUD_SET.includes(id)) return {name: '雲朵系列', ids: CLOUD_SET};
  const s = typeof FURN_SERIES !== 'undefined' && Object.values(FURN_SERIES).find(x => x.ids.includes(id));
  return s ? {name: s.name, ids: s.ids} : null;
}
// 某一級還沒擁有、可以放進扭蛋的家具
const gradeLeft = g => Object.keys(FURN).filter(id => furnGrade(id) === g && !FURN_OWN[id]);

/* 家具碎片（使用者 2026-11-29 追加，CL-03 延伸）：pc 大於 1 的那一級（現在只有稀有），家具扭蛋開出來是一片碎片，集滿 GRADE.pc 片才拼成那件家具。
   片數改少時，舊存檔裡已經夠片數的碎片在讀檔時直接拼好（js/claw.js clawData），不會被丟掉。
   存檔：S.earn.claw.pc = { 家具id: 已經有幾片 }，只記還沒拼好的；拼好、或從別的地方拿到那件（例如小店買的特別家具），那一筆就拿掉。
   碎片不能換幣、不能買賣；只會從娃娃機的扭蛋開出來。 */
const furnNeed = id => (GRADE[furnGrade(id)] || GRADE.n).pc;
const furnPieces = () => (S.earn && S.earn.claw && S.earn.claw.pc) || {};
// 挑扭蛋裡放哪一件：拼到一半的先放（片數多的優先），同一件拼完再開始下一件，不會每件都散著一片
function furnPick(g, skip){
  const pool = gradeLeft(g).filter(id => !skip.has(id)); if (!pool.length) return '';
  const pc = furnPieces(), half = pool.filter(id => pc[id] > 0);
  if (!half.length) return pool[Math.floor(Math.random() * pool.length)];
  const top = Math.max(...half.map(id => pc[id]));
  const best = half.filter(id => pc[id] === top);
  return best[Math.floor(Math.random() * best.length)];
}
