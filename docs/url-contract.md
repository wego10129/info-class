# 網址規格（URL contract）

舊網址與網址參數不可失效。這份文件記錄每個頁面目前接受哪些參數、教師設定頁怎麼產生連結、用了哪些瀏覽器儲存鍵名。
搬遷或改版時，以這份為準逐項檢查；有改動要先更新這份文件。

整理日期：2026-11-08（依 main 分支 commit 10abc9b 的程式碼逐頁讀出）

## 檔案位置（2026-12-08 資料夾分類）

下面各節的檔名是**舊網址**（根目錄），現在都是轉頁小檔，打開後自動轉到新位置，`?` 和 `#` 後面的內容一起帶過去。
localStorage、sessionStorage 是依網站（`wego10129.github.io`）分開存的，跟檔案在哪個資料夾無關，所以搬家後學生紀錄、老師暫存的表單都還在。

| 舊網址（轉頁小檔） | 新位置 |
|---|---|
| keyboard.html、typing-setup.html、punct-setup.html、words-setup.html、levels.html | `teacher/` 同檔名 |
| typing-ninja.html、punctuation.html、keyboard-hero.html | `games/ninja/` 同檔名 |
| keyboard-w1.html、keyboard-w2.html、keyboard-w3.html | `games/weekly-keys/` 同檔名 |
| race.html | `games/race/race.html` |
| words.html | `games/words/words.html` |
| （新頁面，沒有舊網址） | `games/maze/maze.html`、`games/maze/art.js`；`games/ninja/zhuyin.html`、`teacher/zhuyin-setup.html`、`teacher/zhuyin-keytest.html`（2026-12-28） |
| levels-data.js、words-data.js（不是網頁，沒有轉頁檔） | `data/` 同檔名 |

- 教師設定頁新產生的學生網址、捷徑檔，直接指向新位置。
- 舊的捷徑檔、舊連結經過轉頁小檔，一樣能用。**轉頁小檔不可以刪。**
- index.html、typing.html、site.css 留在根目錄。

## 通則

- **參數都放在 `#` 後面，不是 `?` 後面。** 例：`typing-ninja.html#keys=asdf&end=11:50`。
  程式用 `new URLSearchParams(location.hash…)` 讀；放在 `?` 後面的參數不會被讀到。
- 參數值依 URL 編碼。中文、全形標點、按鍵符號在網址裡會變成 `%E4%B8%AD…` 這種樣子，這是正常的。
- 老師發給學生的連結有三種形式，都要能繼續用：
  1. 直接貼連結
  2. 「下載捷徑檔」：設定頁下載一個小 `.html` 檔，檔案裡寫死完整網址，打開後自動跳轉。**學生桌面上的捷徑檔改不了，所以舊網址一定要保留。**
  3. 「老師示範」按鈕：同一個連結再加上 `demo=1`
- 班級座號碼（學生簽到用）：5 位數字＝年級 1 碼＋班級 2 碼＋座號 2 碼。`classes`、`seats` 參數決定班級、座號可以填的上限。
- 儲存：
  - **localStorage**＝學生的練習紀錄，關掉瀏覽器還在。**鍵名不能改**，改了學生的紀錄就會消失。
  - **sessionStorage**＝教師設定頁暫存的表單，關掉分頁就清掉。改名不會讓學生的紀錄消失，但老師在「關卡安排」和設定頁之間來回時，剛填的表單可能會不見。

---

## 一、入口頁

### index.html
- `<title>`：資訊課練習遊戲
- 網址參數：沒有
- 儲存：沒有
- 說明：網站首頁，連到 keyboard.html、typing.html。頁面上有一行說明：「老師示範：在遊戲網址後面加上 #demo」。

### typing.html
- `<title>`：中英文打字修練
- 網址參數：沒有
- 儲存：沒有
- 說明：分類頁，連到 typing-setup.html、typing-ninja.html、punct-setup.html、punctuation.html、words-setup.html、race.html（2026-12-01 新增）、zhuyin-setup.html（2026-12-28，取代「中文打字」灰卡）。

---

## 二、學生遊戲頁：打字忍者共用玩法（4 頁）

`typing-ninja.html`、`punctuation.html`、`keyboard-hero.html`、`zhuyin.html`（2026-12-28 新增）四個檔案的內容**只差兩行**：`<html data-kind="…">` 和 `<title>`。程式依照 `data-kind` 決定主題，網址參數的讀法完全一樣，所以寫在一起。

