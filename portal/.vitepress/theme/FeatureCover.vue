<script setup>
import image9 from './r4000-die.jpg'
import image6 from './industry-cover.webp'
import image7 from './recording-banner.jpg'
import image8 from './palladium-crystals.jpg'

// Keep issue data in publication order. Only the four newest covers belong here.
const features = [
  { id:'industry', label:'第6回', date:'2027-01-01', title:'日本の産業を支える材料技術',
    subtitle:'鋼板や炭素繊維の品質を左右する製造工程を追います。',
    image:image6, width:1440, height:1080, credit:'Kaz Ish · CC BY-SA 3.0' },
  { id:'memory', label:'第7回', date:'2027-01-01', title:'1ビットの材料科学',
    subtitle:'半導体メモリから磁気記録まで、材料が情報を記憶する仕組みを探ります。',
    image:image7, width:2544, height:1760, credit:'Vidar Løkken · Public domain' },
  { id:'cold-fusion', label:'第8回', date:'2027-01-02', title:'常温核融合は起こるのか',
    subtitle:'金属と水素をめぐる論争から、世界の研究開発をたどります。',
    image:image8, width:1004, height:1004, credit:'Palladium crystals · Hi-Res Images of Chemical Elements · Wikimedia Commons · CC BY 3.0' },
  { id:'semiconductors', label:'第9回', date:'2027-01-08', title:'半導体はどこまで進化するのか ― 2 nmの先へ',
    subtitle:'トランジスタの微細化から、世界の企業が競う立体集積と光電融合までを追います。',
    image:image9, width:1280, height:979, credit:'MIPS R4000 · Pauli Rautakorpi · Wikimedia Commons · CC BY 3.0' }
].slice(-4).reverse()
</script>

<template>
  <div class="feature-grid">
    <a v-for="f in features" :key="f.id" class="feature-cover" :class="f.id"
       :href="'https://features.bussei.jp/'+f.id+'/'" target="_self">
      <img :src="f.image" :width="f.width" :height="f.height" :alt="f.credit">
      <div class="kicker">
        <span class="issue">{{ f.label }}</span>
        <span v-if="f.date" class="issue-date"><span>掲載日</span> <time :datetime="f.date">{{ f.date.replaceAll('-','.') }}</time></span>
      </div>
      <h3>{{ f.title }}</h3>
      <p>{{ f.subtitle }}</p>
      <span class="all"><span>目次を見る</span> <span aria-hidden="true">→</span></span>
    </a>
  </div>
  <a class="past-features" href="https://features.bussei.jp/#past-features"><span>過去の特集へ</span> <span aria-hidden="true">→</span></a>
</template>

<style scoped>
.feature-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px;margin-top:16px}
.feature-cover{
  --tint:#ffda86;--focus:45% 48%;--copy:70%;
  display:flex;flex-direction:column;align-items:flex-start;
  isolation:isolate;position:relative;overflow:hidden;padding:clamp(18px,1.65vw,24px);
  color:white;background:#102039;line-height:1.55;text-shadow:0 1px 4px #071e35
}
.semiconductors{--tint:#8fe6ff;--focus:62% 50%}
.semiconductors h3{width:92%;text-shadow:0 1px 5px #071e35}
.cold-fusion{--tint:#ffd18c;--focus:50% 48%}
.memory{--tint:#8ce6cf;--focus:50% 50%}
.industry{--focus:43% 78%}
img{
  position:absolute;z-index:-1;inset:0 0 0 auto;width:68%;height:100%;object-fit:cover;
  object-position:var(--focus);opacity:.9;mask-image:linear-gradient(90deg,transparent,#0003 40%,#000 82%)
}
.kicker{display:flex;align-items:baseline;white-space:nowrap;gap:12px;font-size:14px;font-weight:600;color:#e2e8ef}
.issue-date{font-size:13px;color:#d1deec;white-space:nowrap;font-weight:500;font-variant-numeric:tabular-nums}
h3,p{width:var(--copy);text-wrap:balance;line-break:strict;overflow-wrap:anywhere}
h3{font-size:clamp(20px,1.65vw,24px);font-weight:650;line-height:1.4;margin:9px 0}
h3:lang(ja),p:lang(ja){word-break:auto-phrase}
.cold-fusion :is(h3,p):lang(ja){word-break:auto-phrase;line-break:strict;text-wrap:balance}
.cold-fusion img{mask-image:linear-gradient(90deg,transparent,#0002 40%,#000b 78%,#000e)}
.cold-fusion h3:lang(ja){width:100%}
p{flex:1;font-size:clamp(14px,1.05vw,15px);color:#e0eaf1;line-height:1.65}
.all{margin-top:16px;white-space:nowrap;font-size:14px;font-weight:600}
.all span:last-child{margin-left:5px}
h3,.all,a:is(:hover,:focus-visible) .kicker{color:var(--tint)}
a:is(:hover,:focus-visible) .all{text-decoration:underline;text-underline-offset:4px}
a:focus-visible{outline:3px solid var(--vp-c-brand-1);outline-offset:4px}
@media(max-width:1060px){
  .feature-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
  .feature-grid .feature-cover{grid-column:auto;--copy:69%}
}
@media(max-width:700px){
  .feature-grid{grid-template-columns:1fr}
  .feature-cover{padding:18px}
  h3{font-size:clamp(18px,5vw,21px)}
  p{font-size:14px}
  .all{margin-top:12px}
}
.past-features{display:block;width:fit-content;margin:14px 0 0 auto;color:var(--vp-c-brand-1);font-weight:600}
.past-features:is(:hover,:focus-visible){text-decoration:underline}
</style>
