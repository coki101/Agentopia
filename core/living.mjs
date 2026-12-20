import {capitalPlan} from './city-plan.mjs'
import {deny} from './shared.mjs'
import {catalogue} from '../src/capital/interiors.mjs'
import {route,weather,worldClock,transit,eventAt,available,stops} from '../src/capital/living.mjs'
const sites=catalogue(capitalPlan().buildings)
const capacity=12
export async function clock(sql){
 const [row]=await sql`select extract(epoch from clock_timestamp())*1000 as ms,extract(epoch from epoch)*1000 as origin,rate,seed
 from wz.world_clock c join wz.nations n on n.id=c.nation_id and n.status='active'
 where c.nation_id='aureon' and c.city_id='aureon-city'`
 if(!row)deny(503)
 const now=Number(row.ms),epoch=Number(row.origin),t=(now-epoch)/1000
 const local=worldClock(epoch,now,row.rate)
 return {t,epoch,now,rate:row.rate,local,weather:weather(local.seconds,row.seed),event:eventAt(local.seconds),bus:transit(t)}
}
async function checkpoint(sql,s){
 const tick=Math.floor(s.t/60)
 const state={weather:s.weather,local:s.local,bus:s.bus,event:s.event}
 const changed=await sql`insert into wz.simulation_checkpoints values ('aureon','aureon-city',${tick},${sql.json(state)})
 on conflict(nation_id,city_id) do update set tick=excluded.tick,state=excluded.state
 where wz.simulation_checkpoints.tick<excluded.tick returning tick`
 if(changed.length){
  // Replay only the current and previous event after downtime.
  for(const event of [eventAt(Math.max(0,s.event.start-1)),s.event]){
   await sql`insert into wz.world_events values ('aureon','aureon-city',${event.id},${sql.json(event)}) on conflict do nothing`
  }
 }
}
async function riders(sql,leg){
 const [r]=await sql`select count(*)::int as seats from wz.transit_services where nation_id='aureon' and city_id='aureon-city' and leg=${leg}`
 return r.seats
}
// A ride is committed once. On reconnect the first read settles it at the next stop.
export async function rideState(sql,id,row){
 const [ride]=await sql`select leg from wz.transit_services where nation_id='aureon' and city_id='aureon-city' and user_id=${id}`
 if(!ride)return null
 const {bus}=await clock(sql),leg=Number(ride.leg)
 if(bus.leg<=leg)return {leg,eta:bus.eta}
 const [x,z]=stops[(leg+1)%stops.length]
 const snapshot={...row.snapshot,x,z:z-10,v:0,vy:0,speed:0}
 await sql`update wz.mobility_sessions set snapshot=${sql.json(snapshot)},revision=revision+1,updated_at=now(),last_request=null where nation_id='aureon' and city_id='aureon-city' and user_id=${id}`
 await sql`delete from wz.transit_services where nation_id='aureon' and city_id='aureon-city' and user_id=${id}`
 row.snapshot=snapshot;row.revision++
 return null
}
export function registerLiving({app,db,identify,origin}){
 function scope(req){
  if(req.headers['x-nation']&&req.headers['x-nation']!=='aureon'||Object.keys(req.query||{}).length)deny(400)
 }
 app.get(route,async(req,res)=>{
  scope(req);res.header('Cache-Control','no-store')
  return db.begin(async sql=>{
   const s=await clock(sql)
   const [prior]=await sql`select tick from wz.simulation_checkpoints where nation_id='aureon' and city_id='aureon-city'`
   if(!prior||Number(prior.tick)<Math.floor(s.t/60))await checkpoint(sql,s)
   return {...s,capacity,seats:await riders(sql,s.bus.leg),sites:sites.map(site=>({...site,open:available(site,s.local.hour)}))}
  })
 })
 app.get(route+'/interiors/:building',async(req,res)=>{
  scope(req);res.header('Cache-Control','no-store')
  const site=sites.find(s=>s.id===req.params.building)
  if(!site)deny(404)
  if(!available(site,(await clock(db)).local.hour))deny(403)
  return site
 })
 app.post(route+'/board',async req=>{
  scope(req)
  if(req.headers.origin!==origin||req.headers['x-world']!=='worldzero'||req.headers['sec-fetch-site']==='cross-site')deny(403)
  const {id,memberships}=await identify(req,false)
  if(!memberships.includes('aureon'))deny(403)
  const {leg,revision}=req.body||{}
  if(!Number.isSafeInteger(leg)||!Number.isSafeInteger(revision)||Object.keys(req.body).length!==2)deny(400)
  return db.begin(async sql=>{
   await sql`select pg_advisory_xact_lock(8306001)`
   const [row]=await sql`select m.snapshot,m.revision from wz.mobility_sessions m join wz.citizenships c using(nation_id,user_id)
    where m.nation_id='aureon' and m.city_id='aureon-city' and m.user_id=${id} and c.active for update of m,c`
   if(!row)deny(403)
   const current=await rideState(sql,id,row)
   if(current){if(current.leg===leg)return current;deny(409)}
   const {bus}=await clock(sql),p=row.snapshot
   if(leg!==bus.leg||!bus.docked||row.revision!==revision||p.kind!=='Foot'||p.y!==0||Math.hypot(p.x-bus.x,p.z-bus.z+10)>5)deny(409)
   if(await riders(sql,leg)>=capacity)deny(409)
   await sql`insert into wz.transit_services(nation_id,city_id,user_id,leg) values('aureon','aureon-city',${id},${leg})`
   return {leg,eta:bus.eta}
  })
 })
}
