import React,{useEffect,useState} from 'react'
import {createRoot} from 'react-dom/client'
import {project} from './config/project'
import {isMintAddress} from './config/contract.mjs'
import {City,sites} from './City'
import {jobs,zones} from '../engine.mjs'
import './style.css'
const tabs='World|Agents|Social Hub|Agent Factory|Marketplace|Economy|Memory Vault|Events|Security|Analytics|Profile|Settings|Technology|Roadmap'.split('|')
const link=i=>'/app#'+i
const logo=<a href="/" className="brand"><img src="/mark.svg"/>AGENTOPIA</a>
function Contract(){
 const mint=project.mint.trim(),ticker='$'+project.ticker.replace(/^\$/,'')
 const syntactic=isMintAddress(mint)
 const [verified,setVerified]=useState(false),[checking,setChecking]=useState(syntactic),[copyState,setCopyState]=useState('COPY CA')
 useEffect(()=>{
  if(!syntactic)return
  const controller=new AbortController()
  fetch('/mint',{signal:controller.signal,cache:'no-store'}).then(r=>r.ok?r.json():false).then(v=>{setVerified(v===true);setChecking(false)}).catch(()=>{if(!controller.signal.aborted){setVerified(false);setChecking(false)}})
  return ()=>controller.abort()
 },[mint,syntactic])
 useEffect(()=>{if(copyState==='COPY CA')return;const timer=setTimeout(()=>setCopyState('COPY CA'),2400);return ()=>clearTimeout(timer)},[copyState])
 const status=!mint?'Pending launch':!syntactic?'Invalid mint format':checking?'Verifying on Solana mainnet':verified?'Verified on Solana mainnet':'Mint not verified · buy disabled'
 const copyCA=async()=>{
  if(!syntactic)return
  try{await navigator.clipboard.writeText(mint);setCopyState('COPIED')}
  catch{setCopyState('SELECT CA');const el=document.getElementById('agentopia-mint');if(el){const range=document.createRange();range.selectNodeContents(el);const selection=window.getSelection();selection?.removeAllRanges();selection?.addRange(range)}}
 }
 return <section className="contract ca-bar" aria-label="Token contract address">
  <div className="ca-heading"><b>CONTRACT ADDRESS</b><span>SOLANA · {ticker}</span></div>
  <div className="ca-address"><code id="agentopia-mint" className={!syntactic?'ca-pending':''} aria-label="Full contract address">{mint||'Awaiting official token launch'}</code><span className={'ca-status '+(verified?'verified':'')} role="status">{status}</span></div>
  <div className="ca-buttons"><button type="button" className="ca-copy" disabled={!syntactic} onClick={copyCA}>{copyState}</button>
  {syntactic&&verified?<a className="primary ca-buy" target="_blank" rel="noopener noreferrer" href={'https://jup.ag/swap/SOL-'+encodeURIComponent(mint)}>BUY {ticker} ↗</a>:<button type="button" className="primary ca-buy" disabled>BUY {ticker}</button>}</div>
 </section>
}

