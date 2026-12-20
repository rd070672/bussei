import {test} from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import {mergeEnglish} from '../portal/.vitepress/theme/english/preserve.mjs'
import {makeEnglish,configureArticles,localizeLink} from './english/words.mjs'
const labels=JSON.parse(fs.readFileSync(new URL('./english/labels.json',import.meta.url)))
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

import {editBlocks,localizeDiagram,checkEnglish} from '../portal/.vitepress/theme/english/build.mjs'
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
