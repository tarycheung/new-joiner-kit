// Company-owned public language variants. No bank FX feed, unofficial mirror or third-party proxy.
export const OFFICIAL_PREMIUM_PAGES = Object.freeze([
  'https://www.manulife.com.hk/zh-hk/individual/services/premium-exchange-rate.html',
  'https://www.manulife.com.hk/zh-cn/individual/services/premium-exchange-rate.html',
  'https://www.manulife.com.hk/en/individual/services/premium-exchange-rate.html'
])

export function hongKongDay(now = new Date()) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Hong_Kong', year: 'numeric', month: '2-digit', day: '2-digit'
  }).formatToParts(now).map(x => [x.type, x.value]))
  return p.year + '-' + p.month + '-' + p.day
}

export function officialHost(url) {
  try {
    const u = new URL(url)
    return u.protocol === 'https:' &&
      (u.hostname === 'manulife.com.hk' || u.hostname.endsWith('.manulife.com.hk'))
  } catch { return false }
}

// Return only public path; never print query parameters or response bodies into CI logs.
export function safeDiagnosticUrl(raw) {
  try {
    const u = new URL(raw)
    return u.protocol + '//' + u.hostname + u.pathname.slice(0, 180)
  } catch { return '[invalid URL]' }
}

// Resolve conflicting language versions conservatively and prevent data regressions.
// A different older date may be a cached version of the official site.
export function chooseVerifiedRate(candidates, prior, today = hongKongDay()) {
  const eligible = candidates.filter(rate =>
    rate && Number.isFinite(rate.usdToHkd) && rate.usdToHkd > 6 && rate.usdToHkd < 10 &&
    /^20\d{2}-\d{2}-\d{2}$/.test(rate.effectiveDate || '') &&
    rate.effectiveDate <= today &&
    (!prior?.effectiveDate || rate.effectiveDate >= prior.effectiveDate)
  )
  if (!eligible.length) return { rate: null, reason: 'No official dated rate as recent as previous snapshot' }
  const latest = [...eligible].sort((a, b) => b.effectiveDate.localeCompare(a.effectiveDate))[0].effectiveDate
  const newest = eligible.filter(r => r.effectiveDate === latest)
  if (new Set(newest.map(r => r.usdToHkd.toFixed(6))).size !== 1) {
    return { rate: null, reason: 'Official language variants disagree on same-date USD/HKD' }
  }
  return { rate: newest[0], reason: 'Verified on official company domain' }
}
