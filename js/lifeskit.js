/* 可以選的小劇場、分好幾天演的故事（1224，接在 js/skitdata.js 後面，寫法一樣）
   使用者 12/24：「角色提出問題後，玩家可以有兩到三個不同選擇」「加入跨日或分階段推進的小故事」「玩家漏掉某天時，不應永久失去劇情」。
   全部用原本的小劇場來演（js/skit.js）：娃娃頭上冒「！」，點了就在房間裡演，選項直接出現在房間裡，不開視窗。
   連續劇一天最多演一集，沒看到的那一集會一直等著，不會跳過；看過的都收在相簿的小劇場裡可以重看。
   全部自己寫的，照 docs/gpt 的個性；只有朋友之間的事。一句 14 個字以內。 */
Object.assign(SKIT_SERIAL, {treasure: '皮蛋的秘密寶藏', gift: '薯餅的神秘禮物', novel: '史努比的未完成小說', shop: '火腿的小店大危機'});

/* ---------- 可以選的（7 段） ---------- */
SK('piggy-machine', '點心製造機', ['piggy', 'dog'], {}, ['s piggy 我發明了點心製造機。', 'e piggy idea', 's piggy 按下去就有點心。', 'fx shake', 's piggy 咦，怎麼沒有動？',
  {q: '要怎麼幫忙？', o: [
    ['幫牠修一修', ['n （你轉了一下旁邊的螺絲）', 'e piggy spark', 's piggy 動了！我就知道會動。', 's piggy 第一塊給你，算你便宜。'], '你幫火腿修好點心製造機，第一塊餅乾是你的。'],
    ['請皮蛋試用', ['m dog piggy', 's dog 汪！我來按！', 'fx shake', 'e dog shock', 'o dog slipper', 's dog 汪？跑出一隻拖鞋！', 's piggy 這是……多送的。'], '皮蛋按下點心製造機，跑出來的是一隻拖鞋。'],
    ['在旁邊看', ['w', 's piggy 不用幫，我自己來。', 'fx flash', 'e piggy sweat', 's piggy 今天先展示外觀就好。'], '火腿說點心製造機今天只展示外觀。']]}], '');
SK('sloth-tea', '薯餅泡茶', ['sloth'], {}, ['o sloth cocoa', 's sloth 我泡了茶，你要喝嗎？',
  {q: '要喝哪一種？', o: [
    ['熱熱的', ['s sloth 小心燙，慢慢喝喔。', 'e sloth heart'], '薯餅泡了熱茶，叫你慢慢喝。'],
    ['放涼一點', ['s sloth 好，我幫你吹一吹。', 'n （十分鐘後）', 's sloth 還在吹，快好了喔。'], '薯餅幫你把茶吹涼，吹了十分鐘。']]}], '');
SK('nyanko-moon', '月亮很圓', ['nyanko'], {night: true}, ['m nyanko c', 's nyanko 今晚月亮不錯。', 's nyanko 喂，你也過來看。',
  {q: '要陪牠看嗎？', o: [
    ['坐牠旁邊', ['e nyanko heart', 's nyanko 哼，位置剛好多一個。', 's nyanko 饅頭分你一半。'], '你陪貓咪老師賞月，牠分你半個饅頭。'],
    ['問牠在想什麼', ['e nyanko sweat', 's nyanko 本大爺沒有在想誰。', 's nyanko 只是月亮很圓而已。'], '貓咪老師說牠沒有在想誰，只是月亮很圓。']]}], '');
SK('egg-spot', '今天躺哪裡', ['egg'], {}, ['s egg 我在找今天躺的地方。', 'a egg yawn',
  {q: '推薦牠哪裡？', o: [
    ['沙發', ['s egg 沙發。太遠了。', 's egg 你抱我過去嗎。'], '蛋黃哥覺得沙發太遠，想要你抱過去。'],
    ['就躺這裡', ['s egg 好主意。你很懂。', 'e egg zzz'], '蛋黃哥決定就躺在原地，說你很懂。']]}], '');
