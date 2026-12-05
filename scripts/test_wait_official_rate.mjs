import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { build } from 'esbuild'
import { waitForOfficialRate } from './wait_official_rate.mjs'

const dir=mkdtempSync(join(tmpdir(),'rate-lazy-'))
try {
  await build({entryPoints:['docs/.vitepress/theme/data/premium-exchange.ts'],
    outfile:join(dir,'rate.mjs'),bundle:true,platform:'node',format:'esm'})
  const { parseOfficialHtml }=await import(pathToFileURL(join(dir,'rate.mjs')).href)
  const datedTable='<div>最後更新日期：06/12/2026</div><table><tr><th>貨幣</th><th>港元</th><th>澳門元</th></tr><tr><td>美元</td><td>1 美元 = 7.8325港元</td><td>1 美元 = 8.0753澳門元</td></tr></table>'
  const clock=()=>({time:0,now(){return this.time},async pause(ms){this.time+=ms}})
  const fakeFrame=(url,text)=>{
    return {
      url:()=>url,
      locator:()=>({innerText:async()=>text()}),
      content:async()=>text()
    }
  }
  // The body is available immediately; its table appears only after 11 seconds.
  {
    const t=clock()
    const page={frames:()=>[fakeFrame('https://www.manulife.com.hk/',()=>t.time>=11_000?datedTable:'網站載入中')]}
    const r=await waitForOfficialRate(page,parseOfficialHtml,{timeoutMs:20_000,pollMs:1000,now:()=>t.now(),pause:ms=>t.pause(ms)})
    assert.equal(r.rate?.usdToHkd,7.8325)
    assert.equal(r.rate?.effectiveDate,'2026-12-06')
    assert.ok(r.attempts>=12,'Must continue checking after seven seconds')
  }
  // Main page loads immediately, but a separate official rates iframe is attached later.
  {
    const t=clock()
    const parent=fakeFrame('https://www.manulife.com.hk/',()=>'<main>保費匯率載入中</main>')
    const iframe=fakeFrame('https://www.manulife.com.hk/embedded/exchange-rate',()=>t.time>=13_000?datedTable:'<div>Loading...</div>')
    const page={frames:()=>t.time>=9_000?[parent,iframe]:[parent]}
    const r=await waitForOfficialRate(page,parseOfficialHtml,{timeoutMs:25_000,pollMs:1000,now:()=>t.now(),pause:ms=>t.pause(ms)})
    assert.equal(r.rate?.usdToHkd,7.8325)
    assert.equal(r.maxFrames,2)
    assert.ok(r.frameUrl.includes('exchange-rate'))
  }
  // An undated or ambiguous rate is not valid; never publish a guessed value.
  {
    const t=clock()
    const ambiguous='<div>最後更新日期：06/12/2026</div><div>美元→HKD 7.8325 USD/HKD 7.9425</div>'
    const page={frames:()=>[fakeFrame('https://www.manulife.com.hk/',()=>ambiguous)]}
    const r=await waitForOfficialRate(page,parseOfficialHtml,{timeoutMs:10_000,pollMs:1000,now:()=>t.now(),pause:ms=>t.pause(ms)})
    assert.equal(r.rate,null)
    assert.ok(r.attempts>=9)
  }
  {
    const t=clock()
    const page={frames:()=>[fakeFrame('https://www.manulife.com.hk/',()=>'<div>美元對港元 7.8325，日期載入中</div>')]}
    const r=await waitForOfficialRate(page,parseOfficialHtml,{timeoutMs:6_000,pollMs:1000,now:()=>t.now(),pause:ms=>t.pause(ms)})
    assert.equal(r.rate,null)
  }
  console.log('Official-rate loading tests passed: >7-second table delay, dynamic iframe, ambiguous/missing date and timeout.')
} finally { rmSync(dir,{recursive:true,force:true}) }
