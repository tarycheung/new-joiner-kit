<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import type { PracticeQuestion } from '../data/paper1-questions'

const props = defineProps<{ questions: PracticeQuestion[]; chapters: string[]; inExam: boolean; storageKey?: string; initialMode?: 'exam' | 'study' }>()
const mode = ref<'exam' | 'study'>(props.initialMode || 'exam')
const selectedChapters = ref<number[]>(props.chapters.map((_, i) => i + 1))
const random = ref(true)
const amount = ref<number | 'all'>('all')
const wrongOnly = ref(false)
const sourceFilter = ref<'all' | 'company' | 'original'>('all')
const hasMultipleSources = computed(() => new Set(props.questions.map(q => q.source).filter(Boolean)).size > 1)
const wrongBank = ref<string[]>([])
const history = ref<{ date: number; correct: number; total: number }[]>([])
const ids = ref<string[]>([])
const answers = ref<Record<string, number>>({})
const index = ref(0)
const practicing = ref(false)
const finished = ref(false)
const loaded = ref(false)
const key = (props.storageKey || 'quiz-' + (props.questions[0]?.id || 'default')) + '-study-v2'
const byId = new Map(props.questions.map(q => [q.id, q]))
const chapterCounts = computed(() => props.chapters.map((_, i) => props.questions.filter(q => q.chapter === i + 1).length))
const allSelected = computed(() => selectedChapters.value.length === props.chapters.length)
const candidates = computed(() => props.questions.filter(q => selectedChapters.value.includes(q.chapter) && (!wrongOnly.value || wrongBank.value.includes(q.id)) && (sourceFilter.value === 'all' || q.source === sourceFilter.value)))
const questions = computed(() => ids.value.map(id => byId.get(id)).filter((q): q is PracticeQuestion => !!q))
const current = computed(() => questions.value[index.value])
const picked = computed(() => current.value ? answers.value[current.value.id] : undefined)
const answered = computed(() => questions.value.filter(q => answers.value[q.id] !== undefined).length)
const correct = computed(() => questions.value.filter(q => answers.value[q.id] === q.answer).length)
const wrong = computed(() => answered.value - correct.value)
const sessionWrong = computed(() => questions.value.filter(q => answers.value[q.id] !== undefined && answers.value[q.id] !== q.answer).map(q => q.id))
const letter = (i: number) => String.fromCharCode(65 + i)