SK('dog-race', '跑步比賽', ['dog'], {}, ['s dog 我們來比賽跑步！', 'm dog l', 'm dog r', 's dog 汪！我贏了嗎？',
  {q: '怎麼說？', o: [
    ['你贏了', ['a dog jump', 's dog 汪汪！再比一次！'], '皮蛋贏了跑步比賽，還要再比一次。'],
    ['我還沒開始跑', ['e dog shock', 's dog 那我等你！預備！'], '皮蛋跑完才發現你還沒開始，牠說要等你。']]}], '');
SK('dino-leafegg', '頭上的葉子', ['dino', 'egg'], {}, ['s dino 嘿嘿，葉子放蛋黃哥頭上。', 'm dino egg', 'o egg leaf',
  {q: '要告訴蛋黃哥嗎？', o: [
    ['偷偷告訴牠', ['s egg 喔。沒關係，可以遮光。', 'e dino sweat', 's dino 咦，怎麼沒有嚇到？'], '蛋黃哥說頭上的葉子剛好可以遮光。'],
    ['一起偷笑', ['s dino 嘿嘿嘿。', 'w', 's egg 我有聽到。只是懶得動。'], '你和龍龍一起偷笑，蛋黃哥其實都知道。']]}], '');
SK('platy-rain', '下雨了', ['platy'], {rain: true}, ['s platy 下雨了，可以去踩水嗎？',
  {q: '要陪牠嗎？', o: [
    ['一起去踩', ['a platy jump', 's platy 啪搭啪搭，好好玩。', 'e platy heart'], '你陪鴨比踩水，牠開心得啪搭啪搭。'],
    ['在窗邊看就好', ['m platy c', 's platy 那我數雨滴給你聽。', 's platy 一、二……太多了。'], '鴨比在窗邊幫你數雨滴，數不完。']]}], '');

/* ---------- 皮蛋的秘密寶藏（5 集） ---------- */
SK('ep-treasure-1', '皮蛋的秘密寶藏（一）', ['dog'], {}, ['o dog paper', 's dog 我撿到一張藏寶圖！', 's dog 上面畫了一個叉叉。', 'a dog spin', 's dog 可是哪一邊是上面？',
  {q: '幫牠看看？', o: [
    ['轉過來看', ['e dog idea', 's dog 汪！原來是我們家！'], '藏寶圖轉過來看，畫的是小窩。'],
    ['問火腿', ['s dog 好！明天去問火腿！'], '皮蛋決定明天拿藏寶圖去問火腿。']]}], '', {serial: 'treasure', ep: 1});
SK('ep-treasure-2', '皮蛋的秘密寶藏（二）', ['dog', 'piggy'], {}, ['o dog paper', 's dog 火腿你看！藏寶圖！', 'm piggy dog', 's piggy 這個叉叉，在櫃子旁邊。', 's piggy 找到要分我一半。', 's dog 汪！成交！'], '火腿看懂了藏寶圖：叉叉在櫃子旁邊。', {serial: 'treasure', ep: 2});
SK('ep-treasure-3', '皮蛋的秘密寶藏（三）', ['dog', 'dino'], {}, ['s dog 龍龍，幫我找！', 'm dino dog', 's dino 嘿嘿，寶藏我最會找。', 'a dino look', 'o dino leaf', 's dino 這裡有一片葉子。', 's dog 那不是寶藏啦！',
  {q: '要往哪裡找？', o: [
    ['沙發底下', ['m dog l', 's dog 汪！有東西硬硬的！'], '皮蛋在沙發底下摸到一個硬硬的東西。'],
    ['地毯下面', ['m dog c', 's dog 汪！這裡鼓鼓的！'], '皮蛋發現地毯下面鼓鼓的。']]}], '', {serial: 'treasure', ep: 3});
SK('ep-treasure-4', '皮蛋的秘密寶藏（四）', ['dog', 'sloth'], {}, ['s dog 找到了！是一個盒子！', 'e dog spark', 'm sloth dog', 's sloth 咦，這個盒子我認得耶。', 's sloth 是你上個月自己藏的喔。', 'e dog shock', 's dog 汪？是我藏的？'], '寶藏盒子是皮蛋上個月自己藏的，牠忘了。', {serial: 'treasure', ep: 4});
SK('ep-treasure-5', '皮蛋的秘密寶藏（五）', ['dog', 'sloth', 'dino'], {}, ['s dog 打開囉！', 'fx flash', 'o dog slipper', 's dog 是我最喜歡的那隻拖鞋！', 's dino 藏寶圖也是你畫的吧。', 's dog 汪！我畫得真好！', 's sloth 找到就好，真的很棒喔。'], '寶藏是皮蛋最喜歡的拖鞋。藏寶圖也是牠自己畫的。', {serial: 'treasure', ep: 5});

