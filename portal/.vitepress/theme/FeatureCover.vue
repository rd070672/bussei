<template>
  <a class="feature-cover" href="https://features.bussei.jp/materials/" target="_self">
    <div class="copy">
      <div class="kicker"><span>Features</span><b>01</b></div>
      <h2>金属資源の科学</h2>
      <p>鉱山から先端材料、そして資源循環へ。金属の供給を左右する技術と経済を、実験と統計から読み解きます。</p>
    </div>
    <img src="./chuquicamata.webp" width="1920" height="754" alt="">
    <span class="all"><span>特集を読む</span> <span aria-hidden="true">→</span></span>
  </a>
  <a class="feature-cover nobel-cover" href="https://features.bussei.jp/nobel-materials/" target="_self">
    <div class="copy">
      <div class="kicker"><span>Features</span><b>02</b></div>
      <h2>物質の常識を変えた発見</h2>
      <p>ノーベル物理学賞・化学賞に輝いた研究は、物質の見方をどう変えたのか。原著論文の図と実験からたどります。</p>
    </div>
    <img src="./nobel-cover.webp" width="800" height="1075" alt="">
    <span class="all"><span>特集を読む</span> <span aria-hidden="true">→</span></span>
  </a>
</template>

<style scoped>
.feature-cover {
  display:flex;align-items:center;position:relative;isolation:isolate;overflow:hidden;
  color:white;background:#0b2138;
  padding:28px clamp(24px,3.3vw,46px);margin-top:24px;line-height:1.55
}
.nobel-cover {margin-top:16px;background:#0b1d36}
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
.copy {width:54%}
.kicker {display:flex;align-items:center;gap:14px;color:#95e3d9;font-weight:650;font-size:14px;letter-spacing:.13em;text-transform:uppercase}
b {font-size:12px;color:#ffdc9a;letter-spacing:.08em;font-weight:500;border-left:1px solid #ffffff61;padding-left:14px}
h2 {font-size:clamp(24px,2.35vw,34px);font-weight:650;line-height:1.35;letter-spacing:.025em;margin:9px 0}
p {font-size:15px;color:#deecf3;text-wrap:balance;word-break:normal;line-break:strict;overflow-wrap:anywhere}
.all {margin-left:auto;align-self:flex-end;white-space:nowrap;font-size:14px;font-weight:600}
.all span:last-child {margin-left:5px;color:#95e3d9}
a:hover .all,a:focus-visible .all {text-decoration:underline;text-underline-offset:5px}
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
 .nobel-cover {margin-top:12px}
 .feature-cover img {width:100%;mask-image:linear-gradient(90deg,#0001,#0005 65%,#000b)}
 .nobel-cover img {width:54%;mask-image:linear-gradient(90deg,transparent,#0003 25%,#000 52%)}
 .all {font-size:13px}
}
</style>
