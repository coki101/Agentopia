import {rideState} from './living.mjs'
import {randomBytes,createHmac} from 'node:crypto'
import {deny} from './shared.mjs'
import {capitalPlan} from './city-plan.mjs'
import {indexCity} from '../src/capital/spatial.mjs'
import {board,exit,geometry,motion,recover,spawn} from '../src/capital/mobility.mjs'
const data=capitalPlan(),blocked=geometry(data,indexCity(data))
const initial=()=>spawn(data.buildings.find(b=>b.type==='spire'))
export function replay(snapshot,commands,budget){
 if(!Array.isArray(commands)||!commands.length||commands.length>110)deny(400)
 const s=structuredClone(snapshot)
 for(const cmd of commands){
  if(!Array.isArray(cmd))deny(400)
  const [n,f,r,u,flags,turn]=cmd
  if(typeof n==='string'){
   if(cmd.length!==2||typeof f!=='string')deny(400)
   const ok=n==='enter'?board(s,f,blocked):n==='exit'?exit(s,blocked):n==='recover'?recover(s,f,blocked):false
   if(!ok)deny(409)
   continue
  }
  if(cmd.length!==6||!Number.isInteger(n)||n<1||n>240||![f,r,u,turn].every(v=>Number.isFinite(v)&&Math.abs(v)<=1)||
   Math.abs(turn)>.15||!Number.isInteger(flags)||flags<0||flags>31)deny(400)
  budget-=n
  if(budget<0)deny(429)
  motion(s,cmd,blocked)
 }
 return s
}
export function registerMobility({app,db,identify,origin}){
 const path='/api/v1/nations/aureon/cities/aureon-city/mobility'
 async function owner(req){
  if(req.headers['x-nation']&&req.headers['x-nation']!=='aureon')deny(403)
  const me=await identify(req,false)
  if(!me.memberships.includes('aureon'))deny(403)
  return me.id
 }
 const secret=randomBytes(32)
 app.get(path+'/nearby',async req=>{
  const id=await owner(req)
  const rows=await db`select b.user_id,b.snapshot from wz.mobility_sessions a join wz.mobility_sessions b
   on a.nation_id=b.nation_id and a.city_id=b.city_id and b.user_id<>a.user_id
   join wz.citizenships c on c.nation_id=b.nation_id and c.user_id=b.user_id and c.active
   join wz.nations n on n.id=a.nation_id and n.status='active'
   where a.nation_id='aureon' and a.city_id='aureon-city' and a.user_id=${id}
   and not exists(select 1 from wz.transit_services t where t.user_id=b.user_id and t.nation_id=b.nation_id and t.city_id=b.city_id)
   and b.updated_at>clock_timestamp()-interval '10 seconds' and a.updated_at>clock_timestamp()-interval '10 seconds'
   and abs((a.snapshot->>'x')::float-(b.snapshot->>'x')::float)<150
   and abs((a.snapshot->>'z')::float-(b.snapshot->>'z')::float)<150
   order by b.updated_at desc limit 8`
  return rows.map(({user_id,snapshot:{x,y,z,yaw,kind,v}})=>({
   id:createHmac('sha256',secret).update(user_id).digest('hex').slice(0,20),x,y,z,yaw,kind,v
  }))
 })
 app.get(path,async req=>{
  const id=await owner(req)
  return db.begin(async sql=>{
   const [row]=await sql`select snapshot,revision from wz.mobility_sessions where user_id=${id} and nation_id='aureon' and city_id='aureon-city' for update`
   if(!row)return {snapshot:initial(),revision:0}
   const riding=await rideState(sql,id,row)
   return riding?{...row,riding}:row
  })
 })
 app.post(path,async req=>{
  if(req.headers.origin!==origin||req.headers['x-world']!=='worldzero'||req.headers['sec-fetch-site']==='cross-site')deny(403)
  const id=await owner(req),{revision,requestId,commands}=req.body||{}
  if(!Number.isSafeInteger(revision)||typeof requestId!=='string'||!/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/.test(requestId))deny(400)
  return db.begin(async sql=>{
   const [active]=await sql`select 1 from wz.citizenships c join wz.nations n on n.id=c.nation_id where c.user_id=${id} and c.nation_id='aureon' and c.active and n.status='active' for share`
   if(!active)deny(403)
   await sql`insert into wz.mobility_sessions(nation_id,city_id,user_id,snapshot) values('aureon','aureon-city',${id},${sql.json(initial())}) on conflict do nothing`
   const [row]=await sql`select *,extract(epoch from clock_timestamp()-updated_at) as elapsed from wz.mobility_sessions where nation_id='aureon' and city_id='aureon-city' and user_id=${id} for update`
   if(await rideState(sql,id,row))deny(409)
   if(row.last_request===requestId)return {snapshot:row.snapshot,revision:row.revision}
   if(row.revision!==revision)deny(409)
   if(row.revision&&row.elapsed<.35)deny(429)
   const snapshot=replay(row.snapshot,commands,row.revision?Math.min(240,Math.floor(row.elapsed*60)):240)
   const [result]=await sql`update wz.mobility_sessions set revision=revision+1,last_request=${requestId},updated_at=clock_timestamp(),snapshot=${sql.json(snapshot)}
    where nation_id='aureon' and city_id='aureon-city' and user_id=${id} returning snapshot,revision`
   return result
  })
 })
}
