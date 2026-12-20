import postgres from 'postgres'
import assert from 'node:assert/strict'
import {chromium} from 'playwright'
import {hash,token} from '../identity.mjs'
import {walletId} from '../core/shared.mjs'
import {route,weather} from '../src/capital/living.mjs'
import {mkdirSync} from 'node:fs'
const base='http://127.0.0.1:3000',url=base+route,mob=url.replace('/living','/mobility')
assert.equal(process.env.WZ_EMPTY_LOCAL_QA,'yes')
assert.equal(new URL(process.env.DATABASE_URL).hostname,'127.0.0.1')
const db=postgres(process.env.DATABASE_URL),dir='docs/worldzero/06-living-city/evidence'
mkdirSync(dir,{recursive:true})
const key=token(),address=token(),id=walletId(address)
const headers={'x-world':'worldzero',origin:base,cookie:'identity='+key,'content-type':'application/json'}
const post=(path,body)=>fetch(path,{method:'POST',headers,body:JSON.stringify(body)})
const setTime=async seconds=>db`update wz.world_clock set epoch=clock_timestamp()-make_interval(secs=>${seconds}/12.0)`
let browser
try{
 await db`create table access_tokens(digest text primary key,address text,challenge text,expires timestamptz)`
 await db`insert into access_tokens values(${hash(key)},${address},null,now()+interval '2 hours')`
 await db`insert into wz.users(id) values(${id})`
 await db`insert into wz.citizenships(nation_id,user_id) values('aureon',${id})`
 await setTime(0)
 const s=await (await fetch(url)).json()
 assert.equal(s.sites.length,14)
 assert.equal((await fetch(url,{headers:{'x-nation':'outside'}})).status,400)
 assert.equal((await fetch(url+'/interiors/ac-d04-b4')).status,403)
 assert.equal((await fetch(url+'/interiors/ac-d11-b1')).status,403)
 assert.equal((await fetch(url+'/interiors/ac-d10-b7')).status,200)
 const move={requestId:crypto.randomUUID(),revision:0,commands:[[1,0,0,0,0,0]]}
 assert.equal((await post(mob,move)).status,200)
 const ticket={leg:0,revision:1}
 assert.equal((await post(url+'/board',ticket)).status,200)
 assert.equal((await post(url+'/board',ticket)).status,200)
 assert.equal((await (await fetch(url)).json()).seats,1)
 assert.equal((await post(mob,{...move,revision:1,requestId:crypto.randomUUID()})).status,409)
 await setTime(37*12)
 const arrival=await (await fetch(mob,{headers})).json()
 assert.equal(arrival.snapshot.x,42);assert.equal(arrival.revision,2)
 const start=performance.now()
 const requests=await Promise.all(Array.from({length:20},()=>fetch(url).then(r=>r.json())))
 assert.equal(requests.length,20);assert.ok(requests.every(v=>v.sites.length===14))
 console.log('API PASS, 20 concurrent requests ms',performance.now()-start)
 browser=await chromium.launch({executablePath:process.env.QA_BROWSER,args:['--enable-unsafe-swiftshader']})
 const page=await browser.newPage({viewport:{width:1366,height:768}})
 page.setDefaultTimeout(90000)
 const errors=[]
 page.on('pageerror',err=>{errors.push(err.message);console.log(err.message)})
 const capture=async name=>{
  await page.screenshot({path:dir+'/'+name+'.jpg',quality:81,timeout:60000})
  console.log(name,await page.locator('canvas').first().getAttribute('data-stats').then(v=>JSON.parse(v||'{}').fps))
 }
 await setTime(43200)
 await page.goto(base+'/nations/aureon/city#ac-d10-b7')
 await page.waitForSelector('canvas[data-stats]')
 await page.waitForSelector('.citytime')
 await capture('day')
 await page.getByRole('button',{name:'Chase',exact:true}).click()
 await page.getByRole('button',{name:'Enter Free Shelter'}).click()
 await page.waitForSelector('.indoorBar')
 await capture('shelter')
 await page.getByText('Exit interior').click()
 await page.locator('.indoorBar').waitFor({state:'hidden'})
 await setTime(86400)
 await page.getByText(/Day 2 · 00/).waitFor()
 await capture('night')
 let slot=36
 while(weather(slot*3600+900,8319).name!=='Rain'||slot%24<8||slot%24>17)slot++
 await setTime(slot*3600+900)
 await page.locator('.citytime>button').filter({hasText:'Rain'}).waitFor()
 await capture('rain')
 for(const [width,height] of [[390,844],[768,1024],[1366,768],[1920,1080],[2560,1440],[3840,2160],[3440,1440]]){
  await page.setViewportSize({width,height})
  const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth)
  console.log('width',width,'overflow',overflow)
  assert.ok(!overflow)
  if(width===390)await capture('mobile')
 }
 assert.deepEqual(errors,[])
}finally{await browser?.close();await db.end()}
