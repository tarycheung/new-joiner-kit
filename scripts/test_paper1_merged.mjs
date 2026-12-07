import assert from 'node:assert/strict'
import { readFileSync, mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { build } from 'esbuild'
const raw = JSON.parse(readFileSync('docs/.vitepress/theme/data/company-quiz/paper1.json', 'utf8'))
const reviewed = JSON.parse(readFileSync('docs/.vitepress/theme/data/company-quiz/paper1-curated.json', 'utf8'))
assert.equal(raw.questions.length, 1427)
assert.equal(reviewed.questions.length, 1400)
const tmp = mkdtempSync(join(tmpdir(), 'p1-merge-'))
try {
  const output = join(tmp, 'bank.mjs')
  await build({entryPoints:['docs/.vitepress/theme/data/paper1-unified.ts'],outfile:output,bundle:true,platform:'node',format:'esm',logLevel:'error'})
  const {paper1UnifiedBank:bank,paper1Stats:stats,originalOverlapIds:overlaps} = await import(pathToFileURL(output).href)
  assert.equal(stats.rawOriginal,103)
  assert.equal(stats.retainedOriginal + overlaps.length,103)
  assert.equal(stats.reviewedCompany,1400)
  assert.equal(bank.edition,raw.edition)
  assert.equal(bank.questions.length,1400+stats.retainedOriginal)
  const ids = new Set()
  const counts = []
  for(const q of bank.questions){
    assert.ok(!ids.has(q.id),'Duplicate question ID '+q.id)
    ids.add(q.id)
    assert.ok(Number.isInteger(q.chapter)&&q.chapter>=1&&q.chapter<=7)
    assert.equal(q.options.length,4)
    assert.ok(Number.isInteger(q.answer)&&q.answer>=0&&q.answer<4)
    assert.ok(String(q.explanation||'').trim().length>6,'Unexplained '+q.id)
    assert.ok(['original','company'].includes(q.source))
  }
  for(let chapter=1;chapter<=7;chapter++){
    const company=bank.questions.filter(q=>q.chapter===chapter&&q.source==='company').length
    const original=bank.questions.filter(q=>q.chapter===chapter&&q.source==='original').length
    assert.ok(company>80,'Company chapter coverage missing: '+chapter)
    assert.ok(original>0,'Original chapter coverage missing: '+chapter)
    counts.push({chapter,company,original,total:company+original})
  }
  assert.ok(!ids.has('123-1068'),'Unverified question restored')
  assert.ok(bank.questions.some(q=>q.id==='192-753'&&q.explanation.includes('PEAK')),'AML sourced explanation missing')
  const page = readFileSync('docs/iiqe-paper1.md','utf8')
  assert.ok(page.includes('<Paper1LearningTracks />'))
  assert.equal((page.match(/<Paper1Quiz\b/g)||[]).length,0,'Quiz must be owned by the three-track UI')
  const tracks=readFileSync('docs/.vitepress/theme/components/Paper1LearningTracks.vue','utf8')
  assert.ok(tracks.includes('paper1UnifiedBank'),'Full practice bank must remain available')
  assert.ok(tracks.includes('paper1CoreBank') && tracks.includes('paper1BlindBank'),'Three tracks must be available')
  console.log('Paper I company raw 1427 / reviewed 1400; originals 103 / kept '+stats.retainedOriginal+'; cross-source exact duplicates '+overlaps.length)
  console.log('Merged questions '+bank.questions.length+'; seven chapters: '+JSON.stringify(counts))
  if(overlaps.length)console.log('Cross-source duplicates: '+JSON.stringify(overlaps))
}finally{rmSync(tmp,{recursive:true,force:true})}
