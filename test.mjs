import test from 'node:test'
import assert from 'node:assert/strict'
import {genesis,advance,review} from './engine.mjs'
test('catch up, ownership and single payout',()=>{
 let w=genesis(0)
 w.tasks.push({id:0,owner:'a',phase:0})
 assert.throws(()=>review(w,'a',0))
 advance(w,10)
 assert.equal(w.tasks[0].phase,3)
 assert.throws(()=>review(w,'b',0))
 review(w,'a',0)
 assert.throws(()=>review(w,'a',0))
 assert.equal(w.agents[0].credits,5)
 let snapshot=JSON.stringify(w)
 advance(w,10)
 assert.equal(JSON.stringify(w),snapshot)
})
test('energy and retention',()=>{
 let w=genesis(0);advance(w,5000)
 assert.ok(w.agents.every(a=>a.energy>=0&&a.memory.length===30))
 assert.equal(w.events.length,120)
})