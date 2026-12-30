import type { routes } from './routes'

/** URL の型を Waypoint に登録する。リンクや redirect の `/products/:id` のような書き方が、routes.ts と照合される。 */
declare module '@reduxjs/waypoint' {
  interface Register {
    routes: typeof routes
  }
}
