import { execFileSync } from 'node:child_process'
import { existsSync } from 'node:fs'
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
if (args.length > 1 || (args.length && !['--check','--build'].includes(args[0]))) {
  console.error('使い方  .\\up-all [--check | --build]')
  process.exit(2)
}
const mode = args[0] || 'publish'
const git = (cwd,...args) => execFileSync('git',['-c','core.quotepath=false',...args],
  { cwd, encoding:'utf8',windowsHide:true }).trimEnd()
const run = (cwd,cmd,args) => execFileSync(cmd,args,{cwd,stdio:'inherit',windowsHide:true})
let folder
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
    if (mode==='publish') {
      if (git(folder,'diff','--cached','--name-only')) throw Error('ステージ済みの変更があります。個別に確認してください。')
      if (name==='ai-bussei' && !git(folder,'ls-remote','--heads','origin','main')) continue
      run(folder,'git',['fetch','--quiet','--no-tags','origin','main'])
      run(folder,'git',['merge-base','--is-ancestor','origin/main','HEAD'])
    }
  }
  if (process.platform === 'win32') {
    run(base,'powershell.exe',['-NoProfile','-ExecutionPolicy','RemoteSigned','-File',
      join(base,'bussei/migration/backgrounds.ps1'),...(mode==='--check'?['-Check']:[])])
  }
  if (mode==='--check') console.log('\n確認のみ。コミット・送信は行っていません。')
  else for (const [name,repo] of targets) {
    folder = join(base,name)
    console.log('\n['+repo+'] '+mode)
    if (mode==='--build') {
      process.env.MATH_CACHE = 'disk'
      const cwd = name==='bussei' ? join(folder,'portal') : folder
      if (name!=='bussei') {
        run(cwd,process.execPath,['--test','tests/*.test.mjs'])
        run(cwd,process.execPath,['.vitepress/digest.mjs'])
      }
      run(cwd,process.execPath,['--max-old-space-size=12288','node_modules/vitepress/bin/vitepress.js','build'])
    } else {
      run(folder,process.env.ComSpec || 'cmd.exe',['/d','/c','up.cmd'])
      console.log(repo+'  '+git(folder,'rev-parse','--short','HEAD')+'  https://github.com/rd070672/'+repo+'/actions')
      const rest=git(folder,'status','--short')
      if(rest) console.warn('このサイトの up 対象外の変更が残っています。\n'+rest)
    }
  }
  if(mode==='publish') console.log('\n送信処理が終わりました。Pages の反映状況は各 Actions で確認できます。')
} catch(error) {
  console.error('\n停止したフォルダ  '+folder+'\n'+error.message)
  process.exitCode=1
}
