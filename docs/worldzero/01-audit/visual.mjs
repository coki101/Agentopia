// Standalone visual test. Use only locally staged dependencies. No backend.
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
for(const p of ['engine.mjs','policy.mjs','amount.mjs','src/config/contract.mjs'])put(p,read(p))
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
put('index.html',read('index.html').replace('/src/main.tsx','/src/main').replace('<script','<link rel="stylesheet" href="/style.css"><script type="importmap">'+JSON.stringify({imports})+'</script><script'))
const hashes=Object.fromEntries([...files.keys()].sort().map(k=>[k,sha(files.get(k))]))
const out=process.env.QA_DIR||'qa-output'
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
  const k=['/','/app'].includes(p)?'/index.html':p
  if(!files.has(k)){issues.push(k);return route.abort()}
  const type={'.html':'text/html; charset=utf-8','.css':'text/css','.ttf':'font/ttf','.svg':'image/svg+xml','.png':'image/png'}[path.extname(k)]||'text/javascript; charset=utf-8'
  return route.fulfill({body:files.get(k),contentType:type})
 })
 for(const [width,height] of [[390,844],[768,1024],[1366,768],[1920,1080],[2560,1440],[3440,1440],[3840,2160]]){
  const page=await ctx.newPage()
  await page.setViewportSize({width,height})
  page.on('pageerror',e=>{issues.push(e.message);console.error(e.message)})
  page.on('console',m=>{if(m.type()==='error'){issues.push(m.text());console.error(m.text())}})
  await page.addInitScript(()=>{localStorage.quality='PERFORMANCE'})
  for(const mode of ['home','vista','orbit']){
   if(mode!=='orbit') await page.goto('https://audit.invalid/'+(mode==='home'?'':'app'))
   if(mode==='home')await page.waitForSelector('.ca-buy[href]')
   else{
    await page.waitForSelector('.city canvas',{state:'attached'})
    await page.locator('.lenses button').getByText(mode,{exact:false}).dispatchEvent('click')
    await page.waitForSelector(mode==='vista'?'.panorama img':'.city canvas')
   }
   await page.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].map(x=>x.decode()));await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))})
   const data=await page.evaluate(()=>{const d=document.documentElement,c=document.querySelector('.city canvas');return {dx:d.scrollWidth-innerWidth,dy:d.scrollHeight-innerHeight,canvas:c?[c.width,c.height]:null,active:document.querySelector('.lenses .active')?.textContent,ca:document.querySelector('code')?.textContent.length}})
   const id=width+'-'+mode
   await page.screenshot({path:out+'/'+id+'.jpg',quality:86,fullPage:mode==='home',timeout:90000})
   rows.push({width,height,mode,...data})
   console.log(id,JSON.stringify(data))
   fs.writeFileSync(out+'/results.json',JSON.stringify({rows,issues},null,2))
  }
  await page.close()
 }
 if(issues.length||rows.length!==21||rows.some(r=>r.dx||r.mode!=='home'&&r.active?.toLowerCase()!==r.mode))throw Error('Review results.json')
}finally{await browser.close()}
