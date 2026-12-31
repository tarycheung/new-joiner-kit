import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'
const read = path => readFileSync(path, 'utf8')
const context = { Intl, Date }
runInNewContext(read('docs/public/data/offer-rates.js'),context)
const {D,R,lookupBase} = context.NJ_OFFER_RATES

// Boundary conditions for the company-published USD GS single-premium tiers.
for (const [amount,percent] of [
  [1,3],[100000,3],[999999,3],[1000000,3.5],[2999999,3.5],[3000000,4],[7000000,4]
]) {
  const result=lookupBase('gs','USD',0,amount,'2026-12-31')
  assert.equal(result.d1,percent,'Wrong GS single-premium USD tier at '+amount)
  assert.equal(result.d2,0,'GS single-premium must never have second-year discount')
}
assert.equal(lookupBase('gs','USD',0,100000,'2027-01-01').status,'inactive',
  'Historical promotion must not be shown as active in 2027')
assert.equal(lookupBase('gs','USD',0,100000,'2027-01-01').d1,3,
  'Expiry should warn, not hard-disable historical illustration')
assert.equal(lookupBase('gs','HKD',0,100000,'2026-12-31').status,'unsupported',
  'Do not apply USD amount thresholds directly to another currency')
assert.deepEqual(Array.from(D.gs.rates[5].map(x=>Array.from(x))),[
 [5000,3,0],[10000,5,0],[30000,8,4],[50000,8,6],[70000,8,7],
 [100000,8,8],[250000,8,10]
],'Existing GS 5-year offer tiers changed unexpectedly')
assert.equal(R.whitelist.gs.includes(0),false,'GS single premium must not be eligible for combo bonus by default')
assert.equal(D.gs.singlePremiumSource,
 'https://www.manulife.com.hk/content/dam/insurance/hk/zh-hk/documents/promotions/savings-retirement.pdf')
const tool=read('docs/public/tools/gs-single-premium/index.html')
assert.ok(tool.includes('<script src="/data/offer-rates.js"></script>'),'Quick tool must use shared database')
assert.ok(tool.includes("lookupBase('gs','USD',0"),'Quick tool cannot hardcode an independent tier table')
assert.ok(tool.includes("result.status==='inactive'"),'Historical trial must display a dated notice')
assert.ok(tool.includes("不估算保單現金價值") || tool.includes("不</strong>產生整付保單"),'Do not infer single-premium benefits')
const workspace=read('docs/.vitepress/theme/components/SalesWorkspace.vue')
for(const path of ['/tools/gs-single-premium/','/tools/premium-calculator/','/tools/combo-calculator/',
 '/tools/proposal-generator/','/promotions','/policy-management']){
 assert.ok(workspace.includes(path),'Missing correct tool/official entry '+path)
}
assert.ok(workspace.includes('hongKongISODate(new Date())'),'Status must depend on Hong Kong calendar')
assert.ok(workspace.includes('promotionStatus(today.value'),'Status must use shared date-only rules')
assert.ok(!workspace.includes('2027-12-31'),'Do not invent a renewal')
const page=read('docs/sales-toolkit.md')
for(const section of ['snapshot','tools','promotions','workflow','resources']){
 assert.ok(page.includes('<SalesWorkspace section="'+section+'" />'),'Missing workspace module '+section)
}
const promo=JSON.parse(read('docs/.vitepress/theme/data/public-promotions.json'))
assert.equal(promo.offers.length,14,'Existing official promotion index must remain intact')
assert.equal(promo.offers.filter(o=>o.endDate==='2026-12-31').length,13)
assert.equal(promo.offers.find(o=>o.id==='harvest').endDate,'2027-01-04')
console.log('PASS sales hub: GS USD single-premium tiers, no cross-category leaks, existing 5-year discounts, Hong Kong date state, original 14 offers and all links.')
