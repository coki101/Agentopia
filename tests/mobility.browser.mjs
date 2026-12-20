import postgres from 'postgres'
import {chromium} from 'playwright'
import {token,hash} from '../identity.mjs'
import {walletId} from '../core/shared.mjs'
import assert from 'node:assert/strict'
const origin='http://127.0.0.1:3000',path='/api/v1/nations/aureon/cities/aureon-city/mobility'
assert.equal(new URL(process.env.DATABASE_URL).hostname,'127.0.0.1')
assert.equal(process.env.WZ_EMPTY_LOCAL_QA,'yes')
const db=postgres(process.env.DATABASE_URL)
await db`create table access_tokens(digest text primary key,address text,challenge text,expires timestamptz)`
const browser=await chromium.launch({executablePath:process.env.QA_BROWSER,args:['--enable-unsafe-swiftshader']})
try{
const clients=[]
for(let i=0;i<2;i++){
 const key=token(),address=token(),id=walletId(address)
 await db`insert into access_tokens values(${hash(key)},${address},null,now()+interval '2 hours')`
 await db`insert into wz.users(id) values(${id})`
 await db`insert into wz.citizenships(nation_id,user_id) values('aureon',${id})`
 const ctx=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:1})
 await ctx.addCookies([{name:'identity',value:key,url:origin}])
 const page=await ctx.newPage()
 page.on('pageerror',e=>console.log('error',e.message))

 clients.push(page)
}
await Promise.all(clients.map(async page=>{
 await page.goto(origin+'/nations/aureon/city')
 await page.waitForSelector('canvas[data-stats]',{timeout:120000})
 await page.locator('[aria-label="Camera"]').selectOption('Chase')
 await page.waitForFunction(()=>JSON.parse(document.querySelector('canvas').dataset.stats||'{}').hud,{},{timeout:90000})
 console.log('Chase ready')
}))
const call=(page,body,sub='')=>page.evaluate(async ([url,data])=>{
 const r=await fetch(url,data?{method:'POST',headers:{'content-type':'application/json','x-world':'worldzero'},body:JSON.stringify(data)}:{})
 return [r.status,await r.json()]
},[path+sub,body])
await Promise.all(clients.map(async (page,i)=>{
 const body={requestId:crypto.randomUUID(),revision:0,commands:[['enter',i?'Bike':'Car'],[30,1,0,0,0,0]]}
 const result=await call(page,body)
 console.log(result)
 assert.equal(result[0],200)
 assert.deepEqual(await call(page,body),result)
 assert.equal((await call(page,{...body,requestId:crypto.randomUUID()}))[0],409)
 assert.deepEqual(await call(page),result)
}))
await Promise.all(clients.map(async (page,i)=>{
 const [,peers]=await call(page,null,'/nearby')
 assert.equal(peers.length,1)
 assert.equal(peers[0].kind,i?'Car':'Bike')
}))
console.log('two sessions PASS')
await Promise.all(clients.map(async page=>{
 await page.getByRole('button',{name:'Pause',exact:true}).click()
 await page.getByText('Join city',{exact:false}).click()
 await page.getByText('Citizen garage',{exact:false}).waitFor()
 await page.getByRole('button',{name:'Enable audio'}).click()
 await page.getByRole('button',{name:'Resume',exact:true}).click()
 await page.waitForFunction(()=>JSON.parse(document.querySelector('canvas').dataset.stats).hud?.nearby===1,null,{timeout:60000})
 console.log('visible peer',await page.locator('canvas').first().getAttribute('data-stats'))
}))
}finally{await browser.close();await db.end()}
