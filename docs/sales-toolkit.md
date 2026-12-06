<script setup>
import SalesToolkit from './.vitepress/theme/components/SalesToolkit.vue'
</script>

# 銷售素材庫 Sales Toolkit

按客戶需要選擇工具、查找歷史素材及練習銷售話術。產品資料以最新正式建議書及公司核准材料為準。

## 互動銷售工具

<div class="sales-tool-cards">
<a class="sales-tool-card" href="/tools/proposal-generator/"><strong>計劃書宣傳圖生成器</strong><span>標準預設方案／上傳原版 PDF，計算 IRR、保證及非保證價值，輸出高清 JPG。</span><em>開啟生成器 →</em></a>
<a class="sales-tool-card" href="/tools/premium-calculator/"><strong>提前預繳優惠計算器</strong><span>美元五年繳費、首兩年折扣、預繳利息及徵費試算。</span><em>開啟計算器 →</em></a>
<a class="sales-tool-card" href="/tools/combo-calculator/"><strong>組合投保優惠計算器</strong><span>指定保障及儲蓄計劃配對、第二年度額外折扣試算。</span><em>開啟計算器 →</em></a>
</div>

<style scoped>
.sales-tool-cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:12px;margin:16px 0}
.sales-tool-card{display:flex;flex-direction:column;gap:10px;padding:16px;border:1px solid var(--vp-c-divider);border-radius:12px;background:var(--vp-c-bg-soft);text-decoration:none!important;color:var(--vp-c-text-1)!important}
.sales-tool-card:first-child{border-color:#16845b}
.sales-tool-card strong{font-size:16px;color:var(--vp-c-brand-1)}
.sales-tool-card span{font-size:14px;line-height:1.6;color:var(--vp-c-text-2)}
.sales-tool-card em{font-style:normal;font-size:14px;margin-top:auto;color:var(--vp-c-brand-1)}
</style>

優惠資訊未獲確認或活動已結束時，現有優惠計算器的 JPG 輸出會暫停；計劃書生成器的優惠須自行核對正式資格。

### 最新產品優惠

[查看最新產品優惠及官方推廣條款](/promotions)

以上工具僅供學習試算，須核對最新正式推廣條款及適用資格；對客使用及匯出圖片須符合公司宣傳審核及地域限制。

## 素材搜尋與預覽

<SalesToolkit />

## 教學示例｜按需要展開

:::: details 儲蓄方案演示

### 客戶規劃案例｜CS-001 宏摯傳承

2026年11月歷史方案演示，金額為美元，未計保費徵費。以下折扣並非現行優惠承諾。

| 素材編號 | 年繳保費 | 繳費期 | 原總保費 | 首兩年折扣 | 折扣後總保費 |
| --- | ---: | --- | ---: | --- | ---: |
| CS-001-A | 50,000 | 5年 | 250,000 | 8% / 6% | 243,000 |
| CS-001-B | 100,000 | 5年 | 500,000 | 8% / 8% | 484,000 |
| CS-001-C | 200,000 | 5年 | 1,000,000 | 8% / 8% | 968,000 |

::::

:::: details 資金配置與儲蓄紀律

### 理財理念｜FP-001 資金配置與儲蓄紀律

近期開支及應急資金應保留足夠流動性；可承受市場波動的資金可考慮分散投資；十年以上的教育、退休等目標可按需要考慮儲蓄保險。

#### 溝通話術

不同用途的資金需要不同安排。儲蓄保險並非追求最高回報，而是可協助建立長期儲蓄紀律。提前退保可能造成損失，非保證利益可能高於或低於演示，須按客戶需要及負擔能力評估。

::::

## 銷售話術及客戶異議處理

[客戶異議與溝通演練](/objection-roleplay) · [首次面談與 FNA 實戰](/fna-interview)

## 使用須知

不得將歷史優惠當作現行優惠，或將非保證利益描述為保證回報。對客使用前須確認公司適用的宣傳審核要求。
