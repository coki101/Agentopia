import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {resident,shell} from './Model'
import {spawn,move,vehicles,canOccupy} from '../motion.mjs'

function aircraft(car:boolean){
 const root=new T.Group(),fans=[]
 const paint=(color,metalness=.7)=>new T.MeshStandardMaterial({color,metalness,roughness:.22})
 const alloy=paint(0xe4f1ff,.48),dark=paint(0x1a2539),glass=paint(0x134564),gold=paint(0xedb460)
 const neon=new T.MeshBasicMaterial({color:new T.Color(.14,1.8,2.4)}),tail=new T.MeshBasicMaterial({color:new T.Color(3,.04,.02)})
 function part(geometry,material,x,y,z,parent=root){
 const m=new T.Mesh(geometry,material);m.position.set(x,y,z);parent.add(m);m.castShadow=true;return m
 }
 function box(w,h,d,m,x,y,z){return part(new RoundedBoxGeometry(w,h,d,3,Math.min(w,h,d)*.33),m,x,y,z)}
 if(car){
 part(shell([[-.32,.68,1.74],[-.16,1,2.1],[.09,1.04,2.05],[.26,.78,1.7]],32),alloy,0,0,0)
 box(1.48,.21,3.55,dark,0,-.24,0)
 part(shell([[0,.8,1.55],[.29,.71,1.05,.12],[.44,.58,.67,.2],[.5,.04,.05,.22]],32),glass,0,.19,0)
 box(1.02,.08,1.12,alloy,0,.64,.19)
 box(1.76,.18,.16,dark,0,0,1.94);box(1.65,.055,.17,tail,0,.04,1.97)
 for(let j=-4;j<=4;j++)box(.043,.16,.34,gold,j*.118,-.21,1.81)
 for(const side of [-1,1]){
 box(.07,.058,1.27,gold,side*.44,.65,.16)
 box(.085,.15,1.16,dark,side*1.07,.02,.03)
 box(.03,.036,1.05,neon,side*1.12,.02,.03)
 }
 box(1.7,.06,.37,dark,0,.48,1.63)
 for(const x of [-1,1]){
 box(.09,.48,.12,gold,x*.56,.27,1.6)
 box(.24,.26,3.22,alloy,x*.92,.01,.04)
 box(.034,.046,2.88,neon,x*1.04,.02,0)
 box(.68,.065,.09,neon,x*.46,.06,-1.92)
 const jet=part(new T.CylinderGeometry(.19,.24,.52,24),dark,x*.74,-.18,1.64);jet.rotation.x=Math.PI/2
 part(new T.TorusGeometry(.14,.028,8,32),neon,x*.74,-.18,1.91)
 }
 }else{
 box(.63,.31,.89,alloy,0,0,0);box(.57,.18,.76,dark,0,-.16,0)
 part(new T.SphereGeometry(.15,20,12),glass,0,-.23,-.33)
 box(.42,.075,.65,dark,0,.17,.01)
 box(.16,.085,.52,gold,0,.18,.01)
 for(const x of [-1,1]){
 box(.04,.08,.54,neon,x*.304,0,0)
 box(.045,.31,.045,dark,x*.2,.21,.25)
 box(.05,.04,.05,neon,x*.2,.36,.25)
 box(.055,.32,.053,alloy,x*.23,-.27,.14)
 box(.068,.056,.49,dark,x*.23,-.42,.09)
 }
 box(.44,.053,.08,neon,0,0,.442)
 }
 for(const x of [-1,1])for(const z of [-1,1]){
 const X=x*(car?1.04:.67),Z=z*(car?1.17:.59),r=car?.34:.41
 if(!car)box(.13,.1,.91,gold,X*.56,0,Z*.56).rotation.y=x*z*.849
 const y=car?-.17:.08
 part(new T.TorusGeometry(r,.052,10,40),dark,X,y,Z).rotation.x=Math.PI/2
 part(new T.TorusGeometry(r,.017,8,40),neon,X,y+.05,Z).rotation.x=Math.PI/2
 const fan=new T.Group();fan.position.set(X,y,Z);root.add(fan);fans.push(fan)
 for(let j=0;j<3;j++)part(new T.BoxGeometry(r*1.83,.03,.067),alloy,0,0,0,fan).rotation.y=j*Math.PI/3
 part(new T.CylinderGeometry(.074,.09,.13,20),gold,X,y,Z)
 }
 return {root,pose(t){fans.forEach((f,i)=>{f.rotation.y=t*36*(i%2?1:-1)})}}
}

