import type { ComponentProps } from 'react'

import { useFormStatus } from 'react-dom'

import { Button } from './Button'

export function SubmitButton(props: ComponentProps<typeof Button>) {
  const { pending } = useFormStatus()
  return <Button {...props} type="submit" disabled={pending} />
}
