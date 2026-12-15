# Noctis Plus for Orca

VS Code の [Noctis](https://github.com/liviuschera/noctis) と [Noctis Light Plus](https://github.com/aiueokaki0/noctis-light-plus) をもとにした Orca のライトテーマ集です。送信メッセージの背景には各テーマの既存の淡い色を使います。Lilac はメニュー選択色と同じ **`#E4E0FD`** です。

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

## この Mac に適用する

Orca 1.4.310 以降を起動して、リポジトリのルートで実行します。生成済みのテーマを収録しているので、初回のビルドは不要です。

```sh
orca plugin validate . --json
orca plugin inspect . --json
orca plugin install "$PWD" --json
```

「設定」→「外観」→「ライトテーマ」で **Noctis Plus Lilac** などにします。「システム」の場合は OS がライトのときに反映されます。チャットをターミナルに合わせている場合はアプリのテーマに合わせてください。通常のチャットで自分のメッセージ、返答、インラインコード、コードブロックを確認します。

同じ画面にある「エディターのライトテーマ」が「アプリのテーマに合わせる」の場合、エディターにも選択した配色と構文規則が反映されます。下部の「ターミナルテーマ」にある同名の「ライトテーマ」は変更しません。

プラグイン ID は `local.noctis-plus-orca`。アプリのライトテーマだけを登録する `execution: data` のプラグインです。追加権限、起動コード、ターミナルテーマ、ダークテーマはありません。配色データはこのリポジトリだけで完結します。

## チャットの色を変える

[chat.json](chat.json) の `light` に全色の共通設定、`overrides` に色ごとの設定を書きます。値は `#RRGGBB`、`null` は元パレットからの自動設定です。Rose の送信背景だけを変える場合は、`overrides.rose` の値を次のように変更します。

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

変更後に Node.js 20 以降と Orca CLI で次を実行します。外部パッケージは不要です。ビルドが成功すると `themes/` とマニフェストを再生成し、最後のコマンドでローカルのコピーを更新します。明示した色でコントラストが不足すると、生成前に該当項目を表示して止まります。

```sh
npm run build && orca plugin test . --json && orca plugin check . --json && orca plugin install "$PWD" --json
```

返信の通常本文と背景はアプリの `--foreground` と `--background` を共有します。送信可能なボタンは通常の主要ボタンと、設定の項目名はワークツリーのサイドバーと色を共有します。上部のタブは選択中の背景にテーマ色を使い、通常のタイトルは濃いグレーで表示します。Git の状態表示には個別の色が付きます。詳しくは[配色一覧と変換方法](PALETTE.md)を参照してください。

## 元に戻す

- 以前の共通の送信背景に戻す場合は、`light.user-message` に `#DCD9FC` を指定し、対象色の `user-message` の上書きを外して、再生成・再インストールします。
- この Mac で適用前の状態に戻すには、「設定」→「外観」→「ライトテーマ」で **Noctis Lilac** を選択します。従来の送信背景付きの **Noctis Lilac Chat** も別に残ります。ダークとターミナルの設定はそのままにします。
- テーマ集自体を外す場合は、先に他のライトテーマに切り替えてから `orca plugin uninstall local.noctis-plus-orca --json` を実行します。元のテーマ集とこの Git リポジトリは残ります。

## 配色の由来と検証

[配色の対応と構文規則](PALETTE.md) に原版のバージョン、変換方法、将来のダーク追加手順を記載しています。`npm test` で元の色、構文規則、コントラスト、サイズ、生成結果の一致を検査します。

MIT ライセンス。Noctis © 2018 Liviu Schera の[原文](licenses/Noctis.md)と、Noctis Light Plus および本プラグイン © 2026 aiueokaki0 の[原文](LICENSE)を同梱しています。
