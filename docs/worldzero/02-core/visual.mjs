// Standalone visual test. Use only locally staged dependencies. No backend.
import config from '../../../vite.config.mjs'
import fs from 'node:fs'
import path from 'node:path'
import {createHash} from 'node:crypto'
import {createRequire} from 'node:module'
import ts from 'typescript'
import {chromium} from 'playwright'
import {advance,genesis} from '../../../engine.mjs'
const require=createRequire(import.meta.url)
const read=p=>fs.readFileSync(p,'utf8')
const sha=b=>createHash('sha256').update(b).digest('hex')
const files=new Map()
const put=(p,b)=>files.set('/'+p,b)
const world=genesis(0)
advance(world,7)
Object.assign(world,{me:{tag:'guest',credits:30,blocked:[]},wallet:null,modelState:'offline'})
for(const p of fs.readdirSync('public')){
 if(p.endsWith('.b64'))put(p.slice(0,-4),Buffer.from(read('public/'+p),'base64'))
 else if(/\.(png|svg|ttf)$/.test(p))put(p,fs.readFileSync('public/'+p))
}
for(const p of fs.readdirSync('vendor',{recursive:true}))if(p.endsWith('.js'))put('vendor/'+p.replaceAll('\\','/'),read('vendor/'+p))
for(const p of ['engine.mjs','policy.mjs','amount.mjs','src/config/brand.mjs','src/config/contract.mjs'])put(p,read(p))
for(const f of fs.readdirSync('src',{recursive:true}).sort()){
 if(!/\.tsx?$/.test(f))continue
 const p='src/'+f.replaceAll('\\','/')
 const result=ts.transpileModule(read(p),{fileName:p,reportDiagnostics:true,compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext,jsx:ts.JsxEmit.React}})
 if(result.diagnostics.length)throw Error('Transpile '+p)
 put(p.replace(/\.tsx?$/,''),result.outputText.replace(/^import ['"](?:@fontsource[^'"]+|\.\/style.css)['"];?$/gm,''))
}
let cjs='const modules={};function require(k){if(!(k in modules))throw Error(k);return modules[k]}\n'
for(const [id,pkg,base] of [['scheduler','scheduler','scheduler'],['react','react','react'],['react-dom','react-dom','react-dom'],['react-dom/client','react-dom','react-dom-client']]){
 const file=path.join(path.dirname(require.resolve(pkg)),'cjs',base+'.production.js')
 cjs+='(function(exports){'+read(file)+'\n})(modules['+JSON.stringify(id)+']={});\n'
}
put('react.js',cjs+'export default modules.react;export const {useState,useRef,useEffect}=modules.react;export const {createRoot}=modules["react-dom/client"];')
const imports={'react':'/react.js','react-dom/client':'/react.js','three':'/vendor/three.module.min.js','three/':'/vendor/','bs58':'/vendor/bs58.js','base-x':'/vendor/base-x.js'}
put('style.css','@font-face{font-family:"Manrope Variable";src:url(/Manrope.ttf);font-weight:200 800}@font-face{font-family:Cinzel;src:url(/Cinzel.ttf);font-weight:100 900}'+read('src/style.css'))
put('index.html',config.plugins[0].transformIndexHtml.handler(read('index.html')).replace('/src/main.tsx','/src/main').replace('<script','<link rel="stylesheet" href="/style.css"><script type="importmap">'+JSON.stringify({imports})+'</script><script'))
const hashes=Object.fromEntries([...files.keys()].sort().map(k=>[k,sha(files.get(k))]))
const out=process.env.QA_DIR||'qa-final'
fs.mkdirSync(out,{recursive:true})
fs.writeFileSync(out+'/manifest.json',JSON.stringify(hashes,null,2))
console.log('bundle',sha(JSON.stringify(hashes)))
if(process.argv.includes('--compile'))process.exit(0)
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const issues=[],rows=[]
try{
 console.log(browser.version())
 const ctx=await browser.newContext({serviceWorkers:'block',deviceScaleFactor:1})
 await ctx.route('**/*',route=>{
  const u=new URL(route.request().url()),p=u.pathname
  if(u.origin!=='https://audit.invalid'){issues.push(u.origin);return route.abort()}
  if(p==='/state')return route.fulfill({json:world})
  if(p==='/mint')return route.fulfill({json:true})
  const samples={"/api/v1/world":{"id":"worldzero","name":"WORLDZERO","ticker":"WZERO"},"/api/v1/nations":[{"id":"aureon","name":"AUREON","status":"active"}],"/api/v1/nations/aureon":{"id":"aureon","name":"AUREON","status":"active","agents":15,"citizens":1,"currencies":["AUR"]},"/api/v1/nations/aureon/cities":[{"id":"aureon-city","name":"Aureon City","capital":true}]}
  if(samples[p])return route.fulfill({json:samples[p]})
  const k=['/','/app','/world','/nations','/nations/aureon','/nations/aureon/play'].includes(p)?'/index.html':p
  if(!files.has(k)){issues.push(k);return route.abort()}
  const type={'.html':'text/html; charset=utf-8','.css':'text/css','.ttf':'font/ttf','.svg':'image/svg+xml','.png':'image/png'}[path.extname(k)]||'text/javascript; charset=utf-8'
  return route.fulfill({body:files.get(k),contentType:type})
 })
 for(const [width,height] of [[390,844],[768,1024],[1920,1080],[3840,2160]]){
  const page=await ctx.newPage()
  await page.setViewportSize({width,height})
  page.on('pageerror',e=>{issues.push(e.message);console.error(e.message)})
  page.on('console',m=>{if(m.type()==='error'){issues.push(m.text());console.error(m.text())}})
  await page.addInitScript(()=>{localStorage.quality='PERFORMANCE'})
  page.setDefaultTimeout(60000)
  const shot=async label=>{
   await page.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].map(x=>x.decode()))})
   const data=await page.evaluate(()=>({dx:document.documentElement.scrollWidth-innerWidth,dy:document.documentElement.scrollHeight-innerHeight,path:location.pathname}))
   console.log(width,label,JSON.stringify(data))
   if(data.dx)console.log(await page.evaluate(()=>[...document.querySelectorAll('body *')].filter(e=>e.getBoundingClientRect().right>innerWidth+1).slice(0,8).map(e=>[e.tagName,e.className,e.getBoundingClientRect().right])))
   rows.push({width,height,label,...data})
   await page.screenshot({path:out+'/'+width+'-'+label+'.jpg',quality:78,fullPage:true,timeout:90000})
  }
  await page.goto('https://audit.invalid/')
  await page.waitForSelector('.ca-buy:disabled')
  await shot('home')
  await page.locator('article .primary').click()
  await page.waitForSelector('.portalBody .primary')
  await shot('dashboard')
  await page.locator('.portalLinks a[href="/world"]').click()
  await page.waitForSelector('.atlas')
  await shot('map')
  await page.locator('.portalLinks a[href="/nations"]').click()
  await page.waitForSelector('.portalBody .btn')
  await shot('registry')
  await page.locator('.portalBody .btn').click()
  await page.waitForSelector('.portalBody .primary')
  await shot('aureon')
  await page.locator('.portalBody .primary').click()
  await page.waitForSelector('.city canvas',{state:'attached'})
  await page.waitForSelector('.districts')
  await shot('play')
  await page.locator('.command header a[href="/nations/aureon"]').first().click()
  await page.waitForURL('**/nations/aureon')
  await page.waitForSelector('.portalBody .primary');console.log('return OK');await page.goto('https://audit.invalid/app?from=legacy#2',{waitUntil:'commit'})
  await page.waitForURL(url=>url.pathname==='/nations/aureon/play'&&url.search==='?from=legacy'&&url.hash==='#2')
  await page.waitForSelector('.module2');console.log('legacy OK')
  await page.close()
  fs.writeFileSync(out+'/results.json',JSON.stringify({rows,issues},null,2))
 }
 if(issues.length||rows.length!==24||rows.some(r=>r.dx))throw Error('Review results.json')
}finally{await browser.close()}
