import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { build } from 'esbuild'

const dir = mkdtempSync(join(tmpdir(), 'nj-backup-test-'))
try {
  await build({
    entryPoints: ['docs/.vitepress/theme/data/learning-backup.ts'],
    outfile: join(dir, 'backup.mjs'), bundle: true, platform: 'node', format: 'esm'
  })
  const { createLearningBackup, parseLearningBackup, restoreLearningBackup, isLearningKey } =
    await import(pathToFileURL(join(dir, 'backup.mjs')).href)
  const makeStore = (initial = {}) => {
    const map = new Map(Object.entries(initial))
    return {
      get length() { return map.size },
      key(i) { return [...map.keys()][i] ?? null },
      getItem(k) { return map.get(k) ?? null },
      setItem(k, v) { map.set(k, v) },
      removeItem(k) { map.delete(k) },
      map
    }
  }
  const keys = [
    'nj-90-day-plan-progress-v1', 'nj-mentor-review-v1',
    'new-joiner-paper1-mock-v1', 'new-joiner-paper3-company-510-05',
    'new-joiner-paper5-company-ML-P5-2025-01'
  ]
  for (const key of keys) assert.equal(isLearningKey(key), true, key)
  for (const key of ['user_email', 'nj-user-profile', 'auth_token',
    'new-joiner-paper4-company-abc', 'new-joiner-paper1-company-../../etc']) {
    assert.equal(isLearningKey(key), false, key)
  }
  const source = makeStore({
    'nj-90-day-plan-progress-v1': JSON.stringify({ checked: { w1t1: true }, startDate: '2026-12-06' }),
    'new-joiner-paper5-company-ML-P5-2025-01': JSON.stringify({ finished: true, answers: { q1: 2 } }),
    'auth_token': JSON.stringify({ token: 'must-not-export' }),
    'bad_state': '{',
    'nj-mentor-review-v1': '{' // invalid progress should not be included
  })
  const backup = createLearningBackup(source, new Date('2026-12-06T00:00:00.000Z'))
  assert.equal(Object.keys(backup.records).length, 2)
  assert.ok(!JSON.stringify(backup).includes('must-not-export'))
  assert.equal(backup.version, 1)
  const text = JSON.stringify(backup)
  assert.equal(parseLearningBackup(text).format, 'new-joiner-kit-learning-backup')
  const destination = makeStore({
    'nj-90-day-plan-progress-v1': JSON.stringify({ checked: { w1t2: true } })
  })
  const copied = restoreLearningBackup(destination, parseLearningBackup(text))
  assert.deepEqual(copied, { imported: 1, skipped: 1, total: 2 })
  assert.deepEqual(JSON.parse(destination.getItem('nj-90-day-plan-progress-v1')), { checked: { w1t2: true } })
  assert.ok(destination.getItem('new-joiner-paper5-company-ML-P5-2025-01'))
  const replaced = restoreLearningBackup(destination, parseLearningBackup(text), true)
  assert.deepEqual(replaced, { imported: 2, skipped: 0, total: 2 })
  assert.equal(JSON.parse(destination.getItem('nj-90-day-plan-progress-v1')).checked.w1t1, true)
  assert.throws(() => parseLearningBackup('{}'), /備份格式/)
  assert.throws(() => parseLearningBackup('{oops'), /JSON/)
  assert.throws(() => parseLearningBackup(JSON.stringify({ ...backup, version: 2 })), /備份格式/)
  assert.throws(() => parseLearningBackup(JSON.stringify({
    ...backup, records: { unauthorized: '{}' }
  })), /不符合/)
  assert.throws(() => parseLearningBackup(JSON.stringify({
    ...backup, records: { 'nj-90-day-plan-progress-v1': '[]' }
  })), /不符合/)
  const rollback = makeStore()
  let calls = 0
  const originalSet = rollback.setItem
  rollback.setItem = (k, v) => { if (++calls === 2) throw new Error('quota'); originalSet(k, v) }
  assert.throws(() => restoreLearningBackup(rollback, parseLearningBackup(text), true), /寫入本機/)
  assert.equal(rollback.length, 0, 'Do not leave a partial restore after quota failure')
  console.log('Verified safe learning export/import: key whitelist, exact backup format, no-overwrite default, explicit overwrite, validation and rollback.')
} finally { rmSync(dir, { recursive: true, force: true }) }
