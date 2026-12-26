<script setup>
import Glossary from '../.vitepress/theme/english/Glossary.vue'
import definitions from '../.vitepress/theme/glossary-en.json'
</script>

# 日英対訳用語集

[Bussei LLM](https://llm.bussei.jp/) の質問や回答に出てくる「大規模言語モデル」「意味検索」も検索できます。

<Glossary list :definitions="definitions" />
