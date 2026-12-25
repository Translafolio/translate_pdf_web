import { fileURLToPath } from 'node:url'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

// Tests run without the React Compiler, the dev proxy and the page policy of
// vite.config.ts: they only need React itself.
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@support': fileURLToPath(new URL('./tests/support', import.meta.url)),
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  test: {
    environment: 'jsdom',
    setupFiles: ['./tests/support/setup.ts'],
    include: ['tests/**/*.test.{ts,tsx}'],
    restoreMocks: true,
    // The script tests start git and bash, which is slow when every worker runs at once.
    testTimeout: 30_000,
    coverage: {
      provider: 'v8',
      reporter: ['text', 'lcov'],
      // Every file of the app is measured (see AGENTS.md). Tests and their helpers live in tests/ and are not.
      include: ['src/**/*.{ts,tsx}'],
      // Enforced: `vitest run --coverage` fails when any of them drops below 100.
      thresholds: { statements: 100, branches: 100, functions: 100, lines: 100 },
    },
  },
})
