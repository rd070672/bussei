import {test} from 'node:test'
import assert from 'node:assert/strict'
import {mergeTerms,key,heading,reviseArticle} from './glossary-merge.mjs'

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

test('only sourced article-specific terms are excluded, persistently',()=>{
 const decision={source,answer:'EXCLUDE',page:3,evidence:'specific to our setup',reason:'この装置の定義'}
 const candidates=[candidate('固有語'),candidate('未確認')]
 const decisions={固有語:decision,未確認:{...decision,evidence:''}}
 const first=run({candidates,decisions})
 assert.deepEqual(first.skipped,['固有語'])
 assert.deepEqual(Object.keys(first.pending),['未確認'])
 const next=run({excluded:first.data.excluded,candidates:[candidate('固 有 語')]})
 assert.deepEqual(next.skipped,[])
 assert.deepEqual(next.pending,{})
})

test('updates only verified notes and footer, including multiple terms per paper',()=>{
 const header='- 注目論文：[論文](https://arxiv.org/abs/2612.12345v1)\n### 甲語\n旧文。'
 const tail='## 9. まとめ\n### 甲語\n旧文。\n（本文1,200字・読了目安 約2分）'
 const source=header+'\n## 8. キーワード解説\n### 甲語\n\n旧文。\n\n### 乙語（例）\n式 $a$。\n\n'+tail
 const item={paper:'https://arxiv.org/pdf/2612.12345v1',original:'旧文。',note:'新しい文。'}
 const edits=new Map([['甲語',item],['乙語',{...item,original:'式 $a$。',note:'数式 $a$。'}]])
 for(const eol of ['\n','\r\n']){
  const text=source.replaceAll('\n',eol)
  assert.equal(reviseArticle(text,edits),text.replace('\n\n旧文。'.replaceAll('\n',eol),eol+eol+'新しい文。')
    .replace('式 $a$。','数式 $a$。').replace('1,200','1,203'))
 }
 assert.throws(()=>reviseArticle(source.replace('式 $a$。','編集中。'),edits))
 assert.throws(()=>reviseArticle(source.replace('v1','v2'),edits))
})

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
