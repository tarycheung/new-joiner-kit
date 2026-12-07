import assert from 'node:assert/strict'
import {readFileSync,mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {build} from 'esbuild'

const read=path=>JSON.parse(readFileSync(path,'utf8'))
const p3Reviews=read('docs/.vitepress/theme/data/quality/paper3-explanations.json')
const p5Reviews=read('docs/.vitepress/theme/data/quality/paper5-explanations.json')
const ocr=read('docs/.vitepress/theme/data/quality/paper5-ocr-review.json')
assert.equal(Object.keys(p3Reviews).length,43)
assert.equal(Object.keys(p5Reviews).length,45)
assert.equal(Object.keys(ocr.fixes).length,7)
assert.equal(Object.keys(ocr.quarantine).length,17)
const tmp=mkdtempSync(join(tmpdir(),'iiqe-quality-'))
try {
  for(const p of [3,5]){
    const out=join(tmp,'p'+p+'.mjs')
    await build({entryPoints:['docs/.vitepress/theme/data/paper'+p+'-tracks.ts'],
      outfile:out,bundle:true,platform:'node',format:'esm',logLevel:'error'})
    const mod=await import(pathToFileURL(out).href)
    const bank=mod['paper'+p+'CoreBank']
    const blind=mod['paper'+p+'BlindBank']
    const core=mod['paper'+p+'CoreQuestions']
    const stats=mod['paper'+p+'TrackStats']
    const full=(await importBank(p,tmp)).questions
    const source=new Map(full.map(q=>[q.id,q]))
    assert.equal(core.length,300)
    assert.equal(new Set(core.map(q=>q.id)).size,300)
    assert.equal(core.length+blind.questions.length,full.length)
    assert.ok(blind.questions.every(q=>!new Set(core.map(x=>x.id)).has(q.id)))
    const reviews=p===3?p3Reviews:p5Reviews
    for(const [id,entry] of Object.entries(reviews)){
      const q=source.get(id)
      assert.ok(q,'Reviewed question absent in Paper '+p+': '+id)
      assert.equal(q.explanation,entry.explanation,'Editorial explanation mismatch '+id)
      assert.equal(q.referenceSection,entry.referenceSection)
      assert.equal(q.referenceUrl,entry.referenceUrl)
      assert.equal(q.reviewNeeded,false,'Reviewed question still flagged as lacking explanation: '+id)
      assert.ok(entry.explanation.length>35,'Explanatory text too short: '+id)
    }
    if(p===3) {
      assert.equal(full.length,1134,'Paper III count changed unexpectedly')
      assert.ok(stats.explanationsAwaitingVerification<=35,'Paper III still has too many core placeholders')
    } else {
      assert.equal(full.length,1470,'17 severe OCR records should be quarantined')
      assert.ok(stats.explanationsAwaitingVerification<=265,'Paper V explanation work had no impact')
      for(const id of Object.keys(ocr.quarantine))assert.ok(!source.has(id),'Severely corrupted OCR item still public: '+id)
      for(const [id,fix] of Object.entries(ocr.fixes)){
        const q=source.get(id)
        assert.ok(q,'Safe OCR correction not published: '+id)
        assert.ok(!q.question.includes(fix.from),'Old OCR noise still present: '+id)
      }
    }
    for(const q of core){
      assert.ok(typeof q.explanation==='string'&&q.explanation.trim().length>=7)
      assert.ok(!((ocr.quarantine||{})[q.id]),'OCR quarantined question leaked into core: '+q.id)
    }
    console.log('QUALITY PAPER '+p+': reviewed='+Object.keys(reviews).length+
      ', core300, full='+full.length+', blind='+blind.questions.length+
      ', coreAwaitingEvidence='+stats.explanationsAwaitingVerification)
  }
  const raw3=read('docs/.vitepress/theme/data/company-quiz/paper3.json')
  assert.equal(raw3.questions.length,1070,'Never overwrite original company data')
  const rawP5=readFileSync('docs/.vitepress/theme/data/company-quiz/paper5-aia-main-a.json','utf8')
  assert.ok(rawP5.includes('Some latest questions can be provided Chinese version only'),'Source originals must remain unaltered')
  console.log('QUALITY: official-reference editorial overlays, source preservation and OCR quarantine verified')
}finally{rmSync(tmp,{recursive:true,force:true})}
async function importBank(p,tmp){
  const out=join(tmp,'bank'+p+'.mjs')
  await build({entryPoints:['docs/.vitepress/theme/data/paper'+p+'-unified.ts'],
    outfile:out,bundle:true,platform:'node',format:'esm',logLevel:'error'})
  const mod=await import(pathToFileURL(out).href)
  return mod['paper'+p+'UnifiedBank']
}
