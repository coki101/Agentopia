import {ambience} from './ambience.mjs'
// Procedural motor and blade harmonics, positioned in camera space.
export function propulsion(){
 let ambient,volume=.65,enabled=false,ctx,gain,panner,tones
 function enable(){
  if(!window.AudioContext)return false
  if(!ctx){
   ctx=new AudioContext();ambient=ambience(ctx)
   gain=ctx.createGain();gain.gain.value=0
   panner=ctx.createPanner();panner.panningModel='HRTF';panner.refDistance=4
   gain.connect(panner).connect(ctx.destination)
   tones=['triangle','sine'].map(type=>{
    const tone=ctx.createOscillator()
    tone.type=type;tone.connect(gain);tone.start()
    return tone
   })
  }
  enabled=true
  ctx.resume().catch(()=>{})
  return true
 }
 function mute(){ambient?.(null,false,false,0,0);if(ctx)gain.gain.setTargetAtTime(0,ctx.currentTime,.025)}
 function update(h,point){
  if(!ctx||!enabled)return
  if(h.paused)return mute()
  if(h.kind==='Foot'||h.charge<=0){gain.gain.setTargetAtTime(0,ctx.currentTime,.025);return}
  const t=ctx.currentTime,rotor=['Drone','Cargo'].includes(h.kind)
  const base=({Bike:75,Truck:32,Drone:145,Cargo:103,Aircar:85})[h.kind]||48
  const hz=base+Math.abs(h.v)*3+Math.abs(h.vy)*4
  tones.forEach((tone,i)=>tone.frequency.setTargetAtTime(hz*(i?2.015:1),t,.07))
  panner.setPosition(point.x,point.y,point.z)
  gain.gain.setTargetAtTime(rotor&&!h.y?0:.027*volume,t,.05)
 }
 return {mix(w,inside,walk,traffic){if(enabled)ambient?.(w,inside,walk,traffic,volume)},get volume(){return volume},set volume(v){volume=Math.max(0,Math.min(1,v))},get enabled(){return enabled},toggle(){if(!enabled)return enable();enabled=false;mute();return false},update,mute,dispose:()=>ctx?.close()}
}
