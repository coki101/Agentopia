import {registerLiving} from './living.mjs'
import {registerMobility} from './mobility.mjs'
import {registerCapital} from './capital.mjs'
import {registerWorld} from './world.mjs'
import {registerNational,identifySession} from './national.mjs'
import {gameScope} from './game.mjs'
export function install(app,db,session,origin){
 const env={app,db,origin,identify:identifySession(db,session)}
 app.setErrorHandler((error,req,reply)=>{
  const codes={'42501':403,'23505':409,'23514':409,'22023':400,'22003':400,'22P02':400}
  const code=codes[error.code]||(error.statusCode>=400&&error.statusCode<=599?error.statusCode:500)
  if(code>=500)console.warn('API failure',req.id,req.routeOptions?.url,code)
  reply.code(code).send({error:code===401?'Sign in again':'Request unavailable',requestId:req.id})
 })
 app.addHook('onRequest',(req,res,done)=>{
  if(['/state','/access'].includes(req.routeOptions.url))return gameScope(req,res,done)
  done()
 })
 registerWorld(env)
 registerCapital(env)
 registerMobility(env)
 registerLiving(env)
 registerNational(env)
}
