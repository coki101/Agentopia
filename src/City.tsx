import React,{useEffect,useRef} from 'react'
import * as T from 'three'
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js'
export const sites=['Genesis Tower','Energy Hub','Neural Research Center','Agent Factory','Social Arena','Residential Towers','Marketplace Exchange','Transport Station','Innovation Center','Memory Archive','Security Center','Mission Center']
export function City({agents,onPick,hero=false,avatar=false,paused=false}){
 const host=useRef(null),live=useRef(null)
 live.current={agents,onPick,paused}
 useEffect(()=>{
 const el=host.current
 let renderer
 try{renderer=new T.WebGLRenderer({antialias:true})}catch{el.textContent='WebGL unavailable · use the district directory';return}
 el.append(renderer.domElement)
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(48,1,.1,450)
 scene.background=new T.Color(0x101b39)
 scene.fog=new T.FogExp2(0x293d68,.012)
 camera.position.set(...(avatar?[2,1.7,3]:hero?[34,21,44]:[34,40,52]))
 const orbit=new OrbitControls(camera,renderer.domElement)
 orbit.target.set(0,avatar?.9:hero?10:4,0)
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
 let core
 if(!avatar){
 mesh(scene,cube,0x091326,0,-.6,0,320,1,320)
 const blocks=new T.InstancedMesh(cube,new T.MeshStandardMaterial({metalness:.42}),600),lights=new T.InstancedMesh(cube,new T.MeshBasicMaterial(),16000)
 scene.add(blocks,lights);blocks.count=lights.count=0
 function box(b,c,x,y,z,w,h,d){
 const i=b.count++;b.setMatrixAt(i,new T.Matrix4().makeScale(w,h,d).setPosition(x,y,z));b.setColorAt(i,new T.Color(c))
 }
 for(let i=-10;i<=10;i++)for(let j=-10;j<=10;j++){
 if(Math.hypot(i,j)<4)continue
 let x=i*7,z=j*7,h=2+rand()**2*35
 if(z>0&&x>0&&Math.hypot(i,j)<8)h*=.18
 box(blocks,0x182940,x,h/2,z,4,h,4)
 for(let y=.4;y<h;y+=.85)box(lights,rand()>.82?gold:rand()>.45?0x377ca8:0x142444,x,y,z,4.04,.09,4.04)
 }
 for(let i=0;i<12;i++){
 let angle=i*Math.PI/6,x=19*Math.sin(angle),z=19*Math.cos(angle),h=5+(1-Math.cos(angle))*6+rand()*5,c=[cyan,purple,gold][i%3]
 let b=mesh(scene,cube,0x214061,x,h/2,z,5,h,5);b.userData.id=i;targets.push(b)
 box(blocks,0x355675,x,h+.5,z,4,1,4)
 for(let y=.5;y<h;y+=.7)box(lights,y>h-1?c:0x397491,x,y,z,5.04,.12,5.04)
 box(lights,c,x+2.52,h/2,z,.12,h,.36)
 box(lights,c,x,h+2,z,.1,3,.1)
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
 people.push(g)
 }
 const resize=()=>{let w=el.clientWidth,h=el.clientHeight||1;camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setPixelRatio(Math.min(1.6,devicePixelRatio));renderer.setSize(w,h,false)}
 const ro=new ResizeObserver(resize);ro.observe(el);resize()
 const ray=new T.Raycaster()
 renderer.domElement.onclick=e=>{
 ray.setFromCamera(new T.Vector2(e.offsetX/el.clientWidth*2-1,1-e.offsetY/el.clientHeight*2),camera)
 const hit=ray.intersectObjects(targets)[0];if(hit)live.current.onPick?.(hit.object.userData.id)
 }
 let t=0,last=0
 renderer.setAnimationLoop(ms=>{
 if(document.hidden||ms-last<30)return
 if(!live.current.paused)t+=Math.min(.1,(ms-last)/1000)
 last=ms
 if(core)core.rotation.y=t*.4
 if(hero)camera.position.x=30+Math.sin(t*.12)*7
 cars.forEach((m,i)=>{let a=t*.3+i*8,r=i%3===0?14:25.5;m.position.x=r*Math.sin(a);m.position.z=r*Math.cos(a);m.rotation.y=a})
 live.current.agents.forEach((a,i)=>{
 if(!people[i])person(a)
 let g=people[i],p=a.zone*Math.PI/3+.4*Math.sin(t*.24+i)+.24,r=9+i%5
 if(!avatar)g.position.set(Math.sin(p)*r,0,Math.cos(p)*r)
 g.rotation.y=avatar?t*.45:p+Math.sign(Math.cos(t*.24+i))*1.57
 g.children[5].rotation.x=-(g.children[7].rotation.x=.38*Math.sin(t*5+i))
 })
 orbit.update();renderer.render(scene,camera)
 })
 return ()=>{ro.disconnect();orbit.dispose();renderer.setAnimationLoop(null);scene.traverse(o=>{o.geometry?.dispose();o.material?.dispose();if(o.isInstancedMesh)o.dispose()});renderer.dispose();el.replaceChildren()}
 },[avatar,hero])
 return <div className="city" ref={host}/>
}