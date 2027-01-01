<script setup>
import image1 from './chuquicamata.webp'
import image2 from './nobel-cover.webp'
import image3 from './west-cover.jpg'
import image4 from './products-cover.webp'
import image5 from './discovery-cover.webp'
import image6 from './industry-cover.webp'

const features = [
  { id:'metals', label:'第1回', date:'2026-11-27', title:'金属資源の科学',
    subtitle:'採掘から再利用まで、金属の流れを追います。',
    image:image1, width:1920, height:754, credit:'Berg2 · CC BY-SA 4.0' },
  { id:'nobel', label:'第2回', date:'2026-12-04', title:'物質の常識を変えた発見',
    subtitle:'ノーベル賞に輝いた発見を原著論文でたどります。',
    image:image2, width:800, height:1075, credit:'' },
  { id:'future', label:'第3回', date:'2026-12-11', title:'未来の技術を阻む材料の壁',
    subtitle:'核融合炉や金星探査機で材料が耐える条件を探ります。',
    image:image3, width:1280, height:853, credit:'WEST · Christophe Roux / IRFM · CC BY 4.0' },
  { id:'products', label:'第4回', date:'2026-12-18', title:'身近な製品の材料科学',
    subtitle:'ペンやスマホの使い心地を材料から読み解きます。',
    image:image4, width:1500, height:1000, credit:'Przemek P · CC BY-SA 3.0' },
  { id:'ai-discovery', label:'第5回', date:'2026-12-25', title:'AIは新材料を発見できるのか',
    subtitle:'AIが提案した結晶を合成と物性測定で検証します。',
    image:image5, width:514, height:832, credit:'N. J. Szymanski et al. · CC BY 4.0' },
  { id:'industry', label:'第6回', date:'2027-01-01', title:'日本の産業を支える材料技術',
    subtitle:'鋼板や炭素繊維の品質を左右する製造工程を追います。',
    image:image6, width:1440, height:1080, credit:'Kaz Ish · CC BY-SA 3.0' }
]
</script>

<template>
  <a class="recording-cover" href="https://features.bussei.jp/memory/">
    <div class="recording-copy">
      <div class="recording-when"><span>第7回</span><span><span>掲載日</span> <time datetime="2027-01-01">2027.01.01</time></span></div>
      <strong>1ビットの材料科学</strong>
      <span>半導体メモリから磁気記録まで、材料が情報を記憶する仕組みを探ります。</span>
      <b><span>目次を見る</span> →</b>
    </div>
  </a>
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
</template>

<style scoped>
.feature-grid{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:16px;margin-top:16px}
.feature-cover{
  --tint:#ffda86;--focus:45% 48%;--copy:70%;
  display:flex;flex-direction:column;align-items:flex-start;grid-column:span 2;
  isolation:isolate;position:relative;overflow:hidden;padding:clamp(18px,1.65vw,24px);
  color:white;background:#102039;line-height:1.55;text-shadow:0 1px 4px #071e35
}
.feature-cover:first-child{grid-column:1/-1;--copy:54%}
.feature-cover:nth-child(n+5){grid-column:span 3;--copy:64%}
.nobel{--tint:#bad9ff;--focus:51% 9%}
.future{--tint:#ffc2cd;--focus:63% 50%}
.products{--tint:#cde7a4;--focus:28% 40%}
.ai-discovery{--tint:#bad9ff;--focus:44% 74%}
.industry{--focus:43% 78%}
img{
  position:absolute;z-index:-1;inset:0 0 0 auto;width:68%;height:100%;object-fit:cover;
  object-position:var(--focus);opacity:.9;mask-image:linear-gradient(90deg,transparent,#0003 40%,#000 82%)
}
.metals img{width:75%;mask-image:linear-gradient(90deg,transparent,#0004 26%,#000 67%)}
.nobel img,.ai-discovery img{width:49%;mask-image:linear-gradient(90deg,transparent,#0003 27%,#000 70%)}
.kicker{display:flex;align-items:baseline;white-space:nowrap;gap:12px;font-size:14px;font-weight:600;color:#e2e8ef}
.issue-date{font-size:13px;color:#d1deec;white-space:nowrap;font-weight:500;font-variant-numeric:tabular-nums}
h3,p{width:var(--copy);text-wrap:balance;line-break:strict;overflow-wrap:anywhere}
h3{font-size:clamp(20px,1.65vw,24px);font-weight:650;line-height:1.4;margin:9px 0}
h3:lang(ja),p:lang(ja){word-break:auto-phrase}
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
.recording-cover{--tint:#8ce6cf;
 display:block;isolation:isolate;position:relative;margin:22px 0 0;overflow:hidden;color:#fff;
 background:#102039;line-height:1.6;text-align:left;text-shadow:0 1px 3px #071932
}
.recording-cover:after{content:"";position:absolute;z-index:-1;inset:0 0 0 36%;background:url('./recording-banner.jpg') 50% 50%/cover no-repeat;
 mask-image:linear-gradient(90deg,transparent,#0004 30%,#000c 66%,#000 100%)}
.recording-copy{display:grid;justify-items:start;gap:6px;padding:clamp(18px,2.6vw,34px);width:68%;box-sizing:border-box;font-size:clamp(14px,1.2vw,17px);text-wrap:pretty}
.recording-copy>span:lang(ja){text-wrap:balance;word-break:auto-phrase}
.recording-copy :is(strong,h2){color:var(--tint);font-size:clamp(21px,2.5vw,33px);font-weight:700;line-height:1.4;letter-spacing:.01em;margin:2px 0;padding:0;border:0;text-wrap:balance}
.recording-when{display:flex;align-items:baseline;white-space:nowrap;gap:18px;font-size:clamp(13px,1.1vw,15px);color:var(--tint);font-weight:650}
.recording-when span+span{color:#ecf3ff;font-size:inherit}
.recording-copy b{margin-top:6px;color:var(--tint);font-size:14px;font-weight:600}
.recording-cover:is(:hover,:focus-visible) b{text-decoration:underline;text-underline-offset:4px}
@media(max-width:650px){
 .recording-copy{width:100%;padding-right:15%;line-height:1.6}
 .recording-cover:after{inset:0 0 0 25%;mask-image:linear-gradient(90deg,transparent,#0003 62%,#0009)}
 .recording-copy :is(strong,h2){font-size:clamp(17px,4.85vw,24px)}
 .recording-when{gap:14px}
}
</style>
