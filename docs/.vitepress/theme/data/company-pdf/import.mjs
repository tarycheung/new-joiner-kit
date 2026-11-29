// Each layout describes row bounds and columns for one supported PDF edition.
// The layout assets contain no question text, options, answers or explanations.
import { getDocument } from 'pdfjs-dist/legacy/build/pdf.mjs'
import paper1 from './paper1-grid.json' with { type: 'json' }
import paper3 from './paper3-grid.json' with { type: 'json' }

const layouts = { 1: paper1, 3: paper3 }
const optionLetters = 'ABCD'

function textLines(points) {
  const lines = []
  for (const point of points.sort((a, b) => a.y - b.y)) {
    const last = lines.at(-1)
    if (last && point.y - last[0].y <= 1.5) last.push(point)
    else lines.push([point])
  }
  return lines.map(line => {
    let text = ''
    let end = -Infinity
    for (const { x, width, value } of line.sort((a, b) => a.x - b.x)) {
      if (text && x - end > 1.4) text += ' '
      text += value
      end = x + width
    }
    return text.trim()
  }).filter(Boolean)
}

function readQuestion(points, columns, row, pageNumber) {
  const [top, bottom, chapter, sourceNumber] = row
  const inRow = points.filter(p => p.y > top && p.y <= bottom)
  const column = index => textLines(inRow.filter(p => p.x >= columns[index] - 1 && p.x < columns[index + 1] - 1))
  const lines = column(1)
  const answerText = column(3).join('').normalize('NFKC')
  if (!/^[ABCD]$/.test(answerText)) return null

  const options = []
  const question = []
  for (const line of lines) {
    const label = line[0]?.normalize('NFKC')
    const expected = optionLetters[options.length]
    if (label === expected && (options.length || (question.length && !/^[A-Za-z]/.test(line[1] ?? '')))) {
      options.push(line.slice(1).replace(/^[.．、)）:：\s]+/, ''))
    } else if (options.length) {
      options[options.length - 1] += ' ' + line
    } else {
      question.push(line)
    }
  }
  const prompt = question.join('\n').replace(/^\*\s*/, '').trim()
  if (!prompt || options.length !== 4 || options.some(option => !option.trim())) return null
  return {
    id: `${pageNumber}-${top}`,
    chapter,
    question: prompt,
    options,
    answer: optionLetters.indexOf(answerText),
    explanation: column(4).join('\n') || '原題未附解析。',
    sourceNumber,
    pageNumber
  }
}

export async function readCompanyPdf(bytes, paper, onProgress = () => {}) {
  const layout = layouts[paper]
  const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes))
  const checksum = Array.from(digest, byte => byte.toString(16).padStart(2, '0')).join('')
  if (checksum !== layout.sha256) throw new Error('這個 PDF 版本未受支援。請選擇此試卷指定版本的公司原始 PDF。')

  const task = getDocument({ data: new Uint8Array(bytes), isEvalSupported: false, useSystemFonts: true })
  const questions = []
  const skipped = []
  try {
    const pdf = await task.promise
    for (const [pageNumber, [columns, rows]] of Object.entries(layout.pages)) {
      const page = await pdf.getPage(Number(pageNumber))
      const viewport = page.getViewport({ scale: 1 })
      const { items } = await page.getTextContent()
      const points = items.filter(item => item.str?.trim()).map(item => {
        const [x, y] = viewport.convertToViewportPoint(item.transform[4], item.transform[5])
        return { x, y, width: item.width, value: item.str }
      })
      for (const row of rows) {
        const question = readQuestion(points, columns, row, Number(pageNumber))
        if (question) questions.push(question)
        else skipped.push({ page: Number(pageNumber), number: row[3] })
      }
      page.cleanup()
      onProgress(Number(pageNumber), pdf.numPages)
    }
    return { questions, skipped }
  } finally {
    await task.destroy()
  }
}
