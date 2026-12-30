import { action, Form, redirect, useNavigation } from '@reduxjs/waypoint'

import { requireViewer, viewer } from '@/features/auth/context'
import { roleLabels } from '@/features/auth/model'
import { endSession } from '@/features/auth/session.server'
import { AppLink } from '@/shared/ui/AppLink'
import { Button } from '@/shared/ui/Button'
import { Notice } from '@/shared/ui/Notice'

/** loader は並列に走るため、ログインの確認は必ず next() より前に行う。 */
export const middleware: Route.Middleware[] = [
  async ({ context, request }, next) => {
    if (!context.get(viewer)) {
      const { pathname } = new URL(request.url)
      return redirect('/login', { search: pathname === '/' ? {} : { next: pathname } })
    }

    const page = await next()
    page.headers.set('Cache-Control', 'no-store')
  },
]

export function loader({ context, request }: Route.LoaderArgs) {
  const { name, role } = requireViewer(context)
  return { user: { name, role }, pathname: new URL(request.url).pathname }
}

export const actions = {
  logout: action({
    handler(_input: unknown, { request }) {
      const destination = redirect('/login')
      endSession(request, destination.headers)
      return destination
    },
  }),
}

const links = [
  { to: '/', label: '概況' },
  { to: '/products', label: '商品' },
  { to: '/activity', label: '操作履歴' },
  { to: '/tokens', label: 'AI連携' },
] as const

export function ErrorBoundary({ retry }: Route.ErrorBoundaryProps) {
  return (
    <div className="p-6">
      <Notice tone="error">
        画面を表示できませんでした。
        {retry && (
          <button type="button" onClick={retry} className="ml-2 underline">
            もう一度読み込む
          </button>
        )}
      </Notice>
    </div>
  )
}

export default function Admin({ data, actions, children }: Route.Props) {
  const { user, pathname } = data
  const isCurrent = (to: string) => (to === '/' ? pathname === '/' : pathname.startsWith(to))

  return (
    <div className="min-h-dvh md:grid md:grid-cols-[13rem_1fr]">
      <header className="flex flex-col gap-4 bg-ink px-5 py-4 text-white md:sticky md:top-0 md:h-dvh md:py-8">
        <p className="font-mincho text-2xl">インク桟橋</p>
        <nav aria-label="メイン" className="-mx-2 flex flex-wrap gap-1 md:flex-col">
          {links.map(({ to, label }) => (
            <AppLink
              key={to}
              to={to}
              aria-current={isCurrent(to) ? 'page' : undefined}
              className="rounded px-3 py-2 text-sm hover:bg-white/10 focus-visible:outline-white aria-[current=page]:bg-white aria-[current=page]:font-semibold aria-[current=page]:text-ink"
            >
              {label}
            </AppLink>
          ))}
        </nav>
        <Form action={actions.logout} className="flex items-center justify-between gap-3 md:mt-auto md:block">
          <p className="text-sm">
            {user.name}
            <span className="ml-2 text-xs text-white/75 md:ml-0 md:block">{roleLabels[user.role]}</span>
          </p>
          <Button className="border border-white/40 focus-visible:outline-white md:mt-3 md:w-full">ログアウト</Button>
        </Form>
      </header>
      <main className="min-w-0 px-5 py-8 md:px-10">
        <Progress />
        <div className="max-w-5xl">{children}</div>
      </main>
    </div>
  )
}

function Progress() {
  const navigation = useNavigation()
  if (navigation.state === 'idle') return null
  return (
    <p role="status" className="fixed top-0 right-0 z-10 bg-ink px-3 py-1 text-xs text-white">
      {navigation.action === 'revalidate' ? '更新中…' : '読み込み中…'}
    </p>
  )
}
