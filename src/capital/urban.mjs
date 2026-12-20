import * as T from 'three'
import {traffic,pedestrians,transit,worldClock} from './living.mjs'
const v=()=>new T.Vector3()
export function urban(scene,env,data,cfg,night,reduced){
 const group=new T.Group();scene.add(group)
 const mobile=cfg.near<200,budget=mobile?18:48
 const body=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({roughness:.43,metalness:.26}),budget*13+80)
 const proxy=new T.Object3D(),color=new T.Color()
 body.frustumCulled=false;body.count=0;group.add(body)
 const drops=new Float32Array((mobile?150:520)*3)
 for(let i=0;i<drops.length;i++)drops[i]=((i*347.17)%40)-20
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(drops,3))
 const rain=new T.Points(geo,new T.PointsMaterial({color:0xc2e4ff,size:.068,transparent:true,opacity:.6,depthWrite:false}))
 rain.visible=false;group.add(rain)
 const baseRoad=env.materials.road.roughness
 let count=0,last=-1,previousShadow=-1
 function piece(x,y,z,w,h,d,c,ry=0,rx=0){
  if(count>=body.instanceMatrix.count)return
  proxy.position.set(x,y,z);proxy.scale.set(w,h,d);proxy.rotation.set(rx,ry,0,'YXZ');proxy.updateMatrix()
  body.setMatrixAt(count,proxy.matrix);body.setColorAt(count++,color.set(c))
 }
 function draw(s,camera,center,player){
  if(!s)return
  const t=s.t+(performance.now()-s.received)/1000
  if(t-last<1/(mobile?10:20)&&t>=last)return
  last=t
  const local=worldClock(0,t*1000,s.rate),w=s.weather,light=night?0:local.daylight
  const a=local.hour*Math.PI/12-Math.PI/2
  env.sun.position.copy(env.sun.target.position).add(new T.Vector3(500*Math.cos(a),Math.max(65,540*Math.sin(a)),180))
  env.sun.intensity=(.34+3.8*light)*(1-w.cloud*.65)
  const uniforms=env.dome.material.uniforms
  uniforms.base.value.set(0x102038).lerp(color.set(0xffad74),4*light*(1-light)).lerp(color.set(0xa6cde2),light).lerp(color.set(0x738596),w.cloud*.7)
  uniforms.top.value.set(0x010719).lerp(color.set(0x215084),light).lerp(color.set(0x465161),w.cloud)
  scene.fog.color.copy(uniforms.base.value);scene.fog.density=.0007+w.fog*.004+w.rain*.0008
  env.materials.road.roughness=baseRoad*(1-.76*w.rain)
  rain.visible=w.rain>.03&&!reduced
  if(rain.visible){
   rain.position.copy(camera.position)
   for(let i=1;i<drops.length;i+=3)drops[i]=((i*13.31-t*16)%40+40)%40-20
   geo.attributes.position.needsUpdate=true;geo.setDrawRange(0,Math.floor(w.rain*drops.length/3))
  }
  count=0
  const city=traffic(t,data.navigation,s.event),bus=transit(t)
  const dist=p=>Math.hypot(p.x-center.x,p.z-center.z)
  const near=arr=>arr.filter(p=>dist(p)<cfg.range).sort((a,b)=>dist(a)-dist(b)).slice(0,budget)
  const cars=near(city.cars),people=near(pedestrians(t,local.hour,data.buildings))
  for(const p of [...cars,{...bus,kind:'Bus',yaw:bus.direction*Math.PI/2}]){
   const {x,z,yaw,kind}=p
   if(player&&kind!=='Bus'&&Math.hypot(x-player.x,z-player.z)<5)continue
   const busMode=kind==='Bus',len=busMode?10:kind==='Truck'?6:4.2
   piece(x,.86,z,2,1,len,({Taxi:0xffba39,Truck:0x928476,Service:0x468599,Car:0x9bcbc9,Bus:0x0fa79f})[kind],yaw)
   piece(x,busMode?1.95:1.55,z,1.8,busMode?1.3:.52,len*.76,0x243849,yaw)
   for(const side of [-1,1])for(const end of [-1,1]){
    piece(x+Math.cos(yaw)*side+Math.sin(yaw)*len*.31*end,.53,z-Math.sin(yaw)*side+Math.cos(yaw)*len*.31*end,.25,.58,.64,0x121921,yaw)
   }
  }
  for(const p of people){
   const {x,z,heading:h}=p
   if(player&&Math.hypot(x-player.x,z-player.z)<1.1)continue
   const step=p.waiting||reduced?0:Math.sin(t*7+x)*.48
   piece(x,1.38,z,.43,.65,.3,0x278c99,h)
   piece(x,1.85,z,.29,.34,.29,0xc7946b,h)
   for(const side of [-1,1]){
    const dx=Math.cos(h)*side,dz=-Math.sin(h)*side
    piece(x+dx*.13,.68,z+dz*.13,.17,.76,.19,0x25334a,h,step*side)
    piece(x+dx*.3,1.35,z+dz*.3,.12,.58,.15,0x334a60,h,-step*side)
   }
  }
  for(const p of city.air){
   piece(p.x,p.y,p.z,9,1.8,2.4,0xe0cead);piece(p.x,p.y,p.z,3,.44,10,0x46dce3)
  }
  body.count=count;body.instanceMatrix.needsUpdate=true
  if(body.instanceColor)body.instanceColor.needsUpdate=true
  const refresh=previousShadow!==Math.floor(t/15);previousShadow=Math.floor(t/15)
  return refresh
 }
 return {draw}
}
