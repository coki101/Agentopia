import * as T from 'three'
import {layout,clear} from './interiors.mjs'
export function room(site){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(68,1,.05,60),items=layout(site.plan)
 const geom=new T.BoxGeometry(),palette=new Map()
 const oak=0xaa7049,brass=0xc39a54,ink=0x203445,teal=0x246e71,linen=0xe7ded0
 function box(parent,x,y,z,w,h,d,color,lit=false){
  const k=color+':'+lit
  if(!palette.has(k))palette.set(k,new T.MeshStandardMaterial({color,roughness:.48,metalness:color===brass?.75:.08,emissive:lit?color:0,emissiveIntensity:2}))
  const mesh=new T.Mesh(geom,palette.get(k))
  mesh.position.set(x,y,z);mesh.scale.set(w,h,d);parent.add(mesh);return mesh
 }
 scene.background=new T.Color(ink)
 scene.add(new T.HemisphereLight(0xfff6df,0xe2c6af,1.45))
 for(const s of [-1,1]){
  const lamp=new T.PointLight(0xffebcc,42,12)
  lamp.position.set(4*s,3.7,0);scene.add(lamp)
  box(scene,4*s,4.1,0,.24,.1,10,0xffe6bc,true)
  box(scene,8*s,2,0,.15,4.4,12,ink)
  box(scene,4.6*s,2,6,6.8,4.4,.15,ink)
  for(let i=-5;i<6;i++)box(scene,7.88*s,2,i,.12,4,.065,brass)
 }
 box(scene,0,2,-6,16,4.4,.18,teal)
 box(scene,0,4.3,0,16,.22,12,ink)
 box(scene,0,3.68,6,2.4,1.3,.16,brass)
 const door=box(scene,0,1.5,6,2.4,3,.12,oak)
 for(let i=-8;i<8;i++)box(scene,i+.5,-.06,0,.995,.12,12,i%2?0xa48970:0xb39980)
 for(const o of items){
  const g=new T.Group();scene.add(g);g.position.set(o.x,0,o.z);g.rotation.y=o.angle
  const {w,d,type:t}=o
  function part(y,h,c,width=w,depth=d,z=0,x=0){box(g,x,y,z,width,h,depth,c)}
  if(['shelf','rack'].includes(t)){
   for(const side of [-1,1])part(1.1,2.2,ink,w,.08,side*d*.48)
   for(let j=0;j<4;j++){
    part(.15+j*.56,.07,oak)
    for(let i=-1;i<=1;i++)part(.4+j*.56,.38,[brass,teal,linen][(i+j+3)%3],w*.86,d*.26,i*d*.32)
   }
  }else if(['bed','cot'].includes(t)){
   part(.28,.5,ink);part(.62,.2,linen);part(.76,.11,t==='cot'?teal:oak,w,d*.63,d*.17);part(.82,.18,linen,w*.72,.57,-d*.35)
  }else if(['chair','sofa'].includes(t)){
   part(.22,.44,ink);part(.5,.14,teal);part(.85,.65,teal,w,.14,d*.43)
  }else if(t==='machine'||t==='belt'){
   part(.5,1,ink)
   if(t==='belt')for(let j=-5;j<=5;j++)part(1.05,.14,brass,w,.22,j*.42)
   else {part(1.6,1.2,teal);part(1.65,.55,ink,w*.72,.1,d*.5);part(2.28,.15,brass)}
  }else{
   for(const s of [-1,1])part(.43,.86,ink,.12,d*.87,0,s*w*.42)
   part(.9,.12,oak)
   if(t==='desk'||t==='counter'){part(1.2,.55,ink,.09,.08);part(1.52,.62,ink,1.1,.12);part(1.52,.52,teal,1,.02,.07)}
   if(t==='bench')part(1.42,.96,brass,w,.13,-d*.44)
  }
 }
 const sign=document.createElement('canvas');sign.width=1024;sign.height=128
 const ctx=sign.getContext('2d');ctx.fillStyle='#132738';ctx.fillRect(0,0,1024,128)
 ctx.fillStyle='#ffe0a6';ctx.font='bold 54px sans-serif';ctx.textAlign='center';ctx.fillText(site.name.toUpperCase(),512,83,960)
 const map=new T.CanvasTexture(sign);map.colorSpace=T.SRGBColorSpace
 const label=new T.Mesh(new T.PlaneGeometry(7,.875),new T.MeshBasicMaterial({map}))
 label.position.set(0,3,-5.85);scene.add(label)
 camera.position.set(0,1.64,5.1)
 return {scene,camera,site,update(dt,keys,angle){
  const pad=navigator.getGamepads?.()?.find(Boolean)
  const axis=(a,b,i)=>+keys.has(a)-+keys.has(b)||(Math.abs(pad?.axes[i])>.15?pad.axes[i]:0)
  camera.rotation.y=angle
  const move=new T.Vector3(axis('d','a',0),0,axis('s','w',1)).clampLength(0,1).applyQuaternion(camera.quaternion).multiplyScalar(dt*3.4)
  const p=camera.position
  if(clear(items,p.x+move.x,p.z))p.x+=move.x
  if(clear(items,p.x,p.z+move.z))p.z+=move.z
  door.position.x=T.MathUtils.damp(door.position.x,p.z>4&&Math.abs(p.x)<1.5?2.45:0,6,dt)
 },dispose(){geom.dispose();palette.forEach(m=>m.dispose());label.geometry.dispose();label.material.dispose();map.dispose()}}
}
