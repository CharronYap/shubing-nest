# 交接紀錄：Claude B → Claude A

Claude B 負責蛋蛋島和雙遊戲聯名；Claude A 負責小窩的娃娃機和核心系統。B **沒有改小窩任何原本的檔案**，
只在 `claude/nice-ptolemy-j6ul6h` 分支新增 `collab/` 資料夾和 `DEVELOPMENT_PROGRESS_B.md`。下面每一項都是「需要 A 配合」的事，
請使用者轉交。**全部都不急，娃娃機（P0）先做。** 標「等使用者決定」的，A 不用先動。

| 編號 | 狀態 | 一句話 |
|---|---|---|
| H-01 | 等使用者核准樣品 | 聯名家具／土產／旅行怎麼接進小窩（載入順序） |
| H-02 | **請 A 現在知道就好** | 娃娃機獎品池的保護：聯名的東西一定要 `gift: 1`，新的分級規則也請把「聯名」當來源、不要進抽取池 |
| H-03 | 等使用者決定 | 旅行：蛋蛋島分類要怎麼去、回家日記和土產回憶的接口 |
| H-04 | 之後（P2-B） | 跨遊戲獎勵要用的帳號映射和領取紀錄 |
| H-05 | A 做 CL-01 時順便 | B 數到的小窩家具數量和 PDF 附錄差 3 件 |
| H-06 | 參考 | 全域名稱、id 已佔用的清單 |

---

## H-01　聯名內容怎麼接進小窩（樣品核准之後才做）

檔案都在 `collab/nest/`，**目前沒有被 index.html 載入**：

| 檔案 | 內容 | 要放在 `NEST_JS` 的哪裡 | 為什麼 |
|---|---|---|---|
| `collab-moon.js` | 第一批月亮島四件的資料（`EGM_FURN`、`EGM_SV`、`EGM_TRIP`），只有定義、沒有副作用 | `'furn4'` 後面 | 家具要在 `paper` 前面進 FURN，新風格才會自動轉 |
| `collab-dino.js` | 第二批恐龍谷四件（2026-11-28 加）：只往 `EGM_FURN`、`EGM_TRIP` 裡加，不碰小窩的表 | 緊接 `'collab-moon'` | 用到 collab-moon 的 `egmEgg`、`EGM_FURN`、`EGM_TRIP` |
| `collab-hook-furn.js` | 把 `EGM_FURN` 放進 `FURN` 和 `ROOM_FURN` | 緊接 `'collab-dino'` | 同上 |
| `collab-hook-trip.js` | 照 `js/abroad.js` 最後那段，把地點、明信片、每隻的話、兩隻對話、土產放進 `TV_*` 和 `FURN` | `'abroad'` 後面、`'claw'` 前面 | `main` 一載入就畫房間，土產要先在 FURN 裡 |

要複製到 `js/` 還是直接從 `collab/nest/` 載入，由 A 決定（NEST_JS 目前只會載 `js/<名字>.js`）。
測試方法（不用改任何檔）：`node collab/tests/nest_room_mix.cjs`，它用 Playwright 攔截 index.html 插進上面三個檔，
把月亮島的擺進臥室、恐龍谷的擺進客廳，舊風格和新風格各截一張，並檢查粉圓字型有沒有缺字（兩批共 114 段全部有字）。

## H-02　娃娃機獎品池的保護（請 A 現在就知道）

- `js/claw.js` 第 445 行和 `js/shop.js` 第 28 行：**FURN 裡沒有 `season`、沒有 `gift` 的家具都會進娃娃機和小店**。
- B 的聯名家具 `egm_moonlamp`、`egm_dinoshelf` 都已經加 `gift: 1`，土產本來就有 `gift: 1`，所以就算接進來也不會被夾到或買到（測試裡 clawPool = []）。
- 請 A 在做 CL-03 分級（普通／特別／稀有）時：照 PDF 第 5 頁「專屬、集齊獎勵、節日、旅行、**聯名**應另記來源，不要硬塞入三等級抽取池」，
  建議抽取池再多擋一個條件 `!FURN[id].collab`（B 的家具都有 `collab: 'egg'` 欄位），雙重保險。
