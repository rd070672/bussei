// Run from any sibling checkout after reviewing new bilingual terminology.
import {readFileSync,writeFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
const root=fileURLToPath(new URL('../../',import.meta.url))
const read=path=>readFileSync(root+path,'utf8')
const check=process.argv.includes('--check')
const source='bussei/migration/english'
const excluded=new Set(JSON.parse(read(source+'/glossary-exclusions.json')))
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
// These terms describe the assistant and link to its guide rather than a Review article.
const terms=new Map([
 ['大規模言語モデル',['大規模言語モデル',labels['大規模言語モデル'],'大量の文章などを学習し、文脈から次に続く語や語の一部を予測して文章を生成するモデル。Bussei LLM では回答候補の選択や要約に利用できる。','llm/faq/']],
 ['意味検索',['意味検索',labels['意味検索'],'質問と資料をそれぞれ数値のベクトルで表し、その近さを使って表現の異なる関連資料を探す方法。','llm/faq/']],
 ['端末内推論',['端末内推論',labels['端末内推論'],'ダウンロードしたモデルを利用者の端末で実行し、入力に対する予測や回答を求める処理。','llm/faq/']]
])
const pending=new Map()
for(const [,slug] of read('review-bussei/src/index.md').matchAll(/^- \[.*?\]\(((?:topic|focus)\/[\w/-]+)\)$/gm)){
 const section=read('review-bussei/src/'+slug+'.md').split(/^## (?:8[.．]\s*)?キーワード解説.*$/m)[1]?.split(/^## /m)[0]||''
 for(const block of section.split(/^### /m).slice(1)){
  const [raw,...body]=block.split(/\r?\n/)
  const word=raw.split(/[（(]/)[0].trim()
  if(excluded.has(word)||terms.has(word)||pending.has(word))continue
  const definition=definitions.get(word)??body.join('\n').trim().match(/^[^\n。]+。/)?.[0]??''
  const english=labels[word]
  if(!english||!englishNotes[word]?.trim()||word.length<2||word.length>25||english.length>100||/[\[\]{}<>$*\\]|[ぁ-ヶ一-龯]/.test(english)||
     definition.length<12||definition.length>144||/[\[\]{}<>$*\\]|^(この|ここで|今回|本論文|本研究)/.test(definition)){
   pending.set(word,slug)
   continue
  }
  terms.set(word,[word,english,definition.trim(),slug])
 }
}
for(const [word,slug] of pending)console.warn('要確認',word,slug)
if(pending.size)throw Error('Review the Japanese definition, English term and English definition before syncing.')
if(!terms.size)throw Error('Missing keywords')
const rows=[...terms.values()].sort((a,b)=>a[0].localeCompare(b[0],'ja'))
const glossary=JSON.stringify(rows,null,1)+'\n'
function sync(path,content){
 if(read(path).replaceAll('\r\n','\n')===content.replaceAll('\r\n','\n'))return
 if(check){console.error('未反映',path);process.exitCode=1}
 else writeFileSync(root+path,content)
}
sync(source+'/glossary.json',glossary)
for(const site of ['bussei/portal','notes-bussei','tools-bussei','ai-bussei','review-bussei']){
 const dir=site+'/.vitepress/theme/english'
 sync(dir+'/glossary.json',glossary)
 sync(dir+'/labels.json',labelText)
}
console.log(rows.length+' terms')
