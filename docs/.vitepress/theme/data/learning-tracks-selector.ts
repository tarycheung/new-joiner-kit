// Generic, deterministic first-pass core-question selector for IIQE Papers III and V.
// This is a prioritisation heuristic, NOT an official syllabus verification.
// Paper III can cover every company source page. Paper V includes multiple independent PDFs:
// their page numbers cannot be conflated, so sample every source family and diversify page spans.
export type TrainingQuestion = {
  id:string; chapter:number; question:string; options:string[]; answer:number; explanation:string
  source:'company'|'original'; pageNumber?:number; reviewNeeded?:boolean
}
type CoverageMode='company-pages'|'source-families'
type Config={questions:TrainingQuestion[]; chapterTargets:number[]; coverageMode:CoverageMode; paper:number}
const clean=(s:string)=>String(s||'').normalize('NFKC').toLowerCase()
  .replace(/[\s\u200b\u3000，。？！?、；："'‘’“”（）()【】［］\[\]·,.;:！\-—–]/g,'')
const ngrams=(s:string)=>{const x=clean(s),a=new Set<string>();for(let i=0;i<x.length-2;i++)a.add(x.slice(i,i+3));return a}
const similarity=(a:Set<string>,b:Set<string>)=>{let common=0;for(const x of a)if(b.has(x))common++;return 2*common/Math.max(1,a.size+b.size)}
const hasOCRWarning=(q:TrainingQuestion)=>/Some latest questions can be provided|(?:^|[\n。])\s*節\s*\(|[\uFFFD]{2,}|[^\p{L}\p{N}\s，。？！?、；："'‘’“”（）()【】［］\[\]·,.;:！\-—–]{7,}/u.test(q.question)
const family=(q:TrainingQuestion):string=>{
  const id=q.id
  if(id.startsWith('ml5-'))return 'source-group-1'
  if(id.startsWith('pru26-'))return 'source-group-2'
  if(id.startsWith('pruAug26-'))return 'source-group-3'
  if(id.startsWith('aia-main-'))return 'source-group-4'
  if(id.startsWith('aia-month-'))return 'source-group-5'
  return 'company'
}
function quality(q:TrainingQuestion):number{
  const e=clean(q.explanation).length
  const uniqueChoices=new Set(q.options.map(clean)).size
  return (q.reviewNeeded ? -35 : 30)+Math.min(130,e)*.32+
    Math.min(140,clean(q.question).length)*.11+
    (uniqueChoices===4?8:-30)+(hasOCRWarning(q)?-120:0)+
    (/[假設|某|情況|例子|如果|個案|客户|客戶]/.test(q.question)?3:0)
}
function select(pool:TrainingQuestion[],existing:TrainingQuestion[],count:number,metrics:Map<string,number>,name:string):TrainingQuestion[]{
  const chosenIds=new Set(existing.map(q=>q.id))
  const candidates=pool.filter(q=>!chosenIds.has(q.id)).map(q=>({q,points:quality(q),closest:0,sets:ngrams(q.question)}))
  const update=(prior:TrainingQuestion)=>{
    const ref=ngrams(prior.question)
    for(const c of candidates)if(c.q.chapter===prior.chapter)c.closest=Math.max(c.closest,similarity(c.sets,ref))
  }
  for(const q of existing)update(q)
  const result:TrainingQuestion[]=[]
  for(let round=0;round<count;round++){
    if(!candidates.length)throw Error('Insufficient candidates in '+name+' '+(round+1)+'/'+count)
    let best=0,value=-Infinity
    for(let i=0;i<candidates.length;i++){
      const {q,points,closest}=candidates[i]
      const group=family(q)
      const pageKey=group+':'+(q.pageNumber??'-')
      const v=points+34*(1-closest)-3*(metrics.get(pageKey)||0)-1.7*(metrics.get(group)||0)
      if(v>value+1e-6||(Math.abs(v-value)<1e-6&&q.id.localeCompare(candidates[best].q.id)<0)){best=i;value=v}
    }
    const picked=candidates.splice(best,1)[0].q
    const group=family(picked),key=group+':'+(picked.pageNumber??'-')
    metrics.set(group,(metrics.get(group)||0)+1)
    metrics.set(key,(metrics.get(key)||0)+1)
    result.push(picked)
    update(picked)
  }
  return result
}
export function buildTrainingTracks(config:Config){
  const {questions,chapterTargets,coverageMode,paper}=config
  if(chapterTargets.reduce((a,b)=>a+b,0)!==300)throw Error('Core programme requires 300 questions')
  const ids=new Set<string>(),coverage=[]
  for(let chapter=1;chapter<=chapterTargets.length;chapter++){
    const company=questions.filter(q=>q.chapter===chapter&&q.source==='company')
    const originals=questions.filter(q=>q.chapter===chapter&&q.source==='original')
    const target=chapterTargets[chapter-1]
    const originalQuota=Math.min(originals.length,target-1)
    const companyQuota=target-originalQuota
    const chosen:TrainingQuestion[]=[]
    const metrics=new Map<string,number>()
    if(coverageMode==='company-pages'){
      const groups=new Map<number,TrainingQuestion[]>()
      for(const q of company){
        if(!Number.isInteger(q.pageNumber))throw Error('Missing Paper '+paper+' page number '+q.id)
        const page=q.pageNumber!
        if(!groups.has(page))groups.set(page,[])
        groups.get(page)!.push(q)
      }
      if(groups.size>companyQuota)throw Error('Not enough capacity to cover every chapter '+chapter+' page in Paper '+paper)
      for(const [page,candidates] of [...groups.entries()].sort((a,b)=>a[0]-b[0]))
        chosen.push(...select(candidates,chosen,1,metrics,'Paper '+paper+' source page '+page))
    }else{
      const groups=new Map<string,TrainingQuestion[]>()
      for(const q of company){
        const name=family(q)
        if(!groups.has(name))groups.set(name,[])
        groups.get(name)!.push(q)
      }
      if(groups.size>companyQuota)throw Error('Not enough capacity for Paper '+paper+' source-family coverage')
      for(const [source,candidates] of [...groups.entries()].sort((a,b)=>a[0].localeCompare(b[0])))
        chosen.push(...select(candidates,chosen,1,metrics,'Paper '+paper+' source '+source))
    }
    chosen.push(...select(company,chosen,companyQuota-chosen.length,metrics,'Paper '+paper+' chapter '+chapter))
    chosen.push(...select(originals,chosen,originalQuota,new Map(),'Paper '+paper+' original chapter '+chapter))
    if(chosen.length!==target)throw Error('Incorrect core quota in '+paper+' chapter '+chapter)
    for(const q of chosen){if(ids.has(q.id))throw Error('Duplicate core ID '+q.id);ids.add(q.id)}
    coverage.push({chapter,target,company:chosen.filter(q=>q.source==='company').length,original:chosen.filter(q=>q.source==='original').length,
      sourcePages:new Set(company.map(q=>q.pageNumber)).size,
      selectedPages:new Set(chosen.filter(q=>q.source==='company').map(q=>q.pageNumber)).size,
      sourceFamilies:new Set(company.map(family)).size,
      selectedFamilies:new Set(chosen.filter(q=>q.source==='company').map(family)).size,
      missingExplanation:chosen.filter(q=>q.reviewNeeded).length})
  }
  const core=questions.filter(q=>ids.has(q.id))
  const outside=questions.filter(q=>!ids.has(q.id))
  if(core.length!==300||core.length+outside.length!==questions.length)throw Error('Core/blind partition failure')
  return {core,blind:outside,stats:{
    paper,core:core.length,total:questions.length,blindPool:outside.length,
    companyCore:core.filter(q=>q.source==='company').length,
    originalCore:core.filter(q=>q.source==='original').length,
    explanationsAwaitingVerification:core.filter(q=>q.reviewNeeded).length,
    coverage
  }}
}
