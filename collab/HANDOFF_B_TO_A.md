# 交接紀錄：Claude B → Claude A

Claude B 負責蛋蛋島和雙遊戲聯名；Claude A 負責小窩的娃娃機和核心系統。B **沒有改小窩任何原本的檔案**，
只在 `claude/nice-ptolemy-j6ul6h` 分支新增 `collab/` 資料夾和 `DEVELOPMENT_PROGRESS_B.md`。下面每一項都是「需要 A 配合」的事，
請使用者轉交。**全部都不急，娃娃機（P0）先做。** 標「等使用者決定」的，A 不用先動。

| 編號 | 狀態 | 一句話 |
|---|---|---|
| H-01 | 名稱已核准（2026-11-28），可以接 | 聯名家具／土產／旅行怎麼接進小窩（載入順序） |
| H-02 | **請 A 現在知道就好** | 娃娃機獎品池的保護：聯名的東西一定要 `gift: 1`，新的分級規則也請把「聯名」當來源、不要進抽取池 |
| H-03 | **使用者已決定：船票 60 枚** | 旅行：蛋蛋島獨立一類（tier 5）、船票、回家日記和土產回憶的接口 |
| H-04 | **使用者已決定：過關送**（蛋蛋島提示已備好，等小窩領取） | 蛋蛋島章末過關 → 小窩收到聯名家具：B 寫好領取草稿和測試，A 接進 wallet.js / account.js |
| H-05 | A 做 CL-01 時順便 | B 數到的小窩家具數量和 PDF 附錄差 3 件 |
| H-06 | 參考 | 全域名稱、id 已佔用的清單 |
| H-07 | 可選、不急（蛋蛋島那邊已上線） | LINK-06 品牌標語在小窩那邊的位置，和「去蛋蛋島」的入口 |

---

## H-01　聯名內容怎麼接進小窩（樣品核准之後才做）

檔案都在 `collab/nest/`，**目前沒有被 index.html 載入**：

| 檔案 | 內容 | 要放在 `NEST_JS` 的哪裡 | 為什麼 |
|---|---|---|---|
| `collab-moon.js` | 第一批月亮島四件的資料（`EGM_FURN`、`EGM_SV`、`EGM_TRIP`），只有定義、沒有副作用 | `'furn4'` 後面 | 家具要在 `paper` 前面進 FURN，新風格才會自動轉 |
| `collab-dino.js` | 第二批恐龍谷四件（2026-11-28 加）：只往 `EGM_FURN`、`EGM_TRIP` 裡加，不碰小窩的表 | 緊接 `'collab-moon'` | 用到 collab-moon 的 `egmEgg`、`EGM_FURN`、`EGM_TRIP` |
| `collab-honey.js` | 第三批蜂蜜森林四件（2026-11-29 加）：一樣只往 `EGM_FURN`、`EGM_TRIP` 裡加 | 緊接 `'collab-dino'` | 用到 collab-moon 的 `egmEgg`、`egmStarD` |
| `collab-bread.js` | 第四批麵包店四件（2026-11-29 加）：一樣只往 `EGM_FURN`、`EGM_TRIP` 裡加；麵包窯是廚房家具（`room: 'kitchen'`），只是擺設、不會煮東西 | 緊接 `'collab-honey'` | 用到 collab-moon 的 `egmEgg`、`egmStarD` |
| `collab-library.js` | 第五批圖書館四件（2026-11-29 加）：一樣只往 `EGM_FURN`、`EGM_TRIP` 裡加；閱讀椅可以坐一隻（`seats`） | 緊接 `'collab-bread'` | 用到 collab-moon 的 `egmEgg`；明信片會用 collab-dino 的 `egmRainCloud`、collab-bread 的 `egmWheat`（沒有就退回一般的雲、不畫麥田） |
| `collab-art.js` | 第六批美術教室四件（2026-11-29 加）：一樣只往 `EGM_FURN`、`EGM_TRIP` 裡加 | 緊接 `'collab-library'` | 用到 collab-moon 的 `egmEgg` |
| `collab-aqua.js` | 第七批水族館四件（2026-11-29 加）：一樣只往 `EGM_FURN`、`EGM_TRIP` 裡加 | 緊接 `'collab-art'` | 用到 collab-moon 的 `egmEgg` |
| `collab-hook-furn.js` | 把 `EGM_FURN` 放進 `FURN` 和 `ROOM_FURN` | 緊接 `'collab-aqua'` | 同上 |
| `collab-hook-trip.js` | 照 `js/abroad.js` 最後那段，把地點、明信片、每隻的話、兩隻對話、土產放進 `TV_*` 和 `FURN` | `'abroad'` 後面、`'claw'` 前面 | `main` 一載入就畫房間，土產要先在 FURN 裡 |

