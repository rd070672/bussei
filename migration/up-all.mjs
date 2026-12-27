import { execFileSync } from 'node:child_process'
import { existsSync,readFileSync,writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { join } from 'node:path'

// Windows 版の同梱 Git に less がなくても、子プロセスが端末で停止しないようにする。
process.env.GIT_PAGER='cat'
const targets = [
  ['review-bussei','review.bussei'],
  ['notes-bussei','notes.bussei'],
  ['tools-bussei','tools.bussei'],
  ['ai-bussei','ai.bussei'],
  ['bussei','bussei']
]
const base = fileURLToPath(new URL('../../',import.meta.url))
const args = process.argv.slice(2)
const jaOnly=args[0]==='--ja'
if(jaOnly)args.shift()
process.env.BUSSEI_JA_ONLY=jaOnly?'1':'0'
if (args.length > 1 || (args.length && !['--check','--build','--status'].includes(args[0]))) {
  console.error('使い方  .\\up-all [--ja] [--check | --build | --status]')
  process.exit(2)
}
const mode = args[0] || 'publish'
const git = (cwd,...args) => execFileSync('git',['-c','core.quotepath=false',...args],
  { cwd, encoding:'utf8',windowsHide:true }).trimEnd()
const run = (cwd,cmd,args) => execFileSync(cmd,args,{cwd,stdio:'inherit',windowsHide:true})
// GitHub の main と実際の HTTPS 配信を比較する。ローカルの追跡ブランチやファイルは更新しない。
async function checkDeployment([name,repo]){
  const cwd=join(base,name)
  const host=repo+'.jp'
  const actions='https://github.com/rd070672/'+repo+'/actions'
  try{
    const local=git(cwd,'rev-parse','HEAD')
    const remote=git(cwd,'ls-remote','--exit-code','--heads','origin','main').split(/\s+/)[0]
    const dirty=git(cwd,'status','--porcelain','--untracked-files=normal')!==''
    const response=await fetch('https://'+host+'/revision.txt?ref='+remote,{
      redirect:'error',cache:'no-store',signal:AbortSignal.timeout(20000)
    })
    if(!response.ok) throw Error('HTTP '+response.status)
    const live=(await response.text()).trim()
    if(!/^[0-9a-f]{40}$/.test(live)) throw Error('公開版の識別子を確認できません。')
    const state=[live===remote?'公開済み':'反映待ち・要確認']
    if(local!==remote)state.push('手元と GitHub に差分あり')
    if(dirty)state.push('未コミットの変更あり')
    const ok=live===remote&&local===remote&&!dirty
    const versions='手元 '+local.slice(0,7)+' / GitHub '+remote.slice(0,7)+' / 公開 '+live.slice(0,7)
    return {ok,text:host+'  '+state.join('、')+'  '+versions+(live===remote?'':'\n  '+actions)}
  }catch(error){
    return {ok:false,text:host+'  確認できませんでした。'+error.message+'\n  '+actions}
  }
}
function syncRemote(folder,repo){
  run(folder,'git',['fetch','--quiet','--no-tags','origin','main'])
  const [ahead,behind]=git(folder,'rev-list','--left-right','--count','HEAD...origin/main').split(/\s+/).map(Number)
  if(ahead&&behind)throw Error(repo+' は手元とGitHubの両方にコミットがあります。履歴を確認してください。上書きはしていません。')
  if(behind){
    console.log(repo+'  GitHubの更新 '+behind+' 件を取り込みます。')
    try{run(folder,'git',['merge','--ff-only','origin/main'])}
    catch{throw Error('ローカルの変更と競合するため、GitHubの更新を取り込めませんでした。')}
  }
  if(ahead&&jaOnly&&git(folder,'diff','--name-only','origin/main','HEAD','--',...englishPaths(repo)))throw Error(repo+' に未送信の英語版コミットがあります。日英の公開には .\\up-all を使ってください。')
}
function englishPaths(repo){
  return repo==='bussei'?['portal/.vitepress/theme/english','migration/english','en.cmd']:['.vitepress/theme/english']
}
function pinEnglish(folder,repo,preview,feedsChanged){
 const prefix=repo==='bussei'?'portal/':''
 const revision=prefix+'.vitepress/theme/english-revision.mjs'
 const paths=[prefix+'src',prefix+'.vitepress',...(repo==='ai.bussei'?['data']:[]),...englishPaths(repo).map(p=>':(exclude)'+p),':(exclude)'+revision]
 const changes=git(folder,'status','--porcelain','--',...paths)
 if(!changes&&!(repo==='bussei'&&feedsChanged)){console.log(repo+'  日本語の更新なし');return false}
 const previous=JSON.parse(git(folder,'show','HEAD:'+revision).replace(/^export default /,''))
 const pin=previous.revision&&!previous.selected.length?previous.revision:git(folder,'rev-parse','HEAD')
 console.log(repo+'  日本語のみ。英語版の基準 '+pin.slice(0,7)+'\n'+changes)
 if(!preview){
   const file=join(folder,revision)
   const original=readFileSync(file,'utf8')
   const next='export default '+JSON.stringify({revision:pin,selected:[]})+'\n'
   writeFileSync(file,next)
   // Keep any unpublished choice of English articles in the working tree.
   if(git(folder,'status','--porcelain','--',...englishPaths(repo))||JSON.stringify(JSON.parse(original.replace(/^export default /,'')))!==JSON.stringify(previous))return ()=>writeFileSync(file,original)
 }
 return true
}
let folder,feedsChanged=false
try {
  // 一つでも公開先が違うときは最初の push より前に停止する。
  for (const [name,repo] of targets) {
    folder = join(base,name)
    if (!existsSync(join(folder,'.git')) || !existsSync(join(folder,'up.cmd'))) throw Error('作業フォルダを確認してください。')
    const origin = 'https://rd070672@github.com/rd070672/'+repo+'.git'
    if (git(folder,'branch','--show-current')!=='main' ||
        git(folder,'remote','get-url','--all','origin')!==origin ||
        git(folder,'remote','get-url','--push','--all','origin')!==origin) throw Error('main または origin が想定と異なります。')
    console.log('\n['+repo+']\n'+git(folder,'status','--short','--branch','--untracked-files=all'))
    if(jaOnly&&mode==='--check'){
      const planned=pinEnglish(folder,repo,true,feedsChanged)
      if(planned)feedsChanged=true
    }
    if (mode==='publish') {
      if (git(folder,'diff','--cached','--name-only')) throw Error('ステージ済みの変更があります。個別に確認してください。')
      if (name==='ai-bussei' && !git(folder,'ls-remote','--heads','origin','main')) continue
      syncRemote(folder,repo)
    }
  }
  if (mode==='--status') {
    const results=await Promise.all(targets.map(checkDeployment))
    console.log('\n'+results.map(r=>r.text).join('\n'))
    const complete=results.filter(r=>r.ok).length
    console.log('\n手元・GitHub・公開版が一致し、未コミットの変更もないサイト　'+complete+'/'+targets.length)
    if(complete<targets.length){
      console.log('各サイトの詳細を確認してください。Actions の実行中は、再送せずに完了後にもう一度確認できます。')
      process.exitCode=1
    }
  } else if (process.platform === 'win32') {
    run(base,'powershell.exe',['-NoProfile','-ExecutionPolicy','RemoteSigned','-File',
      join(base,'bussei/migration/backgrounds.ps1'),...(mode==='--check'?['-Check']:[])])
  }
  if (mode==='--check') console.log('\n確認のみ。コミット・送信は行っていません。')
  else if (mode!=='--status') for (const [name,repo] of targets) {
    folder = join(base,name)
    console.log('\n['+repo+'] '+mode)
    if (mode==='--build') {
      process.env.MATH_CACHE = 'disk'
      const cwd = name==='bussei' ? join(folder,'portal') : folder
      if (name!=='bussei') {
        run(cwd,process.execPath,['.vitepress/digest.mjs'])
      }
      run(cwd,process.execPath,['--max-old-space-size=12288','node_modules/vitepress/bin/vitepress.js','build'])
    } else {
      const prepared=jaOnly?pinEnglish(folder,repo,false,feedsChanged):true
      if(!prepared)continue
      feedsChanged=true
      const args=['/d','/c','up.cmd']
      if(name==='review-bussei' && !jaOnly) args.push('--drafts','--glossary')
      try{run(folder,process.env.ComSpec || 'cmd.exe',args)}
      finally{if(typeof prepared==='function')prepared()}
      console.log(repo+'  '+git(folder,'rev-parse','--short','HEAD')+'  https://github.com/rd070672/'+repo+'/actions')
      const rest=git(folder,'status','--short')
      if(rest) console.warn('このサイトの up 対象外の変更が残っています。\n'+rest)
    }
  }
  if(mode==='publish') console.log('\n送信処理が終わりました。Pages の反映状況は .\\up-all --status または各 Actions で確認できます。')
} catch(error) {
  console.error('\n停止したフォルダ  '+folder+'\n'+error.message)
  process.exitCode=1
}