/* ---------- 薯餅的神秘禮物（3 集） ---------- */
SK('ep-gift-1', '薯餅的神秘禮物（一）', ['sloth'], {}, ['s sloth 我在準備一個東西喔。', 's sloth 還不能說是什麼。', 'a sloth look',
  {q: '要偷看嗎？', o: [
    ['不看，等牠', ['e sloth heart', 's sloth 謝謝你，快好了喔。'], '薯餅在準備神秘的東西，你答應不偷看。'],
    ['偷看一眼', ['s sloth 啊，只能看包裝喔。', 's sloth 是軟軟的東西。'], '你偷看了一眼，只知道是軟軟的東西。']]}], '', {serial: 'gift', ep: 1});
SK('ep-gift-2', '薯餅的神秘禮物（二）', ['sloth', 'nyanko'], {}, ['m sloth nyanko', 's sloth 老師，借我一條繩子。', 's nyanko 哼，本大爺哪有繩子。', 'w', 's nyanko ……只有這條，用完要還。', 'e sloth heart', 's sloth 謝謝老師，一定還喔。'], '貓咪老師嘴上說沒有，還是借了薯餅一條繩子。', {serial: 'gift', ep: 2});
SK('ep-gift-3', '薯餅的神秘禮物（三）', ['sloth'], {}, ['m sloth c', 's sloth 做好了，這個給你。', 'fx flash', 'n （是一個手縫的小抱枕）', 's sloth 我縫了很久，有點歪歪的。', 's sloth 你累的時候可以抱著喔。', 'e sloth heart'], '薯餅送你一個手縫的小抱枕，縫得有點歪，可是很軟。', {serial: 'gift', ep: 3});

/* ---------- 史努比的未完成小說（3 集） ---------- */
SK('ep-novel-1', '史努比的未完成小說（一）', ['snoopy'], {}, ['o snoopy paper', 's snoopy 我的小說卡在第三章。', 'e snoopy sweat', 's snoopy 主角走到門口就不動了。',
  {q: '主角接下來？', o: [
    ['打開門', ['s snoopy 門後面是……晚餐！', 'e snoopy idea', 's snoopy 很合理。繼續寫。'], '史努比的主角打開門，門後面是晚餐。'],
    ['先睡午覺', ['s snoopy 偉大的主角都要午睡。', 's snoopy 這段我很有經驗。'], '史努比讓主角先睡午覺，牠說這段牠有經驗。']]}], '', {serial: 'novel', ep: 1});
SK('ep-novel-2', '史努比的未完成小說（二）', ['snoopy', 'piggy'], {}, ['o snoopy paper', 's snoopy 編輯，第三章寫好了。', 'm piggy snoopy', 's piggy 我看看。……嗯。', 's piggy 晚餐寫了六頁。', 's snoopy 那是全書的重點。', 's piggy 好吧，七十分。'], '火腿看完第三章，晚餐寫了六頁，給七十分。', {serial: 'novel', ep: 2});
SK('ep-novel-3', '史努比的未完成小說（三）', ['snoopy', 'sloth'], {}, ['s snoopy 最後一章，我唸給你聽。', 'm sloth snoopy', 's snoopy 然後，大家都回家了。', 's sloth 好好聽喔，然後呢？', 's snoopy 然後還沒寫。', 's snoopy 好故事不用急著寫完。'], '史努比的小說還沒寫完。牠說好的故事不用急。', {serial: 'novel', ep: 3});

