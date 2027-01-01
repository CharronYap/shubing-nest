/* ================= 出門冒險 大改版：機制的資料（企劃 docs/出門冒險企劃_1219.md） =================
   js/advdoor.js 在 js/advdata.js 後面、js/adv.js 前面載入。這裡只加東西，不改 advdata.js 原本的：
   個性（畫面上叫「脾氣」，因為娃娃在小窩本來就有「個性」）、特性、新狀態、天氣、新招式、新道具、招式卡。
   新小怪、蛋黃哥／龍龍／貓咪老師的數值在 js/advmons.js；新地圖、館主、對手在 js/advworld.js。

   新的招式欄位（原本的欄位寫在 advdata.js 最上面）：
     pt 守住（這回合打不到，連用越來越容易失敗）、rc 反作用（打到的幾成自己也扣）、bd 纏住（每回合扣 1/8、跑不掉）、
     sd 黏上去（每回合吸 1/8 給對面）、fe 聚氣（之後比較容易打得特別準）、rest 睡覺回滿、haze 能力升降全部歸零、
     wx 天氣（rain 下雨、sun 大太陽、snow 下雪）、ut 打完就換、fix 固定傷害（數字，或 'lv' 等級那麼多）、
     hits [最少, 最多] 隨機打幾下、yawn 下一回合結束睡著、scf 自己分心的機率、bp 用自己的耐打算傷害、rev 這回合被打過威力加倍、
     st 的狀態多了 brn 燙燙、frz 凍凍、tox 超黏 */

const ADV_MAX_LV = 50;
const ADV_SK = ['hp', 'atk', 'def', 'spa', 'spd', 'spe'];

/* ---------- 脾氣（25 種）：一項 ×1.1、一項 ×0.9。列 = 高的那項、欄 = 低的那項（力氣、耐打、心思、定力、速度），斜的沒有變化 ---------- */
const ADV_NATURES = [
  '普通', '莽撞', '單純', '衝動', '固執',
  '溫和', '認真', '悠哉', '倔強', '慢吞吞',
  '文靜', '愛作夢', '乖巧', '古靈精怪', '想很多',
  '溫柔', '沉穩', '天真', '害羞', '慎重',
  '膽小', '急躁', '開朗', '好動', '隨和',
];
// 第 n 種脾氣：高哪一項、低哪一項（ADV_SK 的位置 1～5；一樣 = 沒有變化）
const advNt = n => [Math.floor(n / 5) + 1, n % 5 + 1];
// 天生資質最高的那一項，用一句話說（不給數字）
const ADV_BEST = {hp: '身體特別好', atk: '力氣特別大', def: '特別耐打', spa: '特別會想事情', spd: '特別沉得住氣', spe: '跑得特別快'};

/* ---------- 狀態 ---------- */
Object.assign(ADV_STATUS, {brn: '燙燙', frz: '凍凍', tox: '超黏'});
// 哪些屬性不會得到哪些狀態：本來就濕的、本來就黏的、不怕燙的
const ADV_ST_IMMUNE = {wet: ['water'], stk: ['sweet'], tox: ['sweet'], frz: ['water'], brn: ['hard']};

/* ---------- 天氣：up 變強、down 變弱的屬性；hurt 每回合扣一點（棉花、泡泡不會） ---------- */
const ADV_WX = {
  rain: {n: '下雨', on: '下起雨來了！', go: '雨停了。', up: 'water', down: 'sweet'},
  sun:  {n: '大太陽', on: '太陽變得好大！', go: '太陽沒那麼大了。', up: 'sweet', down: 'water'},
  snow: {n: '下雪', on: '開始下雪了！', go: '雪停了。', hurt: 1},
};

