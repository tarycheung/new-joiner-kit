<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import { MANULIFE_RATE_URL, parseOfficialHtml, validRate, premiumHkd, type PremiumRate } from '../data/premium-exchange'

const usdInput = ref('10000')
const manualRateInput = ref('')
const rate = ref<PremiumRate | null>(null)
const source = ref<'official-live' | 'published-cache' | 'manual' | 'none'>('none')
const loading = ref(false)
const message = ref('正在確認官方保費匯率…')
const requestAt = ref('')
const reviewed = ref(false)
const manualAcknowledged = ref(false)
const manualEffectiveDate = ref('')
let dayTimer: ReturnType<typeof setInterval> | undefined
const amount = computed(() => {
  const n = Number(usdInput.value.replace(/,/g, ''))
  return usdInput.value.trim() !== '' && Number.isFinite(n) && n >= 0 ? n : null
})
const usdRate = computed(() => source.value === 'manual' ? Number(manualRateInput.value) : rate.value?.usdToHkd)
const validManual = computed(() => /^\d+(?:\.\d{1,6})?$/.test(manualRateInput.value) && Number(manualRateInput.value) > 6 && Number(manualRateInput.value) < 10)
const verifiedConversion = computed(() => source.value === 'manual'
  ? reviewed.value && validManual.value && manualAcknowledged.value && manualEffectiveDate.value !== ''
  : (source.value === 'published-cache' || source.value === 'official-live') && !!rate.value)
// A historical figure can illustrate the calculation, but is never a payment quotation.
const historicalEstimate = computed(() => source.value !== 'manual' && !!rate.value && !isToday.value)
const converted = computed(() => amount.value === null || !usdRate.value || !verifiedConversion.value
  ? null : premiumHkd(amount.value, usdRate.value))
const hkToday = () => {
  const parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Hong_Kong', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date())
  const date = Object.fromEntries(parts.map(x => [x.type, x.value]))
  return date.year + '-' + date.month + '-' + date.day
}
const clockDay = ref(hkToday())
const isToday = computed(() => rate.value?.effectiveDate === clockDay.value)
const rateStatus = computed(() => source.value === 'manual'
  ? (reviewed.value ? '已核對輸入資料（非網站自動驗證）' : '等待手動核實')
  : !rate.value ? '未取得可核實資料' : isToday.value ? '今日日期快照／仍須付款前核對' : '歷史匯率・僅供示例，不可用於付款')