| 檔案 | `<title>` | data-kind | 教師設定頁 | localStorage 前綴 |
|---|---|---|---|---|
| typing-ninja.html | 英文打字練習 | `en` | typing-setup.html | `ninjatype1_` |
| punctuation.html | 標點符號大挑戰 | `punc` | punct-setup.html | `punctype1_` |
| keyboard-hero.html | 重要按鍵練習 | `key` | keyboard.html | `kbkey1_` |
| zhuyin.html | 注音打字 | `zy` | zhuyin-setup.html | `zhuyintype1_` |

### 網址參數

| 參數 | 值 | 意思 | 沒給時 |
|---|---|---|---|
| `keys` | 字母／符號串 | 要練習的字母、標點或按鍵。英文會先轉成小寫；不在這個主題裡的字元會丟掉；重複的只留一個。**去掉之後至少要剩 2 個才算數。** 算數的話，就變成「單頁練習」：只有這一組練習，不顯示回上頁、回目錄、換練習範圍。 | 學生自己從預設的幾組裡選（見下面「預設組別」），畫面上有回上頁、回目錄 |
| `lv` | 例 `l1,m.brave` | 只開放哪些關卡，用逗號（或空白）分開。寫 `關卡代號.起始級` 的話，一進去就能玩到那一級，比它低的級數也打開，比它高的照常過關才開。關卡代號和級數見下表；看不懂的代號直接略過。 | 全部關卡依序解鎖。英文例外：「字母打地鼠 `w`」「打字忍者 `n`」預設不開 |
| `l3` | `ninja` | **舊連結用**（只對英文有效）：沒有 `lv` 時，用打字忍者取代字母流星雨。設定頁現在不會產生這個參數。 | 英文預設開流星雨、不開忍者 |
| `goal` | 文字（最多 20 字） | 老師填的「本次練習的目標」，同時當作網頁標題和這一組練習的名稱 | 名稱顯示「老師指定」 |
| `name` | 文字 | **舊連結用**，和 `goal` 一樣。同時有兩個的話，用 `goal`。 | — |
| `end` | `HH:MM`（例 `11:50`） | 領取獎狀的時間。到了這個時間，關卡選單出現「領取獎狀」按鈕。格式不對就當作沒給。 | 全部通關才能領（2026-11-09 起；以前是 `11:50`）。英文 2026-12-08 起改成「練習關完成＋任選一個遊戲勇者以上通關」，見本節後面 |
| `classes` | 數字 | 班級可以填到幾班，最大 30 | 20 |
| `seats` | 數字 | 座號可以填到幾號，最大 60 | 40 |
| `nm` | `1` | 簽到時可以輸入名字，獎狀印「三年一班 王小明」 | 不能輸入名字，獎狀印「三年一班 1 號」 |
| `demo` | 任何值（設定頁給 `1`），或只寫 `#demo` | 老師示範模式：全部關卡打開，紀錄不保存 | 一般學生模式 |

**關卡代號（`lv`），同 levels-data.js：**

| 主題 | 關卡代號 | 有起始級的關卡 |
|---|---|---|
| 英文 `en` | `l1` 單一字母、`l2` 字母組合、`w` 字母打地鼠（2026-11-10 新增）、`m` 字母流星雨、`n` 打字忍者、`race` 影子賽車、`hurdle` 打字運動會・跨欄賽跑（2026-12-01 新增，預設不開；卡片按下去開 race.html）、`maze` 字母探險迷宮（2026-12-08 新增，預設不開；練習關完成後打開；卡片按下去開 games/maze/maze.html，帶 keys、from=en）、`fireworks` 世界煙火大會（2026-12-22 新增，預設不開；練習關完成後打開；卡片按下去開 games/fireworks/fireworks.html，帶 keys、from=en）、`gulu` 咕嚕小隊（2026-12-30 新增，預設不開；練習關完成後打開；卡片按下去開 games/gulu/gulu.html，帶 keys、from=en，但題目不看 keys） | `w`、`m`、`n`、`race` |
| 標點 `punc` | `l1` 單一符號、`l2` 譜面分歧、`n` 標點忍者、`boss` 魔王戰 | `n` |
| 按鍵 `key` | `l1` 單一按鍵、`l2` 鍵盤偵探、`n` 病毒來襲 | `n` |
| 注音 `zy`（2026-12-28 新增） | `l1` 單一注音、`l2` 拼拼看、`w` 注音打地鼠、`m` 注音流星雨、`n` 注音忍者、`race` 影子賽車。**預設全部不開**，設定頁一定會給 `lv`（老師沒選關卡時不能產生網址） | `w`、`m`、`n`、`race` |

