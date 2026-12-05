<script setup lang="ts">
import { computed, ref, onMounted, watch, nextTick } from 'vue'
import { trainingScenarios, type Stage } from '../data/first-client-scenarios'

type Phase = 'intro' | 'play' | 'result'
type Answers = Record<string, number>
const storageKey = 'nj-first-client-simulator-v1'
const chosenId = ref('family')
const phase = ref<Phase>('intro')
const currentIndex = ref(0)
const answers = ref<Answers>({})
const copied = ref(false)
const caseRef = ref<HTMLElement | null>(null)
const scenario = computed(() => trainingScenarios.find(s => s.id === chosenId.value) || trainingScenarios[0])
const current = computed<Stage>(() => scenario.value.steps[currentIndex.value] || scenario.value.steps[0])
const answeredCount = computed(() => scenario.value.steps.filter(s => answers.value[s.key] !== undefined).length)
const score = computed(() => scenario.value.steps.reduce((sum, s) => {
  const i = answers.value[s.key]
  return sum + (i === undefined ? 0 : s.choices[i]?.points || 0)
}, 0))
const mistakes = computed(() => scenario.value.steps.filter(s => {
  const idx = answers.value[s.key]
  return idx !== undefined && s.choices[idx]?.points !== 10
}))
const hardStops = computed(() => scenario.value.steps.filter(s => {
  const idx = answers.value[s.key]
  return ['license','sign','premium','underwriting','disclose'].includes(s.key) && idx !== undefined && s.choices[idx]?.points === 0
}))
const dimensions = computed(() => {
  const names = ['合規與展業','需求分析','產品判斷','說明與披露','申請與售後']
  return names.map(label => {
    const stages = scenario.value.steps.filter(s => s.area === label)
    const actual = stages.reduce((sum, s) => {
      const idx = answers.value[s.key]
      return sum + (idx === undefined ? 0 : s.choices[idx]?.points || 0)
    }, 0)
    const total = stages.length * 10
    return { label, actual, total, percent: total ? Math.round(actual / total * 100) : 0 }
  })
})
const outcome = computed(() => {
  if (hardStops.value.length) return { title: '須先修正重要合規判斷', tone: 'review', body: '即使總分高，演練中出現重要合規風險仍需要重新理解及主管指導。' }
  if (score.value >= 80) return { title: '已掌握主要判斷方向', tone: 'strong', body: '可進一步由主管進行口頭情境演練；本練習不構成持牌或銷售資格評估。' }
  if (score.value >= 60) return { title: '部分步驟需要補強', tone: 'review', body: '建議先回顧失分關卡，再重做同一情境或挑戰另一個客戶。' }
  return { title: '建議從基礎流程重新練習', tone: 'review', body: '先閱讀產品入門及第一張保單 SOP，尤其留意 FNA、披露、付款和正式提交的區別。' }
})
function persist() {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(storageKey, JSON.stringify({
      scenario: chosenId.value, phase: phase.value, currentIndex: currentIndex.value,
      answers: answers.value
    }))
  } catch { /* may be blocked by browser privacy controls */ }
}
watch([chosenId, phase, currentIndex, answers], persist, { deep: true })
onMounted(() => {
  try {
    const raw = window.localStorage.getItem(storageKey)
    if (!raw) return
    const state = JSON.parse(raw)
    if (!trainingScenarios.some(s => s.id === state.scenario) || !['intro','play','result'].includes(state.phase)) return
    chosenId.value = state.scenario
    phase.value = state.phase
    currentIndex.value = Math.max(0, Math.min(9, Number(state.currentIndex) || 0))
    const valid: Answers = {}
    if (state.answers && typeof state.answers === 'object') {
      for (const stage of scenario.value.steps) {
        const idx = state.answers[stage.key]
        if (Number.isInteger(idx) && idx >= 0 && idx < stage.choices.length) valid[stage.key] = idx
      }
    }
    answers.value = valid
    if (phase.value === 'result' && Object.keys(valid).length !== 10) phase.value = 'intro'
  } catch { /* no saved session or invalid local browser data */ }
})
function start(id: string) {
  chosenId.value = id
  answers.value = {}
  currentIndex.value = 0
  phase.value = 'play'
  copied.value = false
  nextTick(() => caseRef.value?.scrollIntoView({ behavior: 'smooth', block: 'start' }))
}
function choose(i: number) {
  if (phase.value !== 'play' || answers.value[current.value.key] !== undefined) return
  answers.value = { ...answers.value, [current.value.key]: i }
}
function next() {
  if (answers.value[current.value.key] === undefined) return
  if (currentIndex.value === 9) phase.value = 'result'
  else currentIndex.value += 1
  nextTick(() => caseRef.value?.scrollIntoView({ behavior: 'smooth', block: 'start' }))
}
function restart() {
  phase.value = 'intro'
  currentIndex.value = 0
  answers.value = {}
  copied.value = false
  nextTick(() => caseRef.value?.scrollIntoView({ behavior: 'smooth', block: 'start' }))
}
async function copySummary() {
  const items = scenario.value.steps.map((s, i) => {
    const idx = answers.value[s.key]
    return String(i + 1).padStart(2, '0') + '｜' + s.area + '｜' + s.title +
      '｜' + (idx === undefined ? '未作答' : s.choices[idx].points + '/10 分') +
      (idx !== undefined && s.choices[idx].points !== 10 ? '｜待複習：' + s.choices[idx].feedback : '')
  })
  const output = [
    'New Joiner Kit｜虛擬客戶首單演練（原創學習題，非正式考核）',
    '個案：' + scenario.value.label,
    '成績：' + score.value + '/100',
    '狀態：' + outcome.value.title,
    '各項評分：' + dimensions.value.map(d => d.label + ' ' + d.actual + '/' + d.total).join('；'),
    ...items
  ].join('\n')
  try {
    await navigator.clipboard.writeText(output)
    copied.value = true
  } catch { copied.value = false }
}
</script>

