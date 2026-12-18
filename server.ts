import Fastify from 'fastify'
import postgres from 'postgres'
import {randomBytes,createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
import bs58 from 'bs58'
import {project} from './src/config/project'
import {agent,advance,genesis,review,jobs} from './engine.mjs'
const app=Fastify({bodyLimit:4096,trustProxy:1})
const db=postgres(process.env.DATABASE_URL!,{max:4})
const minute=()=>Math.floor(Date.now()/60000)
await db.unsafe(readFileSync('schema.sql','utf8'))
await db`insert into genesis values(1,${db.json(genesis(minute()))}) on conflict do nothing`
await app.register(import('@fastify/rate-limit'),{max:100,timeWindow:60000})
await app.register(import('@fastify/static'),{root:process.cwd()+'/dist',index:false})
app.addHook('onSend',async(req,res,payload)=>{
 res.header('X-Content-Type-Options','nosniff').header('X-Frame-Options','DENY').header('Cache-Control','no-store')
 return payload
})
for(const url of ['/','/app']) app.get(url,(_,r)=>r.sendFile('index.html'))
app.get('/health',async()=>{await db`select 1`;return {ok:true}})
async function rpc(method,params=[]){
 const r=await fetch(process.env.SOLANA_RPC||'https://api.mainnet-beta.solana.com',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({jsonrpc:'2.0',id:1,method,params}),signal:AbortSignal.timeout(6000)})
 return (await r.json()).result
}
app.get('/mint',async()=>{
 try{
 if(bs58.decode(project.mint).length!==32)return false
 if(await rpc('getGenesisHash')!=='5eykt4UsFv8P8NJdTREpY1vzqKqZKvdp')return false
 const a=(await rpc('getAccountInfo',[project.mint,{encoding:'jsonParsed'}])).value
 return ['spl-token','spl-token-2022'].includes(a.data.program)&&a.data.parsed.type==='mint'&&a.data.parsed.info.isInitialized===true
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
app.post('/state',async(req,res)=>{
 if(req.headers['x-world']!=='genesis'||req.headers['sec-fetch-site']==='cross-site')return res.code(403).send({})
 let key=req.headers.cookie?.match(/(?:^|; )genesis=([a-f0-9]{64})(?:;|$)/)?.[1]
 if(!key){
 key=randomBytes(32).toString('hex')
 res.header('Set-Cookie','genesis='+key+'; HttpOnly; SameSite=Strict; Path=/; Max-Age=2592000'+(process.env.RENDER?'; Secure':''))
 }
 const user=createHash('sha256').update(key).digest('hex')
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
 return {dirty:!!op,me,tick:w.tick,agents:w.agents,events:w.events,chat:w.chat.filter(m=>!me.blocked.includes(m.from)),tasks:w.tasks.map(({owner,...t})=>({...t,mine:owner===user}))}
 })}catch(e){if(e.code)throw e;return res.code(400).send({error:'Action unavailable. Check name, balance or task status.'})}
})
await app.listen({port:Number(process.env.PORT||3000),host:'0.0.0.0'})
