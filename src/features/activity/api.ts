import type { BaseQueryApi } from '@reduxjs/toolkit/query'

import type { Api } from '@/server/api.server'
import type { Activity } from './model'

import { createApi, fakeBaseQuery } from '@reduxjs/toolkit/query/react'
import { requestContext } from '@reduxjs/waypoint'
import { hc } from 'hono/client'

import { apiFetch } from '@/shared/lib/context'

type ApiError = { status: number | 'NETWORK_ERROR' }

/** サーバーでは同じプロセスの Hono を直接呼び、ブラウザでは HTTP で呼ぶ。 */
function client(queryApi: BaseQueryApi) {
  const inProcess = requestContext(queryApi)?.get(apiFetch)
  return inProcess ? hc<Api>('http://internal', { fetch: inProcess }) : hc<Api>(window.location.origin)
}

/** MCP など画面の外からの操作も映したいので、ブラウザから定期的に読み直す RTK Query を使う。 */
export const activityApi = createApi({
  reducerPath: 'activityApi',
  baseQuery: fakeBaseQuery<ApiError>(),
  endpoints: (build) => ({
    list: build.query<Activity[], void>({
      async queryFn(_arg, queryApi) {
        try {
          const res = await client(queryApi).api.activities.$get()
          return res.ok ? { data: await res.json() } : { error: { status: res.status } }
        } catch {
          return { error: { status: 'NETWORK_ERROR' } }
        }
      },
    }),
  }),
})
