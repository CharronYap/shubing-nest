/* ================= 出門冒險 大改版的資料（2026-12-19，企劃 docs/出門冒險企劃_1219.md） =================
   js/advdoor.js 在 js/advdata.js 後面、js/adv.js 前面載入。這裡只加東西，不改 advdata.js 原本的：
   - 個性 ADV_NATURES、特性 ADV_ABIL、新狀態（燙燙、凍凍、超黏）
   - 新招式效果的欄位（寫在下面）、新招式、五隻娃娃（館主和冠軍，打贏以後加入）
   - 原本每種小怪的特性 ab、練習點數 y、帶著的東西、新道具
   新的招式欄位：
     pt 守住（這回合打不到，連用越來越容易失敗）、rc 反作用（打到的幾成自己也扣）、bd 纏住（每回合扣 1/8、跑不掉）、
     sd 黏上去（每回合吸 1/8 給對面）、fe 聚氣（之後比較容易打得特別準）、rest 睡覺回滿、haze 能力升降全部歸零、
     wx 天氣（rain 下雨、sun 大太陽、snow 下雪）、ut 打完就換、fix 固定傷害（數字，或 'lv' 等級那麼多）、
     hits [最少, 最多] 隨機打幾下、yawn 下一回合結束睡著、scf 自己分心的機率、bp 用自己的耐打算傷害、rev 這回合被打過威力加倍、
     st 的狀態多了 brn 燙燙、frz 凍凍、tox 超黏 */

/* ---------- 個性：一項 ×1.1、一項 ×0.9（列 = 升的那項，欄 = 降的那項；斜的沒有變化） ---------- */
const ADV_NATURES = [
  '普通', '莽撞', '單純', '衝動', '固執',
  '溫和', '認真', '悠哉', '倔強', '慢吞吞',
  '文靜', '愛幻想', '乖巧', '古靈精怪', '愛發呆',
  '溫柔', '沉穩', '天真', '害羞', '慎重',
  '膽小', '急躁', '開朗', '好動', '隨和',
];
const ADV_SK = ['hp', 'atk', 'def', 'spa', 'spd', 'spe'];
// 第 n 種個性：升哪一項、降哪一項（ADV_SK 的位置，1～5；一樣 = 沒有變化）
const advNt = n => [Math.floor(n / 5) + 1, n % 5 + 1];
// 天生資質最高的那一項說一句話（像原版的「個性描述」）
const ADV_BEST = {hp: '身體很好', atk: '力氣很大', def: '很耐打', spa: '很會想事情', spd: '不容易緊張', spe: '跑得很快'};

/* ---------- 狀態 ---------- */
Object.assign(ADV_STATUS, {brn: '燙燙', frz: '凍凍', tox: '超黏'});
// 哪些屬性不會得到哪些狀態
const ADV_ST_IMMUNE = {wet: ['water'], stk: ['sweet'], tox: ['sweet'], frz: ['water'], brn: ['hard']};

/* ---------- 天氣 ---------- */
const ADV_WX = {
  rain: {n: '下雨', on: '下起雨來了！', go: '雨停了。', up: 'water', down: 'sweet'},
  sun:  {n: '大太陽', on: '太陽變得好大！', go: '太陽沒那麼大了。', up: 'sweet', down: 'water'},
  snow: {n: '下雪', on: '開始下雪了！', go: '雪停了。', hurt: 1},
};

