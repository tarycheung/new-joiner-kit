import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
const read=p=>readFileSync(p,'utf8')
const context={};runInNewContext(read('docs/public/data/offer-rates.js'),context)
const {lookupBase,D,hkDate}=context.NJ_OFFER_RATES
for(const id of ['gs','family'])for(const [amount,d1,d2] of D[id].rates[5]){
 const o=lookupBase(id,'USD',5,amount,'2026-12-07')
 assert.equal(o.status,'matched');assert.equal(o.d1,d1);assert.equal(o.d2,d2)
}
assert.equal(lookupBase('gs','USD',5,4999,'2026-12-07').status,'below')
assert.equal(lookupBase('gs','HKD',5,500000,'2026-12-07').status,'unsupported')
assert.equal(lookupBase('family','USD',10,500000,'2026-12-07').status,'unsupported')
assert.equal(lookupBase('gs','USD',5,500000,'2026-12-08').status,'stale')
assert.equal(lookupBase('gs','USD',5,500000,'2027-01-01').d2,0)
assert.equal(hkDate(new Date('2026-12-07T16:00:00Z')),'2026-12-08')
for(const id of ['premium-calculator','combo-calculator','proposal-generator'])assert.ok(read('docs/public/tools/'+id+'/index.html').includes('/data/offer-rates.js'))
assert.ok(read('docs/public/tools/proposal-generator/app.mjs').includes('validateManualOffer()'))
console.log('PASS: shared tiers, term and currency matching, review and expiry guards, three consumers')
