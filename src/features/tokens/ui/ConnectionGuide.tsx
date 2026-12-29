import { Notice } from '@/shared/ui/Notice'

export function ConnectionGuide({ token, endpoint }: { token: string; endpoint: string }) {
  const command = `claude mcp add --transport http stationery ${endpoint} --header "Authorization: Bearer ${token}"`

  return (
    <>
      <Notice tone="success">発行しました。トークンが表示されるのは今回だけなので、いま控えてください。</Notice>
      <dl className="grid gap-3 text-sm">
        {[
          ['トークン', token],
          ['接続先', endpoint],
          ['Claude Code に追加するコマンド', command],
        ].map(([label, value]) => (
          <div key={label}>
            <dt className="mb-1 font-semibold">{label}</dt>
            <dd>
              <code className="block rounded bg-wash px-3 py-2 text-xs break-all select-all">{value}</code>
            </dd>
          </div>
        ))}
      </dl>
    </>
  )
}
