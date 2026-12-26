import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  plugins: [react()],
  test: {
    include: ['src/**/*.test.{ts,tsx}'], // leave e2e/ to Playwright
    environment: 'jsdom',
    globals: true, // lets Testing Library clean up after each test
    setupFiles: './src/test-setup.ts',
    env: { VITE_API_DELAY: '0' },
  },
})
