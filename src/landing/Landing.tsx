import React,{useEffect,useRef,useState} from 'react'
import {createRoot} from 'react-dom/client'
import {brand,buyLink,paths} from '../config/brand.mjs'
import {isMintAddress} from '../config/contract.mjs'
import {xLink,validTerritory} from './geography.mjs'
import '@fontsource-variable/manrope'
import '@fontsource/michroma/latin-400.css'
import './landing.css'

const map=location.pathname===paths.map
type Place={id:string,name:string,capital:string,currency:string,flag:string,lat:number,lon:number,agents:number,boundary:number[][]}
type Snapshot={nations:number,citizens:number,currencies:number,activity:string,territories:Place[]}
const glyphs={
 world:'M12 2a10 10 0 1 1 0 20 10 10 0 0 1 0-20M2 12h20M12 2q-9 10 0 20 9-10 0-20',
 flag:'M4 22V3m0 1q4-3 8 0t8 0v11q-4 3-8 0t-8 0',
 citizens:'M10 3a4 4 0 1 0 .01 0M2 21v-2a8 6 0 0 1 16 0v2M17 4q6 4 0 7m2 3q4 2 3 7',
 money:'M3 7a9 4 0 1 0 18 0 9 4 0 1 0-18 0v10a9 4 0 0 0 18 0V7M3 12a9 4 0 0 0 18 0',
 pulse:'M1 13h5l4-9 4 16 3-7h6',arrow:'M3 12h17m-7-7 7 7-7 7',open:'M5 19 19 5M6 5h13v13',
 copy:'M9 8h11v13H9zM5 16H3V3h11v2',plus:'M4 12h16M12 4v16',minus:'M4 12h16',
 reset:'M4 9a9 9 0 1 1 1 9M4 3v6h6',menu:'M3 7h18M3 16h18',close:'M5 5l14 14M19 5 5 19',
 pause:'M8 5v14m8-14v14',play:'M6 4v16l14-8z',x:'M3 3h5l13 18h-5zM21 3l-7 8M3 21l7-8'
}
function I({n}:{n:keyof typeof glyphs}){
 return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round"><path d={glyphs[n]}/></svg>
}
function Badge({name}:{name:'worldzero'|'aureon'}){
 const el=useRef<HTMLSpanElement>(null)
 useEffect(()=>{
  const node=el.current
  import('./medal.mjs').then(m=>m.renderBadge(node,name)).catch(()=>{})
 },[name])
 return <span aria-hidden="true" className="badge" ref={el}><img src={name==='worldzero'?'/wz.svg':'/aureon.svg'} alt=""/></span>
}
function Token({kind}:{kind:'global'|'national'}){
 const t=brand.tokens[kind],mint=t.mint.trim(),valid=isMintAddress(mint),url=buyLink(t)
 const [ok,verify]=useState(false),[status,notify]=useState(''),[checking,check]=useState(valid)
 useEffect(()=>{
  if(!valid)return
  const c=new AbortController()
  async function load(){
   try{const r=await fetch('/mint?currency='+kind,{cache:'no-store',signal:c.signal});verify(r.ok&&(await r.json())===true)}
   catch{verify(false)}finally{check(false)}
  }
  load();const timer=setInterval(load,90000)
  return ()=>{clearInterval(timer);c.abort()}
 },[kind,valid])
 async function copy(){
  if(!ok)return
  try{await navigator.clipboard.writeText(mint);notify('Copied')}
  catch{notify('Select address to copy')}
  setTimeout(()=>notify(''),3200)
 }
 return <div className={'token '+kind}>
  <img src={kind==='global'?'/wz.svg':'/aureon.svg'} alt=""/><b>{t.ticker}</b>
  <div className="mint">{valid&&<code>{mint}</code>}<span role="status">{status||(!mint?'Contract pending':!valid?'Invalid address':checking?'Checking mint…':!ok?'Unverified':url?'Verified mint':'Buy link pending')}</span></div>
  <button onClick={copy} disabled={!ok} aria-label={'Copy CA '+t.ticker}><I n="copy"/> Copy CA</button>
  {ok&&url?<a href={url} target="_blank" rel="noopener noreferrer">Buy <I n="open"/></a>:<button disabled>Buy <I n="open"/></button>}
 </div>
}
function Globe({places}:{places:Place[]}){
 const host=useRef<HTMLDivElement>(null),api=useRef(null),panel=useRef<HTMLDivElement>(null),last=useRef<HTMLElement>(null)
 const [selected,pick]=useState<Place|null>(null),[offline,flat]=useState(false)
 const [spin,toggle]=useState(!matchMedia('(prefers-reduced-motion: reduce)').matches)
 function choose(id){
  const found=places.find(t=>t.id===id)
  if(!found)return
  last.current=document.activeElement as HTMLElement
  pick(found);api.current?.command('focus',found)
  requestAnimationFrame(()=>panel.current?.focus({preventScroll:true}))
 }
 function clear(){pick(null);api.current?.command('reset');last.current?.focus({preventScroll:true})}
 useEffect(()=>{
  if(offline)return
  let alive=true
  const el=host.current,stop=()=>toggle(false)
  el.addEventListener('orbitpause',stop)
  import('./orbit.mjs').then(({createGlobe})=>{
   if(alive){
    api.current=createGlobe(el,places,map,choose,()=>flat(true))
    api.current.command('spin',spin)
   }
  }).catch(()=>{if(alive)flat(true)})
  return ()=>{alive=false;el.removeEventListener('orbitpause',stop);api.current?.dispose();api.current=null}
 },[places,offline])
 return <>
  <div className="globe" ref={host}>
   {offline?<div className="flat"><img src="/orbit/surface-lite.webp" alt="World map, equirectangular projection"/>
    {places.map(p=><button key={p.id} onClick={()=>choose(p.id)} style={{left:(p.lon+180)/3.6+'%',top:(90-p.lat)/1.8+'%'}}>{p.name}</button>)}</div>:
    <>{places.map(p=><button key={p.id} hidden data-marker={p.id} onClick={()=>choose(p.id)}><i/>{p.name}</button>)}
    <div className="controls">
    <button aria-label={spin?'Pause rotation':'Start rotation'} onClick={()=>{api.current?.command('spin',!spin);toggle(!spin)}}><I n={spin?'pause':'play'}/></button>
    <button aria-label="Zoom out" onClick={()=>api.current?.command('zoom',.8)}><I n="minus"/></button>
    <button aria-label="Zoom in" onClick={()=>api.current?.command('zoom',1.25)}><I n="plus"/></button>
    <button aria-label="Reset camera" onClick={clear}><I n="reset"/></button></div></>}
  </div>
  {map&&<div className="directory"><b>Territories</b>{places.length===0&&<p>No mapped nations</p>}{places.map(t=><button key={t.id} onClick={()=>choose(t.id)}><img alt="" src={t.flag}/>{t.name}</button>)}
   <button onClick={()=>{flat(!offline);toggle(false);pick(null)}}>{offline?'Try 3D':'Use 2D map'}</button>
   {!offline&&<small>Drag to orbit · Scroll to zoom<br/>Keyboard · Arrows and + / −</small>}</div>}
  {selected&&<div className="country" ref={panel} tabIndex={-1} role="region" aria-label="Selected nation" onKeyDown={e=>{if(e.key==='Escape')clear()}}>
    <button aria-label="Close nation" onClick={clear}><I n="close"/></button>
    {selected.id==='aureon'&&<Badge name="aureon"/>}<img alt={selected.name+' flag'} src={selected.flag}/><h2>{selected.name}</h2>
    <p>{selected.capital||'Capital pending'} · {selected.currency||'Currency pending'}</p><p>{selected.agents} AI agents</p>
    <a className="launch" href={selected.id==='aureon'?paths.nation:paths.registry}>{selected.id==='aureon'?'Enter Aureon':'Open registry'} <I n="arrow"/></a>
  </div>}
 </>
}
const empty:Place[]=[]
function Landing(){
 const [snapshot,set]=useState<Snapshot|null>(null),[error,fail]=useState(false),[retry,reload]=useState(0),[menu,expand]=useState(false)
 const [opened,show]=useState(false)
 const dialog=useRef<HTMLDialogElement>(null)
 useEffect(()=>{
  const ac=new AbortController()
  fail(false)
  fetch('/api/v1/atlas',{signal:AbortSignal.any([ac.signal,AbortSignal.timeout(12000)]),cache:'no-store'}).then(async r=>{
   if(!r.ok)throw Error()
   const s=await r.json()
   if(!Array.isArray(s.territories)||!s.territories.every(validTerritory)||![s.nations,s.citizens,s.currencies].every(Number.isSafeInteger)||!/^\d+$/.test(s.activity))throw Error()
   set(s)
  }).catch(()=>{if(!ac.signal.aborted)fail(true)})
  return ()=>ac.abort()
 },[retry])
 const economy=()=>{expand(false);show(true);dialog.current?.showModal()}
 const metrics=[['flag','Registered nations','nations'],['citizens','Citizen profiles','citizens'],['money','Registered currencies','currencies'],['pulse','Virtual transfers','activity']] as const
 const x=xLink(brand.x)
 return <div className={'landing '+(map?'mapPage':'')} onKeyDown={e=>{if(e.key==='Escape')expand(false)}}>
  <header className="top"><a className="word" href="/"><img src="/wz.svg" alt=""/>{brand.world}</a>
  <nav className={menu?'visible':''} aria-label="Main"><a href={paths.map}>World</a><a href={paths.registry}>Nations</a><button onClick={economy}>Economy</button></nav>
  {x?<a className="social" href={x} aria-label="WORLDZERO on X"><I n="x"/></a>:<span className="social pending" role="img" aria-label="X profile pending" title="X profile pending"><I n="x"/></span>}
  <a className="launch" href={paths.dashboard}>Launch App <I n="open"/></a>
  <button className="hamburger" aria-label="Navigation" aria-expanded={menu} onClick={()=>expand(!menu)}><I n={menu?'close':'menu'}/></button>
  </header>
  <main className="stage">
   <div className="intro"><div className="chapter">Genesis　/　01</div>
    <h1>{map?'World atlas':brand.world}</h1>
    {!map&&<><h2>{brand.slogan}</h2><p>{brand.mission}</p>
    <div className="ctas"><a className="launch" href={paths.map}><I n="world"/>Explore World</a>
    <a href={paths.nation}>Enter Aureon <I n="arrow"/></a></div></>}
   </div>
   <Globe places={snapshot?.territories||empty}/>
   {!snapshot&&<div className="sync" role="status">{error?<button onClick={()=>reload(retry+1)}>Registry offline · Retry</button>:'Loading world data…'}</div>}
  </main>
  {!map&&<>
  <section className="tokens" aria-label="Official contracts"><Token kind="global"/><Token kind="national"/></section>
  <section className="numbers" aria-label="World registry">{metrics.map(([n,label,k])=><div key={n}><I n={n}/><div><strong>{snapshot?BigInt(snapshot[k]).toLocaleString('en-US'):'—'}</strong><span>{label}</span></div></div>)}</section>
  <section className="stories">
   <a href={paths.nation} className="capital"><div><img src="/aureon.svg" alt=""/><div><b>Aureon</b><span>The Genesis Nation</span></div><I n="open"/></div></a>
   <div className="frontier"><div><div><b>Found Your Nation</b><span>Not yet available</span></div></div></div>
   <button onClick={economy} className="trade"><div><div><b>Global Economy</b><span>Explore the virtual ledger</span></div><I n="open"/></div></button>
  </section></>}
  <dialog ref={dialog} aria-label="Global Economy"><button aria-label="Close economy" onClick={()=>dialog.current?.close()}><I n="close"/></button>{opened&&<Badge name="worldzero"/>}<div className="chapter">World ledger</div><h2>Global Economy</h2>
   <p>{brand.tokens.global.ticker} is the proposed global unit. {brand.tokens.national.ticker} is Aureon’s national unit. Legacy credits (CR) remain separate.</p>
   <p>Citizen profiles count distinct identities with active citizenship, excluding AI roles. They do not establish unique human visitors.</p>
   <p>Transfers count unreversed virtual operations. These are not on-chain trades or revenue.</p><a className="launch" href={paths.nation}>View Aureon <I n="arrow"/></a>
  </dialog>
 </div>
}
createRoot(document.getElementById('root')!).render(<Landing/>)

