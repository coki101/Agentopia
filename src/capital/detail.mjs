import {batch} from './architecture.mjs'
import * as T from 'three'

// Modules share the same lot dimensions, entrance and collision reference as the registry.
export function finishLot(p,b,close){
 const {block,strip,loft,face}=p,[x,,z]=b.position,[w,h,d]=b.dimensions,t=b.type
 const gold=0xb18a54,trim=0x46525a,ivory=0xd9d3c4
 const office=['lab','tower','campus','homes','retail','clinic'].includes(t)
 const civic=t==='civic'||t==='dome'
 const industrial=['depot','works','hangar'].includes(t)
 if(office||civic||industrial||t==='spire'){
  strip(x,.285,z,w+21,d+19,0xffffff,'contact')
  if(close){
   // Ventilated illuminated canopy above an actual recessed retail elevation.
   for(const side of [-1,1]){
    const center=x+side*(office?13:14)
    block(center,.35,z+25,8,.64,2.1,ivory)
    block(center,.99,z+25,7.6,.24,1.8,0x394d31)
   }
  }
 }
 if(t==='spire'){
  loft(x,z,[[.28,58,56],[5,58,56],[8,52,51],[13,48,47]],0xe3eef5,'shop',20)
  for(const [e,r] of [[5,60],[8,55],[13,50]]){
   block(x,e,z,r,.57,r-2,ivory,'solid',32)
   block(x,e-.24,z,r-.6,.19,r-2.6,0xffd791,'light',32)
  }
  for(const s of [-1,1])for(let f=-1;f<=1;f++){
   const curve=[]
   for(let j=0;j<=32;j++){
    const u=j/32
    curve.push([u*h,1.1*(1-u)+.33,1.4,(26-22*Math.sin(Math.PI*u*.92)+u*3+f*2.7)*s,(20-u*15)*(f===0?-1:1)])
   }
   loft(x,z,curve,f===1?ivory:gold,'trim')
  }
  for(let i=0;i<64;i++){
   const a=i/32*Math.PI,b=(i+1)/32*Math.PI
   const pt=(t,y)=>[x+30*Math.cos(t),h*.89+y,z+30*Math.sin(t)]
   face('light',0xffe6af,pt(a,0),pt(b,0),pt(b,1.15),pt(a,1.15))
  }
 }
 if(office){
  const r=w/2-(t==='tower'?7:4)
  // Roof-level plant, parapets, screens and a recessed service core.
  block(x,h+.08,z,r*1.86,.52,r*1.88,trim)
  for(let s=-1;s<=1;s+=2){
   block(x+s*r*.89,h+.3,z,.38,1.1,r*1.9,ivory)
   block(x,h+.3,z+s*r*.9,r*1.85,1.1,.38,ivory)
   if(close)for(let k=-1;k<=1;k++){
    block(x+r*s*.6,h+.6,z+k*5,4,1.9,4,0x818993)
    block(x+r*s*.6,h+2.5,z+k*5,3.2,.25,3.2,0x273337,'solid',10)
   }
  }
  const prestige=t==='tower'&&b.lot%3!==0
  if(prestige){
   const H=b.lot===4?15:7
   loft(x,z,[[h+.3,r*1.5,r*1.5],[h+H,r*.83,r*1.36,3]],0xa8c6df,'pane')
   for(const side of [-1,1]){
    loft(x,z,[[h-3,1.4,r*1.5,side*r*.78],[h+H+6,.56,r*1.1,side*r*.45+3]],gold,'trim')
   }
   block(x+3,h+H,z,r*.84,.32,r*1.36,0xffcf82,'light')
  }else block(x,h+.4,z,10,3.3,9,0x849299)
  if(close){
   for(const side of [-1,1]){
    for(let i=-3;i<=3;i++){
     if(t==='homes'&&i%2===0)continue
     const c=t==='tower'?gold:ivory
     block(x+i*4.4,5,z+side*(d/2-1.6),.42,Math.max(1,(h-5)/(t==='tower'?3:2)),1.28,c,'trim')
    }
   }
   block(x,4.76,z+d/2+1.5,w*.9,.37,4.8,trim,'trim')
   block(x,4.64,z+d/2+3.8,w*.89,.12,.17,0xffdfac,'light')
   for(const s of [-1,1])for(let j=0;j<4;j++)block(x+s*(2.5+j*4.75),.26,z+d/2+3.25,.25,4.5,.4,gold,'trim')
  }
 }
 if(industrial){
  for(const side of [-1,1]){
   block(x+side*16,h*.96,z,4,1.3,31,trim)
   for(let j=-2;j<=2;j++)block(x+side*16,h*1.02,z+j*5.7,3.6,.5,4.8,0x294e69,'trim')
   if(close)for(let j=-4;j<=4;j++)block(x+side*28,.26,z+j*4,.66,h*.63,.36,trim)
  }
 }
 if(civic){
  for(let j=0;j<5;j++)block(x,j*.15+.26,z+24-j,31-j*1.9,.18,2,ivory)
  for(let i=-3;i<=3;i++)block(x+i*7,1,z+20,2.45,.65,2.45,gold,'trim')
 }
 if(!close)return
 for(const s of [-1,1]){
  const X=x+26*s
  strip(X,.30,z+32,15,13,0xffffff,'pool')
  block(X,.3,z+31,.72,.26,.72,trim,'trim')
  block(X,.5,z+31,.43,1.15,.43,trim,'trim')
  block(X,6.6,z+32,.09,.16,2.2,gold,'trim')
  strip(X,.28,z+31,3.5,3.5,0xffffff,'contact')
  for(let i=0;i<5;i++)block(x+s*14,1.04,z+29.65+.175*i,4,.075,.15,0x804d2b)
  for(let i=-1;i<=1;i+=2)block(x+s*14+i*1.6,.26,z+30,.15,.86,1,trim,'trim')
 }
}

