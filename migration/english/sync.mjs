import fs from 'node:fs'
import path from 'node:path'
import {spawnSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {fileURLToPath} from 'node:url'
const base=path.dirname(fileURLToPath(import.meta.url))
const home=path.resolve(base,'../../..')
const roots={home:'bussei/portal',tools:'tools-bussei',ai:'ai-bussei',review:'review-bussei',notes:'notes-bussei'}
const args=process.argv.slice(2)
const articleKeys=[]
for(let i=0;i<args.length;){
 if(args[i]!=='--article'){i++;continue}
 if(!args[i+1]||args[i+1].startsWith('--'))throw Error('--article の後に記事のURLまたはパスを指定してください。')
 articleKeys.push(args[i+1])
 args.splice(i,2)
}
const sites=args.filter(a=>!a.startsWith('--'))
if(args.some(a=>!Object.hasOwn(roots,a)&&!['--check','--help','--force','--list','--audit'].includes(a))||args.includes('--help')){
 console.log('Usage: .\\en [home tools ai review notes] [--article /sys/access-analysis] [--list] [--audit] [--check] [--force]')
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
const selected=sites.length?[...new Set(sites)]:Object.keys(roots)
if(articleKeys.length&&(sites.length!==1||!['review','notes'].includes(sites[0])))throw Error('例  ./en notes --article /sys/access-analysis')
const requested=articleKeys.map(key=>{
 const host='https://'+sites[0]+'.bussei.jp'
 const url=new URL(key,host)
 if(url.origin!==host)throw Error('記事のサイトが一致しません。')
 return url.pathname.replace(/^\/en\//,'/').replace(/\.md$|\/$/,'')
})
if(args.includes('--audit')){
 if(requested.length)throw Error('Audit runs on a full site.')
 run(process.execPath,[path.join(base,'audit.cjs'),...selected.map(s=>roots[s])])
 process.exit(0)
}
// A new translated title also belongs on the English portal.
if(requested.length&&!args.includes('--check'))selected.push('home')
const lists={}
for(const name of ['review','notes']){
 const root=path.join(home,roots[name])
 if(selected.includes(name)||!fs.existsSync(path.join(root,'src/public/digest.json'))){
   run(process.execPath,['.vitepress/digest.mjs'],{cwd:root})
 }
 const feed=JSON.parse(fs.readFileSync(path.join(root,'src/public/digest.json'),'utf8'))
 let urls=feed.slice(0,30).map(r=>r.path)
 if(!requested.length||!selected.includes(name)){
    const saved=JSON.parse(fs.readFileSync(path.join(root,'.vitepress/theme/english/articles.mjs'),'utf8').slice('export default '.length))
    urls=saved['https://'+name+'.bussei.jp']
 }
 if(args.includes('--list')&&selected.includes(name)){
   console.log('\n'+name)
   for(const {title,path} of feed.slice(0,30))console.log('  ./en '+name+' --article '+path+'   '+title)
 }
 if(requested.length){
   // Preserve existing choices on other sites. Only the requested titles enter this batch.
   const installed=JSON.parse(fs.readFileSync(path.join(root,'.vitepress/theme/english/articles.mjs'),'utf8').slice('export default '.length))
   const host='https://'+name+'.bussei.jp'
   const previous=installed[host]
   if(name===sites[0]){
     for(const route of requested)if(!urls.includes(route))throw Error('新着30件にない記事です: '+route+'\n'+urls.join('\n'))
     // Publishing a new English article is an editorial decision. Never
     // rotate out a reviewed article as a side effect of refreshing UI text.
     for(const route of requested){
       const file=path.join(root,'.vitepress/theme/english/articles',path.basename(route)+'.json')
       if(!fs.existsSync(file))throw Error('英語版の段落訳が必要です: '+file)
     }
     urls=[...new Set([...requested,...previous])]
   }else urls=previous
 }
 if(!requested.length&&selected.includes(name)&&(!urls.length||new Set(urls).size!==urls.length))throw Error('Missing or duplicate English article for '+name)
 lists['https://'+name+'.bussei.jp']=urls
}
if(args.includes('--list'))process.exit(0)
const shared=['Glossary.vue','glossary.json','social.mjs','preserve.mjs','browser.js','build.mjs','words.mjs','english.css','labels.json']
for(const name of selected.filter(x=>x!=='home').concat(selected.includes('home')?['home']:[])){
 const scope=name==='home'?[]:requested
 const root=path.join(home,roots[name])
 console.log('\n[English] '+name)
 process.chdir(root)
 if(name==='home'&&!args.includes('--check')){
   for(const site of ['notes','review','ai','tools']){
     if(!selected.includes(site))continue
     const rows=JSON.parse(fs.readFileSync(path.join(home,roots[site],'src/public/digest.json'),'utf8'))
     const file='src/feed-'+site+'.json'
     const next=JSON.stringify(rows.slice(0,site==='review'||site==='notes'?30:5),null,2)+'\n'
     if(fs.readFileSync(file,'utf8').replaceAll('\r\n','\n')!==next)fs.writeFileSync(file,next)
   }
 }
 for(const f of shared){
   // Only the portal renders the searchable glossary and its English static HTML.
   if(name==='home'&&(f==='Glossary.vue'||f==='build.mjs'))continue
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
 const revision='.vitepress/theme/english-revision.mjs'
 const parseRelease=s=>JSON.parse(s.trim().replace(/^export default /,''))
 const before=parseRelease(fs.readFileSync(revision,'utf8'))
 const stamp='.vitepress/cache/english.sha256'
 if(!before.revision&&!scope.length&&!args.includes('--force')&&fs.existsSync(stamp)&&fs.existsSync('.vitepress/dist/en/index.html')&&fs.existsSync('.vitepress/dist/en/english.js')){
   const key=fingerprint()
   if(key&&key===fs.readFileSync(stamp,'utf8')){console.log('Up to date');continue}
 }
 if(['tools','ai'].includes(name))run(process.execPath,['.vitepress/digest.mjs'])
 const env={...process.env,BUSSEI_EN_ONLY:JSON.stringify(scope),MATH_CACHE:'disk',BUSSEI_EN_ENGINE:path.join(base,'translate.py'),BUSSEI_EN_PY:args.includes('--check')?'':process.env.BUSSEI_PYTHON||'python',BUSSEI_EN_CHECK:args.includes('--check')?'1':''}
 run(process.execPath,['--max-old-space-size=12288','node_modules/vitepress/bin/vitepress.js','build',...(scope.length?['--outDir','.vitepress/cache/selected-en']:[])],{env})
 if(!args.includes('--check')){
   const edition={revision:'',selected:[]}
   if(scope.length){
     const head=spawnSync('git',['rev-parse','HEAD'],{encoding:'utf8'})
     if(head.status!==0)throw Error('Cannot read HEAD')
     edition.revision=before.revision||head.stdout.trim()
     edition.selected=[...new Set([...before.selected,...scope])].filter(u=>lists['https://'+name+'.bussei.jp'].includes(u))
   }
   if(JSON.stringify(before)!==JSON.stringify(edition))fs.writeFileSync(revision,'export default '+JSON.stringify(edition)+'\n')
 }
 if(scope.length){console.log('Selected:',scope.join(', '));continue}
 fs.mkdirSync('.vitepress/cache',{recursive:true})
 fs.writeFileSync(stamp,fingerprint())
}
console.log('English build complete. No commit or push.')
