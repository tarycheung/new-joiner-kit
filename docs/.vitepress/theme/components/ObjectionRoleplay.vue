<script setup lang="ts">
import { computed, ref, onMounted, watch, nextTick } from 'vue'
import { objectionCases, communicationMethod, type ObjectionCase } from '../data/objection-cases'

type Screen='choose'|'roleplay'|'review'
type Answers = Record<number,number>
const cacheKey='nj-objection-roleplay-v1'
const screen=ref<Screen>('choose')
const caseId=ref('expensive')
const stage=ref(0)
const answers=ref<Answers>({})
const ready=ref(false)
const copyFeedback=ref('')
const rootRef=ref<HTMLElement|null>(null)
const selectedCase=computed<ObjectionCase>(()=>objectionCases.find(s=>s.id===caseId.value)||objectionCases[0])
const step=computed(()=>selectedCase.value.steps[stage.value]||selectedCase.value.steps[0])
const choice=computed(()=>answers.value[stage.value])
const answered=computed(()=>Object.keys(answers.value).length)
const points=computed(()=>selectedCase.value.steps.reduce((n,s,i)=>{
  const idx=answers.value[i]
  return n+(idx===undefined?0:(s.options[idx]?.points||0))
},0))
const critical=computed(()=>selectedCase.value.steps.filter((s,i)=>{
  const idx=answers.value[i]
  return idx!==undefined&&!!s.options[idx]?.critical
}))
const feedback=computed(()=>{
  if(critical.value.length) return {title:'需先修正重要風險判斷',description:'有回應涉及不實承諾、施壓、錯誤披露或不當操作，即使其他部分回答得好，也應先檢討。'}
  if(points.value>=27) return {title:'溝通判斷良好',description:'已能在虛構情境中先聆聽、再釐清，並以正確資料回應。可進行主管角色扮演。'}
  if(points.value>=20) return {title:'部分回應仍可改善',description:'建議重新理解分數較低的回合，練習更完整的開放式提問。'}
  return {title:'建議重練溝通基本步驟',description:'先重溫聆聽、釐清與公平解說，再挑戰另一個客戶情境。'}
})
function scrollTop(){nextTick(()=>rootRef.value?.scrollIntoView({behavior:'smooth',block:'start'}))}
function save(){
  if(!ready.value||typeof window==='undefined')return
  try{window.localStorage.setItem(cacheKey,JSON.stringify({screen:screen.value,caseId:caseId.value,stage:stage.value,answers:answers.value}))}catch{/* offline storage unavailable */}
}
watch([screen,caseId,stage,answers],save,{deep:true})
onMounted(()=>{
  try{
    const data=JSON.parse(window.localStorage.getItem(cacheKey)||'null')
    if(data&&objectionCases.some(c=>c.id===data.caseId)&&['choose','roleplay','review'].includes(data.screen)){
      caseId.value=data.caseId
      const safe:Answers={}
      for(let i=0;i<3;i++){
        const idx=data.answers?.[i]
        if(Number.isInteger(idx)&&idx>=0&&idx<3)safe[i]=idx
      }
      answers.value=safe
      stage.value=Math.min(2,Math.max(0,Number(data.stage)||0))
      screen.value=data.screen==='review'&&Object.keys(safe).length!==3?'choose':data.screen
    }
  }catch{/* ignore old or invalid progress */}
  ready.value=true
})
function begin(id:string){
  if(!objectionCases.some(c=>c.id===id))return
  caseId.value=id;stage.value=0;answers.value={};screen.value='roleplay';copyFeedback.value='';scrollTop()
}
function answer(i:number){
  if(screen.value!=='roleplay'||choice.value!==undefined||!step.value.options[i])return
  answers.value={...answers.value,[stage.value]:i}
}
function advance(){
  if(choice.value===undefined)return
  if(stage.value===2)screen.value='review'
  else stage.value++
  scrollTop()
}
function reset(){
  screen.value='choose';answers.value={};stage.value=0;copyFeedback.value='';scrollTop()
}
async function copySummary(){
  const text=[
    'New Joiner Kit｜客戶異議處理與銷售溝通演練（純虛構情境）',
    '情境：'+selectedCase.value.title,
    '學習分數：'+points.value+'/30',
    '結果：'+feedback.value.title,
    ...selectedCase.value.steps.map((s,i)=>{
      const c=s.options[answers.value[i]]
      return (i+1)+'. '+s.question+'｜'+(c?.points||0)+'/10｜'+(c?.feedback||'未作答')+
        (c?.points===10?'':'｜建議回應：'+s.options.find(o=>o.points===10)?.text)
    }),
    '請注意：本分數非正式產品銷售考核、公司授權或保監局資格認證；不應包含任何真實客戶資料。'
  ].join('\n')
  try{await navigator.clipboard.writeText(text);copyFeedback.value='已複製不含客戶資料的學習摘要。'}
  catch{copyFeedback.value='未能使用剪貼簿，請改用支援複製功能的瀏覽器。'}
}
</script>

