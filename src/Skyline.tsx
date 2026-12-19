import React,{useEffect,useRef} from 'react'
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

// Render the selected metric at its true relative height. HTML controls below expose exact values.
export function Skyline({values,current,choose}){
 const host=useRef(null),state=useRef(null)
 state.current={values,current,choose}
 useEffect(()=>{
 const node=host.current
 let gl
 try{gl=new T.WebGLRenderer({alpha:true,antialias:true})}catch{return}
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-8,8,4,-4,.1,100)
 camera.position.set(3,5,16);camera.lookAt(0,1.9,0)
 const canvas=gl.domElement
 node.append(canvas)
 const sun=new T.DirectionalLight(0xffedcd,3);sun.position.set(-5,9,6)
 scene.add(sun,new T.HemisphereLight(0xd2faff,0x35467a,1.6))
 const steel=new T.MeshStandardMaterial({color:0x148db1,metalness:.44,roughness:.27,emissive:0x003047})
 const gold=new T.MeshStandardMaterial({color:0xffbf55,metalness:.53,roughness:.23,emissive:0x643708})
 const geo=new RoundedBoxGeometry(.72,1,.95,2,.065)
 const grid=new T.GridHelper(16,16,0x387490,0x20445a);scene.add(grid)
 const bars=Array.from({length:Math.min(12,state.current.values.length)},(_,i)=>{
 const bar=new T.Mesh(geo,steel);bar.position.x=i-5.5;scene.add(bar);return bar
 })
 function draw(){
 const {values,current}=state.current,peak=Math.max(...values,1)
 const start=Math.min(Math.max(0,current-5),Math.max(0,values.length-12))
 bars.forEach((b,i)=>{
 b.userData.id=start+i;const h=4.2*values[start+i]/peak
 b.scale.y=Math.max(.025,h);b.position.y=b.scale.y/2;b.material=start+i===current?gold:steel
 })
 gl.render(scene,camera)
 }
 const ro=new ResizeObserver(()=>{gl.setPixelRatio(Math.min(1.5,devicePixelRatio));gl.setSize(node.clientWidth,node.clientHeight);draw()})
 ro.observe(node)
 canvas.onclick=e=>{
 const ray=new T.Raycaster()
 ray.setFromCamera(new T.Vector2(e.offsetX/canvas.clientWidth*2-1,1-e.offsetY/canvas.clientHeight*2),camera)
 const hit=ray.intersectObjects(bars)[0]
 if(hit)state.current.choose(hit.object.userData.id)
 }
 node.redraw=draw
 return ()=>{ro.disconnect();grid.dispose();steel.dispose();gold.dispose();geo.dispose();gl.dispose();canvas.remove();node.redraw=null}
 },[values.length])
 useEffect(()=>{host.current.redraw?.()},[current,values])
 return <div className="skyline" aria-hidden="true" ref={host}/>
}