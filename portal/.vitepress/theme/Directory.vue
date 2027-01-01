<script setup>
import CrossSearch from './CrossSearch.vue'
import featuresFeed from '../../src/feed-features.json'
import FeatureCover from './FeatureCover.vue'
import { computed, ref } from 'vue'
import review from '../../src/feed-review.json'
import notes from '../../src/feed-notes.json'
import tools from '../../src/feed-tools.json'
import datasets from '../../src/feed-ai.json'

const features = { name:'Features', label:'物質・材料の特集', archive:'', url:'https://features.bussei.jp/' }
const sites = [
  { name:'Review', label:'新着論文の紹介', archive:'#articles', url:'https://review.bussei.jp/' },
  { name:'Notes', label:'理論と実験の解説', archive:'#最新記事', url:'https://notes.bussei.jp/' },
  { name:'Tools', label:'物性計算のためのツール', url:'https://tools.bussei.jp/' },
  { name:'Data & AI', label:'材料データと物性予測', url:'https://ai.bussei.jp/' },
  { name:'LLM', label:'生成AIによるサポート', url:'https://llm.bussei.jp/' }
]

function articles(items, site) {
  return items.map(({ title, path, detail }) => {
    const [stamp, field] = detail.split(/\s+・\s+/)
    const date = stamp.replace(/^(\d{4})年(\d{1,2})月(\d{1,2})日$/, (_,y,m,d) =>
      [y,m.padStart(2,'0'),d.padStart(2,'0')].join('-'))
    return {title, field, date, source:site.name, url:site.url.slice(0,-1) + path}
  }).sort((a,b) => b.date.localeCompare(a.date))
}
// 同日は掲載順を保ち、各サイトの新着を1件ずつ取り出す。件数の少ないサイトは途中から飛ばす。
const feeds = [articles(featuresFeed,features), articles(review,sites[0]), articles(notes,sites[1])]
const latest = []
for (let i = 0; feeds.some(feed => i < feed.length); i++) {
  for (const feed of feeds) if (feed[i]) latest.push(feed[i])
}
// 各サイトから届く項目と、ポータルで紹介したい機能を重複なく並べる。
function highlights(picks, feed) {
  const paths = new Set(picks.map(item => item.path))
  return [...picks, ...feed.filter(item => !paths.has(item.path))].slice(0,7)
}
const featuredTools = highlights([
  {title:'TEM像と電子回折図形',path:'/tools/tem',detail:'結晶構造・回折'},
  {title:'フェーズフィールド法による凝固',path:'/tools/phase-field',detail:'材料シミュレーション'}
], tools)
const featuredAI = highlights([
  {title:'材料データの機械学習',path:'/ml',detail:'物性予測・SHAP・次元削減',action:'解析を始める'},
  {title:'磁歪・磁気弾性の文献と予測',path:'/magnetostriction',detail:'試料形態・測定法で文献値を比較',action:'文献値を調べる'},
  {title:'多目的最適化と合金の逆設計',path:'/inverse',detail:'目標物性から候補組成を探索',action:'合金を探す'}
], datasets)
const actions = { '/papers':'論文マップを開く', '/phase':'状態図を開く', '/glass':'組成図を開く' }
const filter = ref('すべて')
const visible = computed(() => latest
  .filter(a => filter.value === 'すべて' || filter.value === a.source)
  .slice(0,15))
</script>

