// Procedural motor and blade harmonics, positioned in camera space.
export function propulsion(){
 let enabled=false,ctx,gain,panner,tones
 function enable(){
  if(!window.AudioContext)return false
  if(!ctx){
   ctx=new AudioContext()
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
 function mute(){if(ctx)gain.gain.setTargetAtTime(0,ctx.currentTime,.025)}
 function update(h,point){
  if(!ctx||!enabled)return
  if(h.paused||h.kind==='Foot'||h.charge<=0)return mute()
  const t=ctx.currentTime,rotor=['Drone','Cargo'].includes(h.kind)
  const base=({Bike:75,Truck:32,Drone:145,Cargo:103,Aircar:85})[h.kind]||48
  const hz=base+Math.abs(h.v)*3+Math.abs(h.vy)*4
  tones.forEach((tone,i)=>tone.frequency.setTargetAtTime(hz*(i?2.015:1),t,.07))
  panner.setPosition(point.x,point.y,point.z)
  gain.gain.setTargetAtTime(rotor&&!h.y?0:.027,t,.05)
 }
 return {get enabled(){return enabled},toggle(){if(!enabled)return enable();enabled=false;mute();return false},update,mute,dispose:()=>ctx?.close()}
}
