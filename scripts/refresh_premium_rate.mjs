// Runs in GitHub Actions. Writes a snapshot ONLY when the official page yields
// an unequivocal USD->HKD premium-payment rate and effective date.
// An unsuccessful fetch cannot overwrite a previously verified rate.
import { readFileSync, writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { build } from 'esbuild'
const tmp=mkdtempSync(join(tmpdir(),'nj-premium-rate-'))
try {
 await build({entryPoints:['docs/.vitepress/theme/data/premium-exchange.ts'],
   outfile:join(tmp,'rate.mjs'),bundle:true,platform:'node',format:'esm'})
 const {parseOfficialHtml,MANULIFE_RATE_URL}=await import(pathToFileURL(join(tmp,'rate.mjs')).href)
 const response=await fetch(MANULIFE_RATE_URL+'?_='+Date.now(),{headers:{'User-Agent':'Mozilla/5.0 (compatible; NewJoinerKit-PremiumRateCheck/1.0)'},signal:AbortSignal.timeout(20000)})
 if (!response.ok) throw new Error('Official page HTTP '+response.status)
 const rate=parseOfficialHtml(await response.text())
 if (!rate) {
   console.log('Official rate/date not verifiable. Keeping prior snapshot unchanged.')
   process.exit(0)
 }
 const file='docs/public/data/premium-exchange-rate.json'
 let old=null;try{old=JSON.parse(readFileSync(file,'utf8'))}catch{}
 if(old?.effectiveDate===rate.effectiveDate&&old?.usdToHkd===rate.usdToHkd){
   console.log('Official premium rate unchanged.');process.exit(0)
 }
 writeFileSync(file,JSON.stringify(rate,null,2)+'\n','utf8')
 console.log('Verified official premium rate snapshot for '+rate.effectiveDate)
} catch(err){
  console.warn('Official rate unavailable; no unverified value published: '+err.message)
} finally {rmSync(tmp,{recursive:true,force:true})}