/* ---------- 特性：每種小怪一兩個，交到的時候隨機一個（js/advmons.js 的 ab） ---------- */
const ADV_ABIL = {
  pinch_soft:  {n: '棉花心', d: '體力剩三分之一以下，棉花招變強。', pinch: 'soft'},
  pinch_water: {n: '泡泡心', d: '體力剩三分之一以下，泡泡招變強。', pinch: 'water'},
  pinch_sweet: {n: '甜心', d: '體力剩三分之一以下，點心招變強。', pinch: 'sweet'},
  pinch_wild:  {n: '元氣爆發', d: '體力剩三分之一以下，元氣招變強。', pinch: 'wild'},
  pinch_dream: {n: '靈感', d: '體力剩三分之一以下，星星招變強。', pinch: 'dream'},
  pinch_hard:  {n: '硬碰硬', d: '體力剩三分之一以下，硬幣招變強。', pinch: 'hard'},
  scary:   {n: '兇巴巴', d: '上場的時候瞪對方，對方力氣降一階。'},
  sticky:  {n: '黏手', d: '被力氣招打到，有時候讓對方黏黏。'},
  wetbody: {n: '濕身體', d: '被力氣招打到，有時候讓對方濕答答。'},
  drizzle: {n: '招雨', d: '上場就下雨。'},
  sunny:   {n: '招太陽', d: '上場就出大太陽。'},
  chloro:  {n: '曬太陽', d: '大太陽的時候，速度變兩倍。'},
  swim:    {n: '愛下雨', d: '下雨的時候，速度變兩倍。'},
  sturdy:  {n: '很硬', d: '體力滿的時候，不會被一招打倒。'},
  awake:   {n: '睡不著', d: '不會睡著。'},
  cure:    {n: '換下來就好了', d: '換下場的時候，狀態就好了。'},
  regen:   {n: '回神', d: '換下場的時候，回三分之一體力。'},
  speedup: {n: '越跑越快', d: '每回合結束，速度升一階。'},
  guts:    {n: '不服輸', d: '有狀態的時候，力氣變 1.5 倍。'},
  tech:    {n: '小技巧', d: '威力 60 以下的招，變 1.5 倍。'},
  luck:    {n: '好運氣', d: '招式附帶的效果，機率變兩倍。'},
  pickup:  {n: '撿東西', d: '比完有時候會撿到東西。'},
  runaway: {n: '溜得快', d: '野生的比賽一定逃得掉。'},
  focus:   {n: '很專心', d: '同屬性的招變 2 倍（別人是 1.5 倍）。'},
  thick:   {n: '軟綿綿', d: '被力氣招打到，只痛四分之三。'},
  float:   {n: '飄飄的', d: '元氣招打不到。'},
  absorb:  {n: '吸水', d: '泡泡招打不到，還會回四分之一體力。'},
  peek:    {n: '看穿', d: '上場的時候，說出對方帶著什麼。'},
};
// 「撿東西」撿到的（打贏野生的以後 10%）
const ADV_PICKUP = ['cocoa', 'cocoa', 'mint', 'cookie', 'milk', 'bar', 'cake'];

