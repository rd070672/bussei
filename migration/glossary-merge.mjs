// Synchronize only the dictionary. UI translations differ between sites.
// Match Python's html.unescape for characters escaped by Review's Markdown writer.
function decode(raw){
 const entities={amp:'&',quot:'"',lt:'<',gt:'>',apos:"'",nbsp:' '}
 return raw.replace(/&(amp|quot|lt|gt|apos|nbsp|#\d+|#x[\da-f]+);/gi,(original,token)=>{
   if(token[0]!=='#')return entities[token.toLowerCase()]
   const n=token[1].toLowerCase()==='x'?parseInt(token.slice(2),16):Number(token.slice(1))
   return n>0&&n<=0x10ffff?String.fromCodePoint(n):original
 })
}

export function heading(raw){
 return decode(raw).split(/[（(]/,1)[0].trim()
}

// Only the glossary contributes a delta to the footer. Reading time excludes it.
const lengthOf = text => [...text.replace(/\${1,2}[^$]+\${1,2}|\s+/gu,'')].length
export function reviseArticle(text,revisions){
 const section = /^## (?:8[.．][ \t]*)?キーワード解説.*$(?:\r?\n(?!## ).*)*/m
 const main = text.match(/^- 注目論文[：:\s].*?\(https:\/\/arxiv\.org\/abs\/(\d{4}\.\d{4,5})(v\d+)?\)(.*)$/m)
 const version = main?.[2]??main?.[3].match(/\bv\d+\b/)?.[0]
 const applied = new Set()
 let delta = 0
 const updated = text.replace(section, part=>part.replace(
   /^### (.+)\r?\n([\s\S]*?)(?=^### |(?![\s\S]))/gm,(block,title,body)=>{
     const word=heading(title), change=revisions.get(word)
     if(!change)return block
     const {original,note,paper}=change
     if(applied.has(word)||decode(body.trim().replace(/\r\n/g,'\n'))!==original||!main||
        !paper.startsWith('https://arxiv.org/pdf/'+main[1]+'v')||(version&&!paper.endsWith(version)))
       throw Error('再審査中に記事が変更されました '+word)
     applied.add(word)
     delta+=lengthOf(note)-lengthOf(original)
     return block.slice(0,block.length-body.length)+body.replace(body.trim(),()=>note)
   }))
 if(applied.size!==revisions.size)throw Error('再審査したキーワードの位置が一致しません')
 return updated.replace(/（本文([\d,]+)字・読了目安/,(_,count)=>
   '（本文'+(Number(count.replaceAll(',',''))+delta).toLocaleString('ja-JP')+'字・読了目安')
}

export function key(value){
 return value.split(/[（(]/,1)[0].normalize('NFKC').replace(/\s+/gu,'')
}

const englishKey = s => key(s).replace(/[‐‑–]/g,'-').replace(/^[A-Z](?=[a-z]{2})/,c=>c.toLowerCase())
const plain = s => typeof s==='string' && !/[\x00-\x1f<>{}\[\]$*\\\x60]|https?:\/\//i.test(s)
const japanese = /[ぁ-ヶ一-龯]/

export function validate(word, name, ja, en) {
 if(![word,name,ja,en].every(plain))return '書式を要確認'
 if(word.length<2||word.length>25||name.length>100||!/[a-z]/i.test(name)||japanese.test(name))return '見出しを要確認'
 if(ja.length<12||ja.length>144||!japanese.test(ja)||!ja.endsWith('。')||/^(この|ここで|今回|本論文|本研究)/.test(ja))return '日本語の定義を要確認'
 if(en.length<12||en.length>600||!/[a-z]/i.test(en)||japanese.test(en))return '英語の定義を要確認'
 return ''
}

export function mergeTerms({rows, labels, notes, aliases, excluded, candidates, decisions, localLabels}) {
 const known = new Set([...excluded,...Object.keys(aliases)].map(key))
 const names = new Map()
 const terms = new Map()
 const remember = row => {
   terms.set(row[0],row)
   known.add(key(row[0]))
   known.add(key(row[1]))
   names.set(englishKey(row[1]),row[0])
 }
 for(const row of rows){
   const [word] = row
   if(excluded.has(word))continue
   if(!notes[word]||!labels[word]) throw Error('既存の用語の対訳が不足しています '+word)
   remember([word,labels[word],row[2],row[3]])
 }
 const pending = {}, linked = {}, added = [], skipped = []
 for(const {word,slug,definition} of candidates){
   const id=key(word)
   if(!id||known.has(id))continue
   known.add(id)
   const hold=reason=>{pending[word]={source:slug,reason}}
   const choice=decisions[word]
   const parts=choice?.source==='src/'+slug+'.md' && typeof choice.answer==='string'
     ? choice.answer.split('|').map(s=>s.trim()) : []
   let [kind,name,ja,en]=parts
   // Manually registered bilingual entries take priority over generated candidates.
   if(Object.hasOwn(labels,word)&&Object.hasOwn(notes,word)){
     name=labels[word];ja=definition;en=notes[word]
   }else if(kind==='EXCLUDE'&&parts.length===1&&choice.evidence&&choice.page&&choice.reason){
     excluded.add(word)
     skipped.push(word)
     continue
   }else if(kind==='ALIAS'&&parts.length===2&&terms.has(name)){
     linked[word]=name
     continue
   }else if(kind!=='ADD'||parts.length!==4){
     hold(kind==='HOLD'&&name?name:'校閲待ち')
     continue
   }
   const issue=validate(word,name,ja,en)
   if(issue){hold(issue);continue}
   if(names.has(englishKey(name))){
     hold('英語名が一致 '+names.get(englishKey(name)))
     continue
   }
   if([labels,...localLabels].some(dict=>Object.hasOwn(dict,word)&&dict[word]!==name)||
      Object.hasOwn(notes,word)&&notes[word]!==en){
     hold('既存の対訳と競合')
     continue
   }
   labels[word]=name
   notes[word]=en
   remember([word,name,ja,slug])
   added.push(word)
 }
 Object.assign(aliases,linked)
 return {terms:[...terms.values()].sort((a,b)=>a[0].localeCompare(b[0],'ja')),added,linked,pending,skipped}
}
