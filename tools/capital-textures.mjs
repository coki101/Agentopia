// Offline conversion. Runtime never downloads the source PNGs or needs Sharp.
import sharp from 'sharp'
import {mkdir} from 'node:fs/promises'
const out='public/capital/'
await mkdir(out,{recursive:true})
for(const [id,width] of Object.entries({canopy:960,glazing:1254,coast:1774,arcade:1920})){
 for(const scale of [1,.5]){
  const input=sharp('art/capital/'+id+'.png').resize(Math.round(width*scale))
  await input.webp({quality:scale===1?90:80,alphaQuality:94}).toFile(out+id+(scale===1?'':'-lite')+'.webp')
 }
}
// Seamless surface packing. R albedo variation, G roughness, B occlusion.
let state=119
const random=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296)
function field(n){
 const values=Float32Array.from({length:n*n},random)
 const read=(x,y)=>values[(x%n)+(y%n)*n]
 return (x,y)=>{
  const u=Math.floor(x*n),v=Math.floor(y*n),s=x*n-u,t=y*n-v
  return ((1-s)*read(u,v)+s*read(u+1,v))*(1-t)+((1-s)*read(u,v+1)+s*read(u+1,v+1))*t
 }
}
const noise=[4,8,32,128,256].map(field)
for(const name of ['road','plaza','wave']){
 const size=512,pixels=size*size,heights=new Float32Array(pixels)
 const norm=Buffer.alloc(pixels*3),surface=Buffer.alloc(pixels*3)
 const clamp=n=>Math.min(255,Math.max(0,Math.round(n)))
 for(let i=0;i<pixels;i++){
  const x=i%size,y=Math.floor(i/size),u=x/size,v=y/size
  const joint=(x%128<=1||y%64<=1)
  const fleck=random()-.5
  const [a,b,c,d,e]=noise.map(f=>f(u,v))
  const aggregate=(a+b+c+d+e-2.5),tile=name==='plaza'
  const slope=tile&&joint?.29:0
  heights[i]=name==='wave'?noise[2](u,4*v)*.62+noise[3](u,v*2)*.24+e*.08:aggregate*.06+fleck*(tile?.06:.32)-slope
  const p=3*i
  surface[p]=clamp((tile?196:147)+aggregate*23+fleck*(tile?22:78)-slope*185)
  surface[p+1]=clamp((tile?125:164)+aggregate*53+fleck*42)
  surface[p+2]=clamp(240-slope*240)
 }
 const read=(x,y)=>heights[(x+size)%size+((y+size)%size)*size]
 for(let i=0;i<pixels;i++){
  const x=i%size,y=Math.floor(i/size),a=read(x-1,y)-read(x+1,y),b=read(x,y+1)-read(x,y-1),k=127/Math.hypot(a,b,1)
  norm[3*i]=128+a*k;norm[3*i+1]=128+b*k;norm[3*i+2]=128+k
 }
 for(const [suffix,buf] of [['-normal',norm],['',surface]]){
  if(name==='wave'&&!suffix)continue
  await sharp(buf,{raw:{width:size,height:size,channels:3}}).webp({quality:86}).toFile(out+name+suffix+'.webp')
 }
}
