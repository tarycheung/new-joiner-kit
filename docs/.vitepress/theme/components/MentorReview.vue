<script setup lang="ts">
import { computed, ref, onMounted, watch } from 'vue'
import { withBase } from 'vitepress'
import { mentorPhases, mentorCompetencies, weeklyAgenda, mentorRatingLabels } from '../data/mentor-review'
import { roadmapWeeks } from '../data/90-day-plan'

type Scores = Record<string, number>
type AgendaChecks = Record<string, boolean>
type PlanChecks = Record<string, boolean>
const storageKey = 'nj-mentor-review-v1'
const selectedStage = ref(0)
const week = ref(1)
const ratings = ref<Scores>({})
const agendaChecks = ref<AgendaChecks>({})
const sourceProgress = ref<PlanChecks>({})
const restored = ref(false)
const confirmReset = ref(false)
const copyFeedback = ref('')
const phase = computed(() => mentorPhases[selectedStage.value])
const selectedWeek = computed(() => roadmapWeeks[week.value - 1] || roadmapWeeks[0])
const stageRatings = computed(() => mentorCompetencies.map(c => ({
  ...c,
  score: ratings.value[selectedStage.value + ':' + c.id] || 0,
  evidenceText: c.evidence[selectedStage.value]
})))
const assessed = computed(() => stageRatings.value.filter(c => c.score > 0).length)
const strong = computed(() => stageRatings.value.filter(c => c.score === 3))
const gaps = computed(() => stageRatings.value.filter(c => c.score === 1))
const nextFocus = computed(() => {
  const ordered = stageRatings.value.filter(c => c.score === 1)
  if (ordered.length) return ordered
  return stageRatings.value.filter(c => c.score === 2).slice(0, 3)
})
const weeklyDone = computed(() => weeklyAgenda.filter(a => agendaChecks.value[week.value + ':' + a.id]).length)
const roadmapDone = computed(() => selectedWeek.value.tasks.filter(t => sourceProgress.value[t.id]).length)
function setRating(id: string, value: number) {
  ratings.value = { ...ratings.value, [selectedStage.value + ':' + id]: value }
  copyFeedback.value = ''
}
function toggleAgenda(id: string, value: boolean) {
  agendaChecks.value = { ...agendaChecks.value, [week.value + ':' + id]: value }
  copyFeedback.value = ''
}
function persist() {
  if (!restored.value || typeof window === 'undefined') return
  try {
    window.localStorage.setItem(storageKey, JSON.stringify({ ratings: ratings.value, agenda: agendaChecks.value }))
  } catch { /* users may block localStorage */ }
}
watch([ratings, agendaChecks], persist, { deep: true })
onMounted(() => {
  try {
    const saved = window.localStorage.getItem(storageKey)
    if (saved) {
      const data = JSON.parse(saved)
      const cleanScores: Scores = {}
      for (let phaseIdx = 0; phaseIdx < 3; phaseIdx++) {
        for (const c of mentorCompetencies) {
          const id = phaseIdx + ':' + c.id
          const value = data?.ratings?.[id]
          if ([1, 2, 3].includes(value)) cleanScores[id] = value
        }
      }
      ratings.value = cleanScores
      const cleanAgenda: AgendaChecks = {}
      for (let w = 1; w <= 13; w++) for (const a of weeklyAgenda) {
        const id = w + ':' + a.id
        if (data?.agenda?.[id] === true) cleanAgenda[id] = true
      }
      agendaChecks.value = cleanAgenda
    }
  } catch { /* invalid or missing stored data */ }
  try {
    const plan = JSON.parse(window.localStorage.getItem('nj-90-day-plan-progress-v1') || '{}')
    if (plan && typeof plan.checked === 'object') sourceProgress.value = plan.checked || {}
  } catch { /* separate roadmap has no progress yet */ }
  restored.value = true
})
function clearAll() {
  ratings.value = {}
  agendaChecks.value = {}
  confirmReset.value = false
  copyFeedback.value = ''
}
async function copySummary() {
  const p = phase.value
  const out = [
    'New Joiner Kit｜主管帶教與能力驗收（非宏利正式考核）',
    '階段：' + p.label,
    '已評估能力：' + assessed.value + '/7',
    ...stageRatings.value.map(c => c.label + '：' + mentorRatingLabels[c.score] + '；參考表現：' + c.evidenceText),
    '建議先補強：' + (nextFocus.value.length ? nextFocus.value.map(c => c.label).join('、') : '無；請完成尚未評估項目'),
    '每週輔導：' + selectedWeek.value.label + '（Day ' + selectedWeek.value.days.split('Day ')[1] + '）',
    '本週輔導議程：' + weeklyDone.value + '/5',
    ...weeklyAgenda.map(a => (agendaChecks.value[week.value + ':' + a.id] ? '已完成' : '未完成') + '：' + a.label),
    '注意：勾選和能力評分僅為教育用自查，不代表牌照、公司權限或可獨立展業。'
  ].join('\n')
  try {
    await navigator.clipboard.writeText(out)
    copyFeedback.value = '已複製不含姓名及客戶資料的輔導摘要。'
  } catch {
    copyFeedback.value = '未能存取剪貼簿。請改用支援剪貼簿的瀏覽器。'
  }
}
</script>

