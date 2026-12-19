import test from 'node:test'
import assert from 'node:assert/strict'
import {genesis,advance,review,agent} from '../../../engine.mjs'

test('JSON roundtrip preserves tick progression',()=>{
 const w=genesis(0)
 advance(w,7)
 const copy=JSON.parse(JSON.stringify(w))
 advance(w,22); advance(copy,22)
 assert.deepEqual(copy,w)
})
test('100 residents retain bounded memories and events',()=>{
 const w=genesis(0)
 while(w.agents.length<100) w.agents.push(agent('resident'+w.agents.length,0))
 advance(w,1440)
 assert.equal(w.events.length,120)
 assert.ok(w.agents.every(a=>a.memory.length===30 && a.energy>=0 && a.energy<=100))
})
test('premature review cannot release credits',()=>{
 const w=genesis(0)
 w.tasks.push({owner:'owner',phase:0,id:0})
 advance(w,2)
 assert.throws(()=>review(w,'owner',0))
 assert.equal(w.agents[0].credits,0)
})
test('public event history survives a minute with no new tick',()=>{
 const w=genesis(0)
 advance(w,5)
 const previous=JSON.stringify(w)
 advance(w,5)
 assert.equal(JSON.stringify(w),previous)
})
