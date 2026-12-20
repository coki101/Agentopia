import {brand,paths} from './config/brand.mjs'
import React,{useEffect,useState} from 'react'
async function api(data){
 const r=await fetch('/access',{method:'POST',headers:{'Content-Type':'application/json','X-World':'genesis'},body:JSON.stringify(data)})
 if(!r.ok)throw Error(r.status===429?'Limit reached':r.status===401?'Sign in again':'Service unavailable')
 return r.json()
}
export function Wallet({w,refresh}){
 const [info,set]=useState(null),[error,msg]=useState(''),[busy,lock]=useState(false)
 const provider=(window as Window & {phantom?: {solana?:any}}).phantom?.solana
 const logout=React.useCallback(async()=>{
 await api({op:'logout'});set(null);await refresh()
 },[refresh])
 useEffect(()=>{
 const clear=()=>logout().catch(()=>msg('Sign out failed'))
 provider?.on('disconnect',clear);provider?.on('accountChanged',clear)
 return ()=>{provider?.off('disconnect',clear);provider?.off('accountChanged',clear)}
 },[provider,logout])
 async function run(op){
 lock(true);msg('')
 try{
 if(op==='exit'){await logout();if(provider?.isConnected)await provider.disconnect()}
 else if(op==='read')set(await api({op:'portfolio'}))
 else{
 if(!provider?.isPhantom)throw Error('Open in Phantom or install the extension')
 const address=(await provider.connect()).publicKey.toString()
 const {challenge}=await api({op:'challenge',address})
 const {signature}=await provider.signMessage(new TextEncoder().encode(challenge),'utf8')
 await api({op:'verify',address,signature:btoa(String.fromCharCode(...signature))})
 await refresh()
 }
 }catch(e){msg(e.message||'Cancelled')}finally{lock(false)}
 }
 return <div className="wallet">{w.wallet&&<a href={paths.play+"#5"} className="fundLink">↗ SOL</a>}{w.wallet&&<button type="button" disabled={busy} onClick={()=>run('read')}>Mainnet · Balance & history</button>}<button type="button" disabled={busy} onClick={()=>run(w.wallet?'exit':'login')}>{busy?'Pending…':w.wallet?'Sign out '+w.wallet.slice(0,5)+'…':'Sign in · Phantom'}</button>
 {error&&<p role="alert">{error}</p>}
 {info&&info.address===w.wallet&&<section><button type="button" onClick={()=>set(null)}>Close</button><h3>{info.sol} SOL · Mainnet</h3><a href={'https://explorer.solana.com/address/'+info.address}>{info.address} ↗</a>
 {info.recent?.map(t=><p key={t.signature}><a href={'https://explorer.solana.com/tx/'+t.signature}>{t.signature.slice(0,18)}… · {t.failed?'Failed':'Success'} ↗</a></p>)}
 {!info.recent?.length&&<p>{info.recent?'No recent transactions':'History unavailable'}</p>}</section>}</div>
}
let worker:Worker,active=false
async function local(a,job,message,progress){
 const LM=(window as Window & {LanguageModel?:any}).LanguageModel
 if(LM&&await LM.availability()!=='unavailable'){
 const session=await LM.create({monitor(m){m.addEventListener('downloadprogress',e=>progress(Math.round(e.loaded*100)+'%'))}})
 try{return await session.prompt(context(a,job)+'\nVisitor: '+message,{signal:AbortSignal.timeout(60000)})}finally{session.destroy()}
 }
 if(active)throw Error('Another question is in progress')
 worker??=new Worker(new URL('./inference.ts',import.meta.url),{type:'module'})
 active=true
 return new Promise((resolve,reject)=>{
 const end=()=>{clearTimeout(timer);active=false;worker.onmessage=null;worker.onerror=null}
 const fail=reason=>{end();worker.terminate();worker=null;reject(Error(reason))}
 const timer=setTimeout(()=>fail('Local model timed out'),180000)
 worker.onerror=e=>fail(e.message||'Worker unavailable')
 worker.onmessage=({data})=>{
 if(data.progress)return progress(data.progress)
 if(data.error)return fail(data.error)
 end();resolve(data.answer)
 }
 worker.postMessage({system:context(a,job),message})
 })
}
function context(a,job){return 'You are '+a.name+', a fictional '+job+' in '+brand.nation+'. Use only the supplied memories for factual claims. Never invent dates or events. The first entry is most recent. If unknown, say so. Reply briefly in the visitor language. Personality: '+a.trait+'. Goal: '+a.goal+'. Memories: '+a.memory.slice(0,3).join(' / ')}
export function Talk({a,job,id,w}){
 const [busy,lock]=useState(false),[reply,set]=useState(''),[cloud,choose]=useState(false)
 return <details><summary>Generative AI · Talk to {a.name}</summary><p>Private session · Local generation may download hundreds of MB on first use. AI responses can be inaccurate.</p>
 {w.enabled&&w.wallet&&<label><input type="checkbox" checked={cloud} onChange={e=>choose(e.target.checked)}/> Send this question and public agent memories to the cloud model</label>}
 {cloud&&w.wallet&&w.enabled&&a.creator===w.me.tag&&<button type="button" disabled={busy||!!a.nextAction} onClick={async()=>{
 lock(true)
 try{set((await api({op:'plan',id,message:'plan'})).answer)}catch(e){set(e.message)}finally{lock(false)}
 }}>Let cloud AI choose next tick · work, rest or socialize</button>}
 {w.neural&&<form onSubmit={async e=>{
 e.preventDefault()
 const message=e.currentTarget.queryText.value.trim()
 if(!message||busy)return
 lock(true)
 try{set('MiniLM · '+(await api({op:'recall',id,message})).answer)}catch(e){set(e.message)}finally{lock(false)}
 }}><p>Cloud memory search · MiniLM on this server · English · no downloads</p><input required name="queryText" maxLength={300} placeholder="What have you been working on?"/><button disabled={busy} type="submit">Search memories</button></form>}
 <form onSubmit={async e=>{
 e.preventDefault();const message=e.currentTarget.question.value.trim();if(!message||busy)return
 lock(true);set('Generating…')
 try{const remote=cloud&&w.wallet&&w.enabled
 const answer=remote?(await api({op:'ask',id,message})).answer:await local(a,job,message,set)
 set((remote?'Cloud AI':'Local AI')+' / '+a.name+' · '+answer)
 }catch(e){set('Generation unavailable · '+e.message)}finally{lock(false)}
 }}><input name="question" maxLength={300} required placeholder="Ask about a recent memory"/><button type="submit" disabled={busy}>{cloud&&w.wallet&&w.enabled?'Ask cloud AI':'Load & ask local AI'}</button></form><p aria-live="polite">{reply}</p><div><b>WORLD LOG · LATEST VERIFIED SIMULATION EVENTS</b>{a.memory.slice(0,3).map(line=><p key={line}>{line}</p>)}</div></details>
}