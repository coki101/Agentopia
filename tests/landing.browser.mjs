import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {mkdirSync} from 'node:fs'
const root='http://127.0.0.1:3000',dir='tmp/landing/'
mkdirSync(dir,{recursive:true})
const chrome=process.env.QA_CHROME_MODULE?(await import(process.env.QA_CHROME_MODULE)).default:null
const b=await chromium.launch(process.env.QA_CHANNEL?{channel:process.env.QA_CHANNEL}:{executablePath:chrome?await chrome.executablePath():undefined,args:[...(chrome?.args||[]),'--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage']})
console.log(b.version())
try{
 const p=await b.newPage({viewport:{width:1366,height:768},hasTouch:true})
 p.setDefaultTimeout(16000)
 const errors=[]
 p.on('response',r=>{if(r.status()>=400)console.log(r.status(),r.url())})
 p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
 const el=s=>p.locator(s),click=s=>el(s).click(),ready=()=>el('.orbitCanvas[data-ready]').waitFor()
 const capture=name=>p.screenshot({path:dir+name+'.jpg',quality:76,fullPage:true})
 await p.addInitScript(()=>{
  window.qa={lcp:0,cls:0,event:0}
  for(const [type,cb] of Object.entries({
   'largest-contentful-paint':e=>window.qa.lcp=e.startTime,
   'layout-shift':e=>{if(!e.hadRecentInput)window.qa.cls+=e.value},
   'event':e=>{if(e.interactionId)window.qa.event=Math.max(window.qa.event,e.duration)}
  }))new PerformanceObserver(list=>list.getEntries().forEach(cb)).observe({type,buffered:true,durationThreshold:16})
 })
 if(!process.env.FLOW_ONLY)for(const [width,height] of [[1366,768],[390,844],[768,1024],[1920,1080],[2560,1440],[3840,2160],[3440,1440]]){
  await p.setViewportSize({width,height})
  await p.goto(root)
  await ready()
  await el('[data-marker]').waitFor()
  await p.waitForTimeout(1700)
  const data=await p.evaluate(()=>{
   const c=document.querySelector('.orbitCanvas'),s=JSON.parse(c.dataset.stats)
   return {...window.qa,w:innerWidth,sw:document.documentElement.scrollWidth,h:document.documentElement.scrollHeight,heap:performance.memory?.usedJSHeapSize,load:performance.getEntriesByType('navigation')[0].loadEventEnd,...s}
  })
  console.log(JSON.stringify(data))
  assert.equal(data.sw,width)
  await capture('home-'+width)
  if(width===390){await el('.hamburger').tap();await el('nav a').first().waitFor();await el('.hamburger').tap()}
 }
 await p.setViewportSize({width:1366,height:768})
 for(const path of ['/authority','/api/v1/authority/overview','/api/v1/nations/aureon/accounts']){
  const status=(await p.request.get(root+path)).status()
  console.log(path,status);assert.equal(status,401)
 }
 const atlas=await (await p.request.get(root+'/api/v1/atlas')).json()
 await p.goto(root);await ready();await el('[data-marker]').waitFor()
 assert.deepEqual(await el('.numbers strong').allTextContents(),['nations','citizens','currencies','activity'].map(k=>String(atlas[k])))
 assert.equal(await el('.tokens button:disabled').count(),4)
 await click('.trade');await el('dialog .badge canvas').waitFor();await capture('economy')
 await p.keyboard.press('Escape')
 await click('.ctas .launch');await ready();await el('[data-marker]').waitFor()
 const stats=()=>el('.orbitCanvas').evaluate(c=>JSON.parse(c.dataset.stats))
 await click('[aria-label="Zoom in"]');await p.waitForTimeout(800)
 assert.ok((await stats()).zoom>1)
 await el('.orbitCanvas').press('ArrowLeft')
 await p.mouse.move(650,330);await p.mouse.down();await p.mouse.move(690,350,{steps:5});await p.mouse.up()
 await p.waitForTimeout(750);console.log('interactions',await p.evaluate(()=>window.qa),await stats())
 await click('[aria-label="Reset camera"]');await p.waitForTimeout(700)
 // Touch a point inland to the left of the marker, directly on the WebGL mesh.
 const box=await el('[data-marker]').boundingBox()
 await p.touchscreen.tap(box.x-19,box.y+box.height/2)
 await el('.country').waitFor()
 await p.keyboard.press('Escape')
 await click('[data-marker]');await el('.country canvas').waitFor()
 assert.ok((await el('.country').innerText()).includes('Aureon City'))
 await capture('aureon');await p.keyboard.press('Escape')
 await el('.orbitCanvas').evaluate(c=>c.getContext('webgl2').getExtension('WEBGL_lose_context').loseContext())
 await click('.flat button');await el('.country').waitFor();await capture('fallback')
 await click('.country a');await el('a[href="/nations/aureon/play"]').first().waitFor()
 await capture('nation')
 await p.goto(root+'/app?from=legacy#2');await p.waitForURL('**/nations/aureon/play?from=legacy#2')
 await el('.wallet').waitFor();await capture('legacy')
 await el('.wallet button').first().click()
 await p.getByText(/Open in Phantom/).first().waitFor()
 for(const path of ['/app','/nations']){await p.goto(root+path);await el('.portalBody a').first().waitFor()}
 console.log('legacy, guest wallet, portals OK')
 await p.emulateMedia({reducedMotion:'reduce'})
 await p.route('**/api/v1/atlas',async r=>{await new Promise(resolve=>setTimeout(resolve,1300));await r.abort()},{times:1})
 await p.goto(root);await el('.sync').waitFor();await click('.sync button');await el('[data-marker]').waitFor()
 await el('[aria-label="Start rotation"]').waitFor()
 await p.route('**/api/v1/atlas',r=>r.fulfill({json:{nations:0,citizens:0,currencies:0,activity:'0',territories:[]}}),{times:1})
 await p.goto(root+'/world');await p.getByText('No mapped nations').waitFor()
 await p.addInitScript(()=>{const original=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(type,...args){return type.startsWith('webgl')?null:original.call(this,type,...args)}})
 await p.goto(root+'/world');await click('.flat button');await el('.country').waitFor()
 assert.deepEqual(errors,[])
 console.log('PASS')
}finally{await b.close()}