/* ---------- 特性 ---------- */
const ADV_ABIL = {
  pinch_soft:  {n: '棉花心', d: '體力剩三分之一以下的時候，棉花招變強。', pinch: 'soft'},
  pinch_water: {n: '泡泡心', d: '體力剩三分之一以下的時候，泡泡招變強。', pinch: 'water'},
  pinch_sweet: {n: '甜心', d: '體力剩三分之一以下的時候，點心招變強。', pinch: 'sweet'},
  pinch_wild:  {n: '元氣爆發', d: '體力剩三分之一以下的時候，元氣招變強。', pinch: 'wild'},
  pinch_dream: {n: '靈感', d: '體力剩三分之一以下的時候，星星招變強。', pinch: 'dream'},
  pinch_hard:  {n: '硬碰硬', d: '體力剩三分之一以下的時候，硬幣招變強。', pinch: 'hard'},
  scary:   {n: '兇巴巴', d: '上場的時候瞪對方，對方力氣降一階。'},
  sticky:  {n: '黏手', d: '被力氣招打到，30% 讓對方黏黏。'},
  wetbody: {n: '濕身體', d: '被力氣招打到，30% 讓對方濕答答。'},
  drizzle: {n: '招雨', d: '上場就下雨。'},
  sunny:   {n: '招太陽', d: '上場就出大太陽。'},
  chloro:  {n: '曬太陽', d: '大太陽的時候速度變兩倍。'},
  swim:    {n: '愛下雨', d: '下雨的時候速度變兩倍。'},
  sturdy:  {n: '很硬', d: '體力滿的時候，不會被一招打倒。'},
  awake:   {n: '睡不著', d: '不會睡著。'},
  cure:    {n: '換下來就好了', d: '換下場的時候，狀態就好了。'},
  regen:   {n: '回神', d: '換下場的時候回三分之一體力。'},
  speedup: {n: '越跑越快', d: '每回合結束，速度升一階。'},
  guts:    {n: '不服輸', d: '有狀態的時候力氣變 1.5 倍，燙燙也不會讓力氣招變弱。'},
  tech:    {n: '小技巧', d: '威力 60 以下的招變 1.5 倍。'},
  luck:    {n: '好運氣', d: '招式附帶的效果，機率變兩倍。'},
  lazy:    {n: '懶散', d: '每兩回合才動一次。'},
  pickup:  {n: '撿東西', d: '比完有時候會撿到東西。'},
  runaway: {n: '溜得快', d: '野生的比賽一定逃得掉。'},
  focus:   {n: '很專心', d: '同屬性的招變 2 倍（本來是 1.5 倍）。'},
  thick:   {n: '軟綿綿', d: '被力氣招打到，只痛四分之三。'},
  float:   {n: '飄飄的', d: '元氣招打不到。'},
  absorb:  {n: '吸水', d: '泡泡招打不到，還會回四分之一體力。'},
  peek:    {n: '看穿', d: '上場的時候說出對方帶著什麼。'},
};
// 撿東西撿到的（機率 10%）
const ADV_PICKUP = ['cocoa', 'cocoa', 'mint', 'cookie', 'milk', 'bar', 'cake'];

