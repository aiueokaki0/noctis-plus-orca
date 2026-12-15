# Noctis Plus for Orca

VS Code の [Noctis](https://github.com/liviuschera/noctis) と [Noctis Light Plus](https://github.com/aiueokaki0/noctis-light-plus) をもとにした、Orca 用のライト10色とダーク8色です。各色に同名のアプリテーマ（チャット UI・エディター）とターミナルテーマがあります。ダークは本家の8色のみで、無印の表示名は **Noctis Plus** です。

## インストール

Orca 1.4.310 以降を起動し、Orca CLI が使えるターミナルで実行します。GitHub の [v1.0.0](https://github.com/aiueokaki0/noctis-plus-orca/releases/tag/v1.0.0) には生成済みのテーマを収録しているので、ビルドは不要です。

```sh
orca plugin install aiueokaki0/noctis-plus-orca@v1.0.0 --json
```

最新版を入れる場合は `@v1.0.0` を省略します。GitHub 版のプラグイン ID は `aiueokaki0.noctis-plus-orca` です。テーマデータだけを読み込む `execution: data` のプラグインで、追加権限や起動コードはありません。

「設定」→「外観」でアプリのライトテーマとダークテーマを選びます。端末は同じ画面の「ターミナルテーマ」から個別に選びます。いずれも `Noctis Plus` で検索できます。

## テーマ一覧

| Orca での表示名 | 元の配色 | 背景 | 本文 | コードブロック |
|---|---|---|---|---|
| Noctis Plus Lilac | [Noctis](palettes/lilac.json) | `#f2f1f8` | `#0c006b` | `#edecf8` |
| Noctis Plus Lux | [Noctis](palettes/lux.json) | `#fef8ec` | `#005661` | `#f9f1e1` |
| Noctis Plus Hibernus | [Noctis](palettes/hibernus.json) | `#f4f6f6` | `#005661` | `#e7f2f3` |
| Noctis Plus Rose | [Light Plus](palettes/rose.json) | `#fff7f8` | `#6c4d5d` | `#f9edf1` |
| Noctis Plus Verdant | [Light Plus](palettes/verdant.json) | `#f6fbf4` | `#355848` | `#ebf4e8` |
| Noctis Plus Amber | [Light Plus](palettes/amber.json) | `#fff8f1` | `#6c5634` | `#f6eddc` |
| Noctis Plus Slate | [Light Plus](palettes/slate.json) | `#f4f7f8` | `#3c4f59` | `#ebf0f2` |
| Noctis Plus Coral | [Light Plus](palettes/coral.json) | `#fff6f1` | `#744b40` | `#f8ece4` |
| Noctis Plus Teal | [Light Plus](palettes/teal.json) | `#f2fbfb` | `#235652` | `#e6f4f3` |
| Noctis Plus Copper | [Light Plus](palettes/copper.json) | `#fbf6f0` | `#5b473b` | `#f1e9de` |
| Noctis Plus | [Noctis](palettes/noctis.json) | `#052529` | `#b2cacd` | `#03191b` |
| Noctis Plus Azureus | [Noctis](palettes/azureus.json) | `#07273b` | `#becfda` | `#051b29` |
| Noctis Plus Bordo | [Noctis](palettes/bordo.json) | `#322a2d` | `#cbbec2` | `#272022` |
| Noctis Plus Obscuro | [Noctis](palettes/obscuro.json) | `#031417` | `#b2cacd` | `#020c0e` |
| Noctis Plus Sereno | [Noctis](palettes/sereno.json) | `#062e32` | `#b2cacd` | `#041d20` |
| Noctis Plus Uva | [Noctis](palettes/uva.json) | `#292640` | `#c5c2d6` | `#1f1d30` |
| Noctis Plus Viola | [Noctis](palettes/viola.json) | `#30243d` | `#ccbfd9` | `#291d35` |
| Noctis Plus Minimus | [Noctis](palettes/minimus.json) | `#1b2932` | `#c5cdd3` | `#0e1920` |

## テーマの選び方

「設定」→「外観」で、アプリの「ライトテーマ」「ダークテーマ」を選びます。たとえばライトには **Noctis Plus Lilac**、ダークには **Noctis Plus Azureus** を指定できます。「システム」では OS の明暗に応じて切り替わります。チャットをアプリに合わせると、このプラグインの送信背景、リンク、インラインコードなどが反映されます。

エディターのテーマを「アプリのテーマに合わせる」にすると、エディターにも同じ配色と構文規則が反映されます。

ターミナルは「設定」→「外観」→「ターミナルテーマ」で、ライトまたはダークを選び、テーマ名の検索欄に `Noctis Plus` と入力して希望の配色を選びます。明暗を分ける場合はライト用の個別設定を有効にします。アプリとターミナルは独立して選べます。全18色の背景・文字・選択色と ANSI の変換方法は[配色一覧](PALETTE.md#ターミナル)にまとめています。

## ローカルでカスタマイズする

ソースを取得したら、リポジトリのルートで以下を実行します。フォルダから入れた場合の ID は `local.noctis-plus-orca` です。GitHub 版とは別に登録されるため、両方入れた場合は選択した配色の提供元を確認してください。

```sh
orca plugin validate . --json
orca plugin inspect . --json
orca plugin install "$PWD" --json
```

### チャットの色を変える

[chat.json](chat.json) の `light` と `dark` に明暗ごとの共通設定、`overrides` に色ごとの設定を書きます。値は `#RRGGBB`、`null` は元パレットからの自動設定です。Rose の送信背景だけを変える場合は、`overrides.rose` の値を次のように変更します。

```json
{
  "user-message": "#F5DBE7"
}
```

| キー | 反映先 |
|---|---|
| `user-message` | 自分の送信メッセージの背景 |
| `bold-foreground` | 太字 |
| `muted-foreground` | 時刻、ツールの実行状況など |
| `inline-code`, `inline-code-foreground`, `inline-code-border` | インラインコードの背景、文字、枠線 |
| `code-block` | コードブロック、ツール出力、差分の背景 |
| `selection`, `selection-foreground` | 選択した文字の背景と文字色 |

Orca 1.4.310 では、Bot への依頼やワーカーの開始・引き継ぎ、受信したタスクと更新は、[通常の吹き出しとは別の行](PALETTE.md#委譲メッセージ)で表示されます。これらの行に個別の背景色を指定するテーマ設定はありません。

変更後に Node.js 20 以降と Orca CLI で次を実行します。外部パッケージは不要です。ビルドが成功すると `themes/`、`terminal/` とマニフェストを再生成し、最後のコマンドでローカルのコピーを更新します。明示した色でコントラストが不足すると、生成前に該当項目を表示して止まります。

```sh
npm run build && orca plugin test . --json && orca plugin check . --json && orca plugin install "$PWD" --json
```

チャットの会話面はアプリの前景・背景に基づきます。送信ボタンは通常の主要ボタンと、設定の項目名はワークツリーのサイドバーと色を共有します。上部のタブは選択中の背景にテーマ色を使い、通常のタイトルは明暗に合わせたグレーで表示します。Git の状態表示には個別の色が付きます。詳しくは[配色一覧と変換方法](PALETTE.md)を参照してください。

## 更新とアンインストール

GitHub 版を更新するには `orca plugin update aiueokaki0.noctis-plus-orca --json` を実行します。ローカル版を更新する場合は、上の手順でフォルダから再インストールします。

- 以前の共通の送信背景に戻す場合は、`light.user-message` に `#DCD9FC` を指定し、対象色の `user-message` の上書きを外して、再生成・再インストールします。
- アプリとターミナルは「設定」→「外観」で、それぞれ以前のテーマを選び直せます。たとえば原版の **Noctis Lilac** と **Noctis Azureus** は Noctis for Orca の欄にあります。
- テーマ集自体を外す場合は、先にアプリ、エディター、ターミナルのライト・ダーク設定で Noctis Plus を使っている箇所を他のテーマへ切り替えます。GitHub 版は `orca plugin uninstall aiueokaki0.noctis-plus-orca --json`、ローカル版は `orca plugin uninstall local.noctis-plus-orca --json` を実行します。

## 配色の由来と検証

[配色の対応と構文規則](PALETTE.md) に原版のバージョンと変換方法を記載しています。`npm test` でアプリとターミナルの対応、元の色、ANSI 16色、構文規則、コントラスト、サイズ、生成結果の一致を検査します。

## クレジットとライセンス

- [Noctis](https://github.com/liviuschera/noctis) © 2018 Liviu Schera（[MIT](licenses/Noctis.md)）
- [Noctis Light Plus](https://github.com/aiueokaki0/noctis-light-plus) © 2026 aiueokaki0（[MIT](licenses/NoctisLightPlus.md)）
- [Noctis for Orca](https://github.com/Brezinben/orca-noctis) のリンク、インラインコード、ターミナルの色を参照しました。
- Noctis Plus for Orca © 2026 aiueokaki0（[MIT](LICENSE)）
