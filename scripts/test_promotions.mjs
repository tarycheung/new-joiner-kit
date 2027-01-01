// Regression tests for the public promotions noticeboard: original source data,
// Hong Kong date-only lifecycle and confirmed official-hub expiry dates.
import assert from 'node:assert/strict'
import { readFileSync, mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { build } from 'esbuild'

const tmp=mkdtempSync(join(tmpdir(),'nj-offer-status-'))
try {
  await build({
    entryPoints:['docs/.vitepress/theme/data/promotion-status.ts'],
    outfile:join(tmp,'status.mjs'),bundle:true,platform:'node',format:'esm',logLevel:'warning'
  })
  const {hongKongISODate,daysUntil,promotionStatus,requiresSourceReview}=
    await import(pathToFileURL(join(tmp,'status.mjs')).href)
  const data=JSON.parse(readFileSync('docs/.vitepress/theme/data/public-promotions.json','utf8'))
  assert.equal(data.schemaVersion,1)
  assert.equal(data.lastReviewed,'2027-01-01')
  assert.equal(data.offers.length,25)
  assert.ok(data.officialHub.startsWith('https://www.manulife.com.hk/zh-hk/'))
  assert.equal(new Set(data.offers.map(o=>o.id)).size,data.offers.length)
  assert.ok(new Set(data.offers.map(o=>o.category)).size>=5)
  const date=/^\d{4}-\d{2}-\d{2}$/
  for(const o of data.offers) {
    assert.equal(o.kind,'official-public',o.id)
    assert.ok(o.title.length>4 && o.summary.length>25 && o.notes.length>15,o.id)
    assert.ok(o.products.length>0,o.id)
    assert.ok(o.sourceUrl.startsWith('https://www.manulife.com.hk/content/dam/insurance/hk/zh-hk/documents/promotions/'),o.id)
    assert.ok(o.sourceUrl.endsWith('.pdf') && o.sourceUrl!==data.officialHub,'Must link directly to the corresponding official promotion PDF: '+o.id)
    assert.ok(date.test(o.endDate) && date.test(o.reviewedAt),o.id)
    assert.ok(o.startDate===null||(date.test(o.startDate) && o.startDate<=o.endDate),o.id)
    assert.ok(o.reviewedAt<=data.lastReviewed,o.id)
    if(o.id.startsWith('q1-')) assert.ok(o.endDate>=data.lastReviewed,'Cannot publish an expired promo as new: '+o.id)
  }
  const current=data.offers.filter(o=>o.endDate>=data.lastReviewed);assert.equal(new Set(current.map(o=>o.sourceUrl)).size,current.length,'Current offer links must be distinct')
  assert.equal(hongKongISODate(new Date('2026-11-28T15:59:59Z')),'2026-11-28')
  assert.equal(hongKongISODate(new Date('2026-11-28T16:00:00Z')),'2026-11-29')
  assert.equal(daysUntil('2026-11-29','2026-11-30'),1)
  assert.equal(promotionStatus('2026-11-29','2026-11-03','2026-11-30'),'ending')
  assert.equal(promotionStatus('2026-11-30','2026-11-03','2026-11-30'),'ending')
  assert.equal(promotionStatus('2026-12-01','2026-11-03','2026-11-30'),'expired')
  assert.equal(promotionStatus('2026-12-24',null,'2026-12-31'),'ending')
  assert.equal(promotionStatus('2026-12-31',null,'2026-12-31'),'ending')
  assert.equal(promotionStatus('2027-01-01',null,'2026-12-31'),'expired')
  assert.equal(promotionStatus('2026-11-29','2026-12-01','2026-12-31'),'upcoming')
  assert.equal(promotionStatus('2026-11-29',null,'2026-12-31'),'current')
  assert.equal(requiresSourceReview('2027-01-07','2026-12-31'),false)
  assert.equal(requiresSourceReview('2027-01-08','2026-12-31'),true)
  assert.equal(requiresSourceReview('2027-01-09','2026-12-31'),true)
  assert.equal(data.offers.filter(o=>promotionStatus('2026-11-29',o.startDate,o.endDate)==='ending').length,0)
  assert.equal(data.offers.filter(o=>promotionStatus('2027-01-01',o.startDate,o.endDate)==='expired').length,13)
  assert.equal(data.offers.filter(o=>promotionStatus('2027-01-05',o.startDate,o.endDate)==='expired').length,14)
  assert.equal(data.offers.filter(o=>promotionStatus('2026-12-07',o.startDate,o.endDate)==='expired').length,0)

  assert.equal(data.offers.find(o=>o.id==='q4-critical').products.length,7)
  assert.equal(data.offers.find(o=>o.id==='q4-medical').products.length,4)
  assert.equal(data.offers.find(o=>o.id==='q1-advance4').products.length,3)
  assert.equal(data.offers.find(o=>o.id==='q1-advance23').products.length,3)
  assert.equal(data.offers.find(o=>o.id==='mcd').products.length,7)
  assert.equal(data.offers.find(o=>o.id==='consult').products.length,4)
  const harvest=data.offers.find(o=>o.id==='harvest')
  assert.equal(harvest.endDate,'2027-01-04','Official current hub extends Harvest to January 4')
  assert.equal(harvest.startDate,'2026-11-03')
  assert.ok(harvest.summary.includes('4.82%'))
  assert.equal(promotionStatus('2027-01-04',harvest.startDate,harvest.endDate),'ending')
  assert.equal(promotionStatus('2027-01-05',harvest.startDate,harvest.endDate),'expired')
  assert.ok(data.offers.every(o => !('sourceMismatch' in o) && !('sourceCheckNote' in o)),
    'All obsolete promotion review flags must be removed')
  assert.deepEqual(data.offers.reduce((acc,offer)=>{acc[offer.endDate]=(acc[offer.endDate]||0)+1;return acc},{}),
    {'2026-12-31':13,'2027-01-04':1,'2027-03-31':10,'2027-12-31':1})
  assert.ok(data.sourceNote.includes('2027-01-01'))



  const src=readFileSync('docs/.vitepress/theme/components/OfficialPromotions.vue','utf8')
  assert.ok(/promotionStatus\(today\.value,\s*o\.startDate,\s*o\.endDate\)/.test(src))
  assert.ok(!src.includes('待核實') && !src.includes('sourceMismatch') && !src.includes('requiresOfferReview'),
    'No review status, banner or review filter may remain in the customer-facing page')
  assert.ok(src.includes("state === 'expired' || state === 'upcoming')) return false"),'In-date flagged offers must remain visible with warnings')
  assert.ok(!src.includes("display==='review'") && !src.includes('reviewCount'), 'Obsolete review tab must be removed')
  assert.ok(src.includes(`const display = ref<'current' | 'all' | 'expired'>('current')`), 'Keep date-only tabs')
  assert.ok(src.includes('data.officialHub'))
  assert.ok(src.includes('status(o)') && src.includes('即將截止') && src.includes('已過期'), 'Keep deadline states')
  assert.equal(current.length,12);assert.equal(data.deadlineReviews['q1-savings'].approvalDeadline,'2027-06-30');assert.equal(data.deadlineReviews['q1-premium-class'].approvalDeadline,'2028-03-31');assert.ok(!data.offers.find(o=>o.id==='q1-coupon'));assert.ok(src.includes('o.sourceUrl') && !src.includes('o.flyerDateNote'),'Keep direct official PDF links without unverified outdated badges')
  assert.ok(src.includes('promo-detail') && src.includes('條件及資料說明'),'Technical provenance must be folded')
  assert.ok(!src.includes('{{o.reviewedAt}}'),'Do not display administrator review dates to learners')
  assert.ok(!src.includes('localStorage') && !src.includes('fetch('))
  const conf=readFileSync('docs/.vitepress/config.mts','utf8')
  assert.ok(conf.includes("link: '/promotions'"))
  console.log('Verified 12 current offers and 13 archived Q4 records, Q1 approval and HK date boundaries.')
} finally {rmSync(tmp,{recursive:true,force:true})}
