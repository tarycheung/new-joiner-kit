import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
const read=p=>readFileSync(p,'utf8')
const context={};runInNewContext(read('docs/public/data/offer-rates.js'),context)
const {lookupBase,D,hkDate}=context.NJ_OFFER_RATES
for(const id of ['gs','family'])for(const [amount,d1,d2] of D[id].rates[5]){
 const o=lookupBase(id,'USD',5,amount,'2027-01-01')
 assert.equal(o.status,'matched');assert.equal(o.d1,d1);assert.equal(o.d2,d2)
}
assert.equal(lookupBase('gs','USD',5,4999,'2026-12-07').status,'below')
assert.equal(lookupBase('gs','HKD',5,500000,'2026-12-07').status,'unsupported')
assert.equal(lookupBase('family','USD',10,500000,'2026-12-07').status,'unsupported')
assert.equal(lookupBase('gs','USD',5,500000,'2026-12-08').status,'matched')
assert.equal(lookupBase('gs','USD',5,500000,'2026-12-16').status,'stale')
assert.equal(lookupBase('gs','USD',5,500000,'2026-12-16').d2,lookupBase('gs','USD',5,500000,'2026-12-08').d2)
assert.equal(lookupBase('gs','USD',5,500000,'2027-01-01').status,'matched')
assert.equal(lookupBase('gs','USD',5,500000,'2027-01-01').d2,20)
assert.equal(lookupBase('gs','USD',5,100000,'2027-01-01').d2,18)
assert.equal(lookupBase('gs','USD',5,99999,'2027-01-01').d2,13)
assert.equal(lookupBase('gs','USD',5,150000,'2027-01-01').d2,20)
for(const id of ['life','lifeP'])for(const [term,amount,pct] of [[5,29999,6],[5,30000,9],[10,29999,9],[10,30000,15]])assert.equal(lookupBase(id,'USD',term,amount,'2027-01-01').d2,pct,'Life official PDF tier')
assert.equal(lookupBase('gs','USD',5,100000,'2027-04-01').status,'inactive')
assert.equal(lookupBase('gs','USD',5,100000,'2027-04-01').d2,18)
assert.equal(context.NJ_OFFER_RATES.advance.gs[5],5);assert.equal(context.NJ_OFFER_RATES.advance.gs.bundle5,0.5);
assert.equal(hkDate(new Date('2026-12-07T16:00:00Z')),'2026-12-08')
for(const id of ['premium-calculator','combo-calculator','proposal-generator'])assert.ok(read('docs/public/tools/'+id+'/index.html').includes('/data/offer-rates.js'))
assert.ok(read('docs/public/tools/proposal-generator/app.mjs').includes('validateManualOffer()'))
const proposal=read('docs/public/tools/proposal-generator/app.mjs')
assert.ok(!proposal.includes("throw Error('請先核對正式優惠條款"),'Old confirmation hard-stop cannot return')
assert.ok(proposal.includes('只在生成頁提示'))
const premium=read('docs/public/tools/premium-calculator/index.html')
assert.ok(!premium.includes('暫停試算及JPG'));assert.ok(!premium.includes('2026 年第四季度'));assert.ok(premium.includes('ADVANCE.gs[5]'));assert.ok(premium.includes('2027/03/31'));assert.ok(premium.includes('2027/06/30'))
assert.ok(!premium.includes('if(!offerEnabled(today))'))
const combo=read('docs/public/tools/combo-calculator/index.html')
assert.ok(!combo.includes("throw Error('優惠未生效或已到期')"))
assert.ok(!combo.includes('if(!d||!active(d,date)'))
console.log('PASS: confirmed Q1 source date, soft warnings, no JPG date-age blocking across three tools')
