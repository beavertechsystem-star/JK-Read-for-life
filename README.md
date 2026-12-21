# 建功國小｜閱讀生命

## 系統
- GitHub Pages 提供首頁、年級與書目導覽。
- Apps Script 提供校內教師登入、教材連結、作品 PDF 上傳、審核及管理。
- Google Sheets 儲存書目、教材索引、教師權限、投稿、操作紀錄與設定。
- 作品存入指定 Drive 資料夾的學年度／年級子資料夾。檔名使用作品編號，避免主動寫入學生姓名。

## 檔案
- `index.html`、`styles.css`、`app.js`、`catalog.js`、`config.js`、`assets/` 為公開網站。
- `backend/Code.gs`、`backend/App.html`、`backend/appsscript.json` 為 Apps Script 原始碼。
- `backend/Config.gs`、`private/` 僅供校內使用，已列入 .gitignore，請勿上傳 GitHub。
- `backend/Config.example.gs` 為設定範例，部署 Apps Script 時不要與 Config.gs 同時加入。

## 管理
首次只有資料庫 Teachers 表中的管理者具有權限。由管理後台新增教師及設定角色。教師上傳 PDF 或 JPG／PNG，圖片會在瀏覽器合併成 PDF。投稿經管理者審核後顯示於教師專區的展示大廳。撤回或退回只更新平台狀態，原始 PDF 保留，必要時由管理者在 Drive 處理。

## 隱私
網站年級頁公開顯示書目、已建檔封面與啟用教材連結。每份啟用教材在 Drive 設為「知道連結的任何人可檢視」後，無須 Google 登入即可檢視／下載。學生作品、教師名單、投稿與管理資料維持教師登入後使用；公開首頁不含真實學生作品。

## 公開頁面瀏覽次數
頁尾的 `Page Views` 使用 Apps Script Script Properties 以全站共用方式累計，每次公開網站載入加 1；不記錄訪客帳號或其他識別資料。此端點需設定為匿名可呼叫，教師操作仍由 `auth_()` 驗證校內帳號及角色。

## 部署
Apps Script 使用部署者身分執行，存取範圍設為校網域。Session 無法辨識帳號時會拒絕操作。實際教師登入及 Drive 存取仍須以校內帳號測試。管理端將教師電子郵件加入 Teachers 表的允許名單。

網站的 `config.js` 設定 Apps Script 網頁應用程式的 /exec URL。GitHub Pages 可在 Settings → Pages → Source 選擇 GitHub Actions，使用 `.github/workflows/pages.yml`。工作流程只打包公開網頁檔案。

更新 Apps Script 時，將 Code.gs、App.html、Config.gs 與 appsscript.json 更新至對應專案，建立新版本並更新既有網頁應用程式部署。請勿將私人設定檔或教材索引備份提交至 GitHub。

## 首頁字型
首頁使用自行託管的 Noto Sans TC 字型子集，授權文件位於 assets/NOTO-LICENSE.txt。未收錄的字元使用裝置上的繁體中文字型。

## Google 授權
教師入口由 Apps Script 處理。部署者須先授權專案所需的 Google 服務。請以校內帳號測試，並確認 Teachers 表的允許名單。Google 的 OAuth 提示由 Google 控制。
