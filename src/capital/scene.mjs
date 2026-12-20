import {room} from './room.mjs'
import {urban} from './urban.mjs'
import {transit} from './living.mjs'
import {propulsion} from './audio.mjs'
import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {resident} from '../Model.ts'
import {indexCity,config,freeModes,groundModes} from './spatial.mjs'
import {environment} from './materials.mjs'
import {driver} from './driver.mjs'
import {fleet} from './fleet.mjs'
import {stream} from './sectors.mjs'

const vec=(...a)=>new T.Vector3(...a)
const clamp=(v,l,h)=>Math.max(l,Math.min(v,h))
export function openCity(host,data,profile,night,onSelect,onPose,fail){
 const cfg=config(profile),city=indexCity(data)
 const renderer=new T.WebGLRenderer({antialias:profile==='Ultra',powerPreference:'high-performance'})
 const canvas=renderer.domElement
 canvas.tabIndex=0;canvas.setAttribute('aria-label','Aureon City. Drag to look. WASD to move, E and Q to fly.')
 host.append(canvas)
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(54,1,.24,4200)
 renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=night?1.14:1.03
 renderer.shadowMap.enabled=!!cfg.shadow
 renderer.shadowMap.type=T.PCFShadowMap
 renderer.shadowMap.autoUpdate=false
 const env=environment(renderer,scene,cfg,night,()=>{dirty=true})
 const sectors=stream(scene,env.materials,city.cells,cfg)
 const actor=resident(0x56caff,false),models=fleet(env.materials)
 scene.add(actor.root,...Object.values(models).map(m=>m.root))
 // Remote models reuse the fleet geometry. All contact remains non-competitive.
 const peers=new Map()
 function showPeers(rows,dt,time){
  for(const entry of peers.values())entry.group.visible=false
  for(const row of rows){
   let entry=peers.get(row.id)
   if(!entry){
    if(peers.size>=8){
     const old=[...peers.entries()].find(([id])=>!rows.some(r=>r.id===id))
     if(!old)continue
     entry=old[1];peers.delete(old[0])
    }else{
     const group=new T.Group(),person=resident(0x66ffbe,false)
     group.add(person.root);scene.add(group);entry={group,person}
    }
    entry.group.position.set(row.x,row.y+.26,row.z)
    peers.set(row.id,entry)
   }
   const {group,person}=entry
   if(entry.kind!==row.kind){
    if(entry.ride)group.remove(entry.ride)
    entry.kind=row.kind;person.root.visible=row.kind==='Foot'
    if(!person.root.visible){
     entry.ride=models[row.kind].root.clone()
     entry.ride.visible=true;group.add(entry.ride)
    }
   }
   person.root.rotation.y=Math.PI
   person.pose(time,Math.abs(row.v)>.2)
   group.position.lerp(vec(row.x,row.y+.26,row.z),1-Math.exp(-dt*3))
   const delta=row.yaw-group.rotation.y
   group.rotation.y+=Math.atan2(Math.sin(delta),Math.cos(delta))*(1-Math.exp(-dt*4))
   group.visible=group.position.distanceTo(pos)>1.3
  }
 }
 const orbit=new OrbitControls(camera,canvas)
 orbit.maxPolarAngle=Math.PI*.482;orbit.minDistance=18;orbit.maxDistance=1400;orbit.enablePan=false
 const ray=new T.Raycaster(),boxes=data.buildings.map(b=>{
  const {x,z,w,d,h}=b.collision
  return {b,box:new T.Box3(vec(x-w/2,0,z-d/2),vec(x+w/2,h,z+d/2))}
 })
 const point=vec(),pos=vec(),facing=vec(),keys=new Set()
 const audio=propulsion()
 const drive=driver(data,city,keys)
 let hud,phase=0
 const signal=new AbortController(),on=(el,name,fn)=>el.addEventListener(name,fn,{signal:signal.signal})
 on(document,'visibilitychange',()=>{if(document.hidden)audio.mute()})
 let mode='',building=null,yaw=0,pitch=0,start=null,previous=null,frame=0,last=0,visible=true,dirty=true
 let ratio=1,cap=1,average=17,slow=0,lastReport=0,samples=[],loads=0
 const marker=document.createElement('button')
 marker.className='acTag';host.append(marker)
 on(marker,'click',()=>onSelect(building))
 const pad=new T.Mesh(new T.RingGeometry(3.2,3.55,36),new T.MeshBasicMaterial({color:0xffce68,side:T.DoubleSide}))
 pad.rotation.x=-Math.PI/2;scene.add(pad)
 function resize(){
  const w=host.clientWidth,h=host.clientHeight
  if(!w||!h)return
  camera.aspect=w/h;camera.updateProjectionMatrix()
  cap=Math.min(devicePixelRatio,cfg.dpr,Math.sqrt((profile==='Ultra'?4300000:1550000)/(w*h)))
  samples=[];slow=0;average=17;last=0;ratio=cap;renderer.setDrawingBufferSize(w,h,ratio);dirty=true
 }
 const observer=new ResizeObserver(resize);observer.observe(host);resize()
 function view(b,next){
  if(!b)return
  const keep=building===b&&freeModes.includes(mode)&&freeModes.includes(next)
  audio.mute();building=b;mode=next
  const [x,,z]=b.position,h=b.dimensions[1]
  orbit.enabled=!freeModes.includes(mode)
  if(!orbit.enabled)canvas.focus({preventScroll:true})
  keys.clear();marker.textContent=b.name
  pitch=.055
  showPeers([],0,0)
  actor.root.visible=false
  for(const m of Object.values(models))m.root.visible=false
  if(!orbit.enabled){
   drive.view(b,mode,keep)
   yaw=drive.state.yaw
   pitch=drive.state.kind==='Foot'?.02:-.18
  }
  marker.hidden=!orbit.enabled
  pad.position.set(x,.4,z+32)
  if(orbit.enabled){
   const overview=mode==='Aerial'
   orbit.target.set(overview?0:x,overview?0:h*.34,overview?0:z)
   const distance=Math.max(wideDistance(h),90)
   const offset=({
    Panorama:[178,129,441],Orbit:[153,119,204],Aerial:[0,1150,40],
    Isometric:[290,350,290],Inspect:[distance*.38,distance*.36,distance]
   })[mode]
   camera.position.copy(orbit.target).add(vec(...offset).multiplyScalar(Math.min(1.7,Math.max(1,1/camera.aspect))))
   orbit.update()
  }
  env.sun.target.position.set(x,0,z);env.sun.position.set(x+520,285,z-320)
  renderer.shadowMap.needsUpdate=true;dirty=true
 }
 function wideDistance(h){return Math.max(100,h*1.14)}
 function key(k,down){
  if(!inside&&!ride&&down&&!keys.has(k)&&!orbit.enabled)drive.action(k)
  if(down)keys.add(k);else keys.delete(k)
  dirty=true
 }
 on(window,'keydown',e=>{
  if(e.target.closest?.('input,select,button,a')||e.ctrlKey||e.altKey||e.metaKey)return
  if(!orbit.enabled&&[' ','shift','x','h','p','c','f','r'].includes(e.key.toLowerCase())){if(!e.repeat)key(e.key.toLowerCase(),true);e.preventDefault();return}
  if(['w','a','s','d','q','e','arrowleft','arrowright','arrowup','arrowdown'].includes(e.key.toLowerCase())){
   e.preventDefault();key(e.key.toLowerCase(),true)
  }
 })
 on(window,'keyup',e=>key(e.key.toLowerCase(),false))
 on(window,'pagehide',drive.save)
 on(window,'blur',()=>{keys.clear();drive.save();start=previous=null})
 on(canvas,'pointerdown',e=>{
  canvas.focus({preventScroll:true});start=previous=[e.clientX,e.clientY]
  if(!orbit.enabled)canvas.setPointerCapture(e.pointerId)
 })
 on(canvas,'pointermove',e=>{
  if(!previous||orbit.enabled)return
  if(inside){indoorYaw-=(e.clientX-previous[0])*.005;previous=[e.clientX,e.clientY];return}
  yaw-=(e.clientX-previous[0])*.005*(hud?.sense||1)
  pitch=clamp(pitch-(e.clientY-previous[1])*.004*(hud?.sense||1),-1.28,1.26)
  previous=[e.clientX,e.clientY];dirty=true
 })
 on(canvas,'pointercancel',()=>{start=previous=null})
 on(canvas,'pointerup',e=>{
  previous=null
  if(!start||Math.hypot(e.clientX-start[0],e.clientY-start[1])>5)return
  const r=canvas.getBoundingClientRect()
  ray.setFromCamera(new T.Vector2((e.clientX-r.left)*2/r.width-1,1-(e.clientY-r.top)*2/r.height),camera)
  let best=Infinity,chosen
  for(const {b,box} of boxes){
   if(!sectors.active.has(b.sector)||!ray.ray.intersectBox(box,point))continue
   const d=camera.position.distanceTo(point)
   if(d<best){best=d;chosen=b}
  }
  if(chosen)onSelect(chosen)
 })
 function travel(dt,time){
  const axis=(a,b)=>Number(keys.has(a))-Number(keys.has(b))
  if(orbit.enabled){
   if(keys.size){
    const rel=camera.position.clone().sub(orbit.target)
    rel.applyAxisAngle(vec(0,1,0),axis('arrowright','arrowleft')*dt)
    rel.setLength(clamp(rel.length()*(1+dt*axis('arrowdown','arrowup')),18,1400))
    camera.position.copy(orbit.target).add(rel);orbit.update()
   }
   return
  }
  if(hud?.paused)yaw=drive.state.yaw
  yaw+=axis('arrowleft','arrowright')*dt*1.8
  pitch=clamp(pitch+axis('arrowup','arrowdown')*dt,-1.28,1.26)
  hud=drive.update(dt,yaw)
  const {kind,x,y,z,first,paused,speed=0,low}=hud,foot=kind==='Foot'
  yaw=hud.yaw;hud.pitch=pitch
  pos.set(x,y+.26,z)
  facing.set(-Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),-Math.cos(yaw)*Math.cos(pitch))
  showPeers(drive.sync.peers,dt,time);hud.nearby=drive.sync.peers.length
  actor.root.visible=foot&&!first
  actor.root.position.copy(pos);actor.root.rotation.y=yaw+Math.PI
  actor.root.scale.y=low?.66:1
  if(!paused)phase+=dt*Math.max(1,speed*.32)
  actor.pose(phase,speed>.1||y>0)
  for(const [id,m] of Object.entries(models)){
   const parked=hud.park[id],active=id===kind
   m.root.visible=active?!first:!!parked
   if(active){
    const turn=dt?Math.sin(yaw-m.root.rotation.y)/dt:0
    m.root.position.copy(pos);m.root.rotation.y=yaw
    if(!paused)m.animate(dt*hud.v,dt*(y>0?1:0),dt,hud.vy,turn)
   }else if(parked){m.root.position.set(parked.x,.26,parked.z);m.root.rotation.set(0,parked.yaw,0)}
  }
  const height=foot?(low?1.06:1.65):kind==='Drone'||kind==='Cargo'?.5:1.42
  camera.position.copy(pos);camera.position.y+=height
  if(!first){
   const chase=camera.position.clone().addScaledVector(facing,foot?-5:-10)
   chase.y=Math.max(1.8,chase.y+(foot?1.2:2))
   const eye=camera.position.clone()
   for(let i=1;i<=24;i++){
    const test=eye.clone().lerp(chase,i/24)
    if(city.blocked(test.x,test.y,test.z,.32))break
    camera.position.copy(test)
   }
  }
  camera.lookAt(point.copy(pos).addScaledVector(facing,first?1:9).add(vec(0,height,0)))
  audio.update(hud,camera.worldToLocal(pos.clone()))
 }

 let inside=null,live=null,indoorYaw=0,ride=null
 function leave(){
  inside?.dispose();inside=null;keys.clear();dirty=true
 }
 function enter(site){
  const p=drive.state
  if(!p||orbit.enabled||p.kind!=='Foot'||p.y!==0||Math.hypot(p.x-site.entry[0],p.z-site.entry[2])>4||ride)return false
  leave();audio.mute();inside=room(site);indoorYaw=0;canvas.focus();return true
 }
 const motion=matchMedia('(prefers-reduced-motion: reduce)')
 const activity=urban(scene,env,data,cfg,night,motion.matches)
 const invalidate=()=>{dirty=true}
 orbit.addEventListener('change',invalidate)
 on(document,'visibilitychange',()=>{last=0;dirty=true;keys.clear()})
 on(canvas,'webglcontextlost',e=>{e.preventDefault();fail()})
 const io=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(!visible)audio.mute();last=0;dirty=true});io.observe(host)
 function draw(now){
  frame=requestAnimationFrame(draw)
  if(!building||!visible||document.hidden)return
  if(inside){
   const dt=Math.min(.07,(now-last)/1000);last=now
   indoorYaw+=dt*(+keys.has('arrowleft')-+keys.has('arrowright')-(navigator.getGamepads?.()?.find(Boolean)?.axes[2]||0))*1.8
   inside.camera.aspect=camera.aspect;inside.camera.updateProjectionMatrix()
   inside.update(dt,keys,indoorYaw)
   marker.hidden=true;audio.mix(null,true,keys.size>0,0)
   renderer.render(inside.scene,inside.camera);return
  }
  if(orbit.enabled&&live&&!motion.matches&&now-last<100)return
  if(orbit.enabled&&(!live||motion.matches)&&!dirty&&!keys.size&&!canvas.hasAttribute('data-benchmark')){last=0;return}
  const ms=last?now-last:16
  last=now
  if(ride&&live){
   const bus=transit(live.t+(now-live.received)/1000)
   pos.set(bus.x,2,bus.z);camera.position.copy(pos).add(vec(-bus.direction*11,5,10));camera.lookAt(pos)
  }else travel(Math.min(ms/1000,.065),now/1000)
  const center=orbit.enabled?orbit.target:pos
  if(activity.draw(live,camera,center,orbit.enabled?null:pos))renderer.shadowMap.needsUpdate=true
  if(live&&!orbit.enabled&&!hud?.paused)audio.mix(live.weather,false,hud?.kind==='Foot'&&hud?.speed>.1,Math.max(0,1-Math.abs(center.z+84)/50))
  const stats=sectors.update(center.x,center.z,orbit.enabled||pos.y>128)
  if(stats.loads!==loads){renderer.shadowMap.needsUpdate=true;loads=stats.loads}
  env.dome.position.copy(camera.position)
  renderer.render(scene,camera)
  if(orbit.enabled){
   const [x,,z]=building.position
   point.set(x,building.dimensions[1]+3,z).project(camera)
   marker.hidden=point.z>1||Math.abs(point.x)>.88||Math.abs(point.y)>.92
   marker.style.left=50*(1+point.x)+'%';marker.style.top=50*(1-point.y)+'%'
  }
  if(!stats.pending&&ms>0){
   average=.92*average+.08*ms
   slow=average>28?slow+1:0
   samples.push(ms);if(samples.length>240)samples.shift()
   if(slow>=10&&ratio>cap*.55){
    ratio=Math.max(cap*.55,ratio*.82);slow=0;average=17
    renderer.setDrawingBufferSize(host.clientWidth,host.clientHeight,ratio)
   }
  }
  if(!stats.pending&&(dirty||now-lastReport>240)){
   lastReport=now
   const sorted=samples.slice().sort((a,b)=>a-b)
   const {render,memory}=renderer.info
   const look=camera.getWorldDirection(vec())
   const state={...stats,hud:orbit.enabled?null:hud,mode,x:center.x,y:orbit.enabled?camera.position.y:pos.y,z:center.z,heading:Math.atan2(look.x,-look.z)*180/Math.PI,
    draws:render.calls,triangles:render.triangles,geometries:memory.geometries,textures:memory.textures,ratio,
    fps:samples.length?1000*samples.length/samples.reduce((a,b)=>a+b,0):0,p50:sorted[Math.floor(sorted.length*.5)],p95:sorted[Math.floor(sorted.length*.95)],frames:render.frame}
   canvas.dataset.stats=JSON.stringify(state);onPose(state)
  }
  dirty=stats.pending>0
 }
 frame=requestAnimationFrame(draw)
 return {view,key,drive,audio,enter,leave,setWorld(s){live=s;dirty=true},setRide(r){if(r!==ride){ride=r;keys.clear();dirty=true}},dispose(){
  leave()
  audio.dispose()
  drive.save();drive.sync.stop()
  cancelAnimationFrame(frame);io.disconnect();observer.disconnect();signal.abort();orbit.dispose()
  scene.traverse(o=>{o.geometry?.dispose();if(o.isInstancedMesh)o.dispose();if(o.userData.ownsMap)o.material.map.dispose();if(o.material)for(const m of [].concat(o.material))m.dispose()})
  env.dispose();renderer.dispose();canvas.remove();marker.remove()
 }}
}

