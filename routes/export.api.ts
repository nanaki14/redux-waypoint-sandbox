import { taskQueries } from '../shared/context'

/** 表計算ソフトで数式として実行されないようにしてから、CSV の1項目にする。 */
function csvField(value: string) {
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value
  return `"${safe.replaceAll('"', '""')}"`
}

export async function loader({ context }: Route.LoaderArgs) {
  const tasks = await context.get(taskQueries).list()
  const rows = tasks.map((task) => [task.id, task.title, String(task.done)].map(csvField).join(','))

  return new Response(['id,title,done', ...rows].join('\r\n'), {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': 'attachment; filename="tasks.csv"',
    },
  })
}
