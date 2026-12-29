import type { z } from 'zod'

import { response } from '@reduxjs/waypoint'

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