/* ---------- 新招式 ---------- */
Object.assign(ADV_MOVES, {
  // 薯餅（冠軍）
  pat:       {n: '慢慢拍', t: 'soft', c: 'p', pw: 40, ac: 100, pp: 35, d: '慢慢拍一下。'},
  space:     {n: '發呆', t: 'dream', c: 'x', ac: 100, pp: 30, fs: {atk: -1}, d: '對方看著看著也放空，力氣降一階。'},
  yawn:      {n: '打哈欠', t: 'soft', c: 'x', ac: 0, pp: 10, yawn: 1, d: '對方下一回合結束的時候睡著。'},
  cloud:     {n: '看雲', t: 'dream', c: 's', pw: 55, ac: 100, pp: 25, cf: 10, d: '10% 讓對方分心。'},
  hugtree:   {n: '抱樹', t: 'soft', c: 'x', ac: 0, pp: 10, heal: .5, d: '抱著樹休息，回一半體力。'},
  late:      {n: '慢半拍', t: 'soft', c: 'p', pw: 70, ac: 100, pp: 15, pri: -1, rev: 1, d: '一定最後出手；這回合被打過的話威力加倍。'},
  cloudpillow:{n: '雲朵枕頭', t: 'dream', c: 's', pw: 80, ac: 100, pp: 15, st: ['slp', 20], d: '20% 讓對方睡著。'},
  nap:       {n: '午睡時間', t: 'soft', c: 'x', ac: 0, pp: 5, rest: 1, d: '自己睡 2 回合，體力回滿、狀態清掉。'},
  spacebeam: {n: '發呆光波', t: 'dream', c: 's', pw: 110, ac: 85, pp: 5, fs: {spd: -1}, fsc: 30, d: '30% 對方定力降一階。'},
  // 蛋黃哥（棉花館）
  flop:      {n: '癱下去', t: 'soft', c: 'p', pw: 40, ac: 100, pp: 35, d: '整顆癱到對方身上。'},
  meh:       {n: '好麻煩', t: 'soft', c: 'x', ac: 100, pp: 30, fs: {spe: -1}, d: '懶會傳染，對方速度降一階。'},
  turnover:  {n: '翻身', t: 'soft', c: 'p', pw: 55, ac: 95, pp: 25, d: '翻過去壓一下。'},
  mushy:     {n: '軟爛', t: 'soft', c: 'x', ac: 0, pp: 10, pri: 4, pt: 1, d: '這回合怎樣都打不到牠（連用容易失敗）。'},
  eggshell:  {n: '躲回蛋殼', t: 'hard', c: 'x', ac: 0, pp: 20, ss: {def: 2}, d: '耐打升兩階。'},
  snooze:    {n: '再躺五分鐘', t: 'soft', c: 'x', ac: 0, pp: 10, heal: .5, d: '回一半體力。'},
  goo:       {n: '黏糊糊', t: 'sweet', c: 's', pw: 65, ac: 100, pp: 20, st: ['stk', 30], d: '30% 讓對方黏黏。'},
  whatever:  {n: '算了', t: 'soft', c: 'x', ac: 0, pp: 5, haze: 1, d: '場上兩隻的能力升降全部歸零。'},
  flatten:   {n: '全身攤平', t: 'soft', c: 'p', pw: 120, ac: 100, pp: 5, bp: 1, d: '用自己的耐打算傷害，不用力氣。'},
  // 彈跳豬（泡泡館）
  chomp:     {n: '咬一口', t: 'wild', c: 'p', pw: 45, ac: 100, pp: 30, d: '張大嘴巴。'},
  hmph:      {n: '哼！', t: 'wild', c: 'x', ac: 0, pp: 30, ss: {atk: 1}, d: '自己力氣升一階。'},
  kickwater: {n: '踢水', t: 'water', c: 's', pw: 40, ac: 100, pp: 25, st: ['wet', 30], d: '30% 讓對方濕答答。'},
  bounce:    {n: '我要跳了喔', t: 'wild', c: 'p', pw: 65, ac: 95, pp: 20, fl: 30, d: '跳起來壓下去，30% 讓對方嚇一跳。'},
  notmad:    {n: '我才沒有生氣', t: 'wild', c: 'x', ac: 0, pp: 15, ss: {atk: 2, spd: -1}, d: '力氣升兩階，定力降一階。'},
  spout:     {n: '大噴水', t: 'water', c: 's', pw: 80, ac: 100, pp: 15, d: '一大口水噴出去。'},
  outta:     {n: '誰擋路', t: 'wild', c: 'p', pw: 85, ac: 100, pp: 10, fs: {def: -1}, d: '撞開，對方耐打降一階。'},
  rampage:   {n: '大鬧一場', t: 'wild', c: 'p', pw: 120, ac: 100, pp: 10, rc: 1 / 3, d: '自己也扣打出去傷害的三分之一。'},
  tsunami:   {n: '浴缸大海嘯', t: 'water', c: 's', pw: 110, ac: 80, pp: 5, d: '整缸水倒過來。'},
  // 貓咪老師（點心館）
  catpaw:    {n: '貓拳', t: 'wild', c: 'p', pw: 40, ac: 100, pp: 35, d: '肉球打一下。'},
  bigboss:   {n: '本大爺在此', t: 'dream', c: 'x', ac: 100, pp: 30, fs: {atk: -1}, d: '對方力氣降一階。'},
  sneaksnack:{n: '偷吃', t: 'sweet', c: 'p', pw: 60, ac: 100, pp: 25, dr: .5, d: '打到的一半變成自己的體力。'},
  tsundere:  {n: '嘴硬心軟', t: 'sweet', c: 's', pw: 30, ac: 100, pp: 20, hits: 2, d: '先兇一句再摸頭，一次打兩下。'},
  poisontest:{n: '試毒', t: 'sweet', c: 'x', ac: 90, pp: 15, st: ['tox', 100], d: '塞一塊有問題的點心，對方超黏（每回合扣的越來越多）。'},
  snackshelf:{n: '點心櫃', t: 'sweet', c: 'x', ac: 0, pp: 10, heal: .5, d: '回一半體力。'},
  twodrinks: {n: '喝兩杯', t: 'dream', c: 'x', ac: 0, pp: 10, ss: {spa: 2}, scf: 50, d: '心思升兩階，可是一半機會自己分心。'},
  bigform:   {n: '變大', t: 'dream', c: 'x', ac: 0, pp: 5, ss: {atk: 1, spa: 1}, d: '力氣、心思各升一階。'},
  nyanroar:  {n: '本大爺發威', t: 'dream', c: 's', pw: 120, ac: 90, pp: 5, d: '露出真面目。'},
  // 龍龍（元氣館）
  tailwhip:  {n: '甩尾巴', t: 'wild', c: 'p', pw: 40, ac: 100, pp: 35, d: '尾巴甩過去。'},
  hehe:      {n: '嘿嘿', t: 'dream', c: 'x', ac: 100, pp: 30, fs: {def: -1}, d: '對方大意了，耐打降一階。'},
  leafhat:   {n: '放葉子', t: 'wild', c: 'x', ac: 100, pp: 15, fs: {acc: -1}, d: '在對方頭上放一片葉子，對方命中降一階。'},
  peekaboo:  {n: '躲起來', t: 'wild', c: 'x', ac: 0, pp: 15, ss: {eva: 1}, d: '捉迷藏，自己閃開的機會升一階。'},
  prank:     {n: '惡作劇', t: 'dream', c: 's', pw: 60, ac: 100, pp: 20, cf: 30, d: '30% 讓對方分心。'},
  notme:     {n: '剛剛不是我', t: 'wild', c: 'p', pw: 70, ac: 100, pp: 15, ut: 1, d: '打完馬上跟後面的隊友換手。'},
  dinohead:  {n: '恐龍頭槌', t: 'hard', c: 'p', pw: 90, ac: 90, pp: 10, fl: 30, d: '30% 讓對方嚇一跳。'},
  rawr:      {n: '吼～', t: 'wild', c: 's', pw: 80, ac: 100, pp: 10, fs: {spa: -1}, fsc: 30, d: '30% 對方心思降一階。'},
  dinorush:  {n: '恐龍大進擊', t: 'wild', c: 'p', pw: 120, ac: 100, pp: 5, ss: {def: -1, spd: -1}, d: '打完自己耐打、定力各降一階。'},
  // 大家都可以學的（招式卡、新小怪）
  hotcocoa:  {n: '熱可可潑', t: 'sweet', c: 's', pw: 60, ac: 100, pp: 20, st: ['brn', 20], d: '20% 讓對方燙燙。'},
  marshmallow:{n: '烤棉花糖', t: 'sweet', c: 'x', ac: 85, pp: 15, st: ['brn', 100], d: '讓對方燙燙（每回合扣一點、力氣招變弱）。'},
  icecube:   {n: '冰塊', t: 'water', c: 's', pw: 55, ac: 100, pp: 20, st: ['frz', 10], d: '10% 讓對方凍凍。'},
  icecream:  {n: '冰淇淋頭痛', t: 'water', c: 's', pw: 90, ac: 100, pp: 10, st: ['frz', 10], d: '10% 讓對方凍凍。'},
  raindance: {n: '求雨', t: 'water', c: 'x', ac: 0, pp: 5, wx: 'rain', d: '下 5 回合的雨：泡泡招變強、點心招變弱。'},
  sunnyday:  {n: '曬棉被', t: 'sweet', c: 'x', ac: 0, pp: 5, wx: 'sun', d: '出 5 回合的大太陽：點心招變強、泡泡招變弱。'},
  snowday:   {n: '下雪了', t: 'water', c: 'x', ac: 0, pp: 5, wx: 'snow', d: '下 5 回合的雪：不是棉花、泡泡的每回合扣一點。'},
  wrap:      {n: '圍巾纏纏', t: 'soft', c: 'p', pw: 25, ac: 90, pp: 20, bd: 1, d: '纏住對方 4～5 回合，每回合扣一點，而且跑不掉。'},
  seed:      {n: '黏上去', t: 'sweet', c: 'x', ac: 90, pp: 10, sd: 1, d: '每回合從對方吸一點體力過來。'},
  focusup:   {n: '深呼吸', t: 'dream', c: 'x', ac: 0, pp: 30, fe: 1, d: '之後比較容易打得特別準。'},
  hide2:     {n: '縮進殼裡', t: 'hard', c: 'x', ac: 0, pp: 10, pri: 4, pt: 1, d: '這回合打不到（連用容易失敗）。'},
  quickhit:  {n: '偷偷戳', t: 'wild', c: 'p', pw: 40, ac: 100, pp: 30, pri: 1, d: '一定先出手。'},
  furyswipe: {n: '亂抓一通', t: 'wild', c: 'p', pw: 18, ac: 80, pp: 15, hits: [2, 5], d: '抓 2～5 下。'},
  headslam:  {n: '用力撞', t: 'hard', c: 'p', pw: 100, ac: 100, pp: 15, rc: 1 / 4, d: '自己也扣打出去傷害的四分之一。'},
  bounceback:{n: '打完就跑', t: 'dream', c: 's', pw: 70, ac: 100, pp: 15, ut: 1, d: '打完馬上跟後面的隊友換手。'},
  nightshade:{n: '鬼故事', t: 'dream', c: 's', pw: 1, ac: 100, pp: 15, fix: 'lv', d: '扣的體力跟自己的等級一樣多。'},
  coinflip:  {n: '擲硬幣', t: 'hard', c: 'p', pw: 1, ac: 90, pp: 10, fix: 30, d: '一定扣 30。'},
  sleepy:    {n: '搖籃曲', t: 'dream', c: 'x', ac: 60, pp: 15, st: ['slp', 100], d: '讓對方睡著。'},
  cutecry:   {n: '撒嬌', t: 'soft', c: 'x', ac: 100, pp: 20, fs: {atk: -2}, d: '對方力氣降兩階。'},
  bubblebeam:{n: '泡泡光線', t: 'water', c: 's', pw: 65, ac: 100, pp: 20, fs: {spe: -1}, fsc: 10, d: '10% 對方速度降一階。'},
  sugarrush: {n: '吃糖衝刺', t: 'sweet', c: 'p', pw: 80, ac: 100, pp: 15, ss: {spe: 1}, ssc: 30, d: '30% 自己速度升一階。'},
  stardust:  {n: '星星粉', t: 'dream', c: 's', pw: 80, ac: 100, pp: 15, fs: {spd: -1}, fsc: 20, d: '20% 對方定力降一階。'},
  ironcoin:  {n: '硬幣雨', t: 'hard', c: 'p', pw: 80, ac: 100, pp: 15, fs: {def: -1}, fsc: 20, d: '20% 對方耐打降一階。'},
  cottonwall:{n: '棉花牆', t: 'soft', c: 'x', ac: 0, pp: 10, ss: {def: 1, spd: 1}, d: '耐打、定力各升一階。'},
});

