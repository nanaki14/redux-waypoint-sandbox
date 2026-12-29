import type { Actor } from '@/features/auth/model'

import { Hono } from 'hono'

import { listActivities } from '@/features/activity/activity.server'
import { AppError } from '@/shared/lib/errors'

type Env = { Bindings: { actor: Actor | null }; Variables: { actor: Actor } }

const statusOf = { unauthenticated: 401, forbidden: 403, not_found: 404 } as const

/**
 * 自分の画面から使う JSON API。ログインのセッションで動く。
 * 実行者は middleware.server.ts が確認し、fetch の第2引数で渡す。
 */
export const api = new Hono<Env>()
  .basePath('/api')
  .onError((error, c) => {
    if (error instanceof AppError) return c.json({ message: error.message }, statusOf[error.code])
    console.error(error)
    return c.json({ message: 'サーバーでエラーが起きました' }, 500)
  })
  .use(async (c, next) => {
    c.header('Cache-Control', 'no-store')
    if (!c.env.actor) throw new AppError('unauthenticated', 'ログインしてください')
    c.set('actor', c.env.actor)
    await next()
  })
  .get('/activities', async (c) => c.json(await listActivities(c.get('actor')), 200))

export type Api = typeof api
