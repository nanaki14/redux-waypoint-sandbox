import type { Activity } from '@/features/activity/model'
import type { User } from '@/features/auth/model'
import type { Product } from '@/features/products/model'
import type { TokenRecord } from '@/features/tokens/tokens.server'

import { seedActivities, seedProducts, seedUsers } from './seed.server'

type Database = {
  users: User[]
  sessions: Map<string, { userId: string; expiresAt: number }>
  products: Product[]
  nextProductNumber: number
  activities: Activity[]
  tokens: TokenRecord[]
}

const key = Symbol.for('redux-waypoint-sandbox.db')
const shared = globalThis as { [key]?: Database }

/**
 * メモリだけのデータベース。再起動すると初期データに戻る。
 * globalThis に置くのは、開発中にファイルを保存してもログイン状態が消えないようにするため。
 * 読み書きするのは features の *.server.ts だけ。本物の DB に替えるときは、その中の関数を書き換える。
 */
export const db: Database = (shared[key] ??= {
  users: seedUsers,
  sessions: new Map(),
  products: seedProducts,
  nextProductNumber: seedProducts.length + 1,
  activities: seedActivities,
  tokens: [],
})