要複製到 `js/` 還是直接從 `collab/nest/` 載入，由 A 決定（NEST_JS 目前只會載 `js/<名字>.js`）。
測試方法（不用改任何檔）：`node collab/tests/nest_room_mix.cjs`，它用 Playwright 攔截 index.html 插進上面三個檔，
把月亮島的擺進臥室、恐龍谷的擺進客廳，舊風格和新風格各截一張，並檢查粉圓字型有沒有缺字（七批加船票、過關通知共 409 段全部有字）。

## H-02　娃娃機獎品池的保護（請 A 現在就知道）

- `js/claw.js` 第 445 行和 `js/shop.js` 第 28 行：**FURN 裡沒有 `season`、沒有 `gift` 的家具都會進娃娃機和小店**。
- B 的聯名家具 `egm_moonlamp`、`egm_dinoshelf`、`egm_hivelamp`、`egm_breadoven`、`egm_readchair`、`egm_easel`、`egm_jellylamp` 都已經加 `gift: 1`，土產本來就有 `gift: 1`，所以就算接進來也不會被夾到或買到（測試裡 clawPool = []）。
- 請 A 在做 CL-03 分級（普通／特別／稀有）時：照 PDF 第 5 頁「專屬、集齊獎勵、節日、旅行、**聯名**應另記來源，不要硬塞入三等級抽取池」，
  建議抽取池再多擋一個條件 `!FURN[id].collab`（B 的家具都有 `collab: 'egg'` 欄位），雙重保險。
- 反過來：如果 A 的分級需要每件家具都有 `tier` 之類的欄位，請告訴 B，B 會把聯名家具補上「來源 = 聯名」而不是等級。

## H-03　旅行：蛋蛋島用船票（使用者 2026-11-28 決定「旅行用船票」）

- B 照 `TV_ABROAD` 的格式寫好了兩個地點：「月亮島」`moonisle`、「恐龍谷」`dinovalley`（各三張明信片、八隻每隻兩句、六組兩隻一起的對話、兩件土產）。
- `collab-hook-trip.js` 已改成**蛋蛋島獨立一類**：`tier: 5, egg: 1`、沒有 `abroad`；`TV_HOURS[5] = [24, 48]`（建議值）、`TV_TIER_NAME[5] = '蛋蛋島'`。
  現在的 `js/travel.js` 一般出門只抽 `tier <= 3`（第 132 行）、出國只抽 `abroad`（第 123 行），所以**接進來之後蛋蛋島地點不會被抽到**，要等 A 寫好下面第 1 點。
- 船票 `TV_GOODS.boat`：用一次的道具（`once: 1`），**60 枚**（使用者 2026-11-28 決定，跟機票一樣），圖示是票根 + 小帆船 + 海浪。
- 要 A 在旅行系統做的：
  1. 出門時背包裡有 `boat`：從 `TV_PLACES` 裡 `egg` 的地點挑一個（跟機票 `ticket` 挑 `abroad` 的寫法一樣，第 123～134 行），路上時間用 `TV_HOURS[5]`；船票用掉。
  2. 機票和船票同時在背包：建議一次只用一張（先用放進去的那張，或跳一句請玩家二選一），A 決定。
  3. 紙條和通知：`tvDest()`（第 98 行）蛋蛋島的地點寫「蛋蛋島的月亮島」之類，`dir` 已經寫「坐船去蛋蛋島」。
  4. 護照：`country` 是「蛋蛋島」、章在 `stamp`。建議同一本護照多一頁「蛋蛋島」，或旅行頁面（第 815 行出國那一區下面）加一區「蛋蛋島」。
  5. 第一張船票怎麼拿：沿用機票的做法（薯餅的更新信附一張，`js/mail.js` 的 `air1`）或直接在小店賣，A 和使用者決定。
