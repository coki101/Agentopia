import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {resident} from '../Model.ts'
import {indexCity,config,freeModes,groundModes} from './spatial.mjs'
import {environment} from './materials.mjs'
import {stream,vehicle} from './sectors.mjs'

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
 const actor=resident(0x56caff,false),car=vehicle(env.materials,false),drone=vehicle(env.materials,true)
 scene.add(actor.root,car,drone)
 const orbit=new OrbitControls(camera,canvas)
 orbit.maxPolarAngle=Math.PI*.482;orbit.minDistance=18;orbit.maxDistance=1400;orbit.enablePan=false
 const ray=new T.Raycaster(),boxes=data.buildings.map(b=>{
  const {x,z,w,d,h}=b.collision
  return {b,box:new T.Box3(vec(x-w/2,0,z-d/2),vec(x+w/2,h,z+d/2))}
 })
 const point=vec(),pos=vec(),facing=vec(),keys=new Set()
 const signal=new AbortController(),on=(el,name,fn)=>el.addEventListener(name,fn,{signal:signal.signal})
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
  building=b;mode=next
  const [x,,z]=b.position,h=b.dimensions[1]
  orbit.enabled=!freeModes.includes(mode)
  if(!orbit.enabled)canvas.focus({preventScroll:true})
  keys.clear();marker.textContent=b.name
  if(!keep){pos.set(x,.26,z+32);yaw=-1.72}
  pitch=.055
  if(groundModes.includes(mode)){
   if(city.blocked(pos.x,1,pos.z))pos.set(x,.26,z+32)
   pos.y=.26
  }else if(!orbit.enabled){
   pos.y=Math.max(keep?pos.y:0,mode==='Drone'?90:65)
   if(city.blocked(pos.x,pos.y,pos.z,3))pos.y=245
   pitch=-.36
  }
  actor.root.visible=mode==='Chase';car.visible=mode==='Aircar';drone.visible=mode==='Drone'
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
  if(down)keys.add(k);else keys.delete(k)
  dirty=true
 }
 on(window,'keydown',e=>{
  if(e.target.closest?.('input,select,button,a')||e.ctrlKey||e.altKey||e.metaKey)return
  if(['w','a','s','d','q','e','arrowleft','arrowright','arrowup','arrowdown'].includes(e.key.toLowerCase())){
   e.preventDefault();key(e.key.toLowerCase(),true)
  }
 })
 on(window,'keyup',e=>key(e.key.toLowerCase(),false))
 on(window,'blur',()=>keys.clear())
 on(canvas,'pointerdown',e=>{
  canvas.focus({preventScroll:true});start=previous=[e.clientX,e.clientY]
  if(!orbit.enabled)canvas.setPointerCapture(e.pointerId)
 })
 on(canvas,'pointermove',e=>{
  if(!previous||orbit.enabled)return
  yaw-=(e.clientX-previous[0])*.005
  pitch=clamp(pitch-(e.clientY-previous[1])*.004,-1.28,1.26)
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
  const land=groundModes.includes(mode)
  yaw+=axis('arrowleft','arrowright')*dt*1.8
  pitch=clamp(pitch+axis('arrowup','arrowdown')*dt,-1.28,1.26)
  const f=axis('w','s'),r=axis('d','a'),speed=dt*(land?6:mode==='Drone'?27:45)/Math.max(1,Math.hypot(f,r))
  const dx=(r*Math.cos(yaw)-f*Math.sin(yaw))*speed,dz=(-r*Math.sin(yaw)-f*Math.cos(yaw))*speed
  const radius=land?.65:2.8
  const y=land?.26:clamp(pos.y+axis('e','q')*dt*24,4,320)
  if(!city.blocked(pos.x,y,pos.z,radius))pos.y=y
  if(!city.blocked(pos.x+dx,pos.y,pos.z,radius))pos.x+=dx
  if(!city.blocked(pos.x,pos.y,pos.z+dz,radius))pos.z+=dz
  facing.set(-Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),-Math.cos(yaw)*Math.cos(pitch))
  const subject=land?actor.root:mode==='Drone'?drone:car
  subject.position.copy(pos);subject.rotation.y=yaw+(land?Math.PI:0)
  if(land)actor.pose(time,!!(f||r))
  camera.position.copy(pos);camera.position.y+=land?1.65:1.75
  if(mode!=='Street'){
   const chase=camera.position.clone().addScaledVector(facing,land?-5:-10)
   chase.y=Math.max(1.8,chase.y+(land?1.2:2))
   if(!city.blocked(chase.x,chase.y,chase.z))camera.position.copy(chase)
  }
  camera.lookAt(point.copy(pos).addScaledVector(facing,mode==='Street'?1:9).add(vec(0,land?1.65:1.4,0)))
 }

 const motion=matchMedia('(prefers-reduced-motion: reduce)')
 const invalidate=()=>{dirty=true}
 orbit.addEventListener('change',invalidate)
 on(document,'visibilitychange',()=>{last=0;dirty=true;keys.clear()})
 on(canvas,'webglcontextlost',e=>{e.preventDefault();fail()})
 const io=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;last=0;dirty=true});io.observe(host)
 function draw(now){
  frame=requestAnimationFrame(draw)
  if(!building||!visible||document.hidden)return
  if(!dirty&&!keys.size&&(mode!=='Chase'||motion.matches)&&!canvas.hasAttribute('data-benchmark')){last=0;return}
  const ms=last?now-last:16
  last=now
  travel(Math.min(ms/1000,.065),now/1000)
  const center=orbit.enabled?orbit.target:pos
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
  if(!stats.pending&&ms<500){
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
   const state={...stats,mode,x:center.x,y:orbit.enabled?camera.position.y:pos.y,z:center.z,heading:Math.atan2(look.x,-look.z)*180/Math.PI,
    draws:render.calls,triangles:render.triangles,geometries:memory.geometries,textures:memory.textures,ratio,
    fps:1000*samples.length/samples.reduce((a,b)=>a+b,0),p50:sorted[Math.floor(sorted.length*.5)],p95:sorted[Math.floor(sorted.length*.95)],frames:render.frame}
   canvas.dataset.stats=JSON.stringify(state);onPose(state)
  }
  dirty=stats.pending>0
 }
 frame=requestAnimationFrame(draw)
 return {view,key,dispose(){
  cancelAnimationFrame(frame);io.disconnect();observer.disconnect();signal.abort();orbit.dispose()
  scene.traverse(o=>{o.geometry?.dispose();if(o.isInstancedMesh)o.dispose();if(o.userData.ownsMap)o.material.map.dispose();if(o.material)for(const m of [].concat(o.material))m.dispose()})
  env.dispose();renderer.dispose();canvas.remove();marker.remove()
 }}
}
