import { execFileSync } from 'node:child_process'
import { existsSync,readFileSync,writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { join } from 'node:path'
import { syncLLM } from './llm-site.mjs'

process.env.GIT_PAGER='cat'
const targets = [
  ['review-bussei','review.bussei'],
  ['notes-bussei','notes.bussei'],
  ['tools-bussei','tools.bussei'],
  ['ai-bussei','ai.bussei'],
  ['llm-bussei/site','llm.bussei'],
  ['bussei','bussei']
]
const base = fileURLToPath(new URL('../../',import.meta.url))
const args = process.argv.slice(2)
const jaOnly = args.length===1 && args[0]==='--ja'
if(args.length && !jaOnly){
  console.error('日英の公開は .\\up-all、日本語のみの公開は .\\up-ja を使ってください。')
  process.exit(2)
}
process.env.BUSSEI_JA_ONLY=jaOnly?'1':'0'
const git = (cwd,...args) => execFileSync('git',['-c','core.quotepath=false',...args],
  { cwd, encoding:'utf8',windowsHide:true }).trimEnd()
const run = (cwd,cmd,args) => execFileSync(cmd,args,{cwd,stdio:'inherit',windowsHide:true})

function englishPaths(repo){
  if(repo==='llm.bussei')return ['en','llm/assistant/en-*.js']
  return repo==='bussei'?['portal/.vitepress/theme/english','migration/english','en.cmd']:['.vitepress/theme/english']
}
function prepare(folder,repo){
  const origin='https://rd070672@github.com/rd070672/'+repo+'.git'
  if(!existsSync(join(folder,'.git')) || !existsSync(join(folder,repo==='llm.bussei'?'index.html':'up.cmd')))
    throw Error('作業フォルダを確認してください。')
  if(repo==='llm.bussei'&&!existsSync(join(folder,'panel.html')))
    throw Error('LLMの公開に必要な panel.html がありません。')
  if(git(folder,'branch','--show-current')!=='main' ||
     git(folder,'remote','get-url','--all','origin')!==origin ||
     git(folder,'remote','get-url','--push','--all','origin')!==origin)
    throw Error('main または origin が想定と異なります。')
  if(git(folder,'diff','--cached','--name-only'))throw Error('ステージ済みの変更があります。個別に確認してください。')
  git(folder,'var','GIT_AUTHOR_IDENT')
  git(folder,'var','GIT_COMMITTER_IDENT')
  run(folder,'git',['fetch','--quiet','--no-tags','origin','main'])
  const [ahead,behind]=git(folder,'rev-list','--left-right','--count','HEAD...origin/main').split(/\s+/).map(Number)
  if(ahead && behind)throw Error('手元と GitHub の両方に新しいコミットがあります。履歴を確認してください。')
  if(behind)run(folder,'git',['merge','--ff-only','origin/main'])
  if(ahead && jaOnly && git(folder,'diff','--name-only','origin/main','HEAD','--',...englishPaths(repo)))
    throw Error('未送信の英語版コミットがあります。日英の公開には .\\up-all を使ってください。')
}
function syncHeader(folder){
  for(const name of ['brand.css','Bussei.vue']){
    const file='.vitepress/theme/'+name
    const source=readFileSync(join(base,'bussei/portal',file),'utf8')
    const target=join(folder,file)
    if(source.replaceAll('\r\n','\n')===readFileSync(target,'utf8').replaceAll('\r\n','\n'))continue
    if(git(folder,'diff','--name-only','--',file))throw Error(file+' にサイト固有の変更があります。共通版との差分を確認してください。')
    writeFileSync(target,source)
  }
}
function pinEnglish(folder,repo,feedsChanged){
 const prefix=repo==='bussei'?'portal/':''
 const revision=prefix+'.vitepress/theme/english-revision.mjs'
 const paths=[prefix+'src',prefix+'.vitepress',...(repo==='ai.bussei'?['data']:[]),...englishPaths(repo).map(p=>':(exclude)'+p),':(exclude)'+revision]
 const changes=git(folder,'status','--porcelain','--',...paths)
 if(!changes&&!(repo==='bussei'&&feedsChanged)){console.log(repo+'  日本語の更新なし');return false}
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

// LLM は静的サイト。lab の開発ファイルを含めず、site 内の配信ファイルを送信する。
function publishLLM(folder){
  const paths=['.gitattributes','index.html','panel.html','faq/index.html','faq.json','en','portal.css','site.css','site.js',
    'bussei.svg','*.webp','*.png','CNAME','.nojekyll','llm/assistant/*.js','llm/assistant/*.wasm',
    'llm/llama-license.txt','.github/workflows/deploy.yml']
  if(jaOnly)paths.push(...englishPaths('llm.bussei').map(p=>':(exclude)'+p))
  run(folder,'git',['add','--',...paths])
  run(folder,'git',['-c','core.whitespace=cr-at-eol','diff','--cached','--check'])
  if(git(folder,'diff','--cached','--name-only'))run(folder,'git',['commit','-m','Update llm.bussei'])
  run(folder,'git',['push','origin','main'])
}

let folder,feedsChanged=false
try {
  // 全サイトの送信先と履歴を確認してから公開を始める。
  for(const [name,repo] of targets){
    folder=join(base,name)
    prepare(folder,repo)
    if(repo!=='llm.bussei' && repo!=='bussei')syncHeader(folder)
  }
  folder=join(base,'llm-bussei/site')
  syncLLM(folder,{write:true,jaOnly})
  if(process.platform==='win32')run(base,'powershell.exe',['-NoProfile','-ExecutionPolicy','RemoteSigned','-File',
    join(base,'bussei/migration/backgrounds.ps1')])

  for(const [name,repo] of targets){
    folder=join(base,name)
    console.log('\n['+repo+']')
    if(repo==='llm.bussei'){
      publishLLM(folder)
    }else{
      const prepared=jaOnly?pinEnglish(folder,repo,feedsChanged):true
      if(!prepared)continue
      feedsChanged=true
      const args=['/d','/c','up.cmd']
      if(name==='review-bussei' && !jaOnly)args.push('--drafts','--glossary')
      try{run(folder,process.env.ComSpec || 'cmd.exe',args)}
      finally{if(typeof prepared==='function')prepared()}
    }
    console.log(repo+'  '+git(folder,'rev-parse','--short','HEAD')+'  https://github.com/rd070672/'+repo+'/actions')
    // Keep local editorial inputs and test fixtures out of the publication report.
    const local={
      'review.bussei':['AUTOMATION.md','Start-Arxiv.cmd','daily.json','scripts/','tests/','src/ARTICLE_GUIDE.md'],
      'notes.bussei':['tests/'],
      'tools.bussei':['data-sources/','scripts/']
    }[repo]||[]
    const rest=git(folder,'status','--short','--','.',...local.map(p=>':(exclude)'+p))
    if(rest)console.warn('未送信の変更があります。\n'+rest)
  }
  console.log('\n送信処理が終わりました。公開状況は各サイトの GitHub Actions で確認できます。')
}catch(error){
  console.error('\n停止したフォルダ  '+folder+'\n'+error.message)
  process.exitCode=1
}
