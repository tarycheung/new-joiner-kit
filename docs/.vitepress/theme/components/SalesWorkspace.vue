<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import promotions from '../data/public-promotions.json'
import { hongKongISODate, promotionStatus } from '../data/promotion-status'

defineProps({ section: { type: String, required: true } })

// Date-only status is computed in Hong Kong time, never from the visitor's timezone.
// Start blank for SSR/hydration parity. Do not confuse published listings with live eligibility.
const today = ref('')
onMounted(() => { today.value = hongKongISODate(new Date()) })
const allOffers = promotions.offers
const offerStatus = (offer: typeof allOffers[number]) =>
  today.value ? promotionStatus(today.value, offer.startDate || null, offer.endDate) : 'current'
const activeCount = computed(() =>
  today.value ? allOffers.filter(offer => offerStatus(offer) === 'current' || offerStatus(offer) === 'ending').length : null
)
const expiredCount = computed(() =>
  today.value ? allOffers.filter(offer => offerStatus(offer) === 'expired').length : null
)
const expiryLabel = (date: string) => date.replaceAll('-', '/')
const selectedIds = ['q4-savings', 'cross-sell', 'advance4', 'harvest']
const featuredOffers = selectedIds.map(id => allOffers.find(o => o.id === id)).filter((o): o is typeof allOffers[number] => !!o)
function statusLabel(offer: typeof allOffers[number]): string {
  if (!today.value) return '按香港日期更新'
  const state = offerStatus(offer)
  return state === 'expired' ? '活動已結束' : state === 'upcoming' ? '尚未開始' : state === 'ending' ? '即將截止' : '所載活動期內'
}
const tools = [
  {
    title: '計劃書宣傳圖生成器', category: '方案圖表', href: '/tools/proposal-generator/',
    description: 'GS／宏摯家傳承的 5 年繳費母版、現金價值、提款方案及 JPG 宣傳圖。',
    note: '目前正式母版為多年度繳費；整付利益不可直接套用。',
    icon: 'chart', tags: ['5 年繳', '提款方案', 'JPG']
  },
  {
    title: 'GS 整付優惠試算', category: '單次繳費', href: '/tools/gs-single-premium/',
    description: '以共用資料庫的 3%／3.5%／4% 美元整付級距，試算折扣與折扣後保費。',
    note: '僅保費折扣；不估算保單現金價值或 IRR。',
    icon: 'wallet', tags: ['GS 整付', '共用折扣資料', 'USD']
  },
  {
    title: '提前預繳優惠計算器', category: '保費預繳', href: '/tools/premium-calculator/',
    description: '5 年繳保單的分期折扣、預繳保費及預繳利息試算，支援 JPG。',
    note: '預繳利息不等同保單回報率。',
    icon: 'calculator', tags: ['5 年繳', '預繳 4 年', 'JPG']
  },
  {
    title: '組合投保優惠計算器', category: '保障＋儲蓄', href: '/tools/combo-calculator/',
    description: '檢查合資格的保障與儲蓄產品配對，試算第二年額外折扣。',
    note: '整付保費不自動納入需要指定繳費期的組合優惠。',
    icon: 'layers', tags: ['組合優惠', '指定繳費期', 'JPG']
  }
]
const steps = [
  { n: '01', title: '核對當期優惠', detail: '先查申請、繳款與批核期限及適用產品。', href: '/promotions' },
  { n: '02', title: '計算實付保費', detail: '按整付、預繳或組合情況選擇正確工具。', href: '/tools/gs-single-premium/' },
  { n: '03', title: '製作方案圖表', detail: '使用適用的正式利益數據生成示意圖。', href: '/tools/proposal-generator/' },
  { n: '04', title: '核對付款指引', detail: '確認付款渠道、官方保費匯率及入帳要求。', href: '/policy-management' }
]
const resources = [
  { title: '最新產品優惠', description: '14 項官方優惠索引、原始文件及所載期限', href: '/promotions', icon: 'ticket' },
  { title: '保單管理', description: '保費付款匯率、付款方式及指引', href: '/policy-management', icon: 'wallet' },
  { title: '首次面談與 FNA', description: '需求分析與適合性討論', href: '/fna-interview', icon: 'clipboard' },
  { title: '客戶異議處理', description: '溝通練習及常見問題', href: '/objection-roleplay', icon: 'message' },
  { title: '第一張保單 SOP', description: '從面談、文件到提交的基本工作流程', href: '/workflow', icon: 'list' }
]
const icons: Record<string, string> = {
  chart: 'M3 3v18h18 M7 17v-5 M12 17V8 M17 17V4',
  calculator: 'M5 3h14v18H5z M8 7h8 M8 11h1 M12 11h1 M16 11h1 M8 15h1 M12 15h1 M16 15h1',
  layers: 'M12 3 22 8 12 13 2 8 12 3 M2 12l10 5 10-5 M2 16l10 5 10-5',
  ticket: 'M3 6h18v4a2 2 0 0 0 0 4v4H3v-4a2 2 0 0 0 0-4z M13 7v2 M13 11v2 M13 15v2',
  wallet: 'M3 6h18v14H3z M3 6V4h16 M16 12h6v4h-6z',
  clipboard: 'M9 4H5v17h14V4h-4 M9 2h6v5H9z M8 12h8 M8 16h6',
  message: 'M4 4h16v13H9l-5 4z M8 9h8 M8 12h5',
  list: 'M8 6h13 M8 12h13 M8 18h13 M3 6h1 M3 12h1 M3 18h1'
}
</script>
<template>
  <div v-if="section==='snapshot'" class="sw-snapshot" aria-label="官方優惠資料庫概覽">
    <div class="sw-snapshot-text">
      <span class="sw-kicker">OFFICIAL PROMOTION INDEX</span>
      <h2>從優惠資料到方案試算，一站完成</h2>
      <p>優先使用宏利公開優惠及 New Joiner Kit 共用級距，不再靠記憶輸入折扣。資料庫只供方案教學，正式優惠仍須符合公司當期條款。</p>
      <div class="sw-snapshot-meta">最近整庫覆核：{{promotions.lastReviewed}} · <span v-if="today">香港日期：{{today}}</span><span v-else>按香港日期核對活動期限</span></div>
    </div>
    <div class="sw-pulse">
      <div><strong>{{ allOffers.length }}</strong><span>優惠索引</span></div>
      <div><strong>{{ activeCount === null ? '—' : activeCount }}</strong><span>所載期間內</span></div>
      <div><strong>{{ expiredCount === null ? '—' : expiredCount }}</strong><span>已過期</span></div>
    </div>
  </div>

  <div v-else-if="section==='tools'" class="sw-grid" aria-label="銷售試算工具">
    <a v-for="tool in tools" :key="tool.href" :href="tool.href" class="sw-tool">
      <div class="sw-tool-head">
        <span class="sw-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path :d="icons[tool.icon]"/></svg></span>
        <span class="sw-kind">{{tool.category}}</span>
      </div>
      <h3>{{tool.title}}</h3>
      <p>{{tool.description}}</p>
      <div class="sw-tags"><span v-for="tag in tool.tags" :key="tag">{{tag}}</span></div>
      <small class="sw-note">{{tool.note}}</small>
      <span class="sw-action">開啟工具 <span aria-hidden="true">→</span></span>
    </a>
  </div>

  <div v-else-if="section==='promotions'" class="sw-promotion-grid" aria-label="推薦查閱的優惠">
    <div v-for="offer in featuredOffers" :key="offer.id" class="sw-promo">
      <div class="sw-promo-head"><span>{{statusLabel(offer)}}</span><span class="sw-promo-date">截至 {{expiryLabel(offer.endDate)}}</span></div>
      <h3>{{offer.title}}</h3>
      <p>{{offer.summary}}</p>
      <div class="sw-links"><a href="/promotions">詳細優惠</a><a v-if="offer.sourceUrl" :href="offer.sourceUrl" rel="noopener noreferrer" target="_blank">官方單張 ↗</a></div>
    </div>
    <div class="sw-promo-footer">
      <span>2026 年 12 月 31 日截止的活動，2027 年起會按香港日期顯示「活動已結束」；不會自動沿用原折扣。</span>
      <a href="/promotions">查看全部優惠 →</a>
    </div>
  </div>

  <div v-else-if="section==='workflow'" class="sw-steps" aria-label="四步銷售流程">
    <a v-for="step in steps" :key="step.n" :href="step.href" class="sw-step">
      <span class="sw-step-no">{{step.n}}</span>
      <strong>{{step.title}}</strong>
      <span>{{step.detail}}</span>
      <span class="sw-step-arrow" aria-hidden="true">↗</span>
    </a>
  </div>

  <div v-else-if="section==='resources'" class="sw-resources">
    <a v-for="resource in resources" :key="resource.href" :href="resource.href" class="sw-resource">
      <span class="sw-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path :d="icons[resource.icon]"/></svg></span>
      <span class="sw-resource-text"><strong>{{resource.title}}</strong><small>{{resource.description}}</small></span>
      <span aria-hidden="true" class="sw-chevron">›</span>
    </a>
  </div>
