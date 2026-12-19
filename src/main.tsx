import '@fontsource-variable/manrope'
import '@fontsource/cinzel/600.css'
import {Sound,Timeline,Activity,Directory,Archive} from './Details'
const Payment=React.lazy(()=>import('./Payment'))
import {Wallet,Talk} from './Access'
import React,{useEffect,useState} from 'react'
import {createRoot} from 'react-dom/client'
import {brand,paths,legacyTarget,buyLink} from './config/brand.mjs'
import {Portal} from './Portal'
import {isMintAddress} from './config/contract.mjs'
import {City,sites} from './City'
import {jobs,zones} from '../engine.mjs'
import './style.css'
import {Icon,Command,World} from './Genesis'
const tabs='World|Agents|Social Hub|Agent Factory|Marketplace|Economy|Memory Vault|Events|Security|Analytics|Profile|Settings|Technology|Roadmap'.split('|')
const link=i=>paths.play+'#'+i
const logo=<a href="/" className="brand"><img alt="" src="/crest.png"/>{brand.world}</a>
function Contract({currency='global'}){
 const project=brand.tokens[currency],buy=buyLink(project)
 const mint=project.mint.trim(),ticker='$'+project.ticker.replace(/^\$/,'')
 const syntactic=isMintAddress(mint)
 const [verified,setVerified]=useState(false),[checking,setChecking]=useState(syntactic),[copyState,setCopyState]=useState('COPY CA')
 useEffect(()=>{
  if(!syntactic)return
  const controller=new AbortController()
  const verify=()=>fetch('/mint?currency='+currency,{signal:controller.signal,cache:'no-store'}).then(r=>r.ok?r.json():false).then(v=>{setVerified(v===true);setChecking(false)}).catch(()=>{if(!controller.signal.aborted){setVerified(false);setChecking(false)}})
  verify();const interval=setInterval(verify,90000)
  return ()=>{clearInterval(interval);controller.abort()}
 },[syntactic,currency])
 useEffect(()=>{if(copyState==='COPY CA')return;const timer=setTimeout(()=>setCopyState('COPY CA'),2400);return ()=>clearTimeout(timer)},[copyState])
 const status=!mint?'No official mint configured · Copy and buy unavailable':!syntactic?'Invalid mint format':checking?'Verifying on Solana mainnet':verified?(buy?'Verified on Solana mainnet':'Verified mint · No approved buy link'):'Mint not verified · buy disabled'
 const copyCA=async()=>{
  if(!syntactic)return
  try{await navigator.clipboard.writeText(mint);setCopyState('COPIED')}
  catch{setCopyState('SELECT CA');const el=document.getElementById('agentopia-mint');if(el){const range=document.createRange();range.selectNodeContents(el);const selection=window.getSelection();selection?.removeAllRanges();selection?.addRange(range)}}
 }
 return <section className="contract ca-bar" aria-label="Token contract address">
  <div className="ca-heading"><i className="sol"/><span>SOLANA · {ticker}</span></div>
  <div className="ca-address"><code id="agentopia-mint" className={!syntactic?'ca-pending':''} title="Full contract address">{mint||'Awaiting official token launch'}</code><span className={'ca-status '+(verified?'verified':'')} role="status">{status}</span></div>
  <div className="ca-buttons"><button type="button" className="ca-copy" disabled={!verified} onClick={copyCA}><Icon n={12}/>{copyState}</button>
  {syntactic&&verified&&buy?<a className="primary ca-buy" target="_blank" rel="noopener noreferrer" href={buy}>BUY {ticker} ↗</a>:<button type="button" className="primary ca-buy" disabled><Icon n={4}/>BUY {ticker}</button>}</div>
 </section>
}

