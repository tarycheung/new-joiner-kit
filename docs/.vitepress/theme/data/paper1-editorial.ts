// Presentational editorial overlay, applied AFTER core selection so it cannot reshuffle the core 300.
// Only first 20 company questions in the batch have individually edited language.
// All edits require independent official-source verification before being called fact-checked.
import review from './quality/paper1-core-editorial-batch01.json'

export const paper1EditedExplanations = new Map<string,string>(
  review.records
    .filter((entry): entry is typeof entry & { editedExplanation: string } =>
      'editedExplanation' in entry && entry.status === 'language_edited_source_verification_pending')
    .map(entry => [entry.id, entry.editedExplanation])
)

export function displayExplanationForQuestion(
  question: { id: string; explanation: string; source?: 'company' | 'original' },
  storageKey: string | undefined
): string {
  if (question.source !== 'company' || !storageKey?.startsWith('new-joiner-paper1-')) {
    return question.explanation
  }
  return paper1EditedExplanations.get(question.id) ?? question.explanation
}
