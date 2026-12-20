// Procedural filtered noise. No recording or external audio files.
export function ambience(ctx){
 const buffer=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate)
 const data=buffer.getChannelData(0)
 let seed=119
 for(let i=0;i<data.length;i++){seed=Math.imul(seed,16807)>>>0;data[i]=seed/2147483648-1}
 const source=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain(),pan=ctx.createStereoPanner()
 source.buffer=buffer;source.loop=true;gain.gain.value=0
 source.connect(filter).connect(gain).connect(pan).connect(ctx.destination);source.start()
 return (weather,inside,walk,traffic,volume)=>{
  const t=ctx.currentTime,step=walk&&Math.sin(t*12)>.82?.06:0
  filter.frequency.setTargetAtTime(inside?450:260+2400*(weather?.rain||0),t,.08)
  pan.pan.setTargetAtTime(Math.sin(t*.55)*.32,t,.1)
  gain.gain.setTargetAtTime(volume*(step+(inside?.009:.04*(weather?.wind||0)+.075*(weather?.rain||0)+traffic*.025)),t,.035)
 }
}