function shuffle<T>(items: T[]) {
  const result = [...items]
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[result[i], result[j]] = [result[j], result[i]]
  }
  return result
}
function save() {
  if (!loaded.value || typeof window === 'undefined') return
  try {
    localStorage.setItem(key, JSON.stringify({
      v: 2, selectedChapters: selectedChapters.value, random: random.value, amount: amount.value,
      allQuestionsDefaultApplied: true,
      wrongOnly: wrongOnly.value, sourceFilter: sourceFilter.value, wrongBank: wrongBank.value, history: history.value,
      ids: ids.value, answers: answers.value, index: index.value,
      practicing: practicing.value, finished: finished.value
    }))
  } catch { /* private browsing / full storage */ }
}
watch([selectedChapters, random, amount, wrongOnly, sourceFilter, wrongBank, history, ids, answers, index, practicing, finished], save, { deep: true })
function toggleChapter(n: number) {
  selectedChapters.value = selectedChapters.value.includes(n)
    ? selectedChapters.value.filter(i => i !== n)
    : [...selectedChapters.value, n].sort((a, b) => a - b)
}
function toggleAll() { selectedChapters.value = allSelected.value ? [] : props.chapters.map((_, i) => i + 1) }
function begin(redo?: string[]) {
  const pool = redo ? redo.map(id => byId.get(id)).filter((q): q is PracticeQuestion => !!q) : candidates.value
  const order = random.value ? shuffle(pool) : [...pool]
  const chosen = redo ? order : order.slice(0, amount.value === 'all' ? order.length : amount.value)
  if (!chosen.length) return
  ids.value = chosen.map(q => q.id)
  answers.value = {}
  index.value = 0
  finished.value = false
  practicing.value = true
}
function selectAnswer(i: number) {
  if (!current.value || picked.value !== undefined || finished.value) return
  const id = current.value.id
  answers.value = { ...answers.value, [id]: i }
  if (i === current.value.answer) wrongBank.value = wrongBank.value.filter(x => x !== id)
  else if (!wrongBank.value.includes(id)) wrongBank.value = [...wrongBank.value, id]
}
function finish() {
  if (finished.value || !ids.value.length) return
  finished.value = true
  history.value = [{ date: Date.now(), correct: correct.value, total: questions.value.length }, ...history.value].slice(0, 8)
}
function next() {
  if (picked.value === undefined) return
  if (index.value < questions.value.length - 1) index.value += 1
  else finish()
}
onMounted(() => {
  let migrateAmountDefault = false
  try {
    let text = localStorage.getItem(key)
    // Preserve earlier original-only study sessions when merging Paper I.
    const legacyOriginal = !text && props.storageKey === 'new-joiner-paper1-company-255' && hasMultipleSources.value
      ? localStorage.getItem('new-joiner-paper1-mock-v1-study-v2')
      : null
    if (!text && legacyOriginal) text = legacyOriginal
    if (text) {
      const s = JSON.parse(text)
      if (legacyOriginal) {
        if (Array.isArray(s.ids)) s.ids = s.ids.map((id: string) => 'original-' + id)
        if (Array.isArray(s.wrongBank)) s.wrongBank = s.wrongBank.map((id: string) => 'original-' + id)
        if (s.answers && typeof s.answers === 'object') s.answers = Object.fromEntries(Object.entries(s.answers).map(([id, value]) => ['original-' + id, value]))
      }
      if (s?.v === 2) {
        if (Array.isArray(s.selectedChapters)) selectedChapters.value = s.selectedChapters.filter((n: number) => Number.isInteger(n) && n > 0 && n <= props.chapters.length)
        random.value = s.random !== false
        // One-time migration: older study sessions defaulted to 20 questions.
        // Upgrade that preference to "all" once; subsequently honor manual choices.
        migrateAmountDefault = s.allQuestionsDefaultApplied !== true
        amount.value = !migrateAmountDefault && [20, 50, 'all'].includes(s.amount) ? s.amount : 'all'
        wrongOnly.value = s.wrongOnly === true
        sourceFilter.value = hasMultipleSources.value && ['all', 'company', 'original'].includes(s.sourceFilter) ? s.sourceFilter : 'all'
        if (Array.isArray(s.wrongBank)) wrongBank.value = s.wrongBank.filter((id: string) => byId.has(id))
        if (Array.isArray(s.history)) history.value = s.history.filter((h: { date: number; total: number; correct: number }) => Number.isFinite(h?.date) && Number.isFinite(h?.total) && Number.isFinite(h?.correct)).slice(0, 8)
        const validIds = Array.isArray(s.ids) ? s.ids.filter((id: string) => byId.has(id)) : []
        if (validIds.length) {
          ids.value = validIds
          const raw = s.answers && typeof s.answers === 'object' ? s.answers : {}
          answers.value = Object.fromEntries(Object.entries(raw).filter(([id, a]) => byId.has(id) && Number.isInteger(a) && Number(a) >= 0 && Number(a) < (byId.get(id)?.options.length || 0))) as Record<string, number>
          index.value = Math.max(0, Math.min(ids.value.length - 1, Number(s.index) || 0))
          practicing.value = s.practicing === true
          finished.value = s.finished === true
        }
        if (legacyOriginal) {
          loaded.value = true
          save()
        }
      }
    }
  } catch { /* invalid saved state */ }
  loaded.value = true
  if (migrateAmountDefault) save()
})
</script>

