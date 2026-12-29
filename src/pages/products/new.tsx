import type { ProductFormValues } from '@/features/products/form'

import { action, Form, Link, redirect } from '@reduxjs/waypoint'

import { requireViewer } from '@/features/auth/context'
import { can } from '@/features/auth/model'
import { parseProductForm } from '@/features/products/form'
import { createProduct } from '@/features/products/products.server'
import { ProductFields } from '@/features/products/ui/ProductFields'
import { invalid, rejected } from '@/shared/lib/validation'
import { buttonClass } from '@/shared/ui/Button'
import { Notice } from '@/shared/ui/Notice'
import { PageHeader } from '@/shared/ui/PageHeader'
import { SubmitButton } from '@/shared/ui/SubmitButton'

export const middleware: Route.Middleware[] = [
  ({ context }) => {
    if (!can(requireViewer(context), 'product:write')) return redirect('/products')
  },
]

export const actions = {
  create: action({
    preserve: ['name', 'currency', 'cost', 'price', 'stock'],
    async handler(input: ProductFormValues, { context }) {
      const parsed = parseProductForm(input)
      if (!parsed.success) return invalid(parsed.error)
      try {
        const product = await createProduct(requireViewer(context), parsed.data)
        return redirect('/products/:id', { params: { id: product.id } })
      } catch (error) {
        return rejected(error)
      }
    },
  }),
}

export default function NewProduct({ actions }: Route.Props) {
  return (
    <>
      <PageHeader title="商品を追加" note="追加した商品は下書きになります。公開は管理者が行います。" />
      <Form action={actions.create} noValidate className="max-w-2xl">
        {(result) => (
          <>
            {result && result.status !== 'success' && result.status !== 'redirect' && (
              <Notice tone="error">追加できませんでした。入力内容を確認してください。</Notice>
            )}
            <ProductFields result={result} />
            <div className="mt-8 flex gap-2">
              <SubmitButton>下書きとして追加</SubmitButton>
              <Link to="/products" className={buttonClass('quiet')}>
                やめる
              </Link>
            </div>
          </>
        )}
      </Form>
    </>
  )
}
