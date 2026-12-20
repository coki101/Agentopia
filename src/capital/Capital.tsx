import {route,transit,worldClock,stops} from './living.mjs'
import React,{useEffect,useRef,useState} from 'react'
import {createRoot} from 'react-dom/client'
import {paths} from '../config/brand.mjs'
import {profiles,freeModes,groundModes} from './spatial.mjs'
import '@fontsource-variable/manrope'
import '@fontsource/michroma/latin-400.css'
import './district.css'

const modes=['Panorama','Orbit','Aerial','Isometric','Inspect',...freeModes]
async function registry(kind,signal){
 const all=[]
 for(let offset=0;offset<1000;offset+=100){
  const res=await fetch('/api/v1/cities/aureon-city/'+kind+'?nationId=aureon&limit=100&offset='+offset,{signal})
  if(!res.ok)throw Error()
  const rows=await res.json()
  if(!Array.isArray(rows)||rows.some(o=>o.cityId!=='aureon-city'||o.nationId!=='aureon'))throw Error()
  all.push(...rows)
  if(rows.length<100)return all
 }
 throw Error()
}
function Chart({data,pose,b,select,bus}){
 const ref=useRef<SVGSVGElement>(null)
 return <svg ref={ref} viewBox="-530 -530 1060 1060" role="img" aria-label="Street grid and position. Select locations from the district list." onClick={e=>{
  const pt=new DOMPoint(e.clientX,e.clientY).matrixTransform(ref.current.getScreenCTM().inverse())
  const dist=o=>Math.hypot(pt.x-o.position[0],pt.y-o.position[2])
  select(data.buildings.reduce((a,c)=>dist(a)<dist(c)?a:c))
 }}>
  {data.navigation.filter(o=>o.type==='street').map(o=><line key={o.id} x1={o.from[0]} y1={o.from[2]} x2={o.to[0]} y2={o.to[2]} stroke="#5d7789" strokeWidth="6"/>)}
  {data.buildings.map(o=><rect key={o.id} x={o.position[0]-22} y={o.position[2]-22} width="44" height="44" fill={o.id===b.id?'#ffd27d':o.districtId===b.districtId?'#ac8857':o.access==='restricted'?'#854943':'#314b60'}/>)}
  {bus&&<g><path d="M-126 -84H378" stroke="#38dfb4" strokeWidth="8"/>{stops.slice(0,4).map(([x,z])=><circle key={x} cx={x} cy={z} r="14" fill="#38dfb4"/>)}<circle cx={bus.x} cy={bus.z} r="17" fill="#fff"/></g>}
  <circle cx={b.position[0]} cy={b.position[2]} r="35" fill="none" stroke="#ffd27d" strokeWidth="9"/>
  {pose&&<path d="M0 -50L32 32L0 18L-32 32Z" fill="#6fffff" stroke="#041729" strokeWidth="6" transform={'translate('+pose.x+' '+pose.z+') rotate('+pose.heading+')'}/>}
 </svg>
}
function City(){
 const [data,set]=useState<any>(),[b,pick]=useState<any>(),[pose,report]=useState<any>()
 const [mode,view]=useState('Panorama'),[profile,quality]=useState(innerWidth<680?'Mobile':'High')
 const [night,toggle]=useState(false),[flat,fallback]=useState(false),[error,fail]=useState(false)
 const [open,expand]=useState(innerWidth>980),[filter,search]=useState(''),[details,show]=useState(false)
 const host=useRef<HTMLDivElement>(null),api=useRef<any>(null)
 const [world,publish]=useState<any>(),[inside,enterRoom]=useState<any>(),[ride,setRide]=useState<any>()
 const [seconds,updateTime]=useState(0),[expanded,expandLive]=useState(false)
 const latest=useRef<any>(null)
 useEffect(()=>{
  let active=true,timer
  async function refresh(){
   try{
    const r=await fetch(route,{signal:AbortSignal.timeout(6000)})
    if(!r.ok)throw Error()
    const value={...await r.json(),received:performance.now()}
    if(active){latest.current=value;api.current?.setWorld(value);updateTime(value.t);publish(value)}
   }catch{if(active){latest.current=null;api.current?.setWorld(null);publish(null)}}
   if(active)timer=setTimeout(refresh,5000)
  }
  refresh()
  const pulse=setInterval(()=>{
   const value=latest.current
   const engine=api.current,sync=engine?.drive.sync
   if(!value||!engine)return
   const t=value.t+(performance.now()-value.received)/1000
   updateTime(t)
   const trip=sync.ride
   if(trip&&transit(t).leg>trip.leg)void sync.connect()
   engine.setRide(trip);setRide(trip)
  },1000)
  return ()=>{active=false;clearInterval(pulse);clearTimeout(timer)}
 },[])
 function leaveRoom(){api.current?.leave();enterRoom(null)}
 useEffect(()=>{
  const close=e=>{if(e.key==='Escape')leaveRoom()}
  window.addEventListener('keydown',close)
  return ()=>window.removeEventListener('keydown',close)
 },[])
 const current=useRef({b,mode});current.current={b,mode}
 function select(o,explicit=false){
  pick(o);search('');show(true)
  if(explicit||freeModes.includes(current.current.mode))view('Inspect')
  if(innerWidth<981)expand(false)
 }
 useEffect(()=>{
  const ac=new AbortController()
  Promise.all(['districts','buildings','navigation','infrastructure'].map(k=>registry(k,AbortSignal.any([ac.signal,AbortSignal.timeout(15000)])))).then(([districts,buildings,navigation,infrastructure])=>{
   const focus=buildings.find(b=>b.id===location.hash.slice(1))||buildings.find(b=>b.type==='spire')
   if(!focus||!districts.length)throw Error()
   pick(focus);set({districts,buildings,navigation,infrastructure})
  }).catch(()=>{if(!ac.signal.aborted)fail(true)})
  return ()=>ac.abort()
 },[])
 useEffect(()=>{
  if(!data||flat)return
  let alive=true
  import('./scene.mjs').then(({openCity})=>{
   if(!alive)return
   api.current=openCity(host.current,data,profile,night,o=>select(o,true),report,()=>fallback(true))
   api.current.setWorld(latest.current)
   api.current.view(current.current.b,current.current.mode)
  }).catch(e=>{console.warn(e);if(alive)fallback(true)})
  return ()=>{alive=false;api.current?.dispose();api.current=null}
 },[data,profile,night,flat])
 useEffect(()=>{
  if(b){api.current?.view(b,mode);history.replaceState(null,'','#'+b.id)}
 },[mode,b])
 const district=data?.districts.find(d=>d.id===b?.districtId)
 const free=freeModes.includes(mode)
 const h=pose?.hud,air=['Drone','Cargo','Aircar'].includes(h?.kind),foot=h?.kind==='Foot'
 const act=k=>api.current?.drive.action(k)
 const move=k=><button key={k} aria-label={'Move '+k} onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);api.current?.key(k,true)}} onLostPointerCapture={()=>api.current?.key(k,false)}>{({w:'↑',s:'↓',a:'←',d:'→',q:'−',e:'+',' ':foot?'↥':'▣',shift:'⇧',x:'⇩'})[k]}</button>
 const [notice,announce]=useState('')
 const loc=world&&worldClock(0,seconds*1000,world.rate),bus=transit(seconds)
 const nearby=world?.sites.find(o=>Math.hypot((h?.x??9999)-o.entry[0],(h?.z??9999)-o.entry[2])<4)
 const selectedSite=world?.sites.find(o=>o.id===b?.id)
 async function visit(){
  try{
   const r=await fetch(route+'/interiors/'+nearby.id)
   if(!r.ok)throw Error()
   const site=await r.json()
   if(!api.current?.enter(site))throw Error()
   enterRoom(site);expand(false);expandLive(false);announce('')
  }catch{announce('Entry unavailable · check hours and distance')}
 }
 const station=stops.findIndex(([x,z])=>Math.hypot(x-h?.x,z-10-h?.z)<=5)
 return <div id="capital" className={inside||ride?'immersive':''}>
  <header>
   <a className="seal" href={paths.nation}><img src="/aureon.svg" alt=""/>AUREON</a>
   <a className="worldlink" href={paths.map}>↖ WORLDZERO</a>
   <span className="spacer"/>
   <select aria-label="Camera" disabled={flat} value={mode} onChange={e=>{view(e.target.value);show(false);e.target.blur()}}>{modes.map(m=><option key={m}>{m}</option>)}</select>
   <select aria-label="Graphics" disabled={flat} value={profile} onChange={e=>quality(e.target.value)}>{Object.keys(profiles).map(p=><option key={p}>{p}</option>)}</select>
   <button disabled={flat} onClick={()=>toggle(!night)}>{night?'Day':'Night'}</button>
   <button aria-label="Fullscreen" onClick={async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{announce('Fullscreen unavailable')}}}>⛶</button>
   <a className="play" href={paths.play}>Play ↗</a>
  </header>
  <main>
   <div ref={host} className="viewport"/>
   {!data?<div className="boot" role="status">{error?<button onClick={()=>location.reload()}>Registry unavailable · Retry</button>:'Loading Aureon City…'}</div>:<>
    {world&&<div className="citytime">
     <button aria-expanded={expanded} onClick={()=>expandLive(!expanded)}>Day {loc.day} · {new Date(loc.seconds*1000).toISOString().slice(11,16)} · {world.weather.name}　{expanded?'−':'+'}</button>
     {expanded&&<section>
      <strong>{world.event.kind} · {data.districts.find(d=>d.sector===world.event.sector)?.name}</strong>
      <p>Line 01 · {bus.docked?'At':'To'} {stops[bus.docked?bus.i:bus.j][0]} E / 94 N</p>
      <p>Next stop in {Math.ceil(bus.eta)} s · {world.seats}/{world.capacity} aboard</p>
      {world.sites.map(o=><button key={o.id} onClick={()=>{select(data.buildings.find(b=>b.id===o.id),true);expandLive(false)}}>{o.name} · {o.restricted?'Restricted':o.open?'Open':'Closed'}</button>)}
     </section>}
    </div>}
    {inside&&<div className="indoorBar"><strong>{inside.name}</strong> · WASD / drag
      <button onClick={leaveRoom}>Exit interior</button></div>}
    {ride&&<div className="indoorBar">Line 01 · {stops[(ride.leg+1)%6][0]} E / 94 N · {world&&ride.leg===bus.leg?Math.ceil(bus.eta)+' s':'Checking arrival'}</div>}
    <button className="drawer" aria-expanded={open} onClick={()=>expand(!open)}>☰　Districts　{open?'−':'+'}</button>
    {open&&<aside>
     <small>City directory　/　16</small>
     <input aria-label="Find a building" value={filter} onChange={e=>search(e.target.value)} placeholder="Find a building…"/>
     <section>{filter?data.buildings.filter(o=>o.name.toLowerCase().includes(filter.toLowerCase())).map(o=><button key={o.id} onClick={()=>select(o,true)}>{o.name}</button>):data.districts.map(o=><button key={o.id} className={o.id===district.id?'chosen':''} onClick={()=>select(data.buildings.find(l=>l.sector===o.sector&&l.lot===4))}><span>{o.id.slice(-2)}</span>{o.name}</button>)}</section>
     <div className="legend">● Selected　<span>■ Restricted</span></div>
    </aside>}
    <div className={'chart'+(flat?' large':'')}>
     <Chart {...{data,pose,b,bus:world?bus:null,select:o=>select(o,true)}}/>
     <div>{flat?<button onClick={()=>fallback(false)}>Try 3D</button>:<>{Math.round(pose?.x||0)} E　{Math.round(-(pose?.z||0))} N　/　{Math.round(pose?.y||0)} m</>}</div>
    </div>
    <div className="place" hidden={free&&!details}>
     <small><img src="/flag.svg" alt="Aureon flag"/> {district.name}　/　{b.id.slice(-2)}</small>
     <button className="placeTitle" aria-expanded={details} onClick={()=>show(!details)}>{b.name}　{details?'−':'+'}</button>
     {details&&<>
      <select aria-label="Building" value={b.id} onChange={e=>select(data.buildings.find(o=>o.id===e.target.value),true)}>
       {data.buildings.filter(o=>o.sector===district.sector).map(o=><option key={o.id} value={o.id}>{o.name}</option>)}
      </select>
      <p>{b.type.toUpperCase()}　·　{b.dimensions.join(' × ')} m</p>
      <p>{b.access==='restricted'?'Restricted site':'Exterior accessible'} · Economy pending</p>
      {selectedSite&&<p>{selectedSite.label} · {selectedSite.restricted?'Restricted':selectedSite.opens+'–'+selectedSite.closes+' h'}</p>}
      <details><summary>Infrastructure & transport</summary>
       {data.infrastructure.filter(v=>v.sector===b.sector).map(v=><p key={v.id}>{v.type} · {v.status}</p>)}
       <p>Air routes · 260 m<br/>Approach · {b.accesses[0].join(' / ')}</p>
      </details>
      {!flat&&<button className="visit" onClick={()=>{view('Street');api.current?.view(b,'Street');show(false)}}>Visit entrance ↗</button>}
     </>}
    </div>
    {!flat&&<div className="tools">
     <div className="help">{notice||(free?'WASD · F enter/exit · C camera · Space jump/brake'+(air?' · E/Q lift':''):'Drag to orbit · Scroll to zoom · Select a building')}</div>
     <div>{['Street','Chase','Aircar','Drone'].map(k=><button key={k} className={mode===k?'chosen':''} onClick={e=>{view(k);show(false);e.currentTarget.blur()}}>{k}</button>)}</div>
    </div>}
    {!flat&&free&&h&&<div className="telemetry">
     {foot&&nearby&&!h.paused&&<button disabled={!nearby.open} onClick={visit}>{nearby.open?'Enter ':nearby.restricted?'Restricted · ':'Closed · '}{nearby.name}</button>}
     {foot&&station>=0&&world&&<button disabled={!h.paused||!h.connected||!bus.docked||stops[bus.i][0]!==stops[station][0]} onClick={async()=>{
       const sync=api.current.drive.sync
       if(await sync.boardBus(bus.leg)){setRide(sync.ride);api.current?.setRide(sync.ride);announce('')}
       else announce('Boarding unavailable · check position and departure')
     }}>{!h.connected?'Pause & join for Line 01':!h.paused?'Pause to board':'Board Line 01'}</button>}
     <strong>{h.paused?'PAUSED':h.kind}　{Math.round((h.speed||0)*3.6)} km/h　{Math.round((pose.heading+360)%360)}°</strong>
     {air&&<span>　{Math.round(h.y)} m　{h.returning?'RTH':Math.round(h.vy)+' m/s'}</span>}
     {!foot&&<div>Virtual energy {h.charge.toFixed(1)}% · wear {h.wear.toFixed(1)}%</div>}
     <div>{foot&&<select aria-label="Garage" value={h.selected} onChange={e=>{api.current?.drive.select(e.target.value);e.target.blur()}}>
       {['Car','Bike','Van','Truck','Aircar','Drone','Cargo'].map(k=><option key={k}>{k}</option>)}</select>}
      {['f','c','p',...(foot?['r']:air&&h.kind!=='Aircar'?['h']:[])].map(k=><button key={k} onClick={e=>{act(k);e.currentTarget.blur()}}>{{f:foot?'Enter':'Exit',c:'View',p:h.paused?'Resume':'Pause',r:'Recall',h:'Home'}[k]}</button>)}
     </div>
     {h.paused&&<button onClick={()=>api.current?.audio.toggle()}>{api.current?.audio.enabled?'Mute audio':'Enable audio'}</button>}
     {h.paused&&!h.connected&&<button onClick={()=>api.current?.drive.sync.connect()}>Join city · share position</button>}
     {h.paused&&api.current?.audio.enabled&&<label>Volume <input type="range" min="0" max="1" step=".05" value={api.current.audio.volume} onChange={e=>{api.current.audio.volume=+e.target.value}}/></label>}
     {h.paused&&<label>Look sensitivity <input type="range" min=".25" max="2" step=".25" value={h.sense} onChange={e=>api.current?.drive.sensitivity(+e.target.value)}/></label>}
     <small>{h.notice||(h.connected?h.cloud+' · Nearby '+h.nearby:h.cloud)||'Practice · local garage'}</small>
    </div>}
    {!flat&&free&&!ride&&<div className="move">{(['a','w','s','d',...(air?['q','e']:foot?['shift','x']:[]),' ']).map(move)}</div>}
   </>}
  </main>
 </div>
}
createRoot(document.getElementById('root')!).render(<City/>)

