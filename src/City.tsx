import {pilot} from './Pilot'
import {vehicles} from '../motion.mjs'
import {dusk} from './Dusk'
import React,{useEffect,useRef,useState} from 'react'
import {Reflector} from 'three/examples/jsm/objects/Reflector.js'
import * as T from 'three'
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js'
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js'
import {shell,resident} from './Model'
export const sites=['Genesis Tower','Energy Hub','Research District','Agent Factory','Civic Plaza','Residential District','Commerce District','Transit Hub','Innovation District','Memory Archive','Security Center','Mission Center']
export const plots=[[5,-11],[-28,-11],[-19,-7],[-15,9],[1,8],[21,-16],[18,3],[15,17],[-7,-18],[-23,20],[27,14],[-15,26]]
const heights=[21,7,10,5,4.4,13,7,4.2,9,7,10,5]
const zonePlot=[0,2,4,6,8,5]
export function City({agents,selected=0,onPick=null,onAgent=null,control=null,quality='HIGH',avatar=false,paused=false}){
 const host=useRef(null),live=useRef(null),local=useRef(null),[mode,choose]=useState(control&&window.innerWidth<850?'Vista':'Orbit'),[failed,fail]=useState(false)
 live.current={agents,selected,onPick,onAgent,paused,vista:mode==='Vista'}
 const keys=useRef(new Set<string>()),output=useRef<HTMLOutputElement>(null)
 const command=control||local
 useEffect(()=>{
 const el=host.current
 let renderer:T.WebGLRenderer
 try{renderer=new T.WebGLRenderer({antialias:quality!=='PERFORMANCE',powerPreference:'high-performance'})}catch{fail(true);return}
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(39,1,.05,350),V=T.Vector3
 const sky=0x54607b,high=['HIGH','ULTRA'].includes(quality)
 const canvas=renderer.domElement;el.append(canvas)
 renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05
 renderer.shadowMap.enabled=high;renderer.shadowMap.type=T.PCFSoftShadowMap
 let env:T.WebGLRenderTarget
 if(high&&avatar){const pm=new T.PMREMGenerator(renderer),room=new RoomEnvironment();env=pm.fromScene(room,.05)
 scene.environment=env.texture;scene.environmentIntensity=.29;room.dispose();pm.dispose()}
 scene.background=new T.Color(avatar?0x101c27:sky);scene.fog=new T.FogExp2(sky,.009)
 const sun=new T.DirectionalLight(0xffdec1,2.1);sun.position.set(-23,32,14);sun.castShadow=high
 Object.assign(sun.shadow.camera,{left:-32,right:32,top:32,bottom:-32,near:.1,far:110});sun.shadow.camera.updateProjectionMatrix();sun.shadow.mapSize.setScalar(quality==='ULTRA'?2048:1024);sun.shadow.normalBias=.035
 scene.add(sun,new T.HemisphereLight(0x8db4ff,0x684d49,.62))
 const orbit=new OrbitControls(camera,canvas)
 orbit.maxPolarAngle=1.535;orbit.minDistance=avatar?1.2:1.9;orbit.maxDistance=avatar?5:95;orbit.enableDamping=true
 const home=new V(-3,15.2,42),look=new V(0,7.85,0)
 camera.position.copy(avatar?new V(.85,1.27,2.97):home);orbit.target.copy(avatar?new V(0,.92,0):look)
 let seed=94;const rnd=()=>{seed=seed*16807%2147483647;return seed/2147483647}
 const obstacles=[]
 const resources=new Set<{dispose:()=>void}>(),marks=[],pickables=[],people=[],shuttles=[],rings=[]
 function paint(w,h,fn){
 const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'))
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;resources.add(map);return map
 }
 function metal(color,roughness=.29,metalness=.6){return new T.MeshStandardMaterial({color,roughness,metalness,side:T.DoubleSide})}
 const white=metal(0xe4e5e3),brass=metal(0xe2a447),onyx=metal(0x1d2d42),light=new T.MeshBasicMaterial({color:new T.Color(2.8,1.65,.71),toneMapped:false}),blue=new T.MeshBasicMaterial({color:0x75eeff,toneMapped:false})
 function put(parent,g,m,x=0,y=0,z=0){
 const o=new T.Mesh(g,m);o.position.set(x,y,z);parent.add(o);o.castShadow=m===white||m===onyx;o.receiveShadow=true;return o
 }
 function tube(parent,pts,r,m,loop=false){
 const path=new T.CatmullRomCurve3(pts,loop)
 return put(parent,new T.TubeGeometry(path,Math.max(32,pts.length),r,6,loop),m)
 }
 function ring(parent,r,y,m,t=.047){
 const a=put(parent,new T.TorusGeometry(r,t,6,96),m,0,y);a.rotation.x=Math.PI/2;return a
 }
 const glow=paint(128,128,c=>{const g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'#fff');g.addColorStop(.24,'#ffb35477');g.addColorStop(1,'#ff9b4100');c.fillStyle=g;c.fillRect(0,0,128,128)})
 function flare(parent,x,y,z,size){
 const s=new T.Sprite(new T.SpriteMaterial({map:glow,blending:T.AdditiveBlending,transparent:true,depthWrite:false}));s.position.set(x,y,z);s.scale.setScalar(size);parent.add(s)
 }
 if(!avatar){
 function curtain(n,warm){
 const m=paint(1024,512,c=>{
 c.fillStyle='#132838';c.fillRect(0,0,1024,512)
 for(let y=0;y<n;y++)for(let x=0;x<48;x++){
 const a=x*1024/48,b=y*512/n,h=512/n
 c.fillStyle=rnd()<(warm?.5:.2)?['#faedce','#efb675','#ffc16d','#cd8754'][Math.floor(rnd()*4)]:['#142f49','#405a78','#7e99b2'][Math.floor(rnd()*3)]
 c.fillRect(a,b,19,h*.87);c.fillStyle='#13203273';c.fillRect(a,b+h*.56,19,h*.31)
 c.fillStyle='#fff7e57a';c.fillRect(a,b,19,1.7)
 for(let row=0;row<5;row++){
 const yp=b+row*h/5
 c.fillStyle='#101829ac';c.fillRect(a,yp,21,Math.max(1,h/50))
 c.fillStyle=rnd()>.6?'#151d2dcc':'#f8cb767a';c.fillRect(a+2,yp+h*.05,6,h*.104)
 c.fillStyle='#131b28b8';c.fillRect(a+10,yp,1.8,h*.2)
 }
 }
 })
 return new T.MeshStandardMaterial({map:m,emissiveMap:m,emissive:0xffffff,emissiveIntensity:warm?.84:.25,metalness:.48,roughness:.21,side:T.DoubleSide})
 }
 const glass=curtain(14,true),glaze=curtain(19,false),shops=curtain(3,true)
 const pavement=paint(512,512,c=>{
 c.fillStyle='#081526';c.fillRect(0,0,512,512)
 for(let i=0;i<8;i++)for(let j=0;j<8;j++){
 const x=i*64,y=j*64
 c.fillStyle=['#455469','#253848','#37475a','#596577'][(j*43+i*7+i*j)%4]
 c.fillRect(x+1,y+1,62,62)
 c.strokeStyle='#b4cde643';c.strokeRect(x+2,y+2,59,59)
 for(const a of [5,57])for(const b of [5,57]){c.fillStyle='#101922';c.fillRect(x+a,y+b,2,2)}
 if(i===2||j===4){c.fillStyle='#0b1924';c.fillRect(x,y+24,64,16);c.fillStyle='#8fa0a8';for(let n=0;n<16;n++)c.fillRect(x+4*n,y+26,1,12)}
 }
 })
 pavement.wrapS=pavement.wrapT=T.RepeatWrapping;pavement.repeat.set(16,16)
 const ground=put(scene,new T.PlaneGeometry(210,210),new T.MeshStandardMaterial({map:pavement,metalness:.19,roughness:.52,bumpMap:pavement,bumpScale:.035}));ground.rotation.x=-Math.PI/2
 if(high){
 const size=quality==='ULTRA'?1024:512
 const wet=new Reflector(new T.PlaneGeometry(72,72),{clipBias:.003,textureWidth:size,textureHeight:size,color:0x98b3ca,multisample:0})
 wet.rotation.x=-Math.PI/2;wet.position.y=.008
 const mat=wet.material as T.ShaderMaterial
 mat.transparent=true;mat.depthWrite=false
 mat.fragmentShader=mat.fragmentShader.replace('#include <tonemapping_fragment>', 'gl_FragColor.a = 0.21;\n#include <tonemapping_fragment>')
 scene.add(wet);resources.add(wet.getRenderTarget())
 }
 // Window-lit mid-rise blocks outside the pedestrian district.
 const blocks=new T.InstancedMesh(new T.BoxGeometry(1,1,1),shops,420)
 const transform=new T.Object3D()
 for(let n=0;n<420;n++){
 const a=n*2.39996,r=42+(n%13)*3.95,h=1.6+((n*17)%19)*.36
 transform.position.set(Math.sin(a)*r,h/2,Math.cos(a)*r)
 transform.rotation.y=a
 transform.scale.set(3.2+n%3,h,3.8)
 transform.updateMatrix();blocks.setMatrixAt(n,transform.matrix)
 }
 scene.add(blocks)
 // The skyline sits outside the playable ring.
 for(let i=0;i<46;i++){
 const a=i*2.4,r=43+rnd()*35,h=5+rnd()**2*15,w=1.2+rnd()*2.2
 const b=put(scene,shell([[0,w],[h*.52,w*.91],[h*.85,w*.78],[h,w*(.3+rnd()*.5)],[h+.2,0]],6+i%6,.1+rnd()),glaze,Math.cos(a)*r,0,Math.sin(a)*r)
 if(i%3===0)put(b,shell([[h,.09],[h+3,.018]],5),light)
 }
 plots.forEach(([x,z],i)=>{
 const h=heights[i],group=new T.Group();scene.add(group);group.position.set(x,0,z);group.userData.site=i;pickables.push(group)
 if(i===0){
 const prof=Array.from({length:42},(_,j)=>{const u=j/41;return [u*h,9*(1-u)**5+2.55*(1-u)+.16]})
 put(group,shell(prof,96,2.9,.13),glass)
 for(let k=0;k<5;k++){
 const points=Array.from({length:84},(_,j)=>{
 const u=j/83,r=9*(1-u)**5+2.7*(1-u)+.42,angle=k*Math.PI*.4+3.6*u
 return new V(Math.sin(angle)*r,u*(h-k*.45),Math.cos(angle)*r)
 })
 // Tapered porcelain fins with channels of illuminated brass.
 const vertices=[],faces=[]
 for(let j=0;j<points.length;j++){
 const p=points[j],u=j/83
 const width=.08+1.25*Math.pow(1-u,1.35)
 const tangent=new V(p.z,0,-p.x).normalize()
 for(const side of [-1,0,1]){
 const v=p.clone().addScaledVector(tangent,width*side)
 if(!side)v.addScaledVector(new V(p.x,0,p.z).normalize(),width*.29)
 vertices.push(v.x,v.y,v.z)
 }
 if(j)for(let l=0;l<2;l++){const n=j*3+l;faces.push(n-3,n-2,n,n,n-2,n+1)}
 }
 const fin=new T.BufferGeometry()
 fin.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 fin.setIndex(faces);fin.computeVertexNormals();put(group,fin,white)
 tube(group,points,.16,brass)
 tube(group,points.map(p=>new V(p.x*1.065,p.y,p.z*1.065)),.086,light)
 put(group,shell([[h-3-k*.45,.67],[h+.65-k*.45,.018]],16),brass,points.at(-1).x,0,points.at(-1).z)
 }
 for(let j=1;j<=24;j++){const u=j/26;ring(group,9*(1-u)**5+2.55*(1-u)+.28,u*h,brass,.05)}
 for(let j=0;j<4;j++){const y=1+j*.82,r=10-j*1.45;ring(group,r,y,white,.24);ring(group,r+.21,y,light,.055)}
 ring(group,5.5,h-.2,light,.092)
 for(let j=0;j<48;j++)flare(group,5.5*Math.sin(j*.131),h-.2,5.5*Math.cos(j*.131),.66)
 }else if(i===4){
 ring(group,4.8,.11,brass,.11);ring(group,4.5,.12,light)
 for(let j=0;j<3;j++){const arc=ring(group,2,2.05,brass,.16);arc.rotation.set(0,j*1.047,.36);rings.push(arc)}
 }else{
 const r=[0,4,5,5.7,0,4.1,6,3,4,5,3.8,4][i],steps=i===5?7:i===3?2:3
 for(let j=0;j<steps;j++){
 const base=j*h/steps,top=(j+1)*h/steps,radius=r*(1-j*(i===5?.06:.12))
 const deck=put(group,shell([[0,radius],[.17,radius*1.04],[top-base-.22,radius*.98],[top-base,radius]],i===2?8:48,.12,i===8?.23:.035),i===2?glaze:shops,0,base)
 deck.scale.z=i===7?2.45:i===8?.72:1;deck.rotation.y=i===7?1.25:j*.24
 const rim=ring(deck,radius,top-base,white,.2);ring(deck,radius+.18,top-base,j%2?blue:light,.037)
 if(i!==7){
 const posts=new T.InstancedMesh(new T.CylinderGeometry(.026,.046,top-base,5),brass,48)
 const mount=new T.Object3D()
 for(let n=0;n<48;n++){
 const a=n*Math.PI/24
 mount.position.set(radius*1.04*Math.sin(a),(top-base)/2,radius*1.04*Math.cos(a))
 mount.updateMatrix();posts.setMatrixAt(n,mount.matrix)
 }
 deck.add(posts)
 }
 if(i===5)ring(deck,radius+.08,.18,metal(0x366746),.24)
 }
 if(i===2||i===10){
 const dish=put(group,shell([[0,.3],[.4,1.6],[1.2,3.1]],40),white,0,h);dish.rotation.z=.55
 tube(dish,[new V(-3,1,0),new V(0,3,0),new V(3,1,0)],.064,brass)
 }else if(i===3||i===6||i===9){
 put(group,shell([[0,r*.79],[.6,r*.73],[1.4,r*.51],[1.76,.1]],48),glaze,0,h)
 for(let j=0;j<9;j++){const a=j*Math.PI*2/9;tube(group,[new V(0,h+1.86,0),new V(Math.cos(a)*r*.58,h+1.46,Math.sin(a)*r*.58),new V(Math.cos(a)*r*.85,h,Math.sin(a)*r*.85)],.095,white)}
 }
 }
 if([0,2,3,4,5,6,7,8].includes(i)){
 const button=document.createElement('button');button.className='pin';button.textContent=sites[i];button.onclick=()=>live.current.onPick?.(i);el.append(button);marks.push({button,pos:new V(x,h*(i===0?.73:1)+.72,z)})
 }
 })

 // Tree crowns and trunks share instanced draws.
 const count=high?185:130
 const leaves=paint(256,256,c=>{
 for(let j=0;j<1600;j++){
 const a=rnd()*Math.PI*2,r=Math.sqrt(rnd())*119
 c.fillStyle=['#354d40','#99a878','#6b7c63','#dad9ad','#506866'][j%5]
 c.beginPath();c.ellipse(128+r*Math.sin(a),128+r*Math.cos(a),3+rnd()*6,3,rnd()*3,0,Math.PI*2);c.fill()
 }
 })
 const trunks=new T.InstancedMesh(shell([[0,.13],[1.84,.045]],7),onyx,count)
 const foliage=new T.InstancedMesh(new T.PlaneGeometry(2,2),new T.MeshLambertMaterial({map:leaves,side:T.DoubleSide,alphaTest:.45}),count*6)
 const dummy=new T.Object3D();scene.add(trunks,foliage);foliage.castShadow=true
 for(let j=0;j<count;j++){
 const a=j*2.4,r=7+rnd()*27,x=r*Math.sin(a),z=r*Math.cos(a),s=Math.abs(x)<6&&z>1?.01:.46+rnd()*.53
 dummy.position.set(x,0,z);dummy.scale.setScalar(s);dummy.updateMatrix();trunks.setMatrixAt(j,dummy.matrix)
 for(let l=0;l<6;l++){
 dummy.position.set(x+Math.sin(l)*s*.49,(1.67+rnd()*.83)*s,z+Math.cos(l)*s*.5);dummy.rotation.y=l*.61;dummy.scale.set(.89*s,.8*s,.84*s);dummy.updateMatrix();foliage.setMatrixAt(j*6+l,dummy.matrix)
 foliage.setColorAt(j*6+l,new T.Color(j%8===0?0xf9aec7:l%2?0x759856:0xabbc84))
 }
 if(s>.1){obstacles.push([x,z,.44],[x+.71,z,.3]);put(scene,shell([[0,.055],[1.24,.05]],5),brass,x+.71,0,z);flare(scene,x+.71,1.24,z,1.37)}
 }
 for(let j=0;j<4;j++){
 const drone=new T.Group();scene.add(drone)
 put(drone,shell([[-.17,.23,.55],[0,.49,1.1],[.19,.25,.58],[.25,.04]],12),white)
 put(drone,shell([[.06,.36,.78],[.22,.21,.42]],10),onyx)
 for(const side of [-1,1]){const engine=ring(drone,.26,0,blue,.035);engine.position.x=side*.51}
 drone.userData.air=true;shuttles.push(drone)
 }
 const route=Array.from({length:96},(_,i)=>new V(28*Math.sin(i*Math.PI/48),2.85,19*Math.cos(i*Math.PI/48)+1))
 tube(scene,route,.65,onyx,true)
 for(let sign of [-1,1])tube(scene,route.map(p=>new V(p.x*(1+sign*.021),3.12,p.z*(1+sign*.03))),.066,blue,true)
 for(let j=0;j<20;j++){const a=j*Math.PI/10;obstacles.push([28*Math.sin(a),19*Math.cos(a)+1,.88]);put(scene,shell([[0,.65],[1,.3],[2.5,.4],[2.9,.8]],10),white,28*Math.sin(a),0,19*Math.cos(a)+1)}
 for(let i=0;i<5;i++){
 const car=new T.Group();scene.add(car)
 const body=put(car,shell([[-1.45,.17],[-1.18,.54],[.98,.54],[1.42,.24]],20),white);body.rotation.z=Math.PI/2
 const glazing=put(car,shell([[-1.26,.4],[-1,.55],[1,.55],[1.23,.38]],16),glaze);glazing.rotation.z=Math.PI/2;glazing.scale.x=.52
 flare(car,1.32,0,0,1.42);shuttles.push(car)
 }
 for(let i=0;i<(high?7:1);i++){const p=new T.PointLight(0xffbf73,45,11);p.position.set(plots[i][0]+2,2,plots[i][1]+4);scene.add(p)}
 }
 let flight=null,follow=false,frame=0,last=0,t=0,sample=0
 const driver=avatar?null:pilot(scene,camera,canvas,keys.current,output,plots,heights,obstacles,()=>command.current('Orbit'))
 command.current=(name,id)=>{
 driver?.start(name)
 orbit.enabled=!driver?.active()
 if(driver?.active()){flight=null;follow=false;choose(name);return}
 choose(name);if(name==='Vista'){flight=null;follow=false;return}
 follow=name==='Follow'
 const [x,z]=plots[id??0]
 const to=name==='Aerial'?new V(0,77,2):name==='Street'?new V(-3,1.65,14):name==='Core'?new V(13,16,2):name==='district'?new V(x+6,heights[id]+4,z+14):home.clone()
 const aim=name==='district'?new V(x,heights[id]*.45,z):name==='Core'?new V(5,14,-11):name==='Street'?new V(2,2,-6):look.clone()
 flight={start:performance.now(),from:camera.position.clone(),old:orbit.target.clone(),to,aim}
 }
 const manual=()=>{flight=null;follow=false;choose('Orbit')}
 orbit.addEventListener('start',manual)
 const film=avatar?null:dusk(renderer,scene,camera,high,resources)
 let adaptive=1
 const resize=()=>{const w=el.clientWidth||1,h=el.clientHeight||1
 camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setPixelRatio(adaptive*Math.min(devicePixelRatio,({ULTRA:2,HIGH:1.45,BALANCED:1,PERFORMANCE:.72})[quality]));renderer.setSize(w,h,false);film?.resize(canvas.width,canvas.height)}
 const ro=new ResizeObserver(resize);ro.observe(el);resize()
 let down:number[]
 canvas.onpointerdown=e=>{down=[e.clientX,e.clientY]}
 canvas.onclick=e=>{
 if(driver?.active()||!down||Math.hypot(e.clientX-down[0],e.clientY-down[1])>5||avatar)return
 const ray=new T.Raycaster();ray.setFromCamera(new T.Vector2(e.offsetX/el.clientWidth*2-1,1-e.offsetY/el.clientHeight*2),camera)
 let hit=ray.intersectObjects(pickables,true)[0]?.object
 while(hit){if(hit.userData.site!=null)return live.current.onPick?.(hit.userData.site)
 if(hit.userData.agent!=null)return live.current.onAgent?.(hit.userData.agent)
 hit=hit.parent}
 }
 renderer.setAnimationLoop(ms=>{
 if(live.current.vista||document.hidden||ms-last<(high?15:32))return
 const elapsed=(ms-last)/1000
 if(!live.current.paused)t+=Math.min(.1,(ms-last)/1000)
 last=ms
 if(!sample)sample=ms
 frame++
 if(ms-sample>=2000){
 const fps=1000*frame/(ms-sample)
 el.dataset.fps=fps.toFixed(2)
 if(quality!=='ULTRA'){
 const scale=fps<18?Math.max(high?.8:.7,adaptive*.82):fps>=(high?48:28)?Math.min(1,adaptive+.075):adaptive
 if(adaptive!==scale){adaptive=scale;resize()}
 }
 frame=0;sample=ms
 }
 shuttles.forEach((car,i)=>{if(car.userData.air){const angle=t*.17+i*1.6;car.position.set(26*Math.cos(angle),11+2*i+Math.cos(angle*3),17*Math.sin(angle));car.rotation.y=-angle;return}
 const a=t*.22-(i-4)*.108;car.position.set(28*Math.sin(a),3.97,19*Math.cos(a)+1);car.rotation.y=Math.atan2(19*Math.sin(a),28*Math.cos(a))})
 sun.intensity=1.44+.28*Math.cos(t*.015)
rings.forEach(o=>{o.rotation.y+=live.current.paused?0:.002})
 live.current.agents.forEach((a,i)=>{
 if(!people[i]){const p=resident(a.color,avatar);people.push(p);scene.add(p.root);pickables.push(p.root);p.root.userData.agent=i}
 const p=people[i]
 if(!avatar){
 const [x,z]=plots[zonePlot[a.zone]],r=[12,6,6,7,6,6][a.zone]+i%3*.39,angle=t*.13+i*2.4
 p.root.position.lerp(new V(x+r*Math.sin(angle),0,z+r*Math.cos(angle)),p.placed?.065:1);p.placed=true;p.root.rotation.y=angle+1.57
 }
 p.pose(t+i,!avatar)
 })
 if(follow&&people[live.current.selected]){
 const g=people[live.current.selected].root
 const aim=g.position.clone().add(new V(0,1.08,0)),to=aim.clone().add(new V(1.1,.6,3.8).applyQuaternion(g.quaternion))
 if(flight){flight.to=to;flight.aim=aim}else{camera.position.lerp(to,.1);orbit.target.lerp(aim,.1)}
 }
 if(flight){
 const f=flight,u=Math.max(0,Math.min(1,(ms-f.start)/1150)),v=u*u*(3-2*u)
 camera.position.lerpVectors(f.from,f.to,v);orbit.target.lerpVectors(f.old,f.aim,v)
 if(u>=1)flight=null
 }
 if(driver?.active())driver.frame(elapsed);else orbit.update();if(film)film.draw(t);else renderer.render(scene,camera)
 for(const {button,pos} of marks){
 const p=pos.clone().project(camera)
 button.hidden=driver?.active()||follow||p.z>1||p.z<0||Math.abs(p.x)>.84||Math.abs(p.y)>.82||camera.position.distanceTo(pos)<6
 button.style.left=50+50*p.x+'%';button.style.top=50-50*p.y+'%'
 }
 })
 return ()=>{renderer.setAnimationLoop(null);driver?.dispose();ro.disconnect();orbit.dispose();scene.traverse(o=>{if(o.geometry)resources.add(o.geometry);if(o.material)[].concat(o.material).forEach(m=>{resources.add(m)});if(o.isInstancedMesh)o.dispose()});resources.forEach(m=>{m.dispose()});sun.shadow.dispose();env?.dispose();renderer.dispose();el.replaceChildren()}
 },[avatar,quality,command])
 return <><div className="city" style={{visibility:mode==='Vista'?'hidden':'visible'}} ref={host}/>
 {!avatar&&!failed&&control&&<nav className="travel" aria-label="Travel mode">{vehicles.map(name=><button type="button" aria-pressed={mode===name} key={name} onClick={()=>command.current(name)}>{name}</button>)}</nav>}
 {vehicles.includes(mode)&&<div className="cockpit">
 <output ref={output} aria-live="off"/>
 <small>W/S move · A/D steer · Drag to look · Shift boost · Space brake {mode!=='Walk'&&'· E/Q altitude'}</small>
 <button type="button" className="leave" onClick={()=>command.current('Orbit')}>Exit ×</button>
 <div className="pad">{[['KeyA','↶','Left'],['KeyW','▲','Forward'],['KeyD','↷','Right'],['Space','■','Brake'],['KeyS','▼','Reverse'],['Shift','»','Boost'],...(mode==='Walk'?[]:[['KeyE','+','Ascend'],['KeyQ','−','Descend']])].map(([key,label,desc])=><button type="button" aria-label={desc} key={key} onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);keys.current.add(key)}} onLostPointerCapture={()=>keys.current.delete(key)} onPointerUp={()=>keys.current.delete(key)} onPointerCancel={()=>keys.current.delete(key)}>{label}</button>)}</div></div>}
 {mode==='Vista'&&<div className="panorama">
 <img src="/genesis-vista.png" alt="Illustrated overview of Genesis at dusk" onError={()=>choose('Orbit')}/>
 {[[0,67,26],[2,18,31],[3,15,62],[4,56,70],[5,87,35],[6,84,54],[7,33,49],[8,39,36]].map(([i,x,y])=><button type="button" className="pin" key={i} style={{left:x+'%',top:y+'%'}} onClick={()=>onPick(i)}>{sites[i]}</button>)}
 </div>}{failed?<div className="fallback">WebGL unavailable{!avatar&&sites.map((s,k)=><button type="button" key={s} onClick={()=>onPick(k)}>{s}</button>)}</div>:!avatar&&<div className="lenses">{[...(control?['Vista']:[]),'Orbit','Aerial','Street','Follow','Core'].map(name=><button type="button" key={name} className={mode===name?'active':''} onClick={()=>command.current(name)}>{name}</button>)}</div>}</>
}