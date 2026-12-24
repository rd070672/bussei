import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'

function receiver(quota=5) {
  const mail=[]
  const logs=[]
  const cache=new Map()
  const app={
    console:{log:(...args)=>logs.push(args)},
    HtmlService:{createHtmlOutput:html=>({addMetaTag:()=>html})},
    Session:{getEffectiveUser:()=>({getEmail:()=>'owner@example.com'})},
    MailApp:{getRemainingDailyQuota:()=>quota,sendEmail:message=>mail.push(message)},
    CacheService:{getScriptCache:()=>({get:k=>cache.get(k),put:(k,v)=>cache.set(k,v)})},
    LockService:{getScriptLock:()=>({tryLock:()=>true,releaseLock:()=>{}})}
  }
  runInNewContext(readFileSync(new URL('Contact.gs',import.meta.url),'utf8'),app)
  return {mail,logs,check:app.checkContact,send:input=>app.doPost({parameter:{topic:'correction',message:'Test',...input}})}
}
test('general inquiries are the default and use the existing receiver topic',()=>{
  const form = readFileSync(new URL('../portal/.vitepress/ContactForm.vue',import.meta.url),'utf8')
  const options = [...form.matchAll(/<option value="(\w+)">([^<]+)<\/option>/g)]
  assert.deepEqual(options.map(o=>o[1]),['other','correction','bug'])
  assert.equal(options[0][2],'一般的なお問い合わせ')
  const {mail,send}=receiver()
  send({topic:options[0][1]})
  assert.equal(mail[0].subject,'[Bussei.jp] お問い合わせ')
})
test('editor permission check reveals only mailbox availability and remaining quota',()=>{
  const {logs,mail,check}=receiver()
  check()
  assert.deepEqual(logs,[['宛先を取得できるか',true],['本日の送信可能数',5]])
  assert.equal(mail.length,0)
})
test('private report goes only to the executing account',()=>{
  const {mail,send}=receiver()
  const response=send({lang:'en',message:'<private>',to:'bad@example.com',reply:'reader@example.com'})
  assert.match(response,/has been sent/)
  assert.doesNotMatch(response,/private|example.com/)
  assert.equal(mail[0].to,'owner@example.com')
  assert.equal(mail[0].replyTo,'reader@example.com')
  assert.match(mail[0].body,/<private>/)
  assert.match(send({}),/送信できません/)
  assert.equal(mail.length,1)
})
test('anonymous reports work without disclosing the mailbox',()=>{
  const {mail,send}=receiver()
  assert.match(send({}),/送信しました/)
  assert.ok(!mail[0].replyTo)
})
test('malformed, duplicate and over-quota requests do not send mail',()=>{
  const {mail,send}=receiver()
  for(const bad of [{website:'spam'},{message:' '},{message:'a'.repeat(3001)},{reply:'invalid'},{reply:'a@b.c\nCc: x@y.z'},{topic:'__proto__'}])assert.match(send(bad),/ご確認/)
  assert.equal(mail.length,0)
  assert.match(receiver(0).send({}),/送信できません/)
})
