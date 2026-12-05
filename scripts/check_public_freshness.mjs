import { readFileSync, appendFileSync } from 'node:fs'
const opts = Object.fromEntries(process.argv.slice(2).filter(v=>v.startsWith('--')&&v.includes('=')).map(s=>s.slice(2).split('=')))
const iso=/^20\d\d-\d\d-\d\d$/
function todayHK(now=new Date()){
 const p=Object.fromEntries(new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Hong_Kong',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(now).map(x=>[x.type,x.value]))
 return p.year+'-'+p.month+'-'+p.day
}
function age(now,day){return Math.round((Date.parse(now+'T00:00:00Z')-Date.parse(day+'T00:00:00Z'))/86400000)}
const now = opts.today||todayHK()
if(!iso.test(now))throw Error('Invalid HK date')
const offers=JSON.parse(readFileSync('docs/.vitepress/theme/data/public-promotions.json','utf8'))
const rate=JSON.parse(readFileSync('docs/public/data/premium-exchange-rate.json','utf8'))
if(!iso.test(rate.effectiveDate)||!iso.test(offers.lastReviewed)||!Array.isArray(offers.offers))throw Error('Invalid source metadata')
const sourceConflicts=offers.offers.filter(x=>x.sourceMismatch===true).map(x=>x.id)
const promoAge=age(now,offers.lastReviewed),rateAge=age(now,rate.effectiveDate)
const needsReview=promoAge>7||promoAge<0||rateAge!==0||sourceConflicts.length>0
const summary=[
 '## 公開資料新鮮度（香港日期 '+now+'）',
 '',
 '| 項目 | 紀錄日期 | 距今日期差 | 狀態 |',
 '| --- | --- | ---: | --- |',
 '| 保費付款匯率快照 | '+rate.effectiveDate+' | '+rateAge+' 天 | '+(rateAge===0?'日期為今日（仍須付款前確認）':'不是今日，不可自動作付款換算')+' |',
 '| 產品優惠索引 | '+offers.lastReviewed+' | '+promoAge+' 天 | '+(promoAge<=7?'7天核對窗口內（仍非正式有效性確認）':'超過7天，待人工核實')+' |',
 '',
 '來源版本有疑問的公告：'+(sourceConflicts.join('、')||'無')+'。',
 '此監測僅比較網站已保存的來源日期，**不代表成功即時讀取官方網站，也不會自行修改折扣**。',
 ''
].join('\n')
console.log(summary)
if(process.env.GITHUB_STEP_SUMMARY)appendFileSync(process.env.GITHUB_STEP_SUMMARY,summary+'\n')
if(process.env.GITHUB_OUTPUT)appendFileSync(process.env.GITHUB_OUTPUT,'needs_review='+(needsReview?'true':'false')+'\n')
if(needsReview)console.warn('::warning title=公開資料待核實::匯率、優惠索引或來源版本需要人工複核；請查看工作流程摘要。')
