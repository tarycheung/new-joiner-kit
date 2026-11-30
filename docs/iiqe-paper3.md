---
title: 卷三線上模擬練習
description: IIQE 卷三長期保險公司及原創模擬題｜50題限時練習、按章練習、錯題回顧
outline: [2, 3]
---

# 卷三｜長期保險線上模擬練習

這個練習工具整合在 **[考牌及入職](/onboarding)** 模組，依照卷三常見的五章學習方向，提供題目、限時計時、即時交卷評分與錯題重練。

::: tip 練習重點
正式卷三（Paper III）為 **50 道多項選擇題、考試時間 75 分鐘、70% 合格**，即50題至少答對35題。本工具的「全卷模擬」採用相同題量和時間，用於練習答題節奏。
:::

<script setup>
import companyBank from './.vitepress/theme/data/company-quiz/paper3.json'
</script>

## 公司模擬題庫 {#company-pdf}

<Paper3Quiz :company-bank="companyBank" />

## 本站原創題庫

<Paper3Quiz />

## 五章學習方向

| 章節 | 主題 | 本站原創題數 |
| --- | --- | ---: |
| 第一章 | 人壽保險簡介 | 9 題 |
| 第二章 | 人壽保險及年金的種類 | 14 題 |
| 第三章 | 保險利益附約及其他產品 | 16 題 |
| 第四章 | 闡釋人壽保險單 | 16 題 |
| 第五章 | 人壽保險程序 | 15 題 |
| **合計** | | **70 題** |

## 建議練習次序

1. **先按章練習**，理解概念及答案解析。
2. 完成一輪後使用 **50 題／75 分鐘** 模式，從題庫按章抽題，模擬正式考試時間。
3. 交卷後使用「**只看錯題**」和「**錯題再練**」，針對弱項補強。
4. 對照當期官方研習資料核實重要的法例、條款與數字。

## 使用及資料說明

- 答案和進度只儲存在你目前瀏覽器的 `localStorage`，不建立帳戶、不上傳答題紀錄至團隊伺服器。
- 重新選擇模式會清除目前練習作答；同一瀏覽器關閉後重開可嘗試恢復。
- 公司題庫按教材版本收錄。交卷後可查看正確答案、已收錄的解析及原教材頁碼。
- 題目設計參照五章知識點主題與公開考試要求；如題目理解與現行法規／正式教材不同，以 PEAK／保監局最新官方資料為準。

**官方參考：** [PEAK IIQE 考試](https://www.peak.edu.hk/exam/en/iiqe) · [PEAK 2026 年考試手冊（PDF）](https://www.peak.edu.hk/exam/en/doc/IIQE_handbook_English_202609.pdf) · [保監局 IIQE 相關資訊](https://www.ia.org.hk/tc/supervision/reg_ins_intermediaries/insurance_intermediaries_qualifying_examination.html)
