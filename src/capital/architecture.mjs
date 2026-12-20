import * as T from 'three'

// Ring lofts are specified in metres. Polygon chamfer and section offsets
// define stepped, barrel, cantilever and sail silhouettes from the same pen.
const stone=0xe6ddca, silver=0x9caebd, copper=0xd98b47, dark=0x334651,glass=0xd4e7ef,lit=0xffd18a
const colors=new Map()
function pigment(hex){
 if(!colors.has(hex))colors.set(hex,new T.Color(hex).toArray())
 return colors.get(hex)
}
export function batch(materials){
 const bins={}
 function face(kind,col,a,b,c,d=null){
  const g=bins[kind]??={positions:[],colors:[],uv:[]},color=pigment(col)
  const span=Math.hypot(a[0]-b[0],a[2]-b[2])
  const rise=Math.hypot(c[0]-b[0],c[1]-b[1],c[2]-b[2])
  const u=kind==='contact'||kind==='pool'?1:kind==='shop'?Math.max(.5,Math.round(span/14)):span/(kind==='plaza'?6:14)
  const v=kind==='contact'||kind==='pool'||kind==='shop'?1:kind==='pane'?Math.max(.25,Math.round(rise/3.6)*.25):rise/(kind==='plaza'?6:14)
  const add=(p,x,y)=>{g.positions.push(...p);g.colors.push(...color);g.uv.push(x,y)}
  add(a,0,0);add(b,u,0);add(c,u,v)
  if(d){add(a,0,0);add(c,u,v);add(d,0,v)}
 }
 function loft(x,z,rows,col,kind='solid',sides=0){
  let previous
  for(const [y,w,d,dx=0,dz=0] of rows){
   const outline=sides?Array.from({length:sides},(_,i)=>[Math.cos(-i*Math.PI*2/sides),Math.sin(-i*Math.PI*2/sides)]):
    [[-.78,1],[.78,1],[1,.78],[1,-.78],[.78,-1],[-.78,-1],[-1,-.78],[-1,.78]]
   const pts=outline.map(([a,b])=>[x+dx+a*w/2,y,z+dz+b*d/2])
   if(previous)for(let i=0;i<pts.length;i++){
    const j=(i+1)%pts.length
    face(kind,col,previous[i],previous[j],pts[j],pts[i])
   }
   previous=pts
  }
  for(let i=1;i<previous.length-1;i++)face(kind==='pane'||kind==='shop'?'solid':kind,col,previous[0],previous[i],previous[i+1])
 }
 function block(x,y,z,w,h,d,col,kind='solid',n=0){
  loft(x,z,[[y,w,d],[y+h,w,d]],col,kind,n)
 }
 function strip(x,y,z,w,d,col,kind='solid'){
  face(kind,col,[x-w/2,y,z+d/2],[x+w/2,y,z+d/2],[x+w/2,y,z-d/2],[x-w/2,y,z-d/2])
 }
 function finish(){
  const group=new T.Group()
  for(const [key,data] of Object.entries(bins)){
   const g=new T.BufferGeometry()
   for(const [name,values,size] of [['position',data.positions,3],['color',data.colors,3],['uv',data.uv,2]])g.setAttribute(name,new T.Float32BufferAttribute(values,size))
   g.computeVertexNormals();g.computeBoundingSphere()
   const mesh=new T.Mesh(g,materials[key]);mesh.castShadow=!['light','contact','pool','plaza'].includes(key);mesh.receiveShadow=true
   group.add(mesh)
  }
  return group
 }
 return {face,loft,block,strip,finish}
}

