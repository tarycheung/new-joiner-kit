import { paper5UnifiedBank } from './paper5-unified'
import { buildTrainingTracks } from './learning-tracks-selector'
const built=buildTrainingTracks({
  paper:5,questions:paper5UnifiedBank.questions,
  chapterTargets:[22,52,105,90,31],
  // Paper V sources are independent PDFs; page 10 in one is NOT page 10 in another.
  coverageMode:'source-families'
})
export const paper5CoreQuestions=built.core
export const paper5BlindQuestions=built.blind
export const paper5TrackStats=built.stats
export const paper5CoreBank={edition:paper5UnifiedBank.edition+'-core300-v1',questions:paper5CoreQuestions}
export const paper5BlindBank={edition:paper5UnifiedBank.edition+'-blind50-v1',questions:paper5BlindQuestions}
