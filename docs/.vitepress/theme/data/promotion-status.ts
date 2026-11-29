// Pure date-only promotion logic. Never uses browser locale or timezone to
// decide whether a Hong Kong promotion is in date. Not a real-time offer check.
export type PromotionStatus='upcoming'|'current'|'ending'|'expired'
export function hongKongISODate(now:Date):string{
  const parts=new Intl.DateTimeFormat('en-GB',{
    timeZone:'Asia/Hong_Kong',year:'numeric',month:'2-digit',day:'2-digit'
  }).formatToParts(now)
  const data=Object.fromEntries(parts.map(x=>[x.type,x.value]))
  return data.year+'-'+data.month+'-'+data.day
}
export function daysUntil(today:string,date:string):number{
  return Math.round((Date.parse(date+'T00:00:00Z')-Date.parse(today+'T00:00:00Z'))/86400000)
}
export function promotionStatus(today:string,startDate:string|null,endDate:string):PromotionStatus{
  if(today>endDate)return 'expired'
  if(startDate&&today<startDate)return 'upcoming'
  return daysUntil(today,endDate)<=7?'ending':'current'
}
export function requiresSourceReview(today:string,lastReviewed:string,maxDays=30):boolean{
  return daysUntil(lastReviewed,today)>maxDays
}
