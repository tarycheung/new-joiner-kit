<script setup lang="ts">
import { computed, ref } from 'vue'

type Phase = 'first' | 'renewal'
type Channel = {
  name: string
  stage: 'both' | 'first' | 'renewal' | 'conditional'
  description: string
  note: string
  url: string
}
const phase = ref<Phase>('first')
const electronic = 'https://www.manulife.com.hk/zh-hk/individual/services/make-a-payment/electronic-payment.html'
const selfService = 'https://www.manulife.com.hk/zh-hk/individual/services/make-a-payment/self-service-payment.html'
const inPerson = 'https://www.manulife.com.hk/zh-hk/individual/services/make-a-payment/in-person.html'

// Eligibility reconciled with the September 2026 company payment guidance.
// This public-facing summary intentionally excludes non-public account details,
// staff-only instructions and internal documents. Always reconfirm current rules.
const channels: Channel[] = [
  { name:'轉數快 FPS（二維碼／識別碼）', stage:'both',
    description:'首期及續期均可使用。首期可按適用的新造 ePOS 付款頁面掃描專用二維碼；亦可按正式指引使用識別碼。', 
    note:'只使用獲核准的二維碼／識別碼，確認收款人、保單編號、付款貨幣及銀行限額。',
    url:electronic },
  { name:'銀行轉帳／海外電匯', stage:'both',
    description:'首期及續期均可使用香港銀行轉帳或符合規定的海外電匯。',
    note:'每筆付款對應一張保單，按官方當期收款資料填寫正確保單編號；須符合付款人資格。',
    url:electronic },
  { name:'網上銀行（銀行帳戶繳費）', stage:'both',
    description:'首期及續期均可使用銀行的正式繳費服務。',
    note:'注意指定商戶、帳單類別、保單編號、限額和處理時間；部分產品不適用。',
    url:electronic },
  { name:'繳費靈 PPS', stage:'both',
    description:'首期及續期均可使用，按正式繳費服務輸入商戶及保單資料。',
    note:'留意銀行限額及截數時間；部分產品不適用。',
    url:electronic },
  { name:'銀通／滙豐自動櫃員機 ATM', stage:'both',
    description:'首期及續期均可透過適用的香港 ATM 繳費服務付款。',
    note:'按指定銀行與機種要求操作；部分產品不適用。',
    url:selfService },
  { name:'滙豐電話理財', stage:'both',
    description:'首期及續期均可透過適用的滙豐電話理財繳費服務付款。',
    note:'確認正確商戶及保單號碼；留意銀行限額、截數時間及產品限制。',
    url:selfService },
  { name:'支票／匯票／銀行本票', stage:'both',
    description:'首期及續期均可使用，須符合有關幣種、付款人身分及票據要求。',
    note:'按正式通知核對抬頭、保單編號、付款憑證及收妥時間。',
    url:selfService },
  { name:'現金／指定繳費處', stage:'both',
    description:'首期及續期均有指定現金繳費渠道，須符合地點、付款貨幣及現金限額。',
    note:'不要假設任何銀行分行或服務櫃位均可收款，請核對最新官方安排。',
    url:inPerson },
  { name:'易辦事 EPS（指定繳費處）', stage:'both',
    description:'首期及續期均有指定的 EPS 繳費安排。',
    note:'須到合資格繳費地點，依當期身份核驗與服務時間要求辦理。',
    url:inPerson },
  { name:'花旗銀行櫃位現金繳費', stage:'both',
    description:'符合條件的港元或美元保單，首期及續期均可使用指定花旗銀行櫃位現金繳費。',
    note:'適用保單、繳費貨幣及最低／最高金額均有限制，請先核實。',
    url:inPerson },
  { name:'Visa／Mastercard（直接授權付款）', stage:'first',
    description:'一般適用於合資格的新造首期保費；直接信用卡授權付款不等同銀行網上帳單繳費。',
    note:'有金額、產品及用途限制。特殊續期等付款安排須另行獲公司確認，不能視為一般可用。',
    url:electronic },
  { name:'銀聯卡 CUP（指定情況）', stage:'first',
    description:'只適用於符合指定客戶、產品及交易條件的新造首期保費。',
    note:'並非所有首期保費都接受銀聯卡，亦非一般續期繳費渠道。',
    url:inPerson },
  { name:'銀行網上信用卡繳費', stage:'conditional',
    description:'與直接 Visa／Mastercard 授權付款不同；須按照相關銀行的帳單繳費服務及公司付款指引核對首期／續期資格。',
    note:'不要把不同信用卡付款安排的限制混為一談。',
    url:electronic },
  { name:'便利店（指定條碼繳費）', stage:'renewal',
    description:'指定便利店繳費渠道一般只適用於符合條件的續期保費。',
    note:'首期不適用；需符合保費通知書條碼及付款金額限制。',
    url:inPerson },
  { name:'銀行自動轉帳 DDA', stage:'renewal',
    description:'用於適用續期保費的直接付款授權安排。',
    note:'首期不適用。必須確認授權已生效，不能以已申請代替已付款。',
    url:electronic }
]
const visible = computed(() => channels.filter(c =>
  phase.value === 'first'
    ? (c.stage === 'both' || c.stage === 'first' || c.stage === 'conditional')
    : (c.stage === 'both' || c.stage === 'renewal' || c.stage === 'conditional')
))
const stageLabel = (c: Channel) => c.stage === 'conditional' ? '依渠道核對' :
  c.stage === 'both' ? '首期及續期' : c.stage === 'first' ? '首期為主' : '只供續期'
