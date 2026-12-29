import type { AppStore } from '../store'

import { tasksApi } from '../tasks-api'
import { TaskList } from '../ui/TaskList'

/** 最初の表示はサーバーで取得し、以後はブラウザの RTK Query キャッシュを使う。 */
export async function loader({ store }: Route.LoaderArgs<AppStore>) {
  await store.dispatch(tasksApi.endpoints.list.initiate()).unwrap()
  // loader は必ずオブジェクトを返す。一覧は RTK Query のキャッシュとしてブラウザへ届く。
  return {}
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
