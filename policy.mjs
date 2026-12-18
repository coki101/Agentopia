// Contextual bandit. Learn separate rewards for each energy band.
const choices=['work','social','rest']
export function decide(a,t,i){
 const band=a.energy<20?0:a.energy<50?1:2
 const table=a.policy??={}
 const rows=table[band]??=choices.map(()=>({n:0,sum:0}))
 if(!band)return 'rest'
 const count=rows.reduce((s,r)=>s+r.n,1)
 const scores=rows.map(({n,sum},j)=>n?sum/n+Math.sqrt(2*Math.log(count)/n):100+((j+i+t)%3))
 return choices[scores.indexOf(Math.max(...scores))]
}
export function learn(a,before,actual,newFriend){
 const r=a.policy[before<20?0:before<50?1:2][choices.indexOf(actual)]
 const reward=actual==='rest'?(100-before)/70:actual==='work'?1: newFriend?1.35:.65
 r.n++;r.sum+=reward
}