export const profiles={
 Ultra:[1.6,2048,1024,490,930,true,true],
 High:[1.25,1024,512,350,770,true,true],
 Medium:[1,512,512,275,620,true,false],
 Low:[.85,0,256,180,505,false,false],
 Mobile:[1,0,256,158,440,true,false]
}
export function config(name){
 const [dpr,shadow,tex,near,range,green,reflect]=profiles[name]
 return {dpr,shadow,tex,near,range,green,reflect}
}
export const groundModes=['Street','Chase']
export const freeModes=[...groundModes,'Aircar','Drone']
export function indexCity(data){
 const cells=new Map(data.districts.map(d=>[d.sector,{...d,lots:[]}]))
 for(const b of data.buildings)cells.get(b.sector).lots.push(b)
 function blocked(x,y,z,r=.55){
  if(Math.abs(x)>503-r||Math.abs(z)>503-r)return true
  const i=Math.floor((z+504)/252)*4+Math.floor((x+504)/252)
  return cells.get(i).lots.some(({type,collision:c})=>{
   if(['park','grove','pad'].includes(type))return false
   const height=c.h*(type==='works'?1.5:1)+(type==='tower'?12:1)
   return y<height+r&&Math.abs(x-c.x)<c.w/2+r+3&&Math.abs(z-c.z)<c.d/2+r+2
  })
 }
 return {cells,blocked}
}
export function lod(distance,wide,cfg){
 if(distance<cfg.near)return 2
 return wide||distance<cfg.range?1:0
}
