export const MAINNET='5eykt4UsFv8P8NJdTREpY1vzqKqZKvdpKuc147dw2N9d'
export async function rpc(method,params=[]){
 const url=process.env.SOLANA_RPC||'https://api.mainnet-beta.solana.com'
 const res=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({jsonrpc:'2.0',id:1,method,params}),signal:AbortSignal.timeout(9000)})
 if(!res.ok)throw Error(method+' HTTP '+res.status)
 const data=await res.json()
 if(data.error)throw Error(method+' RPC '+data.error.code)
 return data.result
}
export async function validMint(mint,decimals){
 if(await rpc('getGenesisHash')!==MAINNET)return false
 const a=(await rpc('getAccountInfo',[mint,{encoding:'jsonParsed',commitment:'finalized'}])).value
 return !!a&&['spl-token','spl-token-2022'].includes(a.data?.program)&&a.data.parsed?.type==='mint'&&a.data.parsed.info?.isInitialized===true&&a.data.parsed.info.decimals===decimals
}