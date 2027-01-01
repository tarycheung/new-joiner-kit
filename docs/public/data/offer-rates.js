// Shared public offer-rate database. Review dates are never advanced automatically.
(function(root){
'use strict';
const D={
  "gs": {
    "name": "宏摯傳承",
    "category": "savings",
    "currency": "USD",
    "start": "2027-01-01",
    "end": "2027-03-31",
    "verified": true,
    "singlePremiumSource": "https://www.manulife.com.hk/content/dam/insurance/hk/zh-hk/documents/promotions/savings-retirement.pdf",
    "rates": {
      "0": [
        [
          0,
          3,
          0
        ],
        [
          1000000,
          3.5,
          0
        ],
        [
          3000000,
          4,
          0
        ]
      ],
      "2": [
        [
          0,
          0,
          0
        ]
      ],
      "3": [
        [
          0,
          0,
          0
        ]
      ],
      "5": [
        [
          5000,
          3,
          5
        ],
        [
          10000,
          8,
          5
        ],
        [
          50000,
          8,
          11
        ],
        [
          70000,
          8,
          13
        ],
        [
          100000,
          8,
          18
        ],
        [
          150000,
          8,
          20
        ]
      ],
      "10": [
        [
          5000,
          10,
          0
        ],
        [
          10000,
          15,
          10
        ],
        [
          50000,
          15,
          12
        ],
        [
          100000,
          15,
          14
        ],
        [
          250000,
          15,
          16
        ]
      ],
      "15": [
        [
          5000,
          10,
          0
        ],
        [
          10000,
          15,
          10
        ],
        [
          50000,
          15,
          12
        ],
        [
          100000,
          15,
          14
        ],
        [
          250000,
          15,
          16
        ]
      ]
    }
  },
  "family": {
    "name": "宏摯家傳承",
    "category": "savings",
    "currency": "USD",
    "start": "2027-01-01",
    "end": "2027-03-31",
    "verified": true,
    "rates": {
      "2": [
        [
          0,
          0,
          0
        ]
      ],
      "3": [
        [
          0,
          0,
          0
        ]
      ],
      "5": [
        [
          5000,
          3,
          5
        ],
        [
          10000,
          8,
          5
        ],
        [
          50000,
          8,
          11
        ],
        [
          70000,
          8,
          13
        ],
        [
          100000,
          8,
          18
        ],
        [
          150000,
          8,
          20
        ]
      ],
      "0": [
        [
          0,
          3,
          0
        ],
        [
          1000000,
          3.5,
          0
        ],
        [
          3000000,
          4,
          0
        ]
      ]
    }
  },
  "jun": {
    "name": "宏浚傳承",
    "category": "savings",
    "currency": "USD",
    "start": "2027-01-01",
    "end": "2027-03-31",
    "verified": true,
    "rates": {
      "2": [
        [
          0,
          4.8,
          0
        ]
      ],
      "5": [
        [
          0,
          12,
          0
        ]
      ],
      "0": [
        [
          0,
          2,
          0
        ],
        [
          100000,
          3,
          0
        ],
        [
          300000,
          4,
          0
        ],
        [
          1000000,
          5.5,
          0
        ]
      ]
    }
  },
  "easy": {
    "name": "宏瑞－易選",
    "category": "savings",
    "currency": "USD",
    "start": "2027-01-01",
    "end": "2027-03-31",
    "verified": true,
    "rates": {
      "0": [
        [
          0,
          8.5,
          0
        ],
        [
          100000,
          9.5,
          0
        ],
        [
          200000,
          10,
          0
        ]
      ]
    }
  },
  "rich": {
    "name": "宏瑞－盛享",
    "category": "savings",
    "currency": "USD",
    "start": "2027-01-01",
    "end": "2027-03-31",
    "verified": true,
    "rates": {
      "0": [
        [
          0,
          5.5,
          0
        ],
        [
          100000,
          6.5,
          0
        ],
        [
          200000,
          7,
          0
        ]
      ]
    }
  },
  "life": {
    "name": "盈傳創富3",
    "category": "life",
    "currency": "USD",
    "start": "2027-01-01",
    "end": "2027-03-31",
    "verified": true,
    "rates": {
      "5": [
        [
          0,
          0,
          6
        ],
        [
          30000,
          0,
          9
        ]
      ],
      "10": [
        [
          0,
          0,
          9
        ],
        [
          30000,
          0,
          15
        ]
      ]
    }
  },
  "lifeP": {
    "name": "盈傳創富3－優選版",
    "category": "life",
    "currency": "USD",
    "start": "2027-01-01",
    "end": "2027-03-31",
    "verified": true,
    "rates": {
      "0": [
        [
          0,
          1,
          0
        ],
        [
          500000,
          2,
          0
        ]
      ],
      "5": [
        [
          0,
          0,
          6
        ],
        [
          30000,
          0,
          9
        ]
      ],
      "10": [
        [
          0,
          0,
          9
        ],
        [
          30000,
          0,
          15
        ]
      ]
    }
  },
  "pro": {
    "name": "活耀人生 PRO",
    "category": "ci",
    "currency": "USD",
    "start": "2027-01-01",
    "end": "2027-03-31",
    "verified": true,
    "rates": {
      "10": [
        [
          0,
          3,
          3
        ]
      ],
      "20": [
        [
          0,
          5,
          5
        ]
      ],
      "25": [
        [
          0,
          8,
          8
        ]
      ]
    }
  },
  "ci2": {
    "name": "活耀人生2",
    "category": "ci",
    "currency": "USD",
    "start": "2027-01-01",
    "end": "2027-03-31",
    "verified": true,
    "rates": {
      "10": [
        [
          0,
          3,
          3
        ]
      ],
      "20": [
        [
          0,
          5,
          5
        ]
      ],
      "25": [
        [
          0,
          8,
          8
        ]
      ]
    }
  },
  "ci2p": {
    "name": "活耀人生2（加強版）",
    "category": "ci",
    "currency": "USD",
    "start": "2027-01-01",
    "end": "2027-03-31",
    "verified": true,
    "rates": {
      "10": [
        [
          0,
          3,
          3
        ]
      ],
      "20": [
        [
          0,
          5,
          5
        ]
      ],
      "25": [
        [
          0,
          8,
          8
        ]
      ]
    }
  },
  "guard": {
    "name": "守護無間",
    "category": "ci",
    "currency": "USD",
    "start": "2027-01-01",
    "end": "2027-03-31",
    "verified": true,
    "rates": {
      "10": [
        [
          0,
          3,
          3
        ]
      ],
      "20": [
        [
          0,
          5,
          5
        ]
      ],
      "25": [
        [
          0,
          8,
          8
        ]
      ]
    }
  },
  "baby": {
    "name": "守護無間（保寶未來）",
    "category": "ci",
    "currency": "USD",
    "start": "2027-01-01",
    "end": "2027-03-31",
    "verified": true,
    "rates": {
      "10": [
        [
          0,
          3,
          3
        ]
      ],
      "20": [
        [
          0,
          5,
          5
        ]
      ],
      "25": [
        [
          0,
          8,
          8
        ]
      ]
    }
  },
  "health": {
    "name": "宏健守護",
    "category": "ci",
    "currency": "USD",
    "start": "2027-01-01",
    "end": "2027-03-31",
    "verified": true,
    "rates": {
      "10": [
        [
          0,
          3,
          3
        ]
      ],
      "20": [
        [
          0,
          5,
          5
        ]
      ],
      "25": [
        [
          0,
          8,
          8
        ]
      ]
    }
  },
  "care": {
    "name": "宏伴護航",
    "category": "ci",
    "currency": "USD",
    "start": "2027-01-01",
    "end": "2027-03-31",
    "verified": true,
    "rates": {
      "10": [
        [
          0,
          3,
          3
        ]
      ],
      "20": [
        [
          0,
          5,
          5
        ]
      ],
      "25": [
        [
          0,
          8,
          8
        ]
      ]
    }
  },
  "income": {
    "name": "宏摯終身入息",
    "category": "savings",
    "currency": "USD",
    "start": "2027-01-04",
    "end": "2027-03-31",
    "verified": true,
    "rates": {
      "2": [
        [
          0,
          0,
          0
        ]
      ],
      "5": [
        [
          0,
          7,
          0
        ]
      ]
    }
  },
  "prestige": {
    "name": "財摯宏耀",
    "category": "savings",
    "currency": "USD",
    "start": "2027-01-01",
    "end": "2027-03-31",
    "verified": true,
    "rates": {
      "0": [
        [
          0,
          2,
          0
        ],
        [
          100000,
          3,
          0
        ],
        [
          300000,
          4,
          0
        ],
        [
          500000,
          5.5,
          0
        ]
      ]
    }
  }
};
const R={
  "start": "2027-01-01",
  "end": "2027-03-31",
  "approval": "2027-06-30",
  "whitelist": {
    "gs": [
      2,
      3,
      5,
      10,
      15
    ],
    "family": [
      2,
      3,
      5
    ],
    "life": [
      5,
      10
    ],
    "lifeP": [
      5,
      10
    ],
    "pro": [
      10,
      20,
      25
    ],
    "ci2": [
      10,
      20,
      25
    ],
    "ci2p": [
      10,
      20,
      25
    ],
    "guard": [
      10,
      20,
      25
    ],
    "baby": [
      10,
      20,
      25
    ],
    "health": [
      10,
      20,
      25
    ],
    "care": [
      10,
      20,
      25
    ],
    "income": [
      2,
      5
    ]
  },
  "protection": 15,
  "life": 0,
  "ci": 3,
  "cap": 3,
  "enabled": true,
  "protectionHigh": 20,
  "nominalMinimum": 50000,
  "nominalHigh": 100000
};
const review={
  "start": "2027-01-01",
  "end": "2027-03-31",
  "approval": "2027-06-30",
  "dataReviewedAt": "2027-01-01"
};
const advance={
  "start": "2027-01-01",
  "end": "2027-03-31",
  "approval": "2027-06-30",
  "gs": {
    "2": 10,
    "3": 5,
    "5": 5,
    "bundle5": 0.5
  },
  "family": {
    "2": 10,
    "3": 5,
    "5": 5,
    "bundle5": 0.5
  },
  "income": {
    "start": "2027-01-04",
    "2": 10,
    "5": 5.2,
    "bundle5": 0
  },
  "source": "https://www.manulife.com.hk/content/dam/insurance/hk/zh-hk/documents/promotions/4-year-advanced-premium.pdf"
};
const historicalD={
  "gs": {
    "name": "宏摯傳承",
    "category": "savings",
    "currency": "USD",
    "start": "2026-10-27",
    "end": "2026-12-31",
    "verified": true,
    "singlePremiumSource": "https://www.manulife.com.hk/content/dam/insurance/hk/zh-hk/documents/promotions/savings-retirement.pdf",
    "rates": {
      "0": [
        [
          0,
          3,
          0
        ],
        [
          1000000,
          3.5,
          0
        ],
        [
          3000000,
          4,
          0
        ]
      ],
      "2": [
        [
          5000,
          1,
          0
        ],
        [
          100000,
          2,
          0
        ],
        [
          250000,
          3,
          0
        ]
      ],
      "3": [
        [
          100000,
          3,
          0
        ],
        [
          250000,
          4,
          0
        ]
      ],
      "5": [
        [
          5000,
          3,
          0
        ],
        [
          10000,
          5,
          0
        ],
        [
          30000,
          8,
          4
        ],
        [
          50000,
          8,
          6
        ],
        [
          70000,
          8,
          7
        ],
        [
          100000,
          8,
          8
        ],
        [
          250000,
          8,
          10
        ]
      ],
      "10": [
        [
          5000,
          10,
          0
        ],
        [
          10000,
          15,
          10
        ],
        [
          50000,
          15,
          12
        ],
        [
          100000,
          15,
          14
        ],
        [
          250000,
          15,
          16
        ]
      ],
      "15": [
        [
          5000,
          10,
          0
        ],
        [
          10000,
          15,
          10
        ],
        [
          50000,
          15,
          12
        ],
        [
          100000,
          15,
          14
        ],
        [
          250000,
          15,
          16
        ]
      ]
    }
  },
  "family": {
    "name": "宏摯家傳承",
    "category": "savings",
    "currency": "USD",
    "start": "2026-10-27",
    "end": "2026-12-31",
    "verified": true,
    "rates": {
      "2": [
        [
          5000,
          1,
          0
        ],
        [
          100000,
          2,
          0
        ],
        [
          250000,
          3,
          0
        ]
      ],
      "3": [
        [
          100000,
          3,
          0
        ],
        [
          250000,
          4,
          0
        ]
      ],
      "5": [
        [
          5000,
          3,
          0
        ],
        [
          10000,
          5,
          0
        ],
        [
          30000,
          8,
          4
        ],
        [
          50000,
          8,
          6
        ],
        [
          70000,
          8,
          7
        ],
        [
          100000,
          8,
          8
        ],
        [
          250000,
          8,
          10
        ]
      ]
    }
  },
  "jun": {
    "name": "宏浚傳承",
    "category": "savings",
    "currency": "USD",
    "start": "2026-10-27",
    "end": "2026-12-31",
    "verified": true,
    "rates": {
      "2": [
        [
          0,
          4.8,
          0
        ]
      ],
      "5": [
        [
          0,
          12,
          0
        ]
      ]
    }
  },
  "easy": {
    "name": "宏瑞－易選",
    "category": "savings",
    "currency": "USD",
    "start": "2026-10-27",
    "end": "2026-12-31",
    "verified": true,
    "rates": {
      "0": [
        [
          0,
          8.5,
          0
        ],
        [
          100000,
          9.5,
          0
        ],
        [
          200000,
          10,
          0
        ]
      ]
    }
  },
  "rich": {
    "name": "宏瑞－盛享",
    "category": "savings",
    "currency": "USD",
    "start": "2026-10-27",
    "end": "2026-12-31",
    "verified": true,
    "rates": {
      "0": [
        [
          0,
          5.5,
          0
        ],
        [
          100000,
          6.5,
          0
        ],
        [
          200000,
          7,
          0
        ]
      ]
    }
  },
  "life": {
    "name": "盈傳創富3",
    "category": "life",
    "currency": "USD",
    "start": "2026-10-27",
    "end": "2026-12-31",
    "verified": true,
    "rates": {
      "5": [
        [
          0,
          0,
          3
        ]
      ],
      "10": [
        [
          0,
          0,
          6
        ]
      ]
    }
  },
  "lifeP": {
    "name": "盈傳創富3－優選版",
    "category": "life",
    "currency": "USD",
    "start": "2026-10-27",
    "end": "2026-12-31",
    "verified": true,
    "rates": {
      "0": [
        [
          0,
          1,
          0
        ],
        [
          500000,
          2,
          0
        ]
      ],
      "5": [
        [
          0,
          0,
          3
        ]
      ],
      "10": [
        [
          0,
          0,
          6
        ]
      ]
    }
  },
  "pro": {
    "name": "活耀人生 PRO",
    "category": "ci",
    "currency": "USD",
    "start": "2026-10-27",
    "end": "2026-12-31",
    "verified": false,
    "rates": {
      "10": [
        [
          0,
          3,
          3
        ]
      ],
      "20": [
        [
          0,
          5,
          5
        ]
      ],
      "25": [
        [
          0,
          6,
          6
        ]
      ]
    }
  },
  "ci2": {
    "name": "活耀人生2",
    "category": "ci",
    "currency": "USD",
    "start": "2026-10-27",
    "end": "2026-12-31",
    "verified": false,
    "rates": {
      "10": [
        [
          0,
          4,
          4
        ]
      ],
      "20": [
        [
          0,
          8,
          8
        ]
      ],
      "25": [
        [
          0,
          10,
          10
        ]
      ]
    }
  },
  "ci2p": {
    "name": "活耀人生2（加強版）",
    "category": "ci",
    "currency": "USD",
    "start": "2026-10-27",
    "end": "2026-12-31",
    "verified": false,
    "rates": {
      "10": [
        [
          0,
          4,
          4
        ]
      ],
      "20": [
        [
          0,
          8,
          8
        ]
      ],
      "25": [
        [
          0,
          10,
          10
        ]
      ]
    }
  },
  "guard": {
    "name": "守護無間",
    "category": "ci",
    "currency": "USD",
    "start": "2026-10-27",
    "end": "2026-12-31",
    "verified": false,
    "rates": {
      "10": [
        [
          0,
          4,
          4
        ]
      ],
      "20": [
        [
          0,
          8,
          8
        ]
      ],
      "25": [
        [
          0,
          10,
          10
        ]
      ]
    }
  },
  "baby": {
    "name": "守護無間（保寶未來）",
    "category": "ci",
    "currency": "USD",
    "start": "2026-10-27",
    "end": "2026-12-31",
    "verified": false,
    "rates": {
      "10": [
        [
          0,
          4,
          4
        ]
      ],
      "20": [
        [
          0,
          8,
          8
        ]
      ],
      "25": [
        [
          0,
          10,
          10
        ]
      ]
    }
  },
  "health": {
    "name": "宏健守護",
    "category": "ci",
    "currency": "USD",
    "start": "2026-10-27",
    "end": "2026-12-31",
    "verified": false,
    "rates": {
      "10": [
        [
          0,
          6,
          4
        ]
      ],
      "20": [
        [
          0,
          6,
          12
        ]
      ],
      "25": [
        [
          0,
          6,
          16
        ]
      ]
    }
  },
  "care": {
    "name": "宏伴護航",
    "category": "ci",
    "currency": "USD",
    "start": "2026-10-27",
    "end": "2026-12-31",
    "verified": false,
    "rates": {
      "10": [
        [
          0,
          6,
          0
        ]
      ],
      "20": [
        [
          0,
          12,
          0
        ]
      ],
      "25": [
        [
          0,
          15,
          0
        ]
      ]
    }
  }
};
const historicalReview={
  "start": "2026-10-27",
  "end": "2026-12-31",
  "dataReviewedAt": "2026-12-08"
};
function hkDate(d=new Date()){const parts=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Hong_Kong',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(d);const x=Object.fromEntries(parts.map(p=>[p.type,p.value]));return x.year+'-'+x.month+'-'+x.day}
function lookupBase(id,currency,term,amount,day=hkDate()){
 const historical=day>=historicalReview.start&&day<=historicalReview.end;
 const product=(historical?historicalD:D)[id];const reviewed=historical?historicalReview:review;if(!product||product.currency!==currency||!Number.isFinite(amount)||amount<=0||amount>1e9||!Array.isArray(product.rates[term]))return {status:'unsupported',d1:0,d2:0};
 if(!product.verified)return {status:'unverified',d1:0,d2:0};
 const tier=product.rates[term].filter(t=>amount>=t[0]).at(-1);if(!tier)return {status:'below',d1:0,d2:0};
 // Date/review-age must never disable a local illustration. Retain a clear status.
 // A time-expired rate is an example, not a current eligibility claim.
 const inPeriod=day>=product.start&&day<=product.end;
 const age=Math.round((Date.parse(day+'T00:00:00Z')-Date.parse(reviewed.dataReviewedAt+'T00:00:00Z'))/86400000);
 return {status:!inPeriod?'inactive':age>=0&&age<=7?'matched':'stale',d1:tier[1],d2:tier[2],threshold:tier[0],end:product.end,reviewedAt:reviewed.dataReviewedAt};
}
const singlePremiumReferences=Object.freeze({
  gs:{
    title:'GS 宏摯傳承｜整付歷史建議書參考',
    paymentTerm:1,
    currency:'USD',
    historicalPremium:100000,
    discountPercent:3,
    discountAmount:3000,
    illustrationDate:'2026-09-20',
    illustrationExpiry:'2026-10-19',
    campaignReference:'2600064',
    verifiedCurrent:false,
    status:'historical-example-only',
    benefitDataUrl:'/data/gs-single-illustration-20260920.json',
    testToolUrl:'/tools/gs-single-premium/',
    note:'原建議書的3%整付折扣僅供歷史情境試算，並不能當作現行建議書；當期折扣另查共用資料庫。'
  }
});
root.NJ_OFFER_RATES={D,R,review,advance,historicalD,historicalReview,hkDate,lookupBase,singlePremiumReferences};
})(globalThis);
