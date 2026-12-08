import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { build } from 'esbuild'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'

const read = path => readFileSync(path, 'utf8')
for (const file of ['QuestionBankView','Paper1Quiz','Paper3Quiz','Paper5Quiz']) {
  const vue=read('docs/.vitepress/theme/components/'+file+'.vue')
  assert.ok(vue.includes('import { formatExplanation }'), file+': missing display-only OCR wrap cleanup')
  assert.ok(vue.includes('formatExplanation(current.explanation)') ||
    (['QuestionBankView','Paper1Quiz'].includes(file) && vue.includes('formatExplanation(displayExplanationForQuestion(current,')),
    file+': explanation must pass through the existing OCR normalizer')
  assert.ok(vue.includes('class="nj-answer-content"') || vue.includes('nj-answer-content"'),
    file+': full width answer block missing')
  assert.ok(!vue.includes('查看正確答案與解析'),file+': retired click-to-expand interaction still appears')
  assert.ok(!vue.includes('nj-answer-details'),file+': retired answer disclosure still used')
}
const study=read('docs/.vitepress/theme/components/QuestionBankView.vue')
assert.ok(study.includes('v-if="picked !== undefined"'), 'Study answer must appear immediately after selecting an option')
assert.ok(study.includes("picked === current.answer ? '✓ 答對了' : '✕ 答錯了'"), 'Correct/wrong answer outcome missing')
for (const paper of [1,3,5]) {
  const exam=read('docs/.vitepress/theme/components/Paper'+paper+'Quiz.vue')
  assert.ok(exam.includes('<div v-if="finished" class="paper'+paper+'-explain nj-answer-content">'),
    'Exam answers must be visible immediately after submission, not before')
}
const css=read('docs/.vitepress/theme/custom.css')
assert.ok(css.includes('.vp-doc .nj-answer-content .nj-answer-text'), 'Missing normalized-paragraph CSS')
assert.ok(!css.includes('details.nj-answer-details'), 'Obsolete disclosure CSS remains')
assert.ok(css.includes('@media (max-width: 600px)'), 'Mobile style missing')

const dir=mkdtempSync(join(tmpdir(),'iiqe-wrap-'))
try {
  const out=join(dir,'fmt.mjs')
  await build({entryPoints:['docs/.vitepress/theme/data/format-explanation.ts'],outfile:out,
    bundle:true,platform:'node',format:'esm',logLevel:'warning'})
  const { formatExplanation }=await import(pathToFileURL(out).href)
  assert.equal(formatExplanation('基本風險和投機風險一般情況下不可保；\n有多種風險管理方法，而保險只是其中一種；\n風險定義為不確定性'),
    '基本風險和投機風險一般情況下不可保；有多種風險管理方法，而保險只是其中一種；風險定義為不確定性。')
  assert.equal(formatExplanation('第一段\n跨行\n\n第二段\n跨行'),'第一段跨行。\n\n第二段跨行。')
  assert.equal(formatExplanation('其中包括：\n1他們正在承保\n2所保危險'),'其中包括：\n1他們正在承保\n2所保危險')
  assert.equal(formatExplanation('中文\r\n換行'),'中文換行。')
  assert.equal(formatExplanation('債 務人、生意合夥人、關鍵人物身等\n債主身故不會令債仔的有財務損失，故沒有可保\n權益'),
    '債務人、生意合夥人、關鍵人物身等債主身故不會令債仔的有財務損失，故沒有可保權益。')
  const edited=JSON.parse(read('docs/.vitepress/theme/data/company-quiz/paper3-curated.json'))
    .questions.find(q=>q.id==='10-74')
  assert.equal(edited.answer,1,'Editorial punctuation changes must never change answer B')
  assert.equal(edited.pageNumber,10)
  assert.equal(edited.sourceNumber,48)
  assert.ok(edited.explanation.includes('債權人身故'))
  assert.ok(edited.explanation.endsWith('。'))
  assert.ok(!/[\u3400-\u9fff] +[\u3400-\u9fff]/u.test(edited.explanation))
  console.log('PASS: explanations display without extra clicks; OCR spaces, sentence endings and proofread Paper 3 item verified.')
} finally { rmSync(dir,{recursive:true,force:true}) }
