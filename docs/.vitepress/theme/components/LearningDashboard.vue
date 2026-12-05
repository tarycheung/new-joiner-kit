<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, onActivated } from 'vue'
import { withBase } from 'vitepress'
import { readLearningDashboard, type DashboardOverview, type LearningModule } from '../data/learning-dashboard'

const overview = ref<DashboardOverview | null>(null)
const storageAvailable = ref(true)
const copyMessage = ref('')
const refreshedAt = ref('')
const roadmap = computed(() => overview.value?.roadmap)
const modules = computed(() => overview.value?.modules || [])
const introPhase = computed(() => {
  const d=roadmap.value?.todayDay
  if(d===null||d===undefined)return '開始日期尚未設定'
  if(d<1)return '培訓尚未開始'
  if(d>90)return '已超過第90天 · 可與主管檢討'
  return '培訓第 '+d+' 天 · '+roadmap.value?.currentWeekLabel
})
function readProgress() {
  if(typeof window==='undefined')return
  try {
    const store=window.localStorage
    // Check access first; each module parser then handles corrupt values independently.
    store.getItem('nj-90-day-plan-progress-v1')
    overview.value=readLearningDashboard(store,new Date())
    storageAvailable.value=true
    refreshedAt.value=new Intl.DateTimeFormat('zh-HK',{hour:'2-digit',minute:'2-digit'}).format(new Date())
  } catch {
    overview.value=null
    storageAvailable.value=false
  }
}
function onVisibility() { if(typeof document!=='undefined'&&document.visibilityState==='visible')readProgress() }
onMounted(()=>{
  readProgress()
  window.addEventListener('focus',readProgress)
  window.addEventListener('pageshow',readProgress)
  window.addEventListener('storage',readProgress)
  document.addEventListener('visibilitychange',onVisibility)
})
onActivated(readProgress)
onUnmounted(()=>{
  window.removeEventListener('focus',readProgress)
  window.removeEventListener('pageshow',readProgress)
  window.removeEventListener('storage',readProgress)
  document.removeEventListener('visibilitychange',onVisibility)
})
function statusLabel(item:LearningModule) {
  if(item.state==='idle')return '尚未開始'
  if(item.state==='recorded')return '最近一次已完成'
  return item.id==='mentor'?'已有輔導紀錄':'進行中'
}
function statusType(item:LearningModule) {
  return item.state==='recorded'?'done':item.state==='working'?'progress':'idle'
}
function moduleIcon(id: string): string {
  const icons: Record<string, string> = {
    paper1: 'Ⅰ', paper3: 'Ⅲ', paper5: 'Ⅴ',
    fna: '問', 'first-client': '案', objection: '答', service: '服', mentor: '教'
  }
  return icons[id] || '學'
}
function moduleAction(item:LearningModule) {
  if(item.id==='mentor')return '查看輔導'
  if(item.state==='working')return '繼續練習'
  if(item.state==='recorded')return '查看最近結果'
  return '開始練習'
}
async function copySummary() {
  if(!overview.value)return
  const o=overview.value, r=o.roadmap
  const lines=[
    'New Joiner Kit｜新人學習總覽（本機進度摘要，非正式成績／考核）',
    '培訓開始：'+(r.startDate||'尚未設定'),
    '90天任務：'+r.completed+'/'+r.total+'（'+r.percent+'%）',
    ...r.phases.map(p=>'Day '+p.days+'：'+p.done+'/'+p.total+'項（'+p.percent+'%）'),
    '下一項學習任務：'+(r.nextTask?r.nextTask.weekLabel+' · '+r.nextTask.title:'已勾選全部52項；仍須主管另行確認'),
    ...o.modules.map(m=>m.title+'：'+statusLabel(m)+' · '+m.detail+(m.score?' · '+m.score:'')),
    '主管能力觀察：'+o.assessed+'/21項；輔導議程：'+o.coachingAgenda+'/65項。',
    '提示：模擬題與角色扮演僅保存目前或最近一次結果，不是歷史最佳成績或正式 IIQE／公司考核。',
    '提示：所有資料只來自目前瀏覽器，沒有跨裝置或伺服器同步；正式持牌與公司授權須另外確認。'
  ]
  try {
    await navigator.clipboard.writeText(lines.join('\n'))
    copyMessage.value='已複製本機學習摘要，可按獲批准的方式與主管檢討。'
  } catch {
    copyMessage.value='無法使用剪貼簿，請使用支援複製功能的瀏覽器。'
  }
}
</script>

