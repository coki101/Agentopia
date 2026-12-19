import {nation,paging,deny,isAuthority} from './shared.mjs'
export function registerWorld({app,db,identify}){
 const base='/api/v1'
 app.get(base+'/atlas',async()=>{
  const [snapshot]=await db`select
   (select count(*)::int from wz.nations where world_id='worldzero') as nations,
   (select count(distinct m.user_id)::int from wz.citizenships m join wz.nations n on n.id=m.nation_id where n.world_id='worldzero' and m.active and not exists(select 1 from wz.role_assignments a where a.user_id=m.user_id and a.nation_id=m.nation_id and a.role_id='ai_agent')) as citizens,
   (select count(*)::int from wz.currencies where world_id='worldzero' and scope<>'legacy') as currencies,
   (select count(*)::text from wz.ledger_transactions t join wz.nations n on n.id=t.nation_id where n.world_id='worldzero' and t.reversal_of is null and not exists(select 1 from wz.ledger_transactions r where r.reversal_of=t.id)) as activity,
   coalesce((select jsonb_agg(jsonb_build_object('id',n.id,'name',n.name,'capital',c.name,'flag',g.flag,'lon',g.longitude,'lat',g.latitude,'boundary',g.boundary,
   'agents',(select count(*) from wz.residents where nation_id=n.id),
   'currency',(select string_agg(u.ticker,', ' order by u.ticker) from wz.nation_currencies l join wz.currencies u on u.id=l.currency_id where l.nation_id=n.id and u.scope='nation')) order by n.id)
   from wz.nations n join wz.territories g on g.nation_id=n.id left join wz.cities c on c.nation_id=n.id and c.capital
   where n.world_id='worldzero' and n.status='active'),'[]'::jsonb) as territories`
  return snapshot
 })
 app.get(base+'/world',async()=>{
  const [row]=await db`select w.id,w.name,c.ticker from wz.worlds w join wz.currencies c on c.world_id=w.id and c.id='global' where w.id='worldzero'`
  return row||deny(503)
 })
 app.get(base+'/nations',async req=>{
  const [limit,offset]=paging(req.query)
  return db`select id,name,status from wz.nations where world_id='worldzero' order by id limit ${limit} offset ${offset}`
 })
 app.get(base+'/nations/:id',async req=>{
  const id=nation(req)
  const [row]=await db`select n.id,n.name,n.status,
    (select count(*)::int from wz.residents where nation_id=n.id) as agents,
    (select count(*)::int from wz.citizenships where nation_id=n.id and active) as citizens,
    (select array_agg(c.ticker order by c.ticker) from wz.nation_currencies l join wz.currencies c on c.id=l.currency_id where l.nation_id=n.id and c.scope='nation') as currencies
    from wz.nations n where n.id=${id} and n.world_id='worldzero'`
  return row||deny(404)
 })
 app.get(base+'/nations/:id/cities',async req=>{
  const [limit,offset]=paging(req.query)
  return db`select id,name,capital from wz.cities where nation_id=${nation(req)} order by id limit ${limit} offset ${offset}`
 })
 app.get(base+'/currencies',async req=>{
  const [limit,offset]=paging(req.query)
  return db`select id,ticker,scope from wz.currencies where world_id='worldzero' order by id limit ${limit} offset ${offset}`
 })
 const authority=async req=>{
  const me=await identify(req,true)
  if(!isAuthority(me.roles))deny(403)
 }
 app.get('/authority',async(req,reply)=>{await authority(req);return reply.sendFile('index.html')})
 app.get(base+'/authority/overview',async req=>{
  await authority(req)
  const [counts]=await db`select count(*)::int as nations,(select count(*)::int from wz.fee_policies where active) as active_policies from wz.nations where world_id='worldzero'`
  return counts
 })
}
