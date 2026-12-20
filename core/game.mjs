// A single live legacy session is bound to the verified national adapter.
export const gameNation='aureon'
export async function assertGame(db){
 const [row]=await db`select s.legacy_id from wz.game_sessions s join wz.nations n on n.id=s.nation_id
  where s.nation_id=${gameNation} and s.legacy_id=1 and n.status='active' and exists(select 1 from wz.versions where version=3)`
 if(!row)throw Error('Missing national mapping. Rehearse and approve migration first.')
}
export function gameScope(req,res,done){
 if(req.headers['x-nation']&&req.headers['x-nation']!==gameNation)return res.code(403).send({error:'Wrong nation'})
 res.header('X-Nation',gameNation)
 done()
}