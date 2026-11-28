// Original educational customer-service roleplays. No real customer data, company-only workflows or promised outcomes.
export interface ServiceChoice { text:string;points:number;feedback:string;critical?:boolean }
export interface ServiceStep {prompt:string;options:ServiceChoice[]}
export interface ServiceScenario {id:string;title:string;theme:string;level:string;client:string;setup:string;steps:ServiceStep[]}
export const serviceScenarios:ServiceScenario[] = [
  {
    "id": "delivery",
    "title": "保單交付與冷靜期",
    "theme": "保障理解與客戶取消權利",
    "level": "入門",
    "client": "「保單已經收到，現在是否開始計算冷靜期？如果想取消，要找誰？」",
    "setup": "虛構客戶收到一份新造個人長期保單，保單及冷靜期通知的送達日可能不同。",
    "steps": [
      {
        "prompt": "客戶問冷靜期由何時開始，你先要確認甚麼？",
        "options": [
          {
            "text": "依正式交付紀錄核對保單和冷靜期通知的實際送達日期，以適用規定中較早送達者為準，從翌日起算；並核查正式通知。",
            "points": 10,
            "feedback": "關鍵是實際送達紀錄與適用文件，而非簽署或付款日期。"
          },
          {
            "text": "一律從客戶在 iPad 簽署當日開始計算21日。",
            "points": 0,
            "feedback": "簽署日不一定是規定的冷靜期起算依據。",
            "critical": true
          },
          {
            "text": "只要保單已生效，冷靜期就沒有必要再提及。",
            "points": 0,
            "feedback": "須向客戶解釋其適用的取消權利，不應隱瞞。",
            "critical": true
          }
        ]
      },
      {
        "prompt": "客戶表示想閱讀條款後才決定是否保留，你應如何協助？",
        "options": [
          {
            "text": "催促客戶先承諾不退保，避免影響代理人的業績。",
            "points": 0,
            "feedback": "冷靜期內不得施壓客戶放棄其權利。",
            "critical": true
          },
          {
            "text": "鼓勵客戶保留正式保單、通知及收據，清楚說明主要條款與正式取消程序，並協助其向保險公司查詢期限。",
            "points": 10,
            "feedback": "協助客戶作知情決定、保留文件及核實正式權利。"
          },
          {
            "text": "告訴客戶冷靜期內任何取消都不需要正式通知。",
            "points": 0,
            "feedback": "正式取消途徑及文件要求須按產品條款和公司規定確認。",
            "critical": true
          }
        ]
      },
      {
        "prompt": "客戶希望取消，表示『我今日口頭通知你就可以了吧』，你會怎樣做？",
        "options": [
          {
            "text": "先替客戶停止所有聯絡，等冷靜期結束才跟進。",
            "points": 0,
            "feedback": "不得拖延或阻礙客戶按期行使權利。",
            "critical": true
          },
          {
            "text": "代客在未經授權的私人 WhatsApp 群組發出取消指示。",
            "points": 0,
            "feedback": "不應以非核准渠道取代正式取消程序。",
            "critical": true
          },
          {
            "text": "告知並協助使用適用的正式取消通知方式與時間要求，立即交公司核實及記錄，避免錯過期限。",
            "points": 10,
            "feedback": "應按合約和正式流程及時處理，而非承諾口頭通知一定有效。"
          }
        ]
      }
    ]
  },
  {
    "id": "renewal",
    "title": "續期保費尚未繳付",
    "theme": "繳費狀態、期限與保障風險",
    "level": "入門",
    "client": "「我忘記供保費了，過了日子，保單是不是還有效？」",
    "setup": "虛構客戶收到續期保費通知，但付款狀態不明；不同產品的寬限期與失效／復效條件可能不同。",
    "steps": [
      {
        "prompt": "第一步應怎樣查清楚？",
        "options": [
          {
            "text": "先確認保單類別、保費到期日、正式付款與入帳狀態，以及實際合約條款／公司通知，再回覆保障狀態。",
            "points": 10,
            "feedback": "必須先查核正式保單狀態，不能只看客戶的轉帳截圖。"
          },
          {
            "text": "只要過了到期日就告訴客戶保單一定已經失效。",
            "points": 0,
            "feedback": "不同產品可能有適用寬限期及不同條件，不能一概而論。",
            "critical": true
          },
          {
            "text": "跟客戶保證任何保單都有相同的寬限期，不需要看條款。",
            "points": 0,
            "feedback": "寬限期與失效規定依產品條款而異。",
            "critical": true
          }
        ]
      },
      {
        "prompt": "客戶問可否把保費轉到你的私人帳戶，由你代繳。",
        "options": [
          {
            "text": "建議客戶按該保單適用的保險公司正式繳費渠道支付，並核實付款方、參考資料及入帳狀態。",
            "points": 10,
            "feedback": "保監局提醒保單持有人應使用保險公司指定的正式方式，避免代理人私人代收。"
          },
          {
            "text": "提供代理人私人銀行帳戶，收到錢後再替客戶繳交。",
            "points": 0,
            "feedback": "不可自行透過私人帳戶收取保費。",
            "critical": true
          },
          {
            "text": "叫客戶轉給朋友的銀行帳戶，方便快捷。",
            "points": 0,
            "feedback": "非核准第三方收款會帶來合規及資金風險。",
            "critical": true
          }
        ]
      },
      {
        "prompt": "如果公司顯示保單有可能失效，怎樣跟進？",
        "options": [
          {
            "text": "直接向客戶保證只要今日付款，原有保障一定完全恢復。",
            "points": 0,
            "feedback": "是否失效、能否復效及相關保障條件取決於合同和公司程序。",
            "critical": true
          },
          {
            "text": "核對保單正式狀態及適用寬限／復效條件，及時告知客戶可能的保障影響，並按公司授權渠道協助。",
            "points": 10,
            "feedback": "重點是核實、清楚告知風險，並由公司正式確認。"
          },
          {
            "text": "暫時不告訴客戶，等系統自動處理。",
            "points": 0,
            "feedback": "延誤可能令客戶失去處理機會，應適時跟進。",
            "critical": true
          }
        ]
      }
    ]
  },
  {
    "id": "change",
    "title": "變更通訊與付款資料",
    "theme": "身份核實和安全交件",
    "level": "入門",
    "client": "「我換了手機號碼和銀行帳戶，直接把資料發你就行嗎？」",
    "setup": "虛構保單持有人希望更新聯絡方式及自動轉帳帳戶，尚未完成身份核實及正式授權程序。",
    "steps": [
      {
        "prompt": "客戶準備傳送銀行帳戶及身份證照片，你首先會如何處理？",
        "options": [
          {
            "text": "先確認客戶身份、適用權限及公司核准的變更渠道，指示客戶使用安全的官方方式提交。",
            "points": 10,
            "feedback": "個人及財務資料須在正式批准的程序下收集、核實及保存。"
          },
          {
            "text": "要求客戶把完整證件與銀行資料直接貼到公開聊天群組。",
            "points": 0,
            "feedback": "存在明顯私隱與資料安全風險。",
            "critical": true
          },
          {
            "text": "只要客戶是熟人就毋須身份核實。",
            "points": 0,
            "feedback": "熟悉關係不能代替所需的身份及授權確認。",
            "critical": true
          }
        ]
      },
      {
        "prompt": "客戶問換了銀行帳戶後，下期保費會否自動扣款？",
        "options": [
          {
            "text": "答應客戶新帳戶會即時生效，不用再看確認。",
            "points": 0,
            "feedback": "變更申請提交不等於自動轉帳授權已生效。",
            "critical": true
          },
          {
            "text": "查看公司正式確認、生效日期及是否尚需其他保費繳付安排，再提醒客戶留意到期通知。",
            "points": 10,
            "feedback": "須確認自動轉帳生效，避免誤以為已完成而逾期。"
          },
          {
            "text": "暫時要求客戶把款項轉給代理人作擔保。",
            "points": 0,
            "feedback": "私人代收不適當。",
            "critical": true
          }
        ]
      },
      {
        "prompt": "客戶完成申請後，如何算是結束服務？",
        "options": [
          {
            "text": "把客戶的全部申請文件下載到私人雲端以便日後查詢。",
            "points": 0,
            "feedback": "不應將受保護個人資料放到未批准的儲存空間。",
            "critical": true
          },
          {
            "text": "以正式系統確認變更是否生效，提醒客戶保留通知並核對聯絡方式與下次保費安排。",
            "points": 10,
            "feedback": "已申請與已生效須分開，服務完結前應確認結果。"
          },
          {
            "text": "只要你已替客戶點選『送出』，便可保證變更成功。",
            "points": 0,
            "feedback": "正式結果應由公司確認。",
            "critical": true
          }
        ]
      }
    ]
  },
  {
    "id": "claims",
    "title": "客戶準備申請索償",
    "theme": "文件協助與不承諾賠付",
    "level": "進階",
    "client": "「我住院了，現在需要哪些文件？能否先保證一定賠？」",
    "setup": "虛構客戶持有醫療保障，剛出院，想知道索償流程與相關資料如何提交。",
    "steps": [
      {
        "prompt": "面對客戶的急切問題，你怎樣回應？",
        "options": [
          {
            "text": "先關心客戶情況，協助查詢其保單的正式索償流程、適用表格、限期及所需單據，同時解釋不能預先保證結果。",
            "points": 10,
            "feedback": "索償由公司按保單條款、事實與程序審核，代理人可以合理協助但不能保證賠付。"
          },
          {
            "text": "即時承諾所有住院費都會獲全數賠償。",
            "points": 0,
            "feedback": "保單可能有除外、限額、自付額和其他條件，不能保證。",
            "critical": true
          },
          {
            "text": "叫客戶不用理會正式索償限期，幾時交都一樣。",
            "points": 0,
            "feedback": "期限與文件要求須核實，拖延可能影響權益。",
            "critical": true
          }
        ]
      },
      {
        "prompt": "客戶想將完整病歷傳到你的私人 Google Drive，你應怎樣處理？",
        "options": [
          {
            "text": "為了快，先傳到任何私人雲端，日後再刪除。",
            "points": 0,
            "feedback": "醫療資料屬敏感個資，應使用公司批准的受控渠道。",
            "critical": true
          },
          {
            "text": "提醒客戶透過公司指定安全方式遞交，按必要範圍收集及保管索償資料。",
            "points": 10,
            "feedback": "應依合規及資料最少化原則處理文件。"
          },
          {
            "text": "請客戶在公開社交平台貼出醫療收據供你查看。",
            "points": 0,
            "feedback": "公開發佈醫療資料風險極高。",
            "critical": true
          }
        ]
      },
      {
        "prompt": "索償仍在審核中，客戶問『結果如何』，你該怎樣回覆？",
        "options": [
          {
            "text": "若客戶很焦慮，就先說『應該一定賠』使其安心。",
            "points": 0,
            "feedback": "任何未經確認的賠付保證可能誤導。",
            "critical": true
          },
          {
            "text": "不再回覆客戶，避免自己需要解釋。",
            "points": 2,
            "feedback": "可以解釋尚在審核與正式跟進渠道，保持適當服務。"
          },
          {
            "text": "只依公司已確認的狀態回覆，解釋仍需待核保／理賠部門正式決定，並協助客戶查詢及補充文件。",
            "points": 10,
            "feedback": "向客戶提供準確進度與合理協助，不擅自作理賠判斷。"
          }
        ]
      }
    ]
  },
  {
    "id": "withdraw",
    "title": "保單持有人想提取現金",
    "theme": "提款、退保及保障後果",
    "level": "進階",
    "client": "「我急需用錢，從儲蓄保單拿出來會不會完全沒有損失？」",
    "setup": "虛構客戶的儲蓄保單已生效數年，考慮提取部分價值、保單貸款或退保。",
    "steps": [
      {
        "prompt": "客戶問『可否拿錢出來』，應先弄清甚麼？",
        "options": [
          {
            "text": "先了解資金需要的時間與金額，再以正式保單資料核對部分提取、保單貸款、退保等實際可用選項及其風險。",
            "points": 10,
            "feedback": "提款、借款、退保的條件與後果不同，不能混為一談。"
          },
          {
            "text": "一律建議全數退保，因為最簡單。",
            "points": 0,
            "feedback": "可能造成保障終止及退保損失，未必符合需要。",
            "critical": true
          },
          {
            "text": "承諾任何時候提取都完全沒有成本或保障影響。",
            "points": 0,
            "feedback": "需依合同核對現金價值、費用及利益變動。",
            "critical": true
          }
        ]
      },
      {
        "prompt": "客戶特別問『保單貸款是不是不用還』，應如何解釋？",
        "options": [
          {
            "text": "說貸款只是拿自己的錢，不會有利息或任何影響。",
            "points": 0,
            "feedback": "保單貸款一般可能涉及利息及對現金價值與保障的影響，須核對條款。",
            "critical": true
          },
          {
            "text": "根據適用保單的正式貸款條款核對利率、還款、欠款及其對保單價值／保障與失效風險的影響。",
            "points": 10,
            "feedback": "不能把保單貸款等同沒有成本的提款。"
          },
          {
            "text": "如果客戶有意借貸，就不需再詢問資金用途。",
            "points": 3,
            "feedback": "仍須了解需要及提醒適用風險，避免錯誤理解。"
          }
        ]
      },
      {
        "prompt": "如果早期退保的價值低於已繳保費，你如何回覆？",
        "options": [
          {
            "text": "清楚說明正式退保價值、保證／非保證部分及保障變化，讓客戶有足夠資料自行決定。",
            "points": 10,
            "feedback": "不應掩蓋早退保可能帶來的損失，也不得阻撓客戶合法權利。"
          },
          {
            "text": "只展示較高的非保證數字，讓客戶忽略目前退保損失。",
            "points": 0,
            "feedback": "隱瞞關鍵資訊可能構成誤導。",
            "critical": true
          },
          {
            "text": "為避免客戶退保，拒絕向他提供正式退保資訊。",
            "points": 0,
            "feedback": "應尊重客戶知情權利及正式申請程序。",
            "critical": true
          }
        ]
      }
    ]
  },
  {
    "id": "complaint",
    "title": "客戶不滿服務並想投訴",
    "theme": "接納問題與正式申訴途徑",
    "level": "挑戰",
    "client": "「上次你沒有提醒我交保費，我要投訴！」",
    "setup": "虛構客戶認為續保通知或跟進服務出了問題，希望知道責任及如何正式提出投訴。",
    "steps": [
      {
        "prompt": "客戶情緒激動，第一個適當回應是甚麼？",
        "options": [
          {
            "text": "先聆聽、記錄問題概要，表示會按正式程序查核，不急於責怪客戶或保證結果。",
            "points": 10,
            "feedback": "尊重投訴權利和查核程序，比即時辯解更重要。"
          },
          {
            "text": "告訴客戶投訴也沒用，要求他不要再提。",
            "points": 0,
            "feedback": "不得阻礙或威嚇客戶使用正式申訴渠道。",
            "critical": true
          },
          {
            "text": "立即承認公司一定有錯，承諾高額賠償。",
            "points": 0,
            "feedback": "未核實事實前不能擅自承諾責任或補償。",
            "critical": true
          }
        ]
      },
      {
        "prompt": "客戶問『我應該向誰正式反映？』，你如何處理？",
        "options": [
          {
            "text": "只讓客戶在私人 WhatsApp 和你爭論，不提供正式申訴方式。",
            "points": 0,
            "feedback": "應向客戶提供適用的正式投訴渠道。",
            "critical": true
          },
          {
            "text": "提供保險公司正式客戶服務及投訴渠道，按公司要求交主管／相關部門跟進；必要時告知外部合適投訴途徑。",
            "points": 10,
            "feedback": "客戶應知道如何提出及追蹤正式投訴。"
          },
          {
            "text": "先要求客戶刪除所有訊息，以免留下紀錄。",
            "points": 0,
            "feedback": "不應要求刪除與投訴相關的必要證據。",
            "critical": true
          }
        ]
      },
      {
        "prompt": "調查仍未完成，客戶要求確定處理時間和結果，你怎樣回答？",
        "options": [
          {
            "text": "說一定在24小時內完成所有調查與賠償。",
            "points": 0,
            "feedback": "不可憑空承諾處理時間或結果。",
            "critical": true
          },
          {
            "text": "按公司確認的流程與最新狀態提供更新，避免承諾尚未確認的結果；留意是否需要協助客戶處理期限風險。",
            "points": 10,
            "feedback": "準確傳達進度、尊重程序並及時跟進。"
          },
          {
            "text": "不作記錄，也不通知主管，避免麻煩。",
            "points": 0,
            "feedback": "可能妨礙正式投訴處理和服務責任。",
            "critical": true
          }
        ]
      }
    ]
  }
]
if (serviceScenarios.length!==6 || new Set(serviceScenarios.map(s=>s.id)).size!==6 || serviceScenarios.some(s=>
  s.steps.length!==3 || s.steps.some(t=>t.options.length!==3||t.options.filter(c=>c.points===10).length!==1)
)) throw new Error('Service roleplay requires six valid three-step scenarios')
