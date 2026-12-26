/* ================= 娃娃的小心願（2026-12-22，規格 ~/Desktop/GitHub收藏/薯餅小窩/娃娃的小心願_規格_1222.md） =================
   每天有一隻娃娃許一個小心願，頭上飄一朵雲。玩家帶牠去做那件事（都是小窩已經有的玩法），系統自己認得，完成給 HOPE_COINS 枚、相簿記一次。
   小窩的規矩：不懲罰、不催人、只加不扣。當天沒做，隔天直接換新的，前一天的不留、不提；沒有紅點數字、不跳通知。
   - 八種：shop 逛店、eat 吃喝、pal 待在一起、wear 換衣服、photo 拍照、room 換房間、cook 煮東西、adv 冒險。
   - 各玩法在自己的函式裡叫一次 hopeHit（js/food.js fedSet、js/street.js stwTake、js/wardrobe.js wear、js/photo.js photoRecord、
     js/kitchen.js kcCook、js/adv.js advEnd、js/room.js 收納架把娃娃點到這一間）。娃娃自己走到、自己去逛街、自己偷吃都不算；
     但牠已經自己到了那一間（或兩隻已經自己待在一起），玩家打開卡片時直接算完成。
   - 台詞（HOPES 的 ask、ok）照 娃娃的小心願_台詞初稿_1222.md 一字不改。12/22 使用者看過台詞；同一天照 台詞審查_1211/審查規則.md 第 7 條重看，換了 24 句（18 個心願），使用者定案。顏文字不是每隻都放（使用者：「不要每隻娃娃都放，你要看他是什麼性格」）：只有軟軟的、孩子氣的四隻用，薯餅、鴨比、皮蛋、龍龍共 7 句；蛋黃哥（懶、厭世）、貓咪老師（嘴硬）、彈跳豬（脾氣大）、史努比（作家）、火腿（愛吐槽）不用。之後新寫的句子要照那份規則、先給使用者看。
   存檔：S.album.hope = {d:'哪一天排的', w:'心願編號', x:'這次挑到的目標', ok:0|1, n:{娃娃:完成過幾個}, last:'前一次的娃娃|種類', dn:[最近 14 個完成的日子，兩台對帳用]}。
     都是字串和數字，放在相簿裡，不加最上層欄位、不用改雲端規則。舊存檔沒有這一格就當作空的。
   這個檔排在 js/homefx.js 前面（音效要包 hopeDone），要用 food、foodlog、street、stw2、kitchen、wardrobe、photo、guide 的函式和圖示，所以在它們後面。
   只做紙雕的家（資料夾 CLAUDE.md 12/19）；樣式在 css/style.css 最後面。 */
