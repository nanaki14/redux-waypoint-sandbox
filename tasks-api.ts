import type { BaseQueryApi } from '@reduxjs/toolkit/query'

import type { Api } from './server/api.server'
import type { Task } from './shared/task'

import { createApi, fakeBaseQuery } from '@reduxjs/toolkit/query/react'
import { requestContext } from '@reduxjs/waypoint'
import { hc } from 'hono/client'

import { apiFetch } from './shared/context'

type ApiError = { status: number | 'NETWORK_ERROR' }

/** サーバーでは同じプロセスの Hono を直接呼び、ブラウザでは HTTP で呼ぶ。 */
function client(queryApi: BaseQueryApi) {
  const inProcess = requestContext(queryApi)?.get(apiFetch)
  return inProcess ? hc<Api>('http://internal', { fetch: inProcess }) : hc<Api>(window.location.origin)
}

const networkError = { error: { status: 'NETWORK_ERROR' } } as const

export const tasksApi = createApi({
  reducerPath: 'tasksApi',
  baseQuery: fakeBaseQuery<ApiError>(),
  tagTypes: ['Tasks'],
  endpoints: (build) => ({
    list: build.query<Task[], void>({
      async queryFn(_arg, queryApi) {
        try {
          const res = await client(queryApi).api.tasks.$get()
          return res.ok ? { data: await res.json() } : { error: { status: res.status } }
        } catch {
          return networkError
        }
      },
      providesTags: ['Tasks'],
    }),
    setDone: build.mutation<Task, { id: string; done: boolean }>({
      async queryFn({ id, done }, queryApi) {
        try {
          const res = await client(queryApi).api.tasks[':id'].$patch({ param: { id }, json: { done } })
          return res.status === 200 ? { data: await res.json() } : { error: { status: res.status } }
        } catch {
          return networkError
        }
      },
      // 楽観的更新: 先に画面へ反映し、失敗したら取り消す。
      async onQueryStarted({ id, done }, { dispatch, queryFulfilled }) {
        const patch = dispatch(
          tasksApi.util.updateQueryData('list', undefined, (draft) => {
            const task = draft.find((item) => item.id === id)
            if (task) task.done = done
          }),
        )
        try {
          await queryFulfilled
        } catch {
          patch.undo()
        }
      },
      invalidatesTags: ['Tasks'],
    }),
  }),
})
