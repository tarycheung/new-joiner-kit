<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import QuestionBankView from './QuestionBankView.vue'
import { practiceQuestions as originalQuestions, chapterNames as originalChapterNames, type PracticeQuestion } from '../data/paper5-questions'

type Mode = 'full' | 'quick' | 'chapter'
const props = defineProps<{ companyBank?: { edition: string; questions: PracticeQuestion[] }; track?: 'core' | 'full' | 'blind' }>()
const isBlind = props.track === 'blind'
const practiceQuestions = props.companyBank?.questions ?? originalQuestions
const isCompanyBank = Boolean(props.companyBank)
const companyCount = practiceQuestions.filter(q=>q.source==='company').length
const originalCount = practiceQuestions.filter(q=>q.source==='original').length
const chapterNames = isCompanyBank
  ? ['投資相連長期保單簡介', '投資', '投資資產', '投資相連長期保單', '香港的規管架構']
  : originalChapterNames
type RecordAnswer = Record<string, number>
const mode = ref<Mode>('full')
const chapter = ref(1)
const active = ref(false)
const finished = ref(false)
const confirmSubmit = ref(false)
const questionIds = ref<string[]>([])
const answers = ref<RecordAnswer>({})
const index = ref(0)
const deadline = ref(0)
const remaining = ref(0)
const reviewWrongOnly = ref(false)
const storageKey = props.track === 'core' ? 'new-joiner-paper5-core300-v1'
  : props.track === 'blind' ? 'new-joiner-paper5-blind50-v1'
  : props.companyBank ? `new-joiner-paper5-company-${props.companyBank.edition}`
  : 'new-joiner-paper5-mock-v1'
let timer: ReturnType<typeof setInterval> | undefined

function shuffle<T>(items: T[]): T[] {
  const a = [...items]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}
const byId = new Map(practiceQuestions.map(q => [q.id, q]))
const questions = computed(() => questionIds.value.map(id => byId.get(id)).filter((q): q is PracticeQuestion => Boolean(q)))
const current = computed(() => questions.value[index.value])
const answeredCount = computed(() => questions.value.filter(q => answers.value[q.id] !== undefined).length)
const correctCount = computed(() => questions.value.filter(q => answers.value[q.id] === q.answer).length)
const wrongCount = computed(() => questions.value.length - correctCount.value)
const percent = computed(() => questions.value.length ? Math.round(correctCount.value / questions.value.length * 100) : 0)
const remainingText = computed(() => {
  const m = Math.floor(remaining.value / 60)
  const s = remaining.value % 60
  return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0')
})
const wrongIds = computed(() => questions.value.filter(q => answers.value[q.id] !== q.answer).map(q => q.id))
const progress = computed(() => questions.value.length ? (answeredCount.value / questions.value.length) * 100 : 0)

function save() {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(storageKey, JSON.stringify({
      mode: mode.value, chapter: chapter.value, active: active.value, finished: finished.value,
      questionIds: questionIds.value, answers: answers.value, index: index.value, deadline: deadline.value
    }))
  } catch { /* storage may be blocked */ }
}
function stopTimer() { if (timer) clearInterval(timer); timer = undefined }
function doSubmit() {
  finished.value = true
  active.value = true
  confirmSubmit.value = false
  stopTimer()
  deadline.value = 0
  remaining.value = 0
  reviewWrongOnly.value = false
  index.value = 0
  save()
}
function tick() {
  if (!active.value || finished.value || !deadline.value) return
  remaining.value = Math.max(0, Math.ceil((deadline.value - Date.now()) / 1000))
  if (!remaining.value) doSubmit()
}
function startTimer() { stopTimer(); tick(); if (!finished.value) timer = setInterval(tick, 1000) }
function startWithIds(ids: string[], minutes: number) {
  questionIds.value = shuffle(ids)
  answers.value = {}
  index.value = 0
  active.value = true
  finished.value = false
  confirmSubmit.value = false
  reviewWrongOnly.value = false
  deadline.value = Date.now() + minutes * 60_000
  startTimer()
  save()
}
const fullExamChapterCounts = isCompanyBank ? [5, 12, 16, 12, 5] : [6, 6, 6, 6, 6]

