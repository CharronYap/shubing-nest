/* 小窩指南（2026-11-26）
   一頁列出小窩所有的功能，分四類。每一項：圖示、名稱、一句話、「帶我去」。還沒解開的照樣列出來，寫怎麼解開。
   入口：封面右上角的問號、小屋地圖最下面。
   ★ 之後每加一個功能，在下面 GUIDE 加一行就好：
     {c: 哪一類（room 房間和佈置／doll 娃娃／coin 賺幣和買東西／pal 朋友）, ic: 圖示, t: 名稱, s: 一句話,
      go: 點「帶我去」做什麼（不寫就沒有按鈕，只是說明）, btn: 按鈕上的字（不寫是「帶我去」）,
      lock: () => 還沒解開時回傳「怎麼解開」的字，解開了回傳空字串, lockGo: 還沒解開時按鈕做什麼, lockBtn: 那顆按鈕的字}
   第一次進遊戲：薯餅帶三步（拖娃娃、夾一次、看信）。可以跳過，之後在指南最上面可以重看。
   看過沒有記在 S.album.tour（放在 album 裡面，不用改雲端規則）。 */
const GUIDE_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M8.4 9.2a3.6 3.6 0 1 1 5.6 3c-1.1.7-2 1.4-2 2.8"/><circle cx="12" cy="18.8" r="1.3" fill="currentColor" stroke="none"/></svg>';
const GUIDE_CAT = [['room', '房間和佈置'], ['doll', '娃娃'], ['out', '出門'], ['coin', '賺幣和買東西'], ['pal', '朋友']];   // 1203-130 加「出門」：街上的店、冒險、市集
const gdIn = () => !!(window.nestNet && window.nestNet.me);
const gdShut = () => { $('#sheet').hidden = true; };
// 回房間那一頁；有指定房間、而且那一間有開，就走過去
const gdRoom = r => { gdShut(); setPage('room'); if (typeof yardOn !== 'undefined' && yardOn && r !== 'yard' && typeof goRoom === 'function') goRoom(r || 'living'); else if (r && roomId !== r && (RIDS.includes(r) || r === 'yard')) goRoom(r); };
const gdAcct = () => { gdShut(); const b = $('#coverAcct'); if (b) b.click(); };
const gdDoll = d => `<img src="${SPR[d]}" alt="">`;
const gdNeedLogin = () => gdIn() ? '' : '登入之後才有。帳號在封面左上角。';
const gdKey = r => () => home[r] ? '' : `還沒開。${ROOM_KEY[r].price} 枚幣可以打開。`;
const gdAsk = r => () => roomAsk(r, guideOpen);   // 直接問要不要打開（js/rooms.js）
const gdShop = () => { if (typeof shopOpen === 'function') shopOpen(); };
const gdStw = (sh, t) => () => { gdShut(); setPage('room'); if (typeof streetOpen === 'function') streetOpen(sh, {jump: 1, enter: 1}); };   // 1203-130：直接走到那間店門口、進去
const gdTab = t => { gdRoom(roomId === 'yard' ? 'living' : null); tab = t; if (typeof setTray === 'function') setTray(false); renderTray(); if (typeof layout === 'function') layout(); };

