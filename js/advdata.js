/* ================= 出門冒險：資料（2026-12-05，企劃 docs/出門冒險企劃_1205.md） =================
   玩法照收集怪物遊戲：6 項數值、6 種屬性、招式有威力和效果、升級學招、送點心交朋友。名字、招式、屬性表、小怪都是小窩自己的。
   這個檔和 js/adv.js 只有點進冒險才載入（js/advdoor.js），不放進 NEST_JS。存檔在 S.album.adv（js/adv.js 的 advData）。

   數值：hp 體力、atk 力氣、def 耐打、spa 心思、spd 定力、spe 速度。
   招式：t 屬性、c 類（p 力氣招、s 心思招、x 變化招）、pw 威力、ac 命中（0 = 一定中）、pp 次數、pri 先後（1 先出手），
     效果：st [狀態, 機率]（slp 睡著、wet 濕答答、stk 黏黏）、cf 分心機率、fl 嚇一跳機率、
     fs {對方能力: 升降} ＋ fsc 機率、ss {自己能力: 升降}（ssc 機率，沒寫 = 一定）、
     dr 吸回打到的幾成、hits 打幾下、heal 回幾成體力、chg 兩回合招（'dig' 鑽到地下、'fly' 飛上去，第一回合打不到；cs 第一回合那句換掉）、cr 容易打得特別準 */

const ADV_TYPES = {
  soft:  {n: '棉花', c: '#f39cc0'},
  water: {n: '泡泡', c: '#6cb8e6'},
  sweet: {n: '點心', c: '#f2b33d'},
  wild:  {n: '元氣', c: '#7cc46a'},
  dream: {n: '星星', c: '#9d8fe0'},
  hard:  {n: '硬幣', c: '#9a98ad'},
};
// 相剋：每種剛好打 2 種很有效、2 種不太有效（含自己）；也剛好怕 2 種、擋 2 種
const ADV_CHART = {
  soft:  {water: 2, hard: 2, soft: .5, sweet: .5},
  water: {sweet: 2, dream: 2, water: .5, soft: .5},
  sweet: {wild: 2, soft: 2, sweet: .5, water: .5},
  wild:  {soft: 2, hard: 2, wild: .5, dream: .5},
  dream: {wild: 2, water: 2, dream: .5, hard: .5},
  hard:  {dream: 2, sweet: 2, hard: .5, wild: .5},
};
// 為什麼（圖鑑最後一頁的屬性表用）
const ADV_WHY = {
  'soft>water': '棉花一吸，泡泡就不見了', 'soft>hard': '硬幣掉進棉花裡，一點聲音都沒有',
  'water>sweet': '點心泡到水就軟掉了', 'water>dream': '一盆水潑過去，數星星的就醒了',
  'sweet>wild': '再有元氣，看到點心也會停下來', 'sweet>soft': '窩在棉花裡的，聞到點心就爬出來了',
  'wild>soft': '棉花最好咬（問皮蛋）', 'wild>hard': '元氣一撞，存錢筒就翻了',
  'dream>wild': '一起數星星，跑累的就睡著了', 'dream>water': '看到滿天星星，玩水的也安靜下來',
  'hard>dream': '存錢筒叮叮響，數星星的數錯了', 'hard>sweet': '硬幣一敲，點心就碎了',
};
const ADV_STAT = {hp: '體力', atk: '力氣', def: '耐打', spa: '心思', spd: '定力', spe: '速度', acc: '命中', eva: '閃避'};
const ADV_STATUS = {slp: '睡著', wet: '濕答答', stk: '黏黏'};

