<script setup lang="ts">
import { computed, ref } from 'vue'
import type { PracticeQuestion } from '../data/paper1-questions'

const props = defineProps<{
  questions: PracticeQuestion[]
  chapters: string[]
  inExam: boolean
}>()
const mode = ref<'exam' | 'study'>('exam')
const chapter = ref(1)
const position = ref(0)
const chapterQuestions = computed(() => props.questions.filter(q => q.chapter === chapter.value))
const current = computed(() => chapterQuestions.value[position.value])
const letter = (index: number) => String.fromCharCode(65 + index)
</script>

<template>
  <section class="bank-view">
    <div v-if="!inExam" class="view-modes" role="group" aria-label="題庫模式">
      <button type="button" :aria-pressed="mode === 'exam'" @click="mode = 'exam'">線上模擬</button>
      <button type="button" :aria-pressed="mode === 'study'" @click="mode = 'study'">即時背題</button>
    </div>
    <div v-show="mode === 'exam'"><slot /></div>
    <div v-if="mode === 'study' && current" class="study">
      <div class="study-selects">
        <label>章節
          <select v-model.number="chapter" @change="position = 0">
            <option v-for="(name, i) in chapters" :key="name" :value="i + 1">第 {{ i + 1 }} 章 · {{ name }}</option>
          </select>
        </label>
        <label>選題
          <select v-model.number="position">
            <option v-for="(q, i) in chapterQuestions" :key="q.id" :value="i">第 {{ i + 1 }} 題{{ q.sourceNumber ? ' · 原題 ' + q.sourceNumber : '' }}</option>
          </select>
        </label>
      </div>
      <div aria-live="polite" class="study-question">
        <span>本章 {{ position + 1 }} / {{ chapterQuestions.length }}</span>
        <h3>{{ current.question }}</h3>
        <ol aria-label="選項">
          <li v-for="(choice, i) in current.options" :key="i" :class="{ correct: i === current.answer }">
            <b>{{ letter(i) }}</b><span>{{ choice }}</span><strong v-if="i === current.answer">正確</strong>
          </li>
        </ol>
        <div class="study-answer">
          <strong>正確答案 {{ letter(current.answer) }}</strong>
          <p>{{ current.explanation }}</p>
          <small v-if="current.pageNumber">教材第 {{ current.pageNumber }} 頁 · 原題 {{ current.sourceNumber }}</small>
        </div>
      </div>
      <div class="study-nav">
        <button type="button" :disabled="position === 0" @click="position--">上一題</button>
        <button type="button" :disabled="position + 1 === chapterQuestions.length" @click="position++">下一題</button>
      </div>
    </div>
  </section>
</template>

<style scoped>
.view-modes, .study-nav { display: flex; gap: .5rem; flex-wrap: wrap; }
.view-modes { margin: 1rem 0; }
.bank-view button, .study select { border: 1px solid var(--vp-c-divider); border-radius: 8px; padding: .45rem .85rem; color: var(--vp-c-text-1); background: var(--vp-c-bg); }
.view-modes button[aria-pressed="true"] { background: var(--vp-c-brand-1); border-color: var(--vp-c-brand-1); color: var(--vp-c-white); }
.study { border: 1px solid var(--vp-c-divider); border-radius: 12px; padding: clamp(1rem, 3vw, 1.5rem); }
.study-selects { display: flex; gap: .75rem; flex-wrap: wrap; margin-bottom: 1.25rem; }
.study-selects label { display: grid; gap: .3rem; max-width: 100%; font-size: .9rem; }
.study select { min-width: 0; max-width: 100%; }
.study-question > span, .study-answer small { color: var(--vp-c-text-2); font-size: .85rem; }
.study-question h3 { margin: .5rem 0 1rem; }
.study-question h3, .study-question li span, .study-answer p { white-space: pre-line; overflow-wrap: anywhere; }
.study-question ol { padding: 0; list-style: none; }
.study-question li { display: flex; gap: .65rem; align-items: baseline; padding: .5rem .75rem; border-radius: 6px; }
.study-question li.correct { background: var(--vp-c-brand-soft); }
.study-question li strong { flex-shrink: 0; color: var(--vp-c-brand-1); font-size: .85rem; }
.study-answer { border-top: 1px solid var(--vp-c-divider); margin-top: 1rem; padding-top: .75rem; }
.study-answer p { margin: .35rem 0; }
.study-nav { justify-content: space-between; margin-top: 1rem; }
.study-nav button:disabled { opacity: .45; cursor: default; }
</style>
