import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createContext, runInContext } from 'node:vm'

const file = 'docs/public/tools/combo-calculator/index.html'
const html = readFileSync(file, 'utf8')
const begin = html.indexOf('const D=')
const end = html.indexOf('const palette=', begin)
assert.ok(begin > 0 && end > begin, 'Cannot extract combination pricing model')
const sandbox = { module: { exports: {} }, Date, Intl, Math, Object, Number, Error }
const context = createContext(sandbox)
runInContext(readFileSync('docs/public/data/offer-rates.js','utf8'),context,{timeout:1000})
runInContext(html.slice(begin, end), context, { timeout: 1000 })
const { calculate, active } = sandbox.module.exports
const D = runInContext('D', context)
const R = runInContext('R', context)
const date = '2026-12-06'

assert.equal(active(R, date), true)
const life = calculate([
  { id: 'life', term: 10, amount: 3000 },
  { id: 'gs', term: 5, amount: 100000 }
], D, R, date)
assert.equal(life.rows.length, 2)
assert.equal(life.extra, 6450)
assert.equal(life.verified, true)

const ci = calculate([
  { id: 'pro', term: 20, amount: 3000 },
  { id: 'gs', term: 5, amount: 100000 }
], D, R, date)
assert.equal(ci.rows.length, 2)
assert.equal(ci.extra, 3450)
assert.equal(ci.verified, false)

const both = calculate([
  { id: 'life', term: 10, amount: 3000 },
  { id: 'pro', term: 20, amount: 3000 },
  { id: 'gs', term: 5, amount: 100000 }
], D, R, date)
assert.equal(both.rows.length, 3)
assert.equal(both.extra, 6900)
assert.equal(both.verified, false)
assert.equal(active(R, '2027-01-01'), false)
assert.throws(() => calculate([
  { id: 'life', term: 10, amount: 3000 },
  { id: 'gs', term: 5, amount: 100000 }
], D, R, '2027-01-01'))

// The restored release includes the previously user-tested, browser-aware image preview.
assert.ok(html.includes('openJpgPreview(c,jpgFilename(out.rows))'))
assert.ok(html.includes('MicroMessenger'))
assert.ok(html.includes('長按下方圖片儲存至相簿'))
assert.ok(html.includes('navigator.canShare'))
assert.ok(html.includes('返回計算器'))
assert.ok(html.includes("$('jpg').disabled=!out}"))
assert.ok(html.includes('內部試算版｜含待複核優惠參數，不得對客發布'))
for (const label of ['人壽＋儲蓄', '危疾＋儲蓄', '三重組合']) {
  assert.ok(html.includes(label), 'Missing mode: ' + label)
}
console.log('PASS: three combinations, extra discounts, expiry, JPG preview markup and unverified warning')
