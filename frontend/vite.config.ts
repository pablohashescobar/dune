/// <reference types="vitest/config" />
import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

// The backend sends no CORS headers and authenticates with a cookie, so the
// browser must talk to it same-origin: every /api request goes through this proxy.
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const target = env.VITE_API_PROXY_TARGET || 'http://localhost:8080'

  return {
    plugins: [react()],
    server: {
      proxy: {
        '/api': { target, changeOrigin: false },
      },
    },
    preview: {
      proxy: {
        '/api': { target, changeOrigin: false },
      },
    },
    test: {
      environment: 'node',
    },
  }
})