/* ---------- 火腿的小店大危機（3 集） ---------- */
SK('ep-shop-1', '火腿的小店大危機（一）', ['piggy'], {}, ['s piggy 大事不好，店裡沒客人。', 'e piggy sweat', 's piggy 一定是招牌不夠大。',
  {q: '給牠什麼建議？', o: [
    ['招牌畫大一點', ['e piggy idea', 's piggy 有道理。畫得跟我一樣大。'], '火腿決定把招牌畫得跟自己一樣大。'],
    ['請大家來幫忙', ['s piggy 嗯，幫忙不用付錢吧？'], '火腿想請大家幫忙顧店，而且不付錢。']]}], '', {serial: 'shop', ep: 1});
SK('ep-shop-2', '火腿的小店大危機（二）', ['piggy', 'moodeng'], {}, ['s piggy 彈跳豬，你招呼客人。', 's moodeng 歡迎光臨！！快進來！！', 'fx shake', 's piggy 太大聲，客人會嚇跑。', 's moodeng 我已經很小聲了！！'], '彈跳豬幫忙招呼客人，聲音大到整條街都聽見。', {serial: 'shop', ep: 2});
SK('ep-shop-3', '火腿的小店大危機（三）', ['piggy', 'sloth'], {}, ['s piggy 奇怪，今天客人好多。', 'm sloth piggy', 's sloth 我跟大家說你的店很棒喔。', 'e piggy shock', 's piggy ……哼，我本來就很棒。', 'o piggy coin', 's piggy 這枚幣給你。只有今天。', 'e sloth heart'], '原來是薯餅到處幫忙宣傳。火腿難得請了牠一枚幣。', {serial: 'shop', ep: 3});

/* ================= 第二批（1224）：朋友之間的事、每一間房間自己的事、花園裡的神秘訪客 =================
   使用者 12/24：「新增兩隻或多隻娃娃的專屬友情故事，包括一起探險、看書、開店、野餐、準備生日禮物、分享食物及互相幫忙」
   「讓每間房間具有不同的特色」（客廳電影和桌遊、臥室睡前故事和枕頭大戰、浴室泡泡造型、廚房自訂食譜、書房手稿、陽台喝茶、閣樓舊物、花園野餐）。
   交情照原本的算法（演完小劇場本來就會加），沒有另外的數值。房間的那幾段只在那一間演（條件 room）。 */
Object.assign(SKIT_SERIAL, {guest: '花園裡的神秘訪客'});

/* ---------- 朋友之間（6 段） ---------- */
SK('fr-book', '念給你聽', ['snoopy', 'sloth'], {}, ['o snoopy book', 's snoopy 我念新的一章給你聽。', 'm sloth snoopy', 's snoopy 那是一個風很大的晚上。', 's sloth 嗯……風很大……', 'e sloth zzz',
  {q: '薯餅好像睡著了。', o: [
    ['輕輕叫牠', ['a sloth look', 's sloth 我有在聽喔。風很大。', 's snoopy 那是第一句。'], '史努比念小說給薯餅聽，薯餅只記得第一句。'],
    ['讓牠睡', ['s snoopy 聽到睡著，是好故事。', 'e snoopy note', 's snoopy 我小聲念完。'], '薯餅聽著史努比的小說睡著了，史努比小聲念完。']]}], '');
SK('fr-share', '一人一半', ['nyanko', 'dog'], {}, ['o nyanko cookie', 's nyanko 這是本大爺的點心。', 'm dog nyanko', 's dog 汪！看起來好好吃！', 'e nyanko huff', 's nyanko ……只有一塊。',
  {q: '怎麼辦？', o: [
    ['分成兩半', ['s nyanko 哼，大的那一半給你。', 'e dog heart', 's dog 汪！老師最好了！', 's nyanko 不要搖尾巴，很吵。'], '貓咪老師把點心分一半給皮蛋，還給了大的那一半。'],
    ['再拿一塊來', ['n （你又拿了一塊過來）', 's dog 汪！一人一塊！', 's nyanko 嗯。這樣才對。', 'e nyanko heart'], '你多拿了一塊點心，貓咪老師和皮蛋一人一塊。']]}], '');
