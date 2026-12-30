# redux-waypoint-sandbox

Redux Waypoint 0.11 で「管理画面 + MCP + 認証 + 外部データ」の構成を試すモック。Waypoint は 2026年12月公開の新しい
フレームワークなので、記憶に頼らず公式ドキュメント（https://waypoint.reduxjs.org/docs/ 、原文は reduxjs/redux-waypoint の
`docs/`）を確認してから書く。

## コマンド

- `pnpm dev` / `pnpm build` / `pnpm start:demo`
- `pnpm check` — 変更後に必ず通す。CI 相当の一式
- `pnpm typegen` — ルートや Managed Component を増減したら実行し、`waypoint.d.ts` もコミットする

## ディレクトリ

```
src/
  routes.ts              URL の一覧
  register.d.ts          URL の型の登録
  middleware.server.ts   入り口の振り分けと、実行者の確認
  store.ts               RTK Query の登録
  pages/                 URL ごとの画面。loader / action と、部品の組み立て
  features/<機能>/
    model.ts             型、ラベル、計算。ブラウザでも使うので Zod を入れない
    schema.ts            Zod の入力スキーマ。画面と MCP で共有する
    <機能>.server.ts     業務ロジックと DB の読み書き
    ui/                  見た目の部品。データは props で受け取る
    widgets/             Managed Component。置くだけで自分のデータを読む
  server/                HTTP の入り口（Hono の API、MCP）
  db/                    メモリの DB と初期データ
  shared/                機能に属さない ui と lib
```

- 依存の向きは `pages` / `server` → `features` → `shared`。`shared` から `features` を、`features` から `pages` を import しない。
  例外は `features/activity/api.ts` が読む `server/api.server.ts` の型だけ。
  DB に触れるのは `features/*/*.server.ts` だけ。
  これらは `.oxlintrc.json` の `overrides` で禁止している。通らないときは設定を緩めず、置き場所を直す。
- 「どの商品を対象にするか」のような判断は `<機能>.server.ts` か `model.ts` に書く。`pages`、`widgets`、`server` は、
  実行者を確認して関数を呼び、結果を表示用や応答の形にするだけにする。
- `features` どうしは、`*.server.ts`、`model.ts`、`ui/` を通して使ってよい。
- 新しい機能は `features/` にフォルダを足す。使わないファイルは作らない。
- 複数の機能で使うと分かってから `shared` に移す。

## どこに何を書くか

| やりたいこと | 書く場所 |
| --- | --- |
| 画面の表示データ、フォームと更新 | `pages` の `loader` / `action` |
| 後から開くもの、遅いもの、いろいろな画面に置くもの | `features/*/widgets` |
| ブラウザから定期的に読み直すもの | RTK Query（`features/activity/api.ts`）+ Hono |
| 自分の画面から使う JSON API | `server/api.server.ts`。ログインのセッションで動く |
| AI 向けの操作 | `server/mcp.server.ts`。Bearer トークンで動く。API を1対1で写さず、目的の単位でツールにする |
| ダウンロードなど、ページと権限を共有する GET | `pages/**/*.api.ts`（GET と HEAD のみ） |

## リンク

- 画面へのリンクは `shared/ui/AppLink` を使う。`routes.ts` にない URL は型エラーになる。Waypoint の `Link` の import は lint で禁止している。
- ID などは文字列に埋め込まず、`to="/products/:id" params={{ id }}` のように渡す。
- CSV などの `*.api.ts` は画面ではないので、`<a href>` でリンクする。
- 型で検査できないもの: `redirect` の固定の URL（`redirect('/login')` など）、`<a href>`、loader の `params` の名前、`search` の中身。
  `search` は受け取る側で Zod などを使って確かめる。

## 認証と権限

- 業務ロジックは第1引数で `Actor`（実行者）を受け取り、その中で `authorize()` する。どの入り口から来ても同じ確認になる。
- 画面でボタンを隠すのは見た目のため。それだけを守りにしない。
- ログインの確認は `pages/admin.tsx` の `middleware` で行う。loader は並列に走るため、親の loader では守れない。
- widgets はブラウザから任意の props で直接呼べる。loader で `requireViewer()` と props の型の確認を必ず行う。
- MCP のトークンは、持ち主の役割とできることの重なる分だけ使える。公開の権限は渡さず、編集も下書きに限る。保存するのはハッシュだけ。
- 利用者に見せるエラーは `AppError`。action では `rejected()`、API と MCP では入り口で変換する。

## 外部データ

- 取得は `*.server.ts` に閉じ込め、タイムアウト、Zod での検証、キャッシュ、失敗時の扱いをそこで決める（`rates.server.ts`）。
- loader では `await` せず Promise のまま返し、`<Suspense>` の内側か widget の `Pending` で待つ。外部の遅れや障害で画面全体を止めない。
- 取れなかった値を推測で埋めない。

## スタイル

- Tailwind v4。色と書体は `src/styles.css` の `@theme` で名前を付けたものだけを使う。
- 表は `.ledger`。角丸のカードで囲まず、罫線で区切る。赤（`stamp`）は注意が必要なところだけに使う。

## 確認済みの落とし穴

- Managed Component は `vite.config.ts` の `componentsDir`（`src/features`）の中だけで認識される。外に置くとビルドは通るが、表示時に失敗する。
- React Compiler の Fast Refresh は、ルートと Managed Component の分割と衝突し、開発サーバーだけが失敗する。`refreshExclude` は
  `pages/` と `widgets/` を見ているので、Managed Component は必ず `widgets/` に置く。
- loader は画面移動、戻る・進む、action の成功のたびに、レイアウトの分も含めて再実行される。`admin.tsx` に重い読み取りを置かない。
- loader は必ずオブジェクトを返す。何もなければ `{}`。返し忘れは型検査で検出されず、実行時に失敗する。
- `select` を書かないと、loader が返した Promise を `data` で待ってしまう。一部だけ待たせるときは `select` で外す。
- `useOptimistic` の仮の値は `select` から見えない。別のページと共有するなら RTK Query を使う。
- サーバーの store はリクエストごとに新品。React の `cache()` も loader の重複をまとめない。
- JavaScript が無効だと、遅れて届いた部分は表示されない。必要なページだけ `documentRendering` を `'complete'` にする。
- Zod の `issues` は動作上は渡せるが型が合わない。`invalid()` を通す。
- テストに `waypoint()` プラグインを読み込ませない。`*.server.ts` の import が拒否される。
- `@modelcontextprotocol/hono` は Hono 4 向け（2.0.2 時点）。SDK の `createMcpHandler` を直接使う。

## 未対応

- 本物の認証。いまは `DEMO_LOGIN=true` のときだけ動く、パスワードなしのログイン（`features/auth/session.server.ts`）
- MCP の OAuth。いまは画面で発行する固定トークン
- 永続化。`db/db.server.ts` はメモリのみで、同時更新の競合も扱わない
- デプロイ先の設定
