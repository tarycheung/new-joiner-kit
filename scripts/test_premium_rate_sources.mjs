import assert from 'node:assert/strict'
import { mkdtempSync, mkdirSync, rmSync, writeFileSync, readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { spawnSync } from 'node:child_process'
import { pathToFileURL } from 'node:url'
import { build } from 'esbuild'
import { OFFICIAL_PREMIUM_PAGES, chooseVerifiedRate, officialHost, safeDiagnosticUrl, hongKongDay } from './premium_rate_sources.mjs'

assert.equal(OFFICIAL_PREMIUM_PAGES.length, 3)
const workflow=readFileSync('.github/workflows/refresh-premium-rate.yml','utf8')
assert.ok(workflow.includes('actions: write') && workflow.includes("gh workflow run deploy.yml --ref main"),
  'A data commit made by GITHUB_TOKEN must explicitly dispatch the Pages deployment')
assert.ok(workflow.includes("if: steps.publish.outputs.changed == 'true'"),
  'No extra Pages rebuild when verified rate is unchanged')

assert.ok(OFFICIAL_PREMIUM_PAGES.every(url => url.startsWith('https://www.manulife.com.hk/')))
assert.equal(officialHost('https://www.manulife.com.hk/zh-cn/x'), true)
assert.equal(officialHost('https://example.com/premium-exchange-rate.html'), false)
assert.equal(officialHost('https://manulife.com.hk.attacker.com/x'), false)
assert.equal(safeDiagnosticUrl('https://www.manulife.com.hk/zh-hk/path?token=private'),
  'https://www.manulife.com.hk/zh-hk/path')
const fake = (rate, date) => ({ usdToHkd: rate, effectiveDate: date })
assert.equal(chooseVerifiedRate([fake(7.8400,'2026-11-20')],
  fake(7.8325,'2026-12-01'),'2026-12-08').rate, null, 'Old locale rate must not replace newer snapshot')
assert.equal(chooseVerifiedRate([fake(7.8441,'2026-12-08'),fake(7.8441,'2026-12-08')],
  fake(7.8325,'2026-12-01'),'2026-12-08').rate.usdToHkd,7.8441)
assert.equal(chooseVerifiedRate([fake(7.8441,'2026-12-08'),fake(7.8541,'2026-12-08')],
  fake(7.8325,'2026-12-01'),'2026-12-08').rate,null, 'Same-day conflicting official values must be rejected')
assert.equal(chooseVerifiedRate([fake(7.8441,'2026-12-09')],
  fake(7.8325,'2026-12-01'),'2026-12-08').rate,null, 'Future rate must not be published')

const dir=mkdtempSync(join(tmpdir(),'manulife-source-test-'))
try {
  await build({ entryPoints:['docs/.vitepress/theme/data/premium-exchange.ts'],
    outfile:join(dir,'parser.mjs'),bundle:true,platform:'node',format:'esm',logLevel:'warning' })
  const { parseOfficialHtml }=await import(pathToFileURL(join(dir,'parser.mjs')).href)
  const stamp='2026-12-08T00:15:00.000Z'
  const simplified='最后更新时间：08/12/2026 保单货币 港元汇率 澳门币汇率 美元 1 美元 = 7.8461港元 1 美元 = 8.0893澳门元'
  const english='Last updated on: 08/12/2026 Policy currency HKD exchange rate USD 1 US Dollar = 7.8461 Hong Kong Dollars'
  assert.equal(parseOfficialHtml(simplified,stamp)?.usdToHkd,7.8461)
  assert.equal(parseOfficialHtml(simplified,stamp)?.effectiveDate,'2026-12-08')
  assert.equal(parseOfficialHtml(english,stamp)?.usdToHkd,7.8461)
  assert.equal(parseOfficialHtml('最后更新时间：08/12/2026 1 美元 = 8.0893澳门元',stamp),null)
  // Manual fallback must reject missing operator confirmation before writing.
  const cwd=join(dir,'manual')
  mkdirSync(join(cwd,'docs','public','data'),{recursive:true})
  const current=hongKongDay()
  const prior=new Date(Date.parse(current+'T00:00:00Z')-86400000).toISOString().slice(0,10)
  const snapPath=join(cwd,'docs','public','data','premium-exchange-rate.json')
  const initial={usdToHkd:7.8000,effectiveDate:prior,
    retrievedAt:new Date().toISOString(),sourceUrl:OFFICIAL_PREMIUM_PAGES[0],verification:'user-screenshot'}
  writeFileSync(snapPath,JSON.stringify(initial))
  const manualScript=resolve('scripts/publish_confirmed_premium_rate.mjs')
  function run(env) {
    return spawnSync(process.execPath,[manualScript],{cwd,encoding:'utf8',
      env:{...process.env,RATE_OPERATOR_VALUE:'7.8461',RATE_OPERATOR_DATE:current,
        RATE_OPERATOR_LOCALE:'zh-cn',...env}})
  }
  const rejected=run({RATE_OPERATOR_CONFIRM:'NO'})
  assert.notEqual(rejected.status,0,'Missing YES confirmation must fail')
  assert.equal(JSON.parse(readFileSync(snapPath,'utf8')).usdToHkd,7.8000)
  const accepted=run({RATE_OPERATOR_CONFIRM:'YES'})
  assert.equal(accepted.status,0,accepted.stderr)
  const updated=JSON.parse(readFileSync(snapPath,'utf8'))
  assert.equal(updated.effectiveDate,current)
  assert.equal(updated.usdToHkd,7.8461)
  assert.equal(updated.verification,'operator-confirmed-official')
  const stale=run({RATE_OPERATOR_CONFIRM:'YES',RATE_OPERATOR_DATE:prior})
  assert.notEqual(stale.status,0,'Manual fallback must not regress date')
  assert.equal(JSON.parse(readFileSync(snapPath,'utf8')).effectiveDate,current)
  console.log('Premium official-source tests passed: official 3 locales, dated parsing, conflicts, stale guard, confirmed manual fallback.')
} finally { rmSync(dir,{recursive:true,force:true}) }