const HOPE_COINS = 5;
const HOPE_DRINKS = () => STW_DRINKS.filter(x => (typeof XM_LATTE === 'undefined' || x.id !== XM_LATTE.id) && (typeof LN_TEA === 'undefined' || x.id !== LN_TEA.id)).map(x => 'c.' + x.id);   // 咖啡店平常的五種（聖誕限定的薑餅拿鐵、過年限定的桂圓紅棗茶不算）
const HOPE_ICES = () => (typeof S2_ICE !== 'undefined' ? S2_ICE : []).filter(x => !x.m).map(x => 'i.' + x.id);                      // 冰淇淋店整年都有的六種（季節口味不算）
const HOPE_DISHES = () => Object.keys(KC_DISH).map(id => 'k.' + id);
// to：shop 店的 id；eat 一串吃飽飽的 key（'c.*' 咖啡店全部、'i.*' 冰淇淋店全部、'k.*' 廚房全部）；room 房間 id；其他種類沒有
const HOPES = {
  // 薯餅（愛發呆、好脾氣）
  'sloth.cafe':    {d: 'sloth', k: 'shop', to: 'cafe', ask: '我想去咖啡店坐一下，可以陪我去嗎？', ok: '窗邊的位子好舒服～謝謝你陪我來 (´▽`)'},
  'sloth.drink':   {d: 'sloth', k: 'eat', to: ['c.milktea', 'c.cocoa'], ask: '我剛剛發呆的時候一直想到{x}，好想喝呀～', ok: '{x}好好喝～我想留一半慢慢喝。'},
  'sloth.toast':   {d: 'sloth', k: 'eat', to: ['k.toast'], ask: '我好像聞到烤吐司的味道了，肚子有點餓耶。', ok: '吐司好香好香，我捨不得太快吃完 (˘ω˘)'},
  'sloth.balcony': {d: 'sloth', k: 'room', to: 'balcony', ask: '我想去陽台看雲，今天的雲好像很多耶。', ok: '那朵雲長得好像你喔，謝謝你帶我來。'},
  'sloth.yard':    {d: 'sloth', k: 'room', to: 'yard', ask: '我想去花園的樹下坐一下，可以嗎？', ok: '樹下好涼呀～我可以在這裡待很久。'},
  'sloth.pal':     {d: 'sloth', k: 'pal', ask: '我想跟{d}待在一起，牠在旁邊我比較好發呆。', ok: '{d}在旁邊真好，我們可以一起發呆了。'},
  'sloth.photo':   {d: 'sloth', k: 'photo', ask: '可以幫我拍一張嗎？我會盡量不要動喔。', ok: '我剛剛好像有笑耶，謝謝你幫我拍。'},
  'sloth.adv':     {d: 'sloth', k: 'adv', ask: '我想去外面的小路走走，打輸了也沒關係啦。', ok: '大家都好厲害！我有努力跟上喔 (´▽`)'},
  // 蛋黃哥（懶、厭世）
  'egg.pudding':   {d: 'egg', k: 'eat', to: ['k.pudding'], ask: '想吃布丁，可是不想自己去拿。', ok: '布丁自己送到面前了，今天還不錯。'},
  'egg.drink':     {d: 'egg', k: 'eat', to: ['c.milktea', 'c.latte'], ask: '想喝{x}，但是出門好麻煩。', ok: '{x}還滿好喝的，出門一趟好像也還好。'},
  'egg.bed':       {d: 'egg', k: 'room', to: 'bed', ask: '我想回臥室躺著，這裡太亮了。', ok: '床還是比較適合我。'},
  'egg.pal':       {d: 'egg', k: 'pal', ask: '把我放在{d}旁邊就好，牠不太會吵我。', ok: '有{d}在旁邊，躺起來比較安心。'},
  'egg.photo':     {d: 'egg', k: 'photo', ask: '要拍就拍吧，我不會動的。', ok: '把我拍得這麼懶，其實還滿像我的。'},
  'egg.wear':      {d: 'egg', k: 'wear', ask: '今天想換成{x}，你幫我穿，我懶得動。', ok: '謝謝你幫我穿好，我一點力氣都沒出。'},
  // 皮蛋（黏人、愛藏東西）
  'dog.photo':     {d: 'dog', k: 'photo', ask: '汪！我想跟你拍一張！', ok: '這張我要藏起來，誰都不給看！'},
  'dog.flower':    {d: 'dog', k: 'shop', to: 'flower', ask: '汪！帶我去花店好不好？我想聞花！', ok: '每一桶我都聞過了，最香的是你！'},
  'dog.pal':       {d: 'dog', k: 'pal', ask: '我想去找{d}玩，牠不在我旁邊！', ok: '汪！{d}，我來了，今天都不走了！'},
  'dog.dumpling':  {d: 'dog', k: 'eat', to: ['k.dumpling'], ask: '汪！我肚子餓了，想吃水餃～你陪我吃好不好？', ok: '好好吃！我偷偷藏了一顆，等一下分你 (≧▽≦)'},
  'dog.yard':      {d: 'dog', k: 'room', to: 'yard', ask: '帶我去花園好不好？我有東西藏在那裡！', ok: '還在還在，我藏的東西都還在！'},
  'dog.adv':       {d: 'dog', k: 'adv', ask: '汪！我們去小路冒險，我走最前面！', ok: '我今天很勇敢對不對？快說對！'},
  'dog.wear':      {d: 'dog', k: 'wear', ask: '我今天想換上{x}，你幫我換好不好？', ok: '好看嗎？你要一直看我喔！'},
  // 彈跳豬（脾氣大、愛鬧）
  'moodeng.bath':  {d: 'moodeng', k: 'room', to: 'bath', ask: '哼！我要去泡水，現在就要！！', ok: '水都是我的！！你可以站在旁邊看啦。'},
  'moodeng.jelly': {d: 'moodeng', k: 'eat', to: ['k.jelly'], ask: '我今天心情不好！！要吃果凍才會好！！', ok: '哼，還不錯啦，下次要兩個！！'},
  'moodeng.ice':   {d: 'moodeng', k: 'eat', to: ['i.*'], ask: '哼！我要吃{x}，不准說太冰！！', ok: '才不冰！！……好啦有一點冰。'},
  'moodeng.photo': {d: 'moodeng', k: 'photo', ask: '拍我！！要拍到我跳起來的樣子！！', ok: '哼，這張有拍到我最帥的角度。'},
  'moodeng.pal':   {d: 'moodeng', k: 'pal', ask: '叫{d}過來！！我才不是想牠，我只是很無聊！', ok: '哼，{d}來了，那我就勉強跟牠玩一下。'},
  'moodeng.yard':  {d: 'moodeng', k: 'room', to: 'yard', ask: '我要去花園跳！！房間太小了！！', ok: '草地比較好跳！！我還要再跳十下！！'},
  // 貓咪老師（貪吃、嘴硬心軟）
  'nyanko.bakery': {d: 'nyanko', k: 'shop', to: 'bakery', ask: '麵包店今天有出爐，本大爺只是剛好知道。', ok: '哼，還可以啦，下次再帶本大爺來。'},
  'nyanko.bun':    {d: 'nyanko', k: 'eat', to: ['k.bun'], ask: '本大爺肚子餓了，你該不會忘了本大爺的饅頭吧？', ok: '哼，這顆饅頭算你有心。'},
  'nyanko.any':    {d: 'nyanko', k: 'eat', to: ['c.*', 'i.*'], ask: '聽說{x}還不錯，本大爺去檢查一下。', ok: '哼，{x}還算合格，下次本大爺再來檢查。'},
  'nyanko.cook':   {d: 'nyanko', k: 'cook', ask: '今天本大爺下廚，你們有口福了。', ok: '才不是特地煮給你吃的，剛好多一份而已。'},
  'nyanko.photo':  {d: 'nyanko', k: 'photo', ask: '要拍本大爺可以，把本大爺拍威風一點。', ok: '哼，這張馬馬虎虎，可以留著。'},
  'nyanko.pal':    {d: 'nyanko', k: 'pal', ask: '{d}跑去哪了？本大爺才沒有在找牠。', ok: '哼，{d}，你坐這邊，不准亂跑。'},
  'nyanko.kitchen': {d: 'nyanko', k: 'room', to: 'kitchen', ask: '本大爺要去廚房巡一下，看看有沒有吃的。', ok: '冰箱本大爺檢查過了，還可以再多放一點。'},
  // 龍龍（調皮、活潑）
  'dino.yard':     {d: 'dino', k: 'room', to: 'yard', ask: '吼～我想去花園跑一圈！', ok: '嘿嘿，我剛剛跑了三圈喔！'},
  'dino.photo':    {d: 'dino', k: 'photo', ask: '幫我拍照！我要做一個超醜的鬼臉！', ok: '嘿嘿，這張鬼臉可以拿去嚇蛋黃哥。'},
  'dino.potato':   {d: 'dino', k: 'eat', to: ['k.potato'], ask: '吼～我聞到烤地瓜的味道了，好香好想吃！', ok: '嘿嘿，好燙可是好甜！我的手都黑黑的了 (≧∇≦)'},
  'dino.pal':      {d: 'dino', k: 'pal', ask: '我想去找{d}，我想到一個新的惡作劇！', ok: '嘿嘿，{d}還不知道我要做什麼。'},
  'dino.wear':     {d: 'dino', k: 'wear', ask: '我要換上{x}，換好就沒人認得我了！', ok: '吼～你猜我是誰？'},
  'dino.ice':      {d: 'dino', k: 'eat', to: ['i.*'], ask: '吼～我要吃{x}，要最大支的！', ok: '嘿嘿，我一口咬掉一半了！'},
  'dino.attic':    {d: 'dino', k: 'room', to: 'attic', ask: '我想去閣樓探險，上面一定有寶藏！', ok: '吼～我找到一個很棒的躲藏地點！'},
  // 史努比（愛幻想、愛演）
  'snoopy.book':   {d: 'snoopy', k: 'shop', to: 'book', ask: '王牌飛行員今天想去書店找靈感。', ok: '下一章有著落了，謝謝你陪我來。'},
  'snoopy.study':  {d: 'snoopy', k: 'room', to: 'study', ask: '我想去書房寫小說，今天有很多話想寫。', ok: '噓，我要開始寫了，寫好再唸給你聽。'},
  'snoopy.wear':   {d: 'snoopy', k: 'wear', ask: '今天這場戲需要{x}，可以幫我換上嗎？', ok: '很好，主角就該是這個樣子。'},
  'snoopy.pancake': {d: 'snoopy', k: 'eat', to: ['k.pancake'], ask: '故事寫到一半卡住了，大作家需要鬆餅才想得出來！', ok: '吃飽了才有力氣寫下一章。'},
  'snoopy.photo':  {d: 'snoopy', k: 'photo', ask: '幫我拍一張作家的照片，要放在書的封面上。', ok: '這張很有大作家的樣子，我收下了。'},
  'snoopy.adv':    {d: 'snoopy', k: 'adv', ask: '王牌飛行員準備出發，今天去小路巡邏一趟。', ok: '任務完成，這一段可以寫進小說裡。'},
  'snoopy.cafe':   {d: 'snoopy', k: 'shop', to: 'cafe', ask: '作家都在咖啡店寫稿，我也想去坐一下。', ok: '這個位子很好，故事自己跑出來了。'},
  // 火腿（愛吐槽、萬事通）
  'piggy.cook':    {d: 'piggy', k: 'cook', ask: '今天換我煮，你們等著吃就好。', ok: '我早就知道會成功，這個我很熟。'},
  'piggy.book':    {d: 'piggy', k: 'shop', to: 'book', ask: '帶我去書店，我要查一件事。', ok: '果然跟我想的一樣，這個我早就知道了。'},
  'piggy.adv':     {d: 'piggy', k: 'adv', ask: '去後面的小路打一場吧，路線我都算好了。', ok: '跟我算的差不多，下次可以打得更快。'},
  'piggy.friedrice': {d: 'piggy', k: 'eat', to: ['k.friedrice'], ask: '我想吃蛋炒飯，用剩飯炒的最好吃。', ok: '你看，剩飯也可以這麼好吃。'},
  'piggy.photo':   {d: 'piggy', k: 'photo', ask: '幫我拍一張，角度我來指定。', ok: '還可以，下次手機再拿高一點。'},
  'piggy.pal':     {d: 'piggy', k: 'pal', ask: '把我放到{d}那邊，牠一定又在做傻事。', ok: '我就知道，{d}果然需要我看著。'},
  'piggy.drink':   {d: 'piggy', k: 'eat', to: ['c.*'], ask: '我想喝{x}，今天喝這個最划算。', ok: '這杯值得這個價錢，我算過了。'},
  // 鴨比（愛玩水、慢半拍、貪吃）
  'platy.ice':     {d: 'platy', k: 'eat', to: ['i.*'], ask: '我想{x}想了好久好久，可以帶我去嗎？', ok: '好好吃喔，我吃得很慢，還沒吃完。'},
  'platy.bath':    {d: 'platy', k: 'room', to: 'bath', ask: '我想去浴室泡腳，水可以放多一點嗎？', ok: '水好舒服～我可以泡到晚上 (´・ω・`)'},
  'platy.soup':    {d: 'platy', k: 'eat', to: ['k.soup'], ask: '我一直在想玉米湯甜甜的味道，好想喝一碗～ (・ω・)', ok: '跟我想的一樣甜耶！我喝得很慢，因為捨不得喝完。'},   // 牠最喜歡的菜（js/kitchen.js 的 KC_EAT_FAV）
  'platy.any':     {d: 'platy', k: 'eat', to: ['c.*', 'k.*'], ask: '剛剛好像聞到{x}的味道，我也想嚐嚐。', ok: '原來{x}是這個味道，我記住了。'},
  'platy.pal':     {d: 'platy', k: 'pal', ask: '{d}剛剛跟我說話，我現在才想到要回牠。', ok: '{d}，我想好了，剛剛那個問題我回答你。'},
  'platy.photo':   {d: 'platy', k: 'photo', ask: '我想拍照，可以數到三再拍嗎？我比較慢。', ok: '咦，已經拍好了嗎？我才剛站好。'},
  'platy.adv':     {d: 'platy', k: 'adv', ask: '我想去池塘那條小路，我會慢慢跟上。', ok: '大家都打完了嗎？我剛剛也有幫忙喔。'},
  'platy.yard':    {d: 'platy', k: 'room', to: 'yard', ask: '我有點想念池塘的水，可以帶我去花園嗎？', ok: '池塘的水涼涼的，我的腳放進去了。'},
};
// 雲的外框（紙雕：米白的紙片，下面錯開一層深色的影子）和標題用的小雲
const HOPE_CLOUD = '<svg class="hp-cl" viewBox="0 0 44 36" aria-hidden="true"><g transform="translate(0 1.8)" opacity=".3"><path d="M11 27a8 8 0 0 1-1.200-15.900A10.500 10.500 0 0 1 30 8.300 8.500 8.500 0 0 1 34 27z" fill="#23264a"/><circle cx="8" cy="31.500" r="2.300" fill="#23264a"/></g><path d="M11 27a8 8 0 0 1-1.200-15.900A10.500 10.500 0 0 1 30 8.300 8.500 8.500 0 0 1 34 27z" fill="#fbf6ea"/><circle cx="8" cy="31.500" r="2.300" fill="#fbf6ea"/></svg>';
const HOPE_ICON = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6.500 17.500a4.500 4.500 0 0 1-.700-8.950A6 6 0 0 1 17.300 7.200 4.900 4.900 0 0 1 18.500 17.500z"/><circle cx="5" cy="20.500" r="1.500"/></svg>';
const HOPE_EAT_SHOP = {c: 'cafe', i: 'ice'};   // 吃的東西在哪間店買

