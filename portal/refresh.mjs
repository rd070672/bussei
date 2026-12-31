import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { setTimeout as delay } from 'node:timers/promises'
const sites=['features','review','notes','tools','ai']
const indexPath = 'src/public/search-index.json'
const index = JSON.parse(readFileSync(indexPath,'utf8'))

// A push can reach the portal before Pages has deployed the source sites.
// Manual builds read the current public sites without waiting for an older revision.
const file='.vitepress/source-revisions.json'
const before=process.env.BEFORE
const expected=before && existsSync(file)?JSON.parse(readFileSync(file,'utf8')):{}
let previous={}
if(/^[a-f0-9]{40}$/.test(before)){
  try{
    previous=JSON.parse(execFileSync('git',['show',before+':portal/'+file],{encoding:'utf8',stdio:['ignore','pipe','ignore']}))
  }catch{ /* First push with a revision file. */ }
}
async function refresh(name){
  const revision=expected[name]
  if(revision && revision!==previous[name]){
    console.log(name+' の公開を確認中 '+revision.slice(0,7))
    const deadline=Date.now()+300000
    while(true){
      try{
        const response=await fetch('https://'+name+'.bussei.jp/revision.txt?t='+Date.now(),{signal:AbortSignal.timeout(8000)})
        if(response.ok && (await response.text()).trim()===revision)break
      }catch{ /* Retry while Pages switches deployments. */ }
      if(Date.now()>=deadline)throw Error(name+' の公開を確認できません。配信後にポータルのActionsを再実行してください。')
      await delay(10000)
    }
  }
  await Promise.all([news(name),titles(name),search(name)])
}
const url=(name,path)=>'https://'+name+'.bussei.jp/'+path+(expected[name]?'?v='+expected[name]:'')

// 一つのサイトの更新中にも他サイトの新着を取り込む。失敗時は同梱の一覧を残す。
async function news(name){
  try {
    const response = await fetch(url(name,'digest.json'), {signal:AbortSignal.timeout(12000)})
    if (!response.ok) throw Error('HTTP '+response.status)
    const items = await response.json()
    if (!Array.isArray(items) || !items.length || !items.every(x =>
      typeof x.title==='string' && typeof x.detail==='string' && /^\/(?:[A-Za-z0-9_-][A-Za-z0-9_./-]*)?(?:#[a-z0-9-]+)?$/.test(x.path) && !x.path.includes('..')
    )) throw Error('不正な形式')
    const limit = ['features','review','notes'].includes(name) ? 30 : 5
    const unique = [...new Map(items.map(item=>[item.path,item])).values()]
    // 公開切替時に旧版（3件）がキャッシュから返っても、同梱した一覧を縮めない。
    if (unique.length < Math.min(limit,20)) throw Error('配信件数不足のため同梱版を使用')
    writeFileSync('src/feed-'+name+'.json',JSON.stringify(unique.slice(0,limit),null,2)+'\n')
  } catch (e) { console.warn('::warning::'+name+' の新着を取得できません。'+e.message) }
}

// Refresh the full title index independently of the much shorter news feed.
async function titles(name){
  try {
    const response = await fetch(url(name,'catalog.json'),{signal:AbortSignal.timeout(12000)})
    if (!response.ok) throw Error('HTTP '+response.status)
    const pages = await response.json()
    if (!Array.isArray(pages) || pages.length < 10 || !pages.every(row => Array.isArray(row) &&
      row.length === 3 && row.every(x => typeof x === 'string') &&
      /^\/[a-zA-Z0-9_-]+(?:\/[a-zA-Z0-9_.-]+)*\/?$/.test(row[0]) && !row[0].includes('..'))) throw Error('Invalid title index')
    index[name] = pages
  } catch (error) { console.warn('::warning::Using bundled search index for '+name, error.message) }
}
async function search(host){
 try{
  const r=await fetch(url(host,'search-content.json'),{signal:AbortSignal.timeout(30000)})
  if(!r.ok)throw Error('HTTP '+r.status)
  const docs=await r.json()
  if(!Array.isArray(docs)||!docs.length||!docs.every(row=>Array.isArray(row)&&row.length===4&&row.every(v=>typeof v==='string')))throw Error('Invalid documents')
  writeFileSync('.vitepress/cache/federated/'+host+'.json',JSON.stringify(docs))
 }catch(e){console.warn('::warning::Title search only: '+host,e.message)}
}
mkdirSync('.vitepress/cache/federated',{recursive:true})
await Promise.all(sites.map(refresh))
writeFileSync(indexPath,JSON.stringify(index)+'\n')
