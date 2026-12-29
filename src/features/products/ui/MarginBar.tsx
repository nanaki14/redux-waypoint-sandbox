import type { Rates } from '@/features/rates/model'

import { formatPercent } from '@/shared/lib/format'

import { grossMargin, lowMargin, type Product } from '../model'

type Props = { product: Pick<Product, 'cost' | 'currency' | 'price'>; rates: Rates | null }

/** 粗利率の棒。縦線は見直しの基準。為替が取れないときは推測の値を出さない。 */
export function MarginBar({ product, rates }: Props) {
  if (!rates) return <span className="text-xs text-muted">為替を取得できません</span>

  const margin = grossMargin(product, rates)
  const low = margin < lowMargin

  return (
    <span className="flex items-center gap-2">
      <span aria-hidden className="relative h-2 w-20 shrink-0 bg-wash">
        <span
          className={`absolute inset-y-0 left-0 ${low ? 'bg-stamp' : 'bg-gain'}`}
          style={{ width: `${Math.min(Math.max(margin, 0), 1) * 100}%` }}
        />
        <span className="absolute -inset-y-1 w-px bg-ink" style={{ left: `${lowMargin * 100}%` }} />
      </span>
      <span className={`tabular-nums ${low ? 'font-semibold text-stamp' : ''}`}>{formatPercent(margin)}</span>
    </span>
  )
}
