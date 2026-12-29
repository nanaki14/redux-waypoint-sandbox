import { type ReactNode, useId } from 'react'

export const inputClass =
  'min-h-10 w-full rounded border border-rule bg-white px-3 text-base sm:text-sm aria-invalid:border-stamp'

type Props = {
  label: string
  hint?: string
  error?: string | undefined
  children: (control: { id: string; 'aria-invalid': boolean; 'aria-describedby': string | undefined }) => ReactNode
}

export function Field({ label, hint, error, children }: Props) {
  const id = useId()
  const note = error ?? hint

  return (
    <div className="grid content-start gap-1.5">
      <label htmlFor={id} className="text-sm font-semibold">
        {label}
      </label>
      {children({ id, 'aria-invalid': !!error, 'aria-describedby': note ? `${id}-note` : undefined })}
      {note && (
        <p id={`${id}-note`} className={`text-xs ${error ? 'text-stamp' : 'text-muted'}`}>
          {note}
        </p>
      )}
    </div>
  )
}
