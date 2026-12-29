export type Rates = {
  /** 1単位あたりの円。 */
  jpyPer: { USD: number; EUR: number }
  asOf: string
  source: 'live' | 'sample'
  /** 取得に失敗したため、前回の値を使っている。 */
  stale: boolean
}
