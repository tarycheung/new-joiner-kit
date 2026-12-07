// Paper V aggregation (existing company dedup preserved) + 30 original teaching questions.
// The provided company sources contain reference answers, mostly without genuine explanations;
// reviewNeeded is a transparent pending-verification flag, NOT an invented explanation.
import company from './company-quiz/paper5'
import reviews from './quality/paper5-explanations.json'
import ocrReview from './quality/paper5-ocr-review.json'
import {practiceQuestions as original, type PracticeQuestion} from './paper5-questions'
export type Paper5Tagged = PracticeQuestion & {source:'company'|'original';reviewNeeded?:boolean}
// Repair only visual line wraps introduced when extracting PDF text. Keep source JSON untouched.
const tidy = (s:string) => String(s||'').replace(/([\u3400-\u9fff])[ \t]*\n[ \t]*([\u3400-\u9fff])/g,'$1$2')
  .replace(/([\u3400-\u9fff])[ \t]+(?=[\u3400-\u9fff])/g,'$1')
const editorial = reviews as Record<string,{explanation:string;referenceUrl:string;referenceSection:string;reviewStage:string}>
const corrections=ocrReview.fixes as Record<string,{from:string;to:string;reason:string}>
const quarantine=ocrReview.quarantine as Record<string,string>
const knownCompanyIds=new Set(company.questions.map(q=>q.id))
for(const id of [...Object.keys(corrections),...Object.keys(quarantine)])
  if(!knownCompanyIds.has(id))throw new Error('Unknown Paper V OCR review ID: '+id)
export const pendingExplanation = (e:string) =>
  /未逐題附有文字解析|原公司題庫附答案|依所附.*參考答案|詳細解釋.*請參考|參考答案.*最新規定|此題暫無解析|暫無解析/.test(String(e||''))
const norm = (s:string) => String(s||'').normalize('NFKC').toLowerCase().replace(/[\s\u200b\u3000，。？！?、；："'‘’“”（）()【】［］\[\]·,.;:！\-—–]/g,'')
const key = (q:PracticeQuestion) => [q.chapter,norm(q.question),norm(q.options[q.answer]),q.options.map(norm).sort().join('|')].join('::')
const companyQuestions:Paper5Tagged[] = company.questions.filter(q=>!quarantine[q.id]).map(q=>{
  const reviewed=editorial[q.id]
  const fix=corrections[q.id]
  if(fix && !q.question.includes(fix.from))throw new Error('OCR repair source no longer matches '+q.id)
  const question=tidy(fix?q.question.replace(fix.from,fix.to):q.question)
  return {...q,question,source:'company',
    explanation:reviewed?.explanation ?? q.explanation,
    reviewNeeded:reviewed?false:pendingExplanation(q.explanation),
    referenceUrl:reviewed?.referenceUrl,referenceSection:reviewed?.referenceSection,
    reviewStage:reviewed?.reviewStage}
})
const known = new Set(companyQuestions.map(key))
export const duplicateOriginalIds = original.filter(q=>known.has(key(q))).map(q=>q.id)
const uniqueOriginal:Paper5Tagged[] = original.filter(q=>!known.has(key(q))).map(q=>({...q,id:'original-'+q.id,source:'original',reviewNeeded:pendingExplanation(q.explanation)}))
export const paper5Stats = {
  companyQuestions:companyQuestions.length, rawReviewedCompany:company.questions.length,
  quarantinedOCRQuestions:Object.keys(quarantine).length,safeOCRCorrections:Object.keys(corrections).length,
  originalQuestions:original.length,
  includedOriginal:uniqueOriginal.length, crossSourceExactDuplicates:duplicateOriginalIds.length,
  companyPendingExplanation:companyQuestions.filter(q=>q.reviewNeeded).length
}
export const paper5UnifiedBank = {edition:company.edition,questions:[...companyQuestions,...uniqueOriginal]}
