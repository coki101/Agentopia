import {deny,paging} from './shared.mjs'
// Only public map attributes may be read. Keep private operational records separate.
export function registerCapital({app,db}){
 const base='/api/v1/cities/:city'
 const identifier=value=>typeof value==='string'&&/^[a-z][a-z0-9-]{0,63}$/.test(value)
 function scope(req){
  const id=req.query.nationId
  if(!identifier(id)||!identifier(req.params.city))deny(400)
  if(id!=='aureon'||req.params.city!=='aureon-city')deny(404)
  return id
 }
 for(const kind of ['districts','buildings','infrastructure','navigation']){
  app.get(base+'/'+kind,async req=>{
   const country=scope(req),[limit,offset]=paging(req.query)
   const rows=await db`select f.body from wz.city_features f join wz.nations n on n.id=f.nation_id and n.status='active'
    where f.nation_id=${country} and f.city_id=${req.params.city} and f.kind=${kind}
    order by f.id limit ${limit} offset ${offset}`
   return rows.map(r=>r.body)
  })
 }
 app.get(base+'/buildings/:building',async req=>{
  const country=scope(req)
  if(!identifier(req.params.building))deny(400)
  const [row]=await db`select f.body from wz.city_features f join wz.nations n on n.id=f.nation_id and n.status='active'
   where f.kind='buildings' and f.nation_id=${country} and f.city_id=${req.params.city} and f.id=${req.params.building}`
  return row?.body||deny(404)
 })
}
