<script setup lang="ts">
import { computed, ref, watch, onMounted } from 'vue'
import { withBase } from 'vitepress'
import { roadmapWeeks, roadmapTasks, trainingPhases } from '../data/90-day-plan'

type ProgressMap = Record<string, boolean>
const key = 'nj-90-day-plan-progress-v1'
const activePhase = ref(0)
const expandedWeeks = ref<string[]>([])
const checked = ref<ProgressMap>({})
const startDate = ref('')
const loaded = ref(false)
const showReset = ref(false)
const copyStatus = ref('')
const totals = [0, 1, 2].map(i => roadmapWeeks.filter(w => w.phase === i).reduce((a, w) => a + w.tasks.length, 0))
const phaseDone = computed(() => [0, 1, 2].map(i => roadmapWeeks.filter(w => w.phase === i).flatMap(w => w.tasks).filter(t => checked.value[t.id]).length))
const overallDone = computed(() => roadmapTasks.filter(t => checked.value[t.id]).length)
const overallPercent = computed(() => Math.round(overallDone.value / roadmapTasks.length * 100))
const filteredWeeks = computed(() => roadmapWeeks.filter(w => w.phase === activePhase.value))
const nextWeek = computed(() => roadmapWeeks.find(w => w.tasks.some(t => !checked.value[t.id])) || roadmapWeeks[roadmapWeeks.length - 1])
function isWeekExpanded(id: string): boolean { return expandedWeeks.value.includes(id) }
function toggleWeek(id: string) {
  expandedWeeks.value = isWeekExpanded(id)
    ? expandedWeeks.value.filter(x => x !== id)
    : [...expandedWeeks.value, id]
}
function focusNextWeek() {
  const target = nextWeek.value
  if (!target) return
  activePhase.value = target.phase
  expandedWeeks.value = [target.id]
}
function choosePhase(i: number) {
  activePhase.value = i
  const weeks = roadmapWeeks.filter(w => w.phase === i)
  const target = weeks.find(w => w.tasks.some(t => !checked.value[t.id])) || weeks[0]
  expandedWeeks.value = target ? [target.id] : []
}
function phasePercent(i: number): number { return Math.round(phaseDone.value[i] / totals[i] * 100) }
function toggle(id: string) {
  checked.value = { ...checked.value, [id]: !checked.value[id] }
  copyStatus.value = ''
}
function dateLabel(day: number): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(startDate.value)) return '未設定開始日期'
  const date = new Date(startDate.value + 'T00:00:00Z')
  if (Number.isNaN(date.getTime())) return '日期無效'
  date.setUTCDate(date.getUTCDate() + day - 1)
  return new Intl.DateTimeFormat('zh-HK', { timeZone: 'UTC', year: 'numeric', month: '2-digit', day: '2-digit' }).format(date)
}
function save() {
  if (!loaded.value || typeof window === 'undefined') return
  try {
    window.localStorage.setItem(key, JSON.stringify({checked: checked.value, startDate: startDate.value}))
  } catch { /* browser may restrict local storage */ }
}
watch([checked, startDate], save, {deep: true})
onMounted(() => {
  try {
    const raw = window.localStorage.getItem(key)
    if (raw) {
      const data = JSON.parse(raw)
      if (data && typeof data === 'object') {
        const ids = new Set(roadmapTasks.map(t => t.id))
        const safe: ProgressMap = {}
        if (data.checked && typeof data.checked === 'object') {
          for (const [id, value] of Object.entries(data.checked)) if (ids.has(id) && value === true) safe[id] = true
        }
        checked.value = safe
        if (typeof data.startDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(data.startDate)) startDate.value = data.startDate
      }
    }
  } catch { /* no saved session */ }
  loaded.value = true
  focusNextWeek()
})
function resetAll() {
  checked.value = {}
  startDate.value = ''
  showReset.value = false
  copyStatus.value = ''
  activePhase.value = 0
  expandedWeeks.value = roadmapWeeks.length ? [roadmapWeeks[0].id] : []
}
async function copySummary() {
  const lines = [
    'New Joiner Kit｜新人30／60／90天培訓自查摘要（非公司考核）',
    '開始日期：' + (startDate.value || '未設定'),
    '合計：' + overallDone.value + '/' + roadmapTasks.length + '項（' + overallPercent.value + '%）',
    ...trainingPhases.flatMap((p, i) => {
      const weeks = roadmapWeeks.filter(w => w.phase === i)
      const incomplete = weeks.flatMap(w => w.tasks.filter(t => !checked.value[t.id]).map(t => w.label + '：' + t.title))
      return [
        p.title + '：' + phaseDone.value[i] + '/' + totals[i] + '項（' + phasePercent(i) + '%）；' + [30,60,90][i] + '天驗收參考日期：' + dateLabel([30,60,90][i]),
        '未完成項目：' + (incomplete.length ? incomplete.join('；') : '無')
      ]
    }),
    '備註：勾選進度只代表個人學習紀錄；持牌、委任、公司權限及正式驗收另行確認。'
  ]
  try {
    await navigator.clipboard.writeText(lines.join('\n'))
    copyStatus.value = '已複製，可貼給主管討論（內容不含姓名／客戶資料）'
  } catch {
    copyStatus.value = '未能自動複製；請使用支援剪貼簿的瀏覽器或手動整理。'
  }
}
</script>

