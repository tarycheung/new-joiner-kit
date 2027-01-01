// Headless, device-sized Chrome acceptance test. This is NOT physical-device verification.
import { chromium, webkit, devices } from 'playwright'
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
const root = 'http://127.0.0.1:4173'
const reportDir = 'mobile-artifacts'
mkdirSync(reportDir, { recursive: true })
const routes = ['/', '/start', '/dashboard', '/90-day-plan', '/onboarding',
  '/iiqe-paper1', '/iiqe-paper3', '/iiqe-paper5', '/apps', '/systems',
  '/products', '/fna-interview', '/objection-roleplay', '/workflow',
  '/first-case-playbook', '/first-client-simulation', '/policy-service',
  '/service-faq', '/policy-management', '/promotions', '/sales-toolkit',
  '/mentor-review', '/resources', '/faq', '/internal', '/compliance']
const sizes = [
  { name: 'android-360', width: 360, height: 800, isMobile: true, hasTouch: true },
  { name: 'iphone-390', width: 390, height: 844, isMobile: true, hasTouch: true },
  { name: 'iphone-landscape-844', width: 844, height: 390, isMobile: true, hasTouch: true },
  { name: 'tablet-768', width: 768, height: 1024, isMobile: true, hasTouch: true }
]
const failures = [], warnings = [], measurements = []
const browser = await chromium.launch({ headless: true, args: ['--disable-dev-shm-usage'] })
async function test(name, fn) {
  try { await fn(); console.log('PASS', name) }
  catch (error) { failures.push({ name, error: String(error?.message || error) }); console.error('FAIL', name, error?.message || error) }
}
for (const size of sizes) {
  const context = await browser.newContext({
    viewport: { width: size.width, height: size.height }, isMobile: true,
    hasTouch: true, deviceScaleFactor: 1
  })
  const page = await context.newPage()
  page.setDefaultTimeout(9000)
  for (const route of routes) {
    try {
      const response = await page.goto(root + route, { waitUntil: 'domcontentloaded', timeout: 22000 })
      await page.locator('.VPDoc').waitFor({ timeout: 10000 })
      await page.waitForTimeout(100)
      const m = await page.evaluate(() => ({
        width: window.innerWidth,
        docWidth: document.documentElement.scrollWidth,
        bodyWidth: document.body.scrollWidth,
        title: document.title,
        h1: document.querySelector('.VPDoc h1')?.textContent?.trim()?.slice(0, 60) ?? ''
      }))
      measurements.push({ device: size.name, route, ...m, status: response?.status() })
      if (!response?.ok() || !m.h1) throw new Error('HTTP '+response?.status()+' or missing h1: '+JSON.stringify(m))
      if (m.docWidth > m.width + 2) {
        const wide = await page.evaluate(() => [...document.querySelectorAll('body *')].filter(el => {
          const s = getComputedStyle(el), r = el.getBoundingClientRect()
          return s.display !== 'none' && s.visibility !== 'hidden' && r.width > 0 &&
            r.left >= 0 && r.right > innerWidth + 4 && r.width <= 2500
        }).slice(0, 12).map(el => ({ tag: el.tagName.toLowerCase(), cls: String(el.className).slice(0, 85), width: Math.round(el.getBoundingClientRect().width) })))
        const diagnostic = await page.evaluate(() => {
          const elements = [...document.querySelectorAll('body *')].map(el => {
            const r = el.getBoundingClientRect(), st = getComputedStyle(el)
            return { tag:el.tagName.toLowerCase(), cls:String(el.className).slice(0,70),
              left:Math.round(r.left), right:Math.round(r.right), width:Math.round(r.width),
              client:el.clientWidth, scroll:el.scrollWidth, pos:st.position,
              transform:st.transform.slice(0,35), visibility:st.visibility }
          }).filter(x => x.right > innerWidth+3 || x.left < -100 || x.scroll > x.client+200)
          diagnosticSort(elements)
          function diagnosticSort(list){list.sort((a,b)=> Math.max(b.right-innerWidth,b.scroll-b.client)-Math.max(a.right-innerWidth,a.scroll-a.client))}
          const startX=scrollX
          scrollTo(9999,0)
          const canScroll=scrollX
          scrollTo(startX,0)
          return { canScroll, elements:elements.slice(0,18), innerWidth, body:document.body.scrollWidth,
            root:document.documentElement.scrollWidth }
        })
        throw new Error('horizontal overflow '+m.docWidth+'/'+size.width+' possible nodes: '+JSON.stringify(wide)+' diagnostic: '+JSON.stringify(diagnostic))
      }
      if ((size.name === 'tablet-768' || size.name === 'iphone-landscape-844') && route === '/') {
        await page.screenshot({ path: join(reportDir, size.name+'-home.png'), animations:'disabled' })
      }
      if (size.name === 'iphone-390' && ['/', '/dashboard', '/90-day-plan', '/workflow', '/iiqe-paper1', '/policy-management', '/sales-toolkit', '/first-client-simulation'].includes(route)) {
        await page.screenshot({ path: join(reportDir, route === '/' ? 'home-390.png' : route.slice(1)+'-390.png'), animations:'disabled' })
      }
    } catch (e) {
      failures.push({ name: size.name+' '+route, error: String(e?.message||e) })
      try { await page.screenshot({ path: join(reportDir, 'error-'+size.name+'-'+(route.slice(1)||'home')+'.png'), animations:'disabled' }) } catch {}
    }
  }
  await page.close(); await context.close()
}
await test('390px mobile menu opens navigation', async () => {
  const context = await browser.newContext({ ...devices['iPhone 13'], viewport:{width:390,height:844} })
  const page=await context.newPage()
  await page.goto(root+'/',{waitUntil:'domcontentloaded'})
  const btn=page.locator('.VPNavBarHamburger')
  await btn.waitFor()
  await btn.click()
  const menu=page.locator('.VPNavScreen')
  await menu.waitFor({state:'visible'})
  if (!await menu.isVisible()) throw Error('Mobile menu did not open')
  await context.close()
})
await test('390px homepage directory expands', async () => {
  const context = await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true})
  const page=await context.newPage()
  await page.goto(root+'/',{waitUntil:'domcontentloaded'})
  const all=page.locator('.nj-resource-catalog')
  if(await all.evaluate(el=>el.open))throw Error('Full catalog should start collapsed')
  await all.locator('summary').click()
  if(!await all.evaluate(el=>el.open))throw Error('Catalog cannot expand')
  await context.close()
})
await test('390px first-policy timeline expands selected detail', async () => {
  const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true})
  const page=await context.newPage()
  await page.goto(root+'/workflow',{waitUntil:'domcontentloaded'})
  await page.locator('.sop-flow__step[href="#step-01"]').click()
  const details=page.locator('#step-01 + details')
  if(!await details.evaluate(el=>el.open)) throw Error('Timeline detail remains collapsed')
  await context.close()
})
await test('390px plan checkbox persists and Dashboard shows next task', async () => {
  const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true})
  const page=await context.newPage()
  await page.goto(root+'/90-day-plan',{waitUntil:'domcontentloaded'})
  const box=page.locator('.training-item input[type="checkbox"]').first()
  await box.waitFor({state:'visible'})
  await box.check()
  const stored=await page.evaluate(()=>JSON.parse(localStorage.getItem('nj-90-day-plan-progress-v1')||'{}'))
  if(stored.checked?.w1t1!==true)throw Error('Task not saved')
  await page.goto(root+'/dashboard',{waitUntil:'domcontentloaded'})
  await page.locator('.ld-priority-heading').waitFor()
  const before=await page.locator('.ld-next-grid').evaluate(el=>el.getBoundingClientRect().top)
  const after=await page.locator('.ld-kpis').evaluate(el=>el.getBoundingClientRect().top)
  if(before>=after)throw Error('Next task appears below KPIs')
  await context.close()
})
await test('390px backup export and non-overwriting restore', async () => {
  const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,acceptDownloads:true})
  const page=await context.newPage()
  await page.goto(root+'/dashboard',{waitUntil:'domcontentloaded'})
  await page.evaluate(()=>localStorage.setItem('nj-90-day-plan-progress-v1',JSON.stringify({checked:{w1t1:true},startDate:'2026-12-06'})))
  const [download] = await Promise.all([
    page.waitForEvent('download',{timeout:12000}),
    page.getByRole('button',{name:'下載學習進度 JSON'}).click()
  ])
  if(!download.suggestedFilename().endsWith('.json'))throw Error('Backup filename missing .json')
  const backup = JSON.stringify({format:'new-joiner-kit-learning-backup',version:1,exportedAt:new Date().toISOString(),
    records:{'nj-90-day-plan-progress-v1':JSON.stringify({checked:{w1t2:true},startDate:'2026-12-05'})}})
  await page.locator('input.nj-backup-file').setInputFiles({name:'progress.json',mimeType:'application/json',buffer:Buffer.from(backup)})
  await page.getByRole('button',{name:'確認還原'}).click()
  const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('nj-90-day-plan-progress-v1')||'{}'))
  if(!saved.checked.w1t1||saved.checked.w1t2)throw Error('Restore overwrote existing progress without confirmation')
  await context.close()
})
await test('390px premium manual rate conversion', async () => {
  const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true})
  const page=await context.newPage()
  await page.goto(root+'/policy-management',{waitUntil:'domcontentloaded'})
  await page.getByRole('button',{name:/手動輸入官方匯率/}).click()
  await page.getByPlaceholder('請填入官方 USD/HKD 匯率').fill('7.8325')
  const today = await page.evaluate(() => {
    const parts = new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Hong_Kong',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date())
    const p = Object.fromEntries(parts.map(x => [x.type,x.value]))
    return p.year+'-'+p.month+'-'+p.day
  })
  await page.locator('.premium-tool input[type="date"]').fill(today)
  if(await page.locator('.premium-tool .result strong').textContent() !== '—')throw Error('Unconfirmed manual rate already used')
  await page.locator('.premium-tool .manual-confirm input').check()
  await page.getByRole('button',{name:'使用此匯率計算'}).click()
  const amount = await page.locator('.premium-tool .result strong').textContent()
  if(!amount?.includes('78,325.00'))throw Error('Conversion not shown '+amount)
  await context.close()
})
await test('390px first-client simulator has selectable scenario',async ()=>{
  const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true})
  const page=await context.newPage()
  await page.goto(root+'/first-client-simulation',{waitUntil:'domcontentloaded'})
  await page.getByRole('button',{name:'開始這個個案'}).first().click()
  if(!await page.locator('.sim-roadmap').count())throw Error('No interactive scenario roadmap')
  await context.close()
})
await test('390px dashboard and 90-day tracker appear within first screen', async () => {
  const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true})
  const page=await context.newPage()
  await page.goto(root+'/dashboard',{waitUntil:'domcontentloaded'})
  await page.locator('.learning-dashboard').waitFor()
  const dashTop=await page.locator('.learning-dashboard').evaluate(el=>el.getBoundingClientRect().top)
  if(dashTop>520)throw Error('Dashboard is buried below introductory prose at y='+dashTop)
  await page.goto(root+'/90-day-plan',{waitUntil:'domcontentloaded'})
  await page.locator('.training-board').waitFor()
  const boardTop=await page.locator('.training-board').evaluate(el=>el.getBoundingClientRect().top)
  if(boardTop>570)throw Error('90-day tasks are buried below introductory prose at y='+boardTop)
  await context.close()
})
// WebKit provides a Safari-engine approximation, not native iOS Safari hardware.
await test('390px WebKit Safari-engine page sweep', async () => {
  const safari = await webkit.launch({headless:true})
  try {
    const context=await safari.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1})
    const page=await context.newPage()
    for(const route of routes){
      const response=await page.goto(root+route,{waitUntil:'domcontentloaded',timeout:23000})
      await page.locator('.VPDoc').waitFor({timeout:12000})
      const m=await page.evaluate(()=>({width:innerWidth,doc:document.documentElement.scrollWidth,
        h1:document.querySelector('.VPDoc h1')?.textContent?.trim()||''}))
      measurements.push({device:'webkit-iphone-390',route,...m,status:response?.status()})
      if(!response?.ok()||!m.h1||m.width>392||m.doc>392){
        failures.push({name:'WebKit '+route,error:JSON.stringify(m)})
        try {await page.screenshot({path:join(reportDir,'webkit-error-'+(route.slice(1)||'home')+'.png')})} catch {}
      }
      if(['/', '/dashboard', '/workflow'].includes(route)){
        await page.screenshot({path:join(reportDir,'webkit-'+(route.slice(1)||'home')+'-390.png'),animations:'disabled'})
      }
    }
    await page.goto(root+'/workflow',{waitUntil:'domcontentloaded'})
    await page.locator('.sop-flow__step[href="#step-01"]').click()
    if(!await page.locator('#step-01 + details').evaluate(el=>el.open))throw Error('WebKit cannot expand SOP detail')
    await context.close()
  } finally { await safari.close() }
})
await test('390px dark-mode responsive smoke', async () => {
  const context = await browser.newContext({ viewport:{width:390,height:844},
    isMobile:true, hasTouch:true, colorScheme:'dark' })
  const page = await context.newPage()
  for (const route of ['/', '/dashboard', '/workflow', '/iiqe-paper1']) {
    await page.goto(root+route, {waitUntil:'domcontentloaded'})
    await page.locator('.VPDoc h1').waitFor()
    const m=await page.evaluate(()=>({root:document.documentElement.scrollWidth,width:innerWidth}))
    if(m.root>392||m.width>392)throw Error('Dark viewport overflow '+route+' '+JSON.stringify(m))
    if(route==='/')await page.screenshot({path:join(reportDir,'home-dark-390.png'),animations:'disabled'})
  }
  await context.close()
})
await test('390px historical premium rate stays a dated illustration',async()=>{
  const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true})
  const page=await context.newPage()
  await page.goto(root+'/policy-management',{waitUntil:'domcontentloaded'})
  await page.locator('.premium-tool .result strong').waitFor({timeout:10000})
  const text=await page.locator('.premium-tool').innerText()
  if(!/官方|匯率|換算/.test(text))throw Error('Premium rate source/date guidance missing')
  const amount=(await page.locator('.premium-tool .result strong').textContent())?.trim()
  const snapshot=await page.evaluate(async()=>{
    const data=await (await fetch('/data/premium-exchange-rate.json',{cache:'no-store'})).json()
    const parts=Object.fromEntries(new Intl.DateTimeFormat('en-GB',{
      timeZone:'Asia/Hong_Kong',year:'numeric',month:'2-digit',day:'2-digit'
    }).formatToParts(new Date()).map(x=>[x.type,x.value]))
    return {effectiveDate:data.effectiveDate,today:parts.year+'-'+parts.month+'-'+parts.day}
  })
  if(snapshot.effectiveDate!==snapshot.today && amount!=='—')
    throw Error('A non-today official snapshot must not calculate a payment amount: '+JSON.stringify({snapshot,amount}))
  if(snapshot.effectiveDate===snapshot.today && amount==='—')
    throw Error('A verified current-day source should enable reference calculation: '+JSON.stringify(snapshot))
  await context.close()
})
await test('390px promotions omit retired pending-review tab and retain official source details',async()=>{
  const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true})
  const page=await context.newPage()
  await page.clock.install({time:new Date('2027-01-01T03:00:00Z')})
  await page.goto(root+'/promotions',{waitUntil:'domcontentloaded'})
  if(await page.getByRole('button',{name:/待核實/}).count())throw Error('Retired review tab reappeared')
  const offer=page.locator('.promo-card').filter({hasText:'豐收樂享'})
  await offer.waitFor({timeout:10000})
  await offer.locator('.promo-detail summary').click()
  if(!(await offer.locator('.promo-detail').evaluate(el=>el.open)))throw Error('Official conditions cannot expand')
  await context.close()
})
await test('390px expired offer calculators still generate illustrative JPG with warnings',async()=>{
  const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true})
  const page=await context.newPage()
  await page.clock.install({time:new Date('2027-04-02T03:00:00Z')})
  for(const [url,id] of [['/tools/premium-calculator/index.html','#save'],['/tools/combo-calculator/index.html','#jpg']]){
    await page.goto(root+url,{waitUntil:'domcontentloaded'})
    await page.locator(id).waitFor()
    if(!(await page.locator(id).isEnabled()))throw Error('Illustrative generator disabled after expiry: '+url)
    const text=await page.locator('#status').innerText()
    if(!/推廣期|到期|已結束|試算|核對/.test(text))throw Error('Missing explanatory expiry notice: '+url+' '+text)
  }
  await context.close()
})
await test('390px old review date never blocks premium or combo image generation',async()=>{
  const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true})
  const page=await context.newPage()
  await page.clock.install({time:new Date('2027-01-20T03:00:00Z')})
  await page.goto(root+'/tools/premium-calculator/index.html',{waitUntil:'domcontentloaded'})
  await page.locator('#save').waitFor()
  if(!(await page.locator('#save').isEnabled()))throw Error('Premium JPG must not stop because the last review is older than 7 days')
  await page.goto(root+'/tools/combo-calculator/index.html',{waitUntil:'domcontentloaded'})
  await page.locator('#jpg').waitFor()
  if(!(await page.locator('#jpg').isEnabled()))throw Error('Combo JPG must not stop because the last review is older than 7 days')
  await context.close()
})
await test('390px restored combo switches modes and displays JPG preview',async()=>{
  const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true})
  const page=await context.newPage()
  await page.clock.install({time:new Date('2027-01-06T03:00:00Z')})
  await page.goto(root+'/tools/combo-calculator/index.html',{waitUntil:'domcontentloaded'})
  for (const [mode,expected] of [['人壽＋儲蓄','人壽保障'],['危疾＋儲蓄','危疾保障'],['三重組合','人壽保障']]){
    await page.getByRole('button',{name:mode,exact:true}).click()
    if(!(await page.locator('#form').innerText()).includes(expected))throw Error('Combo tab failed: '+mode)
    if(!(await page.locator('#result').innerText()).includes('組合投保額外節省'))throw Error('Missing calculated result: '+mode)
    if(!(await page.locator('#jpg').isEnabled()))throw Error('Previous JPG mode not restored: '+mode)
    await page.locator('#jpg').click()
    await page.locator('#jpg-preview-overlay img').waitFor()
    if(!(await page.locator('#jpg-preview-overlay img').getAttribute('src')).startsWith('data:image/jpeg;base64,'))throw Error('JPG preview data missing: '+mode)
    await page.getByRole('button',{name:'返回計算器'}).click()
  }
  await context.close()
})
await test('standalone tool links bypass VitePress client router on mobile and desktop',async()=>{
  for(const width of [390,1280]){
    const context=await browser.newContext({viewport:{width,height:844},isMobile:width===390,hasTouch:width===390})
    const page=await context.newPage()
    page.setDefaultTimeout(12000)
    for(const [slug,selector,titlePart] of [
      ['premium-calculator','#save','提前預繳優惠計算器'],
      ['combo-calculator','#jpg','組合投保優惠計算器'],
      ['proposal-generator','h1','計劃書宣傳圖生成器'],
       ['gs-single-premium','#jpg','GS 整付']
    ]){
      await page.goto(root+'/sales-toolkit',{waitUntil:'domcontentloaded'})
      const link=page.locator(`a[href="/tools/${slug}/"]`)
      if((await link.getAttribute('target'))!=='_self')throw Error('Standalone link not marked for full reload: '+slug)
      await link.click()
      await page.waitForURL(`**/tools/${slug}/`)
      try { await page.locator(selector).waitFor({state:'visible'}) }
      catch (error) { throw Error('Static tool failed: '+slug+' URL='+page.url()+' title='+await page.title()+' selector='+selector+' '+error.message) }
      const title=await page.title()
      if(!title.includes(titlePart)||title.includes('404'))throw Error('Standalone link opened VitePress 404: '+slug+' '+title)
    }
    for(const [slug,selector] of [['premium-calculator','#save'],['combo-calculator','#jpg']]){
      await page.goto(root+'/promotions',{waitUntil:'domcontentloaded'})
      const link=page.locator(`a[href="/tools/${slug}/"]`)
      if((await link.getAttribute('target'))!=='_self')throw Error('Promotion tool link not marked for full reload: '+slug)
      await link.click()
      await page.waitForURL(`**/tools/${slug}/`)
      await page.locator(selector).waitFor({state:'visible'})
      if((await page.title()).includes('404'))throw Error('Promotions tool link opened 404: '+slug)
    }
    await context.close()
  }
})
await test('legacy premium URL and direct index URL converge to clean canonical path',async()=>{
  const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true})
  const page=await context.newPage()
  for(const path of ['/tools/premium-calculator.html','/tools/premium-calculator/index.html','/tools/premium-calculator/']){
    await page.goto(root+path+'?test=1#top',{waitUntil:'domcontentloaded'})
    await page.waitForURL('**/tools/premium-calculator/?test=1#top')
    await page.locator('#save').waitFor({state:'visible'})
    if((await page.title()).includes('404'))throw Error('Legacy tool path opened a 404')
  }
  await context.close()
})
// Native iPhone Safari/WeChat WebView and physical-device behavior are explicitly not simulated here.
writeFileSync(join(reportDir,'report.json'),JSON.stringify({date:new Date().toISOString(),cases:measurements.length,failures,warnings,measurements},null,2))
console.log('Tested', measurements.length, 'route/viewport combinations')
console.log('Unresolved:', JSON.stringify(failures.slice(0,25), null, 2))
await browser.close()
if(failures.length) process.exitCode=1