/* ---------- 存檔 ---------- */
function hopeData(){
  const a = S.album = S.album || {};
  let h = a.hope;
  if (!h || typeof h !== 'object' || Array.isArray(h)) h = a.hope = {};
  for (const k of ['d', 'w', 'x', 'last']) if (typeof h[k] !== 'string') h[k] = '';
  h.ok = h.ok === 1 ? 1 : 0;
  if ('dn' in h) h.dn = Array.isArray(h.dn) ? h.dn.filter(x => typeof x === 'string').slice(-14) : [];
  if (!h.n || typeof h.n !== 'object' || Array.isArray(h.n)) h.n = {};
  for (const d of Object.keys(h.n)) if (!DOLL_NAME[d] || !Number.isInteger(h.n[d]) || h.n[d] < 0) delete h.n[d];
  return h;
}
// 今天的心願：沒有、那隻不在了、資料對不上，都是 null（不出錯）
function hopeNow(){
  if (VISIT) return null;
  const h = hopeData(); if (h.d !== todayStr() || !h.w) return null;
  const o = HOPES[h.w]; if (!o || !DOLL_N[o.d]) return null;
  if (o.k === 'eat' && !(typeof FED_FX !== 'undefined' && FED_FX[h.x])) return null;
  if (o.k === 'pal' && !DOLL_N[h.x]) return null;
  if (o.k === 'wear' && !LOOK_ITEMS[h.x]) return null;
  return {id: h.w, d: o.d, k: o.k, to: o.to, x: h.x, ok: h.ok === 1, o};
}

