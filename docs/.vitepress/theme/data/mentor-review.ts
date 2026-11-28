// Public team coaching template only. No internal KPI, staff identity or formal company sign-off.
export interface Competency {id:string;label:string;href:string;evidence:[string,string,string]}
export interface ReviewPhase {label:string;days:number;summary:string;method:string}
export interface CoachingAgendaItem {id:string;label:string;prompt:string;hint:string}
export const mentorPhases: ReviewPhase[] = [
  {
    "label": "第30天｜基礎知識",
    "days": 30,
    "summary": "著重理解概念，不以已簽單作評核條件",
    "method": "口頭問答＋虛構情境"
  },
  {
    "label": "第60天｜流程練習",
    "days": 60,
    "summary": "著重將 FNA、建議書、簽署與付款串起來",
    "method": "虛擬客戶練習＋核准操作演示"
  },
  {
    "label": "第90天｜綜合驗收",
    "days": 90,
    "summary": "著重從需要分析至保單服務的完整判斷",
    "method": "多情境口頭演練＋實務界線檢討"
  }
]
export const mentorCompetencies: Competency[] = [
  {
    "id": "qualification",
    "label": "持牌與展業界線",
    "href": "/onboarding",
    "evidence": [
      "能區分考試合格、牌照申請、委任與公司授權，不會把學習完成當成展業資格",
      "面對「已考牌但牌照未批」能指出不可進行受規管銷售",
      "遇到跨境或授權不清楚的個案，懂得立即停止並交合規／主管確認"
    ]
  },
  {
    "id": "product",
    "label": "產品與保障理解",
    "href": "/products",
    "evidence": [
      "能用自己的話區分人壽、危疾、醫療、儲蓄及年金的核心用途",
      "能比較保障、供款期、條款與保證／非保證利益",
      "能向虛擬客戶清楚解釋方案差異、退保風險及相關限制"
    ]
  },
  {
    "id": "fna",
    "label": "財務需要分析（FNA）",
    "href": "/first-client-simulation",
    "evidence": [
      "能提出保障目標、收入、負債、現有保障、流動性及可持續供款能力等問題",
      "能根據虛構情境辨識保障缺口、預算限制及需核實的客戶資料",
      "能就不同虛構客戶說明方案方向與適合性理由，不以佣金／優惠作為推薦依據"
    ]
  },
  {
    "id": "proposal",
    "label": "建議書與利益演示",
    "href": "/products",
    "evidence": [
      "能指出正式建議書中的保費、保額、保障期及基本風險",
      "能清楚區分保證／非保證利益與提前退保損失",
      "能在公司批准的練習環境核對方案、版本、重要限制及適用文件"
    ]
  },
  {
    "id": "signature",
    "label": "電子投保與本人簽署",
    "href": "/systems",
    "evidence": [
      "認識 eProposal、ePOS、ManuTouch 的不同用途與權限",
      "知道 iPad＋相容 Apple Pencil 的團隊要求、不可代客簽署，並能區分草稿／提交",
      "在獲公司允許的訓練環境，能按核准程序演示身份核對、簽署與提交驗證"
    ]
  },
  {
    "id": "payment",
    "label": "首期保費、核保與補件",
    "href": "/workflow",
    "evidence": [
      "能解釋首期／續期付款及「付款不等於承保」",
      "能識別第三方付款、資料異常與不明資金來源需要升級處理",
      "能說明提交、補件、核保、批核及生效之間的差異，不作未核准承諾"
    ]
  },
  {
    "id": "service",
    "label": "交付、冷靜期與售後",
    "href": "/workflow",
    "evidence": [
      "理解保單送達、一般個人長期保單冷靜期及售後服務的概念",
      "能用虛構情境解釋交付、客戶查詢與正式通知程序",
      "能連貫說明首單10步 SOP，知道投訴、保單替換及資料安全的升級界線"
    ]
  }
]
export const weeklyAgenda: CoachingAgendaItem[] = [
  {
    "id": "review",
    "label": "回顧學習進展",
    "prompt": "回顧上週學習任務及最重要的未完成項目",
    "hint": "參照90天進度表，避免只談成交或銷售數字"
  },
  {
    "id": "coach",
    "label": "示範一項技能",
    "prompt": "選擇一項仍不熟悉的能力，安排主管示範和新人重述",
    "hint": "例如FNA提問、利益演示或虛構首單流程"
  },
  {
    "id": "practice",
    "label": "完成一項情境練習",
    "prompt": "用虛構客戶案例演練難點並提供具體回饋",
    "hint": "不可使用真實客戶資料或在正式系統製造虛構申請"
  },
  {
    "id": "boundary",
    "label": "確認合規與授權",
    "prompt": "檢查是否有持牌、權限、客戶資料或收付款方面的疑問",
    "hint": "遇不確定事項須找公司指定部門核實"
  },
  {
    "id": "next",
    "label": "確定下週兩項重點",
    "prompt": "按能力缺口選定可查證的下週學習成果",
    "hint": "如完成指定章節練習、說明利益演示或核准環境訓練"
  }
]
export const mentorRatingLabels = ['尚未評估','需更多指導','能清楚解釋','能於核准情境完成'] as const
if(mentorCompetencies.length!==7 || mentorPhases.length!==3 || weeklyAgenda.length!==5) throw Error('Invalid mentor review template data')
