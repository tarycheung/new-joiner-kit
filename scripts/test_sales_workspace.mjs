import assert from 'node:assert/strict'
import { readFileSync, existsSync } from 'node:fs'

const page=readFileSync('docs/sales-toolkit.md','utf8')
const component=readFileSync('docs/.vitepress/theme/components/SalesWorkspace.vue','utf8')
const nav=readFileSync('docs/.vitepress/config.mts','utf8')
const expected=[
 ['/tools/proposal-generator/index.html','GS 計劃書宣傳圖生成器','docs/public/tools/proposal-generator/index.html'],
 ['/tools/gs-single-premium/index.html','GS 整付宣傳圖','docs/public/tools/gs-single-premium/index.html'],
 ['/tools/premium-calculator/index.html','提前預繳計算器','docs/public/tools/premium-calculator/index.html'],
 ['/tools/combo-calculator/index.html','組合優惠計算器','docs/public/tools/combo-calculator/index.html'],
 ['/promotions','產品優惠','docs/promotions.md'],
 ['/policy-management','保單管理','docs/policy-management.md'],
 ['/fna-interview','首次面談與 FNA','docs/fna-interview.md'],
 ['/objection-roleplay','客戶異議與溝通','docs/objection-roleplay.md']
]
for(const [url,title,source] of expected) {
  assert.ok(component.includes("href: '"+url+"'") || component.includes('href="'+url+'"'),
    'Missing workspace tool link '+url)
  assert.ok(component.includes(title),'Missing workspace label '+title)
  assert.ok(existsSync(source),'Broken workspace link '+source)
}
assert.ok(page.includes('section="tools"') && page.includes('section="resources"'))
assert.ok(page.includes('01｜計劃書宣傳圖') && page.includes('05｜使用及合規須知'))
assert.ok(page.includes('section="promotions"'),'Official indexed promotions must display on sales workspace')
assert.ok(component.includes('2026年9月的歷史建議書'),'Keep historic illustration provenance')
assert.ok(component.includes('3%／3.5%／4%'),'Show newly confirmed reference rate tiers')
assert.ok(component.includes('promotionStatus(today.value'),'Use Hong Kong dates for promotion status')
assert.ok(component.includes('grid-template-columns:repeat(2,minmax(0,1fr))'))
assert.ok(component.includes('@media(max-width:600px)'))
assert.ok(!component.includes('宏摯傳承 GS 5 年繳費預設、整付獨立測試版'),
  'Single pay should be a separate card, not a merged description for five-year tool')
for(const [title,route] of [
  ['保單管理','/policy-management'],
  ['產品優惠','/promotions'],
  ['銷售工作台','/sales-toolkit']
]){
  const item="{ text: '"+title+"', link: '"+route+"' }"
  assert.equal(nav.split(item).length-1,2,'Navigation labels must be consistent '+title)
}
assert.ok(nav.includes("text: '05｜常用工具'"),'Maintain approved business tool section')
console.log('PASS sales workspace: eight real routes, split GS modes, mobile layout and current GS single-pay tiers separated from 2026 historic illustration.')
