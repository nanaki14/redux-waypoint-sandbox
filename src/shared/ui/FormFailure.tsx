import type { ActionIssue } from '@reduxjs/waypoint'

import { Notice } from './Notice'

type Props = {
  result: { status: string; issues?: readonly ActionIssue[] } | null
  title: string
}

/** 送信に失敗した理由。入力欄の横に出るもの以外は、ここでそのまま伝える。 */
export function FormFailure({ result, title }: Props) {
  if (!result || result.status === 'success' || result.status === 'redirect') return null
  if (result.status !== 'invalid') {
    return <Notice tone="error">{title}通信できなかったか、サーバーでエラーが起きました。</Notice>
  }

  const reason = result.issues?.find((issue) => !issue.path?.length)?.message
  return (
    <Notice tone="error">
      {title}
      {reason ?? '入力内容を確認してください。'}
    </Notice>
  )
}