/* ---------- 新招式 ---------- */
Object.assign(ADV_MOVES, {
  // 蛋黃哥（甜點麥田遇到）
  flop:      {n: '癱下去', t: 'soft', c: 'p', pw: 40, ac: 100, pp: 35, d: '整顆癱到對方身上。'},
  meh:       {n: '好麻煩', t: 'soft', c: 'x', ac: 100, pp: 30, fs: {spe: -1}, d: '懶會傳染，對方速度降一階。'},
  turnover:  {n: '翻身', t: 'soft', c: 'p', pw: 55, ac: 95, pp: 25, d: '翻過去壓一下。'},
  mushy:     {n: '軟爛', t: 'soft', c: 'x', ac: 0, pp: 10, pri: 4, pt: 1, d: '這回合怎樣都打不到牠（連用容易失敗）。'},
  eggshell:  {n: '躲回蛋殼', t: 'hard', c: 'x', ac: 0, pp: 20, ss: {def: 2}, d: '耐打升兩階。'},
  snooze:    {n: '再躺五分鐘', t: 'soft', c: 'x', ac: 0, pp: 10, heal: .5, d: '回一半體力。'},
  goo:       {n: '黏糊糊', t: 'sweet', c: 's', pw: 65, ac: 100, pp: 20, st: ['stk', 30], d: '30% 讓對方黏黏。'},
  whatever:  {n: '算了', t: 'soft', c: 'x', ac: 0, pp: 5, haze: 1, d: '場上兩隻的能力升降全部歸零。'},
  flatten:   {n: '全身攤平', t: 'soft', c: 'p', pw: 100, ac: 100, pp: 5, bp: 1, d: '用自己的耐打算傷害，不用力氣。'},
  // 貓咪老師（屋頂上的星星遇到）
  catpaw:    {n: '貓拳', t: 'wild', c: 'p', pw: 40, ac: 100, pp: 35, d: '肉球打一下。'},
  bigboss:   {n: '本大爺在此', t: 'dream', c: 'x', ac: 100, pp: 30, fs: {atk: -1}, d: '對方力氣降一階。'},
  sneaksnack:{n: '偷吃點心', t: 'sweet', c: 'p', pw: 60, ac: 100, pp: 25, dr: .5, d: '打到的一半變成自己的體力。'},
  tsundere:  {n: '嘴硬心軟', t: 'sweet', c: 's', pw: 35, ac: 100, pp: 20, hits: 2, d: '先兇一句再摸頭，一次打兩下。'},
  poisontest:{n: '試毒', t: 'sweet', c: 'x', ac: 90, pp: 15, st: ['tox', 100], d: '塞一塊有問題的點心，對方超黏（每回合扣的越來越多）。'},
  snackshelf:{n: '點心櫃', t: 'sweet', c: 'x', ac: 0, pp: 10, heal: .5, d: '回一半體力。'},
  twodrinks: {n: '喝兩杯', t: 'dream', c: 'x', ac: 0, pp: 10, ss: {spa: 2}, scf: 50, d: '心思升兩階，可是一半機會自己分心。'},
  bigform:   {n: '變大', t: 'dream', c: 'x', ac: 0, pp: 5, ss: {atk: 1, spa: 1}, d: '力氣、心思各升一階。'},
  nyanroar:  {n: '本大爺發威', t: 'dream', c: 's', pw: 120, ac: 90, pp: 5, d: '露出真面目。'},
  // 龍龍（石頭山洞遇到）
  tailwhip:  {n: '甩尾巴', t: 'wild', c: 'p', pw: 40, ac: 100, pp: 35, d: '尾巴甩過去。'},
  hehe:      {n: '嘿嘿', t: 'dream', c: 'x', ac: 100, pp: 30, fs: {def: -1}, d: '對方大意了，耐打降一階。'},
  leafhat:   {n: '放葉子', t: 'wild', c: 'x', ac: 100, pp: 15, fs: {acc: -1}, d: '在對方頭上放一片葉子，對方命中降一階。'},
  peekaboo:  {n: '躲貓貓', t: 'wild', c: 'x', ac: 0, pp: 15, ss: {eva: 1}, d: '自己閃開的機會升一階。'},
  prank:     {n: '惡作劇', t: 'dream', c: 's', pw: 60, ac: 100, pp: 20, cf: 30, d: '30% 讓對方分心。'},
  notme:     {n: '剛剛不是我', t: 'wild', c: 'p', pw: 70, ac: 100, pp: 15, ut: 1, d: '打完馬上跟後面的隊友換手。'},
  dinohead:  {n: '恐龍頭槌', t: 'hard', c: 'p', pw: 90, ac: 90, pp: 10, fl: 30, d: '30% 讓對方嚇一跳。'},
  rawr:      {n: '吼～', t: 'wild', c: 's', pw: 80, ac: 100, pp: 10, fs: {spa: -1}, fsc: 30, d: '30% 對方心思降一階。'},
  dinorush:  {n: '恐龍大進擊', t: 'wild', c: 'p', pw: 120, ac: 100, pp: 5, ss: {def: -1, spd: -1}, d: '打完自己耐打、定力各降一階。'},
  // 大家都可能會的
  nap:       {n: '午睡時間', t: 'soft', c: 'x', ac: 0, pp: 5, rest: 1, d: '自己睡 2 回合，體力回滿、狀態清掉。'},
  drowsy:    {n: '打哈欠', t: 'soft', c: 'x', ac: 0, pp: 10, yawn: 1, d: '對方下一回合結束的時候睡著。換下場就沒事。'},
  wrap:      {n: '圍巾纏纏', t: 'soft', c: 'p', pw: 25, ac: 90, pp: 20, bd: 1, d: '纏住對方 4～5 回合，每回合扣一點，而且跑不掉。'},
  cutecry:   {n: '撒嬌', t: 'soft', c: 'x', ac: 100, pp: 20, fs: {atk: -2}, d: '對方力氣降兩階。'},
  cottonwall:{n: '棉花牆', t: 'soft', c: 'x', ac: 0, pp: 10, ss: {def: 1, spd: 1}, d: '耐打、定力各升一階。'},
  quilt:     {n: '棉被山', t: 'soft', c: 'p', pw: 110, ac: 85, pp: 5, d: '家裡的棉被全部疊起來倒下去。'},
  bubblebeam:{n: '泡泡光線', t: 'water', c: 's', pw: 65, ac: 100, pp: 20, fs: {spe: -1}, fsc: 10, d: '10% 對方速度降一階。'},
  spout:     {n: '大噴水', t: 'water', c: 's', pw: 80, ac: 100, pp: 15, d: '一大口水噴出去。'},
  icecube:   {n: '冰塊', t: 'water', c: 's', pw: 55, ac: 100, pp: 20, st: ['frz', 10], d: '10% 讓對方凍凍。'},
  icecream:  {n: '吃冰頭痛', t: 'water', c: 's', pw: 90, ac: 100, pp: 10, st: ['frz', 10], d: '10% 讓對方凍凍。'},
  raindance: {n: '求雨', t: 'water', c: 'x', ac: 0, pp: 5, wx: 'rain', d: '下 5 回合的雨：泡泡招變強、點心招變弱。'},
  snowday:   {n: '下雪了', t: 'water', c: 'x', ac: 0, pp: 5, wx: 'snow', d: '下 5 回合的雪：不是棉花、泡泡的，每回合扣一點。'},
  hotcocoa:  {n: '熱可可潑', t: 'sweet', c: 's', pw: 60, ac: 100, pp: 20, st: ['brn', 20], d: '20% 讓對方燙燙。'},
  marshmallow:{n: '烤棉花糖', t: 'sweet', c: 'x', ac: 85, pp: 15, st: ['brn', 100], d: '讓對方燙燙（每回合扣一點、力氣招變弱）。'},
  sunnyday:  {n: '曬棉被', t: 'sweet', c: 'x', ac: 0, pp: 5, wx: 'sun', d: '出 5 回合的大太陽：點心招變強、泡泡招變弱。'},
  seed:      {n: '黏上去', t: 'sweet', c: 'x', ac: 90, pp: 10, sd: 1, d: '每回合從對方吸一點體力過來。'},
  sugarrush: {n: '吃糖衝刺', t: 'sweet', c: 'p', pw: 80, ac: 100, pp: 15, ss: {spe: 1}, ssc: 30, d: '30% 自己速度升一階。'},
  cakebomb:  {n: '大蛋糕', t: 'sweet', c: 's', pw: 110, ac: 85, pp: 5, d: '三層的，整個推過去。'},
  quickhit:  {n: '偷偷戳', t: 'wild', c: 'p', pw: 40, ac: 100, pp: 30, pri: 1, d: '一定先出手。'},
  furyswipe: {n: '亂抓一通', t: 'wild', c: 'p', pw: 20, ac: 85, pp: 15, hits: [2, 5], d: '抓 2～5 下。'},
  rampage:   {n: '大鬧一場', t: 'wild', c: 'p', pw: 120, ac: 100, pp: 10, rc: 1 / 3, d: '自己也扣打出去傷害的三分之一。'},
  focusup:   {n: '深呼吸', t: 'dream', c: 'x', ac: 0, pp: 30, fe: 1, d: '之後比較容易打得特別準。'},
  sleepy:    {n: '搖籃曲', t: 'dream', c: 'x', ac: 60, pp: 15, st: ['slp', 100], d: '讓對方睡著，可是不太容易中。'},
  nightshade:{n: '鬼故事', t: 'dream', c: 's', pw: 1, ac: 100, pp: 15, fix: 'lv', d: '扣的體力跟自己的等級一樣多。'},
  bounceback:{n: '打完就跑', t: 'dream', c: 's', pw: 70, ac: 100, pp: 15, ut: 1, d: '打完馬上跟後面的隊友換手。'},
  stardust:  {n: '星星粉', t: 'dream', c: 's', pw: 80, ac: 100, pp: 15, fs: {spd: -1}, fsc: 20, d: '20% 對方定力降一階。'},
  meteor:    {n: '流星雨', t: 'dream', c: 's', pw: 110, ac: 85, pp: 5, d: '記得許願。'},
  hide2:     {n: '躲進大衣', t: 'hard', c: 'x', ac: 0, pp: 10, pri: 4, pt: 1, d: '這回合打不到（連用容易失敗）。'},
  coinflip:  {n: '猜正反面', t: 'hard', c: 'p', pw: 1, ac: 90, pp: 10, fix: 40, d: '一定扣 40。'},
  ironcoin:  {n: '硬幣雨', t: 'hard', c: 'p', pw: 75, ac: 100, pp: 15, fs: {def: -1}, fsc: 20, d: '20% 對方耐打降一階。'},
  headslam:  {n: '用力撞', t: 'hard', c: 'p', pw: 100, ac: 100, pp: 15, rc: 1 / 4, d: '自己也扣打出去傷害的四分之一。'},
  safebox:   {n: '保險箱', t: 'hard', c: 'p', pw: 110, ac: 85, pp: 5, d: '很重，整個掉下來。'},
});