function start() {
  let ids: string[]
  if (mode.value === 'chapter') {
    const chapterQuestions = practiceQuestions.filter(q => q.chapter === chapter.value)
    ids = (isCompanyBank ? shuffle(chapterQuestions).slice(0, 20) : chapterQuestions).map(q => q.id)
  } else {
    const chapterCounts = mode.value === 'full' ? fullExamChapterCounts : [2, 2, 2, 2, 2]
    ids = chapterCounts.flatMap((count, i) =>
      shuffle(practiceQuestions.filter(q => q.chapter === i + 1)).slice(0, count).map(q => q.id)
    )
  }
  startWithIds(ids, mode.value === 'full' ? (isCompanyBank ? 75 : 45) : mode.value === 'quick' ? 15 : (isCompanyBank ? 30 : 20))
}
function answer(optionIndex: number) {
  if (finished.value || !current.value) return
  answers.value = { ...answers.value, [current.value.id]: optionIndex }
  save()
}
function goto(i: number) {
  if (i >= 0 && i < questions.value.length) {
    index.value = i
    save()
  }
}
function submit() {
  if (answeredCount.value < questions.value.length) confirmSubmit.value = true
  else doSubmit()
}
function restart() {
  stopTimer()
  active.value = false
  finished.value = false
  questionIds.value = []
  answers.value = {}
  deadline.value = 0
  index.value = 0
  confirmSubmit.value = false
  reviewWrongOnly.value = false
  save()
}
function filterWrong() {
  reviewWrongOnly.value = !reviewWrongOnly.value
  if (reviewWrongOnly.value && wrongIds.value.length) {
    const i = questions.value.findIndex(q => wrongIds.value.includes(q.id))
    index.value = i >= 0 ? i : 0
  }
}
function move(delta: number) {
  let i = index.value + delta
  while (i >= 0 && i < questions.value.length) {
    if (!finished.value || !reviewWrongOnly.value || wrongIds.value.includes(questions.value[i].id)) {
      goto(i)
      return
    }
    i += delta
  }
}
function retryWrong() {
  if (!wrongIds.value.length) return
  startWithIds(wrongIds.value, Math.max(10, Math.round(wrongIds.value.length * 1.5)))
}
onMounted(() => {
  try {
    let item = window.localStorage.getItem(storageKey)
    const legacyOriginal = !item && isCompanyBank && props.track === 'full' && originalCount > 0
      ? window.localStorage.getItem('new-joiner-paper5-mock-v1') : null
    if (!item && legacyOriginal) item = legacyOriginal
    if (item) {
      const state = JSON.parse(item)
      const compatibleIds: string[] = Array.isArray(state.questionIds)
        ? state.questionIds.map((id: string) => legacyOriginal ? 'original-' + id : id).filter((id: string) => byId.has(id))
        : []
      if (compatibleIds.length > 0) {
        mode.value = ['full','quick','chapter'].includes(state.mode) ? state.mode : 'full'
        chapter.value = Number(state.chapter) || 1
        questionIds.value = compatibleIds
        const raw = state.answers && typeof state.answers === 'object' ? state.answers : {}
        answers.value = Object.fromEntries(Object.entries(raw)
          .map(([id,value]) => [legacyOriginal ? 'original-' + id : id, value])
          .filter(([id]) => byId.has(String(id)))) as RecordAnswer
        index.value = Math.max(0, Math.min(Number(state.index) || 0, compatibleIds.length - 1))
        active.value = !!state.active
        finished.value = !!state.finished
        deadline.value = Number(state.deadline) || 0
        if (active.value && !finished.value) {
          if (deadline.value < Date.now()) doSubmit()
          else startTimer()
        }
        if (legacyOriginal) save()
      }
    }
  } catch { /* invalid or disabled browser storage */ }
})
onUnmounted(stopTimer)
</script>

