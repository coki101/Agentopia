export const step=1/60
export const specs={
 Car:[28,7,2.4],Bike:[32,10,1.85],Van:[22,5,2.5],Truck:[17,3,3.35],
 Aircar:[42,8,2.9],Drone:[24,10,1.25,220],Cargo:[16,6,1.25,145]
}
const clamp=(v,l,h)=>Math.max(l,Math.min(h,v))
const approach=(a,b,d)=>a+clamp(b-a,-d,d)
export const flying=k=>['Aircar','Drone','Cargo'].includes(k)
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
export function spawn(b){
 const [x,,z]=b.position
 return {x,z:z+32,y:0,yaw:-Math.PI/2,v:0,vy:0,kind:'Foot',park:{},charge:100,wear:0,returning:false}
}
export function geometry(data,index){
 const restricted=data.buildings.filter(b=>b.access==='restricted')
 return (x,y,z,r,air)=>index.blocked(x,y+.3,z,r)||
  (air&&restricted.some(b=>Math.abs(x-b.position[0])<34+r&&Math.abs(z-b.position[2])<34+r))
}
export function board(s,k,blocked){
 if(s.kind!=='Foot'||s.y>0||!Object.hasOwn(specs,k))return false
 const saved=s.park[k],r=specs[k][2]
 const spot=saved||{x:s.x,z:s.z,charge:100,wear:0,yaw:s.yaw}
 if(distance(s,spot)>6||blocked(spot.x,0,spot.z,r,flying(k)))return false
 Object.assign(s,spot,{kind:k,v:0,vy:0,origin:[spot.x,spot.z],returning:false})
 delete s.park[k]
 return true
}
export function exit(s,blocked){
 if(s.kind==='Foot'||s.y>.001||Math.abs(s.v)>.4)return false
 const {x,z,yaw,charge,wear}=s
 for(const sign of [1,-1]){
  const d=sign*(specs[s.kind][2]+.65),a=x+d*Math.cos(yaw),b=z-d*Math.sin(yaw)
  if(blocked(a,0,b,.48,false))continue
  s.park[s.kind]={x,z,yaw,charge,wear}
  Object.assign(s,{kind:'Foot',x:a,z:b,v:0,vy:0,returning:false})
  return true
 }
 return false
}
export function tick(s,input,blocked){
 const k=s.kind,foot=k==='Foot',air=flying(k),[max,acc,r,range]=specs[k]||[input.low?1.5:input.fast?7:3.8,18,.48]
 let {forward,side,lift}=input
 const home=range&&{x:s.origin[0],z:s.origin[1]}
 if(range&&(input.home||s.charge<12||distance(s,home)>=range))s.returning=true
 if(s.returning&&home){
  const d=distance(s,home)
  s.yaw=Math.atan2(s.x-home.x,s.z-home.z)
  forward=d>1&&s.y>244?Math.min(.6,d/max):0
  side=0;lift=d<=1?-1:s.y<250?1:0
 }else if(!foot)s.yaw-=side*step*(air?1.65:Math.sign(s.v)*Math.min(1.7,Math.abs(s.v)*.55)*Math.sqrt(7/acc)**-1)
 const powered=foot||s.charge>0
 const target=powered&&!input.brake?forward*max*(forward<0&&!air&&!foot?.3:1):0
 s.v=approach(s.v,target,step*(input.brake?24:s.v*target<0?acc*2:acc))
 if(foot){
  if(input.jump&&!s.held&&s.y===0&&!input.low)s.vy=5.5
  s.held=input.jump;s.vy-=14*step
 }else if(air)s.vy=approach(s.vy,powered?lift*14:-5,step*20)
 const y=clamp(s.y+s.vy*step,0,320)
 if(!blocked(s.x,y,s.z,r,air))s.y=y
 else s.vy=0
 if(s.y===0||s.y===320)s.vy=0
 const strafe=foot?side*max:0,c=Math.cos(s.yaw),a=Math.sin(s.yaw)
 const dt=step/Math.max(1,Math.hypot(strafe,s.v)/max)
 const dx=(strafe*c-s.v*a)*dt,dz=(-strafe*a-s.v*c)*dt
 const x=s.x,z=s.z
 if(!blocked(x+dx,s.y,z+dz,r,air)&&(!home||distance({x:x+dx,z:z+dz},home)<=range+.5)){
  s.x+=dx;s.z+=dz
 }else if(foot){
  if(!blocked(x+dx,s.y,z,r,false))s.x+=dx
  if(!blocked(s.x,s.y,z+dz,r,false))s.z+=dz
 }else s.v=0
 s.speed=distance(s,{x,z})/step
 if(!foot){
  s.charge=Math.max(0,s.charge-step*(s.speed*.009+(s.y>0?.18:0)))
  s.wear=Math.min(100,s.wear+s.speed*step*.0004)
  if(s.returning&&s.y===0&&home&&distance(s,home)<=1)s.returning=false
 }
}

// Recovery is only available to a pedestrian at a street, never in mid-flight.
export function recover(s,k,blocked){
 if(s.kind!=='Foot'||s.y!==0||!Object.hasOwn(specs,k))return false
 const x=clamp(Math.round(s.x/84)*84,-498,498),z=clamp(Math.round(s.z/84)*84,-498,498)
 const spot=Math.abs(s.x-x)<Math.abs(s.z-z)?{x,z:s.z}:{x:s.x,z}
 if(distance(s,spot)>6||blocked(spot.x,0,spot.z,specs[k][2],flying(k)))return false
 if(Object.entries(s.park).some(([id,p])=>id!==k&&distance(spot,p)<specs[k][2]+specs[id][2]))return false
 s.park[k]={...spot,yaw:s.yaw,charge:100,wear:s.park[k]?.wear||0}
 return true
}
export function motion(s,cmd,blocked){
 const [count,forward,side,lift,flags,turn]=cmd
 for(let i=0;i<count;i++){
  s.yaw+=turn
  tick(s,{forward,side,lift,low:!!(flags&1),fast:!!(flags&2),jump:!!(flags&4),brake:!!(flags&8),home:!!(flags&16)},blocked)
 }
}
