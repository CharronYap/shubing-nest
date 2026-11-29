/* 蛋蛋島過關送小窩家具（草稿，Claude B，2026-11-28；使用者決定「家具用過關送」）
   ─────────────────────────────────────────────────────────────────────────────
   ★ 小窩目前沒有載入這個檔。這是 ES module，給 Claude A 在 js/account.js（或 js/wallet.js 旁邊）import 用，接法見交接 H-04。
   ★ 蛋蛋島那邊（BONK520/shubing js/cosmetics.js 的 NEST_GIFTS）是同一張表，兩邊要一起改。

   規則：
   - 蛋蛋島那一章的章末關卡有星星（= 那一章過關；蛋蛋島要照順序過關，章末過了前面四關一定也過了）→ 小窩收到那件家具。
   - 判斷用伺服器上的蛋蛋島存檔：plush-crush 的 saves/{蛋蛋島 uid}.stars（只有本人讀得到；小窩連上蛋蛋島帳號後就是本人）。
     不看小窩自己存的任何數字（PDF DATA-01「跨遊戲獎勵不得信任未驗證客戶端數值」）。
     限制：蛋蛋島存檔本身也是蛋蛋島網頁寫的，Firestore 規則只檢查格式；免費方案沒有 Cloud Functions，這已經是能拿到最可信的來源。
   - 領取狀態記在小窩存檔 S.collabGot = {獎勵 id: 領到的時間}。家具本來就是「有 / 沒有」（FURN_OWN[id] = 1），
     重試、兩台裝置同時領、重新整理，結果都一樣，不會重複入帳；沒有幣，所以不用在錢包記領取。
   - 沒登入、沒連蛋蛋島帳號：不送、不提示（蛋蛋島那邊的過關提示會寫「在小窩連上同一個蛋蛋島帳號就會送到」）。
   - 家具都有 gift: 1：娃娃機、小店都不會出現，只能過關拿。已經拿到的永久保留。 */

export const NEST_GIFTS = [
  { id: 'egg-dino-175', level: 175, chapter: '恐龍谷', furn: 'egm_dinoshelf', name: '恐龍谷展示架' },
  { id: 'egg-moon-210', level: 210, chapter: '月亮島', furn: 'egm_moonlamp', name: '月亮島夜燈' },
  { id: 'egg-honey-145', level: 145, chapter: '蜂蜜森林', furn: 'egm_hivelamp', name: '蜂巢燈' },   // 第三批（2026-11-29）
  { id: 'egg-bread-190', level: 190, chapter: '麵包店', furn: 'egm_breadoven', name: '麵包窯' },     // 第四批（2026-11-29）
  { id: 'egg-library-185', level: 185, chapter: '圖書館', furn: 'egm_readchair', name: '閱讀椅' },   // 第五批（2026-11-29）
  { id: 'egg-art-195', level: 195, chapter: '美術教室', furn: 'egm_easel', name: '畫架' },            // 第六批（2026-11-29）
  { id: 'egg-aqua-170', level: 170, chapter: '水族館', furn: 'egm_jellylamp', name: '水母燈' },       // 第七批（2026-11-29）
];

// 純計算（測試用得到）：eggStars = 蛋蛋島存檔的 stars（{關卡 id: 星星}，key 可能是字串）；got = S.collabGot；
// furnKnown(id) = 小窩有沒有這件家具的定義（聯名家具還沒接進 FURN 時不送，免得存檔裡出現不認得的 id）。
// 回傳這次要送的 [{id, furn, name, chapter}]
export function pendingGifts(eggStars, got, furnKnown) {
  const st = eggStars && typeof eggStars === 'object' ? eggStars : {};
  const g = got && typeof got === 'object' ? got : {};
  return NEST_GIFTS.filter(x => !g[x.id] && Number(st[x.level] ?? st[String(x.level)]) > 0 && furnKnown(x.furn));
}

// 小窩那邊真的發：FURN_OWN、S.collabGot 是小窩的全域（js/save.js），save() 是小窩的存檔。回傳發了哪幾件（給畫面跳通知）
export function grantGifts(list, now = Date.now()) {
  if (!list.length) return [];
  S.collabGot = S.collabGot && typeof S.collabGot === 'object' ? S.collabGot : {};
  list.forEach(x => { FURN_OWN[x.furn] = 1; S.collabGot[x.id] = now; });
  save();
  return list;
}

// 通知的字（粉圓字型都有，collab/tests 檢查過）
export const giftText = x => `蛋蛋島的${x.chapter}過關了，寄來「${x.name}」！在家具收納架裡。`;

/* 給 js/wallet.js 加的方法（A 接的時候貼進 createWallet 回傳的物件）：讀蛋蛋島存檔的星星
   async eggStars() {
     await ready;
     if (!user) throw new Error('not linked');
     const s = await F.getDoc(F.doc(db, 'saves', user.uid));
     const st = s.exists() ? s.data().stars : null;
     return st && typeof st === 'object' ? st : {};
   },
   js/account.js 對完錢包之後（walletSync 成功、eggLinked() 為真）呼叫：
     const got = grantGifts(pendingGifts(await wallet.eggStars(), S.collabGot, id => !!FURN[id]));
     got.forEach(x => toast(giftText(x)));
   讀不到（規則擋、離線）就跳過，下次再試；不要因為這個讓錢包對帳失敗。 */
