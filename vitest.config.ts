import { defineConfig } from 'vitest/config'

// waypoint() を読み込むと *.server.ts の import が拒否されるため、テストでは vite.config.ts を使わない。
export default defineConfig({ test: { include: ['**/*.test.ts'], exclude: ['node_modules/**', 'dist/**'] } })
