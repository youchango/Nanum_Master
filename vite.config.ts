import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api/v1': {
        // target: 'http://localhost:8090',
        target: 'https://ctsoserver.ttcc.co.kr/',
        changeOrigin: true,
        secure: false,
      },
      '/resources': {
        target: 'http://localhost:8090',
        // target: 'https://',
        changeOrigin: true,
        secure: false,
      },
    },
  },
})