</script>

<template>
  <section class="payment-chooser" aria-label="保費付款方式快速查詢">
    <div class="chooser-head">
      <div>
        <strong>首期與續期付款方式</strong>
        <p>大部分常用渠道均可繳付首期及續期保費；個別方式有特定用途及產品限制。</p>
      </div>
      <div class="phase-tabs" role="tablist" aria-label="保費類型">
        <button type="button" role="tab" :aria-selected="phase === 'first'" :class="{ active: phase === 'first' }" @click="phase = 'first'">新造首期</button>
        <button type="button" role="tab" :aria-selected="phase === 'renewal'" :class="{ active: phase === 'renewal' }" @click="phase = 'renewal'">續期保費</button>
      </div>
    </div>
    <p class="stage-hint" role="status">{{ phase === 'first'
      ? '以下為首期一般適用或需核對的繳費渠道；請依當次 ePOS、正式付款通知及公司最新指引確認。'
      : '以下為續期一般適用或需核對的繳費渠道；請依當期正式保費通知及公司最新指引確認。' }}</p>
    <div class="method-list" role="region" aria-live="polite">
      <article v-for="item in visible" :key="item.name" class="method-card">
        <div class="method-head">
          <strong>{{ item.name }}</strong>
          <small class="stage-label">{{ stageLabel(item) }}</small>
        </div>
        <p>{{ item.description }}</p>
        <small>{{ item.note }}</small>
        <a :href="item.url" target="_blank" rel="noopener noreferrer">宏利公開繳費指引 ↗</a>
      </article>
    </div>
    <p class="warning">本頁為公開培訓摘要，宏利一般客戶網頁與新造投保繳費流程可能分別顯示不同的適用範圍；最新公司政策及正式付款安排優先。不可使用未確認收款人資料、非正式二維碼或未經批准的第三方付款。</p>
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
.method-head{display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between}
.method-card strong{font-size:15px}
.stage-label{font-size:11px;background:var(--vp-c-bg);border:1px solid var(--vp-c-divider);border-radius:999px;padding:2px 8px;white-space:nowrap;color:var(--vp-c-text-2)}
.method-card p{font-size:13px;line-height:1.65;margin:0;color:var(--vp-c-text-2)}
.method-card small{font-size:12px;color:var(--vp-c-text-3);line-height:1.55}
.method-card a{font-size:13px;font-weight:600;margin-top:auto;padding-top:6px;color:var(--vp-c-brand-1)}
.warning{font-size:12px;color:var(--vp-c-text-2);margin:14px 0 0;line-height:1.65}
@media(max-width:620px){.payment-chooser{padding:15px}.phase-tabs{width:100%}.phase-tabs button{flex:1}.method-list{grid-template-columns:1fr}}
</style>
