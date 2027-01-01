import {parseRows,calculate,proposalFilename,defaultProposalVariant,buildGSPlan,gsSourceLabel,DEFAULT_DISPLAY_YEARS,defaultDisplayYears} from './proposal-engine.mjs?v=1.8.4';
const $=id=>document.getElementById(id);let plan=null,mode='preset',state=null,revision=0,registry=[],gsMasters=[],layoutGrowth=null;
const money=n=>n.toLocaleString('en-US',{maximumFractionDigits:2}),wan=n=>(n/10000).toLocaleString('en-US',{maximumFractionDigits:2}),percent=n=>n===null?'—':(100*n).toFixed(2)+'%',multiple=n=>n===null?'—':n.toFixed(2);
function option(select,value,label,disabled=false){const o=new Option(label,value);o.disabled=disabled;select.add(o)}
function invalidate(){state=null;$('jpg').disabled=true;$('csv').disabled=true;$('canvas').hidden=true;$('rows').replaceChildren();$('summary').replaceChildren();$('audit').value='';$('error').textContent=''}
function fail(e){invalidate();$('error').textContent=e.message||String(e)}
function load(p){invalidate();plan=p;$('gsFields').hidden=!p.universal;$('insuredLabel').hidden=!!p.universal;$('premiumLabel').hidden=!!p.universal;$('autoOfferPanel').hidden=!p.universal;$('variant').replaceChildren();for(const k of Object.keys(p.variants))option($('variant'),k,k==='cashflow'?'定期提款':k==='growth'?'長期增值（不提款）':'自訂建議書');$('variant').value=defaultProposalVariant(p.variants);$('insured').value=p.age+'歲'+p.gender+'性';$('premium').value=p.currency+' '+money(p.premium)+' × '+p.term+'年';$('source').textContent='來源：'+(p.sourceDate||'本地匯入')+'；'+(p.sourcePages?'原建議書第'+p.sourcePages.growth+'、'+p.sourcePages.cashflow+'頁。':'請核對完整原版建議書。');const promo=p.promotion,now=new Date().toLocaleDateString('sv-SE',{timeZone:'Asia/Hong_Kong'});const valid=promo&&now<=promo.until;$('d1').value=valid?promo.d1:0;$('d2').value=valid?promo.d2:0;$('promoNotice').textContent=valid?promo.notice+'（有效期至 '+promo.until+'）':'未確認現行優惠，預設0%；如有折扣，請按正式條款輸入。';if(p.universal){$('gsDataNotice').textContent=gsSourceLabel(p)+'。只供學習試算，以正式建議書為準。';$('source').textContent='母版日期：'+p.sourceDate+'；原版利益表第'+p.sourcePages.growth+'、'+p.sourcePages.cashflow+'頁。';syncManualOffer(true)}const max=parseRows(p.variants[$('variant').value]).length;const yrs=defaultDisplayYears(max);if(p.theme)$('theme').value=p.theme;else $('theme').selectedIndex=0;$('years').value=(yrs.length?yrs:[max]).join(',');$('finalYear').value=Math.min(p.finalYear||25,max);$('display').value='selected';refresh()}
function refresh(){invalidate();try{if(!plan)throw Error('請先載入建議書');validateManualOffer();const rows=mode==='manual'?plan.manualRows:parseRows(plan.variants[$('variant').value]);const d1=+$('d1').value,d2=+$('d2').value;if($('d1').value===''||$('d2').value==='')throw Error('請填妥優惠比例');const withdrawals=plan.withdrawals||Object.fromEntries(rows.map(r=>[r.year,r.withdraw]));const result=calculate(rows,{premium:plan.premium,term:plan.term,d1,d2,withdrawals});const growth=!Object.values(withdrawals).some(v=>v>0);$('displayPanel').hidden=growth||mode==='manual';$('display').options[1].disabled=growth;if((growth||mode==='manual')&&$('display').value==='annual')$('display').value='selected';if(layoutGrowth!==growth){if(growth&&$('theme').selectedIndex===0)$('theme').value='長期資產增值';else if(!growth&&$('theme').value==='長期資產增值')$('theme').selectedIndex=0;layoutGrowth=growth;}$('detailHeading').textContent=growth?'03 長期增值數據及預覽':'03 提取方案數據及預覽';let years=$('years').value.trim().split(/[,，\s]+/).map(Number);if($('display').value==='annual'){const w=rows.filter(r=>r.withdraw>0);if(!w.length)throw Error('此方案沒有提款，請選擇關鍵年度');years=rows.filter(r=>r.year>=w[0].year&&r.year<=w.at(-1).year).map(r=>r.year)}
if(!years.length||years.length>24||years.some(y=>!Number.isInteger(y)||!rows.some(r=>r.year===y)))throw Error('展示年度須在原始數據範圍內，每張圖最多24行');years=[...new Set(years)].sort((a,b)=>a-b);const fy=+$('finalYear').value;if(!Number.isInteger(fy)||fy<plan.term||!rows.some(r=>r.year===fy))throw Error('總結年度須在繳費完成後及原始數據範圍內');
const chosen=years.map(y=>result.rows.find(r=>r.year===y)),last=result.rows.find(r=>r.year===fy);state={result,chosen,last,d1,d2,theme:$('theme').value,plan,growth,withdrawals};for(const [label,value] of [['總標準保費',plan.currency+' '+money(result.standard)],['合計保費優惠',plan.currency+' '+money(result.discount)],['優惠後總保費',plan.currency+' '+money(result.cost)]]){const d=document.createElement('div'),s=document.createElement('small'),b=document.createElement('strong');s.textContent=label;b.textContent=value;d.append(s,b);$('summary').append(d)}
const cols=columns(growth);$('tableHead').replaceChildren();for(const col of cols){const th=document.createElement('th');th.textContent=col.label.join('');$('tableHead').append(th)}for(const r of chosen){const tr=document.createElement('tr');for(const v of cols.map(col=>col.value(r,plan))){const td=document.createElement('td');td.textContent=v;tr.append(td)}$('rows').append(tr)}
$('unit').textContent='金額單位：萬 '+plan.currency+'；回報含非保證利益，個別原表數值因四捨五入可能相差1元。'+(plan.universal?' '+gsSourceLabel(plan)+'。':'');$('auditTitle').textContent=mode==='manual'?'已輸入的關鍵年度數據及完整提款現金流（原幣）':plan.estimated?'完整逐年比例試算數據（原幣）':'完整逐年母版利益數據（原幣）';$('audit').value=growth?'保單年度\t保證現金價值\t非保證終期紅利\t退保總值\n'+rows.map(r=>[r.year,r.guaranteed,r.bonus,r.total].join('\t')).join('\n'):'保單年度\t當年提取\t保證現金價值\t非保證終期紅利\t退保總值\n'+rows.map(r=>[r.year,r.withdraw,r.guaranteed,r.bonus,r.total].join('\t')).join('\n');if(mode==='manual'&&!growth)$('audit').value+='\n\n完整提款現金流（保單年度／原幣）\n'+Object.entries(withdrawals).map(([y,v])=>y+'\t'+v).join('\n')+'\n其他年度為0';if(plan.universal)$('audit').value=gsSourceLabel(plan)+'\n'+$('audit').value;$('riskNotice').textContent=growth?'非保證紅利及整體回報並非保證，非保證利益可能為零。提前退保或停繳可能蒙受重大損失，涉及匯率風險。對客使用須符合公司宣傳審核及地域限制。':'預計提款及整體回報並非保證，非保證利益可能為零。提款可能減少保單價值及保障，提前退保或停繳可能蒙受重大損失，涉及匯率風險。對客使用須符合公司宣傳審核及地域限制。';$('csv').disabled=false;draw(state);$('canvas').hidden=false;$('jpg').disabled=false;
}catch(e){fail(e)}}
function columns(growth){const a={label:['年齡／年度'],w:180,value:(r,p)=>p.age+r.year+'歲／'+r.year},w={label:['當年提取'],w:175,value:r=>wan(r.withdraw)+'萬'},c={label:['累計提取'],w:175,value:r=>wan(r.cumulative)+'萬'},g={label:['保證現金價值'],w:205,value:r=>wan(r.guaranteed)+'萬'},b={label:['非保證終期紅利'],w:205,value:r=>wan(r.bonus)+'萬'},t={label:growth?['預計退保價值']:['提取後預計','退保價值'],w:230,value:r=>wan(r.total)+'萬',highlight:true},s={label:['累計提取＋','剩餘價值'],w:215,value:r=>wan(r.combined)+'萬'},m={label:['回報倍數'],w:175,value:r=>r.multiple===null?'—':multiple(r.multiple)+'倍'},i={label:['預計 IRR'],w:200,value:r=>percent(r.irr),highlight:true};return growth?[a,g,b,t,m,i]:[a,w,c,g,b,t,s,m,i]}
function drawTrend({g,rect,t,chosen,growth,currency,dark,green,ink}){
 const gold='#d5b96f',pale='#f4f8f5',line='#d8e3dc';
 rect(20,268,1760,675,pale,12);
 t(growth?'財富增長趨勢':'現金流與剩餘資產',45,298,32,dark,true,'left',720);
 t('現時假設情景 · 含非保證利益 · 萬 '+currency,45,333,22,'#52665d',false,'left',840);
 rect(1130,287,24,24,green,3);t(growth?'預計退保價值':'預計剩餘退保價值',1165,299,23,ink,false,'left',285);
 if(!growth){rect(1470,287,24,24,gold,3);t('累計預計提取',1505,299,23,ink,false,'left',250)}
 const x0=150,x1=1748,y0=889,y1=377,span=y0-y1;
 const amounts=chosen.map(r=>growth?r.total:r.combined),peak=Math.max(0,...amounts);
 const rough=Math.max(1,peak/4),pow=10**Math.floor(Math.log10(rough));
 const step=([1,2,2.5,5,10].find(n=>n*pow>=rough)||10)*pow,top=Math.max(step,Math.ceil(peak/step)*step),valY=n=>y0-n/top*span;
 function rule(xa,ya,xb,yb,col,width=1){g.beginPath();g.strokeStyle=col;g.lineWidth=width;g.moveTo(xa,ya);g.lineTo(xb,yb);g.stroke()}
 const fmt=n=>(n/10000).toLocaleString('en-US',{maximumFractionDigits:4});
 for(let v=0;v<=top+step*.0001;v+=step){const y=valY(v);rule(x0,y,x1,y,line,1.5);t(fmt(v),x0-13,y,20,'#52665d',false,'right',100)}
 rule(x0,y0,x1,y0,'#9db2a5',2);
 const gap=(x1-x0)/chosen.length,bw=Math.min(170,gap*.68);
 chosen.forEach((r,i)=>{const x=x0+gap*(i+.5),h=r.total/top*span,wh=growth?0:r.cumulative/top*span;
 if(h>0)rect(x-bw/2,y0-h,bw,h,green);if(wh>0)rect(x-bw/2,y0-h-wh,bw,wh,gold);
 if(chosen.length<=12)t(wan(amounts[i])+'萬',x,valY(amounts[i])-15,Math.min(24,gap*.18),dark,true,'center',gap-6);
 t('第'+r.year+'年',x,911,Math.min(23,gap*.30),ink,false,'center',gap-4)});
 t(growth?'柱形高度按實際演示金額比例繪製；預計退保價值並非保證。':'柱形合計為累計預計提款及剩餘退保價值，並非當時可提取金額。',45,931,17,'#52665d',false,'left',1680);
}
function draw(s){const {result,chosen,last,d1,d2,theme,plan:p,growth}=s,c=$('canvas'),W=1800,chartHeight=$('showChart').checked?690:0,H=855+chosen.length*54+chartHeight;c.width=W;c.height=H;const g=c.getContext('2d');const dark='#0b503b',green='#146448',pale='#e7f1ea',ink='#153c2d';const rect=(x,y,w,h,col,r=0)=>{g.fillStyle=col;g.beginPath();if(g.roundRect)g.roundRect(x,y,w,h,r);else g.rect(x,y,w,h);g.fill()};const t=(v,x,y,size=28,col=ink,bold=false,align='center',max=1700)=>{g.fillStyle=col;g.font=(bold?'700 ':'400 ')+size+'px system-ui,"PingFang TC","Microsoft JhengHei",sans-serif';g.textAlign=align;g.textBaseline='middle';g.fillText(String(v),x,y,max)};
rect(0,0,W,H,'#fff');rect(20,20,1760,125,dark,16);t(theme,900,62,48,'#fff',true);t((p.product||'宏摯傳承保險計劃')+' ｜ '+p.age+'歲'+p.gender+'性 ｜ '+p.term+'年繳費 ｜ '+p.currency,900,113,30,'#fff',true);
const first=[['每年標準保費',p.currency+' '+money(p.premium)],['總標準保費',p.currency+' '+money(result.standard)],['首年優惠',d1+'%'],['次年優惠',d2+'%'],['優惠後總保費',p.currency+' '+money(result.cost)],['保費優惠合計',p.currency+' '+money(result.discount)]];
first.forEach(([a,b],i)=>{const x=20+i*294;rect(x,160,284,94,pale,12);t(a,x+142,187,25,ink);t(b,x+142,225,33,dark,true,'center',270)});
if(chartHeight){drawTrend({g,rect,t,chosen,growth,currency:p.currency,dark,green,ink});g.translate(0,chartHeight)}
const wr=Object.entries(s.withdrawals).filter(([y,v])=>v>0).map(([y,v])=>({year:+y,withdraw:v})).sort((a,b)=>a.year-b.year),fixed=wr.length&&wr.every((r,i)=>r.withdraw===wr[0].withdraw&&(!i||r.year===wr[i-1].year+1));const subtitle=!wr.length?'長期增值方案（不提款）':fixed?'第'+wr[0].year+'至'+wr.at(-1).year+'年每年預計提取 '+p.currency+' '+money(wr[0].withdraw)+'（非保證；標準總保費 '+(wr[0].withdraw/result.standard*100).toFixed(2)+'%）':'按所選方案逐年提款（非保證）';
rect(20,268,1760,58,dark,12);t(subtitle+' ｜ 詳細數據（含非保證利益）',900,297,30,'#fff',true);
const cols=columns(growth),widths=cols.map(c=>c.w),headers=cols.map(c=>c.label);const scale=1760/widths.reduce((a,b)=>a+b,0);let x=20;const cells=widths.map(w=>{let a=[x,w*scale];x+=w*scale;return a});
rect(20,338,1760,75,green);headers.forEach((h,i)=>h.forEach((v,j)=>t(v,cells[i][0]+cells[i][1]/2,375+(j-(h.length-1)/2)*27,24,'#fff',true,'center',cells[i][1]-8)));
chosen.forEach((r,i)=>{let y=413+i*54;rect(20,y,1760,54,i%2?pale:'#f8fbf9');const values=cols.map(col=>col.value(r,p));values.forEach((v,j)=>t(v,cells[j][0]+cells[j][1]/2,y+27,growth?33:28,cols[j].highlight?dark:ink,!!cols[j].highlight,'center',cells[j][1]-10));});
let y=413+chosen.length*54;t('金額單位：萬 '+p.currency+'（四捨五入）',1778,y+20,20,'#52665d',false,'right');y+=39;
rect(20,y,1760,124,pale,12);rect(20,y,245,124,dark,12);t('方案總結',142,y+43,32,'#fff',true,'center',220);t(p.age+last.year+'歲 · 第'+last.year+'年',142,y+80,21,'#fff',false,'center',220);const sum=growth?[['保證現金價值',wan(last.guaranteed)+'萬'+({USD:'美元',HKD:'港元',CNY:'人民幣',GBP:'英鎊',EUR:'歐元',AUD:'澳元',CAD:'加元',SGD:'新加坡元'}[p.currency]||' '+p.currency)],['預計退保價值',wan(last.total)+'萬'+({USD:'美元',HKD:'港元',CNY:'人民幣',GBP:'英鎊',EUR:'歐元',AUD:'澳元',CAD:'加元',SGD:'新加坡元'}[p.currency]||' '+p.currency)],['預計回報倍數',multiple(last.multiple)+'倍'],['預計年化回報率（IRR）',percent(last.irr)]]:[['累計預計提取',wan(last.cumulative)+'萬'+({USD:'美元',HKD:'港元',CNY:'人民幣',GBP:'英鎊',EUR:'歐元',AUD:'澳元',CAD:'加元',SGD:'新加坡元'}[p.currency]||' '+p.currency)],['預計退保價值',wan(last.total)+'萬'+({USD:'美元',HKD:'港元',CNY:'人民幣',GBP:'英鎊',EUR:'歐元',AUD:'澳元',CAD:'加元',SGD:'新加坡元'}[p.currency]||' '+p.currency)],['累計提取＋剩餘價值',wan(last.combined)+'萬'+({USD:'美元',HKD:'港元',CNY:'人民幣',GBP:'英鎊',EUR:'歐元',AUD:'澳元',CAD:'加元',SGD:'新加坡元'}[p.currency]||' '+p.currency)],['預計年化回報率（IRR）',percent(last.irr)]];sum.forEach(([a,b],i)=>{const x=265+i*378;t(a,x+189,y+24,23,ink,false,'center',355);t(b,x+189,y+61,38,dark,true,'center',355);if(i===3){t('計入資金時間價值及複利效應',x+189,y+91,19,ink,false,'center',355);t('非保證回報',x+189,y+112,17,ink,false,'center',355)}});
y+=138;const notes=['• IRR綜合考慮實付保費、歷年提取金額及預計退保價值，計入資金收支時間及複利效應，反映整體方案的等效年化回報率。',growth?'• 已計入所設定的保費優惠，未計徵費及預繳利息，並非保證回報；優惠須符合條款。':'• 已計入所設定的保費優惠，未計徵費及預繳利息，並非保證回報；優惠須符合條款。提取比例並非回報率。',growth?'• 非保證紅利及整體回報並非保證，非保證利益可能為零。':'• 預計提款及整體回報非保證，非保證利益可能為零；提款會減少保單價值及保障。','• 提早退保或停繳可能蒙受重大損失，涉及匯率風險；以正式建議書及保單條款為準。',p.estimated?'• 利益數據為比例試算，並非正式建議書；對客使用須符合公司宣傳審核及地域限制。':p.ageAdjusted?'• 利益數據按標準示例換算，僅供學習試算；對客使用須符合公司宣傳審核及地域限制。':'• 僅供學習試算；對客使用須符合公司宣傳審核及地域限制。'];notes.forEach((v,i)=>t(v,32,y+12+i*25,20,ink,false,'left',1735));}

