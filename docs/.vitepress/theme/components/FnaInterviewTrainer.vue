<script setup lang="ts">
import { ref, computed, onMounted, watch, nextTick } from 'vue'
import { fnaSteps, fnaCases, type InterviewCase } from '../data/fna-interviews'

type Phase = 'intro' | 'interview' | 'report'
type Answers = Record<string, number>
const storageKey = 'nj-fna-first-meeting-v1'
const caseId = ref('family')
const phase = ref<Phase>('intro')
const stepIndex = ref(0)
const answers = ref<Answers>({})
const loaded = ref(false)
const copyMessage = ref('')
const mainRef = ref<HTMLElement | null>(null)
const client = computed<InterviewCase>(() => fnaCases.find(c=>c.id===caseId.value) || fnaCases[0])
const step = computed(() => fnaSteps[stepIndex.value] || fnaSteps[0])
const currentChoice = computed(() => answers.value[step.value.id])
const answered = computed(() => fnaSteps.filter(s=>answers.value[s.id] !== undefined).length)
const score = computed(() => fnaSteps.reduce((total,s)=>{
  const i=answers.value[s.id]
  return total + (i === undefined ? 0 : (s.options[i]?.points || 0))
}, 0))
const weakPoints = computed(() => fnaSteps.filter(s=>{
  const idx=answers.value[s.id]
  return idx !== undefined && s.options[idx]?.points < 10
}))
const fullMarks = computed(() => fnaSteps.length*10)
const percent = computed(() => Math.round(score.value / fullMarks.value*100))
const outcome = computed(() => {
  if(score.value>=70) return '提問方向良好：可以與主管一起檢討資訊缺口及特殊情況。'
  if(score.value>=50) return '基本掌握提問方法：建議針對未完全開放式的問題再次練習。'
  return '建議重溫 FNA 及適合性原則：先問客戶需要，避免過早推銷或作承諾。'
})
function goTop() { nextTick(()=>mainRef.value?.scrollIntoView({behavior:'smooth',block:'start'})) }
function save() {
  if (!loaded.value || typeof window==='undefined') return
  try { window.localStorage.setItem(storageKey, JSON.stringify({
    caseId:caseId.value,phase:phase.value,index:stepIndex.value,answers:answers.value
  })) } catch { /* local browser may disable storage */ }
}
watch([caseId,phase,stepIndex,answers], save, {deep:true})
onMounted(()=>{
  try {
    const state=JSON.parse(window.localStorage.getItem(storageKey)||'null')
    if(state && fnaCases.some(c=>c.id===state.caseId) && ['intro','interview','report'].includes(state.phase)){
      caseId.value=state.caseId
      const valid:Answers={}
      for(const s of fnaSteps){
        const idx=state.answers?.[s.id]
        if(Number.isInteger(idx)&&idx>=0&&idx<s.options.length) valid[s.id]=idx
      }
      answers.value=valid
      stepIndex.value=Math.min(7,Math.max(0,Number(state.index)||0))
      phase.value=state.phase==='report' && Object.keys(valid).length<8 ? 'intro' : state.phase
    }
  }catch{/* ignore invalid state */}
  loaded.value=true
})
function start(id:string){
  if(!fnaCases.some(c=>c.id===id))return
  caseId.value=id;phase.value='interview';stepIndex.value=0;answers.value={};copyMessage.value='';goTop()
}
function select(i:number){
  if(phase.value!=='interview'||currentChoice.value!==undefined||!step.value.options[i])return
  answers.value={...answers.value,[step.value.id]:i}
}
function advance(){
  if(currentChoice.value===undefined)return
  if(stepIndex.value===7)phase.value='report'
  else stepIndex.value++
  goTop()
}
function backToIntro(){phase.value='intro';answers.value={};stepIndex.value=0;copyMessage.value='';goTop()}
async function copyReport(){
  const lines=[
    'New Joiner Kit｜首次面談 FNA 虛擬練習摘要（全虛構個案；非正式FNA文件）',
    '情境：'+client.value.label, '提問練習分數：'+score.value+'/'+fullMarks.value,
    ...fnaSteps.map((s,i)=>{
      const idx=answers.value[s.id],item=s.options[idx]
      return (i+1)+'. '+s.title+'｜'+(item?.points??'未答')+'/10｜'+(item?.feedback||'')
    }),
    '虛構情境需留意：'+client.value.observations.join('；'),
    '仍待查核（虛構個案）：'+client.value.unknown.join('；'),
    '建議下一步：'+client.value.next,
    '本工具不收集實際客戶個資，不可代替正式FNA、產品適合性、持牌及公司合規流程。'
  ].join('\n')
  try { await navigator.clipboard.writeText(lines);copyMessage.value='已複製虛構案例摘要，可用於主管討論。' }
  catch { copyMessage.value='無法使用剪貼簿，請用瀏覽器支援的方式記錄。' }
}
</script>

