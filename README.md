# redux-waypoint-sandbox

[Redux Waypoint](https://waypoint.reduxjs.org/) に Hono、RTK Query、React Compiler（Rust 版）、oxlint、tsrs を組み合わせて試すサンドボックスです。

```sh
pnpm install
pnpm dev       # 開発サーバー
pnpm dev:slow  # 読み取りを遅らせて Suspense の表示を確かめる
pnpm check     # 型生成の差分、lint、型検査、テスト、ビルド
```

Node.js 24.20 以降の 24 系、または 26 以降が必要です。

| URL | 試せること |
| --- | --- |
| `/` | loader + action、Zod、`<Suspense>` と `use`、`useOptimistic`、store の値での絞り込み、Managed Component、JS なしのフォーム |
| `/rtk-query` | RTK Query + Hono、`Pending`、サーバーでの先読み、楽観的更新と取り消し |
| `/export` | Waypoint の API ルートでの CSV ダウンロード |
| `/api/tasks` | Hono の JSON API（GET / POST / PATCH） |

データはメモリに置くだけで、API に認証はありません。このまま公開しないでください。設計の決まりは [CLAUDE.md](./CLAUDE.md) にあります。
