import { formatDateTime } from '@/shared/lib/format'

import { type Activity, actionLabels } from '../model'

export function ActivityList({ activities, empty }: { activities: Activity[]; empty: string }) {
  if (activities.length === 0) return <p className="text-sm text-muted">{empty}</p>

  return (
    <ul className="divide-y divide-rule text-sm">
      {activities.map((item) => (
        <li key={item.id} className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 py-2.5">
          <span>
            {item.actorName}が{item.via === 'mcp' && <strong className="font-semibold">MCP経由で</strong>}「{item.productName}」を
            {actionLabels[item.action]}
          </span>
          <time dateTime={item.at} className="text-xs text-muted tabular-nums">
            {formatDateTime(item.at)}
          </time>
        </li>
      ))}
    </ul>
  )
}
