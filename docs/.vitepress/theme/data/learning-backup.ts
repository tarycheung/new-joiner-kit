// Private, browser-only learning-data backup. Whitelist prevents exporting
// other website localStorage keys or data from unrelated applications.
export const BACKUP_FORMAT = 'new-joiner-kit-learning-backup'
export const BACKUP_VERSION = 1

const FIXED_KEYS = new Set([
  'nj-90-day-plan-progress-v1',
  'nj-first-client-simulator-v1',
  'nj-fna-first-meeting-v1',
  'nj-objection-roleplay-v1',
  'nj-service-roleplay-v1',
  'nj-mentor-review-v1',
  'new-joiner-paper1-mock-v1',
  'new-joiner-paper3-mock-v1',
  'new-joiner-paper5-mock-v1'
])

export interface LocalLearningStore {
  readonly length: number
  key(index: number): string | null
  getItem(key: string): string | null
  setItem(key: string, value: string): void
  removeItem(key: string): void
}
export type BackupData = {
  format: typeof BACKUP_FORMAT
  version: 1
  exportedAt: string
  records: Record<string, string>
}
export type BackupResult = { imported: number; skipped: number; total: number }

export const isLearningKey = (key: string): boolean =>
  FIXED_KEYS.has(key) || /^new-joiner-paper[135]-company-[A-Za-z0-9._-]{1,64}$/.test(key)

function isObject(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}
function isValidStoredRecord(value: string): boolean {
  if (!value || value.length > 180_000) return false
  try { return isObject(JSON.parse(value)) } catch { return false }
}

// Do not export arbitrary keys; no customer names, emails or account credentials
// are requested by this component. Users must still treat the JSON as private.
export function createLearningBackup(store: LocalLearningStore, now = new Date()): BackupData {
  const records: Record<string, string> = Object.create(null)
  for (let i = 0; i < store.length; i++) {
    const key = store.key(i)
    if (!key || !isLearningKey(key)) continue
    const value = store.getItem(key)
    if (value !== null && isValidStoredRecord(value)) records[key] = value
  }
  return { format: BACKUP_FORMAT, version: BACKUP_VERSION, exportedAt: now.toISOString(), records }
}

export function parseLearningBackup(text: string): BackupData {
  if (!text || text.length > 1_000_000) throw new Error('檔案為空或超過 1MB 的備份大小上限')
  let parsed: unknown
  try { parsed = JSON.parse(text) } catch { throw new Error('不是有效的 JSON 備份檔案') }
  if (!isObject(parsed) || parsed.format !== BACKUP_FORMAT || parsed.version !== BACKUP_VERSION ||
    typeof parsed.exportedAt !== 'string' || !Number.isFinite(Date.parse(parsed.exportedAt)) ||
    !isObject(parsed.records)) throw new Error('不是此網站支援的學習進度備份格式')
  const entries = Object.entries(parsed.records)
  if (entries.length > 40) throw new Error('備份記錄數量不合理')
  for (const [key, value] of entries) {
    if (!isLearningKey(key) || typeof value !== 'string' || !isValidStoredRecord(value)) {
      throw new Error('備份包含不符合此版本的學習資料')
    }
  }
  return parsed as BackupData
}

// Default behavior: never overwrite an existing state. Explicit overwrite
// mode is the only way to replace progress and the UI confirms it first.
// Roll back writes if any storage operation throws, rather than partially restore.
export function restoreLearningBackup(
  store: LocalLearningStore, backup: BackupData, overwrite = false
): BackupResult {
  const records = Object.entries(backup.records)
  const written: Array<{ key: string; previous: string | null }> = []
  let skipped = 0
  try {
    for (const [key, value] of records) {
      if (!isLearningKey(key) || !isValidStoredRecord(value)) throw new Error('備份包含不支援的資料')
      const previous = store.getItem(key)
      if (previous !== null && !overwrite) { skipped++; continue }
      store.setItem(key, value)
      written.push({ key, previous })
    }
  } catch {
    for (const { key, previous } of written.reverse()) {
      try {
        if (previous === null) store.removeItem(key)
        else store.setItem(key, previous)
      } catch { /* best effort when browser quota or storage access is blocked */ }
    }
    throw new Error('寫入本機進度失敗；已嘗試還原之前的狀態')
  }
  return { imported: written.length, skipped, total: records.length }
}
