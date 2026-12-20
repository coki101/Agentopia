import * as T from 'three'
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js'


export function environment(renderer,scene,cfg,night,invalidate){
 const pm=new T.PMREMGenerator(renderer),room=new RoomEnvironment()
 const env=pm.fromScene(room,.05)
 pm.dispose();room.dispose()
 scene.environment=env.texture;scene.environmentIntensity=night?.095:1.04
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
 const loader=new T.TextureLoader()
 let alive=true,finished=0
 const budget=cfg.shadow<1024
 function texture(id,color=true,lite=false){
  const suffix=lite&&budget?'-lite':''
  const tex=loader.load('/capital/'+id+suffix+'.webp',map=>{
   if(!alive){map.dispose();return}
   if(id==='coast'){
    dome.visible=false
    map.mapping=T.EquirectangularReflectionMapping
    scene.environment=map
    scene.background=map
    scene.backgroundIntensity=night?.058:1.04
    scene.backgroundRotation.y=scene.environmentRotation.y=1.98
    if(night)scene.backgroundBlurriness=.14
   }
   if(id==='glazing'){materials.pane.map=map;materials.pane.needsUpdate=true}
   renderer.domElement.dataset.surfaces=String(++finished)
   renderer.shadowMap.needsUpdate=true;invalidate()
  },undefined,()=>{if(alive)renderer.domElement.dataset.failed=id})
  tex.colorSpace=color?T.SRGBColorSpace:T.NoColorSpace
  tex.wrapS=tex.wrapT=T.RepeatWrapping
  tex.anisotropy=Math.min(budget?2:8,renderer.capabilities.getMaxAnisotropy())
  maps.push(tex)
  return tex
 }
 texture('coast',true,true)
 texture('glazing',true,true)
 const shop=texture('arcade',true,true)
 const leaves=texture('canopy',true,true)
 function paving(id,tint){
  const packed=texture(id,false)
  const m=pbr({color:tint,roughness:.93,metalness:.08,roughnessMap:packed,
   normalMap:texture(id+'-normal',false),normalScale:new T.Vector2(.84,.84)})
  // Read the red and blue channels in linear space. Green drives roughness.
  m.onBeforeCompile=shader=>{
   shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',
   '#include <color_fragment>\nvec3 surface=texture2D(roughnessMap,vRoughnessMapUv).rgb; diffuseColor.rgb*=surface.r*surface.b;')
  }
  return m
 }
 const materials={
  pool:new T.MeshBasicMaterial({map:paint(ctx=>{
   const g=ctx.createRadialGradient(128,128,0,128,128,128)
   g.addColorStop(0,'#ffb563b5');g.addColorStop(.46,'#ffac5244');g.addColorStop(1,'#ff932500')
   ctx.fillStyle=g;ctx.fillRect(0,0,256,256)
  }),transparent:true,blending:T.AdditiveBlending,depthWrite:false,opacity:night?.73:.065}),
  road:paving('road',0x757880),
  plaza:paving('plaza',0xded6c4),
  trim:pbr({roughness:.32,metalness:.72}),
  shop:pbr({map:shop,metalness:.12,roughness:.28,emissiveMap:shop,emissive:0xffffff,emissiveIntensity:night?1.38:.48}),
  foliage:new T.MeshStandardMaterial({map:leaves,side:T.DoubleSide,alphaTest:.47,roughness:1,color:0xbbca9b}),
  contact:new T.MeshBasicMaterial({map:paint(ctx=>{
   const g=ctx.createRadialGradient(128,128,0,128,128,128)
   g.addColorStop(0,'#000000c7');g.addColorStop(.51,'#00000058');g.addColorStop(1,'#00000000')
   ctx.fillStyle=g;ctx.fillRect(0,0,256,256)
  }),transparent:true,depthWrite:false,opacity:.75}),

  pane:pbr({map:facade,roughness:.18,metalness:.34,emissiveMap:windows,emissive:0xffffff,emissiveIntensity:night?.94:.013}),
  solid:pbr({map:grain,roughness:.68,metalness:.16,bumpMap:cfg.shadow?grain:null,bumpScale:.035}),
  light:new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,toneMapped:false})
 }
 const sun=new T.DirectionalLight(night?0x8db5ff:0xffd5a5,night?.58:4.1)
 sun.position.set(-340,520,260)
 const sky=new T.HemisphereLight(night?0x6892df:0xe4f6ff,night?0x685175:0xb8a189,night?.35:.86)
 scene.add(sun,sun.target,sky)
 if(cfg.shadow){
  sun.castShadow=true;sun.shadow.mapSize.set(cfg.shadow,cfg.shadow)
  Object.assign(sun.shadow.camera,{left:-320,right:320,top:320,bottom:-320,near:1,far:1300})
  sun.shadow.camera.updateProjectionMatrix();sun.shadow.normalBias=.34;sun.shadow.bias=-.0002
 }
 const horizon=night?0x132448:0xa8b5cc
 scene.fog=new T.FogExp2(horizon,night?.001:.0007)
 scene.background=new T.Color(horizon)
 const dome=new T.Mesh(new T.SphereGeometry(2900,40,20),new T.ShaderMaterial({
  uniforms:{base:{value:new T.Color(horizon)},top:{value:new T.Color(night?0x02071c:0x215084)}},
  side:T.BackSide,depthWrite:false,
  vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec3 v;uniform vec3 base,top;
  void main(){vec3 n=normalize(v);float glow=pow(max(0.,dot(n,normalize(vec3(-.6,.38,.45)))),32.);
   gl_FragColor=vec4(mix(base,top,smoothstep(-.065,.42,n.y))+base*glow*1.6,1.);
   #include <colorspace_fragment>
  }`
 }))
 scene.add(dome)
 const swell=texture("wave-normal",false);swell.repeat.set(194,194)
 const sea=new T.Mesh(new T.PlaneGeometry(5800,5800),new T.MeshStandardMaterial({normalMap:swell,normalScale:new T.Vector2(.47,.47),color:0x193b4f,metalness:.43,roughness:.25,envMapIntensity:cfg.reflect?1.05:.33}))
 sea.rotation.x=-Math.PI/2;sea.position.y=-1.2;scene.add(sea)
 // Generate a continuous escarpment outside the 504 m city boundary.
 const terrain=new T.BufferGeometry(),positions=[],colors=[],indices=[]
 const tint=new T.Color(),cliff=new T.Color(0x697683),snow=new T.Color(0xc5c7c9)
 for(let i=0;i<=480;i++)for(let j=0;j<=32;j++){
  const t=-.66+i*.0094,ridge=Math.sin(Math.PI*j/32)
  const noise=72*Math.sin(6*t)+34*Math.cos(23*t)+17*Math.sin(51*t)+8*Math.cos(93*t)
  const rough=9*Math.sin(i*.22+j*.38)+6*Math.cos(j*.46-i*.39)+2*Math.sin(i*.58+j*1.3)
  const y=-15+ridge*(98+noise*.68+rough)+rough*.24
  const r=900+j*28+10*Math.sin(i*.32)
  positions.push(r*Math.cos(t),y,-r*Math.sin(t))
  tint.set(0x233d44).lerp(cliff,T.MathUtils.smoothstep(y+rough,18,123))
   .lerp(snow,T.MathUtils.smoothstep(y+rough,131,150))
  colors.push(tint.r,tint.g,tint.b)
  const a=i*33+j
  if(i&&j)indices.push(a-34,a-1,a,a-34,a,a-33)
 }
 terrain.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 terrain.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 terrain.setIndex(indices);terrain.computeVertexNormals()
 const mountains=new T.Mesh(terrain,materials.solid);scene.add(mountains)
 return {materials,dome,sun,dispose(){alive=false;scene.environment=null;scene.background=null;env.dispose();sun.shadow.dispose();maps.forEach(m=>m.dispose());Object.values(materials).forEach(m=>m.dispose());sea.material.dispose();dome.material.dispose()}}
}
