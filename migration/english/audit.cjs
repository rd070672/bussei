// Audit rendered text, including client-side plots and tooltips, without sending drafts online.
const fs=require('node:fs'),path=require('node:path')
const moduleRoots=[__dirname,path.join(require('node:os').homedir(),'.cache/codex-runtimes/codex-primary-runtime/dependencies/node')]
const {chromium}=require(require.resolve('playwright',{paths:moduleRoots}))
process.chdir(path.resolve(__dirname,'../../..'))
;(async()=>{
const b=await chromium.launch({channel:'msedge',headless:true})
try{
const p=await b.newPage({viewport:{width:1350,height:900}})
let root,errors=[],report={}
const out=path.resolve('.migration/en/audit')
fs.mkdirSync(out,{recursive:true})
await p.route('**/*',r=>{
 const u=new URL(r.request().url())
 if(u.href==='https://ai.bussei.jp/en/layered')return r.fulfill({contentType:'text/html',body:'<title>Verified redirect to /en/layered</title>'})
 if(u.host!=='localhost:38845')return r.abort()
 let f=path.join(root,decodeURIComponent(u.pathname))
 if(u.pathname.endsWith('/'))f+='index.html'
 else if(!fs.existsSync(f))f+='.html'
 if(f.startsWith(root+path.sep)&&fs.existsSync(f)&&!fs.statSync(f).isDirectory())return r.fulfill({path:f})
 return r.abort()
})
await p.addInitScript(()=>{
 window.canvasWords=new Set
 for(const key of ['fillText','strokeText']){
 const fn=CanvasRenderingContext2D.prototype[key]
 CanvasRenderingContext2D.prototype[key]=function(text,...args){if(/[ぁ-ヶ一-龯]/.test(text))window.canvasWords.add(String(text));return fn.call(this,text,...args)}
 }
})
p.on('pageerror',e=>errors.push([p.url(),e.message.slice(0,120)]))
for(const site of process.argv.slice(2)){
 root=path.resolve(site+'/.vitepress/dist')
 let results=report[site]={}
 for(const [file] of JSON.parse(fs.readFileSync(path.join(root,'en/search.json'),'utf8'))){
  if(file==='/en/tools/layered'&&!fs.readFileSync(path.join(root,'en/tools/layered.html'),'utf8').includes('url=https://ai.bussei.jp/en/layered'))throw Error('Bad redirect')
  await p.goto('http://localhost:38845'+file,{waitUntil:'domcontentloaded',timeout:25000})
  await p.waitForTimeout(410)
  results[file]=await p.evaluate(()=>{
   const walk=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT)
   const res={visible:new Set,hidden:new Set,attributes:new Set,canvas:window.canvasWords,code:new Set}
   const ja=/[ぁ-ヶ一-龯]/
   if(ja.test(document.title))res.attributes.add(document.title)
   while(walk.nextNode()){
    const n=walk.currentNode,el=n.parentElement
    if(!el||el.closest('script,style,template,.word-index dl[lang=ja],.paper-index a[lang=ja],.paper-index div[lang=ja]')||!ja.test(n.nodeValue))continue
    res[el.closest('code,pre')?'code':(el.getClientRects().length||el.closest('select'))?'visible':'hidden'].add(n.nodeValue.trim())
   }
   for(const el of document.querySelectorAll('[aria-label],[title],[placeholder],[alt],meta[content]')){
    for(const key of ['aria-label','title','placeholder','alt','content']){
     const v=el.getAttribute(key)
     if(v&&ja.test(v)&&!el.closest('.bussei-language'))res.attributes.add(v)
    }
   }
   return Object.fromEntries(Object.entries(res).map(([k,s])=>[k,[...s]]))
  })
 }
 // Code examples can deliberately contain Japanese input. Keep the source intact.
 const problems=Object.fromEntries(Object.entries(results).filter(([,r])=>Object.entries(r).some(([key,list])=>key!=='code'&&list.length)))
 const assets=path.join(root,'en/assets')
 for(const file of fs.existsSync(assets)?fs.readdirSync(assets).filter(f=>f.endsWith('.svg')):[]){
   await p.goto('http://localhost:38845/en/assets/'+file)
   const collisions=await p.evaluate(async()=>{
     await document.fonts.ready
     const bounds=document.documentElement.getBoundingClientRect(),boxes=[],issues=[]
     for(const text of document.querySelectorAll('text')){
       const box=text.getBoundingClientRect()
       if(!box.width||!box.height)continue
       const label=text.textContent
       if(/[ぁ-ヶ一-龯]/.test(label)||box.left<bounds.left-1||box.top<bounds.top-1||box.right>bounds.right+1||box.bottom>bounds.bottom+1)issues.push(label)
       for(const prior of boxes){
         const dx=Math.min(prior.box.right,box.right)-Math.max(prior.box.left,box.left)
         const dy=Math.min(prior.box.bottom,box.bottom)-Math.max(prior.box.top,box.top)
         if(dx>1&&dy>1)issues.push([label,prior.label])
       }
       boxes.push({box,label})
     }
     return issues
   })
   if(collisions.length)errors.push([file,collisions])
 }
 const file=path.join(out,site.split('/')[0]+'.json')
 fs.writeFileSync(file,JSON.stringify(problems,null,2))
 if(Object.keys(problems).length){console.error(file);process.exitCode=1}
 console.log(site,Object.keys(results).length,Object.fromEntries(Object.keys(Object.values(results)[0]).map(k=>[k,new Set(Object.values(results).flatMap(row=>row[k])).size])))
}
if(errors.length){console.error(errors.slice(0,5));process.exitCode=1}
}finally{await b.close()}
})()