// Exercises the original route callbacks offline. SQL here is a scoped in-memory double.
import {brand} from '../../../src/config/brand.mjs'
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {generateKeyPairSync,sign,randomBytes,createHash} from 'node:crypto'
import bs58 from 'bs58'
import ts from 'typescript'
import * as engine from '../../../engine.mjs'
import * as identity from '../../../identity.mjs'
const source=readFileSync(new URL('../../../server.ts',import.meta.url),'utf8')
function section(start,end){
 const a=source.indexOf(start),b=source.indexOf(end,a)
 assert.ok(a>=0&&b>a)
 return source.slice(a,b)
}
const code=section('const origin=', 'import {startMind')+section("app.post('/access'",'await app.listen')
const js=ts.transpileModule(code,{compilerOptions:{target:ts.ScriptTarget.ES2022}}).outputText
const origin='https://audit.invalid'
function fixture(){
 const routes={},sessions=new Map(),w=engine.genesis(0)
 const db=async(strings,...args)=>{
  const sql=strings.join('?')
  if(sql.startsWith('insert into access_tokens')){
   sessions.set(args[0],{address:args[1],challenge:args[2]??null});return []
  }
  if(sql.startsWith('delete from access_tokens')){
   const row=sessions.get(args[0])
   if(sql.includes('returning')&&!row?.challenge)return []
   sessions.delete(args[0]);return row?[row]:[]
  }
  if(sql.startsWith('select address from access_tokens')){
   const row=sessions.get(args[0]);return row&&!row.challenge?[row]:[]
  }
  throw Error('Unexpected query')
 }
 const scope={brand,app:{post:(route,...args)=>routes[route]=args.at(-1)},db,process:{env:{RENDER:true,RENDER_EXTERNAL_URL:origin}},Buffer,bs58,randomBytes,createHash,...identity,...engine,change:async fn=>fn(w),ready:()=>false,modelState:'offline',enabled:false,fetch:()=>{throw Error('Network disabled')}}
 // Execute only the reviewed handler slices in this pinned checkout, never remote input.
 new Function(...Object.keys(scope),js)(...Object.values(scope))
 const req=async(path,body,cookie='',extra={})=>{
  const result={status:200},reply={code(n){result.status=n;return this},send(v){return v},header(k,v){result.cookie=v}}
  result.data=await routes[path]({headers:{cookie,origin,'x-world':'genesis',...extra},body},reply)
  return result
 }
 return {req,w}
}
test('access requires the expected application origin',async()=>{
 const {req}=fixture()
 assert.equal((await req('/access',{op:'logout'},'',{origin:'https://other.invalid'})).status,403)
})
test('state requires the client header and refuses cross-site requests',async()=>{
 const {req}=fixture()
 for(const h of [{'x-world':''},{'sec-fetch-site':'cross-site'}])assert.equal((await req('/state',{},'',h)).status,403)
})
test('anonymous session has production cookie flags and no portfolio rights',async()=>{
 const {req}=fixture()
 const r=await req('/state',{})
 assert.match(r.cookie,/HttpOnly; SameSite=Strict; Path=\/; Max-Age=2592000; Secure/)
 assert.equal((await req('/access',{op:'portfolio'},r.cookie.split(';')[0])).status,401)
})
test('local challenge is consumed once and logout revokes the resulting session',async()=>{
 const {req}=fixture(),{privateKey,publicKey}=generateKeyPairSync('ed25519')
 const address=bs58.encode(publicKey.export({format:'der',type:'spki'}).subarray(-32))
 const challenge=await req('/access',{op:'challenge',address})
 assert.match(challenge.cookie,/HttpOnly; SameSite=Strict; Max-Age=120; Secure/)
 const signature=sign(null,Buffer.from(challenge.data.challenge),privateKey).toString('base64')
 const verify=()=>req('/access',{op:'verify',address,signature},challenge.cookie.split(';')[0])
 const ok=await verify()
 assert.equal(ok.status,200)
 assert.match(ok.cookie,/HttpOnly; SameSite=Strict; Max-Age=7200; Secure/)
 assert.equal((await verify()).status,401)
 const c=ok.cookie.split(';')[0]
 assert.equal((await req('/state',{},c)).data.wallet,address)
 await req('/access',{op:'logout'},c)
 assert.equal((await req('/state',{},c)).data.wallet,undefined)
})
test('order isolates owners, hides owner key and pays exactly once',async()=>{
 const {req,w}=fixture(),a='genesis='+identity.token(),b='genesis='+identity.token()
 const r=await req('/state',{op:'order',id:0},a)
 assert.equal(r.data.me.credits,25)
 assert.equal(r.data.tasks[0].mine,true)
 assert.equal(Object.hasOwn(r.data.tasks[0],'owner'),false)
 engine.advance(w,3)
 const body={op:'review',id:0}
 assert.equal((await req('/state',body,b)).status,400)
 assert.equal((await req('/state',body,a)).status,200)
 assert.equal((await req('/state',body,a)).status,400)
 assert.equal(w.agents[0].credits,5)
})
test('credits never go below zero when guest reaches budget',async()=>{
 const {req,w}=fixture(),cookie='genesis='+identity.token()
 const order=()=>req('/state',{op:'order',id:0},cookie)
 for(let i=0;i<6;i++)assert.equal((await order()).status,200)
 assert.equal((await order()).status,400)
 assert.equal(w.tasks.length,6)
 assert.equal((await req('/state',{},cookie)).data.me.credits,0)
})
test('chat rejects an empty or overlong message before persistence',async()=>{
 const {req,w}=fixture()
 for(const message of ['  ','a'.repeat(301)])assert.equal((await req('/state',{op:'say',message})).status,400)
 assert.equal(w.chat.length,0)
})
test('invalid creation does not change resident count',async()=>{
 const {req,w}=fixture()
 const r=await req('/state',{op:'create',name:'Iris',job:1,goal:'research',trait:'calm',color:'#123456'})
 assert.equal(r.status,400)
 assert.equal(w.agents.length,12)
})
