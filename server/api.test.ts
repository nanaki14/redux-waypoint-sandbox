import { hc } from 'hono/client'
import { expect, test, vi } from 'vitest'

import type { Api } from './api.server'

import { api } from './api.server'
import { createTaskQueries } from './tasks.server'

const inProcess: typeof fetch = async (input, init) => api.fetch(new Request(input, init))
const client = hc<Api>('http://internal', { fetch: inProcess })

test('作成したタスクが一覧に出て、完了にできる', async () => {
  const created = await (await client.api.tasks.$post({ json: { title: '  テスト  ' } })).json()
  expect(created).toMatchObject({ title: 'テスト', done: false })

  if (!('id' in created)) throw new Error('unreachable')
  const res = await client.api.tasks[':id'].$patch({ param: { id: created.id }, json: { done: true } })
  expect(res.status).toBe(200)
  expect(await (await client.api.tasks.$get()).json()).toContainEqual({ ...created, done: true })
})

test('不正な入力は 400、存在しないタスクは 404', async () => {
  expect((await client.api.tasks.$post({ json: { title: ' ' } })).status).toBe(400)
  expect((await client.api.tasks[':id'].$patch({ param: { id: 'none' }, json: { done: true } })).status).toBe(404)
})

test('同じリクエスト内の読み取りは1回にまとまり、clear で読み直す', async () => {
  const read = vi.fn(async () => [])
  const queries = createTaskQueries(read)
  await Promise.all([queries.list(), queries.list()])
  expect(read).toHaveBeenCalledTimes(1)
  queries.clear()
  await queries.list()
  expect(read).toHaveBeenCalledTimes(2)
})
