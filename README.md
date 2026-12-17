# 荒野親子團 宜一團 官方網站

Next.js 14（App Router）＋ Vercel。依《系統分析與需求文件》製作，涵蓋 P0 與 P1 功能。

**沒有設定任何金鑰也能直接啟動**：行事曆、組織、入團須知用內建的 115 學年度資料；公告顯示標示「範例」的示範文章；點名資料存在本機 `.data/kv.json`。
設定環境變數後，會自動改成讀取 Notion、Google Sheets、Google Drive 與 Vercel KV。

## 本機開發

```bash
npm install
cp .env.example .env.local   # 依需要填入
npm run dev                  # http://localhost:3000
```

## 頁面一覽

| 網址 | 功能 | 資料來源 |
|---|---|---|
| `/` | 首頁：下一次集會、五分團入口、最新公告、近期行事曆 | Notion + Sheets |
| `/calendar` | 115 學年度行事曆，含總召與各分團月召 | Sheets（未設定時用內建資料） |
| `/teams/{ant,bee,deer,eagle,parents}` | 分團頁：介紹、團長的話、公告、近期集會、相簿、幹部、導引員、歷任團長 | Notion + Drive |
| `/teams/{分團}/signup/{YYYY-MM-DD}` | 家長報名表單（蜂團小隊下拉、09 手機驗證） | Vercel KV |
| `/teams/{分團}/attendance` | 🔒 月召手機點名（到／假／缺），可現場加人 | Vercel KV |
| `/teams/{分團}/attendance/report` | 🔒 月報表／學年報表，需關懷名單，匯出 PDF、複製到剪貼簿 | Vercel KV |
| `/guide` | 入團須知 | 靜態 |
| `/join` | 招生頁，招生狀態由 Notion 控制 | Notion |
| `/organization` | 組織架構圖 | 靜態 |
| `/meetings` | 團務會議（公開摘要） | Notion |
| `/resources` | 團集會資源庫（依檔名自動解析） | Drive |
| `/process` | 團集會辦理流程與財務請款流程（舊網址 `/resources/process` 自動轉址） | 程式內建 |
| `/search` | 全文搜尋（文章、行事曆、分團、頁面） | 前端即時搜尋 |
| `/posts/{id}` | 文章內頁 | Notion |

🔒＝需要幹部密碼（`STAFF_PASSWORD`；瀏覽器會跳出登入框，帳號隨便填）。正式環境沒設定密碼時，點名功能會停用，避免孩子的資料外流。

## 各服務設定

### Notion（公告共編）
1. 到 https://www.notion.so/my-integrations 建立 Integration，取得 Token，填到 `NOTION_TOKEN`。
2. 建立「宜一團文章庫」資料庫，欄位如下（名稱必須一致）：
   - `Name`（標題）
   - `Team`（選擇：蟻團／蜂團／鹿團／鷹團／育成會／全團）
   - `Type`（選擇：公告／活動紀錄／團長文章／招生資訊）
   - `Date`（日期）
   - `Tags`（多選）
   - `Status`（選擇：草稿／發布／封存）
   - 可選：`Summary`（文字，列表上顯示的摘要）
3. 把資料庫分享給 Integration，資料庫 ID 填到 `NOTION_DATABASE_ID`。只有 Status＝發布的文章會顯示。
4. **招生開關**：在 Type＝招生資訊 的最新一篇文章加上 `開放報名`（核取方塊）、`報名連結`（URL）、`說明會日期`（日期）三個欄位。勾選「開放報名」後，/join 會顯示報名按鈕；取消勾選則顯示「本年度招生已截止」。
5. **分團頁面**：每個分團建立一個 Notion 頁面，用標題分成「團長的話」「分團介紹」「導引員名單」三段（導引員名單用頓號或換行分隔自然名）。分享給 Integration 後，頁面 ID 填到 `NOTION_PAGE_ANT` 等變數。
6. **團務會議**（可選）：建立資料庫，欄位為 `Name`、`Date`、`Status`、`Summary`，ID 填到 `NOTION_MEETINGS_DATABASE_ID`。

### 行事曆與幹部資料
- 目前的「宜一行事曆115學年度」是放在 Drive 上的 **Excel 檔（.xlsx）**，Google Sheets API 讀不到 Excel 檔，所以行事曆、月召、幹部與歷任團會長都寫在 `lib/content.js`（幹部名單在 `lib/teams.js`），試算表更新時要一併修改這兩個檔案（或請 Claude 依試算表更新）。
- 若之後把試算表轉成 Google 試算表（檔案 → 儲存為 Google 試算表），並改成一列一場集會、欄位為 `月份／日期／活動／地點／總召／蟻團月召…` 的格式，可設定 `GOOGLE_SHEETS_ID` 與 `GOOGLE_SHEETS_CALENDAR_RANGE` 自動同步（`lib/google.js` 的 `parseCalendarRows`）。