SK('fr-box', '好重的箱子', ['piggy', 'moodeng'], {}, ['s piggy 這箱零件好重。', 'a piggy look', 's piggy 誰來幫我搬一下。', 'm moodeng piggy', 's moodeng 我來！我力氣很大！', 'a moodeng jump', 'fx shake', 's piggy 不是用跳的！！'], '彈跳豬幫火腿搬箱子，是用跳的。');
SK('fr-gift', '蛋黃哥的禮物', ['dino', 'sloth'], {}, ['s dino 蛋黃哥生日要送什麼？', 's sloth 送牠一個枕頭好了。', 'o sloth gift', 's dino 嘿嘿，我想放一片葉子。',
  {q: '要放葉子嗎？', o: [
    ['放一片', ['o dino leaf', 's sloth 好喔，放在最上面。', 's dino 這是我最好的一片。'], '龍龍把牠最好的一片葉子放進蛋黃哥的禮物裡。'],
    ['寫一張卡片', ['o dino paper', 's dino 我寫：生日快樂，嘿嘿。', 's sloth 嘿嘿也要寫進去嗎？', 's dino 要。那是重點。'], '龍龍在蛋黃哥的生日卡片上寫了「嘿嘿」。']]}], '');
SK('fr-clerk', '一日店員', ['piggy', 'platy'], {}, ['s piggy 今天你當店員。', 's platy 好。歡迎光臨。', 's piggy 客人來了要說價錢。', 's platy 這個……送你。', 'e piggy shock', 's piggy 不可以送！！'], '鴨比當了一天店員，把東西都送出去了。');
SK('fr-lost', '探險隊迷路', ['dog', 'snoopy', 'egg'], {}, ['s dog 探險隊出發！', 'm dog l', 'm snoopy dog', 's snoopy 報告，前面是沙發山脈。', 's dog 汪？我們在哪裡？',
  {q: '要幫牠們指路嗎？', o: [
    ['指回家的方向', ['m dog egg', 's egg 你們回來了。', 's dog 汪！原來蛋黃哥就是家！'], '探險隊迷路了，你指了路，牠們走回蛋黃哥旁邊。'],
    ['讓牠們自己找', ['a snoopy look', 's snoopy 跟著睡覺的聲音走。', 'm snoopy egg', 's egg ……我沒有打呼。'], '探險隊跟著蛋黃哥睡覺的聲音找到回家的路。']]}], '');

/* ---------- 每一間房間自己的事（9 段） ---------- */
SK('rm-movie', '電影之夜', ['dog', 'nyanko'], {room: 'living', night: true}, ['s dog 今天晚上看電影！', 'm nyanko c', 's nyanko 本大爺坐中間。',
  {q: '要看哪一種？', o: [
    ['冒險的', ['s dog 汪！衝啊！', 'a dog jump', 's nyanko 安靜。主角在講話。'], '電影之夜看了冒險片，皮蛋比主角還激動。'],
    ['會想睡的', ['s nyanko 這種的好。', 'e nyanko zzz', 's dog 老師？還沒開始耶。'], '電影還沒開始，貓咪老師就睡著了。']]}], '');
SK('rm-board', '桌遊時間', ['piggy', 'dino'], {room: 'living'}, ['s piggy 來玩桌遊，輸的請客。', 'm dino piggy', 's dino 嘿嘿，換我走。', 'a dino look', 's piggy 等一下，你多走了兩格。', 's dino 那是風吹的。', 'e piggy huff', 's piggy 室內沒有風！！'], '龍龍玩桌遊多走了兩格，說是風吹的。');
SK('rm-pillow', '枕頭大戰', ['dog', 'moodeng'], {room: 'bed'}, ['s dog 枕頭大戰！開始！', 'a moodeng jump', 's moodeng 看我的！', 'fx shake',
  {q: '你要做什麼？', o: [
    ['一起玩', ['n （你丟了一顆枕頭過去）', 'e dog shock', 's dog 汪！被打中了！', 's moodeng 換我們兩個打你！'], '你加入枕頭大戰，最後變成牠們兩個一起追你。'],
    ['當裁判', ['s moodeng 我贏了對不對！', 's dog 汪！是我！', 'n （你宣布：平手）', 's moodeng 哼，再比一次！'], '你當枕頭大戰的裁判，宣布平手，牠們說要再比一次。']]}], '');
