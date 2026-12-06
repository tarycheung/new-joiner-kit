# New Joiner Kit｜網站維護工作記錄

> 本檔放在 GitHub 原始碼根目錄，**不屬於公開網站頁面**。僅記載可公開的維護方式，請勿在此存放公司受限文件、客戶或員工個人資料。

## 對外頁面編輯原則

- 讓新人優先看到 **要做甚麼、去哪裏、如何操作**；背景細節按需展開。
- 不在公開頁面展示程式版本、發佈日期、編輯人員、變更紀錄、題庫清洗過程、管理員待辦清單或網站維護排程。
- **有效性與安全有關的資訊必須保留**：官方優惠起止日期、已過期或待核實警告、匯率日期與付款核對、持牌授權及私隱要求。
- 公開頁面只提供官方資料連結，不將內部權限或保單客戶資料放在 GitHub Pages。
- **官方來源繁體中文優先**（宏利 `/zh-hk/`、保監局 `/tc/`），確實只有英文資料時應標示「英文版」。來源連結需在發布前核實，不能推測網址。

## 管理與更新位置

| 資料 | 原始碼位置 | 更新責任 |
| --- | --- | --- |
| 網站功能與版本 | `package.json`、`CHANGELOG.md` | GitHub 管理員 |
| 保費付款匯率快照及日期 | `docs/public/data/premium-exchange-rate.json` | 官方文件核實後更新；未核實不能更改數值 |
| 優惠名稱、條款連結、起止日期與最後核對時間 | `docs/.vitepress/theme/data/public-promotions.json` | 根據宏利官方正式單張更新 |
| 考牌題庫來源與品質 | `docs/.vitepress/theme/data/`、`scripts/test_iiqe_intros.mjs` | 審閱來源及答案衝突後更新 |
| 公開安全驗證 | `scripts/verify_public_simplicity.py` 等檢查、GitHub Actions | 每次部署自動檢查 |
| 日常過期提醒 | `.github/workflows/monitor-public-freshness.yml` | 由負責人核實，不自動猜測優惠／匯率 |

既有 `CHANGELOG.md` 保留發佈說明；需要精確版本資料、題庫處理紀錄與待辦事項時查閱 GitHub 提交紀錄及管理流程。公開頁面只呈現已整理的使用指引。此處稱「維護後台」是既有 GitHub 程式庫與 Actions 工作流程，**並非另建的使用者登入或 CMS 管理介面**。

## 訪客統計｜Cloudflare Web Analytics（管理員）

網站前台不顯示訪客數。訪客統計只涵蓋網頁瀏覽及來源等一般匿名流量資料；不讀取、傳送學習 Dashboard 的 `localStorage`、答題內容、客戶資料、表單或 JPG 圖像內容。此工具不支援自訂按鈕事件計數，勿將「頁面訪問」當作「JPG 生成次數」。

啟用時由網站管理員自行完成以下 Cloudflare 帳戶操作（**不用提供帳戶密碼或 API 密鑰**）：

1. 開啟 [Cloudflare Dashboard｜Web Analytics](https://dash.cloudflare.com/?to=/:account/web-analytics) → **Add a site**，輸入正式網域 `join.tarycheung.com`。
2. 使用 **JS Snippet installation**（手動嵌入）方式，在 Cloudflare 的 **Manage site** 取得 `data-cf-beacon` 中 **32 位十六進位網站 Token**。若網域使用 Cloudflare Proxy，請不要同時啟用自動注入和本站手動注入，避免重複計算。
3. **已重新接入（2026-12-06）：** 已取得新 Cloudflare 網站識別碼（Beacon Token），並在 GitHub Actions 部署流程設為預設值，重新發佈時會自動注入。GitHub Repository → Settings → Secrets and variables → Actions → Variables 的 `CLOUDFLARE_WEB_ANALYTICS_TOKEN` 若已存在，會覆蓋預設值，因此若曾設置舊碼，請更新或刪除舊變量。**勿填入 Cloudflare API Key 或帳戶密碼**。
4. 網站更新至 `main` 時會自動部署；亦可在 GitHub **Actions → Deploy VitePress to GitHub Pages → Run workflow** 手動觸發。完成打包後會把 Cloudflare beacon 注入**全部 HTML**，包括 VitePress 新人培訓頁面、`/tools/combo-calculator/` 及 `/tools/premium-calculator/`。VitePress 的 SPA 導航由 Cloudflare 自動識別。
5. 驗收：確認 Actions 成功，檢查正式網站首頁與兩個工具頁面的 HTML 包含 `static.cloudflareinsights.com/beacon.min.js`，然後在 Cloudflare **Web Analytics** 查看近期的訪問記錄（通常需要幾分鐘）。可以用不同瀏覽器作測試，但其數據受訪客阻擋追蹤設定影響。

**重要：** 新 Beacon Token 已內建部署流程。若 Cloudflare 後台依舊沒有訪問數據，請核對是否有 GitHub Actions Variable 覆蓋預設 Token，並檢查瀏覽器是否成功載入 `beacon.min.js` 並送出 `/cdn-cgi/rum` 請求。瀏覽器／網絡攔截不會因更換 Token 而自動解決；啟用前的訪問數據也無法追溯。部署檔案的注入程式是 `scripts/inject_cloudflare_analytics.mjs`，自動測試為 `scripts/test_cloudflare_analytics.mjs`。管理界面位於 Cloudflare 帳戶，而非新人網站或 GitHub Pages。

## 提交更新前的核對

1. 先核實來源文件及生效日期；不要因警告提示而直接修改「已核對日期」。
2. 更新資料、必要的使用者提醒和相應自動化測試。
3. 確認公開頁面保持簡潔，並保留重要風險、持牌和付款提示。
4. 等待 VitePress 建置及跨裝置測試通過，才合併並部署。
