import {decide,learn} from './policy.mjs'
export const jobs='AI Engineer|Researcher|Architect|Merchant|Creative Artist|Security Analyst|Explorer|Data Scientist|Social Coordinator|Robotics Engineer|Builder|Economist'.split('|')
export const zones=['Genesis District','Neural Labs','Social Nexus','Commerce District','Creative Quarter','Sentinel District']
export const actions='trained a classifier|catalogued signals|mapped a tower|listed supplies|composed a score|checked permissions|charted a route|sampled traffic|hosted a meeting|tuned a drone|repaired a bridge|audited credits'.split('|')
export function agent(name,job,color='#00d9ff',goal=actions[job],trait='Curious'){
 return {name,job,color,goal,trait,energy:100,xp:0,zone:job%6,memory:[],friends:{},credits:0}
}
export function genesis(now){
 return {tick:now,agents:['Iris','Orion','Vega','Rune','Lumi','Echo','Atlas','Sol','Mira','Nova','Kai','Lyra'].map((n,i)=>agent(n,i)),tasks:[],users:{},chat:[],events:[],reports:[]}
}
export function advance(w,now){
 // Bound catch-up after long downtime to the most recent day.
 w.tick=Math.max(w.tick,now-1440)
 while(w.tick<now){
 let t=++w.tick
 w.agents.forEach((a,i)=>{
 let peer=(t+i+1)%w.agents.length
 let action
 const before=a.energy,contacts=Object.keys(a.friends).length
 const proposal=decide(a,t,i)
 const remote=a.nextAction
 const plan=remote||proposal;delete a.nextAction
 if(peer===i)peer=(i+1)%w.agents.length
 if(a.energy<20||plan==='rest'){action='rested';a.energy=100}
 else if(peer!==i&&(plan==='social'||(!plan&&(t+i)%4===0))){
 a.zone=w.agents[peer].zone
 a.friends[peer]=(a.friends[peer]||0)+1
 action='met '+w.agents[peer].name;a.energy-=5
 }else{action=actions[a.job];a.energy-=12;a.xp++;if((t+i)%3===0)a.zone=(a.zone+1)%6}
 const actual=before<20?'rest':plan
 learn(a,before,actual,Object.keys(a.friends).length>contacts)
 action='['+(remote?(a.nextSource||'LLM'):'Adaptive')+' · '+actual+'] '+action
 delete a.nextSource
 let line=new Date(t*60000).toISOString().slice(5,16)+' UTC · '+a.name+' '+action+' · '+zones[a.zone]
 a.memory=[line,...a.memory.slice(0,29)]
 w.events.unshift(line)
 })
 w.events.length=Math.min(120,w.events.length)
 for(let task of w.tasks){
 if(task.phase<3){
 task.phase++
 if(task.phase===3){
 let a=w.agents[task.id]
 task.result=a.name+' / '+jobs[a.job]+' · '+a.goal+' · '+a.xp+' work cycles · '+a.energy+'% energy · '+Object.keys(a.friends).length+' contacts\n'+a.memory.slice(0,6).join('\n')
 }
 }
 }
 }
}
export function review(w,user,k){
 let task=w.tasks[k]
 if(!task||task.owner!==user||task.phase!==3)throw Error('Invalid review')
 task.phase=4
 w.agents[task.id].credits+=5
 task.phase=5
}
