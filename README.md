# redux-waypoint-sandbox

[Redux Waypoint](https://waypoint.reduxjs.org/) で「管理画面 + MCP + 認証 + 外部データ」を組むときの構成を試すモックです。
題材は、海外から文具を仕入れて円で売る架空の店「インク桟橋」。為替が動くと粗利率が変わります。

```sh
pnpm install
pnpm dev      # http://localhost:5173 。デモ用ログインが有効
pnpm check    # 型生成の差分、lint、型検査、テスト、ビルド
```

Node.js 24.20 以降の 24 系、または 26 以降が必要です。

| URL | 内容 |
| --- | --- |
| `/login` | デモ用ログイン。管理者、編集者、閲覧のみから選ぶ |
| `/` | 概況。為替と、粗利率の低い商品 |
| `/products` | 商品の検索、追加、編集、公開状態の変更、CSV |
| `/activity` | 操作履歴。5秒ごとに更新 |
| `/tokens` | AI連携。MCP 用トークンの発行と失効 |
| `/mcp` | MCP サーバー（Bearer トークンが必要） |

## 環境変数

| 名前 | 内容 |
| --- | --- |
| `DEMO_LOGIN=true` | パスワードなしのデモ用ログインを有効にする。`pnpm dev` と `pnpm start:demo` では設定済み |
| `RATE_SOURCE` | 未設定なら固定のサンプル値。`live` で [Frankfurter](https://frankfurter.dev/) から取得、`down` で障害を再現 |

本番ビルドの Cookie は `Secure` 付きです。http の localhost ではブラウザによってログインできないので、手元では `pnpm dev` を使ってください。

## MCP を試す

「AI連携」でトークンを発行すると、Claude Code に追加するコマンドが表示されます。追加後に「P-007 の粗利率は？」「便箋を下書きで追加して」と頼むと、
操作履歴に「MCP経由で」と出ます。MCP からできる編集は下書きまでで、公開と、公開した後の編集はできません。

## 公開する前に

これはモックです。パスワードのないログイン、メモリだけのデータ、MCP の固定トークンを、それぞれ本物の認証、DB、OAuth に替えてください。
設計の決まりは [CLAUDE.md](./CLAUDE.md) にあります。
