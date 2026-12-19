/* ================= 出門冒險：世界（1219 大改版，企劃 docs/出門冒險企劃_1219.md 四、五） =================
   js/advdoor.js 在 js/advdata2.js 後面、js/adv.js 前面載入。這裡只有資料；走路、畫圖在 js/adv.js。
   每一張地圖 11 格寬，最高 16 格（手機一頁放得下）。格子：
     T 樹、g 草叢、. 路、f 花、w 水、r 石頭、S 牌子、H 小窩後門、B 枕頭山怪、
     C 休息站、M 小店、G 館的門、# 牆（館裡）、, 地板（館裡）、x 擋路的東西（館裡的棉花堆…）
   每一張：n 名字、map 格子、zones 草叢（跟 ADV_ZONES 一樣）、go 出口 [{x, y, to, at, need, no}]、
     npc 站著的（說話、訓練家、館主）、items 地上的東西、sign 牌子寫什麼、rest 輸了回去的地方叫什麼、shop 小店賣到第幾級、
     inside 館裡（地板顏色不一樣）、enter 走進來的時候（劇情） */

// 對手：三選一裡剋你的那一隻（選皮蛋 → 史努比、選火腿 → 皮蛋、選史努比 → 火腿）
const ADV_RIVAL_OF = {dog: 'snoopy', piggy: 'dog', snoopy: 'piggy', platy: 'snoopy'};
const ADV_RIVAL_TALK = {
  snoopy: {hi1: '各位讀者，今天的故事是——我也要出去練習。第一章：跟你比賽。', lose1: '這一章……就寫到這裡。下一章我會寫得更好。', win1: '結局是我贏了。',
           after1: '我先去浴缸港取材。下一章見。'},
  dog:    {hi1: '汪！我也想出去練習！我們來比，看誰練得比較好！', lose1: '汪……你好厲害！下次我會跑更快！', win1: '汪！我贏了！',
           after1: '我先去前面跑一跑！等你喔！'},
  piggy:  {hi1: '我早就知道你會走這條路。我也帶了幾隻出來練習，比一場吧。', lose1: '……這個我也早就知道了。', win1: '我就說吧。',
           after1: '我先去前面。這條路上有什麼，我早就知道了。'},
};
const advRivalS = () => { const a = advData(); return ADV_RIVAL_OF[a.st] || 'snoopy'; };