watch([manualRateInput, manualEffectiveDate, manualAcknowledged], () => { reviewed.value = false })
const money = (n: number) => n.toLocaleString('en-HK', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
const timestamp = (s: string) => new Date(s).toLocaleString('zh-HK', { timeZone: 'Asia/Hong_Kong', hour12: false })

async function loadRate() {
  if (loading.value) return
  loading.value = true
  rate.value = null
  source.value = 'none'
  reviewed.value = false
  manualAcknowledged.value = false
  message.value = '正在檢查最近可核實的保費匯率…'
  try {
    // Show the most recent date-labelled snapshot promptly, rather than leaving
    // the premium conversion blank while the official site blocks cross-site fetch.
    const response = await fetch('/data/premium-exchange-rate.json?_=' + Date.now(), {
      cache: 'no-store', signal: AbortSignal.timeout(5000)
    })
    if (response.ok) {
      const snapshot = await response.json()
      if (validRate(snapshot) && source.value !== 'manual') {
        rate.value = snapshot
        source.value = 'published-cache'
        message.value = snapshot.verification === 'user-screenshot'
          ? '根據宏利官方頁面截圖核實的日期匯率；不是成功的即時連線。'
          : '已載入官方匯率資料快照，正在嘗試核對最新版本。'
      }
    }
  } catch { /* No verified snapshot on the public site. */ }
  let issue = ''
  try {
    // Each opening and refresh tries the official page, never a market FX provider.
    const res = await fetch(MANULIFE_RATE_URL + '?_=' + Date.now(), {
      cache: 'no-store', mode: 'cors', signal: AbortSignal.timeout(5000)
    })
    if (!res.ok) throw new Error('HTTP ' + res.status)
    const extracted = parseOfficialHtml(await res.text())
    if (extracted && source.value !== 'manual') {
      rate.value = extracted
      source.value = 'official-live'
      message.value = '已從官方頁面重新讀取 USD→HKD 保費匯率；請核對其適用日期。'
      loading.value = false
      return
    }
    issue = '官方頁面的匯率表暫未能自動辨識'
  } catch {
    issue = '官方網站限制跨網站讀取或暫時無法連線'
  }
  if (source.value === 'manual') { loading.value = false; return }
  if (rate.value) {
    message.value = (rate.value.verification === 'user-screenshot'
      ? '使用已核對的官方截圖匯率'
      : '使用上次擷取的官方匯率快照') +
      (isToday.value ? '（日期為今日）' : '（非今日，請勿當作最新）') +
      '；' + issue + '。' + (isToday.value ? '僅供估算。' : '歷史匯率只供教學試算，不能用作付款依據。') + '請開啟官方來源核實。'
  } else {
    message.value = issue + '。請開啟宏利官方頁面核對後手動輸入匯率。'
  }
  loading.value = false
}
function chooseManual() {
  rate.value = null
  source.value = 'manual'
  reviewed.value = false
  manualAcknowledged.value = false
  manualEffectiveDate.value = ''
  message.value = '手動模式：請開啟宏利官方保費匯率頁，核對 USD→HKD 數值及頁面日期；本站不會自動驗證手動數據。'
}
function confirmManual() {
  if (!validManual.value || !manualAcknowledged.value || !/^20\d{2}-\d{2}-\d{2}$/.test(manualEffectiveDate.value) ||
      manualEffectiveDate.value > clockDay.value) return
  source.value = 'manual'
  reviewed.value = true
  message.value = '已按你確認的宏利官方日期與匯率進行手動參考試算；本站未能自動驗證，實際付款以公司正式通知為準。'
}
onMounted(() => {
  void loadRate()
  dayTimer = setInterval(() => { clockDay.value = hkToday() }, 60_000)
})
onUnmounted(() => { if (dayTimer) clearInterval(dayTimer) })
</script>

<template>
  <section class="premium-tool" aria-label="美元保費兌港幣計算器">
    <div class="tool-head"><div>
      <h2>美元保費 → 港幣計算器</h2>
      <p>輸入美元保費，自動換算港幣供付款前參考。</p>
    </div>
      <button type="button" class="refresh-btn" :disabled="loading" @click="loadRate">
        {{ loading ? '正在更新…' : '↻ 重新提取匯率' }}
      </button>
    </div>
    <div class="input-grid">
      <label>美元保費（USD）
        <input v-model="usdInput" type="text" inputmode="decimal" autocomplete="off" placeholder="例如 10000" aria-label="美元保費金額"/>
      </label>
      <div class="exchange-rate">
        <span>USD → HKD 保費匯率</span>
        <small class="rate-indicator" :class="{ old: historicalEstimate || !verifiedConversion }">資料狀態：{{ rateStatus }}</small>
        <strong>{{ source === 'manual' && validManual ? Number(manualRateInput).toFixed(4) : rate ? rate.usdToHkd.toFixed(4) : '尚未取得' }}</strong>
        <small v-if="rate">官方匯率更新日期：{{ rate.effectiveDate }} <span v-if="!isToday" class="old">（非今日）</span></small>
        <small v-if="source === 'manual'">手動輸入，未經自動驗證</small>
      </div>
    </div>
    <div class="result" :class="{ 'historical-result': historicalEstimate }" aria-live="polite">
      <span>{{ historicalEstimate ? '歷史匯率教學試算（HKD）・不可用作付款' : '港幣參考金額（HKD）' }}</span>
      <strong>{{ converted === null ? '—' : 'HK$ ' + money(converted) }}</strong>
      <small v-if="converted !== null">USD {{ amount === null ? '' : money(amount) }} × {{ usdRate }}<template v-if="historicalEstimate"> · 依 {{ rate?.effectiveDate }} 歷史數據，非今日實際匯率</template></small>
      <small v-else-if="rate && !isToday">這是歷史數據，不可作付款依據。請核對最新官方匯率。</small>
      <small v-else-if="source === 'manual' && !reviewed">請核對官方匯率和日期，並將核對開關設為「已核對」後才能試算。</small>
      <small v-else>待取得當日可核實 USD/HKD 匯率與有效美元保費後顯示。</small>
    </div>
    <p v-if="historicalEstimate" class="historical-warning" role="alert">⚠ 目前使用 {{ rate?.effectiveDate }} 的歷史匯率，只供了解換算方式；實際付款前必須使用宏利最新官方匯率及正式付款通知。你亦可在下方手動輸入已核對的官方匯率。</p>
    <p class="status" role="status">{{ message }}</p>
    <p v-if="rate" class="meta">資料記錄時間（香港）：{{ timestamp(rate.retrievedAt) }}；{{ source === 'official-live' ? '官方網站即時提取' : rate.verification === 'user-screenshot' ? '官方網站截圖核對（非即時連線）' : '已核實的官方網站快照（非即時連線）' }}。</p>
    <div class="manual">
      <button type="button" class="manual-toggle" @click="chooseManual">無法讀取？手動輸入官方匯率</button>
      <div v-if="source === 'manual'" class="manual-input">
        <label>1 USD = <input v-model="manualRateInput" inputmode="decimal" type="text" autocomplete="off" placeholder="請填入官方 USD/HKD 匯率"/> HKD</label>
        <label>官方頁面所載日期<input v-model="manualEffectiveDate" type="date" :max="clockDay" aria-label="官方匯率頁所載日期"/></label>
        <label class="manual-confirm nj-toggle-label">
          <input v-model="manualAcknowledged" class="nj-toggle" type="checkbox" role="switch"
            aria-label="已核對宏利官方匯率及日期"/>
          <span class="manual-confirm-text">我已在宏利官方頁面核對數值及日期，明白這不是網站自動驗證。
            <small :class="{confirmed:manualAcknowledged}">{{ manualAcknowledged ? '已核對' : '未核對' }}</small>
          </span>
        </label>
        <button type="button" :disabled="!validManual || !manualAcknowledged || !manualEffectiveDate || manualEffectiveDate > clockDay" @click="confirmManual">使用此匯率計算</button>
      </div>
    </div>
    <p class="footnote">此工具不會向第三方傳送保費或客戶資料，亦不會把一般銀行即期匯率當成保費匯率。最終適用匯率依宏利收訖款項日期及正式確認為準；請勿僅憑本計算值安排付款。</p>
    <p><a :href="MANULIFE_RATE_URL" target="_blank" rel="noopener noreferrer">查看宏利官方保費付款匯率 ↗</a></p>
  </section>
</template>

<style scoped>
.premium-tool{border:1px solid var(--vp-c-divider);border-radius:16px;padding:24px;margin:24px 0;background:var(--vp-c-bg)}
.tool-head{display:flex;align-items:flex-start;gap:16px;justify-content:space-between;flex-wrap:wrap}
.tool-head h2{border:0;margin:0 0 7px;padding:0;font-size:22px}
.tool-head p{margin:0;color:var(--vp-c-text-2);font-size:14px}
button{cursor:pointer;border:1px solid var(--vp-c-divider);border-radius:9px;padding:10px 14px;background:var(--vp-c-bg-soft);color:var(--vp-c-text-1);font-weight:600}
button:disabled{opacity:.55;cursor:not-allowed}.refresh-btn{border-color:var(--vp-c-brand-1);color:var(--vp-c-brand-1)}
.input-grid{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-top:24px}.input-grid label{font-weight:600;display:flex;flex-direction:column;gap:8px}
input:not(.nj-toggle){font:inherit;border:1px solid var(--vp-c-divider);border-radius:8px;background:var(--vp-c-bg);color:var(--vp-c-text-1);padding:12px;min-width:0;width:100%}
.exchange-rate{background:var(--vp-c-bg-soft);border-radius:10px;padding:12px 16px;display:flex;flex-direction:column;gap:5px}.exchange-rate span{font-size:13px;color:var(--vp-c-text-2)}.exchange-rate strong{font-size:22px}.exchange-rate small,.result small{font-size:12px;color:var(--vp-c-text-2)}.old{color:var(--vp-c-danger-1)}
.result{background:var(--vp-c-bg-soft);border-radius:12px;padding:20px;margin-top:18px;display:flex;flex-direction:column;gap:6px}.result>span{font-size:13px;color:var(--vp-c-text-2)}.result strong{font-size:clamp(26px,5vw,36px);overflow-wrap:anywhere;color:var(--vp-c-brand-1)}
.status{font-size:14px;line-height:1.65;margin:17px 0 8px}.historical-result{border:1px solid var(--vp-c-warning-1)}.historical-result strong{color:var(--vp-c-text-1)}.historical-warning{background:var(--vp-c-bg-soft);border-left:3px solid var(--vp-c-warning-1);padding:10px 12px;font-size:13px;line-height:1.65;margin-top:14px}.meta,.footnote{font-size:12px;color:var(--vp-c-text-2);line-height:1.7}
.manual{margin:16px 0}.manual-toggle{font-size:13px}.manual-input{display:flex;gap:12px;align-items:center;flex-wrap:wrap;margin-top:10px}.manual-input label{display:flex;align-items:center;gap:8px;font-size:13px}.manual-input input[type="text"]{width:140px;padding:8px}.manual-input input[type="date"]{width:164px;padding:8px}.manual-input .manual-confirm{width:100%;display:flex;align-items:flex-start;line-height:1.6}.manual-input .manual-confirm input.nj-toggle{flex:0 0 48px;width:48px;height:28px;margin:0}
.manual-confirm-text{display:flex;min-width:0;flex-direction:column;gap:4px}
.manual-confirm-text small{font-size:12px;color:var(--vp-c-text-3)}
.manual-confirm-text small.confirmed{color:var(--vp-c-brand-1);font-weight:700}.rate-indicator{font-weight:700;color:var(--vp-c-brand-1)}.rate-indicator.old{color:var(--vp-c-danger-1)}
@media(max-width:620px){.input-grid{grid-template-columns:1fr}.premium-tool{padding:16px}.refresh-btn{width:100%}}
</style>
