// Automated official source only: language fallbacks, HTML/response capture and browser diagnostics.
// This job NEVER substitutes a market FX quote, a search-index value or an undated rate.
import { readFileSync, writeFileSync, mkdtempSync, rmSync, existsSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { build } from 'esbuild'
import { waitForOfficialRate } from './wait_official_rate.mjs'
import {
  OFFICIAL_PREMIUM_PAGES, chooseVerifiedRate, officialHost,
  safeDiagnosticUrl, hongKongDay
} from './premium_rate_sources.mjs'

const snapshotPath = 'docs/public/data/premium-exchange-rate.json'
const previous = JSON.parse(readFileSync(snapshotPath, 'utf8'))
const tmp = mkdtempSync(join(tmpdir(), 'nj-premium-rate-'))
const found = []
const diagnostics = []

try {
  await build({ entryPoints: ['docs/.vitepress/theme/data/premium-exchange.ts'],
    outfile: join(tmp, 'rate.mjs'), bundle: true, platform: 'node', format: 'esm', logLevel: 'warning' })
  const { parseOfficialHtml } = await import(pathToFileURL(join(tmp, 'rate.mjs')).href)
  // Try each insurer-hosted locale. Their public pages can be cached or blocked independently.
  await Promise.all(OFFICIAL_PREMIUM_PAGES.map(async (url) => {
    try {
      const response = await fetch(url, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/131.0.0.0 Safari/537.36',
          'Accept': 'text/html,application/xhtml+xml',
          'Accept-Language': url.includes('zh-cn') ? 'zh-CN,zh;q=0.9' :
            url.includes('/en/') ? 'en-HK,en;q=0.9' : 'zh-HK,zh;q=0.9'
        },
        redirect: 'follow',
        signal: AbortSignal.timeout(14_000)
      })
      const location = safeDiagnosticUrl(response.url)
      diagnostics.push('Static ' + location + ': HTTP ' + response.status)
      if (!response.ok || !officialHost(response.url)) return
      const rate = parseOfficialHtml(await response.text())
      if (rate) {
        found.push(rate)
        diagnostics.push('Static verified: ' + rate.effectiveDate + ' via ' + location)
      } else diagnostics.push('Static HTML contained no complete USD/HKD rate + date: ' + location)
    } catch (error) { diagnostics.push('Static request failed: ' + safeDiagnosticUrl(url) + ' (' + error.message + ')') }
  }))

  // Browser capture is useful when the table arrives in an official JSON/HTML XHR,
  // after DOMContentLoaded, or within a same/cross-origin official iframe.
  // Do not wait 45s on an explicit HTTP 403 denial: switching locale is more useful.
  let browser = null
  try {
    const { chromium } = await import('playwright-core')
    const chrome = ['/usr/bin/google-chrome', '/usr/bin/google-chrome-stable',
      '/usr/bin/chromium', chromium.executablePath()].find(existsSync)
    if (!chrome) throw new Error('Chrome unavailable')
    browser = await chromium.launch({ executablePath: chrome, headless: true,
      args: ['--no-sandbox', '--disable-dev-shm-usage'] })
    const context = await browser.newContext({
      locale: 'zh-HK', timezoneId: 'Asia/Hong_Kong',
      userAgent: 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'
    })
    for (const url of OFFICIAL_PREMIUM_PAGES) {
      const page = await context.newPage()
      const responseReads = []
      let responseCount = 0
      const onResponse = response => {
        if (!officialHost(response.url())) return
        responseCount++
        const type = response.headers()['content-type'] || ''
        if (response.status() !== 200 || !/(?:html|json|text\/plain)/i.test(type)) return
        responseReads.push((async () => {
          try {
            const text = await response.text()
            if (text.length > 1_000_000) return
            const rate = parseOfficialHtml(text)
            if (rate) {
              found.push(rate)
              diagnostics.push('Official XHR/HTML rate dated ' + rate.effectiveDate +
                ' from ' + safeDiagnosticUrl(response.url()))
            }
          } catch { /* Network body may no longer be available on a blocked site. */ }
        })())
      }
      page.on('response', onResponse)
      try {
        const navigation = await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 22_000 })
        const status = navigation?.status() || 0
        diagnostics.push('Browser ' + safeDiagnosticUrl(url) + ': HTTP ' + status)
        if (status < 400 && status > 0) {
          const rendered = await waitForOfficialRate(page, parseOfficialHtml, {
            timeoutMs: url.includes('zh-hk') ? 24_000 : 12_000, pollMs: 1_200
          })
          if (rendered.rate) {
            found.push(rendered.rate)
            diagnostics.push('Rendered table verified: ' + rendered.rate.effectiveDate +
              ' (' + rendered.attempts + ' checks)')
          } else diagnostics.push('Rendered table unavailable; inspected up to ' +
            rendered.maxFrames + ' frames: ' +
            (rendered.frameUrls || []).map(safeDiagnosticUrl).join(' | '))
        }
      } catch(error) {
        diagnostics.push('Browser navigation failed: ' + safeDiagnosticUrl(url) + ' (' + error.message + ')')
      } finally {
        await Promise.allSettled(responseReads)
        diagnostics.push('Browser observed ' + responseCount + ' official-domain responses for ' + safeDiagnosticUrl(url))
        page.off('response', onResponse)
        await page.close()
      }
    }
  } catch (error) { diagnostics.push('Headless browser unavailable: ' + error.message) }
  finally { if (browser) await browser.close() }

  const { rate, reason } = chooseVerifiedRate(found, previous, hongKongDay())
  diagnostics.push('Selection: ' + reason + '; complete candidates=' + found.length)
  if (!rate) {
    console.warn('No new verified official USD/HKD premium rate. Preserving previously published snapshot.')
  } else if (previous.effectiveDate === rate.effectiveDate && previous.usdToHkd === rate.usdToHkd) {
    console.log('Official rate unchanged (' + rate.effectiveDate + ').')
  } else {
    rate.sourceNote = 'Automated extraction of a dated USD/HKD premium payment rate on the official Manulife Hong Kong domain.'
    writeFileSync(snapshotPath, JSON.stringify(rate, null, 2) + '\n', 'utf8')
    console.log('Published official premium USD/HKD rate ' + rate.usdToHkd + ' dated ' + rate.effectiveDate)
  }
} catch (error) {
  console.warn('Official rate refresh failed closed; previous snapshot preserved: ' + error.message)
} finally {
  rmSync(tmp, { recursive: true, force: true })
  for (const line of diagnostics) console.log(line)
}
