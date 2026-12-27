import { execFile, execFileSync } from 'node:child_process'
import { promisify } from 'node:util'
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
  if(!existsSync(join(folder,'.git')) || !existsSync(join(folder,repo==='llm.bussei'?'index.html':'up.cmd')))
    throw Error('作業フォルダを確認してください。')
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
    await query(cwd,'-c','maintenance.auto=false','fetch','--quiet','--no-tags','origin','main')
    return [repo,await query(cwd,'rev-parse','--verify','FETCH_HEAD^{commit}')]
  }catch(error){throw Error(repo+' の履歴を取得できません。'+error.message)}
}
function reconcile(folder,repo,remote){
  const [ahead,behind]=git(folder,'rev-list','--left-right','--count','HEAD...'+remote).split(/\s+/).map(Number)
  if(ahead && behind)throw Error('手元と GitHub の両方に新しいコミットがあります。履歴を確認してください。')
  if(behind)run(folder,'git',['merge','--ff-only',remote])
  if(ahead && jaOnly && git(folder,'diff','--name-only',remote,'HEAD','--',...englishPaths(repo)))
    throw Error('未送信の英語版コミットがあります。日英の公開には .\\up-all を使ってください。')
}
// Compare the actual commit as well as the files. A clean tree can still need a retry.
function unchanged(folder,repo,remote){
  const lines=git(folder,'status','--porcelain=v2','--branch','--no-ahead-behind').split('\n')
  return lines.includes('# branch.oid '+remote) && lines.every(line=>
    line.startsWith('# ') ||
    repo==='notes.bussei' && line.startsWith('? tests/') ||
    repo==='tools.bussei' && /^\? (data-sources|scripts)\//.test(line))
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

// LLM は静的サイト。lab の開発ファイルを含めず、site 内の配信ファイルを送信する。
async function publishLLM(folder,remote){
  const paths=['.gitattributes','index.html','panel.html','faq/index.html','faq.json','en','portal.css','site.css','site.js',
    'bussei.svg','*.webp','*.png','CNAME','.nojekyll','llm/assistant/*.js','llm/assistant/*.wasm',
    'llm/llama-license.txt','.github/workflows/deploy.yml']
  if(jaOnly)paths.push(...englishPaths('llm.bussei').map(p=>':(exclude)'+p))
  run(folder,'git',['add','--',...paths])
  run(folder,'git',['-c','core.whitespace=cr-at-eol','diff','--cached','--check'])
  if(git(folder,'diff','--cached','--name-only'))run(folder,'git',['commit','-m','Update llm.bussei'])
  if(git(folder,'rev-parse','HEAD')!==remote)await parallelRun(folder,'git',['push','origin','main'])
}

let folder=base
try {
  // 全サイトの送信先と履歴を確認してから公開を始める。
  const start=performance.now()
  await Promise.all(targets.map(prepare))
  const remotes=new Map(await Promise.all(targets.map(fetchMain)))
  for(const [name,repo] of targets){
    folder=join(base,name)
    reconcile(folder,repo,remotes.get(repo))
  }
  for(const [name,repo] of targets){
    folder=join(base,name)
    if(repo!=='llm.bussei' && repo!=='bussei')syncHeader(folder)
  }
  folder=join(base,'llm-bussei/site')
  syncLLM(folder,{write:true,jaOnly})
  const backgrounds=['bussei/portal/src/public/images/top27.png','ai-bussei/src/public/images/top21.png','tools-bussei/src/public/images/top26.png']
  if(process.platform==='win32'&&backgrounds.some(path=>!existsSync(join(base,path))))run(base,'powershell.exe',['-NoProfile','-ExecutionPolicy','RemoteSigned','-File',
    join(base,'bussei/migration/backgrounds.ps1')])

  console.log('6サイトの事前確認  '+seconds(start))
  async function publish([name,repo]){
    const folder=join(base,name)
    const start=performance.now()
    const remote=remotes.get(repo)
    const env={...process.env,BUSSEI_FETCHED_MAIN:remote}
    // Review may import drafts and change the shared glossary even with a clean tree.
    if(repo!=='review.bussei'&&!jaOnly&&unchanged(folder,repo,remote)){
      console.log(repo+'  変更なし')
      return
    }
    console.log('\n['+repo+']')
    if(repo==='llm.bussei'){
      await publishLLM(folder,remote)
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
      'review.bussei':['AUTOMATION.md','Start-Arxiv.cmd','daily.json','scripts/','tests/','src/ARTICLE_GUIDE.md'],
      'notes.bussei':['tests/'],
      'tools.bussei':['data-sources/','scripts/']
    }[repo]||[]
    const rest=git(folder,'status','--short','--','.',...local.map(p=>':(exclude)'+p))
    if(rest)console.warn('未送信の変更があります。\n'+rest)
  }

  // Review updates the shared dictionaries. The four independent sends may then overlap.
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
  const versions=Object.fromEntries(['review','notes','tools','ai'].map(name=>[name,remotes.get(name+'.bussei')]))
  const marker=join(folder,'portal/.vitepress/source-revisions.json')
  const text=JSON.stringify(versions,null,2)+'\n'
  if(!existsSync(marker)||readFileSync(marker,'utf8').replaceAll('\r\n','\n')!==text)writeFileSync(marker,text)
  await publish(targets.at(-1))
  console.log('\n送信処理が終わりました（'+seconds(start)+'）。公開状況は各サイトの GitHub Actions で確認できます。')
}catch(error){
  console.error('\n停止したフォルダ  '+folder+'\n'+error.message)
  process.exitCode=1
}
