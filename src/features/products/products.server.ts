import type { Actor } from '@/features/auth/model'
import type { ActivityAction } from '@/features/activity/model'
import type { Rates } from '@/features/rates/model'
import type { ProductInput } from './schema'

import { db } from '@/db/db.server'
import { recordActivity } from '@/features/activity/activity.server'
import { authorize } from '@/features/auth/model'
import { getRates, getRatesOrNull } from '@/features/rates/rates.server'
import { AppError } from '@/shared/lib/errors'

import { grossMargin, lowMargin, lowStock, type Product, type ProductFilter, type ProductStatus } from './model'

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

/** 状態ごとの点数と、公開中で補充が必要な商品。 */
export async function getProductOverview(actor: Actor) {
  const products = await listProducts(actor)
  const count = (status: ProductStatus) => products.filter((product) => product.status === status).length

  return {
    counts: { published: count('published'), draft: count('draft'), archived: count('archived') },
    shortages: products.filter((product) => product.status === 'published' && product.stock <= lowStock),
  }
}

/** 公開中で、いまの為替だと粗利率が基準を下回る商品。低い順。為替が取れなければ失敗する。 */
export async function listLowMarginProducts(actor: Actor): Promise<{ products: Product[]; rates: Rates }> {
  const [published, rates] = await Promise.all([listProducts(actor, { status: 'published' }), getRates()])
  const products = published
    .filter((product) => grossMargin(product, rates) < lowMargin)
    .sort((a, b) => grossMargin(a, rates) - grossMargin(b, rates))

  return { products, rates }
}

/** 為替が取れなくても商品は返し、粗利率だけを null にする。 */
export async function getProductMargin(actor: Actor, id: string) {
  const [product, rates] = await Promise.all([getProduct(actor, id), getRatesOrNull()])
  return { product, grossMargin: rates && grossMargin(product, rates), rates }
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

/** MCP から編集できるのは下書きだけ。公開中の価格などが、人の確認なしに変わるのを防ぐ。 */
export async function updateProduct(actor: Actor, id: string, input: ProductInput): Promise<Product> {
  authorize(actor, 'product:write')
  const current = await getProduct(actor, id)
  if (actor.via === 'mcp' && current.status !== 'draft') {
    throw new AppError('forbidden', 'MCP から編集できるのは下書きだけです。この商品は画面から編集してください')
  }
  return save(actor, { ...current, ...input }, 'updated')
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
