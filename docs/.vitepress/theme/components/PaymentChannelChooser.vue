<script setup lang="ts">
import { computed, ref } from 'vue'

type Phase = 'first' | 'renewal'
type Option = { name: string; description: string; note: string; url: string }
const phase = ref<Phase>('first')
const officialElectronic = 'https://www.manulife.com.hk/zh-hk/individual/services/make-a-payment/electronic-payment.html'
const officialSelfService = 'https://www.manulife.com.hk/zh-hk/individual/services/make-a-payment/self-service-payment.html'
const officialInPerson = 'https://www.manulife.com.hk/zh-hk/individual/services/make-a-payment/in-person.html'

const methods = computed<Option[]>(() => phase.value === 'first' ? [
  {
    name: '轉數快 FPS',
    description: '新造投保時，如 ePOS 或正式首期付款指示提供專用 FPS 二維碼，可依指示付款；識別碼方式亦應先確認該筆首期保費適用。',
    note: '公開客戶繳費頁主要描述續期用途；不要使用另一張保單或舊保費通知書的二維碼。',
    url: officialElectronic
  },
  {
    name: '信用卡（新造投保）',
    description: '使用正式 ePOS 或公司核准的新造投保付款功能所提供的信用卡渠道；以當次系統顯示的付款資格、卡種和限額為準。',
    note: '新造投保信用卡付款與銀行網頁「繳費服務」不一定是同一流程。',
    url: officialElectronic
  },
  {
    name: '網上銀行／繳費靈 PPS',
    description: '可按當次正式新造首期付款指示核實渠道、商戶及保單參考號碼後使用；不應因公開一般繳費頁只寫「續期」就一概判斷首期不可用。',
    note: '如 ePOS／公司新造流程未確認接受，先查證，不要直接套用續期繳費操作。',
    url: officialElectronic
  },
  {
    name: '銀行轉帳／電匯',
    description: '宏利公開指引列明可繳首期及續期保費。須使用官方當期收款資料，並按指示提供正確保單編號。',
    note: '留意付款人資格、匯率、銀行費用及入帳時間；一筆付款應對應一張保單。',
    url: officialElectronic
  },
  {
    name: '銀行櫃位現金',
    description: '宏利公開資料列出花旗銀行櫃位現金繳費可用於首期及續期；需符合產品、保單貨幣及最低／最高金額限制。',
    note: '並非任何銀行櫃位均適用，請先核對最新官方服務條件。',
    url: officialInPerson
  },
  {
    name: '支票／銀行匯票',
    description: '官方自助繳費頁列明郵寄支票、匯票或本票可繳付首期及續期保費。',
    note: '注意抬頭、付款人、貨幣、所需證明及實際收訖時間。',
    url: officialSelfService
  },
  {
    name: '其他渠道（ATM／EPS 等）',
    description: '新造投保的實際可用渠道可能與公開客戶續期繳費頁的標示不同；請按 ePOS、正式付款指示或公司最新核准指引確認。',
    note: '未核實時不要承諾可以用作該張保單的首期保費。',
    url: officialSelfService
  }
] : [
  {
    name: '轉數快 FPS',
    description: '使用適用保費通知書／客戶平台的專用二維碼，或依官方指引輸入識別碼及正確保單編號。',
    note: '留意二維碼、識別碼及銀行的個別交易額度。',
    url: officialElectronic
  },
  {
    name: '網上銀行／信用卡繳費',
    description: '在銀行正式繳費服務選擇正確商戶、帳單類別及10位數字保單編號，確認所選渠道及信用卡適用條件。',
    note: '不同銀行的每日轉帳限額及付款服務有所不同。',
    url: officialElectronic
  },
  {
    name: '繳費靈 PPS／ATM',
    description: '依宏利官方 PPS、滙豐／銀通自動櫃員機指引繳付續期保費。',
    note: '須核對付款貨幣、商戶編號、保單編號及銀行限額。',
    url: officialSelfService
  },
  {
    name: '銀行自動轉帳',
    description: '按公司要求設立直接付款授權，確認授權已正式生效後用於適用續期保費。',
    note: '提交申請不代表授權已生效；生效前仍須以其他獲准方式繳費。',
    url: officialElectronic
  },
  {
    name: '銀行轉帳／電匯',
    description: '使用宏利官方當期收款銀行資料，按指示填寫10位數字保單編號。',
    note: '核對實際入帳、保單貨幣及第三方付款限制。',
    url: officialElectronic
  },
  {
    name: '櫃位、支票及其他',
    description: '按官方銀行櫃位、支票、客戶服務中心及便利店指引選擇符合保單和金額限制的續期付款渠道。',
    note: '部分渠道僅適用續期，或有現金限額及指定文件要求。',
    url: officialInPerson
  }
])
</script>

