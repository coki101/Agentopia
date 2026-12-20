// Public areas only. A factory visitor centre stays outside the restricted production lots.
export const sites=[
 ['Housing One','Residence','studio',0,24],['Supermarket','Market','aisles',7,23],
 ['Restaurants','Restaurant','dining',10,24],['Dawn offices','Office','desk',8,19],
 ['Food plant','Factory','line',6,22],['City Hospital','Hospital','ward',0,24],
 ['North School','School','classroom',8,17],['City Hall','City hall','council',8,18],
 ['Parliament','Parliament','assembly',9,17],['Central Bank','Bank','counter',9,17],
 ['Repair Shop','Workshop','bench',7,21],['Sky Terminal','Station','terminal',0,24],
 ['Free Shelter','Shelter','bunks',0,24],['Tool warehouse','Warehouse','racks',6,22]
]
export function catalogue(buildings){
 return sites.map(([name,label,plan,opens,closes])=>{
  const b=buildings.find(o=>o.name===name)
  if(!b)throw Error('Missing lot '+name)
  return {id:b.id,name,label,plan,opens,closes,restricted:b.access==='restricted'||!!b.ownerRef,entry:b.interaction}
 })
}
export function layout(plan){
 const furniture=[]
 function put(type,x,z,w,d,angle=0){furniture.push({type,x,z,w,d,angle})}
 const sides=[-1,1]
 switch(plan){
 case 'studio':put('bed',-4,-3,3,4);put('sofa',3,1,4,1.3);put('table',3,-1,2,1);put('rack',-5,3,2,1);break
 case 'aisles':case 'racks':
  for(const x of [-5,-2,2,5])for(const z of [-3,1])put(plan==='aisles'?'shelf':'rack',x,z,1.4,3)
  put('desk',4,4,3,1);break
 case 'dining':
  for(const x of [-4,4])for(const z of [-3,2]){
   put('table',x,z,2,1.4)
   for(const i of sides)put('chair',x,z+i*1.35,.8,.8,i<0?Math.PI:0)
  }break
 case 'ward':case 'bunks':
  for(const x of [-4,4])for(const z of [-3,2])put(plan==='ward'?'cot':'bed',x,z,2,3.3)
  break
 case 'line':case 'bench':
  for(const x of [-4,4]){put('machine',x,-3,3,2);put(plan==='line'?'belt':'bench',x,1,2,5)}break
 case 'assembly':case 'council':
  put('desk',0,-4,4,1.3)
  for(const r of [3.2,5.4])for(const a of [-1,-.65,-.32,.32,.65,1])put('chair',Math.sin(a)*r,-2+r*Math.cos(a),.85,.85,a)
  break
 case 'counter':for(const x of [-4,0,4])put('counter',x,-2,3.85,1.2);put('sofa',4,3,4,1);break
 case 'terminal':for(const x of [-4,4])for(const z of [-2,1,4])put('sofa',x,z,4,1);break
 case 'classroom':case 'desk':
  for(const x of [-4,4])for(const z of [-3,0,3]){
   put(plan==='desk'?'desk':'table',x,z,3,1)
   put('chair',x,z+1,.75,.75)
  }break
 default:throw Error('Unregistered interior')
 }
 return furniture
}
export function clear(items,x,z){
 return Math.abs(x)<7.5&&Math.abs(z)<5.55&&!items.some(o=>Math.abs(x-o.x)<o.w/2+.33&&Math.abs(z-o.z)<o.d/2+.33)
}
