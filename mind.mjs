// Run quantized sentence embeddings in-process. No inference provider or API key.
import {jobs,zones} from './engine.mjs'
let encoder,anchors,loading
export async function startMind(){
 if(loading)return loading
 loading=(async()=>{
 const {pipeline,env}=await import('@huggingface/transformers')
 env.allowLocalModels=false
 const model=await pipeline('feature-extraction','Xenova/all-MiniLM-L6-v2',{dtype:'q8',device:'cpu',session_options:{intraOpNumThreads:1,interOpNumThreads:1}})
 const encode=async texts=>(await model(texts,{pooling:'mean',normalize:true})).tolist()
 anchors=await encode(['build produce research finish a job earn credits improve technical skills','meet friends talk help people collaborate form a community','rest relax recharge sleep recover energy','Who are you? Your name profession and goals','Where are you located? district city','What happened lately? recent experiences memory','How much money or credits have you earned?'])
 encoder=encode
 console.log('MiniLM ready')
 })().catch(e=>{loading=null;console.warn('MiniLM load failed',e.name);throw e})
 return loading
}
export function ready(){return !!encoder}
const score=v=>anchors.map(a=>a.reduce((sum,x,i)=>sum+x*v[i],0))
export async function planFor(a){
 const [v]=await encoder([(jobs[a.job]+' '+a.trait+' '+a.goal+' '+(a.memory[0]||'')).slice(0,320)])
 const scores=score(v).slice(0,3)
 scores[2]+=(100-a.energy)/140-.24
 scores[1]+=.15/(1+Object.keys(a.friends).length)
 return a.energy<20?'rest':['work','social','rest'][scores.indexOf(Math.max(...scores))]
}
export async function recall(a,input){
 const memory=a.memory.slice(0,5)
 const [q,...vectors]=await encoder([input,...memory])
 const scores=score(q)
 const intent=scores.indexOf(Math.max(...scores))
 const best=vectors.map(v=>v.reduce((sum,x,i)=>sum+x*q[i],0))
 const recent=memory[best.indexOf(Math.max(...best))]||'No recorded experiences yet.'
 return [jobs[a.job]+' · '+a.xp+' work cycles',Object.keys(a.friends).length+' contacts',a.energy+'% energy',a.name+' · '+jobs[a.job]+' · '+a.goal,zones[a.zone],recent,a.credits+' CR'][intent]+' — '+(intent===5?zones[a.zone]:recent)
}