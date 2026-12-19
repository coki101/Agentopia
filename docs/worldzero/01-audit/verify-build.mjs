// Verify full Vite outputs with clean dependency installs in two isolated copies.
import {spawnSync} from 'node:child_process'
import {mkdtempSync,readFileSync,writeFileSync,cpSync,readdirSync,statSync,existsSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const cwd=mkdtempSync(join(tmpdir(),'worldzero-build-'))
console.log('Private build workspace',cwd)
const run=(dir,...args)=>{
 const win=process.platform==='win32'
 const r=spawnSync(win?'cmd.exe':'npm',win?['/d','/c','npm.cmd',...args]:args,{cwd:dir,stdio:'inherit',env:{...process.env,npm_config_fetch_retries:'0',npm_config_fetch_timeout:'15000'}})
 assert.equal(r.status,0,'npm '+args.join(' ')+' failed')
}
const hash=file=>createHash('sha256').update(readFileSync(file)).digest('hex')
const tree=root=>Object.fromEntries(readdirSync(root,{recursive:true}).sort().filter(p=>statSync(join(root,p)).isFile()).map(p=>[p,hash(join(root,p))]))
const runs=[]
for(const n of ['one','two']){
 const dir=join(cwd,n)
 for(const p of ['package.json','index.html','public','src','engine.mjs','identity.mjs','amount.mjs','policy.mjs','network.mjs','test.mjs'])cpSync(p,join(dir,p),{recursive:true})
 const lock=join(dir,'package-lock.json')
 if(n==='two')cpSync(join(cwd,'one','package-lock.json'),lock)
 else if(existsSync('package-lock.json'))cpSync('package-lock.json',lock)
 else run(dir,'install','--package-lock-only','--ignore-scripts','--no-audit','--no-fund')
 run(dir,'ci','--ignore-scripts','--no-audit','--no-fund')
 run(dir,'test')
 run(dir,'run','build')
 const manifest=tree(join(dir,'dist'))
 assert.ok(manifest['index.html'])
 writeFileSync(join(dir,'dist-manifest.json'),JSON.stringify(manifest,null,2))
 runs.push(manifest)
}
assert.deepEqual(...runs)
console.log('Reproducible Vite output for this lockfile',hash(join(cwd,'one','package-lock.json')))
run(join(cwd,'one'),'audit','--audit-level=moderate')
