import {Skyline} from './Skyline'
import React,{useState,useEffect} from 'react'
import {jobs,zones} from '../engine.mjs'
import {Icon} from './Genesis'
export function Directory({w,select,selected,i}){
 const [query,update]=useState('')
 return <><input placeholder="Filter by agent or profession" value={query} onChange={e=>update(e.target.value)}/><div className="directory">{w.agents.map((a,k)=>(a.name+' '+jobs[a.job]).toLowerCase().includes(query.toLowerCase())&&<button type="button" className={selected===k?'active':''} key={a.name} onClick={()=>select(k)}><Icon n={i===4?4:1}/><meter min="0" max="100" value={a.energy} title={a.energy+"% energy"}/><strong>{a.name}</strong><small>{jobs[a.job]}</small><small>{i===4?'Field report · 5 CR':zones[a.zone]}</small></button>)}</div></>
}
export function Archive({a}){
 const [key,set]=useState('')
 const entries=a.memory.slice(0,30)
 return <div className="archive"><svg role="img" aria-label="Agent memories" viewBox="-180 -150 360 300">
 {entries.map((m,i)=>{
 const r=54+Math.sqrt(i)*15,x=Math.cos(i*2.4)*r,y=Math.sin(i*2.4)*r
 return <g key={m}><title>{m}</title><path d={'M0 0 L'+x+' '+y} stroke="#4cdafa77"/><foreignObject x={x-9} y={y-9} width="18" height="18"><button type="button" aria-label={m} className={m===key?"node active":"node"} onClick={()=>set(m)}/></foreignObject></g>
 })}
 <defs><radialGradient id="memoryGem" cx=".28" cy=".21" r=".8"><stop stopColor="#fff"/><stop offset=".46" stopColor="#ffdc90"/><stop offset="1" stopColor="#ab5f18"/></radialGradient></defs>
 <circle r="19" fill="url(#memoryGem)"/><text textAnchor="middle" y="5" fontSize="14">{entries.length}</text></svg><div><h3>{a.name} · Episode</h3><p>{key||entries[0]||'Waiting for first memory'}</p><small>Select a memory node or browse the timeline.</small></div></div>
}
export function Activity({w,economy,select}){
 const [k,set]=useState(0),values=w.agents.map(a=>economy?a.credits:a.xp)
 return <section><h3>{economy?'Earned credits':'Work cycles'} · {w.agents[k].name} / {values[k]}</h3>
 <Skyline values={values} current={k} choose={set}/>
 <div className="bars">{values.map((v,id)=><button type="button" key={w.agents[id].name} className={k===id?'active':''} title={w.agents[id].name+' · '+v} onClick={()=>set(id)}><span>{v}</span><i style={{height:Math.max(1,118*v/Math.max(1,...values))}}/>{w.agents[id].name}</button>)}</div>
 <button type="button" onClick={()=>{select(k);location.hash="1"}}>Inspect {w.agents[k].name} ↗</button></section>
}
export function Timeline({lines}){
 const [q,set]=useState('')
 return <><input type="search" placeholder="Search events, people or districts" value={q} onChange={e=>set(e.target.value)}/>{lines.filter(l=>l.toLowerCase().includes(q.toLowerCase())).map(l=><p key={l}><time>{l.slice(0,15)}</time>{l.slice(15)}</p>)}</>
}
export function Sound(){
 const [active,set]=useState(false)
 useEffect(()=>{
 if(!active)return
 const ctx=new AudioContext(),gain=ctx.createGain();gain.gain.value=.018;gain.connect(ctx.destination)
 for(const hz of [110,164.81,220.3]){const osc=ctx.createOscillator();osc.frequency.value=hz;osc.connect(gain);osc.start()}
 return ()=>{ctx.close()}
 },[active])
 return <button type="button" onClick={()=>set(!active)}>{active?'Mute':'Preview'} ambient audio</button>
}