import React,{useEffect,useState} from 'react'
import {brand,paths} from './config/brand.mjs'
import {Wallet} from './Access'
import {plots,sites} from './City'

async function api(path,method='GET'){
 const r=await fetch('/api/v1'+path,{method,headers:method==='GET'?{}:{'content-type':'application/json','x-world':'worldzero'},body:method==='GET'?undefined:'{}',cache:'no-store'})
 if(!r.ok)throw Error(r.status===401?'Sign in again with Phantom.':r.status===403?'Access restricted.':'Registry unavailable. Retry shortly.')
 return r.json()
}
const page=location.pathname
const national=page===paths.nation
function Atlas(){
 return <figure className="atlas">
  <svg viewBox="-35 -26 70 52" role="img" aria-label="Aureon City district coordinates">
   {[8,16,24].map(r=><circle key={r} r={r} fill="none" stroke="#90d5ea44" strokeWidth=".15"/>)}
   {plots.map(([x,y],i)=><g key={i}><line x1={plots[0][0]} y1={plots[0][1]} x2={x} y2={y} stroke="#5ddced80" strokeWidth=".16"/>
    <circle cx={x} cy={y} r={i? .85:1.55} fill={i?'#62ffff':'#ffd78d'}><title>{sites[i]}</title></circle>
    <text x={x} y={y+2.7} fontSize="1.25" textAnchor="middle" fill="#ecffff">{i+1}</text></g>)}
  </svg>
  <figcaption>{brand.capital} · City coordinates</figcaption>
 </figure>
}
function Citizen({wallet,refresh}){
 const [state,set]=useState(null),[error,fail]=useState('')
 const load=React.useCallback(async()=>{
  fail('');set(null)
  const me=await api('/me')
  const citizen=me.memberships.includes('aureon')
  const accounts=citizen?await api('/nations/aureon/accounts'):[]
  set({citizen,accounts})
 },[])
 useEffect(()=>{if(wallet)load().catch(e=>fail(e.message))},[wallet,load])
 async function join(){
  try{await api('/nations/aureon/citizenship','POST');await load()}catch(e){fail(e.message)}
 }
 return <div className="citizen"><Wallet w={{wallet}} refresh={refresh}/>
 {wallet&&state&&!state.citizen&&<button type="button" onClick={join}>Join {brand.nation} · virtual citizenship</button>}
 {wallet&&state?.citizen&&<section><b>Citizen · Virtual balances</b>
 {state.accounts.map(a=><p key={a.id}>{a.units} {a.ticker} minor units · {a.kind}</p>)}
 {!state.accounts.length&&<button type="button" onClick={join}>Open empty virtual account</button>}</section>}
 {error&&<p role="alert">{error}</p>}</div>
}
export function Portal({contract}){
 const [data,set]=useState(null),[error,fail]=useState('')
 const refresh=React.useCallback(async()=>{
  try{
   if(page===paths.authority){set({overview:await api('/authority/overview')});return}
   const [world,nations,aureon,cities]=await Promise.all([api('/world'),api('/nations'),api('/nations/aureon'),api('/nations/aureon/cities')])
   let wallet=null
   if(national){
    const r=await fetch('/state',{method:'POST',headers:{'Content-Type':'application/json','X-World':'genesis','X-Nation':'aureon'},body:'{}'})
    if(!r.ok)throw Error('Session unavailable')
    wallet=(await r.json()).wallet
   }
   set({world,nations,aureon,capital:cities.find(c=>c.capital)?.name,wallet})
  }catch(e){set(null);fail(e.message)}
 },[])
 useEffect(()=>{refresh()},[refresh])
 const title=national?brand.nation:page===paths.registry?'Nations':page===paths.map?'World atlas':page===paths.authority?'Authority':brand.world
 return <div className="portal">
  <div className="portalTop"><a className="brand" href={paths.home}><img src="/wz.svg" alt=""/>{brand.world}</a>
  <div className="portalLinks">{[[paths.dashboard,'Overview'],[paths.map,'World'],[paths.registry,'Nations'],[paths.nation,'Aureon']].map(([path,label])=><a key={path} aria-current={page===path?'page':undefined} href={path}>{label}</a>)}</div></div>
  <section className="portalBody">
   <div><small>{national?brand.nationTitle:brand.slogan}</small><h1>{title}</h1>
   {!data?<p role="status">{error||'Reading registry…'}</p>:data.overview?<p>{data.overview.nations} nations · {data.overview.active_policies} active fee policies · Read only</p>:<>
    <p>{data.world.name} · {data.world.ticker} {brand.tokens.global.provisional?'(proposed)':''} · Virtual economy</p>
    {page===paths.registry?<div>{data.nations.map(n=>n.id==='aureon'?<a key={n.id} className="btn" href={paths.nation}>{n.name} · {n.status} ↗</a>:<p key={n.id}>{n.name} · {n.status}</p>)}</div>:<>
    <h2>{data.aureon.name} · {data.capital}</h2>
    <p>{data.aureon.status} · {data.aureon.currencies?.join(', ')} · {data.aureon.citizens} {data.aureon.citizens===1?'citizen':'citizens'} · {data.aureon.agents} AI agents</p>
    {national?<><p>CR are legacy game credits. National units are virtual. SOL remains in your external wallet.</p>
    {data.aureon.status==='active'&&<><a className="primary" href={paths.city}>EXPLORE CITY ↗</a> <a className="primary" href={paths.play}>PLAY IN AUREON ↗</a></>}
    <Citizen key={data.wallet||'guest'} wallet={data.wallet} refresh={refresh}/></>:<a className="primary" href={paths.nation}>EXPLORE AUREON ↗</a>}
    </>}
   </>}</div>
   {national&&data&&<Atlas/>}
  </section>
  {national&&contract}
 </div>
}

