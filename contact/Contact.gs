// Deploy as the owner of the receiving mailbox. No client-supplied recipients.
function doPost(event) {
  const input = event && event.parameter || {}
  const en = input.lang === 'en'
  const result = (ja, english) => HtmlService.createHtmlOutput(
    '<main lang="' + (en ? 'en' : 'ja') + '" style="max-width:38rem;margin:10vh auto;padding:1rem;font:18px/1.7 system-ui">' +
    '<h1>Bussei.jp</h1><p>' + (en ? english : ja) + '</p>' +
    '<a target="_top" href="https://bussei.jp/' + (en ? 'en/' : '') + 'contact">' +
    (en ? 'Back to Contact' : 'お問い合わせに戻る') + '</a></main>'
  ).addMetaTag('viewport', 'width=device-width, initial-scale=1')
  const failure = () => result('送信できませんでした。時間をおいて再度お試しください。', 'Your message could not be sent. Please try again later.')
  const topics = { correction: '訂正依頼', bug: '不具合', other: 'お問い合わせ' }
  const message = String(input.message || '').trim()
  const reply = String(input.reply || '').trim()
  const page = String(input.page || '').trim()
  if (input.website || !Object.prototype.hasOwnProperty.call(topics, input.topic) ||
      !message || message.length > 3000 || page.length > 500 || /[\r\n]/.test(page) ||
      reply.length > 254 || (reply && !/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(reply))) {
    return result('入力内容をご確認のうえ、再送してください。', 'Check your entries and try again.')
  }
  const lock = LockService.getScriptLock()
  if (!lock.tryLock(3000)) return failure()
  try {
    const recipient = Session.getEffectiveUser().getEmail()
    const cache = CacheService.getScriptCache()
    if (!recipient || cache.get('sent') || MailApp.getRemainingDailyQuota() < 1) return failure()
    MailApp.sendEmail({
      to: recipient,
      subject: '[Bussei.jp] ' + topics[input.topic],
      body: 'URL / DOI: ' + (page || '—') + '\n返信先: ' + (reply || '—') + '\n\n' + message,
      ...(reply ? {replyTo: reply} : {})
    })
    cache.put('sent', '1', 15)
    return result('お問い合わせを送信しました。ご連絡ありがとうございます。', 'Thank you. Your message has been sent.')
  } catch (err) {
    return failure()
  } finally {
    lock.releaseLock()
  }
}

// Run only from the script editor. Do not log an address or send mail.
function checkContact() {
  console.log('宛先を取得できるか', !!Session.getEffectiveUser().getEmail())
  console.log('本日の送信可能数', MailApp.getRemainingDailyQuota())
}
