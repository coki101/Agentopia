import React,{useState,useRef} from 'react'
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
 try{
 const result=await wallet.signAndSendTransaction(q.tx)
 receipt(result.signature);msg('Submitted · check confirmation before making another transfer.')
 }catch(e){msg(e.code===4001?'Rejected by user':'Submission uncertain. Check Phantom history before retrying.')}
 }
 return <section className="pay"><b>SOLANA MAINNET · REAL SOL</b><h3>Wallet transfer</h3>
 <p>Separate from simulation credits. Transfers are irreversible. Verify the full recipient in Phantom.</p>
 {signature?<><a href={'https://explorer.solana.com/tx/'+signature}>View receipt ↗ {signature}</a><button type="button" disabled={busy} onClick={()=>run(async()=>{
 const [s]=await rpc('getSignatureStatuses',[signature],{searchTransactionHistory:true})
 msg(!s?'Pending or unknown':s.err?'Failed':s.confirmationStatus)
 })}>Check status</button></>:quote?<><p>From {address}</p><p>To {quote.to}</p><p>Amount {sol(quote.amount)} SOL · Fee {sol(quote.fee)} SOL</p><h3>Total {sol(BigInt(quote.amount)+BigInt(quote.fee))} SOL</h3><button type="button" disabled={busy} onClick={()=>set(null)}>Cancel</button><button type="button" disabled={busy} onClick={()=>run(submit)}>Review and approve in Phantom</button></>:<form onSubmit={e=>{e.preventDefault();const form=e.currentTarget;run(()=>prepare(form))}}><input name="recipient" placeholder="Recipient wallet · full address" required maxLength={44} disabled={busy}/><input name="amount" inputMode="decimal" placeholder="Amount in SOL" required disabled={busy}/><button type="submit" disabled={busy}>Simulate & review</button></form>}
 <p role="status">{busy?'Waiting…':notice}</p></section>
}