export function construct(p,b,detail){
 const {face,loft,block,strip}=p,[x,,z]=b.position,[w,h,d]=b.dimensions,t=b.type
 const accent=[0xe8a951,0x71dded,0xe1e4df,0xe39462][b.sector%4]
 const walls=[stone,0xceb8a1,0x9baebd,0xc0cbd2][b.lot%4]
 const n=detail?20:10
 const roof=(y,r,c=stone)=>block(x,y,z,r,.65,r,c)
 const band=(y,a,f,c=stone)=>block(x,y,z,a,.5,f,c)
 if(detail)strip(x,.25,z,66,66,0xffffff,'plaza')
 if(t==='park'||t==='grove'){
  strip(x,.32,z,56,52,0x548057)
  strip(x,.34,z,5,55,stone);strip(x,.35,z,54,4,stone)
  if(t==='park'){block(x,.36,z,17,1,17,stone,'solid',n);block(x,1.4,z,15,.2,15,0x51b9c9,'pane',n)}
  return
 }
 if(t==='spire'||t==='monument'){
  const span=t==='spire'?42:22
  for(const sign of [-1,1]){
   const rows=[[0,.56,1,.29],[.19,.44,.76,.23],[.48,.29,.62,.18],[.8,.22,.46,.34],[1,.035,.23,.48]]
   const shape=rows.map(([y,a,f,off])=>[y*h,a*span,f*span,off*sign*span])
   loft(x,z,shape,glass,'pane')
   for(const k of [-1,1])loft(x,z,shape.map(([y,a,f,off])=>[y,1.25,f+.6,off+k*a*.38]),k===sign?stone:copper)
   if(detail)for(let j=1;j<rows.length;j++){
    const [y,a,f,off]=shape[j]
    block(x+off,y-.9,z,a+1,.9,f+1,lit,'light')
   }
  }
  for(let i=0;i<48;i++){
   const pt=(j,r)=>[x+Math.cos(j*Math.PI/24)*r,h*.89,z+Math.sin(j*Math.PI/24)*r]
   face('light',lit,pt(i,span*.7),pt(i+1,span*.7),pt(i+1,span*.74),pt(i,span*.74))
  }
  return
 }
 if(t==='wind'){
  loft(x,z,[[0,5,5],[42,2,2]],stone,'solid',n)
  block(x-1,41,z,6,3,7,dark)
  for(let i=0;i<3;i++){
   const a=i*2*Math.PI/3
   const pt=(u,v)=>[x+Math.cos(a)*u-Math.sin(a)*v,42+Math.sin(a)*u+Math.cos(a)*v,z+4]
   face('solid',stone,pt(0,-1),pt(9,-1.7),pt(23,1.5),pt(7,1.2))
  }
  block(x,41,z+4,3,3,3,copper)
  return
 }
 if(t==='pit'||t==='farm'||t==='solar'){
  if(t==='pit'){
   for(let j=0;j<5;j++)block(x,j*1.5,z,56-j*9,1.51,46-j*7,[0x986346,0xc08554,0x916d51][j%3],'solid',12)
  }else{
   strip(x,.31,z,57,51,0x604836)
   for(let j=-4;j<=4;j++){
    const a=z+j*5
    if(t==='solar'){
     for(let k=-2;k<=2;k++)face('pane',0x3371a6,[x+k*11-5,1,a+2],[x+k*11+5,1,a+2],[x+k*11+5,4,a-2],[x+k*11-5,4,a-2])
     if(detail)block(x,.2,a,51,2.1,.4,silver)
    }else block(x,.35,a,54,1.4,3.8,j%2?0xa9b54b:0x708931)
   }
  }
  return
 }
 if(t==='pad'){
  block(x,0,z,46,1.5,46,dark,'solid',n)
  for(const k of [-1,1])strip(x+k*5,1.56,z,2,16,stone)
  strip(x,1.57,z,10,2,stone)
  for(let i=0;i<16;i++)strip(x+19*Math.sin(i*.393),1.6,z+19*Math.cos(i*.393),1,1,lit,'light')
  return
 }
 if(t==='tank'||t==='cargo'){
  for(const a of [-1,1])for(const f of [-1,1]){
   if(t==='tank'){
    loft(x+13*a,z+11*f,[[0,20,20],[h-3,20,20],[h,12,12]],silver,'solid',n)
    block(x+13*a,h*.6,z+11*f,20.2,1,20.2,copper,'solid',n)
   }else for(let j=0;j<3;j++)block(x+13*a,j*4,z+11*f,22,3.86,15,[0x964938,0x507485,0xe7b566][(a+f+j+3)%3])
  }
  return
 }
 if(t==='crane'){
  for(const a of [-1,1])loft(x,z,[[0,6,12,16*a],[30,4,7,a*3]],copper)
  block(x,30,z,49,3,5,copper);block(x-15,33,z,11,6,8,dark)
  loft(x,z,[[33,5,5],[47,2,2]],copper)
  block(x+19,10,z,.7,20,.7,dark);block(x+19,9,z,5,2,3,copper)
  return
 }
 if(['works','depot','hangar','glass'].includes(t)){
  block(x,0,z,w,h*.64,d,t==='glass'?glass:walls,t==='glass'?'pane':'solid')
  const count=t==='hangar'?1:3
  for(let j=0;j<count;j++){
   const px=x+(j-(count-1)/2)*w/count,sw=w/count
   loft(px,z,[[h*.64,sw,d],[h*.92,sw*.74,d],[h,sw*.36,d]],t==='glass'?glass:silver,t==='glass'?'pane':'solid')
   block(px,.24,z+d/2,sw*.76,h*.5,1.2,dark)
   block(px,h*.52,z+d/2,sw*.82,.5,2.2,lit,'light')
  }
  if(t==='works')for(const i of [-1,1]){
   block(x+i*18,0,z-17,5,h*1.4,5,dark,'solid',8)
   block(x+i*18,h*1.37,z-17,5.1,.7,5.1,0xff653e,'light',8)
  }
  return
 }
 if(t==='civic'||t==='dome'||t==='arena'){
  const round=t==='arena'?n:0
  band(.4,w+4,d+4)
  block(x,1,z,w-8,h*.54,d-8,glass,'pane',round)
  for(const a of [-1,1])for(let i=-3;i<=3;i++)
   block(x+i*7,1,z+a*20,2,h*.55,2,walls,'solid',detail?8:4)
  block(x,h*.55,z,w,2,d,walls,'solid',round)
  if(t==='dome')loft(x,z,[[h*.55,34,34],[h*.76,32,32],[h*.94,19,19],[h,3,3]],copper,'solid',n)
  else if(t==='arena')loft(x,z,[[h*.6,54,46],[h,61,51],[h,40,30],[h*.9,36,26]],stone,'solid',n)
  else loft(x,z,[[h*.58,w-4,d-3],[h,w*.56,d*.55]],stone)
  return
 }
 const step=t==='homes'?4:t==='retail'?7:12
 block(x,.25,z,w,5,d,0xffffff,'shop')
 band(5,w+2,d+2,accent)
 const layers=t==='tower'?3:2
 for(let k=0;k<layers;k++){
  const y=5+(h-5)*k/layers,H=(h-5)/layers
  const a=w-4-k*5,f=d-4-k*4
  block(x,y,z,a,H,f,t==='homes'?0x99a6b0:glass,'pane')
  band(y+H-.7,a+1,f+1,accent)
  if(detail||t==='homes')for(let j=step;j<H;j+=step)band(y+j,a+1,f+1,walls)
  for(const side of [-1,1]){
   const off=side*a*.37
   block(x+off,y,z,t==='lab'?4:1.55,H,f+1.6,t==='tower'?copper:walls)
  }
 }
 if(detail){
  for(let i=-2;i<=2;i++)block(x+i*7,.25,z+d/2,1,5,1,stone)
  roof(h,11,silver)
  if(t==='tower')block(x,h,z,.6,11,.6,lit,'light')
 }
 if(t==='clinic'){
  block(x,h-9,z+d/2,2,7,1,0xff4747,'light')
  block(x,h-6.5,z+d/2,7,2,1,0xff4747,'light')
 }
}

