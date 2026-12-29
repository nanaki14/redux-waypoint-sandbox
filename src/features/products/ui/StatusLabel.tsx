import { type ProductStatus, statusLabels } from '../model'

const styles: Record<ProductStatus, string> = {
  draft: 'border-dashed border-muted text-muted',
  published: 'border-ink bg-ink text-white',
  archived: 'border-rule bg-wash text-muted',
}

export function StatusLabel({ status }: { status: ProductStatus }) {
  return (
    <span className={`inline-block rounded border px-2 py-0.5 text-xs font-semibold whitespace-nowrap ${styles[status]}`}>
      {statusLabels[status]}
    </span>
  )
}
