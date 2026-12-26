// The standalone LLM site has two entry points and no VitePress news feed.
export const llmPages = [
  {
    path: '/',
    ja: ['Bussei LLM 物性計算の質問と回答', '対話型AIに材料や物理量を指定して、計算ツールの選び方、入力条件、単位、計算結果の読み方と出典を確認できます。'],
    en: ['Bussei LLM for materials calculations', 'Ask about tools, input conditions, units, results and sources in the browser.']
  },
  {
    path: '/faq/',
    ja: ['Bussei LLM よくある質問（FAQ）', '質問例、出典の確認、端末内での処理、モデル設定、意味検索、Qwen、Ruri。計算ツール別の質問と回答を検索できます。'],
    en: ['Bussei LLM frequently asked questions (FAQ)', 'Find examples and sources by tool. Learn about on-device processing, model settings, semantic search, Qwen and Ruri.']
  }
]
