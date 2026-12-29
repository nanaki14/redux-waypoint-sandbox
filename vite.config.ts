import { waypoint } from '@reduxjs/waypoint-vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [
    waypoint(),
    react({
      // React Compiler（Rust 版）。全ファイルをコンパイルする。
      compiler: true,
      // Fast Refresh の挿入コードは Waypoint のモジュール分割と衝突するため、
      // ルートと Managed Component だけ対象から外す。
      refreshExclude: [/\/routes\//, /\/components\//, /\/node_modules\//],
    }),
  ],
})
