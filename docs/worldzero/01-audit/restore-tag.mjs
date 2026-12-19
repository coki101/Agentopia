// Run from an authenticated Git checkout. Never replace an existing remote ref.
import {execFileSync} from 'node:child_process'
import {mkdtempSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import assert from 'node:assert/strict'
const sha='a4c700458e2aaf73e7073aa86e19b89a7458923e'
const repo='https://github.com/coki101/Agentopia.git'
const ref='refs/tags/agentopia-legacy-baseline'
const branch='refs/heads/backup/agentopia-pre-worldzero'
const git=(...args)=>execFileSync('git',args,{encoding:'utf8',env:{...process.env,GIT_TERMINAL_PROMPT:'0'}}).trim()
function inspect(){
 const lines=git('ls-remote',repo,branch,ref,ref+'^{}')
 const refs=new Map(lines.split('\n').map(l=>l.trim().split(/\s+/).reverse()))
 assert.equal(refs.get(branch),sha,'Unexpected recovery branch')
 const existing=refs.get(ref+'^{}')||refs.get(ref)
 if(existing)assert.equal(existing,sha,'Ref exists on another commit. Stopping.')
 return !!existing
}
if(inspect())console.log('Remote tag already verified',sha)
else if(!process.argv.includes('--create'))console.log('Tag missing. Read-only check complete.')
else{
 const cwd=mkdtempSync(join(tmpdir(),'worldzero-tag-'))
 const local=(...args)=>git('-C',cwd,...args)
 local('init','--bare')
 local('fetch','--no-tags','--depth=1',repo,branch)
 assert.equal(local('rev-parse','FETCH_HEAD'),sha)
 local('tag','-a',ref.slice(10),sha,'-m','Agentopia before WORLDZERO phase 01')
 assert.equal(local('rev-parse',ref+'^{}'),sha)
 local('push',repo,ref+':'+ref)
 assert.ok(inspect())
 console.log('Verified',ref,sha)
}
