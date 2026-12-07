import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const component=readFileSync('docs/.vitepress/theme/components/PaymentChannelChooser.vue','utf8')
const guide=readFileSync('docs/policy-management.md','utf8')
const first=component.split("phase.value === 'first' ? [")[1]?.split("] : [")[0]
const renewal=component.split("] : [")[1]?.split("]\n)",1)[0]
assert.ok(first && renewal,'Both first and renewal channel lists must exist')
for(const method of ['轉數快 FPS','信用卡（新造投保）','網上銀行／繳費靈 PPS','銀行轉帳／電匯','銀行櫃位現金','支票／銀行匯票']){
  assert.ok(first.includes("name: '"+method+"'"),'First premium is missing '+method)
}
for(const method of ['轉數快 FPS','網上銀行／信用卡繳費','繳費靈 PPS／ATM','銀行自動轉帳']){
  assert.ok(renewal.includes("name: '"+method+"'"),'Renewal is missing '+method)
}
assert.ok(component.includes("const phase = ref<Phase>('first')"),'First premium is the default')
assert.ok(first.includes('正式首期付款指示') && first.includes('ePOS'),'First premium must link eligibility to an approved payment flow')
assert.ok(!first.includes('不能直接套用續期保費的轉數快、PPS 或網銀指引'),'Retired exclusion must not reappear')
assert.ok(guide.includes('新造首期不是只可使用電匯'),'The corrected eligibility statement must remain')
assert.ok(guide.includes('宏利對外一般電子繳費頁部分渠道標示「續期保費」'),'Public and new-business eligibility must remain distinct')
assert.ok(guide.includes('銀行自動轉帳') && guide.includes('不能當作即時首期付款'),'Direct-debit timing must remain explicit')
for(const url of ['electronic-payment.html','self-service-payment.html','in-person.html']){
 assert.ok(component.includes(url),'Missing official reference '+url)
}
console.log('Payment channel checks passed: new-business/ePOS versus public renewal routes, source qualifiers and first-premium choices.')