<template>
  <QuestionBankView :questions="practiceQuestions" :chapters="chapterNames" :in-exam="(active && !finished) || isBlind" :initial-mode="props.track === 'core' ? 'study' : 'exam'" :storage-key="storageKey">
  <div class="paper5-wrap">
    <div v-if="!active" class="paper5-setup">
      <div class="paper5-intro">
        <span class="paper5-kicker">IIQE · PAPER V</span>
        <h2>{{ isBlind ? '50 題盲測模擬' : props.track === 'core' ? '核心精選 300 題' : '投資相連長期保險｜線上模擬練習' }}</h2>
        <p v-if="isCompanyBank">公司整理 {{ companyCount }} 題＋本站原創 {{ originalCount }} 題，共 <strong>{{ practiceQuestions.length }}</strong> 題；可按章複習及查看題目來源。</p>
        <p v-else>按五章主題練習，支援計時、選項作答、自動評分、錯題回顧。題庫共 <strong>{{ practiceQuestions.length }} 題</strong>原創練習。全卷模擬按章隨機抽題。</p>
      </div>
      <div v-if="!isBlind" class="paper5-modes">
        <label :class="{ picked: mode === 'full' }"><input v-model="mode" type="radio" value="full"><strong>全卷模擬</strong><small>{{ isCompanyBank ? '50 題 · 75 分鐘' : '30 題 · 45 分鐘' }}</small></label>
        <label :class="{ picked: mode === 'quick' }"><input v-model="mode" type="radio" value="quick"><strong>快速練習</strong><small>10 題 · 15 分鐘</small></label>
        <label :class="{ picked: mode === 'chapter' }"><input v-model="mode" type="radio" value="chapter"><strong>按章練習</strong><small>{{ isCompanyBank ? '最多 20 題 · 30 分鐘' : '6 題 · 20 分鐘' }}</small></label>
      </div>
      <div v-if="mode === 'chapter'" class="paper5-chapter">
        <label :for="isCompanyBank ? 'p5-company-chapter' : 'p5-chapter'">選擇章節</label>
        <select :id="isCompanyBank ? 'p5-company-chapter' : 'p5-chapter'" v-model.number="chapter">
          <option v-for="(name, i) in chapterNames" :key="i" :value="i+1">第{{ i+1 }}章｜{{ name }}</option>
        </select>
      </div>
      <div class="paper5-exam-info">
        <div><strong>{{ isCompanyBank ? 50 : 30 }}</strong><span>本模組全卷題數</span></div>
        <div><strong>{{ isCompanyBank ? '75 分鐘' : '45 分鐘' }}</strong><span>本模組全卷時限</span></div>
        <div><strong>70%</strong><span>練習參考目標</span></div>
      </div>
      <button class="paper5-main-btn" type="button" @click="start">開始 {{ isBlind ? '50 題盲測' : mode === 'full' ? '全卷模擬練習' : '練習' }}</button>
      <p class="paper5-small">答題進度只保存在本機瀏覽器；中途關閉再開啟可恢復，計時不會暫停。答案於交卷後顯示。</p>
    </div>

    <div v-else class="paper5-exam">
      <div class="paper5-toolbar">
        <div><span class="paper5-kicker">{{ finished ? '已完成練習' : '進行中' }}</span><strong>{{ questions.length }} 題模擬練習</strong></div>
        <div v-if="!finished" class="paper5-time" :class="{ urgency: remaining < 300 }" aria-live="off">⏱ {{ remainingText }}</div>
        <button class="paper5-light-btn" type="button" @click="restart">重新選擇模式</button>
      </div>

      <div v-if="finished" class="paper5-result" aria-live="polite">
        <div class="paper5-score">{{ percent }}<span>%</span></div>
        <div>
          <strong>{{ percent >= 70 ? '達到 70% 練習目標' : '建議加強複習' }}</strong>
          <p>答對 {{ correctCount }} / {{ questions.length }} 題 · 答錯或未答 {{ wrongCount }} 題。這只是練習評分，不代表正式考試成績。</p>
          <div class="paper5-result-actions">
            <button class="paper5-light-btn" type="button" :disabled="!wrongIds.length" @click="filterWrong">{{ reviewWrongOnly ? '顯示全部題目' : '只看錯題' }}</button>
            <button class="paper5-light-btn" type="button" :disabled="!wrongIds.length" @click="retryWrong">錯題再練</button>
          </div>
        </div>
      </div>

      <div class="paper5-statline">
        <span>{{ finished ? '檢討答案' : '已作答' }} {{ answeredCount }} / {{ questions.length }}</span>
        <span>目前第 {{ index + 1 }} 題</span>
      </div>
      <div class="paper5-progress"><span :style="{ width: progress + '%' }"></span></div>
      <div class="paper5-number-grid" aria-label="題目快速導航">
        <button v-for="(q,i) in questions" :key="q.id" type="button"
          :class="{ active: index === i, done: answers[q.id] !== undefined, wrong: finished && answers[q.id] !== q.answer, correct: finished && answers[q.id] === q.answer, excluded: finished && reviewWrongOnly && answers[q.id] === q.answer }"
          :aria-label="'跳至第'+(i+1)+'題'" :disabled="finished && reviewWrongOnly && answers[q.id] === q.answer" @click="goto(i)">{{ i+1 }}</button>
      </div>

      <div v-if="current" class="paper5-question">
        <div class="paper5-qmeta"><span>第 {{ current.chapter }} 章 · {{ chapterNames[current.chapter - 1] }}</span><span>{{ current.source === 'original' ? '本站原創' : '公司整理' }} · Q{{ index + 1 }}</span></div>
        <h3>{{ current.question }}</h3>
        <div class="paper5-choices">
          <button v-for="(choice, c) in current.options" :key="c" type="button" :disabled="finished"
            :class="{ chosen: answers[current.id] === c, right: finished && current.answer === c, wrong: finished && answers[current.id] === c && current.answer !== c }"
            @click="answer(c)">
            <span class="paper5-letter">{{ String.fromCharCode(65+c) }}</span><span>{{ choice }}</span>
          </button>
        </div>
        <details v-if="finished" :key="'answer-' + current.id" class="paper5-explain nj-answer-details">
          <summary><span>查看正確答案與解析</span><span class="nj-answer-chevron" aria-hidden="true"></span></summary>
          <div class="nj-answer-body">
              <strong>正確答案：{{ String.fromCharCode(65 + current.answer) }}</strong>
              <p v-if="current.reviewNeeded"><strong>解析待補／待核實：</strong>來源僅提供參考答案，未附足夠的解題理由；請對照最新官方研習資料。此題的正答亦未經本站逐題獨立核實。</p>
              <p v-else>{{ current.explanation || '本題暫無詳細解析，請以最新官方教材核對。' }}</p>
              <small v-if="current.referenceUrl">本站整理解析 · 參考 <a :href="current.referenceUrl" target="_blank" rel="noopener noreferrer">PEAK 研習資料第 {{ current.referenceSection }} 節</a>（並非官方試題解答）</small>
              <small v-if="current.pageNumber">來源 PDF 第 {{ current.pageNumber }} 頁 · 第 {{ current.sourceNumber }} 題</small>
          </div>
        </details>
      </div>
      <div class="paper5-controls">
        <button type="button" class="paper5-light-btn" :disabled="index === 0" @click="move(-1)">上一題</button>
        <button type="button" class="paper5-light-btn" :disabled="index === questions.length - 1" @click="move(1)">下一題</button>
        <button v-if="!finished" type="button" class="paper5-main-btn" @click="submit">提交試卷</button>
      </div>
      <div v-if="confirmSubmit" class="paper5-confirm">
        <strong>還有 {{ questions.length - answeredCount }} 題未作答</strong>
        <p>未回答的題目會計算為答錯。確定交卷嗎？</p>
        <button class="paper5-light-btn" type="button" @click="confirmSubmit = false">繼續作答</button>
        <button class="paper5-main-btn" type="button" @click="doSubmit">確定交卷</button>
      </div>
    </div>
  </div>
  </QuestionBankView>
