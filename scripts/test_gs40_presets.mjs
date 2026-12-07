import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import {parseRows,calculate} from '../docs/public/tools/proposal-generator/proposal-engine.mjs'
const registry=JSON.parse(readFileSync('docs/public/tools/proposal-generator/proposal-presets.json','utf8'))
const ctx={};runInNewContext(readFileSync('docs/public/data/offer-rates.js','utf8'),ctx)
const hash=rows=>rows.flatMap(r=>[r.year,r.withdraw,r.guaranteed,r.bonus,r.total]).reduce((h,v)=>(h*131+v)%1000000007,0)
for(const [premium,d2,g,c,gh,ch] of [[50000,6,958588,363313,184653940,225508623],[100000,8,1917175,726626,400520676,190378205]]){
 const p=registry.items.find(p=>p.id==='gs-usd-'+premium/1000+'k-5y-age40')
 assert.ok(p);assert.equal(p.age,40);assert.equal(p.gender,'女');assert.equal(p.term,5);assert.equal(p.currency,'USD')
 const offer=ctx.NJ_OFFER_RATES.lookupBase('gs','USD',5,premium,'2026-12-07')
 assert.equal(p.promotion.d1,offer.d1);assert.equal(p.promotion.d2,offer.d2);assert.equal(offer.d2,d2)
 for(const [k,last,h] of [['growth',g,gh],['cashflow',c,ch]]){
  const rows=parseRows(p.variants[k]);assert.equal(rows.length,80);assert.equal(hash(rows),h)
  for(const r of rows)assert.equal(r.withdraw,k==='cashflow'&&r.year>=6&&r.year<=25?premium*0.3:0)
  const x=calculate(rows,{premium,term:5,d1:8,d2})
  assert.equal(x.rows[24].total,last);assert.equal(x.rows[24].cumulative,k==='cashflow'?premium*6:0)
 }
}
assert.equal(new Set(registry.items.map(p=>p.id)).size,registry.items.length)
console.log('PASS: two additional 40-year-old GS presets, 320 source rows, source checksums, discounts and withdrawals')
