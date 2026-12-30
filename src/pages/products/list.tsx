import { action, Form } from '@reduxjs/waypoint'
import { startTransition, useOptimistic, useState } from 'react'
import { z } from 'zod'

import { requireViewer } from '@/features/auth/context'
import { can } from '@/features/auth/model'
import { type ProductStatus, statusLabels } from '@/features/products/model'
import { changeProductStatus, listProducts } from '@/features/products/products.server'
import { productStatus } from '@/features/products/schema'
import { ProductTable } from '@/features/products/ui/ProductTable'
import { getRatesOrNull } from '@/features/rates/rates.server'
import { invalid, rejected } from '@/shared/lib/validation'
import { AppLink } from '@/shared/ui/AppLink'
import { Button, buttonClass } from '@/shared/ui/Button'
import { inputClass } from '@/shared/ui/Field'
import { Notice } from '@/shared/ui/Notice'
import { PageHeader } from '@/shared/ui/PageHeader'

const statusInput = z.object({ id: z.string(), status: productStatus })

export async function loader({ context, search }: Route.LoaderArgs) {
  const actor = requireViewer(context)
  const filter = {
    q: typeof search.q === 'string' ? search.q : undefined,
    status: productStatus.safeParse(search.status).data,
  }

  return {
    products: await listProducts(actor, filter),
    filter,
    canWrite: can(actor, 'product:write'),
    canPublish: can(actor, 'product:publish'),
    // 外部の応答は遅いことがあるので待たない。表の粗利率だけが後から埋まる。
    rates: getRatesOrNull(),
  }
}

/** rates を data から外し、<Suspense> の内側で読む。含めるとページ全体が為替を待ってしまう。 */
export function select(_state: unknown, { loaderData }: Route.SelectArgs) {
  const { products, filter, canWrite, canPublish } = loaderData
  return { products, filter, canWrite, canPublish }
}

export const actions = {
  changeStatus: action({
    async handler(input: z.input<typeof statusInput>, { context }) {
      const parsed = statusInput.safeParse(input)
      if (!parsed.success) return invalid(parsed.error)
      try {
        await changeProductStatus(requireViewer(context), parsed.data.id, parsed.data.status)
      } catch (error) {
        return rejected(error)
      }
    },
  }),
}

export default function ProductList({ data, loaderData, actions }: Route.Props) {
  const { filter, canWrite, canPublish } = data
  const [error, setError] = useState<string | null>(null)
  const [products, applyStatus] = useOptimistic(data.products, (current, change: { id: string; status: ProductStatus }) =>
    current.map((product) => (product.id === change.id ? { ...product, status: change.status } : product)),
  )

  const changeStatus = (id: string, status: ProductStatus) => {
    startTransition(async () => {
      applyStatus({ id, status })
      const message = await actions.changeStatus({ id, status }).then(
        (result) => {
          if (result.status === 'success') return null
          return result.status === 'invalid' ? (result.issues[0]?.message ?? null) : '状態を変更できませんでした'
        },
        () => '状態を変更できたか確認できません。画面を読み込み直してください',
      )
      startTransition(() => setError(message))
    })
  }

  return (
    <>
      <PageHeader title="商品" note={`${products.length}点を表示`}>
        <a href="/products/export" className={buttonClass('quiet')}>
          CSVを書き出す
        </a>
        {canWrite && (
          <AppLink to="/products/new" className={buttonClass()}>
            商品を追加
          </AppLink>
        )}
      </PageHeader>

      <Form method="get" role="search" className="mb-6 flex flex-wrap gap-2">
        <input
          type="search"
          name="q"
          aria-label="商品名または商品番号"
          placeholder="商品名または商品番号"
          defaultValue={filter.q ?? ''}
          className={`${inputClass} sm:max-w-64`}
        />
        <select name="status" aria-label="状態で絞り込む" defaultValue={filter.status ?? ''} className={`${inputClass} max-w-40`}>
          <option value="">すべての状態</option>
          {Object.entries(statusLabels).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
        <Button variant="quiet">絞り込む</Button>
      </Form>

      {error && <Notice tone="error">{error}</Notice>}
      {products.length === 0 ? (
        <p className="border-y border-rule py-8 text-sm">
          条件に合う商品はありません。
          <AppLink to="/products" className="ml-2 underline">
            絞り込みを解除する
          </AppLink>
        </p>
      ) : (
        <ProductTable products={products} rates={loaderData.rates} onChangeStatus={canPublish ? changeStatus : undefined} />
      )}
    </>
  )
}
