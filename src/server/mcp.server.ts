import type { Actor } from '@/features/auth/model'

import {
  createMcpHandler,
  McpServer,
  OAuthError,
  OAuthErrorCode,
  originValidationResponse,
  requireBearerAuth,
} from '@modelcontextprotocol/server'
import { z } from 'zod'

import { can } from '@/features/auth/model'
import { grossMargin } from '@/features/products/model'
import { createProduct, getProduct, listProducts, updateProduct } from '@/features/products/products.server'
import { productInput, productStatus } from '@/features/products/schema'
import { getRatesOrNull } from '@/features/rates/rates.server'
import { verifyToken } from '@/features/tokens/tokens.server'
import { AppError } from '@/shared/lib/errors'

/** AppError だけ理由を伝え、想定外のエラーの中身は外に出さない。 */
async function reply(run: () => Promise<unknown>) {
  try {
    return { content: [{ type: 'text' as const, text: JSON.stringify(await run(), null, 2) }] }
  } catch (error) {
    if (!(error instanceof AppError)) console.error(error)
    const text = error instanceof AppError ? error.message : 'サーバーでエラーが起きました'
    return { isError: true, content: [{ type: 'text' as const, text }] }
  }
}

/** API を1対1で写さず、AI が選びやすい目的の単位でツールを置く。処理は画面と同じ関数を呼ぶ。 */
function createServer(actor: Actor) {
  const server = new McpServer({ name: 'stationery-admin', version: '0.1.0' })
  const id = z.string().describe('商品番号。例: P-001')

  server.registerTool(
    'search_products',
    {
      description: '商品を検索する。条件がなければすべて返す。',
      inputSchema: z.object({
        q: z.string().optional().describe('商品名または商品番号の一部'),
        status: productStatus.optional().describe('draft=下書き、published=公開中、archived=販売終了'),
      }),
      annotations: { readOnlyHint: true },
    },
    (filter) => reply(() => listProducts(actor, filter)),
  )

  server.registerTool(
    'get_product_margin',
    {
      description: '商品1点の詳細と、いまの為替レートでの粗利率を返す。',
      inputSchema: z.object({ id }),
      annotations: { readOnlyHint: true },
    },
    (input) =>
      reply(async () => {
        const [product, rates] = await Promise.all([getProduct(actor, input.id), getRatesOrNull()])
        return { product, grossMargin: rates && grossMargin(product, rates), rates }
      }),
  )

  if (can(actor, 'product:write')) {
    server.registerTool(
      'add_product_draft',
      { description: '商品を下書きとして追加する。公開は人が画面で行う。', inputSchema: productInput },
      (input) => reply(() => createProduct(actor, input)),
    )

    server.registerTool(
      'update_product',
      {
        description: '商品の内容を上書きする。変えない項目も、いまの値をすべて渡す。',
        inputSchema: productInput.extend({ id }),
        annotations: { idempotentHint: true },
      },
      ({ id: productId, ...input }) => reply(() => updateProduct(actor, productId, input)),
    )
  }

  return server
}

const handler = createMcpHandler(({ authInfo }) => createServer(authInfo?.extra?.actor as Actor))

/** 発行したトークンで本人を確認する。公開するなら、ここを OAuth に置き換える。 */
const authenticate = requireBearerAuth({
  verifier: {
    async verifyAccessToken(token) {
      const verified = await verifyToken(token)
      if (!verified) throw new OAuthError(OAuthErrorCode.InvalidToken, 'Invalid or expired token')

      const { actor, record } = verified
      return {
        token,
        clientId: record.id,
        scopes: [record.scope],
        expiresAt: Math.floor(Date.parse(record.expiresAt) / 1000),
        extra: { actor },
      }
    },
  },
})

/** AI 向けの入り口。画面のセッションは使わず、必ず Bearer トークンを求める。 */
export async function handleMcp(request: Request): Promise<Response> {
  const refused = originValidationResponse(request, [new URL(request.url).hostname])
  if (refused) return refused

  const auth = await authenticate(request)
  return auth instanceof Response ? auth : handler.fetch(request, { authInfo: auth })
}
