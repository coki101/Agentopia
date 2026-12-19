import {probe} from './probe.mjs'
import {rpc,validMint} from './network.mjs'
import Fastify from 'fastify'
import {spawnSync} from 'node:child_process'
import chromium from '@sparticuz/chromium'
import puppeteer from 'puppeteer-core'
import {mkdirSync,writeFileSync,readFileSync} from 'node:fs'
import {genesis,advance} from './engine.mjs'
const out='visual-report'
mkdirSync(out,{recursive:true})
const report=[],errors=[]
try{console.log('MAINNET QA',JSON.stringify(await probe(rpc)))}catch(e){console.log('MAINNET QA failure',e.message)}
try{console.log('Mint check WSOL and non-mint',await validMint('So11111111111111111111111111111111111111112'),await validMint('11111111111111111111111111111111'))}catch(e){console.log('Mint QA failure',e.message)}
const audit=spawnSync('npm',['audit','--json'],{encoding:'utf8'})
try{console.log('Audit packages',Object.entries(JSON.parse(audit.stdout).vulnerabilities).map(([k,v])=>[k,v.severity,v.range].join(':')).join(' '))}catch{}
try{
 const {startMind,planFor,recall}=await import('./mind.mjs')
 await startMind()
 const demo=genesis(0);advance(demo,4)
 console.log('MiniLM QA',await planFor(demo.agents[0]),await recall(demo.agents[0],'What is your job?'))
}catch(e){console.log('MiniLM failure',e.message.slice(0,200))}
let browser
try{
const service=Fastify()
await service.register(import('@fastify/static'),{root:process.cwd()+'/dist'})
service.get('/app',(_,r)=>r.sendFile('index.html'))
browser=await puppeteer.launch({args:[...chromium.args,'--enable-unsafe-swiftshader'],executablePath:await chromium.executablePath(),headless:true,protocolTimeout:220000})
const p=await browser.newPage()
p.setDefaultTimeout(90000)
await p.evaluateOnNewDocument(()=>{localStorage.quality ||= 'BALANCED'})
const now=Math.floor(Date.now()/60000)
const w=genesis(now-7);advance(w,now)
p.on('pageerror',e=>{errors.push(e.message);console.log('Page error',e.message)})
p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,200))})
p.on('requestfailed',r=>console.log('request failed',r.url(),r.failure()?.errorText))
let testAccount=null
service.post('/access',async req=>{
 const {method}=req.body
 const value={getBalance:2000000000,getLatestBlockhash:{blockhash:'11111111111111111111111111111111'},getFeeForMessage:5000,simulateTransaction:{err:null},getAccountInfo:{executable:false,owner:'11111111111111111111111111111111',data:['','base64']}}[method]
 return {data:{value}}
})
service.post('/state',async()=>({...w,wallet:testAccount,me:{tag:'QA',credits:30,blocked:[]}}))
await service.listen({host:'127.0.0.1',port:4317})
const lint=spawnSync('node_modules/.bin/biome',['lint','src','--reporter=json','--max-diagnostics=200'],{encoding:'utf8',maxBuffer:8000000})
try{const diagnostics=JSON.parse(lint.stdout).diagnostics.filter(d=>d.severity==='error')
console.log('Lint details',JSON.stringify(diagnostics.map(d=>[d.location.path,d.category,d.message?.[0]?.content,d.location.start])))
writeFileSync(out+'/lint.json',JSON.stringify(diagnostics.map(d=>[d.location.path.file,d.category,d.location.span])))}catch{}
for(const path of ['/','/app']){
 const start=Date.now()
 await p.setViewport({width:1366,height:768})
 await p.goto('http://127.0.0.1:4317'+path,{timeout:200000})
 console.log('Route',p.url(),await p.evaluate(()=>document.body.innerText.slice(0,130)))
 await p.waitForSelector(path==='/'?'footer':'.world',{timeout:200000})
 console.log('Mounted',path)
 if(path==='/app'){
 await p.waitForSelector('.lenses button:first-child');await p.click('.lenses button:first-child')
 await p.waitForSelector('.panorama img')
 await p.evaluate(()=>document.querySelector('.panorama img').decode())
 }
 await p.evaluate(()=>document.getAnimations().filter(a=>a.playState==='running'&&a.effect.getTiming().iterations===1).forEach(a=>a.finish()))
 const ms=Date.now()-start
 for(const [width,height] of [[1920,1080],[1366,768],[2560,1440],[3840,2160],[2520,1080],[820,1180],[390,844]]){
 await p.setViewport({width,height})
 await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))))
 const file=(path==='/'?'home':'world')+width+'.jpg'
 if([1920,3840,390,1366].includes(width))await p.screenshot({path:out+'/'+file,type:'jpeg',quality:92,fullPage:true})
 const data=await p.evaluate(()=>({width:innerWidth,height:innerHeight,x:document.documentElement.scrollWidth-innerWidth,y:document.documentElement.scrollHeight-innerHeight,webgl:!!document.querySelector('canvas'),fps:document.querySelector('.city')?.dataset.fps}))
 report.push({path,ms,...data});console.log('QA',JSON.stringify(data))
 }
}
await p.setViewport({width:1366,height:768})
for(const i of [1,2,3,4,5,6,7,8,9,10,11,0]){
 await p.click('aside a[href="#'+i+'"]')
 await p.waitForSelector(i?'.view h2':'.deck',{timeout:60000})
 if([1,6,9].includes(i))await p.screenshot({path:out+'/section'+i+'.jpg',type:'jpeg',quality:90})
}
await p.click('.lenses button:nth-child(2)')
await p.waitForSelector('.city[data-fps]')
await p.screenshot({path:out+'/orbit.jpg',type:'jpeg',quality:92})
for(const [i,name] of ['walk','skycar','drone'].entries()){
 await p.click('.travel button:nth-child('+(i+1)+')')
 await p.waitForSelector('.cockpit output')
 await p.keyboard.down('w')
 if(i)await p.keyboard.down('e')
 await p.waitForFunction(i=>{const el=document.querySelector('.cockpit output');return +el.dataset.distance>.25&&(!i||+el.dataset.alt>(i===1?10:15))},{timeout:50000},i)
 await p.keyboard.up('w');await p.keyboard.up('e')
 console.log('Travel verified',name,await p.$eval('.cockpit output',el=>el.textContent))
 await p.screenshot({path:out+'/'+name+'.jpg',type:'jpeg',quality:90})
}
await p.keyboard.press('Escape')
await p.waitForSelector('.cockpit',{hidden:true})
await p.setViewport({width:390,height:844,hasTouch:true})
await p.waitForSelector('.travel button:first-child');await p.tap('.travel button:first-child')
await p.waitForSelector('.pad button[aria-label=Forward]')
const keyBox=await (await p.$('.pad button[aria-label=Forward]')).boundingBox()
await p.touchscreen.touchStart(keyBox.x+12,keyBox.y+12)
await p.waitForFunction(()=>Number(document.querySelector('.cockpit output').dataset.distance)>.1,{timeout:35000})
await p.touchscreen.touchEnd()
await p.screenshot({path:out+'/walk-mobile.jpg',type:'jpeg',quality:90})
console.log('Touch verified')
await p.tap('.leave')
await p.setViewport({width:1366,height:768,hasTouch:false})
await p.waitForSelector('.districts button:nth-child(3)')
await p.click('.districts button:nth-child(3)')
await p.waitForSelector('.districts button:nth-child(3).active')
await p.click('.actions a[href="#6"]')
await p.waitForSelector('.view select')
console.log('Navigation completed')
await p.goto('http://127.0.0.1:4317/app#5')
await p.waitForSelector('.pay')
await p.screenshot({path:out+'/economy.jpg',type:'jpeg',quality:92})
// Browser-only test doubles, no signature and no network submission.
const {Keypair}=await import('@solana/web3.js')
testAccount=Keypair.generate().publicKey.toString()
await p.reload()
await p.waitForSelector('.pay input[name=recipient]')
await p.evaluate(address=>{
 window.phantom={solana:{isPhantom:true,publicKey:address,signAndSendTransaction:async()=>{throw Object.assign(Error('rejected'),{code:4001})}}}
},testAccount)
await p.click('.pay button[aria-pressed]:nth-child(2)')
await p.waitForSelector('.pay .receive svg')
await p.click('.pay button[aria-pressed]:nth-child(1)')
const recipient=Keypair.generate().publicKey.toString()
for(const reason of ['Rejected by user','Submission uncertain']){
 await p.type('.pay input[name=recipient]',recipient)
 await p.type('.pay input[name=amount]','0.001')
 await p.click('.pay button[type=submit]')
 await p.waitForFunction(()=>document.querySelector('.pay').innerText.includes('Total 0.001005000'),{timeout:12000}).catch(async()=>{throw Error('Review failed '+await p.$eval('.pay [role=status]',e=>e.textContent))})
 await p.evaluate(()=>Array.from(document.querySelectorAll('.pay button')).find(b=>b.textContent.includes('approve')).click())
 await p.waitForFunction(reason=>document.querySelector('.pay').innerText.includes(reason),{timeout:10000},reason)
 await p.evaluate(()=>{window.phantom.solana.signAndSendTransaction=async()=>{throw Error('offline')}})
}
console.log('Wallet QA passed: receive QR, fee, reject and unknown')
testAccount=null
await p.evaluate(()=>{localStorage.quality='HIGH'})
await p.setViewport({width:1152,height:720})
await p.goto('http://127.0.0.1:4317/app')
await p.reload()
await p.waitForSelector('.city[data-fps]',{timeout:140000})
await p.screenshot({path:out+'/high.jpg',type:'jpeg',quality:92})
console.log('High completed')
}catch(e){console.log('QA failure',e.message);errors.push(e.message)}
finally{
 const html='<meta name="viewport" content="width=device-width"><style>body{background:#0b1522;color:white;font:16px system-ui;margin:2%}a{color:cyan}img{width:100%}pre{white-space:pre-wrap}</style><h1>Agentopia · Visual QA</h1><p>Chromium / isolated engine run / software graphics. Test data only. '+process.env.RENDER_GIT_COMMIT+'</p>'+['home','world'].map(k=>'<p>'+[1366,1920,3840,390].map(w=>'<a href="'+k+w+'.jpg">'+k+' '+w+'</a>').join(' · ')+'</p><img src="'+k+'1920.jpg">').join('')+'<pre>'+JSON.stringify({report,errors},null,2).replaceAll('<','&lt;')+'</pre>'
 writeFileSync(out+'/index.html',html)
 await browser?.close()
 process.exit(0)
}