/* ---------- 五隻娃娃（館主、冠軍，打贏以後加入；底子照 docs/出門冒險企劃_1205.md 三、加起來都是 450） ---------- */
Object.assign(ADV_SP, {
  egg:     {n: '蛋黃哥', doll: 1, t: ['soft'], b: [125, 40, 115, 50, 100, 20], ex: 70, rate: 45, ab: ['thick', 'cure'], y: {hp: 2},
            d: '最耐打、最慢、最不想動。比賽比到一半會躺下來。',
            ls: [[1, 'flop'], [1, 'meh'], [7, 'turnover'], [13, 'mushy'], [20, 'eggshell'], [27, 'snooze'], [34, 'goo'], [42, 'whatever'], [48, 'flatten']]},
  moodeng: {n: '彈跳豬', doll: 1, t: ['water', 'wild'], b: [95, 120, 80, 40, 55, 60], ex: 70, rate: 45, ab: ['guts', 'scary'], y: {atk: 2},
            d: '力氣最大，脾氣也最大。不准你贏！！',
            ls: [[1, 'chomp'], [1, 'hmph'], [6, 'kickwater'], [12, 'bounce'], [19, 'notmad'], [26, 'spout'], [33, 'outta'], [41, 'rampage'], [48, 'tsunami']]},
  nyanko:  {n: '貓咪老師', doll: 1, t: ['sweet', 'dream'], b: [90, 75, 70, 105, 70, 40], ex: 70, rate: 45, ab: ['focus', 'peek'], y: {spa: 2},
            d: '什麼都會一點，心思很高。本大爺的點心，誰都不准碰。',
            ls: [[1, 'catpaw'], [1, 'bigboss'], [7, 'sneaksnack'], [13, 'tsundere'], [20, 'poisontest'], [27, 'snackshelf'], [34, 'twodrinks'], [42, 'bigform'], [48, 'nyanroar']]},
  dino:    {n: '龍龍', doll: 1, t: ['wild', 'hard'], b: [70, 100, 75, 70, 45, 90], ex: 70, rate: 45, ab: ['scary', 'pinch_wild'], y: {atk: 1, spe: 1},
            d: '又快又會打，可是怕心思招。最喜歡躲貓貓。',
            ls: [[1, 'tailwhip'], [1, 'hehe'], [6, 'leafhat'], [12, 'peekaboo'], [18, 'prank'], [25, 'notme'], [32, 'dinohead'], [40, 'rawr'], [48, 'dinorush']]},
  sloth:   {n: '薯餅', doll: 1, t: ['soft', 'dream'], b: [100, 50, 85, 80, 105, 30], ex: 90, rate: 45, ab: ['thick', 'regen'], y: {spd: 2},
            d: '很慢，但是很難打倒。這是薯餅的小窩。',
            ls: [[1, 'pat'], [1, 'space'], [6, 'yawn'], [12, 'cloud'], [18, 'hugtree'], [24, 'late'], [31, 'cloudpillow'], [40, 'nap'], [48, 'spacebeam']]},
});
// 蛋黃哥當館主的時候是「懶散」（每兩回合才動一次）；加入以後換回自己的特性

