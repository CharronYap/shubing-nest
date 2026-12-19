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
    go: [{x: 5, y: 15, to: 'town1', at: [5, 1]}, {x: 5, y: 0, to: 'town2', at: [5, 12], need: () => typeof ADV_WORLD.town2 !== 'undefined', no: '前面的浴缸港還在準備中。'}],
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