級數代號：`novice`、`brave`、`master`（畫面上叫新手／勇者／大師，各主題名稱不同；字母打地鼠 2026-11-10 起叫打擊新手／打擊高手／打擊大師，代號不變）。從 `novice` 開始的話，設定頁產生的網址不寫級數。

**預設組別（沒有 `keys` 時學生自己選）：**
- 英文：`mid` 中排 asdfghjkl、`top` 上排 qwertyuiop、`bot` 下排 zxcvbnm
- 標點：`basic` 基本 ，。？！、`adv` 進階 、；：、`all` 全部 ，。、；：？！
- 注音：依手指分組，只有直接打開 zhuyin.html（沒有 `keys`）才看得到；學生平常都用老師給的網址
- 按鍵：`left` 左側鍵 ⎋⇥⇪⇧␣、`right` 右側鍵 ⌫⌦⏎↑↓←→、`all` 全部

**注音的 `keys`：** 直接寫注音和聲調，共 41 個：ㄅ～ㄦ 37 個＋`ˊˇˋ˙`（一聲不寫進 `keys`；2026-12-28 起，兩個注音以上、沒有聲調記號的題目，學生最後要按空白鍵，網址不用改）。設定頁依 ㄅㄆㄇ…ㄦˊˇˋ˙ 的順序排。

**按鍵符號（keyboard-hero.html 的 `keys`）：**
⎋＝Esc、⇥＝Tab、⇪＝Caps Lock、⇧＝Shift、␣＝空白鍵、⌫＝Backspace、⌦＝Delete、⏎＝Enter、↑↓←→＝方向鍵

### 哪個設定頁產生、範例網址

設定頁一定會給 `keys`。`end` 平常會給，老師勾「全部關卡都過關才能領獎狀」時不給。`lv`、`goal`、`classes`（不是 20 才給）、`seats`（不是 40 才給）、`nm`、`demo` 有需要才給。
`lv` 的值是在 levels.html 選好的，暫存在 sessionStorage，回到設定頁時加進網址。

- typing-setup.html → typing-ninja.html
  - `https://wego10129.github.io/info-class/typing-ninja.html#keys=asdfghjkl&end=11%3A50`
  - 有關卡安排、目標、名字：`https://wego10129.github.io/info-class/typing-ninja.html#keys=asdfghjkl&lv=l1%2Cm.brave&goal=%E4%B8%AD%E6%8E%92%E7%B7%B4%E7%BF%92&end=11%3A50&nm=1`
- punct-setup.html → punctuation.html
  - `https://wego10129.github.io/info-class/punctuation.html#keys=%EF%BC%8C%E3%80%82%EF%BC%9F%EF%BC%81&end=11%3A50`（keys＝，。？！）
- keyboard.html → keyboard-hero.html
  - `https://wego10129.github.io/info-class/keyboard-hero.html#keys=%E2%8E%8B%E2%87%A5%E2%87%AA%E2%87%A7%E2%90%A3&end=11%3A50&classes=12`（keys＝⎋⇥⇪⇧␣，12 班）

- zhuyin-setup.html → zhuyin.html
  - `https://wego10129.github.io/info-class/games/ninja/zhuyin.html#keys=ㄐㄑㄒㄧㄨㄩ&lv=l1,l2,m&end=11:50`（實際網址會編碼）

### localStorage 鍵名（`前綴` 依上面的表：`ninjatype1_`／`punctype1_`／`kbkey1_`／`zhuyintype1_`）

| 鍵名 | 內容 |
|---|---|
| `前綴` + 組別代號（例 `ninjatype1_mid`、`punctype1_basic`、`kbkey1_left`） | 學生自己選組別時，這一組的練習紀錄 |
| `前綴` + `cus_` + keys（例 `ninjatype1_cus_asdfghjkl`） | 網址有 `keys` 時，這組字母的紀錄。**keys 依網址裡的順序**（只去掉重複）。設定頁永遠依固定順序排：英文依鍵盤 qwerty→asdf→zxcv，標點依 ，。、；：？！，按鍵依 ⎋⇥⇪⇧␣⌫⌦⏎↑↓←→。同樣的字母換了順序，就會被當成另一組紀錄。 |
| `前綴` + `sess` | 簽到資料（班級座號碼、名字、輸入法檢測過了沒、正在練哪一組），關掉再打開時接著練 |

