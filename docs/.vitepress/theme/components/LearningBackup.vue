<script setup lang="ts">
import { ref, computed } from 'vue'
import {
  createLearningBackup, parseLearningBackup, restoreLearningBackup,
  type BackupData
} from '../data/learning-backup'

const fileInput = ref<HTMLInputElement | null>(null)
const prepared = ref<BackupData | null>(null)
const overwrite = ref(false)
const message = ref('')
const error = ref('')
const busy = ref(false)
const count = computed(() => prepared.value ? Object.keys(prepared.value.records).length : 0)
const exportedDate = computed(() => {
  if (!prepared.value) return ''
  return new Date(prepared.value.exportedAt).toLocaleString('zh-HK', { timeZone: 'Asia/Hong_Kong' })
})

function exportBackup() {
  message.value = ''; error.value = ''
  try {
    const backup = createLearningBackup(window.localStorage)
    const num = Object.keys(backup.records).length
    if (!num) { message.value = '目前沒有可匯出的學習紀錄。先到90天計劃開始勾選任務。'; return }
    const content = JSON.stringify(backup, null, 2)
    const blob = new Blob([content], { type: 'application/json;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'new-joiner-learning-' + new Date().toISOString().slice(0, 10) + '.json'
    document.body.appendChild(link)
    link.click()
    link.remove()
    window.setTimeout(() => URL.revokeObjectURL(url), 2000)
    message.value = '已準備 ' + num + ' 組學習記錄供下載。請自行妥善保管備份檔。'
  } catch {
    error.value = '無法讀取本機進度或建立下載檔案，請使用可儲存資料的瀏覽器。'
  }
}
async function prepareImport(event: Event) {
  message.value = ''; error.value = ''; prepared.value = null; overwrite.value = false
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return
  if (file.size > 1_000_000) { error.value = '備份檔不得超過1MB'; input.value = ''; return }
  busy.value = true
  try {
    prepared.value = parseLearningBackup(await file.text())
  } catch (err) {
    error.value = err instanceof Error ? err.message : '備份格式無效'
  } finally {
    busy.value = false
    input.value = ''
  }
}
function restoreConfirmed() {
  if (!prepared.value) return
  message.value = ''; error.value = ''
  try {
    const result = restoreLearningBackup(window.localStorage, prepared.value, overwrite.value)
    prepared.value = null
    overwrite.value = false
    message.value = '還原完成：寫入 ' + result.imported + ' 組、略過 ' + result.skipped +
      ' 組原有記錄。Dashboard 會重新讀取資料。'
    window.dispatchEvent(new Event('storage'))
  } catch (err) {
    error.value = err instanceof Error ? err.message : '還原失敗'
  }
}
</script>

<template>
  <section class="nj-backup" aria-labelledby="nj-backup-title">
    <div class="nj-backup-head">
      <div>
        <span class="nj-backup-eyebrow">LOCAL-FIRST · LEARNING BACKUP</span>
        <h3 id="nj-backup-title">備份我的學習進度</h3>
        <p>換手機或瀏覽器前，先匯出進度；新裝置可選擇還原。</p>
      </div>
      <span class="nj-backup-mark" aria-hidden="true">↧</span>
    </div>
    <div class="nj-backup-actions">
      <button type="button" class="nj-backup-primary" @click="exportBackup">下載學習進度 JSON</button>
      <button type="button" class="nj-backup-outline" @click="fileInput?.click()">選擇備份檔還原</button>
      <input ref="fileInput" class="nj-backup-file" type="file" accept=".json,application/json"
        aria-label="選擇 New Joiner Kit 學習進度 JSON 備份" @change="prepareImport"/>
    </div>
    <div v-if="busy" class="nj-backup-status" role="status">正在驗證備份格式…</div>
    <div v-if="prepared" class="nj-backup-review">
      <strong>確認還原備份</strong>
      <p>備份時間（香港）：{{ exportedDate }}，包含 {{ count }} 組學習記錄。</p>
      <label class="nj-toggle-label nj-backup-overwrite">
        <input v-model="overwrite" class="nj-toggle" type="checkbox" role="switch"
          aria-label="覆蓋這個瀏覽器已有的學習記錄"/>
        <span class="nj-toggle-copy"><strong>覆蓋這個瀏覽器已有的學習記錄</strong>
          <small class="nj-backup-toggle-state" :class="{active:overwrite}">{{ overwrite ? '已開啟覆蓋' : '已關閉覆蓋（安全模式）' }}</small>
        </span>
      </label>
      <small>{{ overwrite ? '注意：相同模組的現有進度會被備份檔取代，請先匯出目前進度。' : '安全模式：保留現有進度，只補入尚未存在的模組記錄。' }}</small>
      <div class="nj-backup-confirm">
        <button type="button" class="nj-backup-primary" @click="restoreConfirmed">確認還原</button>
        <button type="button" class="nj-backup-outline" @click="prepared = null">取消</button>
      </div>
    </div>
    <p v-if="message" class="nj-backup-status" role="status">{{ message }}</p>
    <p v-if="error" class="nj-backup-error" role="alert">{{ error }}</p>
    <p class="nj-backup-note">僅匯出此網站已知的90天任務、題庫練習、角色扮演和主管學習記錄；不會上傳至伺服器，也不會擷取其他網站的資料。備份檔可能包含學習狀態，請勿公開分享或放入真實客戶資料。還原並非官方考核或持牌資格證明。</p>
  </section>
</template>

<style scoped>
.nj-backup{border:1px solid var(--vp-c-divider);background:var(--vp-c-bg-soft);border-radius:var(--nj-radius-lg,16px);padding:23px;margin:25px 0}
.nj-backup-head{display:flex;align-items:flex-start;justify-content:space-between;gap:14px}
.nj-backup-eyebrow{font-size:10px;letter-spacing:.1em;font-weight:800;color:var(--vp-c-brand-1)}
.nj-backup h3{font-size:20px;border:0;margin:7px 0;padding:0}
.nj-backup-head p{font-size:13px;color:var(--vp-c-text-2);margin:0;line-height:1.7}
.nj-backup-mark{width:40px;height:40px;border-radius:12px;background:var(--vp-c-brand-soft);color:var(--vp-c-brand-1);font-size:26px;display:grid;place-items:center}
.nj-backup-actions,.nj-backup-confirm{display:flex;flex-wrap:wrap;gap:10px;margin-top:16px}
button{border-radius:10px;cursor:pointer;padding:10px 14px;min-height:42px;font-size:13px;font-weight:700}
.nj-backup-primary{background:var(--vp-c-brand-1);color:var(--vp-c-bg);border:1px solid var(--vp-c-brand-1)}
.nj-backup-outline{background:var(--vp-c-bg);color:var(--vp-c-brand-1);border:1px solid var(--vp-c-brand-1)}
button:focus-visible,input:focus-visible{outline:3px solid var(--vp-c-brand-1);outline-offset:3px}
.nj-backup-file{position:absolute;width:1px;height:1px;opacity:0;pointer-events:none}
.nj-backup-review{background:var(--vp-c-bg);border:1px solid var(--vp-c-divider);border-radius:11px;padding:15px;margin-top:16px}
.nj-backup-review strong{font-size:14px}
.nj-backup-review p{font-size:13px;margin:6px 0}
.nj-backup-review label{display:flex;align-items:center;gap:9px;font-size:13px;margin:10px 0}
.nj-backup-overwrite{padding:12px;border:1px solid var(--vp-c-divider);border-radius:10px;background:var(--vp-c-bg-soft)}
.nj-backup-overwrite .nj-toggle{--nj-switch-on:var(--vp-c-warning-1,#bb7c13)}
.nj-backup-toggle-state{font-size:12px;color:var(--vp-c-text-2)}
.nj-backup-toggle-state.active{color:var(--vp-c-warning-1,#bb7c13);font-weight:700}
.nj-backup-review small{display:block;color:var(--vp-c-text-2);font-size:12px}
.nj-backup-status,.nj-backup-error{border-radius:8px;padding:10px 12px;font-size:12px;line-height:1.7;margin:12px 0 0}
.nj-backup-status{background:var(--vp-c-brand-soft);color:var(--vp-c-text-1)}
.nj-backup-error{background:var(--vp-c-danger-soft);color:var(--vp-c-danger-1)}
.nj-backup-note{font-size:11px;line-height:1.75;margin:13px 0 0;color:var(--vp-c-text-2)}
@media(max-width:600px){.nj-backup{padding:17px}.nj-backup-actions{flex-direction:column}.nj-backup-actions button{width:100%}.nj-backup-head{align-items:center}}
</style>
