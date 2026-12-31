<script setup>
import { llmPages } from '../llm-pages.mjs'
import { computed, ref, onMounted, watch } from 'vue'
const en = ref(typeof document!=='undefined'&&document.documentElement.lang==='en')
const query = ref('')
const rows = ref(null)
const failed = ref(false)
const limit = ref(10)
const sites = {features:'Features', review:'Review', notes:'Notes', tools:'Tools', ai:'Data & AI', llm:'LLM'}
onMounted(() => { en.value = document.documentElement.lang === 'en' })
const normalize = text => text.normalize('NFKC').toLowerCase().replace(/[–—−]/g,'-')
let loading
async function load() {
  if (rows.value || loading) return
  failed.value = false
  try {
    loading = fetch(en.value?'/en/search-index.json':'/search-index.json')
    const response = await loading
    if (!response.ok) throw Error('index')
    rows.value = await response.json()
  } catch { failed.value = true }
  finally { loading = null }
}
const titles = computed(() => {
  const words = normalize(query.value.trim()).split(/\s+/)
  if (!words[0]) return []
  return Object.entries({ ...rows.value, llm:llmPages.map(p=>[p.path,p.ja[0],p.en[0]]) }).flatMap(([host, pages]) =>
    pages.flatMap(([path, ja, english, label]) => {
      const title = en.value ? label || english || 'Article in Japanese' : ja
      const text = normalize([sites[host], ja, english, label, path].join(' '))
      if (!words.every(w => text.includes(w))) return []
      const url = 'https://' + host + '.bussei.jp' + (en.value && english ? '/en' : '') + path
      return [{title,url,site:sites[host],jp:en.value && !english,rank:words.every(w=>normalize(title).includes(w))?0:1}]
    })).sort((a,b)=>a.rank-b.rank || Number(a.jp)-Number(b.jp) || a.title.length-b.title.length)
})
const hits=ref([]), searching=ref(false), titleOnly=ref(false), remaining=ref(0)
let library, sequence=0
watch([query,limit],([value],_,cleanup)=>{
  const id=++sequence
  hits.value=[]
  remaining.value=0
  searching.value=!!value.trim()
  if(!searching.value)return
  const timer=setTimeout(async()=>{
    try{
      const src='/pagefind/pagefind.js'
      const finder=await (library??=import(/* @vite-ignore */ src))
      const found=await finder.search(value.trim())
      const docs=await Promise.all(found.results.slice(0,limit.value+titles.value.length).map(x=>x.data()))
      if(id!==sequence)return
      remaining.value=found.results.length-docs.length
      hits.value=docs.flatMap(({meta,excerpt})=>{
        if(!Object.hasOwn(sites,meta.host)||!/^\/[\w./-]+$/.test(meta.path))return []
        const url='https://'+meta.host+'.bussei.jp'+(en.value?'/en':'')+meta.path
        if(en.value&&/[ぁ-ヿ一-龥]/.test(meta.title+excerpt))return []
        let summary=excerpt.replace(/<[^>]+>/g,'').trim()
        while(meta.title&&summary.startsWith(meta.title))summary=summary.slice(meta.title.length).trimStart()
        return [{url,site:sites[meta.host],title:meta.title,excerpt:summary}]
      })
      titleOnly.value=false
    }catch{if(id===sequence){library=null;titleOnly.value=true}}
    finally{if(id===sequence)searching.value=false}
  },200)
  cleanup(()=>clearTimeout(timer))
})
const matches=computed(()=>{
  const map=new Map(titles.value.map(item=>[item.url,item]))
  for(const hit of hits.value)map.set(hit.url,{...hit,...map.get(hit.url)})
  return [...map.values()]
})
</script>

<template>
  <section class="site-search" role="search" translate="no">
    <label for="site-query">{{ en ? 'Search across sites' : 'サイト横断検索' }}</label>
    <input id="site-query" type="search" autocomplete="off" v-model="query"
           :placeholder="en ? 'Search titles and full text, e.g. XAFS' : 'タイトル・本文を検索　例：磁化、XAFS'"
           @input="limit=10; load()" @focus="load" @keydown.esc="query=''">
    <div v-if="query.trim()" class="results">
      <small v-if="titleOnly">{{ en?"Title search only":"タイトル検索のみ利用できます" }}</small>
      <div role="status">
        <button v-if="failed" @click="load">{{ en?'Search unavailable. Try again':'検索を再試行' }}</button>
        <span v-else-if="!rows || searching">{{ en?'Loading…':'読み込み中…' }}</span>
        <span v-else>{{ en ? (remaining ? 'At least ' : '') + matches.length + (matches.length===1?' result':' results') : matches.length + (remaining ? ' 件以上':' 件') }}</span>
      </div>
      <a v-for="result in matches.slice(0,limit)" :key="result.url" :href="result.url">
        <strong>{{ result.site }}{{ result.jp?' · JP':'' }}</strong>
        <span>{{ result.title }}<small v-if="result.excerpt">{{ result.excerpt }}</small></span>
      </a>
      <button v-if="matches.length>limit || remaining" @click="limit+=20">{{ en?'Show more':'さらに表示' }}</button>
    </div>
  </section>
</template>

<style scoped>
.site-search {margin:22px 0 10px;display:grid;grid-template-columns:auto minmax(0,1fr);gap:10px 20px;align-items:center}
label {font-size:15px;font-weight:650}
input {width:100%;padding:10px 16px;font:inherit;font-size:16px;line-height:1.5;background:var(--vp-c-bg-soft);border:1px solid var(--vp-c-divider);border-radius:8px}
input:focus-visible {outline:2px solid var(--vp-c-brand-1)}
.results {grid-column:1/-1;line-height:1.6}
.results a {display:grid;grid-template-columns:110px 1fr;gap:10px;padding:10px 0;border-top:1px solid var(--vp-c-divider);overflow-wrap:anywhere}
.results strong, .results button {color:var(--vp-c-brand-1)}
.results a:hover span {text-decoration:underline}
@media(max-width:660px){.site-search,.results a{grid-template-columns:minmax(0,1fr);gap:4px}input::placeholder{font-size:13px}}
.results small{display:block;line-height:1.5;font-weight:400;color:var(--vp-c-text-2);margin-top:3px;overflow-wrap:anywhere}
</style>
