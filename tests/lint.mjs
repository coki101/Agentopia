// Project-specific syntax, source boundary and dependency-cycle checks.
import ts from 'typescript'
import {readFileSync,readdirSync} from 'node:fs'
import {dirname,join} from 'node:path'
import assert from 'node:assert/strict'
const files=['server.ts','identity.mjs','network.mjs','engine.mjs','policy.mjs','amount.mjs','mind.mjs','vite.config.mjs',...['src','core','db','tests'].flatMap(d=>readdirSync(d,{recursive:true}).map(p=>join(d,p)).filter(p=>/\.(tsx?|mjs)$/.test(p)))]
const graph=new Map()
for(const file of files){
 const input=readFileSync(file,'utf8')
 const node=ts.createSourceFile(file,input,ts.ScriptTarget.Latest,true)
 assert.equal(node.parseDiagnostics.length,0,file+' parse errors')
 const deps=[]
 function visit(n){
  assert.notEqual(n.kind,ts.SyntaxKind.DebuggerStatement,file+' debugger')
  if(ts.isImportDeclaration(n)||ts.isExportDeclaration(n)){
   const spec=n.moduleSpecifier?.text
   if(spec?.startsWith('.')){
    const candidate=join(dirname(file),spec)
    const target=files.find(v=>v===candidate||v===candidate+'.ts'||v===candidate+'.tsx')
    if(target)deps.push(target)
    else assert.ok(candidate.endsWith('.css'),'Missing '+candidate)
    if(file.startsWith('src'))assert.ok(!/^(core|db|server)[.\\/]/.test(candidate),'Server import '+file)
   }
  }
  ts.forEachChild(n,visit)
 }
 visit(node)
 graph.set(file,deps)
}
function walk(file,chain=[]){
 assert.ok(!chain.includes(file),chain.concat(file).join(' -> '))
 for(const dep of graph.get(file))walk(dep,[...chain,file])
}
for(const file of files)walk(file)
console.log(files.length+' files checked')
