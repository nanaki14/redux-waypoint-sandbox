import type { RequestMiddleware } from '@reduxjs/waypoint'

import { api } from './server/api.server'
import { createTaskQueries } from './server/tasks.server'
import { apiFetch, taskQueries } from './shared/context'

export const middleware: RequestMiddleware[] = [
  // /api/* は Hono が応答する。Waypoint の API ルートは GET と HEAD だけなので、更新系はこちらに置く。
  ({ request }) => {
    const { pathname } = new URL(request.url)
    if (pathname === '/api' || pathname.startsWith('/api/')) return api.fetch(request)
  },
  ({ context }) => {
    context.set(taskQueries, createTaskQueries())
    context.set(apiFetch, async (input, init) => api.fetch(new Request(input, init)))
  },
]
