import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {buildGSPlan,gsSourceLabel,parseRows,calculate,proposalFilename,defaultDisplayYears} from '../docs/public/tools/proposal-generator/proposal-engine.mjs'
const {items}=JSON.parse(readFileSync('docs/public/tools/proposal-generator/gs-masters.json','utf8'))
const hashes={"5000":[477264939,514586739],"10000":[44713882,559362467],"15000":[555215546,470471022],"20000":[755462500,612179075],"30000":[803059753,180600368],"50000":[944296692,768786925],"100000":[292741435,850229058]}
assert.equal(items.length,7)
for(const p of items)for(const [i,k] of ['growth','cashflow'].entries()){
 const rows=parseRows(p.variants[k]);assert.equal(rows.length,120)
 assert.equal(rows.flatMap(r=>[r.year,r.withdraw,r.guaranteed,r.bonus,r.total]).reduce((h,v)=>(h*131+v)%1000000007,0),hashes[p.premium][i])
 const q=buildGSPlan(items,{premium:p.premium,age:0,gender:'男'});assert.equal(q.variants[k],p.variants[k]);assert.equal(q.estimated,false)
 const older=buildGSPlan(items,{premium:p.premium,age:65,gender:'女'});assert.equal(parseRows(older.variants[k]).length,55);assert.deepEqual(parseRows(older.variants[k]),rows.slice(0,55))
}
for(const [premium,base] of [[8000,10000],[25000,30000],[40000,50000],[60000,50000],[80000,100000],[200000,100000],[300000,100000],[400000,100000],[500000,100000],[750000,100000],[1000000,100000]]){
 const p=buildGSPlan(items,{premium,age:40,gender:'女'});assert.equal(p.basePremium,base);assert.equal(p.estimated,true);assert.equal(p.extrapolated,premium>100000)
 const rows=parseRows(p.variants.cashflow);assert.equal(rows.length,80)
 assert.equal(rows[24].total,Math.round(parseRows(items.find(x=>x.premium===base).variants.cashflow)[24].total*premium/base))
 assert.equal(rows[5].withdraw,premium*.3);assert.equal(rows[25].withdraw,0)
 const result=calculate(rows,{premium,term:5,d1:8,d2:6});assert.equal(result.rows[24].cumulative,premium*6)
 assert.match(proposalFilename({plan:p,growth:false,last:result.rows[24]}),/-提款-試算\.jpg$/)
 assert.match(gsSourceLabel(p),/比例/)
}
for(const invalid of [4999,1000001,1.5,NaN])assert.throws(()=>buildGSPlan(items,{premium:invalid,age:40,gender:'女'}))
assert.throws(()=>buildGSPlan(items,{premium:50000,age:66,gender:'女'}))
console.log('PASS: 1680 original rows, exact-match, nearest master, age limits, cashflows, extrapolation labels and filenames')

const appSource=readFileSync('docs/public/tools/proposal-generator/app.mjs','utf8')
assert.equal((appSource.match(/option\(\$\('preset'\),/g)||[]).length,1)
assert.ok(appSource.includes("option($('preset'),'gs-universal'"))
assert.ok(readFileSync('docs/public/tools/proposal-generator/index.html','utf8').includes('<select id="manualProduct"><option>宏摯傳承保險計劃</option><option>宏摯家傳承保險計劃</option>'))
console.log('PASS: GS-only preset entry, GSH retained in manual mode')


const large=buildGSPlan(items,{premium:500000,age:0,gender:'男'});
assert.equal(large.estimated,true);assert.equal(large.extrapolated,true);assert.equal(large.basePremium,100000);
assert.equal(parseRows(large.variants.growth)[49].total,51575330);
assert.equal(parseRows(large.variants.growth)[59].total,96813985);
assert.deepEqual(defaultDisplayYears(80),[6,10,15,20,25,30,40,50,60]);
assert.deepEqual(defaultDisplayYears(55),[6,10,15,20,25,30,40,50]);
assert.ok(appSource.includes('const defaultYears=DEFAULT_DISPLAY_YEARS;'));
assert.ok(appSource.includes('const yrs=defaultDisplayYears(max)'));
assert.ok(readFileSync('docs/public/tools/proposal-generator/index.html','utf8').includes('id="years" value="6,10,15,20,25,30,40,50,60"'));
console.log('PASS: seven masters, 500k proportional estimate, nine default years and age limit')

const drawSource=appSource.slice(appSource.indexOf('function draw(s)'),appSource.indexOf('const defaultYears='));
assert.ok(!drawSource.includes('gsSourceLabel('));
assert.ok(!drawSource.includes('#945718'));
assert.ok(drawSource.includes('利益數據為比例試算，並非正式建議書'));
assert.ok(drawSource.includes('非保證利益可能為零'));
assert.ok(drawSource.includes('H=855+chosen.length*54+chartHeight;'));
assert.ok(appSource.includes("gsDataNotice').textContent=gsSourceLabel(p)"));
assert.ok(appSource.includes("gsSourceLabel(plan)+'\\n'"));
console.log('PASS: verbose master metadata remains on page and audit; compact JPG footer retains estimate and risk notices');
