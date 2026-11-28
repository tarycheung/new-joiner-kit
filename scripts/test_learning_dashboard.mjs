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
  const [{practiceQuestions:p1},{practiceQuestions:p3},
    {trainingScenarios},{fnaSteps},{objectionCases},{serviceScenarios},{roadmapTasks}]=
      await Promise.all(['paper1','paper3','first','fna','objection','service','roadmap'].map(load))
  const makeStore = obj => ({
    getItem(key) { return Object.hasOwn(obj,key) ? obj[key] : null },
    setItem() { throw new Error('Dashboard must never overwrite source storage') }
  })
  const asJson = obj => JSON.stringify(obj)
  const snapshot = obj => readLearningDashboard(makeStore(obj),new Date(2026,10,28))
  const blank = snapshot({})
  assert.equal(blank.roadmap.completed,0)
  assert.equal(blank.roadmap.total,52)
  assert.equal(blank.savedModuleCount,0)
  assert.equal(blank.modules.length,7)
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
  const allDone = Object.fromEntries(roadmapTasks.map(t=>[t.id,true]))
  assert.equal(snapshot({'nj-90-day-plan-progress-v1':asJson({checked:allDone})}).roadmap.nextTask,null)

  const quiz1 = p1[0], quiz3 = p3[0]
  const savedPaper1 = asJson({active:true,finished:true,mode:'quick',questionIds:[quiz1.id],answers:{[quiz1.id]:quiz1.answer}})
  const savedPaper3 = asJson({active:true,finished:false,mode:'chapter',questionIds:[quiz3.id],answers:{}})
  const quizzes = snapshot({'new-joiner-paper1-mock-v1':savedPaper1,'new-joiner-paper3-mock-v1':savedPaper3})
  assert.equal(quizzes.modules[0].state,'recorded')
  assert.equal(quizzes.modules[0].score,'100%（練習）')
  assert.equal(quizzes.modules[1].state,'working')
  assert.equal(quizzes.modules[1].completed,0)
  assert.equal(quizzes.resume.id,'paper3')

  const scenario=trainingScenarios[0]
  const a=Object.fromEntries(scenario.steps.map(s=>[s.key,s.choices.findIndex(c=>c.points===10)]))
  const first = snapshot({'nj-first-client-simulator-v1':asJson({scenario:scenario.id,phase:'result',answers:a})})
  assert.equal(first.modules[3].score,'100/100（練習）')

  const fnaAnswers=Object.fromEntries(fnaSteps.map(s=>[s.id,s.options.findIndex(o=>o.points===10)]))
  const fna=snapshot({'nj-fna-first-meeting-v1':asJson({caseId:'family',phase:'report',answers:fnaAnswers})})
  assert.equal(fna.modules[2].score,'80/80（練習）')

  const objection=objectionCases[0]
  const objectionAnswers=Object.fromEntries(objection.steps.map((s,i)=>[i,s.options.findIndex(o=>o.points===10)]))
  const roleplay=snapshot({'nj-objection-roleplay-v1':asJson({caseId:objection.id,screen:'review',answers:objectionAnswers})})
  assert.equal(roleplay.modules[4].score,'30/30（練習）')

  const serviceScenario=serviceScenarios[0]
  const serviceAnswers=Object.fromEntries(serviceScenario.steps.map((step,i)=>[i,step.options.findIndex(c=>c.points===10)]))
  const policyService=snapshot({'nj-service-roleplay-v1':asJson({
    scenarioId:serviceScenario.id,screen:'result',answers:serviceAnswers
  })})
  assert.equal(policyService.modules[5].score,'30/30（練習）')
  assert.equal(policyService.modules[5].state,'recorded')
  const inProgressService=snapshot({'nj-service-roleplay-v1':asJson({
    scenarioId:serviceScenario.id,screen:'play',answers:{0:serviceAnswers[0]}
  })})
  assert.equal(inProgressService.modules[5].completed,1)
  assert.equal(inProgressService.modules[5].state,'working')
  const invalidService=snapshot({'nj-service-roleplay-v1':asJson({
    scenarioId:'not-real',screen:'result',answers:{0:0,1:0,2:0}
  })})
  assert.equal(invalidService.modules[5].state,'idle')

  const mentor=snapshot({'nj-mentor-review-v1':asJson({
    ratings:{'0:qualification':3,'1:product':1,foo:99},agenda:{'1:review':true,'13:next':true}
  })})
  assert.equal(mentor.assessed,2)
  assert.equal(mentor.coachingAgenda,2)
  assert.equal(mentor.modules[6].state,'working')
  assert.equal(mentor.savedModuleCount,1)
  const invalid=snapshot({'nj-90-day-plan-progress-v1':asJson({startDate:'2026-02-31',checked:{}})})
  assert.equal(invalid.roadmap.startDate,'')
  console.log('Verified dashboard: empty/corrupt data, 52 tasks, dates, IIQE x2, roleplays x4, mentor and no writes.')
} finally {
  rmSync(tmp,{recursive:true,force:true})
}
