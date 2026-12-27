import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
const sites=['review','notes','tools','ai']
const indexPath = 'src/public/search-index.json'
const index = JSON.parse(readFileSync(indexPath,'utf8'))

function update(path,data,indent){
  const next=JSON.stringify(data,null,indent)+'\n'
  if(readFileSync(path,'utf8')!==next)writeFileSync(path,next)
}
// 一つのサイトの更新中にも他サイトの新着を取り込む。失敗時は同梱の一覧を残す。
async function news(name){
  try {
    const response = await fetch('https://'+name+'.bussei.jp/digest.json', {signal:AbortSignal.timeout(12000)})
    if (!response.ok) throw Error('HTTP '+response.status)
    const items = await response.json()
    if (!Array.isArray(items) || !items.length || !items.every(x =>
      typeof x.title==='string' && typeof x.detail==='string' && /^\/(?:[A-Za-z0-9_-][A-Za-z0-9_./-]*)?(?:#[a-z0-9-]+)?$/.test(x.path) && !x.path.includes('..')
    )) throw Error('不正な形式')
    const limit = ['review','notes'].includes(name) ? 30 : 5
    const unique = [...new Map(items.map(item=>[item.path,item])).values()]
    // 公開切替時に旧版（3件）がキャッシュから返っても、同梱した一覧を縮めない。
    if (unique.length < Math.min(limit,20)) throw Error('配信件数不足のため同梱版を使用')
    update('src/feed-'+name+'.json',unique.slice(0,limit),2)
  } catch (e) { console.warn('::warning::'+name+' の新着を取得できません。'+e.message) }
}

// Refresh the full title index independently of the much shorter news feed.
async function titles(name){
  try {
    const response = await fetch('https://'+name+'.bussei.jp/catalog.json',{signal:AbortSignal.timeout(12000)})
    if (!response.ok) throw Error('HTTP '+response.status)
    const pages = await response.json()
    if (!Array.isArray(pages) || pages.length < 10 || !pages.every(row => Array.isArray(row) &&
      row.length === 3 && row.every(x => typeof x === 'string') &&
      /^\/[a-zA-Z0-9_-]+(?:\/[a-zA-Z0-9_.-]+)*\/?$/.test(row[0]) && !row[0].includes('..'))) throw Error('Invalid title index')
    index[name] = pages
  } catch (error) { console.warn('::warning::Using bundled search index for '+name, error.message) }
}
await Promise.all(sites.flatMap(name=>[news(name),titles(name)]))
update(indexPath,index)

// The full-text cache is not committed. The Pages build fetches its own copy.
async function search(host){
 try{
  const r=await fetch('https://'+host+'.bussei.jp/search-content.json',{signal:AbortSignal.timeout(30000)})
  if(!r.ok)throw Error('HTTP '+r.status)
  const docs=await r.json()
  if(!Array.isArray(docs)||!docs.length||!docs.every(row=>Array.isArray(row)&&row.length===4&&row.every(v=>typeof v==='string')))throw Error('Invalid documents')
  writeFileSync('.vitepress/cache/federated/'+host+'.json',JSON.stringify(docs))
 }catch(e){console.warn('::warning::Title search only: '+host,e.message)}
}
if(!process.env.BUSSEI_FETCHED_MAIN){
 mkdirSync('.vitepress/cache/federated',{recursive:true})
 await Promise.all(Object.keys(index).map(search))
}
