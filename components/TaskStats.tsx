import { taskQueries } from '../shared/context'

export type Inputs = { label: string }

/** Managed Component。置くだけで自分のデータを読む。await しないので Pending が先に表示される。 */
export function loader({ context }: Component.LoaderArgs) {
  const stats = context
    .get(taskQueries)
    .list()
    .then((tasks) => ({ total: tasks.length, done: tasks.filter((task) => task.done).length }))

  return { stats }
}

export function Pending({ label }: Component.PendingProps) {
  return <p role="status">{label}: 計算中…</p>
}

export default function TaskStats({ label, data }: Component.Props) {
  return (
    <p id="stats">
      {label}: {data.stats.done} / {data.stats.total} 完了
    </p>
  )
}