const defaultYears=DEFAULT_DISPLAY_YEARS;let manualRows=[],nextId=0,unit=10000,customAmounts={},manualDiscounts=[0,0];
const escapeAttr=v=>String(v).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;');

let offerKey='',offerState=null,offerOverride=false;
function automaticOfferMode(){return mode==='manual'||(mode==='preset'&&plan?.universal)}
function manualOfferBasis(){if(mode==='preset'&&plan?.universal)return ['gs','USD',5,plan.premium];return [$('manualProduct').value.startsWith('宏摯家')?'family':'gs',$('mc').value,Number($('mt').value),Number($('mp').value)]}
function syncManualOffer(force=false){
 if(!automaticOfferMode())return;
 const basis=manualOfferBasis(),key=basis.join('|'),db=globalThis.NJ_OFFER_RATES;
 const o=db?db.lookupBase(...basis):{status:'unavailable',d1:0,d2:0};
 const changed=key!==offerKey||o.status!==offerState?.status||o.d1!==offerState?.d1||o.d2!==offerState?.d2;
 if(!changed&&!force)return;
 offerKey=key;offerState=o;offerOverride=false;$('offerConfirm').checked=false;
 $('d1').value=o.d1;$('d2').value=o.d2;$('offerMode').textContent='自動匹配';
 $('offerConfirmWrap').hidden=true;
 const msgs={matched:'已匹配共用優惠資料庫：首年 '+o.d1+'%／次年 '+o.d2+'%，至 '+o.end+'。須核對實際優惠資格。',stale:'資料庫參考折扣：首年 '+o.d1+'%／次年 '+o.d2+'%，推廣期至 '+o.end+'。上次資料核對 '+o.reviewedAt+'；只在生成頁提示，JPG 可正常生成，使用前請核對正式條款。',unsupported:'請輸入合資格產品、美元保費及繳費期；未匹配優惠，預設0%。',below:'未達資料庫優惠門檻，預設0%。',inactive:'目前不在所載推廣期（截止 '+o.end+'）；只供歷史示例試算，仍可生成 JPG，正式使用前請核對最新優惠。',unverified:'優惠資料尚未核實，預設0%。',unavailable:'共用優惠資料庫未載入，預設0%；請核對正式條款。'};
 $('promoNotice').textContent=msgs[o.status]||msgs.unavailable;
}
function validateManualOffer(){if(!automaticOfferMode())return;syncManualOffer();/* 資料日期只顯示提示，不因覆核日期或手動優惠而阻止預覽／JPG。 */}
$('restoreOffer').onclick=()=>{syncManualOffer(true);if(plan)refresh()};
$('offerConfirm').onchange=()=>{if(plan)refresh()};
for(const id of ['d1','d2'])$(id).addEventListener('input',()=>{if(!automaticOfferMode())return;offerOverride=true;$('offerMode').textContent='手動修改';$('promoNotice').textContent='已手動修改優惠，僅供試算；請核對正式條款及適用資格，仍可正常生成。';$('offerConfirm').checked=false;$('offerConfirmWrap').hidden=true});
for(const id of ['manualProduct','mc','mt','mp'])$(id).addEventListener('input',()=>syncManualOffer());

