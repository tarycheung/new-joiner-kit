<script setup lang="ts">
import { computed, onMounted, ref, watch, nextTick } from 'vue'
import { serviceScenarios, type ServiceScenario } from '../data/service-scenarios'

type Screen = 'choose' | 'play' | 'result'
type Responses = Record<number,number>
const key='nj-service-roleplay-v1'
const screen=ref<Screen>('choose')
const scenarioId=ref('delivery')
const turn=ref(0)
const answers=ref<Responses>({})
const loaded=ref(false)
const copied=ref('')
const focusArea=ref<HTMLElement|null>(null)
const scenario=computed<ServiceScenario>(()=>serviceScenarios.find(s=>s.id===scenarioId.value)||serviceScenarios[0])
const step=computed(()=>scenario.value.steps[turn.value])
const selected=computed(()=>answers.value[turn.value])
const done=computed(()=>Object.keys(answers.value).length)
const score=computed(()=>scenario.value.steps.reduce((n,s,i)=>{
  const choice=answers.value[i]
  return n+(choice===undefined?0:(s.options[choice]?.points||0))
},0))
const critical=computed(()=>scenario.value.steps.filter((s,i)=>{
  const a=answers.value[i];return a!==undefined&&!!s.options[a]?.critical
}).length)
const assessment=computed(()=>{
  if(critical.value)return {title:'需要先修正重要服務風險',desc:'本次選擇涉及誤導、代收款、私隱、阻撓客戶權利或未經核實承諾。請先檢討再重新練習。'}
  if(score.value>=27)return {title:'服務判斷良好',desc:'你能優先核實正式狀態、保障客戶權益並清楚區分代理人與公司決定。'}
  if(score.value>=20)return {title:'仍有一些服務細節需補強',desc:'請重看失分回合，練習用正式來源核實並解釋下一步。'}
  return {title:'建議重溫售後服務流程',desc:'先學習續期、保單交付、資料安全與索償服務原則，再做另一個案例。'}
})
function top(){nextTick(()=>focusArea.value?.scrollIntoView({behavior:'smooth',block:'start'}))}
function store(){
  if(!loaded.value||typeof window==='undefined')return
  try{window.localStorage.setItem(key,JSON.stringify({screen:screen.value,scenarioId:scenarioId.value,turn:turn.value,answers:answers.value}))}catch{/* local browser may block storage */}
}
watch([screen,scenarioId,turn,answers],store,{deep:true})
onMounted(()=>{
  try{
    const parsed=JSON.parse(window.localStorage.getItem(key)||'null')
    if(parsed&&serviceScenarios.some(s=>s.id===parsed.scenarioId)&&['choose','play','result'].includes(parsed.screen)){
      scenarioId.value=parsed.scenarioId
      const safe:Responses={}
      for(let i=0;i<3;i++){const a=parsed.answers?.[i];if(Number.isInteger(a)&&a>=0&&a<3)safe[i]=a}
      answers.value=safe;turn.value=Math.min(2,Math.max(0,Number(parsed.turn)||0))
      screen.value=parsed.screen==='result'&&Object.keys(safe).length!==3?'choose':parsed.screen
    }
  }catch{/* no valid saved session */}
  loaded.value=true
})
function begin(id:string){if(!serviceScenarios.some(x=>x.id===id))return;scenarioId.value=id;answers.value={};turn.value=0;screen.value='play';copied.value='';top()}
function select(i:number){if(screen.value!=='play'||selected.value!==undefined||!step.value?.options[i])return;answers.value={...answers.value,[turn.value]:i}}
function advance(){if(selected.value===undefined)return;if(turn.value===2)screen.value='result';else turn.value++;top()}
function reset(){screen.value='choose';turn.value=0;answers.value={};copied.value='';top()}
async function copySummary(){
  const lines=['New Joiner Kit｜保單交付後與續保服務演練（原創虛構學習題）',
    '情境：'+scenario.value.title,'練習：'+score.value+'/30；'+assessment.value.title,
    ...scenario.value.steps.map((s,i)=>{
      const c=s.options[answers.value[i]]
      return (i+1)+'. '+s.prompt+'｜'+(c?.points??'未答')+'/10｜'+(c?.feedback||'')+
        (c&&c.points!==10?'｜參考做法：'+s.options.find(x=>x.points===10)?.text:'')
    }),
    '本練習不代表任何實際保單狀態、續保完成、公司承保／理賠決定或正式培訓認證。']
  try{await navigator.clipboard.writeText(lines.join('\n'));copied.value='已複製不含客戶資料的學習摘要。'}
  catch{copied.value='未能存取剪貼簿，請使用支援複製功能的瀏覽器。'}
}
</script>

