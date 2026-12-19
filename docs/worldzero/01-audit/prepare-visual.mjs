// Verify and stage pinned browser inputs in an isolated checkout. No install hooks.
import fs from 'node:fs'
import {createHash} from 'node:crypto'
import {dirname} from 'node:path'
const manifest=JSON.parse(fs.readFileSync(new URL('./visual/manifest.json',import.meta.url)))
const digest=b=>createHash('sha256').update(b).digest('hex')
for(const [key,expected] of Object.entries(manifest)){
 const font=/^\/(Manrope|Cinzel)\.ttf$/.exec(key)
 if(!font&&!key.startsWith('/vendor/'))continue
 const file=font?'public'+key:key.slice(1)
 let src=font?'google/fonts/main/ofl/'+font[1].toLowerCase()+'/'+font[1]+'%5Bwght%5D.ttf':
 key.endsWith('/bs58.js')?'cryptocoinjs/bs58/v6.0.0/src/esm/index.js':
 key.endsWith('/base-x.js')?'cryptocoinjs/base-x/v5.0.1/src/esm/index.js':
 'mrdoob/three.js/r180/'+(key.includes('/examples/')?'':'build/')+key.slice(8)
 if(fs.existsSync(file)){
  if(digest(fs.readFileSync(file))!==expected)throw Error('Hash mismatch '+file)
  continue
 }
 if(font&&fs.existsSync(file+'.b64')){
  if(digest(Buffer.from(fs.readFileSync(file+'.b64','utf8'),'base64'))!==expected)throw Error(file)
  continue
 }
 const res=await fetch('https://raw.githubusercontent.com/'+src)
 if(!res.ok)throw Error('Unavailable '+file)
 let b=Buffer.from(await res.arrayBuffer())
 if(!font&&digest(b)!==expected)b=Buffer.concat([b,Buffer.from('\n')])
 if(digest(b)!==expected)throw Error('Hash mismatch '+file)
 fs.mkdirSync(dirname(file),{recursive:true})
 fs.writeFileSync(file,b,{flag:'wx'})
}
console.log('Browser inputs verified')
