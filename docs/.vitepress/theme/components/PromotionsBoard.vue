<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import {
  officialPromotionUrl,
  promotionLastReviewed,
  promotionCategories,
  publicPromotions,
  type PublicPromotion
} from '../data/public-promotions'

const keyword = ref('')
const category = ref('all')
const showExpired = ref(false)
// SSR fallback is the date of the last editorial review. Client updates to HK date.
const today = ref(promotionLastReviewed)

onMounted(() => {
  // YYYY-MM-DD in Hong Kong; lexical comparison is safe for ISO dates.
  today.value = new Intl.DateTimeFormat('sv-SE', {
    timeZone: 'Asia/Hong_Kong',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).format(new Date())
})

function remainingDays(end: string) {
  const [y, m, d] = end.split('-').map(Number)
  const [ty, tm, td] = today.value.split('-').map(Number)
  return Math.round((Date.UTC(y, m - 1, d) - Date.UTC(ty, tm - 1, td)) / 86400000)
}

function status(item: PublicPromotion) {
  if (today.value > item.end) return 'expired'
  if (item.start && today.value < item.start) return 'upcoming'
  return remainingDays(item.end) <= 7 ? 'ending' : 'active'
}
function statusText(item: PublicPromotion) {
  const s = status(item)
  if (s === 'expired') return '已過期'
  if (s === 'upcoming') return '未開始'
  if (s === 'ending') return '即將截止'
  return '有效期內'
}
const activeCount = computed(() => publicPromotions.filter(p => ['active', 'ending'].includes(status(p))).length)
const expiredCount = computed(() => publicPromotions.filter(p => status(p) === 'expired').length)
const reviewAge = computed(() => {
  const [y, m, d] = promotionLastReviewed.split('-').map(Number)
  const [ty, tm, td] = today.value.split('-').map(Number)
  return Math.round((Date.UTC(ty, tm - 1, td) - Date.UTC(y, m - 1, d)) / 86400000)
})
const shown = computed(() => {
  const q = keyword.value.trim().toLocaleLowerCase('zh-Hant')
  return publicPromotions
    .filter(p => showExpired.value || status(p) !== 'expired')
    .filter(p => category.value === 'all' || p.category === category.value)
    .filter(p => !q || [p.title, p.summary, p.eligibility, p.caution]
      .some(s => s.toLocaleLowerCase('zh-Hant').includes(q)))
    .sort((a, b) => a.end.localeCompare(b.end) || a.title.localeCompare(b.title, 'zh-Hant'))
})
function categoryName(id: string) {
  return promotionCategories.find(c => c.id === id)?.name || id
}
function resetFilters() {
  keyword.value = ''
  category.value = 'all'
  showExpired.value = false
}
</script>

<template>
  <section class="promo-board" aria-label="公開產品優惠公告">
    <div class="promo-head">
      <div class="promo-eyebrow">PRODUCT PROMOTIONS · OFFICIAL SOURCE</div>
      <h2>限時優惠公告板</h2>
      <p>收錄已由編輯核對的宏利香港<strong>公開客戶優惠摘要</strong>。這不是即時連線，也不是公司的官方公告平台。點選官方連結核對完整資格及條款。</p>
      <div class="promo-meta">
        <span><strong>{{ activeCount }}</strong> 項仍在展示期限內</span>
        <span><strong>{{ expiredCount }}</strong> 項已過期</span>
        <span>上次人工核對：<strong>{{ promotionLastReviewed }}</strong></span>
      </div>
    </div>

    <div v-if="reviewAge > 30" class="promo-stale" role="status">
      本頁優惠摘要已超過30日未重新核實（截至 {{ today }}）。即使尚未到期，也可能提前更改或撤回；請先查閱<a :href="officialPromotionUrl" target="_blank" rel="noopener noreferrer">宏利官網</a>。
    </div>

    <div class="promo-content">
      <div class="promo-filters">
        <div class="promo-field">
          <label for="promo-search">搜尋優惠或產品</label>
          <input id="promo-search" v-model="keyword" type="search" autocomplete="off"
            placeholder="例如：5年、預繳、危疾、年金" />
        </div>
        <div class="promo-field">
          <label for="promo-category">產品／活動類別</label>
          <select id="promo-category" v-model="category">
            <option value="all">所有類別</option>
            <option v-for="c in promotionCategories" :key="c.id" :value="c.id">{{ c.name }}</option>
          </select>
        </div>
      </div>
      <div class="promo-tools">
        <label class="promo-check"><input v-model="showExpired" type="checkbox" /> 顯示已過期活動（歷史參考）</label>
        <span>找到 {{ shown.length }} 項公告</span>
        <button v-if="keyword || category !== 'all' || showExpired" type="button" @click="resetFilters">清除篩選</button>
      </div>

      <div v-if="shown.length" class="promo-cards">
        <article v-for="item in shown" :key="item.id" class="promo-card">
          <div class="promo-card-top">
            <span class="promo-category">{{ categoryName(item.category) }}</span>
            <span class="promo-status" :class="'promo-status-' + status(item)">{{ statusText(item) }}</span>
          </div>
          <h3>{{ item.title }}</h3>
          <p class="promo-summary">{{ item.summary }}</p>
          <dl class="promo-dates">
            <div><dt>推廣日期</dt><dd>{{ item.start || '起始日期請見官網' }} 至 {{ item.end }}</dd></div>
            <div><dt>資格摘要</dt><dd>{{ item.eligibility }}</dd></div>
          </dl>
          <p class="promo-caution"><strong>核實提醒：</strong>{{ item.caution }}</p>
          <div class="promo-card-bottom">
            <span>資料核對：{{ item.verified }}</span>
            <a :href="item.source" target="_blank" rel="noopener noreferrer">查看宏利官方優惠及條款 ↗</a>
          </div>
        </article>
      </div>

      <div v-else class="promo-empty" role="status">
        <strong>{{ expiredCount === publicPromotions.length && !showExpired ? '目前沒有展示期限內的已核對優惠' : '找不到符合條件的優惠' }}</strong>
        <p>請前往宏利官方網站查看當期公告，或選擇「顯示已過期活動」查閱歷史資料。</p>
        <a :href="officialPromotionUrl" target="_blank" rel="noopener noreferrer">開啟宏利最新客戶優惠 ↗</a>
        <button type="button" @click="resetFilters">清除篩選</button>
      </div>
      <p class="promo-foot">備註：本網站不會即時同步宏利官方優惠。每筆摘要只代表上述核對日期的公開資料；即使系統顯示「有效期內」，亦不保證仍可申請或符合資格。正式條款、版本、產品及合規批准均以公司最新核准資料為準。</p>
    </div>
  </section>
</template>

<style scoped>
.promo-board{margin:20px 0 30px;border:1px solid var(--vp-c-divider);border-radius:15px;overflow:hidden;background:var(--vp-c-bg);color:var(--vp-c-text-1)}
.promo-head{padding:23px;background:var(--vp-c-bg-soft);border-bottom:1px solid var(--vp-c-divider)}
.promo-eyebrow{font-size:11px;font-weight:750;letter-spacing:.11em;color:var(--vp-c-brand-1)}
.promo-board h2,.promo-board h3{border:0;padding:0}
.promo-board h2{font-size:23px;line-height:1.35;margin:7px 0 10px}
.promo-head p{font-size:13px;line-height:1.75;color:var(--vp-c-text-2);margin:0}
.promo-meta{display:flex;gap:10px;flex-wrap:wrap;margin-top:16px}
.promo-meta span{font-size:12px;border:1px solid var(--vp-c-divider);border-radius:8px;padding:7px 10px;background:var(--vp-c-bg)}
.promo-meta strong{color:var(--vp-c-brand-1)}
.promo-stale{padding:12px 23px;background:var(--vp-c-warning-soft);border-bottom:1px solid var(--vp-c-divider);font-size:12px;line-height:1.7}
.promo-stale a{font-weight:700}
.promo-content{padding:21px}
.promo-filters{display:grid;grid-template-columns:1fr 1fr;gap:13px}
.promo-field{display:flex;flex-direction:column;gap:6px}
.promo-field label{font-size:12px;font-weight:700}
.promo-field input,.promo-field select{width:100%;min-width:0;border:1px solid var(--vp-c-divider);border-radius:8px;padding:10px 11px;background:var(--vp-c-bg);font-size:13px;color:var(--vp-c-text-1)}
.promo-tools{display:flex;gap:11px;align-items:center;justify-content:space-between;flex-wrap:wrap;margin:15px 0;font-size:12px;color:var(--vp-c-text-2)}
.promo-check{display:inline-flex;gap:7px;align-items:center;cursor:pointer}
.promo-check input{accent-color:var(--vp-c-brand-1)}
.promo-tools button,.promo-empty button{color:var(--vp-c-brand-1);font-size:12px;font-weight:700;cursor:pointer}
.promo-cards{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:13px}
.promo-card{border:1px solid var(--vp-c-divider);border-radius:12px;padding:16px;min-width:0}
.promo-card-top{display:flex;justify-content:space-between;gap:10px;align-items:center}
.promo-category{font-size:11px;color:var(--vp-c-brand-1);font-weight:700}
.promo-status{padding:4px 8px;border-radius:8px;font-size:11px;font-weight:700;background:var(--vp-c-bg-soft);color:var(--vp-c-text-2);white-space:nowrap}
.promo-status-ending{background:var(--vp-c-warning-soft);color:var(--vp-c-warning-1)}
.promo-status-expired{background:var(--vp-c-bg-soft);color:var(--vp-c-text-3)}
.promo-status-active{background:var(--vp-c-brand-soft);color:var(--vp-c-brand-1)}
.promo-card h3{font-size:16px;line-height:1.5;margin:9px 0}
.promo-summary{font-size:13px;line-height:1.7;margin:0 0 11px;font-weight:650}
.promo-dates{font-size:12px;margin:0;line-height:1.65}
.promo-dates div{margin:6px 0}
.promo-dates dt{font-weight:700}
.promo-dates dd{margin:0;color:var(--vp-c-text-2)}
.promo-caution{background:var(--vp-c-bg-soft);border-radius:7px;padding:10px;font-size:12px;line-height:1.65;margin:12px 0}
.promo-card-bottom{display:flex;align-items:flex-end;justify-content:space-between;flex-wrap:wrap;gap:8px;border-top:1px solid var(--vp-c-divider);padding-top:11px;font-size:11px}
.promo-card-bottom span{color:var(--vp-c-text-3)}
.promo-card-bottom a{font-size:12px;color:var(--vp-c-brand-1);font-weight:750}
.promo-empty{text-align:center;padding:28px 12px;border:1px dashed var(--vp-c-divider);border-radius:9px;font-size:13px}
.promo-empty p{margin:9px 0}
.promo-empty button{display:block;margin:14px auto 0}
.promo-foot{font-size:11px;line-height:1.8;color:var(--vp-c-text-2);margin:19px 0 0}
@media(max-width:700px){.promo-content{padding:14px}.promo-head{padding:17px}.promo-filters,.promo-cards{grid-template-columns:1fr}.promo-board h2{font-size:21px}}
</style>