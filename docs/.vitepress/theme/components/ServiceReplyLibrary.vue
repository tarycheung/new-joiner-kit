<script setup lang="ts">
import { ref, computed } from 'vue'
import { withBase } from 'vitepress'
import { replyCategories, replyEntries, type ReplyEntry } from '../data/service-replies'

const category=ref('all')
const search=ref('')
const copied=ref('')
const shown=computed(()=>{
  const query=search.value.trim().toLocaleLowerCase()
  return replyEntries.filter(item=>{
    if(category.value!=='all'&&item.category!==category.value)return false
    if(!query)return true
    const cat=replyCategories.find(x=>x.id===item.category)?.label||''
    return [item.question,item.customer,item.reply,item.avoid,cat].some(s=>s.toLocaleLowerCase().includes(query))
  })
})
const groupCount=(id:string)=>replyEntries.filter(x=>x.category===id).length
function clearFilters(){search.value='';category.value='all';copied.value=''}
async function copyReply(item:ReplyEntry){
  // Only the generic example is copied. Never include customer personal data or the training scoring.
  try{
    await navigator.clipboard.writeText(item.reply)
    copied.value='已複製「'+item.question+'」的教學回覆。實際使用前請核對保單及公司正式要求。'
  }catch{
    copied.value='未能使用剪貼簿。你可手動選取回覆文字；請勿輸入任何真實客戶資料。'
  }
}
</script>

<template>
  <div class="service-library">
    <div class="service-library-head">
      <div class="sl-eyebrow">CLIENT SERVICE · REPLY PLAYBOOK</div>
      <h2>常見服務問題｜新人回應範例庫</h2>
      <p>找到常見客戶問題，了解如何先回應，再核實。所有內容均為原創教學範例，<strong>不是公司核准的制式話術</strong>，亦不代表任何個別保單的正式結果。</p>
      <div class="sl-stats">
        <span><strong>18</strong> 個服務問答</span>
        <span><strong>5</strong> 類常見問題</span>
        <span>一鍵複製教學範例</span>
      </div>
    </div>
    <div class="sl-content">
      <div class="sl-filters">
        <label for="service-faq-search">搜尋常見問題</label>
        <input id="service-faq-search" v-model="search" type="search" autocomplete="off"
          placeholder="例：保費、冷靜期、拒賠、提款" />
        <label for="service-faq-category">按主題篩選</label>
        <select id="service-faq-category" v-model="category">
          <option value="all">全部類別（{{replyEntries.length}}）</option>
          <option v-for="group in replyCategories" :key="group.id" :value="group.id">
            {{group.label}}（{{groupCount(group.id)}}）
          </option>
        </select>
      </div>
      <p class="sl-search-note">搜尋只供本頁篩選，請只輸入一般關鍵字，<strong>不要輸入姓名、保單號碼、健康或銀行資料</strong>。</p>
      <div class="sl-results">
        <strong>找到 {{shown.length}} 個回應範例</strong>
        <button v-if="search||category!=='all'" type="button" @click="clearFilters">清除篩選</button>
      </div>
      <div v-if="shown.length" class="sl-cards">
        <article v-for="(item,i) in shown" :key="item.id" class="sl-card">
          <div class="sl-card-top">
            <span class="sl-tag">{{replyCategories.find(x=>x.id===item.category)?.label}}</span>
            <span class="sl-index">{{String(i+1).padStart(2,'0')}}</span>
          </div>
          <h3>{{item.question}}</h3>
          <p class="sl-client"><strong>客戶可能會問：</strong>「{{item.customer}}」</p>
          <div class="sl-reply">
            <div class="sl-reply-head">
              <strong>新人建議回覆（教學版）</strong>
              <button type="button" :aria-label="'複製回覆：'+item.question" @click="copyReply(item)">複製回覆</button>
            </div>
            <p>{{item.reply}}</p>
          </div>
          <details class="sl-details">
            <summary>回覆前需要核實甚麼？有哪些風險？</summary>
            <div class="sl-details-body">
              <strong>先確認</strong>
              <ul><li v-for="v in item.verify" :key="v">{{v}}</li></ul>
              <strong>不應這樣說／做</strong>
              <p>{{item.avoid}}</p>
            </div>
          </details>
          <div class="sl-card-footer">
            <a :href="item.source.url" target="_blank" rel="noopener noreferrer">官方參考：{{item.source.title}} ↗</a>
            <a :href="withBase(item.learnHref)">售後服務 SOP →</a>
          </div>
        </article>
      </div>
      <div v-else class="sl-empty" role="status">
        <strong>找不到符合的問題</strong>
        <p>試試「付款」「索償」「冷靜期」或切換到全部類別。</p>
        <button type="button" @click="clearFilters">顯示全部18個範例</button>
      </div>
      <p v-if="copied" class="sl-copy-status" role="status">{{copied}}</p>
      <p class="sl-footer-note">提醒：複製功能只複製本站的通用回覆，不會替你核對真實保單、完成投訴、取消、索償或付款。任何實際個案都必須先核實正式公司系統及適用規定。</p>
    </div>
  </div>
</template>

