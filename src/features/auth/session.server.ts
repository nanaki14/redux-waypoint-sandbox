import type { Actor, User } from './model'

import { createCookie } from '@reduxjs/waypoint'
import { randomBytes } from 'node:crypto'

import { db } from '@/db/db.server'

import { createActor } from './model'

const lifetimeSeconds = 60 * 60 * 8

const sessionCookie = createCookie('session', {
  maxAge: lifetimeSeconds,
  secure: process.env.NODE_ENV === 'production',
})

/**
 * パスワードなしで利用者を選べるデモ用ログイン。DEMO_LOGIN=true のときだけ動く。
 * 実際に使うときは、ここを認証サービスに置き換える。
 */
export function listDemoUsers(): User[] {
  return process.env.DEMO_LOGIN === 'true' ? db.users : []
}

export function startSession(headers: Headers, userId: string): boolean {
  if (!listDemoUsers().some((user) => user.id === userId)) return false

  const id = randomBytes(32).toString('base64url')
  db.sessions.set(id, { userId, expiresAt: Date.now() + lifetimeSeconds * 1000 })
  sessionCookie.set(headers, id)
  return true
}

export function endSession(request: Request, headers: Headers) {
  const id = sessionCookie.get(request)
  if (id) db.sessions.delete(id)
  sessionCookie.clear(headers)
}

export function readSession(request: Request): Actor | null {
  const id = sessionCookie.get(request)
  const session = id ? db.sessions.get(id) : undefined
  if (!id || !session) return null

  if (session.expiresAt <= Date.now()) {
    db.sessions.delete(id)
    return null
  }

  const user = db.users.find((item) => item.id === session.userId)
  return user ? createActor(user, 'web') : null
}
