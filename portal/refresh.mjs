import { writeFileSync } from 'node:fs'
// 一つのサイトの更新中にも他サイトの新着を取り込む。失敗時は同梱の一覧を残す。
await Promise.all(['review','notes','tools','ai'].map(async name => {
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
    writeFileSync('src/feed-'+name+'.json',JSON.stringify(unique.slice(0,limit),null,2)+'\n')
  } catch (e) { console.warn('::warning::'+name+' の新着を取得できません。'+e.message) }
}))
