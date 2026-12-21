// Run from any sibling checkout after reviewing new bilingual terminology.
import {readFileSync,writeFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
const root=fileURLToPath(new URL('../../',import.meta.url))
const read=path=>readFileSync(root+path,'utf8')
const labels=JSON.parse(read('bussei/migration/english/labels.json'))
// Source sentences containing equations or context-dependent wording need a standalone definition.
const definitions=new Map([
 ['リフシッツ点','磁気秩序を緩やかにねじるエネルギーの二次の係数がゼロになり、エネルギーを最小にする波数が変わる境界。'],
 ['待ち時間の生存関数','新しく始まった区間の長さが、指定した時間を超える確率。'],
 ['臨界回転','回転角周波数が面内の調和トラップの角周波数に等しくなり、遠心効果が面内の閉じ込めを打ち消す条件。']
])
const terms=new Map()
for(const [,slug] of read('review-bussei/src/index.md').matchAll(/^- \[.*?\]\(((?:topic|focus)\/[\w/-]+)\)$/gm)){
 const section=read('review-bussei/src/'+slug+'.md').split(/^## (?:8[.．]\s*)?キーワード解説.*$/m)[1]?.split(/^## /m)[0]||''
 for(const [,raw,sentence] of section.matchAll(/^### (.+)\r?\n\s*([^\n。]+。)/gm)){
  const word=raw.split(/[（(]/)[0].trim()
  const definition=definitions.get(word)??sentence
  const english=labels[word]
  if(!english||terms.has(word)||word.length<2||word.length>25||english.length>100||/[\[\]{}<>$*\\]|[ぁ-ヶ一-龯]/.test(english))continue
  if(definition.length<12||definition.length>144||/[\[\]{}<>$*\\]|^(この|ここで|今回|本論文|本研究)/.test(definition))continue
  terms.set(word,[word,english,definition.trim(),slug])
 }
}
if(!terms.size)throw Error('Missing keywords')
const rows=[...terms.values()].sort((a,b)=>a[0].localeCompare(b[0],'ja'))
for(const dir of ['bussei/migration/english',...['bussei/portal','notes-bussei','tools-bussei','ai-bussei','review-bussei'].map(site=>site+'/.vitepress/theme/english')]){
 writeFileSync(root+dir+'/glossary.json',JSON.stringify(rows,null,1)+'\n')
}
console.log(rows.length+' terms')
