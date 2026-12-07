import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const file = 'docs/.vitepress/theme/components/QuestionBankView.vue'
const shared = readFileSync(file, 'utf8')
assert.ok(shared.includes("const mode = ref<'exam' | 'study' | 'mistakes'>"), 'Mistakes is an independent view')
assert.ok(shared.includes("const wrongQuestions = computed(() => props.questions.filter(q => wrongBank.value.includes(q.id)))"), 'Reuse saved mistake IDs')
assert.ok(shared.includes('role="switch"') && shared.includes(':aria-checked="random"'), 'Shuffle must use an accessible toggle switch')
assert.ok(shared.includes("@click=\"random = !random\""), 'Shuffle switch must update shuffle preference')
assert.ok(!shared.includes('type="checkbox"'), 'Traditional checkboxes should no longer appear')
assert.ok(!shared.includes('wrongOnly'), 'Legacy wrong-only filter must not be used')
assert.ok(shared.includes('開始重練全部錯題') && shared.includes('beginWrongPractice'), 'Mistake book needs one-click practice')
assert.ok(shared.includes('begin(wrongQuestions.value.map(q => q.id))'), 'Mistake review must practice only saved wrong questions')
assert.ok(shared.includes("practiceOrigin: practiceOrigin.value"), 'Remember origin while resuming')
assert.ok(shared.includes("practiceOrigin.value = s.practiceOrigin === 'mistakes' ? 'mistakes' : 'study'"), 'Restore prior practice origin')
assert.ok(shared.includes("v-if=\"ids.length && practiceOrigin === 'study'\""), 'Normal resume must not appear for mistake practice')
assert.ok(shared.includes("v-if=\"ids.length && practiceOrigin === 'mistakes'\""), 'Mistake resume belongs in mistake book')
assert.ok(shared.includes('confirmClearWrong = true') && shared.includes('clearWrongBook'), 'Clear requires confirmation')
assert.ok(shared.includes('const wrongChapterCounts = computed'), 'Mistake book must display chapter counts')
assert.ok(shared.includes("if (i === current.value.answer) wrongBank.value = wrongBank.value.filter(x => x !== id)"), 'Correct retry clears mistake')
assert.ok(shared.includes("const amount = ref<number | 'all'>('all')"), 'All questions remains the default')
for (const paper of [1,3,5]) {
 const parent=readFileSync('docs/.vitepress/theme/components/Paper'+paper+'Quiz.vue', 'utf8')
 assert.ok(parent.includes('<QuestionBankView'), 'Paper '+paper+' must inherit shared UX')
}
console.log('PASS IIQE Papers I/III/V: separate mistake book, one-click retry, toggle shuffle, saved progress, all-question default')
