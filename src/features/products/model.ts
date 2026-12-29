import type { Rates } from '@/features/rates/model'
import type { ProductInput } from './schema'

export const statusLabels = { draft: '下書き', published: '公開中', archived: '販売終了' } as const
export type ProductStatus = keyof typeof statusLabels

export type Product = ProductInput & { id: string; status: ProductStatus; updatedAt: string }

export type ProductFilter = { q?: string | undefined; status?: ProductStatus | undefined }

/** これを下回ると見直しの対象にする。 */
export const lowMargin = 0.3

/** 仕入れ値をいまのレートで円に直した粗利率。 */
export function grossMargin(product: Pick<Product, 'cost' | 'currency' | 'price'>, rates: Rates) {
  return (product.price - product.cost * rates.jpyPer[product.currency]) / product.price
}
