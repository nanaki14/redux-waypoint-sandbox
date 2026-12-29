import type { Actor } from '@/features/auth/model'
import type { ActivityAction } from '@/features/activity/model'
import type { Product, ProductFilter, ProductStatus } from './model'
import type { ProductInput } from './schema'

import { db } from '@/db/db.server'
import { recordActivity } from '@/features/activity/activity.server'
import { authorize } from '@/features/auth/model'
import { AppError } from '@/shared/lib/errors'

export async function listProducts(actor: Actor, filter: ProductFilter = {}): Promise<Product[]> {
  authorize(actor, 'product:read')
  const q = filter.q?.trim().toLowerCase()

  return db.products.filter(
    (product) =>
      (!filter.status || product.status === filter.status) &&
      (!q || product.name.toLowerCase().includes(q) || product.id.toLowerCase().includes(q)),
  )
}

export async function getProduct(actor: Actor, id: string): Promise<Product> {
  authorize(actor, 'product:read')
  const product = db.products.find((item) => item.id === id)
  if (!product) throw new AppError('not_found', `商品 ${id} は見つかりません`)
  return product
}

/** 追加した商品は必ず下書きになる。公開は changeProductStatus で別に行う。 */
export async function createProduct(actor: Actor, input: ProductInput): Promise<Product> {
  authorize(actor, 'product:write')
  const id = `P-${String(db.nextProductNumber++).padStart(3, '0')}`
  const product: Product = { ...input, id, status: 'draft', updatedAt: new Date().toISOString() }
  db.products = [...db.products, product]
  recordActivity(actor, 'created', product)
  return product
}

export async function updateProduct(actor: Actor, id: string, input: ProductInput): Promise<Product> {
  authorize(actor, 'product:write')
  return save(actor, { ...(await getProduct(actor, id)), ...input }, 'updated')
}

export async function changeProductStatus(actor: Actor, id: string, status: ProductStatus): Promise<Product> {
  authorize(actor, 'product:publish')
  const current = await getProduct(actor, id)
  return current.status === status ? current : save(actor, { ...current, status }, status)
}

function save(actor: Actor, next: Product, action: ActivityAction): Product {
  const product = { ...next, updatedAt: new Date().toISOString() }
  db.products = db.products.map((item) => (item.id === product.id ? product : item))
  recordActivity(actor, action, product)
  return product
}
