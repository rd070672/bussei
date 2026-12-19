import { analyticsScript } from './theme/analytics.mjs'
import { existsSync } from 'node:fs'
import { defineConfig } from 'vitepress'
const origin = 'https://bussei.jp'
const description = '物性物理と材料科学の論文紹介、実験や計算の解説、物性計算ツール、論文と材料データの可視化を提供しています。'
const cover = existsSync(new URL('../src/public/images/top27.png', import.meta.url))
  ? '/images/top27.png' : '/images/crystal.jpg'
export default defineConfig({
  title:'Bussei', lang:'ja-JP', description, srcDir:'src', cleanUrls:true,
  sitemap:{hostname:origin},
  head:[
    ['script', {}, analyticsScript(origin)],
    ['style', {}, ':root{--cover:url("' + cover + '")}'],
    ['link',{rel:'icon',type:'image/svg+xml',href:'/bussei.svg'}],
    ['meta',{property:'og:site_name',content:'Bussei.jp'}],
    ['meta',{property:'og:type',content:'website'}],
    ['meta',{property:'og:image',content:origin+cover}]
  ],
  transformHead({pageData}) {
    if(pageData.isNotFound) return [['meta',{name:'robots',content:'noindex'}]]
    const url=origin+'/'+pageData.relativePath.replace(/^(index)?\.md$|\.md$/,'')
    return [
      ['link',{rel:'canonical',href:url}],
      ['meta',{property:'og:url',content:url}],
      ['meta',{property:'og:title',content:pageData.title || 'Bussei'}],
      ['meta',{property:'og:description',content:pageData.description || description}]
    ]
  },
  themeConfig:{
    siteTitle:'Bussei.jp',
    busseiLinks: [
      { icon: 'x', link: 'https://x.com/antimeron' },
      { icon: 'github', link: 'https://github.com/rd070672/bussei' }
    ],
    nav:[{text:'このサイトについて',link:'/about'},{text:'お問い合わせ',link:'/contact'}],
    footer:{
      message:'<a href="/about">このサイトについて</a> <a href="/privacy">プライバシーポリシー</a> <a href="/contact">お問い合わせ</a>',
      copyright:'© 2026– Bussei.jp. All rights reserved.'
    }
  }
})