/* ---------- 招式 ---------- */
const ADV_MOVES = {
  // 皮蛋
  pounce:   {n: '撲過去', t: 'wild', c: 'p', pw: 40, ac: 100, pp: 35, d: '撲過去。'},
  woof:     {n: '汪！', t: 'wild', c: 'x', ac: 100, pp: 30, fs: {def: -1}, d: '叫一聲，對方耐打降一階。'},
  zoom:     {n: '跑一圈就回來', t: 'wild', c: 'p', pw: 40, ac: 100, pp: 30, pri: 1, d: '一定先出手。'},
  hidenot:  {n: '我什麼都沒藏', t: 'dream', c: 'x', ac: 90, pp: 15, cf: 100, d: '讓對方分心。'},
  bonk:     {n: '骨頭敲敲', t: 'hard', c: 'p', pw: 60, ac: 100, pp: 20, d: '拿骨頭敲一下。'},
  slipper:  {n: '叼走拖鞋', t: 'wild', c: 'p', pw: 65, ac: 100, pp: 20, fl: 30, d: '30% 讓對方嚇一跳。'},
  dig:      {n: '挖洞找拖鞋', t: 'wild', c: 'p', pw: 80, ac: 100, pp: 10, chg: 'dig', d: '第一回合鑽到地下（打不到），第二回合打。'},
  found:    {n: '找到了！', t: 'wild', c: 'x', ac: 0, pp: 10, heal: .25, ss: {spe: 1}, d: '挖出藏好的點心吃掉，回四分之一體力、速度升一階。'},
  guard:    {n: '看家', t: 'wild', c: 'x', ac: 0, pp: 15, ss: {def: 1, spd: 1}, d: '耐打、定力各升一階。'},
  missile:  {n: '拖鞋飛彈', t: 'wild', c: 'p', pw: 120, ac: 85, pp: 5, d: '把藏起來的拖鞋全部丟出去。'},
  // 火腿
  bump:     {n: '撞一下', t: 'hard', c: 'p', pw: 40, ac: 100, pp: 35, d: '存錢筒很硬。'},
  daydream: {n: '你又在發呆', t: 'hard', c: 'x', ac: 100, pp: 30, fs: {spa: -1}, d: '對方心思降一階。'},
  roast:    {n: '吐槽', t: 'hard', c: 's', pw: 50, ac: 100, pp: 25, fs: {spa: -1}, fsc: 20, d: '20% 對方心思降一階。'},
  bank:     {n: '存錢筒', t: 'hard', c: 'x', ac: 0, pp: 20, ss: {def: 2}, d: '耐打升兩階。'},
  iknow:    {n: '其實我知道', t: 'dream', c: 'x', ac: 0, pp: 15, ss: {spa: 1, acc: 1}, d: '看穿對方，心思、命中各升一階。'},
  coin:     {n: '丟硬幣', t: 'hard', c: 'p', pw: 65, ac: 100, pp: 15, cr: 1, d: '比較容易打得特別準。'},
  scheme:   {n: '邪惡計畫', t: 'dream', c: 'x', ac: 0, pp: 10, ss: {spa: 2}, d: '心思升兩階。'},
  lecture:  {n: '長篇大論', t: 'hard', c: 's', pw: 90, ac: 100, pp: 10, d: '講很久。'},
  candy:    {n: '請你吃糖', t: 'sweet', c: 's', pw: 70, ac: 100, pp: 15, d: '硬塞一顆糖。'},
  drham:    {n: '邪惡豬排博士', t: 'dream', c: 's', pw: 110, ac: 90, pp: 5, d: '博士登場。'},
  // 史努比
  nose:     {n: '鼻子頂一下', t: 'wild', c: 'p', pw: 40, ac: 100, pp: 35, d: '用鼻子頂一下。'},
  readers:  {n: '各位讀者', t: 'dream', c: 'x', ac: 0, pp: 20, ss: {spa: 1}, d: '開場白，心思升一階。'},
  write:    {n: '寫一段', t: 'dream', c: 's', pw: 40, ac: 100, pp: 35, d: '寫一段故事給對方聽。'},
  act:      {n: '演一齣', t: 'dream', c: 's', pw: 25, ac: 100, pp: 15, hits: 2, d: '演兩段，打兩下。'},
  dish:     {n: '飯碗飛盤', t: 'sweet', c: 's', pw: 50, ac: 100, pp: 20, d: '把晚餐的碗當飛盤丟出去。'},
  dinner:   {n: '晚餐最重要', t: 'sweet', c: 'x', ac: 0, pp: 10, heal: .5, d: '回一半體力。'},
  blanket:  {n: '毯子披風', t: 'soft', c: 's', pw: 60, ac: 100, pp: 20, d: '披著毯子撲過去。'},
  dance:    {n: '快樂舞', t: 'dream', c: 'x', ac: 0, pp: 15, ss: {spa: 1, spe: 1}, d: '心思、速度各升一階。'},
  pilot:    {n: '王牌飛行員', t: 'dream', c: 's', pw: 90, ac: 95, pp: 10, chg: 'fly', d: '第一回合飛上椅背（打不到），第二回合俯衝。'},
  tub:      {n: '浴缸號出航', t: 'water', c: 's', pw: 85, ac: 100, pp: 10, d: '浴缸變成船衝過去。'},
  finale:   {n: '小說大結局', t: 'dream', c: 's', pw: 130, ac: 90, pp: 5, ss: {spa: -2}, d: '寫完自己心思降兩階。'},
  // 鴨比（1203-112：冒險初版做的時候還沒有鴨比，池塘邊加入）
  bubble:   {n: '吐泡泡', t: 'water', c: 's', pw: 40, ac: 100, pp: 35, d: '咕嚕咕嚕吐一串泡泡。'},
  huh:      {n: '咦？', t: 'water', c: 'x', ac: 100, pp: 30, fs: {spe: -1}, d: '慢半拍地問一聲，對方跟著慢下來，速度降一階。'},
  beak:     {n: '軟嘴巴啄', t: 'water', c: 'p', pw: 50, ac: 100, pp: 25, d: '用軟軟的嘴巴啄一下。'},
  nibble:   {n: '偷吃一口', t: 'sweet', c: 's', pw: 55, ac: 100, pp: 20, dr: .5, d: '偷吃對方的點心，打到的一半變成自己的體力。'},
  dive:     {n: '潛到水底', t: 'water', c: 'p', pw: 80, ac: 100, pp: 10, chg: 'dig', cs: '潛到水底了', d: '第一回合潛下去（打不到），第二回合從水底衝上來。'},
  footbath: {n: '泡腳時間', t: 'water', c: 'x', ac: 0, pp: 10, heal: .5, d: '把腳泡進水裡休息，回一半體力。'},
  glowstone:{n: '河底發光石', t: 'dream', c: 's', pw: 80, ac: 100, pp: 10, cf: 20, d: '拿出夢裡撿到的石頭，20% 讓對方分心。'},
  bathwave: {n: '浴缸大浪', t: 'water', c: 's', pw: 110, ac: 85, pp: 5, d: '整缸水一起潑出去。'},
  // 小怪
  roll:     {n: '滾過來', t: 'soft', c: 'p', pw: 40, ac: 100, pp: 35, d: '滾過來撞一下。'},
  dust:     {n: '揚灰塵', t: 'soft', c: 'x', ac: 100, pp: 15, fs: {acc: -1}, d: '對方命中降一階。'},
  curl:     {n: '縮成一團', t: 'soft', c: 'x', ac: 0, pp: 30, ss: {def: 1}, d: '耐打升一階。'},
  fluff:    {n: '毛球亂飛', t: 'soft', c: 's', pw: 50, ac: 100, pp: 25, d: '毛球飛得到處都是。'},
  sneeze:   {n: '哈啾', t: 'soft', c: 's', pw: 60, ac: 100, pp: 15, cf: 20, d: '20% 讓對方分心。'},
  bigball:  {n: '抱成一大團', t: 'soft', c: 'p', pw: 80, ac: 100, pp: 10, d: '整團壓過去。'},
  stinky:   {n: '臭臭味', t: 'wild', c: 'x', ac: 100, pp: 30, fs: {atk: -1}, d: '對方力氣降一階。'},
  paw:      {n: '撲撲', t: 'wild', c: 'p', pw: 45, ac: 100, pp: 30, d: '撲上去。'},
  knot:     {n: '打個結', t: 'wild', c: 'x', ac: 95, pp: 20, fs: {spe: -1}, d: '對方速度降一階。'},
  elastic:  {n: '鬆緊帶彈', t: 'wild', c: 'p', pw: 60, ac: 100, pp: 20, d: '拉長了彈回來。'},
  pair:     {n: '一雙一起上', t: 'wild', c: 'p', pw: 25, ac: 100, pp: 15, hits: 2, d: '左腳右腳，打兩下。'},
  button:   {n: '鈕扣彈', t: 'hard', c: 'p', pw: 40, ac: 100, pp: 35, d: '彈出去撞一下。'},
  shell:    {n: '縮起來', t: 'hard', c: 'x', ac: 0, pp: 30, ss: {def: 1}, d: '耐打升一階。'},
  thread:   {n: '線頭纏', t: 'wild', c: 'x', ac: 95, pp: 20, fs: {spe: -1}, d: '對方速度降一階。'},
  spin:     {n: '滾滾', t: 'hard', c: 'p', pw: 55, ac: 95, pp: 25, d: '立起來滾過去。'},
  stare:    {n: '四個洞瞪你', t: 'dream', c: 'x', ac: 100, pp: 20, fs: {spd: -1}, d: '對方定力降一階。'},
  pin:      {n: '釘牢牢', t: 'hard', c: 'p', pw: 75, ac: 95, pp: 15, d: '把對方釘住。'},
  sugar:    {n: '糖粒噴', t: 'sweet', c: 's', pw: 40, ac: 100, pp: 30, st: ['stk', 30], d: '30% 讓對方黏黏。'},
  yum:      {n: '好香喔', t: 'sweet', c: 'x', ac: 100, pp: 30, fs: {spe: -1}, d: '對方聞著聞著慢下來，速度降一階。'},
  web:      {n: '黏黏網', t: 'sweet', c: 'x', ac: 90, pp: 20, st: ['stk', 100], d: '讓對方黏黏。'},
  lick:     {n: '舔一口', t: 'sweet', c: 's', pw: 55, ac: 100, pp: 20, dr: .5, d: '打到的一半變成自己的體力。'},
  frost:    {n: '糖霜', t: 'sweet', c: 's', pw: 70, ac: 100, pp: 15, d: '撒一大片糖霜。'},
  splash:   {n: '小水花', t: 'water', c: 's', pw: 40, ac: 100, pp: 30, d: '濺一點水。'},
  swim:     {n: '游來游去', t: 'water', c: 'x', ac: 0, pp: 30, ss: {spe: 1}, d: '速度升一階。'},
  soak:     {n: '濺你一身', t: 'water', c: 'x', ac: 90, pp: 20, st: ['wet', 100], d: '讓對方濕答答。'},
  tailslap: {n: '尾巴拍水', t: 'water', c: 'p', pw: 55, ac: 100, pp: 25, d: '用尾巴拍。'},
  rain:     {n: '下大雨', t: 'water', c: 's', pw: 75, ac: 95, pp: 15, d: '下一陣大雨。'},
  dart:     {n: '紙飛機衝刺', t: 'dream', c: 'p', pw: 40, ac: 100, pp: 35, d: '咻地衝過來。'},
  drift:    {n: '飄來飄去', t: 'dream', c: 'x', ac: 0, pp: 20, ss: {eva: 1}, d: '閃避升一階。'},
  poke:     {n: '紙角戳', t: 'hard', c: 'p', pw: 50, ac: 100, pp: 25, d: '用尖尖的紙角戳。'},
  fold:     {n: '折一折', t: 'dream', c: 'x', ac: 0, pp: 20, ss: {spa: 1}, d: '心思升一階。'},
  lost:     {n: '迷路了', t: 'dream', c: 's', pw: 65, ac: 100, pp: 15, cf: 20, d: '20% 讓對方分心。'},
  prick:    {n: '刺刺', t: 'wild', c: 'p', pw: 40, ac: 100, pp: 35, d: '用刺刺戳。'},
  ball:     {n: '捲成球', t: 'wild', c: 'x', ac: 0, pp: 30, ss: {def: 1}, d: '耐打升一階。'},
  leaves:   {n: '落葉旋風', t: 'wild', c: 's', pw: 45, ac: 100, pp: 25, d: '葉子轉圈圈。'},
  spikeroll:{n: '滾刺球', t: 'wild', c: 'p', pw: 60, ac: 95, pp: 20, d: '捲起來滾過去。'},
  leafbed:  {n: '落葉被子', t: 'soft', c: 'x', ac: 0, pp: 10, heal: .5, d: '蓋著落葉休息，回一半體力。'},
  burst:    {n: '刺刺大爆發', t: 'wild', c: 'p', pw: 85, ac: 100, pp: 10, d: '刺全部豎起來。'},
  glow:     {n: '亮亮的', t: 'dream', c: 's', pw: 40, ac: 100, pp: 30, d: '亮一下。'},
  nightlight:{n: '晚安光', t: 'dream', c: 'x', ac: 75, pp: 15, st: ['slp', 100], d: '讓對方睡著。'},
  headbutt: {n: '蘑菇頭撞', t: 'wild', c: 'p', pw: 55, ac: 100, pp: 25, d: '用頭撞。'},
  spores:   {n: '發光粉', t: 'dream', c: 's', pw: 60, ac: 100, pp: 20, cf: 20, d: '20% 讓對方分心。'},
  moon:     {n: '吸收月光', t: 'dream', c: 'x', ac: 0, pp: 10, heal: .5, d: '回一半體力。'},
  fullmoon: {n: '滿月夜', t: 'dream', c: 's', pw: 90, ac: 100, pp: 10, d: '整片月光照下來。'},
  pillow:   {n: '枕頭壓', t: 'soft', c: 'p', pw: 65, ac: 100, pp: 25, d: '整顆壓下來。'},
  plush:    {n: '軟綿綿身體', t: 'soft', c: 'x', ac: 0, pp: 20, ss: {def: 1, spd: 1}, d: '耐打、定力各升一階。'},
  sleeptalk:{n: '夢話', t: 'dream', c: 's', pw: 60, ac: 100, pp: 20, cf: 20, d: '20% 讓對方分心。'},
  pillowwar:{n: '枕頭大戰', t: 'soft', c: 'p', pw: 90, ac: 100, pp: 10, d: '枕頭滿天飛。'},
  // 滾滾雪球（1203-87，聖誕市集期間才出現）
  snowball: {n: '丟雪球', t: 'water', c: 'p', pw: 40, ac: 100, pp: 30, cf: 10, d: '10% 讓對方分心。'},
  // 招式次數全部用完的時候（沒有屬性）
  flail:    {n: '亂揮一通', t: '', c: 'p', pw: 40, ac: 0, pp: 1, d: '招式都用完了，只好亂揮。'},
};

