// Editorial queue only; never auto-rewrite answers or source explanations.
// Usage: node scripts/audit_iiqe_explanation_punctuation.mjs
import { readFileSync } from 'node:fs'
const catalogs = [
  ['卷一','docs/.vitepress/theme/data/company-quiz/paper1-curated.json'],
  ['卷三','docs/.vitepress/theme/data/company-quiz/paper3-curated.json']
]
for (const [name,path] of catalogs) {
  const { questions } = JSON.parse(readFileSync(path,'utf8'))
  const withText = questions.filter(x=>typeof x.explanation==='string' && x.explanation.trim())
  const candidates = withText.map(q=>{
    const text=q.explanation.trim()
    const flags=[]
    if (!/[。！？!?；;：:…」』）)】]$/.test(text)) flags.push('未以標點結尾')
    if (/[\u3400-\u9fff] +[\u3400-\u9fff]/u.test(text)) flags.push('中文字間多餘空格')
    if (text.includes('\n')) flags.push('PDF人工換行')
    if (/身等|的有財務|債仔|年屇|管有的贓/u.test(text)) flags.push('可能含OCR錯字／需要人工核對')
    return {id:q.id,page:q.pageNumber,sourceNumber:q.sourceNumber,flags}
  }).filter(x=>x.flags.length)
  const count = type=>candidates.filter(x=>x.flags.includes(type)).length
  console.log(JSON.stringify({
    paper:name,
    questionCount:questions.length,
    withExplanation:withText.length,
    withoutFinalPunctuation:count('未以標點結尾'),
    withChineseWhitespace:count('中文字間多餘空格'),
    withHardLineBreaks:count('PDF人工換行'),
    semanticReviewQueue:candidates.filter(x=>x.flags.includes('可能含OCR錯字／需要人工核對')).slice(0,30),
    sampleReviewQueue:candidates.filter(x=>!x.flags.includes('可能含OCR錯字／需要人工核對')).slice(0,12)
  },null,2))
}
