export function contains(boundary,x,y){
 let inside=false
 for(let i=0,j=boundary.length-1;i<boundary.length;j=i++){
  const [a,b]=boundary[i],[c,d]=boundary[j]
  if((b>y)!==(d>y)&&x<(c-a)*(y-b)/(d-b)+a)inside=!inside
 }
 return inside
}
export function countryAtUV(territories,u,v){
 return territories.find(t=>contains(t.boundary,360*u-180,180*v-90))?.id||null
}
export function validTerritory(t){
 const ok=([x,y])=>Number.isFinite(x)&&Number.isFinite(y)&&Math.abs(x)<=180&&Math.abs(y)<=90
 return typeof t?.id==='string'&&/^[a-z0-9-]+$/.test(t.id)&&typeof t.name==='string'&&ok([t.lon,t.lat])&&Array.isArray(t.boundary)&&t.boundary.length>=3&&t.boundary.length<=512&&t.boundary.every(p=>Array.isArray(p)&&ok(p))
}
export function xLink(s){return /^https:\/\/x\.com\/[A-Za-z0-9_]{1,15}\/?$/.test(s)?s:''}

