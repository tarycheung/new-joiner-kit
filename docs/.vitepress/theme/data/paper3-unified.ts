// Paper III company reviewed (six exact repeats removed) + original practice.
// Keep all source files unchanged and preserve company IDs for existing study records.
import company from './company-quiz/paper3-curated.json'
import {practiceQuestions as original, type PracticeQuestion} from './paper3-questions'

export type Paper3Tagged = PracticeQuestion & {source:'company'|'original'; reviewNeeded?:boolean}
export const pendingExplanation = (e: string) => /此題暫無解析|暫無解析|未提供解析|未逐題附有文字解析|參考答案.*請|附答案.*核對|詳細解釋.*參考/.test(String(e||''))
const norm = (s:string) => String(s||'').normalize('NFKC').toLowerCase().replace(/[\s\u200b\u3000，。？！?、；："'‘’“”（）()【】［］\[\]·,.;:！\-—–]/g,'')
const key = (q:PracticeQuestion) => [q.chapter,norm(q.question),norm(q.options[q.answer]),q.options.map(norm).sort().join('|')].join('::')
const companyQuestions:Paper3Tagged[] = company.questions.map(q=>({...q,source:'company',reviewNeeded:pendingExplanation(q.explanation)}))
const known = new Set(companyQuestions.map(key))
const duplicateOriginalIds = original.filter(q=>known.has(key(q))).map(q=>q.id)
const uniqueOriginal:Paper3Tagged[] = original.filter(q=>!known.has(key(q))).map(q=>({...q,id:'original-'+q.id,source:'original',reviewNeeded:pendingExplanation(q.explanation)}))
export const paper3Stats = {
  originalCompany:1070, reviewedCompany:companyQuestions.length,
  originalQuestions:original.length, includedOriginal:uniqueOriginal.length, crossSourceExactDuplicates:duplicateOriginalIds.length,
  pendingCompany:companyQuestions.filter(q=>q.reviewNeeded).length
}
export const paper3UnifiedBank = {edition:company.edition,questions:[...companyQuestions,...uniqueOriginal]}
