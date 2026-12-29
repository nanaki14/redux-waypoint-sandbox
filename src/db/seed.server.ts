import type { Activity } from '@/features/activity/model'
import type { User } from '@/features/auth/model'
import type { Product } from '@/features/products/model'

/** 人物も商品もすべて架空。 */
export const seedUsers: User[] = [
  { id: 'u-admin', name: '佐伯 ひかり', role: 'admin' },
  { id: 'u-editor', name: '小田 直人', role: 'editor' },
  { id: 'u-viewer', name: '森 あかね', role: 'viewer' },
]

const at = '2026-12-28T01:30:00.000Z'

export const seedProducts: Product[] = [
  { id: 'P-001', name: '真鍮の万年筆', currency: 'USD', cost: 48, price: 14_800, stock: 12, status: 'published', updatedAt: at },
  { id: 'P-002', name: 'ガラスペン 藍', currency: 'EUR', cost: 32, price: 9_800, stock: 3, status: 'published', updatedAt: at },
  { id: 'P-003', name: '没食子インク 50ml', currency: 'EUR', cost: 11.5, price: 2_980, stock: 41, status: 'published', updatedAt: at },
  { id: 'P-004', name: '方眼ノート A5', currency: 'USD', cost: 6.2, price: 1_980, stock: 120, status: 'published', updatedAt: at },
  { id: 'P-005', name: '革のペンケース', currency: 'EUR', cost: 41, price: 8_900, stock: 7, status: 'published', updatedAt: at },
  { id: 'P-006', name: '封蝋セット', currency: 'USD', cost: 14.5, price: 4_200, stock: 0, status: 'draft', updatedAt: at },
  { id: 'P-007', name: '吸取紙ブロッター', currency: 'USD', cost: 21, price: 3_980, stock: 18, status: 'published', updatedAt: at },
  { id: 'P-008', name: '製図用シャープペン 0.5', currency: 'EUR', cost: 23, price: 6_800, stock: 26, status: 'archived', updatedAt: at },
]

export const seedActivities: Activity[] = [
  { id: 'a-2', at, actorName: '佐伯 ひかり', via: 'web', action: 'archived', productId: 'P-008', productName: '製図用シャープペン 0.5' },
  { id: 'a-1', at: '2026-12-27T08:05:00.000Z', actorName: '小田 直人', via: 'web', action: 'created', productId: 'P-006', productName: '封蝋セット' },
]