// 小窩後面的小路：原本那一張（js/advdata.js 的 ADV_MAP），枕頭山怪打贏以後最上面通到棉被鎮
const ADV_WORLD = {
  r1: {n: '小窩後面的小路', map: ADV_MAP, zones: ADV_ZONES, rest: '小窩後門', shop: 0,
    sign: {'7,14': '小窩後面的小路：草叢裡有野生的小怪。最上面住著枕頭山怪，再上去是棉被鎮。'},
    go: [{x: 5, y: 0, to: 'town1', at: [5, 11], need: a => !!a.boss, boss: 1}]},

  town1: {n: '棉被鎮', rest: '棉被鎮的休息站', shop: 1,
    map: [
      'TTTTT.TTTTT',
      'Tf.......fT',
      'T..G...C..T',
      'T.........T',
      'Tff..S..M.T',
      'T.........T',
      'TT.f...f.TT',
      'T.........T',
      'T.f.....f.T',
      'T....r....T',
      'Tf.......fT',
      'T.........T',
      'TTTTT.TTTTT',
    ],
    sign: {'5,4': '棉被鎮：軟綿綿的小鎮。館主是蛋黃哥（大概在睡覺）。往上是河邊步道。'},
    go: [{x: 5, y: 12, to: 'r1', at: [5, 1]}, {x: 3, y: 2, to: 'gym1', at: [5, 10]}, {x: 5, y: 0, to: 'r2', at: [5, 14]}],
    npc: [
      {id: 'tw1-block', x: 5, y: 1, s: 'button', face: 'd', show: a => !a.badge.soft,
        say: ['前面的河邊步道，要有棉被徽章才能去喔。', '這是館主蛋黃哥說的……他說完就睡著了。']},
      {id: 'tw1-dust', x: 2, y: 8, s: 'dust', face: 'r', say: ['館主蛋黃哥一直在睡……', '館裡的人說，打贏他的話，可以拿到棉被徽章。']},
      {id: 'tw1-sock', x: 8, y: 10, s: 'sock', face: 'l', say: ['我在找另一隻襪子。你有看到嗎？', '……沒有喔。']},
      {id: 'tw1-sugar', x: 8, y: 7, s: 'sugar', face: 'l', say: ['休息站可以休息，也可以換花園的朋友出來。', '小店的東西，拿到徽章以後會越來越多。']},
    ]},

  gym1: {n: '棉花館', inside: 1, theme: 'soft', rest: '棉被鎮的休息站',
    map: [
      '###########',
      '#,,,,,,,,,#',
      '#,xx,,,xx,#',
      '#,,,,,,,,,#',
      '#xx,,,,,xx#',
      '#,,,,,,,,,#',
      '#,,xx,xx,,#',
      '#,,,,,,,,,#',
      '#x,,,,,,,x#',
      '#,,,,,,,,,#',
      '#,,,,,,,,,#',
      '#####,#####',
    ],
    go: [{x: 5, y: 11, to: 'town1', at: [3, 3]}],
    npc: [
      {id: 'g1-t1', x: 1, y: 7, s: 'dust', face: 'r', see: 4, tr: {n: '懶洋洋的灰塵毛球', team: [['dust', 11], ['dust', 12]], prize: 5, ai: 1,
        hi: '館主在睡……要過去的話，先跟我比。', lose: '呼……好累，換我去睡了。', win: '你也去睡一下吧。'},
        after: ['館主蛋黃哥的招式會讓你的速度變慢。', '他還會「軟爛」，那一回合怎麼打都打不到。']},
      {id: 'g1-t2', x: 9, y: 5, s: 'sock', face: 'l', see: 4, tr: {n: '打瞌睡的襪子精', team: [['sock', 12], ['dust', 12]], prize: 6, ai: 1,
        hi: '嗯……誰？要比賽嗎……好吧。', lose: '……我又要睡著了。', win: '比完了，我要睡了。'},
        after: ['蛋黃哥一下動、一下不動，因為他很懶。', '趁他不動的時候多打幾下。']},
      {id: 'g1-leader', x: 5, y: 1, s: 'egg', face: 'd', leader: 1,
        tr: {n: '館主蛋黃哥', ai: 3, heal: 1, prize: 30, badge: 'soft', join: 'egg', gift: 'crumbs',
          team: [['dust', 13, {ab: 'pickup'}], ['sock', 13], ['egg', 15, {ab: 'lazy', it: 'crumbs', m: ['flop', 'meh', 'turnover', 'mushy']}]],
          hi: '好麻煩……比一場就好喔。', lose: '……好啦，你比較厲害。這個給你。', win: '我可以繼續睡了嗎……'},
        after: ['……zzz', '（蛋黃哥已經跟你走了，這裡只剩一個躺過的印子。）']},
    ]},

  r2: {n: '河邊步道', rest: '棉被鎮的休息站',
    map: [
      'TTTTT.TTTTT',
      'Tgg.....rfT',
      'Tgg.T...ggT',
      'Tww.....ggT',
      'Tww..T..ggT',
      'T...ggg...T',
      'Tf..ggg..wT',
      'T.......wwT',
      'TT..r....wT',
      'Tgg......TT',
      'Tgg..ggg..T',
      'Tgg..ggg..T',
      'T.f.......T',
      'T....S....T',
      'Tf.......fT',
      'TTTTT.TTTTT',
    ],
    zones: [
      {rows: [9, 14], lv: [10, 13], mons: {drop: 30, sock: 25, hog: 20, button: 15, dust: 10}, xmas: {snow: 15}},
      {rows: [0, 8], lv: [12, 16], mons: {drop: 25, plane: 25, hog: 25, sugar: 15}, night: {shroom: 10}, xmas: {snow: 15}},
    ],
    sign: {'5,13': '河邊步道：河邊的草叢有很多泡泡的小怪。往上是浴缸港。'},
    go: [{x: 5, y: 15, to: 'town1', at: [5, 1]}, {x: 5, y: 0, to: 'town2', at: [5, 11], need: () => typeof ADV_WORLD.town2 !== 'undefined', no: '前面的浴缸港還在準備中。'}],
    items: [{k: 'r2-a', x: 3, y: 1, id: 'bar'}, {k: 'r2-b', x: 8, y: 8, id: 'mleaf'}, {k: 'r2-c', x: 1, y: 12, id: 'cake', n: 2}],
    npc: [
      {id: 'r2-t1', x: 1, y: 7, s: 'sock', face: 'r', see: 4, tr: {n: '襪子精小隊', team: [['sock', 12], ['sock', 12]], prize: 5, ai: 1,
        hi: '左腳右腳，一起上！', lose: '左腳和右腳都累了。', win: '左右開弓！'}, after: ['我們兩隻是一雙喔。不是同一雙就是了。']},
      {id: 'r2-t2', x: 8, y: 12, s: 'drop', face: 'l', see: 4, tr: {n: '雨滴蝌蚪姐姐', team: [['drop', 13], ['drop', 13]], prize: 6, ai: 1,
        hi: '下雨天我們最強了！', lose: '啊，雨停了。', win: '滴答滴答，我贏了。'}, after: ['小窩那邊在下雨的時候，比賽一開始就是下雨天喔。']},
      {id: 'r2-t3', x: 8, y: 5, s: 'hog', face: 'l', see: 2, tr: {n: '落葉刺蝟爺爺', team: [['hog', 15]], prize: 7, ai: 1,
        hi: '年輕的，跟老人家比一場。', lose: '葉子都掉光了。', win: '沙沙沙。'}, after: ['刺蝟的刺是落葉，所以秋天最有精神。']},
      {id: 'r2-t4', x: 6, y: 1, s: 'plane', face: 'd', see: 3, tr: {n: '紙飛機郵差', team: [['plane', 14], ['plane', 15]], prize: 7, ai: 1,
        hi: '有你的信！……騙你的，是比賽。', lose: '信……送錯了。', win: '使命必達！'}, after: ['浴缸港的信很多都是濕的。']},
      {id: 'r2-rival', x: 5, y: 12, s: () => advRivalS(), face: 'd', rival: 1, show: a => !a.ev.rival1},
    ],
    // 第一次走進來：對手出現
    enter: a => a.ev.rival1 ? null : 'rival1'},
};
// 對手每一次的隊伍（等級跟著劇情）
const ADV_RIVAL_TEAMS = {
  rival1: s => [['dust', 11], [s, 13]],
};

