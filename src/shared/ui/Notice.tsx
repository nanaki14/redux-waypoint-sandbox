import type { ReactNode } from 'react'

const tones = {
  error: { role: 'alert', className: 'border-stamp text-stamp' },
  success: { role: 'status', className: 'border-gain text-gain' },
  pending: { role: 'status', className: 'border-rule text-muted' },
} as const

export function Notice({ tone, children }: { tone: keyof typeof tones; children: ReactNode }) {
  const { role, className } = tones[tone]
  return (
    <div role={role} className={`my-4 border-l-4 py-1 pl-3 text-sm ${className}`}>
      {children}
    </div>
  )
}
