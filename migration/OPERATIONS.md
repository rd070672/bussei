# Bussei.jp 5サイトの編集・公開ガイド

## サイト別の作業場所

親フォルダ GitHub に5つの作業フォルダを並べます。GitHub のアカウントは rd070672 です。

| 公開先 | リポジトリ | ローカル | 編集対象 |
| --- | --- | --- | --- |
| [Bussei.jp](https://bussei.jp/) | bussei | bussei | portal/src/index.md の表紙、portal/.vitepress/theme/Directory.vue の入口、新着とデータの一覧 |
| [Review](https://review.bussei.jp/) | review.bussei | review-bussei | src/topic/YYMM/ の論文解説・図・関連リンク |
| [Notes](https://notes.bussei.jp/) | notes.bussei | notes-bussei | src/分野/小分類/ の解説・演習・解答 |
| [Tools](https://tools.bussei.jp/) | tools.bussei | tools-bussei | src/tool-ID.md の解説・演習、.vitepress/theme/tools/ の計算処理とメニュー |
| [AI](https://ai.bussei.jp/) | ai.bussei | ai-bussei | src/ の検索・可視化ページ、scripts/ の収集・解析、data/ の公開用データ、tests/ の検証 |

## アクセス解析

各サイトの `.vitepress/config.mts` が `.vitepress/theme/analytics.mjs` を読み込みます。指定した本番の HTTPS オリジンでのみ Google タグ マネージャーの `GTM-M9BP5Z66` を起動します。コンテナ内の Google タグは5サイト共通の `G-Z2W81MLMKJ` に送信します。既存の広告コードは Review と Notes に限っています。コンテナを編集すると5サイトすべてに影響するため、広告やサイト固有のイベントを追加する場合は対象ホストを限定します。

GA4 の「探索」→「自由形式」で行に「ホスト名」、値に「表示回数」「アクティブ ユーザー」を設定します。全体の人数は合計行で確認します。拡張計測の履歴変更が有効な場合は手動で page_view を追加せず、サイト内の遷移とブラウザの戻る操作を DebugView で確認します。

## 更新の流れ

1. 編集前に親の GitHub フォルダで `.\up-all --check` を実行します。M は変更、?? は未追跡です。送信済みかは各フォルダで `git status -sb` と `git log -1 --oneline` を確認します。
2. 下表の方法で更新し、原著・出典、数式、単位、図と演習の答えを確認します。個別の README に詳細があります。
3. 親フォルダの `.\test` または `.\test-all` で Review・Notes・Tools・AI の単体テストを実行します。Tools と AI は各フォルダの `.\test` でも実行できます。5サイトの一括ビルドは `.\up-all --build` です。通常の `.\up-all` ではローカルのテストとビルドを省き、送信先と差分を確認します。5サイトの Node.js 24 と各フォルダの npm.cmd ci が必要です。ポータルの npm コマンドだけは bussei/portal で実行します。
4. 個別公開は各リポジトリの直下から `.\up`、一括公開は親フォルダまたは bussei 直下から `.\up-all` を1回実行します。編集中のファイルや下書きが混じらないよう、実行中は別の端末から重ねて実行しないでください。
5. GitHub Actions の Deploy が成功したら、親フォルダで `.\up-all --status` を実行します。各サイトの手元のコミット、GitHub の main と /revision.txt を比較し、5/5 なら全て一致しています。定期実行で同一コミットのデータだけを再生成した場合は Actions の実行結果とデータの日付も確認します。ポータルの新着は各サイトの /digest.json から取得します。反映に時間差があるときは各サイトの公開完了後に bussei の Actions を手動実行するか、6時間ごとの定期更新を待ちます。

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

> Bussei.jp、Review、Notes、Tools、AI の5サイトを対象に、上記のローカルフォルダと公開先の対応を確認してください。旧 arxiv-review、antimeron、保管用の bussei.jp、旧 URL の転送環境と、利用者の作業中の変更を維持してください。新規クローン、履歴の書き換え、強制 push は行わず、データ、著作権表示、既存の URL と計算精度を保ってください。
>
> 各サイトのヘッダー、配色、フォント、スマートフォン表示、明暗テーマ、関連リンク、ポータルの入口とダイジェスト、README、個別・一括コマンドを確認してください。テーマは紺、青、青緑、紫、濃いオレンジです。背景はポータルに top27.png、Tools に top26.png、AI に top21.png を使います。
>
> AI では原典、再配布条件、対象範囲、単位、欠損値と検証方法を明示し、測定値・計算値・機械学習の推定値を区別してください。公開用 CSV と可視化の絞り込みを突き合わせ、個人データ、APIキー、許可のないファイルを含めないでください。論文マップの線は文章の類似度であることを示します。
>
> 対象の変更をテストし、本番ビルド、PCとスマートフォンでの表示、リンク、検索、グラフ、CSV、SEO を検証してください。公開を依頼された場合は通常のコミットと push の後、GitHub Actions と独自ドメインの HTTPS 表示を確認し、実施内容・確認結果・残作業を簡潔に報告してください。
