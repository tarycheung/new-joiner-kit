// Parse only an explicitly identified USD -> HKD *premium payment* rate.
// Never silently substitute a market spot FX rate or an inverse rate.
export const MANULIFE_RATE_URL = 'https://www.manulife.com.hk/zh-hk/individual/services/premium-exchange-rate.html'

export type PremiumRate = { usdToHkd: number; effectiveDate: string; retrievedAt: string; sourceUrl: string; verification?: 'automated-official' | 'user-screenshot' | 'operator-confirmed-official' }
export function validRate(value: unknown): value is PremiumRate {
  if (!value || typeof value !== 'object') return false
  const q = value as Partial<PremiumRate>
  return Number.isFinite(q.usdToHkd) && q.usdToHkd! > 6 && q.usdToHkd! < 10 &&
    /^20\d{2}-\d{2}-\d{2}$/.test(q.effectiveDate || '') &&
    typeof q.retrievedAt === 'string' && !Number.isNaN(Date.parse(q.retrievedAt)) &&
    q.sourceUrl === MANULIFE_RATE_URL
}

// Rate markup may change without notice: require an unambiguous USD/HKD label.
// No generic financial amount or unrelated currency may be parsed as the rate.
export function parseOfficialHtml(html: string, retrievedAt = new Date().toISOString()): PremiumRate | null {
  const plain = html.replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]*>/g, ' ').replace(/&nbsp;|&#160;/g, ' ')
    .replace(/&equals;/g, '=').replace(/\s+/g, ' ')
  // Official table: "美元 | 1 美元 = 7.8325港元 | 1 美元 = 8.0753澳門元".
  // Only the explicitly HKD-denominated USD row is eligible; reject the MOP column.
  const patterns = [
    /(?:1\s*(?:美\s*元|USD))\s*(?:=|＝|等於|兌換|:|：)\s*(7\.\d{2,6}|8\.\d{2,6})\s*(?:港\s*元|港\s*幣|HKD)/gi,
    /(?:USD|美元)\s*(?:to|→|兌|兑|對|对|\/|-|:|：)?\s*(?:HKD|港元|港幣|港币)\s*(?:=|:|：)?\s*(7\.\d{2,6}|8\.\d{2,6})/gi,
    /(?:1\s*(?:US\s*Dollar|U\.S\.\s*Dollar|USD))\s*(?:=|:|：|equals?)\s*(7\.\d{2,6}|8\.\d{2,6})\s*(?:HKD|Hong\s*Kong\s*Dollars?|港元)/gi
  ]
  const matches = patterns.flatMap(re => [...plain.matchAll(re)].map(m => Number(m[1])))
  const unique = [...new Set(matches)]
  if (unique.length !== 1 || unique[0] <= 6 || unique[0] >= 10) return null
  let date: string | null = null
  // Public page uses "最後更新日期：01/12/2026" (day/month/year).
  const dmy = plain.match(/(?:最後更新日期|最後更新時間|最后更新日期|最后更新时间|更新日期|更新時間|更新时间|適用日期|适用日期|生效日期|last updated(?:\s+on)?|as of)\s*[:：]?\s*(0?[1-9]|[12]\d|3[01])[/-](0?[1-9]|1[0-2])[/-](20\d{2})/i)
  if (dmy) date = dmy[3] + '-' + dmy[2].padStart(2, '0') + '-' + dmy[1].padStart(2, '0')
  else {
    const ymd = plain.match(/(?:最後更新日期|最後更新時間|最后更新日期|最后更新时间|更新日期|更新時間|更新时间|適用日期|适用日期|生效日期|last updated(?:\s+on)?|effective date|as of)\s*[:：]?\s*(20\d{2})[/-](0?[1-9]|1[0-2])[/-]([0-2]?\d|3[01])(?=\D|$)/i)
    if (ymd) date = ymd[1] + '-' + ymd[2].padStart(2, '0') + '-' + ymd[3].padStart(2, '0')
  }
  if (!date || !Number.isFinite(Date.parse(date)) || new Date(date).toISOString().slice(0,10) !== date) return null
  const candidate: PremiumRate = { usdToHkd: unique[0], effectiveDate: date, retrievedAt, sourceUrl: MANULIFE_RATE_URL, verification: 'automated-official' }
  return validRate(candidate) ? candidate : null
}

export function premiumHkd(usd: number, rate: number): number | null {
  if (!Number.isFinite(usd) || usd < 0 || !Number.isFinite(rate) || rate <= 0) return null
  return Math.round((usd * rate + Number.EPSILON) * 100) / 100
}
