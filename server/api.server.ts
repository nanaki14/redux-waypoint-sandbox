import { zValidator } from '@hono/zod-validator'
import { Hono } from 'hono'

import { createTaskInput, setDoneInput } from '../shared/task'
import { createTask, listTasks, setTaskDone } from './tasks.server'

/**
 * 外部公開と RTK Query 用の JSON API。
 * サンドボックスなので認証はない。公開する前に、ここへ認証と認可を必ず足すこと。
 */
export const api = new Hono()
  .basePath('/api')
  .get('/tasks', async (c) => c.json(await listTasks()))
  .post('/tasks', zValidator('json', createTaskInput), async (c) =>
    c.json(await createTask(c.req.valid('json').title), 201),
  )
  .patch('/tasks/:id', zValidator('json', setDoneInput), async (c) => {
    const task = await setTaskDone(c.req.param('id'), c.req.valid('json').done)
    return task ? c.json(task, 200) : c.json({ message: 'Unknown task' }, 404)
  })

export type Api = typeof api