注音打字的歷次紀錄（`hist` 每一筆，2026-12-28 起，只加欄位、鍵名不變；舊紀錄沒有這些欄位照樣能讀）：`k`＝平均每個鍵幾秒（第三～四關）、`win`＝那一局有沒有過關、`t`＝第一、二關全部打完幾秒、`sec`＝打地鼠敲滿目標隻數花幾秒（過關才有）。打地鼠每一級另存 `bestT`＝最快幾秒（和 `best` 最高分並存）。第二關的小關數由選到的注音決定（1～3 個），`l2s` 仍是 a、b、c 三格，沒有的小關就空著。

| `zhuyintype1_mates`（2026-12-28，只有注音） | 夥伴：`{got:[夥伴代號…], pick:上次帶的夥伴, eggs:彩蛋加入過幾位（1 位為上限）, nPick:上次派的忍者, nEgg:桃櫻加入了沒（1＝加入）}`（`nPick`、`nEgg` 是 2026-12-31 加的選填欄位，沒有也能讀）。每一組注音共用。`got` 只看彩蛋：`goo` 咕嚕、`horn` 角角（舊紀錄的 `shadow` 影丸會略過，不佔彩蛋名額）；課本主角 `ya` 芽芽、`pao` 泡泡、`liang` 亮亮、`ke` 殼殼、`spike` 刺刺、`tuan` 糰糰依網址 `keys` 自動加入，不看紀錄。注音忍者另外派影丸小隊：`shadow` 影丸、`red` 紅丸、`flash` 黃閃、`wind` 蒼風、`leaf` 翠葉、`moon` 銀月依 `keys` 自動加入，`sakura` 桃櫻看 `nEgg` |

- 示範模式不讀也不寫這些鍵。
- 老師面板的「清除這台電腦的紀錄」：刪掉所有用這個主題前綴開頭的鍵。

### 已確認（老師 2026-11-08）
- **名字可以存在學生電腦的 localStorage**（`前綴sess`），這樣學生不小心關掉網頁，紀錄也不會全部消失。名字**不可以**存到 GitHub 或任何公開網頁。
  - 已改正：`nm=1` 那一行的程式註解（2026-11-08）。

### `end` 沒給的時候（2026-11-09 起）
- 每個有開的關卡都過關，關卡選單才出現「領取獎狀」按鈕，也會自動跳出獎狀。「過關」的算法見 docs/decisions.md。
- 改以前：沒給 `end` 時，11:50 起就能領。
- 老師在設定頁勾「全部關卡都過關才能領獎狀」時，產生的連結就不帶 `end`。

---

## 三、學生遊戲頁：鍵盤小勇士（舊版，3 頁）

`keyboard-w1.html`、`keyboard-w2.html`、`keyboard-w3.html` 三個檔案只差 `<title>` 和程式裡的 `VERSION` 那一行。

| 檔案 | `<title>` | VERSION.id |
|---|---|---|
| keyboard-w1.html | 鍵盤小勇士（第 1 週・左側鍵） | `w1` |
| keyboard-w2.html | 鍵盤小勇士（第 2 週・右側鍵） | `w2` |
| keyboard-w3.html | 鍵盤小勇士（第 3 週・混合練習） | `w3` |

### 網址參數（這三頁不是用 key=value，而是**整個 hash 剛好等於**某個字）

| 寫法 | 意思 | 沒給時 |
|---|---|---|
| `#demo` | 老師示範模式：全部打開，紀錄不保存 | 一般模式 |
| `#student` | 發給學生的單頁練習：隱藏「回上頁／回目錄」 | 有回上頁、回目錄 |
| （不是參數）**檔名含「示範」** | 也會進入示範模式，而且一直保持示範模式 | — |

### 哪個設定頁產生、範例網址
- 沒有設定頁會產生這三頁的參數。keyboard.html 的「舊版：第 1～3 週網頁」區塊只放了不帶參數的一般連結：
  - `https://wego10129.github.io/info-class/keyboard-w1.html`
- 頁面說明寫「已經發給學生的舊連結還可以用」，所以這三個網址要保留。

### localStorage 鍵名
| 鍵名 | 內容 |
|---|---|
| `kbhero6_w1`、`kbhero6_w2`、`kbhero6_w3` | 各週的練習進度 |

- 老師的「清除這台電腦的紀錄」：把這一週的鍵重設成空白紀錄。程式註解寫明，示範模式中按也會清掉。

