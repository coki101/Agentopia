// Disposable browser fixtures only. Do not copy to public or contact a DEX/RPC.
import {createServer} from 'vite'
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import bs58 from 'bs58'
const server=await createServer({server:{host:'127.0.0.1',port:0,hmr:false,open:false}})
let browser
try{
 await server.listen()
 const root=server.resolvedUrls.local[0]
 const mints={global:bs58.encode(new Uint8Array(32).fill(42)),national:bs58.encode(new Uint8Array(32).fill(47))}
 browser=await chromium.launch({channel:process.env.QA_CHANNEL})
 const page=await browser.newPage()
 page.setDefaultTimeout(25000)
 await page.addInitScript(()=>{
  Object.defineProperty(navigator,'clipboard',{value:{writeText:async text=>{window.copied=text}}})
 })
 let mismatch=false
 await page.route('**/*',async r=>{
  const u=new URL(r.request().url())
  if(u.origin!==new URL(root).origin)return r.abort()
  if(u.pathname==='/src/config/brand.mjs'){
   const response=await r.fetch()
   const body=(await response.text())+'\nfor(const [k,mint] of Object.entries('+JSON.stringify(mints)+'))Object.assign(brand.tokens[k],{mint,decimals:6,buy:"jupiter"});'
   return r.fulfill({response,body})
  }
  if(u.pathname==='/api/v1/atlas')return r.fulfill({json:{nations:0,citizens:0,currencies:0,activity:'0',territories:[]}})
  if(u.pathname==='/mint'){
   const mint=mints[u.searchParams.get('currency')]
   assert.equal(u.searchParams.get('expected'),mint)
   assert.equal(u.searchParams.get('decimals'),'6')
   return r.fulfill({json:{mint:mismatch?mints.national:mint,verified:true,buy:'https://jup.ag/swap/SOL-'+mint}})
  }
  return r.continue()
 })
 await page.goto(root)
 for(const [kind,mint] of Object.entries(mints)){
  const token=page.locator('.token.'+kind)
  await token.locator('button').first().click()
  assert.equal(await token.locator('code').textContent(),mint)
  assert.equal(await page.evaluate(()=>window.copied),mint)
  assert.equal(await token.locator('a').getAttribute('href'),'https://jup.ag/swap/SOL-'+mint)
 }
 mismatch=true
 await page.reload()
 await page.locator('.token.global').getByText('Unverified').waitFor()
 assert.equal(await page.locator('.token.global button:disabled').count(),2)
 assert.equal(await page.locator('.token.global a').count(),0)
 console.log('PASS: full addresses, isolated copy, approved URLs, stale mint blocked')
}finally{await browser?.close();await server.close()}
