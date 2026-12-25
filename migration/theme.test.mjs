import {test} from 'node:test'
import assert from 'node:assert/strict'
import {existsSync,readFileSync} from 'node:fs'

// Run in the multi-repository checkout. A standalone portal checkout has no siblings.
const path = name => new URL(name, import.meta.url)
const read = file => readFileSync(file,'utf8').replace(/\r\n/g,'\n')
const portal = path('../portal/.vitepress/theme/')
for(const site of ['review','notes','tools','ai']){
  const theme = path('../../'+site+'-bussei/.vitepress/theme/')
  test(site+' shares the portal navigation and page controls', {skip:!existsSync(theme)}, ()=>{
    for(const name of ['brand.css','Bussei.vue','components/PageScroll.vue']){
      assert.ok(read(new URL(name,theme))===read(new URL(name,portal)),
        site+' differs in '+name+'. Compare with node migration/sync.mjs from bussei.')
    }
  })
}

const llm = path('../../llm-bussei/site/')
test('LLM uses current navigation styles and working localized question links', {skip:!existsSync(llm)}, ()=>{
  const css = read(new URL('brand.css',portal)).replace(/[ \t]+$/gm,'').trimEnd()
  assert.ok(read(new URL('portal.css',llm)).startsWith(css),'Regenerate the LLM portal stylesheet.')
  for(const prefix of ['','en/'])for(const page of ['','faq/']){
    const html = read(new URL(prefix+page+'index.html',llm))
    const nav = html.match(/<nav class="bussei-strip"[^>]*>(.*?)<\/nav>/s)?.[1]
    const links = [...nav.matchAll(/<a href="([^"]+)"/g)].slice(0,6).map(match=>match[1])
    assert.deepEqual(links,['','review.','notes.','tools.','ai.','llm.'].map(sub=>'https://'+sub+'bussei.jp/'+prefix))
    const controls = html.match(/<div class="page-scroll"[^>]*>(.*?)<\/div>/s)?.[1]
    assert.deepEqual([...controls.matchAll(/<button [^>]*id="([^"]+)"/g)].map(m=>m[1]),['up','down'])
    assert.equal(controls.match(/class="ask-site" href="([^"]+)"/)?.[1],(page?'/'+prefix:'')+'#ask')
    if(!page)assert.match(html,/id="ask"/)
  }
})