<template>
  <div ref="focusArea" class="svc-training">
    <div v-if="screen==='choose'" class="svc-inner">
      <div class="svc-eyebrow">POST-POLICY · SERVICE PRACTICE</div>
      <h2>保單交付後與續保服務演練</h2>
      <p class="svc-lead">每個情境有三個服務決策，訓練新人先核對正式資料、保障客戶權益，再依照核准渠道跟進，而不是直接保證服務結果。</p>
      <div class="svc-metrics">
        <div><strong>6</strong><span>常見售後情境</span></div>
        <div><strong>3</strong><span>每案決策回合</span></div>
        <div><strong>30</strong><span>每案練習滿分</span></div>
      </div>
      <h3>選擇一項虛構服務情境</h3>
      <div class="svc-cases">
        <article v-for="(s,i) in serviceScenarios" :key="s.id" class="svc-case">
          <div class="svc-case-meta"><span>{{s.level}}</span><small>{{String(i+1).padStart(2,'0')}}</small></div>
          <h4>{{s.title}}</h4>
          <p class="svc-muted">{{s.theme}}</p>
          <blockquote>{{s.client}}</blockquote>
          <button type="button" class="svc-primary" @click="begin(s.id)">開始情境練習</button>
        </article>
      </div>
      <p class="svc-note">只使用原創虛構客戶對話，沒有真實保單或身份資料欄位。結果只儲存在目前瀏覽器。</p>
    </div>

    <div v-else-if="screen==='play'" class="svc-inner">
      <div class="svc-header">
        <div><div class="svc-eyebrow">{{scenario.title}} · {{scenario.theme}}</div><h2>第 {{turn+1}} / 3 回合</h2></div>
        <button class="svc-quiet" type="button" @click="reset">退出練習</button>
      </div>
      <div class="svc-progress-label"><span>已完成 {{done}} / 3</span><span>{{Math.round(done/3*100)}}%</span></div>
      <div class="svc-progress" role="progressbar" :aria-valuenow="done" aria-valuemin="0" aria-valuemax="3" aria-label="售後服務練習進度"><span :style="{width:Math.round(done/3*100)+'%'}"></span></div>
      <div class="svc-context"><strong>虛構客戶</strong><p>{{scenario.setup}}</p><blockquote>{{scenario.client}}</blockquote></div>
      <div class="svc-question">
        <div class="svc-eyebrow">服務決策 · {{turn+1}}</div>
        <h3>{{step.prompt}}</h3>
        <div class="svc-options">
          <button v-for="(o,i) in step.options" :key="i" type="button"
            :disabled="selected!==undefined" :class="{chosen:selected===i,best:selected!==undefined&&o.points===10,risk:selected===i&&o.critical}"
            @click="select(i)">
            <span class="svc-letter">{{String.fromCharCode(65+i)}}</span><span>{{o.text}}</span>
          </button>
        </div>
        <div v-if="selected!==undefined" class="svc-feedback" aria-live="polite">
          <div class="svc-feedback-head"><strong>{{step.options[selected].points}} / 10 分</strong>
            <span>{{step.options[selected].critical?'重要風險，須立即修正':step.options[selected].points===10?'判斷恰當':'可進一步改善'}}</span></div>
          <p>{{step.options[selected].feedback}}</p>
          <p v-if="step.options[selected].points!==10"><strong>建議處理：</strong>{{step.options.find(o=>o.points===10)?.text}}</p>
        </div>
      </div>
      <div class="svc-actions"><small>練習完畢仍須以實際保單條款與公司當期流程為準。</small><button type="button" class="svc-primary" :disabled="selected===undefined" @click="advance">{{turn===2?'查看服務評估':'下一回合'}}</button></div>
    </div>

    <div v-else class="svc-inner">
      <div class="svc-eyebrow">SERVICE REFLECTION · {{scenario.title}}</div>
      <div class="svc-result"><div class="svc-grade"><strong>{{score}}</strong><span>/ 30</span></div>
        <div><h2>{{assessment.title}}</h2><p>{{assessment.desc}}</p></div></div>
      <div v-if="critical" class="svc-alert"><strong>關鍵提醒</strong><p>有 {{critical}} 個回合涉及重大服務或合規風險。即使總分不低，也應先修正這些判斷。</p></div>
      <h3>逐回合檢討</h3>
      <div class="svc-review">
        <details v-for="(s,i) in scenario.steps" :key="i" :open="s.options[answers[i]]?.points<10?true:undefined">
          <summary><span>回合 {{i+1}} · {{s.prompt}}</span><strong>{{s.options[answers[i]]?.points}} / 10</strong></summary>
          <p><strong>你的選擇：</strong>{{s.options[answers[i]]?.text}}</p>
          <p><strong>講解：</strong>{{s.options[answers[i]]?.feedback}}</p>
          <p v-if="s.options[answers[i]]?.points!==10"><strong>參考做法：</strong>{{s.options.find(x=>x.points===10)?.text}}</p>
        </details>
      </div>
      <div class="svc-teaching"><strong>主管檢討</strong><p>請新人說明：這個客戶最急需解決甚麼？哪些事項由保險公司正式決定？何時需要交主管、客服、理賠或合規部門跟進？</p></div>
      <div class="svc-actions"><button type="button" class="svc-quiet" @click="copySummary">複製學習摘要</button><button type="button" class="svc-primary" @click="reset">練習另一個情境</button></div>
      <p v-if="copied" class="svc-note" role="status">{{copied}}</p>
      <p class="svc-note">本站分數只供虛構教學練習；不是正式持牌考核、續保／理賠批准或特定保單法律建議。</p>
    </div>
  </div>
