<script setup>
import { computed, onMounted, ref } from 'vue'

// Only the public web app URL belongs in the client bundle.
const endpoint = import.meta.env.VITE_CONTACT_URL || ''
const enabled = /^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(endpoint)
const en = ref(false)
onMounted(() => { en.value = document.documentElement.lang === 'en' })
const copy = computed(() => en.value ? {
  heading: 'Send a private message',
  types: ['Correction', 'Problem with a tool', 'Other inquiry'],
  type: 'Topic', url: 'Page URL or DOI (optional)', email: 'Your email (optional, for a reply)',
  body: 'Message (up to 3,000 characters)',
  notice: 'Google Apps Script sends your message to the site editor by email. We use the information only to investigate and respond. Omit confidential or unpublished data.',
  send: 'Send message'
} : {
  heading: '非公開で問い合わせる',
  types: ['記事の訂正', 'ツールの不具合', 'その他'],
  type: 'お問い合わせの種類', url: '該当ページの URL または DOI（任意）', email: '返信先メールアドレス（返信をご希望の場合のみ）',
  body: 'お問い合わせ内容（3,000文字以内）',
  notice: '入力内容は Google Apps Script を通じて運営者にメールで届き、調査と回答にのみ使用します。機密情報や未公開データは記入しないでください。',
  send: '送信する'
})
</script>

<template>
  <form v-if="enabled" :action="endpoint" method="post" translate="no" class="contact">
    <strong>{{ copy.heading }}</strong>
    <input type="hidden" name="lang" :value="en ? 'en' : 'ja'">
    <input hidden name="website" tabindex="-1" autocomplete="off">
    <label>{{ copy.type }}
      <select name="topic" required>
        <option v-for="(type, i) in copy.types" :key="i" :value="['correction','bug','other'][i]">{{ type }}</option>
      </select>
    </label>
    <label>{{ copy.url }}<input name="page" maxlength="500" dir="ltr"></label>
    <label>{{ copy.email }}<input type="email" name="reply" autocomplete="email" maxlength="254"></label>
    <label>{{ copy.body }}<textarea name="message" maxlength="3000" rows="7" required></textarea></label>
    <small>{{ copy.notice }}</small>
    <button type="submit">{{ copy.send }}</button>
  </form>
</template>

<style scoped>
.contact { display:grid; gap:1rem; padding:clamp(.8rem,3vw,1.4rem); border:1px solid var(--vp-c-divider); border-radius:12px; }
.contact strong { font-size:1.2em; }
.contact label, .contact small { min-width:0; line-height:1.6; text-wrap:pretty; }
.contact :is(input:not([hidden],[type=hidden]),textarea,select) { display:block; width:100%; margin-top:.35rem; padding:.6rem .8rem; border:1px solid var(--vp-c-divider); border-radius:6px; color:inherit; background:var(--vp-c-bg-soft); font:inherit; font-size:16px; resize:vertical; }
.contact select { appearance:auto; }
.contact :focus-visible { outline:2px solid var(--vp-c-brand-1); }
.contact button { justify-self:start; padding:.6rem 1.4rem; background:var(--vp-button-brand-bg); color:var(--vp-button-brand-text); border-radius:6px; font-weight:600; }
</style>
