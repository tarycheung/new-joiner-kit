<script setup>
import { computed, onMounted, ref } from 'vue'
import promotions from '../data/public-promotions.json'
import { hongKongISODate, promotionStatus } from '../data/promotion-status'
const today = ref('')
onMounted(() => { today.value = hongKongISODate(new Date()) })
const activeCount = computed(() => today.value
  ? promotions.offers.filter(o => ['current','ending'].includes(promotionStatus(today.value,o.startDate,o.endDate))).length
  : null)
const featuredOfferIds = ['q1-savings','q1-cross-sell','q1-advance4','harvest']
const featuredOffers = featuredOfferIds.map(id=>promotions.offers.find(o=>o.id===id)).filter(Boolean)
const offerLabel = offer => {
  if (!today.value) return '活動日期按香港時間更新'
  const state=promotionStatus(today.value,offer.startDate,offer.endDate)
  return state==='expired'?'已結束':state==='ending'?'即將截止':state==='upcoming'?'尚未開始':'活動期間'
}
defineProps({
  section: { type: String, required: true }
})

function openTool(event, href) {
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
  event.preventDefault()
  event.stopPropagation()
  // Static tool HTML must load as a document rather than a VitePress route.
  window.location.assign(href)
}
const featured = [
  {
    title: 'GS 計劃書宣傳圖生成器',
    subtitle: '五年繳費 · 主要工具',
    description: '使用現有 GS 五年繳費母版，整理不提款／提款方案、年度現金價值及回報，輸出同款深綠高清 JPG。',
    href: '/tools/proposal-generator/index.html',
    icon: 'chart',
    tags: ['5 年繳費', '提款／不提款', '年度利益表', 'JPG 匯出'],
    action: '開啟五年繳費生成器',
    featured: true
  },
  {
    title: 'GS 整付宣傳圖',
    subtitle: '一次性繳費 · 測試版 V0.3',
    description: '與五年繳版同款深綠JPG，附85年歷史利益表；整付折扣級距連接共用資料庫，可手動試算。',
    href: '/tools/gs-single-premium/index.html',
    icon: 'wallet',
    tags: ['整付', '85 年利益', '同款 JPG', '歷史預設'],
    action: '測試整付版本',
    featured: false,
    caution: '整付優惠資料庫列有2027 Q1 3%／3.5%／4%折扣級距，截止3月31日；85年利益預設仍是2026年9月的歷史建議書。'
  }
]
const calculators = [
  {
    title: '提前預繳計算器',
    description: '整合五年繳保費折扣、預繳利息及保費徵費，快速比較付款安排。',
    href: '/tools/premium-calculator/index.html',
    icon: 'calculator',
    tags: ['預繳4年', '折扣及利息', '圖片生成'],
    action: '試算預繳方案'
  },
  {
    title: '組合優惠計算器',
    description: '比較指定保障及合資格儲蓄計劃的配搭與額外優惠；結果需核對最新活動細則。',
    href: '/tools/combo-calculator/index.html',
    icon: 'layers',
    tags: ['產品配搭', '額外折扣', '圖片生成'],
    action: '試算組合方案'
  }
]
const resources = [
  { title: '產品優惠', description: '查看當期公開活動、產品資格及官方優惠文件', href: '/promotions', icon: 'ticket' },
  { title: '保單管理', description: '保費匯率試算、首期／續期付款方式及付款指引', href: '/policy-management', icon: 'wallet' },
  { title: '首次面談與 FNA', description: '需求分析、面談提問與首次接觸練習', href: '/fna-interview', icon: 'clipboard' },
  { title: '客戶異議與溝通', description: '常見反對理由、專業回應與情境演練', href: '/objection-roleplay', icon: 'message' }
]
const icons = {
  chart: 'M3 3v18h18 M7 17v-5 M12 17V8 M17 17V4',
  wallet: 'M3 6h16v14H3z M3 10h18v7h-5a2 2 0 0 1 0-4h5 M7 6V4h12',
  calculator: 'M5 3h14v18H5z M8 7h8 M8 11h1 M12 11h1 M16 11h1 M8 15h1 M12 15h1 M16 15h1',
  layers: 'M12 3 22 8 12 13 2 8 12 3 M2 12l10 5 10-5 M2 16l10 5 10-5',
  ticket: 'M3 6h18v4a2 2 0 0 0 0 4v4H3v-4a2 2 0 0 0 0-4z M13 7v2 M13 11v2 M13 15v2',
  message: 'M4 4h16v13H9l-5 4z M8 9h8 M8 12h5',
  clipboard: 'M9 4H5v17h14V4h-4 M9 2h6v5H9z M8 12h8 M8 16h6'
}
</script>

