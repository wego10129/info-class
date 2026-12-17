# 失敗條件（failure conditions）

每一條都是「什麼情況算錯」，而且有一個小檢查能自動判斷。GitHub Actions（`.github/workflows/failure-conditions.yml`）在每次推送和每個 PR 都會跑全部檢查。info-class 以**桌上型電腦（Win11 Chrome）**為主，所以版面檢查用桌機尺寸。

- 本機執行：`npm i --no-save playwright && npx playwright install chromium && node checks/run-all.js`（Chromium 不在預設位置時設 `CHROMIUM_PATH`）。
- 單跑一條：`node checks/FC-I1-old-url-stubs.js`。
- 格式：`- [通用/專案] 條件｜檢查檔案位置｜日期｜起因`。「通用」＝其他專案也用得到；「專案」＝只適用這個專案。
- 每次修 bug 都要新增一條（見 `CLAUDE.md`）；這個 bug 已經有條件卻沒擋下，就改好那個檢查，不要重複新增。

## 條件

- [專案] **FC-I1** 舊網址不能失效：根目錄 13 個轉頁小檔都要在，用 `location.replace(目標 + location.search + location.hash)` 帶著參數轉頁，目標檔案要存在｜`checks/FC-I1-old-url-stubs.js`｜2026-12-17｜資料夾分類（PR #78）後，學生桌面的捷徑檔改不了；`docs/url-contract.md` 規定舊網址、`#` 參數不可失效
- [專案] **FC-I2** 網頁不能用 ES modules（`type="module"`、`import`／`export`）和 `fetch()`｜`checks/FC-I2-no-modules-no-fetch.js`｜2026-12-17｜教師下載版要能從檔案（file://）直接打開，這兩者在 file:// 會被瀏覽器擋掉（CLAUDE.md「絕對規則」）
- [專案] **FC-I3** 打字忍者三檔（`typing-ninja`、`punctuation`、`keyboard-hero`）除了第 2、6 行外要完全一致｜`checks/FC-I3-ninja-three-files-in-sync.js`｜2026-12-17｜CLAUDE.md 記載「三檔只差第 2、6 行，改一檔要同步另外兩檔」；改一檔漏了另外兩檔，學生看到的玩法會不一致（例：PR #73 的暫停跳關、Tab 問題要三檔一起修）
- [通用] **FC-I4** 桌機 1366×768、1280×720、1920×1080 每個頁面都不能出現橫向捲動｜`checks/FC-I4-desktop-no-hscroll.js`｜2026-12-17｜資訊教室以桌機為主，橫向捲軸代表有東西被擠出畫面（例：PR #96 關卡選單版型、PR #91 教師設定頁排版）
- [通用] **FC-I5** 每個 `<dialog>`（小問號說明視窗）都要有看得到、至少 32px 的關閉鈕（`.x`／`aria-label="關閉"`），按下去要真的關掉，視窗不能超出螢幕｜`checks/FC-I5-dialog-has-close.js`｜2026-12-17｜共用手冊要求彈跳視窗要有 ×；沒有關閉鈕學生和老師會卡在視窗裡
