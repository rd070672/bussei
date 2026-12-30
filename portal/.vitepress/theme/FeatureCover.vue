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
  object-position:43% 47%;filter:saturate(.55);opacity:.66;
  mask-image:linear-gradient(90deg,transparent,#0003 24%,#000 60%,#0002 96%,transparent)
}
.nobel-cover img {
  right:13%;width:min(39%,340px);object-position:50% 4%;opacity:.53;
  mask-image:linear-gradient(90deg,transparent,#000 49%,#000 80%,transparent)
}
.future-cover .kicker,.future-cover .all span:last-child {color:#ffbb99}
.future-cover img {object-position:65% 50%;opacity:.72}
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
 .feature-cover:not(.nobel-cover) p {width:83%}
 .nobel-cover,.future-cover {margin-top:12px}
 .kicker{font-size:13px}
 .future-cover h2{max-width:100%}
 .feature-cover.future-cover p{width:68%}
 .feature-cover img {width:100%;mask-image:linear-gradient(90deg,#0001,#0005 65%,#000b)}
 .future-cover img {object-position:63% 50%;mask-image:linear-gradient(90deg,transparent,#0002 38%,#0007 64%,#000 92%)}
 .nobel-cover img {width:54%;mask-image:linear-gradient(90deg,transparent,#0003 25%,#000 52%)}
 .all {font-size:13px}
}
</style>
