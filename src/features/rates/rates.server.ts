import type { Rates } from './model'

import { z } from 'zod'

type FetchedRates = Omit<Rates, 'stale'>

const apiUrl = 'https://api.frankfurter.dev/v2/rates?base=usd&quotes=jpy,eur'
const apiResponse = z.array(z.object({ date: z.string(), quote: z.string(), rate: z.number().positive() }))

/** 外部の応答は信用せず、形を確かめてからアプリの型に直す。 */
export function parseRates(body: unknown): FetchedRates {
  const rows = apiResponse.parse(body)
  const jpy = rows.find((row) => row.quote === 'JPY')
  const eur = rows.find((row) => row.quote === 'EUR')
  if (!jpy || !eur) throw new Error('Exchange rate response is missing JPY or EUR')
  return { jpyPer: { USD: jpy.rate, EUR: jpy.rate / eur.rate }, asOf: jpy.date, source: 'live' }
}

async function fetchLive(): Promise<FetchedRates> {
  const res = await fetch(apiUrl, { signal: AbortSignal.timeout(3000) })
  if (!res.ok) throw new Error(`Exchange rate request failed with ${res.status}`)
  return parseRates(await res.json())
}

/** 外部 API の代わり。待ち時間も再現して、Suspense の表示を確かめられるようにする。 */
async function fetchSample(): Promise<FetchedRates> {
  await new Promise((resolve) => setTimeout(resolve, 900))
  if (process.env.RATE_SOURCE === 'down') throw new Error('Sample outage')
  return { jpyPer: { USD: 162.4, EUR: 173.2 }, asOf: '2026-12-29', source: 'sample' }
}

/**
 * 全員に同じ値を返すので、プロセス全体でキャッシュする。
 * 同時に来た要求は1回の取得にまとめ、失敗したら前回の値を stale として返す。
 */
export function createRatesService(load: () => Promise<FetchedRates>, { ttl = 10 * 60_000, now = Date.now } = {}) {
  let last: { rates: FetchedRates; at: number } | undefined
  let pending: Promise<Rates> | undefined

  async function refresh(): Promise<Rates> {
    try {
      const rates = await load()
      last = { rates, at: now() }
      return { ...rates, stale: false }
    } catch (error) {
      if (!last) throw error
      return { ...last.rates, stale: true }
    } finally {
      pending = undefined
    }
  }

  return async (): Promise<Rates> => {
    if (last && now() - last.at < ttl) return { ...last.rates, stale: false }
    return (pending ??= refresh())
  }
}

export const getRates = createRatesService(process.env.RATE_SOURCE === 'live' ? fetchLive : fetchSample)

/** 為替がなくても成り立つ画面用。失敗を null にして、本体の表示を巻き込まない。 */
export async function getRatesOrNull(): Promise<Rates | null> {
  try {
    return await getRates()
  } catch (error) {
    console.error('Exchange rates unavailable', error)
    return null
  }
}
