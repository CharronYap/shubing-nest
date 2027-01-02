/* 夢獸地圖（一）：薯餅的家、小窩鎮、研究所、1 號小路、枕頭鎮、毛線森林。
   戶外用 b：一個字是 2×2 格（字的意思在 world.js 的 BLK、tiles.js 的 TER）；屋裡用寬高＋東西的清單。
   obj：[東西, x, y, 花樣, {t 按 A 看到的字 | run 劇情 | act 功能 | to 門通到哪}]；npc：{k 長相, x, y, d, t 說的話, tr 訓練家, if／un 出現條件}；item：[道具, x, y, 幾個, 1=看不見]。 */
(function(M){
'use strict';
const area = (id, o) => { M.AREA[id] = Object.assign({id}, o); }, room = (id, o) => { M.ROOM[id] = o; }, me = () => M.DOLL[M.G.lead].n;
const T = M.TR;                                         // 訓練家：k 長相、n 名字、m 隊伍、ai 聰明程度、p 給錢倍數、pre 打之前、end 打輸時、aft 之後

/* ================= 薯餅的家 ================= */
room('home2', {n: '薯餅的房間', mute: 1, bgm: 'home', w: 10, h: 8, fl: 'wood', wl: '#ffe1ea', cp: '#ffd0de',
  obj: [['mybed', 0, 2, 0, {t: ['床還是暖的。', '……再躺五分鐘。不行，已經躺過八次了。']}], ['win', 2, 1], ['tv', 3, 2, 0, {t: '電視在播睡前故事。主角還沒出門就睡著了。'}], ['shelf', 5, 2, 0, {t: '《怎麼睡得更久》《怎麼睡得更更久》……都看到一半。'}], ['pic', 7, 1, 0, {t: '大家擠在一起拍的照片。皮蛋在最前面，臉糊掉了。'}], ['cushion', 3, 4, 0], ['rug', 4, 4, 0], ['drawer', 0, 6, 0, {t: '抽屜裡有一條備用的毯子，和備用的備用毯子。'}], ['plant', 9, 6, 0], ['stairsd', 8, 2, 0]],
  warp: [[8, 3, 'home1', 8, 4, 'd'], [9, 3, 'home1', 8, 4, 'd']], put: [[' ', 0, 7, 10, 1]]});
room('home1', {n: '薯餅的家', mute: 1, bgm: 'home', w: 11, h: 9, fl: 'wood', wl: '#fff0d8', wp: 'dot', ex: 5, to: ['nest', 5, 8, 'd'],
  obj: [['kitchen', 0, 2, 0, {t: '流理台很乾淨。因為沒有人煮飯。'}], ['fridge', 3, 2, 0, {t: '冰箱上貼了一張便條：「布丁是蛋黃哥的（字很醜）」。'}], ['win', 5, 1], ['stairsu', 8, 2, 0], ['note', 4, 5, 0, {run: g => M.ST.note(g)}], ['cushion', 3, 5, 1], ['cushion', 6, 5, 2], ['sofa', 0, 6, 1, {t: '坐下去就起不來的沙發。很危險。'}], ['plant', 10, 7], ['mat', 5, 8, 0], ['pic', 6, 1, 1, {t: '相框裡是一張手繪的地圖：小窩鎮，再上去是 1 號小路。'}]],
  warp: [[8, 3, 'home2', 7, 4, 'l'], [9, 3, 'home2', 7, 4, 'l']], npc: []});

/* ================= 小窩鎮 ================= */
area('nest', {n: '小窩鎮', sub: '每天都從賴床開始', at: [0, 0], th: 'town', town: 1, fly: [5, 8], bgm: 'town', b: [
  'TTTTT::TTTTT',
  'T....::....T',
  'T....::....T',
  'T....::....T',
  'T.::::::::.T',
  'T...,::....T',
  'T....::....T',
  'T.::::::::.T',
  'T..,....,..T',
  'T.~~~...,..T',
  'TTTTTTTTTTTT'],
  obj: [['home', 2, 4, 0, {to: 'home1'}], ['house', 16, 5, 1, {to: 'nestA'}], ['house', 4, 11, 3, {to: 'nestB'}], ['lab', 14, 10, 0, {to: 'lab'}], ['mailbox', 8, 7, 0, {t: '薯餅的信箱。裡面有一片葉子。'}],
    ['sign', 9, 3, 0, {t: ['小窩鎮\n「每天都從賴床開始。」', '往北：1 號小路']}], ['sign', 21, 13, 0, {t: '貓咪老師的夢獸研究所\n「沒事不要來。有點心可以來。」'}], ['well', 13, 17, 0, {t: '往井裡丟鈕扣可以許願。底下已經有很多顆了。'}], ['bench', 16, 17, 0, {t: '長椅上有一個凹下去的地方。有人常常在這裡睡。'}], ['lamp', 9, 9], ['lamp', 14, 9], ['laundry', 18, 16, 0, {t: '被單曬得香香的。'}]],
  npc: [{k: 'bunnyf', x: 11, y: 16, mv: 'w', t: ['聽說枕頭鎮有一座好大的枕頭鐘。', '早上會「噹——」一聲，然後大家再睡回去。']},
    {k: 'kid', x: 6, y: 17, mv: 'w', t: g => M.F('mine') ? '哇！你後面跟著夢獸！牠好像很喜歡你。' : '草叢裡會跳出夢獸喔。沒有夥伴的話不可以進去。'},
    {k: 'gramps', x: 19, y: 9, d: 'l', mv: 't', t: ['年輕人走得好快啊。', '有了【快跑拖鞋】以後，按著 B 可以慢慢走。慢慢走也很好。'], if: 'shoes'},
    {k: 'dog', id: 'pidan', x: 11, y: 8, d: 'l', mv: 't', if: '!mine', run: g => M.ST.pidanTown(g)}],
  item: [['candy', 21, 18, 1], ['ball', 8, 20 - 3, 1, 1]],
  trg: [{x: 10, y: 1, w: 4, h: 1, if: '!mine', wall: 1, run: g => M.ST.stopNorth(g)}, {x: 14, y: 14, w: 7, h: 2, if: 'mine&!rival1', run: g => M.ST.rival1(g)}, {x: 14, y: 14, w: 7, h: 1, if: 'mine&!rival1', run: g => M.ST.rival1(g)}]});
room('nestA', {n: '兔子家', w: 9, h: 8, fl: 'wood', wl: '#e2f0fb', ex: 4, bgm: 'town', obj: [['kitchen', 0, 2], ['shelf', 4, 2, 1], ['clock', 6, 1], ['tablec', 3, 5, 0], ['stool', 2, 5, 0], ['stool', 5, 5, 1], ['bed', 7, 2, 1], ['mat', 4, 7, 0]],
  npc: [{k: 'granny', x: 6, y: 5, d: 'l', mv: 't', run: (g, e) => M.ST.pins(g, e)}, {k: 'kidf', x: 2, y: 4, d: 'd', mv: 'w', t: ['【相剋】是什麼你知道嗎？', '水會把火澆熄，火會把草燒掉，草會把水喝光光。', '18 種全部在圖鑑裡面查得到，我都用偷看的。']}]});
room('nestB', {n: '熊家', w: 9, h: 8, fl: 'wood', wl: '#e8f5da', ex: 4, bgm: 'town', obj: [['tv', 1, 2], ['sofa', 0, 4, 2], ['fridge', 6, 2], ['drawer', 7, 2], ['pic', 4, 1, 2], ['plant', 8, 6], ['mat', 4, 7, 0], ['rug', 3, 4, 1]],
  npc: [{k: 'bearm', x: 5, y: 4, d: 'l', mv: 't', t: ['夢獸跟人一樣，累了就要睡覺。', '鎮上的【休息站】可以讓牠們睡一下，醒來就全滿了。不用錢。']}, {k: 'bearf', x: 7, y: 5, d: 'u', mv: 't', run: async g => { if (M.F('bearball')) return g.say('路上小心。累了就回來，不丟臉。', '熊媽媽', {who: 'bearf'}); await g.say('要出遠門嗎？這個帶著。', '熊媽媽', {who: 'bearf'}); await g.give('cocoa', 3); g.set('bearball'); }}]});

/* ================= 研究所 ================= */
room('lab', {n: '夢獸研究所', w: 13, h: 12, fl: 'lab', wl: '#dfe6fb', wp: 'dot', bb: '#8fa4d0', ex: 6, bgm: 'lab', to: ['nest', 17, 14, 'd'],
  obj: [['shelf', 0, 2, 0], ['shelf', 2, 2, 1], ['machine', 9, 2, 0, {t: '螢幕上寫著：「夢的濃度：普通。點心的濃度：很高。」'}], ['machine', 11, 2, 0, {t: '嗶嗶。好像在算今天還剩幾顆饅頭。'}], ['board', 5, 1, 0, {t: '黑板上寫：「夢獸 61 種。本大爺全都看過。」\n旁邊有人畫了一隻胖貓咪。'}], ['labtable', 8, 5, 0, {run: g => M.ST.table(g)}], ['kball', 8, 4, 0, {run: g => M.ST.table(g), if: '!sball0'}], ['kball', 9, 4, 1, {run: g => M.ST.table(g), if: '!sball1'}], ['kball', 10, 4, 2, {run: g => M.ST.table(g), if: '!sball2'}],
    ['tablec', 1, 5, 0, {t: '一盤炸蝦，只剩尾巴。'}], ['stool', 3, 5, 2], ['plant', 0, 10], ['plant', 12, 10], ['mat', 6, 11, 0], ['drawer', 4, 2]],
  npc: [{k: 'nyanko', id: 'prof', x: 6, y: 4, d: 'd', stay: 0, run: (g, e) => M.ST.prof(g, e)}, {k: 'aide', x: 3, y: 8, d: 'r', mv: 't', t: ['我是老師的助手。工作是記錄夢獸，還有買饅頭。', '饅頭的部分比較多。']}, {k: 'aide2', x: 10, y: 8, d: 'l', mv: 't', t: ['同一種夢獸，每隻的【個性】和【天分】都不一樣喔。', '到「夢獸」的能力那頁，看那個六角形就知道牠哪裡特別厲害。']}]});

/* ================= 1 號小路 ================= */
area('r1', {n: '1 號小路', at: [0, -36], th: 'grass', bgm: 'route', b: [
  'TTTTT::TTTTT',
  'T....::...TT',
  'T.""...""".T',
  'T."".::""".T',
  'T....::....T',
  'Tvvvv::vvvvT',
  'T....::.TTTT',
  'TT""":::...T',
  'TT"""..::..T',
  'T......::"".',
  'Tvvv...::""T',
  'T...TT.::""T',
  'T...TT.::..T',
  'T"".TT::vvvT',
  'T"""..::...T',
  'T"""..::""".',
  'T.....::""".',
  'TTTTT::TTTTT'],
  put: [['T', 22, 18, 2, 2], ['T', 22, 30, 2, 4]],
  obj: [['sign', 9, 33, 0, {t: ['1 號小路\n南：小窩鎮　北：枕頭鎮', '「草叢裡的夢獸會自己跳出來。不是牠們的錯，是你踩到了。」']}], ['sign', 14, 3, 0, {t: '再走一下下就是枕頭鎮。\n「想睡的話，先不要在這裡睡。」'}], ['stump', 8, 22, 0], ['mush', 9, 24, 0], ['stump', 16, 12, 0]],
  npc: [{k: 'nyanko', id: 'profr1', x: 13, y: 32, d: 'l', if: 'rival1&!demo', run: g => M.ST.demo(g)},
    {k: 'bugkid', x: 9, y: 28, d: 'r', tr: 'r1a', see: 5}, {k: 'pilgirl', x: 18, y: 16, d: 'l', tr: 'r1b', see: 5}, {k: 'lazy', x: 6, y: 9, d: 'r', tr: 'r1c', see: 4},
    {k: 'bearm', x: 4, y: 14, d: 'd', mv: 't', t: ['那一排摺起來的被子叫【跳台】。', '從上面可以跳下來，但是不能爬上去。回家的路就變短了。']},
    {k: 'mousef', x: 16, y: 25, d: 'd', mv: 'w', if: 'demo', run: async g => { if (M.F('r1gift')) return g.say('我是商店的人。枕頭鎮的商店也賣一樣的東西喔。', '商店姐姐', {who: 'mousef'}); await g.say('你好！我是枕頭鎮商店的人，在發試用品。', '商店姐姐', {who: 'mousef'}); await g.give('candy', 2); g.set('r1gift'); await g.say('夢獸沒精神的時候給牠吃。甜甜的。', '商店姐姐', {who: 'mousef'}); }}],
  item: [['ball', 2, 20, 2], ['cocoa', 20, 14, 1], ['candy', 3, 32, 1], ['spray', 18, 2, 1]],
  trg: [{x: 10, y: 33, w: 4, h: 1, if: 'rival1&!demo', run: g => M.ST.demo(g)}],
  enc: {g: [[10, 2, 4, 40], [13, 2, 4, 35], [15, 3, 5, 18], [22, 4, 5, 7]]}});
Object.assign(T, {
  rival1: {k: 'dog', n: '皮蛋', m: [[4, 5]], p: 20, big: 1, iv: 5, bgm: 'rival', quiet: 1},
  r1a: {k: 'bugkid', n: '小樹', m: [[15, 4], [15, 4]], p: 12, pre: '我抓到毛毛的蟲了！毛線的毛！', end: '毛線打結了……', aft: '毛線蟲長大會變成繭，再長大……我還沒看過，不要跟我說。'},
  r1b: {k: 'pilgirl', n: '小枕', m: [[13, 5]], p: 16, pre: '我只有一隻，可是牠的臉頰很大！', end: '臉頰消風了～', aft: '夢獸升級以後，會學新的招式喔。最多記四個。'},
  r1c: {k: 'lazy', n: '阿賴', m: [[10, 4], [13, 5]], p: 14, pre: '等我一下，我剛起床……好，可以了。', end: '我果然還沒醒。', aft: '枕頭鎮的大鐘不見了，害我今天睡過頭。平常都是靠它叫的。'},
});

/* ================= 共用樣板：休息站、商店（各鎮用同一套，換人、換顏色） ================= */
M.mkRest = (id, cou, npc, o = {}) => room(id, Object.assign({n: '休息站', w: 11, h: 9, fl: 'pink', wl: '#ffe1ea', wp: 'dot', ex: 5, bgm: 'rest', cou, npc: [{k: 'cocoa', x: 5, y: 3, d: 'd', act: 'heal'}].concat(npc || [])}, o, {
  obj: [['healer', 2, 2], ['clock', 5, 1], ['win', 1, 1], ['pic', 7, 1, 1], ['counter', 0, 4], ['counter', 1, 4], ['counter', 2, 4], ['counter', 3, 4], ['pccount', 4, 4], ['counter', 5, 4], ['counter', 6, 4], ['counter', 7, 4], ['counter', 7, 3], ['counter', 7, 2], ['tapem', 8, 2, 0, {act: 'tape'}], ['boxpc', 9, 2, 0, {act: 'pc'}], ['rug', 4, 5, 0], ['sofa', 0, 6, 0], ['plant', 10, 7], ['plant', 0, 7], ['mat', 5, 8, 0]].concat(o.obj || [])}));
M.mkShop = (id, stock, npc, o = {}) => room(id, Object.assign({n: '商店', w: 10, h: 8, fl: 'tile', wl: '#dff0fb', wp: 'brick', ex: 4, bgm: 'rest', npc: [{k: o.clerk || 'mousek', x: 8, y: 3, d: 'd', act: 'shop', nm: o.cn || '店員', stock}].concat(npc || [])}, o, {
  obj: [['goods', 0, 2, 0], ['goods', 2, 2, 1], ['goods', 4, 2, 0], ['goods', 0, 5, 1], ['goods', 2, 5, 0], ['counter', 6, 2], ['counter', 6, 3], ['counter', 6, 4], ['counter', 7, 4], ['pccount', 8, 4], ['counter', 9, 4], ['clock', 7, 1], ['win', 3, 1], ['plant', 9, 6], ['mat', 4, 7, 1]].concat(o.obj || [])}));
/* 野外的洞口：一扇拱門，走進去 */
M.WAY = (to, x, y, d) => ({to, x, y, d});
})(globalThis.MON = globalThis.MON || {});
