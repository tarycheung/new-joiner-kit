<script setup lang="ts">
import { ref, shallowRef } from 'vue'
import Paper1Quiz from './Paper1Quiz.vue'
import Paper3Quiz from './Paper3Quiz.vue'
import type { PracticeQuestion } from '../data/paper1-questions'

const props = defineProps<{ paper: 1 | 3 }>()
const quiz = props.paper === 1 ? Paper1Quiz : Paper3Quiz
const version = props.paper === 1 ? '卷一 255 版（2025 年 5 月）' : '卷三 510-05 版（2025 年 5 月）'
const questions = shallowRef<PracticeQuestion[]>([])
const busy = ref(false)
const progress = ref('')
const error = ref('')
const skippedCount = ref(0)

async function importFile(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  input.value = ''
  if (!file || busy.value) return
  busy.value = true
  progress.value = '正在讀取 PDF…'
  error.value = ''

  try {
    if (file.size > 10 * 1024 * 1024) throw new Error('請選擇指定版本的原始 PDF（上限 10 MB）。')
    const [{ readCompanyPdf }, { GlobalWorkerOptions }, { default: workerUrl }] = await Promise.all([
      import('../data/company-pdf/import.mjs'),
      import('pdfjs-dist/legacy/build/pdf.mjs'),
      import('pdfjs-dist/legacy/build/pdf.worker.min.mjs?url')
    ])
    GlobalWorkerOptions.workerSrc = workerUrl
    const result = await readCompanyPdf(await file.arrayBuffer(), props.paper, (page: number, total: number) => {
      progress.value = `正在讀取第 ${page}／${total} 頁…`
    })
    if (!result.questions.length) throw new Error('讀取完成，但未能辨識可作答的題目。')
    skippedCount.value = result.skipped.length
    questions.value = result.questions
  } catch (cause) {
    error.value = cause instanceof Error ? cause.message : '無法匯入 PDF，請重新選擇原始檔案。'
  } finally {
    busy.value = false
    progress.value = ''
  }
}

function clearQuestions() {
  questions.value = []
  skippedCount.value = 0
  error.value = ''
}
</script>

<template>
  <div class="company-pdf">
    <p>如你已獲授權並持有<strong>{{ version }}</strong>公司模擬題庫，可選取 PDF 開始練習。檔案、題目及作答只在此分頁處理，關閉分頁後須重新匯入。</p>
    <template v-if="!questions.length">
      <label :for="`company-pdf-${paper}`">選擇公司題庫 PDF</label>
      <input :id="`company-pdf-${paper}`" type="file" accept=".pdf,application/pdf" :disabled="busy" @change="importFile">
    </template>
    <button v-else type="button" class="clear-button" @click="clearQuestions">清除題庫及本次作答</button>
    <p v-if="busy" role="status">{{ progress }}</p>
    <p v-if="error" role="alert">{{ error }}</p>
    <p v-if="skippedCount" role="status">有 {{ skippedCount }} 題因原檔格式未能完整辨識，已跳過。</p>
    <component :is="quiz" v-if="questions.length" :imported-questions="questions" />
  </div>
</template>

<style scoped>
.company-pdf label { display: block; font-weight: 600; margin-bottom: 0.5rem; }
.company-pdf input { width: 100%; max-width: 34rem; }
.company-pdf input::file-selector-button, .clear-button {
  padding: 0.5rem 0.75rem;
  border: 1px solid var(--vp-c-divider);
  border-radius: 0.5rem;
  background: var(--vp-c-bg-soft);
  color: var(--vp-c-text-1);
  cursor: pointer;
}
.company-pdf [role="alert"] { color: var(--vp-c-danger-1); }
</style>
