import { z } from 'zod'

export const productStatus = z.enum(['draft', 'published', 'archived'])

/** 画面のフォームと MCP のツールで共有する入力スキーマ。 */
export const productInput = z.object({
  name: z.string().trim().min(1, '商品名を入力してください').max(60, '60文字以内で入力してください'),
  currency: z.enum(['USD', 'EUR'], '通貨を選んでください'),
  cost: z.number('仕入れ値を数字で入力してください').positive('0より大きい値を入力してください').max(100_000, '100,000以下で入力してください'),
  price: z.int('販売価格を整数で入力してください').positive('0より大きい値を入力してください').max(100_000_000, '100,000,000以下で入力してください'),
  stock: z.int('在庫数を整数で入力してください').min(0, '0以上で入力してください').max(1_000_000, '1,000,000以下で入力してください'),
})
export type ProductInput = z.infer<typeof productInput>
