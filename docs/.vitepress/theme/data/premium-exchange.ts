// Parse only an explicitly identified USD -> HKD *premium payment* rate.
// Never silently substitute a market spot FX rate or an inverse rate.
export const MANULIFE_RATE_URL = 'https://www.manulife.com.hk/zh-hk/individual/services/premium-exchange-rate.html'

export type PremiumRate = { usdToHkd: number; effectiveDate: string; retrievedAt: string; sourceUrl: string }
export function validRate(value: unknown): value is PremiumRate {
  if (!value || typeof value !== 'object') return false
  const q = value as Partial<PremiumRate>
  return Number.isFinite(q.usdToHkd) && q.usdToHkd! > 6 && q.usdToHkd! < 10 &&
    /^20\\d{2}-\\d{2}-\\d{2}$/.test(q.effectiveDate || '') &&
    typeof q.retrievedAt === 'string' && !Number.isNaN(Date.parse(q.retrievedAt)) &&
    q.sourceUrl === MANULIFE_RATE_URL
}

// Rate markup may change without notice: require an unambiguous USD/HKD label.
// No generic financial amount or unrelated currency may be parsed as the rate.
export function parseOfficialHtml(html: string, retrievedAt = new Date().toISOString()): PremiumRate | null {
  const plain = html.replace(/<script[\\s\\S]*?<\\/script>/gi, ' ')
    .replace(/<style[\\s\\S]*?<\\/style>/gi, ' ')
    .replace(/<[^>]*>/g, ' ').replace(/&nbsp;|&#160;/g, ' ').replace(/\\s+/g, ' ')
  const labels = [
    /(?:USD|美元)\\s*(?:to|→|兌|對|\\/|\\-|\\:)?\\s*(?:HKD|港元|港幣)\\s*[:：=]?\\s*(?:HK\\$|HKD)?\\s*(7\\.\\d{2,6}|8\\.\\d{2,6})/gi,
    /(?:1\\s*(?:USD|美元))\\s*(?:=|等於|兌換|可兌|：|:)\\s*(?:HK\\$|HKD|港元|港幣)?\\s*(7\\.\\d{2,6}|8\\.\\d{2,6})/gi
  ]
  const all: number[] = []
  for (const re of labels) for (const m of plain.matchAll(re)) all.push(Number(m[1]))
  const unique = [...new Set(all)]
  if (unique.length !== 1 || !(unique[0] > 6 && unique[0] < 10)) return null
  // Only accept an identifiable date, never claim the lookup timestamp as effective date.
  const near = plain.match(/(?:生效日期|適用日期|更新日期|截至|effective date|as of)\\s*[:：]?\\s*(20\\d{2})[/-](0?[1-9]|1[0-2])[/-]([0-2]?\\d|3[01])/i)
  if (!near) return null
  const date = near[1] + '-' + near[2].padStart(2, '0') + '-' + near[3].padStart(2, '0')
  const candidate: PremiumRate = { usdToHkd: unique[0], effectiveDate: date, retrievedAt, sourceUrl: MANULIFE_RATE_URL }
  return validRate(candidate) ? candidate : null
}

export function premiumHkd(usd: number, rate: number): number | null {
  if (!Number.isFinite(usd) || usd < 0 || !Number.isFinite(rate) || rate <= 0) return null
  return Math.round((usd * rate + Number.EPSILON) * 100) / 100
}
