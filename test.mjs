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
import {isMintAddress} from './src/config/contract.mjs'
import {test as caTest} from 'node:test'
import caAssert from 'node:assert/strict'
caTest('contract validation requires a complete 32-byte base58 address',()=>{
 caAssert.equal(isMintAddress('11111111111111111111111111111111'),true) // format only; not a mint
 caAssert.equal(isMintAddress(''),false)
 caAssert.equal(isMintAddress('111111111111111111111111111111111'),false)
 caAssert.equal(isMintAddress('0OIl-invalid'),false)
})


import {generateKeyPairSync,sign} from 'node:crypto'
import {check} from './identity.mjs'
test('Ed25519 binds account and exact challenge',()=>{
 const keys=generateKeyPairSync('ed25519')
 const pk=keys.publicKey.export({format:'der',type:'spki'}).subarray(-32)
 const sig=sign(null,Buffer.from('nonce1'),keys.privateKey)
 assert.ok(check(pk,sig,'nonce1'))
 assert.ok(!check(pk,sig,'nonce2'))
 assert.ok(!check(pk.subarray(1),sig,'nonce1'))
})
test('plans run once and cannot bypass exhaustion',()=>{
 const w=genesis(0),a=w.agents[0]
 a.nextAction='rest';advance(w,1)
 assert.equal(a.energy,100);assert.equal(a.nextAction,undefined)
 a.energy=5;a.nextAction='work';advance(w,2)
 assert.equal(a.energy,100);assert.equal(a.xp,0)
 a.nextAction="work";advance(w,3);assert.equal(a.xp,1)
})
test('adaptive policy persists one reward per cycle',()=>{
 const w=genesis(0);advance(w,120)
 for(const a of w.agents)assert.equal(Object.values(a.policy).flat().reduce((s,r)=>s+r.n,0),120)
})
import {lamports,sol} from './amount.mjs'
test('SOL exactness and invalid payments',()=>{
 assert.equal(lamports('0.000000001'),1)
 assert.equal(sol(lamports('0.099999999')+1),'0.100000000')
 for(const v of ['-2','1e2','0','0.0000000001','1,1','Infinity'])assert.throws(()=>lamports(v))
})
test('unsigned SOL transfer has exactly one instruction and the reviewed recipient',async()=>{
 const {PublicKey,Transaction,SystemProgram,SystemInstruction}=await import('@solana/web3.js')
 const from=new PublicKey(Buffer.alloc(32,1)),to=new PublicKey(Buffer.alloc(32,2))
 const tx=new Transaction({feePayer:from,recentBlockhash:new PublicKey(Buffer.alloc(32,3)).toString()}).add(SystemProgram.transfer({fromPubkey:from,toPubkey:to,lamports:lamports('0.01')}))
 const decoded=Transaction.from(tx.serialize({requireAllSignatures:false,verifySignatures:false}))
 assert.equal(decoded.instructions.length,1)
 const ix=SystemInstruction.decodeTransfer(decoded.instructions[0])
 assert.ok(ix.fromPubkey.equals(from)&&ix.toPubkey.equals(to))
 assert.equal(ix.lamports,10000000n)
 assert.equal(decoded.signature,null)
})
import {MAINNET} from './network.mjs'
test('full RPC network identity instead of shortened CAIP reference',()=>{
 assert.equal(MAINNET.length,44)
})
test('server neural action expires after one cycle',()=>{
 const w=genesis(0),a=w.agents[0]
 a.nextAction='work';a.nextSource='MiniLM'
 advance(w,1)
 assert.match(a.memory[0],/MiniLM/)
 advance(w,2)
 assert.doesNotMatch(a.memory[0],/MiniLM/)
})

import {spawn,move,vehicles} from './motion.mjs'
test('walk stops before a building and turns, altitude is bounded for both aircraft',()=>{
 for(const mode of vehicles){
 const s=spawn(mode)
 for(let j=0;j<70;j++)move(s,new Set(['KeyW']),.1,[[-5,0]],[30])
 assert.ok(s.z>12&&s.z<16)
 for(let j=0;j<120;j++)move(s,new Set(['KeyE','KeyD']),.1,[],[])
 assert.equal(s.y,mode==='Walk'?0:42)
 assert.ok(s.yaw>0)
 for(let j=0;j<120;j++)move(s,new Set(['KeyQ']),.1,[],[])
 assert.equal(s.y,mode==='Walk'?0:mode==='Drone'?5.7:6)
 }
})
test('speed boost cannot exit city',()=>{
 const s=spawn('Skycar')
 for(let j=0;j<90;j++)move(s,new Set(['Shift','KeyW']),.15,[],[])
 assert.ok(s.z<-37&&Math.hypot(s.x,s.z)<39)
})
test('pedestrian stops at tree trunks',()=>{
 const s=spawn('Walk')
 for(let i=0;i<30;i++)move(s,new Set(['KeyW']),.1,[],[],[[-5,14,.4]])
 assert.ok(s.z>=14.4&&s.z<14.5)
})