<template>
  <div ref="rootRef" class="objection-trainer">
    <div v-if="screen==='choose'" class="objection-inner">
      <div class="objection-eyebrow">CUSTOMER CONVERSATION · ROLEPLAY</div>
      <h2>客戶異議處理與溝通演練</h2>
      <p class="objection-lead">練習如何理解客戶的顧慮，而不是說服客戶立即成交。每個情境有<strong>3回合</strong>：接納顧慮、釐清需要、解釋與確認下一步。</p>
      <div class="objection-numbers">
        <div><strong>8</strong><span>常見異議情境</span></div>
        <div><strong>3</strong><span>每個案對話回合</span></div>
        <div><strong>30</strong><span>每案練習滿分</span></div>
      </div>
      <div class="objection-method">
        <h3>建議溝通次序</h3>
        <ol>
          <li v-for="(item,i) in communicationMethod" :key="i"><strong>{{i+1}} · {{item.title}}</strong><span>{{item.desc}}</span></li>
        </ol>
      </div>
      <h3>選擇虛構客戶情境</h3>
      <div class="objection-cases">
        <section v-for="(c,i) in objectionCases" :key="c.id" class="objection-case">
          <div class="objection-case-meta"><span>{{c.level}}</span><small>{{String(i+1).padStart(2,'0')}}</small></div>
          <h4>{{c.title}}</h4>
          <p>{{c.subtitle}}</p>
          <blockquote>{{c.quote}}</blockquote>
          <button type="button" class="objection-primary" @click="begin(c.id)">開始角色扮演</button>
        </section>
      </div>
      <p class="objection-disclaimer">所有對話均為原創虛構教學內容，不是公司正式話術。只在瀏覽器本機保存練習進度；不要求姓名、電話、真實客戶資料或員工考核資料。</p>
    </div>

    <div v-else-if="screen==='roleplay'" class="objection-inner">
      <div class="objection-topbar">
        <div><div class="objection-eyebrow">{{selectedCase.title}} · {{selectedCase.subtitle}}</div><h2>對話 {{stage+1}} / 3</h2></div>
        <button type="button" class="objection-neutral" @click="reset">退出練習</button>
      </div>
      <div class="objection-progress-top"><span>已完成 {{answered}} / 3 回合</span><span>{{Math.round(answered/3*100)}}%</span></div>
      <div class="objection-progress" role="progressbar" :aria-valuenow="answered" aria-valuemin="0" aria-valuemax="3" aria-label="異議溝通練習進度"><span :style="{width:Math.round(answered/3*100)+'%'}"></span></div>
      <div class="objection-profile">
        <div>虛構客戶</div><p>{{selectedCase.summary}}</p>
        <blockquote>{{selectedCase.quote}}</blockquote>
      </div>
      <div class="objection-task">
        <div class="objection-eyebrow">{{stage===0?'01 · 先接納顧慮':stage===1?'02 · 問清真正原因':'03 · 說明與下一步'}}</div>
        <h3>{{step.question}}</h3>
        <div class="objection-options">
          <button v-for="(o,i) in step.options" :key="i" type="button" :disabled="choice!==undefined"
            :class="{chosen:choice===i,correct:choice!==undefined&&o.points===10,risky:choice===i&&o.critical}"
            @click="answer(i)">
            <span class="objection-letter">{{String.fromCharCode(65+i)}}</span>
            <span>{{o.text}}</span>
          </button>
        </div>
        <div v-if="choice!==undefined" class="objection-response" aria-live="polite">
          <div class="objection-response-head"><strong>{{step.options[choice].points}} / 10 分</strong><span>{{step.options[choice].critical?'重要風險：需要修正':step.options[choice].points===10?'回應恰當':'仍可改善'}}</span></div>
          <p>{{step.options[choice].feedback}}</p>
          <p v-if="step.options[choice].points!==10"><strong>建議說法：</strong>{{step.options.find(o=>o.points===10)?.text}}</p>
          <div class="objection-reply"><strong>虛構客戶回應</strong><p>{{step.reply}}</p></div>
        </div>
      </div>
      <div class="objection-next">
        <span>先讀完客戶回應，再考慮下一句。</span>
        <button type="button" class="objection-primary" :disabled="choice===undefined" @click="advance">{{stage===2?'查看學習報告':'繼續對話'}}</button>
      </div>
    </div>

    <div v-else class="objection-inner">
      <div class="objection-eyebrow">REFLECTION · {{selectedCase.title}}</div>
      <div class="objection-result">
        <div class="objection-grade"><strong>{{points}}</strong><span>/ 30</span></div>
        <div><h2>{{feedback.title}}</h2><p>{{feedback.description}}</p></div>
      </div>
      <div v-if="critical.length" class="objection-warning"><strong>重要合規／公平待客提醒</strong><p>你在 {{critical.length}} 個回合選擇了高風險說法。請先了解原因，不應將此練習分數視為正式業務能力認可。</p></div>
      <h3>逐回合檢討</h3>
      <div class="objection-review">
        <details v-for="(item,i) in selectedCase.steps" :key="i" :open="item.options[answers[i]]?.points<10?true:undefined">
          <summary><span>{{i+1}} · {{stage===99?'':i===0?'先接納顧慮':i===1?'追問真正原因':'解釋與下一步'}}</span><strong>{{item.options[answers[i]]?.points}} / 10</strong></summary>
          <p><strong>情境：</strong>{{item.question}}</p>
          <p><strong>你的回應：</strong>{{item.options[answers[i]]?.text}}</p>
          <p><strong>解析：</strong>{{item.options[answers[i]]?.feedback}}</p>
          <p v-if="item.options[answers[i]]?.points!==10"><strong>建議說法：</strong>{{item.options.find(o=>o.points===10)?.text}}</p>
        </details>
      </div>
      <div class="objection-takeaway">
        <strong>主管檢討提示</strong>
        <p>請新人說明：客戶真正擔心甚麼？哪項資料仍需核實？如果產品不適合客戶，應怎樣結束對話？不要只背誦滿分答案。</p>
      </div>
      <div class="objection-next objection-report-buttons">
        <button type="button" class="objection-neutral" @click="copySummary">複製學習摘要</button>
        <button type="button" class="objection-primary" @click="reset">練習另一個異議</button>
      </div>
      <p v-if="copyFeedback" class="objection-disclaimer" role="status">{{copyFeedback}}</p>
      <p class="objection-disclaimer">本站的選擇題與評分只用於自學，不會自動送出資料，也不能代替公司正式FNA、產品建議、合規要求或持牌授權。</p>
    </div>
  </div>
