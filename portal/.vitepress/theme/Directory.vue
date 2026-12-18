<script setup>
import review from '../../src/feed-review.json'
import notes from '../../src/feed-notes.json'
import tools from '../../src/feed-tools.json'

const sections = [
  {name:'Review', tint:'#2563EB', verb:'論文を読む', intro:'arXiv の新着論文を、研究の問いから結論を支える図表まで読み解きます。', items:review,
    icon:'M4 4h12v16H4z M16 7h4v13h-4 M7 8h6 M7 12h6 M7 16h3'},
  {name:'Notes', tint:'#0D9488', verb:'原理を学ぶ', intro:'物質の性質を決める仕組みと、その測定法を図や数式、演習を通して学べます。',items:notes,
    icon:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14 M5 9l4 1 M15 10l4-1'},
  {name:'Tools', tint:'#7C3AED', verb:'計算する', intro:'結晶構造の可視化から回折パターンの計算まで、ブラウザで条件を変えて試せます。',items:tools,
    icon:'M3 3v18h18 M6 16l4-6 4 3 6-9 M16 4h4v4'}
].map(s=>({...s,url:'https://'+s.name.toLowerCase()+'.bussei.jp'}))
function detail(text) {
  return text.replace(/^(\d{4})年(\d{1,2})月(\d{1,2})日/,(_,y,m,d)=>[y,m.padStart(2,'0'),d.padStart(2,'0')].join('-'))
}
</script>
<template>
  <main class="portal bussei-frame">
    <nav aria-label="分野別サイト" class="gateways">
      <a v-for="s in sections" :key="s.name" class="landing" :href="s.url+'/'" :style="{'--tint':s.tint}">
        <div class="name">
          <svg class="symbol" viewBox="0 0 24 24" aria-hidden="true"><path :d="s.icon"/></svg>
          <h2>{{ s.name }}</h2>
          <svg class="arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 19 19 5M6 5h13v13"/></svg>
        </div>
        <strong>{{ s.verb }}</strong>
        <p :title="s.intro">{{ s.intro }}</p>
      </a>
    </nav>
    <div class="digest">
      <section v-for="s in sections" :key="s.name" :style="{'--tint':s.tint}">
        <h2><span>{{ s.name }}</span>{{ s.name==='Tools'?'主なツール':'新着記事' }}</h2>
        <ul>
          <li v-for="item in s.items" :key="item.path">
            <a class="entry" :href="s.url+item.path" :title="item.title">
              <small>{{ detail(item.detail) }}</small>
              <span>{{ item.title }}</span>
            </a>
          </li>
        </ul>
      </section>
    </div>
  </main>
</template>
<style scoped>
.portal { position:relative; margin-top:-64px; --gap:clamp(16px,1.8vw,24px) }
.gateways,.digest { display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:var(--gap) }
.digest {margin-top:40px}
section,li,.landing,.entry {min-width:0}
.landing,.entry {
  display:block; overflow:hidden; border:1px solid var(--vp-c-divider);
  background:var(--vp-c-bg); color:var(--vp-c-text-1); text-decoration:none;
  transition:box-shadow .18s,border-color .18s;
}
.landing { padding:clamp(18px,1.8vw,26px); border-radius:18px;
  background:linear-gradient(120deg,color-mix(in srgb,var(--tint) 6%,transparent),transparent 78%),var(--vp-c-bg);
  border-color:color-mix(in srgb,var(--tint) 22%,var(--vp-c-bg));box-shadow:0 8px 26px #13284e10 }
.name {display:flex;gap:12px;align-items:center}
.name h2 {font-size:28px;line-height:1.2;font-weight:700;letter-spacing:-.035em}
svg {fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}
.symbol {background:var(--tint);color:#fff;width:42px;height:42px;padding:9px;border-radius:12px}
.arrow {margin-left:auto;width:19px;color:var(--vp-c-text-2)}
strong {display:block;margin:16px 0 7px;line-height:1.5;font-size:18px;font-weight:700}
.landing p,.entry span {display:-webkit-box;-webkit-box-orient:vertical;overflow-wrap:anywhere;overflow:hidden;text-overflow:ellipsis}
.landing p {font-size:15px;color:var(--vp-c-text-2);line-height:1.7;height:3lh;-webkit-line-clamp:3}
.digest h2 {display:flex;align-items:center;gap:10px;font-size:17px;font-weight:650;line-height:1.6;margin-bottom:14px}
.digest h2 span {display:inline-flex;align-items:center;gap:8px;font-size:15px;color:var(--vp-c-text-2)}
.digest h2 span::before {content:"";width:4px;height:17px;border-radius:2px;background:var(--tint)}
ul { display:grid; gap:12px; margin:0; padding:0;list-style:none }
.entry {padding:16px 19px;border-radius:13px}
.entry small {display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:var(--vp-c-text-2);font-size:13px;line-height:20px;font-variant-numeric:tabular-nums;margin-bottom:7px}
.entry span {font-size:16px;line-height:1.6;font-weight:600;height:2lh;-webkit-line-clamp:2}
a:is(:hover,:focus-visible) {border-color:var(--tint);box-shadow:0 5px 20px color-mix(in srgb,var(--tint) 12%,transparent)}
a:focus-visible {outline:2px solid var(--tint);outline-offset:3px}
a:hover .arrow {color:var(--tint)}
@media(min-width:1120px){.landing p {height:2lh;-webkit-line-clamp:2}}
@media(max-width:899px){
  .gateways,.digest {grid-template-columns:1fr;gap:12px}
  .digest{gap:28px;margin-top:32px}
  .portal{margin-top:-40px}
  .landing{display:grid;align-items:center;grid-template-columns:auto 1fr;gap:8px 12px;padding:16px}
  .name{gap:9px}.name h2{font-size:22px}.symbol{width:34px;height:34px;padding:7px;border-radius:10px}
  .arrow{position:absolute;right:18px;width:15px}
  strong {font-size:15px;margin:0}
  .landing p {grid-column:1/-1;height:2lh;-webkit-line-clamp:2;font-size:14px}
}
@media(max-width:359px){.arrow{display:none}.entry{padding:14px}}
</style>
