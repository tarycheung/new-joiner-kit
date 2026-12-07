// Maintainer-only fallback for insurers who block cloud-hosted browser extraction.
// Run through authenticated GitHub Actions workflow_dispatch after inspecting
// the official Manulife premium exchange rate page and its displayed effective date.
import { readFileSync, writeFileSync } from 'node:fs'
import { OFFICIAL_PREMIUM_PAGES, hongKongDay } from './premium_rate_sources.mjs'

const value = (process.env.RATE_OPERATOR_VALUE || '').trim()
const date = (process.env.RATE_OPERATOR_DATE || '').trim()
const confirm = (process.env.RATE_OPERATOR_CONFIRM || '').trim()
const locale = (process.env.RATE_OPERATOR_LOCALE || 'zh-hk').trim()
const approved = OFFICIAL_PREMIUM_PAGES.find(url => url.includes('/' + locale + '/'))
if (confirm !== 'YES') throw new Error('Manual publication requires explicit YES confirmation of official page verification')
if (!approved) throw new Error('Select a supported official Manulife language page')
if (!/^[78]\.\d{4,6}$/.test(value)) throw new Error('Use the exact four-to-six-decimal USD/HKD rate shown by Manulife')
if (!/^20\d{2}-\d{2}-\d{2}$/.test(date) ||
    !Number.isFinite(Date.parse(date)) || new Date(date).toISOString().slice(0,10) !== date) {
  throw new Error('Official rate date must be a real YYYY-MM-DD date')
}
const today = hongKongDay()
const path = 'docs/public/data/premium-exchange-rate.json'
const prev = JSON.parse(readFileSync(path, 'utf8'))
if (date > today) throw new Error('Cannot publish a future-date rate')
if (date < prev.effectiveDate) throw new Error('Cannot overwrite newer company rate with older dated value')
if (date < new Date(Date.parse(today + 'T00:00:00Z') - 7 * 86_400_000).toISOString().slice(0,10)) {
  throw new Error('Manual backup only accepts an official date within seven days; do not re-publish historical quotes')
}
const rate = {
  usdToHkd: Number(value),
  effectiveDate: date,
  retrievedAt: new Date().toISOString(),
  sourceUrl: OFFICIAL_PREMIUM_PAGES[0],
  verification: 'operator-confirmed-official',
  sourceNote: 'Authorized site maintainer confirmed date and USD/HKD value on Manulife official ' + locale + ' rate page. Not an automated retrieval.'
}
if (prev.usdToHkd === rate.usdToHkd && prev.effectiveDate === rate.effectiveDate) {
  console.log('Already published matching rate for ' + date + '; no file modification.')
} else {
  writeFileSync(path, JSON.stringify(rate, null, 2) + '\n', 'utf8')
  console.log('Published maintainer-confirmed Manulife USD/HKD premium rate for ' + date +
    ' from ' + approved + ' (not automatic retrieval).')
}