SK('rm-story', '睡前故事', ['snoopy', 'egg'], {room: 'bed', night: true}, ['o snoopy book', 's snoopy 睡前故事時間。', 's egg 短一點的。', 's snoopy 從前從前有一顆蛋。', 's egg 然後呢。', 's snoopy 牠睡著了。完。', 'e egg heart', 's egg 好故事。'], '史努比講了一個很短的睡前故事，蛋黃哥很滿意。');
SK('rm-bubble', '泡泡造型', ['moodeng', 'platy'], {room: 'bath'}, ['s moodeng 我要做泡泡造型！', 'm platy moodeng', 's platy 我幫你捏。',
  {q: '做什麼造型？', o: [
    ['皇冠', ['e moodeng spark', 's moodeng 我是泡泡國王！', 's platy 國王，泡泡流下來了。'], '彈跳豬頂著泡泡皇冠，當了一下子的國王。'],
    ['鬍子', ['s moodeng 嗯哼，我是老爺爺。', 's platy 老爺爺不會跳那麼高。', 'a moodeng jump', 's moodeng 這個會！'], '彈跳豬戴著泡泡鬍子，是一位很會跳的老爺爺。']]}], '');
SK('rm-recipe', '新菜單', ['piggy', 'sloth'], {room: 'kitchen'}, ['s piggy 我要開發新菜單。', 's sloth 我幫你試吃喔。',
  {q: '加什麼好？', o: [
    ['加起司', ['s piggy 成本增加。但是可以。', 'e sloth heart', 's sloth 牽絲了，好長喔。'], '火腿的新菜單加了起司，薯餅說牽的絲很長。'],
    ['加一點點鹽', ['s piggy 好，省錢。', 's sloth 一點點就很好吃了。', 's piggy 定價照樣兩枚。'], '火腿的新菜單只加了一點鹽，定價還是兩枚。']]}], '');
SK('rm-draft', '稿紙', ['snoopy'], {room: 'study'}, ['o snoopy paper', 's snoopy 第一句寫好了。', 's snoopy 可是書名還沒有。',
  {q: '幫牠想一個？', o: [
    ['小窩的一天', ['e snoopy idea', 's snoopy 好。主角就是大家。'], '史努比的新小說叫《小窩的一天》，主角是大家。'],
    ['風很大的晚上', ['s snoopy 這個我用過了。', 's snoopy 再用一次好了。'], '史努比的新小說又叫《風很大的晚上》。']]}], '');
SK('rm-tea', '陽台的茶', ['sloth', 'nyanko'], {room: 'balcony'}, ['o sloth cocoa', 's sloth 老師，喝茶喔。', 'm nyanko sloth', 's nyanko 嗯。溫度剛好。', 's sloth 雲走得好慢。', 's nyanko 跟你差不多。', 'e sloth heart', 's sloth 謝謝老師。', 's nyanko 那不是稱讚。'], '薯餅和貓咪老師在陽台喝茶，看了很久的雲。');
SK('rm-chest', '舊箱子', ['dog', 'dino'], {room: 'attic'}, ['s dog 這個箱子沒看過！', 'm dino dog', 's dino 裡面一定有寶藏。',
  {q: '要打開嗎？', o: [
    ['打開看看', ['fx flash', 'o dog slipper', 's dog 汪！是我去年的拖鞋！', 's dino 嘿嘿，那是我藏的。'], '閣樓的舊箱子裡是皮蛋去年的拖鞋，是龍龍藏的。'],
    ['搖一搖', ['fx shake', 's dino 有聲音。咚咚的。', 's dog 汪！是活的嗎！', 's dino 是我的肚子在叫。'], '閣樓的舊箱子搖了有聲音，其實是龍龍的肚子。']]}], '');

/* ---------- 花園裡的神秘訪客（3 集，都在花園） ---------- */
SK('ep-guest-1', '花園裡的神秘訪客（一）', ['dino'], {room: 'yard'}, ['a dino look', 's dino 花圃旁邊有腳印。', 's dino 好小。比葉子還小。', 'e dino q', 's dino 不是我們家的人。'], '龍龍在花圃旁邊發現很小的腳印。', {serial: 'guest', ep: 1});
SK('ep-guest-2', '花園裡的神秘訪客（二）', ['dino', 'sloth'], {room: 'yard'}, ['s dino 我要抓到那個腳印。', 's sloth 不要抓，會嚇到牠喔。',
  {q: '那要怎麼辦？', o: [
    ['放一點點心', ['o sloth cookie', 's sloth 放在這裡，牠會來的。', 's dino 那我躲在樹後面看。'], '薯餅在花圃旁邊放了點心，等神秘訪客來。'],
    ['留一張紙條', ['o dino paper', 's dino 我寫：你是誰？嘿嘿。', 's sloth 字要寫小一點喔。'], '龍龍留了一張很小的紙條給神秘訪客。']]}], '', {serial: 'guest', ep: 2});