### 已確認（老師 2026-11-08）
- **`#student`、`#demo` 都要繼續支援。**
- **紀錄存在 localStorage，關掉瀏覽器還在**，這樣學生不小心關掉也不會不見。只有電腦還原（或老師按清除）時才會刪掉。
  - 已改正：「進度（只存這個分頁；關掉分頁就清空）」這段程式註解（2026-11-08）。
- 待辦（新功能，不在第 0 階段做）：這三頁也要比照其他遊戲，**先在教師設定頁設定**（例如班級座號範圍），再產生學生連結或下載捷徑檔來派發。
  - 現在的 keyboard.html 沒有產生 `#student` 的地方。程式註解提到的「給學生的連結」在現在的程式裡找不到。

---

## 四、學生遊戲頁：重要語詞訓練

### words.html
- `<title>`：重要語詞訓練（有 `goal` 時改成「目標・重要語詞訓練」）

### 網址參數

| 參數 | 值 | 意思 | 沒給時 |
|---|---|---|---|
| `sets` | 逗號分開，例 `num,city` | 題庫：`num` 國字數字（小寫）、`big` 國字數字（大寫）、`city` 台灣縣市、`addr` 學校地址。看不懂的代號，或沒有題目的題庫，會略過；順序固定為 num→big→city→addr。**有給 `sets`＝從設定頁打開**，會隱藏麵包屑和「回上頁」。 | `num,city`，有回上頁 |
| `addr` | 用 `\|` 分開，例 `臺北市\|大安區` | 學校地址的題目。每題最多 30 字，最多 12 題。 | 沒有地址題（`sets` 有寫 `addr` 也會被略過） |
| `tw` | （舊連結用） | 已不再有作用（2026-11-08）：不論有沒有 `tw`，一律要打「臺」。改以前：`tw=0`＝一定要打「臺」，沒給＝都算對 | 一律要打「臺」 |
| `goal` | 文字（最多 20 字） | 練習目標，當作網頁標題 | 標題「重要語詞訓練」 |
| `end` | `HH:MM` | 領取獎狀的時間 | 每個題庫的第二關都拿到 1 顆星以上才能領（2026-11-09 起；以前是隨時可以領） |
| `classes` | 數字 1～30 | 班級可以填到幾班 | 20 |
| `seats` | 數字 1～60 | 座號可以填到幾號 | 40 |
| `nm` | `1` | 簽到時可以輸入名字 | 不能輸入名字 |
| `demo` | 任何值 | 老師示範模式，紀錄不保存 | 一般模式 |

### 哪個設定頁產生、範例網址
- words-setup.html → words.html。設定頁一定會給 `sets`；`end` 平常會給，老師勾「全部題庫都過關才能領獎狀」時不給；`addr`（有選地址才給）、`tw=0`（取消「台、臺都算對」才給）、`goal`、`classes`、`seats`、`nm`、`demo` 有需要才給。
  - `https://wego10129.github.io/info-class/words.html#sets=num%2Ccity&end=11%3A50`
  - 有地址、台臺分開算（地址只是示意）：`https://wego10129.github.io/info-class/words.html#sets=num%2Caddr&addr=%E8%87%BA%E5%8C%97%E5%B8%82%7C%E5%A4%A7%E5%AE%89%E5%8D%80&tw=0&end=11%3A50`

### localStorage 鍵名（前綴 `words1_`）
| 鍵名 | 內容 |
|---|---|
| `words1_num`、`words1_big`、`words1_city` | 各題庫的練習紀錄 |
| `words1_addr_` + 地址題目用 `\|` 接起來的前 60 個字 | 地址題的紀錄（不同學校的地址分開記） |
| `words1_sess` | 簽到的班級座號碼和名字（2026-11-09 起也存名字；以前只存號碼） |

- 示範模式不寫入紀錄。

### 已完成（2026-11-08）
- **`tw`（台／臺）：一律要打正式寫法「臺」**，「台」不算對。設定頁拿掉「台、臺都算對」的勾選。
  - 改以前：沒給 `tw`，或 `tw` 不是 `0`＝「台」「臺」都算對；`tw=0`＝一定要打「臺」。設定頁的勾選預設是勾的。
  - 改了以後：不論網址有沒有 `tw`，都一定要打「臺」。舊連結裡的 `tw=0` 照樣可以開，結果相同；沒有 `tw` 的舊連結會從「都算對」變成「一定要打臺」，這是老師決定的改動。
  - words.html 開頭的註解、words-data.js 的註解已一起改正。設定頁不再產生 `tw`。

---

## 四之一、學生遊戲頁：打字運動會・跨欄賽跑（2026-12-01 新增）

