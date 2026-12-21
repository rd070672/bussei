<script setup>
import { onMounted, ref } from 'vue'

// The public web app URL is the only delivery setting sent to browsers.
const defaultEndpoint = 'https://script.google.com/macros/s/AKfycbxUVV7IuxdOJ9VT0HZcn0_QPZWKPZ3fUK4QA4x748T8K46vneACIwVD1WLStp9UhVtCWw/exec'
const endpoint = import.meta.env.VITE_CONTACT_URL?.trim() || defaultEndpoint
const enabled = /^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(endpoint)
const lang = ref('ja')
onMounted(() => { if (document.documentElement.lang === 'en') lang.value = 'en' })
</script>

<template>
  <form class="contact" :action="enabled ? endpoint : undefined" method="post"
        @submit="!enabled && $event.preventDefault()">
    <p v-if="!enabled" class="unavailable" role="status">フォームの送信は現在ご利用いただけません。下記の X アカウントからご連絡ください。</p>
    <fieldset :disabled="!enabled">
      <input type="hidden" name="lang" :value="lang">
      <input hidden name="website" tabindex="-1" autocomplete="off">
      <label>お問い合わせの種類
        <select name="topic" required>
          <option value="correction">記事の訂正</option>
          <option value="bug">ツールの不具合</option>
          <option value="other">その他のお問い合わせ</option>
        </select>
      </label>
      <label>該当ページの URL または DOI（任意）
        <input name="page" maxlength="500" dir="ltr" spellcheck="false">
      </label>
      <label>返信先メールアドレス（任意）
        <input type="email" name="reply" autocomplete="email" maxlength="254" dir="ltr">
      </label>
      <label>本文（必須・3,000字以内）
        <textarea name="message" maxlength="3000" rows="7" required></textarea>
      </label>
      <small>入力内容は Google Apps Script 経由で運営者にメールで届きます。機密情報や未公開の研究データは記入しないでください。</small>
      <button type="submit">送信する</button>
    </fieldset>
  </form>
</template>

<style scoped>
.contact { margin:1.5rem 0; padding:clamp(1rem,3vw,1.5rem); border:1px solid var(--vp-c-divider); border-radius:12px; }
.contact fieldset { display:grid; gap:1.1rem; min-width:0; margin:0; border:0; padding:0; }
.contact .unavailable { margin:0 0 1.2rem; padding:.65rem .9rem; background:var(--vp-c-bg-soft); border-left:3px solid var(--vp-c-brand-1); }
.contact label { font-weight:600; }
.contact small { font-size:.9rem; color:var(--vp-c-text-2); }
.contact label, .contact small { min-width:0; line-height:1.6; text-wrap:pretty; }
.contact :is(input:not([hidden],[type=hidden]),textarea,select) { display:block; width:100%; min-width:0; box-sizing:border-box; margin-top:.35rem; padding:.6rem .8rem; border:1px solid var(--vp-c-divider); border-radius:6px; color:inherit; background:var(--vp-c-bg-soft); font:inherit; font-size:16px; font-weight:400; }
.contact select { appearance:auto; }
.contact textarea { resize:vertical; }
.contact :disabled:is(input,textarea,select,button) { opacity:.6; cursor:not-allowed; }
.contact :focus-visible { outline:2px solid var(--vp-c-brand-1); }
.contact button { justify-self:start; padding:.6rem 1.4rem; background:var(--vp-button-brand-bg); color:var(--vp-button-brand-text); border-radius:6px; font-weight:600; }
.contact button:enabled:hover { background:var(--vp-button-brand-hover-bg); }
@media (max-width:520px) { .contact button { width:100%; } }
</style>