/* ---------- 娃娃在哪 ---------- */
const hopeRoomOf = d => RIDS.find(r => home[r] && Array.isArray(home[r].items) && home[r].items.some(i => i.kind === 'doll' && i.id === d)) || '';
// 現在看得到牠的那一間：自己走去別間串門子的（js/roam2.js 的 RV，只在記憶體）算牠走到的那一間
function hopeAt(d){
  const r = hopeRoomOf(d); if (!r) return '';
  const it = home[r].items.find(i => i.kind === 'doll' && i.id === d);
  const v = typeof RV !== 'undefined' && it ? RV[it.uid] : null;
  return v && v.from === r && RIDS.includes(v.to) ? v.to : r;
}
// 在家：家裡有、擺在某一間、沒有去旅行、沒有去朋友家過夜、沒有去逛街
const hopeHome = d => !!DOLL_N[d] && !!hopeRoomOf(d) && !dollAway(d) && !(typeof stwOut === 'function' && stwOut()[d]);
const hopeAsleep = d => typeof asleep === 'function' && asleep(d);
const hopeFurnAt = id => RIDS.find(r => home[r] && Array.isArray(home[r].items) && home[r].items.some(i => i.kind === 'furn' && i.id === id)) || '';

/* ---------- 怎麼排 ---------- */
function hopeEatList(to){
  const L = [];
  (to || []).forEach(t => { if (t === 'c.*') L.push(...HOPE_DRINKS()); else if (t === 'i.*') L.push(...HOPE_ICES()); else if (t === 'k.*') L.push(...HOPE_DISHES()); else L.push(t); });
  return L.filter((k, i) => L.indexOf(k) === i && typeof FED_FX !== 'undefined' && FED_FX[k]);
}
// 這一樣現在吃得到嗎：店裡的要幣夠（最多 2 枚）；廚房的菜要爐台和冰箱都擺著，冰箱裡有那一道，或今天還能煮
function hopeEatOk(key){
  const [src, id] = key.split('.');
  if (src === 'k'){
    if (!KC_DISH[id] || !hopeFurnAt('stove') || !hopeFurnAt('fridge')) return false;
    const k = kcData();
    return k.f.some(s => kcFood(s).dish === id) || (k.n < KC_DAY && k.f.length < KC_MAX);
  }
  if (!HOPE_EAT_SHOP[src] || !STW_SHOPS[HOPE_EAT_SHOP[src]]) return false;
  const p = typeof flPrice === 'function' ? flPrice(key) : 0;
  return p > 0 && p <= 2 && S.coins >= p;
}
function hopeWearList(d){
  if (typeof calLook === 'function' && calLook(d)) return [];   // 生日那天借穿生日派對（js/calday.js），換了也看不出來
  const l = lookOf(d), xm = typeof xmOn === 'function' && xmOn();
  return S.closet.filter((k, i, a) => {
    const it = LOOK_ITEMS[k]; if (!it || it.id === 'none' || a.indexOf(k) !== i) return false;
    if (it.xm && !xm) return false;                                   // 聖誕限定的過了期間不挑
    if (it.ln && !(typeof lnOn === 'function' && lnOn())) return false;   // 過年限定的（第二批的新衣）也一樣
    if (it.kind === 'outfit' && !OUTFIT_OK(d)) return false;
    if ((l[it.kind] || 'none') === it.id) return false;               // 牠現在就穿著
    if (it.kind === 'hat' && hatHiddenBy(l.outfit, it.id)) return false;   // 現在那套衣服會把頭頂的帽子收掉，戴了看不到
    return true;
  });
}
// 這個心願現在做得到嗎；回傳可以挑的目標（沒有目標的種類回 ['']），做不到回 []
function hopeTargets(o, homeDolls){
  const d = o.d;
  if (o.k === 'shop') return STW_SHOPS[o.to] && !STW_SHOPS[o.to].xm && !STW_SHOPS[o.to].ln ? [''] : [];
  if (o.k === 'eat') return hopeEatList(o.to).filter(hopeEatOk);
  if (o.k === 'pal'){ const r = hopeRoomOf(d); return homeDolls.filter(x => x !== d && hopeRoomOf(x) !== r); }
  if (o.k === 'wear') return hopeWearList(d);
  if (o.k === 'photo') return [''];
  if (o.k === 'room') return RIDS.includes(o.to) && home[o.to] && hopeRoomOf(d) !== o.to ? [''] : [];
  if (o.k === 'cook'){ if (!hopeFurnAt('stove')) return []; const k = kcData(); return k.n < KC_DAY && k.f.length < KC_MAX ? [''] : []; }
  if (o.k === 'adv'){ const a = S.album && S.album.mon; return a && Array.isArray(a.party) && a.party.length && (d === 'sloth' || a.lead === d || String(a.fl || '').split(',').includes('lead_' + d)) ? [''] : []; }   // 夢獸（js/mon/main.js）：已經有夢獸，而且牠可以當主角（贏過牠的道館才可以換）
  return [];
}
function hopePlan(){
  if (VISIT || (typeof nestAway !== 'undefined' && nestAway)) return;
  const h = hopeData(), today = todayStr(), fresh = h.d !== today;
  if (h.d === today && h.w) return;                 // 今天排過了。今天還沒排出來的（w 是空的）下次再試一次
  if (h.d !== today){ if (h.w && HOPES[h.w]) h.last = `${HOPES[h.w].d}|${HOPES[h.w].k}`; h.d = today; h.w = ''; h.x = ''; h.ok = 0; }
  if (!S.seed) S.seed = Math.floor(Math.random() * 1e9);
  const rnd = mulberry32(hashStr(today + 'hope') ^ S.seed);
  const ds = DOLLS.filter(hopeHome);
  const all = Object.keys(HOPES).filter(id => ds.includes(HOPES[id].d)).map(id => ({id, o: HOPES[id], t: hopeTargets(HOPES[id], ds)})).filter(c => c.t.length);
  const [ld, lk] = h.last.split('|');
  let pool = all.filter(c => c.o.d !== ld && c.o.k !== lk);
  if (!pool.length) pool = all.filter(c => c.o.d !== ld);
  if (!pool.length) pool = all.filter(c => !(c.o.d === ld && c.o.k === lk));   // 只有一隻娃娃：至少不要連兩天同一種
  if (!pool.length) pool = all;
  if (pool.length){
    const c = pool[Math.floor(rnd() * pool.length)];
    h.w = c.id; h.x = c.t[Math.floor(rnd() * c.t.length)] || '';
  }
  if (fresh || h.w) save();   // 大家都不在、排不出來：每 30 秒會再試，不要一直存檔
}