### race.html
- `<title>`：打字運動會
- 網址參數（放在 `#` 後面）：

| 參數 | 值 | 意思 | 沒給時 |
|---|---|---|---|
| `demo` | 只寫 `#demo`，或 `demo=1` | 老師示範：8 位選手全部打開，成績不保存 | 一般學生模式 |
| `keys` | 英文字母串（2026-12-01 新增） | 題目用的字母（a～z，重複的只留一個，至少 2 個）。題目循序漸進（相鄰 → 左右手同指 → 跳來跳去），用固定亂數種子產生，同一組字母每次都一樣 | 中排 asdfghjkl |
| `t` | `1`／`2`／`3` | 一開始選好哪一條跑道（一題 1／2／3 個字母） | 上次選的 |
| `from` | `en` | 從英文打字的關卡選單來：右上角變成「回到關卡選單」，連回 `typing-ninja.html#`＋原本的參數（去掉 `t`、`from`） | 回到 typing.html |

從 typing-ninja.html 的「打字運動會」卡片進來時，網址是 `race.html#`＋原本全部的參數＋`keys`（目前的字母組）＋`t`＋`from=en`。

- 儲存（localStorage）：鍵名 `syups.race.v1`（新工具依開發手冊加 `syups.` 前綴），內容：
  - `sets.<跑道>`：`plays` 跑過幾次、`runs` 最近 30 次（`ms` 毫秒、`err` 打錯次數、`at` 日期、`mon` 用的選手）、`best` 最快一次（`ms`、`err`、`at`、`mon` 用的選手＝影子的樣子、`splits` 每題完成時的毫秒，給「最快的你」陪跑用）。`mon` 是 2026-12-01 第二版加的，舊紀錄沒有就用這次選的選手
  - `unlocked`：打開的隱藏選手 id；`pick`：選的選手；`set`：選的跑道
  - `gear.<選手 id>`：打開到第幾級獎牌造型（1 銅、2 銀、3 金）；`look.<選手 id>`：正在用第幾級（0 原本～3，沒有＝用最高的一級）。2026-12-08 老師同意新增；打開新版時會用 `runs`、`best` 裡有 `mon` 的成績換算
  - `egg.<選手 id>`：拿到哪幾級彩蛋造型（`2`＝披風、`3`＝披風＋星環；第一次跑完兩個／三個字母的跑道就有，要記錄、平均每字不超過 4 秒）；`cos.<選手 id>`：正在穿哪一級（0 不穿）。2026-12-10 新增，老師同意後才合併。
  - `pack`：目前的題目組（`a`／`b`／`c`，沒有＝`a`）。2026-12-10 新增，老師同意後才合併。
- 題目組：A 組跑道 id 不變；B、C 組在題型前加 `-b`、`-c`（例 `p_asdfghjkl-b2`），題型仍是最後一個字。每一組成績分開記；選手、造型、隱藏選手解鎖不分組。
- 跑道 id：`p_<字母組><題型>`（例 `p_asdfghjkl2`），題型 1／2／3＝一題幾個字母；最後一個字＝題型，解鎖秒數依題型算。第一版（2026-12-01 早上）的 `home1`、`home3`、`k_…` 是舊題目，紀錄留著、仍算解鎖，但畫面不再顯示

---

## 四之二、學生遊戲頁：字母探險迷宮（2026-12-08 新增）

### games/maze/maze.html
- `<title>`：字母探險迷宮
- 網址參數（`#` 後面）：

| 參數 | 值 | 意思 | 沒給時 |
|---|---|---|---|
| `keys` | a～z 的字母串 | 路牌用的字母（重複的只留一個，至少 2 個才算數）；有給時不顯示「選字母」按鈕 | 學生自己選中排 asdfghjkl／上排 qwertyuiop／下排 zxcvbnm（記住上次選的） |
| `demo` | 任何值 | 老師示範：每張地圖都打開、成績不保存（還在製作中的等級不打開） | 一般學生模式 |
| `from` | `en` | 從英文打字的關卡選單來：「回到上一頁」改成「回到關卡選單」，帶回原本的參數 | 回到 typing.html |
| `lv` 等其他參數 | — | 迷宮不讀，只在回到關卡選單時原樣帶回去 | — |

- localStorage 鍵名：`syups.maze.v1`（老師 2026-12-08 同意新增）