<template>
  <div v-if="section === 'tools'" class="sw-workspace">
    <div class="sw-feature-grid">
      <a v-for="item in featured" :key="item.href"
         :href="item.href" target="_self" @click="openTool($event,item.href)"
         class="sw-feature-card" :class="{ 'sw-feature-primary': item.featured }">
        <div class="sw-feature-top">
          <span class="sw-icon sw-icon-large">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"
                 stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path :d="icons[item.icon]"/>
            </svg>
          </span>
          <span class="sw-overline">{{ item.subtitle }}</span>
        </div>
        <h3>{{ item.title }}</h3>
        <p>{{ item.description }}</p>
        <div class="sw-tags"><span v-for="tag in item.tags" :key="tag">{{ tag }}</span></div>
        <p v-if="item.caution" class="sw-caution">{{ item.caution }}</p>
        <span class="sw-action">{{ item.action }} <span aria-hidden="true">→</span></span>
      </a>
    </div>
    <div class="sw-subheading">
      <h3>保費及優惠試算</h3>
      <p>先核對付款安排與優惠，再製作客戶展示方案。</p>
    </div>
    <div class="sw-calculator-grid">
      <a v-for="item in calculators" :key="item.href" :href="item.href" target="_self" @click="openTool($event,item.href)" class="sw-tool-card">
        <div class="sw-icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"
               stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path :d="icons[item.icon]"/>
          </svg>
        </div>
        <div class="sw-tool-body">
          <h3>{{ item.title }}</h3>
          <p>{{ item.description }}</p>
          <div class="sw-tags"><span v-for="tag in item.tags" :key="tag">{{ tag }}</span></div>
          <span class="sw-inline-link">{{ item.action }} <span aria-hidden="true">→</span></span>
        </div>
      </a>
    </div>
  </div>
  <div v-else-if="section === 'promotions'" class="sw-promo-wrap">
    <div class="sw-promo-summary">
      <span><strong>{{ promotions.offers.length }}</strong> 項官方優惠索引</span>
      <span v-if="activeCount !== null"><strong>{{ activeCount }}</strong> 項仍處於所載期間</span>
      <span>優惠總覽覆核：{{promotions.lastReviewed}}</span>
    </div>
    <div class="sw-promo-grid">
      <div v-for="offer in featuredOffers" :key="offer.id" class="sw-promo-card">
        <div class="sw-promo-top"><span>{{offerLabel(offer)}}</span><span>截止 {{offer.endDate}}</span></div>
        <h3>{{offer.title}}</h3>
        <p>{{offer.summary}}</p>
        <div class="sw-promo-actions"><a href="/promotions">查看詳情</a><a :href="offer.sourceUrl" target="_blank" rel="noopener noreferrer">官方單張 ↗</a></div>
      </div>
    </div>
    <p class="sw-promo-footnote">活動狀態按香港日期顯示；歷史優惠不會自動延長。仍可使用試算器作歷史情境比較，但正式報價以公司當期條款為準。</p>
  </div>
  <div v-else-if="section === 'resources'" class="sw-resource-grid">
    <a v-for="item in resources" :key="item.href" :href="item.href" target="_self" class="sw-resource-card">
      <span class="sw-icon">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"
             stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path :d="icons[item.icon]"/>
        </svg>
      </span>
      <span class="sw-resource-copy">
        <strong>{{ item.title }}</strong>
        <small>{{ item.description }}</small>
      </span>
      <span class="sw-arrow" aria-hidden="true">→</span>
    </a>
  </div>
</template>

