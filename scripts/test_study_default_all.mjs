import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'

const shared = readFileSync('docs/.vitepress/theme/components/QuestionBankView.vue','utf8')
assert.ok(shared.includes("const amount = ref<number | 'all'>('all')"), 'New study sessions must default to all')
assert.ok(shared.includes('allQuestionsDefaultApplied: true'), 'Saved preference must record the default migration')
assert.ok(shared.includes('migrateAmountDefault = s.allQuestionsDefaultApplied !== true'), 'Upgrade old twenty-question default once')
assert.ok(shared.includes("? s.amount : 'all'"), 'Legacy sessions with no updated preference must switch to all')
assert.ok(shared.includes('if (migrateAmountDefault) save()'), 'Persist migration without discarding practice progress')
assert.ok(shared.includes('<option value="all">全部可用題目</option><option :value="20">20 題</option><option :value="50">50 題</option>'), 'All must be the first selector option and smaller batches remain available')
assert.ok(shared.includes("amount.value === 'all' ? order.length : amount.value"), 'Choosing all must include every eligible question')
for (const paper of [1,3,5]) {
  const component=readFileSync('docs/.vitepress/theme/components/Paper'+paper+'Quiz.vue','utf8')
  assert.ok(component.includes('<QuestionBankView'), 'Paper '+paper+' must reuse shared practice settings')
}
console.log('PASS all three IIQE papers default to every available study question, migrate legacy defaults, and retain manual 20/50 selection')
