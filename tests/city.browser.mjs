import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {mkdirSync} from 'node:fs'
const root='http://127.0.0.1:3000',dir='tmp/city/'
mkdirSync(dir,{recursive:true})
const browser=await chromium.launch({channel:process.env.QA_CHANNEL})
try{
 const page=await browser.newPage({viewport:{width:1366,height:768},hasTouch:true})
 page.setDefaultTimeout(20000)
 const errors=[]
 page.on('pageerror',e=>{errors.push(e.message);console.log('ERROR',e.message)})
 page.on('console',m=>{if(m.type()==='error'&&/shader|webgl/i.test(m.text()))errors.push(m.text());if(m.type()==='error')console.log(m.text().slice(0,160))})
 const find=s=>page.locator(s),click=s=>find(s).first().click(),wait=ms=>page.waitForTimeout(ms)
 const stats=()=>find('canvas').evaluate(c=>JSON.parse(c.dataset.stats))
 const capture=async name=>{
  await wait(400)
  await page.screenshot({path:dir+name+'.jpg',quality:81})
 }
 const mode=async name=>{
  await find('[aria-label="Camera"]').selectOption(name)
  await page.waitForFunction(m=>JSON.parse(document.querySelector('canvas').dataset.stats||'{}').mode===m,name)
 }
 const api='/api/v1/cities/aureon-city/'
 for(const [path,status] of [['districts?nationId=aureon',200],['buildings?nationId=other',404],['buildings',400],['buildings?nationId=aureon&limit=101',400],['buildings/ac-d06-b5?nationId=aureon',200],['buildings/nonexistent?nationId=aureon',404]]){
  assert.equal((await page.request.get(root+api+path)).status(),status,path)
 }
 const b=await (await page.request.get(root+api+'buildings/ac-d06-b5?nationId=aureon')).json()
 assert.equal(b.name,'Genesis Crown')
 assert.equal(b.operational,false)
 await page.goto(root+'/world')
 await click('.directory button:has(img)')
 await click('.country a')
 await click('a[href="/nations/aureon/city"]')
 await find('canvas[data-stats][data-surfaces="9"]:not([data-failed])').waitFor()
 const t=await page.evaluate(()=>performance.now())
 console.log('ready',t,await stats())
 await capture('panorama')
 await mode('Aerial');await capture('aerial')
 await mode('Street');await capture('street')
 const initial=await stats()
 await page.keyboard.down('w');await wait(700);await page.keyboard.up('w')
 assert.ok((await stats()).x>initial.x)
 await mode('Chase');await capture('chase')
 await mode('Aircar');await capture('aircar')
 await mode('Drone');await capture('drone')
 await mode('Isometric');await capture('iso')
 await mode('Orbit')
 await click('header button:has-text("Night")');await find('canvas[data-stats][data-surfaces="9"]:not([data-failed])').waitFor()
 await capture('night')
 await mode('Street');await capture('night-street');await mode('Orbit')
 await click('header button:has-text("Day")');await find('canvas[data-stats][data-surfaces="9"]:not([data-failed])').waitFor()
 for(const [i,name] of [[6,'government'],[7,'finance'],[3,'industry'],[9,'residential'],[1,'energy'],[15,'port']]){
  await find('aside section button').nth(i).click()
  await wait(400);await capture(name)
 }
 await find('.chart svg').click({position:{x:58,y:55}})
 await wait(300)
 await mode('Panorama')
 await click('.drawer')
 for(const [width,height] of [[1366,768],[1920,1080],[2560,1440],[3840,2160],[3440,1440],[768,1024],[390,844]]){
  await find('canvas').evaluate(c=>delete c.dataset.benchmark)
  await page.setViewportSize({width,height})
  if(width===390)await find('select[aria-label="Graphics"]').selectOption('Mobile')
  await find('canvas[data-stats][data-surfaces="9"]:not([data-failed])').waitFor()
  await find('canvas').evaluate(c=>c.dataset.benchmark='1')
  await wait(2900)
  const metrics=await page.evaluate(()=>{
   const c=document.querySelector('canvas'),gl=c.getContext('webgl2'),ext=gl.getExtension('WEBGL_debug_renderer_info')
   return {width:innerWidth,height:innerHeight,w:document.documentElement.scrollWidth,heap:performance.memory?.usedJSHeapSize,gpu:ext&&gl.getParameter(ext.UNMASKED_RENDERER_WEBGL),...JSON.parse(c.dataset.stats)}
  })
  console.log(JSON.stringify(metrics))
  await find('canvas').evaluate(c=>delete c.dataset.benchmark)
  await capture('size-'+width)
  assert.equal(metrics.w,width)
 }
 await page.getByText('Street',{exact:true}).last().tap()
 await capture('mobile')
 await find('canvas').evaluate(c=>c.getContext('webgl2').getExtension('WEBGL_lose_context').loseContext())
 await find('.chart.large').waitFor()
 await capture('fallback')
 await click('.worldlink');await page.waitForURL(root+'/world')
 assert.deepEqual(errors,[])
 console.log('PASS')
}finally{await browser.close()}
