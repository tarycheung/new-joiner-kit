# New Joiner Kit

公開版新人入門指南，採用 VitePress，部署於 GitHub Pages：
https://tarycheung.github.io/new-joiner-kit/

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

VitePress 設定了 `base: '/new-joiner-kit/'`。

**資料安全：** 本 Repository 為公開內容，嚴禁提交客戶私隱、公司內部合約、佣金表、憑證及未批准公開的內部資料。
