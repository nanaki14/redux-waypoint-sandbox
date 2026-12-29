import { requireViewer } from '@/features/auth/context'
import { listProducts } from '@/features/products/products.server'

/** 表計算ソフトで数式として実行されないようにしてから、CSV の1項目にする。 */
function csvField(value: string) {
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value
  return `"${safe.replaceAll('"', '""')}"`
}

/** 画面と同じ admin.tsx の middleware が先にログインを確認する。 */
export async function loader({ context }: Route.LoaderArgs) {
  const products = await listProducts(requireViewer(context))
  const header = ['id', 'name', 'status', 'currency', 'cost', 'price', 'stock'] as const
  const rows = products.map((product) => header.map((key) => csvField(String(product[key]))).join(','))

  // 先頭の BOM は、Excel で日本語が文字化けしないようにするため。
  return new Response(`\uFEFF${[header.join(','), ...rows].join('\r\n')}`, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': 'attachment; filename="products.csv"',
    },
  })
}
