import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const component=readFileSync('docs/.vitepress/theme/components/PaymentChannelChooser.vue','utf8')
const guide=readFileSync('docs/policy-management.md','utf8')
const channels=component.split('const channels: Channel[] = [')[1]?.split('\n]')[0]
assert.ok(channels,'Payment channel catalog must exist')
function assertChannel(name,stage){
 const escaped=name.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')
 const pattern=new RegExp('name:\\s*\\x27'+escaped+'\\x27,\\s*stage:\\s*\\x27'+stage+'\\x27')
 assert.ok(pattern.test(channels),'Missing channel or wrong eligibility: '+name+' ('+stage+')')
}
for(const name of [
 '轉數快 FPS（二維碼／識別碼）','銀行轉帳／海外電匯','網上銀行（銀行帳戶繳費）',
 '繳費靈 PPS','銀通／滙豐自動櫃員機 ATM','滙豐電話理財','支票／匯票／銀行本票',
 '現金／指定繳費處','易辦事 EPS（指定繳費處）','花旗銀行櫃位現金繳費'
])assertChannel(name,'both')
assertChannel('Visa／Mastercard（直接授權付款）','first')
assertChannel('銀聯卡 CUP（指定情況）','first')
assertChannel('銀行網上信用卡繳費','conditional')
assertChannel('便利店（指定條碼繳費）','renewal')
assertChannel('銀行自動轉帳 DDA','renewal')
assert.ok(component.includes("const phase = ref<Phase>('first')"),'First premium remains default')
assert.ok(component.includes("phase.value === 'first'") && component.includes("c.stage === 'renewal'"),'Phase switch must filter channels')
assert.ok(guide.includes('大部分常用付款方式同時適用於首期和續期保費'),'Page must not restrict initial premium to transfer only')
assert.ok(guide.includes('銀行網上繳費時選用信用卡'),'Bank online credit card and direct authorization must differ')
assert.ok(guide.includes('便利店則只適用於符合條件的續期保費'),'Convenience store cannot be presented as initial premium')
assert.ok(guide.includes('銀行自動轉帳 DDA 則只適用於續期保費'),'DDA cannot be presented as initial premium')
assert.ok(guide.includes('實際採用哪一天的匯率須按付款渠道的正式規則判斷'),'Rate date must be channel-specific')
for(const url of ['electronic-payment.html','self-service-payment.html','in-person.html']) {
 assert.ok(component.includes(url),'Official reference missing: '+url)
}
assert.ok(!component.includes('銀行帳戶號碼') && !guide.includes('505094588'), 'Do not expose internal-only bank account instructions')
assert.ok(!guide.includes('僅供內部傳閱') && !guide.includes('202609.pdf'), 'Do not publish internal PDF')
console.log('Verified first/renewal eligibility across 15 channels, card distinctions, exclusions and source safety.')
