let model:import("@huggingface/transformers").TextGenerationPipeline
async function ask(system,message){
 const progress=value=>self.postMessage({progress:value})
  if(!model){
 progress('Loading local model…')
 const {pipeline,env}=await import('@huggingface/transformers')
 env.allowLocalModels=false
 env.backends.onnx.wasm.numThreads=1
 model=await pipeline<'text-generation'>('text-generation','onnx-community/Qwen2.5-0.5B-Instruct',{dtype:'q4',device:'wasm',progress_callback:e=>{if(e.status==='progress')progress(e.file+' · '+Math.round(e.progress)+'%')}})
 }
 const r=await model([{role:'system',content:system},{role:'user',content:message}],{max_new_tokens:56,do_sample:false})
 const first=Array.isArray(r[0])?r[0][0]:r[0]
 const output=first?.generated_text
 if(typeof output==='string')return output
 const answer=output?.at(-1)?.content
 if(typeof answer!=='string')throw Error('Missing reply')
 return answer
}

self.onmessage=async({data})=>{
 try{self.postMessage({answer:await ask(data.system,data.message)})}
 catch(e){self.postMessage({error:e.message})}
}