<style scoped>
.sw-workspace,.sw-feature-grid,.sw-calculator-grid,.sw-resource-grid{min-width:0}
.sw-feature-grid,.sw-calculator-grid,.sw-resource-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px;margin:14px 0 24px}
.sw-feature-card,.sw-tool-card,.sw-resource-card{min-width:0;box-sizing:border-box;text-decoration:none!important;border:1px solid var(--vp-c-divider);border-radius:15px;color:var(--vp-c-text-1)!important;background:var(--vp-c-bg-soft);transition:box-shadow .18s,border-color .18s,transform .18s}
.sw-feature-card:hover,.sw-tool-card:hover,.sw-resource-card:hover,.sw-feature-card:focus-visible,.sw-tool-card:focus-visible,.sw-resource-card:focus-visible{border-color:var(--vp-c-brand-1);box-shadow:0 6px 22px #0b503b15;transform:translateY(-2px);outline-offset:2px}
.sw-feature-card{display:flex;flex-direction:column;align-items:flex-start;gap:13px;padding:22px;background:var(--vp-c-bg)}
.sw-feature-primary{background:#0b503b;color:#fff!important;border-color:#0b503b}
.sw-feature-card h3,.sw-tool-card h3{font-size:20px;line-height:1.4;letter-spacing:0;margin:0;font-weight:700}
.sw-feature-card p,.sw-tool-card p{margin:0;font-size:14px;line-height:1.7;color:var(--vp-c-text-2)}
.sw-feature-primary p{color:#dfefe6}
.sw-feature-top{display:flex;align-items:center;gap:12px;flex-wrap:wrap}
.sw-overline{font-size:12px;line-height:1.5;font-weight:700;color:var(--vp-c-text-2)}
.sw-feature-primary .sw-overline{color:#d6efdf}
.sw-icon{display:grid;place-items:center;width:44px;height:44px;flex:none;border-radius:11px;background:#e3efe7;color:#0e6448}
.sw-icon-large{width:48px;height:48px}
.sw-feature-primary .sw-icon{background:#27765b;color:white}
.sw-icon svg{width:24px;height:24px}
.sw-tags{display:flex;flex-wrap:wrap;gap:6px}
.sw-tags span{font-size:12px;line-height:1.5;padding:4px 8px;border-radius:6px;background:var(--vp-c-bg-soft);color:var(--vp-c-text-2)}
.sw-feature-primary .sw-tags span{background:#266d53;color:#f2fff8}
.sw-caution{font-size:12px!important;background:#fff6e2;color:#77531d!important;padding:9px 11px;border-radius:7px;line-height:1.65!important}
.sw-action{margin-top:auto;width:100%;display:flex;align-items:center;justify-content:space-between;gap:10px;padding:11px 14px;border:1px solid var(--vp-c-divider);border-radius:9px;font-size:14px;font-weight:750;color:var(--vp-c-brand-1);background:var(--vp-c-bg-soft)}
.sw-feature-primary .sw-action{background:#fff;color:#0b503b;border-color:#fff}
.sw-subheading{margin-top:28px}
.sw-subheading h3{font-size:18px;margin:0 0 2px}
.sw-subheading p{margin:0;color:var(--vp-c-text-2);font-size:13px}
.sw-tool-card{display:flex;align-items:flex-start;gap:14px;padding:19px}
.sw-tool-body{display:flex;flex-direction:column;align-items:flex-start;gap:10px;min-width:0}
.sw-tool-body h3{font-size:17px}
.sw-inline-link{font-size:13px;font-weight:750;color:var(--vp-c-brand-1);margin-top:auto}
.sw-resource-card{display:flex;align-items:center;gap:13px;padding:15px}
.sw-resource-copy{display:flex;flex-direction:column;flex:1;gap:4px;min-width:0}
.sw-resource-copy strong{font-size:15px;line-height:1.45}
.sw-resource-copy small{font-size:12px;line-height:1.6;color:var(--vp-c-text-2)}
.sw-arrow{font-size:18px;color:var(--vp-c-text-2)}
@media(max-width:760px){.sw-feature-grid,.sw-calculator-grid{grid-template-columns:1fr}.sw-feature-card{padding:18px}.sw-feature-card h3{font-size:19px}}
@media(max-width:600px){.sw-resource-grid{grid-template-columns:1fr;gap:10px}.sw-tool-card{padding:15px}.sw-resource-card{padding:12px}.sw-feature-grid{gap:12px}.sw-feature-card,.sw-tool-card,.sw-resource-card{overflow-wrap:anywhere}}
@media(prefers-reduced-motion:reduce){.sw-feature-card,.sw-tool-card,.sw-resource-card{transition:none;transform:none!important}}
.sw-promo-wrap{margin:16px 0 28px;min-width:0}.sw-promo-summary{display:flex;gap:10px;flex-wrap:wrap;background:var(--vp-c-bg-soft);border:1px solid var(--vp-c-divider);border-radius:12px;padding:13px 15px;color:var(--vp-c-text-2);font-size:13px}.sw-promo-summary span{padding-right:12px}.sw-promo-summary strong{font-variant-numeric:tabular-nums;color:var(--vp-c-brand-1)}.sw-promo-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;margin-top:12px}.sw-promo-card{min-width:0;border:1px solid var(--vp-c-divider);border-radius:13px;padding:17px;background:var(--vp-c-bg);display:flex;flex-direction:column;gap:8px}.sw-promo-top{display:flex;flex-wrap:wrap;justify-content:space-between;gap:8px;font-size:12px;color:var(--vp-c-text-2)}.sw-promo-top span:first-child{border-radius:5px;background:var(--vp-c-bg-soft);padding:2px 6px;color:var(--vp-c-brand-1);font-weight:650}.sw-promo-card h3{font-size:17px;margin:0;line-height:1.5}.sw-promo-card p{font-size:13px;line-height:1.65;color:var(--vp-c-text-2);margin:0;flex:1}.sw-promo-actions{display:flex;gap:16px;flex-wrap:wrap}.sw-promo-actions a{font-size:13px;color:var(--vp-c-brand-1);font-weight:650}.sw-promo-footnote{font-size:12px;color:var(--vp-c-text-2);line-height:1.65;margin-top:12px}
@media(max-width:600px){.sw-promo-grid{grid-template-columns:1fr}.sw-promo-summary{padding:12px}}
</style>
