<script setup>
import {ref,computed,onMounted,onBeforeUnmount,nextTick,watch} from 'vue'
import {useRoute} from 'vitepress'
import articleTerms from './glossary.json'
import articles from './articles.mjs'
import {alphabet,letterIndex,withBasics} from './glossary-index.mjs'
const props=defineProps({list:Boolean,definitions:Object})
const terms=props.list?withBasics(articleTerms):articleTerms
const review='https://review.bussei.jp'
const translated=new Set(articles[review])
const hasReview=path=>en.value&&translated.has('/'+path)
const route=useRoute()
const showJapanese=ref(false)
const en=ref(typeof document!=='undefined'&&document.documentElement.lang==='en'),query=ref(''),active=ref(null),panel=ref(null)
const ordered=computed(()=>en.value?[...terms].sort((a,b)=>a[1].localeCompare(b[1],'en')):terms)
const filtered=computed(()=>{
 const q=query.value.trim().toLowerCase()
 return ordered.value.filter(([ja,english])=>ja.toLowerCase().includes(q)||english.toLowerCase().includes(q))
})
const letters=computed(()=>letterIndex(filtered.value))
let anchor
function dismiss(){active.value=null;anchor=null}
function show(e){
 const mark=e.target?.closest?.('button.term-hint')
 if(!mark)return
 anchor=mark
 active.value=terms[Number(mark.dataset.term)]
 nextTick(()=>{
  if(!panel.value||!anchor)return
  const box=anchor.getBoundingClientRect(),hint=panel.value
  hint.style.left=Math.max(10,Math.min(box.left,innerWidth-hint.offsetWidth-10))+'px'
  hint.style.top=(box.bottom+hint.offsetHeight+12<innerHeight?box.bottom+6:Math.max(8,box.top-hint.offsetHeight-6))+'px'
 })
}
function leave(e){
 if(e.target===anchor&&(e.type==='focusout'||(e.pointerType==='mouse'&&document.activeElement!==anchor)))dismiss()
}
function reposition(){
 if(!anchor)return
 const rect=anchor.getBoundingClientRect()
 if(rect.bottom<0||rect.top>innerHeight)dismiss()
 else show({target:anchor})
}
function key(e){if(e.key==='Escape')dismiss()}
function click(e){if(e.target===anchor)return;if(e.target?.classList?.contains('term-hint'))show(e);else dismiss()}
function decorate(){
 dismiss()
 const doc=document.querySelector('main .vp-doc')||document.querySelector('main.vp-doc')
 if(!doc||en.value||doc.querySelector('.term-hint,.word-index'))return
 const used=new Set()
 for(const p of doc.querySelectorAll('p')){
  if(p.closest('aside,nav,details,.related-card,.custom-block,form,figure'))continue
  for(const node of [...p.childNodes]){
   if(node.nodeType!==3)continue
   const i=terms.findIndex(([word])=>word.length>=3&&!used.has(word)&&node.data.includes(word))
   if(i<0)continue
   const word=terms[i][0],pos=node.data.indexOf(word)
   const hint=document.createElement('button')
   hint.type='button';hint.className='term-hint';hint.dataset.term=i
   hint.textContent=word;hint.setAttribute('aria-label',word+'・'+terms[i][1]+'。'+terms[i][2])
   node.replaceWith(node.data.slice(0,pos),hint,node.data.slice(pos+word.length))
   used.add(word)
   if(used.size>=9)return
   break
  }
 }
}
const events={pointerover:show,focusin:show,focusout:leave,pointerout:leave,click,keydown:key,scroll:reposition}
onMounted(()=>{
 en.value=document.documentElement.lang==='en'
 if(props.list||en.value)return
 nextTick(decorate)
 for(const [k,f] of Object.entries(events))document.addEventListener(k,f,true)
})
watch(()=>route.path,()=>{if(!props.list)nextTick(decorate)},{flush:'post'})
onBeforeUnmount(()=>{for(const [k,f] of Object.entries(events))document.removeEventListener(k,f,true)})
</script>
<template>
 <section v-if="list" class="word-index" translate="no">
  <nav v-if="en" class="word-letters" aria-label="Jump to a letter">
   <a v-for="letter in alphabet" :key="letter" :href="letters.links.get(letter)"
      :aria-disabled="letters.links.has(letter)?undefined:'true'">{{ letter }}</a>
  </nav>
  <input type="search" v-model="query" :placeholder="en?'Find a term in English or Japanese':'日本語・英語で用語を検索'" :aria-label="en?'Search terms':'用語を検索'">
  <label v-if="en"><input type="checkbox" v-model="showJapanese"> Show Japanese terms</label>
  <p role="status">{{ filtered.length }} {{ en?(filtered.length===1?'term':'terms'):'語' }}</p>
  <dl><div v-for="([term,english,note,path,definition],i) in filtered" :key="term">
    <dt :id="en?letters.ids[i]:undefined">{{ en?english:term }} <span v-if="!en||showJapanese" :lang="en?'ja':'en'">{{ en?term:english }}</span></dt>
    <dd><span v-if="en&&(definition||definitions?.[term])">{{ definition||definitions[term] }}</span><span v-else lang="ja">{{ note }}</span>
      <a v-if="path==='about#bussei'" :href="en?'/en/about#bussei':'/about#bussei'">{{ en?'See examples':'具体例を読む' }} →</a>
      <a v-else-if="path==='llm/faq/'" :href="en?'https://llm.bussei.jp/en/faq/':'https://llm.bussei.jp/faq/'">Bussei LLM FAQ →</a>
      <a v-else :href="review+(hasReview(path)?'/en/':'/')+path">{{ en?(hasReview(path)?'Read the review':'Read the review (JP)'):'出典記事' }} →</a>
    </dd>
  </div></dl>
 </section>
 <Teleport v-else-if="active" to="body"><aside class="term-definition" ref="panel" role="tooltip">
  <b>{{ active[0] }} · {{ active[1] }}</b><br>{{ active[2] }}
 </aside></Teleport>
