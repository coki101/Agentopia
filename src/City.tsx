import React,{useEffect,useRef} from 'react'
import * as T from 'three'
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js'
export const sites=['Genesis Tower','Energy Hub','Neural Research Center','Agent Factory','Social Arena','Residential Towers','Marketplace Exchange','Transport Station','Innovation Center','Memory Archive','Security Center','Mission Center']
export function City({agents,onPick,hero=false,avatar=false,paused=false}){
 const controls=useRef(null),host=useRef(null),live=useRef(null)
 live.current={agents,onPick,paused}
 useEffect(()=>{
 const el=host.current
 let renderer
 try{renderer=new T.WebGLRenderer({antialias:true})}catch{el.textContent='WebGL unavailable · use the district directory';return}
 el.append(renderer.domElement)
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(48,1,.1,450)
 scene.background=new T.Color(0x101b39)
 scene.fog=new T.FogExp2(0x293d68,.012)
 camera.position.set(...(avatar?[2,1.7,3]:hero?[34,24,44]:[34,40,52]))
 const orbit=new OrbitControls(camera,renderer.domElement)
 orbit.target.set(0,avatar?.9:hero?14:4,0)
 orbit.enabled=!hero;orbit.maxPolarAngle=1.49;orbit.maxDistance=avatar?7:110;orbit.minDistance=avatar?2:4
 scene.add(new T.HemisphereLight(0xcceeff,0x806aff,2))
 const sun=new T.DirectionalLight(0xffcbac,3);sun.position.set(15,18,-18);scene.add(sun)
 const cube=new T.BoxGeometry(),sphere=new T.IcosahedronGeometry(1,2),materials=new Map()
 function mesh(parent,g,c,x,y,z,w,h,d,lit=false){
 let k=c+':'+lit
 if(!materials.has(k))materials.set(k,lit?new T.MeshBasicMaterial({color:c}):new T.MeshStandardMaterial({color:c,metalness:.34,roughness:.36}))
 let m=new T.Mesh(g,materials.get(k));m.position.set(x,y,z);m.scale.set(w,h,d);parent.add(m);return m
 }
 let seed=27;const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 const cyan=0x40eeff,gold=0xffbf69,purple=0x996aff,targets=[],cars=[],people=[]
 let core,halo,planet,sky,train,flight,flyStart,flyEnd,aimStart,aimEnd;const sparks=[]
 const textures=[]
 // Procedural window atlas shared by all district towers.
 function paint(w,h,draw){
 const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h
 draw(canvas.getContext('2d'));const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;textures.push(map);return map
 }
 const glow=paint(256,256,c=>{
 const grad=c.createRadialGradient(128,128,0,128,128,128)
 ;['#ffffff','#49caff88','#385dff33','#14004700'].forEach((v,i)=>grad.addColorStop([0,.12,.43,1][i],v))
 c.fillStyle=grad;c.fillRect(0,0,256,256)
 })
 function flare(x,y,z,size,color){
 const s=new T.Sprite(new T.SpriteMaterial({map:glow,transparent:true,blending:T.AdditiveBlending,depthWrite:false,color}))
 s.position.set(x,y,z);s.scale.setScalar(size);scene.add(s);return s
 }
 const glass=paint(512,1024,c=>{
 c.fillStyle='#061127';c.fillRect(0,0,512,1024)
 for(let y=0;y<40;y++)for(let x=0;x<16;x++){
 c.fillStyle=rand()<.18?(rand()<.35?'#ffd495':'#83d7ff'):rand()<.5?'#183253':'#0c2036'
 c.fillRect(x*32+3,y*25.6+3,26,17)
 }
 })
 const facade=new T.MeshStandardMaterial({map:glass,emissiveMap:glass,emissive:0xffffff,emissiveIntensity:.75,roughness:.27,metalness:.65})
 if(avatar){flare(0,1,-1,5,0x8855ff);mesh(scene,new T.CylinderGeometry(.9,1,.12,48),cyan,0,-.06,0,1,1,1,true)}
 
 if(!avatar){
 scene.fog=new T.FogExp2(0x273c69,.009)
 sky=mesh(scene,new T.SphereGeometry(195,48,32),0xffffff,0,0,0,1,1,1)
 sky.material=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 v;void main(){vec3 n=normalize(v);float h=max(n.y,0.);vec3 c=mix(vec3(.48,.35,.64),vec3(.025,.055,.16),smoothstep(.0,.32,h));c+=vec3(.12,.22,.35)*exp(-abs(h-.13-.05*sin(n.x*8.)) * 20.);gl_FragColor=vec4(c,1.);}'})
 planet=mesh(scene,new T.SphereGeometry(13,48,32),0xb9dbff,-26,36,-102,1,1,1)
 planet.material.fog=false;flare(-26,36,-102,63,0x9c92ff)
 // Orbital silhouette and distant illuminated sky traffic.
 const orbitRing=mesh(scene,new T.RingGeometry(16,21,128),0xbbccee,-26,36,-102,1,1,1)
 orbitRing.material=new T.MeshBasicMaterial({color:0xbbaaff,transparent:true,opacity:.32,side:T.DoubleSide,depthWrite:false,fog:false})
 orbitRing.rotation.set(1.38,.22,.35)
 for(let i=0;i<16;i++){
 const light=mesh(scene,sphere,i%2?cyan:gold,0,9+i*1.35,0,.45,.055,.055,true)
 sparks.push(light)
 }
 const lane=new T.GridHelper(155,76,0x58789f,0x234166);scene.add(lane)
 halo=flare(0,24,0,24,0x00eaff)
 for(let i=0;i<3;i++){
 const band=mesh(scene,new T.TorusGeometry(4+i*.58,.036,8,128),i===1?gold:cyan,0,24,0,1,1,1,true)
 band.rotation.set(.85+i*.35,i*1.1,.4)
 }
 const beacon=new T.PointLight(0x00ccff,950,44);beacon.position.set(0,24,0);scene.add(beacon)
 
 mesh(scene,cube,0x091326,0,-.6,0,320,1,320)
 const blocks=new T.InstancedMesh(cube,new T.MeshStandardMaterial({metalness:.42}),1250),lights=new T.InstancedMesh(cube,new T.MeshBasicMaterial(),16000)
 scene.add(blocks,lights);blocks.count=lights.count=0
 function box(b,c,x,y,z,w,h,d){
 const i=b.count++;b.setMatrixAt(i,new T.Matrix4().makeScale(w,h,d).setPosition(x,y,z));b.setColorAt(i,new T.Color(c))
 }
 // Elevated maglev, curved guide rails and vertical supports.
 for(let radius of [23.8,24.4]){
 const track=mesh(scene,new T.TorusGeometry(radius,.105,8,180),0x637b99,0,4,0,1,1,1)
 track.rotation.x=Math.PI/2
 mesh(scene,new T.TorusGeometry(radius,.026,6,180),cyan,0,4.14,0,1,1,1,true).rotation.x=Math.PI/2
 }
 train=new T.Group();scene.add(train)
 for(let k=0;k<32;k++){
 const angle=k*Math.PI/16,x=Math.sin(angle)*24.1,z=Math.cos(angle)*24.1
 box(blocks,0x405576,x,2,z,.24,4,.24)
 if(k<6){
 const carriage=new T.Group();train.add(carriage)
 carriage.position.set(Math.sin(k*.115)*24.1,4.55,Math.cos(k*.115)*24.1);carriage.rotation.y=k*.115
 mesh(carriage,cube,0x8db7cc,0,0,0,2.65,.68,.85)
 mesh(carriage,cube,0x091426,0,.07,0,2.58,.29,.88)
 mesh(carriage,cube,gold,0,-.17,0,2.6,.045,.89,true)
 }
 }
 for(let j=0;j<48;j++){
 const p=j*Math.PI/24,x=14.85*Math.sin(p),z=14.85*Math.cos(p)
 box(blocks,0x354c68,x,.6,z,.16,1.2,.16)
 box(lights,j%4?cyan:gold,x,1.24,z,.19,.16,.19)
 }
 for(let radius of [7.6,13.8]){
 const curb=mesh(scene,new T.TorusGeometry(radius,.07,6,128),gold,0,.03,0,1,1,1,true)
 curb.rotation.x=Math.PI/2
 }
 for(let i=-10;i<=10;i++)for(let j=-10;j<=10;j++){
 if(Math.hypot(i,j)<4)continue
 let x=i*7,z=j*7,h=2+rand()**2*35
 if(z>0&&x>0&&Math.hypot(i,j)<8)h*=.18
 box(blocks,0x182940,x,h/2,z,4,h,4)
 if(h>17){
 box(blocks,0x374662,x,h+.95,z,3,1.9,3)
 box(lights,0x81d9ff,x,h+1.92,z,3.04,.08,3.04)
 box(lights,0x6985ae,x+1,h+3,z,.065,3,.065)
 box(lights,0xff8844,x+1,h+4.5,z,.15,.15,.15)
 }
 for(let y=.4;y<h;y+=.85)box(lights,rand()>.82?gold:rand()>.45?0x377ca8:0x142444,x,y,z,4.04,.09,4.04)
 }
 for(let i=0;i<12;i++){
 let angle=i*Math.PI/6,x=19*Math.sin(angle),z=19*Math.cos(angle),h=5+(1-Math.cos(angle))*6+rand()*5,c=[cyan,purple,gold][i%3]
 let b=mesh(scene,cube,0x214061,x,h/2,z,5,h,5);b.material=facade
 flare(x,h+2,z,7,c)
 for(let k=0;k<4;k++){
 const dx=k%2?2.54:-2.54,dz=k<2?2.54:-2.54
 box(blocks,0x677c96,x+dx,h/2,z+dz,.26,h+.25,.26)
 }
 for(let k=0;k<3;k++)box(blocks,0x334b66,x,h+.5+k*.55,z,4.7-k,.55,4.7-k)
 b.userData.id=i;targets.push(b)
 box(blocks,0x355675,x,h+.5,z,4,1,4)
 for(let y=.5;y<h;y+=3.5)box(lights,y>h-1?c:0x397491,x,y,z,5.04,.12,5.04)
 box(lights,c,x+2.52,h/2,z,.12,h,.36)
 box(lights,c,x,h+2,z,.1,3,.1)
 }
 // Helical exoskeleton with staggered luminous floors.
 for(let j=0;j<36;j++){
 const radius=4.2+.65*Math.cos(j*.17)
 const deck=mesh(scene,new T.CylinderGeometry(radius,radius,.14,8),j%6?0x46709b:cyan,0,.5+j*.54,0,1,1,1,j%6===0)
 deck.rotation.y=j*.043
 }
 for(let i=0;i<8;i++){
 let a=i*Math.PI/4
 mesh(scene,cube,0x315275,3*Math.sin(a),10,3*Math.cos(a),1.6,20,1.6).rotation.y=a
 mesh(scene,cube,cyan,4*Math.sin(a),10,4*Math.cos(a),.12,20,.12,true)
 }
 core=mesh(scene,new T.IcosahedronGeometry(3,1),cyan,0,24,0,1,1,1,true);core.material=new T.MeshBasicMaterial({wireframe:true,color:cyan})
 mesh(scene,sphere,0xddffff,0,24,0,1,1,1,true)
 for(let r of [6,12,25,26])mesh(scene,new T.TorusGeometry(r,.08,6,96),r===6?purple:cyan,0,r===6?21:.1,0,1,1,1,true).rotation.x=Math.PI/2
 for(let i=0;i<28;i++)cars.push(mesh(scene,cube,i%2?gold:cyan,0,i%3===0?8:.5,0,.95,.18,.38,true))
 const stars=new T.BufferGeometry();stars.setAttribute('position',new T.Float32BufferAttribute(Array.from({length:6000},()=>rand()*220-110),3));scene.add(new T.Points(stars,new T.PointsMaterial({size:.14,color:0xbbdeff})))
 }
 function person(a){
 const g=new T.Group();scene.add(g)
 mesh(g,sphere,0xc0d9eb,0,1.62,0,.28,.31,.26)
 mesh(g,cube,a.color,0,1.64,.22,.46,.085,.1,true)
 mesh(g,cube,0x354968,0,1,0,.52,.65,.36)
 mesh(g,cube,a.color,0,1.12,.19,.32,.045,.02,true)
 for(let s of [-1,1]){
 mesh(g,cube,0xb7cfe0,s*.35,1,0,.14,.62,.22)
 mesh(g,cube,0x60819b,s*.15,.35,0,.21,.65,.26)
 }
 for(let side of [-1,1]){
 mesh(g,sphere,0xa7c8dc,side*.34,1.29,0,.135,.13,.17)
 mesh(g,sphere,0x172b46,side*.155,.09,.06,.135,.09,.21)
 mesh(g,cube,a.color,side*.35,.8,0,.15,.045,.24,true)
 }
 mesh(g,sphere,0x112237,0,1.63,.105,.3,.175,.19)
 mesh(g,cube,a.color,0,1.64,.292,.3,.038,.02,true)
 if(!avatar){
 const title=paint(512,96,c=>{
 c.fillStyle='#061327db';c.fillRect(0,0,512,96)
 c.fillStyle=a.color;c.fillRect(0,0,7,96);c.font='bold 42px sans-serif';c.textAlign='center';c.fillText(a.name,256,64,468)
 })
 const plate=new T.Sprite(new T.SpriteMaterial({map:title,transparent:true,depthWrite:false}))
 plate.scale.set(1.7,.32,1);plate.position.y=2.19;g.add(plate)
 }
 people.push(g)
 }
 const resize=()=>{let w=el.clientWidth,h=el.clientHeight||1;camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setPixelRatio(Math.min(1.6,devicePixelRatio));renderer.setSize(w,h,false)}
 const ro=new ResizeObserver(resize);ro.observe(el);resize()
 const ray=new T.Raycaster()
 renderer.domElement.onclick=e=>{
 ray.setFromCamera(new T.Vector2(e.offsetX/el.clientWidth*2-1,1-e.offsetY/el.clientHeight*2),camera)
 const hit=ray.intersectObjects(targets)[0];if(hit)live.current.onPick?.(hit.object.userData.id)
 }
 let t=0,last=0,follow=false
 controls.current=mode=>{
 follow=mode===2
 flyStart=camera.position.clone();aimStart=orbit.target.clone();flight=performance.now()
 flyEnd=new T.Vector3(...(mode===0?[34,40,52]:mode===1?[.1,76,.1]:mode===2?[10,2.25,8]:[11,23,14]))
 aimEnd=new T.Vector3(...(mode===2?[6,1,10]:mode===3?[0,23,0]:[0,4,0]))
 }
 orbit.addEventListener('start',()=>{flight=null;follow=false})
 renderer.setAnimationLoop(ms=>{
 if(document.hidden||ms-last<30)return
 if(!live.current.paused)t+=Math.min(.1,(ms-last)/1000)
 last=ms
 if(follow&&people[0]){
 const p=people[0].position,radial=p.clone().normalize(),side=new T.Vector3(-radial.z,0,radial.x)
 flyEnd.copy(p).addScaledVector(radial,3.8).addScaledVector(side,1.8);flyEnd.y=1.6
 aimEnd.copy(p);aimEnd.y=1.06
 if(flight==null){camera.position.lerp(flyEnd,.12);orbit.target.lerp(aimEnd,.12)}
 }
 if(flight!=null){
 const phase=Math.min(1,(ms-flight)/1250),ease=phase*phase*(3-2*phase)
 camera.position.lerpVectors(flyStart,flyEnd,ease);orbit.target.lerpVectors(aimStart,aimEnd,ease)
 if(phase===1)flight=null
 }
 if(train)train.rotation.y=t*.24
 sparks.forEach((s,i)=>{s.position.x=((t*(3+i%4)+i*13)%96)-48;s.position.z=-20-6*Math.sin(i)})
 if(core){core.rotation.y=t*.4;core.rotation.z=t*.15;halo.scale.setScalar(22+2*Math.sin(t*2));sun.intensity=2.8+.65*Math.sin(t*.05)}
 if(hero)camera.position.x=30+Math.sin(t*.12)*7
 cars.forEach((m,i)=>{let a=t*.3+i*8,r=i%3===0?14:25.5;m.position.x=r*Math.sin(a);m.position.z=r*Math.cos(a);m.rotation.y=a})
 live.current.agents.forEach((a,i)=>{
 if(!people[i])person(a)
 let g=people[i],p=a.zone*Math.PI/3+.4*Math.sin(t*.24+i)+.24,r=9+i%5
 if(!avatar)g.position.set(Math.sin(p)*r,0,Math.cos(p)*r)
 g.rotation.y=avatar?t*.45:p+Math.sign(Math.cos(t*.24+i))*1.57
 if(!avatar)g.children.at(-1).visible=camera.position.distanceTo(g.position)<20
 g.children[5].rotation.x=-(g.children[7].rotation.x=.38*Math.sin(t*5+i))
 })
 orbit.update();renderer.render(scene,camera)
 })
 return ()=>{ro.disconnect();orbit.dispose();renderer.setAnimationLoop(null);scene.traverse(o=>{o.geometry?.dispose();o.material?.dispose();if(o.isInstancedMesh)o.dispose()});textures.forEach(m=>m.dispose());facade.dispose();renderer.dispose();el.replaceChildren()}
 },[avatar,hero])
 return <><div className="city" ref={host}/>{!hero&&!avatar&&<div className="lenses">{["Orbit","Aerial","Street","Core"].map((l,i)=><button key={l} onClick={()=>controls.current?.(i)}>{l}</button>)}</div>}</>
}