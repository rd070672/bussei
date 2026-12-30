import {syncLLM} from './llm-site.mjs'
import {existsSync,readFileSync,writeFileSync} from 'node:fs'
for(const file of ['Bussei.vue','brand.css','analytics.mjs','components/PageScroll.vue']){
  const source=readFileSync('portal/.vitepress/theme/'+file)
  for(const site of ['notes','review','tools','ai']){
    const path='../'+site+'-bussei/.vitepress/theme/'+file
    if(readFileSync(path,'utf8').replace(/\r\n/g,'\n')!==source.toString().replace(/\r\n/g,'\n')){
      console.log(path)
      if(process.argv.includes('--write')) writeFileSync(path,source)
    }
  }
}
const brand=readFileSync('portal/.vitepress/theme/brand.css','utf8')
for(const path of ['../features-bussei/shared/brand.css','../jobs-bussei/shared/brand.css','../statics-bussei/web/brand.css']){
  if(!existsSync(path)||readFileSync(path,'utf8').replaceAll('\r\n','\n')===brand.replaceAll('\r\n','\n'))continue
  console.log(path)
  if(process.argv.includes('--write'))writeFileSync(path,brand)
}
const llm='../llm-bussei/site'
if(existsSync(llm)){
  for(const file of syncLLM(llm,{write:process.argv.includes('--write')})) console.log(llm+'/'+file)
}