<template>
  <section class="payment-chooser" aria-label="保費付款方式快速查詢">
    <div class="chooser-head">
      <div>
        <strong>先選擇保費階段，再核對實際付款渠道</strong>
        <p>首期與續期可使用多種付款方式；新造 ePOS 付款流程與官網一般客戶繳費頁並不完全相同。</p>
      </div>
      <div class="phase-tabs" role="tablist" aria-label="保費類型">
        <button type="button" role="tab" :aria-selected="phase === 'first'" :class="{ active: phase === 'first' }" @click="phase = 'first'">新造首期</button>
        <button type="button" role="tab" :aria-selected="phase === 'renewal'" :class="{ active: phase === 'renewal' }" @click="phase = 'renewal'">續期保費</button>
      </div>
    </div>
    <p class="stage-hint" role="status">{{ phase === 'first'
      ? '首期請先核對正式 ePOS／投保付款指示。以下渠道並非對所有新造申請一律開放；實際以公司當期安排為準。'
      : '續期請依正式保費通知書、宏利客戶平台及當期官方繳費指引操作。' }}</p>
    <div class="method-list" role="region" aria-live="polite">
      <article v-for="item in methods" :key="item.name" class="method-card">
        <strong>{{ item.name }}</strong>
        <p>{{ item.description }}</p>
        <small>{{ item.note }}</small>
        <a :href="item.url" target="_blank" rel="noopener noreferrer">查看宏利相關公開指引 ↗</a>
      </article>
    </div>
    <p class="warning">銀行自動轉帳一般用於續期安排，不能假設設立授權即可即時支付首期。本頁不展示收款銀行帳號或付款二維碼；請僅從宏利官方網站、ePOS、客戶平台或正式付款通知取得。</p>
  </section>
</template>

<style scoped>
.payment-chooser{border:1px solid var(--vp-c-divider);border-radius:16px;padding:20px;margin:18px 0 26px;background:var(--vp-c-bg)}
.chooser-head{display:flex;justify-content:space-between;gap:16px;align-items:flex-start;flex-wrap:wrap}
.chooser-head strong{font-size:16px}
.chooser-head p{color:var(--vp-c-text-2);font-size:13px;margin:6px 0 0}
.phase-tabs{display:flex;gap:6px;background:var(--vp-c-bg-soft);border-radius:12px;padding:4px;flex-shrink:0}
.phase-tabs button{border:0;background:transparent;color:var(--vp-c-text-2);border-radius:9px;padding:9px 14px;font-weight:600;cursor:pointer}
.phase-tabs button.active{color:var(--vp-c-brand-1);background:var(--vp-c-bg);box-shadow:0 1px 4px #00000016}
.phase-tabs button:focus-visible{outline:2px solid var(--vp-c-brand-1);outline-offset:2px}
.stage-hint{margin:14px 0 0;color:var(--vp-c-text-2);background:var(--vp-c-bg-soft);border-left:3px solid var(--vp-c-brand-1);padding:10px 12px;font-size:13px;line-height:1.65}
.method-list{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:12px;margin-top:16px}
.method-card{padding:16px;border-radius:12px;background:var(--vp-c-bg-soft);display:flex;flex-direction:column;gap:7px}
.method-card strong{font-size:15px}
.method-card p{font-size:13px;line-height:1.65;margin:0;color:var(--vp-c-text-2)}
.method-card small{font-size:12px;color:var(--vp-c-text-3);line-height:1.55}
.method-card a{font-size:13px;font-weight:600;margin-top:auto;padding-top:6px;color:var(--vp-c-brand-1)}
.warning{font-size:12px;color:var(--vp-c-text-2);margin:14px 0 0;line-height:1.65}
@media(max-width:620px){.payment-chooser{padding:15px}.phase-tabs{width:100%}.phase-tabs button{flex:1}.method-list{grid-template-columns:1fr}}
</style>