</template>
<style scoped>
.sw-snapshot,.sw-grid,.sw-promotion-grid,.sw-steps,.sw-resources{min-width:0;margin:12px 0 25px}
.sw-snapshot{background:linear-gradient(120deg,#0b4c39,#176749);border-radius:16px;color:#fff;padding:25px;display:grid;grid-template-columns:minmax(0,1fr) minmax(220px,.6fr);gap:22px;align-items:center}
.sw-kicker{font-size:11px;letter-spacing:.16em;font-weight:750;color:#d4eadd}
.sw-snapshot h2{font-size:clamp(20px,3vw,26px);line-height:1.35;margin:9px 0;color:#fff!important;border:0;padding:0}
.sw-snapshot p{font-size:14px;line-height:1.75;margin:0;color:#e0f0e7}
.sw-snapshot-meta{margin-top:13px;color:#d4eadf;font-size:12px}
.sw-pulse{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px}
.sw-pulse>div{background:#ffffff18;border:1px solid #ffffff30;border-radius:12px;padding:14px 9px;text-align:center}
.sw-pulse strong{display:block;font-size:clamp(21px,3vw,28px);font-weight:750;font-variant-numeric:tabular-nums}
.sw-pulse span{font-size:12px;color:#e1f1e8}
.sw-grid,.sw-promotion-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}
.sw-tool,.sw-promo,.sw-step,.sw-resource{min-width:0;border:1px solid var(--vp-c-divider);border-radius:14px;background:var(--vp-c-bg);color:var(--vp-c-text-1);text-decoration:none!important}
.sw-tool{display:flex;flex-direction:column;align-items:flex-start;gap:11px;padding:19px;transition:border-color .18s,box-shadow .18s}
.sw-tool:hover,.sw-tool:focus-visible,.sw-resource:hover,.sw-resource:focus-visible,.sw-step:hover,.sw-step:focus-visible{border-color:var(--vp-c-brand-1);box-shadow:0 3px 14px #0b4d381b}
.sw-tool-head{display:flex;align-items:center;justify-content:space-between;width:100%;gap:10px}
.sw-icon{display:grid;place-items:center;flex:none;width:43px;height:43px;border-radius:11px;background:var(--vp-c-brand-soft);color:var(--vp-c-brand-1)}
.sw-icon svg{width:23px;height:23px}
.sw-kind{font-size:12px;color:var(--vp-c-text-2);background:var(--vp-c-bg-soft);padding:4px 9px;border-radius:7px}
.sw-tool h3,.sw-promo h3{font-size:18px;font-weight:720;line-height:1.35;margin:0}
.sw-tool p,.sw-promo p{color:var(--vp-c-text-2);font-size:14px;line-height:1.7;margin:0;flex:1}
.sw-tags{display:flex;flex-wrap:wrap;gap:6px}
.sw-tags span{font-size:12px;border-radius:6px;padding:3px 7px;color:var(--vp-c-text-2);background:var(--vp-c-bg-soft)}
.sw-note{font-size:12px;color:var(--vp-c-text-3);line-height:1.6}
.sw-action{margin-top:auto;width:100%;display:flex;align-items:center;justify-content:space-between;border-top:1px solid var(--vp-c-divider);padding-top:11px;font-weight:720;font-size:14px;color:var(--vp-c-brand-1)}
.sw-promotion-grid{gap:11px}
.sw-promo{padding:17px;display:flex;flex-direction:column;gap:10px}
.sw-promo-head{display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between;color:var(--vp-c-text-2);font-size:12px}
.sw-promo-head>span:first-child{padding:3px 8px;border:1px solid var(--vp-c-divider);border-radius:7px;background:var(--vp-c-bg-soft)}
.sw-promo-date{font-variant-numeric:tabular-nums}
.sw-links{display:flex;gap:16px;flex-wrap:wrap;margin-top:auto;padding-top:9px}
.sw-links a,.sw-promo-footer a{color:var(--vp-c-brand-1);font-size:13px;font-weight:700}
.sw-promo-footer{grid-column:1/-1;display:flex;flex-wrap:wrap;gap:10px;justify-content:space-between;align-items:center;border-top:1px solid var(--vp-c-divider);padding-top:12px;color:var(--vp-c-text-2);font-size:12px;line-height:1.6}
.sw-steps{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:9px}
.sw-step{padding:15px;display:grid;gap:8px;position:relative}
.sw-step-no{color:var(--vp-c-brand-1);font-size:13px;font-weight:800}
.sw-step strong{font-size:15px;line-height:1.4}
.sw-step>span:nth-child(3){color:var(--vp-c-text-2);font-size:12px;line-height:1.6}
.sw-step-arrow{position:absolute;right:12px;top:13px;color:var(--vp-c-brand-1)}
.sw-resources{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
.sw-resource{padding:13px;display:flex;gap:12px;align-items:center}
.sw-resource-text{display:grid;gap:3px;flex:1;min-width:0}
.sw-resource-text strong{font-size:14px}
.sw-resource-text small{font-size:12px;line-height:1.6;color:var(--vp-c-text-2)}
.sw-chevron{color:var(--vp-c-text-2);font-size:25px}
@media(max-width:720px){.sw-snapshot{grid-template-columns:1fr;padding:20px}.sw-grid,.sw-promotion-grid,.sw-resources{grid-template-columns:1fr}.sw-steps{grid-template-columns:repeat(2,minmax(0,1fr))}.sw-promo-footer{grid-column:1}}
@media(max-width:390px){.sw-steps{grid-template-columns:1fr}}
@media(prefers-reduced-motion:reduce){.sw-tool{transition:none}}
</style>
