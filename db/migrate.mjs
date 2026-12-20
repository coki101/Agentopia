import {capitalPlan} from '../core/city-plan.mjs'
import postgres from 'postgres'
import {readFileSync} from 'node:fs'
import {brand} from '../src/config/brand.mjs'
import assert from 'node:assert/strict'
const mode=process.argv[2]
assert.ok(['--rehearse','--apply'].includes(mode),'Choose --rehearse or --apply')
assert.ok(process.env.WZ_MIGRATION_URL,'Dedicated target required')
if(mode==='--apply')assert.equal(process.env.WZ_APPROVAL,'apply-reviewed-schema')
const rollback=new Error('Rollback rehearsal')
const db=postgres(process.env.WZ_MIGRATION_URL,{max:1})
const read=file=>readFileSync(new URL(file,import.meta.url),'utf8')
try{
 await db.begin(async sql=>{
  await sql`select pg_advisory_xact_lock(8200302)`
  await sql`select set_config('wz.brand',${JSON.stringify(brand)},true)`
  const [before]=await sql`select state from public.genesis where id=1 for update`
  assert.ok(before,'Existing genesis row required')
  for(let i=0;i<(mode==='--apply'?1:2);i++){
   for(const name of ['001-schema','002-ledger','003-seed','004-atlas','005-city','006-mobility','007-living'])await sql.unsafe(read(name+'.sql')).simple()
   for(const [kind,features] of Object.entries(capitalPlan())){
    await sql`insert into wz.city_features(nation_id,city_id,kind,id,body)
      select item->>'nationId',item->>'cityId',${kind},item->>'id',item from jsonb_array_elements(${sql.json(features)}::jsonb) item
      on conflict do nothing`
    const [count]=await sql`select count(*) as n from wz.city_features
      where nation_id='aureon' and city_id='aureon-city' and kind=${kind}`
    assert.ok(Number(count.n)>=features.length)
   }
   const [r]=await sql.unsafe(read('verify.sql'))
   assert.equal(Number(r.agents),before.state.agents.length)
   assert.equal(Number(r.citizenships)>=Object.keys(before.state.users).length,true)
   assert.ok(r.same_agents&&r.same_users)
   const [after]=await sql`select state from public.genesis where id=1`
   assert.deepEqual(after.state,before.state)
   console.log(r)
  }
  if(mode==='--rehearse'){
   await sql.unsafe(read('fixtures.sql')).simple()
   throw rollback
  }
 })
} catch(e){if(e!==rollback)throw e;console.log('Rehearsal passed and rolled back')}
finally{await db.end()}