### Google Drive（相簿、資源庫）
- **團集會相簿**：照片在宜一團共用雲端硬碟，一個月一個資料夾（例如「115年8月相見歡」），裡面每本相簿一個子資料夾，用「月日＋分團＋地點或活動」命名，例如 `0809蟻團活動`、`1018 育成岳明國小`、`1213-14鷹團新竹聯團`。網站依名稱裡的「蟻／蜂／鹿／鷹／育成」歸到分團，其他（聯團、新家庭入團照）歸為「全團」；相簿裡的子資料夾（例如小隊）會變成相簿內的分組。
  - 月份資料夾必須設成「**知道連結的任何人都能檢視**」（共用雲端硬碟最上層無法設定，所以要每個月份資料夾分別設定）。**注意：這代表任何人都能在網站上看到這些照片。**
  - 每月新增資料夾後：在 GitHub 網頁上編輯 [`data/photo-folders.txt`](data/photo-folders.txt)，把新資料夾的連結貼在最後一行並儲存（Commit changes）。
  - GitHub Actions（`.github/workflows/sync-north.yml`）每天台灣時間 03:17 讀取這些資料夾的公開頁面，存成 `data/photos-index.json`，有變動才提交，Vercel 會自動重新部署。想立刻同步：到 **Actions → 同步北區教案區與相簿 → Run workflow**。本機手動同步：`node scripts/sync-photos.mjs`。
  - **網站只顯示精華**：`scripts/curate/` 會下載每張照片的小縮圖分析，去除重複和相似的照片（連拍、重複上傳），再依清晰度、有沒有拍到人臉、曝光和色彩評分，並讓精華涵蓋整個活動。每本相簿約精選 8～30 張，大合照只留一兩張。分析結果存在 `data/photo-features.json`，之後只分析新照片。有些照片本身是躺著的（相機沒記錄方向），轉 90° 後也像有人臉的照片不會選進精華，避免網站出現躺著的照片。人臉偵測模型是 [Ultra-Light-Fast-Generic-Face-Detector-1MB](https://github.com/Linzaer/Ultra-Light-Fast-Generic-Face-Detector-1MB)（MIT 授權），只用來判斷「有沒有臉」，不會辨識是誰。
  - 想手動調整精華：在 GitHub 網頁上編輯 [`data/photo-picks.txt`](data/photo-picks.txt)，一行一張照片，`+ 連結` 一定放進精華、`- 連結` 一定不放（照片連結在網站放大照片後按「開啟原檔」取得）。存檔後會自動重新挑選。
  - 照片縮圖直接由 Google Drive 提供，網站本身不儲存照片；在 Drive 刪除照片或取消連結分享，隔天同步後網站上就不再出現。
- **各分團小隊名單**：GitHub Actions 每天從宜一團團集會報名系統（`bit.ly/sow-ila01-115` 的 Apps Script）讀取名冊，用 `scripts/sync-roster.mjs` 只取出孩子的自然名、團級、小隊與小隊導引員，存成 `data/roster.json`，顯示在各分團頁的「小隊名單」。本名、性別、家庭代碼等個人資料不會寫入。名冊改了，隔天網站就會更新；本機手動同步：`node scripts/sync-roster.mjs`。
- **北區親子團～教案、流程、行事曆～大寶庫**：北區共用的 Google Drive 資料夾（115 學年度以前的「北區親子團檔案區」和 115 學年度起的「北區教材研發組（年度上傳區）」）是舊式連結分享，Google API 金鑰無法讀取。所以改由 GitHub Actions（`.github/workflows/sync-north.yml`）每天台灣時間 03:17 讀取公開頁面，把檔案清單存成 `data/north-index.json`，有變動才提交，Vercel 會自動重新部署。網站依資料夾（學年度或西元年／月份、分團、團名）和 `ILA01B11504…` 檔名代碼自動分類成教案、活動流程、行事曆；同一個檔名出現在多個資料夾只列一次。
  - 資料夾清單在 [`data/north-folders.txt`](data/north-folders.txt)，一行一個「類型 資料夾網址」。新增或移除資料夾直接在 GitHub 網頁上編輯，存檔後會自動重新同步。資料夾必須是「知道連結的人都能檢視」。
  - 不同步出席紀錄簽到表、人員出席統計表（含個人資料）、精選活動照片、團務會議與各團上傳記錄。
  - 想立刻同步：到 GitHub 的 **Actions → 同步北區教案區與相簿 → Run workflow**。本機手動同步：`node scripts/sync-north.mjs`
- 宜一團自己的資源庫根資料夾 ID 填到 `DRIVE_FOLDER_RESOURCES`。只有檔名符合 `{學年}_{團別}_{次數}_{主題}_{地點}_{活動流程|教案}` 格式的檔案會被列出（他團檔名前面加團名，例如 `北七_`）。

### Vercel KV（點名與報名）
在 Vercel 專案的 Storage 頁面建立 KV（Upstash Redis）並連結到專案，`KV_REST_API_URL` 與 `KV_REST_API_TOKEN` 會自動設定好。

## 部署

1. 把程式碼推到 GitHub。
2. 在 Vercel 匯入這個 repository。
3. 在 Vercel 設定環境變數，至少要有 `STAFF_PASSWORD`、`REVALIDATE_SECRET`。
4. 之後每次推送都會自動部署。

**內容更新**：Notion、Drive、Sheets 的內容每 5 分鐘自動更新一次（ISR）。想立刻更新，可以呼叫：

```
https://你的網址/api/revalidate?secret=REVALIDATE_SECRET
```

## 維護位置
- 分團名稱、代表色、年齡、小隊、幹部：`lib/teams.js`
- 行事曆（含月召、各分團地點、翔鷹日期）、團務會議日期、歷任團會長、組織、入團條件、流程：`lib/content.js`
- 各分團幹部、導引員、指導員、小鷹：`lib/teams.js`

## 尚未實作（P2 第二階段）
AI 活動小幫手、語意搜尋、AI 自動摘要、新文章 Email 通知、照片智慧分類。
