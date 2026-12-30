import { requireViewer } from '@/features/auth/context'
import { lowMargin, lowStock, statusLabels } from '@/features/products/model'
import { getProductOverview } from '@/features/products/products.server'
import MarginWatch from '@/features/products/widgets/MarginWatch'
import RatePanel from '@/features/rates/widgets/RatePanel'
import { formatPercent } from '@/shared/lib/format'
import { AppLink } from '@/shared/ui/AppLink'
import { PageHeader } from '@/shared/ui/PageHeader'

export async function loader({ context }: Route.LoaderArgs) {
  return getProductOverview(requireViewer(context))
}

export default function Dashboard({ data }: Route.Props) {
  const { counts, shortages } = data
  const summary = (['published', 'draft', 'archived'] as const).map((key) => `${statusLabels[key]} ${counts[key]}点`)

  return (
    <>
      <PageHeader title="概況" note={summary.join('、')} />
      <div className="grid gap-10 lg:grid-cols-[1fr_16rem]">
        <section>
          <h2 className="text-lg font-semibold">価格を見直したい商品</h2>
          <p className="mt-1 mb-4 text-sm text-muted">公開中で、いまの為替だと粗利率が{formatPercent(lowMargin)}を下回るもの。低い順です。</p>
          <MarginWatch />
        </section>
        <div className="grid content-start gap-10">
          <section>
            <h2 className="mb-3 text-lg font-semibold">為替</h2>
            <RatePanel />
          </section>
          <section>
            <h2 className="mb-3 text-lg font-semibold">在庫が残り{lowStock}点以下</h2>
            {shortages.length === 0 ? (
              <p className="text-sm">補充が必要な商品はありません。</p>
            ) : (
              <ul className="divide-y divide-rule border-y border-rule text-sm">
                {shortages.map((product) => (
                  <li key={product.id} className="flex justify-between gap-3 py-2">
                    <AppLink to="/products/:id" params={{ id: product.id }} className="underline-offset-4 hover:underline">
                      {product.name}
                    </AppLink>
                    <span className="font-semibold tabular-nums">{product.stock}点</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </>
  )
}