</template>

<style scoped>
.objection-trainer{border:1px solid var(--vp-c-divider);border-radius:16px;overflow:hidden;margin:22px 0 30px;background:var(--vp-c-bg);color:var(--vp-c-text-1);scroll-margin-top:85px}
.objection-inner{padding:24px}
.objection-eyebrow{font-size:11px;color:var(--vp-c-brand-1);font-weight:800;letter-spacing:.08em}
.objection-trainer h2,.objection-trainer h3,.objection-trainer h4{border:0;padding:0;margin-top:0}
.objection-trainer h2{font-size:23px;margin:7px 0 11px}
.objection-trainer h3{font-size:18px;margin:24px 0 15px}
.objection-trainer h4{font-size:16px;margin:7px 0}
.objection-lead{color:var(--vp-c-text-2);font-size:14px;line-height:1.75}
.objection-numbers{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin:18px 0}
.objection-numbers>div{display:flex;flex-direction:column;gap:4px;align-items:center;padding:13px 6px;background:var(--vp-c-bg-soft);border-radius:10px}
.objection-numbers strong{font-size:25px;color:var(--vp-c-brand-1)}
.objection-numbers span{font-size:12px;color:var(--vp-c-text-2)}
.objection-method{border:1px solid var(--vp-c-divider);border-radius:10px;padding:15px;margin:22px 0}
.objection-method h3{margin:0 0 12px}
.objection-method ol{list-style:none;padding:0;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px;margin:0}
.objection-method li{display:flex;flex-direction:column;gap:5px;font-size:13px;line-height:1.6}
.objection-method li strong{color:var(--vp-c-brand-1)}
.objection-method li span{color:var(--vp-c-text-2);font-size:12px}
.objection-cases{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
.objection-case{border:1px solid var(--vp-c-divider);border-radius:12px;padding:15px;display:flex;flex-direction:column;min-width:0}
.objection-case-meta{display:flex;justify-content:space-between;align-items:center;font-size:11px;color:var(--vp-c-brand-1);font-weight:800}
.objection-case-meta small{color:var(--vp-c-text-3)}
.objection-case>p{color:var(--vp-c-text-2);font-size:12px;margin:0 0 9px}
.objection-case blockquote{background:var(--vp-c-bg-soft);border-left:3px solid var(--vp-c-brand-1);padding:9px 12px;font-size:13px;line-height:1.6;margin:0 0 15px;flex:1}
.objection-primary,.objection-neutral{cursor:pointer;font-size:13px;font-weight:700;border-radius:8px;padding:10px 14px}
.objection-primary{background:var(--vp-c-brand-1);border:1px solid var(--vp-c-brand-1);color:#fff}
.objection-primary:disabled{opacity:.45;cursor:not-allowed}
.objection-neutral{background:var(--vp-c-bg-soft);border:1px solid var(--vp-c-divider);color:var(--vp-c-text-1)}
.objection-disclaimer{font-size:12px;color:var(--vp-c-text-2);line-height:1.7;margin:17px 0 0}
.objection-topbar{display:flex;justify-content:space-between;gap:10px;align-items:center}
.objection-topbar h2{margin:5px 0}
.objection-progress-top{display:flex;justify-content:space-between;margin:17px 0 8px;color:var(--vp-c-text-2);font-size:12px}
.objection-progress{height:8px;background:var(--vp-c-bg-soft);border-radius:20px;overflow:hidden}
.objection-progress>span{display:block;height:100%;background:var(--vp-c-brand-1);transition:width .2s}
.objection-profile{margin:19px 0;padding:14px 16px;border:1px solid var(--vp-c-divider);border-radius:10px;background:var(--vp-c-bg-soft)}
.objection-profile>div{font-size:12px;font-weight:800;color:var(--vp-c-brand-1)}
.objection-profile p{margin:7px 0 0;font-size:13px;line-height:1.7}
.objection-profile blockquote{font-size:13px;padding-left:10px;border-left:3px solid var(--vp-c-brand-1);margin:9px 0 0}
.objection-task h3{font-size:19px;margin:7px 0 16px}
.objection-options{display:grid;gap:10px}
.objection-options button{display:flex;gap:12px;text-align:left;align-items:flex-start;color:var(--vp-c-text-1);cursor:pointer;background:var(--vp-c-bg-soft);border:1px solid var(--vp-c-divider);border-radius:9px;padding:13px;font-size:14px;line-height:1.65}
.objection-options button:not(:disabled):hover{border-color:var(--vp-c-brand-1)}
.objection-options button.correct{background:var(--vp-c-brand-soft);border-color:var(--vp-c-brand-1)}
.objection-options button.chosen{border-width:2px;padding:12px}
.objection-options button.risky{border-color:#c78563}
.objection-letter{display:flex;align-items:center;justify-content:center;flex:0 0 24px;width:24px;height:24px;border-radius:6px;border:1px solid currentColor;font-size:12px;font-weight:800}
.objection-response{margin-top:15px;padding:15px;border-radius:10px;background:var(--vp-c-brand-soft);border-left:3px solid var(--vp-c-brand-1)}
.objection-response-head{display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;font-size:12px}
.objection-response-head strong{color:var(--vp-c-brand-1)}
.objection-response p{margin:8px 0 0;font-size:13px;line-height:1.7}
.objection-reply{border-top:1px solid var(--vp-c-divider);margin-top:12px;padding-top:12px;font-size:12px}
.objection-reply p{font-size:13px;font-style:italic}
.objection-next{display:flex;gap:12px;justify-content:space-between;align-items:center;flex-wrap:wrap;margin-top:20px}
.objection-next>span{color:var(--vp-c-text-2);font-size:12px}
.objection-result{background:var(--vp-c-bg-soft);border-radius:12px;padding:17px;display:flex;gap:20px;align-items:center}
.objection-result h2{margin:0 0 6px}
.objection-result p{font-size:13px;color:var(--vp-c-text-2);line-height:1.7;margin:0}
.objection-grade{display:flex;flex-direction:column;min-width:85px;align-items:center}
.objection-grade strong{color:var(--vp-c-brand-1);font-size:44px;line-height:1}
.objection-grade span{font-size:12px;color:var(--vp-c-text-2);margin-top:6px}
.objection-warning{margin-top:14px;border:1px solid #c78563;border-radius:10px;padding:13px;font-size:13px}
.objection-warning p{margin:7px 0 0;line-height:1.7}
.objection-review{display:grid;gap:10px}
.objection-review details{border:1px solid var(--vp-c-divider);border-radius:9px;padding:13px}
.objection-review summary{display:flex;justify-content:space-between;gap:10px;cursor:pointer;font-size:13px}
.objection-review summary strong{color:var(--vp-c-brand-1);white-space:nowrap}
.objection-review details p{margin:9px 0 0;font-size:12px;line-height:1.75}
.objection-takeaway{margin-top:16px;padding:14px;background:var(--vp-c-brand-soft);border-left:3px solid var(--vp-c-brand-1);border-radius:8px}
.objection-takeaway strong{font-size:13px}
.objection-takeaway p{font-size:12px;line-height:1.7;margin:7px 0 0}
.objection-report-buttons{justify-content:flex-end}
.objection-trainer button:focus-visible{outline:3px solid var(--vp-c-brand-1);outline-offset:3px}
@media(max-width:640px){.objection-inner{padding:16px}.objection-method ol{grid-template-columns:1fr}.objection-cases{grid-template-columns:1fr}.objection-case blockquote{flex:initial}.objection-topbar h2,.objection-trainer h2{font-size:20px}.objection-result{gap:11px;padding:12px}.objection-grade{min-width:65px}.objection-grade strong{font-size:34px}.objection-next .objection-primary{flex:1}}
</style>