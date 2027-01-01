import { execFile, execFileSync } from 'node:child_process'
import { promisify } from 'node:util'
import { existsSync,readFileSync,writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { join } from 'node:path'
import { syncLLM } from './llm-site.mjs'

process.env.GIT_PAGER='cat'
const args = process.argv.slice(2)
const jaOnly = args.length===1 && args[0]==='--ja'
const checkOnly = args.length===1 && args[0]==='--check'
const statsOnly = args.length===1 && args[0]==='--stats'
const glossaryOnly = args.length===1 && args[0]==='--glossary'
const standalone = {
  'features.bussei': {
    css:'shared/brand.css',
    // Both languages are generated together. Keep local drafts and preview HTML out of Git.
    paths:['.github/workflows/deploy.yml','.gitattributes','.gitignore','README.md','SOURCES.md','CNAME',
      ':(top,glob)*.mjs','site.js',':(top,glob)*.css',':(top,glob)*.svg',':(top,glob)*.webp',':(top,glob)*.jpg',
      'plan.json',':(top,glob)*-plan.json',':(top,glob)future-chapter-*.json','copper-archive.json',
      'countries.json','en.json','land.json','learn.json','minerals.json','light-loss.json','ore-to-port.json',
      'shared/brand.css','shared/bussei.svg','shared/ja.html','shared/en.html','cards/*.png',
      'introductions/*.json','products/*.txt','products/*.svg','products/*.figures.json','scripts/cards.cjs',
      'editorial/materials-review.md','editorial/nobel-1901-2026.csv','tests/*.test.mjs']
  },
  'jobs.bussei': {
    css:'shared/brand.css',
    paths:['.github/workflows/deploy.yml','.gitignore','README.md','package.json','app.mjs','build.mjs','analytics.mjs',
      'jobs.mjs','listings.json','sitemap.mjs','spectrum.mjs','style.css','sync.mjs','tests/jobs.test.mjs',
      'shared/brand.css','shared/bussei.svg','shared/contact.txt','shared/ja.html','shared/en.html']
  },
  'statics.bussei': {
    css:'web/brand.css',
    // Keep credentials, private reports and local dashboard files out of GitHub.
    paths:['.github/workflows/pages.yml','.gitignore','build.mjs','catalog.mjs','demo.mjs','google.mjs',
      'instrument.mjs','layout.mjs','report.mjs','report.test.mjs','sitemap.mjs','web/index.html','web/en/index.html','web/measurement.html','web/app.js','web/style.css',
      'web/brand.css','web/particles.png','web/bussei.svg','web/CNAME',...(statsOnly?['public-ranks.json']:[])]
  }
}
const targets = statsOnly ? [['statics-bussei','statics.bussei']] : [
  ['review-bussei','review.bussei'],
  ['notes-bussei','notes.bussei'],
  ['tools-bussei','tools.bussei'],
  ['ai-bussei','ai.bussei'],
  ['llm-bussei/site','llm.bussei'],
  ...(jaOnly ? [] : [['features-bussei','features.bussei'],['jobs-bussei','jobs.bussei'],['statics-bussei','statics.bussei']]),
  ['bussei','bussei']
]
const base = fileURLToPath(new URL('../../',import.meta.url))
if(args.length && !jaOnly && !checkOnly && !statsOnly && !glossaryOnly){
  console.error('日英の公開は .\\up-all、日本語のみの公開は .\\up-ja、統計のみの公開は .\\up-all --stats、用語集の強制同期は ./up-all --glossary、接続確認は .\\up-all --check を使ってください。')
  process.exit(2)
}
process.env.BUSSEI_JA_ONLY=jaOnly?'1':'0'
const git = (cwd,...args) => execFileSync('git',['-c','core.quotepath=false',...args],
  { cwd, encoding:'utf8',windowsHide:true }).trimEnd()
const run = (cwd,cmd,args,env=process.env) => execFileSync(cmd,args,{cwd,env,stdio:'inherit',windowsHide:true})
const exec = promisify(execFile)
const seconds = start => ((performance.now()-start)/1000).toFixed(1)+'秒'

// Buffer each independent site's output to avoid interleaving its Git messages.
async function parallelRun(cwd,cmd,args,env=process.env){
  const print=({stdout,stderr})=>{
    if(stdout?.length)process.stdout.write(stdout)
    if(stderr?.length)process.stderr.write(stderr)
  }
  await exec(cmd,args,{cwd,env,encoding:'buffer',windowsHide:true,maxBuffer:16*1024*1024})
    .then(print,error=>{print(error);throw error})
}

function englishPaths(repo){
  if(repo==='llm.bussei')return ['en','llm/assistant/en-*.js']
  return repo==='bussei'?['portal/.vitepress/theme/english','migration/english','en.cmd']:['.vitepress/theme/english']
}
async function query(cwd,...args){
  const {stdout}=await exec('git',args,{cwd,windowsHide:true})
  return stdout.trimEnd()
}
async function prepare([name,repo]){
  const folder=join(base,name)
  const origin='https://rd070672@github.com/rd070672/'+repo+'.git'
  const entry=standalone[repo]?'build.mjs':repo==='llm.bussei'?'index.html':'up.cmd'
  if(!existsSync(join(folder,'.git')) || !existsSync(join(folder,entry)))
    throw Error(repo+' の作業フォルダを確認してください。')
  if(repo==='llm.bussei'&&!existsSync(join(folder,'panel.html')))
    throw Error('LLMの公開に必要な panel.html がありません。')
  if(await query(folder,'branch','--show-current')!=='main' ||
     await query(folder,'remote','get-url','--all','origin')!==origin ||
     await query(folder,'remote','get-url','--push','--all','origin')!==origin)
    throw Error(repo+' の main または origin が想定と異なります。')
  if(await query(folder,'diff','--cached','--name-only'))throw Error(repo+' にステージ済みの変更があります。')
  await query(folder,'var','GIT_AUTHOR_IDENT')
}
async function fetchMain([name,repo]){
  const cwd=join(base,name)
  try{
    if(checkOnly || (standalone[repo] && !await query(cwd,'branch','-r','--list','origin/main'))){
      const heads=await query(cwd,'ls-remote','--heads','origin')
      if(!heads && standalone[repo])return [repo,null]
      const main=heads.match(/^([0-9a-f]+)\s+refs\/heads\/main$/m)
      if(!main)throw Error('main がありません。')
      if(checkOnly)return [repo,main[1]]
    }
    await query(cwd,'-c','maintenance.auto=false','fetch','--quiet','--no-tags','origin','main')
    return [repo,await query(cwd,'rev-parse','--verify','FETCH_HEAD^{commit}')]
  }catch(error){throw Error(repo+' の履歴を取得できません。'+error.message)}
}
function reconcile(folder,repo,remote){
  if(remote===null)return // Empty Jobs or Statics repository, before its first push.
  const [ahead,behind]=git(folder,'rev-list','--left-right','--count','HEAD...'+remote).split(/\s+/).map(Number)
  if(ahead && behind)throw Error('手元と GitHub の両方に新しいコミットがあります。履歴を確認してください。')
  if(behind)run(folder,'git',['merge','--ff-only',remote])
  if(ahead && jaOnly && git(folder,'diff','--name-only',remote,'HEAD','--',...englishPaths(repo)))
    throw Error('未送信の英語版コミットがあります。日英の公開には .\\up-all を使ってください。')
}
// Compare the actual commit as well as the files. A clean tree can still need a retry.
function unchanged(folder,repo,remote){
  const paths=standalone[repo]?.paths ?? []
  const lines=git(folder,'status','--porcelain=v2','--branch','--no-ahead-behind','--',...paths).split('\n')
  return lines.includes('# branch.oid '+remote) && lines.every(line=>
    line.startsWith('# ') ||
    repo==='notes.bussei' && line.startsWith('? tests/') ||
    repo==='tools.bussei' && /^\? (data-sources|scripts)\//.test(line))
}
function syncSitemap(folder){
  const source=readFileSync(join(base,'bussei/migration/sitemap.mjs'),'utf8')
  const target=join(folder,'sitemap.mjs')
  if(existsSync(target)){
    if(readFileSync(target,'utf8').replaceAll('\r\n','\n')===source.replaceAll('\r\n','\n'))return
    if(git(folder,'status','--porcelain','--','sitemap.mjs'))throw Error('sitemap.mjs に未保存の変更があります。')
  }
  writeFileSync(target,source)
}
function syncHeader(folder,repo){
  const css=standalone[repo]?.css
  for(const name of css?['brand.css']:['brand.css','Bussei.vue']){
    const file=css||'.vitepress/theme/'+name
    const source=readFileSync(join(base,'bussei/portal/.vitepress/theme',name),'utf8')
    const target=join(folder,file)
    if(source.replaceAll('\r\n','\n')===readFileSync(target,'utf8').replaceAll('\r\n','\n'))continue
    if(git(folder,'diff','--name-only','--',file))throw Error(file+' にサイト固有の変更があります。共通版との差分を確認してください。')
    writeFileSync(target,source)
  }
}
function refreshRankings(folder){
  // Only the aggregation process reads the local .env. Git and the other builds never load it.
  const local=existsSync(join(folder,'.env'))
  run(folder,process.execPath,['catalog.mjs'])
  run(folder,process.execPath,['report.test.mjs'])
  run(folder,process.execPath,[...(local?['--env-file=.env']:[]),'build.mjs','--snapshot'])
  console.log('statics.bussei  GA4 公開順位の集計完了')
}
function pinEnglish(folder,repo){
 const prefix=repo==='bussei'?'portal/':''
 const revision=prefix+'.vitepress/theme/english-revision.mjs'
 const paths=[prefix+'src',prefix+'.vitepress',...(repo==='ai.bussei'?['data']:[]),...englishPaths(repo).map(p=>':(exclude)'+p),':(exclude)'+revision]
 const changes=git(folder,'status','--porcelain','--',...paths)
 if(!changes){console.log(repo+'  日本語の更新なし');return false}
 const previous=JSON.parse(git(folder,'show','HEAD:'+revision).replace(/^export default /,''))
 const pin=previous.revision&&!previous.selected.length?previous.revision:git(folder,'rev-parse','HEAD')
 console.log(repo+'  日本語のみ。英語版の基準 '+pin.slice(0,7)+'\n'+changes)
 const file=join(folder,revision)
 const original=readFileSync(file,'utf8')
 const next='export default '+JSON.stringify({revision:pin,selected:[]})+'\n'
 writeFileSync(file,next)
 // Keep any unpublished choice of English articles in the working tree.
 if(git(folder,'status','--porcelain','--',...englishPaths(repo))||JSON.stringify(JSON.parse(original.replace(/^export default /,'')))!==JSON.stringify(previous))return ()=>writeFileSync(file,original)
 return true
}

// Standalone sites use explicit file lists instead of VitePress up.cmd.
async function publishStatic(folder,repo,remote){
  const paths=standalone[repo]?.paths ?? ['.gitattributes','index.html','panel.html','faq/index.html','faq.json','en','portal.css','site.css','site.js','sitemap.mjs',
    'bussei.svg','*.webp','*.png','CNAME','.nojekyll','llm/assistant/*.js','llm/assistant/*.wasm',
    'llm/llama-license.txt','.github/workflows/deploy.yml']
  if(jaOnly)paths.push(...englishPaths('llm.bussei').map(p=>':(exclude)'+p))
  run(folder,'git',['add','--',...paths])
  run(folder,'git',['-c','core.whitespace=cr-at-eol','diff','--cached','--check'])
  if(git(folder,'diff','--cached','--name-only'))run(folder,'git',['commit','-m','Update '+repo])
  if(git(folder,'rev-parse','HEAD')!==remote)await parallelRun(folder,'git',['push',...(remote===null?['-u']:[]),'origin','main'])
}

let folder=base
try {
  if(glossaryOnly){
    // Local only. No Git fetch, draft import, publication or GA4 refresh.
    folder=join(base,'review-bussei')
    run(folder,process.env.ComSpec || 'cmd.exe',['/d','/c','.\\up.cmd','--glossary-only'])
    console.log('用語集の同期完了。GitHubへの送信はありません。')
    process.exit(0)
  }
  // 全サイトの送信先と履歴を確認してから公開を始める。
  const start=performance.now()
  await Promise.all(targets.map(prepare))
  const remotes=new Map(await Promise.all(targets.map(fetchMain)))
  if(checkOnly){
    for(const [repo,sha] of remotes)console.log(repo+'  '+(sha?.slice(0,7)??'初回送信前'))
    console.log(targets.length+'サイトの接続確認完了。変更・送信はありません。')
    process.exit(0)
  }
  for(const [name,repo] of targets){
    folder=join(base,name)
    reconcile(folder,repo,remotes.get(repo))
    if(repo==='llm.bussei'||standalone[repo])syncSitemap(folder)
  }
  if(statsOnly){
    folder=join(base,'statics-bussei')
    refreshRankings(folder)
    await publish(targets[0])
    console.log('統計のみ更新しました。')
    process.exit(0)
  }
  for(const [name,repo] of targets){
    folder=join(base,name)
    if(repo!=='llm.bussei' && repo!=='bussei')syncHeader(folder,repo)
  }
  folder=join(base,'llm-bussei/site')
  syncLLM(folder,{write:true,jaOnly})
  const backgrounds=['bussei/portal/src/public/images/top27.png','ai-bussei/src/public/images/top21.png','tools-bussei/src/public/images/top26.png']
  if(process.platform==='win32'&&backgrounds.some(path=>!existsSync(join(base,path))))run(base,'powershell.exe',['-NoProfile','-ExecutionPolicy','RemoteSigned','-File',
    join(base,'bussei/migration/backgrounds.ps1')])

  console.log(targets.length+'サイトの事前確認  '+seconds(start))
  async function publish([name,repo]){
    const folder=join(base,name)
    const start=performance.now()
    const remote=remotes.get(repo)
    const env={...process.env,BUSSEI_FETCHED_MAIN:remote??''}
    // Review may import drafts and change the shared glossary even with a clean tree.
    if(remote && repo!=='review.bussei'&&!jaOnly&&unchanged(folder,repo,remote)){
      console.log(repo+'  変更なし')
      return
    }
    console.log('\n['+repo+']')
    if(repo==='llm.bussei'||standalone[repo]){
      await publishStatic(folder,repo,remote)
    }else{
      const prepared=jaOnly?pinEnglish(folder,repo):true
      if(!prepared)return
      const args=['/d','/c','.\\up.cmd']
      if(name==='review-bussei' && !jaOnly)args.push('--drafts','--glossary')
      try{
        const cmd=process.env.ComSpec || 'cmd.exe'
        if(repo==='review.bussei'||repo==='bussei')run(folder,cmd,args,env)
        else await parallelRun(folder,cmd,args,env)
      }
      finally{if(typeof prepared==='function')prepared()}
    }
    const head=git(folder,'rev-parse','HEAD')
    remotes.set(repo,head)
    console.log(repo+'  '+head.slice(0,7)+'  '+seconds(start)+'  https://github.com/rd070672/'+repo+'/actions')
    // Keep local editorial inputs and test fixtures out of the publication report.
    const local={
      'features.bussei':['AGENTS.md','editorial/','scripts/'],
      'review.bussei':['AUTOMATION.md','Start-Arxiv.cmd','daily.json','scripts/','tests/','src/ARTICLE_GUIDE.md'],
      'notes.bussei':['tests/'],
      'tools.bussei':['data-sources/','scripts/'],
      'statics.bussei':['README.md','admin.js','browser-test.cjs','check-ga4.mjs','navigation.test.mjs','serve.mjs','start.cmd','sync.mjs']
    }[repo]||[]
    const rest=git(folder,'status','--short','--','.',...local.map(p=>':(exclude)'+p))
    if(rest)console.warn('未送信の変更があります。\n'+rest)
  }

  // Review updates the shared dictionaries before the independent sends.
  folder=join(base,targets[0][0])
  await publish(targets[0])
  const middle=targets.slice(1,-1)
  const results=await Promise.allSettled(middle.map(publish))
  for(const [i,result] of results.entries()){
    if(result.status==='rejected'){
      folder=join(base,middle[i][0])
      throw result.reason
    }
  }
  // The portal push notifies Actions even when only an article changed.
  folder=join(base,'bussei')
  const marker=join(folder,'portal/.vitepress/source-revisions.json')
  const versions=Object.fromEntries(['review','notes','tools','ai'].map(name=>[name,remotes.get(name+'.bussei')]))
  // A Japanese-only run must keep the last bilingual Features revision.
  const features=remotes.get('features.bussei') ?? (existsSync(marker) && JSON.parse(readFileSync(marker,'utf8')).features)
  if(features)versions.features=features
  const text=JSON.stringify(versions,null,2)+'\n'
  if(!existsSync(marker)||readFileSync(marker,'utf8').replaceAll('\r\n','\n')!==text)writeFileSync(marker,text)
  await publish(targets.at(-1))
  console.log('\n送信処理が終わりました（'+seconds(start)+'）。公開状況は各サイトの GitHub Actions で確認できます。')
}catch(error){
  console.error('\n停止したフォルダ  '+folder+'\n'+error.message)
  process.exitCode=1
}
