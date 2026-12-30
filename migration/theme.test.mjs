import {fileURLToPath} from 'node:url'
import {syncLLM} from './llm-site.mjs'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {existsSync,readFileSync} from 'node:fs'

// Run in the multi-repository checkout. A standalone portal checkout has no siblings.
const path = name => new URL(name, import.meta.url)
const read = file => readFileSync(file,'utf8').replace(/\r\n/g,'\n')
const portal = path('../portal/.vitepress/theme/')
const separateControls = /\.(?:bussei-strip|bussei-language|bussei-controls|page-scroll|ask-site)\b/
test('shared navigation stays independent of English content styles', ()=>{
  for(const file of [path('english/english.css'),new URL('english/english.css',portal)]){
    assert.doesNotMatch(read(file),separateControls)
  }
})
for(const site of ['review','notes','tools','ai']){
  const theme = path('../../'+site+'-bussei/.vitepress/theme/')
  test(site+' shares the portal navigation and page controls', {skip:!existsSync(theme)}, ()=>{
    assert.doesNotMatch(read(new URL('english/english.css',theme)),separateControls)
    for(const name of ['brand.css','Bussei.vue','components/PageScroll.vue']){
      assert.ok(read(new URL(name,theme))===read(new URL(name,portal)),
        site+' differs in '+name+'. Compare with node migration/sync.mjs from bussei.')
    }
  })
  test(site+' renders breadcrumbs above its content layouts', {skip:!existsSync(theme)}, ()=>{
    const layout = read(new URL('index.ts',theme))
    const slots = ['doc-before']
    if(site==='tools' || site==='ai') slots.push('page-top')
    for(const slot of slots) assert.ok(layout.includes(`'${slot}': () => h(Bussei, {area:'trail'})`))
  })
}

