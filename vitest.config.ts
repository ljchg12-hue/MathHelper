import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import path from 'path'

export default defineConfig({
  plugins: [react()],
  test: {
    globals: true,
    environment: 'happy-dom',
    setupFiles: ['./src/tests/setup.ts'],
    // e2e 테스트는 Playwright로 별도 실행 (npx playwright test)
    exclude: [
      '**/node_modules/**',
      '**/dist/**',
      '**/tests/**/*.spec.ts',  // Playwright e2e 테스트 제외
      '**/e2e/**',              // e2e 폴더 전체 제외
    ],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      exclude: [
        'node_modules/',
        'src/tests/',
        '*.config.*',
        'dist/',
        'main.js',
      ],
    },
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
})
