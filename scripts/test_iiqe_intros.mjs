import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { build } from 'esbuild'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'

const read = path => readFileSync(path, 'utf8')
const p1 = JSON.parse(read('docs/.vitepress/theme/data/company-quiz/paper1.json')).questions
const p1Reviewed = JSON.parse(read('docs/.vitepress/theme/data/company-quiz/paper1-curated.json')).questions
assert.equal(p1Reviewed.length, 1400)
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
   const company=paper===1?1400:1070
   assert.ok(page.includes(company.toLocaleString('en-US')+' 題'),name+' company count is stale')
   assert.ok(page.includes(expected+' 題'),name+' original count is stale')
   if (paper === 1) assert.ok(page.includes('三段式題庫練習') && page.includes('<Paper1LearningTracks />') && !page.includes('<Paper1Quiz />'), 'Paper I must have one unified entry')
   else assert.ok(page.includes('三段式題庫練習') && page.includes('<Paper3LearningTracks />') && !page.includes('<Paper3Quiz />'),name+' missing three-stage entry')
   const home=read('docs/index.md')
   const expectedIntro = paper === 1 ? '核心精選300題 → 完整1,503題 → 75題限時盲測' : '核心精選300題 → 完整題庫 → 50題盲測'
   assert.ok(home.includes(expectedIntro),name+' homepage card outdated')
 }
 const onboarding=read('docs/onboarding.md')
 assert.ok(onboarding.includes('核心300題＋完整1,503題＋75題盲測'))
 assert.ok(onboarding.includes('卷三｜長期保險（核心300題＋完整題庫＋50題盲測'))
 assert.ok(onboarding.includes('卷五｜投資相連長期保險（核心300題＋完整題庫＋50題盲測'))
 console.log('IIQE Paper I & III intros match the actual company and original question banks.')
}finally{rmSync(dir,{recursive:true,force:true})}
