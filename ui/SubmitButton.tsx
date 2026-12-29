import type { ReactNode } from 'react'

import { useFormStatus } from 'react-dom'

export function SubmitButton({ children }: { children: ReactNode }) {
  const { pending } = useFormStatus()
  return <button disabled={pending}>{children}</button>
}
