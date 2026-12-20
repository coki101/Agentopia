export const route='/api/v1/nations/aureon/cities/aureon-city/living'
const mod=(n,d)=>((n%d)+d)%d
const ramp=x=>Math.min(1,Math.max(0,x))
const smooth=x=>ramp(x)**2*(3-2*ramp(x))
export function worldClock(epoch,now,rate=12){
 const seconds=Math.floor((now-epoch)/1000*rate)
 const hour=mod(seconds,86400)/3600
 return {seconds,hour,day:Math.floor(seconds/86400)+1,daylight:smooth((Math.sin((hour-6)*Math.PI/12)+.19)*2.65)}
}
export const weatherNames=['Clear','Cloudy','Rain','Fog','Storm','Wind']
const values=[[0,0,0,.1],[.6,0,.1,.25],[.8,.66,.28,.35],[.5,0,1,.08],[1,1,.55,.92],[.3,0,.04,.8]]
export function weather(seconds,seed,weights=[42,22,13,8,5,10]){
 const slot=Math.floor(seconds/3600)
 function pick(n){
  let x=(n^seed)|0
  x=Math.imul(x^(x>>>16),0x45d9f3b);x=Math.imul(x^(x>>>16),0x45d9f3b)
  let r=((x^(x>>>16))>>>0)/4294967296*weights.reduce((a,b)=>a+b,0)
  return weights.findIndex(w=>(r-=w)<0)
 }
 const prev=pick(slot-1),index=pick(slot),t=smooth(mod(seconds,3600)/480)
 const [cloud,rain,fog,wind]=values[index].map((v,i)=>values[prev][i]*(1-t)+v*t)
 return {slot,name:weatherNames[index],cloud,rain,fog,wind}
}
export const available=(s,h)=>!s.restricted&&h>=s.opens&&h<s.closes
export const stops=[[-126,-84],[42,-84],[210,-84],[378,-84],[210,-84],[42,-84]]
// Each leg occupies 24 real seconds. Twelve seconds are reserved at each platform.
export function transit(t){
 const leg=Math.floor(t/36),i=mod(leg,stops.length),j=(i+1)%stops.length,u=mod(t,36)
 const x=stops[i][0],to=stops[j][0]
 return {leg,i,j,docked:u<12,x:x+(to-x)*smooth((u-12)/24),z:-84,eta:36-u,direction:Math.sign(to-x)}
}
export function eventAt(seconds){
 const n=Math.floor(seconds/10800)
 return {id:n,kind:['Roadworks','Festival','Service outage','Congestion'][mod(n,4)],sector:mod(n*7,16),start:n*10800,end:(n+1)*10800}
}
export function traffic(t,network,event){
 const cars=[],walkers=[],air=[]
 const phase=mod(t,20)
 for(const road of network){
  if(road.type==='air'){
   for(let i=0;i<3;i++){
    const u=mod(t/96+i/3,1)
    air.push({id:road.id+i,x:-504+1008*u,z:road.from[2],y:260+12*i})
   }
   continue
  }
  if(road.type!=='street')continue
  const east=road.from[0]!==road.to[0],cross=east?road.from[2]:road.from[0]
  if(Math.abs(cross)>420||east&&cross===-84)continue
  const local=t-(east?0:10),cycle=Math.floor(local/20)
  // Stop line is 10 m before each crossing. Alternating axes have a clearance interval.
  const advance=84*smooth(mod(local,20)/8)
  for(const sign of [-1,1])for(let i=0;i<4;i++){
   const along=sign*(mod((cycle+i*3)*84+advance-10+504,1008)-504)
   const x=east?along:cross-sign*3,z=east?cross+sign*3:along
   const sector=Math.floor((z+504)/252)*4+Math.floor((x+504)/252)
   if(event.kind==='Roadworks'&&event.sector===sector)continue
   cars.push({id:road.id+'-'+sign+'-'+i,x,z,yaw:east?-sign*Math.PI/2:sign>0?Math.PI:0,kind:['Car','Taxi','Truck','Service'][i]})
  }
 }
 return {cars,air,walkers,signal:phase<8?'East / west':phase>=10&&phase<18?'North / south':'All stop'}
}
export function pedestrians(t,hour,buildings){
 const purpose=hour<6||hour>=22?'Home':hour<9?'Transit':hour<17?'Work':hour<19?'Shopping':'Leisure'
 return buildings.filter(b=>b.access!=='restricted').map((b,i)=>{
  const [x,,z]=b.interaction,u=mod(t+i*13,88)
  const d=u<6?0:u<12?u-6:u<42?6+(u-12):u<46?36:u<76?36-(u-46):u<82?82-u:0
  return {id:'npc-'+b.id,x:x+Math.max(0,d-6),z:z+Math.min(6,d),purpose,waiting:u<6||u>=82||u>=42&&u<46,heading:(d>6?Math.PI/2:0)+(u>=46?Math.PI:0)}
 })
}
