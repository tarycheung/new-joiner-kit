#!/usr/bin/env node
// Adds Cloudflare Web Analytics to deployed HTML only, not the public docs source.
// All VitePress pages and copied standalone tools are included.
import { readFileSync, readdirSync, writeFileSync, statSync } from 'node:fs'
import { resolve, join } from 'node:path'

const root = resolve(process.argv[2] || 'docs/.vitepress/dist')
const token = (process.env.CLOUDFLARE_WEB_ANALYTICS_TOKEN || '').trim()

if (!token) {
  console.log('Cloudflare Web Analytics: no site token configured; tracking remains disabled.')
  process.exit(0)
}
if (!/^[a-f0-9]{32}$/i.test(token)) {
  console.error('Cloudflare Web Analytics: invalid site token (expected 32 hex characters).')
  process.exit(1)
}

function htmlFiles(dir) {
  const result = []
  for (const file of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, file.name)
    if (file.isDirectory()) result.push(...htmlFiles(path))
    else if (file.isFile() && file.name.endsWith('.html')) result.push(path)
  }
  return result
}

const snippet = `\n<!-- Cloudflare Web Analytics: anonymous page traffic only -->\n<script type="module" src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='{"token":"${token}"}'></script>\n`
let injected = 0, existing = 0
const pages = htmlFiles(root)
if (!pages.length) {
  console.error('Cloudflare Web Analytics: no HTML pages were built.')
  process.exit(1)
}
for (const file of pages) {
  const html = readFileSync(file, 'utf8')
  if (html.includes('static.cloudflareinsights.com/beacon.min.js') || html.includes('data-cf-beacon')) {
    existing++
    continue
  }
  const closeBody = /<\/body\s*>/i
  const closeHtml = /<\/html\s*>/i
  const result = closeBody.test(html)
    ? html.replace(closeBody, snippet + '$&')
    : closeHtml.test(html)
      ? html.replace(closeHtml, snippet + '$&')
      : html + snippet
  writeFileSync(file, result, 'utf8')
  injected++
}
console.log(`Cloudflare Web Analytics: ${injected} HTML pages instrumented; ${existing} already contained a beacon; ${pages.length} checked.`)
