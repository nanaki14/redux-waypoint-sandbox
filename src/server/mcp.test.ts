import type { Role } from '@/features/auth/model'
import type { TokenScope } from '@/features/tokens/model'

import { Client, StreamableHTTPClientTransport } from '@modelcontextprotocol/client'
import { expect, test, vi } from 'vitest'

import { db } from '@/db/db.server'
import { createActor } from '@/features/auth/model'
import { getProduct } from '@/features/products/products.server'
import { issueToken, listTokens, revokeToken } from '@/features/tokens/tokens.server'

import { handleMcp } from './mcp.server'

const endpoint = 'http://localhost/mcp'

function actorOf(role: Role) {
  const user = db.users.find((item) => item.role === role)
  if (!user) throw new Error(`No ${role} in the seed`)
  return createActor(user, 'web')
}

async function connect(token: string) {
  const client = new Client({ name: 'test', version: '1' })
  await client.connect(
    new StreamableHTTPClientTransport(new URL(endpoint), {
      fetch: async (input, init) => handleMcp(new Request(input, init)),
      requestInit: { headers: { authorization: `Bearer ${token}` } },
    }),
  )
  return client
}

async function toolNames(role: Role, scope: TokenScope) {
  const { token } = await issueToken(actorOf(role), { label: 'test', scope })
  return (await (await connect(token)).listTools()).tools.map((tool) => tool.name)
}

const post = (headers: Record<string, string>) => handleMcp(new Request(endpoint, { method: 'POST', headers }))

test('トークンがない、または無効なら 401', async () => {
  expect((await post({})).status).toBe(401)
  const res = await post({ authorization: 'Bearer wrong' })
  expect(res.status).toBe(401)
  expect(res.headers.get('www-authenticate')).toContain('Bearer')
})

test('ほかのサイトの画面からの呼び出しは 403', async () => {
  const { token } = await issueToken(actorOf('admin'), { label: 'test', scope: 'read' })
  expect((await post({ authorization: `Bearer ${token}`, origin: 'https://evil.example' })).status).toBe(403)
})

test('できることに応じてツールが変わり、公開するツールはない', async () => {
  const read = ['search_products', 'get_product_margin']
  expect(await toolNames('admin', 'read')).toEqual(read)
  expect(await toolNames('admin', 'write')).toEqual([...read, 'add_product_draft', 'update_product_draft'])
})

test('閲覧のみの人は編集トークンを発行できない', async () => {
  await expect(issueToken(actorOf('viewer'), { label: 'test', scope: 'write' })).rejects.toMatchObject({
    code: 'forbidden',
  })
})

test('MCP から追加した商品は下書きになり、MCP 経由として記録される', async () => {
  const { token } = await issueToken(actorOf('editor'), { label: 'test', scope: 'write' })
  const client = await connect(token)
  const input = { name: 'MCPの便箋', currency: 'EUR', cost: 4, price: 1800, stock: 0 }
  await client.callTool({ name: 'add_product_draft', arguments: input })

  const activity = db.activities[0]
  expect(activity).toMatchObject({ via: 'mcp', action: 'created', productName: 'MCPの便箋' })
  expect(await getProduct(actorOf('viewer'), activity?.productId ?? '')).toMatchObject({ ...input, status: 'draft' })

  const invalid = await client.callTool({ name: 'add_product_draft', arguments: { ...input, name: ' ' } })
  expect(invalid.isError).toBe(true)
  const missing = await client.callTool({ name: 'get_product_margin', arguments: { id: 'P-999' } })
  expect(missing).toMatchObject({ isError: true, content: [{ text: '商品 P-999 は見つかりません' }] })
})

test('MCP から下書きは編集できるが、公開中の商品は編集できない', async () => {
  const { token } = await issueToken(actorOf('admin'), { label: 'test', scope: 'write' })
  const client = await connect(token)
  const input = { name: '価格を変えた商品', currency: 'USD', cost: 1, price: 100, stock: 1 }

  const before = await getProduct(actorOf('admin'), 'P-001')
  const live = await client.callTool({ name: 'update_product_draft', arguments: { ...input, id: 'P-001' } })
  expect(live.isError).toBe(true)
  expect(await getProduct(actorOf('admin'), 'P-001')).toEqual(before)

  await client.callTool({ name: 'update_product_draft', arguments: { ...input, id: 'P-006' } })
  expect(await getProduct(actorOf('admin'), 'P-006')).toMatchObject({ ...input, status: 'draft' })
})

test('失効と期限切れはすぐ効き、他人のトークンは失効できない', async () => {
  const admin = actorOf('admin')
  const { token } = await issueToken(admin, { label: 'mine', scope: 'read' })
  const [record] = await listTokens(admin)
  if (!record) throw new Error('unreachable')
  expect(JSON.stringify(record)).not.toContain(token)
  expect(Object.keys(record)).not.toContain('hash')

  await expect(revokeToken(actorOf('editor'), record.id)).rejects.toMatchObject({ code: 'not_found' })
  await revokeToken(admin, record.id)
  expect((await post({ authorization: `Bearer ${token}` })).status).toBe(401)

  const next = await issueToken(admin, { label: 'old', scope: 'read' })
  vi.useFakeTimers({ now: Date.now() + 31 * 24 * 60 * 60_000, toFake: ['Date'] })
  expect((await post({ authorization: `Bearer ${next.token}` })).status).toBe(401)
  vi.useRealTimers()
})