- B 多寫、但目前沒有程式讀的兩份資料（放在 `window.TV_EGG[地點]`）：
  - `diary`：回家日記，每隻 2 句（`{p}` 換地名）。現在 `tvDiaryOf()` 遇到出國地點會用 `abroad` 那幾句，要讀這份需要改 `js/traveldata.js` 第 320 行。
  - `memo`：擺在房間的土產，娃娃偶爾說的回憶（LINK-04「娃娃偶爾對展示物發出回憶對話」），需要新的接口。

## H-04　過關送家具（使用者 2026-11-28 決定「家具用過關送」）

| 獎勵 id | 蛋蛋島條件 | 小窩收到 |
|---|---|---|
| `egg-dino-175` | 第 35 章恐龍谷，第 175 關有星星 | `egm_dinoshelf` 恐龍谷展示架 |
| `egg-moon-210` | 第 42 章月亮島，第 210 關有星星 | `egm_moonlamp` 月亮島夜燈 |
| `egg-honey-145` | 第 29 章蜂蜜森林，第 145 關有星星（第三批，2026-11-29） | `egm_hivelamp` 蜂巢燈 |
| `egg-bread-190` | 第 38 章麵包店，第 190 關有星星（第四批，2026-11-29） | `egm_breadoven` 麵包窯 |
| `egg-library-185` | 第 37 章圖書館，第 185 關有星星（第五批，2026-11-29） | `egm_readchair` 閱讀椅 |
| `egg-art-195` | 第 39 章美術教室，第 195 關有星星（第六批，2026-11-29） | `egm_easel` 畫架 |
| `egg-aqua-170` | 第 34 章水族館，第 170 關有星星（第七批，2026-11-29） | `egm_jellylamp` 水母燈 |

- **不用改 Firestore 規則**：判斷用 plush-crush 的 `saves/{蛋蛋島 uid}.stars`，現有規則就允許本人讀；小窩連上蛋蛋島帳號後就是本人。
- 領取狀態記在小窩存檔 `S.collabGot = {獎勵 id: 時間}`。家具只有「有／沒有」，重試、兩台裝置同時領都不會多一件，不用在錢包記。
- B 寫好的：`collab/nest/collab-grant.js`（ES module：`NEST_GIFTS`、`pendingGifts()`、`grantGifts()`、`giftText()`），
  單元測試 `node collab/tests/grant_logic.test.mjs`（11 項通過，含「發兩次結果一樣」「兩邊的表一樣」）。
- 要 A 做的：
  1. `js/wallet.js` 的 `createWallet` 回傳物件加 `eggStars()`（程式碼在 collab-grant.js 最下面的註解）。
  2. `js/account.js` 錢包對帳成功、`eggLinked()` 為真之後呼叫一次：`grantGifts(pendingGifts(await wallet.eggStars(), S.collabGot, id => !!FURN[id]))`，每件跳 `toast(giftText(x))`。
     讀不到（離線、被擋）就跳過，下次再試，不要讓錢包對帳失敗。
  3. `mergeBack`（兩台裝置的存檔合併）請把 `S.collabGot` 當成跟 `furnOwn` 一樣取聯集。
  4. 這件事要等 H-01 把聯名家具接進 FURN 才有意義（`furnKnown` 會擋掉還沒接的家具）。
- 蛋蛋島那邊（B 已做）：第 175、210 關開始卡寫「過關送薯餅小窩「…」」，第一次過關跳提示。
  2026-11-29 蛋蛋島其他聯名內容已上線，**只有這個提示還留在 `?collab=1`**；A 接好小窩領取、請使用者告訴 B，B 再把它打開。

## H-05　小窩家具數量（A 做 CL-01 時順便核對）

B 只讀程式（main `1c5ad5b`，不含 `js/season.js`）數到：FURN 裡非土產的家具 **75 件**（含 3 件集齊獎勵、8 件專屬），
土產 16 件，旅行地點 12 個（4 個國內 + 8 個出國）。PDF 附錄寫家具 78 件。差 3 件，可能是算法不同，請 A 的 CL-01 以實際 id 對照為準。

## H-06　已經被 B 用掉的名字（請 A 避開）

