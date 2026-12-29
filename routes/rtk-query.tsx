import type { AppState, AppStore } from '../store'

import { tasksApi } from '../tasks-api'
import { TaskList } from '../ui/TaskList'

/** 最初の表示はサーバーで取得を始め、以後はブラウザの RTK Query キャッシュを使う。 */
export function loader({ store }: Route.LoaderArgs<AppStore>) {
  const list = store.dispatch(tasksApi.endpoints.list.initiate())
  // 一覧そのものは RTK Query のキャッシュとして届くので、ここでは完了だけを伝える。
  return { loaded: list.unwrap().then(() => {}) }
}

/** RTK Query に Suspense 用のフックはないため、read() で完了を待つ。その間は Pending が出る。 */
export function select(_state: AppState, { loaderData, read }: Route.SelectArgs) {
  read(loaderData.loaded)
  return {}
}

export function Pending() {
  return <p role="status">一覧を読み込み中…</p>
}

export function ErrorBoundary() {
  return <p role="alert">一覧を読み込めませんでした。</p>
}

export default function RtkQuery() {
  const { data: tasks = [] } = tasksApi.useListQuery()
  const [setDone, { isError }] = tasksApi.useSetDoneMutation()

  return (
    <>
      <h1>RTK Query + Hono</h1>
      {isError && <p role="alert">更新できませんでした</p>}
      <TaskList tasks={tasks} onToggle={(id, done) => void setDone({ id, done })} />
    </>
  )
}
