# 銷售素材庫維護指南

1. 將原圖上傳至 docs/public/sales-assets/images/分類/。
2. 複製 templates/material.template.json 的欄位至 materials.json 的 items 陣列。
3. 使用唯一編號，image 為 sales-assets 下相對路徑。
4. 原圖上傳後將 imageReady 設為 true；確認適用的公司審核要求後才設 status 為 approved。草稿及客戶個資不得存入公開庫。
5. 過期優惠須標為 archived 或更新 expires；歷史案例不可當現行優惠。
6. 提交 main 後檢查 GitHub Actions 及網站。

既有圖片檔名：gs-50k-5y.webp、gs-100k-5y.webp、gs-200k-5y.webp，放在 CS 目錄。