/* ---------- 娃娃和小怪 ----------
   b：底子（hp atk def spa spd spe）；ls：[等級, 招式]；rate：交朋友的難易（255 最容易）；ex：打贏的經驗底；pic：小怪的圖（js/adv.js 的 ADV_ART） */
const ADV_SP = {
  // 初始三選一：元氣 ＞ 硬幣 ＞ 星星 ＞ 元氣
  dog:    {n: '皮蛋', doll: 1, t: ['wild'], b: [75, 90, 60, 50, 60, 115], ex: 64, rate: 45,
           d: '跑最快，衝第一個。力氣招很痛，可是不太耐打。',
           ls: [[1, 'pounce'], [1, 'woof'], [7, 'zoom'], [11, 'bonk'], [15, 'hidenot'], [19, 'slipper'], [24, 'dig'], [30, 'found'], [37, 'guard'], [44, 'missile']]},
  piggy:  {n: '火腿', doll: 1, t: ['hard'], b: [85, 60, 100, 90, 75, 40], ex: 64, rate: 45,
           d: '很硬，嘴也很硬。慢慢打，靠吐槽和存錢筒撐下去。',
           ls: [[1, 'bump'], [1, 'daydream'], [7, 'roast'], [11, 'bank'], [15, 'iknow'], [19, 'coin'], [24, 'scheme'], [30, 'lecture'], [37, 'candy'], [44, 'drham']]},
  snoopy: {n: '史努比', doll: 1, t: ['dream'], b: [70, 50, 55, 120, 70, 85], ex: 64, rate: 45,
           d: '心思最高，講故事最痛。又快又會演，可是不太經打。',
           ls: [[1, 'write'], [1, 'readers'], [5, 'nose'], [9, 'act'], [11, 'dish'], [13, 'dinner'], [17, 'blanket'], [22, 'dance'], [28, 'pilot'], [35, 'tub'], [44, 'finale']]},
  // 鴨比：不在三選一裡，走到池塘邊會遇到，加入隊伍（js/adv.js 的 advPlaty）
  platy:  {n: '鴨比', doll: 1, t: ['water'], b: [90, 65, 80, 85, 85, 45], ex: 64, rate: 45,
           d: '慢半拍，可是很耐打。愛玩水，也很會偷吃。',
           ls: [[1, 'bubble'], [1, 'huh'], [5, 'beak'], [9, 'soak'], [13, 'nibble'], [17, 'dive'], [22, 'footbath'], [28, 'rain'], [35, 'glowstone'], [44, 'bathwave']]},
  // 小怪（圖鑑照這個順序）
  dust:   {n: '灰塵毛球', no: 1, t: ['soft'], b: [45, 35, 40, 35, 40, 55], ex: 40, rate: 255,
           d: '沙發底下滾出來的。風一吹就跑，怎麼掃都掃不完。',
           ls: [[1, 'roll'], [1, 'dust'], [6, 'curl'], [10, 'fluff'], [14, 'sneeze'], [20, 'bigball']]},
  sock:   {n: '襪子精', no: 2, t: ['soft', 'wild'], b: [50, 55, 45, 30, 40, 60], ex: 50, rate: 200,
           d: '洗衣機吃掉的那一隻。一直在找另一隻。',
           ls: [[1, 'roll'], [1, 'stinky'], [5, 'paw'], [9, 'knot'], [13, 'elastic'], [18, 'pair']]},
  button: {n: '鈕扣蟲', no: 3, t: ['hard'], b: [40, 50, 70, 30, 50, 35], ex: 50, rate: 200,
           d: '從外套掉下來，長出了腳。四個洞是牠的眼睛和鼻孔。',
           ls: [[1, 'button'], [1, 'shell'], [6, 'thread'], [10, 'spin'], [15, 'stare'], [20, 'pin']]},
  sugar:  {n: '糖粒小蟲', no: 4, t: ['sweet'], b: [45, 40, 40, 55, 45, 55], ex: 50, rate: 200,
           d: '點心盤附近最多。走過的地方都黏黏的。',
           ls: [[1, 'sugar'], [1, 'yum'], [6, 'web'], [11, 'lick'], [16, 'frost']]},
  drop:   {n: '雨滴蝌蚪', no: 5, t: ['water'], b: [50, 35, 40, 60, 45, 60], ex: 55, rate: 180,
           d: '下雨天從屋簷掉下來的。下雨的時候特別多。',
           ls: [[1, 'splash'], [1, 'swim'], [6, 'soak'], [11, 'tailslap'], [16, 'rain']]},
  hog:    {n: '落葉刺蝟', no: 6, t: ['wild'], b: [55, 65, 60, 30, 40, 50], ex: 58, rate: 170,
           d: '背上的刺是落葉。走路會沙沙響，所以躲不起來。',
           ls: [[1, 'prick'], [1, 'ball'], [6, 'leaves'], [11, 'spikeroll'], [16, 'leafbed'], [20, 'burst']]},
  plane:  {n: '迷路的紙飛機', no: 7, t: ['dream'], b: [45, 45, 35, 65, 45, 75], ex: 60, rate: 150,
           d: '不知道是誰折的。一直在找要寄去哪裡。',
           ls: [[1, 'dart'], [1, 'drift'], [7, 'poke'], [12, 'fold'], [17, 'lost']]},
  shroom: {n: '夜光蘑菇', no: 8, t: ['dream', 'wild'], b: [60, 50, 55, 80, 70, 45], ex: 90, rate: 45, rare: 1,
           d: '只有晚上才看得到。一靠近就會亮，很少見。',
           ls: [[1, 'glow'], [1, 'nightlight'], [8, 'headbutt'], [12, 'spores'], [18, 'moon'], [24, 'fullmoon']]},
  pillow: {n: '枕頭山怪', no: 9, t: ['soft', 'dream'], b: [110, 80, 90, 70, 90, 40], ex: 140, rate: 3, boss: 1,
           d: '小路最上面那一座軟綿綿的山。睡醒的時候會跟人比賽，比完就變好朋友。',
           ls: [[1, 'pillow'], [1, 'plush'], [8, 'nightlight'], [12, 'sleeptalk'], [20, 'pillowwar']]},
  // 聖誕市集期間（12/11～1/1，js/xmas.js 的 xmOn）三段草叢都會遇到；收攤以後不再出現，交到的朋友留著
  snow:   {n: '滾滾雪球', no: 10, t: ['soft', 'water'], b: [50, 50, 50, 45, 40, 45], ex: 55, rate: 120, winter: 1,
           d: '只有冬天才出現。滾過的地方會留下一條白白的路，滾得太快會自己停不下來。',
           ls: [[1, 'roll'], [1, 'snowball'], [6, 'curl'], [10, 'soak'], [14, 'fluff'], [19, 'tailslap'], [24, 'bigball']]},
};
/* ---------- 第二區：花園外面的森林（1203-124，2026-12-20） ----------
   打贏枕頭山怪以後，小路最上面通到森林。一張地圖只遇到一隻娃娃：小路是鴨比（池塘），森林是薯餅（樹上）。
   新的小怪 6 種＋樹墩爺爺（圖鑑 11～17），小路的落葉刺蝟、夜光蘑菇、聖誕期間的滾滾雪球在森林也會遇到。 */