<template>
  <div ref="caseRef" class="client-sim">
    <div v-if="phase === 'intro'" class="sim-main">
      <div class="sim-eyebrow">FIRST POLICY · SIMULATION</div>
      <h2>虛擬客戶首單演練</h2>
      <p class="sim-lead">由客戶首次諮詢到正式保單交付，透過 <strong>10 個關卡</strong>練習需求分析、產品判斷、簽單及合規處理。選擇之後會立即顯示講解，完成後取得100分制的學習回饋。</p>
      <div class="sim-metrics">
        <div><strong>3</strong><span>虛擬客戶個案</span></div>
        <div><strong>10</strong><span>每個案決策關卡</span></div>
        <div><strong>100</strong><span>學習評分總分</span></div>
      </div>
      <h3>選擇一位虛構客戶</h3>
      <div class="sim-cases">
        <div v-for="s in trainingScenarios" :key="s.id" class="sim-case">
          <div class="sim-case-top"><span class="sim-sid">個案 {{ s.id === 'family' ? '01' : s.id === 'education' ? '02' : '03' }}</span><span class="sim-difficulty">{{ s.difficulty }}</span></div>
          <h4>{{ s.label }}</h4>
          <p class="sim-subtitle">{{ s.subtitle }}</p>
          <details class="sim-case-details">
            <summary>查看客戶背景與情境</summary>
            <p>{{ s.summary }}</p>
            <blockquote>{{ s.client }}</blockquote>
          </details>
          <button class="sim-primary" type="button" @click="start(s.id)">開始這個個案</button>
        </div>
      </div>
      <p class="sim-note">所有人物、年齡、資金及故事均為虛構；不涉及真實客戶資料，也不會使用宏利內部建議書或真實電子簽署系統。答案與進度只保存在目前瀏覽器。</p>
    </div>

    <div v-else-if="phase === 'play'" class="sim-main">
      <div class="sim-header">
        <div><div class="sim-eyebrow">個案：{{ scenario.label }}</div><h2>第 {{ currentIndex + 1 }}／10 關</h2></div>
        <button class="sim-quiet" type="button" @click="restart">退出演練</button>
      </div>
      <div class="sim-progress-label"><span>已完成 {{ answeredCount }}／10 關</span><strong>{{ answeredCount * 10 }}%</strong></div>
      <div class="sim-progress" role="progressbar" :aria-valuenow="answeredCount" aria-valuemin="0" aria-valuemax="10" aria-label="演練進度"><span :style="{ width: answeredCount * 10 + '%' }"></span></div>
      <details class="sim-roadmap">
        <summary>查看由上而下的10關流程 · {{ answeredCount }}/10 已完成</summary>
        <ol>
          <li v-for="(step, index) in scenario.steps" :key="step.key" :class="{ completed: answers[step.key] !== undefined, active: currentIndex === index }">
            <span class="sim-roadmap-no">{{ String(index + 1).padStart(2, '0') }}</span>
            <span class="sim-roadmap-label"><strong>{{ step.title }}</strong><small>{{ step.area }}</small></span>
            <span class="sim-roadmap-state">{{ answers[step.key] !== undefined ? '已完成' : currentIndex === index ? '進行中' : '待開始' }}</span>
          </li>
        </ol>
      </details>
      <div class="sim-context"><span>客戶背景</span><p>{{ scenario.summary }}</p><p><strong>客戶：</strong>「{{ scenario.client.replace(/[「」]/g, '') }}」</p></div>
      <div class="sim-question">
        <span class="sim-steparea">{{ current.area }}</span>
        <h3>{{ current.title }}</h3>
        <p>{{ current.lead }}</p>
        <div class="sim-options">
          <button v-for="(choice,i) in current.choices" :key="i" type="button"
            :disabled="answers[current.key] !== undefined"
            :class="{
              selected: answers[current.key] === i,
              correct: answers[current.key] !== undefined && choice.points === 10,
              incorrect: answers[current.key] === i && choice.points < 10
            }"
            @click="choose(i)">
            <span class="sim-option-letter">{{ String.fromCharCode(65 + i) }}</span>
            <span>{{ choice.text }}</span>
          </button>
        </div>
        <div v-if="answers[current.key] !== undefined" class="sim-feedback" aria-live="polite">
          <strong>{{ current.choices[answers[current.key]].points === 10 ? '判斷正確' : '可以進一步改善' }} · {{ current.choices[answers[current.key]].points }}/10 分</strong>
          <p>{{ current.choices[answers[current.key]].feedback }}</p>
          <p v-if="current.choices[answers[current.key]].points !== 10" class="sim-better"><strong>建議選項：</strong>{{ current.choices.find(c => c.points === 10)?.text }}</p>
        </div>
      </div>
      <div class="sim-bottom"><span>作答後不可更改；完成可重新挑戰。</span><button type="button" class="sim-primary" :disabled="answers[current.key] === undefined" @click="next">{{ currentIndex === 9 ? '完成演練並查看成績' : '進入下一關' }}</button></div>
    </div>

    <div v-else class="sim-main">
      <div class="sim-eyebrow">TRAINING FEEDBACK · {{ scenario.label }}</div>
      <div class="sim-results">
        <div class="sim-score"><strong>{{ score }}</strong><span>/ 100</span></div>
        <div><h2>{{ outcome.title }}</h2><p>{{ outcome.body }}</p></div>
      </div>
      <p v-if="hardStops.length" class="sim-warning">重要提醒：本次有 {{ hardStops.length }} 項涉及合規／簽署／付款／核保的重要判斷需要修正。請先複習再進行任何實際個案。</p>
      <h3>能力維度評分</h3>
      <div class="sim-breakdown">
        <div v-for="item in dimensions" :key="item.label" class="sim-dimension">
          <div><strong>{{ item.label }}</strong><span>{{ item.actual }}/{{ item.total }} 分</span></div>
          <div class="sim-progress"><span :style="{width:item.percent+'%'}"></span></div>
        </div>
      </div>
      <h3>關卡檢討</h3>
      <div class="sim-review">
        <details v-for="(stage,i) in scenario.steps" :key="stage.key" :open="stage.choices[answers[stage.key]]?.points < 10 ? true : undefined">
          <summary><span>第 {{ i+1 }} 關 · {{ stage.area }}</span><strong>{{ stage.choices[answers[stage.key]]?.points || 0 }}/10</strong></summary>
          <p><strong>{{ stage.title }}</strong></p>
          <p>{{ stage.lead }}</p>
          <p><strong>你的選擇：</strong>{{ stage.choices[answers[stage.key]]?.text }}</p>
          <p><strong>解析：</strong>{{ stage.choices[answers[stage.key]]?.feedback }}</p>
          <p v-if="stage.choices[answers[stage.key]]?.points !== 10"><strong>建議做法：</strong>{{ stage.choices.find(c => c.points === 10)?.text }}</p>
        </details>
      </div>
      <div class="sim-bottom sim-bottom-results">
        <button type="button" class="sim-quiet" @click="copySummary">{{ copied ? '已複製評分摘要' : '複製評分摘要' }}</button>
        <button type="button" class="sim-primary" @click="restart">挑戰另一個客戶</button>
      </div>
      <p class="sim-note">本模組分數僅用於練習與自我檢討，不是保監局考試、公司認證、持牌資格或產品適合性批准。遇到真實個案，須以公司正式銷售、投保與合規流程為準。</p>
    </div>
  </div>
