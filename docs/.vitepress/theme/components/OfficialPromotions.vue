<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import data from '../data/public-promotions.json'
import { hongKongISODate, promotionStatus, type PromotionStatus } from '../data/promotion-status'

type Offer = (typeof data.offers)[number]
type DeadlineReview = {
  submissionStart?: string
  submissionDeadline: string
  approvalDeadline: string
  status: 'deadline-checked' | 'source-conflict'
  referencePage: number
  checkedAt: string
  note: string
}
const deadlineReviews: Partial<Record<string, DeadlineReview>> = data.deadlineReviews as Record<string, DeadlineReview>
const category = ref('全部')
const display = ref<'current' | 'all' | 'expired'>('current')
const search = ref('')
const today = ref(hongKongISODate(new Date()))
let dayTimer: ReturnType<typeof setInterval> | undefined
onMounted(() => {
  today.value = hongKongISODate(new Date())
  dayTimer = setInterval(() => { today.value = hongKongISODate(new Date()) }, 60_000)
})
onUnmounted(() => { if (dayTimer) clearInterval(dayTimer) })

const status = (o: Offer): PromotionStatus => promotionStatus(today.value, o.startDate, o.endDate)
const categories = computed(() => ['全部', ...new Set(data.offers.map(o => o.category))])
const visible = computed(() => {
  const term = search.value.trim().toLocaleLowerCase('zh-HK')
  return data.offers.filter(o => {
    const state = status(o)
    if (display.value === 'current' && (state === 'expired' || state === 'upcoming')) return false
    if (display.value === 'expired' && state !== 'expired') return false
    if (category.value !== '全部' && o.category !== category.value) return false
    return !term || [o.title, o.summary, o.category, ...o.products].join(' ').toLocaleLowerCase('zh-HK').includes(term)
  }).sort((a, b) => a.endDate.localeCompare(b.endDate) ||
    Number(b.featured) - Number(a.featured) || a.title.localeCompare(b.title, 'zh-Hant-HK'))
})
const reviewedOffers = computed(() => visible.value.map(offer => ({ offer, review: deadlineReviews[offer.id] })))
const formatDate = (day: string) => day.replace(/-/g, '/')
function reset() { category.value = '全部'; display.value = 'current'; search.value = '' }
function statusName(o: Offer) {
  const state = status(o)
  if (state === 'expired') return '已過期'
  if (state === 'upcoming') return '尚未開始'
  return state === 'ending' ? '即將截止' : '所載日期內'
}
</script>

