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
| editorGroupHeader.tabsBackground | --card, --tab-bar | #e2dff6 |
| tab.activeBackground, tab.inactiveBackground | --tab-active, --tab-inactive | #f2f1f8, #e2dff6 |
| sideBar.background | --sidebar | #edecf8 |
| menu.background | --popover | #dedbf5 |
| button.background | --primary | #8e80ff |
| list.hoverBackground | --accent | #d2ccff |
| panel.border, input.border | --border, --input | #aea4f4, #dedbf5 |
| editorGroup.border | --split-divider | #d4d0f1 |
| badge.background | --host-badge | #7060eb |
| gitDecoration.*ResourceForeground | --git-decoration-*, --diff-added, --diff-removed | 追加 #009456、削除 #ff4000 |
| diffEditor.*TextBackground | --diff-added-emphasis, --diff-removed-emphasis | #14b83230, #BB1F0522 |
| textLink.foreground | --text-link | #00c6e0 → #006b79 |
| Noctis Lilac Chat の送信背景 | --chat-user-message | #DCD9FC |
| descriptionForeground | --chat-muted-foreground | #908ea4 → #6c6a7b |
| tab.inactiveBackground, tab.border | --chat-inline-code, --chat-inline-code-border | #e2dff6, #b5adeb |
| textPreformat.foreground | --chat-inline-code-foreground | #e9a149 → #855c2a |
| textCodeBlock.background | --chat-code-block | #edecf8 |
| list.inactiveSelectionBackground, editor.foreground | --chat-selection, --chat-selection-foreground | #d7d3f3, #0c006b |

`--chat-*` は [chat.json](chat.json) の指定を優先します。送信背景を `null` にすると `list.hoverBackground` に戻ります。無視されたファイルの Git 装飾は半透明の原色の RGB 部分を使い、サイドバーとのコントラストを調整します。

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
