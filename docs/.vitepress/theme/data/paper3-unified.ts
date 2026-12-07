// Paper III company reviewed (six exact repeats removed) + original practice.
// Keep all source files unchanged and preserve company IDs for existing study records.
import company from './company-quiz/paper3-curated.json'
import reviews from './quality/paper3-explanations.json'
import {practiceQuestions as original, type PracticeQuestion} from './paper3-questions'

export type Paper3Tagged = PracticeQuestion & {source:'company'|'original'; reviewNeeded?:boolean}
// Repair only visual line wraps introduced when extracting PDF text. Keep source JSON untouched.
const tidy = (s:string) => String(s||'').replace(/([\u3400-\u9fff])[ \t]*\n[ \t]*([\u3400-\u9fff])/g,'$1$2')
  .replace(/([\u3400-\u9fff])[ \t]+(?=[\u3400-\u9fff])/g,'$1')
const editorial = reviews as Record<string,{explanation:string;referenceUrl:string;referenceSection:string;reviewStage:string}>
export const pendingExplanation = (e: string) => /此題暫無解析|暫無解析|未提供解析|未逐題附有文字解析|參考答案.*請|附答案.*核對|詳細解釋.*參考/.test(String(e||''))
const norm = (s:string) => String(s||'').normalize('NFKC').toLowerCase().replace(/[\s\u200b\u3000，。？！?、；："'‘’“”（）()【】［］\[\]·,.;:！\-—–]/g,'')
const key = (q:PracticeQuestion) => [q.chapter,norm(q.question),norm(q.options[q.answer]),q.options.map(norm).sort().join('|')].join('::')
const companyQuestions:Paper3Tagged[] = company.questions.map(q=>{
  const reviewed=editorial[q.id]
  return {...q,question:tidy(q.question),source:'company',
    explanation:reviewed?.explanation ?? q.explanation,
    reviewNeeded:reviewed?false:pendingExplanation(q.explanation),
    referenceUrl:reviewed?.referenceUrl,referenceSection:reviewed?.referenceSection,
    reviewStage:reviewed?.reviewStage}
})
const known = new Set(companyQuestions.map(key))
const duplicateOriginalIds = original.filter(q=>known.has(key(q))).map(q=>q.id)
const uniqueOriginal:Paper3Tagged[] = original.filter(q=>!known.has(key(q))).map(q=>({...q,id:'original-'+q.id,source:'original',reviewNeeded:pendingExplanation(q.explanation)}))
export const paper3Stats = {
  originalCompany:1070, reviewedCompany:companyQuestions.length,
  originalQuestions:original.length, includedOriginal:uniqueOriginal.length, crossSourceExactDuplicates:duplicateOriginalIds.length,
  pendingCompany:companyQuestions.filter(q=>q.reviewNeeded).length
}
export const paper3UnifiedBank = {edition:company.edition,questions:[...companyQuestions,...uniqueOriginal]}
