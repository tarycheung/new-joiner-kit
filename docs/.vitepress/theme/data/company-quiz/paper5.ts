// Unified Paper V company study bank. The website deliberately does not rank or advertise publishers.
// Keep the original edition key to preserve existing browser records and IDs.
import one from './paper5-part1.json'
import two from './paper5-part2.json'
import three from './paper5-part3.json'
import four from './paper5-part4.json'
import five from './paper5-part5.json'
import supplementA from './paper5-pru-202607-a.json'
import supplementB from './paper5-pru-202607-b.json'
import supplementAugust from './paper5-pru-202608.json'
import bilingualA from './paper5-aia-main-a.json'
import bilingualB from './paper5-aia-main-b.json'
import bilingualC from './paper5-aia-main-c.json'
import bilingualMonthly from './paper5-aia-month.json'
import type { PracticeQuestion } from '../paper5-questions'

const raw: PracticeQuestion[] = [
  ...one, ...two, ...three, ...four, ...five,
  ...supplementA, ...supplementB, ...supplementAugust,
  ...bilingualA, ...bilingualB, ...bilingualC, ...bilingualMonthly
]

// Ignore spacing and punctuation variations, but never infer that similar concepts
// are the same question. Match the question text AND its correct answer text; distractor variants can be duplicates.
const normalize = (s: string) =>
  String(s || '').normalize('NFKC')
    .replace(/[\s\u200b\u200c\u200d\u3000，。！？：；、「」『』（）()《》·•_\-—–]/g, '')
    .toLowerCase()

const byExact = new Map<string, PracticeQuestion>()
const byStemAndChoices = new Map<string, Set<string>>()
const excludedMalformed: string[] = []
let duplicateCount = 0

for (const question of raw) {
  const stem = normalize(question.question)
  const choices = question.options.map(normalize)
  if (
    !Number.isInteger(question.answer) || question.answer < 0 || question.answer > 3 ||
    stem.length < 8 || choices.length !== 4 ||
    choices.some(choice => choice.length < 2) ||
    new Set(choices).size !== 4 ||
    !Number.isInteger(question.chapter) || question.chapter < 1 || question.chapter > 5
  ) {
    excludedMalformed.push(question.id)
    continue
  }
  const baseKey = stem + '|' + [...choices].sort().join('|')
  const correctText = choices[question.answer]
  const exactKey = stem + '|' + correctText
  const known = byStemAndChoices.get(baseKey) ?? new Set<string>()
  known.add(correctText)
  byStemAndChoices.set(baseKey, known)
  if (byExact.has(exactKey)) {
    duplicateCount++
    continue
  }
  byExact.set(exactKey, question)
}

// Exclude conflicting answers from the public quiz rather than choosing
// one source silently. They can be investigated against the source PDF.
const conflictBases = new Set([...byStemAndChoices].filter(([, answers]) => answers.size > 1).map(([key]) => key))
const questions = [...byExact].filter(([, value]) => {
  const stem = normalize(value.question)
  const choices = value.options.map(normalize)
  const baseKey = stem + '|' + [...choices].sort().join('|')
  return !conflictBases.has(baseKey)
}).map(([, value]) => value)

export const mergeAudit = {
  imported: raw.length,
  excludedMalformed: excludedMalformed.length,
  duplicatesRemoved: duplicateCount,
  answerConflictGroups: conflictBases.size,
  available: questions.length
}

export default {
  edition: 'ML-P5-2025-01',
  questions
}