<template>
  <section class="promotions-panel" aria-label="宏利產品優惠列表">
    <div class="promo-top">
      <p>分開查看推廣期、遞交期間與批核截止。遞交期間最後一日為遞交截止；批核截止不是繳費或兌換期限。</p>
      <a :href="data.officialHub" target="_blank" rel="noopener noreferrer">宏利官方優惠總覽 ↗</a>
    </div>

    <div class="promo-controls">
      <div class="promo-fields">
        <div class="promo-search">
          <label for="promo-keyword">搜尋優惠或產品</label>
          <input id="promo-keyword" v-model="search" type="search" placeholder="例如：儲蓄、危疾、預繳" autocomplete="off"/>
        </div>
        <div>
          <label for="promo-category">產品類別</label>
          <select id="promo-category" v-model="category">
            <option v-for="c in categories" :key="c" :value="c">{{c}}</option>
          </select>
        </div>
      </div>
      <div class="promo-tabs" role="group" aria-label="優惠篩選">
        <button type="button" :aria-pressed="display==='current'" :class="{active:display==='current'}" @click="display='current'">所載期間內</button>
        <button type="button" :aria-pressed="display==='all'" :class="{active:display==='all'}" @click="display='all'">全部</button>
        <button type="button" :aria-pressed="display==='expired'" :class="{active:display==='expired'}" @click="display='expired'">已過期</button>
      </div>
    </div>

    <div class="promo-result">
      <span>找到 <strong>{{visible.length}}</strong> 項優惠資訊</span>
      <button v-if="display!=='current'||category!=='全部'||search" type="button" @click="reset">重設篩選</button>
    </div>

    <div v-if="visible.length" class="promo-cards">
      <article v-for="{ offer: o, review } in reviewedOffers" :key="o.id" class="promo-card">
        <div class="promo-card-top">
          <span class="promo-category">{{o.category}}</span>
          <span class="promo-status" :class="status(o)">{{statusName(o)}}</span>
        </div>
        <h3>{{o.title}}</h3>
        <p class="promo-summary">{{o.summary}}</p>
        <dl class="promo-deadlines">
          <div><dt>{{ o.startDate ? '推廣期' : '推廣期截止' }}</dt><dd>{{ o.startDate ? formatDate(o.startDate) + ' 至 ' : '' }}<time :datetime="o.endDate">{{formatDate(o.endDate)}}</time></dd></div>
          <div>
            <dt>{{ review?.submissionStart ? '遞交期間' : '遞交截止' }}</dt>
            <dd v-if="review">
              <template v-if="review.submissionStart"><time :datetime="review.submissionStart">{{formatDate(review.submissionStart)}}</time> 至 </template>
              <time :datetime="review.submissionDeadline">{{formatDate(review.submissionDeadline)}}</time>
            </dd>
            <dd v-else>未核對</dd>
          </div>
          <div><dt>批核截止</dt><dd><time v-if="review" :datetime="review.approvalDeadline">{{formatDate(review.approvalDeadline)}}</time><span v-else>未核對</span></dd></div>
          <div><dt>條款核對狀態</dt><dd :class="{ 'promo-conflict': review?.status === 'source-conflict' }">{{ review?.status === 'source-conflict' ? '單張與總覽日期不一致' : review ? '已核對條款所列日期' : '僅整理官網推廣期' }}</dd></div>
        </dl>
        <p v-if="review?.status === 'source-conflict'" class="promo-conflict-note">{{review.note}}</p>
        <div class="promo-products">
          <strong>適用產品</strong>
          <p>{{o.products.slice(0,3).join(' · ')}}</p>
          <details v-if="o.products.length>3" class="promo-more">
            <summary>其餘 {{o.products.length-3}} 款產品</summary>
            <p>{{o.products.slice(3).join(' · ')}}</p>
          </details>
        </div>
        <a class="promo-source" :href="o.sourceUrl" target="_blank" rel="noopener noreferrer">{{status(o)==='expired' ? '官方連結（可能已更新） ↗' : '查看優惠詳情（宏利官方） ↗'}}</a>
        <details class="promo-detail">
          <summary>條件及資料說明</summary>
          <p><strong>核對重點：</strong>{{o.notes}}</p>
          <p v-if="review && status(o)!=='expired'">
            <a :href="o.sourceUrl + '#page=' + review.referencePage" target="_blank" rel="noopener noreferrer">查看單張條款第 {{review.referencePage}} 頁 ↗</a>
            <small>（日期核對：{{formatDate(review.checkedAt)}}）</small>
          </p>
          <p v-if="review?.status === 'deadline-checked'">{{review.note}}</p>
          <small>所載日期不代表客戶符合優惠資格，請以正式條款為準。</small>
        </details>
      </article>
    </div>
    <div v-else class="promo-empty" role="status">
      <strong>沒有符合條件的優惠資訊</strong>
      <p>可以調整篩選，或直接查看宏利官方最新公告。</p>
      <button type="button" @click="reset">重設篩選</button>
    </div>
    <p class="promo-footnote">
      本頁整理宏利香港官方公開資訊，並非即時優惠或個別客戶資格確認。請以最新正式條款及適用司法管轄區的要求為準。
    </p>
  </section>
</template>

