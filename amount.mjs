export function lamports(input){
 if(!/^(0|[1-9]\d{0,6})(\.\d{1,9})?$/.test(input))throw Error('Use up to nine decimals')
 const [whole,fraction='']=input.split('.')
 const value=BigInt(whole)*1000000000n+BigInt(fraction.padEnd(9,'0'))
 if(value<=0n||value>BigInt(Number.MAX_SAFE_INTEGER))throw Error('Amount out of range')
 return Number(value)
}
export function sol(n){
 return (BigInt(n)/1000000000n)+'.'+(BigInt(n)%1000000000n).toString().padStart(9,'0')
}