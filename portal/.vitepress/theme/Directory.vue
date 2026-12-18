<script setup>
import review from '../../src/feed-review.json'
import notes from '../../src/feed-notes.json'
import tools from '../../src/feed-tools.json'
const sections = [
  {name:'Review', color:'#2563EB', verb:'論文を読む', intro:'arXiv の新着論文を中心に、研究の問い、手法、結果を日本語で読み解きます。',items:review},
  {name:'Notes', color:'#0D9488', verb:'原理を学ぶ', intro:'物性の基礎から試料作製、計測、シミュレーション、データ解析までを分野別に学べます。',items:notes},
  {name:'Tools', color:'#7C3AED', verb:'計算する', intro:'単位の換算、物性値の検索、回折図形の計算や結晶構造の可視化をブラウザで行えます。',items:tools}
].map(s=>({...s, url:'https://'+s.name.toLowerCase()+'.bussei.jp'}))
</script>
<template>
  <main class="portal">
    <header>
      <div>
        <p>CONDENSED MATTER &amp; MATERIALS SCIENCE</p>
        <h1>Bussei</h1>
        <h2>物性物理と材料科学を、<span>論文・原理・計算から。</span></h2>
      </div>
    </header>
    <div class="directory">
      <section v-for="s in sections" :key="s.name" :style="{'--tint': s.color}">
        <a class="landing" :href="s.url+'/'">
          <div><h2>{{s.name}}</h2><span aria-hidden="true">↗</span></div>
          <strong>{{s.verb}}</strong>
          <p>{{s.intro}}</p>
        </a>
        <h3>{{s.name==='Tools'?'主なツール':'新着記事'}}</h3>
        <ul>
          <li v-for="item in s.items" :key="item.path">
            <a :href="s.url+item.path"><small>{{item.detail}}</small>{{item.title}}</a>
          </li>
        </ul>
      </section>
    </div>
  </main>
</template>
<style scoped>
.portal { --edge:clamp(22px,5vw,72px); padding-bottom:64px }
header { color:white; background:linear-gradient(90deg,#07182d 4%,#0a203ad9 42%,#0e244333),url('/images/crystal.jpg') center 62%/cover; padding:clamp(44px,6vw,86px) var(--edge) clamp(74px,8vw,106px) }
header div,.directory {max-width:1112px;margin:auto}
header p {font-size:clamp(10px,1.3vw,13px);letter-spacing:.15em;color:#b4d8ff;font-weight:600}
h1 {font-weight:700;letter-spacing:-.055em;font-size:clamp(52px,6.6vw,90px);line-height:1.18;margin:12px 0 18px}
header h2 {font-size:clamp(17px,2vw,23px);line-height:1.7;word-break:keep-all;letter-spacing:.04em}
.directory {display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:clamp(16px,2.2vw,32px);margin-top:-36px;width:calc(100% - var(--edge) * 2)}
.landing {display:block;background:var(--vp-c-bg);border:1px solid var(--vp-c-divider);border-top:4px solid var(--tint);border-radius:14px;padding:clamp(18px,2vw,28px);box-shadow:0 10px 30px #0a23450b;transition:box-shadow .2s}
.landing div {display:flex;align-items:center;justify-content:space-between}
.landing h2 {font-size:32px;line-height:1.35;letter-spacing:-.035em;font-weight:680}
.landing span {color:var(--tint);font-size:24px;background:color-mix(in srgb,var(--tint) 9%,var(--vp-c-bg));border-radius:50%;width:40px;line-height:40px;text-align:center}
.landing:hover {box-shadow:0 8px 24px color-mix(in srgb,var(--tint) 16%,transparent)}
.landing:hover span {background:var(--tint);color:white}
strong {display:block;margin:9px 0;font-size:16px}
.landing p {font-size:14px;line-height:1.85;color:var(--vp-c-text-2)}
h3 {font-size:16px;font-weight:650;margin:32px 0 0;display:flex;align-items:center;gap:9px}
h3::before {content:'';width:8px;height:8px;border-radius:50%;background:var(--tint)}
li {border-bottom:1px solid var(--vp-c-divider)}
li a {display:block;line-height:1.65;font-weight:550;font-size:15px;padding:16px 0;overflow-wrap:anywhere}
small {display:block;color:var(--vp-c-text-2);font-size:12px;margin-bottom:5px;font-weight:450}
li a:hover {text-decoration:underline;text-decoration-color:var(--tint);text-underline-offset:4px}
@media(min-width:801px){.landing {min-height:196px}section{display:grid;grid-template-rows:subgrid;grid-row:span 3;row-gap:0}}
@media(max-width:800px){.directory{display:flex;flex-direction:column;gap:36px}h3{margin-top:20px}li a{padding:12px 0}header h2 span{display:block}
section{display:contents}.landing{order:-1;padding:14px 18px}.landing h2{font-size:24px}.landing div{float:right;flex-direction:row-reverse;gap:6px}.landing span{font-size:16px;width:26px;line-height:26px}
.landing strong{margin:4px 0 12px}.landing p{clear:both}
.directory{gap:12px}
section:nth-child(1)>*{--tint:#2563eb}section:nth-child(2)>*{--tint:#0d9488}section:nth-child(3)>*{--tint:#7c3aed}
section:nth-child(1) h3::after{content:"・Review"}section:nth-child(2) h3::after{content:"・Notes"}}
</style>