- 全域：`EGM_C`、`EGM_FURN`、`EGM_SV`、`EGM_TRIP`、`egmStarD`、`egmMoonD`、`egmEgg`、`window.TV_EGG`；
  第二批加 `EGM_DC`、`EGM_DINO_SV`、`egmFernF`、`egmFernP`、`egmFoot`、`egmDinoEggP`、`egmRainCloud`、`egmRock`
- FURN id：`egm_moonlamp`、`tvs_moonmodel`、`tvs_moonbadge`；第二批 `egm_dinoshelf`、`tvs_dinoeggmodel`、`tvs_footfossil`
- 土產 id：`moonmodel`、`moonbadge`、`dinoeggmodel`、`footfossil`；旅行地點 id：`moonisle`、`dinovalley`
- 第三批（蜂蜜森林）加：`EGM_HC`、`EGM_HONEY_SV`、`egmBee`、`egmHiveP`、`egmHoneyPotP`、`egmFlowerP`、`egmHex`；FURN id `egm_hivelamp`、`tvs_honeyjar`、`tvs_honeybox`；土產 id `honeyjar`、`honeybox`；旅行地點 id `honeywood`
- 第四批（麵包店）加：`EGM_BC`、`EGM_BREAD_SV`、`egmBreadP`、`egmOvenP`、`egmFlourP`、`egmWheat`；FURN id `egm_breadoven`、`tvs_breadmagnet`、`tvs_recipecard`；土產 id `breadmagnet`、`recipecard`；旅行地點 id `bakery`
- 第五批（圖書館）加：`EGM_LC`、`EGM_LIB_SV`、`egmShelfP`、`egmBookStackP`、`egmDeskLampP`；FURN id `egm_readchair`、`tvs_bookend`、`tvs_libcard`；土產 id `bookend`、`libcard`；旅行地點 id `library`
- 第六批（美術教室）加：`EGM_AC`、`EGM_ART_SV`、`egmEaselP`、`egmPaletteP`、`egmCrayonP`、`egmEggFaceP`、`egmHashP`、`egmPawP`、`egmSplat`；FURN id `egm_easel`、`tvs_crayonbox`、`tvs_dollart`；土產 id `crayonbox`、`dollart`；旅行地點 id `artclass`
- 第七批（水族館）加：`EGM_QC`、`EGM_AQUA_SV`、`egmFishP`、`egmWeedP`、`egmCoralP`、`egmBubbleP`、`egmJellyP`；FURN id `egm_jellylamp`、`tvs_oceanmodel`、`tvs_aquaticket`；土產 id `oceanmodel`、`aquaticket`；旅行地點 id `aquarium`
- 第三次加：`EGM_BOAT_PRICE`（collab-hook-trip.js）、`TV_GOODS.boat`、`TV_HOURS[5]`、`TV_TIER_NAME[5]`、存檔欄位 `S.collabGot`
- 之後聯名的 id 一律用 `egm_` / `EGM` 開頭。

## H-07　品牌標語和互相前往的入口（可選，不急）

PDF LINK-06 四句原句（不改字）：「薯於我們的小宇宙。」系列品牌、共同入口；「薯於你的小日子。」小窩首頁；
「薯於你的小小幸福。」日常、載入畫面；「一起創造薯於我們的回憶。」聯動、好友、旅行。
- 蛋蛋島那邊 B 已做，**2026-11-29 已上線**：封面底部「薯於我們的小宇宙。」＋「去薯餅的小窩」按鈕（連到 `https://charronyap.github.io/shubing-nest/`）、
  載入畫面「薯於你的小小幸福。」、好友排行榜「一起創造薯於我們的回憶。」。截圖 `collab/shots/egg-brand-cover.png`。
- 小窩那邊如果要放（A 決定位置）：首頁「薯於你的小日子。」、旅行或好友頁「一起創造薯於我們的回憶。」、
  一顆「去薯餅蛋蛋島」的入口（`https://bonk520.github.io/shubing/`）。PDF 說「互相前往入口可選」，不做也可以。

---

### 交接紀錄的更新方式

B 每次有新的交接事項就在上面表格加一行、下面加一節，舊的不刪；A 處理完請使用者告訴 B，B 把狀態改成「A 已完成（commit）」。