function Stats({w}){
 const done=w?.tasks.filter(t=>t.phase===5).length
 return <section className="stats"><b><Icon n={0}/>Aureon Simulation <i className="signal"/></b>{['Active Agents','AI Residents','Completed Tasks','Virtual Activity'].map((l,i)=><div key={l}><Icon n={[1,2,13,5][i]}/><strong>{w?[w.agents.filter(a=>a.energy>=20).length,w.agents.length,done,done*5+' CR'][i]:'—'}</strong><small>{l}</small></div>)}</section>
}
function Home({w}){
 return <main><header>{logo}<nav>{[0,1,4,12,13].map(i=><a key={tabs[i]} href={link(i)}>{i===1?'AI Agents':tabs[i]}</a>)}</nav>{/^https:\/\/x\.com\//.test(brand.x)?<a href={brand.x}>𝕏</a>:<span title="Official account pending" role="img" aria-label="X account pending">𝕏</span>}<a className="primary" href={paths.dashboard}>LAUNCH APP</a></header>
 <article><div className="copy"><b>GENESIS</b><h1>{brand.world}</h1><h3>{brand.slogan}</h3><p>{brand.mission}</p>
 <a className="primary" href={paths.dashboard}>ENTER {brand.world}</a><a className="btn" href={paths.map}>EXPLORE WORLD　↗</a></div></article>
 <Contract/><Stats w={w}/><footer>{['Autonomous Intelligence','Digital Society','Agent Economy'].map((l,i)=><a key={l} style={{backgroundPosition:'center,'+'center '+i*50+'%'}} href={link([1,2,4][i])}><small>0{i+1}　/　GENESIS</small>{l}<span>↗</span></a>)}</footer></main>
}
const route=()=>tabs[+location.hash.slice(1)]?+location.hash.slice(1):0
function App(){
 const [quality,setQuality]=useState(localStorage.quality||'HIGH')
 const [w,set]=useState(null),[notice,say]=useState(''),[color,tint]=useState('#00d9ff'),[paused,pause]=useState(false),[selected,select]=useState(0),[online,status]=useState(false)
 const [i,go]=useState(route)
 const send=React.useCallback(async(data:Record<string,unknown>={})=>{
 try{
 const r=await fetch('/state',{method:'POST',headers:{'Content-Type':'application/json','X-World':'genesis','X-Nation':'aureon'},body:JSON.stringify(data)})
 if(!r.ok){if(r.status===400)return say('Action unavailable. Check name, balance or task status.');throw Error()}
 set(await r.json());status(true);if(data.op)say('Saved · '+data.op)
 }catch{status(false);say('Connection interrupted · retrying')}
 },[])
 useEffect(()=>{send();const timer=setInterval(()=>send(),10000);window.onhashchange=()=>{go(route());say('')};return ()=>{clearInterval(timer);window.onhashchange=null}},[send])
 if(location.pathname==='/')return <Home w={w}/>
 if(!w)return <p>{notice||'Connecting to Aureon…'}</p>
 let a=w.agents[selected],picker=<select value={selected} onChange={e=>select(+e.target.value)}>{w.agents.map((b,k)=><option key={b.name} value={k}>{b.name} · {jobs[b.job]}</option>)}</select>
 const pick=k=>{location.hash=String([9,5,1,3,2,10,4,7,3,6,8,4][k])}
 function submit(e){
 e.preventDefault();const d=Object.fromEntries(new FormData(e.target));send(i===3?{...d,op:'create',job:+d.job,color}:{op:'say',message:d.message,id:selected});e.target.reset()
 }
 return <Command {...{tabs,i,w,online,logo}} wallet={<Wallet w={w} refresh={send}/>}>
 {i===0?<World {...{w,selected,select,paused,quality,pick,online}}/>:<section className={"view module"+i} key={i}><b>{brand.nation}　 /　 {w.me.credits} CR</b><h2><Icon n={i}/>{tabs[i]}</h2>{notice&&<p role="status">{notice}</p>}
 {[1,2,4,6].includes(i)&&picker}
 {[1,2,4].includes(i)&&<Directory {...{w,select,selected,i}}/>}
 {i===6&&<Archive a={a} key={selected}/>}
 {[5,9].includes(i)&&<Activity w={w} economy={i===5} select={select}/>}
 {i===11&&<Sound/>}
 {i===1&&<><div className="preview"><City quality={quality} avatar key={selected} agents={[a]}/></div><h3>{a.name} · {a.trait}</h3><p>{a.goal} · {zones[a.zone]}</p>Adaptive decisions · {Object.values(a.policy||{}).flat().reduce((s:number,r:{n:number})=>s+r.n,0)} cycles · Energy {a.energy}% · Level {1+Math.floor(a.xp/50)} · {a.credits} CR · {Object.keys(a.friends).length} contacts <a href="#6">Memory ↗</a></>}
 {i===3&&<form onSubmit={submit}><div className="preview"><City key={color} avatar agents={[{color,zone:0}]}/></div><input type="color" aria-label="Visor" value={color} onChange={e=>tint(e.target.value)}/><input required name="name" maxLength={24} placeholder="Unique name"/><select name="job">{jobs.map((j,k)=><option key={j} value={k}>{j}</option>)}</select><input name="trait" required maxLength={50} placeholder="Personality"/><input name="goal" required maxLength={90} placeholder="Public goal"/><button type="submit" className="primary">Create public agent</button></form>}
 {i===2&&<><Talk key={selected} a={a} job={jobs[a.job]} id={selected} w={w}/><form onSubmit={submit}><input required name="message" maxLength={300} placeholder="Public channel · request agent status"/><button type="submit">Send + status</button></form>{w.chat.map(m=><p key={m.at+m.from}><b>{m.bot?'SIM':'HUMAN'} / {m.from}</b> {m.message} {!m.bot&&m.from!==w.me.tag&&<><button type="button" onClick={()=>send({op:'block',name:m.from})}>Block</button><button type="button" onClick={()=>send({op:'report',id:m.at})}>Report</button></>}</p>)}</>}
 {i===5&&(w.wallet?<React.Suspense fallback="Loading…"><Payment key={w.wallet} address={w.wallet}/></React.Suspense>:<section className="pay"><b>SOLANA　 /　 MAINNET</b><h2>Send & receive SOL</h2><p>Connect your Phantom wallet to view your balance, receive SOL or review a transfer. Credits are separate.</p><Wallet w={w} refresh={send}/></section>)}
 {i===4&&<><p>Order a six-entry activity report from {a.name}. Ready after three world ticks. Credits are reserved immediately.</p><button type="button" disabled={w.me.credits<5} onClick={()=>send({op:'order',id:selected})}>Order · 5 CR</button></>}
 {[4,5].includes(i)&&<><p>Simulation credits only · No cash value. {w.tasks.length} public orders</p>{w.tasks.map((t,k)=><section key={t.at+":"+t.id}>{w.agents[t.id].name} · 5 CR · {['Created','Assigned','In progress','Submitted','Reviewed','Completed'][t.phase]}<pre>{t.result}</pre>{t.mine&&t.phase===3&&<button type="button" onClick={()=>send({op:'review',id:k})}>Approve & release credits</button>}</section>)}</>}
 {[6,7].includes(i)&&<>{i===6? a.name+' / last 30 decisions':'Last 120 decisions'}<Timeline lines={i===6?a.memory:w.events}/></>}
 {i===8&&<p>{w.wallet?"Signed wallet":"Guest session"} · HttpOnly cookie. Public channel. Blocked users: {w.me.blocked.join(', ')||'none'}. Reports are stored for manual review. SOL transfers require separate Phantom approval.</p>}
 {i===9&&<><Stats w={w}/>{zones.map((z,k)=><p key={z}>{z} · {w.agents.filter(a=>a.zone===k).length} agents</p>)}</>}
 {i===10&&<p>{w.wallet?'Verified · '+w.wallet:'Guest '+w.me.tag+' · This browser only.'} Your agents: {w.agents.filter(a=>a.creator===w.me.tag).map(a=>a.name).join(', ')||'none'}</p>}
 {i===11&&<label>Rendering quality <select value={quality} onChange={e=>{localStorage.quality=e.target.value;setQuality(e.target.value)}}>{['ULTRA','HIGH','BALANCED','PERFORMANCE'].map(q=><option key={q}>{q}</option>)}</select></label>}
 {i===11&&<button type="button" onClick={()=>pause(!paused)}>{paused?'Resume':'Pause'} city animation</button>}
 {i===12&&<p>Three.js renders six districts. Agents learn from energy and social outcomes every minute on the server. Neural planning and semantic search · {w.neural?'MiniLM online':'warming up or unavailable'}. Optional external language model · {w.modelState==='paid_plan_required'?'prepaid credits required':w.modelState}.</p>}
 {i===13&&<p>Genesis · Agent creation and field reports. Available · Local generative chat and signed Phantom identity.</p>}
 </section>}</Command>
}
const redirect=legacyTarget(location.pathname,location.search,location.hash)
if(redirect)location.replace(redirect)
else{
 document.title=brand.world+' · '+(location.pathname.startsWith(paths.nation)?brand.nation:brand.slogan)
 createRoot(document.getElementById('root')!).render(
  [paths.home,paths.play].includes(location.pathname)?<App/>:<Portal contract={<Contract currency="national"/>}/>
 )
}