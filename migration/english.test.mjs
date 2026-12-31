import {test} from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import {mergeEnglish} from '../portal/.vitepress/theme/english/preserve.mjs'
import {titleLabels} from '../portal/.vitepress/theme/english/titles.mjs'
import {makeEnglish,configureArticles,localizeLink} from './english/words.mjs'
const labels=JSON.parse(fs.readFileSync(new URL('./english/labels.json',import.meta.url)))
test('English digests resolve short headings by site and path without inventing an English edition',()=>{
 const index={
   notes:[['/calc/berry','ベリー位相とトポロジカル応答の計算','']],
   tools:[['/calc/berry','計算ツール','Berry phase calculator'],['/tools/md','分子動力学シミュレーション','Molecular dynamics simulation']]
 }
 const feeds={
   notes:[{path:'/calc/berry',title:'ベリー位相とトポロジカル応答'}],
   tools:[{path:'/calc/berry/#start',title:'計算する'},{path:'/tools/md',title:'分子動力学シミュレーション'}]
 }
 const reviewed={'ベリー位相とトポロジカル応答の計算':'Calculating Berry phases and topological responses'}
 const en=makeEnglish(titleLabels(index,feeds,reviewed,{}))
 assert.equal(en(feeds.notes[0].title),reviewed[index.notes[0][1]])
 assert.equal(en(feeds.tools[0].title),'Berry phase calculator')
 assert.equal(en(feeds.tools[1].title),'Molecular dynamics simulation')
 assert.equal(index.notes[0][2],'')
})
test('dynamic labels preserve values',()=>{
 const en=makeEnglish(labels)
 assert.equal(en('表示中の1,081件をCSVで保存'),'Export 1,081 rows as CSV')
 assert.equal(en('Fe の第1近接に Si がある確率 19.767%'),'P(Si | Fe, shell 1) = 19.767%')
 assert.equal(en('1位'),'#1')
 assert.equal(en('投稿日：2026-12-16'),'Submitted 2026-12-16')
 assert.equal(en('2026年12月20日 8:15 集計（日本時間）'),'Updated Dec 20, 2026 at 8:15 JST')
 assert.equal(en('Notes | Bussei.jp では'),'On Bussei Notes,')
 for(const translation of Object.values(labels))assert.doesNotMatch(translation,/[ぁ-ヶ一-龯]/)
})
test('missing translations stay linked to Japanese originals',()=>{
 const host='https://notes.bussei.jp'
 configureArticles({[host]:['/sys/one']},host)
 assert.equal(localizeLink('/sys/one#fig'),'/en/sys/one#fig')
 assert.equal(localizeLink('/sys/two?plot=1'),'/sys/two?plot=1')
})
function fixture(t){
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'bussei-en-test-'))
 t.after(()=>fs.rmSync(root,{recursive:true,force:true}))
 for(const key of ['old','new']){
   const folder=path.join(root,key)
   fs.mkdirSync(path.join(folder,'en/sys'),{recursive:true})
   fs.mkdirSync(path.join(folder,'assets'))
   fs.writeFileSync(path.join(folder,'index.html'),key+' Japanese')
   fs.writeFileSync(path.join(folder,'assets',key+'.js'),key)
   fs.writeFileSync(path.join(folder,'en/search.json'),JSON.stringify(['/en/','/en/sys/a','/en/sys/b'].map(u=>[u,key,''])))
   for(const f of ['index','sys/a','sys/b'])fs.writeFileSync(path.join(folder,'en',f+'.html'),key)
 }
 return {dest:path.join(root,'new'),old:path.join(root,'old'),read:f=>fs.readFileSync(path.join(root,'new',f),'utf8')}
}
test('Japanese only keeps the prior HTML, English search and both bundles',t=>{
 const {dest,old,read}=fixture(t)
 fs.writeFileSync(path.join(dest,'en/sys/c.html'),'untranslated')
 mergeEnglish(dest,old)
 assert.equal(read('index.html'),'new Japanese')
 assert.equal(read('en/index.html'),'old')
 assert.equal(read('en/sys/a.html'),'old')
 assert.equal(read('assets/old.js'),'old')
 assert.equal(read('assets/new.js'),'new')
 assert.ok(!fs.existsSync(path.join(dest,'en/sys/c.html')))
 assert.equal(JSON.parse(read('en/search.json'))[1][1],'old')
})
test('partial release updates just the selected article and the index',t=>{
 const {dest,old,read}=fixture(t)
 mergeEnglish(dest,old,['/sys/a'])
 assert.equal(read('en/index.html'),'new')
 assert.equal(read('en/sys/a.html'),'new')
 assert.equal(read('en/sys/b.html'),'old')
 assert.deepEqual(JSON.parse(read('en/search.json')).map(row=>row[1]),['new','new','old'])
})

