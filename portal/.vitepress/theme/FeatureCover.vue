<template>
  <a class="feature-cover" href="https://features.bussei.jp/atlas/" target="_self">
    <div class="copy">
      <div class="kicker"><span>Features</span><b>01</b></div>
      <h2>元素資源の世界地図</h2>
      <p>鉱山の所在地と、金属を精製する場所はどれほど違うのか。</p>
    </div>
    <svg viewBox="0 0 460 240" aria-hidden="true" fill="none">
      <defs>
        <radialGradient id="sea" cx=".3" cy=".26" r=".76">
          <stop stop-color="#277681"/><stop offset="1" stop-color="#0b213d"/>
        </radialGradient>
      </defs>
      <g transform="translate(225 135) rotate(19)" stroke="#91ddd2">
        <circle r="117" fill="url(#sea)"/>
        <g stroke-width=".85" opacity=".54">
          <ellipse v-for="x in [29,57,82,101,113]" :key="x" :rx="x" ry="117"/>
          <path v-for="n in 11" :key="'lat'+n" :d="'M'+(-117*Math.sin(n*Math.PI/12))+' '+(117*Math.cos(n*Math.PI/12))+'q'+(117*Math.sin(n*Math.PI/12))+' '+(26*Math.sin(n*Math.PI/12)**2)+' '+(234*Math.sin(n*Math.PI/12))+' 0'"/>
          <path d="M0 -117V117"/>
        </g>
        <circle r="132" stroke-dasharray="1 5" stroke-width="3"/>
      </g>
      <path d="M114 93C-73 210 93 239 321 118S436 20 326 69" stroke="#efd094" stroke-width="1.5"/>
      <g v-for="[label,x,y] of [['Au',84,151],['Nd',327,61],['Pt',353,162]]" :key="label" :transform="'translate('+x+' '+y+')'">
        <rect x="-25" y="-25" width="50" height="50" fill="#102a43" stroke="#efd094" rx="4"/>
        <text y="8" text-anchor="middle" fill="#ffe0a3" font-size="23" font-weight="600">{{ label }}</text>
      </g>
    </svg>
    <span class="all"><span>特集を読む</span> <span aria-hidden="true">→</span></span>
  </a>
  <a class="feature-cover nobel-cover" href="https://features.bussei.jp/nobel-materials/" target="_self">
    <div class="copy">
      <div class="kicker"><span>Features</span><b>02</b></div>
      <h2>ノーベル賞特集</h2>
      <p>結晶から量子の世界へ。材料科学を変えた物理学賞と化学賞をたどる。</p>
    </div>
    <img src="./nobel-crystal.svg" width="460" height="240" alt="">
    <span class="all"><span>特集を読む</span> <span aria-hidden="true">→</span></span>
  </a>
</template>

<style scoped>
.feature-cover {
  display:flex;align-items:center;position:relative;isolation:isolate;overflow:hidden;
  color:white;background:linear-gradient(110deg,#0d223b 30%,#133c50 71%,#102541);
  padding:28px clamp(24px,3.3vw,46px);margin-top:24px;line-height:1.55
}
.nobel-cover {margin-top:16px;background:linear-gradient(110deg,#101c37 30%,#312d4b 71%,#142139)}
.nobel-cover .kicker,.nobel-cover .all span:last-child {color:#ffda92}
.nobel-cover img {position:absolute;z-index:-1;width:37%;height:auto;max-height:143%;right:10%;top:50%;transform:translateY(-50%)}
.copy {width:54%}
.kicker {display:flex;align-items:center;gap:14px;color:#95e3d9;font-weight:650;font-size:14px;letter-spacing:.13em;text-transform:uppercase}
b {font-size:12px;color:#ffdc9a;letter-spacing:.08em;font-weight:500;border-left:1px solid #ffffff61;padding-left:14px}
h2 {font-size:clamp(24px,2.35vw,34px);font-weight:650;line-height:1.35;letter-spacing:.025em;margin:9px 0}
p {font-size:15px;color:#deecf3;text-wrap:pretty;word-break:keep-all;overflow-wrap:anywhere}
svg {position:absolute;z-index:-1;width:39%;max-height:146%;right:10%;top:55%;transform:translateY(-50%)}
.all {margin-left:auto;align-self:flex-end;white-space:nowrap;font-size:14px;font-weight:600}
.all span:last-child {margin-left:5px;color:#95e3d9}
a:hover .all,a:focus-visible .all {text-decoration:underline;text-underline-offset:5px}
a:focus-visible {outline:3px solid var(--vp-c-brand-1);outline-offset:4px}
@media(max-width:960px){
 .feature-cover {display:block}
 .nobel-cover img {right:0;width:45%}
 svg {right:-2%;width:47%}
 .all {display:block;margin-top:12px}
}
@media(max-width:640px){
 .feature-cover {padding:20px;margin-top:18px}
 .copy {width:100%}
 h2 {font-size:clamp(19px,5vw,24px);max-width:71%;letter-spacing:0;text-wrap:balance}
 p {font-size:13px;width:65%;line-height:1.75}
 .nobel-cover {margin-top:12px}
 .nobel-cover img {right:-10%;width:54%}
 svg {right:-25%;width:64%;top:55%}
 .all {font-size:13px}
}
</style>