<template>
  <div class="learning-dashboard">
    <div class="ld-hero">
      <div class="ld-hero-top">
        <div>
          <div class="ld-eyebrow">NEW JOINER KIT · LEARNING HOME</div>
          <h2>新人學習總覽</h2>
          <p>把90天培訓、IIQE練習、虛擬首單、FNA面談、異議處理及售後服務集中在一個入口。</p>
        </div>
        <button type="button" class="ld-refresh" @click="readProgress" aria-label="重新讀取本機進度">↻ 更新進度</button>
      </div>
      <p class="ld-local">只讀取目前瀏覽器內各模組原有的學習記錄；不需登入、不會自動替你勾選任務或提交成績。</p>
    </div>

    <div v-if="!storageAvailable" class="ld-unavailable" role="status">
      <strong>瀏覽器無法讀取本機儲存資料</strong>
      <p>可能是私密瀏覽或儲存權限限制。仍可使用下方連結直接前往各個練習，但暫時無法彙總個人進度。</p>
      <a :href="withBase('/90-day-plan')">前往90天培訓計劃</a>
    </div>

    <div v-else-if="!overview" class="ld-loading" role="status">正在讀取本機學習進度…</div>

    <div v-else class="ld-content">
      <div class="ld-priority-heading">
        <span class="ld-eyebrow">START HERE · 下一步</span>
        <p>先完成下面一項，再回來看整體進度。練習與52項任務分開計算。</p>
      </div>
      <div class="ld-next-grid">
        <section class="ld-highlight">
          <div class="ld-eyebrow">RECOMMENDED NEXT STEP</div>
          <h3>{{roadmap?.nextTask?'現在先完成這一步':'90天任務已全部勾選'}}</h3>
          <template v-if="roadmap?.nextTask">
            <span class="ld-week">{{roadmap.nextTask.weekLabel}}</span>
            <p><strong>{{roadmap.nextTask.title}}</strong></p>
            <p>{{roadmap.nextTask.detail}}</p>
            <a class="ld-primary" :href="withBase(roadmap.nextTask.href)">查看相關教材</a>
          </template>
          <template v-else>
            <p>已在本機勾選全部52項任務。這不代表正式考核通過；可與主管核對成果並安排下一階段訓練。</p>
            <a class="ld-primary" :href="withBase('/mentor-review')">前往主管能力驗收</a>
          </template>
        </section>
        <section class="ld-resume">
          <div class="ld-eyebrow">PICK UP WHERE YOU LEFT OFF</div>
          <h3>繼續之前的練習</h3>
          <template v-if="overview.resume">
            <p><strong>{{overview.resume.title}}</strong></p>
            <p>{{overview.resume.detail}}</p>
            <a class="ld-secondary" :href="withBase(overview.resume.href)">返回練習</a>
          </template>
          <template v-else>
            <p>目前沒有偵測到未完成的模擬題或角色扮演。</p>
            <p>可先從 FNA 提問開始練習，也可以在下方選擇其他模組。</p>
            <a class="ld-secondary" :href="withBase('/fna-interview')">開始 FNA 面談練習</a>
          </template>
        </section>
      </div>

      <div class="ld-overview-heading"><span class="ld-eyebrow">YOUR PROGRESS · 學習概況</span></div>
      <div class="ld-kpis" aria-label="學習進度概覽">
        <div class="ld-kpi">
          <span>90天任務完成率</span>
          <strong>{{roadmap?.percent}}<small>%</small></strong>
          <small>{{roadmap?.completed}} / {{roadmap?.total}} 項已勾選</small>
        </div>
        <div class="ld-kpi">
          <span>有本機記錄的模組</span>
          <strong>{{overview.savedModuleCount}}<small> / {{modules.length}}</small></strong>
          <small>含進行中與最近一次結果</small>
        </div>
        <div class="ld-kpi">
          <span>主管能力觀察</span>
          <strong>{{overview.assessed}}<small> / 21</small></strong>
          <small>是練習記錄，不是正式簽核</small>
        </div>
      </div>

      <section class="ld-section ld-roadmap">
        <div class="ld-section-head">
          <div>
            <div class="ld-eyebrow">YOUR TRAINING ROADMAP</div>
            <h3>90天培訓進度</h3>
          </div>
          <a class="ld-link" :href="withBase('/90-day-plan')">查看52項任務</a>
        </div>
        <p class="ld-subtitle">{{introPhase}}</p>
        <div class="ld-progress" role="progressbar" aria-label="90天學習任務完成度" :aria-valuenow="roadmap?.completed" :aria-valuemin="0" :aria-valuemax="roadmap?.total"><span :style="{width:(roadmap?.percent||0)+'%'}"></span></div>
        <div class="ld-phases">
          <div v-for="item in roadmap?.phases" :key="item.days" class="ld-phase">
            <div class="ld-phase-top"><strong>Day {{item.days}}</strong><span>{{item.percent}}%</span></div>
            <div class="ld-mini-progress"><span :style="{width:item.percent+'%'}"></span></div>
            <small>{{item.done}} / {{item.total}} 項完成</small>
            <small class="ld-milestone-date">{{roadmap?.milestones.find(m=>m.day===item.days)?.date}}</small>
          </div>
        </div>
      </section>

      <section class="ld-section ld-learning">
        <div class="ld-section-head">
          <div>
            <div class="ld-eyebrow">TRAINING MODULES</div>
            <h3>考牌與實戰練習</h3>
          </div>
          <span class="ld-small">目前或最近一次的本機記錄</span>
        </div>
        <div class="ld-modules">
          <article v-for="(item,i) in modules" :key="item.id" class="ld-module">
            <div class="ld-module-head">
              <div class="ld-icon">{{moduleIcon(item.id)}}</div>
              <span class="ld-status" :class="statusType(item)">{{statusLabel(item)}}</span>
            </div>
            <small class="ld-category">{{item.group}}</small>
            <h4>{{item.title}}</h4>
            <p>{{item.description}}</p>
            <div class="ld-module-result">
              <strong v-if="item.score">{{item.score}}</strong>
              <span>{{item.detail}}</span>
            </div>
            <div v-if="item.total>0&&item.state==='working'&&item.id!=='mentor'" class="ld-mini-progress" role="progressbar" :aria-label="item.title+'進度'" :aria-valuenow="item.completed" :aria-valuemax="item.total" aria-valuemin="0">
              <span :style="{width:Math.round(item.completed/item.total*100)+'%'}"></span>
            </div>
            <a :href="withBase(item.href)" class="ld-module-link">{{moduleAction(item)}} <span aria-hidden="true">→</span></a>
          </article>
        </div>
        <p class="ld-footnote">註：IIQE 模擬題只顯示最後一次已儲存的完整／快速／按章練習；角色扮演同樣只顯示目前或最近一次情境。重新開始原模組可能取代前一次結果；此處不會累積歷史成績，也不會自動將練習完成轉成90天任務勾選。</p>
      </section>

      <div class="ld-bottom">
        <div>
          <h3>與主管一起回顧</h3>
          <p>整理個人的90天任務、練習狀態和主管能力觀察，複製一份不含客戶資料的摘要。</p>
        </div>
        <button type="button" class="ld-primary" @click="copySummary">複製學習摘要</button>
      </div>
      <div v-if="copyMessage" class="ld-copy-status" role="status">{{copyMessage}}</div>
      <p class="ld-privacy">最近刷新：{{refreshedAt||'尚未刷新'}} · 全部數據只由此瀏覽器的本機儲存讀取，沒有伺服器帳戶、跨裝置同步或主管自動收件。清除瀏覽資料或改用另一裝置可能令進度無法顯示。這是學習工具，不代表保監局考試結果、公司考核或實際展業授權。</p>
    </div>
  </div>
