import { waypoint } from '@reduxjs/waypoint-vite'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

import { routes } from './src/routes.ts'

export default defineConfig({
  resolve: { alias: { '@': `${import.meta.dirname}/src` } },
  plugins: [
    waypoint({
      routes,
      store: 'src/store.ts',
      middleware: 'src/middleware.server.ts',
      // Managed Component を features の中に置けるようにする。
      componentsDir: 'src/features',
    }),
    tailwindcss(),
    react({
      // React Compiler（Rust 版）。全ファイルをコンパイルする。
      compiler: true,
      // Fast Refresh の挿入コードは Waypoint のモジュール分割と衝突するため、
      // ルート（pages）と Managed Component（widgets）だけ対象から外す。
      refreshExclude: [/\/src\/pages\//, /\/widgets\//, /\/node_modules\//],
    }),
  ],
})
