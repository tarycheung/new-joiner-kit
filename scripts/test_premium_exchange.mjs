import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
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
    retrievedAt:stamp,sourceUrl:MANULIFE_RATE_URL
  })
  assert.equal(parseOfficialHtml('<p>銀行即期市場 USD/HKD 匯率 7.8</p>'),null)
  assert.equal(parseOfficialHtml('<p>生效日期：2026-12-01 USD/HKD 7.8123 USD/HKD 7.9123</p>'),null)
  assert.equal(parseOfficialHtml('<p>USD/HKD 7.8123</p>'),null)
  assert.equal(parseOfficialHtml('<p>生效日期：2026-12-01 USD/HKD 6.3</p>'),null)
  assert.equal(validRate({usdToHkd:7.8,effectiveDate:'2026-12-01',retrievedAt:stamp,sourceUrl:'https://example.com'}),false)
  console.log('Premium conversion and official-rate validation tests passed.')
} finally {rmSync(tmp,{recursive:true,force:true})}