Object.assign(ADV_MOVES, {
  // 薯餅
  hug:      {n: '抱一下', t: 'soft', c: 'p', pw: 40, ac: 100, pp: 35, d: '慢慢伸手抱住對方。'},
  calm:     {n: '慢慢來就好', t: 'soft', c: 'x', ac: 0, pp: 20, ss: {def: 1, spd: 1}, d: '不急，耐打、定力各升一階。'},
  cloud:    {n: '雲變成兔子', t: 'dream', c: 's', pw: 45, ac: 100, pp: 30, d: '指著天上的雲講給對方聽。'},
  zoneout:  {n: '一起發呆', t: 'dream', c: 'x', ac: 75, pp: 15, st: ['slp', 100], d: '對方看著看著也放空，睡著了。'},
  slowhug:  {n: '慢慢抱緊', t: 'soft', c: 'p', pw: 60, ac: 100, pp: 20, dr: .5, d: '抱很久，打到的一半變成自己的體力。'},
  hang:     {n: '倒掛休息', t: 'soft', c: 'x', ac: 0, pp: 10, heal: .5, d: '找根樹枝掛著休息，回一半體力。'},
  fluffy:   {n: '毛毛滾', t: 'soft', c: 'p', pw: 75, ac: 100, pp: 15, d: '整團毛滾過去。'},
  think:    {n: '想事情', t: 'dream', c: 'x', ac: 0, pp: 15, ss: {spa: 1, spd: 1}, d: '想著想著，心思、定力各升一階。'},
  dropdown: {n: '從樹上掉下來', t: 'soft', c: 'p', pw: 100, ac: 90, pp: 10, d: '手一鬆，整隻掉下來。'},
  longnap:  {n: '長長的午覺', t: 'dream', c: 's', pw: 110, ac: 90, pp: 5, d: '做了一個很長的夢，夢到哪裡打到哪裡。'},
  // 森林的小怪
  conedrop: {n: '松果掉下來', t: 'hard', c: 'p', pw: 50, ac: 95, pp: 25, d: '從樹上掉下來砸一下。'},
  downhill: {n: '滾下坡', t: 'wild', c: 'p', pw: 65, ac: 100, pp: 20, d: '縮成一團往下滾。'},
  capdown:  {n: '帽子蓋住', t: 'hard', c: 'x', ac: 90, pp: 20, fs: {acc: -1}, d: '把大帽子蓋到對方頭上，命中降一階。'},
  acornshot:{n: '橡實彈', t: 'hard', c: 'p', pw: 55, ac: 100, pp: 25, d: '彈一顆橡實出去。'},
  flowerpop:{n: '小白花開了', t: 'soft', c: 's', pw: 65, ac: 100, pp: 15, cf: 20, d: '頭上的花一開，20% 讓對方分心。'},
  freeze:   {n: '裝成樹枝', t: 'wild', c: 'x', ac: 0, pp: 20, ss: {eva: 1}, d: '一動也不動，閃避升一階。'},
  clack:    {n: '喀喀戳', t: 'wild', c: 'p', pw: 45, ac: 100, pp: 30, d: '用細細的腳戳。'},
  whip:     {n: '樹枝鞭', t: 'wild', c: 'p', pw: 70, ac: 95, pp: 15, d: '整根甩過來。'},
  sting:    {n: '小針戳', t: 'wild', c: 'p', pw: 40, ac: 100, pp: 35, d: '用屁股的小針戳一下。'},
  buzz:     {n: '嗡嗡嗡', t: 'wild', c: 'x', ac: 100, pp: 30, fs: {spd: -1}, d: '在耳邊一直飛，定力降一階。'},
  honey:    {n: '蜂蜜棒', t: 'sweet', c: 's', pw: 55, ac: 100, pp: 20, st: ['stk', 30], d: '30% 讓對方黏黏。'},
  lantern:  {n: '照路小燈', t: 'dream', c: 's', pw: 80, ac: 100, pp: 10, d: '整片亮起來。'},
  roots:    {n: '樹根抓抓', t: 'wild', c: 'p', pw: 60, ac: 100, pp: 20, fs: {spe: -1}, d: '樹根從地下抓住對方，速度降一階。'},
  rings:    {n: '數年輪', t: 'hard', c: 'x', ac: 0, pp: 15, ss: {def: 1, spd: 1}, d: '數著數著，耐打、定力各升一階。'},
  oldtree:  {n: '百年老樹', t: 'hard', c: 'p', pw: 90, ac: 90, pp: 5, d: '整個樹墩壓下來。'},
});
Object.assign(ADV_SP, {
  // 薯餅：森林的樹上遇到（js/adv.js 的 advSloth）。數值加起來 450，跟其他娃娃一樣
  sloth:   {n: '薯餅', doll: 1, t: ['soft'], b: [110, 55, 75, 65, 105, 40], ex: 64, rate: 45,
            d: '很能撐，定力最高。會讓對方一起放空，可是走得很慢。',
            ls: [[1, 'hug'], [1, 'calm'], [5, 'cloud'], [9, 'zoneout'], [13, 'slowhug'], [17, 'hang'], [22, 'fluffy'], [28, 'think'], [35, 'dropdown'], [44, 'longnap']]},
  cone:    {n: '松果球', no: 11, t: ['hard', 'wild'], b: [55, 75, 90, 35, 50, 45], ex: 70, rate: 170,
            d: '整顆縮起來滾下坡。停下來的時候常常不知道自己在哪裡。',
            ls: [[1, 'bump'], [1, 'shell'], [11, 'conedrop'], [15, 'downhill'], [19, 'pin']]},
  acorn:   {n: '橡實小帽', no: 12, t: ['hard'], b: [50, 65, 85, 45, 65, 55], ex: 68, rate: 180,
            d: '帽子太大，一直蓋到眼睛，所以常常撞到樹。',
            ls: [[1, 'bump'], [1, 'capdown'], [11, 'acornshot'], [16, 'shell'], [20, 'coin']]},
  moss:    {n: '青苔糰子', no: 13, t: ['soft', 'wild'], b: [85, 50, 70, 55, 80, 30], ex: 70, rate: 170,
            d: '在石頭上待太久，長成一團。頭上的小白花是牠最驕傲的地方。',
            ls: [[1, 'roll'], [1, 'curl'], [11, 'fluff'], [15, 'leafbed'], [18, 'flowerpop']]},
  twig:    {n: '樹枝竹節蟲', no: 14, t: ['wild'], b: [50, 80, 60, 40, 50, 90], ex: 72, rate: 160,
            d: '一動也不動的時候，就是一根樹枝。走路時會發出喀喀聲。',
            ls: [[1, 'clack'], [1, 'freeze'], [13, 'knot'], [16, 'whip'], [20, 'leaves']]},
  bee:     {n: '蜂蜜小蜂', no: 15, t: ['sweet', 'wild'], b: [55, 60, 50, 75, 55, 95], ex: 74, rate: 150,
            d: '抱著一根蜂蜜棒到處飛，走過的地方都甜甜的。',
            ls: [[1, 'sting'], [1, 'buzz'], [13, 'honey'], [17, 'web'], [21, 'frost']]},
  firefly: {n: '螢火小燈', no: 16, t: ['dream'], b: [60, 40, 55, 95, 80, 90], ex: 90, rate: 60, rare: 1,
            d: '只有晚上才出來。屁股的小燈會幫迷路的人照路。很少見。',
            ls: [[1, 'glow'], [1, 'nightlight'], [14, 'spores'], [18, 'lantern']]},
  stump:   {n: '樹墩爺爺', no: 17, t: ['wild', 'hard'], b: [130, 85, 110, 60, 90, 35], ex: 180, rate: 3, boss: 1,
            d: '森林最裡面的老樹墩。睡了好幾百年，被吵醒就會想比賽。',
            ls: [[1, 'rings'], [1, 'acornshot'], [1, 'roots'], [16, 'leafbed'], [20, 'oldtree']]},
});
const ADV_STARTERS = ['dog', 'piggy', 'snoopy'];
/* 1203-112 調數值（12/18 從頭玩到枕頭山怪，模擬 3 隻隊伍對 13 級山怪各 30～40 場）：
   - 皮蛋 13 級只贏 17%：13 級前只有 40 威力的招。「骨頭敲敲」（硬幣，打山怪兩倍）11 級學、「我什麼都沒藏」改 15 級 → 13 級約 63～85%。
   - 史努比 12 級只贏 13～23%：星星招打山怪只有一半。11 級多學「飯碗飛盤」（點心，打山怪兩倍）→ 12 級約 73%。
   - 火腿 12 級約 80～88%，不動。山怪本身不動（力氣 80 → 70 試過，勝率差不多）。
   已經過了 11 級的皮蛋、史努比，下次升級補問一次（js/adv.js 的 advData、advExp）。 */
