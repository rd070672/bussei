import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync,mkdirSync,writeFileSync,readFileSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {writeSitemap} from './sitemap.mjs'

test('Standalone sitemaps list only published, indexable pages on their own host',t=>{
  const dir=mkdtempSync(join(tmpdir(),'bussei-sitemap-'))
  t.after(()=>rmSync(dir,{recursive:true,force:true}))
  const put=(path,text)=>writeFileSync(join(dir,path),text)
  const get=path=>readFileSync(join(dir,path),'utf8')
  mkdirSync(join(dir,'en'))
  put('index.html','<head></head>')
  put('en/index.html','<head><meta name="robots" content="noindex,follow"></head>')
  put('panel.html','<head></head>')
  for(const site of ['jobs','statics','llm','features']){
    const host=site+'.bussei.jp'
    put('CNAME',host+'\n')
    writeSitemap(dir,['index.html','en/index.html','index.html'])
    assert.deepEqual(get('sitemap.xml').match(/<loc>.*?<\/loc>/g),['<loc>https://'+host+'/</loc>'])
    assert.ok(get('robots.txt').includes('Sitemap: https://'+host+'/sitemap.xml\n'))
  }
  assert.throws(()=>writeSitemap(dir,['../index.html']),/Unexpected page/)
  put('en/index.html','<link rel="canonical" href="https://other.example/">')
  assert.throws(()=>writeSitemap(dir,['en/index.html']),/Unexpected canonical/)
})
