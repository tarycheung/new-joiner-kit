// Year-start premiums; year-end withdrawal and surrender.
export function parseRows(text){
 const rows=text.trim().split(/\r?\n/).filter(Boolean).map((line,i)=>{
 const a=line.trim().split(/\s+/).map(v=>v.replace(/,/g,''));
 if(a.length!==5||a.some(v=>!/^\d+(\.\d+)?$/.test(v)||!Number.isFinite(+v)))throw Error('第'+(i+1)+'行須為五欄有效數字');
 const [year,withdraw,guaranteed,bonus,total]=a.map(Number);
 if(year!==i+1||Math.abs(guaranteed+bonus-total)>1.01)throw Error('第'+(i+1)+'行年度不連續或價值不符');
 return {year,withdraw,guaranteed,bonus,total};
 });if(!rows.length)throw Error('未有利益數據');return rows;
}
export function irr(flows){
 const signs=flows.filter(v=>v!==0).map(Math.sign);
 if(signs[0]!==-1||signs.filter((v,i)=>i&&v!==signs[i-1]).length!==1)return null;
 const npv=r=>flows.reduce((s,v,i)=>s+v/Math.pow(1+r,i),0);
 let lo=-.999,hi=10;if(!(npv(lo)>0&&npv(hi)<0))return null;
 for(let i=0;i<100;i++){const m=(lo+hi)/2;if(npv(m)>0)lo=m;else hi=m;}return (lo+hi)/2;
}
export function calculate(rows,{premium,term,d1,d2,withdrawals=null}){
 if(!Number.isFinite(premium)||premium<=0||!Number.isInteger(term)||term<1||term>30||![d1,d2].every(v=>Number.isFinite(v)&&v>=0&&v<=100)||(term===1&&d2!==0))throw Error('請核對保費、年期及折扣');
 const premiums=Array.from({length:term},(_,i)=>premium*(1-(i===0?d1:i===1?d2:0)/100)),cost=premiums.reduce((s,v)=>s+v,0);
 if(cost<=0)throw Error('實付保費須大於零');
 const schedule=withdrawals||Object.fromEntries(rows.map(r=>[r.year,r.withdraw]));
 return {cost,standard:premium*term,discount:premium*term-cost,rows:rows.map((r,i)=>{
 let cumulative=0;const flows=Array(r.year+1).fill(0);
 for(let t=0;t<Math.min(term,r.year);t++)flows[t]-=premiums[t];
 for(let t=1;t<=r.year;t++){const v=schedule[t]||0;flows[t]+=v;cumulative+=v;}
 flows[r.year]+=r.total;
 const paid=premiums.slice(0,r.year).reduce((s,v)=>s+v,0);
 return {...r,cumulative,combined:cumulative+r.total,multiple:paid?(cumulative+r.total)/paid:null,irr:irr(flows)};
 })};
}

// Classify by the entire withdrawal scenario, not only the summary year's cash flow.
export function proposalFilename(state,extension='jpg'){
 const prefix=state.plan.product==='宏摯家傳承保險計劃'?'GSH':'GS';
 const stem=[prefix,state.plan.currency,state.plan.premium,'Y'+state.last.year].join('-')+(state.growth?'':'-提款')+(state.plan.estimated?'-試算':'');
 return stem+(extension==='csv'?'-audit.csv':'.jpg');
}

// Prefer no withdrawals whenever that illustrated scenario exists.
export function defaultProposalVariant(variants){return Object.hasOwn(variants,'growth')?'growth':Object.keys(variants)[0]}

 // Only these seven full original GS illustrations are permitted as ratio bases.
export function buildGSPlan(masters,{premium,age,gender}){
 if(!Number.isSafeInteger(premium)||premium<5000||premium>1000000)throw Error('年繳保費須為5,000至1,000,000美元的整數');
 if(!Number.isInteger(age)||age<0||age>65||!['男','女'].includes(gender))throw Error('通用試算暫限投保年齡0至65歲');
 const sorted=[...masters].sort((a,b)=>a.premium-b.premium);
 if(sorted.length!==7||sorted.map(p=>p.premium).join(',')!=='5000,10000,15000,20000,30000,50000,100000')throw Error('GS母版資料庫不完整');
 const base=sorted.reduce((a,b)=>Math.abs(b.premium-premium)<=Math.abs(a.premium-premium)?b:a);
 const estimated=premium!==base.premium,extrapolated=premium>sorted.at(-1).premium,ratio=premium/base.premium,max=120-age;
 const variants={};
 for(const key of ['growth','cashflow']){
  const rows=parseRows(base.variants[key]);if(rows.length!==120)throw Error('GS母版年度不完整');
  variants[key]=rows.slice(0,max).map(r=>{
   if(!estimated)return [r.year,r.withdraw,r.guaranteed,r.bonus,r.total].join('\t');
   const total=Math.round(r.total*ratio),guaranteed=Math.round(r.guaranteed*ratio),withdraw=key==='cashflow'&&r.year>=6&&r.year<=25?Math.round(premium*0.3*100)/100:0;
   return [r.year,withdraw,guaranteed,total-guaranteed,total].join('\t');
  }).join('\n');
 }
 return {...base,id:'gs-universal',age,gender,premium,variants,universal:true,estimated,extrapolated,basePremium:base.premium,ratio,ageAdjusted:age!==0||gender!=='男'};
}
export function gsSourceLabel(p){
 if(!p.universal)return '';
 const type=p.extrapolated?'比例外推試算':p.estimated?'比例試算':'原版母版數據';
 return type+'｜基準 USD '+p.basePremium.toLocaleString('en-US')+'｜0歲男性母版'+(p.ageAdjusted?'；年齡及性別按設定換算':'')+(p.extrapolated?'；超出完整母版驗證範圍':'');
}

export const DEFAULT_DISPLAY_YEARS=Object.freeze([6,10,15,20,25,30,40,50,60]);
export function defaultDisplayYears(max=120){return DEFAULT_DISPLAY_YEARS.filter(y=>y<=max)}