function dirty(){if(mode!=='manual')return;plan=null;invalidate();$('manualStatus').textContent='資料已修改，請確認數據並更新預覽。'}
function resetManual(){manualRows=defaultYears.map(y=>({id:nextId++,y:String(y),g:'',t:''}));renderManual();dirty()}
function renderManual(){const age=$('ma').value===''?null:Number($('ma').value);$('manualRows').innerHTML=manualRows.map(r=>'<tr data-id="'+r.id+'"><td><input aria-label="保單年度" data-k="y" type="number" min="1" max="120" value="'+escapeAttr(r.y)+'"></td><td><input aria-label="到達年齡" data-k="age" type="number" min="1" max="120" '+(age===null?'disabled':'')+' value="'+(age!==null&&r.y!==''?age+Number(r.y):'')+'"></td><td><input aria-label="保證現金價值" data-k="g" type="number" min="0" step="any" value="'+escapeAttr(r.g)+'" placeholder="輸入"></td><td><input aria-label="預計退保價值" data-k="t" type="number" min="0" step="any" value="'+escapeAttr(r.t)+'" placeholder="輸入"></td><td class="bonus">'+bonus(r)+'</td><td><button type="button" data-delete="'+r.id+'">刪除</button></td></tr>').join('')}
function bonus(r){return r.g!==''&&r.t!==''&&Number(r.t)>=Number(r.g)?(Math.round((Number(r.t)-Number(r.g))*unit*100)/100/unit).toLocaleString('en-US',{maximumFractionDigits:6}):'—'}
$('manualRows').addEventListener('input',e=>{const tr=e.target.closest('tr');if(!tr)return;const r=manualRows.find(r=>r.id===+tr.dataset.id),k=e.target.dataset.k,v=e.target.value;if(k==='age'){r.y=v===''?'':String(Number(v)-Number($('ma').value));tr.querySelector('[data-k=y]').value=r.y}else{r[k]=v;if(k==='y')tr.querySelector('[data-k=age]').value=$('ma').value!==''&&v!==''?Number($('ma').value)+Number(v):''}tr.querySelector('.bonus').textContent=bonus(r);dirty()});
$('manualRows').addEventListener('click',e=>{if(e.target.dataset.delete===undefined)return;manualRows=manualRows.filter(r=>r.id!==+e.target.dataset.delete);renderManual();dirty()});
$('addRow').onclick=()=>{if(manualRows.length>=24)return;manualRows.push({id:nextId++,y:'',g:'',t:''});renderManual();dirty()};$('resetRows').onclick=()=>{if(manualRows.some(r=>r.g!==''||r.t!=='')&&!confirm('清除已輸入的利益數據？'))return;resetManual()};
$('ma').addEventListener('input',()=>{renderManual();updateWithdrawTotal();dirty()});
$('manualUnit').onchange=()=>{const newUnit=+$('manualUnit').value;for(const r of manualRows)for(const k of ['g','t'])if(r[k]!=='')r[k]=String(Math.round(Number(r[k])*unit*100)/100/newUnit);unit=newUnit;renderManual();dirty()};
function renderWithdraw(){const enabled=$('manualVariant').value==='cashflow',custom=$('withdrawMode').value==='custom',a=+$('ws').value,b=+$('we').value;$('withdrawPanel').hidden=!enabled;$('customWithdraw').hidden=!custom;$('fixedAmount').hidden=custom;$('manualTotalLabel').textContent=enabled?'提取後預計退保價值':'預計退保價值';const valid=Number.isInteger(a)&&Number.isInteger(b)&&a>=1&&b>=a&&b<=120;if(custom&&valid){$('withdrawRows').innerHTML=Array.from({length:b-a+1},(_,i)=>{const y=a+i;return '<tr><td>第'+y+'年</td><td><input type="number" min="0" step="0.01" data-year="'+y+'" aria-label="第'+y+'年提款" placeholder="無提款填0" value="'+escapeAttr(customAmounts[y]??'')+'"></td></tr>'}).join('')}else $('withdrawRows').replaceChildren();updateWithdrawTotal()}
function updateWithdrawTotal(){try{const w=readWithdraw();$('withdrawTotal').textContent='設定提款合計：'+$('mc').value+' '+money(Object.values(w).reduce((s,v)=>s+v,0))}catch{$('withdrawTotal').textContent='請填妥提款年度及金額。'}}
function readWithdraw(){if($('manualVariant').value==='growth')return {};const a=+$('ws').value,b=+$('we').value,age=+$('ma').value;if(!Number.isInteger(a)||!Number.isInteger(b)||a<1||b<a||b>120-age)throw Error('請核對提款起訖年度');const custom=$('withdrawMode').value==='custom',w={};for(let y=a;y<=b;y++){const v=custom?customAmounts[y]:$('wa').value;if(v===undefined||v===''||!Number.isFinite(+v)||+v<0)throw Error('請填妥第'+y+'年提款金額（無提款填0）');w[y]=+v}if(!Object.values(w).some(v=>v>0))throw Error('提款方案須包含正數提款；否則請選不提款');return w}
$('withdrawRows').addEventListener('input',e=>{if(e.target.dataset.year){customAmounts[e.target.dataset.year]=e.target.value;updateWithdrawTotal();dirty()}});for(const id of ['manualVariant','withdrawMode'])$(id).addEventListener('change',()=>{renderWithdraw();dirty()});for(const id of ['ws','we'])$(id).addEventListener('input',()=>{renderWithdraw();dirty()});$('wa').addEventListener('input',()=>{updateWithdrawTotal();dirty()});for(const id of ['mg','mc','mp','mt','manualProduct'])$(id).addEventListener('input',()=>{updateWithdrawTotal();dirty()});

