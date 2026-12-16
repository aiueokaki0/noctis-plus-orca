# VS Code から Orca への対応

[Noctis 10.43.3](https://github.com/liviuschera/noctis) の11色と追加のライトテーマ7色を [palettes](palettes) に収録しています。各ファイルに出典、元ファイル名、全 UI 色、構文色と書体があり、全18色で一致するスコープ一覧を [scopes.json](palettes/scopes.json) にまとめています。元の JSON は `name`、`type`、`colors` と、各 `syntax` キーに対応するスコープと設定を順番に組み合わせた `tokenColors` から復元できます。

## UI

[変換処理](scripts/theme.mjs) は元の背景と本文をそのまま使い、[Orca の検証条件](https://github.com/stablyai/orca/blob/main/docs/reference/plugin-themes.md)に合わせて読みづらい文字色を補正します。元の色で基準を満たす場合はそのまま、満たさない場合は黒または白を 1/255 ずつ混ぜ、条件に達した最初の色を使います。UI の文字は 4.5 対 1、構文と Git の装飾は 3 対 1 を基準にしています。

| VS Code | Orca | Lilac の例 |
|---|---|---|
| editor.background | --background, --editor-surface, --muted | #f2f1f8 |
| editor.foreground | --foreground, --chat-bold-foreground | #0c006b |
| editor.selectionBackground | --editor-selection | #b4adeb77 |
| editorCursor.foreground | --ring | #5c49e9 |
| editorGroupHeader.tabsBackground | --card | #e2dff6 |
| list.hoverBackground（Lilac、Lux 以外のライト8色は下記の調整色） | --tab-active | #d2ccff |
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
| Noctis+ Lilac の --accent | --chat-user-message | #E4E0FD |
| descriptionForeground | --chat-muted-foreground | #908ea4 → #6c6a7b |
| tab.inactiveBackground, tab.border | --chat-inline-code, --chat-inline-code-border | #e2dff6, #b5adeb |
| Orca のコード文字色から調整 | --chat-inline-code-foreground | #2f2480 |
| textCodeBlock.background | --chat-code-block | #edecf8 |
| list.inactiveSelectionBackground（ライト9色は chat.json）、editor.foreground | --chat-selection, --chat-selection-foreground | #d7d3f3, #0c006b |

`--chat-*` は [chat.json](chat.json) の指定を優先します。送信背景を `null` にすると、ライトは `list.hoverBackground`、ダークは下記の選択色を使った既定値になります。無視されたファイルの Git 装飾は半透明の原色の RGB 部分を使い、サイドバーとのコントラストを調整します。

## ライトのチャットとアプリの表示色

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

0.2.7 では各パレットから 0.2.6 の送信背景より一段明るい色を選び、[chat.json](chat.json) に値を転記しました。Noctis+ Lilac は自身の `--accent`、Lux は `panel.background`、Hibernus は `editor.snippetTabstopHighlightBorder`、Coral と Copper は `editorSuggestWidget.selectedBackground`、残る5色は `list.hoverBackground` が出典です。送信背景と会話面の明暗差を確保するため、両者のコントラスト比を1.08以上とし、本文とリンクはそれぞれ送信背景に対して4.5以上かをテストします。Rose、Verdant、Teal では背景を明るくすると自動補正でリンクまで明るくなるため、0.2.6 のリンク色を補正の基準にしています。

### 委譲メッセージ

Orca 1.4.310 は通常のユーザーメッセージの吹き出しに `--chat-user-message` を使います。Bot への依頼カード（`botRequest`、`sentSessionRequest`）とワーカーの開始・再開・追加依頼・引き継ぎ行は、通常時の背景が透明です。受信側のタスク、メッセージ、更新も同じく透明です。Bot への依頼で展開できる内容は、回答や未送信の詳細です。件名だけの行に展開本文はありません。

展開できる詳細と受信メールの本文には、会話面に共通の `--foreground` をライトで3.5%、ダークで4.5%重ねます。ワーカー行のホバーは4%です。テーマからこれらの背景だけを変える指定はありません。本文や他の画面の配色を守るため、アプリ共通の前景・背景は維持しています。

### リンクとメニュー

Lilac、Lux、Hibernus はインストール済みの [Noctis for Orca](https://github.com/Brezinben/orca-noctis) 1.0.0（`brezinben.noctis`、ミラーのコミット `cc62c015`）のリンク指定を使います。原版のインラインコードの指定は3色とも `#e9a149` です。Orca は背景とのコントラストが4.5対1に満たない指定を外し、本文色85%と背景色15%を混ぜて表示します。Noctis+ ではこの表示色を直接指定してコードの背景を維持します。残る7色は各パレットのリンクと同じ方法で混ぜたコード文字色を使い、必要に応じて濃くします。

設定の未選択項目と見出しは `--worktree-sidebar-foreground` をそれぞれ80%、65%の濃さで描くため、元の文字色をサイドバー背景に対して8対1以上に調整します。Lilac のメニューは原版の通常色 `#dedbf5`、選択色 `#d2ccff` より淡くしました。`--popover` はダイアログにも、`--accent` は項目のホバーにも反映されます。

左下のアカウントメニューを開いたときの「設定」などの項目名には、左カラムと同じ元の文字色を使います。Orca のメニューは通常時にそのままの濃さで描き、ホバー時は背景に黒を8%重ねます。同じ `--popover-foreground` を使う他のポップアップでも通常文字が濃くなります。無効時の不透明度40%と警告色は Orca の指定を維持します。

## ライトの文字選択

Orca 1.4.311 のアプリ配色では、チャット本文の `::selection` が `--chat-selection` を使います。ここには不透明色を指定しているため、本文やインラインコードの上でも同じ色になります。リンク色を30%混ぜるライトの既定処理は、選択色が未指定のときに働きます。チャットを独自のターミナル配色に合わせると、アプリ側の指定が外れることがあります。

Lilac の選択色 `#d7d3f3` は本文背景、インラインコード背景、送信背景に対して順に 1.290、1.112、1.130 のコントラスト比です。他の9色は `list.inactiveSelectionBackground` の色相を保ち、3つの背景それぞれで Lilac 以上の明暗差と色差が出るように [chat.json](chat.json) の `selection` を調整しました。コード背景が濃いテーマでは、その分だけ本文背景との明暗差が大きくなります。選択した文字と選択背景の比は全色で 4.5 以上です。

## 選択中のタブと左カラム

全18テーマで、タブバーと未選択タブは左カラムと同じ背景色です。Orca 1.4.311 の標準の左カラムでは、Bot チャットの選択行とホバーに `--sidebar-accent` がそのまま使われます。ワークスペース内でフォーカスがあるエージェント行には、その色88%と `--sidebar-foreground` 12%を sRGB で混ぜます。フォーカスがあるタブグループの選択タブには `--tab-active` がそのまま使われます。

Lilac は明るい順に左カラム `#edecf8`、Bot 選択行 `#e4e0fd`（`--accent` を継承）、フォーカス行 `#d6d2ee`、選択タブ `#d2ccff` です。Lilac、Lux 以外のライト8色は [lightHighlights](scripts/theme.mjs) にタブと Bot 行の色を個別に指定し、`list.hoverBackground` の色相を保ちながら Lilac の明暗差と色差に合わせました。メニューの `--accent`、設定やワークツリーの `--worktree-sidebar-accent` は従来のままです。

Lux はクリーム色の左カラム `#f9f1e1` と、v1.0.2 のシアンの選択タブ `#d2f3f9`（`list.hoverBackground`）を使います。Bot 選択行は `#d7eff5` です。フォーカス行は Orca がこの色に `--sidebar-foreground`（`#726e63`）を12%混ぜた `#cbe0e3` になります。本文とインラインコードの文字選択には、v1.0.3 から `#c5e2e5` を使います。

[ライトのテスト](test/light-selections.test.mjs) は、Lux の上記の色を個別に確認します。他のライトテーマは、左カラムから各選択色までと Bot 行からタブまでのコントラスト比が Lilac と 0.015 未満の差に収まり、OKLab の色差（100倍）のずれが 0.7 未満であることを確かめます。これらのテーマのタブと Bot 行、および全ライトテーマの文字選択は、OKLCH で元の色から3度未満の色相のずれを許容しています。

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

原版を更新するときだけ `node scripts/import.mjs /path/to/liviuschera.noctis /path/to/additional-themes` を実行します。両方とも VS Code 拡張の `package.json` を含むフォルダを指定します。コピー先はこのリポジトリの `palettes/` だけです。各拡張の登録情報 `uiTheme` からライトとダークを判定しています。Lilac の JSON 本体は `type: dark` ですが、登録は `vs` なのでライトとして扱います。全テーマで規則が一致しなくなった場合は書き出す前に停止します。

## ダークのチャットとアプリ

[Noctis 10.43.3 のダーク8色](https://github.com/liviuschera/noctis/tree/4a82370b2c064e36726c23e94f27ed3782bd6ecd/themes) を使います。無印のファイル名は `noctis.json`、表示名は **Noctis+** です。背景、本文、リンク指定、インラインコード文字、メニュー、左カラム、リストの強調色は Noctis for Orca 1.0.0 と同じです。Azureus の半透明の強調色は元のエディター背景と合成して `#04395a` にします。

| テーマ | 会話面（計算値） | 送信背景 | リンク指定 | コード文字 | 選択タブ | 左の選択行 |
|---|---|---|---|---|---|---|
| Noctis | #0e2d31 | #093c42 | #40d4e7 | #e4b781 | #0b515b | #093f46 |
| Azureus | #102f43 | #0b3a58 | #49ace9 | #ffc180 | #04395a | #05314c |
| Bordo | #3a3134 | #4a3c41 | #f18eb0 | #ffc180 | #533641 | #453038 |
| Obscuro | #0c1d20 | #072e34 | #40d4e7 | #e4b781 | #0b515b | #083a41 |
| Sereno | #0f363a | #09434a | #40d4e7 | #e4b781 | #0b515b | #09424a |
| Uva | #312e48 | #393559 | #998ef1 | #ffc180 | #383866 | #313055 |
| Viola | #382c45 | #443356 | #bf8ef1 | #ffc180 | #6a448d | #54386f |
| Minimus | #24313a | #263945 | #5998c0 | #dfc09f | #00558a | #084469 |

Orca のダークの会話面は背景95%と本文色5%の合成です。送信背景は元のエディター選択色をエディター背景に重ねた色70%と背景30%を使います。チャットでの文字選択はエディターカーソル色27%と背景73%を混ぜ、選択文字のコントラストを4.5以上に補正します。コードブロックは各色のターミナル背景です。

選択タブはリストの強調色、左の選択行はその色65%と左カラム35%です。選択中と未選択のタブ名は `#f5f5f6` と `#c7cace`。設定とメニューの文字色は左カラムとの比を9以上、強調色との比を4.5以上にします。送信可能時のボタンには元のボタン色55%と白45%を使い、矢印は暗い背景色をもとに5以上の比を確保します。

## ターミナル

[Orca のターミナル仕様](https://github.com/stablyai/orca/blob/main/docs/reference/plugin-themes.md#terminal-themes)に合わせて、アプリテーマと同じ ID と表示名で [terminal/](terminal) の JSON を `contributes.terminalThemes` に登録します。アプリとは別に「ターミナルテーマ」で選びます。元の VS Code の `terminal.background`、`terminal.foreground`、`terminalCursor.foreground`、`terminalCursor.background` を順に背景、文字、カーソル、ブロックカーソル上の文字に使用します。

| テーマ | 背景 | 文字・カーソル | 選択背景 | 16色の最低コントラスト比 |
|---|---|---|---|---:|
| [Lilac](terminal/lilac.json) | #e9e7f3 | #0c006b | #d0ccef | 4.50 |
| [Lux](terminal/lux.json) | #f6edda | #005661 | #c0ded7 | 4.50 |
| [Hibernus](terminal/hibernus.json) | #e1eeef | #005661 | #a6d9e0 | 4.50 |
| [Rose](terminal/rose.json) | #f8ecef | #6c4d5d | #eec8d5 | 4.50 |
| [Verdant](terminal/verdant.json) | #edf5e9 | #355848 | #c1e0ca | 4.51 |
| [Amber](terminal/amber.json) | #f2e4cc | #6c5634 | #e8d1a9 | 4.50 |
| [Slate](terminal/slate.json) | #e7edf0 | #3c4f59 | #cad6dc | 4.50 |
| [Coral](terminal/coral.json) | #f8e7db | #744b40 | #f1cbbb | 4.50 |
| [Teal](terminal/teal.json) | #e4f3f1 | #235652 | #b7deda | 4.50 |
| [Copper](terminal/copper.json) | #efe3d5 | #5b473b | #dcc9b7 | 4.50 |
| [Noctis](terminal/noctis.json) | #03191b | #b2cacd | #083d43 | 4.52 |
| [Azureus](terminal/azureus.json) | #051b29 | #becfda | #0b3a58 | 4.55 |
| [Bordo](terminal/bordo.json) | #272022 | #cbbec2 | #4d3c42 | 4.56 |
| [Obscuro](terminal/obscuro.json) | #020c0e | #b2cacd | #073339 | 4.52 |
| [Sereno](terminal/sereno.json) | #041d20 | #b2cacd | #094047 | 4.54 |
| [Uva](terminal/uva.json) | #1f1d30 | #c5c2d6 | #393658 | 4.51 |
| [Viola](terminal/viola.json) | #291d35 | #ccbfd9 | #48365b | 4.51 |
| [Minimus](terminal/minimus.json) | #0e1920 | #c5cdd3 | #223541 | 4.52 |

選択背景は `editor.selectionBackground` を端末背景に重ねます。背景との比が1.2未満なら、`selection.background` を同様に重ねた色と半分ずつ混ぜます。選択中は文字色を固定して可読性を保ちます。Lilac とダーク8色の選択背景は Noctis for Orca と一致します。

ANSI の通常8色と明色8色にはそれぞれ元の `terminal.ansi*` を使い、各背景に対する文字のコントラストが不足する色だけを補正します。ライトの通常色は5.7以上、明色は4.5以上が目安です。ダークでは黒を4.5以上、明るい黒を5.7以上にし、残り14色は原色のままです。表はテーマ値からの計算で、Orca の追加補正、背景の透明度、アプリ自身の24ビット色指定によって実際の描画は変わります。
