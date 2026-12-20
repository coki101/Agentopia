import {isMintAddress} from './contract.mjs'
// Public configuration. Stable IDs are distinct from display names and tickers.
export const brand = {
  world:'WORLDZERO', nation:'AUREON', capital:'Aureon City',
  slogan:'Civilization Starts Here.',
  mission:'Create a Nation. Launch a Currency. Build an Economy. Shape a Civilization.',
  nationTitle:'The Genesis Nation', x:'',
  tokens:{
    global:{ticker:'WZERO',provisional:true,mint:'',network:'mainnet-beta',decimals:null,buy:''},
    national:{ticker:'AUR',provisional:false,mint:'',network:'mainnet-beta',decimals:null,buy:''}
  }
}
export const paths={city:'/nations/aureon/city',home:'/',dashboard:'/app',map:'/world',registry:'/nations',nation:'/nations/aureon',play:'/nations/aureon/play',authority:'/authority'}
export function legacyTarget(path,query,hash){
  return path===paths.dashboard && /^#(?:[0-9]|1[0-3])$/.test(hash) ? paths.play+query+hash : null
}
export function buyLink(token){
  if(!isMintAddress(token.mint)||!token.buy||token.network!=='mainnet-beta'||!Number.isInteger(token.decimals)||token.decimals<0||token.decimals>255)return ''
  try{
    const url=new URL(token.buy==='jupiter'?'https://jup.ag/swap/SOL-'+token.mint:token.buy)
    return url.origin==='https://jup.ag'&&!url.username&&!url.password&&!url.search&&!url.hash&&url.pathname==='/swap/SOL-'+token.mint?url.href:''
  }catch{return ''}
}
