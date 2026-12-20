// For an explicitly prepared disposable PostgreSQL fixture only.
// No provisioning or production credentials are accepted here.
import postgres from 'postgres'
import assert from 'node:assert/strict'
import {randomUUID} from 'node:crypto'
assert.equal(process.env.WZ_FIXTURE_ACK,'disposable-test-only')
assert.ok(process.env.WZ_FIXTURE_URL && process.env.WZ_FIXTURE_URL!==process.env.DATABASE_URL)
const clients=[0,1].map(()=>postgres(process.env.WZ_FIXTURE_URL,{max:1}))
const key=randomUUID(),a='00000000-0000-4000-8000-000000000001',b='00000000-0000-4000-8000-000000000002'
try{
 const [row]=await clients[0]`select balance::text as units from wz.accounts where id=${a} and nation_id='test-a' and owner_id='alice'`
 assert.equal(row?.units,'100')
 const post=(sql,id,n)=>sql`select wz.post('test-a','alice',${id},${a},${b},${n}::bigint) as tx`
 const result=await Promise.all(clients.map(sql=>post(sql,key,30)))
 assert.equal(result[0][0].tx,result[1][0].tx)
 const attempts=await Promise.allSettled(clients.map(sql=>post(sql,randomUUID(),50)))
 assert.equal(attempts.filter(x=>x.status==='fulfilled').length,1)
 assert.equal(attempts.find(x=>x.status==='rejected').reason.code,'23514')
 const [balance]=await clients[0]`select balance::text as units from wz.accounts where id=${a}`
 assert.equal(balance.units,'20')
 console.log('Concurrent retry, debit limit and balance passed')
}finally{await Promise.all(clients.map(sql=>sql.end()))}
