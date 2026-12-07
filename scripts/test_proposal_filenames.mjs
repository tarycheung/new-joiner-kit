import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {proposalFilename,parseRows,calculate,defaultProposalVariant} from '../docs/public/tools/proposal-generator/proposal-engine.mjs'
const {items}=JSON.parse(readFileSync('docs/public/tools/proposal-generator/proposal-presets.json','utf8'))
for(const plan of items)for(const [key,tsv] of Object.entries(plan.variants)){
 const rows=parseRows(tsv),growth=!rows.some(r=>r.withdraw>0)
 const result=calculate(rows,{premium:plan.premium,term:plan.term,d1:plan.promotion.d1,d2:plan.promotion.d2})
 for(const year of [25,30,40]){
  const last=result.rows.find(r=>r.year===year);assert.ok(last)
  const stem=(plan.product==='宏摯家傳承保險計劃'?'GSH':'GS')+'-'+plan.currency+'-'+plan.premium+'-Y'+year+(key==='cashflow'?'-提款':'')
  assert.equal(proposalFilename({plan,growth,last}),stem+'.jpg')
  assert.equal(proposalFilename({plan,growth,last},'csv'),stem+'-audit.csv')
  if(key==='cashflow'&&year===40)assert.equal(last.withdraw,0)
 }
}
const manual={plan:{product:'宏摯傳承保險計劃',currency:'USD',premium:15000},growth:false,last:{year:30,withdraw:0}}
assert.equal(proposalFilename(manual),'GS-USD-15000-Y30-提款.jpg')
const app=readFileSync('docs/public/tools/proposal-generator/app.mjs','utf8')
assert.ok(app.includes("openJpgPreview($('canvas'),proposalFilename(state))"))
assert.ok(app.includes("a.download=proposalFilename(state,'csv')"))
console.log('PASS: JPG and CSV filenames distinguish withdrawal scenarios, including years after withdrawals stop')

for(const plan of items)assert.equal(defaultProposalVariant(plan.variants),'growth')
assert.equal(defaultProposalVariant({cashflow:'only available scenario'}),'cashflow')
assert.ok(app.includes("$('variant').value=defaultProposalVariant(p.variants)"))
assert.ok(readFileSync('docs/public/tools/proposal-generator/index.html','utf8').includes('<select id="manualVariant"><option value="growth" selected>'))
console.log('PASS: growth is the default for each preset and initial manual form')
