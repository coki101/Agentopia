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
  old.group.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.isInstancedMesh)o.dispose()})
  scene.remove(old.group);active.delete(id);drops++
 }
 function load(cell,level){
  const p=batch(materials)
  for(const b of cell.lots){construct(p,b,level===2);streetscape(p,b,level===2,cfg.green)}
  const group=p.finish()
  if(level===2){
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