<style scoped>
.service-library{border:1px solid var(--vp-c-divider);border-radius:16px;background:var(--vp-c-bg);margin:22px 0 32px;overflow:hidden;color:var(--vp-c-text-1)}
.service-library-head{padding:24px;background:var(--vp-c-bg-soft);border-bottom:1px solid var(--vp-c-divider)}
.sl-eyebrow{font-size:11px;letter-spacing:.08em;color:var(--vp-c-brand-1);font-weight:800}
.service-library h2,.service-library h3{border:0;padding:0}
.service-library h2{font-size:22px;line-height:1.4;margin:7px 0 10px}
.service-library-head p{font-size:13px;line-height:1.75;color:var(--vp-c-text-2);margin:0}
.service-library-head p strong{color:var(--vp-c-text-1)}
.sl-stats{display:flex;gap:14px;flex-wrap:wrap;margin-top:17px}
.sl-stats span{border:1px solid var(--vp-c-divider);background:var(--vp-c-bg);padding:8px 11px;border-radius:8px;font-size:12px}
.sl-stats strong{color:var(--vp-c-brand-1)}
.sl-content{padding:24px}
.sl-filters{display:grid;grid-template-columns:1fr 1fr;gap:8px 14px}
.sl-filters label{font-weight:750;font-size:12px}
.sl-filters input,.sl-filters select{background:var(--vp-c-bg);border:1px solid var(--vp-c-divider);color:var(--vp-c-text-1);border-radius:8px;padding:10px 11px;font-size:13px;min-width:0}
.sl-filters label:nth-child(1){grid-column:1;grid-row:1}
.sl-filters input{grid-column:1;grid-row:2}
.sl-filters label:nth-child(3){grid-column:2;grid-row:1}
.sl-filters select{grid-column:2;grid-row:2}
.sl-search-note{font-size:11px;color:var(--vp-c-text-2);margin:9px 0 15px}
.sl-results{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:18px 0 14px;font-size:13px}
.sl-results button{border:0;background:none;cursor:pointer;color:var(--vp-c-brand-1);font-weight:700;font-size:12px}
.sl-cards{display:grid;gap:15px}
.sl-card{border:1px solid var(--vp-c-divider);border-radius:12px;padding:17px;background:var(--vp-c-bg);min-width:0}
.sl-card-top{display:flex;justify-content:space-between;align-items:center}
.sl-tag{border-radius:30px;background:var(--vp-c-brand-soft);color:var(--vp-c-brand-1);font-size:11px;font-weight:750;padding:4px 9px}
.sl-index{font-size:11px;color:var(--vp-c-text-3)}
.sl-card h3{font-size:17px;line-height:1.4;margin:12px 0 10px}
.sl-client{font-size:13px;line-height:1.7;color:var(--vp-c-text-2);margin:0 0 13px}
.sl-client strong{color:var(--vp-c-text-1)}
.sl-reply{padding:14px;border-radius:10px;background:var(--vp-c-bg-soft);border-left:3px solid var(--vp-c-brand-1)}
.sl-reply-head{display:flex;align-items:center;justify-content:space-between;gap:10px}
.sl-reply-head strong{font-size:12px;color:var(--vp-c-brand-1)}
.sl-reply-head button{background:var(--vp-c-bg);border:1px solid var(--vp-c-brand-1);color:var(--vp-c-brand-1);border-radius:7px;font-size:12px;cursor:pointer;font-weight:700;padding:7px 10px;white-space:nowrap}
.sl-reply p{font-size:13px;line-height:1.85;margin:10px 0 0}
.sl-details{border:1px solid var(--vp-c-divider);border-radius:9px;margin-top:12px;overflow:hidden}
.sl-details summary{padding:11px 12px;font-size:12px;cursor:pointer;font-weight:750}
.sl-details-body{border-top:1px solid var(--vp-c-divider);padding:12px;font-size:12px}
.sl-details-body strong{font-size:12px;color:var(--vp-c-text-1)}
.sl-details-body ul{padding-left:20px;margin:7px 0 12px;line-height:1.7}
.sl-details-body p{line-height:1.75;margin:7px 0 0;color:var(--vp-c-text-2)}
.sl-card-footer{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-top:12px}
.sl-card-footer a{font-size:12px;color:var(--vp-c-brand-1);font-weight:700;text-decoration:none}
.sl-card-footer a:hover{text-decoration:underline}
.sl-copy-status{background:var(--vp-c-brand-soft);color:var(--vp-c-text-1);padding:11px;border-radius:8px;font-size:12px;margin:16px 0 0}
.sl-footer-note{font-size:11px;color:var(--vp-c-text-2);line-height:1.8;margin:17px 0 0}
.sl-empty{text-align:center;border:1px dashed var(--vp-c-divider);padding:22px;border-radius:10px;font-size:13px}
.sl-empty p{font-size:12px;color:var(--vp-c-text-2)}
.sl-empty button{padding:9px 12px;background:var(--vp-c-brand-1);border:0;color:white;font-weight:700;border-radius:8px;cursor:pointer}
.service-library button:focus-visible,.service-library input:focus-visible,.service-library select:focus-visible,.service-library a:focus-visible,.service-library summary:focus-visible{outline:3px solid var(--vp-c-brand-1);outline-offset:3px}
@media(max-width:640px){.service-library-head,.sl-content{padding:16px}.service-library h2{font-size:19px}.sl-filters{grid-template-columns:1fr}.sl-filters label:nth-child(1){grid-column:1;grid-row:1}.sl-filters input{grid-column:1;grid-row:2}.sl-filters label:nth-child(3){grid-column:1;grid-row:3}.sl-filters select{grid-column:1;grid-row:4}.sl-card{padding:13px}.sl-reply{padding:11px}.sl-card h3{font-size:16px}}
</style>