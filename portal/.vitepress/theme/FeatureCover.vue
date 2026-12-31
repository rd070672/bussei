<template>
  <a class="feature-cover" href="https://features.bussei.jp/metals/" target="_self">
    <div class="copy">
      <div class="kicker"><span>特集 第1回</span><b>序章＋全4章・16テーマ</b></div>
      <h2>金属資源の科学</h2>
      <p>鉱山から先端材料、そして資源循環へ。金属の供給を左右する技術と経済を、実験と統計から読み解きます。</p>
    </div>
    <img src="./chuquicamata.webp" width="1920" height="754" alt="">
    <span class="all"><span>特集を読む</span> <span aria-hidden="true">→</span></span>
  </a>
  <a class="feature-cover nobel-cover" href="https://features.bussei.jp/nobel/" target="_self">
    <div class="copy">
      <div class="kicker"><span>特集 第2回</span><b>序章＋全4章・12テーマ</b></div>
      <h2>物質の常識を変えた発見</h2>
      <p>ノーベル物理学賞・化学賞に輝いた研究は、物質の見方をどう変えたのか。原著論文の図と実験からたどります。</p>
    </div>
    <img src="./nobel-cover.webp" width="800" height="1075" alt="">
    <span class="all"><span>特集を読む</span> <span aria-hidden="true">→</span></span>
  </a>
  <a class="feature-cover future-cover" href="https://features.bussei.jp/future/" target="_self">
    <div class="copy">
      <div class="kicker"><span>特集 第3回</span><b>序章＋全4章・12テーマ</b></div>
      <h2>未来の技術を阻む材料の壁</h2>
      <p>核融合炉から量子コンピュータ、金星探査機まで。実験で確かめた性能と、実機で求められる条件を比べます。</p>
    </div>
    <img src="./west-cover.jpg" width="1280" height="853" alt="WEST · Christophe Roux / IRFM · CC BY 4.0">
    <span class="all"><span>特集を読む</span> <span aria-hidden="true">→</span></span>
  </a>
  <div class="teasers">
    <a class="teaser products" href="https://features.bussei.jp/products/" target="_self">
      <div class="kicker"><span>特集 第4回</span><b>第1・2章公開中</b></div>
      <img src="./products-cover.webp" width="1500" height="1000" alt="Przemek P · CC BY-SA 3.0">
      <h2>身近な製品の材料科学</h2>
      <p>ボールペンからスマートフォンまで、身近な製品を分解し、使い心地を決める部品の形と材料の性質を探ります。</p>
      <span class="all"><span>特集を読む</span> <span aria-hidden="true">→</span></span>
    </a>
    <a class="teaser discovery" href="https://features.bussei.jp/ai-discovery/" target="_self">
      <div class="kicker"><span>特集 第5回</span><b>予告</b></div>
      <img src="./discovery-cover.webp" width="514" height="832" alt="N. J. Szymanski et al. · CC BY 4.0">
      <h2>AIは新材料を発見できるのか</h2>
      <p>AIが提案した結晶を、いつ「発見」と呼べるのか。既知物質との照合から合成、構造解析、物性測定までを追います。</p>
      <span class="all"><span>予告を見る</span> <span aria-hidden="true">→</span></span>
    </a>
    <a class="teaser industry" href="https://features.bussei.jp/industry/" target="_self">
      <div class="kicker"><span>特集 第6回</span><b>予告</b></div>
      <img src="./industry-cover.webp" width="1440" height="1080" alt="Kaz Ish · CC BY-SA 3.0">
      <h2>日本の産業を<wbr>支える材料技術</h2>
      <p>鋼板、シリコンウエハー、炭素繊維。日本のものづくりを支える技術を、工場の工程と製品の品質を結びつけて読み解きます。</p>
      <span class="all"><span>予告を見る</span> <span aria-hidden="true">→</span></span>
    </a>
  </div>
</template>

