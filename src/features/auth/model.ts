import { AppError } from '@/shared/lib/errors'

export type Permission = 'product:read' | 'product:write' | 'product:publish' | 'activity:read'

export const roleLabels = { admin: '管理者', editor: '編集者', viewer: '閲覧のみ' } as const
export type Role = keyof typeof roleLabels

const rolePermissions: Record<Role, readonly Permission[]> = {
  admin: ['product:read', 'product:write', 'product:publish', 'activity:read'],
  editor: ['product:read', 'product:write', 'activity:read'],
  viewer: ['product:read', 'activity:read'],
}

export type User = { id: string; name: string; role: Role }

/** 操作の実行者。業務ロジックは必ずこれを受け取り、どの入り口から来ても同じ確認をする。 */
export type Actor = {
  id: string
  name: string
  role: Role
  via: 'web' | 'mcp'
  permissions: readonly Permission[]
}

/** limit を渡すと、役割の権限と重なる分だけに絞る。トークンが持ち主の権限を超えることはない。 */
export function createActor(user: User, via: Actor['via'], limit?: readonly Permission[]): Actor {
  const permissions = rolePermissions[user.role].filter((permission) => !limit || limit.includes(permission))
  return { ...user, via, permissions }
}

export function can(actor: Actor, permission: Permission) {
  return actor.permissions.includes(permission)
}

export function authorize(actor: Actor, permission: Permission) {
  if (!can(actor, permission)) throw new AppError('forbidden', 'この操作を行う権限がありません')
}
