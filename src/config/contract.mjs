import bs58 from 'bs58';
// Format-only validation; /mint separately verifies the initialized account on Solana mainnet.
export function isMintAddress(value){
 if(typeof value!=='string'||value.length<32||value.length>44)return false
 try{return bs58.decode(value).length===32}catch{return false}
}
