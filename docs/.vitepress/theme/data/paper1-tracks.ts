// Paper I learning paths: an auditable heuristic shortlist, not a PEAK-approved priority list.
// First cover EVERY company source-textbook page, then add diverse questions with substantive
// explanations and different examination forms. The 75-question blind exam draws ONLY from
// the 1,203 questions NOT selected for the core 300.
import { paper1UnifiedBank, paper1RankingExplanation, type TaggedQuestion } from './paper1-unified'

export const coreChapterTargets = [25, 55, 90, 30, 20, 55, 25] as const
const companyTargets = [20, 48, 80, 26, 17, 49, 20] as const
const originalTargets = [5, 7, 10, 4, 3, 6, 5] as const

const normalized = (s: string): string => String(s || '').normalize('NFKC').toLowerCase()
  .replace(/[\s，。？！?、；："'‘’“”（）()【】［］\[\]·,.;:！\-—–]/g, '')
const grams = (s: string): Set<string> => {
  const t = normalized(s)
  if (t.length <= 3) return new Set([t])
  const out = new Set<string>()
  for (let i = 0; i < t.length - 2; i++) out.add(t.slice(i, i + 3))
  return out
}
function dice(a: Set<string>, b: Set<string>): number {
  let common = 0
  for (const x of a) if (b.has(x)) common++
  return 2 * common / Math.max(1, a.size + b.size)
}
const all = paper1UnifiedBank.questions
const qgrams = new Map(all.map(q => [q.id, grams(q.question)]))
const egrams = new Map(all.map(q => [q.id, grams(paper1RankingExplanation(q))]))
const explanationLengths = new Map(all.map(q => [q.id, normalized(paper1RankingExplanation(q)).length]))
const substantive = (q: TaggedQuestion): boolean => (explanationLengths.get(q.id) || 0) >= 18
function quality(q: TaggedQuestion): number {
  const e = explanationLengths.get(q.id) || 0
  const stem = normalized(q.question).length
  const optionsUnique = new Set(q.options.map(normalized)).size
  return Math.min(140, e) * 0.45 + Math.min(120, stem) * 0.18
    + (optionsUnique === 4 ? 5 : -20)
    + (/[？?]|\b(i|ii|iii|iv)\b/i.test(q.question) ? 3 : 0)
    + (/[某|假設|如果|假如|個案|情況|例子|當|案例]/.test(q.question) ? 4 : 0)
    - (e < 18 ? 16 : 0)
    - (/[全皆對錯|以上全部皆是]/.test(q.options[q.answer]) ? 2 : 0)
}
// Cache each candidate's nearest already chosen stem/analysis, so mobile browsers do
// not repeatedly compute O(pool × selections²) similarities.
function choose(candidates: TaggedQuestion[], chosen: TaggedQuestion[], count: number, perPage: Map<number, number>): TaggedQuestion[] {
  const available = candidates.filter(q => !chosen.some(x => x.id === q.id)).map(q => ({
    q, base: quality(q), maxQuestion: 0, maxExplanation: 0
  }))
  const updateDistance = (selected: TaggedQuestion) => {
    const stem = qgrams.get(selected.id)!
    const explanation = egrams.get(selected.id)!
    for (const item of available) {
      if (item.q.chapter !== selected.chapter) continue
      item.maxQuestion = Math.max(item.maxQuestion, dice(qgrams.get(item.q.id)!, stem))
      item.maxExplanation = Math.max(item.maxExplanation, dice(egrams.get(item.q.id)!, explanation))
    }
  }
  for (const already of chosen) updateDistance(already)
  const result: TaggedQuestion[] = []
  for (let step = 0; step < count; step++) {
    if (!available.length) throw new Error('Not enough Paper I candidates to fill a chapter')
    let best = 0, highest = -Infinity
    for (let i = 0; i < available.length; i++) {
      const item = available[i]
      const points = item.base + 36 * (1 - item.maxQuestion) + 11 * (1 - item.maxExplanation)
        - (perPage.get(item.q.pageNumber ?? -1) || 0) * 4
      if (points > highest + 0.000001 || (Math.abs(points - highest) <= 0.000001 && item.q.id.localeCompare(available[best].q.id) < 0)) {
        best = i
        highest = points
      }
    }
    const selected = available.splice(best, 1)[0].q
    result.push(selected)
    if (selected.pageNumber !== undefined) perPage.set(selected.pageNumber, (perPage.get(selected.pageNumber) || 0) + 1)
    updateDistance(selected)
  }
  return result
}

const coreIds = new Set<string>()
const coverage = []
for (let chapter = 1; chapter <= 7; chapter++) {
  const bank = all.filter(q => q.chapter === chapter && q.source === 'company')
  const originals = all.filter(q => q.chapter === chapter && q.source === 'original')
  const byPage = new Map<number, TaggedQuestion[]>()
  for (const q of bank) {
    if (!Number.isInteger(q.pageNumber)) throw new Error('Company question missing source page: ' + q.id)
    const p = q.pageNumber!
    if (!byPage.has(p)) byPage.set(p, [])
    byPage.get(p)!.push(q)
  }
  if (byPage.size > companyTargets[chapter - 1]) throw new Error('Insufficient company quota for source-page coverage in chapter '+chapter)
  const chosen: TaggedQuestion[] = []
  const perPage = new Map<number, number>()
  // One strong representative from each distinct source page, no page left behind.
  for (const [page, pageItems] of [...byPage.entries()].sort((a,b)=>a[0]-b[0])) {
    const picked = choose(pageItems, chosen, 1, perPage)[0]
    if (!picked || picked.pageNumber !== page) throw new Error('Page representative selection failure')
    chosen.push(picked)
  }
  const extra = choose(bank, chosen, companyTargets[chapter - 1] - chosen.length, perPage)
  chosen.push(...extra)
  const selectedOriginals = choose(originals, chosen, originalTargets[chapter - 1], new Map<number, number>())
  chosen.push(...selectedOriginals)
  if (chosen.length !== coreChapterTargets[chapter - 1] || chosen.filter(q=>q.source==='original').length !== originalTargets[chapter - 1])
    throw new Error('Core chapter quota mismatch '+chapter)
  for (const q of chosen) coreIds.add(q.id)
  coverage.push({chapter, sourcePages: byPage.size, company: companyTargets[chapter - 1], original: originalTargets[chapter - 1], selected: chosen.length,
    shortExplanations: chosen.filter(q=>!substantive(q)).length})
}
export const paper1CoreQuestions = all.filter(q => coreIds.has(q.id))
export const paper1BlindQuestions = all.filter(q => !coreIds.has(q.id))
if (paper1CoreQuestions.length !== 300 || paper1BlindQuestions.length !== all.length - 300)
  throw new Error('Paper I learning tracks must partition the entire unified bank')
export const paper1TrackStats = {
  total: all.length,
  core: paper1CoreQuestions.length,
  blindPool: paper1BlindQuestions.length,
  companyCore: paper1CoreQuestions.filter(q=>q.source==='company').length,
  originalCore: paper1CoreQuestions.filter(q=>q.source==='original').length,
  coverage
}
export const paper1CoreBank = {edition: paper1UnifiedBank.edition + '-core300-v1', questions: paper1CoreQuestions}
export const paper1BlindBank = {edition: paper1UnifiedBank.edition + '-blind75-v1', questions: paper1BlindQuestions}
