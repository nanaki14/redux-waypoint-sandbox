export type AppErrorCode = 'unauthenticated' | 'forbidden' | 'not_found'

/** 利用者に見せてよいエラー。message はそのまま画面、API、MCP に出る。 */
export class AppError extends Error {
  readonly code: AppErrorCode

  constructor(code: AppErrorCode, message: string) {
    super(message)
    this.name = 'AppError'
    this.code = code
  }
}