</template>

<style scoped>
.paper5-wrap{margin:20px 0 34px;border:1px solid var(--vp-c-divider);border-radius:16px;background:var(--vp-c-bg);overflow:hidden;color:var(--vp-c-text-1)}
.paper5-setup,.paper5-exam{padding:26px}
.paper5-intro{background:var(--vp-c-bg-soft);margin:-26px -26px 24px;padding:25px 26px;border-bottom:1px solid var(--vp-c-divider)}
.paper5-question h3,.paper5-explain p{white-space:pre-line}
.paper5-kicker{display:block;color:var(--vp-c-brand-1);font-weight:750;font-size:11px;letter-spacing:.09em;margin-bottom:6px}
.paper5-intro h2{border:0;padding:0;margin:0 0 9px;font-size:24px}
.paper5-intro p,.paper5-result p{margin:0;font-size:14px;color:var(--vp-c-text-2);line-height:1.65}
.paper5-modes{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}
.paper5-modes label{display:flex;flex-direction:column;gap:5px;padding:16px;border-radius:12px;border:1px solid var(--vp-c-divider);cursor:pointer;min-width:0}
.paper5-modes label.picked{border:2px solid var(--vp-c-brand-1);padding:15px;background:var(--vp-c-brand-soft)}
.paper5-modes label input{accent-color:var(--vp-c-brand-1);align-self:flex-start}
.paper5-modes label strong{font-size:14px}
.paper5-modes label small{font-size:12px;color:var(--vp-c-text-2)}
.paper5-chapter{display:flex;align-items:center;flex-wrap:wrap;gap:12px;margin-top:18px;font-size:13px}
.paper5-chapter select{flex:1;min-width:150px;border:1px solid var(--vp-c-divider);border-radius:8px;padding:10px;color:var(--vp-c-text-1);background:var(--vp-c-bg)}
.paper5-exam-info{display:flex;gap:10px;margin:22px 0}
.paper5-exam-info>div{flex:1;background:var(--vp-c-bg-soft);border-radius:10px;padding:15px;display:flex;flex-direction:column;gap:4px;text-align:center}
.paper5-exam-info strong{font-size:21px;color:var(--vp-c-brand-1)}
.paper5-exam-info span{font-size:12px;color:var(--vp-c-text-2)}
.paper5-main-btn,.paper5-light-btn{padding:10px 17px;border-radius:8px;cursor:pointer;font-size:14px;font-weight:650}
.paper5-main-btn{background:var(--vp-c-brand-1);color:var(--vp-c-white);border:1px solid var(--vp-c-brand-1)}
.paper5-light-btn{background:var(--vp-c-bg-soft);color:var(--vp-c-text-1);border:1px solid var(--vp-c-divider)}
.paper5-main-btn:disabled,.paper5-light-btn:disabled{opacity:.4;cursor:not-allowed}
.paper5-small{font-size:12px;color:var(--vp-c-text-2);line-height:1.6;margin:14px 0 0}
.paper5-toolbar{display:flex;align-items:center;gap:12px;flex-wrap:wrap;justify-content:space-between}
.paper5-toolbar strong{font-size:15px}
.paper5-time{font-size:20px;font-variant-numeric:tabular-nums;color:var(--vp-c-brand-1);font-weight:700}
.paper5-time.urgency{color:#c03535}
.paper5-statline{margin-top:24px;display:flex;justify-content:space-between;color:var(--vp-c-text-2);font-size:13px}
.paper5-progress{height:7px;margin:9px 0 18px;background:var(--vp-c-bg-soft);border-radius:20px;overflow:hidden}
.paper5-progress span{display:block;background:var(--vp-c-brand-1);height:100%;transition:width .2s ease}
.paper5-number-grid{display:grid;grid-template-columns:repeat(10,minmax(0,1fr));gap:6px;margin-bottom:23px}
.paper5-number-grid button{min-width:0;min-height:34px;border:1px solid var(--vp-c-divider);border-radius:7px;color:var(--vp-c-text-2);font-size:12px;background:var(--vp-c-bg-soft);cursor:pointer}
.paper5-number-grid button.done{background:var(--vp-c-brand-soft);border-color:var(--vp-c-brand-1);color:var(--vp-c-text-1)}
.paper5-number-grid button.correct{background:#d8f4e4;border-color:#2da66a;color:#145c39}
.paper5-number-grid button.wrong{background:#ffe8e4;border-color:#d67b6c;color:#96382e}
.paper5-number-grid button.active{outline:2px solid var(--vp-c-brand-1);outline-offset:1px;font-weight:700}
.paper5-number-grid button.excluded{opacity:.25;cursor:not-allowed}
.paper5-question{border:1px solid var(--vp-c-divider);border-radius:12px;padding:22px;background:var(--vp-c-bg)}
.paper5-qmeta{display:flex;justify-content:space-between;gap:12px;font-size:12px;color:var(--vp-c-brand-1);font-weight:600}
.paper5-question h3{font-size:18px;line-height:1.55;margin:16px 0 19px;padding:0;border:0}
.paper5-choices{display:grid;gap:10px}
.paper5-choices button{display:flex;align-items:flex-start;gap:12px;text-align:left;border:1px solid var(--vp-c-divider);border-radius:9px;padding:13px;background:var(--vp-c-bg-soft);color:var(--vp-c-text-1);cursor:pointer;font-size:14px;line-height:1.55}
.paper5-choices button:not(:disabled):hover{border-color:var(--vp-c-brand-1)}
.paper5-choices button.chosen{border-color:var(--vp-c-brand-1);background:var(--vp-c-brand-soft)}
.paper5-choices button.right{border-color:#2da66a;background:#e3f6ea;color:#145c39}
.paper5-choices button.wrong{border-color:#e18f87;background:#ffedeb;color:#943c33}
.paper5-letter{flex:0 0 25px;text-align:center;border:1px solid currentColor;border-radius:6px;font-weight:700}
.paper5-explain{margin-top:18px;min-width:0}

.paper5-controls{display:flex;flex-wrap:wrap;gap:10px;justify-content:space-between;margin-top:18px}
.paper5-confirm{margin-top:20px;border:1px solid #c89149;padding:16px;border-radius:10px;background:var(--vp-c-bg-soft)}
.paper5-confirm p{margin:9px 0;font-size:13px}
.paper5-confirm button{margin-right:10px}
.paper5-result{display:flex;align-items:center;gap:24px;padding:18px 22px;background:var(--vp-c-bg-soft);border:1px solid var(--vp-c-divider);border-radius:12px;margin-top:20px}
.paper5-result strong{font-size:17px}
.paper5-score{font-size:42px;font-weight:800;color:var(--vp-c-brand-1)}
.paper5-score span{font-size:18px}
.paper5-result-actions{display:flex;gap:9px;flex-wrap:wrap;margin-top:14px}
@media(max-width:680px){.paper5-setup,.paper5-exam{padding:16px}.paper5-intro{margin:-16px -16px 18px;padding:20px 16px}.paper5-modes{grid-template-columns:1fr}.paper5-exam-info{gap:6px}.paper5-exam-info>div{padding:10px 4px}.paper5-exam-info strong{font-size:18px}.paper5-number-grid{grid-template-columns:repeat(5,minmax(0,1fr))}.paper5-question{padding:15px}.paper5-result{gap:12px;padding:12px}.paper5-score{font-size:34px}.paper5-controls{justify-content:flex-start}}
</style>
