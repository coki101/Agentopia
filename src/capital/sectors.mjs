import {finishLot,avenue,gathering} from './detail.mjs'
import * as T from 'three'
import {batch,construct,ground,streetscape} from './architecture.mjs'
import {lod} from './spatial.mjs'
export function stream(scene,materials,cells,cfg){
 const base=batch(materials)
 ground(base)
 const streets=base.finish()
 streets.children.forEach(o=>o.castShadow=false)
 scene.add(streets)
 const active=new Map()
 let loads=0,drops=0
 function remove(id){
  const old=active.get(id)
  if(!old)return
  old.group.traverse(o=>{if(o.userData.ownsMap){o.material.map.dispose();o.material.dispose()}if(o.geometry)o.geometry.dispose();if(o.isInstancedMesh)o.dispose()})
  scene.remove(old.group);active.delete(id);drops++
 }
 function load(cell,level){
  const p=batch(materials)
  for(const b of cell.lots){construct(p,b,level===2);streetscape(p,b,level===2,false);finishLot(p,b,level===2)}
  const crowd=level===2&&cfg.green&&gathering(cell,p,materials)
  const group=p.finish()
  if(crowd)group.add(crowd)
  if(cfg.green&&materials.foliage){
   const trees=avenue(cell,materials.foliage,level===2)
   if(trees)group.add(trees)
  }
  if(level===2){
   if(cfg.green&&typeof document!=='undefined')group.add(signs(cell.lots))
   // Share a bevelled traffic bollard across all pedestrian entries.
   const pen=batch(materials)
   pen.loft(0,0,[[0,.44,.44],[.15,.42,.42],[.94,.27,.27],[1,.19,.19]],0x947156,'solid',7)
   const source=pen.finish().children[0]
   const pins=new T.InstancedMesh(source.geometry,source.material,cell.lots.length*2)
   let k=0
   for(const b of cell.lots)for(const d of [-3,3])pins.setMatrixAt(k++,new T.Matrix4().makeTranslation(b.position[0]+d,.22,b.position[2]+32))
   group.add(pins)
  }
  remove(cell.sector)
  active.set(cell.sector,{group,level});scene.add(group);loads++
 }
 function update(x,z,wide){
  const queue=[]
  for(const cell of cells.values()){
   const distance=Math.hypot(cell.x-x,cell.z-z)
   const level=lod(distance,wide,cfg)
   if(!level)remove(cell.sector)
   else if(active.get(cell.sector)?.level!==level)queue.push({cell,distance,level})
  }
  queue.sort((a,b)=>a.distance-b.distance)
  // Rebuild at most one sector per frame and retain its previous level until ready.
  if(queue.length)load(queue[0].cell,queue[0].level)
  return {loaded:active.size,loads,drops,pending:Math.max(0,queue.length-1)}
 }
 return {update,active}
}
export function vehicle(materials,drone){
 const p=batch(materials)
 p.loft(0,0,[[0,1.3,3.8],[.35,2.2,5],[.6,2,4.7],[.7,1.65,4]],0xefdabb)
 p.loft(0,0,[[.7,1.64,3.8],[1.24,1.27,2.3,0,.24],[1.31,1,1.7]],0x243b51)
 for(const s of [-1,1]){
  p.block(s*.65,.35,2.42,.61,.12,.08,0xff4631,'light')
  for(const k of [-1,1]){
   p.loft(1.13*s,1.4*k,[[.02,.58,1],[.22,.92,1.34],[.51,.7,1.1]],0x374155,'solid',12)
   p.block(1.13*s,0,1.4*k,.64,.06,.94,0x68eaff,'light',12)
  }
 }
 const group=p.finish()
 if(drone)group.scale.set(.55,.53,.27)
 return group
}

export function signs(lots){
 const sheet=document.createElement('canvas')
 sheet.width=1536;sheet.height=768
 const ctx=sheet.getContext('2d')
 ctx.fillStyle='#061929';ctx.fillRect(0,0,1536,768)
 const p=[],uv=[],indices=[]
 for(const [i,b] of lots.entries()){
  const x=i%3*512,y=Math.floor(i/3)*256
  ctx.fillStyle='#ffc774';ctx.fillRect(x+10,y+16,4,224)
  ctx.font='600 25px sans-serif';ctx.fillText('AUREON   /   '+b.id.slice(3).toUpperCase(),x+35,y+63)
  ctx.fillStyle='#e7f2ff';ctx.font='bold 44px sans-serif'
  ctx.fillText(b.name,x+35,y+135,452)
  ctx.font='24px sans-serif';ctx.fillStyle='#75bdde'
  ctx.fillText(b.access==='restricted'?'RESTRICTED     •     STAFF ONLY':'↑    PUBLIC APPROACH',x+35,y+207)
  const [a,,c]=b.position,k=i*4
  p.push(a-7,1,c+30.2,a-3,1,c+30.2,a-3,3,c+30.2,a-7,3,c+30.2)
  const l=x/1536,r=l+1/3,t=1-y/768,d=t-1/3
  uv.push(l,d,r,d,r,t,l,t);indices.push(k,k+1,k+2,k,k+2,k+3)
 }
 const map=new T.CanvasTexture(sheet);map.colorSpace=T.SRGBColorSpace
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(indices)
 const mesh=new T.Mesh(geo,new T.MeshBasicMaterial({map,toneMapped:false}))
 mesh.userData.ownsMap=true
 return mesh
}
