// Smoke-test the dashboard's REAL typed parser with actual quiz / scenario question data.
// This checks client-side scoring and stale/corrupted localStorage WITHOUT real user records.
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { build } from 'esbuild'

const tmp = mkdtempSync(join(tmpdir(), 'new-joiner-dashboard-'))
try {
  await build({
    entryPoints: {
      dashboard: 'docs/.vitepress/theme/data/learning-dashboard.ts',
      paper1: 'docs/.vitepress/theme/data/paper1-questions.ts',
      paper3: 'docs/.vitepress/theme/data/paper3-questions.ts',
      paper5: 'docs/.vitepress/theme/data/paper5-questions.ts',
      first: 'docs/.vitepress/theme/data/first-client-scenarios.ts',
      fna: 'docs/.vitepress/theme/data/fna-interviews.ts',
      objection: 'docs/.vitepress/theme/data/objection-cases.ts',
      service: 'docs/.vitepress/theme/data/service-scenarios.ts',
      roadmap: 'docs/.vitepress/theme/data/90-day-plan.ts'
    },
    outdir: tmp, outExtension: { '.js': '.mjs' },
    platform: 'node', format: 'esm', bundle: true, logLevel: 'warning'
  })
  const load = async (name) => import(pathToFileURL(join(tmp,name+'.mjs')).href)
  const {readLearningDashboard} = await load('dashboard')
  const [{practiceQuestions:p1},{practiceQuestions:p3},{practiceQuestions:p5},
    {trainingScenarios},{fnaSteps},{objectionCases},{serviceScenarios},{roadmapTasks,roadmapWeeks,roadmapWeekRanges,roadmapWeekIndexForDay}]=
      await Promise.all(['paper1','paper3','paper5','first','fna','objection','service','roadmap'].map(load))
  const makeStore = obj => ({
    getItem(key) { return Object.hasOwn(obj,key) ? obj[key] : null },
    setItem() { throw new Error('Dashboard must never overwrite source storage') }
  })
  const asJson = obj => JSON.stringify(obj)
  const snapshot = (obj, now=new Date(2026,10,28)) => readLearningDashboard(makeStore(obj),now)
  const blank = snapshot({})
  assert.equal(blank.roadmap.completed,0)
  assert.equal(blank.roadmap.total,52)
  assert.equal(blank.savedModuleCount,0)
  assert.equal(blank.modules.length,8)
  assert.ok(blank.roadmap.nextTask)
  assert.equal(blank.resume,null)
  const malformed = snapshot({'nj-90-day-plan-progress-v1':'{',
    'nj-objection-roleplay-v1':'[]',
    'new-joiner-paper1-mock-v1':'not json'})
  assert.equal(malformed.savedModuleCount,0)
  assert.equal(malformed.roadmap.completed,0)

  const roadmap = snapshot({'nj-90-day-plan-progress-v1':asJson({
    checked:{w1t1:true,w1t2:true,unknown:true,w2t1:'true'},
    startDate:'2026-11-21'
  })})
  assert.equal(roadmap.roadmap.completed,2)
  assert.equal(roadmap.roadmap.todayDay,8)
  assert.equal(roadmap.roadmap.currentWeekIndex,1)
  assert.equal(roadmap.roadmap.phases[0].done,2)
  assert.equal(roadmap.roadmap.milestones[0].day,30)
  assert.equal(roadmap.roadmap.nextTask.weekLabel,'第2週')
  // Exact day boundaries must match the actual 13-week roadmap. Weeks 4 and 8
  // span nine days, and week 13 spans only days 89-90.
  assert.equal(roadmapWeeks.length,13)
  assert.equal(roadmapWeeks[0].tasks.length,4)
  assert.equal(roadmapWeekRanges.length,13)
  assert.equal(roadmapWeekRanges.reduce((sum,range)=>sum+range.end-range.start+1,0),90)
  const boundaries=[
    [0,0],[1,0],[7,0],[8,1],[21,2],[22,3],[28,3],[29,3],[30,3],
    [31,4],[37,4],[38,5],[44,5],[45,6],[51,6],
    [52,7],[56,7],[57,7],[58,7],[59,7],[60,7],
    [61,8],[67,8],[68,9],[74,9],[75,10],[81,10],
    [82,11],[84,11],[85,11],[88,11],[89,12],[90,12],[91,12],[120,12]
  ]
  for(const [day,expected] of boundaries){
    assert.equal(roadmapWeekIndexForDay(day),expected,'Roadmap should place Day '+day+' in week '+(expected+1))
    const anchor=new Date(Date.UTC(2026,10,28))
    anchor.setUTCDate(anchor.getUTCDate()-day+1)
    const tested=snapshot({'nj-90-day-plan-progress-v1':asJson({
      startDate:anchor.toISOString().slice(0,10),checked:{w1t1:true}
    })})
    assert.equal(tested.roadmap.todayDay,day,'Calendar day '+day)
    assert.equal(tested.roadmap.currentWeekIndex,expected,'Dashboard week at Day '+day)
    assert.equal(tested.roadmap.completed,1,'Existing checkbox must survive read')
  }
  // Every day of the program belongs to exactly one canonical week.
  for(let day=1;day<=90;day++){
    const matches=roadmapWeekRanges.filter(r=>day>=r.start&&day<=r.end)
    assert.equal(matches.length,1,'Day '+day+' has one week')
    assert.equal(roadmapWeekIndexForDay(day),roadmapWeekRanges.indexOf(matches[0]))
  }
  // Month-boundary and leap-day dates use calendar days, not elapsed hours.
  const leap=snapshot({'nj-90-day-plan-progress-v1':asJson({
    startDate:'2028-02-29',checked:{w1t1:true}
  })},new Date(2028,2,29))
  assert.equal(leap.roadmap.todayDay,30)
  assert.equal(leap.roadmap.currentWeekIndex,3)
  assert.equal(leap.roadmap.milestones[0].date.includes('03'),true)

  const allDone = Object.fromEntries(roadmapTasks.map(t=>[t.id,true]))
  assert.equal(snapshot({'nj-90-day-plan-progress-v1':asJson({checked:allDone})}).roadmap.nextTask,null)

  const quiz1 = p1[0], quiz3 = p3[0], quiz5 = p5[0]
  const savedPaper1 = asJson({active:true,finished:true,mode:'quick',questionIds:[quiz1.id],answers:{[quiz1.id]:quiz1.answer}})
  const savedPaper3 = asJson({active:true,finished:false,mode:'chapter',questionIds:[quiz3.id],answers:{}})
  const quizzes = snapshot({'new-joiner-paper1-mock-v1':savedPaper1,'new-joiner-paper3-mock-v1':savedPaper3})
  assert.equal(quizzes.modules[0].state,'recorded')
  assert.equal(quizzes.modules[0].score,'100%（練習）')
  assert.equal(quizzes.modules[1].state,'working')
  assert.equal(quizzes.modules[1].completed,0)
  assert.equal(quizzes.resume.id,'paper3')
  const paper5Saved=asJson({active:true,finished:true,mode:'full',questionIds:[quiz5.id],answers:{[quiz5.id]:quiz5.answer}})
  const withFive=snapshot({'new-joiner-paper5-mock-v1':paper5Saved})
  assert.equal(withFive.modules[2].state,'recorded')
  assert.equal(withFive.modules[2].score,'100%（練習）')
  assert.equal(withFive.savedModuleCount,1)

  const scenario=trainingScenarios[0]
  const a=Object.fromEntries(scenario.steps.map(s=>[s.key,s.choices.findIndex(c=>c.points===10)]))
  const first = snapshot({'nj-first-client-simulator-v1':asJson({scenario:scenario.id,phase:'result',answers:a})})
  assert.equal(first.modules[4].score,'100/100（練習）')

  const fnaAnswers=Object.fromEntries(fnaSteps.map(s=>[s.id,s.options.findIndex(o=>o.points===10)]))
  const fna=snapshot({'nj-fna-first-meeting-v1':asJson({caseId:'family',phase:'report',answers:fnaAnswers})})
  assert.equal(fna.modules[3].score,'80/80（練習）')

  const objection=objectionCases[0]
  const objectionAnswers=Object.fromEntries(objection.steps.map((s,i)=>[i,s.options.findIndex(o=>o.points===10)]))
  const roleplay=snapshot({'nj-objection-roleplay-v1':asJson({caseId:objection.id,screen:'review',answers:objectionAnswers})})
  assert.equal(roleplay.modules[5].score,'30/30（練習）')

  const serviceScenario=serviceScenarios[0]
  const serviceAnswers=Object.fromEntries(serviceScenario.steps.map((step,i)=>[i,step.options.findIndex(c=>c.points===10)]))
  const policyService=snapshot({'nj-service-roleplay-v1':asJson({
    scenarioId:serviceScenario.id,screen:'result',answers:serviceAnswers
  })})
  assert.equal(policyService.modules[6].score,'30/30（練習）')
  assert.equal(policyService.modules[6].state,'recorded')
  const inProgressService=snapshot({'nj-service-roleplay-v1':asJson({
    scenarioId:serviceScenario.id,screen:'play',answers:{0:serviceAnswers[0]}
  })})
  assert.equal(inProgressService.modules[6].completed,1)
  assert.equal(inProgressService.modules[6].state,'working')
  const invalidService=snapshot({'nj-service-roleplay-v1':asJson({
    scenarioId:'not-real',screen:'result',answers:{0:0,1:0,2:0}
  })})
  assert.equal(invalidService.modules[6].state,'idle')

  const mentor=snapshot({'nj-mentor-review-v1':asJson({
    ratings:{'0:qualification':3,'1:product':1,foo:99},agenda:{'1:review':true,'13:next':true}
  })})
  assert.equal(mentor.assessed,2)
  assert.equal(mentor.coachingAgenda,2)
  assert.equal(mentor.modules[7].state,'working')
  assert.equal(mentor.savedModuleCount,1)
  const invalid=snapshot({'nj-90-day-plan-progress-v1':asJson({startDate:'2026-02-31',checked:{}})})
  assert.equal(invalid.roadmap.startDate,'')
  console.log('Verified dashboard: empty/corrupt data, 52 tasks, 90-day calendar boundaries, IIQE x3, roleplays x4, mentor and no writes.')
} finally {
  rmSync(tmp,{recursive:true,force:true})
}
