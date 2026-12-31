import assert from 'node:assert/strict'
import { mkdtempSync, rmSync, readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { build } from 'esbuild'
const tmp=mkdtempSync(join(tmpdir(),'premium-test-'))
try{
  await build({entryPoints:['docs/.vitepress/theme/data/premium-exchange.ts'],
    outfile:join(tmp,'exchange.mjs'),bundle:true,format:'esm',platform:'node'})
  const {parseOfficialHtml,premiumHkd,validRate,MANULIFE_RATE_URL}=await import(pathToFileURL(join(tmp,'exchange.mjs')).href)
  assert.equal(premiumHkd(10000,7.8123),78123)
  assert.equal(premiumHkd(50000,7.81),390500)
  assert.equal(premiumHkd(-1,7.8),null)
  assert.equal(premiumHkd(100,Number.NaN),null)
  const stamp='2026-12-01T05:00:00.000Z'
  const html='<p>生效日期：2026/12/01</p><p>USD/HKD 7.8123</p>'
  assert.deepEqual(parseOfficialHtml(html,stamp),{
    usdToHkd:7.8123,effectiveDate:'2026-12-01',
    retrievedAt:stamp,sourceUrl:MANULIFE_RATE_URL,verification:'automated-official'
  })
  assert.equal(parseOfficialHtml('<p>銀行即期市場 USD/HKD 匯率 7.8</p>'),null)
  assert.equal(parseOfficialHtml('最后更新时间：08/12/2026 1 美元 = 7.8461港元',stamp)?.usdToHkd,7.8461)
  assert.equal(parseOfficialHtml('Last updated on: 08/12/2026 1 US Dollar = 7.8461 Hong Kong Dollars',stamp)?.usdToHkd,7.8461)

  const officialTable='<div>最後更新日期：01/12/2026</div><table><tr><th>保單貨幣</th><th>港元匯率</th><th>澳門幣匯率</th></tr><tr><td>港元</td><td>-</td><td>1港元 = 1.0310澳門元</td></tr><tr><td>美元</td><td>1 美元 = 7.8325港元</td><td>1 美元 = 8.0753澳門元</td></tr><tr><td>人民幣</td><td>1 人民幣 = 1.1909港元</td><td>1 人民幣 = 1.2278澳門元</td></tr></table>'
  assert.equal(parseOfficialHtml(officialTable,stamp)?.usdToHkd,7.8325)
  assert.equal(parseOfficialHtml(officialTable,stamp)?.effectiveDate,'2026-12-01')
  assert.equal(parseOfficialHtml('<div>最後更新日期：01/12/2026</div><div>1 美元 = 8.0753澳門元</div>'),null)
  assert.equal(premiumHkd(10000,7.8325),78325)
  assert.equal(parseOfficialHtml('<p>生效日期：2026-12-01 USD/HKD 7.8123 USD/HKD 7.9123</p>'),null)
  assert.equal(parseOfficialHtml('<p>USD/HKD 7.8123</p>'),null)
  assert.equal(parseOfficialHtml('<p>生效日期：2026-12-01 USD/HKD 6.3</p>'),null)
  assert.equal(validRate({usdToHkd:7.8,effectiveDate:'2026-12-01',retrievedAt:stamp,sourceUrl:'https://example.com'}),false)
  const ui=readFileSync('docs/.vitepress/theme/components/PremiumCalculator.vue','utf8')
  assert.ok(ui.includes('!verifiedConversion.value || historicalEstimate.value'),
    'Historical cache must never auto-populate a payment amount')
  assert.ok(ui.includes("source.value === 'manual'"),
    'Verified manual channel must remain available')
  console.log('Premium conversion and official-rate validation tests passed.')
} finally {rmSync(tmp,{recursive:true,force:true})}
