import { Link } from '@reduxjs/waypoint'

import { requireViewer } from '@/features/auth/context'
import { getRates } from '@/features/rates/rates.server'
import { formatYen } from '@/shared/lib/format'

import { grossMargin, lowMargin } from '../model'
import { listProducts } from '../products.server'
import { MarginBar } from '../ui/MarginBar'

/** 為替を待つので Promise のまま返す。待っている間も、ほかの部分は表示される。 */
export function loader({ context }: Component.LoaderArgs) {
  const actor = requireViewer(context)

  async function read() {
    const [products, rates] = await Promise.all([listProducts(actor, { status: 'published' }), getRates()])
    const low = products
      .filter((product) => grossMargin(product, rates) < lowMargin)
      .sort((a, b) => grossMargin(a, rates) - grossMargin(b, rates))
    return { products: low, rates }
  }

  return { watch: read() }
}

export function Pending() {
  return (
    <p role="status" className="py-3 text-sm text-muted">
      いまの為替で粗利を計算中…
    </p>
  )
}

export function ErrorBoundary({ retry }: Component.ErrorBoundaryProps) {
  return (
    <p role="alert" className="py-3 text-sm text-stamp">
      為替を取得できないため、粗利を計算できません。
      {retry && (
        <button type="button" onClick={retry} className="ml-2 underline">
          もう一度計算する
        </button>
      )}
    </p>
  )
}

export default function MarginWatch({ data }: Component.Props) {
  const { products, rates } = data.watch
  if (products.length === 0) return <p className="py-3 text-sm">公開中の商品は、すべて基準を上回っています。</p>

  return (
    <table className="ledger">
      <thead>
        <tr>
          <th>商品</th>
          <th className="num">販売価格</th>
          <th>粗利率</th>
        </tr>
      </thead>
      <tbody>
        {products.map((product) => (
          <tr key={product.id}>
            <td>
              <Link to="/products/:id" params={{ id: product.id }} className="font-semibold underline-offset-4 hover:underline">
                {product.name}
              </Link>
            </td>
            <td className="num">{formatYen(product.price)}</td>
            <td>
              <MarginBar product={product} rates={rates} />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