// Crossed alpha-tested foliage preserves parallax without rotating towards the viewer.
export function avenue(cell,material,close){
 const points=[]
 for(const lot of cell.lots){
  const [x,,z]=lot.position
  const park=['park','grove'].includes(lot.type)
  if(['pit','pad','tank','wind','solar','crane','cargo'].includes(lot.type))continue
  for(const s of [-1,1]){
   const count=park?9:close?5:3
   for(let j=0;j<count;j++){
    const seed=lot.sector*23+lot.lot*7+j*3+s
    const px=x+s*(park?10+(j%3)*7:29.2)
    const pz=z+(park?(Math.floor(j/3)-1)*16:-25+50*j/(count-1))
    points.push([px,pz,8.2+Math.sin(seed*.7)*1.6+(park?3:0),seed])
   }
  }
 }
 if(!points.length)return
 const g=new T.PlaneGeometry(1,1)
 const count=close?3:2
 const trees=new T.InstancedMesh(g,material,points.length*count)
 const obj=new T.Object3D()
 let i=0
 for(const [x,z,h,seed] of points){
  for(let k=0;k<count;k++){
   obj.position.set(x,h*.5+(close?.25:.033),z)
   obj.rotation.set(0,k*Math.PI/count+seed*.41,(k%2?1:-1)*.07,'YXZ')
   obj.scale.set(h*(.84+.13*Math.cos(seed)),h,1)
   obj.updateMatrix();trees.setMatrixAt(i,obj.matrix)
   trees.setColorAt(i++,new T.Color().setHSL(.16+.07*Math.sin(seed),.18,.68+.13*Math.sin(seed*1.72)))
  }
 }
 trees.castShadow=close;trees.receiveShadow=true
 return trees
}

// Decorative street figures share one mesh per near sector. They never enter the agent registry.
export function gathering(cell,p,materials){
 const pen=batch(materials),{loft,block}=pen
 const suit=0x51637a,skin=0xe0ab80
 for(const s of [-1,1]){
  const x=s*.105
  block(x,0,s*.08+.045,.14,.092,.29,0x211c1c)
  loft(x,0,[[.07,.108,.13,0,s*.08],[.48,.142,.16,0,s*.029],[.93,.19,.23]],0x262b35)
  loft(s*.233,0,[[.8,.081,.099,0,-s*.113],[1.11,.099,.12,0,-.035],[1.39,.14,.15,-s*.04]],suit)
  block(s*.233,.71,-s*.113,.072,.126,.086,skin)
 }
 loft(0,0,[[.82,.44,.28],[1.1,.35,.23],[1.35,.47,.25],[1.43,.31,.2]],suit)
 block(0,1.42,0,.136,.14,.136,skin)
 loft(0,0,[[1.49,.117,.157,0,.048],[1.56,.171,.207,0,.02],[1.68,.176,.208],[1.72,.133,.16]],skin)
 loft(0,0,[[1.62,.189,.15,0,-.045],[1.691,.208,.229],[1.748,.148,.156],[1.76,.08,.105]],0x261c19)
 const geometry=pen.finish().children[0].geometry
 const sites=cell.lots.filter(b=>['lab','tower','campus','homes','retail','clinic','civic','spire'].includes(b.type))
 if(!sites.length){geometry.dispose();return}
 const crowd=new T.InstancedMesh(geometry,materials.solid,sites.length*4)
 const obj=new T.Object3D()
 let i=0
 for(const b of sites)for(const side of [-1,1])for(const s of [-1,1]){
  const seed=b.lot*11+side*7+s
  const [x,,z]=b.position,X=x+side*31.4+.31*s,Z=z+side*16+s*.62
  obj.position.set(X,.25,Z);obj.rotation.y=(s>0?Math.PI:0)+.46+.33*Math.sin(seed)
  obj.scale.setScalar(1+.067*Math.sin(seed*1.78))
  obj.updateMatrix();crowd.setMatrixAt(i,obj.matrix)
  crowd.setColorAt(i++,new T.Color([0xffdbcb,0xdfebff,0xd78d70,0x9ebdba][Math.abs(seed)%4]))
  p.strip(X,.267,Z,1.46,1.46,0xffffff,'contact')
 }
 crowd.castShadow=true;crowd.receiveShadow=true
 return crowd
}
