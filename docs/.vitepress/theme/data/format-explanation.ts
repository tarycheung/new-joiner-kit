/**
 * Presentation-only formatting for IIQE OCR explanations.
 *
 * Conservative, mechanical changes:
 * - merge PDF hard-wrapped Chinese text without inserting spaces;
 * - preserve blank paragraphs and standalone list items;
 * - remove OCR spaces between Chinese characters;
 * - add a terminal full stop only to prose paragraphs.
 *
 * Never changes the underlying question, answer index, or database source.
 * Ambiguous OCR wording still requires item-by-item editorial review.
 */
const isHan = (char: string): boolean => /[\u3400-\u9fff]/u.test(char)
const trailingPunctuation = /[。！？!?；;：:…」』）)】]$/
const listItem = /^(?:[1-9]\d?[.、．)）]?\s*(?=[\u3400-\u9fff])|\(?[a-dA-DivxIVX]{1,5}\)[\s\u3400-\u9fff]|[•●▪]\s+)/u

function joinHardWrap(left: string, right: string): string {
  const last = left.trim().slice(-1)
  const first = right.trim().charAt(0)
  // Chinese punctuation and adjacent Chinese/number fragments also belong together.
  if ((isHan(last) && (isHan(first) || /[0-9]/.test(first))) ||
      (isHan(first) && (isHan(last) || /[，。、；：！？）】0-9]/u.test(last)))) return left + right
  // Preserve a separating space when Latin letters/numbers abut other tokens.
  return left + ' ' + right
}

function cleanOCRSpaces(value: string): string {
  let text = value.replace(/\u00a0/g, ' ').replace(/[\t\u3000]+/g, ' ')
  // Remove only spaces within a run of Han characters, not English labels.
  return text.replace(/([\u3400-\u9fff]) +(?=[\u3400-\u9fff])/gu, '$1')
}

function punctuateProse(value: string): string {
  const text = value.trim()
  if (!text || trailingPunctuation.test(text) || /[、，,]$/.test(text)) return text
  if (listItem.test(text)) return text
  return text + '。'
}

export function formatExplanation(value: string | null | undefined): string {
  if (!value) return '本題暫無詳細解析，請以最新官方教材核對。'
  const normalized = cleanOCRSpaces(value.replace(/\r\n?/g, '\n'))
  const paragraphs = normalized.split(/\n{2,}/).map(paragraph => {
    const lines = paragraph.split('\n').map(line => line.trim()).filter(Boolean)
    const out: string[] = []
    for (const line of lines) {
      if (listItem.test(line) || !out.length) {
        out.push(line)
      } else {
        out[out.length - 1] = joinHardWrap(out[out.length - 1], line)
      }
    }
    return out.map((line, i) => {
      // A label immediately before a numbered list introduces it, not a sentence.
      if (i < out.length - 1 && !listItem.test(line) && /[：:]$/.test(line)) return line
      return punctuateProse(line)
    }).join('\n')
  }).filter(Boolean)
  return paragraphs.join('\n\n')
}