<style scoped>
.promotions-panel{margin:18px 0 28px;color:var(--vp-c-text-1)}
.promo-top{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px 16px;margin:0 0 15px}
.promo-top p{margin:0;font-size:13px;line-height:1.6;color:var(--vp-c-text-2)}
.promo-top a{font-size:13px;font-weight:750;color:var(--vp-c-brand-1);text-underline-offset:3px}
.promo-controls{border:1px solid var(--vp-c-divider);border-radius:13px;padding:14px;background:var(--vp-c-bg)}
.promo-fields{display:grid;grid-template-columns:minmax(0,1.7fr) minmax(0,1fr);gap:12px}
.promo-fields>div{display:flex;flex-direction:column;gap:5px}
.promo-fields label{font-size:12px;font-weight:700}
.promo-fields input,.promo-fields select{background:var(--vp-c-bg);border:1px solid var(--vp-c-divider);border-radius:9px;color:var(--vp-c-text-1);padding:10px 12px;font-size:14px;width:100%;min-width:0;min-height:44px}
.promo-tabs{display:flex;gap:7px;flex-wrap:wrap;margin-top:13px}
.promo-tabs button{font-size:12px;padding:9px 12px;min-height:42px;cursor:pointer;border:1px solid var(--vp-c-divider);border-radius:9px;background:var(--vp-c-bg-soft);color:var(--vp-c-text-1);font-weight:700}
.promo-tabs button.active{background:var(--vp-c-brand-soft);border-color:var(--vp-c-brand-1);color:var(--vp-c-brand-1)}
.promo-result{margin:15px 0 10px;display:flex;gap:12px;align-items:center;justify-content:space-between;font-size:12px;color:var(--vp-c-text-2)}
.promo-result button{background:none;border:0;color:var(--vp-c-brand-1);font-size:12px;font-weight:750;cursor:pointer}
.promo-cards{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:13px}
.promo-card{border:1px solid var(--vp-c-divider);border-radius:13px;padding:16px;display:flex;flex-direction:column;gap:10px;min-width:0;background:var(--vp-c-bg);box-shadow:var(--nj-shadow)}
.promo-card-top{display:flex;justify-content:space-between;align-items:center;gap:9px}
.promo-category{color:var(--vp-c-brand-1);font-size:12px;font-weight:750}
.promo-status{font-size:11px;border-radius:99px;background:var(--vp-c-bg-soft);color:var(--vp-c-text-2);padding:4px 9px;white-space:nowrap;font-weight:750}
.promo-status.ending{color:#956018;background:var(--vp-c-warning-soft)}
.promo-status.current{color:var(--vp-c-brand-1);background:var(--vp-c-brand-soft)}
.promo-card h3{font-size:16px;line-height:1.5;margin:0;padding:0;border:0}
.promo-summary{margin:0;font-size:13px;line-height:1.7}
.promo-products{font-size:12px;line-height:1.65;padding:10px 12px;background:var(--vp-c-bg-soft);border-radius:9px}
.promo-products strong{font-size:12px}
.promo-products p{margin:4px 0 0}
.promo-more summary{margin-top:6px;color:var(--vp-c-brand-1);cursor:pointer;font-size:12px;font-weight:700}
.promo-deadlines{margin:0;padding:10px 12px;border:1px solid var(--vp-c-divider);border-radius:9px;font-size:12px;line-height:1.5}
.promo-deadlines>div{display:grid;grid-template-columns:7em minmax(0,1fr);gap:8px;padding:3px 0}
.promo-deadlines dt{color:var(--vp-c-text-2)}
.promo-deadlines dd{margin:0;font-weight:650;overflow-wrap:anywhere}
.promo-deadlines time{font-variant-numeric:tabular-nums}
.promo-conflict,.promo-conflict-note{color:var(--vp-c-warning-1)}
.promo-card .promo-conflict-note{font-size:12px;line-height:1.6;margin:0}
.promo-source{display:block;text-align:center;padding:10px 13px;min-height:43px;border:1px solid var(--vp-c-brand-1);border-radius:9px;color:var(--vp-c-brand-1);font-size:13px;font-weight:750;text-decoration:none;margin-top:auto}
.promo-detail{border-top:1px solid var(--vp-c-divider);padding-top:8px}
.promo-detail summary{font-size:12px;font-weight:700;color:var(--vp-c-text-2);cursor:pointer;padding:4px 0}
.promo-detail p{font-size:12px;line-height:1.65;margin:9px 0}
.promo-detail small{color:var(--vp-c-text-3);font-size:11px}
.promo-empty{padding:24px 15px;text-align:center;border:1px dashed var(--vp-c-divider);border-radius:10px}
.promo-empty p{font-size:13px;color:var(--vp-c-text-2)}
.promo-empty button{padding:10px 14px;background:var(--vp-c-brand-1);color:var(--vp-c-bg);border:0;border-radius:9px;cursor:pointer}
.promo-footnote{font-size:11px;color:var(--vp-c-text-2);line-height:1.75;margin:15px 0 0}
.promotions-panel :is(button,a,input,select,summary):focus-visible{outline:3px solid var(--vp-c-brand-1);outline-offset:3px}
@media(max-width:670px){.promo-cards,.promo-fields{grid-template-columns:1fr}.promo-card{padding:15px}.promo-top{align-items:flex-start}.promo-controls{padding:12px}.promo-tabs button{flex:1;min-width:85px}.promo-source{min-height:48px}}
</style>
