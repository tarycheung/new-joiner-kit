<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import type { PracticeQuestion } from '../data/paper1-questions'

const props = defineProps<{ questions: PracticeQuestion[]; chapters: string[]; inExam: boolean; storageKey?: string; initialMode?: 'exam' | 'study' }>()
const mode = ref<'exam' | 'study' | 'mistakes'>(props.initialMode || 'exam')
const selectedChapters = ref<number[]>(props.chapters.map((_, i) => i + 1))
const random = ref(true)
const amount = ref<number | 'all'>('all')
const practiceOrigin = ref<'study' | 'mistakes'>('study')
const confirmClearWrong = ref(false)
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
const wrongQuestions = computed(() => props.questions.filter(q => wrongBank.value.includes(q.id)))
const wrongChapterCounts = computed(() => props.chapters.map((_, i) => wrongQuestions.value.filter(q => q.chapter === i + 1).length))
const candidates = computed(() => props.questions.filter(q => selectedChapters.value.includes(q.chapter) && (sourceFilter.value === 'all' || q.source === sourceFilter.value)))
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
      sourceFilter: sourceFilter.value, wrongBank: wrongBank.value, history: history.value,
      practiceOrigin: practiceOrigin.value,
      ids: ids.value, answers: answers.value, index: index.value,
      practicing: practicing.value, finished: finished.value
    }))
  } catch { /* private browsing / full storage */ }
}
watch([selectedChapters, random, amount, sourceFilter, wrongBank, history, ids, answers, index, practicing, finished, practiceOrigin], save, { deep: true })
function toggleChapter(n: number) {
  selectedChapters.value = selectedChapters.value.includes(n)
    ? selectedChapters.value.filter(i => i !== n)
    : [...selectedChapters.value, n].sort((a, b) => a - b)
}
function toggleAll() { selectedChapters.value = allSelected.value ? [] : props.chapters.map((_, i) => i + 1) }
function begin(redo?: string[]) {
  practiceOrigin.value = mode.value === 'mistakes' ? 'mistakes' : 'study'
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
function beginWrongPractice() {
  if (!wrongQuestions.value.length) return
  mode.value = 'mistakes'
  begin(wrongQuestions.value.map(q => q.id))
}
function clearWrongBook() {
  wrongBank.value = []
  confirmClearWrong.value = false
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
        practiceOrigin.value = s.practiceOrigin === 'mistakes' ? 'mistakes' : 'study'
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
          if (practicing.value && !props.inExam) mode.value = practiceOrigin.value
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
    <div v-if="!inExam && !practicing" class="bank-tabs" role="group" aria-label="題庫模式">
      <button type="button" :aria-pressed="mode === 'exam'" @click="mode = 'exam'">限時模擬</button>
      <button type="button" :aria-pressed="mode === 'study'" @click="mode = 'study'">章節即時練習</button>
      <button type="button" :aria-pressed="mode === 'mistakes'" @click="mode = 'mistakes'">錯題本 <span class="wrong-tab-count">{{ wrongBank.length }}</span></button>
    </div>
    <div v-show="mode === 'exam'"><slot /></div>
    <section v-if="mode === 'study' || mode === 'mistakes'" class="study">
      <template v-if="!practicing">
        <div v-if="mode === 'study'">
        <div class="study-head"><div><h3>選擇練習章節</h3><p>多章混合練習，選答案後立即顯示對錯及解析。</p></div><small>題庫 {{ props.questions.length }} 題</small></div>
        <div class="study-control"><button type="button" @click="toggleAll">{{ allSelected ? '清除選擇' : '全選章節' }}</button><span>已選 {{ selectedChapters.length }} / {{ chapters.length }} 章</span></div>
        <div class="chapter-chips" role="group" aria-label="選擇章節">
          <button v-for="(name, i) in chapters" :key="i" type="button" :aria-pressed="selectedChapters.includes(i + 1)" :class="{ active: selectedChapters.includes(i + 1) }" @click="toggleChapter(i + 1)">
            <b>第{{ i + 1 }}章</b> {{ name }} ({{ chapterCounts[i] }})
          </button>
        </div>
        <div class="study-settings">
          <label v-if="hasMultipleSources">題目來源 <select v-model="sourceFilter"><option value="all">全部來源</option><option value="company">公司整理</option><option value="original">本站原創</option></select></label>
          <label>練習題數 <select v-model="amount"><option value="all">全部可用題目</option><option :value="20">20 題</option><option :value="50">50 題</option></select></label>
          <div class="shuffle-control">
            <div class="shuffle-description"><strong>隨機打亂題目</strong><small>每次練習以不同順序出題</small></div>
            <button type="button" role="switch" class="shuffle-switch" :class="{ 'is-on': random }"
              :aria-checked="random" aria-label="隨機打亂題目" @click="random = !random">
              <span class="switch-track" aria-hidden="true"><span class="switch-thumb"></span></span>
              <span class="switch-status">{{ random ? '開啟' : '關閉' }}</span>
            </button>
          </div>
        </div>
        <div class="study-start"><span>可練 {{ candidates.length }} 題 · 本次 {{ Math.min(candidates.length, amount === 'all' ? candidates.length : amount) }} 題</span><button class="primary" type="button" :disabled="!candidates.length" @click="begin()">開始練習</button></div>
        <p v-if="!selectedChapters.length" class="hint">請先選擇至少一個章節。</p>
        <p v-else-if="!candidates.length" class="hint">沒有符合條件的題目，請更換章節或題目來源。</p>
        <div v-if="ids.length && practiceOrigin === 'study'" class="resume"><span>上次練習：{{ answered }} / {{ ids.length }} 題{{ finished ? ' · 已完成' : '' }}</span><button type="button" @click="practicing = true">{{ finished ? '查看結果' : '繼續練習' }}</button></div>
        <details v-if="history.length" class="history">
          <summary>練習記錄</summary>
          <ul><li v-for="(h, i) in history" :key="h.date + '-' + i">{{ new Date(h.date).toLocaleDateString('zh-HK') }} · {{ h.correct }} / {{ h.total }} 題 · {{ Math.round(h.correct / Math.max(h.total, 1) * 100) }}%</li></ul>
          <button type="button" @click="history = []">清空記錄</button>
        </details>
        <p class="hint">錯題請前往上方「錯題本」集中重練；記錄只存在目前瀏覽器。題庫並非 PEAK 正式試題。</p>
        </div>
        <div v-else class="mistake-book" aria-label="錯題本">
          <div class="study-head"><div><h3>錯題本</h3><p>集中複習答錯的題目。重練答對後，題目會自動移出錯題本。</p></div><small>累積 {{ wrongQuestions.length }} 題</small></div>
          <template v-if="wrongQuestions.length">
            <div class="wrong-overview">
              <div class="wrong-overview-heading"><span>尚待鞏固</span><strong>{{ wrongQuestions.length }} 題</strong></div>
              <div class="wrong-chapters">
                <span v-for="(name, i) in chapters" v-show="wrongChapterCounts[i] > 0" :key="i">第{{ i + 1 }}章 · {{ wrongChapterCounts[i] }} 題</span>
              </div>
            </div>
            <button type="button" class="primary wrong-start" @click="beginWrongPractice">開始重練全部錯題（{{ wrongQuestions.length }}）</button>
            <details class="history">
              <summary>管理錯題本</summary>
              <p class="hint">清空後無法還原此題庫模式的累積錯題記錄。</p>
              <div v-if="confirmClearWrong" class="wrong-clear-confirm">
                <span>確定清空 {{ wrongQuestions.length }} 題？</span>
                <button type="button" class="danger-outline" @click="clearWrongBook">確定清空</button>
                <button type="button" @click="confirmClearWrong = false">取消</button>
              </div>
              <button v-else type="button" @click="confirmClearWrong = true">清空錯題本</button>
            </details>
          </template>
          <div v-else class="wrong-empty">
            <strong>目前沒有累積錯題</strong>
            <p>完成章節即時練習後，答錯的題目會自動收錄在這裡。</p>
            <button type="button" @click="mode = 'study'">前往章節練習</button>
          </div>
          <div v-if="ids.length && practiceOrigin === 'mistakes'" class="resume">
            <span>上次錯題練習：{{ answered }} / {{ ids.length }} 題{{ finished ? ' · 已完成' : '' }}</span>
            <button type="button" @click="practicing = true">{{ finished ? '查看結果' : '繼續練習' }}</button>
          </div>
          <p class="hint">錯題按目前題庫模式獨立保存，只存於此瀏覽器；不受一般練習的章節或來源篩選影響。</p>
        </div>
      </template>
      <template v-else>
        <div class="study-top"><button type="button" @click="practicing = false">{{ practiceOrigin === "mistakes" ? "← 返回錯題本" : "← 返回選章" }}</button><b>{{ finished ? '練習完成' : '第 ' + (index + 1) + ' / ' + questions.length + ' 題' }}</b><span>答對 {{ correct }} · 待加強 {{ wrong }}</span></div>
        <div class="bar" role="progressbar" :aria-valuenow="answered" :aria-valuemax="questions.length" aria-valuemin="0" aria-label="已答題數"><span :style="{ width: (answered / Math.max(questions.length, 1) * 100) + '%' }"></span></div>
        <div v-if="finished" class="summary" aria-live="polite">
          <h3>完成本次練習</h3><strong>{{ correct }} / {{ questions.length }} 題 · {{ Math.round(correct / Math.max(questions.length, 1) * 100) }}%</strong>
          <p>答錯 {{ wrong }} 題。可回看題目，或集中重練本次錯題。</p>
          <div class="study-actions"><button type="button" :disabled="!sessionWrong.length" @click="begin(sessionWrong)">重練本次錯題（{{ sessionWrong.length }}）</button><button type="button" @click="practicing = false">{{ practiceOrigin === "mistakes" ? "返回錯題本" : "重新選章" }}</button></div>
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
            <strong class="answer-outcome">{{ picked === current.answer ? '✓ 答對了' : '✕ 答錯了' }}</strong>
            <details :key="'answer-' + current.id" class="nj-answer-details">
              <summary><span>查看正確答案與解析</span><span class="nj-answer-chevron" aria-hidden="true"></span></summary>
              <div class="nj-answer-body">
                <strong>正確答案：{{ letter(current.answer) }}</strong>
                <p v-if="current.reviewNeeded"><strong>解析待補／待核實：</strong>此題原始來源只提供參考答案，未附可供核對的解題理由；請參考最新官方研習資料。本站尚未逐題驗證此題的正確答案。</p>
                <p v-else>{{ current.explanation || '本題暫無詳細解析，請以最新官方教材核對。' }}</p>
                <small v-if="current.referenceUrl">本站整理解析 · 參考 <a :href="current.referenceUrl" target="_blank" rel="noopener noreferrer">PEAK 研習資料第 {{ current.referenceSection }} 節</a>（並非官方試題解答）</small>
                <small v-if="current.pageNumber">教材第 {{ current.pageNumber }} 頁 <span v-if="current.sourceNumber">· 原題 {{ current.sourceNumber }}</span></small>
              </div>
            </details>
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
.shuffle-control { display: flex; justify-content: space-between; align-items: center; gap: 16px; width: 100%; border-top: 1px solid var(--vp-c-divider); padding-top: 14px; }
.shuffle-description { display: flex; flex-direction: column; gap: 2px; }
.shuffle-description strong { font-weight: 650; }
.shuffle-description small { font-size: .8rem; color: var(--vp-c-text-2); }
.study .shuffle-switch { display: inline-flex; align-items: center; justify-content: flex-end; gap: 8px; flex: none; min-height: 44px; padding: 6px 8px; border: 0; background: transparent; }
.switch-track { position: relative; display: inline-block; height: 28px; width: 49px; border-radius: 999px; background: var(--vp-c-divider); transition: background-color .2s ease; }
.switch-thumb { position: absolute; top: 3px; left: 3px; width: 22px; height: 22px; border-radius: 50%; background: #fff; box-shadow: 0 1px 3px #0002; transition: transform .2s ease; }
.shuffle-switch.is-on .switch-track { background: var(--vp-c-brand-1); }
.shuffle-switch.is-on .switch-thumb { transform: translateX(21px); }
.switch-status { width: 2.3em; font-size: .8rem; color: var(--vp-c-text-2); }
.shuffle-switch:focus-visible { outline: 2px solid var(--vp-c-brand-1); outline-offset: 2px; }
@media(prefers-reduced-motion:reduce){ .switch-track, .switch-thumb { transition: none; } }
.wrong-tab-count { display: inline-block; min-width: 1.5em; margin-left: 4px; padding: 1px 5px; font-size: .74rem; background: var(--vp-c-bg-alt); color: var(--vp-c-text-2); border-radius: 999px; }
.bank-tabs button[aria-pressed="true"] .wrong-tab-count { background: #ffffff26; color: inherit; }
.wrong-overview { margin: 17px 0; padding: 16px; border-radius: 12px; background: var(--vp-c-bg-soft); }
.wrong-overview-heading { display: flex; align-items: center; justify-content: space-between; font-size: .88rem; color: var(--vp-c-text-2); }
.wrong-overview-heading strong { color: var(--vp-c-brand-1); font-size: 1.2rem; }
.wrong-chapters { display: flex; gap: 7px; flex-wrap: wrap; margin-top: 12px; }
.wrong-chapters span { border: 1px solid var(--vp-c-divider); padding: 5px 9px; border-radius: 14px; font-size: .78rem; color: var(--vp-c-text-2); background: var(--vp-c-bg); }
.study .wrong-start { width: 100%; min-height: 48px; font-weight: 700; }
.wrong-empty { margin-top: 16px; padding: 24px 12px; text-align: center; border-radius: 12px; background: var(--vp-c-bg-soft); }
.wrong-empty p { color: var(--vp-c-text-2); font-size: .87rem; }
.wrong-clear-confirm { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
.study .danger-outline { color: var(--vp-c-danger-1); border-color: var(--vp-c-danger-1); }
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
.feedback { margin-top: 14px; padding: 12px; background: var(--vp-c-bg-soft); border-radius: 10px; border-left: 3px solid var(--vp-c-brand-1); min-width: 0; }
.feedback .answer-outcome { display: block; color: var(--vp-c-brand-1); font-size: .93rem; margin-bottom: 9px; }
.feedback p { white-space: pre-line; }
.study-nav { margin-top: 16px; }
.summary > strong { color: var(--vp-c-brand-1); font-size: 1.35rem; }
.study-actions { justify-content: flex-start; }
@media(max-width:600px) { .study-head { flex-direction: column; } .study-start .primary { width: 100%; } .study-nav button { padding: 9px; } }
</style>