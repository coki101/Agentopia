import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {validTerritory,countryAtUV,xLink} from '../src/landing/geography.mjs'
import {brand,buyLink} from '../src/config/brand.mjs'
const sql=readFileSync('db/004-atlas.sql','utf8')
const boundary=JSON.parse(sql.match(/'(\[\[.*?\]\])'/)[1])
const nation={id:'aureon',name:'Aureon',lon:7,lat:9,boundary}
test('Aureon is pickable at its persisted location and distant space is unassigned',()=>{
 assert.ok(validTerritory(nation))
 assert.equal(countryAtUV([nation],187/360,99/180),'aureon')
 assert.equal(countryAtUV([nation],.09,.92),null)
})
test('reject invalid latitudes, shapes and unsafe ids',()=>{
 for(const bad of [{lon:181},{lat:NaN},{id:'../test'},{boundary:[]},{boundary:[null,null,null]}])assert.equal(validTerritory({...nation,...bad}),false)
})
test('only X profile URLs',()=>{
 assert.equal(xLink('https://x.com/Example'),'https://x.com/Example')
 for(const url of ['https://x.com.evil.example','https://x.com/abc/status','javascript:alert(1)',''])assert.equal(xLink(url),'')
})
test('missing official contracts fail closed and buy destination must match',()=>{
 for(const token of Object.values(brand.tokens))assert.equal(buyLink({...token,mint:''}),'')
 const t={network:'mainnet-beta',mint:'example',decimals:6,buy:'https://jup.ag/swap/SOL-example'}
 assert.equal(buyLink(t),t.buy)
 for(const buy of [t.buy+'?to=x',t.buy+'2',t.buy.replace('jup.ag','jup.ag.example')])assert.equal(buyLink({...t,buy}),'')
})
test('binary glTF headers, lengths and version',()=>{
 for(const name of ['aureon','worldzero']){
  const b=readFileSync('public/orbit/'+name+'.glb')
  assert.equal(b.toString('ascii',0,4),'glTF')
  assert.equal(b.readUInt32LE(4),2)
  assert.equal(b.readUInt32LE(8),b.length)
 }
})
