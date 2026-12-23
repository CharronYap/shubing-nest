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
