import type { routes } from '@/routes'

import { Link, type LinkProps } from '@reduxjs/waypoint'

type AppRoute = (typeof routes)[number]

/** 画面の URL だけ。ダウンロードなどの *.api.ts は画面ではないので、<a> でリンクする。 */
type AppPath = Exclude<Exclude<AppRoute, { file: `${string}.api.ts` }>['pattern'], `${string}*`>

/** routes.ts にある URL だけを受け取るリンク。Waypoint の Link は、/products のような固定の URL を検査しない。 */
export function AppLink<const To extends AppPath>(props: LinkProps<To>) {
  return <Link {...props} />
}