import {editBlocks,localizeDiagram,localizeMathLabels,checkEnglish} from '../portal/.vitepress/theme/english/build.mjs'
test('paragraph editing keeps equations, code and actual link destinations',()=>{
 const eq='<mjx-container><svg>1</svg></mjx-container>'
 const input='<li><p>式'+eq+'は<a href="/a">資料</a>の<code>m</code>。</p></li>'
 const key='式$は[資料]の~。'
 const blocks=[],matched=new Set()
 const result=editBlocks(input,{[key]:'See [the data] for ~ in $.'},blocks,matched)
 assert.equal(result,'<li><p data-en-block="0">See <a href="/a">the data</a> for <code>m</code> in '+eq+'.</p></li>')
 assert.equal(blocks.length,1)
 assert.ok(matched.has(key))
 assert.throws(()=>editBlocks(input,{[key]:'Lost the equation.'}),/Missing inline/)
 assert.throws(()=>editBlocks(input,{[key]:'See [A] and [B].'}),/Extra a/)
})
test('English SVG reduces by typographic steps and preserves small labels',()=>{
 const svg='<svg><style>text{font-size:25px}</style><text font-size="32">周期</text><text font-size="13">1 nm</text></svg>'
 const out=localizeDiagram(svg,()=>'Period')
 assert.equal(out,'<svg><style>text{font-size:20px}</style><text font-size="25">Period</text><text font-size="13">1 nm</text></svg>')
 assert.equal(localizeDiagram(out,()=>''),out)
})
test('check for broken terminology, spacing and sentence fragments before publishing',()=>{
 for(const sample of ['hexalateral boron nitride','It will be.','physical physics','DOI：10.1','See<a href="/">data</a>here.']){
   assert.throws(()=>checkEnglish('<p>'+sample+'</p>','/article'))
 }
 checkEnglish('<p>See <a href="/">data</a> for hexagonal boron nitride.</p>','/article')
})

test('keep citation numbers with translated links next to math',()=>{
 const ref='<sup><a href="#tool-ref-1" aria-label="出典 1">[1]</a></sup>'
 const eq='<mjx-container>x</mjx-container>'
 const input='<p>値は'+eq+'。<a href="/data">表</a>'+ref+'</p>'
 const html=editBlocks(input,{'値は$。[表]':'The value is $. See [Table 1].'})
 assert.ok(html.includes('The value is '+eq+'. See <a href="/data">Table 1</a>'+ref+'.'))
})

test('nested lists keep their hierarchy and translate every leaf exactly once',()=>{
 const eq='<mjx-container>x</mjx-container>'
 const input='<li>補足<ul><li>式'+eq+'</li><li><p>確認</p></li></ul></li><li>次</li>'
 const edits={'式$':'Equation $','確認':'Check','次':'Next'}
 const blocks=[],matched=new Set()
 assert.equal(editBlocks(input,edits,blocks,matched),
   '<li>補足<ul><li data-en-block="0">Equation '+eq+'</li><li><p data-en-block="1">Check</p></li></ul></li><li data-en-block="2">Next</li>')
 assert.deepEqual([...matched],Object.keys(edits))
 assert.deepEqual(blocks,['式<i data-equation></i>','確認','次'])
})
test('an English citation can be copyedited without changing the source URL',()=>{
 const html='<li>Paper doi:10.1234/x<br><a href="/paper">Link</a></li>'
 const edits={'Paper doi:10.1234/x<br>[Link]':'[Paper]. DOI: 10.1234/x.'}
 assert.equal(editBlocks(html,edits),'<li data-en-block="0"><a href="/paper">Paper</a>. DOI: 10.1234/x.</li>')
})
test('MathJax labels are translated as phrases in SVG and assistive MathML',()=>{
 const group='<g data-mml-node="mtext"><text>複</text><text>雑</text><text>さ</text></g>'
 const input='<mjx-container><svg><path d="M1 2"/>'+group+'</svg><math><mi>q</mi><mtext>複雑さ</mtext></math></mjx-container>'
 const localized=localizeMathLabels(input,makeEnglish({'複雑さ':'Complexity'}))
 assert.match(localized,/<path d="M1 2"\/>/)
 assert.match(localized,/x="1500" text-anchor="middle"[^>]*>Complexity<\/text>/)
 assert.ok(localized.includes('<mi>q</mi><mtext>Complexity</mtext>'))
 assert.equal(localizeMathLabels(localized,()=>{throw Error('unexpected retranslation')}),localized)
 assert.equal(localizeMathLabels(input,x=>x),input)
})

test('English glossary links follow the first visible term for each initial',async()=>{
 const {alphabet,letterIndex}=await import('../portal/.vitepress/theme/english/glossary-index.mjs')
 const rows=[['甲','acoustic'],['乙','Active'],['丙','Zak phase']]
 const {links,ids}=letterIndex(rows)
 assert.equal(alphabet.join(''),'ABCDEFGHIJKLMNOPQRSTUVWXYZ')
 assert.deepEqual([...links],[['A','#letter-A'],['Z','#letter-Z']])
 assert.equal(ids[0],'letter-A')
 assert.equal(ids[1],undefined)
 assert.equal(ids[2],'letter-Z')
 assert.equal(letterIndex(rows.slice(1)).ids[0],'letter-A')
 assert.equal(letterIndex([]).links.size,0)
})

test('glossary entries have source articles and definitions in both languages',()=>{
 const terms=JSON.parse(fs.readFileSync(new URL('./english/glossary.json',import.meta.url)))
 const notes=JSON.parse(fs.readFileSync(new URL('../portal/.vitepress/theme/glossary-en.json',import.meta.url)))
 const words=new Set(terms.map(([word])=>word))
 const excluded=JSON.parse(fs.readFileSync(new URL('./english/glossary-exclusions.json',import.meta.url)))
 for(const word of excluded)assert.ok(!words.has(word),word)
 assert.equal(words.size,terms.length)
 assert.deepEqual(new Set(Object.keys(notes)),words)
 for(const [word,name,definition,slug] of terms){
  assert.equal(labels[word],name)
  assert.match(definition,/[ぁ-ヶ一-龯]/)
  if(slug!=='llm/faq/')assert.match(slug,/^(topic|focus)\//)
  assert.match(notes[word],/[a-z]/i)
  assert.doesNotMatch(notes[word],/[ぁ-ヶ一-龯]/)
 }
 assert.equal(makeEnglish(labels)('日英対訳用語集'),'Glossary: Japanese–English')
})
