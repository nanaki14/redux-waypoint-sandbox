import { z } from 'zod'

export const tokenInput = z.object({
  label: z.string().trim().min(1, '用途を入力してください').max(40, '40文字以内で入力してください'),
  scope: z.enum(['read', 'write'], 'できることを選んでください'),
})
export type TokenInput = z.infer<typeof tokenInput>
