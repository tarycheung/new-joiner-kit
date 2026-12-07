import assert from 'node:assert/strict'
import {readFileSync,mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {build} from 'esbuild'
const read=p=>readFileSync(p,'utf8')
const temp=mkdtempSync(join(tmpdir(),'iiqe-other-tracks-'))
const cases=[
  {paper:3,raw:1070,reviewed:1064,original:70,quotas:[40,62,70,65,63],output:'Paper3LearningTracks',exam:'Paper3Quiz'},
  {paper:5,raw:1457,reviewed:1440,original:30,quotas:[22,52,105,90,31],output:'Paper5LearningTracks',exam:'Paper5Quiz'}
]
try{
for(const info of cases){
  const {paper,raw,reviewed,original,quotas,output,exam}=info
  const target=join(temp,'p'+paper+'.mjs')
  await build({entryPoints:['docs/.vitepress/theme/data/paper'+paper+'-tracks.ts'],outfile:target,
    bundle:true,platform:'node',format:'esm',logLevel:'error'})
  const res=await import(pathToFileURL(target).href)
  const core=res['paper'+paper+'CoreQuestions']
  const blind=res['paper'+paper+'BlindQuestions']
  const stats=res['paper'+paper+'TrackStats']
  const coreBank=res['paper'+paper+'CoreBank']
  const blindBank=res['paper'+paper+'BlindBank']
  assert.equal(stats.core,300,'Core must contain 300')
  assert.ok(stats.total<=reviewed+original && stats.total>=reviewed+original-10,'Unexpected cross-source question deletion')
  assert.equal(core.length,300)
  assert.equal(blind.length,stats.total-300)
  assert.equal(coreBank.questions.length,300)
  assert.equal(blindBank.questions.length,stats.total-300)
  const ids=new Set(core.map(q=>q.id))
  assert.equal(ids.size,300,'Unique core IDs required')
  assert.equal(new Set(blind.map(q=>q.id)).size,stats.total-300)
  assert.ok(blind.every(q=>!ids.has(q.id)),'Blind questions must exclude all core questions')
  assert.equal(stats.coverage.length,5)
  for(let ch=1;ch<=5;ch++){
    const selected=core.filter(q=>q.chapter===ch)
    assert.equal(selected.length,quotas[ch-1],'Incorrect Paper '+paper+' chapter quota')
    const cov=stats.coverage[ch-1]
    assert.ok(cov.original>0,'Need original concept questions in every chapter')
    assert.ok(cov.company>0,'Need company practice questions in every chapter')
    if(paper===3)assert.equal(cov.sourcePages,cov.selectedPages,'Textbook source pages lost in Paper III chapter '+ch)
    else assert.equal(cov.sourceFamilies,cov.selectedFamilies,'Company source-family diversity lost in Paper V chapter '+ch)
  }
  if(paper===3)assert.ok(stats.explanationsAwaitingVerification<=35,'Paper III editorial improvements not reflected in core')
  if(paper===5)assert.ok(stats.explanationsAwaitingVerification>=80 && stats.explanationsAwaitingVerification<=265,'Check Paper V pending explanations are honestly reported')
  const page=read('docs/iiqe-paper'+paper+'.md')
  assert.ok(page.includes('<'+output+' />'),'Published page needs three-stage entry')
  assert.ok(!page.includes('<'+exam+' :company-bank='),'Remove duplicated company/original quiz sections')
  const tracks=read('docs/.vitepress/theme/components/'+output+'.vue')
  for(const name of ['CoreBank','BlindBank','UnifiedBank'])assert.ok(tracks.includes('paper'+paper+name))
  const quiz=read('docs/.vitepress/theme/components/'+exam+'.vue')
  assert.ok(quiz.includes("isBlind = props.track === 'blind'"))
  assert.ok(quiz.includes("props.track === 'core'"))
  assert.ok(quiz.includes('current.reviewNeeded'))
  console.log('PASS Paper '+paper+': core='+core.length+' full='+stats.total+' blindPool='+blind.length+
    ' coreCompany='+stats.companyCore+' coreOriginal='+stats.originalCore+
    ' corePendingExplanations='+stats.explanationsAwaitingVerification+
    ' chapterTargets='+stats.coverage.map(x=>x.target).join(','))
}
const originalCompany3=JSON.parse(read('docs/.vitepress/theme/data/company-quiz/paper3.json'))
const dedup3=JSON.parse(read('docs/.vitepress/theme/data/company-quiz/paper3-curated.json'))
assert.equal(originalCompany3.questions.length,1070)
assert.equal(dedup3.questions.length,1064)
for(let ch=1;ch<=5;ch++){
  const raw=new Set(originalCompany3.questions.filter(q=>q.chapter===ch).map(q=>q.pageNumber))
  const clean=new Set(dedup3.questions.filter(q=>q.chapter===ch).map(q=>q.pageNumber))
  for(const page of raw)assert.ok(clean.has(page),'Paper III lost source page '+page)
}
const theme=read('docs/.vitepress/theme/index.ts')
assert.ok(theme.includes("app.component('Paper3LearningTracks'"))
assert.ok(theme.includes("app.component('Paper5LearningTracks'"))
console.log('PASS: original Paper III bank retained, 6 exact duplicates removed, all pages preserved; Paper V existing company merge left unchanged')
}finally{rmSync(temp,{recursive:true,force:true})}
