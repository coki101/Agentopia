import Fastify from 'fastify'
import postgres from 'postgres'
import {randomBytes,createHash} from 'node:crypto'
import {install} from './core/install.mjs'
import {assertGame} from './core/game.mjs'
import {brand,paths,buyLink} from './src/config/brand.mjs'
import bs58 from 'bs58'
import {agent,advance,genesis,review,jobs} from './engine.mjs'
import {hash,token,check,prompt} from './identity.mjs'
const app=Fastify({bodyLimit:4096,trustProxy:(_address,hop)=>hop===0})
const db=postgres(process.env.DATABASE_URL!,{max:4})
const minute=()=>Math.floor(Date.now()/60000)
await assertGame(db)
// The static wildcard serves many chunks per page. Keep API and page quotas independent of it.
const staticRoute=(req:import('fastify').FastifyRequest)=>req.routeOptions.url==='/*'
await app.register(import('@fastify/rate-limit'),{
 max:req=>staticRoute(req)?600:100,timeWindow:60000,
 keyGenerator:req=>(staticRoute(req)?'static:':'app:')+req.ip
})
await app.register(import('@fastify/static'),{root:process.cwd()+'/dist',index:false})
app.addHook('onSend',async(req,res,payload)=>{
 const hashed=staticRoute(req)&&req.url.startsWith('/assets/')&&res.statusCode===200
 res.header('X-Content-Type-Options','nosniff').header('X-Frame-Options','DENY').header('Cache-Control',hashed?'public,max-age=31536000,immutable':'no-store')
 return payload
})
for(const url of Object.values(paths).filter(url=>url!==paths.authority)) app.get(url,(_,r)=>r.sendFile('index.html'))
app.get('/health',async()=>{await assertGame(db);return {ok:true}})
import {MAINNET,rpc,validMint} from './network.mjs'
app.get('/mint',async req=>{
 const key=(req.query as {currency?:string})?.currency??'global'
 if(key!=='global'&&key!=='national')return false
 const project=brand.tokens[key]
 const {expected,decimals}=req.query as {expected?:string,decimals?:string}
 if(expected!==undefined&&(expected!==project.mint||decimals!==String(project.decimals)))return false
 if(!project.mint||project.network!=='mainnet-beta'||!Number.isInteger(project.decimals))return false
 try{
 if(bs58.decode(project.mint).length!==32)return false
 const verified=await validMint(project.mint,project.decimals)
 if(expected===undefined||!verified)return verified
 return {mint:project.mint,verified,buy:buyLink(project)}
 }catch{return false}
})
async function change(fn){
 return db.begin(async sql=>{
 const [{state:w}]=await sql`select state from genesis where id=1 for update`
 const tick=w.tick
 advance(w,minute())
 const result=fn(w)
 if(tick!==w.tick||result?.dirty)await sql`update genesis set state=${sql.json(w)} where id=1`
 return result
 })
}
setInterval(()=>change(()=>({})).catch(()=>console.error('World tick failed')),60000).unref()
const origin=process.env.RENDER_EXTERNAL_URL||'http://localhost:3000'
const authCookie=(value,ttl)=>'identity='+value+'; Path=/; HttpOnly; SameSite=Strict; Max-Age='+ttl+(process.env.RENDER?'; Secure':'')
const session=req=>hash(req.headers.cookie?.match(/(?:^|; )identity=([a-f0-9]{64})/)?.[1]||'')
async function account(req){
 const [row]=await db`select address from access_tokens where digest=${session(req)} and challenge is null and expires>now()`
 return row?.address
}
import {startMind,ready,planFor,recall} from './mind.mjs'
install(app,db,session,origin)
const paid=process.env.ALLOW_PAID_AI==='true'
const secret=paid&&(process.env.OPENAI_API_KEY||process.env.NEON_AI_GATEWAY_TOKEN)
const aiURL=process.env.OPENAI_API_KEY?'https://api.openai.com/v1':process.env.NEON_AI_GATEWAY_BASE_URL+'/openai/v1'
let model=process.env.AI_MODEL
let enabled=!!(paid&&secret&&model&&process.env.OPENAI_API_KEY)
const gateway=process.env.NEON_AI_GATEWAY_BASE_URL
let modelState=enabled?'checking':'unconfigured'
async function checkModels(){
 if(!gateway||!secret||process.env.OPENAI_API_KEY)return
 try{
 const resp=await fetch(gateway+'/v1/models',{headers:{authorization:'Bearer '+secret},signal:AbortSignal.timeout(8000)})
 const catalog=await resp.json()
 const models=Array.isArray(catalog.data)?catalog.data:[]
 const supported=[process.env.AI_MODEL,'gpt-5-nano','gpt-4.1-mini','gpt-4.1-nano','gpt-oss-20b']
 const selected=supported.map(id=>models.find(m=>m.id===id&&m.enabled===true)).find(Boolean)
 enabled=!!selected
 if(enabled)model=selected.id
 console.log('Catalog HTTP',resp.status,'count',models.length,'OpenAI',models.filter(m=>/^gpt/.test(m.id)).map(m=>m.id).join(',').slice(0,200))
 modelState=enabled?'ready':!resp.ok?'HTTP '+resp.status:models.find(m=>m.unavailable_reason)?.unavailable_reason||'model unavailable'
 }catch{enabled=false;modelState='offline'}
 console.log('Gateway availability:',modelState)
}
async function generate(instructions,input,max){
 const unified=!process.env.OPENAI_API_KEY
 const url=unified?gateway+'/v1/chat/completions':aiURL+'/responses'
 const payload=unified?{model,messages:[{role:'system',content:instructions},{role:'user',content:input}],max_tokens:max}:{model,instructions,input,max_output_tokens:max,store:false}
 const resp=await fetch(url,{method:'POST',headers:{Authorization:'Bearer '+secret,'Content-Type':'application/json'},body:JSON.stringify(payload),signal:AbortSignal.timeout(25000)})
 if(!resp.ok){console.warn('Gateway inference status',resp.status);return ''}
 const result=await resp.json()
 return (unified?result.choices?.[0]?.message?.content:result.output?.flatMap(x=>x.content||[]).find(x=>x.type==='output_text')?.text)||''
}
let running=false
async function neuralCycle(){
 if(running)return
 running=true
 try{
 await startMind()
 const [{state}]=await db`select state from genesis where id=1`
 const index=minute()%state.agents.length
 const decision=await planFor(state.agents[index])
 await change(w=>{
 const agent=w.agents[index]
 if(!agent||agent.nextAction)return {dirty:false}
 agent.nextAction=decision
 agent.nextSource='MiniLM'
 return {dirty:true}
 })
 console.log('MiniLM plan',index,decision)
 }finally{running=false}
}
const runMind=()=>neuralCycle().catch(()=>console.warn('Neural planner unavailable'))
if(process.env.WZ_LOCAL_TEST!=='1'){runMind();setInterval(runMind,60000).unref()}
app.get('/intelligence',async()=>({neural:ready(),provider:enabled,paidAllowed:paid}))
async function schedule(){
 await checkModels()
 if(!enabled)return
 const slot=Math.floor(minute()/120)
 const result=await db`insert into planner_slots values(${slot}) on conflict do nothing returning slot`
 if(!result.length)return
 const id=slot%12
 const [{state}]=await db`select state from genesis where id=1`
 const a=state.agents[id]
 const decision=(await generate(prompt(a,jobs[a.job]),'Energy '+a.energy+'. Pick a useful next action. Output only work, rest or social.',256)).trim().toLowerCase()
 if(!['work','rest','social'].includes(decision)){console.log('Planner unavailable');return}
 await change(w=>{if(w.agents[id].nextAction)return {dirty:false};w.agents[id].nextAction=decision;return {dirty:true}})
 console.log('Cloud plan accepted',id,decision)
}
const planTick=()=>schedule().catch(()=>console.warn('Planner unavailable'))
if(process.env.WZ_LOCAL_TEST!=='1'){planTick();setInterval(planTick,900000).unref()}
app.post('/access',{config:{rateLimit:{max:20,timeWindow:60000}}},async(req,res)=>{
 if(req.headers.origin!==origin||req.headers['x-world']!=='genesis')return res.code(403).send({})
 const {op,address,signature,id,message}=req.body as any
 const deny=(code=400)=>res.code(code).send({error:'Request unavailable'})
 if(op==='recall'){
 if(!ready()||!Number.isInteger(id)||typeof message!=='string'||!message.trim()||message.length>300)return deny()
 const [{state}]=await db`select state from genesis where id=1`
 if(!state.agents[id])return deny()
 return {answer:await recall(state.agents[id],message)}
 }
 if(op==='logout'){
 await db`delete from access_tokens where digest=${session(req)}`
 res.header('Set-Cookie',authCookie('',0));return {ok:true}
 }
 if(op==='challenge'){
 if(typeof address!=='string'||! /^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(address)||bs58.decode(address).length!==32)return deny()
 const nonce=token()
 const challenge=origin+' wants you to sign in to '+brand.world+'.\nSolana account: '+address+'\nAuthentication only. No transaction or token approval.\nNonce: '+nonce+'\nExpires: '+new Date(Date.now()+120000).toISOString()
 await db`delete from access_tokens where expires<=now() or digest=${session(req)}`
 await db`insert into access_tokens values(${hash(nonce)},${address},${challenge},now()+interval '2 minutes')`
 res.header('Set-Cookie',authCookie(nonce,120));return {challenge}
 }
 if(op==='verify'){
 const [row]=await db`delete from access_tokens where digest=${session(req)} and challenge is not null and expires>now() returning *`
 if(!row||row.address!==address||typeof signature!=='string'||!check(bs58.decode(address),Buffer.from(signature,'base64'),row.challenge))return deny(401)
 const key=token()
 await db`insert into access_tokens values(${hash(key)},${address},null,now()+interval '2 hours')`
 res.header('Set-Cookie',authCookie(key,7200));return {address}
 }
 const wallet=await account(req)
 if(!wallet)return deny(401)
 if(op==='network'){
 try{
 if(await rpc('getGenesisHash')!==MAINNET)return deny(503)
 const {method,params}=req.body as any
 if(!['getLatestBlockhash','getFeeForMessage','getBalance','getAccountInfo','getSignatureStatuses','simulateTransaction'].includes(method)||!Array.isArray(params)||JSON.stringify(params).length>1200)return deny()
 const data=await rpc(method,params)
 if(!data)return deny(503)
 return {data}
 }catch{return deny(503)}
 }
 if(op==='portfolio'){
 try{
 if(await rpc('getGenesisHash')!==MAINNET)return deny(503)
 const [balance,recent]=await Promise.all([rpc('getBalance',[wallet]),rpc('getSignaturesForAddress',[wallet,{limit:5}])])
 if(!balance)return deny(503)
 return {address:wallet,sol:balance.value/1e9,recent:recent?.map(x=>({signature:x.signature,failed:!!x.err}))??null}
 }catch{return deny(503)}
 }
 if((op==='ask'||op==='plan')&&enabled&&Number.isInteger(id)&&typeof message==='string'&&message.trim()&&message.length<=300){
 const [{state}]=await db`select state from genesis where id=1`
 const a=state.agents[id];if(!a)return deny()
 const plan=op==='plan'
 if(plan&&(!a.creator||a.creator!==hash('wallet:'+wallet).slice(0,10)||a.nextAction))return deny(403)
 const [budget]=await db`insert into ai_usage values(current_date,1) on conflict(day) do update set calls=ai_usage.calls+1 where ai_usage.calls<50 returning calls`
 if(!budget)return deny(429)
 try{
 const answer=await generate(prompt(a,jobs[a.job]),plan?'Choose the next action based on your memories and energy '+a.energy+'. Output one word only: work, rest or social.':message,384)
 if(answer&&plan){
 const decision=answer.trim().toLowerCase()
 if(!['work','rest','social'].includes(decision))return deny(422)
 const result=await change(world=>{
 const target=world.agents[id]
 if(target.nextAction||target.creator!==a.creator)return {dirty:false}
 target.nextAction=decision
 return {dirty:true}
 })
 if(!result.dirty)return deny(409)
 return {answer:'Next cycle · '+decision}
 }
 if(answer)return {answer}
 }catch{}
 return deny(503)
 }
 return deny()
})
app.post('/state',async(req,res)=>{
 if(req.headers['x-world']!=='genesis'||req.headers['sec-fetch-site']==='cross-site')return res.code(403).send({})
 let key=req.headers.cookie?.match(/(?:^|; )genesis=([a-f0-9]{64})(?:;|$)/)?.[1]
 if(!key){
 key=randomBytes(32).toString('hex')
 res.header('Set-Cookie','genesis='+key+'; HttpOnly; SameSite=Strict; Path=/; Max-Age=2592000'+(process.env.RENDER?'; Secure':''))
 }
 const wallet=await account(req)
 const user=wallet?hash('wallet:'+wallet):createHash('sha256').update(key).digest('hex')
 const tag=user.slice(0,10)
 const {op,id,name,job,trait,goal,color,message}=req.body as any
 const valid=(s,n)=>typeof s==='string'&&s.trim()&&s.length<=n
 try{return await change(w=>{
 let me=w.users[user]||{credits:30,tag,blocked:[]}
 let a=Number.isInteger(id)?w.agents[id]:null
 if(op){
 if(op==='create'&&w.agents.length<100&&valid(name,24)&&valid(trait,50)&&valid(goal,90)&&Number.isInteger(job)&&jobs[job]&&/^#[a-f0-9]{6}$/i.test(color)&&!w.agents.some(x=>x.name.toLowerCase()===name.trim().toLowerCase())){
 w.agents.push({...agent(name.trim(),job,color,goal,trait),creator:tag})
 }else if(op==='order'&&a&&me.credits>=5&&w.tasks.length<1000){
 me.credits-=5;w.tasks.push({owner:user,id,phase:0,at:Date.now()})
 }else if(op==='review'&&Number.isInteger(id))review(w,user,id)
 else if(op==='say'&&valid(message,300)){
 w.chat.unshift({from:tag,message,at:Date.now()})
 if(a)w.chat.unshift({from:a.name,bot:true,message:a.trait+' · My goal is '+a.goal+'. Latest memory: '+(a.memory[0]||'Just arrived.'),at:Date.now()})
 w.chat=w.chat.slice(0,100)
 }else if(op==='block'&&w.chat.some(m=>!m.bot&&m.from===name)&&name!==tag)me.blocked=[...new Set([...me.blocked,name])]
 else if(op==='report'&&Number.isInteger(id)&&w.chat.some(m=>m.at===id))w.reports=[w.chat.find(m=>m.at===id),...w.reports.slice(0,199)]
 else throw Error()
 w.users[user]=me
 }
 return {nation:'aureon',wallet,neural:ready(),modelState,enabled,dirty:!!op,me,tick:w.tick,agents:w.agents,events:w.events,chat:w.chat.filter(m=>!me.blocked.includes(m.from)),tasks:w.tasks.map(({owner,...t})=>({...t,mine:owner===user}))}
 })}catch(e){if(e.code)throw e;return res.code(400).send({error:'Action unavailable. Check name, balance or task status.'})}
})
await app.listen({port:Number(process.env.PORT||3000),host:process.env.WZ_LOCAL_TEST==='1'?'127.0.0.1':'0.0.0.0'})

