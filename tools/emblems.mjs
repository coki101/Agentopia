import * as T from 'three'
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js'
import {writeFile} from 'node:fs/promises'

// The exporter reads buffers via the browser FileReader interface.
globalThis.FileReader=class {
 readAsArrayBuffer(blob){blob.arrayBuffer().then(result=>{this.result=result;this.onloadend?.()})}
}
for(const name of ['worldzero','aureon']){
 const group=new T.Group(),gold=name==='aureon'
 group.name=name
 const alloy=new T.MeshStandardMaterial({color:gold?0xffbc53:0xc2dcff,metalness:.71,roughness:.27})
 const glass=new T.MeshStandardMaterial({color:0x1afafa,emissive:0x056eee,metalness:.35})
 function inset(points,mat=alloy){
  const shape=new T.Shape(points.map(([x,y])=>new T.Vector2(x,y)))
  const geometry=new T.ExtrudeGeometry(shape,{depth:.15,bevelSegments:3,bevelSize:.038,bevelThickness:.05})
  group.add(new T.Mesh(geometry,mat))
 }
 for(const s of [-1,1]){
  const side=gold?[[0,1.05],[1.04,-.85],[.67,-.85],[0,.47]]:[[0,.74],[.58,-.88],[1.36,.79],[.99,.79],[.6,-.01],[.18,.74]]
  inset(side.map(([x,y])=>[x*s,y]))
 }
 const y=gold?-.41:-.2
 inset([[0,y+.23],[.16,y],[0,y-.22],[-.16,y]],glass)
 if(!gold){
  const ring=new T.Mesh(new T.TorusGeometry(1.69,.019,8,90),alloy)
  ring.rotation.set(1.42,.4,0);group.add(ring)
 }
 const data=await new GLTFExporter().parseAsync(group,{binary:true})
 await writeFile('public/orbit/'+name+'.glb',new Uint8Array(data))
}
