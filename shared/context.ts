import type { TaskQueries } from '../server/tasks.server'

import { createContextKey } from '@reduxjs/waypoint'

/** リクエストごとの読み取り口。同じリクエスト内の重複した読み取りを1回にまとめる。 */
export const taskQueries = createContextKey<TaskQueries>('taskQueries')

/** サーバーから Hono API を通信なしで呼ぶ fetch。ブラウザでは存在しない。 */
export const apiFetch = createContextKey<typeof fetch>('apiFetch')
