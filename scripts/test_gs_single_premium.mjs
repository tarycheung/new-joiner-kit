import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
const read=path=>readFileSync(path,'utf8')
const path='docs/public/data/gs-single-illustration-20260920.json'
const data=JSON.parse(read(path))
assert.equal(data.id,'gs-single-100k-35m-20260920')
assert.equal(data.premium,100000)
assert.equal(data.term,1)
assert.equal(data.currency,'USD')
assert.equal(data.age,35)
assert.equal(data.gender,'男')
assert.equal(data.sourceDate,'2026-09-20')
assert.equal(data.validUntil,'2026-10-19')
assert.equal(data.sourceDiscount.percent,3)
assert.equal(data.sourceDiscount.discountedPremium,97000)
assert.equal(data.sourceDiscount.status,'historical-not-current')
assert.equal(data.sourceDiscount.currentVerified,false)
assert.equal(data.rows.length,85)
for(let i=0;i<data.rows.length;i++){
 const [year,guaranteed,bonus,total]=data.rows[i]
 assert.equal(year,i+1)
 assert.ok([guaranteed,bonus,total].every(n=>Number.isInteger(n)&&n>=0))
 assert.ok(Math.abs(guaranteed+bonus-total)<=2,'Year '+year+' has an invalid guarantee/bonus sum')
}
assert.deepEqual(data.rows[0],[1,50000,10000,60000])
assert.deepEqual(data.rows[24],[25,105210,336697,441907])
assert.deepEqual(data.rows[29],[30,110031,522408,632439])
assert.deepEqual(data.rows[84],[85,155194,20965912,21121106])
const ctx={}
runInNewContext(read('docs/public/data/offer-rates.js'),ctx)
const rate=ctx.NJ_OFFER_RATES.singlePremiumReferences.gs
assert.equal(rate.verifiedCurrent,false)
assert.equal(rate.status,'historical-example-only')
assert.equal(rate.discountPercent,3)
assert.equal(rate.paymentTerm,1)
assert.equal(rate.illustrationExpiry,'2026-10-19')
assert.ok(!ctx.NJ_OFFER_RATES.D.gs.rates[1],'GS current 5-year promotions must not silently accept single pay')
const lookup=ctx.NJ_OFFER_RATES.lookupBase
for(const [premium,expected] of [[100000,3],[999999,3],[1000000,3.5],[2999999,3.5],[3000000,4]]){
  const quote=lookup('gs','USD',0,premium,'2026-12-31')
  assert.equal(quote.d1,expected,'Incorrect GS single-premium tier at '+premium)
  assert.equal(quote.d2,0)
}
assert.equal(lookup('gs','USD',0,100000,'2027-01-01').status,'matched',
  'Q1 rate is now confirmed from official leaflet')
assert.equal(lookup('gs','USD',0,100000,'2027-04-01').d1,3,
  'After expiry, illustrative generation must remain enabled')
assert.equal(lookup('gs','HKD',0,100000,'2026-12-31').status,'unsupported')
assert.ok(!ctx.NJ_OFFER_RATES.R.whitelist.gs.includes(0),
  'GS single-pay must not automatically qualify for cross-sell')
const page=read('docs/public/tools/gs-single-premium/index.html')
assert.ok(page.includes('/data/gs-single-illustration-20260920.json'))
assert.ok(page.includes('singlePremiumReferences'))
assert.ok(page.includes('function openJpgPreview(canvas,filename)'), 'Single-pay JPG must use the same preview workflow as other calculators')
assert.ok(page.includes("openJpgPreview($('canvas')"), 'JPG action should open preview instead of triggering an invisible download')
assert.ok(page.includes('MicroMessenger')&&page.includes('長按下方圖片儲存至相簿'), 'WeChat must support long-press saving')
assert.ok(page.includes('navigator.share')&&page.includes('返回計算器'), 'Mobile system share and return controls must remain available')
assert.ok(page.includes('download.download=filename'), 'Desktop JPG download must remain available')
assert.ok(!page.includes("a.click()"), 'Do not revert to immediate synthetic download')

assert.ok(page.includes('refreshDiscount()')&&page.includes("lookupBase('gs','USD',0"),
  'Full 85-year JPG generator must use shared live discount tiers')
assert.ok(page.includes('discountMode')&&page.includes('manual'),'Allow manual discounts without date blocking')
assert.ok(page.includes('2027/03/31'),'Date must remain explicit')

assert.ok(page.includes('not-withdrawing')===false,'Test page must not confuse cashflow projections')
assert.ok(page.includes('85')&&page.includes('下載 JPG'))
assert.ok(!page.includes('5 年繳費母版。')===false || page.includes('不使用 5 年繳費母版'))
assert.ok(read('docs/promotions.md').includes('/tools/gs-single-premium/'))
assert.ok(read('docs/.vitepress/theme/components/SalesWorkspace.vue').includes('/tools/gs-single-premium/'))
assert.ok(read('docs/public/tools/proposal-generator/app.mjs').includes('buildGSPlan')||read('docs/public/tools/proposal-generator/app.mjs').includes('gsMasters'),'Existing 5-year tool must remain present')
console.log('PASS GS single pay: 85 years, USD100k/35M, historical 85-year data + current-period single-pay 3/3.5/4 tiers, unchanged 5-year data')
