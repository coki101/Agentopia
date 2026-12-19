// Coordinates in metres. Advance in bounded substeps so low FPS cannot tunnel through a tower.
export const vehicles=['Walk','Skycar','Drone']
const radii=[12,4.6,5.6,6.1,5,4.7,6.5,7.6,5.1,5.6,4.4,4.5]
export function spawn(mode){
 return {mode,x:-5,y:mode==='Walk'?0:mode==='Skycar'?10:15,z:16,yaw:0,speed:0,lift:0,turn:0,travel:0}
}
export function canOccupy(x,y,z,clearance,plots,heights){
 return plots.every(([px,pz],i)=>y>heights[i]+3+clearance||Math.hypot(x-px,z-pz)>radii[i]+clearance)
}
export function move(s,keys,elapsed,plots,heights,obstacles=[]){
 const walk=s.mode==='Walk',car=s.mode==='Skycar'
 const axis=(a,b)=>Number(keys.has(a))-Number(keys.has(b))
 const boost=keys.has('Shift')
 const max=walk?(boost?5:2.6):car?(boost?25:15):(boost?13:7)
 const n=Math.ceil(Math.min(elapsed,.15)*100)
 for(let tick=0;tick<n;tick++){
 const dt=Math.min(.15,elapsed)/n
 const damp=(v,target,k)=>target+(v-target)*Math.exp(-dt*k)
 s.turn=damp(s.turn,axis('KeyD','KeyA'),10)
 s.yaw+=s.turn*dt*(car?1.32:2)
 s.speed=damp(s.speed,keys.has('Space')?0:axis('KeyW','KeyS')*max,keys.has('Space')?22:walk?14:4)
 s.lift=walk?0:damp(s.lift,axis('KeyE','KeyQ')*(car?6:5),7)
 const clearance=walk?.33:car?2.1:.88
 const free=(x,y,z)=>Math.hypot(x,z)<39&&canOccupy(x,y,z,clearance,plots,heights)&&(!walk||obstacles.every(([a,b,r])=>(x-a)**2+(z-b)**2>r*r))
 const y=walk?0:Math.min(42,Math.max(car?6:5.7,s.y+s.lift*dt))
 if(free(s.x,y,s.z))s.y=y
 else s.lift=0
 const dx=Math.sin(s.yaw)*s.speed*dt,dz=-Math.cos(s.yaw)*s.speed*dt
 const ox=s.x,oz=s.z
 if(free(ox+dx,s.y,oz))s.x+=dx
 if(free(s.x,s.y,oz+dz))s.z+=dz
 const dist=Math.hypot(s.x-ox,s.z-oz)
 if(dist<1e-8)s.speed=0
 s.travel+=dist
 }
}