export function pilot(scene,camera,canvas,keys,output,plots,heights,obstacles,exit){
 const models=new Map()
 let state=null,model=null,clock=0,tilt=0,drag=null
 const bindings={ArrowUp:'KeyW',ArrowDown:'KeyS',ArrowLeft:'KeyA',ArrowRight:'KeyD',ShiftLeft:'Shift',ShiftRight:'Shift'}
 const input=(e)=>{
 if(!state||e.ctrlKey||e.altKey||e.metaKey||e.target.closest?.('input,textarea,select,[contenteditable=true]'))return
 if(e.code==='Escape'){exit();return}
 const code=bindings[e.code]||e.code
 if(!['KeyW','KeyS','KeyA','KeyD','KeyE','KeyQ','Shift','Space'].includes(code))return
 e.preventDefault()
 if(e.type==='keydown')keys.add(code);else keys.delete(code)
 }
 function reset(){keys.clear();drag=null}
 window.addEventListener('keydown',input);window.addEventListener('keyup',input);window.addEventListener('blur',reset)
 document.addEventListener('visibilitychange',reset)
 canvas.addEventListener('pointerdown',e=>{if(state){drag=e.pointerId;canvas.setPointerCapture(drag)}})
 canvas.addEventListener('pointermove',e=>{if(state&&drag===e.pointerId){
 state.yaw+=e.movementX*.006;tilt=T.MathUtils.clamp(tilt-e.movementY*.006,-.95,.72)
 }})
 canvas.addEventListener('lostpointercapture',()=>{drag=null})
 return {
 active:()=>!!state,
 start(mode){
 reset();tilt=0
 if(model)model.root.visible=false
 state=vehicles.includes(mode)?spawn(mode):null
 if(!state)return
 if(!models.has(mode)){
 const obj=mode==='Walk'?resident('#68ffff',true):aircraft(mode==='Skycar')
 models.set(mode,obj);scene.add(obj.root)
 }
 model=models.get(mode);model.root.visible=true
 },
 frame(dt){
 if(!state)return
 clock+=dt;move(state,keys,dt,plots,heights,obstacles)
 const {mode,x,y,z,yaw,speed,turn,travel,lift}=state
 const foot=mode==='Walk',car=mode==='Skycar'
 const body=model.root
 body.position.set(x,y+(foot?0:.056*Math.sin(clock*3)),z)
 body.rotation.set(foot?0:speed*.009-lift*.025,foot?Math.PI-yaw:-yaw,foot?0:-turn*.25,'YXZ')
 model.pose(foot?travel*1.8:clock,Math.abs(speed)>.1)
 const dir=new T.Vector3(Math.sin(yaw),0,-Math.cos(yaw))
 const focus=body.position.clone();focus.y+=foot?1.03:.2
 const range=foot?4.6:car?8.7:5.7
 const angle=(foot?.24:car?.3:.41)-tilt
 const eye=focus.clone().addScaledVector(dir,-range*Math.cos(angle))
 eye.y=Math.max(.65,focus.y+range*Math.sin(angle))
 // Shorten the boom when the chase camera meets a facade.
 const test=new T.Vector3()
 for(let n=1;n<=20;n++){
 test.lerpVectors(focus,eye,n/20)
 if(!canOccupy(test.x,test.y,test.z,.15,plots,heights)){
 eye.lerp(focus,1-(n-1)/20);break
 }
 }
 camera.position.copy(eye);camera.lookAt(focus.addScaledVector(dir,foot?.95:1.55))
 if(output.current){
 output.current.textContent=Math.abs(speed*3.6).toFixed(0)+' km/h  ·  '+(foot?travel.toFixed(1)+' m':y.toFixed(1)+' m ALT')+'  ·  '+((Math.round(yaw*180/Math.PI)%360+360)%360)+'°'
 output.current.dataset.distance=travel.toFixed(2);output.current.dataset.alt=y.toFixed(2)
 }
 },
 dispose(){reset();window.removeEventListener('keydown',input);window.removeEventListener('keyup',input);window.removeEventListener('blur',reset);document.removeEventListener('visibilitychange',reset)}
 }
}