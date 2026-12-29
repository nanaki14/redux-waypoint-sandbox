import { z } from 'zod'

/** 画面の action と Hono API の両方で使う入力スキーマ。 */
export const createTaskInput = z.object({
  title: z.string().trim().min(1, 'タイトルを入力してください').max(80, '80文字以内で入力してください'),
})

export const setDoneInput = z.object({ done: z.boolean() })

export type Task = { id: string; title: string; done: boolean }