/* ---------- 原本的小怪和娃娃：特性 ab（隨機一個）、打倒給的練習點數 y ---------- */
const ADV_SP_MORE = {
  dog:    {ab: ['pinch_wild', 'speedup'], y: {spe: 2}},
  piggy:  {ab: ['pinch_hard', 'sturdy'], y: {def: 2}},
  snoopy: {ab: ['pinch_dream', 'tech'], y: {spa: 2}},
  platy:  {ab: ['pinch_water', 'regen'], y: {spd: 2}},
  dust:   {ab: ['pickup', 'cure'], y: {spe: 1}},
  sock:   {ab: ['tech', 'scary'], y: {atk: 1}},
  button: {ab: ['sturdy', 'pinch_hard'], y: {def: 1}},
  sugar:  {ab: ['sticky', 'pinch_sweet'], y: {spa: 1}},
  drop:   {ab: ['wetbody', 'swim'], y: {spa: 1}},
  hog:    {ab: ['chloro', 'pinch_wild'], y: {atk: 1}},
  plane:  {ab: ['runaway', 'float'], y: {spe: 1}},
  shroom: {ab: ['luck', 'awake'], y: {spa: 2}},
  pillow: {ab: ['thick', 'awake'], y: {hp: 2}},
  snow:   {ab: ['thick', 'wetbody'], y: {hp: 1}},
};
for (const [k, v] of Object.entries(ADV_SP_MORE)) if (ADV_SP[k]) Object.assign(ADV_SP[k], v);

