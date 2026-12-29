import type { z } from 'zod'

import { response } from '@reduxjs/waypoint'

import { AppError } from './errors'

/**
 * Zod のエラーを action の検証エラー（422）にする。
 * Zod の path は型の上で symbol を含むが、Waypoint は string と number だけを受け取るため変換する。
 */
export function invalid(error: z.ZodError) {
  const issues = error.issues.map(({ path, message }) => ({
    path: path.map((key) => (typeof key === 'symbol' ? String(key) : key)),
    message,
  }))

  return response({ issues }, { status: 'unprocessable_content' })
}

/** 権限不足などの AppError を action の結果にする。想定外のエラーはそのまま投げ直す。 */
export function rejected(error: unknown) {
  if (!(error instanceof AppError)) throw error
  return response({ issues: [{ message: error.message }] }, { status: 'unprocessable_content' })
}

/** フォームの文字列を数値にする。空欄を 0 と解釈しない。文字列でない値は、そのまま Zod に渡して弾く。 */
export function toNumber(value: unknown) {
  if (typeof value !== 'string') return value
  return value.trim() === '' ? undefined : Number(value)
}
