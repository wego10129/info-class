# info-class 專案規則

## 這是什麼
國小資訊課練習遊戲網站（GitHub Pages）。使用者：三～六年級學生、資訊老師。
網址：https://wego10129.github.io/info-class/

## 共用開發手冊（開工前先讀）
所有專案共用一份「工具開發手冊」：https://github.com/wego10129/dev-handbook（`工具開發手冊.md`）。
- 開工前先讀，特別是第三節「UI 預設」和第九節「靜態網頁的做法與踩過的坑」，直接做進去，不用等老師提醒。
- 讀不到時（repo 沒有加進這次工作階段），先用 add_repo 加入 wego10129/dev-handbook；還是不行就告訴老師。
- 收工時，換一個工具也用得到的新經驗補進手冊（另開 PR）；只跟這個專案有關的細節留在這個 repo 的 handoff。

## 絕對規則
- 不用框架：純 HTML/CSS/JS，共用程式用一般 <script src>，不用 ES modules 和 fetch()（教師下載版要能從檔案直接開）。
- 最低支援 Safari 16（iPad 第 5 代）與 Win11 Chrome。
- download/ 由 GitHub Actions 自動產生，不要手動修改。
- 不放任何學生資料（名單、帳號密碼）。
- 學校環境（老師口述）：資通安全法 D 級，校內網路不能架伺服器（NAS 除外）；學生電腦的紀錄每週課後還原。所以不做需要伺服器的功能，紀錄不跨週，鼓勵語只講當堂課的事。
- 舊網址與網址參數不可失效，規格見 docs/url-contract.md。
- 圖片、音效放 assets/，不要用 base64 嵌進 HTML。
- 畫面文字一律繁體中文，用詞要讓三年級學生看得懂。

## 資料夾

### 目前結構（2026-12-08 分類）
```
info-class/
├ index.html、typing.html   入口頁（首頁、中英文打字修練分類頁）
├ site.css                  共用樣式
├ teacher/                  教師設定頁
├ games/                    學生遊戲頁
├ data/                     題庫與關卡清單
├ assets/                   圖片、音效
├ docs/                     規格與紀錄，開工前先讀 docs/handoff.md
├ tools/                    開發用工具（網站不會用到），例：record-previews.js 錄「看玩法」影片
└ 舊網址的轉頁小檔          typing-ninja.html 等 13 個，見下面
```

- 入口頁
  - index.html：網站首頁，連到「重要按鍵練習」和「中英文打字修練」
  - typing.html：中英文打字修練的分類頁，連到英文打字、標點符號、重要語詞、打字運動會、字母探險迷宮
- teacher/ 教師設定頁（老師勾選內容，產生給學生的網址）
  - keyboard.html：重要按鍵練習 → 學生頁 games/weekly-keys/keyboard-w1～w3.html、games/ninja/keyboard-hero.html
  - typing-setup.html：英文打字 → 學生頁 games/ninja/typing-ninja.html
  - punct-setup.html：標點符號 → 學生頁 games/ninja/punctuation.html
  - words-setup.html：重要語詞訓練 → 學生頁 games/words/words.html
  - levels.html：關卡安排（英文、標點、按鍵三種共用），設定學生網址的 lv 參數
- games/ 學生遊戲頁
  - ninja/：typing-ninja.html（英文打字練習）、punctuation.html（標點符號大挑戰）、keyboard-hero.html（重要按鍵練習）。三檔只差第 2、6 行，改一檔要同步另外兩檔
  - weekly-keys/：keyboard-w1～w3.html，鍵盤小勇士第 1～3 週
  - race/：race.html，打字運動會
  - words/：words.html，重要語詞訓練
  - maze/：maze.html（字母探險迷宮）、art.js（自繪素材）
- data/ 資料檔
  - levels-data.js：關卡清單（window.LEVELS），教師設定頁與 levels.html 共用。裡面的 `setup` 路徑是從 teacher/ 看的
  - words-data.js：重要語詞題庫（window.WBANK），words-setup.html 與 words.html 共用
