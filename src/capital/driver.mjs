import {board,exit,geometry,spawn,specs,step,tick,flying} from './mobility.mjs'
const slot='aureon.city.practice.v5'
export function driver(data,city,keys){
 const blocked=geometry(data,city)
 let state,paused=false,first=false,acc=0,lastSave=0,notice='',selected='Car',sense=1
 function save(){
  if(!state)return
  try{localStorage.setItem(slot,JSON.stringify(state))}catch{notice='Storage unavailable'}
 }
 function reset(b,restore){
  const fresh=spawn(b)
  if(restore)try{
   const s=JSON.parse(localStorage.getItem(slot))
   if(s&&[s.x,s.y,s.z,s.yaw,s.v,s.vy,s.charge,s.wear].every(Number.isFinite)&&s.y>=0&&s.y<=320&&
     (s.kind==='Foot'||Object.hasOwn(specs,s.kind))&&s.park&&typeof s.park==='object'&&
     (s.kind==='Foot'||Array.isArray(s.origin))&&!blocked(s.x,s.y,s.z,specs[s.kind]?.[2]||.48,flying(s.kind))){
    state=s;return
   }
  }catch{}
  state=fresh
 }
 function action(k){
  if(k==='p'){paused=!paused;keys.clear();return}
  if(!state||paused)return
  notice=''
  if(k==='c')first=!first
  if(k==='f'){
   if(state.kind==='Foot'){
    if(!board(state,selected,blocked))notice='Move to open road or recover parked unit'
   }else if(!exit(state,blocked))notice='Land and stop in open space'
  }
  if(k==='r'&&state.kind==='Foot'){
   const [,,r]=specs[selected]
   const x=Math.round(state.x/84)*84,z=Math.round(state.z/84)*84
   const spot=Math.abs(state.x-x)<Math.abs(state.z-z)?{x,z:state.z}:{x:state.x,z}
   if(Math.hypot(state.x-spot.x,state.z-spot.z)>6||blocked(spot.x,0,spot.z,r,flying(selected)))notice='Stand on a street to recover'
   else state.park[selected]={...spot,yaw:state.yaw,charge:100,wear:state.park[selected]?.wear||0}
  }
  save()
 }
 function view(b,mode,keep){
  if(!state)reset(b,true)
  else if(!keep&&state.kind==='Foot'){const park=state.park;reset(b,false);state.park=park}
  first=mode==='Street'
  if(mode==='Aircar'||mode==='Drone'){
   selected=mode
   if(state.kind==='Foot')action('f')
   else if(state.kind!==mode)notice='Land and exit first'
  }
 }
 let previous=[]
 function update(dt,yaw){
  const pad=navigator.getGamepads?.()?.find(Boolean)
  const pressed=i=>!!pad?.buttons[i]?.pressed
  for(const [i,k] of [[2,'f'],[3,'c'],[9,'p']]){
   if(pressed(i)&&!previous[i])action(k)
   previous[i]=pressed(i)
  }
  const axis=(a,b)=>Number(keys.has(a))-Number(keys.has(b))
  const stick=i=>Math.abs(pad?.axes[i])>.15?pad.axes[i]:0
  const input={forward:axis('w','s')||-stick(1),side:axis('d','a')||stick(0),lift:axis('e','q')||+pressed(5)-+pressed(4),
   jump:keys.has(' ')||pressed(0),brake:keys.has(' ')||pressed(1),low:keys.has('x'),fast:keys.has('shift')||pressed(7),home:keys.has('h')}
  if(!paused){
   state.yaw=yaw-stick(2)*sense*dt*2
   acc+=dt
   while(acc>=step){tick(state,input,blocked);acc-=step}
   if(performance.now()-lastSave>3000){save();lastSave=performance.now()}
  }
  return {...state,first,paused,notice,selected,low:input.low,sense}
 }
 return {save,view,update,action,select:k=>{if(Object.hasOwn(specs,k))selected=k},sensitivity:n=>sense=n,get state(){return state}}
}
