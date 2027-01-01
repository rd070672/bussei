# Bussei.jp 9サイトの編集・公開ガイド

## 日本語版と英語版の公開

親フォルダーの PowerShell で実行します。親にコマンドがない環境では `./bussei/up-ja`、`./bussei/en`、`./bussei/up-all` も使えます。

| 操作 | コマンド |
| --- | --- |
| 日本語だけ公開し、英語版を前回の内容で維持 | `./up-ja` |
| 新着の英訳候補各30記事と実行例を表示 | `./en --list` |
| Notesの指定記事と一覧の見出しを英訳 | `./en notes --article /sys/access-analysis` |
| 既存の英語版と画面文言を差分更新 | `./en` |
| 送信せずに9サイトの接続と初回送信の有無を確認 | `./up-all --check` |
| 9サイトの変更をまとめて公開 | `./up-all` |
| 校閲済みの用語集をローカルで強制同期（送信なし） | `./up-all --glossary` |
| Statics のみ GA4 を再集計して公開 | `./up-all --stats` |

英訳だけでは公開しません。日本語だけ先に公開し、後から必要な記事を英訳して `./up-all` で反映できます。Review は `./en review --list`、Notes は `./en notes --list` で候補を確認できます。同じサイトの複数記事は `--article` を繰り返して指定します。パスの代わりに公開URLも使えます。各サイトの新着30件が候補です。記事は `.vitepress/theme/english/articles/<記事ファイル名>.json` の段落訳を作ってから追加します。新着順が変わっても確認済みの英語版を残します。未訳の記事では言語切替を無効にします。英語版は確認期間中、noindex とし、サイトマップと代替言語のリンクから除外します。

`./up-ja` は未公開の英訳を送信対象から外します。GitHub Actions は前回の英語原稿を別の作業ツリーでビルドし、英語ページと必要なアセットを引き継ぐため、公開まで通常より時間がかかることがあります。ランキングや計算データなど共用の配信データは更新されます。LLM は en/ と英語の質問機能を除外します。ほかの5サイトの英語版の基準は各サイトの `.vitepress/theme/english-revision.mjs` に記録されます。

全体の英訳後、`./en --audit` で手元のビルドを Edge と Playwright で検査できます。記事指定時の確認用ページは各サイトの `.vitepress/cache/selected-en/en/` に分けて出力されます。検査するのは通常ビルドの初期画面、属性、コード例、描画テキストです。英語の自作SVGでは文字同士の重なりと枠外へのはみ出しも調べます。コード例に残した日本語と、ラスター画像、操作後の全状態は自動判定の対象外です。検査結果は親フォルダーの `.migration/en/audit/` に保存します。

英訳は次の順で確認します。

1. 原文の段落を単位とし、数式は `$`、コードは `~`、リンクは `[訳語]`（原題維持なら `[]`）に置き換え、種類ごとの出現順を保ちます。リンクの前後も含めて自然な英文にします。用語・図中のラベル・見出しは分野に即して照合します。
2. 自作SVGの英語ラベルは日本語からおおむね2段階小さくします。例は32→25、25→20です。小さい凡例は可読性を保ち、長い語は短くするか配置を調整します。PCとスマホの両方で確認します。
3. `./en --check --force` で翻訳漏れ、原文と合わなくなった段落、リンクや数式の欠落、用語の誤り、文の断片を確認し、`./en --audit` で描画を検査します。日本語版の内容を変更した場合も対応する英文を見直します。

`./en` は辞書にない文言の下訳にローカルの QuickMT ja–en を使います。初回は Python と pip を使い、モデルと依存ライブラリを取得します。用語の指定は `migration/english/labels.json` で行い、`./en` で同期します。数値・単位・専門用語は原文と照合してください。

公開時に GitHub 側だけが先行していれば fast-forward で取り込みます。履歴の分岐やローカル変更との競合がある場合は上書きせず、送信前に停止します。

## サイト別の作業場所

親フォルダ GitHub に9つの作業フォルダを並べます。GitHub のアカウントは rd070672 です。

