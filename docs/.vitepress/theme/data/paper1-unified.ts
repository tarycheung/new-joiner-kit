// IIQE Paper I: merge reviewed company questions with independently written practice questions.
// Raw company and original teaching question banks stay unchanged for audit and rollback.
import company from './company-quiz/paper1-curated.json'
import reviewBatch01 from './paper1-explanation-review-batch01.json'
import { practiceQuestions as originalQuestions, type PracticeQuestion } from './paper1-questions'

export type TaggedQuestion = PracticeQuestion & { source: 'company' | 'original' }
const normalize = (text: string) => String(text || '').normalize('NFKC').toLowerCase()
  .replace(/[\s，。？！?、；："'‘’“”（）()【】［］\[\]·,.;:！\-—–]/g, '')

function exactKey(question: PracticeQuestion): string {
  // Preserve different distractors and case scenarios, even when concepts overlap.
  return [question.chapter, normalize(question.question),
    normalize(question.options[question.answer]),
    [...question.options.map(normalize)].sort().join('|')].join('::')
}

const reviewById = new Map(reviewBatch01.map(q => [q.id, q]))
// Preserve the exact original ranking inputs, even when an OCR typo is corrected.
const originalExplanationById = new Map(company.questions.map(q => [q.id, q.explanation]))
export function paper1RankingExplanation(q: TaggedQuestion): string {
  return q.source === 'company' ? originalExplanationById.get(q.id) ?? q.explanation : q.explanation
}
const companyQuestions: TaggedQuestion[] = company.questions.map(q => {
  const review = reviewById.get(q.id)
  if (review && (review.before !== q.explanation || review.answer !== q.answer ||
      review.pageNumber !== q.pageNumber || review.sourceNumber !== q.sourceNumber))
    throw new Error('Paper I editorial review source changed: ' + q.id)
  return { ...q, explanation: review?.after ?? q.explanation, source: 'company' }
})
const companyFingerprints = new Set(companyQuestions.map(exactKey))
export const originalOverlapIds = originalQuestions.filter(q => companyFingerprints.has(exactKey(q))).map(q => q.id)
const uniqueOriginal: TaggedQuestion[] = originalQuestions
  .filter(q => !companyFingerprints.has(exactKey(q)))
  .map(q => ({ ...q, id: 'original-' + q.id, source: 'original' }))

export const paper1Stats = {
  rawCompany: 1427,
  reviewedCompany: companyQuestions.length,
  rawOriginal: originalQuestions.length,
  retainedOriginal: uniqueOriginal.length,
  crossSourceExactOverlaps: originalOverlapIds.length
}
export const paper1UnifiedBank = {
  // Keep prior company storage namespace to recover earlier company exam sessions.
  edition: company.edition,
  questions: [...companyQuestions, ...uniqueOriginal]
}