<template>
  <section class="bank-view">
    <div v-if="!inExam" class="bank-tabs" role="group" aria-label="題庫模式">
      <button type="button" :aria-pressed="mode === 'exam'" @click="mode = 'exam'">限時模擬</button>
      <button type="button" :aria-pressed="mode === 'study'" @click="mode = 'study'">章節即時練習</button>
    </div>
    <div v-show="mode === 'exam'"><slot /></div>
    <section v-if="mode === 'study'" class="study">
      <template v-if="!practicing">
        <div class="study-head"><div><h3>選擇練習章節</h3><p>多章混合練習，選答案後立即顯示對錯及解析。</p></div><small>題庫 {{ props.questions.length }} 題</small></div>
        <div class="study-control"><button type="button" @click="toggleAll">{{ allSelected ? '清除選擇' : '全選章節' }}</button><span>已選 {{ selectedChapters.length }} / {{ chapters.length }} 章</span></div>
        <div class="chapter-chips" role="group" aria-label="選擇章節">
          <button v-for="(name, i) in chapters" :key="i" type="button" :aria-pressed="selectedChapters.includes(i + 1)" :class="{ active: selectedChapters.includes(i + 1) }" @click="toggleChapter(i + 1)">
            <b>第{{ i + 1 }}章</b> {{ name }} ({{ chapterCounts[i] }})
          </button>
        </div>
        <div class="study-settings">
          <label v-if="hasMultipleSources">題目來源 <select v-model="sourceFilter"><option value="all">全部來源</option><option value="company">公司整理</option><option value="original">本站原創</option></select></label>
          <label><input v-model="random" type="checkbox"> 隨機打亂題目順序</label>
          <label><input v-model="wrongOnly" type="checkbox" :disabled="!wrongBank.length"> 只練累積錯題（{{ wrongBank.length }}）</label>
          <label>練習題數 <select v-model="amount"><option value="all">全部可用題目</option><option :value="20">20 題</option><option :value="50">50 題</option></select></label>
        </div>
        <div class="study-start"><span>可練 {{ candidates.length }} 題 · 本次 {{ Math.min(candidates.length, amount === 'all' ? candidates.length : amount) }} 題</span><button class="primary" type="button" :disabled="!candidates.length" @click="begin()">開始練習</button></div>
        <p v-if="!selectedChapters.length" class="hint">請先選擇至少一個章節。</p>
        <p v-else-if="!candidates.length" class="hint">沒有符合條件的題目，請更換章節或取消「只練累積錯題」。</p>
        <div v-if="ids.length" class="resume"><span>上次練習：{{ answered }} / {{ ids.length }} 題{{ finished ? ' · 已完成' : '' }}</span><button type="button" @click="practicing = true">{{ finished ? '查看結果' : '繼續練習' }}</button></div>
        <details v-if="wrongBank.length || history.length" class="history">
          <summary>錯題與練習記錄</summary>
          <p>累積錯題 {{ wrongBank.length }} 題 <button v-if="wrongBank.length" type="button" @click="wrongBank = []">清空錯題</button></p>
          <ul v-if="history.length"><li v-for="(h, i) in history" :key="h.date + '-' + i">{{ new Date(h.date).toLocaleDateString('zh-HK') }} · {{ h.correct }} / {{ h.total }} 題 · {{ Math.round(h.correct / Math.max(h.total, 1) * 100) }}%</li></ul>
          <button v-if="history.length" type="button" @click="history = []">清空記錄</button>
        </details>
        <p class="hint">記錄只存於目前瀏覽器，不會同步至其他裝置。題庫並非 PEAK 正式試題。</p>
      </template>
      <template v-else>
        <div class="study-top"><button type="button" @click="practicing = false">← 返回選章</button><b>{{ finished ? '練習完成' : '第 ' + (index + 1) + ' / ' + questions.length + ' 題' }}</b><span>答對 {{ correct }} · 待加強 {{ wrong }}</span></div>
        <div class="bar" role="progressbar" :aria-valuenow="answered" :aria-valuemax="questions.length" aria-valuemin="0" aria-label="已答題數"><span :style="{ width: (answered / Math.max(questions.length, 1) * 100) + '%' }"></span></div>
        <div v-if="finished" class="summary" aria-live="polite">
          <h3>完成本次練習</h3><strong>{{ correct }} / {{ questions.length }} 題 · {{ Math.round(correct / Math.max(questions.length, 1) * 100) }}%</strong>
          <p>答錯 {{ wrong }} 題。可回看題目，或集中重練本次錯題。</p>
          <div class="study-actions"><button type="button" :disabled="!sessionWrong.length" @click="begin(sessionWrong)">重練本次錯題（{{ sessionWrong.length }}）</button><button type="button" @click="practicing = false">重新選章</button></div>
        </div>
        <div v-if="current" class="study-question">
          <small>第{{ current.chapter }}章 <span v-if="current.source"> · {{ current.source === "original" ? "本站原創" : "公司整理" }}</span><span v-if="current.sourceNumber"> · 原題 {{ current.sourceNumber }}</span></small>
          <h3>{{ current.question }}</h3>
          <div class="options" role="group" aria-label="選擇答案">
            <button v-for="(choice, i) in current.options" :key="i" type="button" :aria-pressed="picked === i" :disabled="picked !== undefined || finished" :class="{ correct: picked !== undefined && i === current.answer, incorrect: picked === i && i !== current.answer }" @click="selectAnswer(i)">
              <b>{{ letter(i) }}</b><span>{{ choice }}</span><strong v-if="picked !== undefined && i === current.answer">正確</strong><strong v-else-if="picked === i && i !== current.answer">答錯</strong>
            </button>
          </div>
          <div v-if="picked !== undefined" class="feedback" aria-live="polite">
            <strong>{{ picked === current.answer ? '✓ 答對了' : '正確答案：' + letter(current.answer) }}</strong>
            <p v-if="current.reviewNeeded"><strong>解析待補／待核實：</strong>此題原始來源只提供參考答案，未附可供核對的解題理由；請參考最新官方研習資料。本站尚未逐題驗證此題的正確答案。</p>
            <p v-else>{{ current.explanation || '本題暫無詳細解析，請以最新官方教材核對。' }}</p>
            <small v-if="current.referenceUrl">本站整理解析 · 參考 <a :href="current.referenceUrl" target="_blank" rel="noopener noreferrer">PEAK 研習資料第 {{ current.referenceSection }} 節</a>（並非官方試題解答）</small>
            <small v-if="current.pageNumber">教材第 {{ current.pageNumber }} 頁 <span v-if="current.sourceNumber">· 原題 {{ current.sourceNumber }}</span></small>
          </div>
        </div>
        <div class="study-nav"><button type="button" :disabled="index === 0" @click="index--">上一題</button><span>{{ answered }} / {{ questions.length }} 已答</span><button v-if="!finished" type="button" class="primary" :disabled="picked === undefined" @click="next()">{{ index === questions.length - 1 ? '完成練習' : '下一題' }}</button><button v-else type="button" class="primary" @click="practicing = false">完成並返回</button></div>
      </template>
    </section>
  </section>
