<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import data from '../data/public-promotions.json'
import { hongKongISODate, promotionStatus, daysUntil, requiresSourceReview, type PromotionStatus } from '../data/promotion-status'

type Offer = (typeof data.offers)[number]

const category = ref('全部')
const display = ref<'current' | 'all' | 'expired' | 'review'>('current')
const search = ref('')
const today = ref(hongKongISODate(new Date()))
let dayTimer: ReturnType<typeof setInterval> | undefined
onMounted(()=>{
  today.value=hongKongISODate(new Date())
  dayTimer=setInterval(()=>{today.value=hongKongISODate(new Date())},60_000)
})
onUnmounted(()=>{if(dayTimer)clearInterval(dayTimer)})
const status=(o:Offer):PromotionStatus=>promotionStatus(today.value,o.startDate,o.endDate)
const categories=computed(()=>['全部',...new Set(data.offers.map(x=>x.category))])
const sourceMismatch=(o:Offer)=>'sourceMismatch' in o && o.sourceMismatch===true
const requiresOfferReview=(o:Offer)=>sourceMismatch(o)||requiresSourceReview(today.value,o.reviewedAt,7)
const reviewCount=computed(()=>data.offers.filter(requiresOfferReview).length)
const currentCount=computed(()=>data.offers.filter(o=>(status(o)==='current'||status(o)==='ending')&&!sourceMismatch(o)).length)
const endingCount=computed(()=>data.offers.filter(o=>status(o)==='ending').length)
const stale=computed(()=>requiresSourceReview(today.value,data.lastReviewed,7))
const visible=computed(()=>{
  const term=search.value.trim().toLocaleLowerCase('zh-HK')
  return data.offers.filter(o=>{
    const state=status(o)
    if(display.value==='current' && (state==='expired'||state==='upcoming'||sourceMismatch(o)))return false
    if(display.value==='expired' && state!=='expired')return false
    if(display.value==='review' && !requiresOfferReview(o))return false
    if(category.value!=='全部' && o.category!==category.value)return false
    return !term || [o.title,o.summary,o.category,...o.products].join(' ').toLocaleLowerCase('zh-HK').includes(term)
  }).sort((a,b)=>{
    // Within each tab, earliest deadline first; stable by verified source ID.
    const n=a.endDate.localeCompare(b.endDate)
    return n || Number(b.featured)-Number(a.featured) || a.title.localeCompare(b.title,'zh-Hant-HK')
  })
})
function formatDate(day:string){return day.replace(/-/g,'/')}
function reset(){category.value='全部';display.value='current';search.value=''}
function statusName(o:Offer){
  if(sourceMismatch(o))return '來源版本待核實'
  const state=status(o)
  if(state==='expired')return '所載日期已過期'
  if(state==='upcoming')return '所載日期未開始'
  if(requiresOfferReview(o))return '所載日期內 · 待覆核'
  return state==='ending'?'所載日期即將截止':'所載日期範圍內'
}
</script>

