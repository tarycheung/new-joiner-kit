<script setup lang="ts">
import { computed, ref } from 'vue'

type Phase = 'first' | 'renewal'
type Option = { name: string; description: string; note: string; url: string }
const phase = ref<Phase>('renewal')
const officialMethods = 'https://www.manulife.com.hk/zh-hk/individual/services/make-a-payment.html'
const officialElectronic = 'https://www.manulife.com.hk/zh-hk/individual/services/make-a-payment/electronic-payment.html'

const methods = computed<Option[]>(() => phase.value === 'first' ? [
  {
    name: '銀行電匯',
    description: '官方公開指引列有首期及續期保費安排；先按正式通知核對保單、付款資格及收款銀行資料。',
    note: '一筆轉帳只對應一張保單；不得使用未經批准的第三方代付。',
    url: officialElectronic
  },
  {
    name: '其他首期付款安排',
    description: '不能直接套用續期保費的轉數快、PPS 或網銀指引；請先核對最新官方付款方式及適用條件。',
    note: '正式繳費通知及宏利最新規定優先。',
    url: officialMethods
  }
] : [
  {
    name: '轉數快 FPS',
    description: '可使用正式通知／客戶平台提供的專用二維碼，或按官網指示使用 FPS 識別碼及保單編號。',
    note: '二維碼及識別碼有不同上限，亦受銀行限額約束。',
    url: officialElectronic
  },
  {
    name: '網上銀行／繳費靈 PPS',
    description: '於銀行或 PPS 正式渠道選擇正確商戶和賬單類別，填寫10位數字保單編號。',
    note: '適用付款幣種、手續費及額度，以最新官方頁面為準。',
    url: officialElectronic
  },
  {
    name: '自動轉帳／銀行電匯',
    description: '自動轉帳須先確認授權已生效；電匯須使用宏利官方最新收款資料。',
    note: '同時核對付款人身分、截止日期及實際入帳情況。',
    url: officialElectronic
  }
])
</script>

<template>
  <section class="payment-chooser" aria-label="保費付款方式快速查詢">
    <div class="chooser-head">
      <div>
        <strong>先確認保費類型，再選擇付款方式</strong>
        <p>此處為公開指引摘要，不代替正式繳費通知；請勿將續期渠道直接用於首期。</p>
      </div>
      <div class="phase-tabs" role="tablist" aria-label="保費類型">
        <button type="button" role="tab" :aria-selected="phase === 'first'" :class="{ active: phase === 'first' }" @click="phase = 'first'">新造首期</button>
        <button type="button" role="tab" :aria-selected="phase === 'renewal'" :class="{ active: phase === 'renewal' }" @click="phase = 'renewal'">續期保費</button>
      </div>
    </div>
    <div class="method-list" role="region" aria-live="polite">
      <article v-for="item in methods" :key="item.name" class="method-card">
        <strong>{{ item.name }}</strong>
        <p>{{ item.description }}</p>
        <small>{{ item.note }}</small>
        <a :href="item.url" target="_blank" rel="noopener noreferrer">查看宏利官方指引 ↗</a>
      </article>
    </div>
    <p class="warning">不展示收款銀行帳號或付款二維碼，請僅從宏利官方網站、客戶平台或正式繳費通知取得。</p>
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
.method-list{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:12px;margin-top:16px}
.method-card{padding:16px;border-radius:12px;background:var(--vp-c-bg-soft);display:flex;flex-direction:column;gap:7px}
.method-card strong{font-size:15px}
.method-card p{font-size:13px;line-height:1.65;margin:0;color:var(--vp-c-text-2)}
.method-card small{font-size:12px;color:var(--vp-c-text-3);line-height:1.55}
.method-card a{font-size:13px;font-weight:600;margin-top:auto;padding-top:6px;color:var(--vp-c-brand-1)}
.warning{font-size:12px;color:var(--vp-c-text-2);margin:14px 0 0}
@media(max-width:620px){.payment-chooser{padding:15px}.phase-tabs{width:100%}.phase-tabs button{flex:1}.method-list{grid-template-columns:1fr}}
</style>
