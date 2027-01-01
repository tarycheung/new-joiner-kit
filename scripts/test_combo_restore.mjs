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
const date = '2027-01-01'

assert.equal(active(R, date), true)
const life = calculate([
  { id: 'life', term: 10, amount: 3000 },
  { id: 'gs', term: 5, amount: 100000 }
], D, R, date)
assert.equal(life.rows.length, 2)
assert.equal(life.extra, 0)
assert.equal(life.verified, true)

const ci = calculate([
  { id: 'pro', term: 20, amount: 3000, nominal: 50000 },
  { id: 'gs', term: 5, amount: 100000 }
], D, R, date)
assert.equal(ci.rows.length, 2)
assert.equal(ci.extra, 3450)
assert.equal(ci.verified, true)

const both = calculate([
  { id: 'life', term: 10, amount: 3000 },
  { id: 'pro', term: 20, amount: 3000, nominal: 50000 },
  { id: 'gs', term: 5, amount: 100000 }
], D, R, date)
assert.equal(both.rows.length, 3)
assert.equal(both.extra, 3450)
assert.equal(both.verified, true)
assert.equal(active(R, '2027-04-01'), false)
assert.equal(calculate([
  { id: 'life', term: 10, amount: 3000 },
  { id: 'gs', term: 5, amount: 100000 }
], D, R, '2027-04-01').rows.length,2,'Out-of-campaign illustrative JPG must remain available')

for (const [nominal,extra] of [[49999,0],[50000,3450],[99999,3450],[100000,3600]]) {
  const result=calculate([{id:'pro',term:25,amount:3000,nominal},{id:'gs',term:5,amount:100000}],D,R,date);
  assert.equal(result.extra,extra);
}
assert.equal(calculate([{id:'pro',term:25,amount:3000,nominal:100000},{id:'gs',term:2,amount:100000}],D,R,date).extra,600)
assert.throws(()=>calculate([{id:'pro',term:25,amount:3000,nominal:100000},{id:'income',term:5,amount:100000}],D,R,date),/1月4|01\/04/)
assert.equal(calculate([{id:'pro',term:25,amount:3000,nominal:100000},{id:'income',term:5,amount:100000}],D,R,'2027-01-04').extra,3600)
// The restored release includes the previously user-tested, browser-aware image preview.
assert.ok(html.includes('openJpgPreview(c,jpgFilename(out.rows))'))
assert.ok(html.includes('MicroMessenger'))
assert.ok(html.includes('長按下方圖片儲存至相簿'))
assert.ok(html.includes('navigator.canShare'))
assert.ok(html.includes('返回計算器'))
assert.ok(html.includes("$('jpg').disabled=!out}"))
assert.ok(html.includes('內部試算版｜以公司正式文件及推廣條款為準。'))
assert.ok(html.includes('資料庫推廣期以外｜保留參考試算及 JPG'))
for (const label of ['人壽＋儲蓄', '危疾＋儲蓄', '三重組合']) {
  assert.ok(html.includes(label), 'Missing mode: ' + label)
}
console.log('PASS: three combinations, extra discounts, soft expiry notice, JPG preview and formal-terms footer')
