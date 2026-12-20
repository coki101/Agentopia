import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:process.env.QA_CHANNEL})
try{
 const root='http://127.0.0.1:3000'
 const page=await browser.newPage({reducedMotion:'reduce'})
 const errors=[]
 page.on('pageerror',err=>errors.push(err.message))
 const ready=async()=>page.locator('canvas[data-stats]').waitFor({timeout:20000})
 const read=()=>page.locator('canvas').evaluate(c=>JSON.parse(c.dataset.stats))
 const choose=async name=>{
  await page.locator('[aria-label="Camera"]').selectOption(name)
  await page.waitForFunction(m=>JSON.parse(document.querySelector('canvas').dataset.stats||'{}').mode===m,name)
 }
 await page.goto(root+'/nations/aureon/city#ac-d13-b6')
 await ready()
 assert.match(await page.locator('.placeTitle').textContent(),/Landing Alpha/)
 const full=page.getByRole('button',{name:'Fullscreen'})
 await full.click()
 await page.waitForFunction(()=>!!document.fullscreenElement)
 await full.click()
 await page.waitForFunction(()=>!document.fullscreenElement)
 for(const name of ['Low','Medium','Ultra']){
  await page.locator('[aria-label="Graphics"]').selectOption(name)
  await ready()
  console.log(name,(await read()).loaded)
 }
 await choose('Street')
 assert.ok((await read()).loaded<16)
 await choose('Drone')
 assert.equal(await page.evaluate(()=>document.activeElement.tagName),'CANVAS')
 const start=await read()
 await page.keyboard.down('e');await page.waitForTimeout(600);await page.keyboard.up('e')
 console.log('Drone',start.y,(await read()).y);assert.ok((await read()).y>start.y)
 await choose('Aircar')
 const car=await read()
 await page.keyboard.down('w');await page.waitForTimeout(600);await page.keyboard.up('w')
 console.log('Aircar',car.x,(await read()).x);assert.ok((await read()).x>car.x)
 await page.locator('aside input').fill('Central Bank')
 await page.locator('aside section button').first().click()
 const url=page.url()
 assert.ok(url.endsWith('#ac-d07-b6'))
 await page.reload();await ready()
 assert.match(await page.locator('.placeTitle').textContent(),/Central Bank/)
 await page.locator('a.play').click()
 await page.locator('.wallet').waitFor()
 await page.locator('.stamp a').click()
 await ready()
 assert.deepEqual(errors,[])
 console.log('PASS controls, flight, fullscreen, reload and play round trip')
}finally{await browser.close()}