<template>
  <main class="portal bussei-frame">
    <CrossSearch />
    <nav class="directory" aria-label="各サイトへの入口">
      <a v-for="s in [features,...sites]" :key="s.name" :href="s.url" class="landing" :class="s.name==='Data & AI'?'AI':s.name">
        <h2>{{ s.name }}</h2>
        <p>{{ s.label }}</p>
      </a>
    </nav>
    <section class="feature-section" aria-labelledby="special-features">
      <header>
        <h2 id="special-features">特集記事</h2>
        <a class="Features" :href="features.url">特集一覧へ <span aria-hidden="true">→</span></a>
      </header>
      <FeatureCover />
    </section>
    <div class="digest">
      <section aria-labelledby="latest">
        <header>
          <h2 id="latest">新着記事</h2>
          <div role="group" aria-label="掲載サイトで絞り込む">
            <button v-for="name in ['すべて','Features','Review','Notes']" :key="name" type="button"
                    :aria-pressed="filter===name" @click="filter=name">{{ name }}</button>
          </div>
        </header>
        <ul id="recent-articles" aria-live="polite">
          <li v-for="a in visible" :key="a.url">
            <a class="entry" :class="a.source" :href="a.url" :title="a.title">
              <div class="meta">
                <time :datetime="a.date">{{ a.source!=='Notes'?'記事公開日':'記事更新日' }} {{ a.date }}</time>
                <span class="source">{{ a.source }}</span>
                <span class="field">{{ a.field }}</span>
              </div>
              <span class="headline">{{ a.title }}</span>
            </a>
          </li>
        </ul>
        <nav class="archives" aria-label="各サイトの記事一覧">
          <template v-for="s in [features,...sites.slice(0,2)]" :key="s.name">
            <a v-if="filter==='すべて' || filter===s.name" :class="s.name==='Data & AI'?'AI':s.name" :href="s.url+s.archive">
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
          <li v-for="item in featuredTools" :key="item.path">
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
        <header><h2 id="datasets">材料データと機械学習</h2></header>
        <ul>
          <li v-for="item in featuredAI" :key="item.path">
            <a :href="sites[3].url.slice(0,-1) + item.path" class="entry" :title="item.title">
              <div class="meta">{{ item.detail }}</div>
              <span class="headline">{{ item.title }}</span>
              <span class="more">{{ item.action || actions[item.path] || 'データを見る' }} <span aria-hidden="true">→</span></span>
            </a>
          </li>
        </ul>
        <nav class="archives" aria-label="Bussei Data & AI">
          <a :href="sites[3].url">Data & AI へ <span aria-hidden="true">→</span></a>
        </nav>
      </section>
      </aside>
    </div>
  </main>
</template>

