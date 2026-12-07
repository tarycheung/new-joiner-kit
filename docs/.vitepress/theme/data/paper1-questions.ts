// Paper I original educational mock questions based on PEAK's published seven-section syllabus.
// Not official examination questions, not reproduced from commercial or internal question banks.
import { chapter1 } from './paper1-chapters/ch1'
import { chapter2 } from './paper1-chapters/ch2'
import { chapter3 } from './paper1-chapters/ch3'
import { chapter4 } from './paper1-chapters/ch4'
import { chapter5 } from './paper1-chapters/ch5'
import { chapter6 } from './paper1-chapters/ch6'
import { chapter7 } from './paper1-chapters/ch7'

export type DraftQuestion = [question: string, options: string[], answer: number, explanation: string]
export interface PracticeQuestion {
  id: string
  chapter: number
  question: string
  options: string[]
  answer: number
  explanation: string
  sourceNumber?: number
  pageNumber?: number
  source?: 'company' | 'original'
  reviewNeeded?: boolean
  referenceUrl?: string
  referenceSection?: string
  reviewStage?: string
}
export const chapterNames = [
  '風險與保險',
  '法律原則',
  '保險原則',
  '保險公司的核心職能',
  '香港保險業架構',
  '保險業監管框架',
  '道德及其他相關議題'
]
const groups: DraftQuestion[][] = [chapter1, chapter2, chapter3, chapter4, chapter5, chapter6, chapter7]
export const chapterQuestionCounts = groups.map(g => g.length)
const expectedCounts = [14, 16, 26, 13, 10, 13, 11]
if (chapterQuestionCounts.some((n, i) => n !== expectedCounts[i])) {
  throw Error('Unexpected Paper I question count by chapter')
}

function seedFrom(question: string): number {
  let hash = 2166136261
  for (const char of question) {
    hash ^= char.codePointAt(0) || 0
    hash = Math.imul(hash, 16777619)
  }
  return hash >>> 0
}

function reorder(raw: DraftQuestion, chapter: number, idx: number): PracticeQuestion {
  const [question, options, answer, explanation] = raw
  if (options.length !== 4 || !Number.isInteger(answer) || answer < 0 || answer > 3) {
    throw Error('Invalid Paper I question: ' + (chapter + 1) + '/' + (idx + 1))
  }
  const order = [0, 1, 2, 3]
  let seed = seedFrom(question)
  for (let i = 3; i > 0; i--) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    const j = seed % (i + 1)
    ;[order[i], order[j]] = [order[j], order[i]]
  }
  return {
    id: `${chapter + 1}-${idx + 1}`,
    chapter: chapter + 1,
    question,
    options: order.map(i => options[i]),
    answer: order.indexOf(answer),
    explanation
  }
}

export const practiceQuestions: PracticeQuestion[] = groups.flatMap((group, c) => group.map((draft, i) => reorder(draft, c, i)))
