# redux-waypoint-sandbox

Redux Waypoint 0.11 を試すサンドボックス。Waypoint は 2026年12月公開の新しいフレームワークなので、記憶に頼らず
公式ドキュメント（https://waypoint.reduxjs.org/docs/ 、原文は reduxjs/redux-waypoint の `docs/`）を確認してから書く。

## コマンド

- `pnpm dev` / `pnpm build` / `pnpm start`
- `pnpm check` — 変更後に必ず通す。CI 相当の一式
- `pnpm typegen` — ルートや Managed Component を増減したら実行し、`waypoint.d.ts` もコミットする

## どこに何を書くか

| やりたいこと | 書く場所 |
| --- | --- |
| 画面の表示データ | ルートの `loader` |
| 画面のフォームや更新 | ルートの `action` + Zod（`shared/validation.ts` の `invalid()`） |
| 操作の多い部分、ブラウザでの使い回し | RTK Query（`tasks-api.ts`）+ Hono |
| 外部向け JSON API、Webhook、更新系の API | Hono（`server/api.server.ts`） |
| ダウンロードなど、ページと権限を共有する GET | Waypoint の API ルート（`*.api.ts`。GET と HEAD のみ） |
| 業務ロジック | `server/*.server.ts` のただの関数。Waypoint にも Hono にも依存させない |

- Hono は Waypoint の中に入れている（`middleware.server.ts` が `/api/*` を渡す）。開発サーバーでも動くのはこの形だけ。
- 読み取りと更新は同じ側に揃える。loader なら action + `useOptimistic`、RTK Query なら mutation + `updateQueryData`。
- サーバーのデータを slice にコピーしない。slice は表示設定などブラウザだけの状態に使い、`select` で合流させる。
- `components/` は Managed Component 用。普通の部品は `ui/` に置く（保存時に `useState` が保持される）。

## 確認済みの落とし穴

- loader は画面移動、戻る・進む、action の成功のたびに、共通レイアウトの分も含めて再実行される。`root.tsx` に重い読み取りを置かない。
- React の `cache()` は loader の重複をまとめない。`context` に置いた `taskQueries` を使い、書き込み後は `clear()` を呼ぶ。
- loader は必ずオブジェクトを返す。何もなければ `{}`。返し忘れは型検査で検出されず、実行時に失敗する。
- loader の中で `await` すると、その完了まで `Pending` は出ない。
- loader は並列に走る。認可は親の loader ではなく `middleware` で行う。Managed Component はブラウザから直接呼べるので、その loader でも確認する。
- サーバーの store はリクエストごとに新品。「store にあれば loader を省略」はできない。
- `react({ compiler: true })` の Fast Refresh は、ルートと Managed Component の分割と衝突し、開発サーバーだけが失敗する。`vite.config.ts` の `refreshExclude` を外さない。
- Zod の `issues` は動作上は渡せるが型が合わない。`invalid()` を通す。
- テストに `waypoint()` プラグインを読み込ませない。`*.server.ts` の import が拒否される。

## 未対応

- 認証と認可。`/api/*` は誰でも更新できる。公開前に必須
- 永続化。いまはメモリのみ
- デプロイ先の設定