<template>
  <div class="mentor-review">
    <div class="mentor-head">
      <div class="mentor-eyebrow">MENTORSHIP · REVIEW CENTER</div>
      <h2>主管帶教與能力驗收</h2>
      <p>將新人每週學習任務轉化為可觀察的能力：<strong>示範、演練、反饋、再練習</strong>。評核只供團隊培訓參考，不代表宏利正式考核。</p>
      <div class="mentor-counter">
        <div><strong>7</strong><small>能力維度</small></div>
        <div><strong>3</strong><small>階段驗收</small></div>
        <div><strong>13</strong><small>每週1對1議程</small></div>
      </div>
    </div>

    <div class="mentor-main">
      <h3>01｜30／60／90天能力評估</h3>
      <p class="mentor-muted">先選擇檢討階段，再根據實際的口頭問答、虛構案例或獲批准的訓練演示作評分。未觀察過的能力應保留「尚未評估」。</p>
      <div class="mentor-tabs" role="group" aria-label="評估階段">
        <button v-for="(item,i) in mentorPhases" :key="i" type="button" :class="{active:selectedStage===i}" :aria-pressed="selectedStage===i" @click="selectedStage=i; copyFeedback=''">第{{item.days}}天</button>
      </div>
      <div class="mentor-phase-summary">
        <strong>{{phase.label}}</strong>
        <span>{{phase.summary}}</span>
        <small>建議證據：{{phase.method}}</small>
      </div>

      <div class="mentor-scorebar">
        <span>已評估 {{assessed}} / 7 項</span>
        <span>需指導 {{gaps.length}} 項</span>
        <span>核准情境下能完成 {{strong.length}} 項</span>
      </div>

      <div class="mentor-skills">
        <div v-for="skill in stageRatings" :key="skill.id" class="mentor-skill">
          <div class="mentor-skill-top">
            <strong>{{skill.label}}</strong>
            <a :href="withBase(skill.href)">相關教材</a>
          </div>
          <p>{{skill.evidenceText}}</p>
          <label :for="'mentor-select-'+selectedStage+'-'+skill.id">觀察結果</label>
          <select :id="'mentor-select-'+selectedStage+'-'+skill.id" :value="skill.score" @change="setRating(skill.id, Number(($event.target as HTMLSelectElement).value))">
            <option v-for="(name,i) in mentorRatingLabels" :key="i" :value="i">{{i===0 ? '—' : i+' ·'}} {{name}}</option>
          </select>
        </div>
      </div>

      <div class="mentor-feedback">
        <strong>建議下一步</strong>
        <p v-if="assessed===0">先選擇已實際觀察的能力作評估，沒有證據的項目不用勉強評分。</p>
        <p v-else-if="gaps.length">優先重新練習：{{gaps.map(s=>s.label).join('、')}}。每項安排一次具體示範及再檢討。</p>
        <p v-else-if="assessed<7">目前沒有標記為「需更多指導」的能力，但仍有 {{7-assessed}} 項未評估。請完成剩餘能力的觀察。</p>
        <p v-else-if="nextFocus.length">可集中改善：{{nextFocus.map(s=>s.label).join('、')}}；並繼續練習不同客戶情境。</p>
        <p v-else>七項能力在本次訓練情境下均已觀察。仍須另行核對持牌、委任、合規及公司正式授權。</p>
      </div>

      <h3>02｜每週主管1對1輔導</h3>
      <p class="mentor-muted">建議每週安排約15–30分鐘的短會。按你們實際的學習週次選擇，逐項切換已完成／未完成狀態；這不代表公司指定的會議紀錄。</p>
      <div class="mentor-week-picker">
        <label for="mentor-week">目前學習週次</label>
        <select id="mentor-week" v-model.number="week">
          <option v-for="(w,i) in roadmapWeeks" :key="w.id" :value="i+1">{{w.label}}（{{w.days}}）</option>
        </select>
      </div>
      <div class="mentor-roadmap-snapshot">
        <span>本週學習目標：<strong>{{selectedWeek.goal}}</strong></span>
        <span>90天進度表已勾選 {{roadmapDone}} / 4 項（只讀）</span>
        <a :href="withBase('/90-day-plan')">前往90天進度表</a>
      </div>
      <div class="mentor-agenda">
        <label v-for="item in weeklyAgenda" :key="item.id" class="mentor-agenda-row">
          <input class="nj-toggle" type="checkbox" role="switch" :checked="!!agendaChecks[week+':'+item.id]"
            :aria-label="'輔導議程完成狀態：'+item.label" @change="toggleAgenda(item.id, ($event.target as HTMLInputElement).checked)">
          <span>
            <strong>{{item.label}}</strong>
            <small>{{item.prompt}}</small>
            <small class="mentor-hint">{{item.hint}}</small>
          </span>
          <small class="mentor-agenda-state" :class="{done:!!agendaChecks[week+':'+item.id]}">{{ agendaChecks[week+':'+item.id] ? '已完成' : '未完成' }}</small>
        </label>
      </div>
      <div class="mentor-done">{{selectedWeek.label}} · 已完成輔導議程 {{weeklyDone}} / 5 項</div>
      <div class="mentor-actions">
        <button type="button" class="mentor-primary" @click="copySummary">複製本次輔導摘要</button>
        <button type="button" class="mentor-outline" @click="confirmReset=true">清除本機評估</button>
      </div>
      <p v-if="copyFeedback" class="mentor-status" role="status">{{copyFeedback}}</p>
      <div v-if="confirmReset" class="mentor-reset" role="alertdialog" aria-label="清除評估確認">
        <strong>確定清除全部三個階段的能力評分及13週輔導議程勾選？</strong>
        <p>此操作不會清除90天學習進度表或其他模擬考資料。</p>
        <div class="mentor-actions">
          <button type="button" class="mentor-outline" @click="confirmReset=false">取消</button>
          <button type="button" class="mentor-primary" @click="clearAll">確認清除</button>
        </div>
      </div>
      <p class="mentor-note">評分與勾選只保存在目前瀏覽器。請勿輸入員工姓名、身份證、牌照資料、實際客戶個資或機密績效資訊。複製的摘要如需保存，亦應使用公司批准的渠道。</p>
    </div>
  </div>
