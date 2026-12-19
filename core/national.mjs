import {nation,paging,requestBody,deny,walletId} from './shared.mjs'
export function registerNational({app,db,identify,origin}){
 const base='/api/v1/nations/:id'
 app.get('/api/v1/me',async req=>{
  const {memberships,roles}=await identify(req,false)
  return {memberships,roles}
 })
 async function signed(req){
  if(req.headers.origin!==origin||req.headers['x-world']!=='worldzero'||req.headers['sec-fetch-site']==='cross-site')deny(403)
  return identify(req,true)
 }
 app.post(base+'/citizenship',async req=>{
  const id=nation(req),me=await signed(req)
  if(id!=='aureon'||Object.keys(req.body||{}).length)deny(400)
  return db.begin(async sql=>{
   const [country]=await sql`select id from wz.nations where id=${id} and status='active' for share`
   if(!country)deny(403)
   await sql`insert into wz.users(id) values(${me.id}) on conflict do nothing`
   await sql`insert into wz.citizenships(nation_id,user_id) values(${id},${me.id}) on conflict do nothing`
   const [c]=await sql`select active from wz.citizenships where nation_id=${id} and user_id=${me.id} for update`
   if(!c?.active)deny(403)
   await sql`insert into wz.role_assignments(user_id,role_id,nation_id) values(${me.id},'citizen',${id}) on conflict do nothing`
   await sql`insert into wz.accounts(nation_id,currency_id,kind,owner_id)
    select ${id},'aureon-unit','citizen',${me.id} where not exists(
     select 1 from wz.accounts where nation_id=${id} and owner_id=${me.id} and kind='citizen' and currency_id='aureon-unit')`
   return {nation:id,active:true}
  })
 })
 app.get(base+'/accounts',async req=>{
  const [limit,offset]=paging(req.query),id=nation(req),me=await identify(req,false)
  if(!me.memberships.includes(id))deny(403)
  return db`select a.id,a.kind,a.balance::text as units,c.ticker,true as virtual from wz.accounts a
    join wz.currencies c on c.id=a.currency_id join wz.citizenships m on m.nation_id=a.nation_id and m.user_id=a.owner_id
    where a.nation_id=${id} and a.owner_id=${me.id} and m.active and a.kind in ('citizen','founder_profit')
    order by a.id limit ${limit} offset ${offset}`
 })
 app.post(base+'/transfers',async req=>{
  const id=nation(req),me=await signed(req)
  if(!me.memberships.includes(id))deny(403)
  const t=requestBody(req.body)
  const [row]=await db`select wz.post(${id},${me.id},${t.requestId},${t.source},${t.destination},${t.amount}::bigint,${t.reversalOf}) as transaction_id`
  return {...row,virtual:true}
 })
}
export function identifySession(db,session){
 return async(req,fresh)=>{
  const [auth]=await db`select address,expires>now()+interval '115 minutes' as recent from access_tokens where digest=${session(req)} and challenge is null and expires>now()`
  if(!auth||fresh&&!auth.recent)deny(401)
  const id=walletId(auth.address)
  const memberships=(await db`select nation_id from wz.citizenships where user_id=${id} and active`).map(r=>r.nation_id)
  const roles=(await db`select nation_id,role_id from wz.role_assignments where user_id=${id}`).filter(r=>r.nation_id===null||memberships.includes(r.nation_id))
  return {id,memberships,roles}
 }
}