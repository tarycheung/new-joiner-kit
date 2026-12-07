import { paper3UnifiedBank } from './paper3-unified'
import { buildTrainingTracks } from './learning-tracks-selector'
const built=buildTrainingTracks({
  paper:3,questions:paper3UnifiedBank.questions,
  chapterTargets:[40,62,70,65,63],
  coverageMode:'company-pages'
})
export const paper3CoreQuestions=built.core
export const paper3BlindQuestions=built.blind
export const paper3TrackStats=built.stats
export const paper3CoreBank={edition:paper3UnifiedBank.edition+'-core300-v1',questions:paper3CoreQuestions}
export const paper3BlindBank={edition:paper3UnifiedBank.edition+'-blind50-v1',questions:paper3BlindQuestions}
