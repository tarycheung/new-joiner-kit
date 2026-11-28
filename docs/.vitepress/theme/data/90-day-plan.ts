// Public educational onboarding roadmap. No company-specific quotas or unpublished internal rules.
// Dates are relative to each learner's chosen start date; 30/60/90 days are calendar-day milestones.
export type RoadmapTask = { id: string; title: string; detail: string; href: string }
export type RoadmapWeek = { id: string; label: string; days: string; goal: string; phase: 0 | 1 | 2; tasks: RoadmapTask[] }
export const trainingPhases = [
  { title: '前30天｜建立基礎', days: 'Day 1–30', short: '熟悉規則與工具', description: '考牌、入職、設備、產品分類及基本 FNA 思維。持牌進度應按實際流程核對，不將第30天當作官方持牌期限。' },
  { title: '第31–60天｜練習流程', days: 'Day 31–60', short: '從知識到模擬', description: '完成虛擬客戶需求、建議書核對、iPad 簽署、付款和核保等安全演練。所有真實操作仍須具備牌照與正式授權。' },
  { title: '第61–90天｜服務與驗收', days: 'Day 61–90', short: '完成端到端實戰準備', description: '提升獨立解釋與風險辨識能力，演練保單交付及售後服務，並與主管制定下一階段目標。' }
] as const
export const roadmapWeeks: RoadmapWeek[] = [
  {
    "label": "第1週",
    "days": "Day 1–7",
    "goal": "完成入職定位與安全配置",
    "phase": 0,
    "id": "w1",
    "tasks": [
      {
        "id": "w1t1",
        "title": "閱讀新人必讀及職涯／持牌流程",
        "detail": "能說明考試、牌照、委任和正式授權的分別。",
        "href": "/start"
      },
      {
        "id": "w1t2",
        "title": "核對卷別、報名與個人資格",
        "detail": "按實際業務範圍，與公司確認 IIQE 報考科目及需要文件。",
        "href": "/onboarding"
      },
      {
        "id": "w1t3",
        "title": "準備 iPad＋相容 Apple Pencil",
        "detail": "按本團隊標準配置設備；先確認公司認可簽署流程。",
        "href": "/apps"
      },
      {
        "id": "w1t4",
        "title": "認識資料保護及跨境界線",
        "detail": "能說明未持牌、未委任及不適當地點不能做甚麼。",
        "href": "/compliance"
      }
    ]
  },
  {
    "label": "第2週",
    "days": "Day 8–14",
    "goal": "建立考牌與基礎知識習慣",
    "phase": 0,
    "id": "w2",
    "tasks": [
      {
        "id": "w2t1",
        "title": "完成卷一基礎溫習",
        "detail": "閱讀官方考綱，完成一次卷一按章練習。",
        "href": "/iiqe-paper1"
      },
      {
        "id": "w2t2",
        "title": "完成卷三基礎溫習",
        "detail": "閱讀官方研習材料，完成一次卷三按章練習。",
        "href": "/iiqe-paper3"
      },
      {
        "id": "w2t3",
        "title": "掌握六大保險類別",
        "detail": "用自己的話比較人壽、危疾、醫療、儲蓄、年金及一般保險。",
        "href": "/products"
      },
      {
        "id": "w2t4",
        "title": "確認工作系統開通安排",
        "detail": "了解 ManuTouch、公司電郵、eProposal／ePOS 的權限申請渠道。",
        "href": "/systems"
      }
    ]
  },
  {
    "label": "第3週",
    "days": "Day 15–21",
    "goal": "理解保障需要與重要披露",
    "phase": 0,
    "id": "w3",
    "tasks": [
      {
        "id": "w3t1",
        "title": "完成卷一／卷三模擬與錯題檢討",
        "detail": "記錄弱項知識點；模擬分數不代替官方考試。",
        "href": "/onboarding"
      },
      {
        "id": "w3t2",
        "title": "學習 FNA 的提問邏輯",
        "detail": "透過虛構客戶練習開放式提問、收入、保障與供款能力的探索。",
        "href": "/fna-interview"
      },
      {
        "id": "w3t3",
        "title": "分清保證及非保證利益",
        "detail": "指出利益演示與提前退保的主要風險。",
        "href": "/products"
      },
      {
        "id": "w3t4",
        "title": "演練一個虛構客戶個案",
        "detail": "只使用教學情境，不接觸或輸入真實客戶個資。",
        "href": "/first-client-simulation"
      }
    ]
  },
  {
    "label": "第4週",
    "days": "Day 22–30",
    "goal": "完成30天階段驗收",
    "phase": 0,
    "id": "w4",
    "tasks": [
      {
        "id": "w4t1",
        "title": "核對 IIQE／牌照進度",
        "detail": "區分已考、待考、持牌申請及已獲委任等實際狀態。",
        "href": "/onboarding"
      },
      {
        "id": "w4t2",
        "title": "完成產品基礎口頭問答",
        "detail": "向主管解釋六類保險、保障差異及非保證利益。",
        "href": "/products"
      },
      {
        "id": "w4t3",
        "title": "完成第一張保單 SOP 導讀",
        "detail": "能分辨簽署、提交、付款、承保及交付五個節點。",
        "href": "/workflow"
      },
      {
        "id": "w4t4",
        "title": "進行30天檢討與下一步計劃",
        "detail": "列出已掌握能力、未完成事項及下一階段學習重點。",
        "href": "/90-day-plan"
      }
    ]
  },
  {
    "label": "第5週",
    "days": "Day 31–37",
    "goal": "將需求轉化成有根據的方案",
    "phase": 1,
    "id": "w5",
    "tasks": [
      {
        "id": "w5t1",
        "title": "練習 FNA 案例訪談",
        "detail": "完成八回合虛擬面談，整理已知資料、風險及仍待查核的缺口。",
        "href": "/fna-interview"
      },
      {
        "id": "w5t2",
        "title": "設計保障優先次序",
        "detail": "能解釋為何不按佣金、活動優惠直接推薦產品。",
        "href": "/products"
      },
      {
        "id": "w5t3",
        "title": "練習建議書資料核對",
        "detail": "在公司核准訓練環境識別保費、保障、年期與風險項目。",
        "href": "/systems"
      },
      {
        "id": "w5t4",
        "title": "完成情境一並檢討錯題",
        "detail": "整理不清楚的 FNA 或產品判斷，向主管提出問題。",
        "href": "/first-client-simulation"
      }
    ]
  },
  {
    "label": "第6週",
    "days": "Day 38–44",
    "goal": "理解資金時點與回報限制",
    "phase": 1,
    "id": "w6",
    "tasks": [
      {
        "id": "w6t1",
        "title": "做教育金情境演練",
        "detail": "分析用款年期、流動性和緊急儲備。",
        "href": "/first-client-simulation"
      },
      {
        "id": "w6t2",
        "title": "練習保證／非保證價值比較",
        "detail": "不能把演示總額當成承諾。",
        "href": "/products"
      },
      {
        "id": "w6t3",
        "title": "練習不同供款期的解說",
        "detail": "清楚區分供款期、保障期及回本時間。",
        "href": "/products"
      },
      {
        "id": "w6t4",
        "title": "練習客戶異議與合規回應",
        "detail": "選擇一項常見顧慮，練習釐清原因與正確解釋，不以催促成交為目的。",
        "href": "/objection-roleplay"
      }
    ]
  },
  {
    "label": "第7週",
    "days": "Day 45–51",
    "goal": "掌握電子投保及簽署關口",
    "phase": 1,
    "id": "w7",
    "tasks": [
      {
        "id": "w7t1",
        "title": "複習公司系統權限與登入安全",
        "detail": "正確認識 eProposal／ePOS 的用途及未獲授權限制。",
        "href": "/systems"
      },
      {
        "id": "w7t2",
        "title": "完成 iPad＋Apple Pencil 簽單訓練",
        "detail": "僅在公司批准的訓練環境示範本人簽署；不代客簽名。",
        "href": "/apps"
      },
      {
        "id": "w7t3",
        "title": "識別首期與續期付款的不同",
        "detail": "能說明為何不可自行用私人或未核准第三方渠道收款。",
        "href": "/workflow"
      },
      {
        "id": "w7t4",
        "title": "演練正式提交狀態辨識",
        "detail": "能清楚說明草稿、已提交、核保中及已生效的區別。",
        "href": "/workflow"
      }
    ]
  },
  {
    "label": "第8週",
    "days": "Day 52–60",
    "goal": "完成60天流程能力驗收",
    "phase": 1,
    "id": "w8",
    "tasks": [
      {
        "id": "w8t1",
        "title": "完成一個完整虛擬首單情境",
        "detail": "由 FNA 至交付逐關說明關鍵判斷。",
        "href": "/first-client-simulation"
      },
      {
        "id": "w8t2",
        "title": "練習核保補件與資料安全",
        "detail": "知道補件應透過何種公司核准渠道處理。",
        "href": "/workflow"
      },
      {
        "id": "w8t3",
        "title": "向主管解釋冷靜期與交付",
        "detail": "能解釋適用產品的冷靜期起算原則。",
        "href": "/workflow"
      },
      {
        "id": "w8t4",
        "title": "整理60天能力缺口及行動",
        "detail": "明確哪些仍需授權、訓練或主管陪同。",
        "href": "/90-day-plan"
      }
    ]
  },
  {
    "label": "第9週",
    "days": "Day 61–67",
    "goal": "加強複雜需求與比較能力",
    "phase": 2,
    "id": "w9",
    "tasks": [
      {
        "id": "w9t1",
        "title": "完成退休現金流模擬案例",
        "detail": "從現有退休資產與用款時間出發比較需求。",
        "href": "/first-client-simulation"
      },
      {
        "id": "w9t2",
        "title": "認識保單替換風險",
        "detail": "能說出新舊保單比較與應有評估，不能隨意推動退保。",
        "href": "/workflow"
      },
      {
        "id": "w9t3",
        "title": "演練二個產品方向的解說",
        "detail": "能表達不同風險與限制，不以單一回報排名。",
        "href": "/products"
      },
      {
        "id": "w9t4",
        "title": "接受主管對產品理解的提問",
        "detail": "重點練習保證／非保證、等候期、除外與流動性。",
        "href": "/products"
      }
    ]
  },
  {
    "label": "第10週",
    "days": "Day 68–74",
    "goal": "學習完整客戶服務閉環",
    "phase": 2,
    "id": "w10",
    "tasks": [
      {
        "id": "w10t1",
        "title": "演練核保結果與補件溝通",
        "detail": "不能預先承諾承保條件及生效日期。",
        "href": "/workflow"
      },
      {
        "id": "w10t2",
        "title": "演練保單交付與冷靜期說明",
        "detail": "了解送達、正式通知及取消方式，勿阻礙客戶權利。",
        "href": "/workflow"
      },
      {
        "id": "w10t3",
        "title": "學習續期、變更及保單查詢",
        "detail": "以虛構情境理解續期付款、正式變更、提款與私隱處理。",
        "href": "/policy-service"
      },
      {
        "id": "w10t4",
        "title": "熟悉客戶提問和投訴處理",
        "detail": "使用服務回應範例練習核對、說明及交主管／正式部門的情況。",
        "href": "/service-faq"
      }
    ]
  },
  {
    "label": "第11週",
    "days": "Day 75–81",
    "goal": "提升獨立解釋與合規判斷",
    "phase": 2,
    "id": "w11",
    "tasks": [
      {
        "id": "w11t1",
        "title": "再完成不同的虛擬客戶演練",
        "detail": "練習先問需求再推薦方向，重點檢討合規紅線。",
        "href": "/first-client-simulation"
      },
      {
        "id": "w11t2",
        "title": "模擬5分鐘方案與異議溝通",
        "detail": "向虛構客戶清楚說明主要利益、限制與風險，再回應一項顧慮。",
        "href": "/objection-roleplay"
      },
      {
        "id": "w11t3",
        "title": "演練資料異常時的停止流程",
        "detail": "能識別錯誤申報、第三方付款及未核准跨境情況。",
        "href": "/compliance"
      },
      {
        "id": "w11t4",
        "title": "複習保單資料保密原則",
        "detail": "避免公開 AI、GitHub 或未核准通訊平台處理個資。",
        "href": "/compliance"
      }
    ]
  },
  {
    "label": "第12週",
    "days": "Day 82–88",
    "goal": "把技能串成一份可檢驗的 SOP",
    "phase": 2,
    "id": "w12",
    "tasks": [
      {
        "id": "w12t1",
        "title": "口述完整10步首單 SOP",
        "detail": "從持牌確認、FNA 到保單交付，每段說明停止條件。",
        "href": "/workflow"
      },
      {
        "id": "w12t2",
        "title": "在核准環境演練 eProposal／ePOS",
        "detail": "如尚未正式獲授權，只能觀摩或使用公司批准的測試方式。",
        "href": "/systems"
      },
      {
        "id": "w12t3",
        "title": "建立個人的持續學習與 CPD 意識",
        "detail": "按實際牌照類別及公司要求核對 CPD；不自行假定時數已認可。",
        "href": "/onboarding"
      },
      {
        "id": "w12t4",
        "title": "準備90天主管檢討報告",
        "detail": "整理成果、知識盲點和下一個30天行動。",
        "href": "/90-day-plan"
      }
    ]
  },
  {
    "label": "第13週",
    "days": "Day 89–90",
    "goal": "90天最終驗收及下一季計劃",
    "phase": 2,
    "id": "w13",
    "tasks": [
      {
        "id": "w13t1",
        "title": "完成主管90天綜合口頭驗收",
        "detail": "能清楚說明需求、適合性、簽署、付款、承保與冷靜期。",
        "href": "/workflow"
      },
      {
        "id": "w13t2",
        "title": "完成至少兩種不同模擬案例",
        "detail": "展示不同客戶情境下的判斷能力，而非只背產品答案。",
        "href": "/first-client-simulation"
      },
      {
        "id": "w13t3",
        "title": "確認牌照、委任、系統和進階培訓狀態",
        "detail": "未獲授權的活動仍不可做；分清學習完成與可獨立展業。",
        "href": "/onboarding"
      },
      {
        "id": "w13t4",
        "title": "設定下一個90天發展方向",
        "detail": "與主管訂明所需陪同、公司正式課程及服務能力提升目標。",
        "href": "/90-day-plan"
      }
    ]
  }
]
// Calendar-day bounds are canonical: weeks 4 and 8 each span nine days,
// while week 13 covers only days 89–90. Never assume seven-day weeks.
export const roadmapWeekRanges = roadmapWeeks.map(week => {
  const match = /^Day (\d+)–(\d+)$/.exec(week.days)
  if (!match) throw Error('Invalid roadmap day range for ' + week.id)
  return { start: Number(match[1]), end: Number(match[2]) }
})
if (roadmapWeekRanges[0]?.start !== 1 || roadmapWeekRanges.at(-1)?.end !== 90 ||
  roadmapWeekRanges.some((range, index) => range.end < range.start ||
    (index > 0 && range.start !== roadmapWeekRanges[index - 1].end + 1))) {
  throw Error('Roadmap day ranges must cover days 1–90 without overlap or gaps')
}
export function roadmapWeekIndexForDay(day: number): number {
  if (!Number.isFinite(day) || day < 1) return 0
  const index = roadmapWeekRanges.findIndex(range => day >= range.start && day <= range.end)
  return index >= 0 ? index : roadmapWeekRanges.length - 1
}

export const roadmapTasks = roadmapWeeks.flatMap(w => w.tasks)
if (roadmapWeeks.length !== 13 || roadmapTasks.length !== 52 || new Set(roadmapTasks.map(t=>t.id)).size !== 52) throw Error('Roadmap must contain 13 unique weeks / 52 tasks')
