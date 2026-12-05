// GitHub Actions: use the insurer's public page only. Never publish an estimated FX rate.
import { readFileSync, writeFileSync, mkdtempSync, rmSync, existsSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { build } from 'esbuild'
import { waitForOfficialRate } from './wait_official_rate.mjs'

const tmp = mkdtempSync(join(tmpdir(), 'nj-premium-rate-'))
try {
  await build({ entryPoints: ['docs/.vitepress/theme/data/premium-exchange.ts'],
    outfile: join(tmp, 'rate.mjs'), bundle: true, platform: 'node', format: 'esm' })
  const { parseOfficialHtml, MANULIFE_RATE_URL } = await import(pathToFileURL(join(tmp, 'rate.mjs')).href)
  let rate = null
  try {
    const response = await fetch(MANULIFE_RATE_URL + '?_=' + Date.now(), {
      headers: { 'User-Agent': 'Mozilla/5.0' }, signal: AbortSignal.timeout(20000)
    })
    if (!response.ok) throw new Error('HTTP ' + response.status)
    rate = parseOfficialHtml(await response.text())
  } catch (error) {
    console.log('Static official-page retrieval not available:', error.message)
  }
  // The insurer's public exchange-rate table may be client-rendered.
  // Prefer a real Chromium session, including official embedded frames, over proxies or invented data.
  if (!rate) {
    try {
      const chrome = ['/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium']
        .find(existsSync)
      if (!chrome) throw new Error('Chrome not installed on runner')
      const { chromium } = await import('playwright-core')
      const browser = await chromium.launch({ executablePath: chrome, headless: true,
        args: ['--no-sandbox', '--disable-dev-shm-usage'] })
      try {
        const page = await browser.newPage({ locale: 'zh-HK', timezoneId: 'Asia/Hong_Kong' })
        await page.goto(MANULIFE_RATE_URL, { waitUntil: 'domcontentloaded', timeout: 30000 })
        // The Manulife exchange-rate table appears after the initial page load.
        // Poll rendered text and dynamically appearing iframes up to 45 seconds.
        // Stop as soon as the same table contains an unambiguous, dated USD/HKD
        // premium-payment value; otherwise preserve the prior verified snapshot.
        const result = await waitForOfficialRate(page, parseOfficialHtml, {
          timeoutMs: 45_000, pollMs: 1_200
        })
        rate = result.rate
        console.log('Official browser-rendered rate ' + (rate
          ? 'verified after '+result.attempts+' checks in frame '+result.frameUrl
          : 'not verifiable after '+result.attempts+' checks, max frames '+result.maxFrames))
        if (!rate) console.log('Official frame URLs inspected: '+JSON.stringify(result.frameUrls || []))
      } finally {
        await browser.close()
      }
    } catch (error) {
      console.log('Headless official-page retrieval not available:', error.message)
    }
  }
  if (!rate) {
    console.log('No fully verified dated official USD/HKD premium rate. Keeping prior snapshot unchanged.')
  } else {
    const file = 'docs/public/data/premium-exchange-rate.json'
    let previous = null
    try { previous = JSON.parse(readFileSync(file, 'utf8')) } catch {}
    if (previous?.effectiveDate === rate.effectiveDate && previous?.usdToHkd === rate.usdToHkd) {
      console.log('Latest verified rate unchanged.')
    } else {
      writeFileSync(file, JSON.stringify(rate, null, 2) + '\n', 'utf8')
      console.log('Verified official USD/HKD payment rate published for ' + rate.effectiveDate)
    }
  }
} catch (error) {
  console.warn('Rate check failed; no unverified value published:', error.message)
} finally {
  rmSync(tmp, { recursive: true, force: true })
}
