import { createContextKey } from '@reduxjs/waypoint'

/** サーバーから Hono API を通信なしで呼ぶ fetch。いまの利用者の権限で動く。ブラウザでは存在しない。 */
export const apiFetch = createContextKey<typeof fetch>('apiFetch')