| 公開先 | リポジトリ | ローカル | 編集対象 |
| --- | --- | --- | --- |
| [Bussei.jp](https://bussei.jp/) | bussei | bussei | portal/src/index.md の表紙、portal/.vitepress/theme/Directory.vue の入口、新着とデータの一覧 |
| [Features](https://features.bussei.jp/) | features.bussei | features-bussei | 日英の特集と過去の特集、記事、図表、目次、共有画像 |
| [Review](https://review.bussei.jp/) | review.bussei | review-bussei | src/topic/YYMM/ の論文解説・図・関連リンク |
| [Notes](https://notes.bussei.jp/) | notes.bussei | notes-bussei | src/分野/小分類/ の解説・演習・解答 |
| [Tools](https://tools.bussei.jp/) | tools.bussei | tools-bussei | src/tool-ID.md の解説・演習、.vitepress/theme/tools/ の計算処理とメニュー |
| [AI](https://ai.bussei.jp/) | ai.bussei | ai-bussei | src/ の検索・可視化ページ、scripts/ の収集・解析、data/ の公開用データ、tests/ の検証 |
| [LLM](https://llm.bussei.jp/) | llm.bussei | llm-bussei/site | 日英のトップ・FAQ、スタイル、質問機能、配信設定 |
| [Jobs](https://jobs.bussei.jp/) | jobs.bussei | jobs-bussei | 日英の掲載依頼フォーム、公開用の listings.json と共通テーマ |
| [Statics](https://statics.bussei.jp/) | statics.bussei | statics-bussei | 公開ランキング、集計処理と配信設定 |

Features・Jobs・Statics は `./up-all` の対象です。`./up-ja` は従来の6サイトを更新します。空のリポジトリには初回の送信時に main を作成します。Features と Jobs は日英を同時に生成します。

Features は通常の `features-bussei` で編集します。変更時は同フォルダで `node build.mjs` と `node --test tests/*.test.mjs` を確認してください。共有用の画像は `cards/` に保存します。公開対象はビルドに必要な原稿・データ・画像・共通部品とテストです。編集用の HTML、下書き、`.cache/`、生成済みの `dist/` は送信しません。公開時は GitHub Actions が日英のページを生成し、ポータルは `revision.txt` で配信を確認してから検索データを更新します。

通常の `./up-all` では、Statics のコード変更は公開しますが、ローカルの GA4 集計、ランキングテスト、`public-ranks.json` の送信は省きます。GitHub Actions は毎日07:25（日本時間）に実行予定で、GA4 の接続設定があれば再集計します。開始時刻は遅れることがあります。

手動更新は `./up-all --stats` で行います。ローカルの GA4 設定が必要です。目録を作成してテストを実行し、直近7・30・90日の公開順位と日付だけを `public-ranks.json` に保存して Statics を送信します。認証情報、管理画面、閲覧数、検索語、private/ は対象外です。

## アクセス解析

VitePress を使う5サイトの `.vitepress/config.mts` が `.vitepress/theme/analytics.mjs` を読み込みます。指定した本番の HTTPS オリジンでのみ Google タグ マネージャーの `GTM-M9BP5Z66` を起動します。コンテナ内の Google タグは5サイト共通の `G-Z2W81MLMKJ` に送信します。既存の広告コードは Review と Notes に限っています。コンテナを編集すると5サイトすべてに影響するため、広告やサイト固有のイベントを追加する場合は対象ホストを限定します。

GA4 の「探索」→「自由形式」で行に「ホスト名」、値に「表示回数」「アクティブ ユーザー」を設定します。全体の人数は合計行で確認します。拡張計測の履歴変更が有効な場合は手動で page_view を追加せず、サイト内の遷移とブラウザの戻る操作を DebugView で確認します。

## 更新の流れ

1. 各サイトで `git status -sb` を実行し、送信対象の差分を確認します。
2. 下表の方法で更新し、原著・出典、数式、単位、図と演習の答えを確認します。個別の README に詳細があります。
3. 親フォルダの `.\test` または `.\test-all` で Review・Notes・Tools・AI の単体テストを実行します。Tools と AI は各フォルダの `.\test` でも実行できます。
   - 9サイトのトップ画像の高さと位置、既存6サイトの日英ヘッダー、フッター、上下矢印と質問ボタンの見た目は `bussei/portal/.vitepress/theme/brand.css` で編集します。右下の位置・間隔は `--bussei-scroll-*`、質問ボタンの高さ・余白は `--bussei-launch-*`、パネルの角と影は `--bussei-panel-*` です。サイトの基調色は各テーマの `--accent` を使います。
   - Tools の計算連携は `manage-chat.mjs` が担当し、質問ボタン・アイコン・パネルを CSS の `::part()` で共通テーマに公開します。LLM の `portal.css` は同期時に生成します。
   - bussei で `node migration/sync.mjs` の差分を確認してから `node migration/sync.mjs --write` で反映し、`node --test migration/theme.test.mjs` で検証します。
4. 親フォルダまたは bussei で `.\up-all` を1回実行します。全9サイトの main、送信先、ステージ状態を確認し、履歴を並列に取得します。競合がなければReviewを先に送信し、Features・Notes・Tools・Data & AI・LLM・Jobs・Staticsを並列に送信します。並列送信に失敗した場合は全件の終了を待ってポータルの送信前に停止します。通常の一括更新では変更も未送信コミットもないサイトを省きます。Reviewは保存済み下書き、公開コミットとDBの同期状態、用語集の入力、送信対象ファイルを確認し、変化がない処理を省きます。ポータルの新着と検索データはローカルで取得しません。LLM は site 以下の静的ファイルを使い、共通CSSと参照URLを自動更新します。lab 以下の開発ファイルは送りません。実行中は別の端末から重ねて実行しないでください。
5. 各リポジトリの GitHub Actions で公開結果を確認します。一括送信の最後にFeatures・Review・Notes・Tools・Data & AIの送信済みコミットを `portal/.vitepress/source-revisions.json` に記録します。どれかが変わるとポータルも更新されます。ポータルのGitHub Actionsはmainへの送信時に変更元の配信を最大約5分確認し、新着・タイトル・本文検索データを並列取得します。この処理はローカルの送信完了を遅らせません。定期実行はありません。個別送信後は次の一括送信時に反映されます。すぐに反映させる場合や配信確認が時間切れになった場合は、各サイトの公開後にポータルのActionsを手動実行します。

| サイト | 個別の更新 |
| --- | --- |
| Review | 手書き原稿は日付と slug のファイルを作り、一覧とサイドバーを確認。実行環境の点検は `.\Start-Arxiv.cmd --check-source`。即時投稿を行うときだけ `.\Start-Arxiv.cmd --now`。`.\up 2612 --check` で 2026 年 12 月の編集済み記事を確認し、`.\up 2612` で送信。対象は src/topic/2612/ 内の既存の日付付き Markdown の変更のみ。新規・削除・画像・テーマ変更は含みません。 |
| Notes | `.\article "交換相互作用"` で原稿を作成。演習は該当記事に条件と設問を追記し、解答例を details に記載。 |
| Tools | 関連する分野の menu.mjs、説明文、演習とテストを確認。件数は自動集計。動作確認は `.\test`。 |
| AI | 手動の再取得は AI の Actions で論文再取得を選択。ローカルは `python scripts/papers.py`。その他の固定版は `python scripts/experiments.py --check` と `python scripts/collect.py --check` で照合。自動公開後のデータと追跡ファイルの違いは AI の README を参照。 |
| Bussei | 各サイトの記事を複写せず、表紙、固定ページ、入口とダイジェストの配置を調整。共通部は bussei で `node migration/sync.mjs` により比較し、差分を確認してから必要な場合のみ --write を指定。 |

## 停止時の確認

ビルド失敗時はログの先頭のエラーを、送信時は「停止したフォルダ」で `git --no-pager status -sb`、`git --no-pager diff --cached --stat` を確認します。ステージ済み変更があると一括送信は中断されます。内容を確認し、対象の変更だけを通常のコミットにまとめてから再実行します。送信済みコミットを取り消す必要はありません。更新コマンド内では Git の外部ページャーを使いません。

## 作業を依頼するときの共通指示文

> Bussei.jp、Features、Review、Notes、Tools、AI、LLM、Jobs、Statics の9サイトを対象に、上記のローカルフォルダと公開先の対応を確認してください。旧 arxiv-review、antimeron、保管用の bussei.jp、旧 URL の転送環境と、利用者の作業中の変更を維持してください。新規クローン、履歴の書き換え、強制 push は行わず、データ、著作権表示、既存の URL と計算精度を保ってください。
>
> 各サイトのヘッダー、配色、フォント、スマートフォン表示、明暗テーマ、関連リンク、ポータルの入口とダイジェスト、README、個別・一括コマンドを確認してください。テーマは紺、青、青緑、紫、濃いオレンジです。背景はポータルに top27.png、Tools に top26.png、AI に top21.png を使います。
>
> AI では原典、再配布条件、対象範囲、単位、欠損値と検証方法を明示し、測定値・計算値・機械学習の推定値を区別してください。公開用 CSV と可視化の絞り込みを突き合わせ、個人データ、APIキー、許可のないファイルを含めないでください。論文マップの線は文章の類似度であることを示します。
>
> 対象の変更をテストし、本番ビルド、PCとスマートフォンでの表示、リンク、検索、グラフ、CSV、SEO を検証してください。公開を依頼された場合は通常のコミットと push の後、GitHub Actions と独自ドメインの HTTPS 表示を確認し、実施内容・確認結果・残作業を簡潔に報告してください。

## 日英対訳用語集

通常の `.\up-all` は、Review の保存済み下書きの取り込み後に、記事、目次、校閲結果、共有辞書、各サイトの用語集・対訳、同期処理の変更を確認します。初回と変更時に、公開記事の出典・注目論文・解説が校閲時と一致する結果だけを送信前に反映します。同期に失敗した場合は次回も確認します。日本語版だけの公開と個別公開では同期しません。

`.\up-all --glossary` は変更の有無にかかわらずローカルで再同期します。校閲済みの修正があれば記事や辞書に反映します。新規下書きの取り込み、GPT による再校閲、GitHub への送信は行いません。同期後の差分は通常の `.\up-all` で公開できます。

- 下書き保存時に、目次の掲載記事と未公開の下書きのうち追加・変更分から第8章の用語を抽出します。既存の用語・別名・除外語を除き、GPTが新規候補を校閲し、英語名と日英の定義を作成します。
- 保留語はReviewの記事に記載された原著PDFを使いGPTが再審査します。根拠の原文を照合し、採用時は第8章と日英の定義を同期します。同義語は `migration/english/glossary-aliases.json` に、記事内だけで用いる語は `migration/english/glossary-exclusions.json` に記録します。除外は見出し単位で共通用語集全体に適用し、以後のログには表示しません。
- `review-bussei/data/editorial/glossary-review.json` に校閲結果と根拠を保存します。未校閲・未解決の語は `glossary-hold.json` に残し、記事の公開は続けます。次回の下書き保存時かReviewでの `python -B scripts/auto_glossary.py` 実行時に再試行します。公開時はGPTも原著の取得も実行しません。
- 手動登録時は英語名を `migration/english/labels.json` に、英語の定義を `portal/.vitepress/theme/glossary-en.json` に追加します。新しい日本語定義は記事の説明の第1文を使い、必要に応じて `migration/glossary.mjs` の `definitions` に指定します。既存の日本語定義は `migration/english/glossary.json` で管理します。
- bussei フォルダーで `node migration/glossary.mjs --check` を実行すると、書き換えずに未反映の差分と要確認語を表示します。自動処理で保留済みの語は警告として扱います。`node --test migration/glossary.test.mjs migration/english.test.mjs` で整合性を検査できます。

## ポータルの本文検索

ローカルでは Review、Notes、Tools、Data & AI を先にビルドし、それぞれの `.vitepress/dist/search-content.json` を用意してからポータルをビルドします。GitHub Actionsではビルド前に実行する `node refresh.mjs` は公開中の索引を `.vitepress/cache/federated` に取得します。このキャッシュがある場合はローカルの成果物より優先されます。ビルドログで `Pagefind records` の件数と `Title search only` 警告の有無を確認してください。本文索引がないサイトのタイトル検索には同梱の一覧を使います。