</template>

<style scoped>
.bank-view { min-width: 0; }
.bank-tabs { display: flex; gap: 5px; margin: 1rem 0; padding: 5px; background: var(--vp-c-bg-soft); border-radius: 12px; }
.bank-tabs button { flex: 1; padding: 10px; background: none; color: var(--vp-c-text-2); border: 1px solid transparent; border-radius: 9px; cursor: pointer; font-weight: 650; }
.bank-tabs button[aria-pressed="true"] { background: var(--vp-c-brand-1); color: #fff; }
.study { border: 1px solid var(--vp-c-divider); border-radius: 14px; padding: clamp(14px, 3vw, 24px); background: var(--vp-c-bg); }
.study h3 { margin: 0; }
.study p { margin: 8px 0; line-height: 1.55; }
.study button, .study select { border: 1px solid var(--vp-c-divider); border-radius: 9px; padding: 9px 12px; background: var(--vp-c-bg); color: var(--vp-c-text-1); font: inherit; cursor: pointer; }
.study button:disabled { opacity: .45; cursor: default; }
.study .primary { background: var(--vp-c-brand-1); border-color: var(--vp-c-brand-1); color: #fff; font-weight: 700; }
.study-head, .study-control, .study-start, .resume, .study-top, .study-nav, .study-actions { display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap; }
.study-head { align-items: start; }
.study-head h3 { font-size: 1.16rem; }
.study-head p, .study-control span, .study-start span, .resume span, .hint, .study-top span, .study-nav span { color: var(--vp-c-text-2); font-size: .88rem; }
.study-head small { white-space: nowrap; color: var(--vp-c-brand-1); border-radius: 18px; padding: 5px 9px; background: var(--vp-c-brand-soft); }
.study-control { margin: 18px 0 10px; }
.chapter-chips { display: flex; flex-wrap: wrap; gap: 8px; }
.chapter-chips button { text-align: left; line-height: 1.5; font-size: .87rem; }
.chapter-chips button.active { color: var(--vp-c-brand-1); border-color: var(--vp-c-brand-1); background: var(--vp-c-brand-soft); }
.study-settings { display: flex; flex-wrap: wrap; align-items: center; gap: 14px 20px; margin-top: 15px; padding: 15px 0; border-top: 1px solid var(--vp-c-divider); font-size: .88rem; }
.study-settings label { display: flex; align-items: center; gap: 7px; cursor: pointer; }
.study-settings input { width: 16px; height: 16px; accent-color: var(--vp-c-brand-1); }
.study-start .primary { min-width: 120px; }
.resume, .summary { margin-top: 16px; background: var(--vp-c-bg-soft); padding: 12px; border-radius: 10px; }
.history { border-top: 1px solid var(--vp-c-divider); margin-top: 16px; padding-top: 12px; }
.history summary { cursor: pointer; font-weight: 650; }
.history li { font-size: .88rem; }
.history ul { padding-left: 18px; }
.history button { padding: 6px 9px; font-size: .8rem; }
.study-top { padding-bottom: 12px; }
.study-top button { font-size: .85rem; }
.bar { height: 6px; background: var(--vp-c-bg-soft); border-radius: 8px; overflow: hidden; }
.bar span { display: block; height: 100%; background: var(--vp-c-brand-1); }
.study-question { padding-top: 18px; }
.study-question small { font-size: .82rem; color: var(--vp-c-text-2); }
.study-question h3 { margin: 9px 0 16px; font-size: 1.06rem; line-height: 1.65; overflow-wrap: anywhere; white-space: pre-line; }
.options { display: grid; gap: 9px; }
.options button { display: flex; align-items: flex-start; gap: 12px; min-height: 50px; padding: 12px; width: 100%; text-align: left; overflow-wrap: anywhere; white-space: pre-line; }
.options button:disabled { opacity: 1; }
.options button b { flex: none; border: 1px solid; border-radius: 50%; width: 24px; height: 24px; line-height: 22px; text-align: center; font-size: .8rem; }
.options button span { flex: 1; min-width: 0; }
.options button strong { flex: none; font-size: .8rem; }
.options button.correct { background: #e6f3e9; color: #175b31; border-color: #70b789; }
.options button.incorrect { background: #fff0ee; color: #a72e27; border-color: #e6a19c; }
.feedback { margin-top: 14px; padding: 14px; background: var(--vp-c-bg-soft); border-radius: 8px; border-left: 3px solid var(--vp-c-brand-1); }
.feedback strong { color: var(--vp-c-brand-1); }
.feedback p { white-space: pre-line; }
.study-nav { margin-top: 16px; }
.summary > strong { color: var(--vp-c-brand-1); font-size: 1.35rem; }
.study-actions { justify-content: flex-start; }
@media(max-width:600px) { .study-head { flex-direction: column; } .study-start .primary { width: 100%; } .study-nav button { padding: 9px; } }
</style>