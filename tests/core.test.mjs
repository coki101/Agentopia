import {test} from 'node:test'
import assert from 'node:assert/strict'
import {brand,paths,legacyTarget,buyLink} from '../src/config/brand.mjs'
import {paging,isAuthority,requestBody,eligible} from '../core/shared.mjs'
import {registerWorld} from '../core/world.mjs'
import {registerNational,identifySession} from '../core/national.mjs'
import {gameScope} from '../core/game.mjs'
const source='00000000-0000-4000-8000-000000000001',destination='00000000-0000-4000-8000-000000000002',requestId='00000000-0000-4000-8000-000000000003'
const body={source,destination,requestId,amount:'4'}
const origin='https://test.invalid'
const req={headers:{origin,'x-world':'worldzero'},params:{id:'aureon'},body}
function handlers(me={id:'a',roles:[],memberships:['aureon']}){
 const routes={},calls=[]
 const app={get:(p,h)=>routes[p]=h,post:(p,h)=>routes[p]=h}
 const db=async(strings,...args)=>{calls.push(args);return [{transaction_id:requestId}]}
 const env={db,app,origin,identify:async()=>me}
 registerNational(env);registerWorld(env)
 return {routes,calls}
}
test('legacy deep links preserve query and fragment',()=>{
 for(let i=0;i<14;i++)assert.equal(legacyTarget('/app','?v=1','#'+i),paths.play+'?v=1#'+i)
 assert.equal(legacyTarget('/app','',''),null)
 assert.equal(legacyTarget('/app','','#14'),null)
})
test('unconfigured token actions are disabled independently',()=>{
 for(const t of Object.values(brand.tokens)){assert.equal(t.mint,'');assert.equal(buyLink(t),'')}
 assert.equal(buyLink({...brand.tokens.global,mint:'test',decimals:9,buy:'https://example.org'}),'')
})
test('only global assignment grants authority',()=>{
 assert.ok(isAuthority([{role_id:'world_owner',nation_id:null}]))
 for(const role_id of ['national_admin','founder','political_officer','world_admin','ai_agent'])assert.equal(isAuthority([{role_id,nation_id:'aureon'}]),false)
})
test('bounded pagination',()=>{
 assert.deepEqual(paging(),[20,0])
 for(const limit of ['-1','1.5','101',[],null])assert.throws(()=>paging({limit}),{statusCode:400})
})
test('transfer schema rejects ambiguous values and unauthorized fields',()=>{
 for(const amount of ['0','1.1',2,'1e4','-2','01'])assert.throws(()=>requestBody({...body,amount}),{statusCode:400})
 assert.throws(()=>requestBody({...body,nation_id:'other'}),{statusCode:400})
 assert.equal(requestBody(body).amount,'4')
})
test('unrelated fee classes never enter clearing',()=>{
 for(const kind of ['personal','internal','deposit','issuance'])assert.equal(eligible(kind,[{kind,active:true}]),false)
 assert.equal(eligible('citizen_trade',[{kind:'citizen_trade',active:false}]),false)
})
test('private authority page and API reject national founder before querying counts',async()=>{
 const {routes,calls}=handlers({roles:[{role_id:'founder',nation_id:'aureon'}]})
 for(const p of ['/authority','/api/v1/authority/overview'])await assert.rejects(routes[p](req),{statusCode:403})
 assert.equal(calls.length,0)
})
test('account and transfer checks deny another nation before storage access',async()=>{
 const {routes,calls}=handlers()
 for(const path of ['accounts','transfers'])await assert.rejects(routes['/api/v1/nations/:id/'+path]({...req,params:{id:'other'}}),{statusCode:403})
 assert.equal(calls.length,0)
})
test('only a matching application origin dispatches the virtual operation',async()=>{
 const {routes,calls}=handlers(),post=routes['/api/v1/nations/:id/transfers']
 await assert.rejects(post({...req,headers:{}}),{statusCode:403})
 assert.deepEqual(await post(req),{transaction_id:requestId,virtual:true})
 assert.deepEqual(calls,[['aureon','a',requestId,source,destination,'4',null]])
})
test('sensitive operations require a recent verified identity',async()=>{
 const auth=identifySession(async()=>[{address:'fixture',recent:false}],()=>null)
 await assert.rejects(auth(req,true),{statusCode:401})
 await assert.rejects(identifySession(async()=>[],()=>null)(req,false),{statusCode:401})
})
test('legacy session cannot select another game nation',()=>{
 let status
 gameScope({headers:{'x-nation':'test-b'}},{code(n){status=n;return this},send(){}},()=>assert.fail())
 assert.equal(status,403)
})