<template>
  <div ref="mainRef" class="fna-trainer">
    <div v-if="phase==='intro'" class="fna-shell">
      <div class="fna-eyebrow">CLIENT DISCOVERY · ROLEPLAY</div>
      <h2>首次面談與 FNA 提問實戰</h2>
      <p class="fna-lead">與虛構客戶進行8回合對話，練習從開放式問題開始，逐步了解保障目的、財務能力、流動性、風險與特殊情況。每次選擇會獲得回饋及客戶模擬回應。</p>
      <div class="fna-stats">
        <div><strong>3</strong><span>虛構面談情境</span></div>
        <div><strong>8</strong><span>提問回合</span></div>
        <div><strong>80</strong><span>練習滿分</span></div>
      </div>
      <h3>選擇練習情境</h3>
      <div class="fna-cases">
        <section v-for="c in fnaCases" :key="c.id">
          <div class="fna-case-label">{{c.level}}</div>
          <h4>{{c.label}}</h4>
          <p>{{c.summary}}</p>
          <blockquote>{{c.opening}}</blockquote>
          <button type="button" class="fna-primary" @click="start(c.id)">開始模擬面談</button>
        </section>
      </div>
      <p class="fna-small">所有人物、對話及數字均為原創虛構教學素材。本模組沒有真實客戶資料輸入欄，不能用來收集或保存正式FNA資料。</p>
    </div>

    <div v-else-if="phase==='interview'" class="fna-shell">
      <div class="fna-topline">
        <div><div class="fna-eyebrow">{{client.label}}</div><h2>提問 {{stepIndex+1}} / 8</h2></div>
        <button class="fna-muted-button" type="button" @click="backToIntro">重新選擇情境</button>
      </div>
      <div class="fna-progress-label"><span>已完成 {{answered}} / 8 回合</span><span>{{answered*12.5}}%</span></div>
      <div class="fna-progress" role="progressbar" :aria-valuenow="answered" aria-valuemin="0" aria-valuemax="8"><span :style="{width:answered*12.5+'%'}"></span></div>
      <div class="fna-client">
        <div class="fna-client-title">虛擬客戶背景</div>
        <p>{{client.summary}}</p>
        <blockquote>{{client.opening}}</blockquote>
      </div>
      <div class="fna-question">
        <div class="fna-eyebrow">{{step.title}}</div>
        <h3>{{step.prompt}}</h3>
        <div class="fna-choices">
          <button v-for="(o,i) in step.options" :key="i" type="button"
            :disabled="currentChoice!==undefined" :class="{chosen:currentChoice===i,best:currentChoice!==undefined&&o.points===10,poor:currentChoice===i&&o.points<10}" @click="select(i)">
            <span class="fna-letter">{{String.fromCharCode(65+i)}}</span>
            <span>{{o.text}}</span>
          </button>
        </div>
        <div v-if="currentChoice!==undefined" class="fna-response" aria-live="polite">
          <div class="fna-response-top"><strong>提問回饋：{{step.options[currentChoice].points}} / 10</strong><span>{{step.options[currentChoice].points===10?'提問恰當':'仍可改善'}}</span></div>
          <p>{{step.options[currentChoice].feedback}}</p>
          <p v-if="step.options[currentChoice].points!==10" class="fna-correction"><strong>更佳問法：</strong>{{step.options.find(o=>o.points===10)?.text}}</p>
          <div class="fna-reply"><strong>虛構客戶的回應</strong><p>「{{client.responses[stepIndex]}}」</p></div>
        </div>
      </div>
      <div class="fna-next">
        <span>先聽完對方的回答，再進入下一回合。</span>
        <button type="button" class="fna-primary" :disabled="currentChoice===undefined" @click="advance">{{stepIndex===7?'查看面談檢討':'下一回合'}}</button>
      </div>
    </div>

    <div v-else class="fna-shell">
      <div class="fna-eyebrow">SIMULATED FNA · REFLECTION</div>
      <div class="fna-result-head">
        <div class="fna-grade"><strong>{{score}}</strong><span>/ 80</span></div>
        <div><h2>面談練習完成</h2><p>{{outcome}}</p></div>
      </div>
      <p class="fna-small">分數只評估本站設計的提問技巧，不代表完成正式FNA、足夠資料可推薦產品，亦不構成公司或保監局認證。</p>
      <div class="fna-report-block">
        <h3>從對話中要留意的風險</h3>
        <ul><li v-for="item in client.observations" :key="item">{{item}}</li></ul>
      </div>
      <div class="fna-report-block">
        <h3>目前仍欠缺的重要資料</h3>
        <ul><li v-for="item in client.unknown" :key="item">{{item}}</li></ul>
      </div>
      <div class="fna-caution"><strong>此時應採取的下一步</strong><p>{{client.next}}</p></div>
      <h3>八項提問技巧回顧</h3>
      <div class="fna-review">
        <details v-for="(s,i) in fnaSteps" :key="s.id" :open="s.options[answers[s.id]]?.points<10?true:undefined">
          <summary><span>{{i+1}} · {{s.title}}</span><strong>{{s.options[answers[s.id]]?.points}} / 10</strong></summary>
          <p><strong>你的問題：</strong>{{s.options[answers[s.id]]?.text}}</p>
          <p><strong>回饋：</strong>{{s.options[answers[s.id]]?.feedback}}</p>
          <p v-if="s.options[answers[s.id]]?.points<10"><strong>參考問法：</strong>{{s.options.find(o=>o.points===10)?.text}}</p>
        </details>
      </div>
      <div class="fna-next">
        <button type="button" class="fna-muted-button" @click="copyReport">複製面談練習摘要</button>
        <button type="button" class="fna-primary" @click="backToIntro">練習另一位客戶</button>
      </div>
      <p v-if="copyMessage" role="status" class="fna-small">{{copyMessage}}</p>
      <p class="fna-small">正式客戶面談的FNA、身份、財務及健康資料只可按公司批准程序在受控系統記錄；請勿在公開網站或私人雲端輸入真實資料。</p>
    </div>
  </div>