- 反過來：如果 A 的分級需要每件家具都有 `tier` 之類的欄位，請告訴 B，B 會把聯名家具補上「來源 = 聯名」而不是等級。

## H-03　旅行：蛋蛋島分類（等使用者決定）

- B 照 `TV_ABROAD` 的格式寫好了「月亮島」：三張明信片、八隻每隻兩句、六組兩隻一起的對話、兩件土產。
  `collab-hook-trip.js` 先用 `tier: 4, abroad: 1`（跟出國一樣）只是為了測試能跑。
- 要 A 的旅行系統決定的：
  1. 蛋蛋島要不要獨立一個分類（PDF LINK-04「新增可選蛋蛋島分類，不依消消樂關卡順序」），還是算出國的一站。
  2. 用什麼票：沿用機票，或新增「船票」（蛋蛋島開場就是「划船上島中…」）。票價要使用者決定。
  3. 護照：`country` 寫「蛋蛋島」，章在 `stamp`。如果獨立分類，可能要另一本「蛋蛋島護照」或同一本多一頁。
- B 多寫、但目前沒有程式讀的兩份資料（放在 `window.TV_EGG[地點]`）：
  - `diary`：回家日記，每隻 2 句（`{p}` 換地名）。現在 `tvDiaryOf()` 遇到出國地點會用 `abroad` 那幾句，要讀這份需要改 `js/traveldata.js` 第 320 行。
  - `memo`：擺在房間的土產，娃娃偶爾說的回憶（LINK-04「娃娃偶爾對展示物發出回憶對話」），需要新的接口。

## H-04　跨遊戲獎勵（P2-B，之後）

LINK-05 要「帳號映射、獎勵 ID、可信達成憑證、領取狀態」。小窩已經有 `S.earn.wu`（連的蛋蛋島帳號 id）和第二個 Firebase app。
B 的建議（還沒做、等 P2-B）：獎勵紀錄放在蛋蛋島的 plush-crush 專案，例如 `grants/{uid}` = `{ 獎勵ID: {from, t, got: {nest: 時間}} }`，
達成條件從伺服器上的蛋蛋島存檔（`saves/{uid}` 的星星）判斷，不信任客戶端傳的數字；小窩那邊領取時寫 `got.nest`，重試不會重複入帳。
Firestore 規則要改（plush-crush 是蛋蛋島的專案，規則由 B 寫，使用者在主控台發布）；小窩端的領取程式在 A 的 `js/wallet.js` 附近，到時候再對接。

## H-05　小窩家具數量（A 做 CL-01 時順便核對）

B 只讀程式（main `1c5ad5b`，不含 `js/season.js`）數到：FURN 裡非土產的家具 **75 件**（含 3 件集齊獎勵、8 件專屬），
土產 16 件，旅行地點 12 個（4 個國內 + 8 個出國）。PDF 附錄寫家具 78 件。差 3 件，可能是算法不同，請 A 的 CL-01 以實際 id 對照為準。

## H-06　已經被 B 用掉的名字（請 A 避開）

- 全域：`EGM_C`、`EGM_FURN`、`EGM_SV`、`EGM_TRIP`、`egmStarD`、`egmMoonD`、`egmEgg`、`window.TV_EGG`；
  第二批加 `EGM_DC`、`EGM_DINO_SV`、`egmFernF`、`egmFernP`、`egmFoot`、`egmDinoEggP`、`egmRainCloud`、`egmRock`
- FURN id：`egm_moonlamp`、`tvs_moonmodel`、`tvs_moonbadge`；第二批 `egm_dinoshelf`、`tvs_dinoeggmodel`、`tvs_footfossil`
- 土產 id：`moonmodel`、`moonbadge`、`dinoeggmodel`、`footfossil`；旅行地點 id：`moonisle`、`dinovalley`
- 之後聯名的 id 一律用 `egm_` / `EGM` 開頭。

---

### 交接紀錄的更新方式

B 每次有新的交接事項就在上面表格加一行、下面加一節，舊的不刪；A 處理完請使用者告訴 B，B 把狀態改成「A 已完成（commit）」。
