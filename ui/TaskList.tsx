import type { Task } from '../shared/task'

type Props = { tasks: Task[]; onToggle: (id: string, done: boolean) => void }

export function TaskList({ tasks, onToggle }: Props) {
  if (tasks.length === 0) return <p>表示するタスクはありません。</p>

  return (
    <ul>
      {tasks.map((task) => (
        <li key={task.id}>
          <label>
            <input type="checkbox" checked={task.done} onChange={(event) => onToggle(task.id, event.target.checked)} />{' '}
            {task.title}
          </label>
        </li>
      ))}
    </ul>
  )
}