</template>

<style scoped>
.fna-trainer{margin:24px 0 32px;background:var(--vp-c-bg);color:var(--vp-c-text-1);border:1px solid var(--vp-c-divider);border-radius:16px;overflow:hidden;scroll-margin-top:90px}
.fna-shell{padding:24px}
.fna-eyebrow{color:var(--vp-c-brand-1);font-size:11px;letter-spacing:.09em;font-weight:800}
.fna-shell h2,.fna-shell h3,.fna-shell h4{margin-top:0;padding:0;border:0}
.fna-shell h2{font-size:23px;margin:6px 0 12px}
.fna-shell h3{font-size:18px;margin:24px 0 14px}
.fna-shell h4{font-size:16px;margin:7px 0}
.fna-lead{font-size:14px;line-height:1.75;color:var(--vp-c-text-2)}
.fna-stats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin:18px 0 24px}
.fna-stats>div{display:flex;flex-direction:column;align-items:center;gap:2px;background:var(--vp-c-bg-soft);border-radius:10px;padding:12px}
.fna-stats strong{font-size:24px;color:var(--vp-c-brand-1)}
.fna-stats span{font-size:11px;color:var(--vp-c-text-2)}
.fna-cases{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}
.fna-cases section{display:flex;flex-direction:column;border:1px solid var(--vp-c-divider);border-radius:11px;padding:15px;min-width:0}
.fna-case-label{font-size:11px;color:var(--vp-c-brand-1);font-weight:750}
.fna-cases p{font-size:12px;line-height:1.7;color:var(--vp-c-text-2);margin:4px 0 12px}
.fna-cases blockquote{margin:0 0 14px;border-left:3px solid var(--vp-c-brand-1);padding:10px 12px;background:var(--vp-c-bg-soft);font-size:12px;line-height:1.7;flex:1}
.fna-primary,.fna-muted-button{border-radius:8px;cursor:pointer;padding:10px 13px;font-size:13px;font-weight:750}
.fna-primary{background:var(--vp-c-brand-1);color:#fff;border:1px solid var(--vp-c-brand-1)}
.fna-muted-button{color:var(--vp-c-text-1);border:1px solid var(--vp-c-divider);background:var(--vp-c-bg-soft)}
.fna-primary:disabled{cursor:not-allowed;opacity:.45}
.fna-small{font-size:12px;line-height:1.7;color:var(--vp-c-text-2);margin:17px 0 0}
.fna-topline{display:flex;align-items:center;justify-content:space-between;gap:12px}
.fna-topline h2{margin-bottom:0}
.fna-progress-label{display:flex;justify-content:space-between;margin:20px 0 7px;color:var(--vp-c-text-2);font-size:12px}
.fna-progress{height:8px;border-radius:30px;background:var(--vp-c-bg-soft);overflow:hidden}
.fna-progress>span{display:block;height:100%;background:var(--vp-c-brand-1);transition:width .2s}
.fna-client{padding:14px 17px;margin:20px 0;border-radius:10px;background:var(--vp-c-bg-soft);border:1px solid var(--vp-c-divider)}
.fna-client-title{font-size:12px;color:var(--vp-c-brand-1);font-weight:800}
.fna-client p,.fna-client blockquote{font-size:13px;line-height:1.7;margin:6px 0 0}
.fna-client blockquote{font-weight:700;border-left:3px solid var(--vp-c-brand-1);padding-left:10px}
.fna-question h3{font-size:19px;margin:8px 0 16px}
.fna-choices{display:grid;gap:10px}
.fna-choices button{display:flex;gap:12px;align-items:flex-start;cursor:pointer;text-align:left;padding:14px;border:1px solid var(--vp-c-divider);background:var(--vp-c-bg-soft);color:var(--vp-c-text-1);border-radius:10px;font-size:14px;line-height:1.65}
.fna-choices button:not(:disabled):hover{border-color:var(--vp-c-brand-1)}
.fna-choices button.best{background:var(--vp-c-brand-soft);border-color:var(--vp-c-brand-1)}
.fna-choices button.chosen{border-width:2px;padding:13px}
.fna-choices button.poor{border-color:#c68563}
.fna-letter{display:flex;align-items:center;justify-content:center;border:1px solid currentColor;border-radius:6px;width:24px;height:24px;flex:0 0 24px;font-size:12px;font-weight:800}
.fna-response{margin-top:17px;background:var(--vp-c-brand-soft);border-radius:10px;padding:14px;border-left:3px solid var(--vp-c-brand-1)}
.fna-response-top{display:flex;gap:12px;justify-content:space-between;font-size:12px}
.fna-response-top strong{color:var(--vp-c-brand-1)}
.fna-response p{font-size:13px;line-height:1.7;margin:8px 0 0}
.fna-correction{border-top:1px solid var(--vp-c-divider);padding-top:8px}
.fna-reply{border-top:1px solid var(--vp-c-divider);margin-top:13px;padding-top:10px;font-size:13px}
.fna-reply p{font-style:italic}
.fna-next{margin-top:22px;display:flex;align-items:center;justify-content:space-between;gap:11px;flex-wrap:wrap}
.fna-next>span{font-size:12px;color:var(--vp-c-text-2)}
.fna-result-head{background:var(--vp-c-bg-soft);display:flex;gap:20px;padding:17px;border-radius:10px;align-items:center}
.fna-result-head h2{margin:0 0 6px}
.fna-result-head p{font-size:13px;color:var(--vp-c-text-2);line-height:1.7;margin:0}
.fna-grade{display:flex;flex-direction:column;align-items:center;min-width:90px}
.fna-grade strong{color:var(--vp-c-brand-1);font-size:43px;line-height:1}
.fna-grade span{font-size:12px;color:var(--vp-c-text-2);margin-top:6px}
.fna-report-block{border:1px solid var(--vp-c-divider);border-radius:10px;padding:15px;margin-top:14px}
.fna-report-block h3{font-size:16px;margin:0 0 12px}
.fna-report-block ul{margin:0;padding-left:22px;font-size:13px;line-height:1.8}
.fna-caution{border-left:3px solid var(--vp-c-brand-1);background:var(--vp-c-brand-soft);border-radius:9px;padding:15px;margin-top:14px;font-size:13px}
.fna-caution p{margin:7px 0 0;line-height:1.7}
.fna-review{display:grid;gap:8px}
.fna-review details{border:1px solid var(--vp-c-divider);padding:12px;border-radius:9px}
.fna-review summary{cursor:pointer;display:flex;justify-content:space-between;gap:9px;font-size:13px;font-weight:700}
.fna-review summary strong{color:var(--vp-c-brand-1);white-space:nowrap}
.fna-review details p{font-size:12px;line-height:1.75;margin:9px 0 0}
.fna-trainer button:focus-visible{outline:3px solid var(--vp-c-brand-1);outline-offset:3px}
@media(max-width:760px){.fna-cases{grid-template-columns:1fr}.fna-cases blockquote{flex:initial}}
@media(max-width:540px){.fna-shell{padding:16px}.fna-shell h2{font-size:20px}.fna-result-head{gap:10px;padding:12px}.fna-grade{min-width:64px}.fna-grade strong{font-size:35px}.fna-next .fna-primary{flex:1}}
</style>