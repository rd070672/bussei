import {readFileSync,writeFileSync} from 'node:fs'
for(const file of ['Bussei.vue','brand.css','analytics.mjs']){
  const source=readFileSync('portal/.vitepress/theme/'+file)
  for(const site of ['notes','review','tools','ai']){
    const path='../'+site+'-bussei/.vitepress/theme/'+file
    if(!readFileSync(path).equals(source)){
      console.log(path)
      if(process.argv.includes('--write')) writeFileSync(path,source)
    }
  }
}
