import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import relay from 'vite-plugin-relay'

// https://vite.dev/config/
export default defineConfig({
  plugins: [relay, react()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./tests/setup.ts'],
    include: ['tests/**/*.test.{ts,tsx}'],
  },
})
