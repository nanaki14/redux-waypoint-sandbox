import type { ProductFormValues } from '@/features/products/form'

import { action, Form, redirect } from '@reduxjs/waypoint'

import { requireViewer } from '@/features/auth/context'
import { can } from '@/features/auth/model'
import { parseProductForm } from '@/features/products/form'
import { createProduct } from '@/features/products/products.server'
import { ProductFields } from '@/features/products/ui/ProductFields'
import { invalid, rejected } from '@/shared/lib/validation'
import { AppLink } from '@/shared/ui/AppLink'
import { buttonClass } from '@/shared/ui/Button'
import { FormFailure } from '@/shared/ui/FormFailure'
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
            <FormFailure result={result} title="追加できませんでした。" />
            <ProductFields result={result} />
            <div className="mt-8 flex gap-2">
              <SubmitButton>下書きとして追加</SubmitButton>
              <AppLink to="/products" className={buttonClass('quiet')}>
                やめる
              </AppLink>
            </div>
          </>
        )}
      </Form>
    </>
  )
}
