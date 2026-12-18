<script setup>
import { computed, ref } from 'vue'
import Plate from './Plate.vue'
import review from '../../src/feed-review.json'
import notes from '../../src/feed-notes.json'
import tools from '../../src/feed-tools.json'

const sites = [
  { name:'Review', label:'論文レビュー', url:'https://review.bussei.jp/' },
  { name:'Notes', label:'基礎と実験の解説', url:'https://notes.bussei.jp/' },
  { name:'Tools', label:'計算と可視化', url:'https://tools.bussei.jp/' }
]

function articles(items, site) {
  return items.map(({ title, path, detail }, index) => {
    const [stamp, field] = detail.split(/\s+・\s+/)
    const date = stamp.replace(/^(\d{4})年(\d{1,2})月(\d{1,2})日$/, (_,y,m,d) =>
      [y,m.padStart(2,'0'),d.padStart(2,'0')].join('-'))
    return {title, field, date, index, source:site.name, url:site.url.slice(0,-1) + path}
  })
}
// 同日の記事は各サイトの掲載順を保って交互に並べる。
const latest = [...articles(review,sites[0]), ...articles(notes,sites[1])].sort((a,b) =>
  b.date.localeCompare(a.date) || a.index-b.index)
const filter = ref('すべて')
const visible = computed(()=> latest.filter(a=>filter.value==='すべて'||filter.value===a.source))
</script>

<template>
  <main class="portal bussei-frame">
    <nav class="directory" aria-label="各サイトへの入口">
      <a v-for="s in sites" :key="s.name" :href="s.url" class="landing" :class="s.name">
        <div>
          <h2>{{ s.name }}<span aria-hidden="true">↗</span></h2>
          <p>{{ s.label }}</p>
        </div>
        <Plate :section="s.name"/>
      </a>
    </nav>
    <div class="digest">
      <section aria-labelledby="latest">
        <header>
          <h2 id="latest">新着記事</h2>
          <div role="group" aria-label="掲載サイトで絞り込む">
            <button v-for="name in ['すべて','Review','Notes']" :key="name" type="button"
                    :aria-pressed="filter===name" @click="filter=name">{{ name }}</button>
          </div>
        </header>
        <ul aria-live="polite">
          <li v-for="a in visible" :key="a.url">
            <a class="entry" :class="a.source" :href="a.url" :title="a.title">
              <div class="meta">
                <time :datetime="a.date">{{ a.date.replaceAll('-', '.') }}</time>
                <span class="source">{{ a.source }}</span>
                <span class="field">{{ a.field }}</span>
              </div>
              <span class="headline">{{ a.title }}</span>
            </a>
          </li>
        </ul>
      </section>
      <section class="instruments Tools" aria-labelledby="instruments">
        <header>
          <h2 id="instruments">主なツール</h2>
          <a :href="sites[2].url">一覧を見る <span aria-hidden="true">↗</span></a>
        </header>
        <ul>
          <li v-for="item in tools" :key="item.path">
            <a :href="sites[2].url.slice(0,-1) + item.path" class="entry" :title="item.title">
              <div class="meta">{{ item.detail }}</div>
              <span class="headline">{{ item.title }}</span>
              <span class="open" aria-hidden="true">→</span>
            </a>
          </li>
        </ul>
      </section>
    </div>
  </main>
</template>

