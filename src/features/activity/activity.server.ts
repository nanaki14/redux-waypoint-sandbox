import type { Actor } from '@/features/auth/model'
import type { Activity, ActivityAction } from './model'

import { randomUUID } from 'node:crypto'

import { db } from '@/db/db.server'
import { authorize } from '@/features/auth/model'

export function recordActivity(actor: Actor, action: ActivityAction, product: { id: string; name: string }) {
  const activity: Activity = {
    id: randomUUID(),
    at: new Date().toISOString(),
    actorName: actor.name,
    via: actor.via,
    action,
    productId: product.id,
    productName: product.name,
  }
  db.activities = [activity, ...db.activities]
}

export async function listActivities(
  actor: Actor,
  { productId, limit = 50 }: { productId?: string; limit?: number } = {},
): Promise<Activity[]> {
  authorize(actor, 'activity:read')
  return db.activities.filter((item) => !productId || item.productId === productId).slice(0, limit)
}
