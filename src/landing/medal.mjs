import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'

// Render a single still on demand. Retain the vector if WebGL or the model fails.
export async function renderBadge(el,name){
 const {scene}=await new GLTFLoader().loadAsync('/orbit/'+name+'.glb')
 let renderer
 try{
  if(!el.isConnected)return
  renderer=new T.WebGLRenderer({antialias:true,alpha:true})
  renderer.setSize(236,160,false)
  const camera=new T.PerspectiveCamera(36,236/160,.1,10)
  camera.position.set(1.3,.32,3.8);camera.lookAt(0,0,0)
  scene.add(new T.HemisphereLight(0xffffff,0x93bdff,2))
  for(const [x,y,z,p] of [[1,1,4,4],[.9,.13,4,9],[-3,2,1,5]]){
   const key=new T.DirectionalLight(0xfff6ee,p)
   key.position.set(x,y,z);scene.add(key)
  }
  renderer.render(scene,camera)
  const still=document.createElement('canvas')
  still.width=236;still.height=160
  still.getContext('2d').drawImage(renderer.domElement,0,0)
  el.replaceChildren(still)
 }finally{
  scene.traverse(m=>{if(m.isMesh){m.geometry.dispose();m.material.dispose()}})
  renderer?.dispose();renderer?.forceContextLoss()
 }
}
