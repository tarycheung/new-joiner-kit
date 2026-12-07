// Reviewed Paper I must retain the raw source, cover all seven chapters and exclude unsupported answers.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
const raw = JSON.parse(readFileSync('docs/.vitepress/theme/data/company-quiz/paper1.json', 'utf8'))
const reviewed = JSON.parse(readFileSync('docs/.vitepress/theme/data/company-quiz/paper1-curated.json', 'utf8'))
assert.equal(raw.questions.length, 1427, 'Raw bank must remain intact')
assert.equal(reviewed.questions.length, 1400, 'Unexpected reviewed count')
assert.equal(reviewed.edition, raw.edition)
const original = new Map(raw.questions.map(q => [q.id, q]))
const ids = new Set()
for (const q of reviewed.questions) {
  assert.ok(original.has(q.id), 'Invented question ID: '+ q.id)
  assert.ok(!ids.has(q.id), 'Duplicate reviewed ID: '+ q.id)
  ids.add(q.id)
  assert.ok(typeof q.explanation === 'string' && q.explanation.trim().length > 6, 'Missing explanation: '+ q.id)
  assert.ok(!/^\s*(?:4項皆是|以上皆是|全部正確)\s*$/.test(q.explanation), 'Circular explanation: '+q.id)
}
const requiredCounts = [132,263,436,125,89,238,117]
for (let ch=1; ch<=7; ch++) {
  const source = raw.questions.filter(q => q.chapter === ch)
  const selected = reviewed.questions.filter(q => q.chapter === ch)
  assert.equal(selected.length, requiredCounts[ch-1], 'Chapter count changed: '+ch)
  const pages = new Set(selected.map(q => q.pageNumber))
  for (const page of new Set(source.map(q=>q.pageNumber)))
    assert.ok(pages.has(page), 'Coverage lost for chapter '+ch+' source page '+page)
}
assert.ok(!ids.has('123-1068'), 'Ambiguous policyholder / insured question reintroduced')
assert.ok(reviewed.questions.find(q => q.id === '192-753')?.explanation.includes('PEAK'), 'AML reasoning not supplemented')
console.log('PASS reviewed Paper I: 1427 raw → 1400 retained, all seven chapters and textbook page coverage preserved')