function selectPreset(){
 if(mode!=='preset')return;
 if($('preset').value==='gs-universal'){
  $('gsFields').hidden=false;$('insuredLabel').hidden=true;$('premiumLabel').hidden=true;
  updateGS(true);return;
 }
 const p=registry.find(x=>x.id===$('preset').value);
 if(p)load(p);
}
function syncGSPresetSelection(){const amount=Number($('gsAmount').value);$('gsAmounts').querySelectorAll('button[data-premium]').forEach(b=>b.setAttribute('aria-pressed',String(amount===Number(b.dataset.premium))))}
function updateGS(reset=false){
 syncGSPresetSelection();
 if(mode!=='preset'||$('preset').value!=='gs-universal')return;
 try{
  if($('gsAge').value===''||$('gsAmount').value==='')throw Error('請填妥投保年齡及年繳保費');
  const p=buildGSPlan(gsMasters,{premium:+$('gsAmount').value,age:+$('gsAge').value,gender:$('gsGender').value});
  if(reset||!plan?.universal){load(p);return}
  const usingDefaultYears=$('years').value.trim()===defaultDisplayYears(120-plan.age).join(',');
  plan=p;
  $('gsDataNotice').textContent=gsSourceLabel(p)+'。只供學習試算，以正式建議書為準。';
  $('source').textContent='母版日期：'+p.sourceDate+'；原版利益表第'+p.sourcePages.growth+'、'+p.sourcePages.cashflow+'頁。';
  const max=120-p.age;
  const years=$('years').value.trim().split(/[,，\s]+/).map(Number).filter(y=>Number.isInteger(y)&&y>=1&&y<=max);
  $('years').value=(usingDefaultYears||!years.length?defaultDisplayYears(max):years).join(',');
  if(+$('finalYear').value>max)$('finalYear').value=max;
  syncManualOffer();refresh();
 }catch(err){plan=null;fail(err);$('gsDataNotice').textContent=err.message}
}
for(const id of ['gsAmount','gsAge','gsGender'])$(id).addEventListener('input',()=>updateGS());

