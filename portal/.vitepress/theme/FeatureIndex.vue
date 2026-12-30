<script setup>
import plan from '../../src/features/plan.json'
import FeatureCover from './FeatureCover.vue'
</script>

<template>
  <main class="bussei-frame features">
    <header>
      <h1>Features <span>特集</span></h1>
      <p>物質と社会のつながりを、データと図解で読み解きます。</p>
    </header>
    <FeatureCover index />
    <nav aria-label="特集の分野">
      <a v-for="group in plan" :key="group.id" :href="'#'+group.id">{{ group.name }}</a>
    </nav>
    <div class="groups">
      <section v-for="(group,i) in plan" :key="group.id" :id="group.id">
        <h2><span>0{{ i+1 }}</span>{{ group.name }}</h2>
        <ul>
          <li v-for="[title,visual] in group.topics" :key="title">
            <div><h3>{{ title }}</h3><p>{{ visual }}</p></div>
            <small>準備中</small>
          </li>
        </ul>
      </section>
    </div>
    <aside>
      <h2>データと出典について</h2>
      <p>各記事では、図表と本文に原著論文や公的統計などの出典を示します。実測値、推計値、予測値を区別し、対象年、単位、比較条件、集計方法を明記します。</p>
    </aside>
  </main>
</template>

<style scoped>
.features {--line:var(--vp-c-divider);margin-block:clamp(26px,4vw,60px);color:var(--vp-c-text-1)}
header {display:flex;gap:8px 32px;align-items:baseline;flex-wrap:wrap}
h1 {font-size:clamp(36px,4.4vw,60px);letter-spacing:-.04em;font-weight:700;line-height:1.15;color:var(--vp-c-brand-1)}
h1 span {font-size:17px;letter-spacing:.08em;margin-left:6px;font-weight:500}
header p,aside p {line-height:1.8;font-size:15px}
nav {display:flex;flex-wrap:wrap;gap:5px 24px;margin:18px 0 38px}
nav a {display:flex;align-items:center;font-size:14px;color:var(--vp-c-brand-1);padding:5px 0}
nav a::before {content:"↓";margin-right:5px}
nav a:hover {text-decoration:underline;text-underline-offset:4px}
.groups {display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:52px clamp(30px,5vw,78px)}
.groups h2,aside h2 {font-weight:650;line-height:1.4;font-size:clamp(18px,1.7vw,23px)}
.groups h2 {display:flex;align-items:baseline;gap:14px;padding-bottom:14px;border-bottom:2px solid var(--vp-c-brand-1)}
h2 span {font:500 16px var(--vp-font-family-mono);color:var(--vp-c-text-2)}
ul {padding:0;margin:0;list-style:none}
li {display:flex;gap:12px;align-items:center;justify-content:space-between;border-bottom:1px solid var(--line);padding:15px 0;line-height:1.55}
h3 {font-weight:550;font-size:16px;text-wrap:pretty}
li p {font-size:13px;color:var(--vp-c-text-2);margin-top:3px}
small {font-size:12px;white-space:nowrap;color:var(--vp-c-text-2)}
aside {margin-top:48px;background:var(--vp-c-bg-soft);padding:24px}
aside h2 {font-size:17px;margin-bottom:6px}
@media(max-width:850px){
 .groups {grid-template-columns:minmax(0,1fr);gap:36px}
 nav {column-gap:16px;margin-bottom:26px}
 nav a {font-size:13px}
 header p,aside p {font-size:14px}
 aside {padding:18px}
}
</style>
