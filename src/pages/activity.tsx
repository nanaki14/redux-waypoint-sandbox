import type { AppStore } from '@/store'

import { activityApi } from '@/features/activity/api'
import { ActivityList } from '@/features/activity/ui/ActivityList'
import { Notice } from '@/shared/ui/Notice'
import { PageHeader } from '@/shared/ui/PageHeader'

/** 最初の表示はサーバーで取得を始め、以後はブラウザの RTK Query が5秒ごとに読み直す。 */
export function loader({ store }: Route.LoaderArgs<AppStore>) {
  const list = store.dispatch(activityApi.endpoints.list.initiate())
  return { loaded: list.unwrap().then(() => {}) }
}

/** RTK Query に Suspense 用のフックはないため、read() で完了を待つ。その間は Pending が出る。 */
export function select(_state: unknown, { loaderData, read }: Route.SelectArgs) {
  read(loaderData.loaded)
  return {}
}

export function Pending() {
  return <Notice tone="pending">操作履歴を読み込み中…</Notice>
}

export function ErrorBoundary() {
  return <Notice tone="error">操作履歴を読み込めませんでした。画面を読み込み直してください。</Notice>
}

export default function ActivityPage() {
  const { data = [], isError } = activityApi.useListQuery(undefined, {
    pollingInterval: 5000,
    skipPollingIfUnfocused: true,
  })

  return (
    <>
      <PageHeader title="操作履歴" note="画面とMCPの両方からの操作を、新しい順に最大50件表示します。5秒ごとに更新します。" />
      {isError && <Notice tone="error">最新の履歴を取得できません。前回の内容を表示しています。</Notice>}
      <ActivityList activities={data} empty="操作はまだありません。" />
    </>
  )
}
