import type { ProductFormValues } from '@/features/products/form'
import type { Product } from '@/features/products/model'
import type { Rates } from '@/features/rates/model'

import { action, Form, Link, response } from '@reduxjs/waypoint'
import { Suspense, use } from 'react'

import { requireViewer } from '@/features/auth/context'
import { can } from '@/features/auth/model'
import { parseProductForm } from '@/features/products/form'
import { getProduct, updateProduct } from '@/features/products/products.server'
import { MarginBar } from '@/features/products/ui/MarginBar'
import { ProductFields } from '@/features/products/ui/ProductFields'
import { StatusLabel } from '@/features/products/ui/StatusLabel'
import ProductHistory from '@/features/products/widgets/ProductHistory'
import { getRatesOrNull } from '@/features/rates/rates.server'
import { AppError } from '@/shared/lib/errors'
import { formatForeign, formatYen } from '@/shared/lib/format'
import { invalid, rejected } from '@/shared/lib/validation'
import { Notice } from '@/shared/ui/Notice'
import { PageHeader } from '@/shared/ui/PageHeader'
import { SubmitButton } from '@/shared/ui/SubmitButton'

export async function loader({ context, params }: Route.LoaderArgs) {
  const actor = requireViewer(context)
  try {
    const product = await getProduct(actor, params.id ?? '')
    return { product, canWrite: can(actor, 'product:write'), rates: getRatesOrNull() }
  } catch (error) {
    if (!(error instanceof AppError) || error.code !== 'not_found') throw error
    return response({ product: null, canWrite: false, rates: null }, { status: 'not_found' })
  }
}

export function select(_state: unknown, { loaderData }: Route.SelectArgs) {
  return { product: loaderData.product, canWrite: loaderData.canWrite }
}

export const actions = {
  save: action({
    preserve: ['name', 'currency', 'cost', 'price', 'stock'],
    async handler(input: ProductFormValues, { context, params }: Route.ActionArgs) {
      const parsed = parseProductForm(input)
      if (!parsed.success) return invalid(parsed.error)
      try {
        await updateProduct(requireViewer(context), params.id ?? '', parsed.data)
      } catch (error) {
        return rejected(error)
      }
    },
  }),
}

export default function EditProduct({ data, loaderData, actions }: Route.Props) {
  const { product, canWrite } = data

  if (!product) {
    return (
      <>
        <PageHeader title="商品が見つかりません" note="商品番号が違うか、削除された可能性があります。" />
        <Link to="/products" className="underline">
          商品の一覧へ戻る
        </Link>
      </>
    )
  }

  return (
    <>
      <PageHeader title={product.name} note={product.id} />
      <div className="mb-8 flex flex-wrap items-center gap-x-8 gap-y-3 border-y border-rule py-3 text-sm">
        <StatusLabel status={product.status} />
        <span className="flex items-center gap-3">
          粗利率
          <Suspense fallback={<span className="text-xs text-muted">計算中…</span>}>
            <Margin product={product} rates={loaderData.rates} />
          </Suspense>
        </span>
      </div>

      {canWrite ? (
        <Form action={actions.save} noValidate className="max-w-2xl">
          {(result) => (
            <>
              {result?.status === 'success' && <Notice tone="success">変更を保存しました。</Notice>}
              {result && result.status !== 'success' && result.status !== 'redirect' && (
                <Notice tone="error">保存できませんでした。入力内容を確認してください。</Notice>
              )}
              <ProductFields result={result} product={product} />
              <SubmitButton className="mt-8">変更を保存</SubmitButton>
            </>
          )}
        </Form>
      ) : (
        <dl className="grid max-w-sm grid-cols-2 gap-y-2 text-sm">
          <dt className="text-muted">仕入れ値</dt>
          <dd className="tabular-nums">{formatForeign(product.cost, product.currency)}</dd>
          <dt className="text-muted">販売価格</dt>
          <dd className="tabular-nums">{formatYen(product.price)}</dd>
          <dt className="text-muted">在庫数</dt>
          <dd className="tabular-nums">{product.stock}</dd>
        </dl>
      )}

      <section className="mt-12">
        <h2 className="mb-2 text-lg font-semibold">この商品の操作</h2>
        <ProductHistory productId={product.id} />
      </section>
    </>
  )
}

function Margin({ product, rates }: { product: Product; rates: Promise<Rates | null> | null }) {
  return <MarginBar product={product} rates={rates && use(rates)} />
}
