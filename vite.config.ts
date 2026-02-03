import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api/v1': {
        target: 'http://localhost:8090', // Nanum Backend (Local)
        // target: 'https://production-server.com/', // Production server (uncomment when deploying)
        changeOrigin: true,
        secure: false,
      },
      '/resources': {
        target: 'http://localhost:8090',
        changeOrigin: true,
        secure: false,
      },
    },
  },
})