<template>
  <div class="training-board">
    <div class="training-top">
      <div class="training-eyebrow">90-DAY ONBOARDING TRACKER</div>
      <div class="training-title-row">
        <div>
          <h2>新人90天學習進度表</h2>
          <p>13個階段週次 · 52項可勾選任務 · 本機保存 · 30／60／90天驗收</p>
        </div>
        <div class="training-overall" aria-live="polite"><strong>{{overallPercent}}%</strong><span>{{overallDone}} / {{roadmapTasks.length}}</span></div>
      </div>
      <div class="training-progress" role="progressbar" :aria-valuenow="overallDone" :aria-valuemax="roadmapTasks.length" aria-valuemin="0" aria-label="90天學習進度"><span :style="{width: overallPercent+'%'}"></span></div>
      <div class="training-datebox">
        <label for="training-start">新人培訓開始日期（選填）</label>
        <input id="training-start" type="date" v-model="startDate" />
        <small>第1天為選擇的開始日期；按曆日推算驗收日期。實際課程及持牌進度需因人調整。</small>
      </div>
      <div class="training-milestones">
        <div v-for="(day,i) in [30,60,90]" :key="day"><strong>Day {{day}}</strong><span>{{ dateLabel(day) }}</span><small>{{phaseDone[i]}} / {{totals[i]}} 任務</small></div>
      </div>
    </div>

    <div class="training-body">
      <div class="training-tabs" role="tablist" aria-label="培訓階段">
        <button v-for="(phase,i) in trainingPhases" :key="i" type="button" role="tab" :aria-selected="activePhase===i" :class="{active:activePhase===i}" @click="choosePhase(i)">
          <span>{{[30,60,90][i]}}天階段</span><strong>{{phasePercent(i)}}%</strong>
        </button>
      </div>

      <div class="training-phaseintro">
        <div class="training-eyebrow">{{trainingPhases[activePhase].days}}</div>
        <h3>{{trainingPhases[activePhase].title}}</h3>
        <p>{{trainingPhases[activePhase].description}}</p>
      </div>

      <div class="training-next" role="status">
        <span>下一個未完成週次：<strong>{{nextWeek?.label || '全部已完成'}}</strong></span>
        <button type="button" @click="focusNextWeek">查看下一週任務</button>
      </div>
      <p class="training-week-hint">每次只需處理一週；點擊其他週次標題可展開或收起，不影響任何勾選記錄。</p>
      <div class="training-weeks">
        <section v-for="week in filteredWeeks" :key="week.id" class="training-week">
          <button type="button" class="training-week-head training-week-toggle"
            :aria-expanded="isWeekExpanded(week.id)"
            :aria-controls="'training-tasks-'+week.id" @click="toggleWeek(week.id)">
            <div><span>{{week.days}}</span><h4>{{week.label}}｜{{week.goal}}</h4></div>
            <div class="training-weekcount">{{week.tasks.filter(t=>checked[t.id]).length}} / {{week.tasks.length}} <span aria-hidden="true">{{isWeekExpanded(week.id) ? '−' : '＋'}}</span></div>
          </button>
          <div :id="'training-tasks-'+week.id" class="training-week-tasks" v-show="isWeekExpanded(week.id)">
            <div v-for="task in week.tasks" :key="task.id" class="training-item" :class="{done:checked[task.id]}">
              <label class="training-task">
                <input type="checkbox" :checked="!!checked[task.id]" @change="toggle(task.id)" :aria-label="'完成：'+task.title"/>
                <span class="training-task-text"><strong>{{task.title}}</strong><small>{{task.detail}}</small></span>
              </label>
              <a class="training-link" :href="withBase(task.href)">參考教材</a>
            </div>
          </div>
        </section>
      </div>

      <div class="training-controls">
        <button type="button" class="training-outline" @click="copySummary">複製學習摘要</button>
        <button type="button" class="training-quiet" @click="showReset=true">清除本機進度</button>
        <button v-if="activePhase<2" type="button" class="training-primary" @click="choosePhase(activePhase+1)">前往下一階段</button>
      </div>
      <div v-if="copyStatus" class="training-status" role="status">{{copyStatus}}</div>
      <div v-if="showReset" class="training-confirm">
        <strong>確定清除全部52項勾選與開始日期？</strong>
        <p>此動作只影響目前瀏覽器的記錄，而且無法復原。</p>
        <button type="button" class="training-outline" @click="showReset=false">取消</button>
        <button type="button" class="training-primary" @click="resetAll">確定清除</button>
      </div>
      <p class="training-footnote">勾選僅供個人自查，不是公司培訓出席紀錄或主管簽核。網站不收集姓名、客戶資料或官方考試成績；記錄只留在目前瀏覽器。未持牌或未獲授權時，不得進行受規管銷售活動。</p>
    </div>
  </div>