/* ---------- 新道具 ----------
   k：ball 交朋友、heal 回體力、cure 解狀態、revive 復活、pp 回招式次數、hold 帶在身上、evo 讓小怪長大、spray 香包、tm 招式卡（mv 教哪一招，不會用掉）
   shop：哪一級的小店開始賣（0 小窩後門那些；拿到一個徽章，每一間小店都多賣一級）；沒寫的不賣。p 價錢 */
Object.assign(ADV_ITEMS, {
  tart:   {n: '草莓塔', p: 10, k: 'ball', bonus: 2, shop: 1, d: '交朋友用，比杯子蛋糕更容易成功。'},
  feast:  {n: '豪華大餐', p: 0, k: 'ball', bonus: 255, d: '一定交得到朋友。很少有，好好留著。'},
  juice:  {n: '果汁', p: 8, k: 'heal', hp: 100, shop: 1, d: '回 100 體力。'},
  soup:   {n: '熱湯', p: 14, k: 'heal', hp: 999, shop: 2, d: '體力全部回滿。'},
  bar:    {n: '能量棒', p: 6, k: 'pp', shop: 0, d: '一隻的招式次數全部回滿。'},
  sachet: {n: '香包', p: 4, k: 'spray', steps: 100, shop: 0, d: '100 步之內，比帶頭那隻弱很多的小怪不會跑出來。'},
  crumbs: {n: '吃剩的餅乾', p: 0, k: 'hold', d: '每回合結束，回一點體力。'},
  bmilk:  {n: '睡前牛奶', p: 6, k: 'hold', shop: 1, d: '體力剩一半以下的時候喝掉，回四分之一（用一次）。'},
  mleaf:  {n: '薄荷葉', p: 6, k: 'hold', shop: 1, d: '有狀態的時候吃掉，狀態就好了（用一次）。'},
  b_soft: {n: '棉花糖', p: 0, k: 'hold', boost: 'soft', d: '棉花招變強一點。'},
  b_water:{n: '泡泡水', p: 0, k: 'hold', boost: 'water', d: '泡泡招變強一點。'},
  b_sweet:{n: '糖果罐', p: 0, k: 'hold', boost: 'sweet', d: '點心招變強一點。'},
  b_wild: {n: '骨頭', p: 0, k: 'hold', boost: 'wild', d: '元氣招變強一點。'},
  b_dream:{n: '星星貼紙', p: 0, k: 'hold', boost: 'dream', d: '星星招變強一點。'},
  b_hard: {n: '小存錢筒', p: 0, k: 'hold', boost: 'hard', d: '硬幣招變強一點。'},
  shoes:  {n: '跑步鞋', p: 0, k: 'hold', d: '有時候會先出手。'},
  note:   {n: '學習筆記', p: 0, k: 'hold', d: '沒上場也拿全部的經驗。'},
  lucky:  {n: '幸運幣', p: 0, k: 'hold', d: '打贏拿到的幣變兩倍（每天的次數不變）。'},
  ever:   {n: '不長大石', p: 10, k: 'hold', shop: 2, d: '帶著就不會長大。'},
  moon:   {n: '月亮石', p: 0, k: 'evo', d: '讓夜光蘑菇長大。'},
});
// 招式卡：教一招，用不完。屬性對得上的小怪（或卡片寫「大家都能學」的）才能學
const ADV_TMS = {tm_cotton: ['cottonwall', 0, null], tm_rain: ['raindance', 0, null], tm_sun: ['sunnyday', 18, 2], tm_star: ['stardust', 0, null],
  tm_coin: ['ironcoin', 24, 3], tm_bubble: ['bubblebeam', 18, 1], tm_quick: ['quickhit', 14, 1], tm_focus: ['focusup', 14, 2, 1], tm_nap: ['nap', 20, 3, 1]};
