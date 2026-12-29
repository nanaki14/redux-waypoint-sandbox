import type { AppState } from '../store'

import { action, Form, response } from '@reduxjs/waypoint'
import { startTransition, useOptimistic, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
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

export async function loader({ context }: Route.LoaderArgs) {
  return { tasks: await context.get(taskQueries).list() }
}

/** 絞り込みは store の値で行うので、切り替えても loader は走らない。 */
export function select(state: AppState, { loaderData }: Route.SelectArgs) {
  return { tasks: loaderData.tasks.filter((task) => !state.view.hideDone || !task.done) }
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

export default function LoaderAction({ data, actions }: Route.Props) {
  const dispatch = useDispatch()
  const hideDone = useSelector((state: AppState) => state.view.hideDone)
  const [error, setError] = useState<string | null>(null)
  const [tasks, applyToggle] = useOptimistic(data.tasks, (current, change: { id: string; done: boolean }) =>
    current.map((task) => (task.id === change.id ? { ...task, done: change.done } : task)),
  )

  const toggle = (id: string, done: boolean) => {
    startTransition(async () => {
      applyToggle({ id, done })
      const failed = await actions.toggle({ id, done }).then(
        (result) => result.status !== 'success',
        () => true,
      )
      startTransition(() => setError(failed ? '更新できませんでした' : null))
    })
  }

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
          checked={hideDone}
          onChange={(event) => dispatch(viewSlice.actions.hideDoneChanged(event.target.checked))}
        />{' '}
        完了を隠す
      </label>
      {error && <p role="alert">{error}</p>}
      <TaskList tasks={tasks} onToggle={toggle} />
    </>
  )
}