<style scoped>
.portal {
  --gap:clamp(30px,5vw,80px);
  --rule:color-mix(in srgb, var(--ink) 20%, transparent);
  color:var(--ink);
}
.Review { --tone:#285cad }
.Notes  { --tone:#087b74 }
.Tools  { --tone:#7044ae }
:global(.dark .portal .Review) { --tone:#96bfff }
:global(.dark .portal .Notes)  { --tone:#78d9c5 }
:global(.dark .portal .Tools)  { --tone:#c0a6ff }
.directory,.digest { display:grid; gap:var(--gap) }
.directory {
  grid-template-columns:repeat(3,minmax(0,1fr));
  padding:clamp(28px,3vw,48px) 0;
  border-bottom:1px solid var(--rule);
}
.landing {
  position:relative;display:flex;align-items:center;justify-content:space-between;
  min-width:0;min-height:112px;gap:8px;
}
.landing + .landing::before {
  content:"";position:absolute;inset:4px auto 4px calc(-.5 * var(--gap));
  border-left:1px solid var(--rule)
}
.landing h2 {
  font:normal clamp(32px,3.3vw,44px)/1.12 var(--display);
  letter-spacing:-.045em;white-space:nowrap;
}
.landing h2 span {
  display:inline-block;margin-left:.55em;vertical-align:top;line-height:1.65;
  font-size:.44em;font-family:var(--vp-font-family-base);color:var(--tone)
}
.landing p {font-size:15px;line-height:1.65;margin:10px 0 0;letter-spacing:.055em;white-space:nowrap}
.plate {width:46%;max-width:154px;min-width:0;color:var(--tone)}
.digest {grid-template-columns:minmax(0,1fr) calc((100% - 2 * var(--gap)) / 3);margin-top:clamp(32px,3vw,50px)}
header {display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:54px;border-bottom:1px solid var(--ink)}
header h2 {font-size:21px;font-weight:600;letter-spacing:.08em}
header div {display:flex;gap:24px}
header button,header a {font-size:14px;line-height:1.6;padding:14px 0;color:var(--muted)}
header button {position:relative}
button[aria-pressed="true"] {color:var(--ink);font-weight:600}
button[aria-pressed="true"]::after {content:"";position:absolute;bottom:-2px;left:0;right:0;border-bottom:3px solid}
ul {margin:0;padding:0;list-style:none}
li {border-bottom:1px solid var(--rule)}
.entry {display:flex;flex-direction:column;justify-content:center;gap:7px;min-height:96px;position:relative}
.meta {display:flex;align-items:baseline;gap:15px;line-height:1.5;font-size:13px;color:var(--muted)}
.field,.instruments .meta {display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.source {color:var(--tone);font-weight:600}
time {font-variant-numeric:tabular-nums;letter-spacing:.035em}
.headline {
  font-size:17px;font-weight:500;line-height:1.7;letter-spacing:.015em;
  white-space:nowrap;overflow:hidden;text-overflow:ellipsis;
}
.instruments .entry {padding-right:32px}
@media(min-width:760px) and (min-height:560px) {
  .instruments {position:sticky;align-self:start;top:calc(var(--vp-nav-height) + var(--vp-layout-top-height) + 22px)}
}
.open {position:absolute;right:2px;top:50%;line-height:1;font-size:21px;transform:translateY(-50%);color:var(--tone)}
a:focus-visible,button:focus-visible {outline:2px solid currentColor;outline-offset:4px}
.landing:is(:hover,:focus-visible) h2,.entry:is(:hover,:focus-visible) .headline, header a:hover {color:var(--tone)}
header button:hover {color:var(--ink)}
@media(prefers-reduced-motion:no-preference) {
  .plate,.landing h2 span {transition:transform .3s ease}
  .landing:hover .plate {transform:scale(1.045)}
  .landing:hover h2 span {transform:translate(2px,-2px)}
}
@media(max-width:1080px){
  .landing {min-height:95px}
  .landing p {font-size:14px}
  .plate {width:44%}
  .headline {
    display:-webkit-box;white-space:normal;-webkit-box-orient:vertical;-webkit-line-clamp:2;
    font-size:16px;line-height:1.55;overflow-wrap:anywhere;
  }
  .entry {min-height:108px}
}
@media(max-width:899px){
  .directory {gap:32px}
  .landing + .landing::before {left:-16px}
  .landing p {font-size:13px;letter-spacing:.02em}
  .digest {gap:32px;grid-template-columns:minmax(0,1fr) calc((100% - 64px) / 3)}
  header h2 {font-size:18px}
  header div {gap:16px}
  .instruments header {gap:4px}
  .instruments header h2 {letter-spacing:.025em}
  header button, header a {font-size:13px}
}
@media(max-width:759px){
  .digest {grid-template-columns:minmax(0,1fr);gap:36px;margin-top:26px}
  .directory {gap:0;grid-template-columns:minmax(0,1fr);padding:0}
  .landing {min-height:100px;padding:9px 0}
  .landing + .landing::before {inset:0 0 auto;border:0;border-top:1px solid var(--rule)}
  .landing h2 {font-size:32px}
  .landing p {margin-top:5px;font-size:13px;letter-spacing:.06em}
  .plate {width:110px}
  .meta {font-size:12px;gap:12px}
  .instruments .entry {min-height:86px}
}
@media(max-width:370px){
  header div {gap:12px}
  header h2 {font-size:17px}
  .landing h2 {font-size:29px}
}
</style>
