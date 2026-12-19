<script setup>
import { computed, ref, nextTick } from 'vue'
import review from '../../src/feed-review.json'
import notes from '../../src/feed-notes.json'
import tools from '../../src/feed-tools.json'
import datasets from '../../src/feed-ai.json'

const sites = [
  { name:'Review', label:'新着論文の紹介', archive:'#articles', url:'https://review.bussei.jp/' },
  { name:'Notes', label:'理論と実験の解説', archive:'#最新記事', url:'https://notes.bussei.jp/' },
  { name:'Tools', label:'物性データと計算', url:'https://tools.bussei.jp/' },
  { name:'AI', label:'論文・材料データベース', url:'https://ai.bussei.jp/' }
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
const actions = { '/ml':'解析を始める', '/papers':'論文マップを開く', '/phase':'状態図を開く', '/glass':'組成図を開く' }
const featured = [{title:'材料データの機械学習',path:'/ml',detail:'物性予測・SHAP・低次元化'},...datasets.filter(d=>d.path!=='/ml')].slice(0,5)
const filter = ref('すべて')
const subjects = [
  ['分子動力学', ['MD法の原理','calc/md'], ['原子の軌跡を解析','trajectory'], ['金属ガラスの局所構造','glassmd']],
  ['結晶構造', ['X線回折の基礎','exp/xrd'], ['逆格子とk経路','brillouin'], ['無機結晶の弾性特性','elastic']],
  ['磁性', ['スピンの基礎','calc/spin'], ['薄膜の磁化を計算','micromagnetics'], ['軟磁性材料の鉄損','core']],
  ['層状物質', ['第一原理計算','calc/aimd'], ['層状物質を検索','layered'], ['材料と物性の知識グラフ','papers?view=graph']]
]
const selected = ref(0)
const step = 10
const limit = ref(step)
const articleList = ref(null)
const filtered = computed(()=> latest.filter(a=>filter.value==='すべて'||filter.value===a.source))
const visible = computed(()=> filtered.value.slice(0,limit.value))
const remaining = computed(()=> filtered.value.length-visible.value.length)
function select(name){
  filter.value=name
  limit.value=step
}
async function more(event){
  const first=visible.value.length
  const keyboard=event.detail===0
  limit.value+=step
  await nextTick()
  if(keyboard)articleList.value?.querySelectorAll('a')[first]?.focus({preventScroll:true})
}
</script>

<template>
  <main class="portal bussei-frame">
    <nav class="directory" aria-label="各サイトへの入口">
      <a v-for="s in sites" :key="s.name" :href="s.url" class="landing" :class="s.name">
        <h2>{{ s.name }}</h2>
        <p>{{ s.label }}</p>
      </a>
    </nav>
    <section class="subjects" aria-label="テーマで探す">
      <div class="subjects-bar"><h2>テーマで探す</h2>
        <div><button v-for="([name],i) in subjects" :key="name" :aria-pressed="selected===i" @click="selected=i">{{name}}</button></div>
      </div>
      <div class="subject-links" aria-live="polite">
        <a v-for="([label,path],i) in subjects[selected].slice(1)" :key="path" :class="sites[i+1].name" :href="sites[i+1].url+path">
          <small>{{sites[i+1].name}}</small><span>{{label}}</span><span aria-hidden="true">↗</span>
        </a>
      </div>
    </section>
    <div class="digest">
      <section aria-labelledby="latest">
        <header>
          <h2 id="latest">新着記事</h2>
          <div role="group" aria-label="掲載サイトで絞り込む">
            <button v-for="name in ['すべて','Review','Notes']" :key="name" type="button"
                    :aria-pressed="filter===name" @click="select(name)">{{ name }}</button>
          </div>
        </header>
        <div v-if="filter !== 'すべて'||limit>step" class="list-state">
          <span role="status">{{ filter }} の新着記事　{{ visible.length }} / {{ filtered.length }} 件</span>
          <button type="button" @click="select('すべて')">初期表示に戻す</button>
        </div>
        <ul id="recent-articles" ref="articleList">
          <li v-for="a in visible" :key="a.url">
            <a class="entry" :class="a.source" :href="a.url" :title="a.title">
              <div class="meta">
                <time :datetime="a.date">{{ a.date.replaceAll('-', '.') }}</time>
                <span class="source">{{ a.source }}</span>
                <span class="field">{{ a.field }}</span>
              </div>
              <span class="headline">{{ a.title }}</span>
              <span class="more">続きを読む <span aria-hidden="true">→</span></span>
            </a>
          </li>
        </ul>
        <button v-if="remaining" type="button" class="load-more" aria-controls="recent-articles" @click="more">
          さらに読む<span>次の{{ Math.min(step,remaining) }}件</span><span aria-hidden="true">↓</span>
        </button>
        <nav class="archives" aria-label="各サイトの記事一覧">
          <template v-for="s in sites.slice(0,2)" :key="s.name">
            <a v-if="filter==='すべて' || filter===s.name" :class="s.name" :href="s.url+s.archive">
              {{ s.name }} の記事一覧へ <span aria-hidden="true">→</span>
            </a>
          </template>
        </nav>
      </section>
      <aside>
      <section class="instruments Tools" aria-labelledby="instruments">
        <header>
          <h2 id="instruments">物性計算ツール</h2>
        </header>
        <ul>
          <li v-for="item in tools" :key="item.path">
            <a :href="sites[2].url.slice(0,-1) + item.path" class="entry" :title="item.title">
              <div class="meta">{{ item.detail }}</div>
              <span class="headline">{{ item.title }}</span>
              <span class="more">ツールを開く <span aria-hidden="true">→</span></span>
            </a>
          </li>
        </ul>
        <nav class="archives" aria-label="すべてのツール">
          <a :href="sites[2].url">ツール一覧へ <span aria-hidden="true">→</span></a>
        </nav>
      </section>
      <section class="instruments AI" aria-labelledby="datasets">
        <header><h2 id="datasets">論文・材料データベース</h2></header>
        <ul>
          <li v-for="item in featured" :key="item.path">
            <a :href="sites[3].url.slice(0,-1) + item.path" class="entry">
              <div class="meta">{{ item.detail }}</div>
              <span class="headline">{{ item.title }}</span>
              <span class="more">{{ actions[item.path] || 'データを見る' }} <span aria-hidden="true">→</span></span>
            </a>
          </li>
        </ul>
        <nav class="archives" aria-label="すべてのデータ">
          <a :href="sites[3].url">データ一覧へ <span aria-hidden="true">→</span></a>
        </nav>
      </section>
      </aside>
    </div>
  </main>
</template>

<style scoped>
.subjects{padding:24px 0 28px;border-bottom:1px solid var(--rule)}
.subjects-bar,.subjects-bar div,.subject-links,.subject-links a{display:flex;align-items:center;flex-wrap:wrap;gap:12px 24px}
.subjects-bar h2{font-weight:650;letter-spacing:.06em;font-size:18px}
.subjects-bar button{font-size:14px;color:var(--muted);padding:6px 0;border-bottom:2px solid transparent}
.subjects-bar button[aria-pressed=true]{border-color:currentColor;color:var(--ink);font-weight:600}
.subject-links{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));margin-top:18px;gap:14px}
.subject-links a{gap:6px 12px;font-weight:550;padding:14px 16px;border-left:3px solid var(--tone);background:color-mix(in srgb,var(--tone) 6%,var(--paper));font-size:15px}
.subject-links a:hover{color:var(--tone)}
.subject-links small{font-size:13px;color:var(--tone)}
.subject-links span:last-child{margin-left:auto;color:var(--tone)}
@media(max-width:970px){.subject-links{grid-template-columns:1fr;gap:6px}.subjects-bar div{gap:6px 16px}.subject-links a{font-size:14px;padding:10px 12px}}
.list-state {display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;color:var(--vp-c-text-2);font-size:14px}
.list-state button {padding:5px 0;min-height:36px;color:var(--ink);font-weight:500}
.load-more {display:flex;justify-content:center;align-items:center;gap:10px;width:100%;min-height:44px;margin-top:14px;border:1px solid var(--rule);border-radius:8px;font-size:15px;font-weight:600}
.load-more span {font-size:13px;font-weight:400;color:var(--muted)}
.load-more:hover {border-color:var(--ink);background:var(--vp-c-bg-soft)}
.list-state button:hover {text-decoration:underline;text-underline-offset:4px}
.portal {
  --gap:clamp(30px,5vw,80px);
  --rule:color-mix(in srgb, var(--ink) 20%, transparent);
  color:var(--ink);
}
.Review { --tone:#285cad }
.Notes  { --tone:#087b74 }
.Tools  { --tone:#7044ae }
.AI { --tone:#b94709 }
aside {min-width:0}
aside .AI {margin-top:16px}
:global(.dark .portal .AI) { --tone:#ffaf79 }
:global(.dark .portal .Review) { --tone:#96bfff }
:global(.dark .portal .Notes)  { --tone:#78d9c5 }
:global(.dark .portal .Tools)  { --tone:#c0a6ff }
.directory,.digest { display:grid; gap:var(--gap) }
.directory {
  grid-template-columns:repeat(4,minmax(0,1fr));grid-auto-rows:1fr;
  border-bottom:1px solid var(--rule);
}
.landing {
  position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;
  padding:clamp(32px,3vw,46px) 0;gap:8px;min-width:0;
}
.landing + .landing::before {
  content:"";position:absolute;inset:25% auto 25% calc(-.5 * var(--gap));
  border-left:1px solid var(--rule)
}
.landing h2 {
  font-size:clamp(26px,2.5vw,34px);font-weight:650;line-height:1.25;
  letter-spacing:-.025em;
}
.landing p {font-size:15px;line-height:1.55;letter-spacing:.035em;white-space:nowrap}
.digest {grid-template-columns:minmax(0,1fr) calc((100% - 2 * var(--gap)) / 3);margin-top:clamp(32px,3vw,50px)}
header {display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:54px;border-bottom:1px solid var(--ink)}
header h2 {font-size:21px;font-weight:600;letter-spacing:.08em}
header div {display:flex;gap:24px}
header button {font-size:14px;line-height:1.6;padding:14px 0;color:var(--muted)}
header button {position:relative}
header button[aria-pressed="true"] {color:var(--ink);font-weight:600}
header button[aria-pressed="true"]::after {content:"";position:absolute;bottom:-2px;left:0;right:0;border-bottom:3px solid}
ul {margin:0;padding:0;list-style:none}
li {border-bottom:1px solid var(--rule)}
.entry {display:flex;flex-direction:column;justify-content:center;gap:3px;padding:10px 0;position:relative}
.instruments .entry {padding:8px 0}
.meta {display:flex;align-items:baseline;gap:15px;line-height:1.5;font-size:13px;color:var(--muted)}
.field,.instruments .meta {display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.source {color:var(--tone);font-weight:600}
time {font-variant-numeric:tabular-nums;letter-spacing:.035em}
.headline {
  font-size:17px;font-weight:500;line-height:1.5;letter-spacing:.015em;
  white-space:nowrap;overflow:hidden;text-overflow:ellipsis;
}
.more,.archives a {color:var(--tone);font-size:13px;line-height:1.5;font-weight:500}
.more {align-self:flex-start}
.more span,.archives span {display:inline-block;margin-left:4px}
.archives {display:flex;gap:6px 28px;flex-wrap:wrap;padding-top:3px}
.archives a {display:inline-block;font-size:14px;padding:10px 0}
.archives a:hover,.entry:hover .more {text-decoration:underline;text-underline-offset:4px}
a:focus-visible,button:focus-visible {outline:2px solid currentColor;outline-offset:4px}
.landing:is(:hover,:focus-visible) h2,.entry:is(:hover,:focus-visible) .headline {color:var(--tone)}
header button:hover {color:var(--ink)}
@media(prefers-reduced-motion:no-preference) {
  .more span,.archives span {transition:transform .2s ease}
  .entry:hover .more span,.archives a:hover span {transform:translateX(4px)}
}
@media(max-width:1300px){
  .landing {flex-direction:column;align-items:center;gap:8px;padding:26px 0}
  .landing p {font-size:14px}
}
@media(max-width:1080px){
  .headline {
    display:-webkit-box;white-space:normal;-webkit-box-orient:vertical;-webkit-line-clamp:2;
    font-size:16px;line-height:1.55;overflow-wrap:anywhere;
  }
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
  header button {font-size:13px}
}
@media(max-width:759px){
  .digest {grid-template-columns:minmax(0,1fr);gap:36px;margin-top:26px}
  .meta {font-size:12px;gap:12px}
  .instruments .entry {padding:10px 0}
  .archives {gap:6px 18px}
  .archives a {font-size:13px}
}
@media(max-width:639px){
  .directory {grid-template-columns:repeat(2,minmax(0,1fr));gap:0}
  .landing + .landing::before {left:0}
  .landing:nth-child(odd)::before {display:none}
  .landing:nth-child(n+3) {border-top:1px solid var(--rule)}
  .landing {padding:23px 0;gap:7px}
  .landing h2 {font-size:clamp(20px,5.8vw,26px)}
  .landing p {font-size:clamp(12px,3.25vw,14px);letter-spacing:0;white-space:normal;text-align:center}
}
@media(max-width:370px){
  header div {gap:12px}
  header h2 {font-size:17px}
  .archives {column-gap:12px}
}
</style>
