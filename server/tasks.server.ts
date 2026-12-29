import type { Task } from '../shared/task'

/**
 * 業務ロジック。Waypoint にも Hono にも依存させない。
 * サンドボックス用のメモリ保存なので、サーバーを再起動すると初期化される。
 */
let tasks: Task[] = [
  { id: '1', title: 'Waypoint の loader を試す', done: true },
  { id: '2', title: 'Hono の API を試す', done: false },
]
let nextId = 3

/** Suspense の表示を確かめるための遅延（ミリ秒）。`pnpm dev:slow` で設定する。 */
const delay = Number(process.env.TASKS_DELAY_MS) || 0

export async function listTasks(): Promise<Task[]> {
  if (delay > 0) await new Promise((resolve) => setTimeout(resolve, delay))
  return tasks
}

export async function createTask(title: string): Promise<Task> {
  const task = { id: String(nextId++), title, done: false }
  tasks = [...tasks, task]
  return task
}

export async function setTaskDone(id: string, done: boolean): Promise<Task | null> {
  const current = tasks.find((task) => task.id === id)
  if (!current) return null

  const updated = { ...current, done }
  tasks = tasks.map((task) => (task.id === id ? updated : task))
  return updated
}

export type TaskQueries = ReturnType<typeof createTaskQueries>

/** リクエストごとに作る。React の cache() は loader 内では重複をまとめない。 */
export function createTaskQueries(read: () => Promise<Task[]> = listTasks) {
  let list: Promise<Task[]> | undefined

  return {
    list: () => (list ??= read()),
    /** 同じリクエストの中で書き込んだ後に呼ぶ。 */
    clear: () => {
      list = undefined
    },
  }
}
