import * as T from 'three'
import {batch} from './architecture.mjs'
import {vehicle} from './sectors.mjs'

// Bodywork uses the city's loft shader. Wheels and rotors have local pivots.
export function fleet(materials){
 const models={}
 for(const kind of ['Car','Bike','Van','Truck','Aircar','Drone','Cargo']){
  const p=batch(materials),bike=kind==='Bike',drone=['Cargo','Drone'].includes(kind),long=kind==='Truck'
  const w=bike?.34:1, length=long?3:2, paint=long?0xac5030:bike?0x48bfbb:0xe9c999
  if(drone){
   p.loft(0,0,[[.15,.42,.6],[.34,.7,1],[.5,.4,.72]],0x303d50)
   p.block(0,.3,-.48,.29,.12,.08,0x71ffff,'light')
   if(kind==='Cargo')p.block(0,.05,0,.68,.32,.72,paint)
  }else if(kind!=='Aircar'){
   p.loft(0,0,[[.23,w*1.6,length*1.8],[.49,2*w,length*2],[.86,1.94*w,length*1.86],[.97,1.64*w,length*1.6]],paint)
   p.loft(0,-(length-2),[[.93,1.64*w,2.95],[bike?1.18:1.55,1.38*w,1.72,.0,.19]],0x243849)
   p.block(0,1.56,bike?-.65:2.2-length,1.36*w,.08,bike?.1:1.66,paint)
   if(long||kind==='Van'){
    p.block(0,1.52,1,1.98,1.84,long?3.9:1.96,0x556978)
    for(let i=-4;i<=4;i++)p.block(i*.2,1.5,length,.035,1.62,.06,0x263344)
   }
   for(const s of [-1,1]){
    p.block(s*w*.64,.65,-length+.06,w*.49,.11,.08,0xc0ffff,'light')
    p.block(s*w*.64,.65,length-.06,w*.49,.11,.08,0xff4021,'light')
   }
  }
  const root=kind==='Aircar'?vehicle(materials,false):new T.Group(),parts=[]
  if(kind!=='Aircar'){
   for(const s of bike?[0]:[-1,1])for(const k of long?[-1,.55,1]:[-1,1]){
    const x=s*(drone?.63:w),z=k*(drone?.6:length-.55)
    const hub=new T.Group()
    hub.position.set(x,drone?.48:.35,z)
    if(drone){
     p.block(x/2,.36,z,1.37,.1,.1,paint)
     p.block(x,.41,z,.15,.17,.15,0x223349)
     for(const side of [-1,1]){
      const blade=new T.Shape()
      blade.moveTo(0,0);blade.quadraticCurveTo(.12,.22,.025,.44);blade.lineTo(-.04,.4);blade.lineTo(0,0)
      const m=new T.Mesh(new T.ShapeGeometry(blade),new T.MeshStandardMaterial({color:0xb9dcec,side:T.DoubleSide}))
      m.rotation.x=Math.PI/2;m.rotation.z=side*Math.PI/2;hub.add(m)
     }
    }else{
     const tyre=new T.Mesh(new T.TorusGeometry(.267,.102,10,28),new T.MeshStandardMaterial({color:0x151820}))
     tyre.rotation.y=Math.PI/2;hub.add(tyre)
     for(let i=0;i<5;i++){
      const spoke=new T.Mesh(new T.BoxGeometry(.14,.43,.034),new T.MeshStandardMaterial({color:paint,metalness:.7}))
      spoke.rotation.x=i*Math.PI/5;hub.add(spoke)
     }
    }
    root.add(hub);parts.push(hub)
   }
   root.add(p.finish())
  }
  root.visible=false
  let speed=0
  models[kind]={root,animate(distance,power,dt,vertical,turn){
   if(dt>0){
    const v=distance/dt,blend=1-Math.exp(-7*dt)
    const pitch=drone?-v*.009:kind==='Aircar'?vertical*.01:(v-speed)*.018
    root.rotation.order='YXZ'
    root.rotation.x+=(T.MathUtils.clamp(pitch,-.21,.21)-root.rotation.x)*blend
    root.rotation.z+=(T.MathUtils.clamp(turn*(bike?.26:.06),-.36,.36)-root.rotation.z)*blend
    speed=v
   }
   for(const hub of parts)if(drone)hub.rotation.y+=power*42;else hub.rotation.x-=distance/.36
  }}
 }
 return models
}