<template>
  <div class="promotions-panel">
    <div class="promo-hero">
      <div class="promo-eyebrow">PUBLIC OFFERS · MANULIFE HONG KONG</div>
      <h2>最新產品優惠公告</h2>
      <p>將宏利香港<strong>官方公開</strong>的客戶推廣集中成可搜尋的索引，協助新人了解優惠類別、期限和適用產品；不是本團隊的獨立報價或推廣承諾。</p>
      <div class="promo-stats">
        <div><strong>{{currentCount}}</strong><span>索引所載日期內</span></div>
        <div><strong>{{endingCount}}</strong><span>7天內到期</span></div>
        <div><strong>{{reviewCount}}</strong><span>須重新核對來源</span></div>
      </div>
      <div class="promo-dates">
        <span>宏利官網優惠總覽核對：<strong>{{data.lastReviewed}}</strong></span>
        <span>判斷日期（香港時間）：<strong>{{today}}</strong></span>
      </div>
      <p v-if="stale" class="promo-stale" role="status">距離上次人工核實已超過7天，公告仍可查閱，但不能依本頁推定優惠有效或向客戶報價。請先核對宏利官網及當期正式文件。</p>
    </div>

    <div class="promo-main">
      <div class="promo-note">
        <strong>請勿單憑本頁宣傳優惠</strong>
        <p>官網、下載單張及內部通告的更新可能不同步，且公司可按條款更改或終止活動。實際資格、折扣計算、批核、適用地區及推廣期須先核對最新正式版本。部分官方推廣單張禁止在中國內地傳閱；本網站不得用作跨境招攬。</p>
        <a :href="data.officialHub" target="_blank" rel="noopener noreferrer">查看宏利香港最新客戶推廣優惠（繁體中文）↗</a>
      </div>

      <div class="promo-controls">
        <div class="promo-tabs" role="group" aria-label="活動狀態">
          <button type="button" :aria-pressed="display==='current'" :class="{active:display==='current'}" @click="display='current'">期間內</button>
          <button type="button" :aria-pressed="display==='all'" :class="{active:display==='all'}" @click="display='all'">全部公告</button>
          <button type="button" :aria-pressed="display==='expired'" :class="{active:display==='expired'}" @click="display='expired'">已過期</button>
          <button type="button" :aria-pressed="display==='review'" :class="{active:display==='review'}" @click="display='review'">待核實 ({{reviewCount}})</button>
        </div>
        <div class="promo-fields">
          <div><label for="promo-keyword">搜尋產品或優惠</label><input id="promo-keyword" v-model="search" type="search" placeholder="例如：危疾、預繳、年金" autocomplete="off"/></div>
          <div><label for="promo-category">優惠類別</label><select id="promo-category" v-model="category"><option v-for="c in categories" :key="c" :value="c">{{c}}</option></select></div>
        </div>
      </div>
      <div class="promo-result"><span>顯示 <strong>{{visible.length}}</strong> 項公告</span><button v-if="display!=='current'||category!=='全部'||search" type="button" @click="reset">清除篩選</button></div>
      <div v-if="visible.length" class="promo-cards">
        <article v-for="o in visible" :key="o.id" class="promo-card">
          <div class="promo-card-top">
            <span class="promo-category">{{o.category}}</span>
            <span class="promo-status" :class="sourceMismatch(o)?'review':status(o)">{{statusName(o)}}</span>
          </div>
          <h3>{{o.title}}</h3>
          <p class="promo-summary">{{o.summary}}</p>
          <div class="promo-products"><strong>官網列示的適用產品／類別</strong><p>{{o.products.join(' · ')}}</p></div>
          <div class="promo-meta">
            <span>起始：{{o.startDate?formatDate(o.startDate):'請查官方文件'}}</span>
            <span>截至：<strong>{{formatDate(o.endDate)}}</strong></span>
          </div>
          <p class="promo-caution"><strong>核實重點：</strong>{{o.notes}}</p>
          <p v-if="sourceMismatch(o)" class="promo-source-conflict" role="alert">{{'sourceCheckNote' in o ? o.sourceCheckNote : '來源版本不一致，不能當作有效推廣。'}}</p>
          <p v-else-if="requiresOfferReview(o)" class="promo-source-conflict">距離本公告上次核對已超過7天；必須重新查證正式單張。</p>
          <a class="promo-source" :href="o.sourceUrl" target="_blank" rel="noopener noreferrer">{{sourceMismatch(o)?'核對有版本差異的官方 PDF ↗':'開啟對應宏利官方優惠 PDF ↗'}}</a>
          <a class="promo-latest" :href="data.officialHub" target="_blank" rel="noopener noreferrer">查閱宏利優惠總覽 ↗</a>
          <small>原始資料核對 {{o.reviewedAt}} · 日期範圍不代表合資格或仍接受申請 · 並非正式報價</small>
        </article>
      </div>
      <div v-else class="promo-empty" role="status">
        <strong>{{display==='expired'?'目前沒有符合篩選的已過期公告':'未找到符合條件的公告'}}</strong>
        <p>如需了解最新活動，請直接查看宏利官方繁體中文推廣頁。</p>
        <button type="button" @click="reset">顯示所有期間內公告</button>
      </div>
      <p class="promo-footnote">「待核實」項目包括核對超過7天或來源有版本差異的活動；來源版本不一致的公告不列為現行推廣。請開啟 PDF 後直接核對文件實際版本及活動期限；網站僅按香港日期比對所載活動起止日，<strong>不是即時優惠有效性查詢</strong>；「期間內」不代表公司仍接受申請、所有客戶均合資格或最新 PDF 已完成更新。不要將本頁的推廣利息當作保單 IRR、提款收益或保證回報。</p>
    </div>
  </div>
</template>