</template>

<style scoped>
.training-board{border:1px solid var(--vp-c-divider);background:var(--vp-c-bg);border-radius:16px;margin:22px 0 34px;overflow:hidden;color:var(--vp-c-text-1)}
.training-top{padding:24px;background:var(--vp-c-bg-soft);border-bottom:1px solid var(--vp-c-divider)}
.training-eyebrow{font-size:11px;letter-spacing:.08em;font-weight:800;color:var(--vp-c-brand-1);margin-bottom:7px}
.training-title-row{display:flex;justify-content:space-between;align-items:center;gap:14px}
.training-title-row h2{border:0;margin:0 0 7px;padding:0;font-size:22px;line-height:1.4}
.training-title-row p{margin:0;font-size:13px;color:var(--vp-c-text-2);line-height:1.55}
.training-overall{display:flex;flex-direction:column;text-align:right;min-width:84px;gap:1px}
.training-overall strong{font-size:31px;color:var(--vp-c-brand-1);line-height:1.2}
.training-overall span{font-size:12px;color:var(--vp-c-text-2)}
.training-progress{height:8px;background:var(--vp-c-default-soft);border-radius:999px;margin:15px 0 22px;overflow:hidden}
.training-progress>span{display:block;height:100%;background:var(--vp-c-brand-1);transition:width .2s}
.training-datebox{display:flex;align-items:center;gap:12px;flex-wrap:wrap;font-size:13px}
.training-datebox label{font-weight:700}
.training-datebox input{font-size:13px;padding:8px;border-radius:8px;background:var(--vp-c-bg);border:1px solid var(--vp-c-divider);color:var(--vp-c-text-1)}
.training-datebox small{color:var(--vp-c-text-2);flex-basis:100%;font-size:12px}
.training-milestones{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin-top:20px}
.training-milestones>div{border:1px solid var(--vp-c-divider);border-radius:10px;background:var(--vp-c-bg);padding:12px;display:flex;flex-direction:column;gap:4px;min-width:0}
.training-milestones strong{color:var(--vp-c-brand-1);font-size:14px}
.training-milestones span{font-size:12px}
.training-milestones small{font-size:11px;color:var(--vp-c-text-2)}
.training-body{padding:22px 24px}
.training-tabs{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px;margin-bottom:20px}
.training-tabs button{cursor:pointer;border:1px solid var(--vp-c-divider);padding:11px 6px;border-radius:9px;color:var(--vp-c-text-1);background:var(--vp-c-bg-soft);display:flex;flex-direction:column;gap:3px;align-items:center}
.training-tabs button.active{border-color:var(--vp-c-brand-1);background:var(--vp-c-brand-soft)}
.training-tabs button span{font-size:13px;font-weight:700}
.training-tabs button strong{font-size:12px;color:var(--vp-c-brand-1)}
.training-phaseintro h3{margin:0 0 7px;border:0;padding:0;font-size:19px}
.training-phaseintro p{margin:0 0 18px;font-size:13px;line-height:1.65;color:var(--vp-c-text-2)}
.training-next { display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;padding:12px 14px;margin:0 0 8px;background:var(--vp-c-brand-soft);border-radius:9px;font-size:13px; }
.training-next strong { color:var(--vp-c-brand-1); }
.training-next button { cursor:pointer;border:1px solid var(--vp-c-brand-1);color:var(--vp-c-brand-1);background:var(--vp-c-bg);border-radius:7px;padding:7px 11px;font-size:12px;font-weight:700; }
.training-week-hint { font-size:12px;color:var(--vp-c-text-2);margin:0 0 15px;line-height:1.6; }
.training-week-toggle { width:100%;cursor:pointer;border:0;text-align:left;font:inherit;color:var(--vp-c-text-1); }
.training-week-toggle:hover { background:var(--vp-c-brand-soft); }
.training-week-toggle:focus-visible,.training-next button:focus-visible { outline:3px solid var(--vp-c-brand-1);outline-offset:-3px; }
.training-weekcount span { margin-left:6px;font-size:16px; }
.training-weeks{display:grid;gap:12px}
.training-week{border:1px solid var(--vp-c-divider);border-radius:12px;overflow:hidden}
.training-week-head{background:var(--vp-c-bg-soft);border-bottom:1px solid var(--vp-c-divider);padding:13px 15px;display:flex;justify-content:space-between;gap:10px}
.training-week-head span{font-size:11px;color:var(--vp-c-brand-1);font-weight:750}
.training-week-head h4{font-size:15px;border:0;margin:3px 0 0;padding:0}
.training-weekcount{white-space:nowrap;font-size:12px;font-weight:750;color:var(--vp-c-brand-1);align-self:center}
.training-item{display:flex;align-items:center;justify-content:space-between;gap:11px;padding:12px 15px}
.training-item+.training-item{border-top:1px solid var(--vp-c-divider)}
.training-task{display:flex;align-items:flex-start;gap:12px;flex:1;cursor:pointer;min-width:0}
.training-task input{appearance:none;-webkit-appearance:none;flex:0 0 20px;width:20px;height:20px;margin:3px 0 0;border:1.5px solid #9aaf9f;border-radius:6px;background:var(--vp-c-bg);cursor:pointer;position:relative}
.training-task input:checked{background:#187b5a;border-color:#187b5a}
.training-task input:checked:after{content:'';position:absolute;left:6px;top:3px;width:5px;height:10px;border:solid white;border-width:0 2px 2px 0;transform:rotate(45deg)}
.training-task input:focus-visible,.training-tabs button:focus-visible,.training-controls button:focus-visible{outline:3px solid var(--vp-c-brand-1);outline-offset:3px}
.training-task-text{display:flex;flex-direction:column;gap:4px}
.training-task-text strong{font-size:13px;line-height:1.55;font-weight:700}
.training-task-text small{font-size:12px;color:var(--vp-c-text-2);line-height:1.6}
.training-item.done .training-task-text strong{color:var(--vp-c-text-2)}
.training-link{flex-shrink:0;font-size:12px;font-weight:700;color:var(--vp-c-brand-1);text-decoration:none;white-space:nowrap}
.training-link:hover{text-decoration:underline}
.training-controls{display:flex;gap:9px;flex-wrap:wrap;margin-top:22px}
.training-controls button,.training-confirm button{border-radius:8px;cursor:pointer;padding:10px 14px;font-size:13px;font-weight:700}
.training-primary{background:var(--vp-c-brand-1);color:white;border:1px solid var(--vp-c-brand-1)}
.training-outline{background:var(--vp-c-bg);border:1px solid var(--vp-c-brand-1);color:var(--vp-c-brand-1)}
.training-quiet{background:var(--vp-c-bg-soft);color:var(--vp-c-text-2);border:1px solid var(--vp-c-divider)}
.training-status{padding:10px 12px;border-radius:8px;background:var(--vp-c-brand-soft);color:var(--vp-c-brand-1);font-size:12px;margin-top:12px}
.training-confirm{border:1px solid var(--vp-c-divider);background:var(--vp-c-bg-soft);padding:16px;border-radius:9px;margin-top:16px}
.training-confirm strong{font-size:13px}
.training-confirm p{font-size:12px;color:var(--vp-c-text-2);margin:5px 0 12px}
.training-confirm button{margin-right:8px}
.training-footnote{font-size:11px;color:var(--vp-c-text-2);line-height:1.7;margin-top:18px}
@media(max-width:640px){.training-top,.training-body{padding:16px}.training-title-row h2{font-size:19px}.training-overall strong{font-size:26px}.training-item{align-items:flex-start;flex-direction:column;gap:7px}.training-link{margin-left:31px}.training-milestones>div{padding:8px}.training-milestones span{font-size:11px}.training-controls button{flex:1}}
</style>