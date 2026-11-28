// Test the actual TypeScript service reply dataset without adding any website tracker.
import assert from 'node:assert/strict'
import { build } from 'esbuild'
import { mkdtempSync, rmSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { pathToFileURL } from 'node:url'
const tmp=mkdtempSync(join(tmpdir(),'nj-service-replies-'))
try {
  await build({
    entryPoints:['docs/.vitepress/theme/data/service-replies.ts'],
    outfile:join(tmp,'service-replies.mjs'),bundle:true,platform:'node',format:'esm',logLevel:'warning'
  })
  const {replyCategories,replyEntries}=await import(pathToFileURL(join(tmp,'service-replies.mjs')).href)
  assert.equal(replyCategories.length,5)
  assert.equal(replyEntries.length,18)
  assert.equal(new Set(replyEntries.map(x=>x.id)).size,18)
  assert.deepEqual(
    replyCategories.map(c=>replyEntries.filter(x=>x.category===c.id).length),
    [5,3,4,4,2]
  )
  const officialHosts=new Set(['www.manulife.com.hk','www.ia.org.hk'])
  for(const item of replyEntries){
    assert.ok(item.question&&item.customer&&item.reply&&item.avoid)
    assert.ok(item.reply.length>=35,'An answer must provide useful guidance')
    assert.ok(item.verify.length>=2,'All answers need verification points')
    assert.ok(officialHosts.has(new URL(item.source.url).hostname))
    assert.equal(item.learnHref,'/policy-service')
  }
  const component=readFileSync('docs/.vitepress/theme/components/ServiceReplyLibrary.vue','utf8')
  assert.ok(component.includes("navigator.clipboard.writeText(item.reply)"))
  assert.ok(!component.includes('localStorage'))
  assert.ok(!component.includes('fetch('))
  const nav=readFileSync('docs/.vitepress/config.mts','utf8')
  assert.ok(nav.includes("link: '/service-faq'"))
  assert.ok(!nav.includes("link: '/income'"))
  console.log('Service FAQ validated: 18 questions across 5 categories, official sources, copy-only and no personal data storage.')
} finally { rmSync(tmp,{recursive:true,force:true}) }
