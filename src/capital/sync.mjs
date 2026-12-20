const url='/api/v1/nations/aureon/cities/aureon-city/mobility'
export function networkSync(restore,report){
 let ride=null,peers=[],polling=false,due=0
 let revision=-1,busy=false,pending=[],next=0,stopped=false
 async function connect(){
  if(busy||revision>=0&&!ride)return
  busy=true
  try{
   const r=await fetch(url,{signal:AbortSignal.timeout(6000)})
   if(!r.ok)throw Error()
   const row=await r.json()
   if(stopped)return
   ride=row.riding||null;pending=[];restore(row.snapshot);revision=row.revision;report('Citizen garage · connected')
  }catch{report('Garage offline · local practice')}
  finally{busy=false}
 }
 function record(c){
  if(revision<0||ride)return
  const p=pending.at(-1)
  if(typeof c[0]==='number'&&p&&typeof p[0]==='number'&&p[0]<180&&c.every((v,i)=>!i||v===p[i]))p[0]++
  else pending.push(c)
 }
 async function nearby(){
  if(stopped||revision<1||polling||performance.now()<due)return
  polling=true
  try{
   const r=await fetch(url+'/nearby',{signal:AbortSignal.timeout(3000)})
   peers=r.ok?await r.json():[]
  }catch{peers=[]}
  finally{due=performance.now()+2100;polling=false}
 }
 async function flush(){
  void nearby()
  if(stopped||revision<0||busy||!pending.length||performance.now()<next)return
  busy=true
  const commands=pending.splice(0,75)
  const body=JSON.stringify({commands,revision,requestId:crypto.randomUUID()})
  try{
   const response=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json','X-World':'worldzero'},body,signal:AbortSignal.timeout(5000)})
   if(!response.ok)throw Error()
   const row=await response.json()
   revision=row.revision
   if(!pending.length)restore(row.snapshot)
   report('Citizen garage · saved')
  }catch{
   pending=[];revision=-1;report('Sync interrupted · reconnect to reload')
  }finally{busy=false;next=performance.now()+1800}
 }
 async function boardBus(leg){
  if(busy||revision<1||ride)return false
  busy=true
  try{
   const r=await fetch(url.replace('/mobility','/living/board'),{method:'POST',headers:{'Content-Type':'application/json','X-World':'worldzero'},body:JSON.stringify({leg,revision}),signal:AbortSignal.timeout(6000)})
   if(!r.ok)return false
   ride=await r.json();pending=[];return true
  }catch{revision=-1;pending=[];report('Check trip · reconnect');return false}
  finally{busy=false}
 }
 return {boardBus,get ride(){return ride},get peers(){return revision<1?[]:peers},connect,record,flush,get active(){return revision>=0},stop(){stopped=true}}
}