</template>
<style>
.vp-doc .term-hint{border-bottom:1px dotted var(--vp-c-brand-1);font:inherit;line-height:inherit;display:inline;cursor:help;white-space:normal;overflow-wrap:anywhere;color:inherit;text-align:inherit}
.term-definition{position:fixed;z-index:200;background:var(--vp-c-bg);border:1px solid var(--vp-c-divider);box-shadow:var(--vp-shadow-3);width:min(345px,calc(100vw - 20px));padding:14px;border-radius:9px;font-size:14px;line-height:1.7;pointer-events:none;text-align:left;color:var(--vp-c-text-1)}
.word-index{padding-top:14px;container-type:inline-size}
.word-letters{display:grid;grid-template-columns:repeat(26,minmax(0,1fr));margin-bottom:16px;padding:4px;border-radius:7px;background:var(--vp-c-bg-soft)}
.vp-doc .word-letters a{display:grid;place-items:center;min-height:34px;border-radius:5px;font-size:14px;font-weight:600;color:var(--vp-c-brand-1);text-decoration:none}
.vp-doc .word-letters a[href]:is(:hover,:focus-visible){background:var(--vp-c-brand-1);color:var(--vp-c-bg)}
.vp-doc .word-letters a[aria-disabled]{color:var(--vp-c-text-3);cursor:default}
.word-index dt[id]:target{color:var(--vp-c-brand-1)}
@container (max-width:640px){.word-letters{grid-template-columns:repeat(13,minmax(0,1fr))}}
@container (max-width:319px){.word-letters{grid-template-columns:repeat(9,minmax(0,1fr))}}
.word-index label{display:flex;align-items:center;gap:.5rem;margin-top:.7rem;font-size:14px;cursor:pointer}
.word-index input[type=search]{width:100%;border:1px solid var(--vp-c-divider);border-radius:7px;padding:12px}
.word-index dt{display:flex;align-items:baseline;flex-wrap:wrap;gap:2px 10px;font-weight:650;overflow-wrap:anywhere}.word-index dt span{color:var(--vp-c-brand-1)}
.word-index dd a{display:inline-block;margin-inline-start:.4em}
.word-index dl div{border-top:1px solid var(--vp-c-divider);padding:16px 0}
.word-index dd{margin:6px 0;font-size:15px}
@media print{.term-hint{border:none!important}.term-definition{display:none}}
</style>
