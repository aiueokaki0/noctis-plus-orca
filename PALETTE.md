# VS Code から Orca への対応

[Noctis 10.43.3](https://github.com/liviuschera/noctis) の11色と、[Noctis Light Plus 0.2.0](https://github.com/aiueokaki0/noctis-light-plus/tree/8187946764c08447860b9302c18e3fe070185371) の7色を [palettes](palettes) に収録しています。各ファイルに出典、元ファイル名、全 UI 色、構文色と書体があり、全18色で一致するスコープ一覧を [scopes.json](palettes/scopes.json) にまとめています。元の JSON は `name`、`type`、`colors` と、各 `syntax` キーに対応するスコープと設定を順番に組み合わせた `tokenColors` から復元できます。

## UI

[変換処理](scripts/theme.mjs) は元の背景と本文をそのまま使い、[Orca の検証条件](https://github.com/stablyai/orca/blob/main/docs/reference/plugin-themes.md)に合わせて読みづらい文字色を補正します。元の色で基準を満たす場合はそのまま、満たさない場合は黒または白を 1/255 ずつ混ぜ、条件に達した最初の色を使います。UI の文字は 4.5 対 1、構文と Git の装飾は 3 対 1 を基準にしています。

| VS Code | Orca | Lilac の例 |
|---|---|---|
| editor.background | --background, --editor-surface, --muted | #f2f1f8 |
| editor.foreground | --foreground, --chat-bold-foreground | #0c006b |
| editor.selectionBackground | --editor-selection | #b4adeb77 |
| editorCursor.foreground | --ring | #5c49e9 |
| editorGroupHeader.tabsBackground | --card | #e2dff6 |
| list.hoverBackground | --tab-active | #d2ccff |
| sideBar.background | --tab-bar, --tab-inactive | #edecf8 |
| タブ名（選択中、未選択） | --tab-active-foreground, --tab-inactive-foreground | #26282b, #4b4e53 |
| sideBar.background | --sidebar | #edecf8 |
| editor.foreground から調整 | --worktree-sidebar-foreground, --popover-foreground | #0c006b |
| menu.background（Lilac のみ変更） | --popover | #e7e5f5 |
| button.background 55% と editor.background 45% | --primary | #bbb3fc |
| list.hoverBackground（Lilac のみ変更） | --accent | #e4e0fd |
| panel.border, input.border | --border, --input | #aea4f4, #dedbf5 |
| editorGroup.border | --split-divider | #d4d0f1 |
| badge.background | --host-badge | #7060eb |
| gitDecoration.*ResourceForeground | --git-decoration-*, --diff-added, --diff-removed | 追加 #009456、削除 #ff4000 |
| diffEditor.*TextBackground | --diff-added-emphasis, --diff-removed-emphasis | #14b83230, #BB1F0522 |
| Noctis for Orca または textLink.foreground | --text-link | #007989 |
| Plus Lilac の --accent | --chat-user-message | #E4E0FD |
| descriptionForeground | --chat-muted-foreground | #908ea4 → #6c6a7b |
| tab.inactiveBackground, tab.border | --chat-inline-code, --chat-inline-code-border | #e2dff6, #b5adeb |
| Orca のコード文字色から調整 | --chat-inline-code-foreground | #2f2480 |
| textCodeBlock.background | --chat-code-block | #edecf8 |
| list.inactiveSelectionBackground, editor.foreground | --chat-selection, --chat-selection-foreground | #d7d3f3, #0c006b |

`--chat-*` は [chat.json](chat.json) の指定を優先します。送信背景を `null` にすると `list.hoverBackground` に戻ります。無視されたファイルの Git 装飾は半透明の原色の RGB 部分を使い、サイドバーとのコントラストを調整します。

## チャットとアプリの表示色

Orca 1.4.310 でアプリの配色に合わせた通常のチャットを想定しています。リンクの列は順にテーマの指定値と、チャットがその色を70%、本文色を30%使って描く色の計算値です。コードを含むリンクではリンク色が優先されます。

| テーマ | 送信背景 | リンク指定 | チャットリンク | インラインコード文字 | 送信可能時のボタン |
|---|---|---|---|---|---|
| Lilac | #E4E0FD | #007989 | #045580 | #2f2480 | #bbb3fc |
| Lux | #F6EDDA | #007d8d | #007180 | #266e76 | #72c4be |
| Hibernus | #D6F1F5 | #007b8b | #00707e | #256e77 | #6ec3c3 |
| Rose | #FAE4EC | #a74267 | #954564 | #7b616e | #e5a3bd |
| Verdant | #DBF1E3 | #337257 | #346a53 | #516e60 | #8dc5a9 |
| Amber | #F8E7C8 | #815a25 | #7b592a | #716046 | #dbb789 |
| Slate | #DFEAF0 | #506571 | #4a5e6a | #56656e | #aabac4 |
| Coral | #FEE5DC | #93533e | #8a513f | #7d5c53 | #eaac9a |
| Teal | #CFEEEA | #226f69 | #226862 | #406c68 | #83c1be |
| Copper | #F1DFCF | #7c5941 | #72543f | #6e5d53 | #c2a893 |

0.2.7 では各パレットから 0.2.6 の送信背景より一段明るい色を選び、[chat.json](chat.json) に値を転記しました。Lilac は Plus の `--accent`、Lux は `panel.background`、Hibernus は `editor.snippetTabstopHighlightBorder`、Coral と Copper は `editorSuggestWidget.selectedBackground`、残る5色は `list.hoverBackground` が出典です。送信背景と会話面の明暗差を確保するため、両者のコントラスト比を1.08以上とし、本文とリンクはそれぞれ送信背景に対して4.5以上かをテストします。Rose、Verdant、Teal では背景を明るくすると自動補正でリンクまで明るくなるため、0.2.6 のリンク色を補正の基準にしています。

### 委譲メッセージ

Orca 1.4.310 は通常のユーザーメッセージの吹き出しに `--chat-user-message` を使います。Bot への依頼カード（`botRequest`、`sentSessionRequest`）とワーカーの開始・再開・追加依頼・引き継ぎ行は、通常時の背景が透明です。受信側のタスク、メッセージ、更新も同じく透明です。Bot への依頼で展開できる内容は、回答や未送信の詳細です。件名だけの行に展開本文はありません。

展開できる詳細と受信メールの本文には、会話面に共通の `--foreground` をライトで3.5%、ダークで4.5%重ねます。ワーカー行のホバーは4%です。テーマからこれらの背景だけを変える指定はありません。本文や他の画面の配色を守るため、アプリ共通の前景・背景は維持しています。

### リンクとメニュー

Lilac、Lux、Hibernus はインストール済みの [Noctis for Orca](https://github.com/Brezinben/orca-noctis) 1.0.0（`brezinben.noctis`、ミラーのコミット `cc62c015`）のリンク指定を使います。原版のインラインコードの指定は3色とも `#e9a149` です。Orca は背景とのコントラストが4.5対1に満たない指定を外し、本文色85%と背景色15%を混ぜて表示します。Plus ではこの表示色を直接指定してコードの背景を維持します。残る7色は各パレットのリンクと同じ方法で混ぜたコード文字色を使い、必要に応じて濃くします。

設定の未選択項目と見出しは `--worktree-sidebar-foreground` をそれぞれ80%、65%の濃さで描くため、元の文字色をサイドバー背景に対して8対1以上に調整します。Lilac のメニューは原版の通常色 `#dedbf5`、選択色 `#d2ccff` より淡くしました。`--popover` はダイアログにも、`--accent` は項目のホバーにも反映されます。

左下のアカウントメニューを開いたときの「設定」などの項目名には、左カラムと同じ元の文字色を使います。Orca のメニューは通常時にそのままの濃さで描き、ホバー時は背景に黒を8%重ねます。同じ `--popover-foreground` を使う他のポップアップでも通常文字が濃くなります。無効時の不透明度40%と警告色は Orca の指定を維持します。

## 選択中のタブと左カラム

全10テーマで、タブバーと未選択タブは左カラムと同じ背景色です。選択中のタブには元の `list.hoverBackground` を使います。Lilac は選択タブが `#d2ccff`、左の Bot チャットの選択行はメニューと同じ `#e4e0fd` です。

他の9色は 0.2.5 で Bot チャットの選択行に使っていた色を選択タブに移し、その色25%と白75%を混ぜた淡い色を `--sidebar-accent` に指定します。少量の白を混ぜると左カラムの明るさに近づき過ぎるため、左カラムより明るくして区別します。Orca はこの色を Bot チャットのホバーや一部のサイドバー操作にも使います。メニューの `--accent` は維持し、設定とワークツリーが参照する `--worktree-sidebar-accent` にも従来の色を明示します。

チャットの送信可能時は通常の主要ボタンと `--primary` と `--primary-foreground` を共有します。矢印は背景と5対1以上になるようにしています。無効時は Orca が本文色を不透明度12%で背景に重ね、矢印には `--muted-foreground` を使います。

## 構文

19 グループにある673件のうち、空白で親子関係を表す259件は Orca が認識しないため入力にのみ残しています。残る414件を同一スコープごとにまとめ、色と書体をそれぞれ後勝ちで合成した結果、331種類になります。同じスタイルを持つものをまとめて各テーマを16 KiB 以内に収めています。例は [Lilac の原色](palettes/lilac.json) と [生成結果](themes/lilac.json) です。

| グループ | VS Code | Orca |
|---|---|---|
| COMMENT | #9995b7 | #8c88a7 |
| TEXT | #0c006b | #0c006b |
| KEYWORD | #ff5792 | #ee5188 |
| VARIABLE | #fa8900 | #d27300 |
| ANNOTATION | #b3694d | #b3694d |
| CONSTANT | #a88c00 | #a58a00 |
| TAG | #e64100 | #e64100 |
| STRING | #00b368 | #00a05d |
| STRINGINTERPOLATED | #009456 | #009456 |
| NUMBER | #5842ff | #5842ff |
| FUNCTION | #0095a8 | #0095a8 |
| SUPPORT | #00bdd6 | #0099ae |
| MISC | #0094f0 | #0090e9 |
| INVALID | #ff530f | #f9510f |

## 入力を更新する

原版を更新するときだけ `node scripts/import.mjs /path/to/liviuschera.noctis /path/to/noctis-light-plus` を実行します。両方とも VS Code 拡張の `package.json` を含むフォルダを指定します。コピー先はこのリポジトリの `palettes/` だけです。各拡張の登録情報 `uiTheme` からライトとダークを判定しています。Lilac の JSON 本体は `type: dark` ですが、登録は `vs` なのでライトとして扱います。全テーマで規則が一致しなくなった場合は書き出す前に停止します。

## ダークを追加するとき

Noctis、Azureus、Bordo、Obscuro、Sereno、Uva、Viola、Minimus の原色は保存済みです。現在のマニフェストに含めていません。追加時は [build.mjs](scripts/build.mjs) の `variants` に対象 ID を加え、`chat.json` に `dark` を設けて夜間用の送信背景と文字色を設定します。テストの収録一覧と明暗の期待値を更新し、生成、コントラスト検証、実画面での確認を行います。ターミナルテーマは独立した設定です。
