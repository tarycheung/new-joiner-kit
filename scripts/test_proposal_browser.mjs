import assert from 'node:assert/strict';
import {chromium,webkit} from 'playwright';
import {mkdir} from 'node:fs/promises';
await mkdir('proposal-artifacts',{recursive:true});
for(const [name,driver,ua] of [['desktop',chromium,undefined],['iphone',webkit,undefined],['wechat',chromium,'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148 MicroMessenger/8.0.50']]){
const browser=await driver.launch({headless:true});
try{
const context=await browser.newContext({viewport:name==='desktop'?{width:1280,height:900}:{width:390,height:844},...(ua?{userAgent:ua}:{}),acceptDownloads:true});
const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
await page.goto('http://127.0.0.1:4173/tools/proposal-generator/');
await page.locator('#rows tr').first().waitFor();
assert.equal(await page.locator('#showChart').isChecked(),true);
const chartH=await page.locator('#canvas').evaluate(c=>c.height);
await page.locator('#showChart').uncheck();assert.equal(await page.locator('#canvas').evaluate(c=>c.height),chartH-690);
await page.locator('#showChart').check();assert.equal(await page.locator('#canvas').evaluate(c=>c.height),chartH);
assert.match(await page.locator('main').innerText(),/計入資金收支時間及複利效應/);
await page.locator('#d1').fill('8');await page.locator('#d2').fill('10');
assert.match(await page.locator('#summary').innerText(),/2,410,000/);
assert.match(await page.locator('#rows tr').nth(4).innerText(),/5\.96%/);
assert.equal(await page.locator('#rows tr').count(),7);
assert.equal(await page.locator('#jpg').isDisabled(),false);
assert.equal(await page.locator('#confirmed').count(),0);
assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),true);
await page.locator('#jpg').click();
await page.locator('#jpg-preview-overlay img').waitFor();
assert.equal(await page.locator('#jpg-preview-overlay img').evaluate(e=>e.src.startsWith('data:image/jpeg')),true);
assert.equal(await page.locator('#jpg-preview-overlay a[download]').count(),name==='wechat'?0:1);
await page.screenshot({path:'proposal-artifacts/'+name+'-jpg.png',fullPage:true});
await page.getByRole('button',{name:'返回生成器'}).click();
assert.equal(await page.locator('#d2').inputValue(),'10');
await page.locator('#variant').selectOption('growth');assert.match(await page.locator('#rows tr').nth(4).innerText(),/958\.59/);assert.equal(await page.locator('#years').inputValue(),'6,10,15,20,25,30,40');assert.match(await page.locator('#rows tr').first().innerText(),/56歲/);assert.equal(await page.locator('#tableHead th').count(),6);assert.equal(await page.locator('#showChart').isChecked(),true);assert.doesNotMatch(await page.locator('#tableHead').innerText(),/提取/);assert.equal(await page.locator('#displayPanel').isHidden(),true);assert.equal(await page.locator('#theme').inputValue(),'長期資產增值');assert.equal(await page.locator('#jpg').isDisabled(),false);await page.locator('#jpg').click();await page.locator('#jpg-preview-overlay img').waitFor();await page.screenshot({path:'proposal-artifacts/'+name+'-growth-jpg.png',fullPage:true});await page.getByRole('button',{name:'返回生成器'}).click();
await page.locator('#variant').selectOption('cashflow');await page.locator('#display').selectOption('annual');assert.equal(await page.locator('#rows tr').count(),20);assert.equal(await page.locator('#tableHead th').count(),9);await page.locator('#variant').selectOption('growth');assert.equal(await page.locator('#display').inputValue(),'selected');assert.equal(await page.locator('#jpg').isDisabled(),false);
await page.locator('#preset').selectOption('gsh-usd-500k-5y-age9');assert.equal(await page.locator('#insured').inputValue(),'9歲男性');assert.equal(await page.locator('#years').inputValue(),'6,9,13,16,21,25,31,41,51');assert.equal(await page.locator('#finalYear').inputValue(),'51');assert.match(await page.locator('#rows tr').last().innerText(),/2,000\.15/);assert.equal(await page.locator('#theme').inputValue(),'子女海外升學 × 終身成長基金');await page.locator('#jpg').click();await page.locator('#jpg-preview-overlay img').waitFor();await page.getByRole('button',{name:'返回生成器'}).click();await page.locator('#variant').selectOption('growth');assert.equal(await page.locator('#tableHead th').count(),6);assert.equal(await page.locator('#jpg').isDisabled(),false);
await page.locator('#pdfMode').click();assert.equal(await page.locator('#jpg').isDisabled(),true);assert.equal(await page.locator('input[type=file]').count(),0);await page.locator('#manualAge').fill('50');await page.locator('#manualDate').fill('2026-12-07');await page.locator('#manualRows').fill('2 0 1 1 2');await page.locator('#manualLoad').click();assert.equal(await page.locator('#jpg').isDisabled(),true);
assert.deepEqual(errors,[]);await context.close();
console.log('PASS',name);
}finally{await browser.close()}
}