const ADV_LEARN_112 = {dog: ['bonk', 11, 14], snoopy: ['dish', 11, 99]};
const ADV_DEX = Object.keys(ADV_SP).filter(k => ADV_SP[k].no).sort((a, b) => ADV_SP[a].no - ADV_SP[b].no);

/* ---------- 道具（價錢是小窩的幣） ---------- */
const ADV_ITEMS = {
  cookie: {n: '小餅乾', p: 3, k: 'ball', bonus: 1, d: '送給小怪交朋友。小怪越沒力氣越容易收下。'},
  cake:   {n: '杯子蛋糕', p: 6, k: 'ball', bonus: 1.5, d: '交朋友用，比小餅乾容易成功。'},
  cocoa:  {n: '熱可可', p: 2, k: 'heal', hp: 20, d: '回 20 體力。'},
  milk:   {n: '鮮奶', p: 5, k: 'heal', hp: 50, d: '回 50 體力。'},
  mint:   {n: '薄荷糖', p: 2, k: 'cure', d: '治好睡著、濕答答、黏黏。'},
  pillow: {n: '小枕頭', p: 8, k: 'revive', d: '讓累倒的起來，回一半體力。'},
};
const ADV_ITEM_ORDER = ['cookie', 'cake', 'cocoa', 'milk', 'mint', 'pillow'];