/* ---------- 畫面上的字 ---------- */
const hopeXName = n => n.k === 'eat' ? fedName(n.x) : n.k === 'wear' ? LOOK_ITEMS[n.x].name : '';
const hopeFill = (s, n) => s.replace(/\{x\}/g, hopeXName(n)).replace(/\{d\}/g, n.k === 'pal' ? DOLL_NAME[n.x] : '');
const hopeRoomName = r => ROOM_SHORT[r] || (typeof ROOM_LABEL !== 'undefined' && ROOM_LABEL[r]) || '';
const hopeEatShop = key => HOPE_EAT_SHOP[key.split('.')[0]] || '';
// 用喝的：店裡的飲料（js/food.js 的 fedDrink），加上廚房的玉米湯（fedDrink 只認店裡的，廚房的菜這裡補）
const hopeDrink = key => key === 'k.soup' || (typeof fedDrink === 'function' && fedDrink(key));
// 句尾的顏文字（例如 (´▽`)）不要從中間斷行：包成一個不換行的小段，字一個都不改。泡泡、卡片放好字之後叫
function hopeKao(el){
  try {
    const t = el && el.childNodes.length === 1 && el.firstChild.nodeType === 3 ? el.firstChild.data : '', m = t.match(/^(.*\S) (\([^()]{2,9}\))$/);
    if (!m) return;
    const k = document.createElement('span'); k.className = 'hp-kao'; k.textContent = m[2];
    el.textContent = m[1] + ' '; el.appendChild(k);
  } catch (e) { console.info('[hope]', e); }
}
// 店裡的泡泡：顏文字換成文楷後會寬一點，站在邊邊的娃娃泡泡再往裡面推一次（照 js/street.js stwSayEl 的做法，留 6px）
function hopeStwKao(){
  try {
    const b = document.querySelector('#stw .stw-say'); if (!b) return;
    hopeKao(b);
    const box = b.parentNode.getBoundingClientRect(), r = b.getBoundingClientRect(), pad = 6;
    const dx = Math.max(0, box.left + pad - r.left) - Math.max(0, r.right - (box.right - pad));
    if (dx) b.style.left = `calc(${b.style.left} + ${dx}px)`;
  } catch (e) { console.info('[hope]', e); }
}
// 小事面板那一行的短句
function hopeShort(n){
  if (n.k === 'shop') return `想去${STW_SHOPS[n.to].name}`;
  if (n.k === 'eat') return `${hopeDrink(n.x) ? '想喝' : '想吃'}${fedName(n.x)}`;
  if (n.k === 'pal') return `想跟${DOLL_NAME[n.x]}待在一起`;
  if (n.k === 'wear') return `想換上${LOOK_ITEMS[n.x].name}`;
  if (n.k === 'photo') return '想拍照';
  if (n.k === 'room') return `想去${hopeRoomName(n.to)}`;
  if (n.k === 'cook') return '想下廚';
  return '想去冒險';
}
// 卡片上「怎樣算完成」那一行小字（照實際的操作寫：把娃娃帶到別間，是到那一間打開收納架、點牠）
function hopeHow(n){
  const nm = DOLL_NAME[n.d];
  if (n.k === 'shop') return `帶牠走到${STW_SHOPS[n.to].name}就算完成，不用買東西。`;
  if (n.k === 'eat'){
    const f = fedName(n.x), v = hopeDrink(n.x) ? '喝' : '吃', s = hopeEatShop(n.x);
    return s ? `帶牠到${STW_SHOPS[s].name}，請牠${v}${f}。${typeof flCanHome === 'function' && flCanHome() ? '外帶回家再給牠也可以。' : ''}` : `從冰箱拿${f}給牠${v}。冰箱裡沒有的話，先請娃娃用爐台煮。`;
  }
  if (n.k === 'pal') return `到${DOLL_NAME[n.x]}在的那一間，打開下面的收納架，點${nm}，牠就會過來。`;
  if (n.k === 'wear') return `在衣櫃幫牠換上${LOOK_ITEMS[n.x].name}。`;
  if (n.k === 'photo') return '到牠在的那一間，按右上角的相機，拍到牠就算完成。';
  if (n.k === 'room') return `到${hopeRoomName(n.to)}，打開下面的收納架，點${nm}，牠就會過來。`;
  if (n.k === 'cook') return '在爐台選牠來煮，煮哪一道都可以。';
  return n.d === 'sloth' ? '去冒險小路，讓牠當主角對戰一場，輸贏都算完成。' : '去冒險小路，在「徽章」那一頁換牠當主角，再對戰一場。輸贏都算完成。';
}
// 雲裡的小圖
function hopeIc(n){
  if (n.k === 'shop') return STW_ICON;
  if (n.k === 'eat') return typeof flIc === 'function' ? flIc(n.x) : FED_BOWL;
  if (n.k === 'pal') return `<img src="${SPR[n.x]}" alt="">`;
  if (n.k === 'wear') return lookIcon(n.x, n.d);
  if (n.k === 'photo') return CAM_ICON;
  if (n.k === 'room') return ICON[n.to] || HOUSE;
  if (n.k === 'cook') return KC_ICON;
  return ADV_ICON;
}

