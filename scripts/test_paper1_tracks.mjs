import assert from 'node:assert/strict'
import { mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { build } from 'esbuild'

const dir=mkdtempSync(join(tmpdir(),'paper1-tracks-'))
try {
  const out=join(dir,'tracks.mjs')
  await build({entryPoints:['docs/.vitepress/theme/data/paper1-tracks.ts'],outfile:out,
    bundle:true,platform:'node',format:'esm',logLevel:'error'})
  const {paper1CoreQuestions:core,paper1BlindQuestions:blind,paper1TrackStats:stats,
    paper1CoreBank,paper1BlindBank}=await import(pathToFileURL(out).href)
  assert.equal(stats.total,1503)
  assert.equal(stats.core,300)
  assert.equal(core.length,300)
  assert.equal(stats.companyCore,260)
  assert.equal(stats.originalCore,40)
  assert.equal(stats.blindPool,1203)
  assert.equal(blind.length,1203)
  const ids=new Set(core.map(q=>q.id))
  assert.equal(ids.size,300)
  assert.equal(new Set(blind.map(q=>q.id)).size,1203)
  assert.ok(blind.every(q=>!ids.has(q.id)),'Blind tests must never include the core 300')
  assert.equal(paper1CoreBank.questions.length,300)
  assert.equal(paper1BlindBank.questions.length,1203)
  const reviewed=JSON.parse(readFileSync('docs/.vitepress/theme/data/paper1-explanation-review-batch01.json','utf8'))
  assert.equal(reviewed.length,20)
  assert.equal(new Set(reviewed.map(q=>q.id)).size,20)
  for (const edit of reviewed) {
    const q=core.find(q=>q.id===edit.id)
    assert.ok(q && q.chapter===1 && q.source==='company','Reviewed item must remain in original core: '+edit.id)
    assert.equal(q.answer,edit.answer)
    assert.equal(q.explanation,edit.after)
    assert.ok(q.explanation.endsWith('。'))
  }
  const quotas=[25,55,90,30,20,55,25]
  const raw=JSON.parse(readFileSync('docs/.vitepress/theme/data/company-quiz/paper1-curated.json','utf8')).questions
  for(let ch=1;ch<=7;ch++){
    const chapter=core.filter(q=>q.chapter===ch)
    assert.equal(chapter.length,quotas[ch-1],'Core chapter quota mismatch')
    const pages=new Set(chapter.filter(q=>q.source==='company').map(q=>q.pageNumber))
    const rawPages=new Set(raw.filter(q=>q.chapter===ch).map(q=>q.pageNumber))
    for(const page of rawPages)assert.ok(pages.has(page),'Source page '+page+' missing from core')
    assert.ok(chapter.some(q=>q.source==='original'),'Original concepts missing from chapter '+ch)
    assert.ok(chapter.every(q=>String(q.explanation||'').trim().length>=7),'Missing explanation in core')
  }
  const paths=readFileSync('docs/.vitepress/theme/components/Paper1LearningTracks.vue','utf8')
  assert.ok(paths.includes("track = 'core'") || paths.includes("track === 'core'"))
  assert.ok(paths.includes('paper1BlindBank') && paths.includes('paper1CoreBank') && paths.includes('paper1UnifiedBank'))
  const paper=readFileSync('docs/.vitepress/theme/components/Paper1Quiz.vue','utf8')
  assert.ok(paper.includes("isBlind = props.track === 'blind'"))
  assert.ok(paper.includes("props.track === 'core'"))
  const shared=readFileSync('docs/.vitepress/theme/components/QuestionBankView.vue','utf8')
  assert.ok(shared.includes("props.initialMode || 'exam'"))
  const page=readFileSync('docs/iiqe-paper1.md','utf8')
  assert.ok(page.includes('<Paper1LearningTracks />'))
  assert.ok(!page.includes('<Paper1Quiz :company-bank='))
  console.log('PASS Core300 / Full1503 / Blind1203: separate tracks, non-overlapping blind pool, all 7 chapters and every company source page.')
  console.log('Core per chapter:',stats.coverage.map(c=>c.selected).join(','))
  console.log('Core short-analysis candidates:',stats.coverage.map(c=>c.shortExplanations).reduce((a,b)=>a+b,0))
} finally {rmSync(dir,{recursive:true,force:true})}
