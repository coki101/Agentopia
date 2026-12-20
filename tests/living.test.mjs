import test from 'node:test'
import assert from 'node:assert/strict'
import {worldClock,weather,traffic,transit,eventAt,available,pedestrians} from '../src/capital/living.mjs'
import {layout,catalogue,clear} from '../src/capital/interiors.mjs'
import {capitalPlan} from '../core/city-plan.mjs'
const data=capitalPlan(),sites=catalogue(data.buildings)
test('virtual calendar rolls over after 120 minutes',()=>{
 assert.equal(worldClock(0,7200000).day,2)
 assert.equal(worldClock(0,3600000).daylight,1)
 assert.equal(worldClock(0,0).daylight,0)
})
test('weather reproducible on reconnect, all six states and continuous rain',()=>{
 const hours=Array.from({length:500},(_,i)=>weather(i*3600+900,8319))
 assert.equal(new Set(hours.map(w=>w.name)).size,6)
 assert.deepEqual(hours[3],weather(11700,8319))
 for(let i=1;i<500;i++)assert.equal(weather(i*3600,8319).rain,hours[i-1].rain)
})
test('events recover without replaying elapsed ticks',()=>{
 assert.equal(eventAt(10800).start,eventAt(10799).end)
 assert.equal(eventAt(10800*20000+1).id,20000)
})
test('entrance and furniture collisions, public hours, restricted factory',()=>{
 assert.equal(sites.length,14)
 for(const site of sites){
  const f=layout(site.plan)
  assert.ok(clear(f,0,5.1));assert.ok(!clear(f,8,2))
  for(const item of f)assert.ok(!clear(f,item.x,item.z))
 }
 assert.ok(!available(sites[4],12));assert.ok(!available(sites[1],23))
 assert.ok(available(sites[12],0))
})
test('traffic signal clearance, lane spacing and flight corridors',()=>{
 for(let t=0;t<40;t+=.25){
  const r=traffic(t,data.navigation,eventAt(13000))
  assert.equal(r.air.length,6)
  assert.ok(r.air.every(o=>o.y>=260))
  if(t===9)assert.equal(r.signal,'All stop')
  for(const c of r.cars)assert.ok(Math.abs(c.x)<=504&&Math.abs(c.z)<=504)
 }
})
test('bus dock and return travel are continuous',()=>{
 for(let i=0;i<6;i++){
  const t=i*36
  assert.ok(transit(t).docked);assert.ok(!transit(t+13).docked)
  assert.ok(Math.abs(transit(t+35.999).x-transit(t+36).x)<.001)
 }
})
test('walkers use public lots and shift routines',()=>{
 const a=pedestrians(0,8,data.buildings),b=pedestrians(9,12,data.buildings)
 assert.equal(a.length,new Set(a.map(p=>p.id)).size)
 assert.ok(a.every(p=>p.purpose==='Transit'));assert.ok(b.every(p=>p.purpose==='Work'))
 assert.ok(b.some((p,i)=>p.x!==a[i].x))
})
