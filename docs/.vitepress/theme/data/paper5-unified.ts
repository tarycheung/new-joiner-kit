// Paper V aggregation (existing company dedup preserved) + 30 original teaching questions.
// The provided company sources contain reference answers, mostly without genuine explanations;
// reviewNeeded is a transparent pending-verification flag, NOT an invented explanation.
import company from './company-quiz/paper5'
import {practiceQuestions as original, type PracticeQuestion} from './paper5-questions'
export type Paper5Tagged = PracticeQuestion & {source:'company'|'original';reviewNeeded?:boolean}
export const pendingExplanation = (e:string) =>
  /未逐題附有文字解析|原公司題庫附答案|依所附.*參考答案|詳細解釋.*請參考|參考答案.*最新規定|此題暫無解析|暫無解析/.test(String(e||''))
const norm = (s:string) => String(s||'').normalize('NFKC').toLowerCase().replace(/[\s\u200b\u3000，。？！?、；："'‘’“”（）()【】［］\[\]·,.;:！\-—–]/g,'')
const key = (q:PracticeQuestion) => [q.chapter,norm(q.question),norm(q.options[q.answer]),q.options.map(norm).sort().join('|')].join('::')
const companyQuestions:Paper5Tagged[] = company.questions.map(q=>({...q,source:'company',reviewNeeded:pendingExplanation(q.explanation)}))
const known = new Set(companyQuestions.map(key))
export const duplicateOriginalIds = original.filter(q=>known.has(key(q))).map(q=>q.id)
const uniqueOriginal:Paper5Tagged[] = original.filter(q=>!known.has(key(q))).map(q=>({...q,id:'original-'+q.id,source:'original',reviewNeeded:pendingExplanation(q.explanation)}))
export const paper5Stats = {
  companyQuestions:companyQuestions.length, originalQuestions:original.length,
  includedOriginal:uniqueOriginal.length, crossSourceExactDuplicates:duplicateOriginalIds.length,
  companyPendingExplanation:companyQuestions.filter(q=>q.reviewNeeded).length
}
export const paper5UnifiedBank = {edition:company.edition,questions:[...companyQuestions,...uniqueOriginal]}