for (const [id, [mv, p, shop, any]] of Object.entries(ADV_TMS))
  ADV_ITEMS[id] = Object.assign({n: `招式卡「${ADV_MOVES[mv].n}」`, p, k: 'tm', mv, any: any ? 1 : 0, d: `${any ? '大家都能學' : `${ADV_TYPES[ADV_MOVES[mv].t].n}的小怪能學`}，用不完。${ADV_MOVES[mv].d}`}, shop == null ? {} : {shop});
const ADV_ITEM_KINDS = [
  ['交朋友', ['ball']], ['休息一下', ['heal', 'cure', 'revive', 'pp']], ['帶在身上', ['hold']], ['招式卡', ['tm']], ['其他', ['spray', 'evo']],
];
// 原本的六樣一直都有賣；背包、小店的順序：原本的在前面
const ADV_ITEM_BASE = ADV_ITEM_ORDER.slice();
for (const id of ADV_ITEM_BASE) if (ADV_ITEMS[id].shop == null) ADV_ITEMS[id].shop = 0;
for (const id of Object.keys(ADV_ITEMS)) if (!ADV_ITEM_ORDER.includes(id)) ADV_ITEM_ORDER.push(id);

/* ---------- 新道具的圖（js/adv.js 的 advItemIcon 先找 advItemSvg，沒有再找這裡） ---------- */
const ADV_ITEM_SVG2 = (() => {
  const s = b => `<svg viewBox="0 0 24 24">${b}</svg>`, st = (c, w = 1.4) => `stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  const card = c => s(`<rect x="5" y="2.600" width="14" height="18.800" rx="2.400" fill="#fffaf2" ${st('#8a6a5a')}/><rect x="7" y="5" width="10" height="7.400" rx="1.400" fill="${c}"/><path d="M7.600 15.400h8.800M7.600 18h5.600" ${st('#c9b3a8')}/>`);
  const o = {
    tart: s(`<path d="M3.600 12h16.800l-2.200 7.400H5.800z" fill="#e9b26a" ${st('#a8682a')}/><path d="M4 12c0-3.400 16-3.400 16 0z" fill="#fff3d6" ${st('#a8682a')}/><path d="M9 9.600c-2.200-2 .2-4.600 1.600-3 1.400-1.600 3.800 1 1.600 3l-1.600 1.600zM14 9.800c-1.700-1.500.2-3.600 1.300-2.300 1.100-1.300 3 .8 1.300 2.300L15.300 11z" fill="#ff5a7a"/>`),
    feast: s(`<path d="M3 18.600h18" ${st('#8a6a5a', 1.8)}/><path d="M5 17.400a7 7 0 0 1 14 0z" fill="#ffe3a3" ${st('#c9832a')}/><circle cx="12" cy="8.800" r="1.500" fill="#ffe3a3" ${st('#c9832a')}/><path d="M8.400 14.800q1-2.400 3.200-2.800" ${st('#fff', 1.6)} fill="none"/>`),
    juice: s(`<path d="M7 7h10l-1.200 14H8.200z" fill="#fff" ${st('#d9823a')}/><path d="M7.500 11.400h9l-.8 9H8.300z" fill="#ffb35a"/><path d="M12 7V2.600l3.600-.8" ${st('#e2504f', 1.6)} fill="none"/>`),
    soup: s(`<path d="M3.400 11h17.200c0 5.600-3.800 9-8.600 9s-8.600-3.400-8.600-9z" fill="#ffd9a0" ${st('#a8682a')}/><ellipse cx="12" cy="11" rx="8.600" ry="2.200" fill="#f28a3a" ${st('#a8682a')}/><path d="M9 7.400c-1-1.500 1-2 0-3.600M14 7.400c-1-1.500 1-2 0-3.600" ${st('#c9b3a8')} fill="none"/>`),
    bar: s(`<g transform="rotate(-28 12 12)"><rect x="3" y="8.400" width="18" height="7.200" rx="2" fill="#b98455" ${st('#7a4a24')}/><path d="M3 8.400h6.400v7.200H5a2 2 0 0 1-2-2z" fill="#9bd36f" ${st('#5a8a3a')}/><path d="M12.400 10.400v3.200M15.400 10.400v3.200M18.200 10.400v3.200" ${st('#7a4a24', 1.1)}/></g>`),
    sachet: s(`<path d="M6 11q0-2 2-2h8q2 0 2 2l1.400 7.400q.3 2.400-2 2.400H6.600q-2.300 0-2-2.400z" fill="#d6ccff" ${st('#7a6aa8')}/><path d="M8.600 9l-1.400-4.400 3 1.400L12 3.200 13.800 6l3-1.400L15.400 9z" fill="#c7bcf5" ${st('#7a6aa8')}/><path d="M12 12.600l.9 1.900 2.100.3-1.500 1.500.4 2.100-1.900-1-1.900 1 .4-2.100-1.500-1.500 2.100-.3z" fill="#fff7c2"/>`),
    crumbs: s(`<path d="M12 3.600a8.400 8.400 0 1 0 8.400 8.400c-1.800.5-3.200-.4-3.400-2-2 .3-3.400-1.200-2.900-3-1.700-.2-2.500-1.700-2.100-3.400z" fill="#e9b26a" ${st('#a8682a')}/><g fill="#7a4a24"><circle cx="8.600" cy="11" r="1.100"/><circle cx="12" cy="15.600" r="1.200"/><circle cx="8.600" cy="16" r=".8"/></g><circle cx="19.600" cy="5" r="1" fill="#e9b26a"/><circle cx="17" cy="3.400" r=".7" fill="#e9b26a"/>`),
    bmilk: s(`<path d="M6 8h12l-1 13H7z" fill="#fff" ${st('#8ccbee')}/><path d="M6.300 12h11.400l-.7 9H7z" fill="#fff6e2"/><path d="M14.800 2.400a4 4 0 1 0 4 5.200 3.300 3.300 0 0 1-4-5.200z" fill="#ffe68a" ${st('#c9a02a', 1.1)}/>`),
    mleaf: s(`<path d="M12 21c-7-3-8.600-10-4.600-16.400C15 5.600 19.600 12 12 21z" fill="#9be0b8" ${st('#3fae86')}/><path d="M12 20c-.4-5-1.600-9-4-13M10.600 12.400l3.600-1M11.400 15.800l2.800-.8" ${st('#3fae86', 1.1)} fill="none"/>`),
    b_soft: s(`<path d="M12 21v-6" ${st('#b98455', 1.8)}/><path d="M6.600 14.600c-3.200-.6-3-5 .2-5.200C6.400 5.400 12 3.800 13.600 6.800c3-1 5.400 2 3.600 4.400 1.600 2-.4 4.400-2.800 3.800-2 1.600-5.600 1.600-7.800-.4z" fill="#ffc2dc" ${st('#d9608f')}/>`),
    b_water: s(`<path d="M8 9h8l1 10.400q.1 1.600-1.500 1.600h-7Q6.900 21 7 19.400z" fill="#cfeafb" ${st('#4f92b4')}/><rect x="9.600" y="5.400" width="4.800" height="3.600" rx="1" fill="#6cb8e6" ${st('#4f92b4')}/><circle cx="18.600" cy="6" r="2" fill="#eef8ff" ${st('#8fcbe8', 1)}/><circle cx="20.800" cy="11" r="1.200" fill="#eef8ff" ${st('#8fcbe8', .9)}/>`),
    b_sweet: s(`<rect x="5.600" y="8" width="12.800" height="13" rx="2.600" fill="#fdf6ea" ${st('#a8682a')}/><rect x="6.600" y="4.400" width="10.800" height="3.600" rx="1.200" fill="#ea6a5e" ${st('#b03a3a')}/><circle cx="9.400" cy="17.600" r="1.900" fill="#ff8fb4"/><circle cx="14.200" cy="17.800" r="1.900" fill="#6cb8e6"/><circle cx="11.800" cy="14" r="1.900" fill="#ffd36e"/><circle cx="15.400" cy="13.400" r="1.500" fill="#9bd36f"/>`),
    b_wild: s(`<path d="M6.200 14.800a2.500 2.500 0 1 0 3 3l6.600-6.600a2.500 2.500 0 1 0 2-4.800 2.500 2.500 0 1 0-4.800 2L6.400 15" fill="#fff6e8" ${st('#b98a5c')}/>`),
    b_dream: s(`<path d="M12 2.800l2.700 5.700 6.100.8-4.500 4.300 1.100 6.100L12 16.800l-5.400 2.900 1.100-6.100-4.500-4.300 6.100-.8z" fill="#ffd36e" ${st('#c9a02a')}/><path d="M9.400 9.200q.8-1.600 2-2.400" ${st('#fff', 1.4)} fill="none"/>`),
    b_hard: s(`<ellipse cx="12" cy="13.400" rx="7.600" ry="6" fill="#ffc2d0" ${st('#c4567c')}/><path d="M8 18.600v2M15.800 18.600v2" ${st('#c4567c', 2)}/><path d="M6.600 9.200L6.200 6l3.200 1.800" fill="#ffc2d0" ${st('#c4567c')}/><path d="M10.800 9h3.600" ${st('#7a3a4a', 1.6)}/><circle cx="7.600" cy="12.400" r=".8" fill="#4a2a3a"/><circle cx="12.600" cy="4.400" r="2.300" fill="#ffd36e" ${st('#c9a02a', 1.1)}/>`),
    shoes: s(`<path d="M3 15.400V9.600q2 1 4-.8 1.800 4 6 4.600l5.600 1q2.600.6 2.400 3v.6H3z" fill="#8cc4f0" ${st('#3f7fae')}/><path d="M3 18h18v1.800H4.400Q3 19.800 3 18z" fill="#fff" ${st('#3f7fae')}/><path d="M9.400 12l-1.200 1.400M11.800 13l-1 1.500" ${st('#fff', 1.3)}/>`),
    note: s(`<rect x="5" y="3" width="14" height="18" rx="2" fill="#9bd36f" ${st('#4a7a2e')}/><path d="M8.400 3v18" ${st('#4a7a2e', 1.1)}/><rect x="10.400" y="6.400" width="6.400" height="4.400" rx=".8" fill="#fffdf8"/><path d="M11.600 8h4M11.600 9.400h2.600" ${st('#4a7a2e', .9)}/>`),
    lucky: s(`<circle cx="12" cy="12" r="8.800" fill="#ffd36e" ${st('#c9922a')}/><circle cx="12" cy="12" r="6.200" fill="none" ${st('#e8b23d', 1.1)}/><path d="M12 7.600c2 0 2 2.400.4 3.600C14.400 10 16.600 11 16 12.800c-.6 1.600-2.800 1.200-3.600-.4.400 2-1 3.800-2.600 3.200-1.800-.6-1.200-2.800.4-3.600-2 .4-3.800-1-3.200-2.600.6-1.800 2.800-1.200 3.600.4C10.200 9 10.600 7.600 12 7.600z" fill="#7cc46a"/>`),
    ever: s(`<path d="M5 16.600q-1-6 3.400-9.400Q14 3.400 18.400 8q3 4.600.6 9-1.400 3-6.600 3-6.200 0-7.400-3.400z" fill="#c9c3b8" ${st('#7a736a')}/><path d="M8.600 9.600q1.400-1.600 3.400-1.800" ${st('#fff', 1.6)} fill="none"/><path d="M9.400 14h5.200M12 11.400v5.200" ${st('#7a736a', 1.5)} transform="rotate(45 12 14)"/>`),
    moon: s(`<path d="M5.600 15.600q-1.400-5.600 2.800-8.800 5.200-3.400 9.400.8 3 4.200.6 8.800-1.400 3-6 3-5.600 0-6.800-3.800z" fill="#6a78b8" ${st('#3a4480')}/><path d="M13.600 7.800a4.600 4.600 0 1 0 2.600 7.600 3.900 3.900 0 0 1-2.600-7.600z" fill="#ffe68a"/>`),
  };
  for (const id in ADV_TMS) o[id] = card(ADV_TYPES[ADV_MOVES[ADV_TMS[id][0]].t].c);
  return o;
})();
