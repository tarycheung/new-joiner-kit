// Verify source-shard aggregation, exact duplicate removal, conflicts and quiz shape.
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { build } from 'esbuild'

const tmp = mkdtempSync(join(tmpdir(), 'p5-bank-'))
try {
  await build({
    entryPoints: ['docs/.vitepress/theme/data/company-quiz/paper5.ts'],
    outfile: join(tmp, 'bank.mjs'), bundle: true, platform: 'node', format: 'esm',
    logLevel: 'warning'
  })
  const { default: bank, mergeAudit: audit } = await import(pathToFileURL(join(tmp, 'bank.mjs')).href)
  assert.equal(bank.edition, 'ML-P5-2025-01', 'Preserve existing learner record key')
  assert.equal(audit.imported, 1610)
  assert.equal(audit.excludedMalformed, 12)
  assert.equal(audit.duplicatesRemoved, 121)
  assert.equal(audit.answerConflictGroups, 0)
  assert.equal(audit.available, 1477)
  assert.equal(bank.questions.length, audit.available)
  const norm = s => String(s).normalize('NFKC')
    .replace(/[\\s\\u200b\\u200c\\u200d\\u3000，。！？：；、「」『』（）()《》·•_\\-—–]/g, '')
    .toLowerCase()
  const ids = new Set()
  const exact = new Set()
  const chapters = new Set()
  for (const q of bank.questions) {
    assert.ok(q.id && !ids.has(q.id), 'Question IDs must be unique: ' + q.id)
    ids.add(q.id)
    assert.ok(Number.isInteger(q.chapter) && q.chapter >= 1 && q.chapter <= 5)
    chapters.add(q.chapter)
    assert.ok(q.question && q.question.trim().length >= 8)
    assert.equal(q.options.length, 4, q.id)
    assert.ok(q.options.every(x => x.trim().length >= 2), q.id)
    assert.ok(Number.isInteger(q.answer) && q.answer >= 0 && q.answer < 4, q.id)
    const key = norm(q.question) + '|' +
      q.options.map(norm).sort().join('|') + '|' + norm(q.options[q.answer])
    assert.ok(!exact.has(key), 'Duplicate question + options + correct answer: ' + q.id)
    exact.add(key)
  }
  assert.equal(chapters.size, 5)
  console.log('Verified unified Paper V company bank:', audit)
} finally {
  rmSync(tmp, { recursive: true, force: true })
}
