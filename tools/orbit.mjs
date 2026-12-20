// Build a seamless cloud, light and relief texture from the equirectangular albedo.
// Development utility. Requires ImageMagick convert on PATH.
import {execFileSync as exec} from 'node:child_process'
import {writeFileSync} from 'node:fs'
const W=2048,H=1024,dir='public/orbit/'
const image=exec('convert',[dir+'surface.webp','-resize',W+'x'+H+'!','-depth','8','rgb:-'],{maxBuffer:W*H*4})
const out=Buffer.alloc(W*H*3)
let seed=20261219
const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
const values=Float32Array.from({length:65536},rand)
const fade=t=>t*t*(3-2*t)
const sat=x=>Math.max(0,Math.min(x,1))
function noise(x,y,n){
 x*=n;y*=n
 const i=Math.floor(x),j=Math.floor(y),a=fade(x-i),b=fade(y-j)
 const at=(u,v)=>values[(((u+n*100)%n)*193+v*17321)&65535]
 return (at(i,j)*(1-a)+at(i+1,j)*a)*(1-b)+(at(i,j+1)*(1-a)+at(i+1,j+1)*a)*b
}
function fb(x,y,n){let z=0,m=.43;for(let i=0;i<7;i++){z+=noise(x,y,n)*m;n*=2;m*=.58}return z}
for(let j=0;j<H;j++)for(let i=0;i<W;i++){
 const u=i/W,v=j/W/1.0,idx=(i+j*W)*3
 const x=u+Math.sin(v*41)*.034+.087*fb(u,v,8)
 const y=v+.07*fb(u+.53,v,8)
 const vorticity=fb(x+.047*fb(x,y,20),y+.04*fb(x,y,16),16)
 const [r,g,b]=image.subarray(idx,idx+3)
 const dry=sat((g-b+15)/21)*sat((g-35)/38)
 const city=sat((fb(u,v,62)-.52)*6)*dry*(.09+Math.pow(rand(),3))
 out[idx]=255*sat((vorticity-.43)*3.95)
 out[idx+1]=255*sat(city)
 out[idx+2]=dry*sat((r+g-95)/360)*255
}
for(const size of [2048,1024]){
 const result=exec('convert',['-size',W+'x'+H,'-depth','8','rgb:-','-resize',size+'x','-quality','90','webp:-'],{input:out,maxBuffer:9000000})
 writeFileSync(dir+'weather-'+size+'.webp',result)
}
let stars=''
for(let i=0;i<780;i++)stars+='<circle cx="'+(rand()*1280).toFixed(1)+'" cy="'+(rand()*640).toFixed(1)+'" r="'+(.28+Math.pow(rand(),5)*1.12).toFixed(2)+'" fill="#c5dbff" opacity="'+(.16+rand()*.78).toFixed(2)+'"/>'
writeFileSync(dir+'stars.svg','<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="640">'+stars+'</svg>')