<style scoped>
.promotions-panel{border:1px solid var(--vp-c-divider);border-radius:16px;background:var(--vp-c-bg);overflow:hidden;margin:22px 0 32px;color:var(--vp-c-text-1)}
.promo-hero{background:var(--vp-c-bg-soft);padding:25px;border-bottom:1px solid var(--vp-c-divider)}
.promo-eyebrow{color:var(--vp-c-brand-1);font-weight:800;font-size:11px;letter-spacing:.08em}
.promotions-panel h2,.promotions-panel h3{border:0;padding:0}
.promotions-panel h2{font-size:23px;margin:9px 0}
.promo-hero>p{font-size:13px;line-height:1.8;color:var(--vp-c-text-2);margin:0}
.promo-stats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin:18px 0}
.promo-stats>div{display:flex;flex-direction:column;align-items:center;gap:3px;background:var(--vp-c-bg);padding:13px 6px;border-radius:9px}
.promo-stats strong{font-size:25px;color:var(--vp-c-brand-1)}
.promo-stats span{font-size:11px;text-align:center;color:var(--vp-c-text-2)}
.promo-dates{display:flex;flex-wrap:wrap;gap:5px 20px;font-size:11px;color:var(--vp-c-text-2)}
.promo-hero .promo-stale{border-left:3px solid #d99b44;padding:9px 12px;background:var(--vp-c-bg);margin-top:15px;color:var(--vp-c-text-1)}
.promo-main{padding:23px}
.promo-note{background:var(--vp-c-brand-soft);border-radius:10px;border-left:4px solid var(--vp-c-brand-1);padding:14px 16px}
.promo-note>strong{font-size:14px}
.promo-note p{font-size:12px;line-height:1.8;margin:8px 0}
.promo-note a{font-size:12px;font-weight:750;color:var(--vp-c-brand-1)}
.promo-controls{margin-top:19px}
.promo-tabs{display:flex;gap:5px;border-bottom:1px solid var(--vp-c-divider);padding-bottom:11px;flex-wrap:wrap}
.promo-tabs button{font-size:13px;padding:8px 13px;cursor:pointer;border:1px solid var(--vp-c-divider);border-radius:8px;background:var(--vp-c-bg);color:var(--vp-c-text-1);font-weight:650}
.promo-tabs button.active{background:var(--vp-c-brand-soft);border-color:var(--vp-c-brand-1);color:var(--vp-c-brand-1)}
.promo-fields{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:15px}
.promo-fields>div{display:flex;flex-direction:column;gap:6px}
.promo-fields label{font-size:12px;font-weight:750}
.promo-fields input,.promo-fields select{background:var(--vp-c-bg);border:1px solid var(--vp-c-divider);border-radius:8px;color:var(--vp-c-text-1);padding:10px;font-size:13px;width:100%;min-width:0}
.promo-result{margin:18px 0 12px;display:flex;justify-content:space-between;font-size:13px;align-items:center}
.promo-result button{border:0;background:none;color:var(--vp-c-brand-1);font-size:12px;cursor:pointer;font-weight:700}
.promo-cards{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:13px}
.promo-card{border:1px solid var(--vp-c-divider);border-radius:12px;padding:16px;display:flex;flex-direction:column;gap:9px;min-width:0}
.promo-card-top{display:flex;justify-content:space-between;align-items:center;gap:9px}
.promo-category{color:var(--vp-c-brand-1);font-size:11px;font-weight:800}
.promo-status{font-size:10px;border-radius:99px;background:var(--vp-c-bg-soft);color:var(--vp-c-text-2);padding:4px 8px;white-space:nowrap;font-weight:700}
.promo-status.ending{color:#a46a22;background:var(--vp-c-warning-soft)}
.promo-status.expired{color:var(--vp-c-text-3)}.promo-status.review{color:var(--vp-c-danger-1);background:var(--vp-c-danger-soft)}.promo-source-conflict{font-size:12px;line-height:1.7;color:var(--vp-c-danger-1);padding:9px;background:var(--vp-c-danger-soft);border-radius:8px;margin:0}
.promo-status.current{color:var(--vp-c-brand-1);background:var(--vp-c-brand-soft)}
.promo-card h3{font-size:16px;line-height:1.5;margin:0}
.promo-summary{font-size:13px;line-height:1.8;margin:0}
.promo-products{font-size:12px;line-height:1.6;padding:10px;background:var(--vp-c-bg-soft);border-radius:8px}
.promo-products strong{font-size:11px;color:var(--vp-c-text-2)}
.promo-products p{margin:5px 0 0}
.promo-meta{display:flex;flex-wrap:wrap;gap:6px 12px;font-size:11px;color:var(--vp-c-text-2)}
.promo-meta strong{color:var(--vp-c-text-1)}
.promo-caution{margin:0;font-size:12px;line-height:1.7;color:var(--vp-c-text-2);flex:1}
.promo-caution strong{color:var(--vp-c-text-1)}
.promo-latest{font-size:11px;font-weight:700;color:var(--vp-c-brand-1);text-align:center;text-decoration:underline;text-underline-offset:3px}
.promo-source{display:block;text-align:center;border:1px solid var(--vp-c-brand-1);border-radius:8px;color:var(--vp-c-brand-1);padding:9px 11px;font-weight:750;font-size:12px;text-decoration:none}
.promo-card>small{font-size:10px;color:var(--vp-c-text-3)}
.promo-empty{text-align:center;border:1px dashed var(--vp-c-divider);padding:25px 12px;border-radius:10px}
.promo-empty p{font-size:12px;color:var(--vp-c-text-2)}
.promo-empty button{cursor:pointer;background:var(--vp-c-brand-1);color:#fff;border:0;border-radius:8px;padding:9px 13px}
.promo-footnote{font-size:11px;line-height:1.75;color:var(--vp-c-text-2);margin:18px 0 0}
.promotions-panel button:focus-visible,.promotions-panel a:focus-visible,.promotions-panel input:focus-visible,.promotions-panel select:focus-visible{outline:3px solid var(--vp-c-brand-1);outline-offset:3px}
@media(max-width:670px){.promo-hero,.promo-main{padding:16px}.promo-cards,.promo-fields{grid-template-columns:1fr}.promotions-panel h2{font-size:20px}}
</style>