<style scoped>
.portal {
  --gap:clamp(30px,5vw,80px);
  --rule:color-mix(in srgb, var(--ink) 20%, transparent);
  color:var(--ink);
}
.Features { --tone:#936300 }
.Review { --tone:#285cad }
.Notes  { --tone:#087b74 }
.Tools  { --tone:#7044ae }
.LLM { --tone:#702D61 }
:global(.dark .portal .Features) { --tone:#f5cf74 }
:global(.dark .portal .LLM) { --tone:#e8b1d8 }
.AI { --tone:#b94709 }
aside {min-width:0}
aside .AI {margin-top:16px}
@media(min-width:760px){
  /* subgrid 非対応時も左右の一覧の下端をそろえる。 */
  .digest > section, aside, .instruments, .digest ul {display:flex;flex-direction:column}
  .instruments, .digest ul {flex:1 0 auto}
  .digest li {display:flex;flex:1 0 auto}
  .digest .entry {flex:1;min-width:0}
  .source {min-width:4.5em}
  @supports (grid-template-rows:subgrid){
    /* 右欄は「見出し＋7件＋一覧リンク」が2組。左の8件目が両組の境目の2行に対応する。 */
    .portal .digest {grid-template-rows:repeat(18,auto);row-gap:0}
    .digest > section, aside, .instruments, .digest ul {
      display:grid;grid-template-rows:subgrid;grid-template-columns:minmax(0,1fr)
    }
    .digest > section, aside {grid-row:1 / -1}
    .instruments {grid-row:span 9}
    .digest ul {grid-row:2 / -2}
    #recent-articles li:nth-child(8) {grid-row:span 2}
    #recent-articles .entry {padding-block:6px}
  }
}
:global(.dark .portal .AI) { --tone:#ffaf79 }
:global(.dark .portal .Review) { --tone:#96bfff }
:global(.dark .portal .Notes)  { --tone:#78d9c5 }
:global(.dark .portal .Tools)  { --tone:#c0a6ff }
.directory,.digest { display:grid; gap:var(--gap) }
.directory {
  grid-template-columns:repeat(6,minmax(0,1fr));grid-auto-rows:1fr;
  border-block:1px solid var(--rule);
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
  color:var(--ink);
  font-size:clamp(26px,2.5vw,34px);font-weight:650;line-height:1.25;
  letter-spacing:-.025em;
}
.landing p {font-size:15px;line-height:1.55;letter-spacing:.035em;white-space:nowrap}
.digest {grid-template-columns:minmax(0,1fr) calc((100% - 2 * var(--gap)) / 3);margin-top:clamp(32px,3vw,50px)}
header {display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:54px;border-bottom:1px solid var(--ink)}
header h2 {font-size:21px;font-weight:600;letter-spacing:.08em}
header div {display:flex;gap:24px}
.feature-section {margin-top:18px}
.feature-section header a {font-size:14px;color:var(--muted);padding:12px 0}
.feature-section header a:is(:hover,:focus-visible) {color:var(--tone)}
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
.landing:is(:hover,:focus-visible) {text-decoration:none}
.landing:is(:hover,:focus-visible) h2 {color:var(--tone)}
.entry:is(:hover,:focus-visible) .headline {color:var(--tone)}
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
@media(min-width:760px) and (max-width:1050px){
  .instruments header h2 {font-size:clamp(16px,2vw,20px);letter-spacing:.025em}
}
@media(max-width:759px){
  .digest {grid-template-columns:minmax(0,1fr);gap:36px;margin-top:26px}
  .digest:lang(ja) {margin-inline:-8px}
  .digest .headline:lang(ja) {letter-spacing:normal}
  .meta {font-size:12px;gap:12px}
  .instruments .entry {padding:10px 0}
  .archives {gap:6px 18px}
  .archives a {font-size:13px}
}
@media(max-width:759px){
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
.directory .landing p{white-space:normal;text-align:center;text-wrap:balance;word-break:keep-all;max-width:100%}
@media(min-width:1100px){
  .directory .landing:is(.Tools,.LLM):lang(ja){container-type:inline-size}
  .directory .landing:is(.Tools,.LLM):lang(ja) p{letter-spacing:0;font-size:min(15px,8.8cqi)}
}
@media(min-width:760px){
  .directory:lang(ja){--gap:16px;column-gap:var(--gap)}
  .directory:lang(ja) .landing + .landing::before{left:-8px}
}
@media(min-width:760px) and (max-width:1099px){
  .directory:lang(ja),.directory:lang(en){grid-template-columns:repeat(3,minmax(0,1fr));row-gap:12px}
  .directory .landing:nth-child(4)::before{display:none}
  .directory:lang(ja) .landing p{font-size:min(14px,1.45vw);letter-spacing:0}
}
.directory .landing{justify-content:flex-start}
.directory .landing.LLM:lang(ja) p{white-space:nowrap;letter-spacing:0}
@media(max-width:370px){.directory .landing.LLM:lang(ja) p{font-size:min(12px,3.6vw)}}
@media(min-width:760px){
  .directory:lang(en){--gap:16px}
  .directory:lang(en) .landing h2{white-space:nowrap;font-size:clamp(23px,2.1vw,32px)}
  .directory:lang(en) .landing + .landing::before{left:-8px}
}
.portal .digest .headline,.portal .digest .field,.portal .instruments .meta{
  white-space:normal;overflow:visible;overflow-wrap:anywhere;display:block;
  -webkit-line-clamp:unset;text-wrap:pretty
}
.portal .digest .meta{flex-wrap:wrap;row-gap:2px}
.portal .digest .entry{min-width:0}
.portal .digest .headline:lang(ja){word-break:auto-phrase;line-break:strict}
:global(html[lang=en] .portal .digest .headline){font-size:clamp(15px,1.2vw,17px);line-height:1.45;letter-spacing:normal}
@media(max-width:580px){.portal header{flex-wrap:wrap;column-gap:10px;row-gap:4px}}
</style>
