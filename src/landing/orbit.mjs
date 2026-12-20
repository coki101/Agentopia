import * as T from 'three'
import {countryAtUV} from './geography.mjs'
const rad=Math.PI/180
function xyz(x,y,r=1){
 return new T.Vector3(Math.cos(x*rad)*Math.cos(y*rad),Math.sin(y*rad),-Math.sin(x*rad)*Math.cos(y*rad)).multiplyScalar(r)
}
const vertexShader=`
varying vec2 t;
varying vec3 n;
uniform sampler2D weather;
void main(){
 t=uv;n=normal;
 float relief=texture2D(weather,t).b;
 gl_Position=projectionMatrix*modelViewMatrix*vec4(position*(1.+relief*.004),1.);
}`
const fragmentShader=`
uniform sampler2D globe,weather;
uniform vec3 sun;
uniform float time;
varying vec2 t;
varying vec3 n;
void main(){
 vec3 N=normalize(n), view=normalize(cameraPosition-N);
 vec3 a=texture2D(globe,t).rgb;
 vec3 w=texture2D(weather,t).rgb;
 float ocean=smoothstep(.02,.18,a.b-a.g);
 float d=dot(N,sun),l=max(0.,d);
 vec2 slope=vec2(dFdx(w.b),dFdy(w.b));
 float relief=clamp(.95+dot(slope,vec2(-1.5,-1.2)),.55,1.3);
 vec3 day=mix(a*vec3(.69,.85,.96),vec3(.014,.071,.18)+a*.46,ocean)*relief;
 vec3 sea=mix(day,vec3(.14,.43,.70),ocean*pow(max(0.,dot(N,normalize(view+sun))),30.)*.7);
 vec3 night=vec3(.003,.012,.046)+a*vec3(.06,.12,.19);
 vec2 ct=vec2(fract(t.x+time*.0009),t.y);
 float clouds=smoothstep(.35,.99,texture2D(weather,ct).r);
 float shadow=texture2D(weather,ct+vec2(-.0017,.001)).r;
 float lit=smoothstep(-.16,.52,d);
 vec3 col=mix(night,sea*(.56+.9*l)*(1.-shadow*.35),lit);
 float lights=smoothstep(.1,.76,w.g)*smoothstep(.0,.09,w.b);
 col+=vec3(1.,.53,.1)*lights*(1.-smoothstep(-.35,.17,d))*1.65;
 col=mix(col,vec3(.04,.09,.19)+vec3(.97,1.,1.)*(lit*.56+l*.62),clouds*.44);
 float rim=1.-clamp(dot(N,view),0.,1.);
 col+=vec3(.05,.33,.84)*pow(rim,2.4)*(.25+.9*lit)+vec3(.32,.68,1.)*pow(rim,8.)*(.25+lit);
 gl_FragColor=vec4(col,1.);
}`
export function createGlobe(host,places,map,select,failed){
 const small=matchMedia('(max-width: 800px)').matches
 const motion=matchMedia('(prefers-reduced-motion: reduce)')
 const renderer=new T.WebGLRenderer({alpha:true,antialias:!small&&innerWidth*devicePixelRatio<2200,powerPreference:'high-performance'})
 const canvas=renderer.domElement,scene=new T.Scene(),camera=new T.PerspectiveCamera(36,1,.05,30)
 canvas.tabIndex=0;canvas.setAttribute('aria-label','Globe. Arrow keys rotate, plus and minus zoom. Choose a nation from the list for direct access.')
 canvas.className='orbitCanvas';host.prepend(canvas)
 const loader=new T.TextureLoader(),textures=[],ray=new T.Raycaster()
 let disposed=false,ready=0,visible=true,frame=0,last=0,start=0,elapsed=0,frames=0,ratio=Math.min(devicePixelRatio,small?1.35:1.75)
 const projected=new T.Vector3()
 let lastRadius=-1,limit=1,avg=16,samples=0
 let longitude=-6,latitude=map?7:-7,zoom=1,targetX=longitude,targetY=latitude,targetZ=zoom
 let width=1,height=1,spin=!motion.matches,hover='',selected='',dirty=true,slow=0
 const markers=[...host.querySelectorAll('[data-marker]')]
 const load=(path)=>{
  const tex=loader.load('/orbit/'+path,t=>{if(disposed){t.dispose();return}ready++;dirty=true;request()},undefined,()=>{if(!disposed)failed()})
  tex.wrapS=T.RepeatWrapping;tex.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());textures.push(tex);return tex
 }
 const uniforms={globe:{value:load(small?'surface-lite.webp':'surface.webp')},weather:{value:load('weather-'+(small?1024:2048)+'.webp')},sun:{value:new T.Vector3()},time:{value:0}}
 const segments=small?96:192
 const sphere=new T.Mesh(new T.SphereGeometry(1,segments,segments/2),new T.ShaderMaterial({vertexShader,fragmentShader,uniforms}))
 scene.add(sphere)
 const outlines=places.map(p=>{
  const points=[]
  for(let i=0;i<p.boundary.length;i++){
   const [x,y]=p.boundary[i],[a,b]=p.boundary[(i+1)%p.boundary.length]
   for(let j=0;j<20;j++)points.push(xyz(x+(a-x)*j/20,y+(b-y)*j/20,1.006))
  }
  const line=new T.LineLoop(new T.BufferGeometry().setFromPoints(points),new T.LineBasicMaterial({color:0xffcb69,transparent:true}))
  scene.add(line);return line
 })
 const pin=new T.InstancedMesh(new T.SphereGeometry(.008,12,8),new T.MeshStandardMaterial({color:0xffdb94,emissive:0xcf7c12,metalness:.65,roughness:.3}),places.length)
 const positions=places.map((p,i)=>{
  const v=xyz(p.lon,p.lat,1.014)
  pin.setMatrixAt(i,new T.Matrix4().makeTranslation(v.x,v.y,v.z));return v
 })
 const sunlight=new T.DirectionalLight(0xffe6ce,3)
 scene.add(pin,sunlight)
 function request(){if(!frame&&!disposed&&visible&&!document.hidden)frame=requestAnimationFrame(draw)}
 function resize(reset=true){
  width=host.clientWidth;height=host.clientHeight
  if(!width||!height)return
  // Scale canvas pixels independently of DOM and raycasting.
  if(reset){
   lastRadius=-1
   limit=Math.min(devicePixelRatio,small?1.35:1.75,Math.sqrt(1500000/(width*height)))
   ratio=limit
   avg=16;samples=0;slow=0
  }
  renderer.setDrawingBufferSize(width,height,ratio)
  camera.aspect=width/height
  dirty=true;request()
 }
 function draw(now){
  frame=0
  if(disposed||!visible||document.hidden||ready!==2||!width||!height)return
  const ms=last?now-last:16,dt=Math.min(.066,ms*.001);last=now
  if(!start)start=now
  const drift=spin&&!hover&&!pointers.size
  if(drift){elapsed+=dt;targetX+=dt*(map?1.45:.9)}
  const smooth=motion.matches?1:1-Math.exp(-dt*8)
  longitude+=(targetX-longitude)*smooth;latitude+=(targetY-latitude)*smooth;zoom+=(targetZ-zoom)*smooth
  const radius=Math.min(width*(map?.435:.54),height*(map?.438:1.04))*zoom
  const distance=3.45
  if(radius!==lastRadius){
   lastRadius=radius
   if(!map){
    host.style.setProperty('--flare-x',width*.545-radius*.65+'px')
    host.style.setProperty('--flare-y',Math.min(height*.16,36)+radius*.24+'px')
   }
   camera.fov=2*Math.atan(height/(2*radius*Math.sqrt(distance*distance-1)))/rad
   camera.setViewOffset(width,height,map?0:-width*.045,map?0:height*.5-(Math.min(height*.16,36)+radius),width,height)
  }
  camera.position.copy(xyz(longitude,latitude,distance));camera.lookAt(0,0,0);camera.updateMatrixWorld()
  uniforms.sun.value.copy(xyz(-77+elapsed*.7,39));sunlight.position.copy(uniforms.sun.value)
  uniforms.time.value=elapsed
  for(let i=0;i<positions.length;i++){
   const id=places[i].id,v=positions[i],m=markers[i],p=projected.copy(v).project(camera)
   outlines[i].material.opacity=id===selected||id===hover?1:.5
   if(m){
    m.hidden=v.dot(camera.position)<1.07||Math.abs(p.x)>.95||Math.abs(p.y)>.96
    if(!m.hidden){m.style.transform='translate3d('+((p.x+1)*width/2)+'px,'+((1-p.y)*height/2)+'px,0) translate(-.6em,-50%)'}
   }
  }
  renderer.render(scene,camera)
  if(!frames++)canvas.dataset.ready='true'
  // Respond to sustained pressure, not isolated frames.
  if(drift&&ms<350&&frames>5){
   avg+=.15*(ms-avg)
   slow=avg>23?slow+1:0
   samples=avg<17.5?samples+1:0
   const floor=Math.min(limit,Math.max(.34,Math.min(.7,Math.sqrt(230000/(width*height)))))
   const next=slow>=10?Math.max(floor,ratio*.8):samples>=240?Math.min(limit,ratio*1.1):ratio
   if(next!==ratio){ratio=next;slow=samples=0;avg=17;resize(false)}
  }
  if(frames%10===1||dirty){
   const info=renderer.info
   canvas.dataset.stats=JSON.stringify({frames,ms,draws:info.render.calls,triangles:info.render.triangles,textures:info.memory.textures,geometries:info.memory.geometries,dpr:ratio,longitude,zoom,elapsed:now-start})
  }
  dirty=false
  if(drift||Math.abs(targetX-longitude)+Math.abs(targetY-latitude)+Math.abs(targetZ-zoom)>.001)request()
 }
 const pointers=new Map()
 let down=null,moved=false,span=0
 function hit(e){
  const r=canvas.getBoundingClientRect()
  ray.setFromCamera(new T.Vector2((e.clientX-r.left)/width*2-1,1-(e.clientY-r.top)/height*2),camera)
  const uv=ray.intersectObject(sphere,false)[0]?.uv
  return uv?countryAtUV(places,uv.x,uv.y):null
 }
 function command(name,arg){
  if(name==='spin'){spin=!!arg;selected=''}
  else{
   spin=false
   if(name==='focus'){
    selected=arg.id;targetX=arg.lon+360*Math.round((longitude-arg.lon)/360);targetY=arg.lat-(map?0:12);targetZ=map?1.4:1
   }
   if(name==='move'){targetX+=arg[0];targetY+=arg[1]}
   if(name==='zoom')targetZ*=arg
   if(name==='reset'){targetX=-6;targetY=map?7:-7;targetZ=1;selected=''}
   targetZ=Math.min(2.6,Math.max(.7,targetZ));targetY=Math.max(-82,Math.min(82,targetY))
   host.dispatchEvent(new Event('orbitpause'))
  }
  dirty=true;request()
 }
 const ac=new AbortController(),on=(el,name,fn,opts={})=>el.addEventListener(name,fn,{...opts,signal:ac.signal})
 on(canvas,'pointerdown',e=>{
  canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,[e.clientX,e.clientY]);down=[e.clientX,e.clientY];moved=pointers.size>1;span=0
 })
 on(canvas,'pointermove',e=>{
  if(!motion.matches&&e.pointerType==='mouse'){
   host.parentElement.style.backgroundPosition='center,center,'+(-e.clientX*.009)+'px '+(-e.clientY*.009)+'px'
  }
  const prev=pointers.get(e.pointerId)
  if(!prev){
   if(e.pointerType==='mouse'&&ready===2){hover=hit(e)||'';canvas.style.cursor=hover?'pointer':'grab';request()}
   return
  }
  pointers.set(e.pointerId,[e.clientX,e.clientY])
  if(pointers.size>1){
   const [a,b]=[...pointers.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1])
   if(span&&d)command('zoom',d/span);span=d;return
  }
  if(down&&Math.hypot(e.clientX-down[0],e.clientY-down[1])>4)moved=true
  if(moved)command('move',[(prev[0]-e.clientX)*120/width/zoom,(e.clientY-prev[1])*90/height/zoom])
 })
 on(canvas,'pointerup',e=>{
  if(!moved&&pointers.has(e.pointerId)){const id=hit(e);if(id)select(id)}
  pointers.delete(e.pointerId);down=null;request()
 })
 on(canvas,'pointercancel',e=>{pointers.delete(e.pointerId);request()})
 on(canvas,'pointerleave',()=>{hover='';request()})
 on(canvas,'wheel',e=>{if(map||document.activeElement===canvas){e.preventDefault();command('zoom',Math.exp(-Math.sign(e.deltaY)*.12))}},{passive:false})
 on(canvas,'keydown',e=>{
  const offset={ArrowLeft:[-8,0],ArrowRight:[8,0],ArrowUp:[0,8],ArrowDown:[0,-8]}[e.key]
  if(offset)command('move',offset)
  else if(['+','=','-'].includes(e.key))command('zoom',e.key==='-'?.8:1.25)
  else return
  e.preventDefault()
 })
 on(canvas,'webglcontextlost',e=>{e.preventDefault();failed()})
 on(document,'visibilitychange',()=>{last=0;request()})
 on(motion,'change',()=>{if(motion.matches){command('spin',false);host.dispatchEvent(new Event('orbitpause'))}})
 const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;last=0;request()})
 observer.observe(host)
 const ro=new ResizeObserver(resize);ro.observe(host);resize()
 return {command,dispose(){
  disposed=true;cancelAnimationFrame(frame);ac.abort();observer.disconnect();ro.disconnect()
  for(const obj of [sphere,pin,...outlines]){obj.geometry.dispose();obj.material.dispose()}
  pin.dispose();textures.forEach(t=>t.dispose());renderer.dispose();canvas.remove()
 }}
}
