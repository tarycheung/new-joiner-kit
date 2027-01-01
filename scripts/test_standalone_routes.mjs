// Prevent VitePress SPA navigation from displaying its own 404 for public standalone HTML tools.
// See https://vitepress.dev/guide/routing#linking-to-non-vitepress-pages
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

const build = 'docs/.vitepress/dist'
const cases = {
  'sales-toolkit.html': ['premium-calculator', 'combo-calculator', 'proposal-generator'],
  'promotions.html': ['premium-calculator', 'combo-calculator']
}

for (const [source, slugs] of Object.entries(cases)) {
  const path = join(build, source)
  assert.ok(existsSync(path), 'Missing VitePress page: ' + path)
  const html = readFileSync(path, 'utf8')
  const anchors = [...html.matchAll(/<a\b[^>]*>/gi)].map(x => x[0])
  for (const slug of slugs) {
    const href = '/tools/' + slug + '/'
    const link = anchors.find(a => a.includes('href="' + href + '"') || a.includes("href='" + href + "'"))
    assert.ok(link, 'Missing standalone tool link ' + href + ' on ' + source)
    assert.match(link, /\btarget=(['"])_self\1/, 'Standalone tool intercepted by VitePress router: ' + source + ' ' + href)
    assert.ok(existsSync(join(build, 'tools', slug, 'index.html')), 'Missing published tool: ' + href)
  }
}
assert.equal(readFileSync(join(build,'tools','premium-calculator.html'),'utf8'), readFileSync(join(build,'tools','premium-calculator','index.html'),'utf8'), 'Legacy flat route must not shadow canonical tool with a redirect')
for(const slug of ['premium-calculator','combo-calculator','proposal-generator','gs-single-premium']){
  assert.ok(readFileSync(join(build,'tools',slug,'index.html'),'utf8').includes('/tools/canonical-path.js'))
}
console.log('PASS: workspace and promotion links use native browser loading for all standalone tools')