</template>

<style scoped>
.svc-training{border:1px solid var(--vp-c-divider);background:var(--vp-c-bg);border-radius:16px;overflow:hidden;margin:22px 0 32px;color:var(--vp-c-text-1);scroll-margin-top:82px}
.svc-inner{padding:24px}
.svc-eyebrow{font-size:11px;color:var(--vp-c-brand-1);font-weight:800;letter-spacing:.08em}
.svc-training h2,.svc-training h3,.svc-training h4{margin-top:0;border:0;padding:0}
.svc-training h2{font-size:23px;line-height:1.35;margin:7px 0 12px}
.svc-training h3{font-size:18px;margin:23px 0 14px}
.svc-training h4{font-size:16px;margin:7px 0 5px}
.svc-lead{font-size:14px;color:var(--vp-c-text-2);line-height:1.7}
.svc-metrics{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin:18px 0 24px}
.svc-metrics>div{display:flex;flex-direction:column;align-items:center;gap:5px;background:var(--vp-c-bg-soft);border-radius:10px;padding:14px 6px}
.svc-metrics strong{font-size:25px;color:var(--vp-c-brand-1)}
.svc-metrics span{font-size:11px;color:var(--vp-c-text-2);text-align:center}
.svc-cases{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
.svc-case{display:flex;flex-direction:column;border:1px solid var(--vp-c-divider);border-radius:12px;padding:15px;min-width:0}
.svc-case-meta{display:flex;justify-content:space-between;align-items:center;color:var(--vp-c-brand-1);font-size:11px;font-weight:750}
.svc-case-meta small{color:var(--vp-c-text-3)}
.svc-case .svc-muted{font-size:12px;color:var(--vp-c-text-2);margin:0 0 10px}
.svc-case blockquote{font-size:13px;line-height:1.7;background:var(--vp-c-bg-soft);border-left:3px solid var(--vp-c-brand-1);padding:10px 12px;margin:0 0 15px;flex:1}
.svc-primary,.svc-quiet{cursor:pointer;font-size:13px;font-weight:750;border-radius:8px;padding:10px 15px}
.svc-primary{background:var(--vp-c-brand-1);border:1px solid var(--vp-c-brand-1);color:#fff}
.svc-quiet{background:var(--vp-c-bg-soft);color:var(--vp-c-text-1);border:1px solid var(--vp-c-divider)}
.svc-primary:disabled{opacity:.45;cursor:not-allowed}
.svc-note{font-size:12px;line-height:1.7;color:var(--vp-c-text-2);margin:16px 0 0}
.svc-header{display:flex;justify-content:space-between;align-items:center;gap:10px}
.svc-header h2{margin:5px 0}
.svc-progress-label{display:flex;justify-content:space-between;margin:18px 0 8px;font-size:12px;color:var(--vp-c-text-2)}
.svc-progress{height:8px;background:var(--vp-c-bg-soft);overflow:hidden;border-radius:99px}
.svc-progress span{display:block;height:100%;background:var(--vp-c-brand-1);transition:width .2s}
.svc-context{border:1px solid var(--vp-c-divider);background:var(--vp-c-bg-soft);padding:15px;border-radius:10px;margin:20px 0}
.svc-context strong{font-size:12px;color:var(--vp-c-brand-1)}
.svc-context p,.svc-context blockquote{font-size:13px;line-height:1.7;margin:7px 0 0}
.svc-context blockquote{font-weight:700;border-left:3px solid var(--vp-c-brand-1);padding-left:11px}
.svc-question h3{font-size:19px;margin:8px 0 16px}
.svc-options{display:grid;gap:10px}
.svc-options button{display:flex;gap:12px;align-items:flex-start;cursor:pointer;text-align:left;border:1px solid var(--vp-c-divider);background:var(--vp-c-bg-soft);border-radius:10px;padding:13px;color:var(--vp-c-text-1);font-size:14px;line-height:1.65}
.svc-options button:not(:disabled):hover{border-color:var(--vp-c-brand-1)}
.svc-options button.chosen{border-width:2px;padding:12px}
.svc-options button.best{background:var(--vp-c-brand-soft);border-color:var(--vp-c-brand-1)}
.svc-options button.risk{border-color:#c78563}
.svc-letter{display:flex;align-items:center;justify-content:center;flex:0 0 24px;width:24px;height:24px;border:1px solid currentColor;border-radius:6px;font-size:12px;font-weight:800}
.svc-feedback{margin-top:15px;padding:14px;background:var(--vp-c-brand-soft);border-left:3px solid var(--vp-c-brand-1);border-radius:9px}
.svc-feedback-head{display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;font-size:12px}
.svc-feedback-head strong{color:var(--vp-c-brand-1)}
.svc-feedback p{font-size:13px;line-height:1.7;margin:8px 0 0}
.svc-actions{display:flex;align-items:center;justify-content:space-between;gap:11px;flex-wrap:wrap;margin-top:22px}
.svc-actions small{font-size:12px;color:var(--vp-c-text-2);line-height:1.6}
.svc-result{display:flex;align-items:center;gap:20px;background:var(--vp-c-bg-soft);padding:16px;border-radius:12px}
.svc-result h2{margin:0 0 8px}
.svc-result p{font-size:13px;line-height:1.7;color:var(--vp-c-text-2);margin:0}
.svc-grade{display:flex;flex-direction:column;align-items:center;min-width:85px}
.svc-grade strong{font-size:44px;color:var(--vp-c-brand-1);line-height:1}
.svc-grade span{font-size:12px;color:var(--vp-c-text-2);margin-top:6px}
.svc-alert{border:1px solid #c78563;border-radius:8px;padding:13px;margin-top:14px;font-size:13px}
.svc-alert p{margin:7px 0 0;line-height:1.7}
.svc-review{display:grid;gap:9px}
.svc-review details{border:1px solid var(--vp-c-divider);border-radius:9px;padding:12px}
.svc-review summary{display:flex;align-items:start;justify-content:space-between;gap:10px;font-size:13px;cursor:pointer}
.svc-review summary strong{white-space:nowrap;color:var(--vp-c-brand-1)}
.svc-review p{font-size:12px;line-height:1.7;margin:9px 0 0}
.svc-teaching{margin-top:15px;background:var(--vp-c-brand-soft);padding:14px;border-left:3px solid var(--vp-c-brand-1);border-radius:9px}
.svc-teaching strong{font-size:13px}
.svc-teaching p{font-size:12px;line-height:1.7;margin:7px 0 0}
.svc-training button:focus-visible{outline:3px solid var(--vp-c-brand-1);outline-offset:3px}
@media(max-width:690px){.svc-cases{grid-template-columns:1fr}.svc-case blockquote{flex:initial}}
@media(max-width:540px){.svc-inner{padding:16px}.svc-training h2{font-size:20px}.svc-result{gap:10px;padding:12px}.svc-grade{min-width:65px}.svc-grade strong{font-size:34px}.svc-actions .svc-primary{flex:1}}
</style>