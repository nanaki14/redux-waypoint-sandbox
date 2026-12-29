import type { Task } from '../shared/task'
import type { AppState } from '../store'

import { action, Form, response } from '@reduxjs/waypoint'
import { startTransition, Suspense, use, useOptimistic, useState } from 'react'
import { useDispatch } from 'react-redux'
import { z } from 'zod'

import TaskStats from '../components/TaskStats'
import { createTask, setTaskDone } from '../server/tasks.server'
import { taskQueries } from '../shared/context'
import { createTaskInput, setDoneInput } from '../shared/task'
import { invalid } from '../shared/validation'
import { viewSlice } from '../store'
import { SubmitButton } from '../ui/SubmitButton'
import { TaskList } from '../ui/TaskList'

const toggleInput = setDoneInput.extend({ id: z.string() })

/** await せずに Promise のまま返すので、見出しとフォームは一覧を待たずに表示される。 */
export function loader({ context }: Route.LoaderArgs) {
  return { tasks: context.get(taskQueries).list() }
}

/**
 * loaderData.tasks をここに含めないので、画面全体は止まらない。待つのは <Suspense> の中の Tasks だけ。
 * 絞り込みの設定は store の値なので、切り替えても loader は走らない。
 */
export function select(state: AppState) {
  return { hideDone: state.view.hideDone }
}

export const actions = {
  add: action({
    preserve: ['title'],
    async handler(input: z.input<typeof createTaskInput>, { context }) {
      const parsed = createTaskInput.safeParse(input)
      if (!parsed.success) return invalid(parsed.error)

      await createTask(parsed.data.title)
      context.get(taskQueries).clear()
    },
  }),
  toggle: action({
    async handler(input: z.input<typeof toggleInput>, { context }) {
      const parsed = toggleInput.safeParse(input)
      if (!parsed.success) return invalid(parsed.error)

      const task = await setTaskDone(parsed.data.id, parsed.data.done)
      if (!task) return response({ issues: [{ message: 'タスクが見つかりません' }] }, { status: 'unprocessable_content' })
      context.get(taskQueries).clear()
    },
  }),
}

export function ErrorBoundary() {
  return <p role="alert">一覧を読み込めませんでした。</p>
}

export default function LoaderAction({ data, loaderData, actions }: Route.Props) {
  const dispatch = useDispatch()

  return (
    <>
      <h1>loader + action</h1>
      <TaskStats label="集計" />
      <Form action={actions.add}>
        {(result) => {
          const title = result?.field('title')
          return (
            <>
              <label htmlFor="title">タスク </label>
              <input id="title" name="title" defaultValue={title?.value ?? ''} aria-invalid={!!title?.error} />
              <SubmitButton>追加</SubmitButton>
              {title?.error && <p role="alert">{title.error}</p>}
            </>
          )
        }}
      </Form>
      <label>
        <input
          type="checkbox"
          checked={data.hideDone}
          onChange={(event) => dispatch(viewSlice.actions.hideDoneChanged(event.target.checked))}
        />{' '}
        完了を隠す
      </label>
      <Suspense fallback={<p role="status">一覧を読み込み中…</p>}>
        <Tasks tasks={loaderData.tasks} hideDone={data.hideDone} toggle={actions.toggle} />
      </Suspense>
    </>
  )
}

type TasksProps = {
  tasks: Promise<Task[]>
  hideDone: boolean
  toggle: Route.Props['actions']['toggle']
}

/** use() は <Suspense> より内側の部品で呼ぶ。楽観的な値も、一覧が届いた後のこの部品が持つ。 */
function Tasks({ tasks, hideDone, toggle }: TasksProps) {
  const [error, setError] = useState<string | null>(null)
  const [current, applyToggle] = useOptimistic(use(tasks), (list, change: { id: string; done: boolean }) =>
    list.map((task) => (task.id === change.id ? { ...task, done: change.done } : task)),
  )

  const onToggle = (id: string, done: boolean) => {
    startTransition(async () => {
      applyToggle({ id, done })
      const failed = await toggle({ id, done }).then(
        (result) => result.status !== 'success',
        () => true,
      )
      startTransition(() => setError(failed ? '更新できませんでした' : null))
    })
  }

  return (
    <>
      {error && <p role="alert">{error}</p>}
      <TaskList tasks={current.filter((task) => !hideDone || !task.done)} onToggle={onToggle} />
    </>
  )
}