SK('ep-guest-3', '花園裡的神秘訪客（三）', ['dino', 'sloth'], {room: 'yard'}, ['a dino look', 's dino 東西不見了！', 's sloth 你看，牠留了東西。', 'o dino leaf', 's dino 是一片很小的葉子。', 'e dino heart', 's dino 嘿嘿，牠跟我一樣。', 's sloth 下次牠還會來喔。'], '神秘訪客留下一片很小的葉子，龍龍把它收好了。', {serial: 'guest', ep: 3});

/* ================= 第三批（1224）：週末的事、花園野餐 =================
   使用者 12/24：「設計電影之夜、跳蚤市場、花園野餐、娃娃交換會……不要設計錯過時間就永久失去獎勵的機制」。
   條件 wk：星期六、日才排（js/skit.js 的 skitCan）。每個週末都會再排，看過的在相簿裡隨時可以重看。電影之夜是第二批的 rm-movie（晚上的客廳，不限週末）。 */
SK('wk-flea', '跳蚤市場', ['piggy', 'dog'], {wk: true}, ['s piggy 週末跳蚤市場開張。', 'o dog slipper', 's dog 汪！我要賣這隻拖鞋！', 's piggy 只有一隻誰要買。',
  {q: '要買嗎？', o: [
    ['買下來', ['e dog heart', 's dog 汪！賣掉了！', 's piggy 手續費一枚。', 's dog 汪？那我賺多少？', 's piggy 零。'], '皮蛋在跳蚤市場賣掉一隻拖鞋，手續費剛好一枚。'],
    ['用東西換', ['n （你拿了一片葉子跟牠換）', 's dog 汪！葉子好漂亮！', 's piggy 這樣我抽不到手續費。'], '你用一片葉子換了皮蛋的拖鞋，火腿抽不到手續費。']]}], '');
SK('wk-swap', '交換會', ['dino', 'moodeng'], {wk: true}, ['s dino 今天是交換會。', 'o dino leaf', 's dino 我出一片葉子。', 's moodeng 我出一顆泡泡球！', 'a moodeng jump', 's dino 嘿嘿，成交。', 'o moodeng leaf', 'o dino -', 's moodeng 等一下，這片有洞！', 's dino 有洞的比較貴。'], '龍龍用一片有洞的葉子換到彈跳豬的泡泡球。');
SK('wk-picnic', '花園野餐', ['sloth', 'dog', 'nyanko'], {room: 'yard', wk: true}, ['s sloth 今天在花園野餐喔。', 'm dog sloth', 's dog 汪！我帶了球！', 'm nyanko sloth', 's nyanko 本大爺帶了饅頭。',
  {q: '你帶什麼？', o: [
    ['帶果汁', ['s sloth 太好了，剛好口渴。', 'e nyanko heart', 's nyanko 嗯。配饅頭剛好。'], '週末在花園野餐，你帶了果汁，配貓咪老師的饅頭。'],
    ['帶一條毯子', ['s sloth 吃飽可以睡午覺耶。', 'e sloth zzz', 's dog 汪？還沒吃耶！'], '週末在花園野餐，薯餅看到毯子就先睡了。']]}], '');
SK('rm-pond', '池塘邊', ['moodeng', 'platy'], {room: 'yard'}, ['m moodeng r', 's moodeng 池塘裡有另一隻我！', 'm platy moodeng', 's platy 那是倒影。', 's moodeng 牠在學我！', 'a moodeng jump', 's moodeng 看，牠也跳！', 's platy ……牠跳得比你低。', 'e moodeng huff', 's moodeng 哼，當然！'], '彈跳豬跟池塘裡的倒影比賽，牠說自己跳得比較高。');
