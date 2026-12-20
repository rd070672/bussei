import fs from 'node:fs'
import path from 'node:path'
import {spawnSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {fileURLToPath} from 'node:url'
const base=path.dirname(fileURLToPath(import.meta.url))
const home=path.resolve(base,'../../..')
const roots={home:'bussei/portal',tools:'tools-bussei',ai:'ai-bussei',review:'review-bussei',notes:'notes-bussei'}
const args=process.argv.slice(2)
const sites=args.filter(a=>!a.startsWith('--'))
if(args.some(a=>!Object.hasOwn(roots,a)&&!['--check','--help','--force'].includes(a))||args.includes('--help')){
 console.log('Usage: .\\en [home tools ai review notes] [--check] [--force]')
 process.exit(args.includes('--help')?0:2)
}
function run(command,params,options={}){
 const res=spawnSync(command,params,{stdio:'inherit',...options})
 if(res.error)throw res.error
 if(res.status!==0)process.exit(res.status||1)
}
// Compare tracked and new source files. A clean build is still available via --force.
function fingerprint(){
 const list=spawnSync('git',['ls-files','-z','--cached','--others','--exclude-standard','--','src','.vitepress','package.json','package-lock.json'],{encoding:'utf8',maxBuffer:16*1024*1024})
 if(list.status!==0)return ''
 const hash=createHash('sha256').update(fs.readFileSync(import.meta.filename))
 for(const f of list.stdout.split('\0').filter(Boolean).sort()){
   if(!/\.(md|html|json|ts|mts|js|mjs|vue|svg|css|scss|ya?ml)$/.test(f)||!fs.existsSync(f))continue
   const s=fs.statSync(f)
   hash.update(JSON.stringify([f,s.size,s.mtimeMs]))
 }
 return hash.digest('hex')
}
const selected=sites.length?sites:Object.keys(roots)
const lists={}
for(const name of ['review','notes']){
 const root=path.join(home,roots[name])
 if(selected.includes(name)){
   run(process.execPath,['.vitepress/digest.mjs'],{cwd:root})
 }
 const feed=JSON.parse(fs.readFileSync(path.join(root,'src/public/digest.json'),'utf8'))
 const urls=feed.slice(0,10).map(r=>r.path)
 if(new Set(urls).size!==10)throw Error('Expected ten distinct articles for '+name)
 lists['https://'+name+'.bussei.jp']=urls
}
const shared=['browser.js','build.mjs','words.mjs','english.css','labels.json']
for(const name of selected){
 const root=path.join(home,roots[name])
 console.log('\n[English] '+name)
 process.chdir(root)
 for(const f of shared){
   const file=path.join('.vitepress/theme/english',f)
   const content=fs.readFileSync(path.join(base,f),'utf8').replace(/^\uFEFF/,'').replaceAll('\r\n','\n').trimEnd()+'\n'
   if(!fs.existsSync(file)||fs.readFileSync(file,'utf8').replaceAll('\r\n','\n')!==content){
     if(args.includes('--check'))throw Error('Outdated: '+file)
     fs.mkdirSync(path.dirname(file),{recursive:true})
     fs.writeFileSync(file,content)
   }
 }
 const moduleFile='.vitepress/theme/english/articles.mjs'
 const moduleText='export default '+JSON.stringify(lists,null,2)+'\n'
 if(!fs.existsSync(moduleFile)||fs.readFileSync(moduleFile,'utf8').replaceAll('\r\n','\n')!==moduleText){
   if(args.includes('--check'))throw Error('Run ./en to update the English article list.')
   fs.writeFileSync(moduleFile,moduleText)
 }
 const stamp='.vitepress/cache/english.sha256'
 if(!args.includes('--force')&&fs.existsSync(stamp)&&fs.existsSync('.vitepress/dist/en/index.html')&&fs.existsSync('.vitepress/dist/en/english.js')){
   const key=fingerprint()
   if(key&&key===fs.readFileSync(stamp,'utf8')){console.log('Up to date');continue}
 }
 if(['tools','ai'].includes(name))run(process.execPath,['.vitepress/digest.mjs'])
 const env={...process.env,MATH_CACHE:'disk',BUSSEI_EN_ENGINE:path.join(base,'translate.py'),BUSSEI_EN_PY:args.includes('--check')?'':process.env.BUSSEI_PYTHON||'python',BUSSEI_EN_CHECK:args.includes('--check')?'1':''}
 run(process.execPath,['--max-old-space-size=12288','node_modules/vitepress/bin/vitepress.js','build'],{env})
 fs.mkdirSync('.vitepress/cache',{recursive:true})
 fs.writeFileSync(stamp,fingerprint())
}
console.log('English build complete. No commit or push.')