</template>

<style scoped>
.mentor-review{border:1px solid var(--vp-c-divider);border-radius:16px;overflow:hidden;margin:20px 0 32px;background:var(--vp-c-bg);color:var(--vp-c-text-1)}
.mentor-head{padding:24px;background:var(--vp-c-bg-soft);border-bottom:1px solid var(--vp-c-divider)}
.mentor-eyebrow{font-size:11px;letter-spacing:.08em;font-weight:800;color:var(--vp-c-brand-1)}
.mentor-head h2,.mentor-main h3{border:0;padding:0}
.mentor-head h2{font-size:23px;line-height:1.3;margin:8px 0}
.mentor-head p,.mentor-muted{color:var(--vp-c-text-2);font-size:13px;line-height:1.75}
.mentor-head p{margin:0 0 16px}
.mentor-counter{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}
.mentor-counter>div{background:var(--vp-c-bg);border:1px solid var(--vp-c-divider);border-radius:10px;padding:12px;display:flex;align-items:center;flex-direction:column;gap:3px}
.mentor-counter strong{font-size:24px;color:var(--vp-c-brand-1)}
.mentor-counter small{font-size:11px;color:var(--vp-c-text-2);text-align:center}
.mentor-main{padding:24px}
.mentor-main h3{font-size:18px;margin:5px 0 8px}
.mentor-muted{margin:0 0 16px}
.mentor-tabs{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
.mentor-tabs button{background:var(--vp-c-bg-soft);border:1px solid var(--vp-c-divider);padding:10px 8px;border-radius:8px;cursor:pointer;font-size:13px;color:var(--vp-c-text-1);font-weight:700}
.mentor-tabs button.active{background:var(--vp-c-brand-soft);border-color:var(--vp-c-brand-1);color:var(--vp-c-brand-1)}
.mentor-phase-summary{display:flex;flex-direction:column;gap:5px;background:var(--vp-c-bg-soft);border-radius:9px;padding:14px;margin:14px 0}
.mentor-phase-summary strong{font-size:14px}
.mentor-phase-summary span{font-size:13px}
.mentor-phase-summary small{font-size:12px;color:var(--vp-c-text-2)}
.mentor-scorebar{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:14px}
.mentor-scorebar span{background:var(--vp-c-default-soft);border-radius:20px;padding:5px 10px;font-size:11px}
.mentor-skills{display:grid;gap:10px}
.mentor-skill{border:1px solid var(--vp-c-divider);border-radius:10px;padding:15px}
.mentor-skill-top{display:flex;justify-content:space-between;align-items:center;gap:12px}
.mentor-skill-top strong{font-size:14px}
.mentor-skill-top a{font-size:12px;color:var(--vp-c-brand-1);font-weight:700;white-space:nowrap}
.mentor-skill p{color:var(--vp-c-text-2);line-height:1.65;font-size:12px;margin:8px 0 11px}
.mentor-skill>label{font-size:12px;font-weight:700;margin-right:10px}
.mentor-skill select,.mentor-week-picker select{border:1px solid var(--vp-c-divider);border-radius:8px;background:var(--vp-c-bg);color:var(--vp-c-text-1);padding:8px 10px;max-width:100%;font-size:13px}
.mentor-feedback{background:var(--vp-c-brand-soft);border-left:3px solid var(--vp-c-brand-1);padding:13px;border-radius:8px;margin:18px 0 26px}
.mentor-feedback strong{font-size:13px}
.mentor-feedback p{margin:5px 0 0;font-size:12px;line-height:1.65}
.mentor-week-picker{display:flex;gap:12px;align-items:center;flex-wrap:wrap;margin:12px 0}
.mentor-week-picker label{font-weight:700;font-size:13px}
.mentor-roadmap-snapshot{display:flex;gap:7px;flex-direction:column;background:var(--vp-c-bg-soft);padding:13px;border-radius:9px;font-size:12px;margin:10px 0 18px}
.mentor-roadmap-snapshot a{color:var(--vp-c-brand-1);font-weight:700}
.mentor-agenda{border:1px solid var(--vp-c-divider);border-radius:10px;overflow:hidden}
.mentor-agenda-row{display:flex;gap:12px;padding:14px;cursor:pointer}
.mentor-agenda-row+.mentor-agenda-row{border-top:1px solid var(--vp-c-divider)}
.mentor-agenda-row input.nj-toggle{flex:0 0 48px;width:48px;height:28px;margin:0}
.mentor-agenda-row span{display:flex;flex:1;min-width:0;flex-direction:column;gap:4px}
.mentor-agenda-row .mentor-agenda-state{align-self:center;flex:none;white-space:nowrap;color:var(--vp-c-text-3);font-size:11px;font-weight:700}
.mentor-agenda-row .mentor-agenda-state.done{color:var(--vp-c-brand-1)}
.mentor-agenda-row strong{font-size:13px}
.mentor-agenda-row small{font-size:12px;line-height:1.6;color:var(--vp-c-text-2)}
.mentor-agenda-row .mentor-hint{font-size:11px}
.mentor-done{margin:10px 0 16px;font-size:12px;color:var(--vp-c-brand-1);font-weight:700}
.mentor-actions{display:flex;gap:10px;flex-wrap:wrap}
.mentor-actions button{padding:10px 15px;border-radius:8px;cursor:pointer;font-size:13px;font-weight:700}
.mentor-primary{background:var(--vp-c-brand-1);border:1px solid var(--vp-c-brand-1);color:white}
.mentor-outline{background:var(--vp-c-bg);border:1px solid var(--vp-c-brand-1);color:var(--vp-c-brand-1)}
.mentor-status,.mentor-reset{font-size:12px;border-radius:8px;background:var(--vp-c-bg-soft);padding:12px;margin-top:14px}
.mentor-reset p{margin:5px 0 12px;color:var(--vp-c-text-2)}
.mentor-note{font-size:11px;line-height:1.7;color:var(--vp-c-text-2);margin-top:18px}
.mentor-review button:focus-visible,.mentor-review select:focus-visible,.mentor-review input:focus-visible{outline:3px solid var(--vp-c-brand-1);outline-offset:3px}
@media(max-width:540px){.mentor-head,.mentor-main{padding:16px}.mentor-head h2{font-size:20px}.mentor-skill>label{display:block;margin:0 0 6px}.mentor-actions button{flex:1}.mentor-skill-top{align-items:flex-start}}
</style>