import { action, Form } from '@reduxjs/waypoint'

import { requireViewer } from '@/features/auth/context'
import { can } from '@/features/auth/model'
import { scopeLabels } from '@/features/tokens/model'
import { tokenInput } from '@/features/tokens/schema'
import { issueToken, listTokens, revokeToken } from '@/features/tokens/tokens.server'
import { ConnectionGuide } from '@/features/tokens/ui/ConnectionGuide'
import { formatDateTime } from '@/shared/lib/format'
import { invalid, rejected } from '@/shared/lib/validation'
import { Field, inputClass } from '@/shared/ui/Field'
import { Notice } from '@/shared/ui/Notice'
import { PageHeader } from '@/shared/ui/PageHeader'
import { SubmitButton } from '@/shared/ui/SubmitButton'

export async function loader({ context, request }: Route.LoaderArgs) {
  const actor = requireViewer(context)
  return {
    tokens: await listTokens(actor),
    canWrite: can(actor, 'product:write'),
    endpoint: `${new URL(request.url).origin}/mcp`,
  }
}

export const actions = {
  issue: action({
    preserve: ['label', 'scope'],
    async handler(input: { label: string; scope: string }, { context }) {
      const parsed = tokenInput.safeParse(input)
      if (!parsed.success) return invalid(parsed.error)
      try {
        return await issueToken(requireViewer(context), parsed.data)
      } catch (error) {
        return rejected(error)
      }
    },
  }),
  revoke: action({
    async handler({ id }: { id: string }, { context }) {
      try {
        await revokeToken(requireViewer(context), String(id))
      } catch (error) {
        return rejected(error)
      }
    },
  }),
}

export default function Tokens({ data, actions }: Route.Props) {
  return (
    <>
      <PageHeader
        title="AI連携"
        note="ClaudeなどのAIから商品を検索したり、下書きを追加、編集したりできます。公開と、公開した後の編集は、人がこの管理画面で行います。"
      />

      <section className="max-w-2xl">
        <h2 className="mb-4 text-lg font-semibold">トークンを発行</h2>
        <Form action={actions.issue} noValidate>
          {(result) => {
            const label = result?.field('label')
            const scope = result?.field('scope')
            return (
              <>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="用途" hint="どこで使うかが分かる名前" error={label?.error}>
                    {(control) => (
                      <input {...control} name="label" className={inputClass} defaultValue={label?.value ?? ''} />
                    )}
                  </Field>
                  <Field label="できること" hint="有効期限は30日" error={scope?.error}>
                    {(control) => (
                      <select {...control} name="scope" className={inputClass} defaultValue={scope?.value ?? 'read'}>
                        <option value="read">{scopeLabels.read}</option>
                        {data.canWrite && <option value="write">{scopeLabels.write}</option>}
                      </select>
                    )}
                  </Field>
                </div>
                <SubmitButton className="mt-4">トークンを発行</SubmitButton>
                {result?.status === 'success' && <ConnectionGuide token={result.data.token} endpoint={data.endpoint} />}
                {result?.status === 'invalid' && !label?.error && !scope?.error && (
                  <Notice tone="error">{result.issues[0]?.message}</Notice>
                )}
              </>
            )
          }}
        </Form>
      </section>

      <section className="mt-12">
        <h2 className="mb-3 text-lg font-semibold">発行済みのトークン</h2>
        {data.tokens.length === 0 ? (
          <p className="text-sm text-muted">まだありません。上のフォームから発行できます。</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="ledger min-w-2xl">
              <thead>
                <tr>
                  <th>用途</th>
                  <th>できること</th>
                  <th>有効期限</th>
                  <th>最後に使った日時</th>
                  <th>
                    <span className="sr-only">操作</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {data.tokens.map((token) => (
                  <tr key={token.id}>
                    <td className="font-semibold">{token.label}</td>
                    <td>{scopeLabels[token.scope]}</td>
                    <td className="tabular-nums">{formatDateTime(token.expiresAt)}</td>
                    <td className="tabular-nums">{token.lastUsedAt ? formatDateTime(token.lastUsedAt) : '未使用'}</td>
                    <td className="num">
                      <Form action={actions.revoke}>
                        <input type="hidden" name="id" value={token.id} />
                        <SubmitButton variant="danger" aria-label={`${token.label}を失効させる`}>
                          失効させる
                        </SubmitButton>
                      </Form>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  )
}