/* ---------- 新道具 ----------
   k：ball 交朋友、heal 回體力、cure 解狀態、revive 復活、pp 回招式次數、hold 帶在身上、evo 讓小怪長大、spray 香包、key 重要的東西
   shop：哪一間小店開始賣（0 小窩後門、1 棉被鎮、2 浴缸港、3 點心街、4 落葉森林村）；沒寫的不賣 */
Object.assign(ADV_ITEMS, {
  tart:   {n: '草莓塔', p: 10, k: 'ball', bonus: 2, shop: 2, d: '交朋友用，比杯子蛋糕更容易成功。'},
  feast:  {n: '豪華大餐', p: 0, k: 'ball', bonus: 255, d: '一定交得到朋友。只有一個，好好留著。'},
  juice:  {n: '果汁', p: 8, k: 'heal', hp: 100, shop: 2, d: '回 100 體力。'},
  soup:   {n: '熱湯', p: 15, k: 'heal', hp: 999, shop: 3, d: '體力全部回滿。'},
  bar:    {n: '能量棒', p: 6, k: 'pp', shop: 1, d: '一隻的招式次數全部回滿。'},
  sachet: {n: '香包', p: 4, k: 'spray', steps: 100, shop: 0, d: '100 步之內，比帶頭那隻弱的小怪不會跑出來。'},
  // 帶在身上（隊伍裡點「帶東西」）
  crumbs: {n: '吃剩的餅乾', p: 0, k: 'hold', d: '帶著：每回合結束回一點體力。'},
  bmilk:  {n: '睡前牛奶', p: 6, k: 'hold', shop: 1, d: '帶著：體力剩一半以下的時候喝掉，回四分之一（用一次）。'},
  mleaf:  {n: '薄荷葉', p: 6, k: 'hold', shop: 2, d: '帶著：有狀態的時候吃掉，狀態就好了（用一次）。'},
  b_soft: {n: '棉花糖', p: 0, k: 'hold', boost: 'soft', d: '帶著：棉花招變強一點。'},
  b_water:{n: '泡泡水', p: 0, k: 'hold', boost: 'water', d: '帶著：泡泡招變強一點。'},
  b_sweet:{n: '糖果罐', p: 0, k: 'hold', boost: 'sweet', d: '帶著：點心招變強一點。'},
  b_wild: {n: '骨頭', p: 0, k: 'hold', boost: 'wild', d: '帶著：元氣招變強一點。'},
  b_dream:{n: '星星貼紙', p: 0, k: 'hold', boost: 'dream', d: '帶著：星星招變強一點。'},
  b_hard: {n: '小存錢筒', p: 0, k: 'hold', boost: 'hard', d: '帶著：硬幣招變強一點。'},
  shoes:  {n: '跑步鞋', p: 0, k: 'hold', d: '帶著：有時候會先出手。'},
  note:   {n: '學習筆記', p: 0, k: 'hold', d: '帶著：沒上場也拿全部的經驗。'},
  lucky:  {n: '幸運幣', p: 0, k: 'hold', d: '帶著：打贏拿到的幣變兩倍（每天的上限不變）。'},
  ever:   {n: '不長大石', p: 0, k: 'hold', d: '帶著：不會長大。'},
  moon:   {n: '月亮石', p: 0, k: 'evo', d: '讓某些小怪長大。'},
});
const ADV_ITEM_KINDS = [
  ['交朋友', ['ball']], ['回復', ['heal', 'cure', 'revive', 'pp']], ['帶著的', ['hold']], ['其他', ['spray', 'evo', 'key']],
];
// 背包、小店的順序：原本的在前面，新的照上面加的順序
for (const id of Object.keys(ADV_ITEMS)) if (!ADV_ITEM_ORDER.includes(id)) ADV_ITEM_ORDER.push(id);
for (const id of ['cookie', 'cake', 'cocoa', 'milk', 'mint', 'pillow']) if (ADV_ITEMS[id].shop == null) ADV_ITEMS[id].shop = 0;

// 等級上限（初版 50；冠軍 44 級左右，打完還可以練）
const ADV_MAX_LV = 50;
