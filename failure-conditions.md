# 失敗條件（failure conditions）

每一條都是「什麼情況算錯」，而且有一個小檢查能自動判斷。GitHub Actions（`.github/workflows/failure-conditions.yml`）在每次推送和每個 PR 都會跑全部檢查。info-class 以**桌上型電腦（Win11 Chrome）**為主，所以版面檢查用桌機尺寸。

- 本機執行：`npm i --no-save playwright && npx playwright install chromium && node checks/run-all.js`（Chromium 不在預設位置時設 `CHROMIUM_PATH`）。
- 單跑一條：`node checks/FC-I1-old-url-stubs.js`。
- 格式：`- [通用/專案] 條件｜檢查檔案位置｜日期｜起因`。「通用」＝其他專案也用得到；「專案」＝只適用這個專案。
- 每次修 bug 都要新增一條（見 `CLAUDE.md`）；這個 bug 已經有條件卻沒擋下，就改好那個檢查，不要重複新增。

## 條件

- [專案] **FC-I1** 舊網址不能失效：根目錄 13 個轉頁小檔都要在，用 `location.replace(目標 + location.search + location.hash)` 帶著參數轉頁，目標檔案要存在｜`checks/FC-I1-old-url-stubs.js`｜2026-12-17｜資料夾分類（PR #78）後，學生桌面的捷徑檔改不了；`docs/url-contract.md` 規定舊網址、`#` 參數不可失效
- [專案] **FC-I2** 網頁不能用 ES modules（`type="module"`、`import`／`export`）和 `fetch()`｜`checks/FC-I2-no-modules-no-fetch.js`｜2026-12-17｜教師下載版要能從檔案（file://）直接打開，這兩者在 file:// 會被瀏覽器擋掉（CLAUDE.md「絕對規則」）
- [專案] **FC-I3** 打字忍者四檔（`typing-ninja`、`punctuation`、`keyboard-hero`、`zhuyin`）除了第 2、6 行外要完全一致｜`checks/FC-I3-ninja-three-files-in-sync.js`｜2026-12-17｜CLAUDE.md 記載「三檔只差第 2、6 行，改一檔要同步另外兩檔」；改一檔漏了另外兩檔，三種練習的行為就會不一致
- [通用] **FC-I4** 桌機 1366×768、1280×720、1920×1080 每個頁面都不能出現橫向捲動｜`checks/FC-I4-desktop-no-hscroll.js`｜2026-12-17｜資訊教室以桌機為主，橫向捲軸代表有東西被擠出畫面；先前版面已多次調整（排版類 PR 如 #90、#91、#96），這條防止之後改版又溢出
- [通用] **FC-I5** 每個 `<dialog>`（小問號說明視窗）都要有看得到、至少 32px 的關閉鈕（`.x`／`aria-label="關閉"`），按下去要真的關掉，視窗不能超出螢幕｜`checks/FC-I5-dialog-has-close.js`｜2026-12-17｜共用手冊要求彈跳視窗要有 ×；沒有關閉鈕學生和老師會卡在視窗裡
- [專案] **FC-I6** 每個遊戲（打字四檔、運動會、煙火、迷宮、重要語詞、每週鍵盤三頁）電腦照正常速度玩，都要玩得到結果畫面、不能有程式錯誤，紀錄要存得住（重新整理後還在）；放著不動也要能結束｜`checks/FC-I6-play-through.js`（共用工具 `checks/play.js`）｜2026-12-25｜寒假前健檢：以前只檢查頁面打不打得開，沒有真的玩完過
- [專案] **FC-I7** 注音打字：41 個鍵都對得到；題目只用老師選到的注音，拼得出音時不能出現不是音的組合；聲調要排在注音右邊（直式）；1366×640、1280×600 四排鍵盤要完整看得到；老師沒選關卡時不能發給學生；彩蛋和「再試一次」畫面按錯鍵不能被當成亂敲（打敵人時亂敲仍要擋）；題庫不能有容易起鬨的音；快速選要照課本 0-1～0-6；玩過 2-3 後第二關卡片標題不能變｜`checks/FC-I7-zhuyin.js`｜2026-12-28｜新做注音打字時，三個鍵加聲調的題目被共用樣式蓋成橫排、聲調掉到下面；另外夥伴絕招存滿後按 ↑ 會被當成亂敲（由 FC-I6 的「帶夥伴」各局擋下）；2026-12-28 交叉測試再補：彩蛋快打會跳出亂敲警告、題庫殘留 2 個諧音；老師截圖發現第二關卡片標題變成「2-3・加上聲調」
