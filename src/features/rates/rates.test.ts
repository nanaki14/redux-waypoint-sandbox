import { expect, test, vi } from 'vitest'

import { createRatesService, parseRates } from './rates.server'

const sample = { jpyPer: { USD: 150, EUR: 170 }, asOf: '2026-12-29', source: 'sample' } as const

test('外部 API の応答を、1単位あたりの円に直す', () => {
  const rates = parseRates([
    { date: '2026-12-29', base: 'USD', quote: 'EUR', rate: 0.9 },
    { date: '2026-12-29', base: 'USD', quote: 'JPY', rate: 162 },
  ])
  expect(rates.jpyPer.USD).toBe(162)
  expect(rates.jpyPer.EUR).toBeCloseTo(180)
  expect(() => parseRates({ message: 'error' })).toThrow()
  expect(() => parseRates([])).toThrow()
})

test('同時の要求は1回にまとめ、期限内はキャッシュを使う', async () => {
  let now = 0
  const load = vi.fn(async () => sample)
  const getRates = createRatesService(load, { ttl: 100, now: () => now })

  await Promise.all([getRates(), getRates()])
  now = 99
  await getRates()
  expect(load).toHaveBeenCalledTimes(1)

  now = 100
  await getRates()
  expect(load).toHaveBeenCalledTimes(2)
})

test('失敗したら前回の値を stale で返し、一度も取れていなければ失敗する', async () => {
  let now = 0
  const load = vi.fn(async () => sample)
  const getRates = createRatesService(load, { ttl: 100, now: () => now })

  load.mockRejectedValueOnce(new Error('down'))
  await expect(getRates()).rejects.toThrow('down')
  expect(await getRates()).toMatchObject({ stale: false })

  now = 100
  load.mockRejectedValueOnce(new Error('down'))
  expect(await getRates()).toEqual({ ...sample, stale: true })
})
