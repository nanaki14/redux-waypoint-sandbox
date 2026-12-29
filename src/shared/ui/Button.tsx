import type { ComponentProps } from 'react'

const variants = {
  primary: 'bg-ink text-white hover:bg-ink/85',
  quiet: 'border border-rule bg-white hover:bg-wash',
  danger: 'border border-stamp/40 bg-white text-stamp hover:bg-stamp/5',
} as const

type Variant = keyof typeof variants

/** リンクをボタンの見た目にするときにも使う。 */
export function buttonClass(variant: Variant = 'primary') {
  return `inline-flex min-h-10 items-center justify-center rounded px-4 text-sm font-semibold whitespace-nowrap disabled:opacity-50 ${variants[variant]}`
}

export function Button({ variant = 'primary', className = '', ...props }: ComponentProps<'button'> & { variant?: Variant }) {
  return <button {...props} className={`${buttonClass(variant)} ${className}`} />
}
