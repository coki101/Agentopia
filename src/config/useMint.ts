import {useEffect,useState} from 'react'
import {brand,buyLink} from './brand.mjs'
import {isMintAddress} from './contract.mjs'

// A cached page must never use a successful check for a different deployment's mint.
export function useMint(currency:string){
 const config=brand.tokens[currency],mint=config.mint
 const valid=isMintAddress(mint)
 const [checked,save]=useState<{mint:string,ok:boolean,buy:string,until:number}|null>(null)
 useEffect(()=>{
  if(!valid)return
  let alive=true,timer:ReturnType<typeof setTimeout>
  const controller=new AbortController()
  async function refresh(){
   let ok=false,buy=''
   try{
    const query=new URLSearchParams({currency,expected:mint,decimals:String(config.decimals)})
    const r=await fetch('/mint?'+query,{cache:'no-store',signal:AbortSignal.any([controller.signal,AbortSignal.timeout(12000)])})
    const data=r.ok?await r.json():null
    ok=data?.mint===mint&&data?.verified===true
    if(ok&&data.buy===buyLink(config))buy=data.buy
   }catch{/* Fail closed on RPC or network errors. */}
   if(!alive)return
   save({mint,ok,buy,until:Date.now()+90000})
   timer=setTimeout(refresh,ok?60000:30000)
  }
  refresh()
  return ()=>{alive=false;clearTimeout(timer);controller.abort()}
 },[currency,mint,valid,config])
 const verified=valid&&checked?.mint===mint&&checked.ok&&Date.now()<checked.until
 const active=()=>verified&&Date.now()<checked.until
 return {valid,mint,verified,checking:valid&&checked?.mint!==mint,buy:verified?checked.buy:'',active}
}
