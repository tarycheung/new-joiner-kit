<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import data from '../data/public-promotions.json'
import { hongKongISODate, promotionStatus, daysUntil, requiresSourceReview, type PromotionStatus } from '../data/promotion-status'

type Offer = (typeof data.offers)[number]

const category = ref('全部')
const display = ref('current')
const search = ref('')
const today = ref(hongKongISODate(new Date()))
onMounted(()=>{today.value=hongKongISODate(new Date())})
const status=(o:Offer):PromotionStatus=>promotionStatus(today.value,o.startDate,o.endDate)
const categories=computed(()=>['全部',...new Set(data.offers.map(x=>x.category))])
const currentCount=computed(()=>data.offers.filter(o=>status(o)==='current'||status(o)==='ending').length)
const endingCount=computed(()=>data.offers.filter(o=>status(o)==='ending').length)
const stale=computed(()=>requiresSourceReview(today.value,data.lastReviewed))
const visible=computed(()=>{
  const term=search.value.trim().toLocaleLowerCase('zh-HK')
  return data.offers.filter(o=>{
    const state=status(o)
    if(display.value==='current' && (state==='expired'||state==='upcoming'))return false
    if(display.value==='expired' && state!=='expired')return false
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
  const state=status(o)
  return state==='ending'?'即將截止':state==='expired'?'已過期':state==='upcoming'?'尚未開始':'官網列示期間內'
}
</script>

<template>
  <div class="promotions-panel">
    <div class="promo-hero">
      <div class="promo-eyebrow">PUBLIC OFFERS · MANULIFE HONG KONG</div>
      <h2>最新產品優惠公告</h2>
      <p>將宏利香港<strong>官方公開</strong>的客戶推廣集中成可搜尋的索引，協助新人了解優惠類別、期限和適用產品；不是本團隊的獨立報價或推廣承諾。</p>
      <div class="promo-stats">
        <div><strong>{{currentCount}}</strong><span>官方頁列示期內</span></div>
        <div><strong>{{endingCount}}</strong><span>7天內到期</span></div>
        <div><strong>{{data.offers.length}}</strong><span>已編製參考公告</span></div>
      </div>
      <div class="promo-dates">
        <span>資料最後人工核對：<strong>{{data.lastReviewed}}</strong></span>
        <span>判斷日期（香港時間）：<strong>{{today}}</strong></span>
      </div>
      <p v-if="stale" class="promo-stale" role="status">距離上次人工核實已超過14天。即使卡片日期尚未結束，也須先查看宏利官網及當期正式條款；本頁不會自動同步官方網站。</p>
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
            <span class="promo-status" :class="status(o)">{{statusName(o)}}</span>
          </div>
          <h3>{{o.title}}</h3>
          <p class="promo-summary">{{o.summary}}</p>
          <div class="promo-products"><strong>官網列示的適用產品／類別</strong><p>{{o.products.join(' · ')}}</p></div>
          <div class="promo-meta">
            <span>起始：{{o.startDate?formatDate(o.startDate):'請查官方文件'}}</span>
            <span>截至：<strong>{{formatDate(o.endDate)}}</strong></span>
          </div>
          <p class="promo-caution"><strong>核實重點：</strong>{{o.notes}}</p>
          <p v-if="o.flyerDateNote" class="promo-flyer-alert" role="note"><strong>⚠ 單張日期與官網總覽不一致：</strong>{{o.flyerDateNote}}。此 PDF 可能是舊版，僅供識別及歷史參考，<strong>不可用於現行報價或優惠承諾</strong>。</p>
          <a class="promo-source" :href="o.sourceUrl" target="_blank" rel="noopener noreferrer">{{o.flyerDateNote?'開啟對應官方優惠 PDF（舊版參考） ↗':'開啟對應官方優惠 PDF ↗'}}</a>
          <a class="promo-latest" :href="data.officialHub" target="_blank" rel="noopener noreferrer">核對現行活動及最新官方總覽 ↗</a>
          <small>人工核對 {{o.reviewedAt}} · 官方公開資料索引 · 並非正式報價</small>
        </article>
      </div>
      <div v-else class="promo-empty" role="status">
        <strong>{{display==='expired'?'目前沒有符合篩選的已過期公告':'未找到符合條件的公告'}}</strong>
        <p>如需了解最新活動，請直接查看宏利官方繁體中文推廣頁。</p>
        <button type="button" @click="reset">顯示所有期間內公告</button>
      </div>
      <p class="promo-footnote">網站僅按香港日期比對所載活動起止日，<strong>不是即時優惠有效性查詢</strong>；「期間內」不代表公司仍接受申請、所有客戶均合資格或最新 PDF 已完成更新。不要將本頁的推廣利息當作保單 IRR、提款收益或保證回報。</p>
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
.promo-status.expired{color:var(--vp-c-text-3)}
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
.promo-flyer-alert{font-size:12px;line-height:1.7;color:var(--vp-c-text-1);background:var(--vp-c-warning-soft);border-left:3px solid var(--vp-c-warning-1);border-radius:5px;padding:10px;margin:0}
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