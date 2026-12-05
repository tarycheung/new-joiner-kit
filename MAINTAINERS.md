# New Joiner Kit｜網站維護工作記錄

> 本檔放在 GitHub 原始碼根目錄，**不屬於公開網站頁面**。僅記載可公開的維護方式，請勿在此存放公司受限文件、客戶或員工個人資料。

## 對外頁面編輯原則

- 讓新人優先看到 **要做甚麼、去哪裏、如何操作**；背景細節按需展開。
- 不在公開頁面展示程式版本、發佈日期、編輯人員、變更紀錄、題庫清洗過程或網站維護排程。
- **有效性與安全有關的資訊必須保留**：官方優惠起止日期、已過期或待核實警告、匯率日期與付款核對、持牌授權及私隱要求。
- 公開頁面只提供官方資料連結，不將內部權限或保單客戶資料放在 GitHub Pages。

## 管理與更新位置

| 資料 | 原始碼位置 | 更新責任 |
| --- | --- | --- |
| 網站功能與版本 | `package.json`、`CHANGELOG.md` | GitHub 管理員 |
| 保費付款匯率快照及日期 | `docs/public/data/premium-exchange-rate.json` | 官方文件核實後更新；未核實不能更改數值 |
| 優惠名稱、條款連結、起止日期與最後核對時間 | `docs/.vitepress/theme/data/public-promotions.json` | 根據宏利官方正式單張更新 |
| 考牌題庫來源與品質 | `docs/.vitepress/theme/data/`、`scripts/test_iiqe_intros.mjs` | 審閱來源及答案衝突後更新 |
| 公開安全驗證 | `scripts/verify_public_simplicity.py` 等檢查、GitHub Actions | 每次部署自動檢查 |
| 日常過期提醒 | `.github/workflows/monitor-public-freshness.yml` | 由負責人核實，不自動猜測優惠／匯率 |

既有 `CHANGELOG.md` 保留發佈說明；需要精確版本資料時查閱 GitHub 提交紀錄。此處稱「維護後台」是既有 GitHub 程式庫與 Actions 工作流程，**並非另建的使用者登入或 CMS 管理介面**。

## 提交更新前的核對

1. 先核實來源文件及生效日期；不要因警告提示而直接修改「已核對日期」。
2. 更新資料、必要的使用者提醒和相應自動化測試。
3. 確認公開頁面保持簡潔，並保留重要風險、持牌和付款提示。
4. 等待 VitePress 建置及跨裝置測試通過，才合併並部署。
