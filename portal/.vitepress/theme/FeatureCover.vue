<template>
  <a class="feature-cover products" href="https://features.bussei.jp/products/" target="_self">
      <div class="copy"><div class="kicker"><span>特集 第4回</span><b>序章＋全5章・15テーマ</b><b>第1・2章公開中</b></div>
      <img src="./products-cover.webp" width="1500" height="1000" alt="Przemek P · CC BY-SA 3.0">
      <h3>身近な製品の材料科学</h3>
      <p>ボールペンからスマートフォンまで、身近な製品を分解し、使い心地を決める部品の形と材料の性質を探ります。</p></div>
      <span class="all"><span>特集を読む</span> <span aria-hidden="true">→</span></span>
    </a>
  <div class="teasers">
    <a class="teaser metals" href="https://features.bussei.jp/metals/" target="_self">
      <div class="kicker"><span>特集 第1回</span><b>序章＋全4章・16テーマ</b></div>
      <h3>金属資源の科学</h3>
    <img src="./chuquicamata.webp" width="1920" height="754" alt="">
    <span class="all"><span>特集を読む</span> <span aria-hidden="true">→</span></span>
  </a>
    <a class="teaser nobel" href="https://features.bussei.jp/nobel/" target="_self">
      <div class="kicker"><span>特集 第2回</span><b>序章＋全4章・12テーマ</b></div>
      <h3>物質の常識を変えた発見</h3>
    <img src="./nobel-cover.webp" width="800" height="1075" alt="">
    <span class="all"><span>特集を読む</span> <span aria-hidden="true">→</span></span>
  </a>
    <a class="teaser future" href="https://features.bussei.jp/future/" target="_self">
      <div class="kicker"><span>特集 第3回</span><b>序章＋全4章・12テーマ</b></div>
      <h3>未来の技術を阻む材料の壁</h3>
    <img src="./west-cover.jpg" width="1280" height="853" alt="WEST · Christophe Roux / IRFM · CC BY 4.0">
    <span class="all"><span>特集を読む</span> <span aria-hidden="true">→</span></span>
  </a>
  </div>
  <div class="teasers previews">
    <a class="teaser discovery" href="https://features.bussei.jp/ai-discovery/" target="_self">
      <div class="kicker"><span>特集 第5回</span><b>序章＋全4章・12テーマ</b><b>予告</b></div>
      <img src="./discovery-cover.webp" width="514" height="832" alt="N. J. Szymanski et al. · CC BY 4.0">
      <h3>AIは新材料を発見できるのか</h3>
      <span class="all"><span>予告を見る</span> <span aria-hidden="true">→</span></span>
    </a>
    <a class="teaser industry" href="https://features.bussei.jp/industry/" target="_self">
      <div class="kicker"><span>特集 第6回</span><b>序章＋全4章・12テーマ</b><b>予告</b></div>
      <img src="./industry-cover.webp" width="1440" height="1080" alt="Kaz Ish · CC BY-SA 3.0">
      <h3>日本の産業を<wbr>支える材料技術</h3>
      <span class="all"><span>予告を見る</span> <span aria-hidden="true">→</span></span>
    </a>
  </div>
</template>

