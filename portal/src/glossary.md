<script setup>
import Glossary from '../.vitepress/theme/english/Glossary.vue'
import definitions from '../.vitepress/theme/glossary-en.json'
</script>

# 日英対訳用語集

日本語でも英語でも検索できます。「抵抗率」や「anisotropy」などの用語を入力すると、定義と関連する解説が見つかります。

<Glossary list :definitions="definitions" />
