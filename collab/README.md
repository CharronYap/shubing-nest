# collab/：蛋蛋島 × 小窩 聯名工作區（Claude B）

這個資料夾**不會被小窩載入**（index.html 的 NEST_JS 沒有它），放在這裡的都是待審的草稿、測試和交接資料。
進度看根目錄的 [DEVELOPMENT_PROGRESS_B.md](../DEVELOPMENT_PROGRESS_B.md)。

| 路徑 | 內容 |
|---|---|
| `INVENTORY_EGG_ISLAND.md` | 蛋蛋島盤點：230 關、44 站、素材、衣櫃、12 個候選主題對照 |
| `HANDOFF_B_TO_A.md` | 需要 Claude A 配合的事（請使用者轉交） |
| `nest/collab-moon.js` | 第一批月亮島四件樣品：夜燈（家具）、小模型、徽章（土產）、旅行地點（三張明信片和所有台詞） |
| `nest/collab-dino.js` | 第二批恐龍谷四件樣品：展示架（家具）、龍龍蛋模型、腳印化石（土產）、旅行地點（三張明信片和所有台詞） |
| `nest/collab-honey.js` | 第三批蜂蜜森林四件樣品：蜂巢燈（家具，第 145 關過關送）、蜂蜜罐、蜂蜜森林遊戲盒（土產）、旅行地點 |
| `nest/collab-bread.js` | 第四批麵包店四件樣品：麵包窯（廚房家具，第 190 關過關送）、麵包磁鐵、麵包店食譜卡（土產）、旅行地點 |
| `nest/collab-library.js` | 第五批圖書館四件樣品：閱讀椅（可以坐，第 185 關過關送）、書堆書擋、圖書館借書卡（土產）、旅行地點 |
| `nest/collab-art.js` | 第六批美術教室四件樣品：畫架（第 195 關過關送）、蠟筆盒、娃娃畫作（土產）、旅行地點 |
| `nest/collab-aqua.js` | 第七批水族館四件樣品：水母燈（第 170 關過關送）、海洋小模型、水族館紀念票（土產）、旅行地點 |
| `nest/collab-hook-furn.js`、`nest/collab-hook-trip.js` | 接進小窩的寫法（草稿，A 接）；trip 裡有蛋蛋島分類（tier 5）和船票 |
| `nest/collab-grant.js` | 過關送家具：小窩讀蛋蛋島存檔的星星、發家具（ES module 草稿，A 接） |
| `egg-island/collab-b-nest.bundle` | 蛋蛋島聯名分支的備份（已推到 BONK520/shubing 的 `claude/collab-b-nest-1128`；月亮修正已另外上線） |
| `tests/nest_room_mix.cjs` | 小窩真實房間混搭測試（不改小窩檔案，用攔截插入） |
| `tests/egg_closet_collab.cjs` | 蛋蛋島衣櫃聯名預覽測試 |
| `tests/egg_nest_gift.cjs` | 蛋蛋島開始卡「過關送薯餅小窩」那一行（只有 ?collab=1 的 175、210 關有） |
| `tests/grant_logic.test.mjs` | 過關送家具的單元測試（node 直接跑） |
| `tests/egg_brand.cjs` | 蛋蛋島品牌標語（封面、載入、好友）預覽 |
| `tests/egg_closet_unlock.cjs` | 蛋蛋島衣櫃聯名 3 件的解鎖（新存檔都鎖、打到第 235 關主題和外圈解鎖） |
| `tests/egg_nest_chapter.cjs` | 蛋蛋島第 47 章「薯餅的小窩」：地圖、劇情小卡、第 231 關盤面 |
| `shots/` | 測試截圖 |

## 跑測試

```bash
cd /home/user/shubing-nest && python3 -m http.server 8765
```

```bash
node collab/tests/nest_room_mix.cjs collab/shots
```

蛋蛋島那一個要先在蛋蛋島 repo（分支 `claude/collab-b-nest-1128`）根目錄開 `python3 -m http.server 8766`，再跑：

```bash
node collab/tests/egg_closet_collab.cjs collab/shots
```

## 蛋蛋島的修改

已推到 `BONK520/shubing` 的 `claude/collab-b-nest-1128`（沒有合併、沒有部署）。其中地圖月亮修正（`9119dd4`）使用者同意上線，
2026-11-28 已單獨快轉到預設分支 `claude/sharp-ritchie-ch543o`（`3c9417d`，v=20261128b），GitHub Pages 部署 run #122 成功；
字型修正 2026-11-29 也單獨上線（`8238574`，v=20261129a，run #123 成功）。
備份套用方式，在蛋蛋島 repo 裡：

```bash
git fetch /path/to/shubing-nest/collab/egg-island/collab-b-nest.bundle claude/collab-b-nest-1128:claude/collab-b-nest-1128
```
