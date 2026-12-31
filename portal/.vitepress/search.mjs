import { llmPages } from './llm-pages.mjs'
import {readFileSync,existsSync} from 'node:fs'
import {resolve} from 'node:path'
import {createIndex,close} from 'pagefind'
const read=file=>JSON.parse(readFileSync(file,'utf8'))
export async function indexSites(site){
 const {index,errors}=await createIndex()
 if(!index)throw Error(errors.join('\n'))
 try{
  let count=0
  for(const host of ['features','review','notes','tools','ai']){
   const files=['.vitepress/cache/federated/'+host+'.json','../../'+host+'-bussei/.vitepress/dist/search-content.json'].filter(existsSync)
   if(!files.length){console.warn('Title search only: '+host);continue}
   const catalog=new Map(read('src/public/search-index.json')[host].map(([path,ja,en])=>[path,{ja,en}]))
   // A cached excerpt may predate a renamed page. Only index matching editions.
   for(const file of files)for(const [path,lang,title,content] of read(file)){
    const entry=catalog.get(path)
    if(!['en','ja'].includes(lang)||!title||!content||entry?.[lang]!==title)continue
    delete entry[lang]
    const url='https://'+host+'.bussei.jp'+(lang==='en'?'/en':'')+path
    const body=content.startsWith(title)?content.slice(title.length).trimStart():content
    const result=await index.addCustomRecord({url,language:lang,content:title+' '+body,meta:{title,host,path}})
    if(result.errors?.length)throw Error(result.errors.join('\n'))
    count++
   }
  }
  for(const page of llmPages)for(const language of ['ja','en']){
   const [title,body]=page[language]
   const url='https://llm.bussei.jp'+(language==='en'?'/en':'')+page.path
   const result=await index.addCustomRecord({url,language,content:title+' '+body,meta:{title,host:'llm',path:page.path}})
   if(result.errors?.length)throw Error(result.errors.join('\n'))
   count++
  }
  if(count){
   const result=await index.writeFiles({outputPath:resolve(site.outDir,'pagefind')})
   if(result.errors?.length)throw Error(result.errors.join('\n'))
  }
  console.log('Pagefind records:',count)
 }finally{await index.deleteIndex();await close()}
}
