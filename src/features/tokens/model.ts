export const scopeLabels = { read: '読み取りのみ', write: '読み取りと下書きの編集' } as const
export type TokenScope = keyof typeof scopeLabels

/** 画面に出してよい情報だけ。トークン本体もハッシュも含めない。 */
export type TokenSummary = {
  id: string
  label: string
  scope: TokenScope
  createdAt: string
  expiresAt: string
  lastUsedAt: string | null
}
