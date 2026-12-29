import { documentAttributes, type RequestMiddleware } from '@reduxjs/waypoint'

import { viewer } from '@/features/auth/context'
import { readSession } from '@/features/auth/session.server'
import { api } from '@/server/api.server'
import { handleMcp } from '@/server/mcp.server'
import { apiFetch } from '@/shared/lib/context'

/** 入り口の振り分け。/mcp はトークン、それ以外はログインのセッションで実行者を決める。 */
export const middleware: RequestMiddleware[] = [
  ({ request, context }) => {
    const { pathname } = new URL(request.url)
    if (pathname === '/mcp') return handleMcp(request)

    const actor = readSession(request)
    if (pathname === '/api' || pathname.startsWith('/api/')) return api.fetch(request, { actor })

    context.set(documentAttributes, { html: { lang: 'ja' } })
    context.set(viewer, actor)
    context.set(apiFetch, async (input, init) => api.fetch(new Request(input, init), { actor }))
  },
]
