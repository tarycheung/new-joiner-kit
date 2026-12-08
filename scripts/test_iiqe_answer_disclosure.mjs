import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
const read = path => readFileSync(path, 'utf8')
const files = [
  'QuestionBankView',
  'Paper1Quiz',
  'Paper3Quiz',
  'Paper5Quiz'
]
for (const file of files) {
  const vue = read('docs/.vitepress/theme/components/' + file + '.vue')
  const title = file === 'QuestionBankView' ? 'picked !== undefined' : 'finished'
  assert.ok(vue.includes('v-if="' + title + '"'), file + ': no early disclosure before an answer or submission')
  assert.ok(vue.includes(':key="\'answer-\' + current.id"'), file + ': disclosure must reset per question')
  assert.ok(vue.includes('<summary><span>查看正確答案與解析</span>'), file + ': missing accessible disclosure control')
  assert.ok(vue.includes('class="nj-answer-chevron" aria-hidden="true"'), file + ': missing decorative-only indicator')
  assert.ok(vue.includes('class="nj-answer-body"'), file + ': missing explanation body')
  assert.ok(vue.includes('current.answer'), file + ': answer key must remain accessible after reveal')
  assert.ok(!vue.includes('open class="nj-answer-details"'), file + ': answer must start collapsed')
}
const shared = read('docs/.vitepress/theme/components/QuestionBankView.vue')
assert.ok(shared.includes("picked === current.answer ? '✓ 答對了' : '✕ 答錯了'"),
  'Show correctness without forcing learners to expand long explanations')
for (const paper of [1,3,5]) {
  const exam=read('docs/.vitepress/theme/components/Paper' + paper + 'Quiz.vue')
  assert.ok(exam.includes('<details v-if="finished"'), 'Exam answers must remain hidden until submission (Paper '+paper+')')
}
const css=read('docs/.vitepress/theme/custom.css')
for (const expected of [
  '.vp-doc details.nj-answer-details',
  '.vp-doc details.nj-answer-details > summary:focus-visible',
  'overflow-wrap: anywhere',
  '@media (max-width: 600px)',
  '@media (prefers-reduced-motion: reduce)'
]) assert.ok(css.includes(expected), 'Missing responsive/accessibility style: '+expected)
console.log('IIQE answer disclosures: collapsed per question, exam-safe, keyboard-accessible and responsive (Papers 1/3/5).')
