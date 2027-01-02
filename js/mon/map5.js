/* 夢獸地圖（五）：雲朵市、四號道館、失眠團大樓、冠軍之路、星星塔、曉光峰。寫法看 map1.js 最上面。 */
(function(M){
'use strict';
const area = (id, o) => { M.AREA[id] = Object.assign({id}, o); }, room = (id, o) => { M.ROOM[id] = o; }, T = M.TR, F = k => M.F(k);
const say1 = (nm, k, flag, gift, a, b) => async g => { const o = {who: k}; if (F(flag)) return g.say(b, nm, o); for (const s of [].concat(a)) await g.say(s, nm, o); await g.give(gift[0], gift[1] || 1); g.set(flag); };

/* ================= 雲朵市 ================= */
area('cloud', {n: '雲朵市', sub: () => F('hqok') ? '晚安，雲朵市' : '燈從來沒有關過', at: [30, -210], th: 'city', lit: () => !F('hqok'), town: 1, fly: [6, 26], bgm: 'city', b: [
  'TTTTTTTTTTTTTTTTTTTT',
  'T..................T',
  'T..................T',
  'T..................T',
  'T..................T',
  'T::::::::::::::::::T',
  'T.......::.........T',
  'T.......::.........T',
  '::::::::::::::::::::',
  '::::::::::::::::::::',
  'T.......::.........T',
  'T.......::.........T',
  'T.......::.........T',
  'T::::::::::::::::::T',
  'T..................T',
  'T..................T',
  'TTTTTTTTTTTTTTTTTTTT'],
  put: [['f', 3, 29, 3, 1], ['f', 33, 29, 3, 1]],
  obj: [['hq', 15, 4, 0, {to: {to: 'hq1', if: 'b4', no: '保全站在門口。\n「沒有四個徽章的人，不可以進來。……哈啊——。有四個的更不可以。」'}}], ['gym_fl', 28, 5, 0, {to: 'gym4'}], ['dept', 4, 5, 0, {to: 'dept'}], ['rest', 4, 21, 0, {to: 'restD'}], ['cityh', 10, 21, 0, {to: 'cityA'}], ['cityh', 21, 21, 1, {to: 'cityB'}], ['ctower', 27, 20, 0, {to: 'viewt'}], ['cityh', 33, 21, 2, {to: 'cityC'}],
    ['fountain', 23, 13, 0, {t: '噴水池。水裡有好多鈕扣，都是在許願「想睡著」。'}], ['clockbase', 11, 13, 0, {if: '!hqok', t: '又是一個空的底座。這裡的鐘也被拿走了。'}], ['bigclock', 11, 13, 0, {if: 'hqok'}], ['neon', 13, 9, 0, {if: '!hqok'}], ['neon', 13, 9, 2, {if: 'hqok'}], ['neon', 25, 9, 1, {if: '!hqok'}], ['neon', 14, 25, 1, {if: '!hqok'}], ['neon', 25, 9, 2, {if: 'hqok'}], ['neon', 14, 25, 2, {if: 'hqok'}], ['vending', 13, 12, 0, {t: () => F('hqok') ? '販賣機。換成熱牛奶了。' : '販賣機。熱咖啡、冰咖啡、咖啡口味的水。'}], ['vending', 20, 25],
    ['sign', 3, 15, 0, {t: ['雲朵市\n「二十四小時都很亮。」', '西：雪山　東：冠軍之路']}], ['sign', 35, 11, 0, {t: '雲朵市道館　館主：史努比\n「作家、飛行員、館主。按照順序。」'}], ['sign', 14, 11, 0, {t: '失眠團大樓\n「我們不休息。真的。都沒有。」'}], ['bench', 8, 29], ['bench', 28, 29], ['lamp', 3, 20], ['lamp', 15, 20], ['lamp', 25, 20], ['lamp', 36, 20], ['lamp', 14, 15], ['lamp', 21, 15], ['balloon', 7, 13, 0], ['balloon', 8, 14, 1]],
  npc: [{k: 'gent', x: 17, y: 22, mv: 'w', t: () => F('hqok') ? ['昨天晚上我睡了十二個小時！', '起來的時候，連枕頭都在笑。'] : ['我已經四天沒睡了。你看我眼睛下面，像不像【黑眼蝠爵】？', '大樓的燈太亮了，窗簾都擋不住。']}, {k: 'lady', x: 30, y: 13, mv: 'w', t: () => F('hqok') ? ['晚上暗暗的，原來星星這麼多。', '以前都不知道。'] : ['這裡什麼都有，就是沒有晚上。', '百貨公司二十四小時開著，可是店員都在打瞌睡。']}, {k: 'kid', x: 26, y: 27, mv: 'w', t: () => F('hqok') ? '我昨天做夢了！夢到一隻好大的龍！' : '我不知道做夢是什麼。大人說以前睡著就會有。'}, {k: 'music', x: 9, y: 12, mv: 't', t: () => F('hqok') ? ['我寫了一首新的搖籃曲。', '寫到一半自己睡著了，所以只有前半段。'] : ['我在寫搖籃曲。可是全市都沒有人睡，寫給誰聽？']}, {k: 'cleaner', x: 34, y: 18, mv: 'w', if: '!hqok', t: ['【冠軍之路】就在東邊。不過大家都沒睡飽，守門的人說今天不開。', '昨天也不開。前天也不開。']}, {k: 'acef', x: 37, y: 15, d: 'd', if: '!hqok', t: ['前面是【冠軍之路】。', '守門的人都累倒了。等這座城市睡得著，路才會開。']}, {k: 'acef', x: 37, y: 15, d: 'd', if: 'hqok', t: ['睡飽了！【冠軍之路】開放！', '前面的訓練家很強喔。藥帶夠了嗎？']}],
  item: [['ppup', 36, 2, 1, 1], ['pearl', 2, 31, 1], ['cake', 14, 2, 3], ['tm_flash', 24, 3, 1], ['vatk', 37, 30, 1, 1]],
  trg: [{x: 38, y: 16, w: 1, h: 4, if: '!hqok', wall: 1, run: async g => { await g.say('守門的人靠著牆壁，站著睡……不對，眼睛是開著的。'); await g.say('「對、對不起……現在不能過去……等大家都睡得著的時候……」'); await g.walk('me', 'l'); }}]});
M.mkRest('restD', 4, [{k: 'gent', x: 2, y: 5, d: 'd', mv: 't', t: () => F('hqok') ? ['這裡的床終於有人用了。'] : ['我每天都來這裡坐著。看別人的夢獸睡覺，好羨慕喔。']}, {k: 'fan', x: 8, y: 6, d: 'l', mv: 't', t: ['【努力值】就是吃過的苦。打敗跑得快的夢獸，自己也會變快一點。', '百貨公司二樓的【香蕉】跟【菠菜】，就是直接用吃的。']}], {wl: '#dfe8fb', fl: 'blue'});
room('dept', {n: '雲朵百貨', w: 17, h: 12, fl: 'tile', wl: '#e7ecfb', wp: 'dot', ex: 8, bgm: 'rest', obj: [['counter', 1, 4], ['counter', 2, 4], ['pccount', 3, 4], ['counter', 4, 4], ['goods', 1, 2, 0], ['goods', 5, 2, 1], ['counter', 7, 4], ['counter', 8, 4], ['pccount', 9, 4], ['counter', 10, 4], ['shelf', 7, 2, 1], ['shelf', 9, 2, 2], ['counter', 13, 4], ['counter', 14, 4], ['pccount', 15, 4], ['goods', 12, 2, 0], ['goods', 14, 2, 1], ['clock', 6, 1], ['clock', 11, 1], ['goods', 2, 7, 0], ['goods', 5, 7, 1], ['goods', 10, 7, 0], ['goods', 13, 7, 1], ['plant', 0, 10], ['plant', 16, 10], ['vending', 0, 7], ['mat', 8, 11, 1]],
  npc: [{k: 'clerk', nm: '一般用品', x: 3, y: 3, d: 'd', act: 'shop', stock: ['xatk', 'xdef', 'xspa', 'xspd', 'xspe', 'xacc', 'fullset']}, {k: 'mousef', nm: '招式本專櫃', x: 9, y: 3, d: 'd', run: g => M.shop(['tm_protect', 'tm_facade', 'tm_reflect', 'tm_lscreen', 'tm_rain', 'tm_sunny', 'tm_snow', 'tm_sandst', 'tm_swords', 'tm_flame', 'tm_bolt', 'tm_ibeam', 'tm_thunder', 'tm_hyper'], '招式本專櫃', {only: 1, hi: '招式本買一本可以教很多隻喔。', who: 'mousef'})}, {k: 'bunnyf', nm: '保養專櫃', x: 15, y: 3, d: 'd', run: g => M.shop(['vhp', 'vatk', 'vdef', 'vspa', 'vspd', 'vspe', 'ppup', 'milktea', 'mango', 'crystal', 'nut', 'lemon', 'clover', 'muscle', 'glasses', 'marble', 'vest', 'band', 'shell', 'smoke'], '保養專櫃', {only: 1, hi: '吃的、戴的、會發光的，都在這裡。', who: 'bunnyf'})},
    {k: 'lady', x: 6, y: 9, d: 'u', mv: 't', t: ['【奶茶】、【熟芒果】、【水晶吊飾】，拿給對的夢獸，牠會變成很厲害的樣子。', '我買了三杯奶茶，都是自己喝掉的。']}, {k: 'kidf', x: 11, y: 9, mv: 'w', r: 1, t: ['樓上有遊樂場嗎？', '……沒有喔。好吧。']}]});
room('cityA', {n: '作曲家的家', w: 9, h: 8, fl: 'wood', wl: '#e6e2fb', ex: 4, bgm: 'city', obj: [['piano', 1, 2], ['shelf', 4, 2, 2], ['bed', 7, 2, 2], ['tablec', 5, 5, 0], ['plant', 0, 6], ['mat', 4, 7, 1]], npc: [{k: 'music', x: 3, y: 4, d: 'l', mv: 't', run: say1('作曲家', 'music', 'citygift1', ['tm_voice'], ['這棟大樓嗡嗡嗡的，我什麼都寫不出來！', '算了，全部吼出來好了。這個給你，你幫我吼。'], '吼完舒服多了。你有吼嗎？')}]});
room('cityB', {n: '賣泡泡茶的家', w: 9, h: 8, fl: 'pink', wl: '#ffeade', ex: 4, bgm: 'city', obj: [['kitchen', 0, 2], ['fridge', 3, 2], ['table', 5, 4, 0], ['stool', 5, 5, 0], ['stool', 6, 5, 1], ['drawer', 8, 2], ['mat', 4, 7, 0]], npc: [{k: 'mom', x: 2, y: 4, d: 'd', mv: 't', t: ['我們家的【珍奶獸】是自己從杯子裡長出來的。', '牠原本是【粉圓仔】。有一天牠看著奶茶，看了好久，就跳進去了。']}, {k: 'kid', x: 7, y: 6, d: 'l', mv: 't', t: ['媽媽說不可以喝太多，晚上會睡不著。', '反正現在本來就睡不著。']}]});
room('cityC', {n: '觀星人的家', w: 9, h: 8, fl: 'star', wl: '#cfd0f7', ex: 4, bgm: 'city', obj: [['shelf', 0, 2, 0], ['machine', 3, 2, 0, {t: '望遠鏡。對著【星星塔】的方向。塔頂好像有誰在揮手。'}], ['bed', 7, 2, 1], ['mapw', 5, 1], ['rug', 3, 4, 3], ['mat', 4, 7, 1]], npc: [{k: 'astro', x: 5, y: 4, d: 'l', mv: 't', run: say1('觀星人', 'astro', 'citygift2', ['tm_psych'], ['太亮了，星星一顆都看不到。只好用想像的。', '想像久了，就會了這招。給你。'], () => F('hqok') ? '看到了！全部都看到了！最亮的那顆在星星塔上面！' : '等哪天燈關了，換我請你看星星。')}]});
room('viewt', {n: '觀景塔', w: 9, h: 9, fl: 'cloud', wl: '#d8e6fb', wp: 'dot', ex: 4, bgm: 'city', obj: [['winb', 1, 1, 0, {t: () => F('hqok') ? '看得到整座城市。燈一盞一盞地熄了。好漂亮。' : '看得到整座城市。每一扇窗戶都是亮的。'}], ['winb', 6, 1, 0, {t: '遠遠的地方有一座好高的塔，塔尖有星星。'}], ['clock', 4, 1], ['bench', 1, 4], ['bench', 6, 4], ['machine', 3, 2, 0, {t: '投一顆鈕扣可以看望遠鏡。……沒帶零錢。'}], ['mat', 4, 8, 1]], npc: [{k: 'granny', x: 2, y: 6, d: 'u', mv: 't', t: ['東邊海上有一座月亮形狀的島，北邊有一座太陽先照到的山。', '傳說有兩隻夢獸住在那邊，一隻管睡覺，一隻管起床。都不太喜歡被吵。']}, {k: 'pilot', x: 7, y: 6, d: 'l', mv: 't', run: say1('飛行員學徒', 'pilot', 'citygift3', ['tm_drill'], ['史努比大師說，頭要先衝出去，身體會自己跟上來。', '我試過了，撞到頭。這本給你。'], '史努比大師的書我都有買。都還沒看完。')}]});

/* ================= 四號道館：史努比（飛行） ================= */
/* 踩彈跳墊飛到別的雲上 */
room('gym4', {n: '雲朵市道館', w: 17, h: 21, fl: 'cloud', wl: '#cfe3fb', wp: 'dot', ex: 8, bgm: 'gym', vo: '#bcd9f7', cp: '#cfe0fb', bp: {k: 'room', fl: 'fl', wl: '#cfe3fb', em: 3},
  put: [['V', 0, 2, 17, 18], ['_', 5, 16, 7, 4], ['_', 1, 10, 4, 4], ['_', 12, 10, 4, 4], ['_', 7, 10, 3, 4], ['_', 1, 5, 4, 3], ['_', 12, 5, 4, 3], ['_', 6, 2, 5, 5], ['c', 7, 2, 3, 4]],
  pad: [[6, 16, 3, 13], [10, 16, 13, 13, 1], [1, 10, 2, 7], [4, 10, 7, 11, 1], [8, 10, 8, 17], [15, 10, 14, 7], [12, 10, 9, 11, 1], [12, 5, 11, 18, 1], [4, 5, 6, 6], [10, 6, 10, 18, 1]],
  obj: [['emblem', 7, 17, 3], ['leaderpad', 7, 4, 0], ['banner', 5, 1, 3], ['banner', 11, 1, 3], ['statue', 5, 18, 0, {t: () => `雲朵市道館\n館主：史努比${M.G.badge.includes(3) ? '\n打贏的訓練家：' + M.DOLL[M.G.lead].n : ''}`}], ['statue', 11, 17, 0, {t: '「踩上去，你就是飛行員。掉下來也沒關係，下面是棉花。」'}], ['balloon', 1, 5, 0], ['balloon', 15, 5, 1], ['balloon', 1, 13, 2], ['balloon', 15, 13, 0], ['mat', 8, 20, 1]],
  npc: [{k: 'snoopy', id: 'snoopy', x: 8, y: 3, d: 'd', run: (g, e) => M.ST.gym(g, e, 3)}, {k: 'pilot', x: 3, y: 11, d: 'd', tr: 'g4a', see: 2}, {k: 'cloud', x: 3, y: 6, d: 'l', tr: 'g4b', see: 1}, {k: 'pilot', x: 13, y: 11, d: 'd', tr: 'g4c', see: 2}, {k: 'bunnym', x: 9, y: 19, d: 'l', nm: '道館的人', t: () => M.G.badge.includes(3) ? '恭喜！館主說要把你寫進書裡，已經在想書名了。' : ['踩【彈跳墊】就會飛到別朵雲上！不一定每個都對，飛錯會回來這裡。', '【飛行】怕【電】、【冰】和【岩石】。館主說牠不怕，牠騙人的。']}],
  item: [['sweet', 13, 5, 3]]});
Object.assign(T, {
  g4a: {k: 'pilot', n: '小螺', m: [[11, 36], [54, 36]], p: 34, pre: '準備起飛！安全帽戴好了嗎！', end: '墜落中——！', aft: '左上角那個墊子才對。啊，我說出來了。'},
  g4b: {k: 'cloud', n: '阿絮', m: [[43, 36], [57, 35]], p: 34, pre: '雲是最好的枕頭。你不覺得嗎？', end: '散掉了……', aft: '館主在前面。牠在假裝寫稿。'},
  g4c: {k: 'pilot', n: '小槳', m: [[41, 37]], p: 34, pre: '你飛錯邊了！不過來都來了！', end: '下次還是會飛錯吧。', aft: '再往上會回到門口喔。我飛了八次。'},
  snoopy: {k: 'snoopy', n: '史努比', m: [[54, 36, {mv: ['drill', 'mclaw', 'gyro', 'roost']}], [41, 37, {mv: ['slash', 'crunch', 'cray', 'sucker']}], [12, 39, {it: 'crumb', mv: ['brave', 'slam', 'uturn', 'tailw']}]], p: 140, big: 1, ai: 2, items: ['feast'], bgm: 'leader', last: '最後一章了。通常主角都是在這裡逆轉的。……我是說我。', end: ['……好吧，這章是你贏。', '王牌飛行員，迫降。']},
  re_snoopy: {k: 'snoopy', n: '史努比', m: [[54, 52], [41, 52], [58, 54], [12, 56, {it: 'crumb', mv: ['brave', 'slam', 'uturn', 'swords']}]], p: 160, big: 1, ai: 3, items: ['fullset'], bgm: 'leader', last: '續集的最後一章。編輯說不能拖稿。', end: '……第二集也賣不好。'},
});

/* ================= 失眠團大樓 ================= */
const HQ = {fl: 'dark', wl: '#5d5680', wp: 'no', bb: '#3a3354', bg: '#1c1830', bgm: () => F('hqok') ? 'rest' : 'hq', rope: 1, bp: {k: 'room', fl: 'hq', wl: '#5d5680', em: 0}};
room('hq1', Object.assign({n: '失眠團大樓 1F', w: 17, h: 13, ex: 8}, HQ, {obj: [['elev', 1, 2, 0, {run: g => M.ST.elev(g, 1)}], ['stairsu', 14, 2, 0], ['counter', 5, 5], ['counter', 6, 5], ['deskpc', 7, 5, 0, {t: '螢幕：「歡迎光臨。本日睡眠人數：0。」'}], ['counter', 9, 5], ['counter', 10, 5], ['neon', 7, 2, 0, {if: '!hqok'}], ['neon', 7, 2, 2, {if: 'hqok'}], ['vending', 4, 2], ['vending', 5, 2], ['sacks', 11, 2], ['sacks', 12, 2], ['sofa', 1, 8, 2], ['sofa', 13, 8, 2], ['plant', 0, 11], ['plant', 16, 11], ['mat', 8, 12, 1]],
  warp: [[14, 3, 'hq2', 15, 4, 'd'], [15, 3, 'hq2', 15, 4, 'd']],
  npc: [{k: 'gruntf', x: 8, y: 4, d: 'd', nm: '櫃台', t: () => F('hqok') ? ['歡迎光臨。本日睡眠人數：全部。'] : ['歡迎光、呼……光臨。要找老大請搭電梯。沒有【員工證】不能搭喔。']}, {k: 'grunt', x: 4, y: 8, d: 'r', tr: 'h1', see: 5, if: '!hqok'}, {k: 'gruntf', x: 13, y: 5, d: 'd', tr: 'h2', see: 4, if: '!hqok'}, {k: 'grunt', id: 'early', x: 4, y: 8, d: 'd', if: 'hqok', mv: 't', run: g => M.ST.earlyGift(g)}]}));
room('hq2', Object.assign({n: '失眠團大樓 2F', w: 19, h: 15}, HQ, {obj: [['stairsd', 16, 2, 0], ['stairsu', 1, 2, 0], ['deskpc', 5, 4], ['deskpc', 7, 4], ['deskpc', 9, 4], ['deskpc', 11, 4], ['deskpc', 5, 8], ['deskpc', 7, 8], ['deskpc', 9, 8], ['deskpc', 13, 8], ['deskpc', 5, 12], ['deskpc', 9, 12], ['deskpc', 11, 12], ['deskpc', 13, 12], ['board', 9, 1, 0, {t: () => F('hqok') ? '白板上的「熬夜排班表」被擦掉了，換成「午睡排班表」。' : '白板：「熬夜排班表」。每一格都是「全部的人」。'}], ['sacks', 4, 2], ['sacks', 13, 2], ['vending', 18, 7], ['locker', 18, 11, 0], ['locker', 18, 12, 1], ['neon', 6, 2, 1, {if: '!hqok'}], ['neon', 6, 2, 2, {if: 'hqok'}], ['clock', 12, 1], ['gatebar', 3, 4, 0, {if: '!t_amer2'}], ['gatebar', 3, 5, 0, {if: '!t_amer2'}], ['gatebar', 3, 6, 0, {if: '!t_amer2'}], ['gatebar', 0, 7, 0, {if: '!t_amer2'}], ['gatebar', 1, 7, 0, {if: '!t_amer2'}], ['gatebar', 2, 7, 0, {if: '!t_amer2'}], ['boxes', 0, 12], ['sacks', 3, 2], ['sacks', 3, 3]],
  put: [['_', 0, 14, 19, 1]],
  warp: [[16, 3, 'hq1', 14, 4, 'd'], [17, 3, 'hq1', 14, 4, 'd'], [1, 3, 'hq3', 2, 4, 'd', 't_amer2', '幹部把樓梯擋住了。'], [2, 3, 'hq3', 2, 4, 'd', 't_amer2', '幹部把樓梯擋住了。']],
  npc: [{k: 'grunt', x: 15, y: 6, d: 'l', tr: 'h3', see: 5, if: '!hqok'}, {k: 'gruntf', x: 7, y: 6, d: 'r', tr: 'h4', see: 5, if: '!hqok'}, {k: 'grunt', x: 15, y: 10, d: 'l', tr: 'h5', see: 6, if: '!hqok'}, {k: 'amer', id: 'amer', x: 4, y: 9, d: 'r', if: '!hqok', stay: 0, run: (g, e) => M.ST.amer2(g, e)}, {k: 'amer', x: 8, y: 6, d: 'd', mv: 't', nm: '美式', if: 'hqok', t: ['我把名字改成【熱牛奶】了。', '……老大說太長，還是叫美式。']}],
  item: [['tm_toxic', 17, 13, 1], ['feast', 10, 6, 1]]}));
const p3 = (x, y, X, Y, v) => [['warp', x, y, v || 0], [x, y, 'hq3', X, Y, 'd']], P3 = [p3(5, 3, 8, 12, 0), p3(5, 6, 8, 5, 1), p3(10, 3, 2, 12, 2), p3(8, 3, 3, 5, 3), p3(14, 6, 3, 5, 3), p3(4, 10, 14, 12, 4), p3(1, 10, 3, 5, 3), p3(10, 10, 3, 5, 3)];
room('hq3', Object.assign({n: '失眠團大樓 3F', w: 19, h: 15}, HQ, {put: [['_', 0, 14, 19, 1], ['W', 0, 7, 19, 2], ['W', 6, 2, 1, 13], ['W', 12, 2, 1, 13]],
  obj: [['stairsd', 1, 2, 0], ['stairsu', 15, 2, 0], ['warp', 16, 10, 1, {if: 't_espr'}], ['gatebar', 16, 10, 0, {if: '!t_espr'}], ['board', 8, 1, 0, {t: '白板：「傳送板迷路了怎麼辦：1. 不要哭。2. 紅色的會回到第一間。」'}], ['deskpc', 2, 9], ['sacks', 8, 9], ['sacks', 9, 9], ['deskpc', 14, 9], ['locker', 17, 13, 0, {run: g => M.ST.sockLock(g)}], ['vending', 11, 2]].concat(P3.map(a => a[0])),
  warp: [[1, 3, 'hq2', 2, 4, 'd'], [2, 3, 'hq2', 2, 4, 'd'], [15, 3, 'hq4', 13, 4, 'd'], [16, 3, 'hq4', 13, 4, 'd'], [16, 10, 'hq3', 16, 5, 'd', 't_espr', '【濃縮】擋在前面。']].concat(P3.map(a => a[1])),
  npc: [{k: 'gruntf', x: 10, y: 5, d: 'l', tr: 'h6', see: 3, if: '!hqok'}, {k: 'grunt', x: 3, y: 12, d: 'u', tr: 'h7', see: 2, if: '!hqok'}, {k: 'espr', id: 'espr', x: 15, y: 11, d: 'd', stay: 0, run: (g, e) => M.ST.espr(g, e)}],
  item: [['tm_foul', 10, 13, 1], ['pil_da', 1, 13, 1], ['honeypot', 17, 5, 1]]}));
room('hq4', Object.assign({n: '失眠團大樓 頂樓', w: 15, h: 17}, HQ, {bgm: () => F('hqok') ? 'rest' : 'hq2', cp: '#8a4a6a', put: [['_', 0, 16, 15, 1], ['c', 5, 5, 5, 9]],
  obj: [['stairsd', 12, 2, 0], ['elev', 1, 2, 0, {run: g => M.ST.elev(g, 4)}], ['cage', 6, 2, 0, {if: '!hqok&!cageopen', t: '大籠子裡縮著一團黑黑的東西。眼睛紅紅的，閉不起來。'}], ['bigclock', 2, 7, 0, {if: '!hqok', t: '泡泡港的大鐘。'}], ['bigclock', 2, 11, 0, {if: '!hqok', t: '泥巴村的大鐘。上面還有泥巴。'}], ['bigclock', 11, 7, 0, {if: '!hqok', t: '雲朵市的大鐘。'}], ['bigclock', 11, 11, 0, {if: '!hqok', t: '不知道哪裡的大鐘。'}], ['mybed', 2, 8, 0, {if: 'hqok', t: '老大的床。聽說睡得很熟，連鈕扣掉在地上都沒醒。'}], ['neon', 4, 2, 1, {if: '!hqok'}], ['sacks', 14, 5], ['sacks', 14, 6]],
  warp: [[12, 3, 'hq3', 15, 4, 'd'], [13, 3, 'hq3', 15, 4, 'd']],
  npc: [{k: 'piggy', id: 'piggy', x: 7, y: 6, d: 'd', if: '!hqok', stay: 1, run: (g, e) => M.ST.boss(g, e)}, {k: 'piggy', x: 5, y: 9, d: 'r', if: 'hqok', mv: 't', run: g => M.ST.bossLate(g)}, {k: 60, id: 'wumian', x: 7, y: 5, d: 'd', big: 1.4, if: 'hqok&!got60', run: (g, e) => M.ST.nosleep(g, e)}],
  trg: [{x: 5, y: 9, w: 5, h: 1, if: '!hqok', run: g => M.ST.boss(g, g.E('piggy'))}]}));
Object.assign(T, {
  h1: {k: 'grunt', n: '小燈', m: [[40, 37], [24, 37]], p: 34, team: 1, pre: '站住！沒有熬夜的人不准進來！', end: '眼皮好重……', aft: '電梯要【員工證】。只有幹部才有。我也想要。'},
  h2: {k: 'gruntf', n: '小夜貓', m: [[52, 37], [23, 37]], p: 34, team: 1, pre: '現在是……下午三點還是凌晨三點？', end: '都一樣啦。', aft: '這裡沒有窗戶，所以沒有晚上。也沒有早上。'},
  h3: {k: 'grunt', n: '阿班', m: [[33, 38], [40, 37]], p: 34, team: 1, pre: '我的班表是二十四小時！明天也是！', end: '明天……已經是明天了嗎？', aft: '其實我的班從上禮拜開始就沒有結束過。'},
  h4: {k: 'gruntf', n: '小表', m: [[49, 38], [38, 37]], p: 34, team: 1, pre: '不要碰我的表格！我算到第三千格了！', end: '算到哪了……', aft: '老大在算大家不睡覺可以賺多少。答案是負的。不敢跟他說。'},
  h5: {k: 'grunt', n: '老菸', cl: '失眠團手下 ', m: [[41, 38], [50, 38]], p: 34, team: 1, pre: '咖啡喝完了，火氣很大！', end: '……需要牛奶。', aft: '美式前輩在左邊。他今天喝了二十杯，你小心一點。'},
  h6: {k: 'gruntf', n: '小傳', m: [[53, 39]], p: 36, team: 1, pre: '你也迷路了？我在這層三天了！', end: '請告訴我出口在哪……', aft: '紅色的板子全部都會回到第一間。我踩過三十次。'},
  h7: {k: 'grunt', n: '小板', m: [[25, 39], [23, 39]], p: 36, team: 1, pre: '那塊板子……踩了頭會暈……呼……', end: '醒了！我沒睡！', aft: '濃縮前輩就在下一間。她講話超快，我都聽不懂。'},
  amer2: {k: 'amer', n: '美式', cl: '失眠團幹部 ', m: [[41, 40], [25, 40], [49, 41, {it: 'nut'}]], p: 90, ai: 2, big: 1, team: 1, bgm: 'grunt', last: '最後一隻、最後一杯！', end: ['第二十一杯……也沒用……', '我現在，看到三個你……']},
  espr: {k: 'espr', n: '濃縮', cl: '失眠團幹部 ', m: [[23, 40], [37, 41], [53, 42, {it: 'nut'}]], dbl: 1, k2: 'amer', n2: '美式', cl2: '', m2: [[41, 41], [49, 42]], p: 100, ai: 2, big: 1, team: 1, bgm: 'grunt', end: ['結束了。', '2:……第二十二杯，也沒用。', '……好久沒有這麼安靜了。']},
  piggy: {k: 'piggy', n: '火腿', cl: '', m: [[41, 41, {mv: ['nslash', 'slash', 'cray', 'sucker']}], [53, 41, {mv: ['sball', 'hypno', 'eater', 'dpulse']}], [49, 42, {mv: ['hammer', 'flame', 'mclaw', 'idef']}], [31, 43, {it: 'crumb', mv: ['quake', 'surf', 'slam', 'amnes']}]], p: 200, big: 1, ai: 3, items: ['fullset'], team: 1, bgm: 'winboss', last: '不是我要講啦，這隻是我親自養的。吃得比我還好。', end: ['……輸了。', '……七十八分改九十二分。剩下八分是我的面子。']},
});

/* ================= 冠軍之路 ================= */
area('vroad', {n: '冠軍之路', sub: '走到這裡的人，都睡得很飽', at: [70, -216], th: 'vroad', bgm: 'vroad', b: [
  'TTTTTTTT::TTTTTTT',
  'TTT.....::....TTT',
  'TT.""...::..""..T',
  'TT.""...::..""..T',
  'TT......::......T',
  'CCCCCCCC::CCCCCCC',
  'T...~~~~~~~~~~..T',
  'T...~~~~~~~~~~..T',
  'T.""..~~~~~~....T',
  'T.""....~~..""..T',
  'TCCCCC......""..T',
  ':::::C......CCCCT',
  ':::::C..""..C...T',
  'T...:C..""..C.""T',
  'T.""::CC....b.""T',
  'T.""::CCCC..C...T',
  'T....::......CC.T',
  'TCCvv::.""..T...T',
  'T....::.""..T.TTT',
  'T.TT.::.....:...T',
  'T....::::::::...T',
  'TTTTTTTTTTTTTTTTT'],
  put: [['C', 12, 28, 4, 2], ['C', 20, 30, 4, 2], ['C', 24, 32, 2, 4]],
  obj: [['sign', 3, 21, 0, {t: ['冠軍之路\n「走到這裡的人，都睡得很飽。」', '西：雲朵市　北：星星塔']}], ['sign', 15, 11, 0, {t: '前面就是【星星塔】。\n「累了可以先回頭，塔不會跑掉。」'}], ['statue', 15, 5, 0, {t: '冠軍的雕像。底座有人用奇異筆寫：「不是我撞歪的。」'}], ['statue', 20, 5, 0, {t: '冠軍的雕像。這一座沒有歪。'}], ['rockb', 8, 16], ['marble', 28, 16, 1], ['star', 7, 41], ['star', 26, 3], ['lamp', 15, 2], ['lamp', 20, 2]],
  npc: [{k: 'ace', x: 9, y: 34, d: 'r', tr: 'v1', see: 5}, {k: 'black', x: 6, y: 27, d: 'r', tr: 'v2', see: 4}, {k: 'acef', x: 20, y: 40, d: 'd', tr: 'v3', see: 2}, {k: 'astro', x: 29, y: 25, d: 'd', tr: 'v4', see: 4}, {k: 'vet', x: 17, y: 25, d: 'r', tr: 'v5', see: 5}, {k: 'music', x: 25, y: 20, d: 'l', tr: 'v6', see: 6}, {k: 'ace', x: 4, y: 15, d: 'r', tr: 'v7', see: 3}, {k: 'acef', x: 23, y: 8, d: 'l', tr: 'v8', see: 6}],
  item: [['tm_quake', 3, 13, 1], ['tm_rslide', 30, 13, 1], ['tm_dclaw', 5, 32, 1], ['honeypot', 30, 38, 2], ['tm_xsc', 31, 25, 1], ['feast', 3, 41, 2], ['ppup', 27, 3, 1], ['gold', 13, 32, 1, 1], ['vhp', 5, 8, 1], ['pil_ro', 26, 26, 1]],
  trg: [{x: 16, y: 9, w: 4, h: 1, if: '!rival4', wall: 1, run: g => M.ST.rival4(g)}],
  enc: {g: [[25, 41, 45, 14], [35, 41, 45, 16], [14, 41, 44, 14], [23, 41, 45, 12], [43, 41, 45, 12], [51, 42, 45, 12], [37, 42, 45, 10], [57, 42, 45, 6], [53, 42, 45, 12, 'n']], w: [[27, 40, 44, 40], [33, 41, 44, 24], [29, 42, 45, 10], [39, 41, 44, 14], [49, 41, 44, 16]], f: [[28, 30, 40, 40], [29, 41, 45, 22], [33, 40, 44, 24]]}});
Object.assign(T, {
  v1: {k: 'ace', n: '阿睿', m: [[25, 41], [33, 41]], p: 60, ai: 2, pre: '能走到這裡，代表你也是每天睡滿八小時的人。', end: '你睡了九小時對吧。', aft: '前面有水。沒有泡澡桶的人，都在這裡放棄了。'},
  v2: {k: 'black', n: '大武', m: [[51, 42], [33, 41]], p: 40, ai: 2, pre: '喝！！！', end: '……喝。', aft: '……喝。（他看起來很滿足。）'},
  v3: {k: 'acef', n: '小緹', m: [[21, 41], [43, 42]], p: 60, ai: 2, pre: '草和妖精，都是很溫柔的屬性喔。……騙你的。', end: '你比較溫柔。', aft: '毛線叢後面有一條小路。剪刀還在吧？'},
  v4: {k: 'astro', n: '老星', m: [[55, 43], [39, 43]], p: 44, ai: 2, pre: '今天的星星說，會有一個很睏的人經過這裡。', end: '星星沒說你這麼強。', aft: '星星塔的頂樓，離天空最近。也離床最遠。'},
  v5: {k: 'vet', n: '老練', m: [[35, 42], [37, 42], [14, 43]], p: 80, ai: 3, pre: '我在這條路上走了二十年。你走了幾天？', end: '後生可畏啊。', aft: '四天王之後還有一個人。大家都說牠是最強的……小搗蛋。'},
  v6: {k: 'music', n: '小提', m: [[43, 43], [54, 43]], p: 50, ai: 2, pre: '這首叫〈冠軍之路〉，節奏很快，跟得上嗎？', end: '安可……', aft: '下一首是搖籃曲。你先走，我自己唱。'},
  v7: {k: 'ace', n: '阿澈', m: [[45, 43], [12, 43], [9, 43]], p: 60, ai: 3, pre: '這條岔路沒有通到哪裡。我只是喜歡這裡很安靜。', end: '……又安靜了。', aft: '這裡的草叢有很多長大的夢獸。圖鑑還缺的話可以找找。'},
  v8: {k: 'acef', n: '小瑠', m: [[47, 44], [27, 44], [6, 44]], p: 60, ai: 3, pre: '我是星星塔前的最後一個人！……應該是最後一個。', end: '啊，好像還有一個。', aft: '有一隻狗狗在前面跑來跑去，跑一個小時了。'},
  rival4: {k: 'dog', n: '皮蛋', m: [[12, 45], [25, 45], [45, 45], [51, 46], [6, 47]], p: 100, big: 1, iv: 22, ai: 3, items: ['feast'], bgm: 'rival', quiet: 1},
});

/* ================= 星星塔 ================= */
area('tower', {n: '星星塔', sub: '全世界離天空最近的地方', at: [74, -240], th: 'star', town: 1, fly: [13, 13], bgm: 'tower', wx: 'star', b: [
  'TTTTTTTTTTTTTT',
  'T............T',
  'T............T',
  'T............T',
  'T............T',
  'T....::::....T',
  'T,...::::...,T',
  'T.""..::..""CC',
  'T.""..::..""CC',
  'T,....::....,T',
  'TTT...::...TTT',
  'TTTTTT::TTTTTT'],
  put: [[':', 11, 9, 6, 2], ['.', 24, 14, 3, 4]],
  obj: [['tower', 9, 3, 0, {to: 'tw1'}], ['cmouth', 24, 14, 0, {to: {to: 'peak', if: 'late1', no: '山洞裡吹出暖暖的風，走兩步就被吹回來了。\n……好像在等什麼。'}}], ['statue', 7, 9, 0, {t: '「從這裡開始，每一層都比較高。」'}], ['statue', 19, 9, 0, {t: '「電梯維修中。已經修了三十年。」'}], ['sign', 10, 19, 0, {t: ['星星塔\n「全世界離天空最近的地方。」', '裡面有四天王，還有冠軍。']}], ['sign', 22, 18, 0, {t: '曉光峰登山口\n「太陽第一個照到的地方。」'}], ['lamp', 9, 12], ['lamp', 18, 12], ['star', 4, 5], ['star', 22, 6], ['star', 6, 18], ['star', 20, 20]],
  npc: [{k: 'fan', x: 16, y: 13, mv: 'w', t: ['冠軍常常從窗戶丟紙飛機下來。', '上面都寫「不是我丟的」。']}, {k: 'astro', x: 5, y: 11, mv: 't', t: ['四天王是【麻糬】、【栗子】、【雪球】、【楓】。', '分別是妖精、鋼、冰、火。準備好再進去喔。']}],
  item: [['tm_dazz', 3, 3, 1], ['honeypot', 24, 4, 2], ['pearl', 24, 19, 1, 1]],
  enc: {g: [[42, 43, 46, 14], [43, 44, 47, 22], [55, 43, 46, 20], [53, 44, 47, 20, 'n'], [12, 44, 47, 20], [57, 44, 47, 8], [47, 44, 47, 12]]}});
room('tw1', {n: '星星塔 大廳', w: 17, h: 12, fl: 'star', wl: '#8f8ad8', wp: 'dot', bb: '#6a65b0', ex: 8, bgm: 'tower', cou: 4, obj: [['healer', 2, 2], ['counter', 0, 4], ['counter', 1, 4], ['counter', 2, 4], ['counter', 3, 4], ['pccount', 4, 4], ['counter', 5, 4], ['counter', 5, 3], ['counter', 5, 2], ['boxpc', 6, 2, 0, {act: 'pc'}], ['stairsu', 8, 2, 0], ['goods', 11, 2, 0], ['goods', 13, 2, 1], ['counter', 12, 4], ['counter', 13, 4], ['pccount', 14, 4], ['counter', 15, 4], ['counter', 16, 4], ['rugl', 6, 6, 3], ['sofa', 0, 7, 0], ['sofa', 14, 7, 0], ['plant', 0, 10], ['plant', 16, 10], ['clock', 7, 1], ['clock', 10, 1], ['mat', 8, 11, 0]],
  warp: [[8, 3, 'e4a', 5, 10, 'u'], [9, 3, 'e4a', 5, 10, 'u']],
  npc: [{k: 'cocoa', x: 4, y: 3, d: 'd', act: 'heal'}, {k: 'mousek', nm: '店員', x: 14, y: 3, d: 'd', act: 'shop', stock: ['fullset', 'honeypot', 'xatk', 'xdef', 'xspa', 'xspd', 'xspe']}, {k: 'acef', nm: '塔的人', x: 11, y: 6, d: 'l', stay: 0, t: () => F('hof') ? ['冠軍，歡迎回來！四天王又睡飽了，隨時可以再挑戰。'] : ['樓上是四天王的房間，一間接一間。', '打贏的房間會記得你，累了隨時可以下來休息。……我們不想看到有人累倒在樓梯上。']}]});
/* 四天王：一人一間，打贏了樓梯才會開 */
const E4 = (id, k, n, fl, wl, bpfl, prev, next, deco) => room(id, {n: `星星塔　${n}的房間`, w: 11, h: 12, fl, wl, wp: 'dot', cp: ['#ffd0e4', '#d5dbe8', '#d5ecfb', '#ffd2b4']['abcd'.indexOf(id[2])], ex: [5, 6], to: prev, bgm: 'tower', bp: {k: 'room', fl: bpfl, wl}, put: [['c', 4, 4, 3, 7]], obj: [['stairsu', 8, 2, 0], ['gatebar', 8, 4, 0, {if: '!t_' + id}], ['gatebar', 9, 4, 0, {if: '!t_' + id}], ['gatebar', 7, 3, 0, {if: '!t_' + id}], ['gatebar', 7, 2, 0, {if: '!t_' + id}], ['gatebar', 10, 3, 0, {if: '!t_' + id}], ['gatebar', 10, 2, 0, {if: '!t_' + id}], ['mat', 5, 11, 0]].concat(deco), warp: [[8, 3, next, 5, 10, 'u'], [9, 3, next, 5, 10, 'u']], npc: [{k, nm: n, id: 'e4', x: 5, y: 4, d: 'd', run: (g, e) => M.ST.e4(g, e, id)}]});
E4('e4a', 'mochi', '麻糬', 'pink', '#ffd9ea', 'pink', ['tw1', 9, 4, 'd'], 'e4b', [['cushion', 1, 4, 0], ['cushion', 2, 6, 2], ['cushion', 9, 7, 1], ['pilone', 0, 2, 0], ['pilpile', 1, 2], ['plant', 10, 9], ['plant', 0, 9]]);
E4('e4b', 'chestnut', '栗子', 'stone', '#c9d0df', 'steel', ['e4a', 9, 5, 'd'], 'e4c', [['locker', 0, 2, 0], ['locker', 1, 2, 1], ['mailbox', 3, 3, 0, {t: '好大的信箱。栗子白天在送信，晚上才來當四天王。'}], ['crate', 0, 8], ['crate', 1, 9], ['barrel', 10, 8]]);
E4('e4c', 'snowball', '雪球', 'blue', '#d5ecfb', 'ice', ['e4b', 9, 5, 'd'], 'e4d', [['snowman', 1, 3], ['snowman', 9, 8], ['barrel', 0, 9, 0, {t: '一桶熱可可。旁邊有兩個杯子。'}]]);
E4('e4d', 'maple', '楓', 'gym', '#ffdcc0', 'fire', ['e4c', 9, 5, 'd'], 'champ', [['kiln', 0, 2], ['stump', 1, 7], ['stump', 9, 8], ['mush', 0, 9, 1], ['pots', 10, 9, 2]]);
room('champ', {n: '星星塔　冠軍的房間', w: 13, h: 15, fl: 'star', wl: '#7a74cc', wp: 'dot', bb: '#5a54a8', cp: '#ffe08a', ex: [6, 7], to: ['e4d', 9, 5, 'd'], bgm: 'tower', bp: {k: 'room', fl: 'star', wl: '#7a74cc'}, put: [['c', 5, 4, 3, 10]], obj: [['throne', 5, 2, 0, {t: '冠軍的椅子。扶手上有咬痕。'}], ['stairsu', 10, 2, 0], ['gatebar', 10, 4, 0, {if: '!t_dino'}], ['gatebar', 11, 4, 0, {if: '!t_dino'}], ['gatebar', 9, 3, 0, {if: '!t_dino'}], ['gatebar', 9, 2, 0, {if: '!t_dino'}], ['gatebar', 12, 3, 0, {if: '!t_dino'}], ['gatebar', 12, 2, 0, {if: '!t_dino'}], ['balloon', 1, 4, 0], ['balloon', 2, 3, 1], ['balloon', 11, 8, 2], ['ball', 2, 9, 0, {t: '一顆球。旁邊的窗戶裂了一條縫。'}], ['boxes', 0, 11, 0, {t: '紙箱上寫著「計畫 1」「計畫 2」「計畫 37」。'}], ['star', 1, 7], ['star', 10, 11], ['mat', 6, 14, 0]],
  warp: [[10, 3, 'hall', 5, 10, 'u'], [11, 3, 'hall', 5, 10, 'u']], npc: [{k: 'dino', id: 'dino', x: 6, y: 5, d: 'd', run: (g, e) => M.ST.champ(g, e)}]});
room('hall', {n: '名人堂', w: 11, h: 12, fl: 'star', wl: '#fbe7b0', wp: 'dot', bb: '#d9a84a', cp: '#ffe9a8', ex: [5, 6], to: ['champ', 11, 5, 'd'], bgm: 'tower', put: [['c', 4, 4, 3, 7]], obj: [['machine', 4, 2, 0, {t: '名人堂的機器。登記過的夢獸都記在裡面。'}], ['machine', 6, 2, 0, {t: '嗶嗶。「恭喜。請去睡覺。」'}], ['bigclock', 1, 3, 0], ['statue', 9, 4], ['star', 2, 7], ['star', 8, 8], ['star', 9, 6], ['mat', 5, 11, 0]],
  npc: [{k: 'nyanko', id: 'prof2', x: 5, y: 4, d: 'd', if: '!hof|hofrun', run: g => M.ST.hall(g)}], enter: g => M.ST.hallIn(g)});
Object.assign(T, {
  e4a: {k: 'mochi', n: '麻糬', m: [[17, 48], [43, 48], [46, 47, {it: 'eternal', mv: ['dazz', 'moonb', 'charm', 'confu']}], [47, 50, {it: 'nut'}]], p: 100, big: 1, ai: 3, items: ['fullset'], bgm: 'elite', last: '呀～最後一隻了。牠最黏人喔。', end: ['黏～不住了～', '你好厲害，請用麻糬。']},
  e4b: {k: 'chestnut', n: '栗子', m: [[54, 48], [19, 49], [35, 49, {it: 'nut'}], [3, 51, {it: 'nut'}]], p: 100, big: 1, ai: 3, items: ['fullset'], bgm: 'elite', last: '最後一件。限時專送。', end: ['……簽收。', '本件已投遞成功。']},
  e4c: {k: 'snowball', n: '雪球', m: [[44, 48, {it: 'eternal'}], [39, 49], [9, 50, {mv: ['surf', 'ibeam', 'zen', 'calm']}], [45, 51, {it: 'nut'}]], p: 100, big: 1, ai: 3, items: ['fullset'], bgm: 'elite', last: '還有一隻呢。毛毛的，別看呆了。', end: ['啊，融化了。', '沒關係，再冰一下就好。']},
  e4d: {k: 'maple', n: '楓', m: [[55, 49], [49, 50], [25, 50], [6, 52, {it: 'nut'}]], p: 100, big: 1, ai: 3, items: ['fullset'], bgm: 'elite', last: '燒到最後的，才是最漂亮的。', end: ['燒完了。', '留下來的灰，明年會長出新的葉子。']},
  dino: {k: 'dino', n: '龍龍', m: [[57, 52], [29, 53], [51, 52], [25, 53], [58, 55, {it: 'crumb', mv: ['dpuls', 'psych', 'fly', 'ddance']}]], p: 200, big: 1, ai: 3, items: ['fullset', 'fullset'], bgm: 'champ', last: '嘿嘿嘿！最後一隻！牠會飛喔！我騎過，摔了三次！', end: ['輸了！哇！！', '欸欸，你怎麼這麼強！吃什麼長大的！']},
  re_e4a: {k: 'mochi', n: '麻糬', m: [[17, 60], [43, 60], [39, 60], [21, 61], [47, 62, {it: 'nut'}]], p: 130, big: 1, ai: 3, items: ['fullset'], bgm: 'elite', last: '呀～最後一隻了。', end: '又黏不住了～'},
  re_e4b: {k: 'chestnut', n: '栗子', m: [[54, 60], [19, 61], [35, 61], [37, 60], [3, 63, {it: 'nut'}]], p: 130, big: 1, ai: 3, items: ['fullset'], bgm: 'elite', last: '最後一件。特急件。', end: '……再次簽收。'},
  re_e4c: {k: 'snowball', n: '雪球', m: [[39, 61], [29, 61], [9, 62], [35, 61], [45, 63, {it: 'nut'}]], p: 130, big: 1, ai: 3, items: ['fullset'], bgm: 'elite', last: '還有一隻呢。', end: '又融化了。'},
  re_e4d: {k: 'maple', n: '楓', m: [[55, 62], [49, 62], [25, 62], [51, 62], [6, 64, {it: 'nut'}]], p: 130, big: 1, ai: 3, items: ['fullset'], bgm: 'elite', last: '再燒一次。', end: '漂亮。'},
  re_dino: {k: 'dino', n: '龍龍', m: [[57, 63], [29, 64], [51, 63], [25, 64], [53, 64], [58, 66, {it: 'crumb', mv: ['dpuls', 'psych', 'fly', 'ddance']}]], p: 240, big: 1, ai: 3, items: ['fullset', 'fullset'], bgm: 'champ', last: '計畫三十八！就是這隻！', end: '計畫三十八也失敗了！嘿嘿！'},
});

/* ================= 曉光峰（通關之後） ================= */
room('peak', {n: '曉光峰', sub: '太陽第一個照到的地方', cave: 1, th: 'cavem', bgm: 'cave', rope: 1, w: 21, h: 27, ex: [10, 11], to: ['tower', 25, 16, 'd'],
  put: [['_', 7, 20, 7, 6], ['_', 3, 17, 7, 4], ['g', 3, 18, 4, 2], ['_', 3, 11, 4, 7], ['_', 3, 10, 10, 3], ['g', 8, 10, 4, 2], ['_', 13, 13, 5, 5], ['_', 11, 11, 4, 3], ['g', 14, 15, 3, 2], ['_', 15, 8, 3, 6], ['_', 5, 3, 13, 5], ['_', 14, 7, 4, 2], ['c', 8, 3, 5, 4]],
  obj: [['exl', 10, 25], ['altar', 9, 3, 0, {run: g => M.ST.sunAltar(g)}], ['star', 6, 4], ['star', 15, 4], ['rock', 12, 22, 0], ['rock', 5, 14, 1]],
  npc: [{k: 'vet', x: 6, y: 12, d: 'd', tr: 'p1', see: 3}, {k: 'astro', x: 15, y: 14, d: 'u', tr: 'p2', see: 3}],
  item: [['tm_solar', 4, 11, 1], ['pearl', 17, 17, 1], ['dream', 16, 5, 1]],
  enc: {c: [[35, 50, 54, 24], [37, 50, 54, 22], [41, 50, 54, 18], [55, 50, 54, 16], [39, 50, 54, 14], [58, 52, 55, 4]]}});
Object.assign(T, {
  p1: {k: 'vet', n: '老晨', m: [[35, 56], [41, 56], [12, 57]], p: 90, ai: 3, pre: '每天爬上來看日出，已經四十年了。', end: '今天的太陽也很漂亮。', aft: '上面那隻不喜歡被吵醒。……明明是牠負責叫醒大家的。'},
  p2: {k: 'astro', n: '小辰', m: [[39, 57], [43, 57], [53, 57]], p: 60, ai: 3, pre: '星星下班了，換太陽上班。我想看交班的樣子！', end: '沒看到……', aft: '頂端有一個台子，摸起來暖暖的。'},
});
})(globalThis.MON = globalThis.MON || {});