- tools/ 開發用工具（老師 2026-12-08 同意建立）：record-previews.js 讓電腦自己玩、錄成 assets/previews/*.mp4（關卡選單的「看玩法」影片）。遊戲畫面改版後執行 `node tools/record-previews.js` 重錄
- site.css：共用樣式，入口頁、教師設定頁和 words.html 有用；其他學生遊戲頁的樣式寫在各自的 HTML 裡
- **根目錄的轉頁小檔**：舊網址（學生桌面的捷徑檔、以前發的連結）打開後，自動轉到新位置，`#` 後面的參數一起帶過去。不要刪；新功能不要寫在這些檔案裡。
- 新的學生遊戲放 `games/<名稱>/`，新的設定頁放 `teacher/`；路徑一律用相對路徑（例如 `../../assets/`）。

### 還沒做的搬遷
依 docs/decisions.md 分階段搬遷，尚未建立的資料夾不要自行建立。

- engines/<玩法>/：共用玩法（arcade、weekly-keys），把 games/ninja 三檔、weekly-keys 三檔的重複程式抽出來
- shared/：全站工具（params、storage、ui）
- games/<名稱>/ 拆好引擎後只放設定；獨特功能放同資料夾的 game.js

## 遊戲設計原則（老師 2026-11-12）
新增或修改打字遊戲（流星雨、忍者、打地鼠，以及以後的遊戲）都要符合：
- **速度**：同一個遊戲的隱藏關、加碼關，從新手的速度慢慢變快，最快不可以超過「大師」的速度。
- **補血、防禦型道具**（愛心、飯糰、護盾…）：等場上沒有敵人才出現，讓學生有餘裕去拿。
- **攻擊型道具**（暫停敵人、大絕招）：出現時場上可以有敵人。
- **大絕招**（一次消滅全部）：場上有 2 個以上敵人才出現，否則沒有意義。
- **大絕招一定要有對應的動畫**，而且要有大震動、閃光這類效果（例：打地鼠＝超級大木槌；忍者＝很多手裡劍飛向敵人；流星雨＝魔法師發出光波把流星吹散）。播動畫時遊戲暫停，學生不會在動畫中被扣命。
- **一般的打擊不要震動畫面**（學生看久了會頭暈）；震動只留給大絕招。
- **有道具的關卡**：開始前先用步驟圖說明道具怎麼用（每次都顯示，可以跳過），看完或跳過後倒數 3 秒才開始。

### 設計新遊戲時參考「運動會精神」（老師 2026-12-08，學生試玩回饋）
學生很喜歡打字運動會（覺得比較簡單），原因整理成下面三點。以後做**新遊戲**先想這三點；既有的遊戲不用回頭改。
- **看得到對手**：和自己的紀錄比（時間條逐漸縮短、影子選手），學生清楚看到差多少，不是被敵人追著跑。
- **有新奇的東西可以收集**：達到目標就解鎖新角色、新造型。
- **節奏自己控制**：沒有「落地、敵人靠近」的壓迫感；打錯改對就好、不扣命。
- 遊戲本身的挑戰性還是要有，以上是讓學生願意一直玩的方向。

## 做法
- 改 engines/ 或 shared/ 之前，先列出會受影響的所有遊戲，改完逐一測試。
- 本機測試：直接用 Chrome 開 html 檔，不啟動任何伺服器。
- commit 訊息用繁體中文，寫「做了什麼＋為什麼」。
- 一次只做一件事；沒有先問過，不要順便重構其他檔案。

## 合併到 main（老師 2026-11-09 決定）
main 一更新，學生下次打開網站就是新版本。程式可以用 PR 的「Revert」撤銷，但學生電腦裡的練習紀錄撤銷不回來。

| 修改類型 | 誰合併 |
|---|---|
| 只改文件、註解、說明文字 | Claude 測完直接合併，事後告訴老師 |
| 改遊戲難度、畫面、規則（學生會感覺到） | Claude 測完直接合併，告訴老師改了什麼、怎麼撤銷 |
| 動到 localStorage 鍵名或紀錄格式、網址參數 | **一定先問老師**，老師同意才合併 |

- 每個 PR 只做一件事，合併前用 Chromium 直接開 html 檔測過。
- 有前後關係的 PR，依順序合併。
