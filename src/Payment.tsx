import {QRCodeSVG} from 'qrcode.react'
import React,{useState,useRef,useEffect} from 'react'
import {Buffer} from 'buffer'
import {lamports,sol} from '../amount.mjs'
async function rpc(method,...params){
 const r=await fetch('/access',{method:'POST',headers:{'X-World':'genesis','Content-Type':'application/json'},body:JSON.stringify({op:'network',method,params})})
 if(!r.ok)throw Error('Mainnet RPC unavailable or session expired. Check your connection before proceeding.')
 return (await r.json()).data.value
}
const base64=data=>Buffer.from(data).toString('base64')
export default function Payment({address}){
 const [quote,set]=useState(null),[notice,msg]=useState(''),[busy,lock]=useState(false),[signature,receipt]=useState('')
 const guard=useRef(false)
 const [mode,tab]=useState('Send'),[balance,update]=useState(null),[confirmed,finish]=useState(false),[uncertain,hold]=useState(false)
 const key='sol-receipt-'+address
 const refresh=React.useCallback(async()=>{const value=await rpc('getBalance',address,{commitment:'confirmed'});if(Number.isSafeInteger(value))update(sol(value))},[address])
 useEffect(()=>{
 refresh().catch(()=>msg('Balance unavailable · refresh to retry'))
 const saved=sessionStorage.getItem(key)
 if(saved==='pending')hold(true)
 else if(saved&&/^[1-9A-HJ-NP-Za-km-z]{64,90}$/.test(saved))receipt(saved)
 },[refresh,key])
 const status=React.useCallback(async()=>{
 const [s]=await rpc('getSignatureStatuses',[signature],{searchTransactionHistory:true})
 const done=s&&['finalized','confirmed'].includes(s.confirmationStatus)
 msg(!s?'Pending or unknown':s.err?'Transaction failed':s.confirmationStatus)
 if(done){finish(true);refresh().catch(()=>{})}
 },[refresh,signature])
 useEffect(()=>{
 if(!signature||confirmed)return
 let n=0
 const timer=setInterval(()=>{if(++n>=5)clearInterval(timer);status().catch(()=>msg('Status unavailable · check Explorer'))},7000)
 return ()=>clearInterval(timer)
 },[signature,confirmed,status])
 async function run(fn){
 if(guard.current)return
 guard.current=true;lock(true);msg('')
 try{await fn()}catch(e){msg(e.message||'Cancelled')}finally{lock(false);guard.current=false}
 }
 function provider(){
 const p=(window as Window & {phantom?: {solana?:any}}).phantom?.solana
 if(!p?.isPhantom||p.publicKey?.toString()!==address)throw Error('Reconnect the signed Phantom account')
 return p
 }
 async function prepare(form){
 provider()
 Object.assign(window,{Buffer})
 const {PublicKey,Transaction,SystemProgram}=await import('@solana/web3.js')
 const from=new PublicKey(address),to=new PublicKey(form.recipient.value.trim())
 if(from.equals(to)||!PublicKey.isOnCurve(to.toBytes()))throw Error('Use another standard wallet address')
 const amount=lamports(form.amount.value.trim())
 const config={commitment:'confirmed'}
 const [account,balance,block]=await Promise.all([rpc('getAccountInfo',to.toString(),{...config,encoding:'base64'}),rpc('getBalance',address,config),rpc('getLatestBlockhash',config)])
 if(!account||account.executable||account.owner!==SystemProgram.programId.toString()||account.data[0])throw Error('Only existing, initialized SOL wallets are supported')
 const tx=new Transaction({feePayer:from,recentBlockhash:block.blockhash}).add(SystemProgram.transfer({fromPubkey:from,toPubkey:to,lamports:amount}))
 const fee=await rpc('getFeeForMessage',base64(tx.serializeMessage()),config)
 if(!Number.isSafeInteger(fee)||fee<0||BigInt(balance)<BigInt(amount)+BigInt(fee))throw Error('Unavailable fee or insufficient SOL')
 const sim=await rpc('simulateTransaction',base64(tx.serialize({requireAllSignatures:false,verifySignatures:false})),{...config,encoding:'base64',sigVerify:false})
 if(sim.err)throw Error('Simulation failed. Nothing submitted.')
 set({tx,amount,fee,to:to.toString(),until:Date.now()+35000})
 }
 async function submit(){
 const q=quote;set(null)
 if(Date.now()>q.until)throw Error('Quote expired. Review again.')
 const wallet=provider()
 sessionStorage.setItem(key,'pending')
 try{
 const result=await wallet.signAndSendTransaction(q.tx)
 if(!result.signature)throw Error('Missing receipt')
 sessionStorage.setItem(key,result.signature);receipt(result.signature);msg('Submitted · check confirmation before making another transfer.')
 }catch(e){if(e.code===4001)sessionStorage.removeItem(key);else hold(true);msg(e.code===4001?'Rejected by user':'Submission uncertain. Check Phantom history before retrying.')}
 }
 return <section className="pay">
 <div className="fundHead"><div><b>SOLANA · MAINNET</b><h2>{balance??'—'} SOL</h2></div><button type="button" disabled={busy} onClick={()=>run(refresh)}>Refresh balance</button></div>
 <div>{['Send','Receive','Activity'].map(item=><button type="button" aria-pressed={mode===item} key={item} disabled={busy||!!quote} onClick={()=>{tab(item);msg('')}}>{item}</button>)}</div>
 {mode==='Receive'?<div className="receive"><QRCodeSVG size={168} marginSize={4} value={address}/><div><h3>Receive native SOL</h3><code>{address}</code><button type="button" onClick={()=>run(async()=>{await navigator.clipboard.writeText(address);msg('Address copied')})}>Copy address</button></div></div>:
 mode==='Activity'?<a href={'https://explorer.solana.com/address/'+address} target="_blank" rel="noreferrer">Open account history on Solana Explorer ↗</a>:
 uncertain?<p>Submission uncertain. Check your wallet history before proceeding. <button type="button" onClick={()=>{sessionStorage.removeItem(key);hold(false);msg('')}}>I verified my history</button></p>:
 signature?<><p><a target="_blank" rel="noreferrer" href={'https://explorer.solana.com/tx/'+signature}>View receipt ↗ {signature}</a></p><button type="button" disabled={busy} onClick={()=>run(status)}>Check status</button>{confirmed&&<button type="button" onClick={()=>{sessionStorage.removeItem(key);receipt('');finish(false);msg('')}}>New transfer</button>}</>:quote?<><p>From {address}</p><p>To {quote.to}</p><p>Amount {sol(quote.amount)} SOL · Fee {sol(quote.fee)} SOL</p><h3>Total {sol(BigInt(quote.amount)+BigInt(quote.fee))} SOL</h3><button type="button" disabled={busy} onClick={()=>set(null)}>Cancel</button><button type="button" disabled={busy} onClick={()=>run(submit)}>Review and approve in Phantom</button></>:<form onSubmit={e=>{e.preventDefault();const form=e.currentTarget;run(()=>prepare(form))}}><label>Recipient<input name="recipient" placeholder="Full address · existing Solana wallet" required maxLength={44} disabled={busy}/></label><label>Amount · SOL<input name="amount" inputMode="decimal" placeholder="0.000000000" required disabled={busy}/></label><small>Real SOL only. Transfers are irreversible. Check the recipient in Phantom. Simulation credits have no cash value.</small><button type="submit" disabled={busy}>Simulate & review →</button></form>}
 <div role="status">{busy?'Waiting…':notice}</div></section>
}