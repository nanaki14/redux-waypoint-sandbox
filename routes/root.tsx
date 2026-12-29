import { Link } from '@reduxjs/waypoint'

const styles = `
  body { font-family: system-ui, sans-serif; max-width: 40rem; margin: 2rem auto; padding: 0 1rem; line-height: 1.7; }
  nav { display: flex; gap: 1rem; margin-bottom: 1.5rem; }
  ul { list-style: none; padding: 0; }
  [role="alert"] { color: firebrick; }
  [role="status"] { color: dimgray; }
`

/** 全ページの移動と action のたびに loader が走る場所なので、重い読み取りは置かない。 */
export default function Root({ children }: Route.Props) {
  return (
    <>
      <title>Redux Waypoint sandbox</title>
      <link rel="icon" href="data:," />
      <style>{styles}</style>
      <nav>
        <Link to="/">loader + action</Link>
        <Link to="/rtk-query">RTK Query + Hono</Link>
        <a href="/export">CSV</a>
      </nav>
      <main>{children}</main>
    </>
  )
}
