// No network or Cloudflare account required: test the built-HTML insertion contract.
import assert from 'node:assert/strict'
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { execFileSync, spawnSync } from 'node:child_process'

const folder = mkdtempSync(join(tmpdir(), 'nj-cloudflare-'))
const script = resolve('scripts/inject_cloudflare_analytics.mjs')
const token = '0123456789abcdef0123456789abcdef'
const homepage = join(folder, 'index.html')
const toolDir = join(folder, 'tools', 'combo-calculator')
const toolPage = join(toolDir, 'index.html')
const headlessTool = join(folder, 'tools', 'premium-calculator', 'index.html')
mkdirSync(toolDir, { recursive: true })
mkdirSync(join(folder, 'tools', 'premium-calculator'), { recursive: true })
writeFileSync(homepage, '<!doctype html><html><body><h1>New Joiner Kit</h1></body></html>')
writeFileSync(toolPage, '<!doctype html><html><script>let value=1</script></html>')
writeFileSync(headlessTool, '<h1>Standalone tool</h1>')

const run = value => execFileSync(process.execPath, [script, folder], {
  env: { ...process.env, CLOUDFLARE_WEB_ANALYTICS_TOKEN: value },
  encoding: 'utf8'
})
try {
  run('')
  for (const file of [homepage, toolPage, headlessTool]) {
    assert.ok(!readFileSync(file, 'utf8').includes('data-cf-beacon'), 'No token should not emit a script')
  }
  const error = spawnSync(process.execPath, [script, folder], {
    env: { ...process.env, CLOUDFLARE_WEB_ANALYTICS_TOKEN: 'not-a-real-token' },
    encoding: 'utf8'
  })
  assert.notEqual(error.status, 0, 'Bad site token must fail the build')
  run(token)
  for (const file of [homepage, toolPage, headlessTool]) {
    const html = readFileSync(file, 'utf8')
    assert.equal((html.match(/static\.cloudflareinsights\.com\/beacon\.min\.js/g) || []).length, 1)
    assert.ok(html.includes(`data-cf-beacon='{"token":"${token}"}'`))
  }
  // Re-running deploy instrumentation must not duplicate beacon requests.
  run(token)
  for (const file of [homepage, toolPage, headlessTool]) {
    const html = readFileSync(file, 'utf8')
    assert.equal((html.match(/data-cf-beacon/g) || []).length, 1)
  }
  assert.ok(readFileSync(homepage, 'utf8').includes('<h1>New Joiner Kit</h1>'))
  assert.ok(readFileSync(toolPage, 'utf8').includes('let value=1'))
  console.log('PASS: no-token skip; token validation; docs, standalone tools, missing body tag; duplicate prevention')
} finally {
  rmSync(folder, { recursive: true, force: true })
}