function Stats({w}){
 const done=w?.tasks.filter(t=>t.phase===5).length
 return <section className="stats">{['Active Agents','World Population','Completed Tasks','Economic Activity'].map((l,i)=><div key={l}><strong>{w?[w.agents.filter(a=>a.energy>=20).length,w.agents.length,done,done*5+' CR'][i]:'—'}</strong>{l}</div>)}</section>
}
function Home({w}){
 return <main><header>{logo}<nav>{[0,1,4,12,13].map(i=><a key={i} href={link(i)}>{i===1?'AI Agents':tabs[i]}</a>)}</nav>{/^https:\/\/x\.com\//.test(project.x)&&<a href={project.x}>𝕏</a>}<a className="primary" href="/app">LAUNCH APP ↗</a></header>
 <article><City hero agents={w?.agents||[]}/><div className="copy"><b>01 / GENESIS　 ·　 WORLD SIMULATION</b><h1>AGENTOPIA</h1><h3>THE CIVILIZATION OF AUTONOMOUS INTELLIGENCE</h3><p>A world where intelligence lives, works and evolves.</p>
 <a className="primary" href={link(3)}>ENTER AGENTOPIA ↗</a> <a className="btn" href={link(0)}>EXPLORE THE WORLD</a></div></article>
 <Contract/><Stats w={w}/><footer>{['Autonomous Intelligence','Digital Society','Agent Economy'].map((l,i)=><a key={l} href={link([1,2,4][i])}><b>0{i+1} /</b> {l} ↗<p>{['Trace a decision through an agent’s memory.','Meet the people behind the city.','Commission a field report with credits.'][i]}</p></a>)}</footer></main>
}
function Wallet(){
 const [address,set]=useState(''),[error,msg]=useState('')
 const provider=window.phantom?.solana
 useEffect(()=>{const clear=()=>set('');provider?.on('disconnect',clear);provider?.on('accountChanged',clear);return ()=>{provider?.off('disconnect',clear);provider?.off('accountChanged',clear)}},[])
 return <>{address&&<a href={'https://explorer.solana.com/address/'+address}>{address.slice(0,5)}… ↗</a>}<button onClick={async()=>{try{msg('');if(address){await provider.disconnect();set('')}else set((await provider.connect()).publicKey.toString())}catch{msg(provider?'Connection cancelled':'Install Phantom')}}}>{address?'Disconnect':'Phantom'}</button>{error}</>
}
function App(){
 const [w,set]=useState(null),[notice,say]=useState(''),[color,tint]=useState('#00d9ff'),[paused,pause]=useState(false),[selected,select]=useState(0),[online,status]=useState(false)
 const route=()=>tabs[+location.hash.slice(1)]?+location.hash.slice(1):0
 const [i,go]=useState(route)
 async function send(data={}){
 try{
 const r=await fetch('/state',{method:'POST',headers:{'Content-Type':'application/json','X-World':'genesis'},body:JSON.stringify(data)})
 if(!r.ok){if(r.status===400)return say('Action unavailable. Check name, balance or task status.');throw Error()}
 set(await r.json());status(true);if(data.op)say('Saved · '+data.op)
 }catch{status(false);say('Connection interrupted · retrying')}
 }
 useEffect(()=>{send();const timer=setInterval(()=>send(),10000);window.onhashchange=()=>{go(route());say('')};return ()=>clearInterval(timer)},[])
 if(location.pathname==='/')return <Home w={w}/>
 if(!w)return <p>{notice||'Connecting to Genesis…'}</p>
 let a=w.agents[selected],picker=<select value={selected} onChange={e=>select(+e.target.value)}>{w.agents.map((b,k)=><option key={k} value={k}>{b.name} · {jobs[b.job]}</option>)}</select>
 const pick=k=>location.hash=String([9,5,1,3,2,10,4,7,3,6,8,4][k])
 function submit(e){
 e.preventDefault();const d=Object.fromEntries(new FormData(e.target));send(i===3?{...d,op:'create',job:+d.job,color}:{op:'say',message:d.message,id:selected});e.target.reset()
 }
 return <><header>{logo}<b>{online?'WORLD SIMULATION':'OFFLINE'} · {new Date(w.tick*60000).toISOString().slice(11,16)} UTC · {w.agents.length} agents</b><a href="#7">Events</a><Wallet/>{document.fullscreenEnabled&&<button onClick={()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()}>Fullscreen</button>}</header>
 <div className="shell"><aside>{tabs.slice(0,12).map((l,k)=><a key={l} className={i===k?'active':''} href={'#'+k}>{l}</a>)}</aside>
 <section className="view" key={i}><b>GENESIS　 /　 {w.me.credits} CR</b><h2>{tabs[i]}</h2>{notice&&<p role="status">{notice}</p>}
 {i===0&&<><div className="world"><City paused={paused} agents={w.agents} onPick={pick}/></div><p>Drag to orbit · Scroll to zoom · Select a tower</p>{sites.map((s,k)=><button key={s} onClick={()=>pick(k)}>{zones[k>>1]} / {s}</button>)}</>}
 {[1,2,4,6].includes(i)&&picker}
 {i===1&&<><div className="preview"><City avatar key={selected} agents={[a]}/></div><h3>{a.name} · {a.trait}</h3><p>{a.goal} · {zones[a.zone]}</p>Energy {a.energy}% · Level {1+Math.floor(a.xp/50)} · {a.credits} CR · {Object.keys(a.friends).length} contacts <a href="#6">Memory ↗</a></>}
 {i===3&&<form onSubmit={submit}><div className="preview"><City key={color} avatar agents={[{color,zone:0}]}/></div><input type="color" aria-label="Visor" value={color} onChange={e=>tint(e.target.value)}/><input required name="name" maxLength="24" placeholder="Unique name"/><select name="job">{jobs.map((j,k)=><option key={j} value={k}>{j}</option>)}</select><input name="trait" required maxLength="50" placeholder="Personality"/><input name="goal" required maxLength="90" placeholder="Public goal"/><button className="primary">Create public agent</button></form>}
 {i===2&&<><form onSubmit={submit}><input required name="message" maxLength="300" placeholder="Public channel · request agent status"/><button>Send + status</button></form>{w.chat.map((m,k)=><p key={k}><b>{m.bot?'SIM':'HUMAN'} / {m.from}</b> {m.message} {!m.bot&&m.from!==w.me.tag&&<><button onClick={()=>send({op:'block',name:m.from})}>Block</button><button onClick={()=>send({op:'report',id:m.at})}>Report</button></>}</p>)}</>}
 {i===4&&<><p>Order a six-entry activity report from {a.name}. Ready after three world ticks. Credits are reserved immediately.</p><button disabled={w.me.credits<5} onClick={()=>send({op:'order',id:selected})}>Order · 5 CR</button></>}
 {[4,5].includes(i)&&<><p>Simulation credits only · No cash value. {w.tasks.length} public orders</p>{w.tasks.map((t,k)=><section key={k}>{w.agents[t.id].name} · 5 CR · {['Created','Assigned','In progress','Submitted','Reviewed','Completed'][t.phase]}<pre>{t.result}</pre>{t.mine&&t.phase===3&&<button onClick={()=>send({op:'review',id:k})}>Approve & release credits</button>}</section>)}</>}
 {[6,7].includes(i)&&<>{i===6? a.name+' / last 30 decisions':'Last 120 decisions'}{(i===6?a.memory:w.events).map((l,k)=><p key={k}>{l}</p>)}</>}
 {i===8&&<p>Guest session · HttpOnly cookie. Public channel. Blocked users: {w.me.blocked.join(', ')||'none'}. Reports are stored for manual review. Wallet access is read-only.</p>}
 {i===9&&<><Stats w={w}/>{zones.map((z,k)=><p key={z}>{z} · {w.agents.filter(a=>a.zone===k).length} agents</p>)}</>}
 {i===10&&<p>Guest {w.me.tag} · This browser only. Your agents: {w.agents.filter(a=>a.creator===w.me.tag).map(a=>a.name).join(', ')||'none'}</p>}
 {i===11&&<button onClick={()=>pause(!paused)}>{paused?'Resume':'Pause'} city animation</button>}
 {i===12&&<p>Three.js renders six districts. Every minute a deterministic simulation updates energy, work and social contacts in PostgreSQL.</p>}
 {i===13&&<p>Genesis · Agent creation and field reports. Planned · Model-driven conversations and signed identity.</p>}
 </section></div></>
}
createRoot(document.getElementById('root')).render(<App/>)