<style scoped>
.feature-cover {
  display:flex;align-items:center;position:relative;isolation:isolate;overflow:hidden;
  color:white;background:#0b2138;
  padding:28px clamp(24px,3.3vw,46px);margin-top:24px;line-height:1.55
}
.future-cover,.nobel-cover {margin-top:16px;background:#0b1d36}
.nobel-cover .kicker,.nobel-cover .all span:last-child {color:#ffda92}
.feature-cover img {
  position:absolute;z-index:-1;right:0;top:0;height:100%;width:65%;object-fit:cover;
  object-position:43% 47%;filter:saturate(.88);opacity:.89;
  mask-image:linear-gradient(90deg,transparent,#0003 28%,#000 65%)
}
.nobel-cover img {
  right:13%;width:min(39%,340px);object-position:50% 4%;opacity:.82;
  mask-image:linear-gradient(90deg,transparent,#000 49%,#000 80%,transparent)
}
.future-cover .kicker,.future-cover .all span:last-child {color:#ffbb99}
.future-cover img {object-position:65% 50%;opacity:.91}
.feature-cover .all{position:relative;text-shadow:0 1px 4px #07192b}
.feature-cover .all:before{content:"";position:absolute;z-index:-1;inset:-36px -60px -44px -64px;background:radial-gradient(ellipse,#071e35dd,transparent 72%)}
.copy {width:54%;text-shadow:0 1px 4px #081c31}
.kicker {display:flex;align-items:center;flex-wrap:wrap;gap:3px 10px;color:#95e3d9;font-weight:650;font-size:14px;letter-spacing:.025em}
b {font:inherit;white-space:nowrap}
h2 {font-size:clamp(24px,2.35vw,34px);font-weight:650;line-height:1.35;letter-spacing:.025em;margin:9px 0}
p {font-size:15px;color:#deecf3;text-wrap:balance;word-break:normal;line-break:strict;overflow-wrap:anywhere}
.all {margin-left:auto;align-self:flex-end;white-space:nowrap;font-size:14px;font-weight:600}
.all span:last-child {margin-left:5px;color:#95e3d9}
a:hover .all,a:focus-visible .all {color:#a6f2de}
a:focus-visible {outline:3px solid var(--vp-c-brand-1);outline-offset:4px}
@media(min-width:961px){
 p:lang(ja) {word-break:keep-all}
}
@media(max-width:960px){
 .feature-cover {display:block}
 .feature-cover img {width:75%;mask-image:linear-gradient(90deg,transparent,#0003 35%,#000 74%)}
 .nobel-cover img {right:0;width:min(56%,360px);mask-image:linear-gradient(90deg,transparent,#0003 22%,#000 52%)}
 .all {display:block;margin-top:12px}
}
@media(max-width:640px){
 .feature-cover {padding:20px;margin-top:18px}
 .copy {width:100%}
 h2 {font-size:clamp(19px,5vw,24px);max-width:71%;letter-spacing:0;text-wrap:balance}
 p {font-size:13px;width:65%;line-height:1.75}
 .feature-cover:not(.nobel-cover) p {width:68%}
 .nobel-cover,.future-cover {margin-top:12px}
 .kicker{font-size:13px}
 .future-cover h2{max-width:100%}
 .feature-cover.future-cover p{width:68%}
 .feature-cover img {width:100%;mask-image:linear-gradient(90deg,transparent,#0003 47%,#0006 66%,#000 92%)}
 .future-cover img {object-position:63% 50%;mask-image:linear-gradient(90deg,transparent,#0002 38%,#0007 64%,#000 92%)}
 .nobel-cover img {width:54%;mask-image:linear-gradient(90deg,transparent,#0003 25%,#000 52%)}
 .all {font-size:13px}
}
.teasers{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px;margin-top:16px}
.products{--tint:#83f2dd;--focus:26% 40%}
.discovery{--tint:#d4bcff;--focus:44% 60%}
.industry{--tint:#ffbb84;--focus:43% 78%}
.teaser{display:flex;flex-direction:column;position:relative;isolation:isolate;overflow:hidden;background:#0b2138;color:#fff;padding:22px;line-height:1.55;text-shadow:0 1px 4px #071e35}
.teaser .kicker{color:var(--tint)}
.teaser img{position:absolute;z-index:-1;inset:0 0 0 auto;width:67%;height:100%;object-fit:cover;object-position:var(--focus);opacity:.9;mask-image:linear-gradient(90deg,transparent,#0003 37%,#000 82%)}
.teaser :is(h2,p){width:68%}
.teaser.discovery img{width:53%;mask-image:linear-gradient(90deg,transparent,#0003 24%,#000 71%)}
.teaser h2{font-size:clamp(19px,1.65vw,24px);text-wrap:balance;line-break:strict}
.products h2:lang(ja){word-break:auto-phrase}
.industry h2:lang(ja){word-break:keep-all;overflow-wrap:anywhere}
.teaser p{font-size:14px;word-break:normal;line-height:1.75;flex:1;text-wrap:pretty}
.teaser .all{margin:14px 0 0;align-self:flex-start;color:var(--tint)}
.teaser .all span:last-child{color:inherit}
.teaser:is(:hover,:focus-visible) .all{text-decoration:underline;text-underline-offset:4px}
@media(max-width:1060px){
 .teasers{grid-template-columns:1fr;gap:12px;margin-top:12px}
 .teaser{padding:20px}
 .teaser :is(h2,p){width:60%;max-width:none}
 .teaser.discovery img{width:44%;object-position:44% 90%}
}
@media(max-width:480px){
 .teaser h2{font-size:18px}
 .teaser :is(h2,p){width:68%}
 .teaser p{font-size:13px}
 .teaser.discovery img{width:52%;object-position:var(--focus)}
}
</style>
