---
layout: home
pageClass: series-entrance
markdownStyles: false
hero:
  text: Bussei.jp
  tagline: '物性物理と材料科学の最前線<br>最新の知見を実験と計算に生かす'
title: Bussei.jp | 物性物理と材料科学の論文・解説・計算ツール
titleTemplate: false
description: 物性物理と材料科学の分野で、arXiv の新着論文、測定原理や計算手法の解説、物性計算ツールと材料データベースを紹介します。
---
<script setup>
import Directory from '../.vitepress/theme/Directory.vue'
</script>

<Directory />

<style>
@media (width < 768px) {
  /* スマホではスクロール開始後もヘッダーが表紙の画像に重なる。 */
  .series-entrance .VPNavBar.home:not(.screen-open) {
    --vp-c-text-1:#fff;
    --vp-c-text-2:#fff;
  }
  .series-entrance .VPNavBar.home:not(.screen-open) .VPNavBarTitle > .title::before {
    background:var(--bussei-action-bg);
  }
}
</style>