/* ---------- 娃娃頭上的雲 ---------- */
const hopeCardOn = () => !$('#sheet').hidden && !!document.querySelector('#sheet .hp-box');   // 心願卡片是不是開著（換日的時候要關掉）
function hopePaint(){
  if (typeof room === 'undefined' || !room) return;
  const n = hopeNow();
  const show = !!n && !n.ok && !hopeAsleep(n.d) && hopeHome(n.d) && !(typeof skitOn !== 'undefined' && skitOn);
  const want = el => {
    if (!show) return false;
    if (el.classList.contains('rv')){ const v = typeof RV !== 'undefined' ? RV[el.dataset.rv] : null; return !!v && v.id === n.d; }   // 來這一間串門子的那一隻
    if (el.classList.contains('st-guest')) return false;                                                                      // 來過夜的客人不算
    const it = items.find(i => String(i.uid) === el.dataset.u);
    return !!it && !it.guest && it.id === n.d;
  };
  room.querySelectorAll('.doll').forEach(el => {
    let b = el.querySelector('.hope-ic');
    if (!want(el)){ if (b) b.remove(); return; }
    const key = n.id + '|' + n.x;
    if (!b){ b = document.createElement('button'); b.type = 'button'; b.className = 'hope-ic'; el.appendChild(b); }
    if (b.dataset.k !== key){ b.dataset.k = key; b.innerHTML = `${HOPE_CLOUD}<span class="hp-i">${hopeIc(n)}</span>`; b.setAttribute('aria-label', `${DOLL_NAME[n.d]}的小心願`); }
    b.classList.toggle('l', (parseFloat(el.style.left) || 50) > 76);   // 靠房間右邊：雲換到頭的左上方，不會被切掉
  });
}
{
  const prev = typeof afterRoomRender === 'function' ? afterRoomRender : null;
  afterRoomRender = function(){ if (prev) prev(); try { hopePaint(); } catch (e) { console.info('[hope]', e); } };
}
// 來串門子的娃娃是另外畫的（js/roam2.js 的 rvPaint，換房間、牠走進來的時候才畫）：畫完再補雲
if (typeof rvPaint === 'function'){ const prev = rvPaint; rvPaint = function(){ const r = prev.apply(this, arguments); try { hopePaint(); } catch (e) { console.info('[hope]', e); } return r; }; }
// 按雲：不算拖娃娃、不跳放大泡泡和「帶牠出門」（先攔下來，不往下傳）
document.addEventListener('pointerdown', e => { if (e.target.closest && e.target.closest('.hope-ic')) e.stopPropagation(); }, true);
document.addEventListener('click', e => {
  if (!e.target.closest) return;
  if (e.target.closest('.hope-ic')){ e.stopPropagation(); e.preventDefault(); hopeOpen(); return; }
  if (e.target.closest('[data-hopeopen]')){ e.stopPropagation(); hopeOpen(); return; }
  if (e.target.closest('[data-hopego]')){ e.stopPropagation(); hopeGo(); }
}, true);

/* ---------- 心願卡片 ---------- */
// 牠已經自己到了那一間、兩隻已經自己待在一起：打開卡片就算完成，不用再把牠拿起來放一次
function hopeAuto(){
  const n = hopeNow(); if (!n || n.ok || !hopeHome(n.d)) return false;
  if (n.k === 'room' && hopeAt(n.d) === n.to) return hopeDone();
  if (n.k === 'pal' && hopeHome(n.x) && hopeAt(n.d) === hopeAt(n.x)) return hopeDone();
  return false;
}
function hopeOpen(){
  if (VISIT) return;
  hopePlan();
  if (!(typeof nestAway !== 'undefined' && nestAway)) hopeAuto();
  const n = hopeNow();
  if (!n){ if (typeof openEvents === 'function') openEvents(); return; }   // 今天沒有心願：打開今天的小事
  const nm = DOLL_NAME[n.d], away = !hopeHome(n.d), zz = !away && hopeAsleep(n.d);
  const sh = openSheet(`<div class="hd">${HOPE_ICON}<span class="hp-ttl"></span></div>
    <div class="er-box hp-box"><div class="hp-top"><span class="hp-ph">${dollPic(n.d)}</span><p class="hp-ask"></p></div>
      ${n.ok || away || zz ? '<p class="hp-note"></p>' : '<button type="button" class="btn y hp-go" data-hopego="1">帶牠去</button><p class="hp-how"></p>'}</div>`);
  sh.querySelector('.hp-ttl').textContent = `${nm}的小心願`;
  sh.querySelector('.hp-ask').textContent = hopeFill(n.ok ? n.o.ok : n.o.ask, n);
  hopeKao(sh.querySelector('.hp-ask'));
  const note = sh.querySelector('.hp-note'), how = sh.querySelector('.hp-how');
  if (note) note.textContent = n.ok ? '今天的小心願完成了，明天換別隻許願。' : zz ? `${nm}睡著了，等牠醒來再說。` : `${nm}出門了，等牠回家再說。`;
  if (how) how.textContent = hopeHow(n);
  if (window.fontFix) fontFix(sh);
  evOpen = false; alOpen = false;
}
// 換到 r 那一間再做 fn（已經在那一間就直接做）
function hopeToRoom(r, fn){
  if (typeof page !== 'undefined' && page !== 'room') setPage('room');
  $('#sheet').hidden = true;
  if (!r || !RIDS.includes(r) || roomId === r){ if (fn) fn(); return; }
  goRoom(r);
  if (fn) setTimeout(fn, REDUCE ? 80 : 560);
}
// 打開收納架的娃娃那一頁
function hopeTray(){ try { tab = 'doll'; renderTray(); trayTo('f'); } catch (e) { console.info('[hope]', e); } }
function hopeShopGo(d, s){
  if (!stwCanGo(d)){ toast(hopeAsleep(d) ? `${DOLL_NAME[d]}睡著了，等牠醒來再說。` : `${DOLL_NAME[d]}現在不能出門，晚一點再說。`); return; }
  $('#sheet').hidden = true;
  if (stwTake(d, s, 1)) streetOpen(s, {enter: 1, jump: 1});
}
// 「帶牠去」
function hopeGo(){
  const n = hopeNow();
  if (!n || n.ok || VISIT){ $('#sheet').hidden = true; return; }
  const d = n.d, nm = DOLL_NAME[d];
  if (!hopeHome(d) || hopeAsleep(d)){ hopeOpen(); return; }
  if (typeof page !== 'undefined' && page !== 'room') setPage('room');
  if (n.k === 'shop'){ hopeShopGo(d, n.to); return; }
  if (n.k === 'eat'){
    const s = hopeEatShop(n.x);
    if (s){ hopeShopGo(d, s); return; }
    const dish = n.x.split('.')[1], has = kcData().f.findIndex(f => kcFood(f).dish === dish);
    const fr = hopeFurnAt('fridge'), sv = hopeFurnAt('stove');
    if (has >= 0 && fr) hopeToRoom(fr, () => { kcPick = has; if (typeof flPick !== 'undefined') flPick = -1; kcFridge(); });
    else if (sv) hopeToRoom(sv, () => kcStove());
    else { $('#sheet').hidden = true; toast('爐台還沒擺出來'); }
    return;
  }
  if (n.k === 'pal'){ hopeToRoom(hopeAt(n.x), () => { hopeTray(); toast(`點收納架裡的${nm}，牠就會過來`); }); return; }
  if (n.k === 'wear'){ wdTab = LOOK_ITEMS[n.x].kind; wdTry = null; openWardrobe(d); return; }
  if (n.k === 'photo'){ hopeToRoom(hopeAt(d), () => toast('按右上角的相機')); return; }
  if (n.k === 'room'){ hopeToRoom(n.to, () => { hopeTray(); toast(`點收納架裡的${nm}，牠就會過來`); }); return; }
  if (n.k === 'cook'){
    const sv = hopeFurnAt('stove'); if (!sv){ $('#sheet').hidden = true; toast('爐台還沒擺出來'); return; }
    hopeToRoom(sv, () => {
      if (kcDolls().some(i => i.id === d)){ kcWho = d; kcStove(); }
      else { hopeTray(); toast(`點收納架裡的${nm}帶牠過來，再點爐台`); }
    });
    return;
  }
  $('#sheet').hidden = true; advGo();
}

