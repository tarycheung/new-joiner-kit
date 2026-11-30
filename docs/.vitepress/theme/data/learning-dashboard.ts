// Shared read-only dashboard adapter for existing local-only training tools.
// It NEVER writes, migrates or deletes the source tools' localStorage keys.
import { roadmapTasks, roadmapWeeks, roadmapWeekIndexForDay } from './90-day-plan'
import { practiceQuestions as paper1Questions } from './paper1-questions'
import { practiceQuestions as paper3Questions } from './paper3-questions'
import { practiceQuestions as paper5Questions } from './paper5-questions'
import { trainingScenarios } from './first-client-scenarios'
import { fnaCases, fnaSteps } from './fna-interviews'
import { objectionCases } from './objection-cases'
import { serviceScenarios } from './service-scenarios'
import { mentorCompetencies, weeklyAgenda } from './mentor-review'

export interface StorageReader { getItem(key: string): string | null }
export type DashboardState = 'idle' | 'working' | 'recorded'
export interface LearningModule {
  id: string
  title: string
  href: string
  group: string
  description: string
  state: DashboardState
  detail: string
  score?: string
  completed: number
  total: number
}
export interface RoadmapOverview {
  completed: number
  total: number
  percent: number
  phases: { days: number; done: number; total: number; percent: number }[]
  startDate: string
  todayDay: number | null
  currentWeekIndex: number
  currentWeekLabel: string
  nextTask: { title: string; detail: string; href: string; weekLabel: string } | null
  milestones: { day: number; date: string }[]
}
export interface DashboardOverview {
  roadmap: RoadmapOverview
  modules: LearningModule[]
  assessed: number
  coachingAgenda: number
  savedModuleCount: number
  resume: LearningModule | null
}

