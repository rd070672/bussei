import {test} from 'node:test'
import assert from 'node:assert/strict'
import {mergeTerms,key,heading} from './glossary-merge.mjs'

function run(extra={}){
 const data={
   rows:[['キラリティー','Chirality','元の定義。','topic/original']],
   notes:{キラリティー:'The original definition.'},labels:{キラリティー:'Chirality'},
   excluded:new Set(['95パーセンタイル']),aliases:{},localLabels:[{画面:'Screen'}],
   candidates:[],decisions:{},...extra
 }
 return {...mergeTerms(data),data}
}
const source='src/topic/test.md'
const candidate=word=>({word,slug:'topic/test'})
const add={source,answer:'ADD | Phonon | 結晶の格子振動を量子化した準粒子。 | A quantum of lattice vibration.'}

test('new bilingual terms, aliases, exclusions and ambiguous candidates stay separate',()=>{
 const result=run({
  candidates:['キラリティー','カイラリティー','95パーセンタイル','フォノン','ﾌｫﾉﾝ','粒子','振動量子','別の語'].map(candidate),
  decisions:{カイラリティー:{source,answer:'ALIAS | キラリティー'},フォノン:add,
    振動量子:add,粒子:{source,answer:'HOLD | 多義語'},別の語:{...add,source:'src/topic/other.md'}}
 })
 assert.deepEqual(result.added,['フォノン'])
 assert.equal(result.data.aliases.カイラリティー,'キラリティー')
 assert.equal(result.data.notes.フォノン,'A quantum of lattice vibration.')
 assert.deepEqual(result.terms.find(t=>t[0]==='キラリティー'),result.data.rows[0])
 assert.deepEqual(Object.keys(result.pending),['粒子','振動量子','別の語'])
 assert.equal(result.data.localLabels[0].画面,'Screen')
 assert.equal(key('Ｆ ｅ（鉄）'),'Fe')
 assert.notEqual(key('Co'),key('CO'))
 assert.equal(heading('p&#95;z波超伝導（pz）'),'p_z波超伝導')
 assert.equal(heading('試料A&amp;B'),'試料A&B')
})

test('conflicting labels, markup, invalid aliases and empty translations are held',()=>{
 for(const answer of [add.answer,'ADD | Magnon | 磁性体のスピン波に対応する量子。 | <script>bad()</script>',
                       'ALIAS | 未登録','ADD | Example | 定義。 | ']){
  const result=run({candidates:[candidate('語句')],localLabels:[{語句:'Original'}],decisions:{語句:{source,answer}}})
  assert.deepEqual(result.added,[])
  assert.ok(result.pending.語句)
 }
})