</template>

<style scoped>
.learning-dashboard{border:1px solid var(--vp-c-divider);background:var(--vp-c-bg);border-radius:16px;overflow:hidden;margin:20px 0 30px;color:var(--vp-c-text-1)}
.ld-hero{padding:26px;background:var(--vp-c-bg-soft);border-bottom:1px solid var(--vp-c-divider)}
.ld-hero-top{display:flex;align-items:flex-start;justify-content:space-between;gap:16px}
.ld-eyebrow{font-size:11px;letter-spacing:.08em;font-weight:800;color:var(--vp-c-brand-1)}
.learning-dashboard h2,.learning-dashboard h3,.learning-dashboard h4{border:0;padding:0}
.learning-dashboard h2{font-size:24px;margin:8px 0}
.ld-hero p{color:var(--vp-c-text-2);font-size:13px;line-height:1.7;margin:0}
.ld-hero .ld-local{margin-top:11px;font-size:12px}
.ld-refresh{border:1px solid var(--vp-c-divider);background:var(--vp-c-bg);border-radius:9px;padding:9px 12px;font-size:12px;white-space:nowrap;cursor:pointer;color:var(--vp-c-text-1);font-weight:700}
.ld-refresh:hover{border-color:var(--vp-c-brand-1)}
.ld-content{padding:24px}
.ld-priority-heading{margin-bottom:14px}
.ld-priority-heading p{font-size:13px;line-height:1.6;color:var(--vp-c-text-2);margin:5px 0 0}
.ld-overview-heading{margin:3px 0 12px}
.ld-next-grid{margin-bottom:25px}
.ld-kpis{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin-bottom:22px}
.ld-kpi{display:flex;flex-direction:column;gap:7px;border:1px solid var(--vp-c-divider);border-radius:11px;padding:15px}
.ld-kpi>span{font-size:12px;color:var(--vp-c-text-2)}
.ld-kpi>strong{font-size:30px;line-height:1.2;color:var(--vp-c-brand-1)}
.ld-kpi>strong small{font-size:16px;font-weight:700;color:var(--vp-c-text-2)}
.ld-kpi>small{font-size:11px;line-height:1.6;color:var(--vp-c-text-2)}
.ld-section{border:1px solid var(--vp-c-divider);border-radius:12px;padding:19px;margin-bottom:20px}
.ld-section-head{display:flex;justify-content:space-between;align-items:center;gap:14px}
.ld-section-head h3{font-size:19px;margin:5px 0 0}
.ld-link{font-size:12px;font-weight:700;color:var(--vp-c-brand-1);white-space:nowrap}
.ld-subtitle{font-size:13px;color:var(--vp-c-text-2);margin:12px 0}
.ld-progress{height:9px;background:var(--vp-c-default-soft);border-radius:99px;overflow:hidden}
.ld-progress>span,.ld-mini-progress>span{height:100%;display:block;border-radius:inherit;background:var(--vp-c-brand-1);transition:width .2s}
.ld-phases{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin-top:20px}
.ld-phase{min-width:0;display:flex;flex-direction:column;gap:7px;background:var(--vp-c-bg-soft);border-radius:9px;padding:12px}
.ld-phase-top{display:flex;justify-content:space-between;gap:7px;font-size:13px}
.ld-phase-top span{color:var(--vp-c-brand-1);font-weight:700}
.ld-mini-progress{height:6px;background:var(--vp-c-default-soft);border-radius:99px;overflow:hidden}
.ld-phase small{font-size:11px;color:var(--vp-c-text-2)}
.ld-phase .ld-milestone-date{color:var(--vp-c-text-3)}
.ld-next-grid{display:grid;grid-template-columns:1.15fr 1fr;gap:14px;margin-bottom:22px}
.ld-highlight,.ld-resume{border:1px solid var(--vp-c-divider);padding:19px;border-radius:12px;display:flex;flex-direction:column;align-items:flex-start}
.ld-highlight{background:var(--vp-c-brand-soft);border-color:var(--vp-c-brand-1)}
.ld-highlight h3,.ld-resume h3{font-size:18px;margin:8px 0 12px}
.ld-week{font-size:12px;font-weight:750;color:var(--vp-c-brand-1)}
.ld-highlight p,.ld-resume p{font-size:13px;line-height:1.7;margin:4px 0;color:var(--vp-c-text-2)}
.ld-highlight p strong,.ld-resume p strong{color:var(--vp-c-text-1)}
.ld-primary,.ld-secondary{border-radius:9px;font-size:13px;font-weight:750;display:inline-flex;align-items:center;justify-content:center;padding:10px 14px;cursor:pointer;text-decoration:none;margin-top:auto;min-height:40px}
.ld-primary{background:var(--vp-c-brand-1);border:1px solid var(--vp-c-brand-1);color:#fff!important}
.ld-secondary{border:1px solid var(--vp-c-brand-1);color:var(--vp-c-brand-1);background:var(--vp-c-bg)}
.ld-highlight .ld-primary,.ld-resume .ld-secondary{margin-top:15px}
.ld-small{font-size:11px;color:var(--vp-c-text-2);text-align:right}
.ld-modules{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;margin-top:16px}
.ld-module{border:1px solid var(--vp-c-divider);border-radius:10px;padding:15px;display:flex;flex-direction:column;gap:8px;min-width:0}
.ld-module-head{display:flex;justify-content:space-between;align-items:center;gap:9px}
.ld-icon{display:flex;align-items:center;justify-content:center;height:31px;min-width:31px;background:var(--vp-c-brand-soft);border-radius:8px;color:var(--vp-c-brand-1);font-weight:800;font-size:14px}
.ld-status{font-size:11px;font-weight:750;padding:4px 8px;border-radius:30px;color:var(--vp-c-text-2);background:var(--vp-c-bg-soft)}
.ld-status.done{background:var(--vp-c-brand-soft);color:var(--vp-c-brand-1)}
.ld-status.progress{border:1px solid var(--vp-c-divider)}
.ld-category{font-size:11px;font-weight:750;color:var(--vp-c-text-2)}
.ld-module h4{font-size:15px;margin:0}
.ld-module>p{font-size:12px;color:var(--vp-c-text-2);line-height:1.6;margin:0}
.ld-module-result{display:flex;gap:5px;flex-direction:column;font-size:12px;line-height:1.6}
.ld-module-result>strong{color:var(--vp-c-brand-1);font-size:15px}
.ld-module-result>span{color:var(--vp-c-text-2)}
.ld-module-link{color:var(--vp-c-brand-1);font-weight:750;font-size:13px;display:flex;align-items:center;justify-content:space-between;padding-top:7px;margin-top:auto;text-decoration:none}
.ld-module-link:hover{text-decoration:underline}
.ld-footnote,.ld-privacy{font-size:11px;color:var(--vp-c-text-2);line-height:1.7;margin:14px 0 0}
.ld-bottom{display:flex;justify-content:space-between;align-items:center;gap:16px;border-radius:12px;background:var(--vp-c-bg-soft);padding:18px}
.ld-bottom h3{font-size:17px;margin:0 0 5px}
.ld-bottom p{font-size:12px;color:var(--vp-c-text-2);margin:0;line-height:1.65}
.ld-bottom button{margin:0;white-space:nowrap}
.ld-copy-status,.ld-unavailable{font-size:12px;padding:12px;border-radius:9px;background:var(--vp-c-brand-soft);color:var(--vp-c-text-1);margin:13px 0}
.ld-unavailable{margin:18px}
.ld-unavailable p{font-size:12px;margin:6px 0}
.ld-unavailable a{color:var(--vp-c-brand-1);font-weight:700}
.ld-loading{padding:25px;color:var(--vp-c-text-2);font-size:13px}
.learning-dashboard a:focus-visible,.learning-dashboard button:focus-visible{outline:3px solid var(--vp-c-brand-1);outline-offset:3px}
@media(max-width:740px){.ld-content,.ld-hero{padding:16px}.ld-hero h2{font-size:21px}.ld-next-grid,.ld-modules{grid-template-columns:1fr}.ld-kpi{padding:11px}.ld-kpi>strong{font-size:24px}.ld-kpi>strong small{font-size:13px}.ld-section{padding:14px}}
@media(max-width:540px){.ld-phases{gap:7px}.ld-phase{padding:8px}.ld-phase-top{flex-direction:column}.ld-phase small{font-size:10px}.ld-hero-top{flex-direction:column}.ld-bottom{flex-direction:column;align-items:stretch}.ld-bottom button{width:100%}.ld-kpis{gap:7px}.ld-kpi>span{font-size:11px}.ld-kpi>strong{font-size:21px}}
</style>