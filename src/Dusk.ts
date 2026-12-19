import * as T from 'three'
import {EffectComposer} from 'three/examples/jsm/postprocessing/EffectComposer.js'
import {RenderPass} from 'three/examples/jsm/postprocessing/RenderPass.js'
import {UnrealBloomPass} from 'three/examples/jsm/postprocessing/UnrealBloomPass.js'
import {OutputPass} from 'three/examples/jsm/postprocessing/OutputPass.js'

export function dusk(renderer,scene,camera,high,resources){
 let closed=false
 const tex=new T.TextureLoader().load('/harbour.png',map=>{
 if(closed){map.dispose();return}
 map.colorSpace=T.SRGBColorSpace
 map.mapping=T.EquirectangularReflectionMapping
 const skyline=new T.Mesh(new T.SphereGeometry(195,96,56),new T.MeshBasicMaterial({map,side:T.BackSide,fog:false,toneMapped:false}))
 skyline.scale.set(1,.34,1);skyline.rotation.y=-.5
 scene.add(skyline)
 scene.environment=map
 scene.environmentIntensity=1.05
 
 scene.environmentRotation.y=.5
 })
 resources.add(tex)
 const composer=high&&renderer.extensions.has('EXT_color_buffer_float')?new EffectComposer(renderer):null
 if(composer){
 const bloom=new UnrealBloomPass(new T.Vector2(512,256),.33,.36,.83)
 const output=new OutputPass()
 composer.addPass(new RenderPass(scene,camera))
 composer.addPass(bloom);composer.addPass(output)
 resources.add(bloom);resources.add(output);resources.add(composer)
 }
 resources.add({dispose(){closed=true}})
 // A shallow pool and parabolic water jets around the sculpture.
 const pool=new T.Mesh(new T.CylinderGeometry(4.47,4.47,.16,96),new T.MeshPhysicalMaterial({color:0x125461,metalness:.57,roughness:.13,clearcoat:1}))
 pool.position.set(1,.08,8);scene.add(pool)
 const particles=high?2880:960
 const geo=new T.BufferGeometry()
 const xyz=new T.BufferAttribute(new Float32Array(particles*3),3).setUsage(T.DynamicDrawUsage)
 geo.setAttribute('position',xyz)
 const mist=new T.Points(geo,new T.PointsMaterial({color:0xabeaff,transparent:true,opacity:.66,size:.048,blending:T.AdditiveBlending,depthWrite:false}))
 mist.frustumCulled=false;scene.add(mist)
 const lights=new T.InstancedMesh(new T.BoxGeometry(.055,.014,.6),new T.MeshBasicMaterial({color:new T.Color(2.4,1.35,.49)}),256)
 const d=new T.Object3D()
 for(let i=0;i<256;i++){
 const a=i*Math.PI/64,r=i<128?13:21
 d.position.set(Math.sin(a)*r,.025,Math.cos(a)*r);d.rotation.y=a+Math.PI/2;d.updateMatrix();lights.setMatrixAt(i,d.matrix)
 }
 scene.add(lights)
 return {
 resize(w,h){if(composer){composer.setPixelRatio(1);composer.setSize(w,h)}},
 draw(t){
 for(let i=0;i<particles;i++){
 const a=(i%32)*Math.PI/16,u=(t*.93+i*.61803399)%1
 const r=4.2-1.6*u+.042*Math.sin(i)
 const height=.18+4*u*(1-u)*(1+.45*Math.sin(4*a+t*1.6))
 xyz.setXYZ(i,1+r*Math.sin(a),height,8+r*Math.cos(a))
 }
 xyz.needsUpdate=true
 if(composer)composer.render()
 else renderer.render(scene,camera)
 }}
}