export function streetscape(p,b,detail,green){
 const [x,,z]=b.position,{block,strip,loft}=p
 const park=['park','grove'].includes(b.type)
 if(!detail&&!park)return
 if(green)for(const side of [-1,1])for(let j=0;j<(park?6:2);j++){
  const px=x+side*(park?12+j%2*8:29),pz=z+(park?j*9-21:j*42-18)
  const h=7+(b.sector+j)%5
  block(px,.24,pz,.47,h*.58,.47,0x684934)
  loft(px,pz,[[h*.3,3,4],[h*.63,6,6],[h,2,1.8,1]],j%2?0x578552:0x335e43,'solid',7)
 }
 if(!detail)return
 block(x-5,.24,z+30,4.2,2.85,.3,0x243849)
 for(let j=-10;j<=10;j++)strip(x+3*j,.27,z+30,.024,6.1,0x6a7280)
 for(let j=0;j<4;j++)strip(x,.28,z+27+j*2,64,.03,0x6a7280)
 if(b.lot%2===0){
  const px=x-18,pz=z+36
  loft(px,pz,[[.25,4,1.9],[.7,5,2],[1,4.6,2],[1.6,2.8,1.55]],0x3e5164)
  block(px,.76,pz,4.8,.22,2.1,b.lot%4?0xbb663d:0xc2c4c6)
  block(px+2.35,.67,pz,.16,.13,1.5,lit,'light')
  for(const d of [-1,1])block(px+1.6*d,.03,pz,.7,.62,2.1,0x1e252d)
 }
 for(const s of [-1,1]){
  const a=x+s*26
  block(a,.24,z+31,.29,7,.29,dark)
  block(a,7.15,z+32,.55,.24,2.7,lit,'light')
  block(x+s*14,.3,z+30,4,.65,1,0x925c36)
  block(x+s*14,1,z+29.55,4,.55,.14,0xb47c53)
 }
}
export function ground(p){
 const {strip}=p
 strip(0,0,0,1028,1028,0xffffff,'road')
 for(let x=-462;x<=462;x+=84)for(let z=-462;z<=462;z+=84){
  strip(x,.02,z,69,69,0xffffff,'plaza')
  strip(x,.033,z,65,65,0xacb9bc,'plaza')
  for(let i=-3;i<=3;i++){
   strip(x+i*9,.051,z+42,4,.22,0xe3bd66)
   strip(x+42,.051,z+i*9,.22,4,0xe3bd66)
   strip(x+i*9,.045,z+35.5,8.8,.13,stone)
   strip(x+31,.052,z+42+i*1.6,3,.86,stone)
   strip(x+42+i*1.6,.052,z+31,.86,3,stone)
  }
 }
}
