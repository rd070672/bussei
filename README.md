# Bussei

公開先 https://bussei.jp/

リポジトリ rd070672/bussei

ローカルフォルダ bussei

## ポータルの管理

- 公開対象はこのリポジトリの `portal/` のみ。旧論文サイトのコードと履歴は別リポジトリ rd070672/bussei.jp に保管しています。旧 arxiv-review から送信しないでください。
- トップの説明は `portal/.vitepress/theme/Directory.vue`、固定ページは `portal/src/` にあります。各サイトの digest.json を push 時、手動実行時と6時間ごとに取得します。取得失敗時は同梱の一覧に戻ります。
- 各サイトのデザインを同時に変更するには、portal/.vitepress/theme の Bussei.vue と brand.css を編集し、`node migration/sync.mjs` で差分を確認します。配布時は `node migration/sync.mjs --write` を実行し、各サイトで個別に確認して公開してください。
- 移行先の一覧は [対応表](migration/urls.csv) を参照してください。旧記事の静的転送ページは portal/src/public 以下です。GitHub Pages のため HTTP 301 ではなく、canonical・JavaScript・meta refresh を併用します。
- 公開順は Review、Notes、Tools の動作と HTTPS を確認してからポータル、最後に旧 wiki の転送です。復旧手順と計測設定は [移行記録](migration/README.md) に記載しています。

## ビルドと公開

Node.js 24 と npm を使用します。ルートから portal に移動して PowerShell で以下を実行します。

    npm.cmd ci
    npm.cmd run docs:dev
    npm.cmd run docs:build
    npm.cmd run docs:preview

開発サーバーの停止は Ctrl+C です。公開前に git status で対象を確認し、リポジトリ直下で .\up を実行します。main への通常の push で GitHub Actions が起動します。Actions の Deploy と公開 URL を確認してください。失敗時にはログから原因を確認し、修正して再送します。GitHub Pages の Source は GitHub Actions、Custom domain は bussei.jp です。

## 共通設定

.vitepress/theme の Bussei.vue と brand.css が共通部分、accent.css がサイト固有色、connections.json が関連リンクです。
計測・広告を追加する前に既存のタグと GTM の配信設定を確認してください。認証情報や個人用の記録はコミットしないでください。
