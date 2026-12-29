const yen = new Intl.NumberFormat('ja-JP', { style: 'currency', currency: 'JPY' })
const percent = new Intl.NumberFormat('ja-JP', { style: 'percent', maximumFractionDigits: 1 })
// サーバーとブラウザで同じ表示になるよう、タイムゾーンを固定する。
const dateTime = new Intl.DateTimeFormat('ja-JP', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Tokyo' })

export const formatYen = (value: number) => yen.format(value)
export const formatPercent = (value: number) => percent.format(value)
export const formatDateTime = (iso: string) => dateTime.format(new Date(iso))

export function formatForeign(value: number, currency: string) {
  return new Intl.NumberFormat('ja-JP', { style: 'currency', currency, currencyDisplay: 'narrowSymbol' }).format(value)
}
