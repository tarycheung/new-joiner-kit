// Public, original example replies only. Not approved company scripts, policy decisions or personalised advice.
export type ReplyCategory={id:string;label:string}
export type ReplyEntry={id:string;category:string;question:string;customer:string;reply:string;verify:string[];avoid:string;source:{title:string;url:string};learnHref:string}
export const replyCategories:ReplyCategory[]=[
  {
    "id": "pay",
    "label": "續期與付款"
  },
  {
    "id": "delivery",
    "label": "保單交付與冷靜期"
  },
  {
    "id": "change",
    "label": "保單變更及現金價值"
  },
  {
    "id": "claims",
    "label": "索償與保障"
  },
  {
    "id": "complaint",
    "label": "客戶關係與投訴"
  }
]
export const replyEntries:ReplyEntry[]=[
  {
    "id": "due",
    "category": "pay",
    "question": "下次幾時需要交保費？",
    "customer": "我怕錯過繳費日期。",
    "reply": "明白，準確到期日很重要。我們先按保單和正式保費通知核對到期日、應繳金額及適用付款方式，再安排下一步。",
    "verify": [
      "正式到期日與保單狀態",
      "本期保費及適用付款方式"
    ],
    "avoid": "不要只憑記憶保證到期日期或寬限日數。",
    "source": {
      "title": "宏利｜保費繳交",
      "url": "https://www.manulife.com.hk/zh-hk/individual/services/make-a-payment.html"
    },
    "learnHref": "/policy-service"
  },
  {
    "id": "receipt",
    "category": "pay",
    "question": "銀行顯示成功，為何保單仍未入帳？",
    "customer": "錢已經轉出，是否繳費成功？",
    "reply": "謝謝告知。我們先核對付款日期、官方收款參考資料及保險公司正式入帳紀錄；銀行轉帳成功與保單顯示入帳可能有時間差，必要時可循客服渠道查詢。",
    "verify": [
      "付款渠道及收款對象",
      "保單號碼／付款參考及正式入帳狀態"
    ],
    "avoid": "不能單憑截圖承諾保單已續保，也不應隨意要求重付。",
    "source": {
      "title": "宏利｜保費繳交",
      "url": "https://www.manulife.com.hk/zh-hk/individual/services/make-a-payment.html"
    },
    "learnHref": "/policy-service"
  },
  {
    "id": "overdue",
    "category": "pay",
    "question": "保費逾期了，保障是否立即失效？",
    "customer": "我遲了十天，還有保障嗎？",
    "reply": "我理解你的擔心。我們需要核對保單正式狀態，以及該產品適用的寬限期、失效或復效條件；不同保單不一定相同，我不會在未查明前保證保障狀態。",
    "verify": [
      "產品條款及寬限期",
      "正式保單狀態與未清款項"
    ],
    "avoid": "不要保證所有產品都有相同寬限期或補款後一定復效。",
    "source": {
      "title": "宏利｜保費繳交",
      "url": "https://www.manulife.com.hk/zh-hk/individual/services/make-a-payment.html"
    },
    "learnHref": "/policy-service"
  },
  {
    "id": "autopay",
    "category": "pay",
    "question": "更改銀行帳戶後會即時自動扣款嗎？",
    "customer": "我換了銀行卡，下期會自動扣嗎？",
    "reply": "可先確認保單是否符合宏利官方網上或表格申請資格，並按正式程序提交。我們須確認自動轉帳已正式生效，否則仍需留意下一期的付款安排。",
    "verify": [
      "是否符合網上變更資格",
      "授權生效狀態及尚需繳付保費"
    ],
    "avoid": "不要說提交當天必定生效，也不要索取OTP或密碼。",
    "source": {
      "title": "宏利｜保單管理",
      "url": "https://www.manulife.com.hk/zh-hk/individual/services/manage-your-account/policy-management.html"
    },
    "learnHref": "/policy-service"
  },
  {
    "id": "privatepay",
    "category": "pay",
    "question": "我可以直接把保費轉給你嗎？",
    "customer": "我用轉數快給你，你幫我繳吧。",
    "reply": "為了保障資金和正式繳費紀錄，請使用保險公司公布且適用於該份保單的付款渠道，盡量直接向公司付款。若由其他人付款，須先核實保險公司是否接受及需要的文件。",
    "verify": [
      "首期或續期保費及可用渠道",
      "付款方與保單持有人關係"
    ],
    "avoid": "不可提供代理人或朋友私人帳戶代收，也不可保證第三方付款一定被接受。",
    "source": {
      "title": "宏利｜保費繳交",
      "url": "https://www.manulife.com.hk/zh-hk/individual/services/make-a-payment.html"
    },
    "learnHref": "/policy-service"
  },
  {
    "id": "delivery",
    "category": "delivery",
    "question": "保單批核了，為何還未收到文件？",
    "customer": "系統已批，正式保單去哪裏？",
    "reply": "我會先透過公司正式渠道查看保單是否已繕發，以及紙本或電子文件的送達狀態；如需重新發送或補發，會按正式程序處理，並核實相關通知。",
    "verify": [
      "已繕發及正式送達紀錄",
      "客戶選擇的通知方式與聯絡資料"
    ],
    "avoid": "不要把批核日或簽署日說成實際交付日。",
    "source": {
      "title": "宏利｜保單管理",
      "url": "https://www.manulife.com.hk/zh-hk/individual/services/manage-your-account/policy-management.html"
    },
    "learnHref": "/policy-service"
  },
  {
    "id": "cooling",
    "category": "delivery",
    "question": "冷靜期由簽單當日開始嗎？",
    "customer": "簽單日起算21天，對嗎？",
    "reply": "對一般適用的個人長期保險，冷靜期為保單或冷靜期通知送達你或指定代表當日的翌日起計21個曆日，以較早送達日期為準。我們應核對正式紀錄及適用文件。",
    "verify": [
      "產品是否適用冷靜期",
      "保單與通知的實際送達日"
    ],
    "avoid": "不要將簽單、繳費或核保日期一律當作冷靜期起點。",
    "source": {
      "title": "保監局｜冷靜期",
      "url": "https://www.ia.org.hk/tc/participating_policy/sales_process.html"
    },
    "learnHref": "/policy-service"
  },
  {
    "id": "cancel",
    "category": "delivery",
    "question": "冷靜期內想取消，WhatsApp說一聲就可以嗎？",
    "customer": "我不想保留這份保單。",
    "reply": "我尊重你的決定。為免影響取消權利，請盡快按保單及冷靜期通知列出的正式期限與程序向保險公司提交取消指示，我可以協助查核正確渠道和所需文件。",
    "verify": [
      "正式取消通知方式和期限",
      "適用退款條件及公司收件確認"
    ],
    "avoid": "不要拖延、施壓客戶放棄權利，或保證私人訊息一定有效。",
    "source": {
      "title": "保監局｜冷靜期",
      "url": "https://www.ia.org.hk/tc/participating_policy/sales_process.html"
    },
    "learnHref": "/policy-service"
  },
  {
    "id": "contacts",
    "category": "change",
    "question": "我要改電話和電郵，怎樣做？",
    "customer": "我直接傳身份證照片給你就可以吧？",
    "reply": "可以按宏利官方保單管理渠道辦理更改。為保護個人資料，請依核准程序完成身份核實和提交，再確認變更是否已成功，避免錯過重要通知。",
    "verify": [
      "通訊資料或其他個人資料",
      "正式申請渠道及更新確認"
    ],
    "avoid": "不要要求在公開群組、GitHub或私人雲端存放證件。",
    "source": {
      "title": "宏利｜保單管理",
      "url": "https://www.manulife.com.hk/zh-hk/individual/services/manage-your-account/policy-management.html"
    },
    "learnHref": "/policy-service"
  },
  {
    "id": "beneficiary",
    "category": "change",
    "question": "保單受益人可以改嗎？",
    "customer": "我結婚了，想改受益人。",
    "reply": "是否可以變更及所需簽署，須視乎實際保單及授權安排。我們可先核對宏利提供的正式線上或表格程序，並在公司確認後才視作完成。",
    "verify": [
      "保單持有人及更改權限",
      "正式受益人變更申請和確認"
    ],
    "avoid": "不要承諾所有保單都能立即改受益人或代理人可代簽。",
    "source": {
      "title": "宏利｜保單管理",
      "url": "https://www.manulife.com.hk/zh-hk/individual/services/manage-your-account/policy-management.html"
    },
    "learnHref": "/policy-service"
  },
  {
    "id": "withdraw",
    "category": "change",
    "question": "想提取儲蓄保單的錢，會不會蝕本？",
    "customer": "拿出少少不會影響保障吧？",
    "reply": "要先核對該份保單允許的提取方式、當期現金價值，以及提取對未來利益及保障的影響。我不會在未核實正式條款前保證沒有成本或損失。",
    "verify": [
      "可提取金額與正式價值",
      "費用、保證／非保證及保障影響"
    ],
    "avoid": "不能把預期紅利當作可無損提取的保證金額。",
    "source": {
      "title": "宏利｜保單管理",
      "url": "https://www.manulife.com.hk/zh-hk/individual/services/manage-your-account/policy-management.html"
    },
    "learnHref": "/policy-service"
  },
  {
    "id": "loan",
    "category": "change",
    "question": "保單貸款是不是不用還？",
    "customer": "向保單借錢就沒有利息？",
    "reply": "保單貸款與提款不同。是否可借款、利息、還款及對保障與保單失效的影響，都應按這份保單的正式條款確認，再評估是否符合你的需要。",
    "verify": [
      "貸款功能及當期條款",
      "利息、欠款與保障／失效風險"
    ],
    "avoid": "不要稱保單貸款免息、沒有成本或永遠不用償還。",
    "source": {
      "title": "宏利｜保單管理",
      "url": "https://www.manulife.com.hk/zh-hk/individual/services/manage-your-account/policy-management.html"
    },
    "learnHref": "/policy-service"
  },
  {
    "id": "claimdoc",
    "category": "claims",
    "question": "住院索償要準備甚麼？",
    "customer": "醫院給我一堆單據，傳給你嗎？",
    "reply": "希望你早日康復。不同索償類別要求可能不同，我們先看官方索償程序、文件和提交期限。病歷及身份資料請透過公司核准的安全方式遞交。",
    "verify": [
      "保單及索償類型",
      "官方文件清單、提交渠道和期限"
    ],
    "avoid": "不要要求客戶把完整病歷放到公開平台或私人雲端。",
    "source": {
      "title": "宏利｜索償程序",
      "url": "https://www.manulife.com.hk/zh-hk/individual/services/file-a-claim.html"
    },
    "learnHref": "/policy-service"
  },
  {
    "id": "claimstatus",
    "category": "claims",
    "question": "索償處理了很久，甚麼時候批？",
    "customer": "已等了兩星期，是否一定會賠？",
    "reply": "我理解等候令人心急。可以先按官方渠道核對正式索償狀態及是否需要補充文件；審批時間和結果都要以保險公司正式回覆為準，我不能預先保證。",
    "verify": [
      "是否已正式收件",
      "是否有待補文件或公司正式查詢回覆"
    ],
    "avoid": "不要承諾固定批核日或文件齊全便必定賠付。",
    "source": {
      "title": "宏利｜索償程序",
      "url": "https://www.manulife.com.hk/zh-hk/individual/services/file-a-claim.html"
    },
    "learnHref": "/policy-service"
  },
  {
    "id": "claimreject",
    "category": "claims",
    "question": "我的索償被拒，現在可以怎樣做？",
    "customer": "明明買了保險，為何拒賠？",
    "reply": "我理解你對結果感到失望。我們可以先查核公司的正式決定及相關保單條款，若仍有疑問，可循保險公司的覆核或投訴程序提出，並了解合適的外部爭議渠道。",
    "verify": [
      "正式索償決定及其理由",
      "保單條款、覆核與正式投訴渠道"
    ],
    "avoid": "不要保證一定可以推翻拒賠，亦不應先行指責任何一方。",
    "source": {
      "title": "宏利｜索償程序",
      "url": "https://www.manulife.com.hk/zh-hk/individual/services/file-a-claim.html"
    },
    "learnHref": "/policy-service"
  },
  {
    "id": "coverage",
    "category": "claims",
    "question": "有醫療保險是不是所有病都會賠？",
    "customer": "只要住院就全部受保？",
    "reply": "實際保障要看保單的保障項目、等候期、除外、限額及可能的自付額。針對特定治療，可按正式條款及公司適用查詢途徑進一步確認，不能一概保證全賠。",
    "verify": [
      "正式產品、保障項目及附約",
      "等候期、除外、限額與自付額"
    ],
    "avoid": "不可承諾所有住院、治療及病症一律全額賠付。",
    "source": {
      "title": "宏利｜索償程序",
      "url": "https://www.manulife.com.hk/zh-hk/individual/services/file-a-claim.html"
    },
    "learnHref": "/policy-service"
  },
  {
    "id": "notremind",
    "category": "complaint",
    "question": "你沒有提醒我續費，我很不滿！",
    "customer": "我因此可能失去保障！",
    "reply": "我明白你很擔心，也謝謝你反映問題。我會先核查正式到期通知、保單及付款狀態，若涉及迫切時限會依公司程序交相關部門跟進；在查明前不會自行判定責任或承諾補償。",
    "verify": [
      "正式通知和客戶同意的跟進安排",
      "最新保單狀態及緊急期限"
    ],
    "avoid": "不要責怪客戶、刪除紀錄或私下承諾賠償。",
    "source": {
      "title": "宏利｜客戶意見與投訴",
      "url": "https://www.manulife.com.hk/zh-hk/individual/services/customer-feedback.html"
    },
    "learnHref": "/policy-service"
  },
  {
    "id": "complaint",
    "category": "complaint",
    "question": "我要正式投訴，有甚麼方法？",
    "customer": "我要直接找公司投訴。",
    "reply": "當然可以，你有權使用正式投訴渠道。宏利公開的客戶意見網頁列明聯絡方式；你不必只透過我本人提出投訴，我可以按公司程序協助轉介，但不能保證調查結果。",
    "verify": [
      "適用的正式投訴渠道",
      "相關投訴回覆或收件確認"
    ],
    "avoid": "不可阻撓客戶正式投訴，或要求刪除必要紀錄。",
    "source": {
      "title": "宏利｜客戶意見與投訴",
      "url": "https://www.manulife.com.hk/zh-hk/individual/services/customer-feedback.html"
    },
    "learnHref": "/policy-service"
  }
]
const known=new Set(replyCategories.map(x=>x.id))
if(replyCategories.length!==5||replyEntries.length!==18||new Set(replyEntries.map(x=>x.id)).size!==18||
 replyEntries.some(x=>!known.has(x.category)||x.verify.length<2||!x.reply||!x.source.url.startsWith('https://'))){
 throw new Error('Service example reply library failed validation')
}