/* ---------- 第一區：小窩後面的小路（11 × 16 格） ----------
   T 樹、g 草叢（會遇到小怪）、. 路、f 花（可以走）、w 水、r 石頭、H 小窩後門（休息、小店、回家）、S 牌子、B 枕頭山怪 */
const ADV_MAP = [
  'TTTTTBTTTTT',
  'TTgg...ggTT',
  'Tggg.f.gggT',
  'TggT...TggT',
  'T....r....T',
  'Tww.ggg.f.T',
  'Tww.ggg...T',
  'T...ggg.TTT',
  'Tf........T',
  'TTT.gggg..T',
  'Tgg.gggg.fT',
  'Tgg.......T',
  'Tggg.TT.ggT',
  'T....f..ggT',
  'Tf...H.S..T',
  'TTTTTTTTTTT',
];
const ADV_START = [5, 13];
// 草叢分三段：越上面小怪越強
// xmas：聖誕市集期間多出來的（js/adv.js 的 advXm）
const ADV_ZONES = [
  {rows: [9, 14], lv: [2, 4], mons: {dust: 40, sock: 25, sugar: 20, button: 15}, xmas: {snow: 20}},
  {rows: [5, 8],  lv: [4, 7], mons: {sock: 20, button: 20, sugar: 15, hog: 25, drop: 20}, xmas: {snow: 20}},
  {rows: [0, 4],  lv: [7, 10], mons: {hog: 25, plane: 35, drop: 15, dust: 15}, night: {shroom: 10}, xmas: {snow: 20}},
];
const ADV_BOSS_LV = 13;
const ADV_WIN_COINS = 2, ADV_WIN_COIN_TOP = 5, ADV_BOSS_COINS = 20;

