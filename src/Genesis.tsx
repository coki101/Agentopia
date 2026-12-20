import {brand,paths as routes} from './config/brand.mjs'
import React,{useState,useRef} from 'react'
import {City,sites,plots} from './City'
import {jobs,zones} from '../engine.mjs'
const paths=[
'M12 2a10 10 0 1 0 .01 0M2 12h20M4 6q8 4 16 0M4 18q8-4 16 0M12 2q-9 10 0 20q9-10 0-20',
'M12 3a4 4 0 1 0 .01 0M3 22v-2a9 7 0 0 1 18 0v2Z',
'M12 5a3 3 0 1 0 .01 0M5 21v-2a7 6 0 0 1 14 0v2ZM5 4a3 3 0 0 0 0 6M2 18q-1-5 4-5M19 4a3 3 0 0 1 0 6M22 18q1-5-4-5',
'M12 1 2 6v12l10 5 10-5V6ZM2 6l10 5 10-5M12 11v12',
'M1 3h3l4 13h12l3-10H5M9 19a1.4 1.4 0 1 0 .1 0M19 19a1.4 1.4 0 1 0 .1 0',
'M3 6a9 4 0 1 0 18 0 9 4 0 1 0-18 0v12a9 4 0 0 0 18 0V6M3 12a9 4 0 0 0 18 0',
'M5 4h14v16H5ZM8 1v3m8-3v3M8 20v3m8-3v3M1 8h4m-4 8h4m14-8h4m-4 8h4M9 9h6v6H9Z',
'M3 5h18v16H3ZM3 10h18M8 2v5m8-5v5M7 14h2m4 0h3m-9 3h2',
'M12 2 3 5v7q0 6 9 10 9-4 9-10V5ZM8 12l3 3 5-6',
'M3 21v-8h4v8zm7 0V3h4v18zm7 0V8h4v13z',
'M12 2a10 10 0 1 0 .01 0M12 6a3 3 0 1 0 .01 0M5 19q7-11 14 0',
'M9 2h6l1 3 4 1 2 4-2 2 2 3-2 4-4 1-1 2H9l-1-3-4-1-2-4 2-2-2-3 2-4 4-1ZM12 8a4 4 0 1 0 .01 0',
'M8 8h13v13H8ZM16 8V3H3v13h5','M3 4h18v16H3ZM7 11l4 4 6-7',
'M8 3H3v5m13-5h5v5M3 16v5h5m8 0h5v-5M3 3l6 6m6 6 6 6M21 3l-6 6M9 15l-6 6',
'M13 1 3 14h8l-1 9 11-14h-9Z','M3 14l9-10 9 10M3 21l9-10 9 10']
export function Icon({n}){return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" strokeLinecap="round"><path d={paths[n]||paths[0]}/></svg>}
export function Command({tabs,i,w,online,logo,wallet,children}){
 return <div className="command"><aside>{logo}{tabs.slice(0,12).map((l,k)=><a key={l} className={i===k?'active':''} href={'#'+k}><Icon n={k}/>{l}</a>)}</aside>
 <header><a href={routes.nation}>{brand.nation} <span>/　{brand.capital}</span></a><b>{online?'NATIONAL SIMULATION':'OFFLINE'}</b><span><Icon n={2}/>{w.agents.length} agents</span><time>{new Date(w.tick*60000).toISOString().slice(11,16)} UTC</time>{wallet}{document.fullscreenEnabled&&<button type="button" aria-label="Fullscreen" onClick={()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()}><Icon n={14}/></button>}</header>{children}</div>
}
const names=['Genesis','Commerce','Research','Innovation','Residential','Civic']
const buildings=[0,6,2,8,5,4],areas=[0,3,1,4,5,2]
export function World({w,selected,select,paused,quality,pick,online}){
 const [district,focus]=useState(0),[building,inspect]=useState(null),[open,toggle]=useState(false),control=useRef(null)
 const a=w.agents[selected],action=a.memory[0]?.split(' · ').slice(1,-1).join(' · ')||'Arriving'
 function choose(k){focus(k);inspect(null);control.current?.('district',buildings[k]);const i=w.agents.findIndex(v=>v.zone===areas[k]);if(i>=0)select(i)}
 function target(id){toggle(true);inspect(id);focus([0,0,2,2,5,4,1,1,3,3,4,5][id]);control.current?.('district',id)}
 return <div className="deck"><div className="world">
 <City {...{control,paused,quality,selected}} agents={w.agents} onPick={target} onAgent={k=>{select(k);inspect(null);toggle(true)}}/>
 <div className="stamp"><a href={routes.city} style={{color:"#ffda90",pointerEvents:"auto"}}>Aureon City ↗</a> · {names[district]} District<small><i className={online?'signal':''}/>Simulation {online?'Online':'Offline'}</small></div>
 <div className="map"><svg aria-label="District navigation map" role="img" viewBox="-32 -25 64 54"><g fill="none" stroke="#68849c"><circle r="19"/><circle r="10"/>{buildings.map(id=><path key={id} d={'M0 0L'+plots[id].join(' ')}/>)}</g>{buildings.map((id,k)=><g key={id} transform={'translate('+plots[id].join(' ')+')'}><circle r="5" fill={k===district?'#ffcd76':'#11899b'} stroke="#dafcff"/><foreignObject x="-5" y="-5" width="10" height="10"><button type="button" aria-label={names[k]} onClick={()=>choose(k)}>{k+1}</button></foreignObject></g>)}</svg><div>{names.map((l,k)=><button type="button" key={l} onClick={()=>choose(k)}>{k+1} {l}</button>)}</div></div>
 <button type="button" className="mobileInspect" onClick={()=>toggle(!open)}>{a.name} ◇</button></div>
 <section className={'inspector '+(open?'open':'')}>
 <div className="portrait">{selected!==0&&<City quality={quality} avatar agents={[a]} key={selected}/>}<div><strong>{a.name}</strong><small>{jobs[a.job]}</small></div></div>
 <div className="readout"><div className="activity" title={action}><i className="signal"/>{action.includes('rested')?'Resting':action.includes('met ')?'Socializing':a.memory.length?'Working':'Arriving'} · {zones[a.zone]}</div>
 <div className="meters">{['Energy','Level','Memory','Contacts'].map((l,k)=><div key={l}><Icon n={[15,16,6,2][k]}/><span>{l}<strong>{[a.energy+'%',1+Math.floor(a.xp/50),a.memory.length,Object.keys(a.friends).length][k]}</strong></span>{!k&&<progress value={a.energy} max="100"/>}</div>)}</div>
 {building!==null?<div className="actions"><button type="button" onClick={()=>pick(building)}>Open {sites[building]}</button><button type="button" onClick={()=>inspect(null)}>Back to agent</button></div>:<div className="actions"><a href="#1">Inspect agent</a><a href="#6">View memory</a></div>}</div></section>
 <a href="#7" className="ticker"><b>WORLD EVENTS {online?'(LIVE)':''}</b>{w.events.slice(0,3).map(v=><span key={v} title={v}>{v.slice(6,11)}　{v.slice(15).replace(/\[.*?\]/,'')}</span>)}</a>
 <div className="districts">{names.map((l,k)=><button type="button" key={l} onClick={()=>choose(k)} className={k===district?'active':''}><i style={{backgroundPosition:(k%3)*50+'% '+(k<3?0:100)+'%'}}/>{l} District<small>{['Core','Trade','R&D','Build','Living','Governance'][k]} · {w.agents.filter(a=>a.zone===areas[k]).length} agents</small></button>)}</div></div>
}