/* ---------- 完成 ---------- */
let hopeSelf = false;   // 娃娃自己做的（鴨比偷吃冰箱）：不算
if (typeof fedSteal === 'function'){ const prev = fedSteal; fedSteal = function(){ hopeSelf = true; try { return prev.apply(this, arguments); } finally { hopeSelf = false; } }; }
// 各玩法叫的：k 種類（move = 玩家把娃娃點到這一間）、d 娃娃（拍照、冒險是一串）、v 目標
function hopeHit(k, d, v){
  try {
    if (VISIT || hopeSelf || (typeof nestAway !== 'undefined' && nestAway)) return false;   // 去朋友家、娃娃自己做的、別的分頁接手後停下來的這一頁：都不算
    const n = hopeNow(); if (!n || n.ok) return false;
    const mine = Array.isArray(d) ? d.includes(n.d) : d === n.d;
    if (k === 'move'){
      if (n.k === 'room') return mine && v === n.to && hopeRoomOf(n.d) === n.to ? hopeDone() : false;
      if (n.k === 'pal') return (mine || d === n.x) && hopeHome(n.d) && hopeHome(n.x) && hopeAt(n.d) === hopeAt(n.x) ? hopeDone() : false;
      return false;
    }
    if (k !== n.k || !mine) return false;
    if (k === 'eat' && (v !== n.x || (typeof flMe !== 'undefined' && flMe))) return false;   // flMe：你自己吃、煮的那隻被誇獎（js/foodlog.js），不是牠吃到
    if (k === 'shop' && v !== n.to) return false;
    if (k === 'wear' && v !== n.x) return false;
    return hopeDone();
  } catch (e) { console.info('[hope]', e); return false; }
}
function hopeDone(){
  const n = hopeNow(); if (!n || n.ok) return false;
  const h = hopeData();
  h.ok = 1; h.dn = [...(h.dn || []).filter(x => x !== h.d), h.d].slice(-14); h.n[n.d] = (h.n[n.d] || 0) + 1;
  S.coins += HOPE_COINS;
  if (n.k === 'pal' && typeof palBump === 'function') palBump(n.d, n.x, 2);
  save();
  if (typeof renderHud === 'function') renderHud();
  hopePaint();
  if (typeof evOpen !== 'undefined' && evOpen && !$('#sheet').hidden) openEvents();   // 小事面板開著：那一行變成完成
  hopeOwe = {d: n.d, text: hopeFill(n.o.ok, n), t: Date.now() + 1500, tip: `幫${DOLL_NAME[n.d]}完成小心願，+${HOPE_COINS} 枚幣`, end: Date.now() + 15 * 6e4};
  hopeOweRun();
  return true;
}
/* 提示和謝謝那一句：晚一點點才出現，原本那個玩法自己的提示和泡泡（喝了一杯、換好衣服講一句）先跑完。
   謝謝要等牠在畫面上：在店裡由店裡那一隻說；在家要等視窗關掉、小劇場演完、牠在現在看的這一間。只記在記憶體，重新整理就不補說。 */