$('presetMode').onclick=()=>{if(mode==='manual')manualDiscounts=[$('d1').value,$('d2').value];mode='preset';$('autoOfferPanel').hidden=true;$('presetPanel').hidden=false;$('manualPanel').hidden=true;$('presetInfo').hidden=false;$('yearsPanel').hidden=false;$('source').hidden=false;$('presetMode').classList.add('active');$('manualMode').classList.remove('active');selectPreset()};
$('manualMode').onclick=()=>{if(mode==='manual')return;mode='manual';$('presetPanel').hidden=true;$('manualPanel').hidden=false;$('presetInfo').hidden=true;$('yearsPanel').hidden=true;$('source').hidden=true;$('displayPanel').hidden=true;$('display').value='selected';$('presetMode').classList.remove('active');$('manualMode').classList.add('active');$('promoNotice').textContent='手動輸入優惠須符合正式推廣條款。';$('autoOfferPanel').hidden=false;syncManualOffer(true);$('finalYear').value=25;plan=null;if(!manualRows.length)resetManual();else renderManual();renderWithdraw();dirty()};
$('load').onclick=()=>{try{const age=+$('ma').value,premium=+$('mp').value,term=+$('mt').value;if($('ma').value===''||!Number.isInteger(age)||age<0||age>100||$('mp').value===''||!Number.isFinite(premium)||premium<=0||!Number.isInteger(term)||term<1||term>30)throw Error('請填妥有效投保年齡、保費及繳費期');const w=readWithdraw();const raw=manualRows.filter(r=>r.g!==''||r.t!=='').map(r=>{const y=+r.y,g=Math.round(Number(r.g)*unit*100)/100,t=Math.round(Number(r.t)*unit*100)/100;if(!Number.isInteger(y)||y<1||y>120-age||r.g===''||r.t===''||!Number.isFinite(g)||!Number.isFinite(t)||g<0||t<g)throw Error('請核對第'+r.y+'年利益及年度（退保價值不可低於保證價值）');return {year:y,withdraw:w[y]||0,guaranteed:g,bonus:Math.round((t-g)*100)/100,total:t}}).sort((a,b)=>a.year-b.year);if(!raw.length||new Set(raw.map(r=>r.year)).size!==raw.length)throw Error('至少輸入一個完整年度，年度不可重複');const fy=+$('finalYear').value;if(!raw.some(r=>r.year===fy)||fy<term)throw Error('方案總結年度必須是已輸入的利益年度，且不少於繳費期');const key=$('manualVariant').value;plan={age,premium,term,gender:$('mg').value,currency:$('mc').value,product:$('manualProduct').value,manualRows:raw,withdrawals:w};$('variant').replaceChildren(new Option(key,key));$('years').value=raw.map(r=>r.year).join(',');refresh();$('manualStatus').textContent=state?'已載入 '+raw.length+' 個關鍵年度；空白利益行未納入。請核對原版建議書。':'請修正提示的錯誤。'}catch(e){plan=null;fail(e);$('manualStatus').textContent=e.message}};
$('preset').onchange=selectPreset;
$('variant').addEventListener('change',refresh);for(const id of ['d1','d2','theme','years','finalYear','display','showChart'])$(id).addEventListener('input',refresh);$('refresh').onclick=refresh;$('jpg').onclick=()=>{if(automaticOfferMode()&&plan)refresh();if(state)openJpgPreview($('canvas'),proposalFilename(state))};
$('csv').onclick=()=>{if(automaticOfferMode()&&plan)refresh();if(!state)return;const text=(state.growth?'year,guaranteed,non_guaranteed,total,multiple,irr,source,base_premium,ratio,age,gender\n':'year,withdraw,guaranteed,non_guaranteed,total,cumulative,combined,multiple,irr,source,base_premium,ratio,age,gender\n')+(mode==='manual'&&!state.growth?Array.from({length:Math.max(...state.result.rows.map(r=>r.year),...Object.keys(state.withdrawals).map(Number))},(_,i)=>state.result.rows.find(r=>r.year===i+1)||{year:i+1,withdraw:state.withdrawals[i+1]||0,guaranteed:'',bonus:'',total:'',cumulative:Object.entries(state.withdrawals).filter(([y])=>+y<=i+1).reduce((a,[y,v])=>a+v,0),combined:'',multiple:null,irr:null}):state.result.rows).map(r=>(state.growth?[r.year,r.guaranteed,r.bonus,r.total,r.multiple??'',r.irr??'']:[r.year,r.withdraw,r.guaranteed,r.bonus,r.total,r.cumulative,r.combined,r.multiple??'',r.irr??'']).concat([state.plan.extrapolated?'extrapolated':state.plan.estimated?'scaled':state.plan.universal?'original_master':mode==='manual'?'manual':'original',state.plan.basePremium??'',state.plan.ratio??'',state.plan.age,state.plan.gender]).join(',')).join('\n');const u=URL.createObjectURL(new Blob(['\ufeff'+text],{type:'text/csv;charset=utf-8'})),a=document.createElement('a');a.href=u;a.download=proposalFilename(state,'csv');a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)};
try{
 const [response,masterResponse]=await Promise.all([fetch('./proposal-presets.json'),fetch('./gs-masters.json?v=1.8.4')]);
 if(!response.ok||!masterResponse.ok)throw Error('預設方案未能載入');
 registry=(await response.json()).items;gsMasters=(await masterResponse.json()).items;
 buildGSPlan(gsMasters,{premium:50000,age:40,gender:'女'});
 option($('preset'),'gs-universal','宏摯傳承 GS · 通用預設／比例試算');
 for(const premium of [10000,15000,20000,30000,50000,100000]){const b=document.createElement('button');b.type='button';b.textContent=money(premium);b.dataset.premium=String(premium);b.setAttribute('aria-label','年度保費 USD '+money(premium));b.setAttribute('aria-pressed',String(premium===Number($('gsAmount').value)));b.onclick=()=>{$('gsAmount').value=premium;updateGS()};$('gsAmounts').append(b)}
 if(mode==='preset'){$('preset').value='gs-universal';selectPreset()}
}catch(e){fail(e)}
function openJpgPreview(canvas,filename){
const url=canvas.toDataURL('image/jpeg',0.98);
const wechat=/MicroMessenger/i.test(navigator.userAgent);
const mobile=wechat||/Android|iPhone|iPad|iPod/i.test(navigator.userAgent)||navigator.maxTouchPoints>1;
const old=document.getElementById('jpg-preview-overlay');if(old)return;
const panel=document.createElement('div');panel.id='jpg-preview-overlay';panel.setAttribute('role','dialog');panel.setAttribute('aria-label','JPG 圖片預覽');
panel.style.cssText='position:fixed;inset:0;z-index:99999;overflow:auto;-webkit-overflow-scrolling:touch;background:#f3f6f4;color:#173e30;padding:16px;text-align:center;font:16px system-ui,sans-serif;';
const heading=document.createElement('h2');heading.textContent='圖片生成成功';panel.append(heading);
const tip=document.createElement('p');tip.style.cssText='color:#087442;font-weight:600';tip.textContent=wechat?'長按下方圖片儲存至相簿，再從微信相簿發送。':mobile?'可下載、分享或長按圖片儲存至相簿。':'可下載 JPG 圖片。';panel.append(tip);
const controls=document.createElement('div');controls.style.cssText='display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin:16px 0;';
const secondary='padding:10px 12px;border:1px solid #07553d;border-radius:8px;background:white;color:#07553d;font:inherit;cursor:pointer';
if(!wechat){const download=document.createElement('a');download.href=url;download.download=filename;download.textContent='下載 JPG';download.style.cssText='padding:10px 12px;background:#07553d;color:white;border-radius:8px;text-decoration:none';controls.append(download);
try{if(typeof navigator.share==='function'&&typeof navigator.canShare==='function'&&typeof File==='function'){const bytes=Uint8Array.from(atob(url.split(',')[1]),c=>c.charCodeAt(0));const file=new File([bytes],filename,{type:'image/jpeg'});if(navigator.canShare({files:[file]})){const share=document.createElement('button');share.textContent='系統分享';share.style.cssText=secondary;share.onclick=async()=>{try{await navigator.share({files:[file]})}catch(e){if(e.name!=='AbortError')tip.textContent='分享未成功，請下載 JPG 或長按圖片儲存。'}};controls.append(share);}}}catch(e){/* Download remains available. */}}
const close=document.createElement('button');close.textContent='返回生成器';close.style.cssText=secondary;const previous=document.body.style.overflow;close.onclick=()=>{panel.remove();document.body.style.overflow=previous};controls.append(close);panel.append(controls);
const img=document.createElement('img');img.src=url;img.alt=filename;img.style.cssText='display:block;width:100%;max-width:1000px;height:auto;margin:auto;-webkit-touch-callout:default;user-select:auto;';panel.append(img);
if(wechat){const fallback=document.createElement('p');fallback.style.cssText='font-size:13px;color:#52665d';fallback.textContent='若無法儲存，請透過微信右上角選單在系統瀏覽器開啟。';panel.append(fallback);}
document.body.append(panel);document.body.style.overflow='hidden';
}
