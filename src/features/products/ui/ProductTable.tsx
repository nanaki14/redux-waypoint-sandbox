import type { Rates } from '@/features/rates/model'

import { Suspense, use, useState } from 'react'

import { formatForeign, formatYen } from '@/shared/lib/format'
import { AppLink } from '@/shared/ui/AppLink'

import { type Product, type ProductStatus, statusLabels } from '../model'
import ProductHistory from '../widgets/ProductHistory'
import { MarginBar } from './MarginBar'
import { StatusLabel } from './StatusLabel'

type Props = {
  products: Product[]
  rates: Promise<Rates | null>
  /** 公開状態を変えられる人にだけ渡す。 */
  onChangeStatus: ((id: string, status: ProductStatus) => void) | undefined
}

export function ProductTable({ products, rates, onChangeStatus }: Props) {
  const [openId, setOpenId] = useState<string | null>(null)

  return (
    <div className="overflow-x-auto">
      <table className="ledger min-w-3xl">
        <thead>
          <tr>
            <th>商品</th>
            <th>状態</th>
            <th className="num">仕入れ値</th>
            <th className="num">販売価格</th>
            <th>粗利率</th>
            <th className="num">在庫</th>
            <th>
              <span className="sr-only">履歴</span>
            </th>
          </tr>
        </thead>
        {products.map((product) => {
          const open = openId === product.id
          return (
            <tbody key={product.id} data-product={product.id}>
              <tr>
                <td>
                  <AppLink to="/products/:id" params={{ id: product.id }} className="font-semibold underline-offset-4 hover:underline">
                    {product.name}
                  </AppLink>
                  <span className="block text-xs text-muted">{product.id}</span>
                </td>
                <td>
                  {onChangeStatus ? (
                    <select
                      aria-label={`${product.name}の状態`}
                      className="min-h-9 rounded border border-rule bg-white px-2"
                      value={product.status}
                      onChange={(event) => onChangeStatus(product.id, event.target.value as ProductStatus)}
                    >
                      {Object.entries(statusLabels).map(([value, label]) => (
                        <option key={value} value={value}>
                          {label}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <StatusLabel status={product.status} />
                  )}
                </td>
                <td className="num">{formatForeign(product.cost, product.currency)}</td>
                <td className="num">{formatYen(product.price)}</td>
                <td>
                  <Suspense fallback={<span className="text-xs text-muted">計算中…</span>}>
                    <Margin product={product} rates={rates} />
                  </Suspense>
                </td>
                <td className={`num ${product.stock === 0 ? 'font-semibold text-stamp' : ''}`}>{product.stock}</td>
                <td className="num">
                  <button
                    type="button"
                    aria-expanded={open}
                    className="min-h-9 px-2 text-sm underline underline-offset-4"
                    onClick={() => setOpenId(open ? null : product.id)}
                  >
                    {open ? '閉じる' : '履歴'}
                  </button>
                </td>
              </tr>
              {open && (
                <tr>
                  <td colSpan={7} className="bg-wash">
                    <ProductHistory productId={product.id} />
                  </td>
                </tr>
              )}
            </tbody>
          )
        })}
      </table>
    </div>
  )
}

function Margin({ product, rates }: { product: Product; rates: Promise<Rates | null> }) {
  return <MarginBar product={product} rates={use(rates)} />
}
