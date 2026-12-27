import {mergeTerms,heading,reviseArticle} from './glossary-merge.mjs'
import {existsSync,readFileSync,statSync,writeFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
const root=fileURLToPath(new URL('../../',import.meta.url))
const read=path=>readFileSync(root+path,'utf8')
const check=process.argv.includes('--check')
const source='bussei/migration/english'
const exclusionFile=source+'/glossary-exclusions.json'
const excluded=new Set(JSON.parse(read(exclusionFile)))
const labelText=read(source+'/labels.json')
const labels=JSON.parse(labelText)
const englishNotes=JSON.parse(read('bussei/portal/.vitepress/theme/glossary-en.json'))
// Source sentences containing equations or context-dependent wording need a standalone definition.
const definitions=new Map([
 ['リフシッツ点','磁気秩序を緩やかにねじるエネルギーの二次の係数がゼロになり、エネルギーを最小にする波数が変わる境界。'],
 ['待ち時間の生存関数','新しく始まった区間の長さが、指定した時間を超える確率。'],
 ['臨界回転','回転角周波数が面内の調和トラップの角周波数に等しくなり、遠心効果が面内の閉じ込めを打ち消す条件。'],
 ['案内中心','磁場中で荷電粒子が描く速い円運動の中心。粒子が旋回しながら、中心自体もゆっくり移動することがある。'],
 ['ランダウ準位','一様な磁場中で荷電粒子の旋回運動が量子化されて生じる離散的なエネルギー準位。同じ準位に、案内中心の異なる多数の状態がある。'],
 ['磁気長','磁場中で電子の軌道運動が広がる範囲を特徴づける長さ。磁場の強さの平方根に反比例する。'],
 ['形状因子','波数や相対位置に応じて振幅にかかる重みを表す係数。一つのランダウ準位に限ると、外部電位の各波数成分が案内中心に及ぼす効果を決める。'],
 ['位相空間','位置と運動量のように、互いに共役な変数の組で系の状態を表す空間。一つのランダウ準位では、案内中心の二つの座標が位置と運動量の役割を果たす。'],
 ['ランダウ準位混合','外部電位などによって、異なるランダウ準位に属する状態が混ざり合う現象。'],
 ['パーコレーション','局所的なつながりが広がり、系の一端から他端まで通じる経路が生じる現象。'],
 ['局在長','局在した電子の波動関数の振幅が、距離とともに減衰する度合いを特徴づける長さ。'],
 ['有限サイズスケーリング','系の大きさによる観測量の変化を比較し、無限に大きな系での臨界挙動を推定する方法。'],
 ['位相コヒーレンス','異なる経路を進む量子状態の相対位相が保たれ、再び合流したときに干渉できる性質。']
])
const automatic=process.argv.includes('--auto')
const {articles,decisions}=automatic?JSON.parse(readFileSync(0,'utf8')):{decisions:{}}
const candidates=[]
for(const [,slug] of read('review-bussei/src/index.md').matchAll(/^- \[.*?\]\(((?:topic|focus)\/[\w/-]+)\)$/gm)){
 const file='review-bussei/src/'+slug+'.md'
 if(automatic){
  const page=articles[slug]
  const info=statSync(root+file,{bigint:true})
  if(!page||page.stamp[0]!==String(info.mtimeNs)||page.stamp[1]!==Number(info.size))
    throw Error('用語集の同期中に原稿が変更されました '+slug)
  for(const [word,note] of page.terms){
   const definition=definitions.get(word)??note.match(/^[^\n。]+。/)?.[0]??''
   candidates.push({word,slug,definition})
  }
  continue
 }
 const section=read(file).split(/^## (?:8[.．]\s*)?キーワード解説.*$/m)[1]?.split(/^## /m)[0]||''
 for(const block of section.split(/^### /m).slice(1)){
  const [raw,...body]=block.split(/\r?\n/)
  const word=heading(raw)
  const definition=definitions.get(word)??body.join('\n').trim().match(/^[^\n。]+。/)?.[0]??''
  candidates.push({word,slug,definition})
 }
}

const aliasFile=source+'/glossary-aliases.json'
const aliases=JSON.parse(read(aliasFile))
const rows=JSON.parse(read(source+'/glossary.json'))
const sites=['bussei/portal','notes-bussei','tools-bussei','ai-bussei','review-bussei']
const dirs=sites.map(site=>site+'/.vitepress/theme/english')
const localLabels=dirs.map(dir=>JSON.parse(read(dir+'/labels.json')))
const {terms,added,linked,pending,skipped}=mergeTerms({
 rows,labels,notes:englishNotes,aliases,excluded,candidates,decisions,localLabels
})
if(!terms.length)throw Error('Missing keywords')
const report=root+'review-bussei/data/editorial/glossary-hold.json'
const held=!automatic&&existsSync(report)?JSON.parse(readFileSync(report,'utf8')):{}
for(const [word,item] of Object.entries(pending)){
 if(decisions[word]?.paper)item.answer=decisions[word].answer
 const previous=held[word]?.source===item.source?held[word]:null
 if(!automatic)console.warn('要確認',word,previous?.reason??item.reason,item.source)
 if(!automatic&&!previous)process.exitCode=1
}

// Prepare and verify all destinations before touching any one of them.
const changes=[]
const revisions=new Map()
for(const word of [...skipped,...added,...Object.keys(linked)]){
 const decision=decisions[word]
 if(!decision?.note)continue
 const path='review-bussei/'+decision.source
 if(!revisions.has(path))revisions.set(path,new Map())
 revisions.get(path).set(word,decision)
}
for(const [path,group] of revisions){
 const original=read(path)
 const next=reviseArticle(original,group)
 if(original!==next)changes.push({path,original,next})
 // include_drafts reads utf-8-sig with universal newlines before writing to src/.
 const draft=path.replace('review-bussei/src/','review-bussei/data/editorial/src/')
 if(original!==next&&existsSync(root+draft)){
   const raw=read(draft)
   if(raw.replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n')===original)
     changes.push({path:draft,original:raw,next})
 }
}
function sync(path,data,indent=2){
 const original=read(path)
 if(JSON.stringify(JSON.parse(original))===JSON.stringify(data))return
 const next=JSON.stringify(data,null,indent)+'\n'
 changes.push({path,original,next})
}
sync(source+'/glossary.json',terms,1)
sync(source+'/labels.json',labels)
sync('bussei/portal/.vitepress/theme/glossary-en.json',englishNotes)
sync(aliasFile,aliases)
sync(exclusionFile,[...excluded])
for(const [i,dir] of dirs.entries()){
 const local=localLabels[i]
 for(const [word,name] of terms)local[word]=name
 sync(dir+'/glossary.json',terms,1)
 sync(dir+'/labels.json',local)
}
if(check){
 for(const {path} of changes)console.error('未反映',path)
 if(changes.length)process.exitCode=1
}else if(!process.exitCode){
 const written=[]
 try{
   for(const file of changes){
     if(read(file.path)!==file.original)throw Error('同期中に変更されました '+file.path)
     written.push(file)
     writeFileSync(root+file.path,file.next)
   }
 }catch(err){
   for(const {path,original} of written.reverse())writeFileSync(root+path,original)
   throw err
 }
 if(automatic){
   const text=JSON.stringify(pending,null,2)+'\n'
   if(!existsSync(report)||readFileSync(report,'utf8')!==text)writeFileSync(report,text)
 }
}
console.log('用語集 '+terms.length+'語　追加 '+added.length+'語　別名 '+Object.keys(linked).length+'語　保留 '+Object.keys(pending).length+'語')
if(added.length)console.log('追加語',added.join('、'))
if(skipped.length)console.log('記事内のみ',skipped.join('、'))
for(const [word,target] of Object.entries(linked))console.log('別名',word,'→',target)
