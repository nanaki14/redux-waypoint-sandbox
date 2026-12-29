export const actionLabels = {
  created: '追加した',
  updated: '編集した',
  draft: '下書きに戻した',
  published: '公開した',
  archived: '販売終了にした',
} as const
export type ActivityAction = keyof typeof actionLabels

export type Activity = {
  id: string
  at: string
  actorName: string
  via: 'web' | 'mcp'
  action: ActivityAction
  productId: string
  productName: string
}