const notes = path('../../notes-bussei/')
test('Notes article links lead back to the field and existing topic headings', {skip:!existsSync(notes)}, async ()=>{
  const {readCatalog} = await import(new URL('.vitepress/theme/catalog.mjs', notes))
  const index = new URL('src/index.md',notes)
  const catalog = readCatalog(index)
  const summaries = new Set([...read(index).matchAll(/<summary id="([^"]+)">/g)].map(m=>'/#'+m[1]))
  for(const {link,field} of catalog.articles.values()){
    const [section,topic] = catalog.parents.get(link)
    assert.deepEqual(section,catalog.nav.find(s=>s.text===field),link)
    if(topic) assert.ok(summaries.has(topic.link),link)
  }
})

test('only Data & AI uses the shared launcher and panel', ()=>{
  const controls = read(new URL('components/PageScroll.vue',portal))
  assert.match(controls,/const canAsk = computed\(\(\) => theme\.value\.siteTitle === 'Data & AI' && !props\.widget\)/)
  assert.match(controls,/<a v-if="canAsk" [^>]*class="ask-site"/)
  assert.match(controls,/<section v-if="canAsk && mounted" [^>]*class="bussei-mini"/)
})
const adapter = path('../../tools-bussei/.vitepress/theme/components/manage-chat.mjs')
test('Tools exposes its calculator chat to the shared controls stylesheet', {skip:!existsSync(adapter)}, async t=>{
  const {manageChat} = await import(adapter.href)
  const parts = new Map(['.launch','.launch .icon','.panel'].map(key=>[key,{part:new Set()}]))
  const shadowRoot = Object.assign(new EventTarget(),{querySelector:key=>parts.get(key)})
  const doc = Object.assign(new EventTarget(),{
    querySelector(key){
      assert.equal(key,'#bussei-chat:not([data-inline])')
      return {shadowRoot}
    }
  })
  t.after(()=>{delete globalThis.document;delete globalThis.window})
  globalThis.document = doc
  globalThis.window = new EventTarget()
  const dispose = manageChat()
  try {
    const css = read(new URL('brand.css',portal))
    for(const [key,name] of [['.launch','ask-site'],['.launch .icon','ask-icon'],['.panel','ask-panel']]){
      assert.ok(parts.get(key).part.has(name))
      assert.ok(css.includes('#bussei-chat::part('+name+')'))
    }
  } finally { dispose() }
})

test('header colors match the accent of each destination', () => {
  const css = read(new URL('brand.css',portal))
  const accents = {
    '': '../portal/.vitepress/theme/accent.css',
    features: '../../features-bussei/style.css',
    ...Object.fromEntries(['review','notes','tools','ai'].map(site =>
      [site, '../../'+site+'-bussei/.vitepress/theme/accent.css'])),
    llm: '../../llm-bussei/site/site.css',
    jobs: '../../jobs-bussei/style.css',
    statics: '../../statics-bussei/web/style.css'
  }
  for(const [site,file] of Object.entries(accents)){
    if(!existsSync(path(file))) continue
    const url = 'https://'+(site ? site+'.' : '')+'bussei.jp/'
    const accent = read(path(file)).match(/--accent:\s*(#[0-9a-f]{6})/i)?.[1]
    const rule = css.split('.bussei-strip a[href^="'+url+'"]')[1]?.split('}')[0]
    assert.ok(accent && rule?.toLowerCase().includes(accent.toLowerCase()), url)
  }
})

test('only the current and hovered site links use the accent, without underlines', () => {
  const css = read(new URL('brand.css',portal))
  const header = css.slice(css.indexOf('.bussei-strip {'),css.indexOf('.bussei-trail {'))
  assert.match(header,/color:\s*#000;\s*text-decoration:\s*none;/)
  for(const selector of ['.bussei-strip > div > a','#bussei-menu > a']){
    assert.ok(header.includes(selector+':is(:hover,:focus-visible,[aria-current="page"])'))
  }
  for(const rule of css.matchAll(/(?:\.bussei-strip|#bussei-menu)[^{}]*> a[^{}]*\{([^{}]*)\}/g)){
    assert.doesNotMatch(rule[1],/text-decoration:\s*underline|linear-gradient\(currentColor/)
  }
})

test('local styles do not replace destination colors with a single hover color', () => {
  for(const file of [new URL('accent.css',portal),path('../../features-bussei/style.css')]){
    if(existsSync(file)) assert.doesNotMatch(read(file), /(?:\.bussei-strip|#bussei-menu)[^{}]*:hover[^{}]*\{[^{}]*\bcolor\s*:/)
  }
})

for(const file of ['features-bussei/shared/brand.css','jobs-bussei/shared/brand.css','statics-bussei/web/brand.css']){
  const css=path('../../'+file)
  test(file+' matches the Review hero layout',{skip:!existsSync(css)},()=>{
    assert.equal(read(css),read(new URL('brand.css',portal)))
  })
}

const llm = path('../../llm-bussei/site/')
test('LLM uses current navigation styles without floating question links', {skip:!existsSync(llm)}, ()=>{
  assert.deepEqual(syncLLM(fileURLToPath(llm)), [], 'Run node migration/sync.mjs --write')
  for(const prefix of ['','en/'])for(const page of ['','faq/']){
    const html = read(new URL(prefix+page+'index.html',llm))
    const nav = html.match(/<nav class="bussei-strip"[^>]*>(.*?)<\/nav>/s)?.[1]
    const links = [...nav.matchAll(/<a href="([^"]+)"/g)].slice(0,9).map(match=>match[1])
    const home='https://bussei.jp/'+prefix
    assert.deepEqual(links,[home,...['features','review','notes','tools','ai','llm','jobs','statics'].map(sub=>'https://'+sub+'.bussei.jp/'+prefix)])
    assert.match(nav,/popovertarget="bussei-menu"/)
    const controls = html.match(/<div class="page-scroll"[^>]*>(.*?)<\/div>/s)?.[1]
    assert.deepEqual([...controls.matchAll(/<button [^>]*id="([^"]+)"/g)].map(m=>m[1]),['up','down'])
    assert.doesNotMatch(controls,/ask-site/)
    if(!page)assert.match(html,/id="ask"/)
  }
})

test('Jobs has no floating question link', {skip:!existsSync(path('../../jobs-bussei/build.mjs'))}, ()=>{
  assert.doesNotMatch(read(path('../../jobs-bussei/build.mjs')),/class="ask-site"/)
})
