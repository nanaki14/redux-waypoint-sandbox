# redux-waypoint-sandbox

Redux Waypoint 0.11 を試すサンドボックス。Waypoint は 2026年12月公開の新しいフレームワークなので、記憶に頼らず
公式ドキュメント（https://waypoint.reduxjs.org/docs/ 、原文は reduxjs/redux-waypoint の `docs/`）を確認してから書く。

## コマンド

- `pnpm dev` / `pnpm build` / `pnpm start`
- `pnpm dev:slow` — 一覧の読み取りを 1.5 秒遅らせ、Suspense の表示を確かめる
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

## Suspense と楽観的 UI

- 遅い読み取りは loader で `await` せず Promise のまま返す。ステータスやリダイレクトの判定に使うものだけ `await` する。
- 画面の一部だけ待たせる: `select` の結果に Promise を含めず、`<Suspense>` の内側の部品で `use(loaderData.x)` を読む（`routes/loader-action.tsx`）。
- ルート全体を待たせる: `Pending` を export する。RTK Query には Suspense 用のフックがないので、`select` の `read()` で完了を待つ（`routes/rtk-query.tsx`）。
- action 後の再取得では fallback に戻らず、前の表示のまま差し替わる。
- `useOptimistic` は値を使う範囲の一番近い共通の親に置く。複数ページで共有するなら共通レイアウトに置いて Context で配れるが、
  レイアウトの loader は移動のたびに走る。離れた場所で共有し、再取得も減らしたいなら RTK Query を使う。
- JavaScript が無効だと、遅れて届いた部分は表示されない。必要なページだけ `documentRendering` を `'complete'` にする。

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
