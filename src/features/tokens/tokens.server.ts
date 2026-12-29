import type { Actor, Permission } from '@/features/auth/model'
import type { TokenScope, TokenSummary } from './model'
import type { TokenInput } from './schema'

import { createHash, randomBytes, randomUUID } from 'node:crypto'

import { db } from '@/db/db.server'
import { can, createActor } from '@/features/auth/model'
import { AppError } from '@/shared/lib/errors'

const lifetime = 30 * 24 * 60 * 60_000

/** MCP からは公開できない。人が画面で確認してから公開する。 */
const scopePermissions: Record<TokenScope, readonly Permission[]> = {
  read: ['product:read'],
  write: ['product:read', 'product:write'],
}

export type TokenRecord = TokenSummary & { userId: string; hash: string }

const hash = (token: string) => createHash('sha256').update(token).digest('hex')

/** トークン本体を返すのはこの1回だけ。保存するのはハッシュのみ。 */
export async function issueToken(actor: Actor, input: TokenInput): Promise<{ token: string }> {
  if (input.scope === 'write' && !can(actor, 'product:write')) {
    throw new AppError('forbidden', '編集できるトークンを発行する権限がありません')
  }

  const token = `mcp_${randomBytes(32).toString('base64url')}`
  db.tokens = [
    {
      ...input,
      id: randomUUID(),
      userId: actor.id,
      hash: hash(token),
      createdAt: new Date().toISOString(),
      expiresAt: new Date(Date.now() + lifetime).toISOString(),
      lastUsedAt: null,
    },
    ...db.tokens,
  ]
  return { token }
}

export async function listTokens(actor: Actor): Promise<TokenSummary[]> {
  return db.tokens
    .filter((record) => record.userId === actor.id)
    .map(({ id, label, scope, createdAt, expiresAt, lastUsedAt }) => ({
      id,
      label,
      scope,
      createdAt,
      expiresAt,
      lastUsedAt,
    }))
}

export async function revokeToken(actor: Actor, id: string): Promise<void> {
  const owned = db.tokens.some((record) => record.id === id && record.userId === actor.id)
  if (!owned) throw new AppError('not_found', 'トークンが見つかりません')
  db.tokens = db.tokens.filter((record) => record.id !== id)
}

/** 無効、期限切れ、失効済みなら null。権限は毎回、持ち主のいまの役割から計算する。 */
export async function verifyToken(token: string): Promise<{ actor: Actor; record: TokenRecord } | null> {
  const digest = hash(token)
  const record = db.tokens.find((item) => item.hash === digest)
  if (!record || Date.parse(record.expiresAt) <= Date.now()) return null

  const user = db.users.find((item) => item.id === record.userId)
  if (!user) return null

  record.lastUsedAt = new Date().toISOString()
  return { actor: createActor(user, 'mcp', scopePermissions[record.scope]), record }
}
