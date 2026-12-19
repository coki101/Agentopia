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
await p.evaluateOnNewDocument(()=>{localStorage.quality='BALANCED'})
const now=Math.floor(Date.now()/60000)
const w=genesis(now-7);advance(w,now)
p.on('pageerror',e=>{errors.push(e.message);console.log('Page error',e.message)})
p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,200))})
p.on('requestfailed',r=>console.log('request failed',r.url(),r.failure()?.errorText))
service.post('/state',async()=>({...w,me:{tag:'QA',credits:30,blocked:[]}}))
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
 await p.click('.lenses button:first-child')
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
}
await p.click('.lenses button:nth-child(2)')
await p.waitForSelector('.city[data-fps]')
await p.screenshot({path:out+'/orbit.jpg',type:'jpeg',quality:92})
await p.click('.districts button:nth-child(3)')
await p.waitForSelector('.districts button:nth-child(3).active')
await p.click('.actions a[href="#6"]')
await p.waitForSelector('.view select')
console.log('Navigation completed')
await p.goto('http://127.0.0.1:4317/app#5')
await p.waitForSelector('.pay')
await p.screenshot({path:out+'/economy.jpg',type:'jpeg',quality:92})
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