import type { Product } from '../model'
import type { ProductInput } from '../schema'

import { Field, inputClass } from '@/shared/ui/Field'

type FieldName = keyof ProductInput

type Props = {
  /** Form の直前の結果。入力エラーのときに、送った値とメッセージを持っている。 */
  result: { field(name: FieldName): { value: string | undefined; error: string | undefined } } | null
  product?: Product
}

/** 追加と編集で共有する入力欄。 */
export function ProductFields({ result, product }: Props) {
  const field = (name: FieldName, fallback: string) => {
    const { value, error } = result?.field(name) ?? {}
    return { error, defaultValue: value ?? product?.[name].toString() ?? fallback }
  }

  const name = field('name', '')
  const cost = field('cost', '')
  const currency = field('currency', 'USD')
  const price = field('price', '')
  const stock = field('stock', '0')

  return (
    <div className="grid gap-5 sm:grid-cols-2">
      <div className="sm:col-span-2">
        <Field label="商品名" error={name.error}>
          {(control) => <input {...control} name="name" className={inputClass} defaultValue={name.defaultValue} />}
        </Field>
      </div>
      <Field label="仕入れ値" error={cost.error}>
        {(control) => (
          <input {...control} name="cost" inputMode="decimal" className={inputClass} defaultValue={cost.defaultValue} />
        )}
      </Field>
      <Field label="仕入れの通貨" error={currency.error}>
        {(control) => (
          <select {...control} name="currency" className={inputClass} defaultValue={currency.defaultValue}>
            <option value="USD">米ドル</option>
            <option value="EUR">ユーロ</option>
          </select>
        )}
      </Field>
      <Field label="販売価格（円）" error={price.error}>
        {(control) => (
          <input {...control} name="price" inputMode="numeric" className={inputClass} defaultValue={price.defaultValue} />
        )}
      </Field>
      <Field label="在庫数" error={stock.error}>
        {(control) => (
          <input {...control} name="stock" inputMode="numeric" className={inputClass} defaultValue={stock.defaultValue} />
        )}
      </Field>
    </div>
  )
}
