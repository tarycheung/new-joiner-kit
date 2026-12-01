import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { build } from 'esbuild'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'

const read = path => readFileSync(path, 'utf8')
const p1 = JSON.parse(read('docs/.vitepress/theme/data/company-quiz/paper1.json')).questions
const p3 = JSON.parse(read('docs/.vitepress/theme/data/company-quiz/paper3.json')).questions
assert.equal(p1.length,1427)
assert.equal(p3.length,1070)
const dir=mkdtempSync(join(tmpdir(), 'iiqe-intros-'))
try {
 for(const [paper, expected] of [[1,103],[3,70]]){
   const out=join(dir,'paper'+paper+'.mjs')
   await build({entryPoints:['docs/.vitepress/theme/data/paper'+paper+'-questions.ts'],
     outfile:out, bundle:true, platform:'node', format:'esm', logLevel:'warning'})
   const bank=await import(pathToFileURL(out).href)
   assert.equal(bank.practiceQuestions.length,expected)
   const page=read('docs/iiqe-paper'+paper+'.md')
   const name=paper===1?'卷一':'卷三'
   const company=paper===1?1427:1070
   assert.ok(page.includes(company.toLocaleString('en-US')+' 題'),name+' company count is stale')
   assert.ok(page.includes(expected+' 題'),name+' original count is stale')
   assert.ok(page.includes('公司題庫模擬練習')&&page.includes('本站原創模擬練習'),name+' missing sections')
   const home=read('docs/index.md')
   assert.ok(home.includes('公司題庫'+company.toLocaleString('en-US')+'題＋原創'+expected+'題'),name+' homepage card outdated')
 }
 const onboarding=read('docs/onboarding.md')
 assert.ok(onboarding.includes('公司1,427題＋原創103題'))
 assert.ok(onboarding.includes('公司1,070題＋原創70題'))
 console.log('IIQE Paper I & III intros match the actual company and original question banks.')
}finally{rmSync(dir,{recursive:true,force:true})}
