import { listActivities } from '@/features/activity/activity.server'
import { ActivityList } from '@/features/activity/ui/ActivityList'
import { requireViewer } from '@/features/auth/context'

export type Inputs = { productId: string }

/** 開いたときに初めて読み込む。ブラウザから任意の値で呼べるので、本人確認と型の確認をここで行う。 */
export async function loader({ props, context }: Component.LoaderArgs) {
  const actor = requireViewer(context)
  if (typeof props.productId !== 'string') throw new Error('Invalid product ID')
  return { activities: await listActivities(actor, { productId: props.productId, limit: 5 }) }
}

export function Pending() {
  return (
    <p role="status" className="text-sm text-muted">
      履歴を読み込み中…
    </p>
  )
}

export function ErrorBoundary({ retry }: Component.ErrorBoundaryProps) {
  return (
    <p role="alert" className="text-sm text-stamp">
      履歴を読み込めませんでした。
      {retry && (
        <button type="button" onClick={retry} className="ml-2 underline">
          もう一度読み込む
        </button>
      )}
    </p>
  )
}

export default function ProductHistory({ data }: Component.Props) {
  return <ActivityList activities={data.activities} empty="この商品の操作はまだありません。" />
}
