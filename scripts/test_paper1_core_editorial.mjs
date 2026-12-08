import assert from 'node:assert/strict'
import {readFileSync,mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {build} from 'esbuild'

const audit=JSON.parse(readFileSync('docs/.vitepress/theme/data/quality/paper1-core-editorial-batch01.json','utf8'))
const raw=JSON.parse(readFileSync('docs/.vitepress/theme/data/company-quiz/paper1-curated.json','utf8'))
const rawById=new Map(raw.questions.map(q=>[q.id,q]))
assert.equal(audit.total,100)
assert.equal(audit.records.length,100)
assert.equal(audit.languageEdited,20)
assert.equal(audit.sourceVerified,0)
assert.equal(new Set(audit.records.map(r=>r.id)).size,100)
assert.equal(audit.records.filter(r=>r.status==='language_edited_source_verification_pending').length,20)
assert.equal(audit.records.filter(r=>r.status==='awaiting_individual_review').length,80)
for(const row of audit.records){
 const source=rawById.get(row.id)
 assert.ok(source,'Missing original source '+row.id)
 assert.equal(row.answer,source.answer,'Do not alter answer '+row.id)
 assert.equal(row.pageNumber,source.pageNumber)
 assert.equal(row.sourceNumber,source.sourceNumber)
 if('editedExplanation' in row){
   assert.equal(row.originalExplanation,source.explanation,'Keep original explanation trace '+row.id)
   assert.ok(row.editedExplanation.trim().length>=30,'Edited text too brief '+row.id)
   assert.ok(/[。！？」）]$/.test(row.editedExplanation.trim()),'Edited explanation needs full-stop '+row.id)
 }
}
const dir=mkdtempSync(join(tmpdir(),'paper1-editorial-'))
try {
 const options={bundle:true,platform:'node',format:'esm',logLevel:'error'}
 await build({entryPoints:['docs/.vitepress/theme/data/paper1-tracks.ts'],outfile:join(dir,'core.mjs'),...options})
 await build({entryPoints:['docs/.vitepress/theme/data/paper1-editorial.ts'],outfile:join(dir,'editorial.mjs'),...options})
 const bank=await import(pathToFileURL(join(dir,'core.mjs')).href)
 const overlay=await import(pathToFileURL(join(dir,'editorial.mjs')).href)
 assert.equal(bank.paper1CoreQuestions.length,300)
 assert.equal(bank.paper1TrackStats.companyCore,260)
 assert.equal(bank.paper1TrackStats.originalCore,40)
 const first100=bank.paper1CoreQuestions.filter(x=>x.source==='company').slice(0,100)
 assert.deepEqual(audit.records.map(r=>r.id),first100.map(q=>q.id),'Batch must match the first 100 actual company core items')
 assert.equal(overlay.paper1EditedExplanations.size,20)
 for(const row of audit.records){
   const original=rawById.get(row.id)
   const current=first100.find(x=>x.id===row.id)
   assert.ok(current)
   assert.equal(current.explanation,original.explanation,'Selection bank must retain original explanation')
   const result=overlay.displayExplanationForQuestion(current,'new-joiner-paper1-core300-v1')
   assert.equal(result,row.editedExplanation||original.explanation)
   assert.equal(overlay.displayExplanationForQuestion(current,'new-joiner-paper3-core300-v1'),original.explanation)
 }
 assert.equal(overlay.displayExplanationForQuestion({id:'4-320',source:'original',explanation:'Original'},'new-joiner-paper1-core300-v1'),'Original')
 console.log('PASS Paper I core 300 unchanged; 100 audited company questions; 20 language edits; 80 pending; source/answer and cross-paper isolation preserved.')
} finally {rmSync(dir,{recursive:true,force:true})}