const GUIDE = [
  // ---- 房間和佈置
  {c: 'room', ic: ICON.living, t: '擺娃娃和家具', s: '下面的收納架有四頁：娃娃、家具、牆地、紀念。點一下擺進房間，拖回架子就是收起來。家具每一間都能擺，擺在別間的點一下就搬過來。上面那條把手可以往上拖開大、往下拖收起來。', go: () => gdTab('furn')},
  {c: 'room', ic: MAP_ICON, t: '小屋地圖', s: '上面中間那顆。看得到每一間有誰，點一間就過去。', go: () => mapOpen()},
  {c: 'room', ic: ICON.living, t: '家具收藏', s: '每一件家具的等級、來源、怎麼拿、哪一天拿到的，還有每個系列差幾件，湊齊了會送東西。收納架家具那一頁最上面按「看全部」也進得去。', go: () => { if (typeof seriesOpen === 'function') seriesOpen(); }},
  {c: 'room', ic: '<span class="sw w-dots"></span>', t: '壁紙和地板', s: '收納架第三個分頁，點一下就換。', go: () => gdTab('deco')},
  {c: 'room', ic: gdDoll('sloth'), t: '開燈和關燈', s: '牆上的開關。關了燈，房間暗下來，燈會亮。', go: () => gdRoom(roomId === 'yard' ? 'living' : null)},
  {c: 'room', ic: ICON.yard, t: '咕嚕嚕秘密花園', s: '客廳的門走出去。可以帶娃娃去、擺家具；種花、搖樹、招待小客人、挖挖土，都是點一下。', go: () => gdRoom('yard')},
  {c: 'room', ic: ICON.kitchen, t: '廚房', s: '多一間可以佈置的房間。擺了爐台，娃娃會煮東西放進冰箱；有冰箱的話，街上店裡吃的也能外帶回家。', go: () => gdRoom('kitchen'), lock: gdKey('kitchen'), lockGo: gdAsk('kitchen'), lockBtn: '打開'},
  {c: 'room', ic: ICON.attic, t: '閣樓', s: '晚上從天窗看得到流星。', go: () => gdRoom('attic'), lock: gdKey('attic'), lockGo: gdAsk('attic'), lockBtn: '打開'},
  {c: 'room', ic: ICON.balcony, t: '陽台', s: '晚上看星星，下雨天看雨。可以擺盆栽。薯餅和貓咪老師很喜歡待在這裡。', go: () => gdRoom('balcony'), lock: gdKey('balcony'), lockGo: gdAsk('balcony'), lockBtn: '打開'},
  {c: 'room', ic: ICON.study, t: '書房', s: '史努比在這裡寫小說，待在書房的日子每天多寫一句，牆上的稿紙點了看得到。蛋黃哥喜歡在這裡睡。', go: () => gdRoom('study'), lock: gdKey('study'), lockGo: gdAsk('study'), lockBtn: '打開'},
  {c: 'room', ic: CAM_ICON, t: '拍照', s: '右上角的相機。把現在的房間拍下來，可以存到手機。', go: () => { gdRoom(roomId === 'yard' ? 'living' : null); toast('右上角的相機，按一下就拍'); }},
  {c: 'room', ic: gdDoll('platy'), t: '陪伴', s: '左上角第二顆按鈕。挑看書、畫畫、午睡或喝茶，再選 25 分、50 分或不計時，娃娃會跟你一起做。選「隨意」，牠們就過自己的日子。', go: () => { gdRoom(roomId === 'yard' ? 'living' : null); if (typeof lifePopOpen === 'function') setTimeout(lifePopOpen, 60); }},
  {c: 'room', ic: ICON.living, t: '找家具、排順序、復原', s: '收納架上面可以打名字找，旁邊那顆換順序：照名字、新拿到的、同系列。擺錯了，右下角的「復原」15 秒內按一下就回到上一步。', go: () => gdTab('furn')},
  // 1203-130 補上後來加的
  {c: 'room', ic: typeof CAL_ICON !== 'undefined' ? CAL_ICON : ICON.living, t: '月曆', s: '客廳牆上的小月曆。節日、娃娃的生日、哪天做了什麼都記在上面，左右翻。', go: () => { gdShut(); if (typeof calOpen === 'function') calOpen(); }, btn: '打開'},
  {c: 'room', ic: ICON.living, t: '存幾套擺法', s: '每一間可以存幾套擺法，例如「聖誕節」「下午茶」，之後一鍵換回來。收納架家具那一頁的「存、換布置」。', go: () => { if (typeof layOpen === 'function'){ gdRoom(roomId === 'yard' ? 'living' : null); layOpen(); } }, btn: '打開'},
  {c: 'room', ic: gdDoll('nyanko'), t: '放大鏡', s: '火腿和貓咪老師很小，點一下牠，旁邊會跳出放大鏡，慢慢轉一圈給你看。'},
  {c: 'room', ic: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 4.5h11l3.5 3.5v11a1.5 1.5 0 0 1-1.5 1.5H6A1.5 1.5 0 0 1 4.5 19V6A1.5 1.5 0 0 1 6 4.5z"/><path d="M8 4.5v4.5h7V4.5"/><rect x="8" y="13" width="8" height="5.5" rx="1"/></svg>', t: '存檔備份', s: '封面右上角的磁片圖示。把進度存成一個檔案，換手機或清瀏覽器之前先存一份；沒登入的人特別需要。', go: () => { gdShut(); const b = $('#coverBackup'); if (b) b.click(); }, btn: '打開'},
  {c: 'room', ic: gdDoll('moodeng'), t: '窗外和季節', s: '窗外跟著時間、天氣、月份變。過節那幾天，收納架的紀念那一頁會多出節日的東西。'},
  // ---- 娃娃
  {c: 'doll', ic: CLAW_ICON, t: '娃娃機', s: '夾娃娃、家具和扭蛋。每天第一次不用幣，不喜歡這一批可以換。', go: () => { gdShut(); setPage('claw'); }},
  {c: 'doll', ic: EV_ICON, t: '今天的小事', s: '每天有幾件小事，點有記號的娃娃去處理，做完一件 3 枚。', go: () => { setPage('room'); openEvents(); }},
  {c: 'doll', ic: ALB_ICON, t: '相簿', s: '每隻說過的話、回憶、跟誰比較好。薯餅、蛋黃哥、皮蛋、貓咪老師可以用手指轉一圈。', go: () => { setPage('room'); openAlbum(); }},
  {c: 'doll', ic: gdDoll('egg'), t: '衣櫃', s: '幫娃娃換帽子和衣服。點房間裡的衣櫃，或相簿裡的「換衣服」。', go: () => { setPage('room'); openWardrobe(); }},
  {c: 'doll', ic: MAIL_ICON, t: '信箱', s: '娃娃和薯餅寫給你的信、朋友寄來的明信片都在這裡，上面可以分類看。有附件的記得收，不會過期。', go: () => { setPage('room'); openMail(); }},
  {c: 'doll', ic: gdDoll('dino'), t: '娃娃自己玩', s: '牠們會自己走動、聊天、去隔壁串門子。不想要的話，小屋地圖最下面可以關。', go: () => mapOpen()},
  {c: 'doll', ic: gdDoll('snoopy'), t: '娃娃的日常', s: '娃娃頭上出現驚嘆號，點一下看牠們在做什麼。看過的在相簿可以再看一次。', go: () => { setPage('room'); openAlbum(); }, btn: '去相簿'},
  {c: 'doll', ic: STAY_MOON, t: '娃娃的夢', s: '晚上娃娃會睡覺。點睡著的娃娃，看牠夢到什麼。'},
  {c: 'doll', ic: gdDoll('dog'), t: '你不在的時候', s: '隔一陣子回來，地上會有牠們留下的小東西，撿起來有幣。'},
  {c: 'doll', ic: typeof TV_BAG_ICON !== 'undefined' ? TV_BAG_ICON : ICON.living, t: '旅行', s: '客廳門邊的背包放點心、護身符、道具，放好就不用管。誰想出門會自己背走，路上寄明信片，回家帶土產。', go: () => { gdRoom('living'); if (typeof tvBagOpen === 'function') setTimeout(tvBagOpen, 300); }},
  {c: 'doll', ic: gdDoll('snoopy'), t: '旅行相簿', s: '主畫面相簿旁邊那一疊書，點「旅行」。上面點一隻娃娃，看牠在每個地方收到的 3 張明信片；最後一格是合照。', go: () => { if (typeof tvAlbumOpen === 'function') tvAlbumOpen(); }},
  // ---- 出門（1203-130）
  {c: 'out', ic: typeof STW_ICON !== 'undefined' ? STW_ICON : MAP_ICON, t: '出門地圖', s: '左邊那排的地圖鈕。小窩、冒險小路、街上每一間店都在上面，點一個就過去。', go: () => { gdShut(); setPage('room'); if (typeof omOpen === 'function') omOpen(); }, btn: '打開'},
  {c: 'out', ic: typeof STW_ICON !== 'undefined' ? STW_ICON : MAP_ICON, t: '出門逛街', s: '客廳左邊的大門走出去就是街。點娃娃選「帶牠出門」可以一起去；娃娃也會自己去喜歡的店，過一陣子回來。店裡有街上的鄰居顧店，也會遇到來吃東西的客人。', go: gdStw('cafe')},
  {c: 'out', ic: gdDoll('sloth'), t: '咖啡店和麵包店', s: '飲料 1～2 枚，每天一杯今日推薦。菠蘿麵包放進背包出門帶著吃，小餐包放花園的點心盤，會來新的小客人。', go: gdStw('cafe')},
  {c: 'out', ic: gdDoll('snoopy'), t: '書店、花店、冰淇淋店', s: '書買了擺到書房的書架，點書架就能讀。花店賣花園還沒有的種子。冰淇淋每天有一種口味效果兩倍。', go: gdStw('book')},
  {c: 'out', ic: gdDoll('platy'), t: '車站', s: '售票窗口賣機票和船票，放進背包下一趟就出國或去蛋蛋島。也看得到現在誰在旅行。', go: gdStw('station')},
  {c: 'out', ic: gdDoll('piggy'), t: '夜市', s: '晚上 6 點到 11 點才開：雞蛋糕、糖葫蘆、烤玉米。', go: gdStw('night')},
  {c: 'out', ic: WANT_STAR, t: '常客卡', s: '街上每一間店，那天買東西就蓋一個章，一天一個。蓋滿 6 格送那間店的招牌家具，擺不擺自己決定。'},
  {c: 'out', ic: gdDoll('egg'), t: '吃飽飽和外帶', s: '帶娃娃去店裡吃，牠那天就「吃飽飽」，比較想出門旅行，當冒險主角的時候，夢獸也會變強一點。家裡廚房有冰箱，可以外帶回家晚點再給。', go: () => { gdShut(); if (typeof flFedSheet === 'function') flFedSheet(); }, btn: '今天誰吃了'},
  {c: 'out', ic: typeof ADV_ICON !== 'undefined' ? ADV_ICON : MAP_ICON, t: '出門冒險', s: '出門地圖的「冒險小路」走出去，是一個叫「被窩地方」的世界。走過去碰到草叢裡的夢獸就會對戰，用捕夢球抓，帶牠們練等級、學招式、進化，打贏道館拿徽章。輸了什麼都不會少。每天再去，路上的人、信箱和電視都會有一點不一樣。收到小棉被以後，在外面鋪開就能野餐，娃娃聞到味道會走過來。地上的被子鼓起來的話，底下有東西。打贏過的館主再去找牠們，也會有自己的事。抓到的夢獸平常會去街上逛逛，家裡只住娃娃。', go: () => { gdShut(); if (typeof advGo === 'function') advGo(); }, btn: '出發'},
  ...(typeof xmOn === 'function' && xmOn() ? [{c: 'out', ic: gdDoll('dino'), t: '聖誕市集', s: '12/11～1/1 車站後面開市：吊飾、薑餅、熱飲、冬衣、卡片，還有拍照區和聖誕小遊戲。', go: gdStw('xtree')}] : []),
  ...(typeof lnOn === 'function' && lnOn() ? [{c: 'out', ic: gdDoll('piggy'), t: '年貨大街', s: `${lnMD(lnOpenDay(lnYear()))}～${lnMD(lnLastDay(lnYear()))} 車站後面開市：小吃、燈籠架、賀年卡，還有過年小遊戲。`, go: gdStw('lnrack')}] : []),
  // ---- 賺幣和買東西
  {c: 'coin', ic: COIN, t: '現在可以賺幣的事', s: '點上面的幣就會列出來，點了直接過去。', go: () => earnOpen(false)},
  ...(typeof DAILY_COINS !== 'undefined' && DAILY_COINS > 0 ? [{c: 'coin', ic: COIN, t: '每天的幣', s: `每天第一次打開送 ${DAILY_COINS} 枚，沒來也不會被扣。`}] : []),   // 1203-101 每天的幣取消了：這一條不列
  {c: 'coin', ic: gdDoll('nyanko'), t: '電視小遊戲', s: '接點心、翻牌、這是誰的、連星星、快門時間。每天前 3 局給得比較多，之後想玩幾局都可以。', go: () => { setPage('room'); gameMenu(); }},
  {c: 'coin', ic: SHOP_ICON, t: '火腿的小店', s: '家具、壁紙、房間的鑰匙，每天換一批，也可以自己換。花和果子也拿來這裡換幣。', go: gdShop},
  {c: 'coin', ic: gdDoll('piggy'), t: '娃娃機的店員', s: '夾到家裡已經有的娃娃，可以送朋友，也可以留著。留著的那隻當店員，每隻一天 2 枚。', go: () => { gdShut(); setPage('claw'); }},
  {c: 'coin', ic: ICON.yard, t: '花園收成', s: '花開了點一下就收，樹每天三顆果子。拿去火腿的小店，一個 1 枚。', go: () => gdRoom('yard')},
  {c: 'coin', ic: WANT_STAR, t: '里程碑', s: '第一次做到某些事會有幣，補發不會漏。', go: () => earnMsOpen()},
  // ---- 朋友（都要登入）
  {c: 'pal', ic: FR_ICON, t: '朋友', s: '上面第三排右邊那顆。去朋友家、寄明信片、送娃娃、去過夜都從這裡；朋友那邊來的東西也都收在這裡。', go: () => { setPage('room'); frOpen(); }, lock: gdNeedLogin, lockGo: gdAcct, lockBtn: '去登入'},
  {c: 'pal', ic: typeof DW_ICON !== 'undefined' ? DW_ICON : FR_ICON, t: '一起畫畫', s: '朋友面板的「一起畫畫」。兩個人各畫同一張圖的左半和右半，畫的時候看不到對方，每人 5 分鐘。兩邊都畫好才揭曉，都覺得有畫出題目就各拿 3 枚（一天 3 局）。有 20 個顏色，可以填色、用橡皮擦。畫過的會自己收進娃娃相簿的「一起畫的」。', go: () => { setPage('room'); if (typeof frOpen === 'function') frOpen(); }},
  {c: 'pal', ic: gdDoll('sloth'), t: '帳號和好友', s: '登入之後進度存在雲端，換手機也在。用好友碼加朋友。', go: gdAcct, btn: '開帳號'},
  {c: 'pal', ic: ICON.living, t: '去朋友家', s: '朋友面板最上面的「去他家」。可以看他的每一間。', go: () => { setPage('room'); frOpen(); }, btn: '開朋友', lock: gdNeedLogin, lockGo: gdAcct, lockBtn: '去登入'},
  {c: 'pal', ic: HEART(), t: '愛心', s: '在朋友家點娃娃，留一顆愛心。你收到的愛心可以換幣。', go: () => { setPage('room'); frOpen(); }, btn: '開朋友', lock: gdNeedLogin, lockGo: gdAcct, lockBtn: '去登入'},
  {c: 'pal', ic: BOOK_ICON, t: '訪客簿', s: '朋友來你家可以貼貼紙、寫一句話，收在朋友面板。你去他家也可以寫。', go: () => { setPage('room'); bookOpen(); }, lock: gdNeedLogin, lockGo: gdAcct, lockBtn: '去登入'},
  {c: 'pal', ic: WANT_STAR, t: '願望清單', s: '相簿裡還沒來的娃娃，點星星。朋友來你家時看得到。', go: () => { setPage('room'); openAlbum(); }, btn: '去相簿', lock: gdNeedLogin, lockGo: gdAcct, lockBtn: '去登入'},
  {c: 'pal', ic: MAIL_ICON, t: '送娃娃', s: '把留著的那隻送給朋友。從朋友面板，或點娃娃機的店員。', go: () => { setPage('room'); frOpen(); }, btn: '開朋友', lock: gdNeedLogin, lockGo: gdAcct, lockBtn: '去登入'},
  {c: 'pal', ic: WATER_ICON, t: '幫忙澆水', s: '去朋友家的花園幫他澆水。朋友也會來幫你，一次 1 枚。', go: () => { setPage('room'); frOpen(); }, btn: '開朋友', lock: gdNeedLogin, lockGo: gdAcct, lockBtn: '去登入'},
  {c: 'pal', ic: STAY_MOON, t: '過夜', s: '讓一隻娃娃去朋友家住一晚，隔天牠帶日記回來。從朋友面板的「去過夜」。', go: () => { setPage('room'); frOpen(); }, btn: '開朋友', lock: gdNeedLogin, lockGo: gdAcct, lockBtn: '去登入'},
  {c: 'pal', ic: gdDoll('dino'), t: '躲貓貓', s: '點一隻娃娃選「躲起來」，再點一件家具。朋友來你家有 3 次機會找牠，找到兩邊各 1 枚。', go: () => gdRoom(roomId === 'yard' ? 'living' : null), lock: gdNeedLogin, lockGo: gdAcct, lockBtn: '去登入'},
  {c: 'pal', ic: ALB_ICON, t: '兩個人的紀念冊', s: '主畫面相簿旁邊那一疊書裡。跟朋友一起做過的事，照時間排：明信片、送的娃娃、過夜、訪客簿、躲貓貓、澆水。', go: () => { setPage('room'); memoOpen(); }, lock: gdNeedLogin, lockGo: gdAcct, lockBtn: '去登入'},
  {c: 'pal', ic: HEART(), t: '今天誰來過', s: '朋友在你不在的時候來過，打開小窩會跳一張小卡片告訴你，一天最多一次。'},
  {c: 'pal', ic: CARD_ICON, t: '明信片', s: '拍完照可以寄給朋友，或從朋友面板直接寄現在這一間。收到的也在朋友面板。', go: () => { setPage('room'); frOpen(); }, btn: '開朋友', lock: gdNeedLogin, lockGo: gdAcct, lockBtn: '去登入'},
];

let gdRows = [];
function guideOpen(){
  if (VISIT){ toast('回到自己家再看指南'); return; }
  gdRows = GUIDE.map(g => {
    let lock = ''; try { lock = g.lock ? g.lock() : ''; } catch (e) {}
    return {g, lock};
  });
  const row = (x, i) => {
    const {g, lock} = x, fn = lock ? g.lockGo : g.go;
    return `<div class="er-it gd-it ${lock ? 'lk' : ''}"><span class="ic">${g.ic}</span><span class="tx2"><b>${g.t}</b><small>${g.s}</small>${lock ? `<small class="gd-lk">${lock}</small>` : ''}</span>${fn ? `<button class="btn ${lock ? '' : 'y'} sm" data-gd="${i}">${lock ? (g.lockBtn || '怎麼開') : (g.btn || '帶我去')}</button>` : ''}</div>`;
  };
  openSheet(`<div class="hd">${GUIDE_ICON}<span>小窩指南</span></div>
    <div class="er-box gd-box">
      <div class="gd-top"><img src="${SPR.sloth}" alt=""><p>小窩有的東西都在這裡。點「帶我去」就過去。</p><button class="btn sm" data-gdtour="1">薯餅再帶一次</button></div>
      ${GUIDE_CAT.map(([k, name]) => `<div class="al-sec">${name}</div>` + gdRows.map((x, i) => x.g.c === k ? row(x, i) : '').join('')).join('')}
      ${typeof nestVer === 'function' && nestVer() ? `<p class="bk-note gd-ver">版本 ${nestVer()}</p>` : ''}
      <p class="gd-src"><button class="gd-srcb" data-gdmusic="1">音樂來源</button></p>
    </div>`);
  evOpen = false; alOpen = false;
}
/* 音樂來源（1203-92，12/11 使用者：「這個聲明可以放在小窩指南那邊嗎 放這很難看」，企劃第十七之二節）：
   遊戲裡所有的音樂、作者、授權，一整年都列著。CC BY 要求的署名放在這裡，玩家在遊戲裡找得到。README 也有一份 */
const GUIDE_MUSIC = [
  ['Apple Cider', '平常的背景音樂', 'Zane Little Music', 'CC0（公眾領域）', 'https://opengameart.org/content/apple-cider'],
  ['Frost Waltz', '聖誕市集的音樂', 'Kevin MacLeod（incompetech.com）', 'CC BY 4.0', 'https://creativecommons.org/licenses/by/4.0/'],
  ['Investigations', '跨年短片連拍照片的那一段，有剪接並略微放慢', 'Kevin MacLeod（incompetech.com）', 'CC BY 4.0', 'https://creativecommons.org/licenses/by/4.0/', 'nye'],   // nye：12/31 才列（js/ny26in.js 的 ny26Time），免得先說出去
  // 1203-118：出門冒險的音效（js/mon/sound.js、audio/sfx/）；2026-12-21 家裡的音效也是這三包（js/homefx.js、audio/sfx/h_*）
  ['RPG Audio、Impact Sounds、Interface Sounds', '出門冒險和家裡的音效', 'Kenney（kenney.nl）', 'CC0（公眾領域）', 'https://kenney.nl/assets/rpg-audio'],
];
// 1203-97：留聲機的十首是使用者自己做的音樂盒錄音，沒有外部授權，列在同一頁最下面一行（1203-99 留聲機改成旋轉音樂盒）
const GUIDE_MUSIC_OWN = '旋轉音樂盒的十首聖誕歌是小窩自己做的音樂盒錄音：〈白色聖誕節〉、〈鈴兒響叮噹〉、〈紅鼻子馴鹿〉、〈冬季仙境〉、〈普世歡騰〉、〈祝你有個快樂的聖誕節〉、〈聖誕時光到了〉、〈聖誕樹〉、〈聖誕老人進城來〉、〈天使歌唱在高天〉。出門冒險的四十五首音樂和夢獸的叫聲也是小窩自己寫的，沒有用別人的曲子。';
const GUIDE_MUSIC_NYE = '跨年短片的其他十四首配樂也是小窩自己寫的，用GarageBand的樂器演奏。', gdNye = () => typeof ny26Time === 'function' && ny26Time();
function guideMusic(){
  openSheet(`<div class="hd">${GUIDE_ICON}<span>音樂來源</span></div>
    <div class="er-box gd-box gd-mu">
      ${GUIDE_MUSIC.filter(m => m[5] !== 'nye' || gdNye()).map(([t, use, by, lc, u]) => `<div class="gd-mr"><b>〈${t}〉</b><small>${use}</small><span>${by}，<a href="${u}" target="_blank" rel="noopener">${lc}</a></span></div>`).join('')}
      <div class="gd-mr"><small>${GUIDE_MUSIC_OWN}${gdNye() ? GUIDE_MUSIC_NYE : ''}</small></div>
      <button class="btn sm" data-gdopen="1">回到小窩指南</button>
    </div>`);
}
$('#sheet').addEventListener('click', e => {
  if (e.target.closest('[data-gdtour]')){ gdShut(); tourStart(true); return; }
  if (e.target.closest('[data-gdopen]')){ guideOpen(); return; }
  if (e.target.closest('[data-gdmusic]')){ guideMusic(); return; }
  const b = e.target.closest('[data-gd]'); if (!b) return;
  const x = gdRows[+b.dataset.gd]; if (!x) return;
  const fn = x.lock ? x.g.lockGo : x.g.go;
  try { if (fn) fn(); } catch (err) { console.info('[guide]', err); toast('現在去不了，等一下再試'); }
});

/* ---------- 入口：封面、小屋地圖 ---------- */
{
  const cover = $('#cover');
  if (cover && !$('#coverGuide')){
    const b = document.createElement('button');
    b.className = 'cv-cb cv-gd'; b.id = 'coverGuide'; b.setAttribute('aria-label', '小窩指南'); b.innerHTML = GUIDE_ICON;
    cover.appendChild(b);
    // 從封面看指南：直接進房間，指南開在上面
    b.addEventListener('click', () => { const go = $('#coverGo'); if (go) go.click(); setTimeout(guideOpen, 60); });
  }
}
// 小屋地圖最下面多一顆
if (typeof mapOpen === 'function'){
  const prev = mapOpen;
  mapOpen = function(){
    prev();
    const hm = $('#sheet .hm');
    if (hm && !VISIT && !hm.querySelector('[data-gdopen]')) hm.insertAdjacentHTML('beforeend', `<button class="btn gd-in" data-gdopen="1">${GUIDE_ICON}<span>小窩指南</span></button>`);
  };
}

/* ---------- 第一次進遊戲：薯餅帶三步 ---------- */
const TOUR_STEPS = [
  {t: '我是薯餅喔，帶你走三步，很快的。第一步：按住一隻娃娃，拖到你想放的地方。', page: 'room'},
  {t: '第二步：去娃娃機夾一次。每天第一次不用幣。', page: 'claw'},
  {t: '第三步：打開信箱，裡面有我寫給你的信喔。', page: 'room'},
];
let tour = null;   // {i, snap, el, timer}
const tourSeen = () => !!(S.album && S.album.tour);
const tourDolls = () => JSON.stringify(Object.keys(home).map(r => (home[r].items || []).filter(i => i.kind === 'doll').map(i => [i.id, Math.round(i.x), Math.round(i.y), i.sit || 0])));
function tourMark(){ S.album.tour = todayStr(); save(); }
function tourHi(){
  document.querySelectorAll('.tour-hi').forEach(e => e.classList.remove('tour-hi'));
  if (!tour || tour.end) return;
  let el = null;
  if (tour.i === 0) el = page === 'room' ? null : $('#swap');
  else if (tour.i === 1) el = page === 'claw' ? $('#ctrl .go') : $('#swap');
  else if (tour.i === 2) el = page === 'room' ? $('#mailBtn') : $('#swap');
  if (el) el.classList.add('tour-hi');
  // 第一步：圈住房間裡的一隻娃娃
  if (tour.i === 0 && page === 'room'){ const d = room.querySelector('.it.doll'); if (d) d.classList.add('tour-hi'); }
}
function tourPaint(){
  let el = $('#tour');
  if (!tour){ if (el) el.remove(); tourHi(); return; }
  if (!el){
    el = document.createElement('div'); el.id = 'tour'; el.className = 'tour'; el.setAttribute('role', 'status');
    screen.appendChild(el);
    el.addEventListener('click', e => {
      if (e.target.closest('[data-tour="skip"]')){ tourEnd(true); return; }
      if (e.target.closest('[data-tour="ok"]')) tourEnd(false);
    });
  }
  const txt = tour.end ? '就這樣。其他的都寫在小窩指南裡，封面右上角和小屋地圖最下面都有。我去睡了。' : TOUR_STEPS[tour.i].t;
  el.classList.toggle('low', page === 'claw');
  el.innerHTML = `<img src="${SPR.sloth}" alt=""><div><p>${txt}</p><div class="tour-ft">${tour.end ? '' : `<span>${tour.i + 1} / ${TOUR_STEPS.length}</span>`}<button class="btn sm ${tour.end ? 'y' : ''}" data-tour="${tour.end ? 'ok' : 'skip'}">${tour.end ? '好' : '跳過'}</button></div></div>`;
  tourHi();
}
function tourSnap(){ tour.snap = {dolls: tourDolls(), wins: S.wins | 0, misses: S.misses | 0, free: S.day && S.day.free ? 1 : 0, coins: S.coins}; }
function tourNext(){
  if (!tour) return;
  tour.i++;
  if (tour.i >= TOUR_STEPS.length){ tour.end = true; tourMark(); }
  else tourSnap();
  tourPaint();
}
function tourTick(){
  if (!tour || tour.end) return;
  if (VISIT){ tourEnd(true); return; }
  const s = tour.snap;
  let ok = false;
  if (tour.i === 0) ok = !drag && tourDolls() !== s.dolls;
  else if (tour.i === 1) ok = !screen.querySelector('.over') && typeof claw !== 'undefined' && claw.state === 'idle' && ((S.wins | 0) !== s.wins || (S.misses | 0) !== s.misses || (S.day && S.day.free ? 1 : 0) !== s.free);
  else if (tour.i === 2) ok = !$('#sheet').hidden && !!$('#sheet .ml-box');
  if (ok) tourNext(); else { if (tour.page !== page){ tour.page = page; tourPaint(); } else tourHi(); }
}
function tourStart(again){
  if (VISIT || (tour && !tour.end)) return;
  if (!again && tourSeen()) return;
  tour = {i: 0, page};
  tourSnap(); tourPaint();
  clearInterval(tourStart.t); tourStart.t = setInterval(tourTick, 500);
}
function tourEnd(skip){
  clearInterval(tourStart.t);
  tour = null; tourPaint();
  if (!tourSeen()) tourMark();
  if (skip) toast('之後想看，小窩指南最上面可以請薯餅再帶一次');
}
// 還沒夾到過任何東西、也沒看過帶路的人：封面關掉之後開始。玩過的人不會自己跳出來
{
  const wait = setInterval(() => {
    if (tourSeen() || (S.wins | 0) > 0){ clearInterval(wait); return; }
    if (VISIT || !$('#cover').hidden || !$('#sheet').hidden || screen.querySelector('.over')) return;
    clearInterval(wait); tourStart(false);
  }, 800);
}
