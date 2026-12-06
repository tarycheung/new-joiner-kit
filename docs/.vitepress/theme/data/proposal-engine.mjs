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
export function calculate(rows,{premium,term,d1,d2}){
 if(!Number.isFinite(premium)||premium<=0||!Number.isInteger(term)||term<1||term>30||![d1,d2].every(v=>Number.isFinite(v)&&v>=0&&v<=100)||(term===1&&d2!==0))throw Error('請核對保費、年期及折扣');
 const premiums=Array.from({length:term},(_,i)=>premium*(1-(i===0?d1:i===1?d2:0)/100)),cost=premiums.reduce((s,v)=>s+v,0);
 if(cost<=0)throw Error('實付保費須大於零');
 let cumulative=0;
 return {cost,standard:premium*term,discount:premium*term-cost,rows:rows.map((r,i)=>{
 cumulative+=r.withdraw;const flows=Array(r.year+1).fill(0);
 for(let t=0;t<Math.min(term,r.year);t++)flows[t]-=premiums[t];
 for(let t=0;t<=i;t++)flows[t+1]+=rows[t].withdraw;
 flows[r.year]+=r.total;
 const paid=premiums.slice(0,r.year).reduce((s,v)=>s+v,0);
 return {...r,cumulative,combined:cumulative+r.total,multiple:paid?(cumulative+r.total)/paid:null,irr:irr(flows)};
 })};
}
export function pageLines(items){
 const lines=[];for(const item of items){if(!item.str?.trim()||!item.transform)continue;const y=item.transform[5];let line=lines.find(l=>Math.abs(l.y-y)<1.5);if(!line){line={y,parts:[]};lines.push(line)}line.parts.push({x:item.transform[4],s:item.str.trim()});}
 return lines.sort((a,b)=>b.y-a.y).map(l=>l.parts.sort((a,b)=>a.x-b.x).map(p=>p.s).join(' '));
}
export function extractProposal(pages){
 const cover=pages[0].join('').replace(/\s/g,'');
 if(!cover.includes('宏摯傳承保險計劃'))throw Error('目前只支援宏摯傳承原版建議書');
 const term=Number(cover.match(/保費繳付期[:：]?(\d+)年/)?.[1]);
 const match=cover.match(/(女|男)[/／](\d{1,3})[/／]/),age=Number(match?.[2]);
 const currency=cover.match(/貨幣[:：]?(美元|港元|人民幣|澳元|加元|英鎊|歐元|新加坡元)/)?.[1];
 const currencies={'美元':'USD','港元':'HKD','人民幣':'CNY','澳元':'AUD','加元':'CAD','英鎊':'GBP','歐元':'EUR','新加坡元':'SGD'};
 const sets={growth:new Map(),cashflow:new Map()};let premium=0;
 for(const lines of pages){
 const compact=lines.slice(0,26).join('').replace(/\s/g,'');
 const withdrawal=compact.includes('在現時假設情景下')&&compact.includes('款項提取說明')&&compact.includes('退保價值')&&!compact.includes('款項提取說明–身故賠償');
 const growth=!compact.includes('款項提取')&&!compact.includes('悲觀情景')&&!compact.includes('樂觀情景')&&compact.includes('退保價值及身故賠償')&&compact.includes('保證現金價值');
 if(!withdrawal&&!growth)continue;
 for(const l of lines){
 const tokens=l.trim().split(/\s+/);if(!tokens.every(t=>/^\d[\d,]*$/.test(t)))continue;
 const a=tokens.map(t=>+t.replace(/,/g,''));if(a.length!==(withdrawal?9:8)||a[0]<1||a[0]>120)continue;
 if(a[0]===1){if(premium&&premium!==a[1])throw Error('保費數據不一致');premium=a[1];} if(premium&&term&&a[1]!==Math.min(a[0],term)*premium)throw Error('繳付保費總額不符');
 const r=withdrawal?[a[0],a[4],a[6],a[7],a[8]]:[a[0],0,a[2],a[3],a[4]];
 if(Math.abs(r[2]+r[3]-r[4])>1.01)throw Error('表格數值不符');
 const map=sets[withdrawal?'cashflow':'growth'];if(map.has(r[0])&&map.get(r[0]).join()!==r.join())throw Error('同年度出現不一致數據');map.set(r[0],r);
 }}
 const variants={};for(const k of Object.keys(sets)){const r=[...sets[k].values()].sort((a,b)=>a[0]-b[0]);if(r.length){if(r.length!==120-age)throw Error('逐年數據不完整：'+k);const t=r.map(a=>a.join('\t')).join('\n');parseRows(t);variants[k]=t;}}
 if(!Object.keys(variants).length||!premium||!term||!Number.isFinite(age)||!currencies[currency])throw Error('未能完整識別基本資料及逐年表格');
 return {premium,term,age,gender:match[1],currency:currencies[currency],variants};
}
