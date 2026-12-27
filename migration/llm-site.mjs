import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { createHash } from 'node:crypto'
import assert from 'node:assert/strict'

// The standalone site consumes the same navigation CSS without a VitePress build.
const read = path => readFileSync(path,'utf8').replace(/\r\n/g,'\n')
const theme = name => read(new URL('../portal/.vitepress/theme/'+name,import.meta.url))
export function portalCSS(){
  const language = theme('english/english.css')
  const start = language.indexOf('.bussei-strip > div > a:first-child')
  const end = language.indexOf('html[lang=en] .directory .how')
  assert(start > 0 && end > start, '英語版のナビゲーションCSSを確認してください。')
  // Keep language controls and the logo separator. brand.css owns link sizes and gaps.
  const nav = language.slice(0,language.indexOf('html[lang=en]')) +
    language.slice(start,end).replace(/^ *\.bussei-strip > div(?: > a(?::first-child)?)? \{.*\}\n/gm,'')
  return [theme('brand.css'),nav,theme('accent.css').replaceAll('/images/home-mobile.webp','/llm-small.webp')]
    .join('\n').replace(/[ \t]+$/gm,'').trimEnd()+'\n'
}

export function syncLLM(folder,{write=false,jaOnly=false}={}){
  const changes = []
  const update = (name,text) => {
    const file = join(folder,name)
    if (read(file) === text) return
    changes.push(name)
    if (write) writeFileSync(file,text)
  }
  const styles = {'portal.css':portalCSS(),'site.css':read(join(folder,'site.css'))}
  update('portal.css',styles['portal.css'])
  const scriptKey=createHash('sha256').update(read(join(folder,'site.js'))).digest('hex').slice(0,12)
  for(const prefix of jaOnly ? [''] : ['','en/']){
    for(const page of ['index.html','faq/index.html']){
      const name = prefix+page
      let html = read(join(folder,name))
      for(const [file,css] of Object.entries(styles)){
        const key = createHash('sha256').update(css).digest('hex').slice(0,12)
        const href = new RegExp('href="/'+file.replace('.','\\.')+'(?:\\?[^"]*)?"')
        assert(href.test(html),name+' に '+file+' がありません。')
        html = html.replace(href,'href="/'+file+'?v='+key+'"')
      }
      html=html.replace(/src="\/site\.js(?:\?[^"]*)?"/,'src="/site.js?v='+scriptKey+'"')
      update(name,html)
    }
  }
  return changes
}
