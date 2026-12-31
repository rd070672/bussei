<script setup>
import image1 from './chuquicamata.webp'
import image2 from './nobel-cover.webp'
import image3 from './west-cover.jpg'
import image4 from './products-cover.webp'
import image5 from './discovery-cover.webp'
import image6 from './industry-cover.webp'

import catalogue from '../../src/public/search-index.json'
const showRecording = !catalogue.features.some(([url])=>url==='/industry/heat-assisted-recording/')

const features = [
  { id:'metals', label:'特集 第1回', date:'2026-11-27', title:'金属資源の科学',
    subtitle:'鉱山から先端材料へ。金属の供給と資源循環を追います。',
    image:image1, width:1920, height:754, credit:'Berg2 · CC BY-SA 4.0' },
  { id:'nobel', label:'特集 第2回', date:'2026-12-04', title:'物質の常識を変えた発見',
    subtitle:'ノーベル賞につながった発見を、原著論文の図と実験からたどります。',
    image:image2, width:800, height:1075, credit:'' },
  { id:'future', label:'特集 第3回', date:'2026-12-11', title:'未来の技術を阻む材料の壁',
    subtitle:'核融合炉から金星探査機まで、材料が耐えられる条件を探ります。',
    image:image3, width:1280, height:853, credit:'WEST · Christophe Roux / IRFM · CC BY 4.0' },
  { id:'products', label:'特集 第4回', date:'2026-12-18', title:'身近な製品の材料科学',
    subtitle:'ボールペンやスマートフォンを分解し、使い心地を決める材料の性質を探ります。',
    image:image4, width:1500, height:1000, credit:'Przemek P · CC BY-SA 3.0' },
  { id:'ai-discovery', label:'特集 第5回', date:'2026-12-25', title:'AIは新材料を発見できるのか',
    subtitle:'AIが提案した結晶を、合成と物性測定でどう確かめるのでしょうか。',
    image:image5, width:514, height:832, credit:'N. J. Szymanski et al. · CC BY 4.0' },
  { id:'industry', label:'特集 第6回', date:'2027-01-01', title:'日本の産業を支える材料技術',
    subtitle:'鋼板、シリコンウエハー、炭素繊維。製造工程と品質の関係を読み解きます。',
    image:image6, width:1440, height:1080, credit:'Kaz Ish · CC BY-SA 3.0' }
]
</script>

<template>
  <a v-if="showRecording" class="recording-cover" href="https://features.bussei.jp/industry/#recording">
    <div class="recording-copy">
      <div class="recording-when"><span>特集 第6回 ｜ 第7章</span><time datetime="2027-01-08">2027年1月8日 公開予定</time></div>
      <strong>記録デバイスと材料設計</strong>
      <span>電源を切ったあと、情報は物質のどこに残るのでしょうか。</span>
      <b><span>全5記事の題目を見る</span> →</b>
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
.kicker{display:flex;align-items:baseline;flex-wrap:wrap;gap:4px 12px;font-size:14px;font-weight:600;color:#e2e8ef}
.issue-date{font-size:13px;color:#d1deec;white-space:nowrap;font-weight:500;font-variant-numeric:tabular-nums}
.issue::before{content:"";display:inline-block;width:1.15em;height:3px;background:var(--tint);vertical-align:.3em;margin-right:.6em}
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
.recording-cover{
 display:block;isolation:isolate;position:relative;margin:22px 0 0;overflow:hidden;color:#fff;
 background:#102039;line-height:1.6;text-align:left;text-shadow:0 1px 3px #071932
}
.recording-cover:after{content:"";position:absolute;z-index:-1;inset:0 0 0 36%;background:url('./recording-banner.jpg') 50% 50%/cover no-repeat;
 mask-image:linear-gradient(90deg,transparent,#0004 30%,#000c 66%,#000 100%)}
.recording-copy{display:grid;justify-items:start;gap:6px;padding:clamp(18px,2.6vw,34px);width:68%;box-sizing:border-box;font-size:clamp(14px,1.2vw,17px);text-wrap:pretty}
.recording-copy :is(strong,h2){color:#fff;font-size:clamp(21px,2.5vw,33px);font-weight:700;line-height:1.4;letter-spacing:.01em;margin:2px 0;padding:0;border:0;text-wrap:balance}
.recording-when{display:flex;flex-wrap:wrap;gap:4px 18px;font-size:clamp(13px,1.1vw,15px);color:#ffda86;font-weight:650}
.recording-when time{color:#ecf3ff;font-size:inherit}
.recording-copy b{margin-top:6px;color:#ffda86;font-size:14px;font-weight:600}
.recording-cover:is(:hover,:focus-visible) b{text-decoration:underline;text-underline-offset:4px}
@media(max-width:650px){
 .recording-copy{width:100%;padding-right:15%;line-height:1.6}
 .recording-cover:after{inset:0 0 0 25%;mask-image:linear-gradient(90deg,transparent,#0003 62%,#0009)}
 .recording-copy :is(strong,h2){font-size:clamp(17px,4.85vw,24px)}
 .recording-when{gap:1px 14px}
}
</style>
