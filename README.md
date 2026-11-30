# New Joiner Kit

**公開網站版本：V1.0.1**（2026-11-29）

公開版新人入門指南，採用 VitePress，部署於 GitHub Pages：
https://join.tarycheung.com/

## 維護公司模擬題庫

[卷一 JSON](docs/.vitepress/theme/data/company-quiz/paper1.json) 和 [卷三 JSON](docs/.vitepress/theme/data/company-quiz/paper3.json) 是公司題庫的唯一資料來源。直接編輯相應檔案並合併到 `main`，網站會自動發布；線上模擬及即時背題共用同一份資料。

修訂已有題目時請保留 `id`。四個選項按 A 至 D 排列，`answer` 依次填 0、1、2、3。例如正確答案為 C，請填 `"answer": 2`。新增題目時，請使用該卷內唯一的 `id`。

## 本地使用

需要 Node.js 20+。

```bash
npm install
npm run docs:dev
```

## 發佈流程

1. 在開發分支修改 Markdown。
2. 執行 `npm run docs:build`。
3. 提交 Pull Request，審核合併至 `main`。
4. 在 GitHub Repository → Settings → Pages → Build and deployment → Source，選擇 **GitHub Actions**。
5. 合併後由 `.github/workflows/deploy.yml` 自動發佈。

VitePress 已設定 `base: '/'` 以供自訂網域 `join.tarycheung.com` 使用。GitHub Pages 的自訂網域須在 Repository → Settings → Pages 填寫 `join.tarycheung.com`；DNS 建立 `join` CNAME 指向 `tarycheung.github.io`。本專案透過 GitHub Actions 發布，不需要另建 CNAME 檔案。網站正式版本僅由 `docs/` 構建。\n\nDNS 驗證與 HTTPS 憑證準備完成前，勿假設自訂網域已可安全使用；必要時在 GitHub Pages 勾選 Enforce HTTPS。

**資料安全：** 本 Repository 為公開內容，嚴禁提交客戶私隱、公司內部合約、佣金表、憑證及未批准公開的內部資料。

## 公開與內部資料分離

- **公開網站：** GitHub Pages 僅收錄可公開的新手指引、官方公開連結和通用教學。
- **內部資料：** 不放入本 Repository、不放在 Pages 網頁的隱藏頁面或 `docs/public`。待公司確認批准的私有 SharePoint／雲端平台或建立獨立私人 GitHub Repository 後，另行管理。
- **內部資料入口：** `/internal` 僅提供安全指引，並沒有在這個公開站儲存任何內部文件。

部署需在 Settings → Pages → Source 設為 **GitHub Actions**；目前連接器不能直接更改 Pages 部署來源。
