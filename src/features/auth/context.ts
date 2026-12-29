import type { Actor } from './model'

import { type ContextKey, createContextKey } from '@reduxjs/waypoint'

import { AppError } from '@/shared/lib/errors'

export const viewer = createContextKey<Actor | null>('viewer')

/** ログイン済みの利用者を返す。Managed Component は直接呼べるので、その loader でも必ず使う。 */
export function requireViewer(context: { get<T>(key: ContextKey<T>): T }): Actor {
  const actor = context.get(viewer)
  if (!actor) throw new AppError('unauthenticated', 'ログインしてください')
  return actor
}