```
{ sets: { "<字母>": { "<等級 id>": [ {stars, best, gems, plays}, …每張地圖 ] } }, grp: "mid|top|bot" }
```
  - 等級 id：`grass`（新手・草原）；之後 `forest`、`desert`、`ice`。
  - `stars` 最多拿過幾顆星（0～3），`best` 最快幾毫秒，`gems` 最多撿到幾顆寶石，`plays` 走完幾次。
  - 不存名字、班級座號。
- 入口：typing.html 的卡片（學生自己選字母），或英文打字的關卡安排勾 `maze`（用老師選的字母）。

---

## 四之五、學生頁：影片闖關（2026-12-31 新增）

- games/quiz/quiz.html：`<title>` 影片闖關。沒有 localStorage、sessionStorage，不收集資料。入口：typing.html「學生自己選內容」。

| 參數（`#` 後面） | 值 | 意思 | 沒給時 |
|---|---|---|---|
| `g` | `3`／`4` | 直接進三年級／四年級的題目 | 先選年級 |

---

## 四之三、學生遊戲頁：世界煙火大會（2026-12-22 新增）

### games/fireworks/fireworks.html
- `<title>`：世界煙火大會
- 網址參數（`#` 後面）：

| 參數 | 值 | 意思 | 沒給時 |
|---|---|---|---|
| `keys` | a～z 的字母串 | 題目用的字母（重複的只留一個，至少 2 個才算數），出題方式同打字運動會 | 中排 asdfghjkl |
| `demo` | 任何值 | 老師示範：6 站和衣裝全部打開、成績不保存 | 一般學生模式 |
| `from` | `en` | 從英文打字的關卡選單來：右上角變成「回到打字關卡」，帶回原本的參數 | 回到 typing.html |

- localStorage 鍵名：`syups.fireworks.v1`（老師 2026-12-22 同意新增）
- 單字年級（2026-12-24 新增）：欄位 `grade`（'3'／'4'，沒有就當三年級）；四年級單字的 `runs` 鍵尾端是 `w4`，三年級沿用 `w`。

```
{ done: {<城市 tpe／dxb／lon／nyc／akl／syd>: {<幾個字母 1～5>: 1}},   用幾個字母過關過（解鎖下一站、衣裝）
  medal: {<城市>: 0 銅／1 銀／2 金},   runs: {"<字母>|<城市>|<幾個字母>": {last, best}}（毫秒）,
  pick: <角色 id>,   cos: {<限定角色 id>: 0／1／2}（正在穿哪套）,   len: "1"～"5", shows, mon, seen }（4、5、shows、mon、seen 於 2026-12-22 加入，舊紀錄照用）
（城市：tpe dxb lon nyc akl syd tyo cai rio；shows＝{城市:[最近 3 場 {n, m, p, c, s, q}]}，回放用）
2026-12-22 改版（老師同意改紀錄格式）：len＝"1"～"4" 或 "w"（舊的 "5" 讀到時當 "1"）；done、runs 的類別多 "w"；
新增 m: {<城市>: {<類別>: 0 銅／1 銀／2 金}}（沒有 m 但 done 有過關＝銅）、day: {d: 日期字串, n: 今天放了幾場}；shows 多 f（當場有的銀牌煙火類別字串）。舊的 medal 不再讀寫。
2026-12-31：「字多的獎牌，字少的也拿到」只在畫面推算，不寫進紀錄。
```
- 只讀 `syups.race.v1` 的 `unlocked`、`gear`、`look`、`egg`、`cos`（把運動會解鎖的選手和造型帶過來），不寫入。
- 英文等頁的「清除這台電腦的紀錄」會一起清掉這個鍵。

---

## 四之四、學生遊戲頁：咕嚕小隊（2026-12-30 新增）

### games/gulu/gulu.html
- `<title>`：咕嚕小隊・果凍大救援
- 網址參數（`#` 後面）：

| 參數 | 值 | 意思 | 沒給時 |
|---|---|---|---|
| `demo` | 任何值 | 老師示範：隊員、裝備、句子試煉全部打開，成績不保存 | 一般學生模式 |
| `from` | `en` | 從英文打字的關卡選單來：右上角變成「回到打字關卡」，帶回原本的參數 | 回到 typing.html |

題目固定是三年級單字（data/gulu-data.js），不看 `keys`；`keys` 只是帶著，回到打字關卡時用。

- localStorage 鍵名：`syups.gulu.v1`（老師 2026-12-30 同意新增）

