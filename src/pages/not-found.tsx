import { Link, response } from '@reduxjs/waypoint'

import { PageHeader } from '@/shared/ui/PageHeader'

export function loader() {
  return response({}, { status: 'not_found' })
}

export default function NotFound() {
  return (
    <>
      <PageHeader title="ページが見つかりません" note="URLが違うか、ページが移動した可能性があります。" />
      <Link to="/" className="underline">
        概況へ戻る
      </Link>
    </>
  )
}
