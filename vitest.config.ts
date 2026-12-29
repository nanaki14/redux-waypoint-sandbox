import { defineConfig } from 'vitest/config'

// waypoint() を読み込むと *.server.ts の import が拒否されるため、テストでは vite.config.ts を使わない。
export default defineConfig({
  resolve: { alias: { '@': `${import.meta.dirname}/src` } },
  test: { include: ['src/**/*.test.ts'], env: { DEMO_LOGIN: 'true' } },
})