```
{ intro: 1（鍵盤教學的小測驗過關）／2（也看過開場）,   pick: "goo"／隊員 id（現在的隊長）,
  saved: {<隊員 wave／rainbow／crayon／block／jam>: 1},   medal: {<島>: 0 銅／1 銀／2 金},
  runs: {"<島>-a" 或 "<島>-b": {last: {ms, splits: [每題打完是第幾毫秒]}, best: {ms}, list: [最近 5 次 ms]}},
  king: {stars: {cap: 1, sp: 1, dot: 1}} }
```
- 有 `medal`、沒有 `saved` ＝單字打完了，只差一句。
- 英文等頁的「清除這台電腦的紀錄」會一起清掉這個鍵。

### games/adventure/adventure.html
- `<title>`：咕嚕的星光大冒險。目前有暖身和第 1 關（跑跳＋滑鼠 3 招＋打 5 個單字）；還沒有放進首頁，先用網址試玩。
- 網址參數（放在 `#` 後面）：`demo`＝老師示範（不讀也不存紀錄、帽子全開、有「下一個機關」按鈕）；`stage=1`＝直接開第 1 關、不用暖身。
- localStorage 鍵名：`syups.adventure.v1`（老師 2026-12-31 同意新增）
  - `warm` 暖身做完（0／1）、`done` 過了哪幾關（例 `{"1":1}`）、`hats` 有哪些帽子（`cloud`、`robot`）、`hat` 現在戴哪頂（空字串＝不戴）。不存秒數。
- 老師清除：世界地圖標題連點 5 下；同一個視窗也看得到剛才每個機關用的時間和失敗次數（只在記憶體，關掉網頁就沒有）。

---

## 五、教師設定頁

教師設定頁本身**不讀網址參數**（levels.html 除外）。它們的工作是產生學生網址（見上面各節），並用 sessionStorage 暫存表單。

| 檔案 | `<title>` | 產生哪一頁的網址 | sessionStorage 鍵名 |
|---|---|---|---|
| typing-setup.html | 英文打字・教師設定 | typing-ninja.html | `setup_en`（表單）、`lvsel_en`（讀 levels.html 選好的關卡） |
| punct-setup.html | 標點符號・教師設定 | punctuation.html | `setup_punc`、`lvsel_punc` |
| keyboard.html | 重要按鍵練習・教師設定 | keyboard-hero.html | `setup_key`、`lvsel_key` |
| zhuyin-setup.html | 注音打字・教師設定 | zhuyin.html | `setup_zy`、`lvsel_zy` |
| zhuyin-keytest.html | 注音按鍵測試（老師用） | 不產生網址；老師在教室測 41 個鍵 | 沒有 |
| hanzi-wordtest.html | 雙字詞驗詞工具（老師用） | 不產生網址；老師在教室驗哪些詞免選字 | `wordtest_hz`（驗詞結果，關掉分頁就清掉） |
| words-setup.html | 重要語詞訓練・教師設定 | words.html | `setup_words` |

localStorage：這四頁都沒有用。

### levels.html
- `<title>`：關卡安排・教師設定（打開後由程式改成「關卡安排・英文打字」這類名稱）
- 網址參數：

| 參數 | 值 | 意思 | 沒給時 |
|---|---|---|---|
| `kind`（放在 `#` 後面） | `en`／`punc`／`key`／`zy` | 要安排哪一個主題的關卡 | `en` |

- 由哪裡連過來：typing-setup.html → `levels.html#kind=en`；punct-setup.html → `levels.html#kind=punc`；keyboard.html → `levels.html#kind=key`；zhuyin-setup.html → `levels.html#kind=zy`（沒有「預設的關卡」選項，至少要勾一關）
- sessionStorage：`lvsel_` + kind（例 `lvsel_en`）。按「完成」時寫入選好的 `lv` 文字（和預設一樣就寫空字串），然後回到該主題的設定頁。
- localStorage：沒有

---

## 六、資料檔

不是頁面，但頁面靠它們解讀網址參數，改的時候要注意：
- **levels-data.js**（window.LEVELS）：`lv` 參數的關卡代號、級數代號。改代號會讓舊的 `lv=` 連結失效。
- **zhuyin-data.js**（window.ZHUYIN，2026-12-28）：注音題庫，只影響出題，不影響網址和紀錄。
- **hanzi-data.js**（window.HANZI，2026-12-29）：國字打字起步的雙字詞，目前是候選（`checked:false`），只有驗詞工具使用，不影響網址和紀錄。
- **words-data.js**（window.WBANK、WORDER）：`sets` 參數的題庫代號。改代號會讓舊的 `sets=` 連結失效，也會讓 `words1_` 開頭的紀錄對不上。
