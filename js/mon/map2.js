/* 夢獸地圖（二）：枕頭鎮、一號道館、毛線森林、曬衣坡。寫法看 map1.js 最上面。 */
(function(M){
'use strict';
const area = (id, o) => { M.AREA[id] = Object.assign({id}, o); }, room = (id, o) => { M.ROOM[id] = o; }, T = M.TR, F = k => M.F(k);

/* ================= 枕頭鎮 ================= */
area('pillow', {n: '枕頭鎮', sub: '睡到鐘響為止', at: [-4, -64], th: 'town', town: 1, fly: [6, 8], bgm: 'town', b: [
  'TTTTTTTTTTTTTTTT',
  'T..............T',
  'T..............T',
  'T..............T',
  'T.::::::::::::.T',
  'T.:....::....:.T',
  'T.:...::::...:.T',
  ':::...::::...:.T',
  '::::::::::::::.T',
  'T...,..::......T',
  'T......::..::..T',
  'T......::..::..T',
  'T..,...::...,..T',
  'TTTTTTT::TTTTTTT'],
  put: [[':', 5, 22, 9, 1], ['f', 20, 24, 4, 1], ['f', 2, 13, 1, 2]],
  obj: [['gym_no', 12, 3, 0, {to: {to: 'gym1', if: 'clock', no: '門上貼著一張紙條。\n「鐘沒響。不起床。——蛋黃哥」'}}], ['rest', 4, 4, 0, {to: 'restA'}], ['shop', 23, 4, 0, {to: 'shopA'}], ['house', 6, 11, 0, {to: 'pilA'}], ['house', 21, 11, 2, {to: 'pilB'}], ['houseb', 3, 19, 1, {to: 'pilC'}],
    ['clockbase', 15, 12, 0, {if: '!clock', run: g => M.ST.clockbase(g)}], ['bigclock', 15, 12, 0, {if: 'clock', t: ['大枕頭鐘。「滴、答、滴、答。」', '……聽著聽著，眼睛就閉起來了。']}],
    ['sign', 18, 24, 0, {t: ['枕頭鎮\n「睡到鐘響為止。」', '南：1 號小路　西：毛線森林']}], ['sign', 20, 7, 0, {t: '枕頭鎮道館　館主：蛋黃哥\n「不想動的一般屬性高手。」'}], ['sign', 2, 13, 0, {t: '西：毛線森林\n「樹是毛線做的。請不要拉線頭。」'}],
    ['lamp', 11, 8], ['lamp', 20, 9], ['lamp', 11, 17], ['lamp', 20, 17], ['bench', 12, 17, 0], ['bench', 18, 17, 0], ['pilone', 23, 20, 0, {t: '有人忘在外面的枕頭。口水印還是新的。'}], ['pilone', 25, 23, 2, {t: '曬得蓬蓬的枕頭。'}], ['pilpile', 26, 19, 0, {t: '枕頭鎮的名產。每一顆都有人試睡過。'}], ['laundry', 9, 24, 1]],
  npc: [{k: 'gramps', id: 'mayor', nm: '鎮長', x: 14, y: 14, d: 'u', run: (g, e) => M.ST.mayor(g, e)},
    {k: 'lazy', x: 9, y: 9, mv: 'w', t: () => F('clock') ? ['「噹——」的時候我翻了一個身。', '然後又睡著了。這才是早上啊。'] : ['鐘還沒響，所以今天還沒有開始。', '……我可以繼續躺嗎？']},
    {k: 'pilgirl', x: 6, y: 17, mv: 't', t: () => F('clock') ? ['道館開了！館主有起床！', '聽說蛋黃哥的【倉倉鼠】很會咬，要小心。'] : ['昨天半夜我起來上廁所，看到有人穿黑衣服。', '扛著一個好大的東西，往西邊的【毛線森林】走了。']},
    {k: 'mom', x: 20, y: 15, mv: 'w', t: ['買東西不用一直跑商店。', '打開【包包】，按「叫外送」，栗子郵差會送來。貴是不會貴啦。']},
    {k: 'kidf', x: 23, y: 22, mv: 'w', r: 1, t: () => F('clock') ? ['這裡是枕頭公園！', '那邊有一個小木門喔。下面住著一個阿姨，她什麼東西都收。'] : ['這裡是枕頭公園！', '我可以從這顆枕頭跳到那顆枕頭，不踩到地上。你要看嗎？']},
    {k: 'koalaf', x: 10, y: 20, mv: 't', t: ['夢獸睡著的時候最好抓。', '我都用【搖籃曲】，結果我自己先睡著。']}],
  item: [['cocoa', 28, 3, 1], ['good', 2, 25, 1], ['sequin', 29, 25, 1, 1]],
  trg: [{x: 14, y: 24, w: 4, h: 1, if: '!pil1', run: g => M.ST.pil1(g)}]});
M.mkRest('restA', 1, [{k: 'pigf', x: 9, y: 5, d: 'l', mv: 't', t: ['右邊那台是【收納箱】。', '隊伍最多帶六隻，抓到第七隻就會自己跑進去。隨時可以換。', '旁邊粉紅色的那台？半夜會自己打呼。我聽過。']}, {k: 'bunnym', x: 2, y: 5, d: 'd', mv: 't', t: ['打輸了也沒關係，會回到最後睡過的休息站。', '鈕扣和道具都不會不見。我輸過十九次，我知道。']}]);
M.mkShop('shopA', ['xatk', 'xdef'], [{k: 'otterm', x: 4, y: 4, d: 'l', mv: 't', t: ['捕夢球一次買十顆，會多送一顆【好夢球】喔。']}, {k: 'pilgirl', nm: '枕頭專櫃', x: 2, y: 3, d: 'd', run: g => M.shop(M.TYPE_IDS.map(t => 'pil_' + t), '枕頭專櫃', {only: 1, hi: '枕頭有十八種。我每一顆都睡過了。', who: 'pilgirl'})}], {obj: [['pilpile', 0, 3]]});
room('pilA', {n: '貓咪家', w: 9, h: 8, fl: 'wood', wl: '#fff0d8', ex: 4, bgm: 'town', obj: [['bed', 0, 2, 0], ['bed', 7, 2, 1], ['shelf', 3, 2, 0], ['clock', 5, 1, 0, {t: '時鐘停在三點半。大鐘沒響，它也不敢動。'}], ['rtable', 4, 4, 0], ['stool', 3, 5, 0], ['mat', 4, 7, 0]],
  npc: [{k: 'catf', x: 6, y: 5, d: 'l', mv: 't', run: async g => { if (F('pilgift')) return g.say('帶著【開心果】的夢獸，累了會自己吃掉。', '貓太太', {who: 'catf'}); await g.say('夢獸可以【帶著】一樣東西出門。你知道嗎？', '貓太太', {who: 'catf'}); await g.give('nut', 2); g.set('pilgift'); await g.say('在「夢獸」那頁點牠，選「讓牠帶東西」就好了。', '貓太太', {who: 'catf'}); }}, {k: 'kid', x: 2, y: 5, d: 'd', mv: 'w', t: ['每一隻夢獸都有【特性】。', '像【糯糯雀】有的眼睛很利，招式不容易落空。']}]});
room('pilB', {n: '青蛙家', w: 9, h: 8, fl: 'blue', wl: '#e2f0fb', ex: 4, bgm: 'town', obj: [['kitchen', 0, 2], ['fridge', 3, 2], ['table', 5, 4, 0], ['stool', 5, 5, 1], ['drawer', 8, 2], ['win', 6, 1], ['plant', 0, 6], ['mat', 4, 7, 1]],
  npc: [{k: 'frogm', x: 2, y: 4, d: 'd', mv: 't', t: ['【一般】屬性怕【格鬥】。', '還有，一般屬性的招式打不到【幽靈】，會穿過去。我試過用枕頭丟。']}, {k: 'elepm', x: 7, y: 5, d: 'l', mv: 't', t: ['同一隻夢獸用跟自己一樣屬性的招式，會比較痛。', '草屬性用草的，火屬性用火的。很好記。']}]});
room('pilC', {n: '旅館', w: 12, h: 9, fl: 'wood', wl: '#f3e6fb', ex: 5, bgm: 'town', obj: [['counter', 0, 4], ['counter', 1, 4], ['counter', 2, 4], ['bed', 5, 2, 0], ['bed', 7, 2, 1], ['bed', 9, 2, 2], ['screen', 5, 4], ['pilpile', 9, 5], ['win', 2, 1], ['mat', 5, 8, 0], ['plant', 0, 7], ['plant', 11, 7]],
  npc: [{k: 'sheepf', x: 1, y: 3, d: 'd', nm: '旅館老闆', t: ['歡迎光臨枕頭旅館。客人都還沒起床。', '……上禮拜的客人也還沒起床。']}, {k: 'gent', x: 8, y: 5, d: 'l', mv: 't', run: async g => { if (F('t_pilC')) return g.say('招式本可以用很多次。放心教。', '紳士', {who: 'gent'}); await g.say('旅行的時候，最重要的是睡得好。第二重要的是【招式本】。', '紳士', {who: 'gent'}); await g.give('tm_rest'); g.set('t_pilC'); await g.say('讓夢獸學會【睡大覺】，睡兩回合就全部回滿。跟我一樣。', '紳士', {who: 'gent'}); }}]});

/* ================= 一號道館：蛋黃哥（一般） ================= */
/* 坐墊底下藏著開關，找到了前面的門才會開 */
const cush = (ok, flag) => async g => { if (F(flag)) return g.say('坐墊底下的開關已經按下去了。'); if (!ok){ await g.say(['坐墊底下……是另一個坐墊。', '坐墊底下有餅乾屑。', '坐墊底下有一張紙條：「不是這個。」'][Math.random() * 3 | 0]); return; } M.sfx('switch'); await g.say('坐墊底下有一顆開關！'); g.set(flag); M.W.refresh(); await g.shake(260); await g.say('喀。前面的門開了。'); };
room('gym1', {n: '枕頭鎮道館', w: 13, h: 18, fl: 'gym', wl: '#ffeec2', wp: 'dot', ex: 6, bgm: 'gym', bp: {k: 'room', fl: 'no', wl: '#ffeec2', em: 0},
  put: [['c', 5, 2, 3, 4]],
  obj: [['emblem', 5, 14, 0], ['leaderpad', 5, 4, 0], ['banner', 3, 1, 0], ['banner', 9, 1, 0], ['pilpile', 0, 2], ['pilpile', 11, 2], ['pilpile', 2, 2], ['pilpile', 9, 2], ['statue', 4, 16, 0, {t: () => `枕頭鎮道館\n館主：蛋黃哥${M.G.badge.includes(0) ? '\n打贏的訓練家：{me}'.replace('{me}', M.DOLL[M.G.lead].n) : ''}`}], ['statue', 9, 16, 0, {t: '「安靜。有人在睡。」'}],
    ['pilpile', 0, 11], ['pilpile', 2, 11], ['pilpile', 4, 11], ['gatebar', 6, 12, 0, {if: '!g1a'}], ['gatebar', 7, 12, 0, {if: '!g1a'}], ['pilpile', 8, 11], ['pilpile', 10, 11], ['pilone', 12, 12, 1], ['pilone', 12, 11, 2],
    ['pilpile', 0, 6], ['pilpile', 2, 6], ['pilpile', 4, 6], ['gatebar', 6, 7, 0, {if: '!g1b'}], ['gatebar', 7, 7, 0, {if: '!g1b'}], ['pilpile', 8, 6], ['pilpile', 10, 6], ['pilone', 12, 7, 1], ['pilone', 12, 6, 0],
    ['cushion', 1, 14, 0, {run: cush(0, 'g1a')}], ['cushion', 3, 15, 1, {run: cush(0, 'g1a')}], ['cushion', 10, 14, 2, {run: cush(1, 'g1a')}], ['cushion', 11, 16, 3, {run: cush(0, 'g1a')}],
    ['cushion', 1, 9, 1, {run: cush(1, 'g1b')}], ['cushion', 4, 9, 2, {run: cush(0, 'g1b')}], ['cushion', 9, 9, 0, {run: cush(0, 'g1b')}], ['cushion', 11, 10, 1, {run: cush(0, 'g1b')}], ['mat', 6, 17, 1]],
  npc: [{k: 'egg', id: 'egg', x: 6, y: 3, d: 'd', stay: 1, pos: () => [6, 3, M.eggD()], run: (g, e) => M.ST.gym(g, e, 0)}, {k: 'lazy', x: 4, y: 13, d: 'r', tr: 'g1x', see: 4}, {k: 'nurse', x: 9, y: 8, d: 'l', tr: 'g1y', see: 5}, {k: 'bunnym', x: 8, y: 16, d: 'l', nm: '道館的人', t: () => M.G.badge.includes(0) ? '恭喜！館主打完就回去睡了。' : ['歡迎來道館！想見館主，要先把門打開。', '開關藏在【坐墊】底下。對，就是地上那些。', '一般屬性沒什麼弱點，只怕【格鬥】。不然就用你最熟的夢獸硬打！']}]});

/* ================= 毛線森林 ================= */
area('yarn', {n: '毛線森林', sub: '線頭請不要亂拉', at: [-42, -62], th: 'forest', bgm: 'forest', wx: 'yarn', b: [
  'TTTTTTTT::TTTTTTTTT',
  'TTT....::....TTTTTT',
  'TT""...::..""..TTTT',
  'TT""TTT::TTTTTTTTTT',
  'T...T""::""T..TT..T',
  'T.T.T""::..T..TT..T',
  'T.T.TT.::.TT..""...',
  'T.T....::::::::::::',
  'T.TTTT.::"""TT"""TT',
  'T..""T.::"""TT"""TT',
  'TT.""T.::TTTTTTT..T',
  'TT...T.::....""T..T',
  'T..TTT.TTTTT.""TT.T',
  'T..""...""TT......T',
  'T..""...""TT"""TTTT',
  'TT........TT"""TTTT',
  'TTTTTTTTTTTTTTTTTTT'],
  put: [['b', 14, 6, 4, 1], ['b', 4, 6, 4, 1], ['T', 36, 12, 2, 1], ['.', 36, 13, 2, 1]],
  obj: [['sign', 34, 13, 0, {t: ['毛線森林\n「線頭請不要亂拉。拉了整片森林會散掉。」', '東：枕頭鎮　北：曬衣坡']}], ['sign', 18, 5, 0, {t: '再往北就是【曬衣坡】。\n「風很大，襪子請夾好。」'}], ['stump', 26, 22, 0, {run: g => M.ST.stump(g)}], ['mush', 5, 9, 0], ['mush', 12, 26, 1], ['mush', 17, 30, 2], ['mush', 33, 9, 1], ['fern', 10, 22], ['fern', 25, 4],
    ['bigclock', 8, 26, 0, {if: '!yclock', t: '大枕頭鐘！被毛線綁起來了。'}], ['boxes', 5, 26, 0, {if: '!yclock', t: '箱子上印著一個睜大的眼睛。'}]],
  npc: [{k: 'bugkid', x: 24, y: 14, d: 'l', tr: 'y1', see: 5}, {k: 'knitter', x: 13, y: 15, d: 'r', tr: 'y2', see: 5}, {k: 'picnic', x: 5, y: 20, d: 'u', tr: 'y3', see: 4}, {k: 'kid', x: 27, y: 24, d: 'l', tr: 'y4', see: 4}, {k: 'deerf', x: 33, y: 22, mv: 'w', t: ['森林裡的【菇菇仔】很小，用牠的粉可以讓別人睡著。', '晚上來的話，還會遇到不睡覺的【熬夜蝠】。']},
    {k: 'grunt', id: 'yga', x: 10, y: 26, d: 'r', if: '!yclock', nosee: 1, run: (g, e) => M.ST.yarnA(g, e)}, {k: 'gruntf', id: 'ygb', x: 8, y: 29, d: 'u', if: '!yclock', nosee: 1, run: (g, e) => M.ST.yarnA(g, e)}],
  item: [['candy', 5, 4, 2], ['ball', 35, 9, 3], ['patch', 34, 20, 1], ['nut', 3, 27, 1], ['tm_absorb', 0, 0], ['cocoa', 24, 30, 1], ['honey', 28, 4, 1], ['sequin', 7, 22, 1, 1]].filter(a => M.ITEMS[a[0]]),
  trg: [{x: 12, y: 24, w: 2, h: 2, if: '!yclock', run: g => M.ST.yarnA(g)}],
  enc: {g: [[15, 5, 7, 24], [18, 5, 8, 18], [20, 6, 9, 18], [16, 7, 9, 10], [40, 6, 9, 16, 'n'], [10, 6, 8, 12, 'd'], [22, 6, 9, 8], [24, 7, 10, 6]]}});
Object.assign(T, {
  y1: {k: 'bugkid', n: '阿毛', m: [[15, 6], [18, 7]], p: 12, pre: '森林裡全部都是蟲！是天堂！', end: '蟲蟲們累了。', aft: '【鈕扣蟲】會變成很帥的那個……我不能講，你自己養。'},
  y2: {k: 'knitter', n: '線線', m: [[16, 8], [15, 8]], p: 20, pre: '小心腳下，不要踩到我的線！', end: '打結了、打結了。', aft: '北邊的路被毛線叢擋住了。枕頭鎮的館主有一把很利的剪刀喔。'},
  y3: {k: 'picnic', n: '小芽', m: [[20, 9]], p: 18, pre: '要一起野餐嗎？先對戰再吃！', end: '便當翻倒了……', aft: '草屬性的夢獸不怕【睡睡粉】喔。'},
  y4: {k: 'kid', n: '豆豆', m: [[10, 7], [13, 7]], p: 8, pre: '我迷路了，可是我沒有哭！', end: '……有一點想哭。', aft: '往東邊走就會出去了，我知道。我只是還想玩。'},
  yga: {k: 'grunt', n: '小黑', m: [[40, 7], [22, 7]], p: 24, team: 1, end: '可惡，太久沒睡，眼睛都花了。', aft: ''},
  ygb: {k: 'gruntf', n: '小夜', m: [[40, 8], [24, 8]], p: 24, team: 1, end: '我、我其實想回家睡覺……', aft: ''},
  g1x: {k: 'lazy', n: '阿呼', m: [[13, 9], [13, 9]], p: 16, pre: '呼……嗯？有人？……好麻煩。', end: '我要繼續睡了。', aft: '開關就在坐墊底下。我躺的這塊不是，我確認過了。'},
  g1y: {k: 'nurse', n: '小被', m: [[10, 10], [13, 10]], p: 18, pre: '噓！館主在睡午覺！', end: '那你小聲一點進去。', aft: '館主打完會睡得更好，所以你去吧。'},
  egg: {k: 'egg', n: '蛋黃哥', m: [[13, 10, {it: 'nut'}], [14, 12, {it: 'nut', mv: ['headbutt', 'quick', 'bite', 'harden']}]], p: 80, big: 1, ai: 2, bgm: 'leader', last: '……好累。最後一隻了喔。', end: ['……輸了。', '好，可以躺下了。']},
  re_egg: {k: 'egg', n: '蛋黃哥', m: [[12, 50], [23, 50], [35, 51], [14, 54, {it: 'crumb', mv: ['friend', 'crunch', 'quick', 'bulk']}]], p: 100, big: 1, ai: 3, bgm: 'leader', last: '……好累。最後一隻了喔。', end: ['……又輸了。', '下次可以不要叫我起床嗎。']},
});

/* ================= 曬衣坡 ================= */
area('line', {n: '曬衣坡', sub: '風很大，襪子請夾好', at: [-42, -100], th: 'slope', bgm: 'route2', b: [
  'TTTTTTTTTTTTTTTTTT',
  'T......TT......TTT',
  'T.""...TT."""...TT',
  'T.""......"""....T',
  'T.....TT.........T',
  'TvvvvvTT..::::::::',
  'T......T..::::::::',
  'T.""".....::.....T',
  'T.""".TT..::..""".',
  'T.....TTvv::vv"""T',
  'TvvvF.....::.....T',
  'T.........::.TTT.T',
  'T.""TT..""::.TTT.T',
  'T.""TT..""::.....T',
  'T.........::.""..T',
  'TTvvvvv...::.""..T',
  'T.......::::.....T',
  'T..""...::..TT..TT',
  'TTTTTTTT::TTTTTTTT'],
  put: [['T', 34, 16, 2, 2]],
  obj: [['sign', 15, 34, 0, {t: ['曬衣坡\n「風很大，襪子請夾好。」', '南：毛線森林　東：泡泡港']}], ['sign', 30, 9, 0, {t: '東：泡泡港\n「泡一下再走。」'}], ['laundry', 3, 13, 0], ['laundry', 26, 8, 1], ['laundry', 13, 15, 0], ['laundry', 24, 14, 1], ['laundry', 4, 20, 0], ['laundry', 13, 28, 1], ['laundry', 28, 32, 0], ['laundry', 4, 32, 1], ['basket', 7, 13], ['basket', 16, 29], ['basket', 31, 33], ['sockp', 12, 26], ['sockp', 29, 20], ['laundry', 9, 3, 0], ['laundry', 24, 3, 1]],
  npc: [{k: 'picnic', x: 19, y: 30, d: 'l', tr: 'l1', see: 4}, {k: 'camper', x: 24, y: 27, d: 'l', tr: 'l2', see: 5}, {k: 'kidf', x: 8, y: 22, d: 'r', tr: 'l3', see: 5}, {k: 'black', x: 25, y: 16, d: 'l', tr: 'l4', see: 5}, {k: 'cleaner', x: 9, y: 15, d: 'r', tr: 'l5', see: 5}, {k: 'fan', x: 14, y: 6, d: 'd', tr: 'l6', see: 4},
    {k: 'granny', x: 6, y: 29, mv: 't', run: async g => { if (F('linegift')) return g.say('襪子要曬太陽，人也要曬太陽。', '曬衣婆婆', {who: 'granny'}); await g.say('我的襪子每次都只剩一隻。你有看到嗎？', '曬衣婆婆', {who: 'granny'}); await g.say('……沒有啊。那這個給你。曬衣服的時候撿到的。', '曬衣婆婆', {who: 'granny'}); await g.give('tm_sunny'); g.set('linegift'); await g.say('可以叫太陽出來。衣服一下就乾了。', '曬衣婆婆', {who: 'granny'}); }}, {k: 'monkm', x: 32, y: 23, mv: 'w', t: ['從上面往下跳很快，可是回不去。', '所以我每天都在這裡繞。']}],
  item: [['good', 3, 3, 2], ['cocoa', 28, 5, 2], ['ring', 33, 22, 1], ['clover', 5, 26, 1], ['mint', 32, 13, 1], ['spray', 21, 34, 1], ['tm_swift', 11, 22, 1], ['sequin', 25, 21, 1, 1]],
  trg: [{x: 34, y: 10, w: 1, h: 4, if: '!rival2', wall: 1, run: g => M.ST.rival2(g)}],
  enc: {g: [[10, 12, 14, 18], [24, 12, 14, 14], [22, 12, 15, 14], [50, 13, 15, 16], [18, 12, 14, 12], [34, 13, 15, 14], [40, 13, 15, 12, 'n'], [46, 14, 16, 4]]}});
Object.assign(T, {
  l1: {k: 'picnic', n: '小棉', m: [[10, 12], [34, 12]], p: 18, pre: '今天風好大！裙子要夾起來！', end: '被風吹走了～', aft: '【岩石】很硬，可是怕【水】也怕【草】。'},
  l2: {k: 'camper', n: '阿營', m: [[50, 13]], p: 18, pre: '在這裡搭帳篷，早上起來全身都是別人的衣服。', end: '帳篷倒了。', aft: '格鬥屬性打一般屬性，效果絕佳。你之前怎麼沒抓一隻？'},
  l3: {k: 'kidf', n: '夾夾', m: [[18, 12], [24, 13]], p: 8, pre: '我有五十個曬衣夾！你有嗎！', end: '夾子掉光了。', aft: '【插頭喵】會麻麻的。麻痺的時候有時候會動不了。'},
  l4: {k: 'black', n: '阿武', m: [[50, 14], [50, 14]], p: 22, pre: '風越大，拳頭越要穩！喝！', end: '呼……好拳。', aft: '練習。睡覺。吃飯。這就是修行。'},
  l5: {k: 'cleaner', n: '阿香', m: [[22, 14], [22, 14]], p: 20, pre: '這些襪子是誰的！還會動！', end: '唉，又要重洗了。', aft: '中毒了就吃【解毒茶】。我都放兩包在口袋。'},
  l6: {k: 'fan', n: '米米', m: [[46, 14], [20, 14]], p: 24, pre: '你的夢獸好可愛！可以摸嗎！先打再摸！', end: '啊，更可愛了。', aft: '聽說這裡很難得會看到【粉圓仔】。黑黑的，QQ 的。'},
  rival2: {k: 'dog', n: '皮蛋', m: [[10, 14], [24, 14], [5, 16]], p: 40, big: 1, iv: 10, ai: 1, bgm: 'rival', quiet: 1},
});
})(globalThis.MON = globalThis.MON || {});