<style scoped>
/* Covers use pale accents on the same navy photography as Bussei Features. */
.feature-cover,.teaser{--tint:#ffda86}
.products{--tint:#cde7a4}
.feature-cover {
  display:flex;align-items:center;position:relative;isolation:isolate;overflow:hidden;
  color:white;background:#0b2138;
  padding:28px clamp(24px,3.3vw,46px);margin-top:16px;line-height:1.55
}


.feature-cover img {
  position:absolute;z-index:-1;right:0;top:0;height:100%;width:65%;object-fit:cover;
  object-position:43% 47%;filter:saturate(.88);opacity:.89;
  mask-image:linear-gradient(90deg,transparent,#0003 28%,#000 65%)
}



.feature-cover .all{position:relative;text-shadow:0 1px 4px #07192b}
.feature-cover .all:before{content:"";position:absolute;z-index:-1;inset:-36px -60px -44px -64px;background:radial-gradient(ellipse,#071e35dd,transparent 72%)}
.copy {width:54%;text-shadow:0 1px 4px #081c31}
.kicker {display:flex;align-items:center;flex-wrap:wrap;gap:3px 10px;color:#e2e8ef;font-weight:650;font-size:14px;letter-spacing:.025em}
.kicker span::before{content:"";display:inline-block;width:1.15em;height:3px;background:var(--tint);vertical-align:.3em;margin-inline-end:.6em}
b {font:inherit;white-space:nowrap}
h3 {font-size:clamp(24px,2.35vw,34px);font-weight:650;line-height:1.35;letter-spacing:.025em;margin:9px 0}
p {font-size:15px;color:#deecf3;text-wrap:balance;word-break:normal;line-break:strict;overflow-wrap:anywhere}
.all {margin-left:auto;align-self:flex-end;white-space:nowrap;font-size:14px;font-weight:600}
.all span:last-child {margin-left:5px;color:var(--tint)}
a:is(:hover,:focus-visible) :is(.all,.kicker,h3){color:var(--tint)}
a:is(:hover,:focus-visible) .all{text-decoration:underline;text-underline-offset:4px}
a:focus-visible {outline:3px solid var(--vp-c-brand-1);outline-offset:4px}
@media(min-width:961px){
 p:lang(ja) {word-break:keep-all}
}
@media(max-width:960px){
 .feature-cover {display:block}
 .feature-cover img {width:75%;mask-image:linear-gradient(90deg,transparent,#0003 35%,#000 74%)}

 .all {display:block;margin-top:12px}
}
@media(max-width:640px){
 .feature-cover {padding:20px;margin-top:12px}
 .copy {width:100%}
 h3 {font-size:clamp(19px,5vw,24px);max-width:71%;letter-spacing:0;text-wrap:balance}
 p {font-size:13px;width:65%;line-height:1.75}
 .feature-cover p {width:68%}

 .kicker{font-size:13px}

 .feature-cover.future-cover p{width:68%}
 .feature-cover img {width:100%;mask-image:linear-gradient(90deg,transparent,#0003 47%,#0006 66%,#000 92%)}


 .all {font-size:13px}
}
.teasers{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px;margin-top:16px}
.products img{object-position:26% 40%}
.metals{--focus:45% 48%}
.nobel{--tint:#bad9ff;--focus:48% 12%}
.future{--tint:#ffc2cd;--focus:65% 50%}
.teasers.previews{grid-template-columns:repeat(2,minmax(0,1fr))}
.discovery{--tint:#bad9ff;--focus:44% 60%}
.industry{--focus:43% 78%}
.teaser{display:flex;flex-direction:column;position:relative;isolation:isolate;overflow:hidden;background:#0b2138;color:#fff;padding:22px;line-height:1.55;text-shadow:0 1px 4px #071e35}
.teaser img{position:absolute;z-index:-1;inset:0 0 0 auto;width:67%;height:100%;object-fit:cover;object-position:var(--focus);opacity:.9;mask-image:linear-gradient(90deg,transparent,#0003 37%,#000 82%)}
.teaser :is(h3,p){width:68%}
.teaser.discovery img{width:53%;mask-image:linear-gradient(90deg,transparent,#0003 24%,#000 71%)}
.teaser h3{font-size:clamp(19px,1.65vw,24px);text-wrap:balance;line-break:strict}
.products h3:lang(ja){word-break:auto-phrase}
.industry h3:lang(ja){word-break:keep-all;overflow-wrap:anywhere}
.teaser h3{flex:1}
.teaser .all{margin:14px 0 0;align-self:flex-start}
@media(max-width:1060px){
 .teasers,.teasers.previews{grid-template-columns:1fr;gap:12px;margin-top:12px}
 .teaser{padding:20px}
 .teaser :is(h3,p){width:60%;max-width:none}
 .teaser.discovery img{width:44%;object-position:44% 90%}
}
@media(max-width:480px){
 .teaser h3{font-size:18px}
 .teaser :is(h3,p){width:68%}
 .teaser.discovery img{width:52%;object-position:var(--focus)}
}
</style>