</template>

<style scoped>
.client-sim { border:1px solid var(--vp-c-divider); border-radius:16px; background:var(--vp-c-bg); color:var(--vp-c-text-1); margin:22px 0 30px; overflow:hidden; scroll-margin-top:80px; }
.sim-main { padding:24px; }
.sim-eyebrow { color:var(--vp-c-brand-1);font-size:11px;letter-spacing:.09em;font-weight:800;margin-bottom:7px }
.client-sim h2,.client-sim h3,.client-sim h4 { border:0; padding:0; margin-top:0; }
.client-sim h2 { font-size:23px;line-height:1.35;margin-bottom:12px }
.client-sim h3 { font-size:17px;margin:24px 0 14px }
.client-sim h4 { font-size:16px;margin:6px 0 1px }
.client-sim p { line-height:1.7; }
.sim-lead { color:var(--vp-c-text-2);font-size:14px;margin:0 0 22px }
.sim-metrics { display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px; }
.sim-metrics>div { display:flex;flex-direction:column;align-items:center;gap:2px;background:var(--vp-c-bg-soft);border-radius:10px;padding:14px 6px; }
.sim-metrics strong { color:var(--vp-c-brand-1);font-size:24px; }
.sim-metrics span { font-size:12px;color:var(--vp-c-text-2);text-align:center; }
.sim-cases { display:grid;grid-template-columns:1fr;gap:10px; }
.sim-case { display:flex;flex-direction:column;border:1px solid var(--vp-c-divider);border-radius:12px;padding:16px;min-width:0; }
.sim-case-top { display:flex;justify-content:space-between;align-items:center; }
.sim-difficulty { color:var(--vp-c-brand-1);background:var(--vp-c-brand-soft);border-radius:20px;padding:2px 8px;font-size:11px;font-weight:700; }
.sim-sid { font-size:12px;color:var(--vp-c-brand-1);font-weight:800; }
.sim-case p { font-size:12px;color:var(--vp-c-text-2);margin:6px 0 12px; }
.sim-case .sim-subtitle { font-weight:700;color:var(--vp-c-text-1);margin-bottom:5px; }
.sim-case blockquote { margin:8px 0 12px;padding:10px 11px;font-size:12px;line-height:1.6;border-left:3px solid var(--vp-c-brand-1);background:var(--vp-c-bg-soft);color:var(--vp-c-text-1); }
.sim-primary,.sim-quiet { border-radius:8px;cursor:pointer;font-size:13px;font-weight:700;padding:10px 15px; }
.sim-primary { background:var(--vp-c-brand-1);border:1px solid var(--vp-c-brand-1);color:#fff; }
.sim-quiet { background:var(--vp-c-bg-soft);border:1px solid var(--vp-c-divider);color:var(--vp-c-text-1); }
.sim-primary:hover:not(:disabled) { filter:brightness(.93); }
.sim-primary:disabled { opacity:.4;cursor:not-allowed; }
.sim-note { margin:16px 0 0;font-size:12px;color:var(--vp-c-text-2); }
.sim-header { display:flex;justify-content:space-between;gap:15px;align-items:start; }
.sim-header h2 { margin:0; }
.sim-progress-label {display:flex;justify-content:space-between;font-size:12px;color:var(--vp-c-text-2);margin:20px 0 8px}
.sim-progress {background:var(--vp-c-bg-soft);height:8px;overflow:hidden;border-radius:18px}
.sim-progress span {display:block;height:100%;background:var(--vp-c-brand-1);transition:width .2s ease}
.sim-context {border:1px solid var(--vp-c-divider);border-radius:10px;background:var(--vp-c-bg-soft);padding:14px 17px;margin:22px 0}
.sim-context>span {font-size:11px;font-weight:750;color:var(--vp-c-brand-1)}
.sim-context p {font-size:13px;margin:6px 0 0}
.sim-question {padding-top:3px}
.sim-steparea {font-size:12px;font-weight:700;color:var(--vp-c-brand-1)}
.sim-question h3 {font-size:20px;margin:6px 0}
.sim-question>p {font-size:15px;margin:0 0 18px}
.sim-options {display:grid;gap:10px}
.sim-options button {color:var(--vp-c-text-1);background:var(--vp-c-bg-soft);border:1px solid var(--vp-c-divider);border-radius:10px;display:flex;gap:12px;text-align:left;padding:14px;cursor:pointer;font-size:14px;line-height:1.6}
.sim-options button:not(:disabled):hover {border-color:var(--vp-c-brand-1)}
.sim-options button.selected {border:2px solid var(--vp-c-brand-1);padding:13px}
.sim-options button.correct {border-color:var(--vp-c-brand-1);background:var(--vp-c-brand-soft)}
.sim-options button.incorrect {border-color:#d48b71;background:var(--vp-c-bg-soft)}
.sim-option-letter {flex:0 0 24px;text-align:center;border:1px solid currentColor;border-radius:6px;line-height:24px;font-weight:750}
.sim-feedback {border-left:3px solid var(--vp-c-brand-1);border-radius:7px;padding:12px 15px;background:var(--vp-c-brand-soft);margin-top:15px}
.sim-feedback>strong {color:var(--vp-c-brand-1)}
.sim-feedback p {font-size:13px;margin:7px 0 0}
.sim-feedback .sim-better {padding-top:7px;border-top:1px solid var(--vp-c-divider)}
.sim-bottom {margin-top:20px;display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}
.sim-bottom>span {font-size:12px;color:var(--vp-c-text-2)}
.sim-results {display:flex;gap:24px;align-items:center;background:var(--vp-c-bg-soft);border-radius:12px;padding:18px}
.sim-results h2 {margin-bottom:6px}
.sim-results p {margin:0;color:var(--vp-c-text-2);font-size:13px}
.sim-score {display:flex;flex-direction:column;min-width:95px;align-items:center;color:var(--vp-c-brand-1)}
.sim-score strong {font-size:46px;line-height:1}
.sim-score span {font-size:12px;margin-top:6px;color:var(--vp-c-text-2)}
.sim-warning {border:1px solid #d48b71;padding:12px 14px;border-radius:9px;background:var(--vp-c-bg-soft);font-size:13px}
.sim-breakdown {display:grid;gap:14px}
.sim-dimension>div:first-child {display:flex;justify-content:space-between;font-size:13px;gap:10px;margin-bottom:7px}
.sim-dimension span {color:var(--vp-c-text-2)}
.sim-review {display:grid;gap:9px}
.sim-review details {border:1px solid var(--vp-c-divider);border-radius:9px;padding:11px 14px}
.sim-review summary {cursor:pointer;display:flex;justify-content:space-between;gap:15px;font-size:13px;list-style:none}
.sim-review summary::-webkit-details-marker {display:none}
.sim-review summary strong {color:var(--vp-c-brand-1)}
.sim-review details p {font-size:13px;margin:11px 0 0}
.sim-bottom-results {justify-content:flex-end}
@media(max-width:760px) { .sim-cases {grid-template-columns:1fr}.sim-case blockquote{flex:initial} }
@media(max-width:540px) { .sim-main{padding:16px}.sim-results{gap:12px;padding:12px}.sim-score{min-width:70px}.sim-score strong{font-size:36px}.sim-bottom .sim-primary{flex:1} }

.sim-case-details { border:1px solid var(--vp-c-divider);border-radius:8px;margin:10px 0 13px;padding:9px 12px; }
.sim-case-details summary { cursor:pointer;font-size:13px;font-weight:700;color:var(--vp-c-brand-1); }
.sim-case-details p { margin:12px 0 4px; }
.sim-case .sim-primary { align-self:flex-start; }
.sim-roadmap { border:1px solid var(--vp-c-divider);border-radius:10px;margin:16px 0 8px;padding:10px 14px; }
.sim-roadmap summary { cursor:pointer;font-size:13px;font-weight:700;color:var(--vp-c-brand-1); }
.sim-roadmap ol { list-style:none;margin:13px 0 2px;padding:0; }
.sim-roadmap li { display:flex;gap:11px;align-items:center;border-left:2px solid var(--vp-c-divider);padding:10px 6px 11px 13px; }
.sim-roadmap li.active { border-color:var(--vp-c-brand-1);background:var(--vp-c-brand-soft);border-radius:0 8px 8px 0; }
.sim-roadmap-no { display:grid;place-items:center;border-radius:50%;border:1px solid var(--vp-c-divider);width:30px;height:30px;flex:0 0 30px;font-size:12px;font-weight:800;color:var(--vp-c-brand-1); }
.sim-roadmap-label { flex:1;min-width:0;display:flex;flex-direction:column;gap:3px; }
.sim-roadmap-label strong { font-size:13px;line-height:1.4; }
.sim-roadmap-label small { color:var(--vp-c-text-2);font-size:11px; }
.sim-roadmap-state { font-size:11px;font-weight:700;color:var(--vp-c-text-2); }
.sim-roadmap li.completed .sim-roadmap-state { color:var(--vp-c-brand-1); }
</style>