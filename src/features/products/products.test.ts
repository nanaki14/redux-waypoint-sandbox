import type { Role } from '@/features/auth/model'

import { expect, test } from 'vitest'

import { listActivities } from '@/features/activity/activity.server'
import { createActor } from '@/features/auth/model'

import { parseProductForm, type ProductFormValues } from './form'
import { grossMargin } from './model'
import {
  changeProductStatus,
  createProduct,
  getProduct,
  getProductMargin,
  getProductOverview,
  listLowMarginProducts,
  listProducts,
  updateProduct,
} from './products.server'

const actor = (role: Role) => createActor({ id: role, name: role, role }, 'web')
const input = { name: 'テスト用の定規', currency: 'USD', cost: 5, price: 2000, stock: 1 } as const

test('追加した商品は下書きになり、操作履歴に残る', async () => {
  const product = await createProduct(actor('editor'), input)
  expect(product).toMatchObject({ ...input, status: 'draft' })
  expect(await listActivities(actor('viewer'), { productId: product.id })).toMatchObject([
    { action: 'created', actorName: 'editor', via: 'web' },
  ])
})

test('役割にない操作は拒否し、内容も変えない', async () => {
  const before = await getProduct(actor('viewer'), 'P-001')
  await expect(createProduct(actor('viewer'), input)).rejects.toMatchObject({ code: 'forbidden' })
  await expect(updateProduct(actor('viewer'), 'P-001', input)).rejects.toMatchObject({ code: 'forbidden' })
  await expect(changeProductStatus(actor('editor'), 'P-001', 'archived')).rejects.toMatchObject({ code: 'forbidden' })
  expect(await getProduct(actor('viewer'), 'P-001')).toEqual(before)
})

test('検索は商品名と状態の両方で絞り込む', async () => {
  const found = await listProducts(actor('viewer'), { q: 'ペン', status: 'published' })
  expect(found.map((product) => product.id)).toEqual(['P-002', 'P-005'])
})

test('補充と価格の見直しは、公開中の商品だけを対象にする', async () => {
  const { shortages } = await getProductOverview(actor('viewer'))
  expect(shortages.map((product) => product.id)).toEqual(['P-002'])

  const { products } = await listLowMarginProducts(actor('viewer'))
  expect(products.map((product) => product.id)).toEqual(['P-007', 'P-005'])
  expect((await getProductMargin(actor('viewer'), 'P-007')).grossMargin).toBeCloseTo(0.143, 3)
})

test('フォームの空欄を 0 として扱わない', () => {
  const parsed = parseProductForm({ name: ' ', currency: 'JPY', cost: '', price: '12.5', stock: '' })
  expect(parsed.error?.issues.map((issue) => issue.path[0])).toEqual(['name', 'currency', 'cost', 'price', 'stock'])
})

test('壊れた入力や大きすぎる値は、例外ではなく入力エラーになる', () => {
  const broken = { name: 'x', currency: 'USD', cost: ['1', '2'], price: null } as unknown
  expect(parseProductForm(broken as ProductFormValues).success).toBe(false)

  const huge = parseProductForm({ name: 'x', currency: 'USD', cost: '999999', price: '1', stock: '1' })
  expect(huge.error?.issues.map((issue) => issue.message)).toEqual(['100,000以下で入力してください'])
})

test('粗利率は仕入れ通貨のレートで計算する', () => {
  const rates = { jpyPer: { USD: 150, EUR: 200 }, asOf: '', source: 'sample', stale: false } as const
  expect(grossMargin({ cost: 10, currency: 'USD', price: 3000 }, rates)).toBeCloseTo(0.5)
  expect(grossMargin({ cost: 10, currency: 'EUR', price: 1000 }, rates)).toBeCloseTo(-1)
})
