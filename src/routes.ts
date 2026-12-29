import { defineRoutes, index, layout, route } from '@reduxjs/waypoint'

/** URL の一覧。pages/ のファイル名は URL に影響しない。 */
export const routes = defineRoutes([
  layout('./src/pages/root.tsx', [
    route('login', './src/pages/login.tsx'),
    // この中はすべてログインが必要。確認は admin.tsx の middleware で行う。
    layout('./src/pages/admin.tsx', [
      index('./src/pages/dashboard.tsx'),
      route('products', './src/pages/products/list.tsx'),
      route('products/new', './src/pages/products/new.tsx'),
      route('products/export', './src/pages/products/export.api.ts'),
      route('products/:id', './src/pages/products/edit.tsx'),
      route('activity', './src/pages/activity.tsx'),
      route('tokens', './src/pages/tokens.tsx'),
      route('*', './src/pages/not-found.tsx'),
    ]),
  ]),
])