/* ---------- 第二區：花園外面的森林（11 × 16 格） ----------
   沿用：T 樹、g 草叢、. 路、f 花、w 水、r 石頭、S 牌子、B 樹墩爺爺
   新的：L 木頭橋、k 落葉堆、m 蘑菇（這三種可以走）、O 樹洞小屋（休息、小店、隊伍、回小窩）、E 回小路的出口 */
const FOREST_MAP = [
  'TTTTTBTTTTT',
  'TTgg...ggTT',
  'Tgggm.mgggT',
  'TggT...TggT',
  'Tk...r...kT',
  'Tgg.ggg.ggT',
  'TwwwwLwwwwT',
  'T.......m.T',
  'Tggg.T.gggT',
  'Tggg...gggT',
  'Tm..k....kT',
  'TT.ggggg.TT',
  'Tg.ggggg.gT',
  'Tg.......gT',
  'Tk.O...S.kT',
  'TTTTTETTTTT',
];
const FOREST_START = [5, 14];
const FOREST_SLOTH = [1, 11];   // 薯餅掛在哪一棵樹
// 溪的下面一段、上面一段：上面比較強
const FOREST_ZONES = [
  {rows: [8, 13], lv: [11, 14], mons: {cone: 30, acorn: 30, moss: 20, hog: 20}, night: {firefly: 6, shroom: 10}, xmas: {snow: 15}},
  {rows: [0, 5],  lv: [14, 17], mons: {twig: 30, bee: 30, moss: 15, cone: 15, hog: 10}, night: {firefly: 10}, xmas: {snow: 15}},
];
// 每一張地圖：名字、地圖、起點、草叢、大隻的、打贏給幾枚、休息的地方、牌子上寫的
const ADV_AREAS = {
  path:   {k: 'path', n: '小窩後面的小路', map: ADV_MAP, start: ADV_START, zones: ADV_ZONES, zn: ['小路下面的草叢', '小路中間的草叢', '小路上面的草叢'],
           boss: 'pillow', blv: ADV_BOSS_LV, bc: ADV_BOSS_COINS, rest: '小窩後門', restSay: '大家在門口休息了一下',
           sign: '小窩後面的小路：草叢裡有野生的小怪。最上面住著枕頭山怪。'},
  forest: {k: 'forest', n: '花園外面的森林', map: FOREST_MAP, start: FOREST_START, zones: FOREST_ZONES, zn: ['森林下面的草叢', '森林上面的草叢'],
           boss: 'stump', blv: 20, bc: 30, rest: '樹洞小屋', restSay: '大家在樹洞裡休息了一下',
           sign: '花園外面的森林：溪的兩邊都有小怪，過了木頭橋比較強。最裡面住著樹墩爺爺。往下走回小路。'},
};