function safeRead(store: StorageReader, key: string): Record<string, any> | null {
  try {
    const raw = store.getItem(key)
    if (!raw) return null
    const data: unknown = JSON.parse(raw)
    return data !== null && typeof data === 'object' && !Array.isArray(data) ? data as Record<string, any> : null
  } catch { return null }
}
function record(value: unknown): Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value) ? value as Record<string, unknown> : {}
}
function choice(v: unknown, limit: number): v is number {
  return Number.isInteger(v) && typeof v === 'number' && v >= 0 && v < limit
}
function validDate(value: unknown): string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return ''
  const d = new Date(value + 'T00:00:00Z')
  return Number.isFinite(d.getTime()) && d.toISOString().startsWith(value) ? value : ''
}
function datePlus(start: string, day: number): string {
  if (!start) return '未設定'
  const d = new Date(start + 'T00:00:00Z')
  d.setUTCDate(d.getUTCDate() + day - 1)
  return new Intl.DateTimeFormat('zh-HK', { timeZone: 'UTC', year: 'numeric', month: '2-digit', day: '2-digit' }).format(d)
}
function dayNumber(start: string, now: Date): number | null {
  if (!start) return null
  // Compare calendar dates, not elapsed hours (DST may change day length).
  const base = Date.parse(start + 'T00:00:00Z')
  const today = Date.UTC(now.getFullYear(),now.getMonth(),now.getDate())
  return Math.floor((today - base) / 86400000) + 1
}
function roadmapOverview(store: StorageReader, now: Date): RoadmapOverview {
  const saved = safeRead(store,'nj-90-day-plan-progress-v1')
  const checked = record(saved?.checked)
  const validIds = new Set(roadmapTasks.map(t=>t.id))
  const done = new Set(Object.entries(checked).filter(([id,v])=>validIds.has(id)&&v===true).map(([id])=>id))
  const startDate = validDate(saved?.startDate)
  const todayDay = dayNumber(startDate,now)
  const index = todayDay === null
    ? Math.max(0, roadmapWeeks.findIndex(w => w.tasks.some(t => !done.has(t.id))))
    : roadmapWeekIndexForDay(todayDay)
  const week = roadmapWeeks[index] || roadmapWeeks[0]
  const current = week.tasks.find(t=>!done.has(t.id))
  const fallback = roadmapWeeks.flatMap(w=>w.tasks.map(t=>({week:w,task:t}))).find(x=>!done.has(x.task.id))
  const recommendation = current ? {week,task:current} : fallback
  const phases = [0,1,2].map(i=>{
    const tasks = roadmapWeeks.filter(w=>w.phase===i).flatMap(w=>w.tasks)
    const count = tasks.filter(t=>done.has(t.id)).length
    return {days:[30,60,90][i],done:count,total:tasks.length,percent:Math.round(count/tasks.length*100)}
  })
  return {
    completed:done.size,total:roadmapTasks.length,percent:Math.round(done.size/roadmapTasks.length*100),
    phases,startDate,todayDay,currentWeekIndex:index,currentWeekLabel:week.label,
    nextTask:recommendation ? {title:recommendation.task.title,detail:recommendation.task.detail,href:recommendation.task.href,weekLabel:recommendation.week.label} : null,
    milestones:[30,60,90].map(day=>({day,date:datePlus(startDate,day)}))
  }
}
function readQuiz(store: StorageReader, paper:1|3|5): LearningModule {
  const q = paper===1?paper1Questions:paper===3?paper3Questions:paper5Questions
  const saved=safeRead(store,'new-joiner-paper'+paper+'-mock-v1')
  const byId=new Map(q.map(x=>[x.id,x]))
  const ids: unknown = saved?.questionIds
  const base={id:'paper'+paper,title:'IIQE 卷'+(paper===1?'一':paper===3?'三':'五')+'模擬練習',href:'/iiqe-paper'+paper,
    group:'考牌練習',description:'查看目前或最近一次模擬練習（非正式考試結果）'}
  if(!saved?.active || !Array.isArray(ids) || ids.length===0 || !ids.every(x=>typeof x==='string'&&byId.has(x))) {
    return {...base,state:'idle',detail:'尚無可讀取的本機練習',completed:0,total:0}
  }
  const answers=record(saved.answers)
  const count=ids.filter((id:string)=>choice(answers[id],byId.get(id)!.options.length)).length
  const modeLabel=saved.mode==='full'?'完整模擬':saved.mode==='chapter'?'按章練習':'快速練習'
  if(saved.finished===true){
    const correct=ids.filter((id:string)=>answers[id]===byId.get(id)!.answer).length
    const pct=Math.round(correct/ids.length*100)
    return {...base,state:'recorded',completed:ids.length,total:ids.length,
      detail:'最近一次已提交 · '+modeLabel+' · '+ids.length+'題',score:pct+'%（練習）'}
  }
  return {...base,state:'working',completed:count,total:ids.length,
    detail:'作答中 · '+modeLabel+' · '+count+'/'+ids.length+'題'}
}
function readFirstClient(store: StorageReader): LearningModule {
  const base={id:'first-client',title:'虛擬客戶首單演練',href:'/first-client-simulation',
    group:'實戰判斷',description:'10個決策關卡 · 顯示最近一次情境'}
  const saved=safeRead(store,'nj-first-client-simulator-v1')
  const s=trainingScenarios.find(x=>x.id===saved?.scenario)
  if(!s || !['play','result'].includes(saved?.phase))
    return {...base,state:'idle',detail:'尚無進行中的情境',completed:0,total:10}
  const a=record(saved?.answers)
  const count=s.steps.filter(step=>choice(a[step.key],step.choices.length)).length
  if(count===10 && saved?.phase==='result'){
    const value=s.steps.reduce((n,step)=>n+step.choices[a[step.key] as number].points,0)
    return {...base,state:'recorded',completed:10,total:10,
      detail:'最近一次已完成 · '+s.label,score:value+'/100（練習）'}
  }
  return {...base,state:'working',completed:count,total:10,detail:'進行中 · '+s.label+' · '+count+'/10關'}
}
function readFna(store: StorageReader): LearningModule {
  const base={id:'fna',title:'首次面談與 FNA 提問',href:'/fna-interview',
    group:'溝通練習',description:'8回合面談 · 顯示最近一次虛擬練習'}
  const saved=safeRead(store,'nj-fna-first-meeting-v1')
  const caseName=fnaCases.find(c=>c.id===saved?.caseId)?.label
  if(!caseName || !['interview','report'].includes(saved?.phase))
    return {...base,state:'idle',detail:'尚無進行中的面談',completed:0,total:8}
  const a=record(saved?.answers)
  const count=fnaSteps.filter(s=>choice(a[s.id],s.options.length)).length
  if(count===8 && saved?.phase==='report'){
    const sum=fnaSteps.reduce((n,s)=>n+s.options[a[s.id] as number].points,0)
    return {...base,state:'recorded',completed:8,total:8,
      detail:'最近一次已完成 · '+caseName,score:sum+'/80（練習）'}
  }
  return {...base,state:'working',completed:count,total:8,detail:'進行中 · '+caseName+' · '+count+'/8回合'}
}
function readObjection(store: StorageReader): LearningModule {
  const base={id:'objection',title:'客戶異議與溝通演練',href:'/objection-roleplay',
    group:'溝通練習',description:'3回合 · 顯示最近一次虛構客戶異議'}
  const saved=safeRead(store,'nj-objection-roleplay-v1')
  const s=objectionCases.find(c=>c.id===saved?.caseId)
  if(!s||!['roleplay','review'].includes(saved?.screen))
    return {...base,state:'idle',detail:'尚無進行中的異議練習',completed:0,total:3}
  const a=record(saved?.answers)
  const count=s.steps.filter((step,i)=>choice(a[i],step.options.length)).length
  if(count===3&&saved?.screen==='review'){
    const sum=s.steps.reduce((n,step,i)=>n+step.options[a[i] as number].points,0)
    return {...base,state:'recorded',completed:3,total:3,
      detail:'最近一次已完成 · '+s.title,score:sum+'/30（練習）'}
  }
  return {...base,state:'working',completed:count,total:3,detail:'進行中 · '+s.title+' · '+count+'/3回合'}
}
function readService(store: StorageReader): LearningModule {
  const base = {id:'service',title:'保單交付後與續保服務',href:'/policy-service',
    group:'保單服務',description:'3個服務決策回合 · 顯示最近一次虛構情境'}
  const saved = safeRead(store,'nj-service-roleplay-v1')
  const s = serviceScenarios.find(x=>x.id===saved?.scenarioId)
  if(!s || !['play','result'].includes(saved?.screen))
    return {...base,state:'idle',detail:'尚無進行中的售後服務練習',completed:0,total:3}
  const answers=record(saved.answers)
  const count=s.steps.filter((step,i)=>choice(answers[i],step.options.length)).length
  if(count===3 && saved.screen==='result'){
    const score=s.steps.reduce((n,step,i)=>n+step.options[answers[i] as number].points,0)
    return {...base,state:'recorded',detail:'最近一次已完成 · '+s.title,
      completed:3,total:3,score:score+'/30（練習）'}
  }
  return {...base,state:'working',detail:'進行中 · '+s.title+' · '+count+'/3回合',
    completed:count,total:3}
}
function readMentor(store: StorageReader): {module:LearningModule;assessed:number;agenda:number} {
  const saved=safeRead(store,'nj-mentor-review-v1')
  const ratings=record(saved?.ratings)
  const agenda=record(saved?.agenda)
  const assessed=[0,1,2].reduce((n,phase)=>n+mentorCompetencies.filter(x=>[1,2,3].includes(ratings[phase+':'+x.id] as number)).length,0)
  const agendaCount=Array.from({length:13},(_,i)=>i+1).reduce((n,week)=>n+weeklyAgenda.filter(a=>agenda[week+':'+a.id]===true).length,0)
  const module:LearningModule={id:'mentor',title:'主管帶教與能力驗收',href:'/mentor-review',group:'主管輔導',
    description:'已評估能力與每週輔導議程；不代表公司正式簽核',
    state:assessed||agendaCount?'working':'idle',detail:assessed+'／21項階段能力有觀察紀錄 · '+agendaCount+'／65項輔導議程已勾選',
    completed:assessed,total:21}
  return {module,assessed,agenda:agendaCount}
}
export function readLearningDashboard(store: StorageReader, now=new Date()):DashboardOverview {
  const roadmap=roadmapOverview(store,now)
  const mentor=readMentor(store)
  const modules=[
    readQuiz(store,1),readQuiz(store,3),readQuiz(store,5),readFna(store),
    readFirstClient(store),readObjection(store),readService(store),mentor.module
  ]
  return {roadmap,modules,assessed:mentor.assessed,coachingAgenda:mentor.agenda,
    savedModuleCount:modules.filter(m=>m.state!=='idle').length,
    resume:modules.find(m=>m.state==='working'&&m.id!=='mentor')||null
  }
}
