import { h } from 'vue'
import DefaultTheme from 'vitepress/theme'
import Bussei from './Bussei.vue'
import './brand.css'
import './accent.css'

export default {
  extends: DefaultTheme,
  Layout: () => h(DefaultTheme.Layout, null, {
      'layout-top': () => h(Bussei, {area:'top'}),
      'not-found': () => h(Bussei, {area:'404'}),
      'doc-before': () => h(Bussei, {area:'trail'}),
      'doc-after': () => h(Bussei, {area:'related'}),
      'page-bottom': () => h(Bussei, {area:'related'}),
  })
}