/* ---------- 第六期：浴缸港、泡泡館、鈕扣洞窟、點心街、點心館 ---------- */
Object.assign(ADV_RIVAL_TALK.snoopy, {hi2: '第二章：我們又見面了。這次的主角會贏。', lose2: '……劇情有一點跟我想的不一樣。', win2: '第二章，主角贏了。', after2: '我先去鈕扣洞窟。洞窟很適合寫懸疑小說。'});
Object.assign(ADV_RIVAL_TALK.dog, {hi2: '汪！我又變強了！再比一次！', lose2: '汪嗚……你又變得更強了！', win2: '汪汪！這次我贏了！', after2: '我要去洞窟裡找骨頭！'});
Object.assign(ADV_RIVAL_TALK.piggy, {hi2: '你拿到棉被徽章了吧。我早就知道了。再比一場。', lose2: '……這次也在我的計畫裡。', win2: '我就說吧，我早就知道了。', after2: '洞窟裡很暗。我早就知道了，所以帶了手電筒。'});
ADV_RIVAL_TEAMS.rival2 = s => [['sheep', 18], ['hog', 19], [s, 21]];

Object.assign(ADV_WORLD, {
  town2: {n: '浴缸港', rest: '浴缸港的休息站', shop: 2,
    map: [
      'TTTTT.TTTTT',
      'Tww.....wwT',
      'Tww.C.M.wwT',
      'T.........T',
      'T.G.....f.T',
      'T...S.....T',
      'Tww.....wwT',
      'Twww...wwwT',
      'T.........T',
      'Tf..r..f..T',
      'T.........T',
      'T.........T',
      'TTTTT.TTTTT',
    ],
    sign: {'4,5': '浴缸港：泡泡最多的地方。館主是彈跳豬（很大聲）。往上是鈕扣洞窟。'},
    go: [{x: 5, y: 12, to: 'r2', at: [5, 1]}, {x: 2, y: 4, to: 'gym2', at: [5, 10]}, {x: 5, y: 0, to: 'r3', at: [5, 14]}],
    npc: [
      {id: 'tw2-block', x: 5, y: 1, s: 'duck', face: 'd', show: a => !a.badge.water, say: ['前面的鈕扣洞窟很暗，要有泡泡徽章才能去。', '……這是館主彈跳豬說的。他說得很大聲。']},
      {id: 'tw2-fish', x: 8, y: 8, s: 'soapfish', face: 'l', say: ['泡泡館的館主力氣很大。', '他的招「我才沒有生氣」，用完力氣會變好大……可是定力會變低喔。']},
      {id: 'tw2-duck', x: 1, y: 10, s: 'duck', face: 'r', say: ['帶著「泡泡水」，泡泡招會變強一點點。', '館主打贏了會給你一瓶。']},
      {id: 'tw2-rival', x: 5, y: 9, s: () => advRivalS(), face: 'd', rival: 2, show: a => !!a.ev.rival1 && !a.ev.rival2},
    ],
    enter: a => a.ev.rival1 && !a.ev.rival2 ? 'rival2' : null},

  gym2: {n: '泡泡館', inside: 1, theme: 'water', rest: '浴缸港的休息站',
    map: [
      '###########',
      '#,,,,,,,,,#',
      '#,x,,,,,x,#',
      '#,x,,x,,x,#',
      '#,,,,x,,,,#',
      '#xx,,,,,xx#',
      '#,,,,x,,,,#',
      '#,x,,x,,x,#',
      '#,x,,,,,x,#',
      '#,,,,,,,,,#',
      '#,,,,,,,,,#',
      '#####,#####',
    ],
    go: [{x: 5, y: 11, to: 'town2', at: [2, 5]}],
    npc: [
      {id: 'g2-t1', x: 1, y: 9, s: 'duck', face: 'r', see: 4, tr: {n: '泡澡小鴨隊', team: [['duck', 17], ['duck', 17]], prize: 7, ai: 1,
        hi: '呱呱！洗澡時間到了！', lose: '呱……水涼掉了。', win: '呱呱呱！'}, after: ['館主彈跳豬很會用力氣招。', '帶「軟綿綿」特性的去打他，會比較不痛喔。']},
      {id: 'g2-t2', x: 9, y: 6, s: 'soapfish', face: 'l', see: 4, tr: {n: '肥皂泡泡魚', team: [['soapfish', 18], ['drop', 17]], prize: 8, ai: 1,
        hi: '咕嚕咕嚕，泡泡攻擊！', lose: '泡泡都破掉了。', win: '咕嚕！'}, after: ['棉花招打泡泡很有效。', '可是館主也是元氣屬性，要小心。']},
      {id: 'g2-t3', x: 1, y: 4, s: 'umbrog', face: 'r', see: 4, tr: {n: '雨傘青蛙', team: [['umbrog', 19]], prize: 9, ai: 2, heal: 1,
        hi: '我一出來就會下雨喔。', lose: '雨停了……', win: '雨下得剛剛好。'}, after: ['下雨的時候，泡泡招會變強。', '你也可以用「曬棉被」把雨停掉。']},
      {id: 'g2-leader', x: 5, y: 1, s: 'moodeng', face: 'd', leader: 1,
        tr: {n: '館主彈跳豬', ai: 3, heal: 2, prize: 35, badge: 'water', join: 'moodeng', gift: 'b_water',
          team: [['soapfish', 19], ['umbrog', 20], ['moodeng', 22, {ab: 'guts', it: 'b_water', m: ['bounce', 'kickwater', 'notmad', 'chomp']}]],
          hi: '不准你贏！！比賽開始！！', lose: '你怎麼贏了！！……好啦，這個給你！！', win: '哼！！我就說不准你贏！！'},
        after: ['（館裡的水還在晃。彈跳豬已經跟你走了。）']},
    ]},

  r3: {n: '鈕扣洞窟', inside: 1, theme: 'cave', cave: 1, rest: '浴缸港的休息站',
    map: [
      '#####,#####',
      '#,,,,,,,,,#',
      '#,##,,,##,#',
      '#,#,,,,,#,#',
      '#,,,,#,,,,#',
      '##,,,#,,,##',
      '#,,,,,,,,,#',
      '#,##,,,##,#',
      '#,,,,#,,,,#',
      '#,,,,#,,,,#',
      '##,,,,,,,##',
      '#,,,##,,,,#',
      '#,,,,,,,#,#',
      '#,#,,,,,,,#',
      '#,,,,,,,,,#',
      '#####,#####',
    ],
    zones: [
      {rows: [8, 15], lv: [16, 19], mons: {keybat: 30, clip: 25, button: 25, plane: 10, dust: 10}},
      {rows: [0, 7], lv: [18, 22], mons: {keybat: 30, clip: 25, button: 15, plane: 15, coatbug: 5}, night: {shroom: 10}},
    ],
    go: [{x: 5, y: 15, to: 'town2', at: [5, 1]}, {x: 5, y: 0, to: 'town3', at: [5, 11]}],
    items: [{k: 'r3-a', x: 1, y: 1, id: 'juice'}, {k: 'r3-b', x: 9, y: 14, id: 'bmilk'}, {k: 'r3-c', x: 3, y: 12, id: 'tart', n: 2}, {k: 'r3-d', x: 9, y: 1, id: 'b_hard'}],
    npc: [
      {id: 'r3-t1', x: 1, y: 13, s: 'button', face: 'r', see: 4, tr: {n: '鈕扣蟲老大', team: [['button', 18], ['button', 19], ['clip', 19]], prize: 8, ai: 1,
        hi: '我們是鈕扣蟲隊！扣好扣滿！', lose: '扣子掉了……', win: '扣好了！'}, after: ['洞窟裡整片地上都會遇到小怪喔，不是只有草叢。', '香包很好用。']},
      {id: 'r3-t2', x: 9, y: 9, s: 'keybat', face: 'l', see: 3, tr: {n: '鑰匙蝙蝠', team: [['keybat', 19], ['keybat', 19]], prize: 7, ai: 1,
        hi: '這把鑰匙打得開你嗎？', lose: '打不開……', win: '喀嚓！'}, after: ['我們是飄飄的，元氣招打不到。']},
      {id: 'r3-t3', x: 1, y: 6, s: 'clip', face: 'r', see: 4, tr: {n: '迴紋針小蛇', team: [['clip', 20]], prize: 8, ai: 2, heal: 1,
        hi: '纏纏纏，纏住你！', lose: '自己纏成一團了。', win: '纏好了。'}, after: ['被纏住的時候不能換人、也不能逃跑。']},
      {id: 'r3-t4', x: 8, y: 1, s: 'plane', face: 'l', see: 4, tr: {n: '紙飛機郵差（洞窟分局）', team: [['plane', 19], ['crane', 21]], prize: 9, ai: 1,
        hi: '洞窟裡的信也要送！', lose: '這封信……退回去了。', win: '使命必達！'}, after: ['前面就是點心街。好香。']},
    ]},

  town3: {n: '點心街', rest: '點心街的休息站', shop: 3,
    map: [
      'TTTTT.TTTTT',
      'Tf.......fT',
      'T.C.....M.T',
      'T.........T',
      'Tff.....ffT',
      'T....G....T',
      'T.........T',
      'T.f.S...f.T',
      'T.........T',
      'TT.......TT',
      'T.f.....f.T',
      'T.........T',
      'TTTTT.TTTTT',
    ],
    sign: {'4,7': '點心街：整條街都是點心的味道。館主是貓咪老師（不要偷吃他的點心）。往上是落葉森林。'},
    go: [{x: 5, y: 12, to: 'r3', at: [5, 1]}, {x: 5, y: 5, to: 'gym3', at: [5, 10]},
      {x: 5, y: 0, to: 'r4', at: [5, 14], need: () => typeof ADV_WORLD.r4 !== 'undefined', no: '前面的落葉森林還在準備中。'}],
    npc: [
      {id: 'tw3-block', x: 5, y: 1, s: 'biscuit', face: 'd', show: a => !a.badge.sweet, say: ['前面的落葉森林，要有點心徽章才能去。', '這是館主貓咪老師說的。他說完就去吃點心了。']},
      {id: 'tw3-pud', x: 2, y: 8, s: 'pudding', face: 'r', say: ['貓咪老師的「試毒」會讓你超黏。', '超黏每回合扣的會越來越多，帶薄荷葉去比較好。']},
      {id: 'tw3-sugar', x: 8, y: 10, s: 'mallowfly', face: 'l', say: ['我以前是糖粒小蟲喔。', '18 級的時候睡了一覺，醒來就長大了。']},
      {id: 'tw3-bisc', x: 1, y: 3, s: 'biscuit', face: 'r', say: ['小店現在賣熱湯了，體力一下子就回滿。', '草莓塔交朋友也很好用。']},
    ]},

  gym3: {n: '點心館', inside: 1, theme: 'sweet', rest: '點心街的休息站',
    map: [
      '###########',
      '#,,,,,,,,,#',
      '#,xx,,,xx,#',
      '#,,,,,,,,,#',
      '#x,,x,x,,x#',
      '#,,,,,,,,,#',
      '#,xx,,,xx,#',
      '#,,,,,,,,,#',
      '#x,,,x,,,x#',
      '#,,,,,,,,,#',
      '#,,,,,,,,,#',
      '#####,#####',
    ],
    go: [{x: 5, y: 11, to: 'town3', at: [5, 6]}],
    npc: [
      {id: 'g3-t1', x: 1, y: 9, s: 'pudding', face: 'r', see: 4, tr: {n: '布丁兄弟', team: [['pudding', 23], ['pudding', 23]], prize: 9, ai: 1,
        hi: '晃晃晃，晃到你頭暈！', lose: '自己先暈了。', win: '晃贏了！'}, after: ['館主的招式很專心，同屬性的招變兩倍。']},
      {id: 'g3-t2', x: 9, y: 7, s: 'biscuit', face: 'l', see: 4, tr: {n: '餅乾小兵隊長', team: [['biscuit', 24], ['sugar', 22]], prize: 10, ai: 2, heal: 1,
        hi: '站住！要進去先過我這關！', lose: '……被咬了一口。', win: '守住了！'}, after: ['泡泡招打點心很有效。', '可是館主也是星星屬性，泡泡打星星也很有效喔。']},
      {id: 'g3-t3', x: 1, y: 3, s: 'mallowfly', face: 'r', see: 4, tr: {n: '棉花糖蝴蝶', team: [['mallowfly', 25]], prize: 10, ai: 2, heal: 1,
        hi: '撒一點糖霜給你。', lose: '糖霜用完了。', win: '甜甜的。'}, after: ['貓咪老師說他沒有在吃點心。', '他嘴巴旁邊有奶油。']},
      {id: 'g3-leader', x: 5, y: 1, s: 'nyanko', face: 'd', leader: 1,
        tr: {n: '館主貓咪老師', ai: 3, heal: 2, prize: 40, badge: 'sweet', join: 'nyanko', gift: 'b_sweet',
          team: [['mallowfly', 25], ['caramel', 26], ['nyanko', 28, {ab: 'focus', it: 'bmilk', m: ['sneaksnack', 'tsundere', 'poisontest', 'snackshelf']}]],
          hi: '本大爺的點心館，不是誰都能贏的。', lose: '……哼，算你厲害。這個給你。不准跟別人說本大爺輸了。', win: '本大爺就說吧。'},
        after: ['（點心櫃空空的。貓咪老師已經跟你走了。）']},
    ]},
});
