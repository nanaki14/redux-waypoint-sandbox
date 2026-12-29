import { action, Form, redirect, response } from '@reduxjs/waypoint'

import { viewer } from '@/features/auth/context'
import { roleLabels } from '@/features/auth/model'
import { listDemoUsers, startSession } from '@/features/auth/session.server'
import { Notice } from '@/shared/ui/Notice'
import { SubmitButton } from '@/shared/ui/SubmitButton'

/** 外部サイトへ飛ばされないよう、このアプリ内のパスだけを通す。 */
function safePath(next: unknown) {
  return typeof next === 'string' && /^\/(?![/\\])[\w\-./?=&%]*$/.test(next) ? next : '/'
}

export const middleware: Route.Middleware[] = [
  ({ context, search }) => {
    if (context.get(viewer)) return redirect(safePath(search.next))
  },
]

export function loader() {
  return { users: listDemoUsers() }
}

export const actions = {
  login: action({
    handler({ userId }: { userId: string }, { search }: Route.ActionArgs) {
      const destination = redirect(safePath(search.next))
      if (!startSession(destination.headers, userId)) {
        return response({ issues: [{ message: 'ログインできませんでした' }] }, { status: 'unprocessable_content' })
      }
      return destination
    },
  }),
}

const abilities = {
  admin: '商品の編集と公開',
  editor: '商品の編集。公開はできません',
  viewer: '内容を見るだけ',
} as const

export default function Login({ data, actions }: Route.Props) {
  return (
    <main className="mx-auto grid min-h-dvh max-w-md content-center gap-6 px-5 py-10">
      <title>ログイン｜インク桟橋 管理</title>
      <div>
        <h1 className="font-mincho text-4xl">インク桟橋</h1>
        <p className="mt-3 text-sm text-muted">
          輸入文具店の管理画面を想定したデモです。お店も人物も架空で、パスワードはありません。
        </p>
      </div>
      {data.users.length === 0 ? (
        <Notice tone="error">
          ログイン方法が設定されていません。デモとして使うときは、DEMO_LOGIN=true を付けて起動してください。
        </Notice>
      ) : (
        <ul className="divide-y divide-rule border-y border-rule">
          {data.users.map((user) => (
            <li key={user.id}>
              <Form action={actions.login} className="flex items-center justify-between gap-4 py-3">
                {(result) => (
                  <>
                    <input type="hidden" name="userId" value={user.id} />
                    <span>
                      <span className="font-semibold">{user.name}</span>
                      <span className="block text-xs text-muted">
                        {roleLabels[user.role]}: {abilities[user.role]}
                      </span>
                      {result?.status === 'invalid' && (
                        <span role="alert" className="block text-xs text-stamp">
                          {result.issues[0]?.message}
                        </span>
                      )}
                    </span>
                    <SubmitButton variant="quiet" aria-label={`${user.name}でログイン`}>
                      ログイン
                    </SubmitButton>
                  </>
                )}
              </Form>
            </li>
          ))}
        </ul>
      )}
    </main>
  )
}
