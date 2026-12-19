import * as T from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
// Elliptic contour sections: elevation, half width, depth and forward offset.
export function shell(rows,sides=18,twist=0,lobes=0){
 const v=[],uv=[],ix=[]
 rows.forEach(([y,w,d=w,z=0],j)=>{
 for(let i=0;i<=sides;i++){
 const a=i*Math.PI*2/sides,b=a+twist*j/rows.length,f=1+lobes*Math.sin(3*a)
 v.push(w*Math.sin(b)*f,y,z+d*Math.cos(b)*f);uv.push(i/sides,j/(rows.length-1))
 const k=j*(sides+1)+i
 if(j&&i)ix.push(k-sides-2,k-sides-1,k,k-sides-2,k,k-1)
 }})
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();return g
}
export function resident(color,detail){
 const root=new T.Group(),bones=[],silver=new T.MeshStandardMaterial({color:0xe2e4e6,metalness:.5,roughness:.27}),black=new T.MeshStandardMaterial({color:0x18202d,metalness:.66,roughness:.29}),light=new T.MeshBasicMaterial({color}),gold=new T.MeshStandardMaterial({color:0xffb862,metalness:.72,roughness:.25})
 function bone(p,x,y,z){const b=new T.Bone();p.add(b);b.position.set(x,y,z);bones.push(b);return b}
 const hips=bone(root,0,.92,0),spine=bone(hips,0,.11,0),head=bone(spine,0,.52,0),limbs=[]
 function plate(parent,mat,rows,x=0,z=0){
 const m=new T.Mesh(shell(rows,detail?24:10),mat);parent.add(m);m.position.set(x,0,z);m.castShadow=true;return m
 }
 plate(hips,black,[[-.13,.06],[-.07,.164,.1],[.05,.17,.11],[.11,.12,.08]])
 plate(spine,black,[[-.08,.14,.1],[.07,.116,.08],[.23,.175,.1],[.34,.198,.116],[.42,.09,.08],[.54,.063]])
 plate(spine,silver,[[.11,.095,.073],[.19,.155,.091],[.29,.19,.132,.02],[.34,.215,.104],[.39,.19,.084],[.423,.09,.07]])
 plate(spine,gold,[[.167,.15,.1],[.181,.153,.102]])
 plate(head,black,[[-.037,.04,.05,.046],[.025,.083,.101,.01],[.125,.105,.115],[.197,.084,.085],[.226,.039,.04],[.23,0]])
 plate(head,silver,[[.091,.102,.113],[.16,.11,.117],[.209,.075,.08],[.235,.01]])
 plate(head,light,[[.068,.099,.114],[.082,.102,.117]])
 plate(head,silver,[[-.032,.04,.054,.047],[.012,.076,.094,.02],[.042,.085,.11,.008]])
 for(const side of [-1,1]){
 const thigh=bone(hips,.096*side,-.04,0),leg=bone(thigh,0,-.415,0),arm=bone(spine,.223*side,.353,0),fore=bone(arm,0,-.295,0)
 limbs.push({thigh,leg,arm,fore,side})
 plate(thigh,black,[[-.46,.04],[-.388,.062],[-.1,.084],[-.015,.07]])
 plate(thigh,silver,[[-.34,.061,.071],[-.26,.084,.09],[-.1,.089,.098],[-.064,.07]])
 plate(leg,silver,[[-.396,.042],[-.302,.045],[-.154,.07,.08,-.013],[-.054,.058,.056],[.024,.048,.067]])
 plate(leg,black,[[-.46,.049,.124,.05],[-.43,.063,.133,.05],[-.388,.055,.09,.025],[-.349,.04]])
 plate(leg,gold,[[-.108,.066,.079],[-.095,.067,.078]])
 plate(arm,black,[[-.338,.04],[-.264,.046],[-.08,.061],[.046,.045]])
 plate(arm,silver,[[-.084,.071,.079],[-.005,.086,.093],[.05,.054,.058],[.066,.005]])
 plate(arm,light,[[-.112,.065],[-.1,.066]])
 plate(fore,silver,[[-.261,.034],[-.16,.045],[-.082,.062],[-.031,.049]])
 plate(fore,black,[[-.37,.018,.024],[-.32,.031,.047],[-.258,.033,.038]])
 if(detail){
 for(let f=0;f<4;f++)plate(fore,black,[[-.411+.006*Math.abs(f-2),.006],[-.355,.01]],0,(f-1.5)*.02)
 const ear=plate(head,gold,[[0,.039],[.021,.038],[.024,.027]],side*.097);ear.rotation.z=-side*Math.PI/2;ear.position.y=.095
 for(let j=0;j<4;j++)plate(spine,gold,[[.431+j*.021,.074],[.438+j*.021,.074]])
 }
 }
 // Consolidate rigid armor segments per bone, keeping joint articulation.
 for(const b of bones){
 const parts=b.children.filter(x=>x.isMesh)
 if(parts.length<2)continue
 const geometries=parts.map(p=>{p.updateMatrix();return p.geometry.applyMatrix4(p.matrix)})
 const combined=mergeGeometries(geometries,true)
 b.remove(...parts);const m=new T.Mesh(combined,parts.map(p=>p.material));m.castShadow=true;b.add(m)
 geometries.forEach(g=>{g.dispose()})
 }
 return {root,pose(t,walking){
 spine.rotation.y=.075*Math.sin(t);head.rotation.y=.23*Math.sin(t*.62);spine.position.y=.11+.005*Math.cos(t*2)
 for(const {thigh,leg,arm,fore,side} of limbs){
 const step=side*Math.sin(t*4.4)*(walking?.41:0)
 arm.rotation.z=side*.128;arm.rotation.x=step;fore.rotation.x=-.26+.13*step
 thigh.rotation.x=-step;leg.rotation.x=Math.max(0,step)*1.12
 }
 }}
}