import test from 'node:test'
import assert from 'node:assert/strict'
import {capitalPlan} from '../core/city-plan.mjs'
import {replay,registerMobility} from '../core/mobility.mjs'
import {spawn,specs} from '../src/capital/mobility.mjs'
const data=capitalPlan(),start=()=>spawn(data.buildings.find(o=>o.type==='spire'))
const go=(n,f=0,s=0,u=0,flags=0)=>[n,f,s,u,flags,0]
test('running, crouch, jump and gravity',()=>{
 const s=start(),walk=replay(s,[go(60,1)],60)
 assert.ok(replay(s,[go(60,1,0,0,2)],60).x>walk.x)
 assert.ok(replay(s,[go(60,1,0,0,1)],60).x<walk.x)
 const air=replay(s,[go(12,0,0,0,4)],12)
 assert.ok(air.y>0)
 assert.equal(replay(air,[go(60)],60).y,0)
})
for(const k of Object.keys(specs))test(k+' / drive, brake, park, re-enter and retain energy',()=>{
 const s=start(),moving=replay(s,[['enter',k],go(65,1)],65)
 assert.ok(moving.x>s.x&&moving.charge<100)
 assert.throws(()=>replay(moving,[['exit','']],1))
 const parked=replay(moving,[go(80,0,0,0,8),['exit','']],80)
 assert.equal(parked.kind,'Foot')
 const resume=replay(parked,[['enter',k]],1)
 assert.equal(resume.charge,parked.park[k].charge)
 assert.equal(Object.keys(resume.park).length,0)
})
for(const k of ['Aircar','Drone','Cargo'])test(k+' / takeoff and landing',()=>{
 const up=replay(start(),[['enter',k],go(90,0,0,1)],90)
 assert.ok(up.y>10&&up.charge<100)
 assert.throws(()=>replay(up,[['exit','']],1))
 const land=replay(up,[go(220,0,0,-1)],220)
 assert.equal(land.y,0)
})
test('building, world border, sector and restricted airspace',()=>{
 const s=start();s.yaw=0
 const stop=replay(s,[go(240,1,0,0,2)],240)
 assert.ok(stop.z>s.z-10)
 const edge={...s,x:501,z:0,yaw:-Math.PI/2}
 assert.ok(replay(edge,[go(100,1)],100).x<504)
 assert.ok(replay({...edge,x:-1},[go(100,1)],100).x>0)
 assert.throws(()=>replay(spawn(data.buildings.find(b=>b.access==='restricted')),[['enter','Drone']],1))
})
test('reject forged positions, overspeed, duplicate boarding and malformed input',()=>{
 for(const commands of [[{x:1}],[go(20,1)],[go(1,Infinity)],[['enter','__proto__']],[['enter','Car'],['enter','Drone']]]){
  assert.throws(()=>replay(start(),commands,5))
 }
})
test('deny cross-site updates, wrong nation and foreign membership before SQL',async()=>{
 const app={get:(_,f)=>app.read=f,post:(_,f)=>app.write=f}
 registerMobility({app,identify:async()=>({memberships:['other']}),origin:'https://test'})
 await assert.rejects(app.read({headers:{}}),{statusCode:403})
 await assert.rejects(app.read({headers:{'x-nation':'other'}}),{statusCode:403})
 await assert.rejects(app.write({headers:{origin:'https://other'}}),{statusCode:403})
})

for(const kind of ['Drone','Cargo'])test(kind+' returns to launch and lands on an open route',()=>{
 const s=start()
 let flight=replay(s,[['enter',kind],go(120,1,0,1),go(1,0,0,0,16)],121)
 assert.equal(flight.returning,true)
 for(let i=0;i<60&&flight.returning;i++)flight=replay(flight,[go(60)],60)
 assert.equal(flight.returning,false)
 assert.equal(flight.y,0)
 assert.ok(Math.hypot(flight.x-s.x,flight.z-s.z)<=1)
})
