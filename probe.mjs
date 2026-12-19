import {PublicKey,Transaction,SystemProgram} from '@solana/web3.js'
import {MAINNET} from './network.mjs'
// Read only. No signing material, no send method. Simulate a single lamport between public validator identities.
export async function probe(rpc){
 const hash=await rpc('getGenesisHash')
 if(hash!==MAINNET)throw Error('Network mismatch')
 const {current}=await rpc('getVoteAccounts')
 const ids=[...new Set(current.filter(v=>v.activatedStake>0).map(v=>v.nodePubkey))].slice(0,20)
 const {value}=await rpc('getMultipleAccounts',[ids,{encoding:'base64',commitment:'confirmed'}])
 const [fromPubkey,toPubkey]=ids.filter((id,i)=>value[i]?.owner===SystemProgram.programId.toBase58()&&!value[i].data[0]&&value[i].lamports>2000000&&PublicKey.isOnCurve(id)).map(id=>new PublicKey(id))
 if(!toPubkey)throw Error('No test pair available')
 const config={commitment:'confirmed'}
 const {value:block}=await rpc('getLatestBlockhash',[config])
 const tx=new Transaction({feePayer:fromPubkey,recentBlockhash:block.blockhash}).add(SystemProgram.transfer({fromPubkey,toPubkey,lamports:1}))
 const {value:fee}=await rpc('getFeeForMessage',[tx.serializeMessage().toString('base64'),config])
 const raw=tx.serialize({requireAllSignatures:false,verifySignatures:false}).toString('base64')
 const {context,value:sim}=await rpc('simulateTransaction',[raw,{...config,encoding:'base64',sigVerify:false}])
 if(sim.err||!Number.isSafeInteger(fee))throw Error('Preflight failed '+JSON.stringify(sim.err))
 return {hash,slot:context.slot,fee,units:sim.unitsConsumed,submitted:false}
}