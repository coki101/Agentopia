import test from 'node:test'
import assert from 'node:assert/strict'
import {capitalPlan} from '../core/city-plan.mjs'
import {indexCity,config,lod,profiles} from '../src/capital/spatial.mjs'
import {batch,construct,streetscape} from '../src/capital/architecture.mjs'
import {stream} from '../src/capital/sectors.mjs'
import * as T from 'three'

const plan=capitalPlan(),index=indexCity(plan)
test('city feature IDs and supply links are stable and scoped',()=>{
 assert.deepEqual(plan,capitalPlan())
 assert.equal(plan.districts.length,16)
 assert.equal(plan.buildings.length,144)
 for(const rows of Object.values(plan)){
  assert.equal(new Set(rows.map(r=>r.id)).size,rows.length)
  assert.ok(rows.every(o=>o.cityId==='aureon-city'&&o.nationId==='aureon'))
 }
 for(const b of plan.buildings){
  assert.ok(b.supplies.every(id=>plan.infrastructure.some(s=>s.id===id)))
  assert.equal(b.operational,false)
  assert.equal(index.cells.get(b.sector).lots.length,9)
 }
})
test('arrivals are clear, walls stop ground movement and air routes clear the skyline',()=>{
 assert.ok(index.blocked(505,2,0))
 for(const b of plan.buildings){
  assert.ok(!index.blocked(...b.interaction))
  if(b.type==='tower')assert.ok(index.blocked(...b.position))
  assert.ok(!index.blocked(b.position[0],260,b.position[2]))
 }
 assert.equal(plan.navigation.filter(o=>o.type==='street').length,26)
 assert.equal(plan.navigation.filter(o=>o.type==='landing').length,3)
})
test('both levels of geometry have valid vertices, UV and normals',()=>{
 for(const b of plan.buildings)for(const close of [true,false]){
  const p=batch({})
  construct(p,b,close);streetscape(p,b,close,true)
  const g=p.finish()
  assert.ok(g.children.length)
  for(const o of g.children){
   for(const a of ['position','uv','normal'])assert.ok(o.geometry.attributes[a].array.every(Number.isFinite))
   o.geometry.dispose()
  }
 }
})
test('cell eviction releases geometry, maintains registry and reconstitutes lots',()=>{
 const scene=new T.Scene(),s=stream(scene,{},index.cells,config('Mobile'))
 function settle(x,z,wide){
  for(let i=0;i<18;i++){const m=s.update(x,z,wide);if(!m.pending)return m}
  assert.fail('stream did not settle')
 }
 assert.equal(settle(0,0,true).loaded,16)
 let released=false
 s.active.get(15).group.children[0].geometry.addEventListener('dispose',()=>released=true)
 assert.ok(settle(-378,-378,false).loaded<16)
 assert.ok(released)
 assert.ok(settle(378,378,false).drops>0)
 assert.equal(s.active.get(15).level,2)
 assert.equal(index.cells.get(15).lots.length,9)
 for(const name in profiles)assert.equal(lod(10,false,config(name)),2)
})
