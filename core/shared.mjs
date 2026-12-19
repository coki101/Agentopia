import {hash} from '../identity.mjs'
export const walletId=address=>hash('wallet:'+address)
export function deny(statusCode){throw Object.assign(new Error('Request unavailable'),{statusCode})}
export function paging(q={}){
 const {limit='20',offset='0'}=q
 if(![limit,offset].every(v=>typeof v==='string'&&/^(0|[1-9]\d{0,5})$/.test(v))||+limit<1||+limit>100)deny(400)
 return [+limit,+offset]
}
export function nation(req){
 const id=req.params.id
 if(!/^[a-z][a-z0-9-]{0,47}$/.test(id))deny(400)
 return id
}
export function requestBody(body){
 const uuid=/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i
 if(!body||Object.keys(body).some(k=>!['source','destination','amount','requestId','reversalOf'].includes(k)))deny(400)
 const {source,destination,amount,requestId,reversalOf=null}=body
 if(![source,destination,requestId,...(reversalOf===null?[]:[reversalOf])].every(v=>typeof v==='string'&&uuid.test(v))||
 source.toLowerCase()===destination.toLowerCase()||typeof amount!=='string'||!/^[1-9]\d{0,17}$/.test(amount))deny(400)
 return {source,destination,amount,requestId,reversalOf}
}
export const isAuthority=roles=>roles.some(r=>r.nation_id===null&&['world_owner','world_admin'].includes(r.role_id))
export const eligible=(kind,policies)=>['eligible_revenue','citizen_trade','international_market','property','exchange','service_export','rights_transfer','own_license'].includes(kind)&&policies.some(p=>p.kind===kind&&p.active===true)
