import { requireViewer } from '@/features/auth/context'

import { getRates } from '../rates.server'

export function loader({ context }: Component.LoaderArgs) {
  requireViewer(context)
  return { rates: getRates() }
}

export function Pending() {
  return (
    <p role="status" className="py-3 text-sm text-muted">
      為替を取得中…
    </p>
  )
}

export function ErrorBoundary({ retry }: Component.ErrorBoundaryProps) {
  return (
    <p role="alert" className="py-3 text-sm text-stamp">
      為替を取得できませんでした。
      {retry && (
        <button type="button" onClick={retry} className="ml-2 underline">
          もう一度取得する
        </button>
      )}
    </p>
  )
}

export default function RatePanel({ data }: Component.Props) {
  const { jpyPer, asOf, source, stale } = data.rates

  return (
    <>
      <dl className="divide-y divide-rule border-y border-rule">
        {(
          [
            ['1米ドル', jpyPer.USD],
            ['1ユーロ', jpyPer.EUR],
          ] as const
        ).map(([label, value]) => (
          <div key={label} className="flex items-baseline justify-between py-2">
            <dt className="text-sm">{label}</dt>
            <dd className="text-xl font-semibold tabular-nums">{value.toFixed(2)}円</dd>
          </div>
        ))}
      </dl>
      <p className="mt-2 text-xs text-muted">
        {asOf} 時点{source === 'sample' && '（固定のサンプル値）'}
        {stale && '。最新の値を取得できず、前回の値を表示しています。'}
      </p>
    </>
  )
}
