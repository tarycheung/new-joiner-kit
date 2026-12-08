/**
 * Display formatting only: preserve meaningful paragraphs and numbered points,
 * but remove hard line breaks inserted when copying / OCR-ing narrow PDF columns.
 * Never changes the stored question bank, answer, or explanation.
 */
export function formatExplanation(value: string | null | undefined): string {
  if (!value) return '本題暫無詳細解析，請以最新官方教材核對。'
  const text = value.replace(/\r\n?/g, '\n').replace(/\u00a0/g, ' ')
  return text.split(/\n{2,}/).map(paragraph => {
    const lines = paragraph.split('\n').map(line => line.trim()).filter(Boolean)
    const out: string[] = []
    for (const line of lines) {
      // PDF list entries often appear as "1他們...", "2所保...",
      // or "1. ..."; keep these as separate readable lines.
      const isList = /^(?:[1-9]\d?[.、．)）]?\s*(?=[\u3400-\u9fff])|[•●▪]\s+)/u.test(line)
      if (isList || !out.length) out.push(line)
      else out[out.length - 1] += ' ' + line
    }
    return out.join('\n')
  }).filter(Boolean).join('\n\n')
}
