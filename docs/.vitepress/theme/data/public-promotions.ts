// 公開版最新優惠資料庫：只收錄宏利香港官網公開的客戶活動。
// 每次更新必須確認官方來源、推廣日期、適用產品及條款。
// 請勿提交內部通告、未核准佣金/回贈、客戶資料或不公開的公司文件。

export const promotionLastReviewed = '2026-11-29'
export const officialPromotionUrl =
  'https://www.manulife.com.hk/zh-hk/individual/promotions/latest-customer-offers.html'

export const promotionCategories = [
  { id: 'savings', name: '儲蓄／退休' },
  { id: 'bundle', name: '組合／預繳' },
  { id: 'protection', name: '保障類' },
  { id: 'benefits', name: '其他優惠' }
] as const

export type PromotionCategory = (typeof promotionCategories)[number]['id']
export interface PublicPromotion {
  id: string
  category: PromotionCategory
  title: string
  summary: string
  start: string // YYYY-MM-DD, Hong Kong calendar date, inclusive
  end: string // YYYY-MM-DD, Hong Kong calendar date, inclusive
  eligibility: string
  caution: string
  source: string // Only an official, publicly accessible webpage
  verified: string
}

// 數字只描述官網顯示的「最高」優惠，並不表示所有客戶均符合資格。
// 年度化預繳保費的保證利息，不等於儲蓄保單保證收益或 IRR。
export const publicPromotions: PublicPromotion[] = [
  {
    id: '202611-harvest-saver',
    category: 'savings',
    title: '豐收樂享保險計劃（整付、3年期滿）',
    summary: '官網顯示成功投保可享4.82%保費折扣。',
    start: '2026-11-03',
    end: '2026-11-30',
    eligibility: '須於指定期間成功投保及符合當期優惠單張條件。',
    caution: '個別官方 PDF 網址可能出現較舊版本；須核實單張所列日期及折扣，不能只憑本摘要報價。',
    source: officialPromotionUrl,
    verified: promotionLastReviewed
  },
  {
    id: '202612-savings-bundle',
    category: 'bundle',
    title: '指定保障＋合資格儲蓄計劃組合',
    summary: '兩類合資格計劃於第2保單年度可分別享最高15%及6%額外保費折扣。',
    start: '2026-10-27',
    end: '2026-12-31',
    eligibility: '須由同一合資格保單持有人申請指定人壽／危疾保障及適用供款期的儲蓄計劃；按各計劃條件及組合而異。',
    caution: '「最高」不是每款計劃的實際折扣，不可假設所有折扣可直接相加。',
    source: officialPromotionUrl,
    verified: promotionLastReviewed
  },
  {
    id: '202612-prepay-5yr',
    category: 'bundle',
    title: '5年繳儲蓄計劃｜提前繳付4年保費',
    summary: '預繳合資格美元保費可享最高每年4.5%保證利息；如同時申請指定保障，額外最高每年1%，合計最高5.5%。',
    start: '2026-10-27',
    end: '2026-12-31',
    eligibility: '須符合指定5年繳產品、美元保單貨幣、年度化保費門檻及提前繳付要求。',
    caution: '此為指定預繳保費的利息安排，不是保單保證回報率／IRR；仍須核對當期單張及計息條款。',
    source: officialPromotionUrl,
    verified: promotionLastReviewed
  },
  {
    id: '202612-prepay-2-3yr',
    category: 'bundle',
    title: '2年／3年繳儲蓄計劃｜預繳優惠',
    summary: '合資格預繳美元保費可享最高連續2年每年4.5%保證利息。',
    start: '2026-10-27',
    end: '2026-12-31',
    eligibility: '適用於指定產品及供款期，並須符合美元貨幣、年度化保費及預繳條件。',
    caution: '預繳利息與保單利益是不同概念；不可描述為保單本身的保證回報。',
    source: officialPromotionUrl,
    verified: promotionLastReviewed
  },
  {
    id: '202612-deferred-annuity',
    category: 'savings',
    title: '歲稅樂享延期年金',
    summary: '官網顯示合資格新保單可享最高相等於首年保費25%的折扣優惠。',
    start: '2026-10-01',
    end: '2026-12-31',
    eligibility: '須成功投保指定延期年金及滿足當期推廣條款。',
    caution: '折扣與保單稅務扣除資格屬不同概念，均須個別核實。',
    source: officialPromotionUrl,
    verified: promotionLastReviewed
  },
  {
    id: '202612-savings-retirement',
    category: 'savings',
    title: '指定儲蓄及退休保險計劃限時優惠',
    summary: '官網列出指定儲蓄及退休產品的保費優惠，實際比例及組合依正式單張。',
    start: '2026-10-27',
    end: '2026-12-31',
    eligibility: '僅適用於官網公告的合資格產品及申請條件。',
    caution: '本卡不代表所有儲蓄及退休保單均有相同優惠。',
    source: officialPromotionUrl,
    verified: promotionLastReviewed
  },
  {
    id: '202612-protection',
    category: 'protection',
    title: '指定危疾／醫療／人壽保險限時優惠',
    summary: '官網分別列有危疾、醫療及人壽產品的限時保費優惠。',
    start: '2026-10-27',
    end: '2026-12-31',
    eligibility: '不同險種和產品的投保要求、折扣及適用客群各有差別。',
    caution: '務必查明具體產品版本、保障條款、保費繳付期及優惠互斥規則。',
    source: officialPromotionUrl,
    verified: promotionLastReviewed
  },
  {
    id: '202612-referral-coupon',
    category: 'benefits',
    title: '「心傳心」保費優惠券',
    summary: '符合資格並透過指定平台使用優惠券，可享最高港幣20,000元保費扣減。',
    start: '2026-08-08',
    end: '2026-12-31',
    eligibility: '須符合優惠券持有、指定計劃及宏利 ePOS 使用條件。',
    caution: '並非所有投保人都持有優惠券，與其他優惠併用須核實當期規則。',
    source: officialPromotionUrl,
    verified: promotionLastReviewed
  },
  {
    id: '202612-cancer-screening',
    category: 'benefits',
    title: '指定投保客戶｜多種癌症檢測禮遇',
    summary: '合資格客戶成功申請指定保險計劃後，可獲一次指定多種癌症檢測。',
    start: '2026-10-27',
    end: '2026-12-31',
    eligibility: '須符合指定產品、保費及當期推廣要求。',
    caution: '這是附帶禮遇，不應將檢測誤稱為保險保障、診斷或治療。',
    source: officialPromotionUrl,
    verified: promotionLastReviewed
  }
]