let hopeOwe = null, hopeOweT = 0;
function hopeOweRun(){ clearInterval(hopeOweT); hopeOweT = setInterval(hopeOweTick, 500); }
function hopeOweTick(){
  const o = hopeOwe;
  if (!o || Date.now() > o.end || VISIT){ hopeOwe = null; clearInterval(hopeOweT); return; }
  if (Date.now() < o.t || document.hidden) return;
  if (o.tip){
    // 提示一次只放得下一句：別的提示還在就等它收掉；剛放出來就被別的蓋掉（例如「兩隻更好了」），等那一句完再補一次
    const te = $('#toast'), on = te.classList.contains('on');
    if (on && te.textContent !== o.tip) return;
    if (!on || !o.tipAt){ if ((o.tipN = (o.tipN || 0) + 1) > 3){ o.tip = ''; return; } toast(o.tip); o.tipAt = Date.now(); return; }
    if (Date.now() - o.tipAt < 900) return;
    o.tip = ''; return;
  }
  const stw = typeof stwOpenNow === 'function' && stwOpenNow(), adv = !!document.querySelector('#adv:not([hidden])');
  if (stw){
    const el = document.querySelector(`#stw .stw-idoll[data-d="${o.d}"]`);
    if (el && typeof stwSays === 'function'){ stwSays(o.d, o.text); hopeStwKao(); hopeOwe = null; }
    return;
  }
  if (adv || (typeof page !== 'undefined' && page !== 'room')) return;
  if (!$('#sheet').hidden || document.querySelector('.over:not(.phov)') || (typeof skitOn !== 'undefined' && skitOn)) return;
  const it = items.find(i => i.kind === 'doll' && i.id === o.d && !i.guest);
  if (!it || (typeof rvOut === 'function' && rvOut(it)) || hopeAsleep(o.d)) return;
  hopeOwe = null;
  if (!REDUCE && typeof roamIdle === 'function') roamIdle(it, 'jump');
  if (typeof roamSay === 'function') roamSay(it, o.text); else say(it, o.text);
  hopeKao(room.querySelector('.say'));
}

/* ---------- 今天的小事面板最上面那一行 ---------- */
if (typeof openEvents === 'function'){
  const prev = openEvents;
  openEvents = function(){
    const r = prev.apply(this, arguments);
    try {
      const n = hopeNow(), box = document.querySelector('#sheet .evs'); if (!n || !box) return r;
      const row = document.createElement('div'); row.className = 'ev hp-ev' + (n.ok ? ' done' : '');
      row.innerHTML = `<span class="fa"><img src="${SPR[n.d]}" alt=""></span><p></p>${n.ok ? '<small class="hp-ok">完成了</small>' : '<button type="button" class="btn y sm" data-hopeopen="1">看看</button>'}`;
      row.querySelector('p').textContent = `${DOLL_NAME[n.d]}的小心願：${hopeShort(n)}`;
      const em = box.querySelector('.empty'); if (em) em.remove();
      box.insertBefore(row, box.firstChild);
      if (window.fontFix) fontFix(row);
    } catch (e) { console.info('[hope]', e); }
    return r;
  };
}

/* ---------- 相簿：那隻的頁面多一行 ---------- */
function hopeAlbumLine(d){
  const n = hopeData().n[d] | 0;
  return n > 0 ? `<small class="hope-n">${HOPE_ICON}幫牠完成了 ${n} 個小心願</small>` : '';
}

/* ---------- 賺幣清單（js/earn.js 的 earnList 會叫 earnMore） ---------- */
if (typeof earnMore === 'function'){
  const prev = earnMore;
  earnMore = function(L){
    const r = prev.apply(this, arguments);
    try { const n = hopeNow(); if (n && !n.ok && Array.isArray(L)) L.push({ic: `<img src="${SPR[n.d]}" alt="">`, t: `${DOLL_NAME[n.d]}的小心願`, s: `完成 ${HOPE_COINS} 枚`, go: () => { setPage('room'); hopeOpen(); }}); } catch (e) { console.info('[hope]', e); }
    return r;
  };
}

/* ---------- 小窩指南：娃娃那一類，排在「今天的小事」後面 ---------- */
if (typeof GUIDE !== 'undefined' && Array.isArray(GUIDE)){
  const i = GUIDE.findIndex(g => g.t === '今天的小事');
  GUIDE.splice(i >= 0 ? i + 1 : GUIDE.length, 0, {c: 'doll', ic: HOPE_ICON, t: '小心願', s: `每天有一隻娃娃頭上飄一朵雲，點雲看牠想做什麼，帶牠去做就有 ${HOPE_COINS} 枚。沒做也沒關係，隔天換別隻。`, go: () => { setPage('room'); hopeOpen(); }, btn: '看看'});
}

/* ---------- 兩台裝置合在一起（js/account.js 的 mergeSave 會叫；m 是雲端那份的 album，g 是這台的） ----------
   次數每隻取大的。日期不同留新的那一天；同一天有一邊完成了就是完成，心願和目標留完成的那一邊的。
   幣不在這裡加：由 js/ledger.js 算，兩台同一天各完成一次，合起來只多一次的 5 枚（ledDig 的 hp、ledDup；跟今天的小事一樣）。 */
function hopeMerge(m, g){
  const ok = h => h && typeof h === 'object' && !Array.isArray(h);
  if (!ok(g.hope)) return;
  if (!ok(m.hope)){ m.hope = JSON.parse(JSON.stringify(g.hope)); return; }
  const a = m.hope, b = g.hope, str = v => typeof v === 'string' ? v : '';
  const n = {}, cnt = (h, d) => ok(h.n) && Number.isInteger(h.n[d]) && h.n[d] > 0 ? h.n[d] : 0;
  DOLLS.forEach(d => { const v = Math.max(cnt(a, d), cnt(b, d)); if (v) n[d] = v; });
  const same = str(a.d) === str(b.d);
  const p = str(b.d) > str(a.d) || (same && b.ok === 1 && a.ok !== 1) ? b : a;
  m.hope = {d: str(p.d), w: str(p.w), x: str(p.x), ok: p.ok === 1 || (same && (a.ok === 1 || b.ok === 1)) ? 1 : 0, n, last: str(p.last)};
  const dn = [...new Set([a, b].flatMap(h => Array.isArray(h.dn) ? h.dn.filter(x => typeof x === 'string') : []))].sort().slice(-14); if (dn.length) m.hope.dn = dn;
}

/* ---------- 開始 ---------- */
try { hopePlan(); hopePaint(); } catch (e) { console.info('[hope] 今天的小心願沒排出來，先跳過', e); }
// 開著過了午夜：卡片開著就關掉，換新的一天；睡著、醒來、出門、回家時雲跟著收起來或出現
setInterval(() => {
  try {
    if (VISIT) return;
    if (hopeData().d !== todayStr()){
      if (hopeCardOn()) $('#sheet').hidden = true;
      hopeOwe = null;
      hopePlan();
    } else if (!hopeData().w) hopePlan();
    hopePaint();
  } catch (e) { console.info('[hope]', e); }
}, 30000);
