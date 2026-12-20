# Bussei

公開先 https://bussei.jp/

リポジトリ rd070672/bussei

ローカルフォルダ bussei

5サイトの構成、更新コマンド、公開時の確認と共通の作業指示は [運用ガイド](migration/OPERATIONS.md) にまとめています。

## ポータルの管理

- 公開対象はこのリポジトリの `portal/` のみ。旧論文サイトのコードと履歴は別リポジトリ rd070672/bussei.jp に保管しています。旧 arxiv-review から送信しないでください。
- 表紙のタイトルと説明は `portal/src/index.md`、固定ページは `portal/src/` にあります。各サイトの digest.json を push 時、手動実行時と6時間ごとに取得します。取得失敗時は同梱の一覧に戻ります。
- 各サイトのデザインを同時に変更するには、portal/.vitepress/theme の Bussei.vue と brand.css を編集し、`node migration/sync.mjs` で差分を確認します。共通の計測設定 analytics.mjs も同じ同期対象です。配布時は `node migration/sync.mjs --write` を実行し、各サイトで個別に確認して公開してください。
- 移行先の一覧は [対応表](migration/urls.csv) を参照してください。旧記事の静的転送ページは portal/src/public 以下です。GitHub Pages のため HTTP 301 ではなく、canonical・JavaScript・meta refresh を併用します。
- Review、Notes、Tools、AI の動作と HTTPS を確認してからポータルを公開します。旧サイトの転送は既存のまま維持します。復旧手順と計測設定は [移行記録](migration/README.md) に記載しています。

## 日常の更新

トップの入口と記事の絞り込みは `portal/.vitepress/theme/Directory.vue`、表紙の文字組みと配色は `accent.css` で管理します。各記事の本文や演習は Review、Notes、Tools 側で更新します。ポータルに同じ原稿を書く必要はありません。各サイトの `/digest.json` から Review と Notes は各30件、Tools と AI は各5件まで取得します。新着記事は「すべて」「Review」「Notes」のタブごとに新しい順に15件まで表示し、直下に記事一覧へのリンクを置きます。右欄では Tools と AI のおすすめ機能を各サイトの配信項目と合わせ、それぞれ7件まで表示します。

ポータルだけを更新するときは、このフォルダで `.\up` を実行します。変更がなく再取得だけを行う場合は GitHub の Actions でデプロイのワークフローを選び、Run workflow を実行できます。

## 5サイトをまとめて更新

このフォルダと同じ階層に `review-bussei`、`notes-bussei`、`tools-bussei`、`ai-bussei` を置きます。PowerShell でこのフォルダから実行できます。このPCでは親の GitHub フォルダでも同じコマンドを使えます。

| コマンド | 実行内容 |
| --- | --- |
| `.\test-all` | Review、Notes、Tools、AI の単体テストだけを実行。ポータルには単体テストがないため含みません。 |
| `.\up-all --check` | 5か所のブランチ・送信先を検査し、未追跡を含む変更一覧を表示します。送信しません。 |
| `.\up-all --status` | 送信せず、手元・GitHub の main・独自ドメインの公開版を照合します。未コミットの変更や差分が残る場合も明示します。 |
| `.\up-all --build` | 各サイトの依存関係をインストール済みの状態で、一覧生成と本番ビルドを行います。テスト・送信は行いません。 |
| `.\up-all` | 5か所の送信先・リモートの進み・ステージ済み変更を事前確認し、Review → Notes → Tools → AI → Bussei 順に各 `up.cmd` を実行します。 |

公開前に必ず変更一覧を確認し、公開対象のフォルダに下書きや個人用ファイルを残さないでください。一括更新では新しい記事の生成を行いません。途中で失敗した場合はそこで停止します。送信済みのサイトには変更が残るので、停止したフォルダを確認して再実行してください。デプロイは非同期です。各 Actions の完了前にポータルが以前の一覧を取得した場合、次の定期実行で反映されます。

### 背景画像

AI の表紙は `../ai-bussei/src/public/images/top21.png` です。データ取得と機械学習の手順は [AI の README](https://github.com/rd070672/ai.bussei#readme) にあります。

ポータルは `portal/src/public/images/top27.png`、Tools は `../tools-bussei/src/public/images/top26.png` を背景と共有画像に使用します。各ファイルがなければ従来の画像を使用します。Windows で `.\up-all --build` または `.\up-all` を実行すると、AI の未配置画像を親の GitHub フォルダから、ポータルと Tools の未配置画像をその親の `website/docs/img/` から複製します。OneDrive の同期が完了していない場合は警告してスキップします。既存の画像を差し替えるときは公開先の同名 PNG を直接更新してください。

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

## 英語版の更新

GitHub フォルダーで日本語原稿を編集し、次の順で実行します。

```powershell
.\en
.\up-all
.\up-all --status
```

共通フォルダーに en.cmd がない場合は `.\bussei\en.cmd` が同じ処理を行います。英語生成だけではコミットや送信は行いません。`.\en ai tools` のように対象を指定できます。選択肢は home、review、notes、tools、ai です。記事が入れ替わる場合はサイト間のリンク先も変わるため、引数なしで実行します。
`.\en --check` は未翻訳の検査、`.\en --force` は変更検知を省いた再ビルドです。翻訳は未登録の文だけ処理し、同一文の既存訳を使います。出力は各サイトの `.vitepress/dist/en/` です。

Review と Notes は、新着一覧の先頭10記事ずつを翻訳します。英語版のない記事には JP を付けて日本語ページに案内します。日本語版の全記事は残ります。変更のないページのイラストや計算データは日英で共用し、翻訳可能な SVG のラベルはビルド時に処理します。画像に焼き込まれた文字は原図のままです。

Node.js 24、各サイトの npm 依存関係、Python 3.12 と pip を使います。必要なら環境変数 BUSSEI_PYTHON に Python 実行ファイルを指定できます。初回の差分翻訳時に CTranslate2 と [QuickMT ja–en](https://huggingface.co/quickmt/quickmt-ja-en)（CC BY 4.0）の固定版を作業用の `.migration/en/` に取得します。原稿を翻訳 API に送信しません。GitHub Pages では各リポジトリに同梱した対訳を使用します。

表記を固定する場合は `migration/english/labels.json` に日本語原文と英訳を登録します。各サイトの `.vitepress/theme/english/` にある配布用コピーはコマンドで同期します。専門用語、物性値、単位、式をまたぐ文章は原文と照合してから引用してください。
