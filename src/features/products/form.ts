import { toNumber } from '@/shared/lib/validation'

import { productInput } from './schema'

/** フォームは文字列しか送れないので、数値に直してから共通のスキーマで検証する。 */
export type ProductFormValues = { name: string; currency: string; cost: string; price: string; stock: string }

export function parseProductForm(values: ProductFormValues) {
  return productInput.safeParse({
    name: values.name,
    currency: values.currency,
    cost: toNumber(values.cost),
    price: toNumber(values.price),
    stock: toNumber(values.stock),
  })
}
