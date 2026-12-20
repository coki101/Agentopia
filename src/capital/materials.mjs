import * as T from 'three'
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js'
import {batch} from './architecture.mjs'

export function environment(renderer,scene,cfg,night){
 const pm=new T.PMREMGenerator(renderer),room=new RoomEnvironment()
 const env=pm.fromScene(room,.05)
 pm.dispose();room.dispose()
 scene.environment=env.texture;scene.environmentIntensity=night?.22:.68
 const maps=[]
 function paint(draw){
  const canvas=document.createElement('canvas'),s=canvas.width=canvas.height=cfg.tex
  const ctx=canvas.getContext('2d')
  ctx.scale(s/256,s/256);draw(ctx)
  const texture=new T.CanvasTexture(canvas)
  texture.wrapS=texture.wrapT=T.RepeatWrapping
  texture.colorSpace=T.SRGBColorSpace
  texture.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy())
  maps.push(texture);return texture
 }
 const facade=paint(ctx=>{
  ctx.fillStyle=night?'#263751':'#324654';ctx.fillRect(0,0,256,256)
  for(let i=0;i<6;i++)for(let j=0;j<3;j++){
   const x=i*256/6,y=j*256/3
   const g=ctx.createLinearGradient(0,y,0,y+84)
   g.addColorStop(0,'#527691');g.addColorStop(1,i%3?'#d9f3ff':'#b9d1da')
   ctx.fillStyle=g;ctx.fillRect(x+1.6,y+3,39.4,74)
   ctx.fillStyle='#192a38';ctx.fillRect(x+1,y+54,40,1.8)
   ctx.fillStyle='#f1eddd';ctx.fillRect(x,y+81,43,3)
  }
 })
 const windows=paint(ctx=>{
  ctx.fillStyle='black';ctx.fillRect(0,0,256,256)
  for(let i=0;i<6;i++)for(let j=0;j<3;j++){
   ctx.fillStyle=(i+2*j)%5===0?'#ffe4a8':(i+3*j)%4===0?'#72caff':'#102035'
   ctx.fillRect(i*256/6+3,j*256/3+9,37,44)
  }
 })
 const grain=paint(ctx=>{
  ctx.fillStyle='#eeeeed';ctx.fillRect(0,0,256,256)
  for(let i=1;i<9500;i++){
   ctx.fillStyle=i%2?'#ffffff':'#cdcdcc'
   ctx.fillRect(i*13.566%256,(i*i*1.831)%256,1,1)
  }
 })
 const pbr=options=>new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,...options})
 const materials={
  pane:pbr({map:facade,roughness:.22,metalness:.37,emissiveMap:windows,emissive:0xffffff,emissiveIntensity:night?1.42:.04}),
  solid:pbr({map:grain,roughness:.68,metalness:.16,bumpMap:cfg.shadow?grain:null,bumpScale:.035}),
  light:new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,toneMapped:false})
 }
 const sun=new T.DirectionalLight(night?0xa5bcff:0xffebc4,night?.85:3.1)
 sun.position.set(-340,520,260)
 const sky=new T.HemisphereLight(night?0x6892df:0xe4f6ff,night?0x685175:0xb8a189,night?.66:1.55)
 scene.add(sun,sun.target,sky)
 if(cfg.shadow){
  sun.castShadow=true;sun.shadow.mapSize.set(cfg.shadow,cfg.shadow)
  Object.assign(sun.shadow.camera,{left:-320,right:320,top:320,bottom:-320,near:1,far:1300})
  sun.shadow.camera.updateProjectionMatrix();sun.shadow.normalBias=.34;sun.shadow.bias=-.0002
 }
 const horizon=night?0x304774:0xf1dfc4
 scene.fog=new T.FogExp2(horizon,night?.00106:.00088)
 scene.background=new T.Color(horizon)
 const dome=new T.Mesh(new T.SphereGeometry(2900,40,20),new T.ShaderMaterial({
  uniforms:{base:{value:new T.Color(horizon)},top:{value:new T.Color(night?0x02071c:0x397bb5)}},
  side:T.BackSide,depthWrite:false,
  vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec3 v;uniform vec3 base,top;
  void main(){vec3 n=normalize(v);float glow=pow(max(0.,dot(n,normalize(vec3(-.6,.38,.45)))),32.);
   gl_FragColor=vec4(mix(base,top,smoothstep(-.04,.5,n.y))+base*glow,1.);
   #include <colorspace_fragment>
  }`
 }))
 scene.add(dome)
 const sea=new T.Mesh(new T.PlaneGeometry(5800,5800),new T.MeshStandardMaterial({color:0x206482,metalness:cfg.reflect?.5:.1,roughness:.28,envMapIntensity:cfg.reflect?.7:0}))
 sea.rotation.x=-Math.PI/2;sea.position.y=-1.2;scene.add(sea)
 const hills=batch(materials)
 for(let i=0;i<58;i++){
  const t=i*.082-.8,x=970*Math.cos(t),z=-970*Math.sin(t),h=125+110*Math.sin(i*1.4)+68*Math.cos(i*.5)
  if(z>460)continue
  hills.loft(x,z,[[-4,875,820],[h*.46,435,390,38],[h*.91,120,125,-32],[h,13,16,-44]],i%2?0x425e59:0x415767,'solid',9)
 }
 const mountains=hills.finish();mountains.children.forEach(o=>o.castShadow=false);scene.add(mountains)
 return {materials,dome,sun,dispose(){env.dispose();sun.shadow.dispose();maps.forEach(m=>m.dispose());Object.values(materials).forEach(m=>m.dispose());sea.material.dispose();dome.material.dispose()}}
}
