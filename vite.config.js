import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:8000',
        changeOrigin: true,
      },
      '/storage': {
        target: 'http://127.0.0.1:8000',
        changeOrigin: true,
      },
      '/whatsapp-samples': {
        target: 'http://127.0.0.1:8000',
        changeOrigin: true,
      },
      '/share/': {
        target: 'http://127.0.0.1:8000',
        changeOrigin: true,
      },
      '/s/': {
        target: 'http://127.0.0.1:8000',
        changeOrigin: true,
      },
    },
  },
})
